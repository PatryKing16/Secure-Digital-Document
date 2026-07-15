import express from 'express';
import { getAdminDashboard, getEmployeeDashboard } from '../controllers/dashboardController.js';
import { authenticate, authorizeRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/admin', authenticate, authorizeRole(['Admin']), getAdminDashboard);
router.get('/employee', authenticate, authorizeRole(['Employee']), getEmployeeDashboard);

export default router;
