import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../config/logger';
import type { ReceiptSession } from '@split/shared';

const router = Router();

// POST /sessions - Create new session
router.post('/', async (req, res, next) => {
  try {
    const sessionId = uuidv4();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    const session: ReceiptSession = {
      id: sessionId,
      status: 'processing',
      merchantName: 'Processing...',
      subtotal: 0,
      tax: 0,
      tip: 0,
      discount: 0,
      createdAt: new Date().toISOString(),
      expiresAt: expiresAt.toISOString(),
      createdBy: 'anonymous',
    };

    logger.info({ sessionId }, 'Session created');
    
    res.status(201).json({
      session,
      token: sessionId, // Simplified for MVP
    });
  } catch (error) {
    next(error);
  }
});

// GET /sessions/:id - Get session details
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Mock response for MVP
    const session: ReceiptSession = {
      id,
      status: 'ready',
      merchantName: 'Sample Restaurant',
      subtotal: 100.00,
      tax: 8.50,
      tip: 15.00,
      discount: 0,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      createdBy: 'anonymous',
    };

    res.status(200).json(session);
  } catch (error) {
    next(error);
  }
});

export { router as sessionsRouter };
