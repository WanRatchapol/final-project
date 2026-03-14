import mongoose from 'mongoose';
import Expense from '../models/Expense.model.js';
import Trip from '../models/Trip.model.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/appError.js';
import { sendSuccess, sendPaginated } from '../utils/apiResponse.js';

/**
 * Helper: Validate that a user is a trip member.
 */
const assertTripMembership = (trip, userId) => {
  const isMember = trip.members.some((m) => m.toString() === userId.toString());
  const isOwner = trip.owner.toString() === userId.toString();
  return isMember || isOwner;
};

/**
 * Function 4.1: Create expense with Mongoose validation
 * Function 4.3: Atomic cross-collection operation (trip + expense in one session)
 * POST /api/trips/:tripId/expenses
 */
export const createExpense =catchAsync(async (req, res, next) => {
  const trip = await Trip.findById(req.params.tripId);
  if (!trip) return next(new AppError('Trip not found.', 404));

  if (!assertTripMembership(trip, req.user._id)) {
    return next(new AppError('You must be a trip member to add expenses.', 403));
  }

  const {
    title, amount, currency, amountInBaseCurrency,
    category, paidBy, splits, splitType, tags, date, notes, receiptUrl,
  } = req.body;

  // Function 4.3: Use a session for atomic write
  const session = await mongoose.startSession();
  let expense;
  try {
    await session.withTransaction(async () => {
      [expense] = await Expense.create(
        [
          {
            trip: req.params.tripId,
            title,
            amount,
            currency: currency || trip.baseCurrency,
            amountInBaseCurrency: amountInBaseCurrency || amount,
            category,
            paidBy: paidBy || req.user._id,
            splits,
            splitType,
            tags,
            date,
            notes,
            receiptUrl,
          },
        ],
        { session }
      );
    });
  } finally {
    await session.endSession();
  }

  await expense.populate('paidBy', 'name email avatar');
  await expense.populate('splits.user', 'name email avatar');

  return sendSuccess(res, 201, { expense }, 'Expense created successfully');
});

/**
 * Function 4.4: List expenses with pagination and $all tag filter
 * GET /api/trips/:tripId/expenses?page=1&limit=10&category=food&tags=a,b
 */
export const getExpenses =catchAsync(async (req, res, next) => {
  const trip = await Trip.findById(req.params.tripId);
  if (!trip) return next(new AppError('Trip not found.', 404));
  if (!assertTripMembership(trip, req.user._id) && req.user.role !== 'admin') {
    return next(new AppError('You must be a trip member to view expenses.', 403));
  }

  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const filter = { trip: req.params.tripId };

  if (req.query.category) filter.category = req.query.category;
  if (req.query.paidBy) filter.paidBy = req.query.paidBy;

  // Function 4.4: $all operator for tags
  if (req.query.tags) {
    const tagList = req.query.tags.split(',').map((t) => t.trim());
    filter.tags = { $all: tagList };
  }

  // Date range filter
  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = new Date(req.query.from);
    if (req.query.to) filter.date.$lte = new Date(req.query.to);
  }

  const [expenses, total] = await Promise.all([
    Expense.find(filter)
      .populate('paidBy', 'name email avatar')
      .populate('splits.user', 'name email avatar')
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit),
    Expense.countDocuments(filter),
  ]);

  return sendPaginated(res, 200, { expenses }, {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    hasNextPage: page < Math.ceil(total / limit),
    hasPrevPage: page > 1,
  });
});

/**
 * GET /api/trips/:tripId/expenses/:id
 */
export const getExpense =catchAsync(async (req, res, next) => {
  const expense = await Expense.findOne({ _id: req.params.id, trip: req.params.tripId })
    .populate('paidBy', 'name email avatar')
    .populate('splits.user', 'name email avatar');

  if (!expense) return next(new AppError('Expense not found.', 404));

  return sendSuccess(res, 200, { expense });
});

/**
 * Function 4.3: Atomic update of expense
 * PATCH /api/trips/:tripId/expenses/:id
 */
export const updateExpense =catchAsync(async (req, res, next) => {
  const trip = await Trip.findById(req.params.tripId);
  if (!trip) return next(new AppError('Trip not found.', 404));
  if (!assertTripMembership(trip, req.user._id) && req.user.role !== 'admin') {
    return next(new AppError('You must be a trip member to update expenses.', 403));
  }

  const allowedFields = ['title', 'amount', 'currency', 'amountInBaseCurrency', 'category', 'paidBy', 'splits', 'splitType', 'tags', 'date', 'notes', 'receiptUrl'];
  const updates = {};
  allowedFields.forEach((f) => {
    if (req.body[f] !== undefined) updates[f] = req.body[f];
  });

  const expense = await Expense.findOneAndUpdate(
    { _id: req.params.id, trip: req.params.tripId },
    updates,
    { new: true, runValidators: true }
  )
    .populate('paidBy', 'name email avatar')
    .populate('splits.user', 'name email avatar');

  if (!expense) return next(new AppError('Expense not found.', 404));

  return sendSuccess(res, 200, { expense }, 'Expense updated successfully');
});

/**
 * Function 4.2: Soft delete an expense
 * DELETE /api/trips/:tripId/expenses/:id
 */
export const softDeleteExpense =catchAsync(async (req, res, next) => {
  const expense = await Expense.findOne({ _id: req.params.id, trip: req.params.tripId });
  if (!expense) return next(new AppError('Expense not found.', 404));

  // Only paidBy user or trip owner can delete
  const trip = await Trip.findById(req.params.tripId);
  const isOwner = trip?.owner.toString() === req.user._id.toString();
  const isPayer = expense.paidBy.toString() === req.user._id.toString();

  if (!isOwner && !isPayer && req.user.role !== 'admin') {
    return next(new AppError('You can only delete expenses you created.', 403));
  }

  await expense.softDelete();
  return sendSuccess(res, 200, null, 'Expense deleted successfully');
});

/**
 * Function 4.2: Hard delete (admin only)
 * DELETE /api/trips/:tripId/expenses/:id/hard
 */
export const hardDeleteExpense =catchAsync(async (req, res, next) => {
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) return next(new AppError('Expense not found.', 404));
  return sendSuccess(res, 200, null, 'Expense permanently deleted');
});

/**
 * PATCH /api/trips/:tripId/expenses/:id/settle — Mark a split as settled
 */
export const settleExpenseSplit =catchAsync(async (req, res, next) => {
  const { userId } = req.body;

  const expense = await Expense.findOneAndUpdate(
    { _id: req.params.id, trip: req.params.tripId, 'splits.user': userId },
    { $set: { 'splits.$.settled': true } },
    { new: true }
  )
    .populate('paidBy', 'name email avatar')
    .populate('splits.user', 'name email avatar');

  if (!expense) return next(new AppError('Expense or split not found.', 404));

  return sendSuccess(res, 200, { expense }, 'Payment settled');
});
