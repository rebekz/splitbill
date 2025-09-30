import type { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { logger } from '../config/logger';
import type { ApiError } from '@split/shared';

export const errorHandler: ErrorRequestHandler = (
  error: Error & { code?: string; details?: any; statusCode?: number },
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  const requestId = (req as any).id || crypto.randomUUID();
  const statusCode = error.statusCode || 500;

  logger.error({
    err: error,
    requestId,
    path: req.path,
    method: req.method,
  }, 'Request error');

  const apiError: ApiError = {
    error: {
      code: error.code || 'INTERNAL_ERROR',
      message: error.message || 'An unexpected error occurred',
      details: error.details,
      timestamp: new Date().toISOString(),
      requestId,
    },
  };

  res.status(statusCode).json(apiError);
};
