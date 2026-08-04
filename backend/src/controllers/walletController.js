import {
  Wallet, BvTransaction, MatchingIncomeLog,
  LevelSponsorIncomeLog, LeaderPerformanceLog, WithdrawalRequest,
} from '../models/index.js';

export async function getWallets(req, res) {
  const wallets = await Wallet.find({ userId: req.user.id });
  res.json({ wallets });
}

export async function getBvHistory(req, res) {
  const transactions = await BvTransaction.find({ userId: req.user.id })
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ transactions });
}

export async function getIncomeHistory(req, res) {
  const [matching, level, leader] = await Promise.all([
    MatchingIncomeLog.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(20),
    LevelSponsorIncomeLog.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(20),
    LeaderPerformanceLog.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(20),
  ]);

  const shape = (arr, type, detailKey) =>
    arr.map((d) => ({
      type,
      detail: d[detailKey],
      incomeAmount: d.incomeAmount,
      weekCycleId: d.weekCycleId,
      createdAt: d.createdAt,
    }));

  const all = [
    ...shape(matching, 'matching', 'matchedBv'),
    ...shape(level, 'level_sponsor', 'levelNumber'),
    ...shape(leader, 'leader_performance', 'rankId'),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({ income: all });
}

export async function requestWithdrawal(req, res) {
  const { amount } = req.body;
  const wallet = await Wallet.findOne({ userId: req.user.id, walletType: 'income' });
  if (!wallet || wallet.balance < amount) {
    return res.status(400).json({ message: 'Insufficient income wallet balance' });
  }

  await WithdrawalRequest.create({ userId: req.user.id, amount, tdsDeducted: 0, status: 'pending' });
  res.status(201).json({ message: 'Withdrawal request submitted' });
}
