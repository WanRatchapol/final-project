import express from 'express';
import * as gatewayController from '../controllers/gateway.controller.js';

const router = express.Router();

/**
 * Function 3.5: Dynamic API Gateway / Reverse Proxy routes
 *
 * GET /api/gateway/:resource      — proxy list (posts, users, todos)
 * GET /api/gateway/:resource/:id  — proxy single item by ID
 */
router.get('/:resource', gatewayController.proxyResource);
router.get('/:resource/:id', gatewayController.proxyResourceById);

export default router;
