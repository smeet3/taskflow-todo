import User from '../models/User.js';
import { setAuthCookie, clearAuthCookie } from '../utils/jwt.js';
import { AppError, asyncHandler } from '../utils/errors.js';

/**
 * POST /api/auth/register
 * Creates a new personal user account and issues an HTTP-only JWT cookie.
 */
export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    return next(new AppError('An account with this email already exists.', 409));
  }

  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password,
  });

  setAuthCookie(res, user._id);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: { user },
  });
});

/**
 * POST /api/auth/login
 * Authenticates a user and sets an HTTP-only JWT cookie.
 */
export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    // Generic message prevents account enumeration
    return next(new AppError('Invalid email or password.', 401));
  }

  setAuthCookie(res, user._id);

  res.status(200).json({
    success: true,
    message: 'Signed in successfully.',
    data: { user: user.toJSON() },
  });
});

/**
 * POST /api/auth/logout
 * Clears the authentication cookie.
 */
export const logout = (_req, res) => {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
};

/**
 * GET /api/auth/me
 * Returns the currently signed-in user.
 */
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user.toJSON() },
  });
});
