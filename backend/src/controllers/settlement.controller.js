import mongoose from 'mongoose';
import Expense from '../models/Expense.model.js';
import Trip from '../models/Trip.model.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/appError.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Function 4.5: Aggregation Pipeline — Debt Settlement Calculation
 *
 * Calculates the minimum number of transactions needed to settle all debts,
 * using MongoDB Aggregation Pipeline for computation at the database level.
 * This avoids pulling large datasets into Node.js for manual processing.
 *
 * GET /api/trips/:tripId/settlement
 */
export const getSettlement = catchAsync(async (req, res, next) => {
  const { tripId } = req.params;

  const trip = await Trip.findById(tripId).populate('members', 'name email avatar');
  if (!trip) return next(new AppError('Trip not found.', 404));

  /**
   * Aggregation Pipeline steps:
   * 1. Match non-deleted expenses for this trip
   * 2. Unwind splits array so each split becomes its own document
   * 3. Group by (paidBy, splitUser) to sum amounts owed
   * 4. Project into a clean debt ledger format
   */
  const rawDebts = await Expense.aggregate([
    // Stage 1: Filter expenses for this trip
    { $match: { trip: trip._id, isDeleted: { $ne: true } } },

    // Stage 2: Unwind splits so each member's share is a separate document
    { $unwind: '$splits' },

    // Stage 3: Exclude settled splits
    { $match: { 'splits.settled': { $ne: true } } },

    // Stage 4: Exclude self-payments (paidBy == splits.user)
    {
      $match: {
        $expr: { $ne: ['$paidBy', '$splits.user'] },
      },
    },

    // Stage 5: Group by (debtor, creditor) and sum total owed
    {
      $group: {
        _id: {
          debtor: '$splits.user',
          creditor: '$paidBy',
        },
        totalOwed: { $sum: '$splits.share' },
      },
    },

    // Stage 6: Project into readable format
    {
      $project: {
        _id: 0,
        debtor: '$_id.debtor',
        creditor: '$_id.creditor',
        totalOwed: { $round: ['$totalOwed', 2] },
      },
    },

    // Stage 7: Sort by amount for UI display
    { $sort: { totalOwed: -1 } },
  ]);

  // Post-aggregation: Build net balance dictionary and minimize transactions
  const balances = {}; // userId -> net balance (positive = owed TO them, negative = they OWE)

  rawDebts.forEach(({ debtor, creditor, totalOwed }) => {
    const debtorId = debtor.toString();
    const creditorId = creditor.toString();

    balances[debtorId] = (balances[debtorId] || 0) - totalOwed;
    balances[creditorId] = (balances[creditorId] || 0) + totalOwed;
  });

  // Minimum transactions algorithm (greedy)
  const transactions = [];
  const creditors = [];
  const debtors = [];

  Object.entries(balances).forEach(([userId, balance]) => {
    if (balance > 0.01) creditors.push({ userId, amount: balance });
    else if (balance < -0.01) debtors.push({ userId, amount: Math.abs(balance) });
  });

  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  while (creditors.length > 0 && debtors.length > 0) {
    const creditor = creditors[0];
    const debtor = debtors[0];
    const transferAmount = Math.min(creditor.amount, debtor.amount);

    transactions.push({
      from: debtor.userId,
      to: creditor.userId,
      amount: Math.round(transferAmount * 100) / 100,
      currency: trip.baseCurrency,
    });

    creditor.amount -= transferAmount;
    debtor.amount -= transferAmount;

    if (creditor.amount < 0.01) creditors.shift();
    if (debtor.amount < 0.01) debtors.shift();
  }

  // Summary stats from aggregation
  const summary = await Expense.aggregate([
    { $match: { trip: trip._id, isDeleted: { $ne: true } } },
    {
      $group: {
        _id: null,
        totalExpenses: { $sum: 1 },
        totalAmount: { $sum: '$amountInBaseCurrency' },
        avgExpense: { $avg: '$amountInBaseCurrency' },
        byCategory: {
          $push: { category: '$category', amount: '$amountInBaseCurrency' },
        },
      },
    },
  ]);

  return sendSuccess(res, 200, {
    tripId,
    currency: trip.baseCurrency,
    summary: summary[0] || { totalExpenses: 0, totalAmount: 0, avgExpense: 0 },
    netBalances: balances,
    transactions,
    rawDebts,
  });
});

/**
 * Function 4.5: Per-member expense summary using Aggregation Pipeline
 * GET /api/trips/:tripId/settlement/summary
 */
export const getMemberSummary = catchAsync(async (req, res, next) => {
  const { tripId } = req.params;

  const trip = await Trip.findById(tripId);
  if (!trip) return next(new AppError('Trip not found.', 404));

  const memberSummary = await Expense.aggregate([
    { $match: { trip: new mongoose.Types.ObjectId(tripId), isDeleted: { $ne: true } } },
    {
      $group: {
        _id: '$paidBy',
        totalPaid: { $sum: '$amountInBaseCurrency' },
        expenseCount: { $sum: 1 },
        categories: { $addToSet: '$category' },
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        name: '$user.name',
        email: '$user.email',
        avatar: '$user.avatar',
        totalPaid: { $round: ['$totalPaid', 2] },
        expenseCount: 1,
        categories: 1,
      },
    },
    { $sort: { totalPaid: -1 } },
  ]);

  return sendSuccess(res, 200, { memberSummary });
});
