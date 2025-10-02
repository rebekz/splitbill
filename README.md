# Split Billing Application

Instant receipt scanning and conversational split intelligence powered by AI.

## 🚀 Features

- **📸 Instant Capture**: Snap a photo of your receipt and let AI parse the details
- **💬 Smart Splitting**: Use natural language to adjust who owes what
- **🔗 Easy Sharing**: Share a link with friends to track payments

## 🏗️ Architecture

This is a hybrid monorepo built with:

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS (deployed on Vercel)
- **Backend**: Express, TypeScript, Prisma ORM (deployed on Google Cloud Run)
- **Database**: PostgreSQL (Cloud SQL)
- **Cache**: Redis (Memorystore)
- **Workers**: Python FastAPI for OCR (Vertex AI Gemini Flash) and NLP (OpenAI)
- **Infrastructure**: Google Cloud Platform (GCS, Pub/Sub, Cloud Run)

## 📋 Prerequisites

- Node.js 20+
- pnpm 9+
- Python 3.11+
- PostgreSQL 15+
- Redis 7+
- Google Cloud SDK (for production deployment)

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd split-billing-codex
```

### 2. Install dependencies

```bash
# Install Node.js dependencies
pnpm install

# Install Python dependencies for workers
cd apps/workers/ocr
pip install -e .

cd ../nlp
pip install -e .
```

### 3. Configure environment variables

```bash
# Copy example environment files
cp .env.example .env
cp apps/web/.env.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env
cp apps/workers/ocr/.env.example apps/workers/ocr/.env
cp apps/workers/nlp/.env.example apps/workers/nlp/.env
```

Edit the `.env` files with your actual values:

#### Required Environment Variables

**Frontend** (`apps/web/.env.local`):
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/v1
NEXT_PUBLIC_WS_URL=ws://localhost:4000/ws
```

**Backend** (`apps/api/.env`):
```env
SESSION_JWT_SECRET=your-secret-key-change-in-production
DATABASE_URL=postgresql://postgres:password@localhost:5432/split
REDIS_URL=redis://localhost:6379
GCS_RECEIPT_BUCKET=split-receipts-dev
PUBSUB_OCR_TOPIC=projects/demo/topics/ocr-jobs
PUBSUB_ADJUSTMENT_TOPIC=projects/demo/topics/adjustment-jobs
OPENAI_API_KEY=your-openai-key
GEMINI_API_ENDPOINT=https://us-central1-aiplatform.googleapis.com
GCP_PROJECT_ID=split-billing-dev
PORT=4000
```

**Workers**:
- OCR Worker: Configure GCP credentials and Gemini API access
- NLP Worker: Configure OpenAI API key

### 4. Set up the database

```bash
cd apps/api
pnpm exec prisma migrate dev --name init
pnpm exec prisma generate
```

### 5. Start local services

```bash
# Start PostgreSQL (if not running)
brew services start postgresql@15

# Start Redis (if not running)
brew services start redis
```

## 🚀 Development

### Start all services

```bash
pnpm dev
```

This will start:
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- Workers: OCR (port 8000), NLP (port 8001)

### Start individual services

```bash
# Frontend only
pnpm --filter @split/web dev

# Backend only
pnpm --filter @split/api dev

# OCR Worker
cd apps/workers/ocr
python src/main.py

# NLP Worker
cd apps/workers/nlp
python src/main.py
```

## 🧪 Testing

### Run all tests

```bash
pnpm test
```

### Run specific test suites

```bash
# Frontend unit tests
pnpm --filter @split/web test

# Backend tests
pnpm --filter @split/api test

# E2E tests
pnpm --filter @split/web test:e2e
```

### Lint code

```bash
pnpm lint
```

## 🏗️ Building

### Build all packages

```bash
pnpm build
```

### Build specific apps

```bash
pnpm --filter @split/web build
pnpm --filter @split/api build
```

## 🚢 Deployment

### Frontend (Vercel)

The frontend is automatically deployed to Vercel when pushing to the `main` branch.

Manual deployment:
```bash
cd apps/web
npx vercel deploy --prod
```

### Backend (Google Cloud Run)

The backend is automatically deployed via GitHub Actions.

Manual deployment:
```bash
cd apps/api
gcloud run deploy split-billing-api \
  --source . \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated
```

### Workers

Deploy workers as Cloud Run jobs:
```bash
# OCR Worker
cd apps/workers/ocr
gcloud run deploy split-billing-ocr \
  --source . \
  --region us-central1

# NLP Worker
cd apps/workers/nlp
gcloud run deploy split-billing-nlp \
  --source . \
  --region us-central1
```

## 📁 Project Structure

```
split-billing/
├── apps/
│   ├── web/              # Next.js PWA frontend
│   │   ├── src/
│   │   │   ├── app/      # Next.js App Router pages
│   │   │   ├── components/  # React components
│   │   │   ├── features/    # Feature modules
│   │   │   ├── hooks/       # Custom React hooks
│   │   │   └── services/    # API clients
│   │   └── tests/
│   ├── api/              # Express backend
│   │   ├── src/
│   │   │   ├── routes/   # API routes
│   │   │   ├── services/ # Business logic
│   │   │   ├── middleware/  # Express middleware
│   │   │   └── config/      # Configuration
│   │   ├── prisma/       # Database schema & migrations
│   │   └── tests/
│   └── workers/
│       ├── ocr/          # Python OCR worker
│       └── nlp/          # Python NLP worker
├── packages/
│   └── shared/           # Shared TypeScript types & utilities
├── .github/
│   └── workflows/        # CI/CD pipelines
├── docs/                 # Documentation
└── infrastructure/       # Terraform IaC (future)
```

## 🔧 Configuration

### Security

- All sensitive credentials should be stored in environment variables
- Use Secret Manager in production for GCP secrets
- Session tokens use JWT with httpOnly cookies
- CORS is configured to allow only approved origins

### Rate Limiting

- Implemented via Redis-backed sliding window
- Default: 60 requests per minute per session

### Data Retention

- Sessions expire after 24 hours
- Automatic cleanup via Cloud Scheduler (production)
- OCR images are deleted after processing

## 📊 Monitoring

### Health Checks

- Frontend: http://localhost:3000/api/health
- Backend: http://localhost:4000/v1/health
- OCR Worker: http://localhost:8000/health
- NLP Worker: http://localhost:8001/health

### Logging

- Structured JSON logging via Pino
- Log levels: debug, info, warn, error
- Configure via `LOG_LEVEL` environment variable

## 🤝 Contributing

1. Create a feature branch from `main`
2. Make your changes
3. Run tests: `pnpm test`
4. Run linter: `pnpm lint`
5. Commit with conventional commits format
6. Push and create a pull request

## 📝 License

Proprietary - All rights reserved

## 🆘 Support

For issues and questions, please refer to the documentation in the `docs/` directory or contact the development team.

## 🎯 Roadmap

- [x] Story 1.1: Foundation Scaffold Ready
- [ ] Story 1.2: Receipt Capture & OCR Pipeline
- [ ] Story 1.3: Initial Equal Split Display
- [ ] Story 2.1: Conversational Workspace
- [ ] Story 2.2: Natural Language Adjustment Engine
- [ ] Story 2.3: Manual Override & Audit Trail
- [ ] Story 3.1: Shareable Summary Link
- [ ] Story 3.2: Settlement Tracking
- [ ] Story 3.3: Data Retention & Privacy Controls
