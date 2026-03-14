import express from 'express';
const router = express.Router({ mergeParams: true }); // mergeParams: access :tripId from parent
import * as expenseController from '../controllers/expense.controller.js';
import { restrictTo } from '../middleware/auth.middleware.js';

// Note: protect middleware is applied by the parent trip.routes.js

router.route('/')
  .get(expenseController.getExpenses)   // GET  /api/trips/:tripId/expenses
  .post(expenseController.createExpense); // POST /api/trips/:tripId/expenses

router.route('/:id')
  .get(expenseController.getExpense)
  .patch(expenseController.updateExpense)
  .delete(expenseController.softDeleteExpense); // Function 4.2: soft delete

// Hard delete — admin only
router.delete('/:id/hard', restrictTo('admin'), expenseController.hardDeleteExpense);

// Settle a specific split
router.patch('/:id/settle', expenseController.settleExpenseSplit);

export default router;
