import { Router } from 'express';
import { getAdminStats } from '../controllers/adminStatsController.js';
import { authenticateAdmin, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateAdmin, requireRole('admin', 'editor'), getAdminStats);

export default router;
