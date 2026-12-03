import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  deleteContactMessage,
  getContactMessages,
  submitContactMessage,
  updateContactMessageStatus,
} from '../controllers/contactController.js';
import { authenticateAdmin, requireRole } from '../middleware/auth.js';
import { contactLimiter } from '../middleware/rateLimiter.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.post(
  '/',
  contactLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters.'),
    body('email').isEmail().withMessage('A valid email address is required.').normalizeEmail(),
    body('subject').optional().trim().isLength({ max: 160 }).withMessage('Subject cannot exceed 160 characters.'),
    body('message').trim().isLength({ min: 10, max: 3000 }).withMessage('Message must be 10–3000 characters.'),
  ],
  handleValidationErrors,
  submitContactMessage
);

router.get('/', authenticateAdmin, requireRole('admin', 'editor'), getContactMessages);

router.patch(
  '/:id/status',
  authenticateAdmin,
  requireRole('admin', 'editor'),
  [
    param('id').isMongoId().withMessage('Invalid message ID.'),
    body('status').isIn(['new', 'read', 'archived']).withMessage('Status must be new, read, or archived.'),
  ],
  handleValidationErrors,
  updateContactMessageStatus
);

router.delete(
  '/:id',
  authenticateAdmin,
  requireRole('admin'),
  [param('id').isMongoId().withMessage('Invalid message ID.')],
  handleValidationErrors,
  deleteContactMessage
);

export default router;
