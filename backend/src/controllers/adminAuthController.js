import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const ADMIN_ROLES = ['superadmin', 'admin', 'editor'];

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function sanitize(user) {
  const obj = user.toObject ? user.toObject() : user;
  delete obj.passwordHash;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  return obj;
}

// POST /api/admin/auth/login  { email/mobile, password }
export const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier || !password) {
    return res.status(400).json({ message: 'Email/mobile and password are required' });
  }

  const user = await User.findOne({
    $or: [{ email: identifier }, { mobile: identifier }],
    role: { $in: ADMIN_ROLES },
  });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  res.json({ token: signToken(user), user: sanitize(user) });
});

// POST /api/admin/auth/forgot-password  { identifier }
// In production this would email a reset link. Here we return the raw token
// directly (and log it) so the flow is fully testable without an SMTP setup.
export const forgotPassword = asyncHandler(async (req, res) => {
  const { identifier } = req.body;
  const user = await User.findOne({
    $or: [{ email: identifier }, { mobile: identifier }],
    role: { $in: ADMIN_ROLES },
  });
  // Always respond the same way to avoid leaking which accounts exist.
  if (!user) return res.json({ message: 'If that account exists, a reset link has been sent.' });

  const rawToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.resetPasswordExpires = Date.now() + 60 * 60 * 1000; // 1 hour
  await user.save();

  console.log(`🔐 Password reset token for ${identifier}: ${rawToken}`);
  res.json({
    message: 'If that account exists, a reset link has been sent.',
    // Exposed for local/dev testing only — remove once real email delivery is wired up.
    devResetToken: process.env.NODE_ENV !== 'production' ? rawToken : undefined,
  });
});

// POST /api/admin/auth/reset-password  { token, password }
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) return res.status(400).json({ message: 'Token and new password are required' });

  const hashed = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: Date.now() },
  });
  if (!user) return res.status(400).json({ message: 'Token is invalid or has expired' });

  user.passwordHash = await bcrypt.hash(password, 10);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({ message: 'Password has been reset. You can now log in.' });
});

// POST /api/admin/auth/change-password  { currentPassword, newPassword }
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const ok = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Current password is incorrect' });

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.json({ message: 'Password changed successfully' });
});

// GET /api/admin/auth/me
export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user: sanitize(user) });
});

// PUT /api/admin/auth/profile  { name, email, avatar }
export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'email', 'avatar'];
  const updates = {};
  allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

  const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user: sanitize(user) });
});

// POST /api/admin/auth/logout
// Stateless JWTs: logout is a client-side token discard. Endpoint kept for a
// consistent API surface (and a natural place to blacklist tokens later).
export const logout = asyncHandler(async (req, res) => {
  res.json({ message: 'Logged out' });
});
