import {
  User, Wallet, Package, LevelSponsorSetting, LeaderRank, RewardRank,
  MatchingIncomeLog, LevelSponsorIncomeLog, LeaderPerformanceLog, RewardLog,
} from '../models/index.js';

const BV_TO_INR = Number(process.env.BV_TO_INR || 9);
const BATCH_SIZE = 500;

/**
 * Weekly Processing Flow (node-cron based) — mirrors Section 11 of the
 * platform documentation:
 *  1. Fetch all Active users with pending Left/Right BV (incl. carry-forward)
 *  2. For each user: apply matching ratio rule, calculate matched BV -> income,
 *     apply weekly capping, update carry-forward
 *  3. Traverse sponsor tree upward, credit Level Sponsor Income
 *  4. Calculate Leader Performance points, check rank eligibility, credit prize
 *  5. Update lifetime matching count, check Reward thresholds, credit reward
 *  6. Push credited amounts to Income Wallet
 *  7. Generate weekly income statement per user
 *
 * NOTE: writes run sequentially rather than inside a MongoDB multi-document
 * transaction, so this also works against a standalone `mongod`. If you run
 * MongoDB as a replica set, wrap each user's processing in a
 * mongoose.startSession()/withTransaction() block for full atomicity.
 */
export async function runWeeklyProcessing() {
  const weekCycleId = new Date().toISOString().slice(0, 10); // e.g. 2026-07-17
  console.log(`\n🔄 Weekly processing started — cycle ${weekCycleId}`);

  let processed = 0;
  let skip = 0;

  while (true) {
    const users = await User.find({ status: 'active' }).skip(skip).limit(BATCH_SIZE);
    if (!users.length) break;

    for (const user of users) {
      await processUserMatching(user, weekCycleId);
    }

    processed += users.length;
    skip += BATCH_SIZE;
  }

  console.log(`✅ Weekly processing complete — ${processed} active users processed.\n`);
}

async function processUserMatching(user, weekCycleId) {
  try {
    // Re-fetch fresh copy in case an earlier step in this same run touched it
    // (e.g. it received level sponsor income from a downline processed earlier).
    const fresh = await User.findById(user._id);
    if (!fresh) return;

    const left = fresh.leftLegBv + fresh.leftCarryForward;
    const right = fresh.rightLegBv + fresh.rightCarryForward;

    // Matching ratio rule: BV actually matched is always the smaller leg.
    // (First-ever match may be eligible at a 2:1 skew per the spec, but the
    // matched BV credited is still min(left, right).)
    const matchedBv = Math.min(left, right);
    if (matchedBv <= 0) return;

    let incomeAmount = matchedBv * BV_TO_INR;

    // Weekly capping (package-based)
    if (fresh.packageId) {
      const pkg = await Package.findById(fresh.packageId);
      if (pkg?.weeklyCapping && incomeAmount > pkg.weeklyCapping) {
        incomeAmount = pkg.weeklyCapping;
      }
    }

    const newLeftCarry = left - matchedBv;
    const newRightCarry = right - matchedBv;

    await User.findByIdAndUpdate(fresh._id, {
      leftLegBv: 0,
      rightLegBv: 0,
      leftCarryForward: newLeftCarry,
      rightCarryForward: newRightCarry,
      $inc: { totalLifetimeMatchings: 1 },
    });

    await MatchingIncomeLog.create({
      userId: fresh._id, matchedBv, incomeAmount, weekCycleId,
    });

    await Wallet.findOneAndUpdate(
      { userId: fresh._id, walletType: 'income' },
      { $inc: { balance: incomeAmount } }
    );

    await distributeLevelSponsorIncome(fresh._id, incomeAmount, weekCycleId);
    await checkLeaderPerformance(fresh._id, weekCycleId);
    await checkRewardEligibility(fresh._id);
  } catch (err) {
    console.error(`Matching income failed for user ${user._id}:`, err.message);
  }
}

/** Step 3: Traverse sponsor tree upward, credit admin-defined % per level. */
async function distributeLevelSponsorIncome(fromUserId, matchingIncomeAmount, weekCycleId) {
  const levels = await LevelSponsorSetting.find().sort({ levelNumber: 1 });
  if (!levels.length) return;

  let currentUserId = fromUserId;
  for (const level of levels) {
    const current = await User.findById(currentUserId).select('sponsorId');
    if (!current?.sponsorId) break;

    const uplineId = current.sponsorId;
    const levelIncome = (matchingIncomeAmount * level.percentage) / 100;

    if (levelIncome > 0) {
      await LevelSponsorIncomeLog.create({
        userId: uplineId, fromUserId, levelNumber: level.levelNumber, incomeAmount: levelIncome, weekCycleId,
      });
      await Wallet.findOneAndUpdate(
        { userId: uplineId, walletType: 'income' },
        { $inc: { balance: levelIncome } }
      );
    }

    currentUserId = uplineId;
  }
}

/** Step 4: 1 point = 99 BV. Check rank thresholds; credit once per rank, never repeat. */
async function checkLeaderPerformance(userId, weekCycleId) {
  const user = await User.findById(userId);
  if (!user) return;

  const agg = await MatchingIncomeLog.aggregate([
    { $match: { userId: user._id } },
    { $group: { _id: null, total: { $sum: '$matchedBv' } } },
  ]);
  const totalMatchedBv = agg[0]?.total || 0;
  const points = Math.floor(totalMatchedBv / 99);

  const ranks = await LeaderRank.find().sort({ sortOrder: 1, leftRatio: 1, rightRatio: 1 });
  const currentRank = user.currentLeaderRankId
    ? await LeaderRank.findById(user.currentLeaderRankId)
    : null;

  for (const rank of ranks) {
    const requiredPoints = rank.leftRatio + rank.rightRatio;
    const alreadyAchieved = currentRank && String(currentRank._id) === String(rank._id);
    // Simplification: treat ranks as sequential by sortOrder; skip if user's
    // current rank sortOrder is already >= this rank's sortOrder.
    const alreadyPastRank = currentRank && currentRank.sortOrder >= rank.sortOrder;

    if (points >= requiredPoints && !alreadyAchieved && !alreadyPastRank) {
      await LeaderPerformanceLog.create({
        userId, rankId: rank._id, incomeAmount: rank.prizeAmount, weekCycleId,
      });
      await Wallet.findOneAndUpdate(
        { userId, walletType: 'income' },
        { $inc: { balance: rank.prizeAmount } }
      );
      await User.findByIdAndUpdate(userId, { currentLeaderRankId: rank._id });
    }
  }
}

/** Step 5: Cumulative lifetime matching count based, one-time reward per rank. */
async function checkRewardEligibility(userId) {
  const user = await User.findById(userId);
  if (!user) return;

  const rewardRanks = await RewardRank.find().sort({ matchingThreshold: 1 });

  for (const rank of rewardRanks) {
    if (user.totalLifetimeMatchings < rank.matchingThreshold) continue;

    const already = await RewardLog.findOne({ userId, rankId: rank._id });
    if (already) continue;

    await RewardLog.create({ userId, rankId: rank._id });
    if (rank.rewardAmount > 0) {
      await Wallet.findOneAndUpdate(
        { userId, walletType: 'income' },
        { $inc: { balance: rank.rewardAmount } }
      );
    }
  }
}
