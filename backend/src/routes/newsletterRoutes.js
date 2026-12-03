import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  exportSubscribersCsv,
  getNewsletterSubscribers,
  subscribeNewsletter,
  updateSubscriberStatus,
} from '../controllers/newsletterController.js';
import { authenticateAdmin, requireRole } from '../middleware/auth.js';
import { newsletterLimiter } from '../middleware/rateLimiter.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.post(
  '/subscribe',
  newsletterLimiter,
  [
    body('email').isEmail().withMessage('A valid email address is required.').normalizeEmail(),
    body('consent')
      .custom((val) => val === true)
      .withMessage('Explicit consent is required to subscribe.'),
  ],
  handleValidationErrors,
  subscribeNewsletter
);

router.get(
  '/subscribers',
  authenticateAdmin,
  requireRole('admin', 'editor'),
  getNewsletterSubscribers
);

router.get(
  '/subscribers/export',
  authenticateAdmin,
  requireRole('admin', 'editor'),
  exportSubscribersCsv
);

router.patch(
  '/subscribers/:id/status',
  authenticateAdmin,
  requireRole('admin'),
  [
    param('id').isMongoId().withMessage('Invalid subscriber ID.'),
    body('status').isIn(['active', 'unsubscribed']).withMessage('Status must be active or unsubscribed.'),
  ],
  handleValidationErrors,
  updateSubscriberStatus
);

export default router;
