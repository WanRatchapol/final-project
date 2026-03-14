import express from 'express';
const router = express.Router();
import * as systemController from '../controllers/system.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';

// Public health check — no auth needed
router.get('/health', systemController.healthCheck);

// Admin-only system monitor (Function 5.4: restrictTo('admin'))
router.get('/info', protect, restrictTo('admin'), systemController.getSystemInfo);

export default router;
