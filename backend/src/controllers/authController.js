import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Wallet } from '../models/index.js';

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function sanitize(user) {
  const obj = user.toObject ? user.toObject() : user;
  delete obj.passwordHash;
  return obj;
}

/**
 * Binary tree placement (BFS): given a sponsor's user id and the chosen side
 * (left/right), find the first open slot in that sponsor's sub-tree on that
 * side using breadth-first spillover — the standard binary MLM placement rule.
 */
async function findPlacementSlot(sponsor, side) {
  const startChildId = side === 'left' ? sponsor.leftChildId : sponsor.rightChildId;

  if (!startChildId) {
    return { parentId: sponsor._id, position: side };
  }

  let queue = [startChildId];
  while (queue.length) {
    const nodeId = queue.shift();
    const node = await User.findById(nodeId);
    if (!node) continue;
    if (!node.leftChildId) return { parentId: node._id, position: 'left' };
    if (!node.rightChildId) return { parentId: node._id, position: 'right' };
    queue.push(node.leftChildId, node.rightChildId);
  }

  return { parentId: sponsor._id, position: side };
}

export async function register(req, res) {
  const { name, mobile, email, password, sponsorId, placementSide } = req.body;

  if (!name || !mobile || !password) {
    return res.status(400).json({ message: 'Name, mobile and password are required' });
  }

  try {
    const existing = await User.findOne({ mobile });
    if (existing) {
      return res.status(409).json({ message: 'Mobile number already registered' });
    }

    let sponsor = null;
    if (sponsorId) {
      sponsor = await User.findOne({
        $or: [{ _id: /^[0-9a-fA-F]{24}$/.test(sponsorId) ? sponsorId : null }, { referralCode: sponsorId }],
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const referralCode = 'NMC' + Math.random().toString(36).slice(2, 8).toUpperCase();

    const user = new User({
      name, mobile, email, passwordHash, referralCode,
      sponsorId: sponsor?._id || null,
      placementSide: placementSide === 'right' ? 'right' : placementSide === 'left' ? 'left' : null,
      status: 'inactive',
      role: 'customer',
    });

    if (sponsor) {
      const side = placementSide === 'right' ? 'right' : 'left';
      const { parentId, position } = await findPlacementSlot(sponsor, side);
      user.parentId = parentId;
      user.position = position;
      await user.save();

      await User.findByIdAndUpdate(parentId, {
        [position === 'left' ? 'leftChildId' : 'rightChildId']: user._id,
      });
    } else {
      await user.save();
    }

    await Wallet.create([
      { userId: user._id, walletType: 'bv', balance: 0 },
      { userId: user._id, walletType: 'income', balance: 0 },
    ]);

    const token = signToken(user);
    res.status(201).json({ token, user: sanitize(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
}

export async function login(req, res) {
  const { mobile, password } = req.body;
  if (!mobile || !password) {
    return res.status(400).json({ message: 'Mobile and password are required' });
  }

  try {
    const user = await User.findOne({ mobile });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const token = signToken(user);
    res.json({ token, user: sanitize(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Login failed' });
  }
}

export async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user: sanitize(user) });
}

// PUT /api/auth/profile — update name/email/mobile/avatar
export async function updateProfile(req, res) {
  const { name, email, mobile, avatar } = req.body;
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  if (mobile && mobile !== user.mobile) {
    const clash = await User.findOne({ mobile, _id: { $ne: user._id } });
    if (clash) return res.status(400).json({ message: 'This mobile number is already in use' });
    user.mobile = mobile;
  }
  if (name !== undefined) user.name = name;
  if (email !== undefined) user.email = email;
  if (avatar !== undefined) user.avatar = avatar;

  await user.save();
  res.json({ message: 'Profile updated successfully', user: sanitize(user) });
}

// PUT /api/auth/change-password
export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Current and new password are required' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'New password must be at least 6 characters' });
  }

  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const ok = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Current password is incorrect' });

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.json({ message: 'Password changed successfully' });
}
