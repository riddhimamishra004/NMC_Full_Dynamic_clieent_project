import { User, Wallet, MatchingIncomeLog } from '../models/index.js';

async function buildNode(userId, depth) {
  if (!userId || depth < 0) return null;
  const user = await User.findById(userId).select('name status leftLegBv rightLegBv leftChildId rightChildId');
  if (!user) return null;

  return {
    id: user._id,
    name: user.name,
    status: user.status,
    leftLegBv: user.leftLegBv,
    rightLegBv: user.rightLegBv,
    left: user.leftChildId ? await buildNode(user.leftChildId, depth - 1) : null,
    right: user.rightChildId ? await buildNode(user.rightChildId, depth - 1) : null,
  };
}

export async function getMyTree(req, res) {
  const depth = Math.min(parseInt(req.query.depth) || 3, 6);
  const tree = await buildNode(req.user.id, depth);
  res.json({ tree });
}

export async function getDashboardSummary(req, res) {
  const user = await User.findById(req.user.id);
  const bvWallet = await Wallet.findOne({ userId: req.user.id, walletType: 'bv' });
  const incomeWallet = await Wallet.findOne({ userId: req.user.id, walletType: 'income' });

  const latestCycle = await MatchingIncomeLog.findOne({ userId: req.user.id }).sort({ createdAt: -1 });
  let weeklyMatchingIncome = 0;
  if (latestCycle) {
    const agg = await MatchingIncomeLog.aggregate([
      { $match: { userId: user._id, weekCycleId: latestCycle.weekCycleId } },
      { $group: { _id: null, total: { $sum: '$incomeAmount' } } },
    ]);
    weeklyMatchingIncome = agg[0]?.total || 0;
  }

  res.json({
    status: user?.status,
    currentRank: user?.currentLeaderRankId,
    bvWallet: bvWallet?.balance || 0,
    incomeWallet: incomeWallet?.balance || 0,
    leftLegBv: user?.leftLegBv || 0,
    rightLegBv: user?.rightLegBv || 0,
    weeklyMatchingIncome,
  });
}
