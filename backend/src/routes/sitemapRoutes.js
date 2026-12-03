import { Router } from 'express';
import { getDynamicSitemap } from '../controllers/sitemapController.js';

const router = Router();
router.get('/', getDynamicSitemap);

export default router;
