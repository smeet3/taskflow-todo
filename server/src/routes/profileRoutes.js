import { Router } from 'express';
import { body } from 'express-validator';
import {
  getProfile,
  updateProfile,
  changePassword,
} from '../controllers/profileController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

// All profile routes require authentication
router.use(requireAuth);

const updateProfileRules = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters.'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .isLength({ max: 120 })
    .withMessage('Email cannot exceed 120 characters.'),
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 240 })
    .withMessage('Bio cannot exceed 240 characters.'),
];

const changePasswordRules = [
  body('currentPassword').notEmpty().withMessage('Current password is required.'),
  body('newPassword')
    .notEmpty()
    .withMessage('New password is required.')
    .isLength({ min: 8, max: 128 })
    .withMessage('New password must be between 8 and 128 characters.'),
];

router.get('/', getProfile);
router.put('/', updateProfileRules, handleValidation, updateProfile);
router.put('/password', changePasswordRules, handleValidation, changePassword);

export default router;
