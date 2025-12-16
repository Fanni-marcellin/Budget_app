import express from 'express';
import { getAdminDashboard, getUserDashboard } from '../controllers/dashboardController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

// Dashboard Admin (avec filtres optionnels)
router.get('/admin', authMiddleware, roleMiddleware(['ADMIN']), getAdminDashboard);

// Dashboard User (automatiquement filtré par sa commune)
router.get('/user', authMiddleware, roleMiddleware(['USER']), getUserDashboard);

export default router;