import rateLimit from 'express-rate-limit';
import AppError from '../utils/appError.js';

/**
 * Function 5.5: Brute Force Protection
 * Strict rate limiter for login endpoint — max 5 attempts per 15 minutes per IP.
 */
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.LOGIN_RATE_LIMIT_MAX, 10) || 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Only count failed attempts
  handler: (req, res, next) => {
    next(
      new AppError(
        `Too many login attempts from this IP. Please try again after 15 minutes.`,
        429
      )
    );
  },
  keyGenerator: (req) => req.ip,
});

/**
 * General API rate limiter — 100 requests per 15 minutes per IP. (Function 3.1)
 */
export const generalRateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
    next(
      new AppError(
        'Too many requests from this IP. Please slow down and try again later.',
        429
      )
    );
  },
});
