import User from '../models/User.js';
import { AUTH_COOKIE_NAME, verifyAuthToken, clearAuthCookie } from '../utils/jwt.js';
import { AppError, asyncHandler } from '../utils/errors.js';

/**
 * Protects private routes by verifying the HTTP-only JWT cookie
 * and loading the authenticated user from MongoDB.
 */
export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token) {
    return next(new AppError('Authentication required. Please sign in.', 401));
  }

  let decoded;
  try {
    decoded = verifyAuthToken(token);
  } catch (_err) {
    clearAuthCookie(res);
    return next(new AppError('Session expired or invalid. Please sign in again.', 401));
  }

  const user = await User.findById(decoded.sub).select('+passwordChangedAt');
  if (!user) {
    clearAuthCookie(res);
    return next(new AppError('Account no longer exists. Please sign in again.', 401));
  }

  // Invalidate tokens issued before the user's last password change
  if (user.changedPasswordAfter(decoded.iat)) {
    clearAuthCookie(res);
    return next(new AppError('Password was recently changed. Please sign in again.', 401));
  }

  req.user = user;
  next();
});
