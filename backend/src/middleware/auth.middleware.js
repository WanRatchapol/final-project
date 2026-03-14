import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';
import AppError from '../utils/appError.js';
import catchAsync from '../utils/catchAsync.js';
import { isBlacklisted } from '../utils/tokenBlacklist.js';

/**
 * Function 5.3: protect middleware
 * Verifies JWT from HTTP-only cookie, checks blacklist,
 * confirms user still exists, and checks for password changes.
 */
export const protect = catchAsync(async (req, res, next) => {
  // 1) Get token from cookie (preferred) or Authorization header
  let token;
  if (req.cookies && req.cookies.jwt) {
    token = req.cookies.jwt;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new AppError('You are not logged in. Please log in to access this resource.', 401));
  }

  // 2) Check if token has been blacklisted (logged out)
  if (isBlacklisted(token)) {
    return next(new AppError('Your session has been invalidated. Please log in again.', 401));
  }

  // 3) Verify token signature and expiry
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Your session has expired. Please log in again.', 401));
    }
    return next(new AppError('Invalid authentication token. Please log in again.', 401));
  }

  // 4) Check if user still exists in database
  const currentUser = await User.findById(decoded.id).select('+passwordChangedAt');
  if (!currentUser) {
    return next(new AppError('The user belonging to this token no longer exists.', 401));
  }

  // 5) Check if user changed password after token was issued
  if (currentUser.changedPasswordAfter(decoded.iat)) {
    return next(new AppError('Password was recently changed. Please log in again.', 401));
  }

  // 6) Attach user and token to request for downstream middleware
  req.user = currentUser;
  req.token = token;
  req.tokenDecoded = decoded;
  next();
});

/**
 * Function 5.4: restrictTo factory
 * Returns a middleware that checks if req.user.role is in the allowed list.
 * Using Factory Function pattern for reusability across routes.
 *
 * @param {...string} roles - Allowed roles (e.g. 'admin', 'user')
 * @returns {Function} Express middleware
 */
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action.', 403)
      );
    }
    next();
  };
};

/**
 * Middleware: Verify that the current user is the trip owner or an admin.
 * Used for delete/update operations that require ownership. (Function 5.4, RBAC)
 */
export const requireTripOwner = catchAsync(async (req, res, next) => {
  const { default: Trip } = await import('../models/Trip.model.js');
  const trip = await Trip.findById(req.params.id || req.params.tripId);

  if (!trip) {
    return next(new AppError('Trip not found.', 404));
  }

  if (trip.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('Only the trip owner can perform this action.', 403));
  }

  req.trip = trip;
  next();
});
