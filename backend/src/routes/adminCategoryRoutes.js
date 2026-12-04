import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createCategory,
  deleteCategory,
  getAdminCategories,
  updateCategory,
} from '../controllers/categoryController.js';
import { authenticateAdmin, requireRole } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.use(authenticateAdmin);

router.get('/', requireRole('admin', 'editor'), getAdminCategories);

router.post(
  '/',
  requireRole('admin', 'editor'),
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Category name must be 2–80 characters.'),
    body('slug')
      .trim()
      .matches(/^[a-z0-9-]+$/)
      .withMessage('Category slug must contain only lowercase letters, numbers, and hyphens.'),
    body('description').optional().trim().isLength({ max: 300 }),
    body('image').optional({ checkFalsy: true }).isURL({ protocols: ['http', 'https'] }).withMessage('Image must be a valid URL.'),
    body('isActive').optional().isBoolean().withMessage('isActive must be a boolean.'),
  ],
  handleValidationErrors,
  createCategory
);

router.put(
  '/:id',
  requireRole('admin', 'editor'),
  [
    param('id').isMongoId().withMessage('Invalid category ID.'),
    body('name').optional().trim().isLength({ min: 2, max: 80 }),
    body('slug').optional().trim().matches(/^[a-z0-9-]+$/),
    body('description').optional().trim().isLength({ max: 300 }),
    body('image').optional({ checkFalsy: true }).isURL({ protocols: ['http', 'https'] }),
    body('isActive').optional().isBoolean(),
  ],
  handleValidationErrors,
  updateCategory
);

router.delete(
  '/:id',
  requireRole('admin'),
  [param('id').isMongoId().withMessage('Invalid category ID.')],
  handleValidationErrors,
  deleteCategory
);

export default router;
