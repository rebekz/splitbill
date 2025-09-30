import dotenv from 'dotenv';

dotenv.config();

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '4000', 10),
  sessionJwtSecret: process.env.SESSION_JWT_SECRET || 'dev-secret-change-me',
  corsOrigins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
  
  database: {
    url: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/split',
  },
  
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },
  
  gcp: {
    projectId: process.env.GCP_PROJECT_ID || 'split-billing-dev',
    receiptBucket: process.env.GCS_RECEIPT_BUCKET || 'split-receipts-dev',
    ocrTopic: process.env.PUBSUB_OCR_TOPIC || 'projects/demo/topics/ocr-jobs',
    adjustmentTopic: process.env.PUBSUB_ADJUSTMENT_TOPIC || 'projects/demo/topics/adjustment-jobs',
  },
  
  ai: {
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    geminiEndpoint: process.env.GEMINI_API_ENDPOINT || 'https://us-central1-aiplatform.googleapis.com',
  },
  
  logLevel: process.env.LOG_LEVEL || 'info',
};
