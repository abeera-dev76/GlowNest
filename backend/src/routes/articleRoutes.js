import { Router } from 'express';
import { param } from 'express-validator';
import {
  getPublishedArticleBySlug,
  getPublishedArticles,
} from '../controllers/articleController.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.get('/', getPublishedArticles);

router.get(
  '/:slug',
  [param('slug').trim().notEmpty().withMessage('Article slug is required.')],
  handleValidationErrors,
  getPublishedArticleBySlug
);

export default router;
