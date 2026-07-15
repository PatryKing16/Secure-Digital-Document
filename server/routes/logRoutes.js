import express from 'express';
import { listLogs } from '../controllers/logController.js';
import { authenticate, authorizeRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, authorizeRole(['Admin']), listLogs);

export default router;
