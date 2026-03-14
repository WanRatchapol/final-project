import express from 'express';
const router = express.Router();
import * as authController from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { loginRateLimiter } from '../middleware/rateLimiter.middleware.js';

// Public routes
router.post('/register', authController.register);
router.post('/login', loginRateLimiter, authController.login); // Function 5.5: brute force

// Protected routes — require valid JWT
router.use(protect);
router.post('/logout', authController.logout);       // Function 5.5: token blacklist
router.get('/me', authController.getMe);
router.get('/users', authController.getUsers);            // Function 1.2: member directory
router.get('/users/search', authController.searchUsers);
router.patch('/me', authController.updateMe);
router.patch('/change-password', authController.changePassword);

export default router;
