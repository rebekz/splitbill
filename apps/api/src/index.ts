import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config';
import { logger } from './config/logger';
import { healthRouter } from './routes/health.router';
import { sessionsRouter } from './routes/sessions.router';
import { errorHandler } from './middleware/error-handler';

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: config.corsOrigins,
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/v1/health', healthRouter);
app.use('/v1/sessions', sessionsRouter);

// Error handling
app.use(errorHandler);

// Start server
app.listen(config.port, () => {
  logger.info(`API server running on port ${config.port}`);
  logger.info(`Environment: ${config.nodeEnv}`);
});

export { app };
