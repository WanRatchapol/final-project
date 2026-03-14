import express from 'express';
const router = express.Router();
import * as currencyController from '../controllers/currency.controller.js';
import { protect } from '../middleware/auth.middleware.js';

// GET /api/currency/rates?base=USD
router.get('/rates', protect, currencyController.getRates);

// POST /api/currency/convert  { amount, from, to }
router.post('/convert', protect, currencyController.convertAmount);

export default router;
