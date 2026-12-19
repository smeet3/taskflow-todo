import jwt from 'jsonwebtoken';

export const AUTH_COOKIE_NAME = 'taskflow_token';

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET must be set and at least 16 characters long.');
  }
  return secret;
};

const parseDurationToMs = (duration) => {
  if (typeof duration === 'number') return duration * 1000;
  const match = String(duration || '7d').trim().match(/^(\d+)([smhd])$/i);
  if (!match) return 7 * 24 * 60 * 60 * 1000;

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * multipliers[unit];
};

export const signAuthToken = (userId) => {
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ sub: String(userId) }, getJwtSecret(), { expiresIn });
};

export const verifyAuthToken = (token) => {
  return jwt.verify(token, getJwtSecret());
};

export const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  const maxAge = parseDurationToMs(process.env.JWT_EXPIRES_IN || '7d');

  return {
    httpOnly: true, // Prevents client-side JS access (mitigates XSS token theft)
    secure: isProduction, // HTTPS only in production
    sameSite: isProduction ? 'none' : 'lax', // Supports cross-origin prod deployments if needed
    maxAge,
    path: '/',
  };
};

export const setAuthCookie = (res, userId) => {
  const token = signAuthToken(userId);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
  return token;
};

export const clearAuthCookie = (res) => {
  const isProduction = process.env.NODE_ENV === 'production';
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
  });
};
