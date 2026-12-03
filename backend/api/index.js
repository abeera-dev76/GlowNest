import { createApp } from '../src/app.js';
import { connectDB } from '../src/config/db.js';

let cachedApp = null;
let dbPromise = null;

async function ensureDatabase() {
  if (!dbPromise) {
    dbPromise = connectDB().catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

export default async function handler(req, res) {
  try {
    await ensureDatabase();
  } catch (err) {
    return res.status(503).json({
      error: 'Database connection unavailable.',
      details: process.env.NODE_ENV === 'production' ? undefined : err.message,
    });
  }

  if (!cachedApp) {
    cachedApp = createApp();
  }

  return cachedApp(req, res);
}
