import express from 'express';
import { createEmployee, deleteEmployee, listEmployees, updateEmployee } from '../controllers/employeeController.js';
import { authenticate, authorizeRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, authorizeRole(['Admin']), listEmployees);
router.post('/', authenticate, authorizeRole(['Admin']), createEmployee);
router.put('/:id', authenticate, authorizeRole(['Admin']), updateEmployee);
router.delete('/:id', authenticate, authorizeRole(['Admin']), deleteEmployee);

export default router;
