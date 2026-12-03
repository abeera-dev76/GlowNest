import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createArticle,
  deleteArticle,
  getAllAdminArticles,
  updateArticle,
  updateArticleStatus,
} from '../controllers/articleController.js';
import { authenticateAdmin, requireRole } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';

const SLUG_REGEX = /^[a-z0-9-]+$/;

const router = Router();

router.use(authenticateAdmin);

router.get('/', requireRole('admin', 'editor'), getAllAdminArticles);

router.post(
  '/',
  requireRole('admin', 'editor'),
  [
    body('title').trim().isLength({ min: 5, max: 180 }).withMessage('Title must be 5–180 characters.'),
    body('slug')
      .trim()
      .matches(/^[a-z0-9-]+$/)
      .withMessage('Slug must contain only lowercase letters, numbers, and hyphens.'),
    body('excerpt').trim().isLength({ min: 10, max: 400 }).withMessage('Excerpt must be 10–400 characters.'),
    body('content').isArray({ min: 1 }).withMessage('Content must be a non-empty array of blocks.'),
    body('content.*.text').trim().notEmpty().withMessage('Content blocks cannot be empty.'),
    body('featuredImage.url').isURL({ protocols: ['http', 'https'] }).withMessage('Valid featuredImage.url is required.'),
    body('featuredImage.alt').trim().notEmpty().withMessage('featuredImage.alt is required.'),
    body('category')
      .trim()
      .matches(SLUG_REGEX)
      .withMessage('Category must be a valid slug.'),
    body('status').optional().isIn(['draft', 'review', 'published']).withMessage('Invalid status.'),
  ],
  handleValidationErrors,
  createArticle
);

router.put(
  '/:id',
  requireRole('admin', 'editor'),
  [
    param('id').isMongoId().withMessage('Invalid article ID.'),
    body('title').optional().trim().isLength({ min: 5, max: 180 }),
    body('slug').optional().trim().matches(/^[a-z0-9-]+$/),
    body('category').optional().trim().matches(SLUG_REGEX),
    body('status').optional().isIn(['draft', 'review', 'published']),
  ],
  handleValidationErrors,
  updateArticle
);

router.patch(
  '/:id/status',
  requireRole('admin', 'editor'),
  [
    param('id').isMongoId().withMessage('Invalid article ID.'),
    body('status').isIn(['draft', 'review', 'published']).withMessage('Status must be draft, review, or published.'),
  ],
  handleValidationErrors,
  updateArticleStatus
);

router.delete(
  '/:id',
  requireRole('admin'),
  [param('id').isMongoId().withMessage('Invalid article ID.')],
  handleValidationErrors,
  deleteArticle
);

export default router;
