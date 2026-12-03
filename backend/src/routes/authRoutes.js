import { Router } from 'express';
import { body } from 'express-validator';
import { getCurrentAdmin, loginAdmin, logoutAdmin } from '../controllers/authController.js';
import { authenticateAdmin } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.post(
  '/login',
  authLimiter,
  [
    body('name').trim().notEmpty().withMessage('Admin name is required.'),
    body('email')
      .trim()
      .isEmail()
      .withMessage('A valid email is required.')
      .toLowerCase(),
    body('password').isString().notEmpty().withMessage('Password is required.'),
  ],
  handleValidationErrors,
  loginAdmin
);

router.get('/me', authenticateAdmin, getCurrentAdmin);
router.post('/logout', authenticateAdmin, logoutAdmin);

export default router;
