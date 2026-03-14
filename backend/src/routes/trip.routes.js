import express from 'express';
const router = express.Router();
import * as tripController from '../controllers/trip.controller.js';
import expenseRoutes from './expense.routes.js';
import settlementRoutes from './settlement.routes.js';
import { protect, restrictTo, requireTripOwner } from '../middleware/auth.middleware.js';

// All trip routes require authentication
router.use(protect);

// Nested resources — mounted here so :tripId is propagated via mergeParams
router.use('/:tripId/expenses', expenseRoutes);
router.use('/:tripId/settlement', settlementRoutes);

// Collection routes
router.route('/')
  .get(tripController.getTrips)      // GET  /api/trips  (paginated + $all filter)
  .post(tripController.createTrip);  // POST /api/trips

// Document routes
router.route('/:id')
  .get(tripController.getTrip)
  .patch(requireTripOwner, tripController.updateTrip)
  .delete(requireTripOwner, tripController.softDeleteTrip); // Function 4.2: soft delete

// Hard delete — admin only (Function 5.4 + 4.2)
router.delete('/:id/hard', restrictTo('admin'), tripController.hardDeleteTrip);

// Member management (Function 4.3: atomic $addToSet/$pull)
router.post('/:id/members', requireTripOwner, tripController.addMember);
router.delete('/:id/members/:userId', requireTripOwner, tripController.removeMember);

export default router;
