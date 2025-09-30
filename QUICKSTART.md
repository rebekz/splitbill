# Quick Start Guide

Get the Split Billing Application running locally in minutes.

## Prerequisites

- **Node.js**: 20.x or higher
- **pnpm**: 9.x or higher (`npm install -g pnpm@9`)
- **Python**: 3.11 or higher (for workers)
- **PostgreSQL**: 15.x (optional for MVP, required for production)
- **Redis**: 7.x (optional for MVP, required for production)

## Step 1: Install Dependencies

```bash
# Install Node.js dependencies
pnpm install
```

## Step 2: Set Up Environment Variables

```bash
# Copy environment files
cp apps/web/.env.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env

# Edit the files if needed - defaults work for local development
```

The default configuration will work out of the box for local development without PostgreSQL or Redis.

## Step 3: Start the Development Servers

```bash
# Start all services (frontend + backend)
pnpm dev
```

This will start:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000

## Step 4: Open the Application

Open your browser and navigate to:

```
http://localhost:3000
```

You should see the Split Billing landing page! 🎉

## Testing the Application

### 1. Test the Landing Page
- Visit http://localhost:3000
- Click "Start Splitting" to go to the capture page

### 2. Test Receipt Capture
- Click "Choose or Capture Photo"
- Select any image file (JPEG, PNG, WebP)
- Confirm the preview
- Session will be created

### 3. Test Split View
- Navigate to the split page
- View mock receipt data
- Add/remove participants
- See real-time split calculations

### 4. Run Tests

```bash
# Run all tests
pnpm test

# Run E2E tests only
pnpm --filter @split/web test:e2e

# Run unit tests
pnpm --filter @split/web test
```

## Available Scripts

```bash
# Development
pnpm dev              # Start all services
pnpm --filter web dev # Frontend only
pnpm --filter api dev # Backend only

# Building
pnpm build            # Build all packages
pnpm --filter web build
pnpm --filter api build

# Testing
pnpm test             # Run all tests
pnpm lint             # Lint all code

# Cleanup
pnpm clean            # Clean all build artifacts
```

## Project Structure

```
split-billing/
├── apps/
│   ├── web/          # Next.js frontend (port 3000)
│   ├── api/          # Express backend (port 4000)
│   └── workers/      # Python workers
├── packages/
│   └── shared/       # Shared types & utilities
└── docs/             # Documentation
```

## Troubleshooting

### Port Already in Use

If you see "Port 3000 is already in use":

```bash
# Kill the process using port 3000
lsof -ti:3000 | xargs kill -9

# Or use different ports
PORT=3001 pnpm --filter web dev
PORT=4001 pnpm --filter api dev
```

### Module Not Found Errors

```bash
# Clean and reinstall
pnpm clean
rm -rf node_modules apps/*/node_modules packages/*/node_modules
pnpm install
```

### TypeScript Errors

```bash
# Rebuild shared packages
pnpm --filter @split/shared build
```

## Next Steps

1. **Database Setup** (Optional for MVP):
   ```bash
   cd apps/api
   pnpm exec prisma migrate dev --name init
   pnpm exec prisma generate
   ```

2. **Explore the Codebase**:
   - Check out `apps/web/src/app/` for pages
   - Look at `apps/web/src/components/` for UI components
   - Review `apps/api/src/routes/` for API endpoints

3. **Read Documentation**:
   - `README.md` - Comprehensive guide
   - `IMPLEMENTATION_SUMMARY.md` - What's been built
   - `docs/architecture.md` - System architecture
   - `docs/stories/` - Feature specifications

## Common Development Tasks

### Adding a New Page

```bash
cd apps/web/src/app
mkdir my-page
touch my-page/page.tsx
```

### Adding a New API Endpoint

```bash
cd apps/api/src/routes
touch my-route.router.ts
# Don't forget to import and use in src/index.ts
```

### Adding a New Component

```bash
cd apps/web/src/components
mkdir MyComponent
touch MyComponent/index.tsx
```

### Running a Single Test

```bash
cd apps/web
pnpm exec vitest tests/unit/TotalsCard.test.tsx
```

## Production Setup

For production deployment, you'll need:

1. **PostgreSQL Database**: Cloud SQL or managed Postgres
2. **Redis Cache**: Memorystore or managed Redis
3. **Google Cloud Account**: For GCS, Pub/Sub, Vertex AI
4. **Vercel Account**: For frontend deployment
5. **API Keys**: OpenAI and Google Cloud credentials

See `README.md` for detailed production setup instructions.

## Getting Help

- **Documentation**: Check the `docs/` directory
- **Architecture**: See `docs/architecture.md`
- **Stories**: Review `docs/stories/` for feature details
- **Issues**: Check for linter errors with `pnpm lint`

## What's Working (MVP)

✅ Landing page  
✅ Receipt capture flow  
✅ Session management  
✅ Equal split calculations  
✅ Participant management  
✅ Manual entry fallback  
✅ OCR confidence warnings  
✅ Health check endpoints  

## What's Coming Next

🔄 Real OCR with Vertex AI Gemini Flash  
🔄 Conversational adjustments with OpenAI  
🔄 WebSocket real-time updates  
🔄 Shareable links  
🔄 Settlement tracking  
🔄 Data retention policies  

---

**Need help?** Check `README.md` or `IMPLEMENTATION_SUMMARY.md` for more details.

Happy coding! 🚀
