import User from '../models/User.js';
import { setAuthCookie } from '../utils/jwt.js';
import { AppError, asyncHandler } from '../utils/errors.js';

/**
 * GET /api/profile
 * Returns the authenticated user's profile.
 */
export const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user.toJSON() },
  });
});

/**
 * PUT /api/profile
 * Updates only safe basic profile fields (name, email, bio) for `req.user`.
 */
export const updateProfile = asyncHandler(async (req, res, next) => {
  const updates = {};

  if (typeof req.body.name === 'string') {
    updates.name = req.body.name.trim();
  }
  if (typeof req.body.bio === 'string') {
    updates.bio = req.body.bio.trim();
  }
  if (typeof req.body.email === 'string') {
    const normalizedEmail = req.body.email.trim().toLowerCase();
    if (normalizedEmail !== req.user.email) {
      const taken = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: req.user._id },
      });
      if (taken) {
        return next(new AppError('This email is already in use by another account.', 409));
      }
      updates.email = normalizedEmail;
    }
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user: updatedUser },
  });
});

/**
 * PUT /api/profile/password
 * Verifies current password, updates to new password, and refreshes JWT cookie
 * so older sessions are invalidated while keeping the current session signed in.
 */
export const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    return next(new AppError('User account not found.', 404));
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return next(new AppError('Current password is incorrect.', 400));
  }

  if (currentPassword === newPassword) {
    return next(
      new AppError('New password must be different from your current password.', 400)
    );
  }

  user.password = newPassword;
  await user.save();

  // Re-issue cookie with a fresh `iat` timestamp
  setAuthCookie(res, user._id);

  res.status(200).json({
    success: true,
    message: 'Password changed successfully.',
  });
});
