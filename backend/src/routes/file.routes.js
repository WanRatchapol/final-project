import express from 'express';
import * as fileController from '../controllers/file.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * Function 3.4: Secure File Vault Streamer routes
 *
 * GET /api/files          — list available files (protected)
 * GET /api/files/:filename — stream/download a file (protected)
 */
router.get('/', protect, fileController.listFiles);
router.get('/:filename', protect, fileController.streamFile);

export default router;
