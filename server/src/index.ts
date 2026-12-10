import app from './app.js';
import { logger } from './lib/logger.js';
import { initDb } from './lib/db.js';

const rawPort = process.env['PORT'];
const port = rawPort ? Number(rawPort) : 8080;

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

(async () => {
  try {
    await initDb();
    logger.info('Database schema ready');
  } catch (err) {
    logger.error({ err }, 'Database init failed');
    process.exit(1);
  }

  app.listen(port, (err) => {
    if (err) {
      logger.error({ err }, 'Error listening on port');
      process.exit(1);
    }
    logger.info({ port }, 'Server listening');
  });
})();
