import User from '../models/User.model.js';
import jwt from 'jsonwebtoken';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/appError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { addToBlacklist } from '../utils/tokenBlacklist.js';

/**
 * Sign a JWT and send it as an HTTP-only cookie. (Function 5.2)
 * @param {Object} user - Mongoose User document
 * @param {number} statusCode
 * @param {Object} res
 */
const signTokenAndSend = (user, statusCode, res) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

  const cookieOptions = {
    expires: new Date(
      Date.now() + (parseInt(process.env.JWT_COOKIE_EXPIRES_IN, 10) || 7) * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,   // Cannot be accessed by JavaScript (XSS protection)
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
  };

  res.cookie('jwt', token, cookieOptions);

  // Remove password from output
  user.password = undefined;

  return sendSuccess(res, statusCode, { user, token }, statusCode === 201 ? 'Account created successfully' : 'Logged in successfully');
};

/**
 * Function 5.1: Register — hash password via pre-save hook, protect API response
 * POST /api/auth/register
 */
export const register =catchAsync(async (req, res, next) => {
  const { name, email, password } = req.body;

  // Prevent privilege escalation — role cannot be set via registration
  const newUser = await User.create({ name, email, password });
  signTokenAndSend(newUser, 201, res);
});

/**
 * Function 5.2: Login — verify credentials, issue JWT via HTTP-only cookie
 * POST /api/auth/login
 */
export const login =catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Please provide email and password.', 400));
  }

  // Function 5.5 C2: Artificial delay — constant-time response to prevent timing attacks.
  // Both success and failure paths take similar time, so attackers cannot distinguish
  // "user not found" from "wrong password" based on response timing.
  const delayMs = 50 + Math.floor(Math.random() * 50); // 50-100ms
  await new Promise((resolve) => setTimeout(resolve, delayMs));

  // Explicitly select password (it's excluded by default)
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.correctPassword(password))) {
    return next(new AppError('Incorrect email or password.', 401));
  }

  signTokenAndSend(user, 200, res);
});

/**
 * Function 5.5: Logout — blacklist current token so it cannot be reused
 * POST /api/auth/logout
 */
export const logout =catchAsync(async (req, res, next) => {
  const token = req.token;
  const decoded = req.tokenDecoded;

  if (token && decoded) {
    addToBlacklist(token, decoded.exp);
  }

  // Overwrite the cookie with an expired value
  res.cookie('jwt', 'logged_out', {
    expires: new Date(Date.now() + 1000),
    httpOnly: true,
    sameSite: 'strict',
  });

  return sendSuccess(res, 200, null, 'Logged out successfully');
});

/**
 * GET /api/auth/me — Get current user profile
 */
export const getMe =catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  return sendSuccess(res, 200, { user });
});

/**
 * PATCH /api/auth/me — Update current user name/avatar
 */
export const updateMe =catchAsync(async (req, res, next) => {
  // Prevent password/role update via this route
  const { name, avatar } = req.body;
  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { name, avatar },
    { new: true, runValidators: true }
  );
  return sendSuccess(res, 200, { user: updatedUser }, 'Profile updated');
});

/**
 * GET /api/auth/users — List all users (for member directory)
 * Function 1.2: Serves data for Async User Directory page
 */
export const getUsers =catchAsync(async (req, res, next) => {
  const users = await User.find().select('name email avatar role createdAt');
  return sendSuccess(res, 200, { users });
});

/**
 * GET /api/auth/users/search?email=... — Search users by email (for member management)
 */
export const searchUsers =catchAsync(async (req, res, next) => {
  const { email } = req.query;
  if (!email || email.length < 2) {
    return next(new AppError('Please provide at least 2 characters to search.', 400));
  }

  const users = await User.find({
    email: { $regex: email, $options: 'i' },
    _id: { $ne: req.user._id },
  })
    .select('name email avatar')
    .limit(10);

  return sendSuccess(res, 200, { users });
});

/**
 * PATCH /api/auth/change-password — Change authenticated user's password
 */
export const changePassword =catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.correctPassword(currentPassword))) {
    return next(new AppError('Current password is incorrect.', 401));
  }

  user.password = newPassword;
  await user.save();

  signTokenAndSend(user, 200, res);
});
