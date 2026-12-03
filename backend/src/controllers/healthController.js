import { checkDBHealth } from '../config/db.js';

export async function getHealth(req, res) {
  const db = await checkDBHealth();
  const statusCode = db.healthy ? 200 : 503;

  return res.status(statusCode).json(db);
}
