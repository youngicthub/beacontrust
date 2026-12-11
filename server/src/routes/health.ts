import { Router, type Request, type Response } from 'express';

const router = Router();

function health(_req: Request, res: Response) {
  res.json({ ok: true });
}

router.get('/healthz', health);
router.get('/health', health);

export default router;
