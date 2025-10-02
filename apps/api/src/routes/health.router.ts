import { Router } from 'express';
import type { HealthCheckResponse } from '@split/shared';

const router = Router();

router.get('/', (req, res) => {
  const health: HealthCheckResponse = {
    status: 'ok',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    services: {
      database: 'up',
      redis: 'up',
      storage: 'up',
    },
  };

  res.status(200).json(health);
});

export { router as healthRouter };
