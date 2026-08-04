import { User, Wallet, Order } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function countDownline(userId) {
  // BFS over the binary tree (parentId/leftChildId/rightChildId) to get total downline size.
  let queue = [userId];
  let count = 0;
  const seenRoot = String(userId);
  while (queue.length) {
    const id = queue.shift();
    const node = await User.findById(id).select('leftChildId rightChildId');
    if (!node) continue;
    if (String(id) !== seenRoot) count += 1;
    if (node.leftChildId) queue.push(node.leftChildId);
    if (node.rightChildId) queue.push(node.rightChildId);
  }
  return count;
}

// GET /api/admin/distributors?search=&status=&kycStatus=&page=&limit=
export const listDistributors = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search = '', status, kycStatus, sort = '-createdAt' } = req.query;

  const query = { role: 'distributor' };
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { mobile: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { referralCode: { $regex: search, $options: 'i' } },
    ];
  }
  if (status) query.status = status;
  if (kycStatus) query.kycStatus = kycStatus;

  const pageNum = Math.max(Number(page) || 1, 1);
  const limitNum = Math.min(Number(limit) || 20, 200);

  const [items, total] = await Promise.all([
    User.find(query)
      .select('-passwordHash -resetPasswordToken -resetPasswordExpires')
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    User.countDocuments(query),
  ]);

  res.json({ items, total, page: pageNum, pages: Math.max(Math.ceil(total / limitNum), 1) });
});

// GET /api/admin/distributors/:id
export const getDistributor = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-passwordHash');
  if (!user || user.role !== 'distributor') return res.status(404).json({ message: 'Distributor not found' });

  const [bvWallet, incomeWallet, downlineCount, ordersCount] = await Promise.all([
    Wallet.findOne({ userId: user._id, walletType: 'bv' }),
    Wallet.findOne({ userId: user._id, walletType: 'income' }),
    countDownline(user._id),
    Order.countDocuments({ userId: user._id }),
  ]);

  res.json({
    user,
    bvWallet: bvWallet?.balance || 0,
    incomeWallet: incomeWallet?.balance || 0,
    downlineCount,
    ordersCount,
  });
});

// PATCH /api/admin/distributors/:id/kyc  { kycStatus }
export const updateKycStatus = asyncHandler(async (req, res) => {
  const { kycStatus } = req.body;
  if (!['pending', 'submitted', 'verified', 'rejected'].includes(kycStatus)) {
    return res.status(400).json({ message: 'Invalid KYC status' });
  }
  const user = await User.findByIdAndUpdate(req.params.id, { kycStatus }, { new: true }).select('-passwordHash');
  if (!user) return res.status(404).json({ message: 'Distributor not found' });
  res.json({ user });
});

// PATCH /api/admin/distributors/:id/status  { status }
export const updateDistributorStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['active', 'inactive'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true }).select('-passwordHash');
  if (!user) return res.status(404).json({ message: 'Distributor not found' });
  res.json({ user });
});
