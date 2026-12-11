import type { VercelRequest, VercelResponse } from '@vercel/node';
import app from '../server/src/app.js';
import { initDb } from '../server/src/lib/db.js';

let databaseReady: Promise<void> | undefined;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  databaseReady ??= initDb();

  try {
    await databaseReady;
  } catch (error) {
    databaseReady = undefined;
    console.error('Database initialization failed:', error);
    res.status(500).json({ error: 'Database initialization failed' });
    return;
  }

  // Vercel normally preserves the /api prefix. Keep the handler compatible
  // with runtimes that pass only the catch-all remainder to the function.
  if (req.url && !req.url.startsWith('/api')) {
    req.url = `/api${req.url.startsWith('/') ? '' : '/'}${req.url}`;
  }

  return app(req, res);
}
