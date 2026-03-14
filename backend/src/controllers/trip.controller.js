import mongoose from 'mongoose';
import Trip from '../models/Trip.model.js';
import Expense from '../models/Expense.model.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/appError.js';
import { sendSuccess, sendPaginated } from '../utils/apiResponse.js';

/**
 * Function 4.1: Create trip with Mongoose validation
 * Function 4.3: Atomic update — add owner as first member atomically
 * POST /api/trips
 */
export const createTrip = catchAsync(async (req, res, next) => {
  const { name, description, destination, startDate, endDate, baseCurrency, tags, status, coverImage } = req.body;

  // Use a session for atomic creation (Function 4.3)
  const session = await mongoose.startSession();
  let trip;
  try {
    await session.withTransaction(async () => {
      [trip] = await Trip.create(
        [
          {
            name,
            description,
            destination,
            startDate,
            endDate,
            baseCurrency,
            tags,
            status,
            coverImage,
            owner: req.user._id,
            members: [req.user._id], // owner is always a member
          },
        ],
        { session }
      );
    });
  } finally {
    await session.endSession();
  }

  return sendSuccess(res, 201, { trip }, 'Trip created successfully');
});

/**
 * Function 4.4: List all trips — supports pagination, $all tag filter
 * GET /api/trips?page=1&limit=10&tags=beach,hiking&status=active
 */
export const getTrips = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  // Build query filter
  const filter = {
    $or: [{ owner: req.user._id }, { members: req.user._id }],
  };

  // Function 4.4: $all operator for tag filtering
  if (req.query.tags) {
    const tagList = req.query.tags.split(',').map((t) => t.trim());
    filter.tags = { $all: tagList };
  }
  if (req.query.status) filter.status = req.query.status;

  // Search by trip name (Function 2.5: URL-synced search)
  if (req.query.search) {
    filter.name = { $regex: req.query.search, $options: 'i' };
  }

  // Run count and query in parallel (Function 3.4 — async efficiency)
  const [trips, total] = await Promise.all([
    Trip.find(filter)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Trip.countDocuments(filter),
  ]);

  return sendPaginated(res, 200, { trips }, {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    hasNextPage: page < Math.ceil(total / limit),
    hasPrevPage: page > 1,
  });
});

/**
 * GET /api/trips/:id
 */
export const getTrip = catchAsync(async (req, res, next) => {
  const trip = await Trip.findById(req.params.id)
    .populate('owner', 'name email avatar')
    .populate('members', 'name email avatar');

  if (!trip) return next(new AppError('Trip not found.', 404));

  // Only owner or members can view the trip
  const isMember = trip.members.some((m) => m._id.toString() === req.user._id.toString());
  const isOwner = trip.owner._id.toString() === req.user._id.toString();

  if (!isMember && !isOwner && req.user.role !== 'admin') {
    return next(new AppError('You are not a member of this trip.', 403));
  }

  return sendSuccess(res, 200, { trip });
});

/**
 * Function 4.3: Atomic update — update trip fields safely
 * PATCH /api/trips/:id
 */
export const updateTrip = catchAsync(async (req, res, next) => {
  const allowedFields = ['name', 'description', 'destination', 'startDate', 'endDate', 'baseCurrency', 'tags', 'status', 'coverImage'];

  const trip = await Trip.findById(req.params.id);
  if (!trip) return next(new AppError('Trip not found.', 404));

  // Use document-level update so endDate validator can reference this.startDate
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) trip[field] = req.body[field];
  });

  // If startDate changed but endDate didn't, force endDate re-validation
  if (req.body.startDate && !req.body.endDate) {
    trip.markModified('endDate');
  }

  await trip.save();
  await trip.populate('owner', 'name email avatar');
  await trip.populate('members', 'name email avatar');

  return sendSuccess(res, 200, { trip }, 'Trip updated successfully');
});

/**
 * Function 4.2: Soft delete a trip
 * DELETE /api/trips/:id  (soft delete — sets isDeleted=true, deletedAt=now)
 */
export const softDeleteTrip = catchAsync(async (req, res, next) => {
  const trip = req.trip; // attached by requireTripOwner middleware
  await trip.softDelete();
  return sendSuccess(res, 200, null, 'Trip deleted successfully');
});

/**
 * Function 4.2: Hard delete (admin only)
 * DELETE /api/trips/:id/hard
 */
export const hardDeleteTrip = catchAsync(async (req, res, next) => {
  const trip = await Trip.findByIdAndDelete(req.params.id);
  if (!trip) return next(new AppError('Trip not found.', 404));
  return sendSuccess(res, 200, null, 'Trip permanently deleted');
});

/**
 * POST /api/trips/:id/members — Add a member to the trip
 * Function 4.3: Atomic update with $addToSet
 */
export const addMember = catchAsync(async (req, res, next) => {
  const { userId } = req.body;
  if (!userId) return next(new AppError('userId is required.', 400));

  const trip = await Trip.findByIdAndUpdate(
    req.params.id,
    { $addToSet: { members: userId } }, // $addToSet prevents duplicates
    { new: true, runValidators: true }
  ).populate('members', 'name email avatar');

  if (!trip) return next(new AppError('Trip not found.', 404));

  return sendSuccess(res, 200, { trip }, 'Member added successfully');
});

/**
 * DELETE /api/trips/:id/members/:userId — Remove a member from the trip
 */
export const removeMember = catchAsync(async (req, res, next) => {
  const existingTrip = await Trip.findById(req.params.id);
  if (!existingTrip) return next(new AppError('Trip not found.', 404));

  if (existingTrip.owner.toString() === req.params.userId) {
    return next(new AppError('Cannot remove the trip owner from members.', 400));
  }

  const trip = await Trip.findByIdAndUpdate(
    req.params.id,
    { $pull: { members: req.params.userId } },
    { new: true }
  ).populate('members', 'name email avatar');

  return sendSuccess(res, 200, { trip }, 'Member removed successfully');
});
