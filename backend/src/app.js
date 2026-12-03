import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { generalLimiter } from './middleware/rateLimiter.js';
import adminArticleRoutes from './routes/adminArticleRoutes.js';
import adminCategoryRoutes from './routes/adminCategoryRoutes.js';
import adminStatsRoutes from './routes/adminStatsRoutes.js';
import articleRoutes from './routes/articleRoutes.js';
import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import newsletterRoutes from './routes/newsletterRoutes.js';
import sitemapRoutes from './routes/sitemapRoutes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());

  const allowedOrigins = (
    process.env.CLIENT_URL ||
    process.env.CORS_ORIGIN ||
    'http://localhost:5173,http://localhost:4173'
  )
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use('/api', generalLimiter);

  app.use('/sitemap.xml', sitemapRoutes);
  app.use('/api/sitemap.xml', sitemapRoutes);
  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/articles', articleRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/admin/stats', adminStatsRoutes);
  app.use('/api/admin/articles', adminArticleRoutes);
  app.use('/api/admin/categories', adminCategoryRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/newsletter', newsletterRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
