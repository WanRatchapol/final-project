import express from 'express';
const router = express.Router({ mergeParams: true });
import * as settlementController from '../controllers/settlement.controller.js';

// Note: protect middleware is applied by the parent trip.routes.js

// GET /api/trips/:tripId/settlement         — full debt settlement + min transactions
router.get('/', settlementController.getSettlement);

// GET /api/trips/:tripId/settlement/summary — per-member payment summary
router.get('/summary', settlementController.getMemberSummary);

export default router;
