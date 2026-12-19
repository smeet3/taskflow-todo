import { Router } from 'express';
import { body } from 'express-validator';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  toggleTaskComplete,
  deleteTask,
} from '../controllers/taskController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { handleValidation } from '../middleware/validate.js';
import { PRIORITIES } from '../models/Task.js';

const router = Router();

// Every task endpoint strictly requires authentication
router.use(requireAuth);

const createTaskRules = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title is required.')
    .isLength({ max: 120 })
    .withMessage('Task title cannot exceed 120 characters.'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters.'),
  body('priority')
    .optional()
    .trim()
    .toLowerCase()
    .isIn(PRIORITIES)
    .withMessage('Priority must be low, medium, or high.'),
  body('dueDate')
    .notEmpty()
    .withMessage('Due date and time are required.')
    .isISO8601()
    .withMessage('Due date must be a valid date/time.'),
];

const updateTaskRules = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Task title cannot be empty.')
    .isLength({ max: 120 })
    .withMessage('Task title cannot exceed 120 characters.'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters.'),
  body('priority')
    .optional()
    .trim()
    .toLowerCase()
    .isIn(PRIORITIES)
    .withMessage('Priority must be low, medium, or high.'),
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Due date must be a valid date/time.'),
  body('completed')
    .optional()
    .isBoolean()
    .withMessage('Completed must be a boolean.'),
];

router.get('/', getTasks);
router.get('/:id', getTaskById);
router.post('/', createTaskRules, handleValidation, createTask);
router.put('/:id', updateTaskRules, handleValidation, updateTask);
router.patch('/:id/toggle', toggleTaskComplete);
router.delete('/:id', deleteTask);

export default router;
