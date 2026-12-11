import type { NextApiRequest, NextApiResponse } from 'next';
import app from '../../../server/src/app';
import { initDb } from '../../../server/src/lib/db';

let databaseReady: Promise<void> | undefined;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  databaseReady ??= initDb();

  try {
    await databaseReady;
  } catch (error) {
    databaseReady = undefined;
    console.error('Database initialization failed:', error);
    res.status(500).json({ error: 'Database initialization failed' });
    return;
  }

  // Next API routes include /api in req.url, which matches the Express mount.
  return app(req as never, res as never);
}
