# Split Billing Application Fullstack Architecture Document

## Introduction
This document outlines the complete fullstack architecture for Split Billing Application, including backend systems, frontend implementation, and their integration. It serves as the single source of truth for AI-driven development, ensuring consistency across the entire technology stack.

This unified approach combines what would traditionally be separate backend and frontend architecture documents, streamlining the development process for modern fullstack applications where these concerns are increasingly intertwined.

### Starter Template or Existing Project
N/A - Greenfield project. Recommend initializing with Turborepo (PNPM workspaces) to align with the monorepo assumption noted in the PRD, while keeping the structure lean enough for a solo developer.

### Change Log
| Date | Version | Description | Author |
| --- | --- | --- | --- |
| 2025-09-17 | v0.1 | Initial architecture draft generated from PRD context in YOLO mode | Winston (Architect) |

## High Level Architecture

### Technical Summary
The system adopts a modular monolith deployed as a hybrid of Vercel (frontend) and Google Cloud Run (backend) to balance fast global delivery with a fully managed container platform for OCR, NLP, and retention jobs. The frontend is a React + TypeScript PWA that communicates with a Node.js (Express) API gateway over HTTPS and WebSockets, while asynchronous OCR/NLP workloads run on Python FastAPI workers executed via Cloud Run jobs and Pub/Sub topics. Shared Cloud SQL for PostgreSQL and Memorystore (Redis API) provide durable state and low-latency session caching, respectively, with Cloud Scheduler driven retention jobs enforcing the strict data lifecycle described in the PRD. This architecture satisfies the MVP goals of rapid scan-to-share flow, conversational adjustments, and transparent audits while keeping the runway for future business editions and analytics expansion.

### Platform and Infrastructure Choice
**Considered options:**
1. Vercel + Supabase: Excellent DX and managed auth, but Supabase storage costs and edge limitations make heavy OCR processing harder.
2. Fully managed GCP (App Engine + Document AI): Strong native integrations, yet coupling frontend hosting to Google Cloud increases setup overhead for sharing flows.
3. Hybrid Vercel frontend with Google Cloud Run services and Vertex AI Gemini Flash: Splits concerns cleanly, gives best-in-class global CDN, and keeps containerized control of OCR/NLP workloads near the data.

Recommendation: Option 3. It provides optimal latency for the chat-driven UI, leverages Vertex AI Gemini Flash/OpenAI integrations without cold-start penalties, and respects the new requirement to pair Vercel delivery with GCP infrastructure.

**Platform:** Hybrid - Vercel (Frontend) + Google Cloud Run + Vertex AI Gemini 1.5 Flash + OpenAI API
**Key Services:** Vercel Edge Network, Cloud Run, Pub/Sub, Vertex AI Gemini Flash, Cloud SQL for PostgreSQL, Memorystore (Redis), Cloud Storage, Cloud Scheduler, Secret Manager, Cloud Logging & Monitoring, OpenAI GPT-4o mini API
**Deployment Host and Regions:** Vercel Global Edge (primary US East POP) and GCP us-central1 (primary), with ability to extend to us-east1 for resilience

### Repository Structure
Use a PNPM-managed Turborepo monorepo with `apps/web`, `apps/api`, and `apps/workers` to keep shared types and infra scripts centralized. This supports single commit CI, coherent linting, and easy scaling into multiple workers when conversational intelligence expands.

### Architectural Patterns
- **Modular Monolith with Worker Sidecars:** Single Express app orchestrating services with decoupled Python workers for OCR/NLP - _Rationale:_ Simplifies deployment while respecting heterogeneous runtimes.
- **Backend for Frontend (BFF):** API gateway tailored to the PWA session semantics - _Rationale:_ Keeps request contracts aligned with UX needs and shields external APIs.
- **Event-Driven Async Processing:** Pub/Sub topics and background consumers for OCR and retention jobs - _Rationale:_ Absorbs latency-heavy tasks without blocking the 30-second end-to-end SLA.
- **Component-Based UI with Server State via React Query:** Encapsulates chat widgets, summary cards, and fallback grids - _Rationale:_ Encourages reuse and predictable data fetching.
- **Feature Folder Frontend Organization:** Group capture, chat, share flows by feature - _Rationale:_ Keeps vertical slices obvious for AI agents implementing stories.

## Tech Stack

### Technology Stack Table
| Category | Technology | Version | Purpose | Rationale |
| --- | --- | --- | --- | --- |
| Frontend Language | TypeScript | 5.4 | Strong typing for PWA | Prevents runtime errors and eases shared types |
| Frontend Framework | React (Next.js App Router) | 14.x | PWA shell, routing, SSR | First-class Vercel support and SEO for share pages |
| UI Component Library | Tailwind CSS + Headless UI | 3.x | Responsive chat UI | Fast iteration, mobile-first design |
| State Management | React Query + Context | 5.x | Server state and session context | Handles real-time data sync and caching |
| Backend Language | TypeScript | 5.4 | Express services | Type parity with frontend |
| Backend Framework | Express + Fastify for WebSocket bridge | 4.x/4.x | REST + realtime gateway | Familiar, minimal overhead |
| API Style | REST + WebSocket updates | v1 | CRUD + push updates | Simplicity and broad client compatibility |
| Database | Cloud SQL (PostgreSQL) | 15 | Persistent storage | Managed relational database with regional HA |
| Cache | Memorystore (Redis API) | 7 | Session cache and rate limiting | Managed Redis with low-latency access in GCP |
| File Storage | Google Cloud Storage (encrypted) | latest | Temporary receipt storage | Durable, lifecycle policies with regional buckets |
| Authentication | Magic link tokens via custom signer | v1 | Ephemeral session auth | Accountless experience aligned with PRD |
| Frontend Testing | Vitest + Testing Library | latest | Component/unit tests | Fast and Jest-compatible tooling |
| Backend Testing | Jest + Supertest | 30.x | API unit/integration | Mature ecosystem for Express |
| E2E Testing | Playwright | 1.46 | Browser flow validation | Mobile emulation and network mocking |
| Build Tool | Turborepo (PNPM) | latest | Task orchestration | Parallelizes builds/tests |
| Bundler | Vite (frontend) / ESBuild (backend) | latest | Build optimization | Fast incremental builds |
| IaC Tool | Terraform | 1.8 | Provision GCP resources | Declarative infra with remote state |
| CI/CD | GitHub Actions | latest | Pipelines across mono repo | Tight GitHub integration |
| Monitoring | Datadog | latest | Cross-stack observability | Unified dashboards and alerting |
| Logging | Pino + Datadog forwarder | latest | Structured logs | JSON logs fused into monitoring |
| CSS Framework | Tailwind CSS | 3.x | Utility-first styling | Declared in PRD assumptions |

## Data Models

### ReceiptSession
**Purpose:** Tracks the lifecycle of a single receipt split session from capture through sharing and retention.

**Key Attributes:**
- id: string - UUID used across frontend and backend
- status: ReceiptSessionStatus - enum controlling flow (captured, processing, ready, sharing, archived)
- merchant_name: string - OCR extracted merchant
- captured_total: number - Raw total detected from OCR

#### TypeScript Interface
```typescript
export interface ReceiptSession {
  id: string;
  status: 'captured' | 'processing' | 'ready' | 'sharing' | 'archived';
  merchantName: string;
  location?: string;
  receiptDate?: string;
  subtotal: number;
  tax: number;
  tip: number;
  discount: number;
  createdAt: string;
  expiresAt: string;
  createdBy: string;
}
```

#### Relationships
- Linked to `LineItem` (1:N)
- Linked to `Participant` (1:N)
- Linked to `Adjustment` (1:N)
- Linked to `Settlement` (1:N)

### Participant
**Purpose:** Represents individuals in the split with their evolving balances.

**Key Attributes:**
- id: string - Participant identifier within session
- session_id: string - Foreign key to ReceiptSession
- display_name: string - Name shown in UI
- status: ParticipantStatus - Tracks paid/pending state

#### TypeScript Interface
```typescript
export interface Participant {
  id: string;
  sessionId: string;
  displayName: string;
  isOwner: boolean;
  amountOwed: number;
  amountPaid: number;
  status: 'pending' | 'paid';
}
```

#### Relationships
- Belongs to `ReceiptSession`
- Connected to `Adjustment` (through many-to-many mapping)
- Connected to `Settlement`

### LineItem
**Purpose:** Stores individual items extracted from the receipt and tracked during adjustments.

**Key Attributes:**
- id: string - Line item identifier
- session_id: string - Parent session link
- description: string - Parsed or user-corrected label
- unit_price: number - Price per item

#### TypeScript Interface
```typescript
export interface LineItem {
  id: string;
  sessionId: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  category?: string;
  ocrConfidence: number;
}
```

#### Relationships
- Belongs to `ReceiptSession`
- Many-to-many with `Participant` via `Adjustment`

### Adjustment
**Purpose:** Captures conversational or manual updates applied to the session, including audit data.

**Key Attributes:**
- id: string - Adjustment identifier
- session_id: string - Associated session
- type: AdjustmentType - e.g., include, exclude, split_percentage
- payload: jsonb - Structured data representing the change

#### TypeScript Interface
```typescript
export interface Adjustment {
  id: string;
  sessionId: string;
  actor: string;
  type: 'include' | 'exclude' | 'split_equal' | 'split_ratio' | 'custom';
  payload: Record<string, any>;
  createdAt: string;
  source: 'chat' | 'manual';
  confidence: number;
}
```

#### Relationships
- Belongs to `ReceiptSession`
- References `Participant` and `LineItem` IDs in payload

### Settlement
**Purpose:** Records the final payment confirmation and timestamps for each participant.

**Key Attributes:**
- id: string - Settlement entry id
- session_id: string - Parent session
- participant_id: string - Participant reference
- status: SettlementStatus - pending or paid

#### TypeScript Interface
```typescript
export interface Settlement {
  id: string;
  sessionId: string;
  participantId: string;
  status: 'pending' | 'paid';
  markedBy: string;
  markedAt: string;
  note?: string;
}
```

#### Relationships
- Belongs to `Participant`
- Belongs to `ReceiptSession`

## API Specification

### REST API Specification
```yaml
openapi: 3.0.0
info:
  title: Split Billing API
  version: v1
  description: REST endpoints backing the Split Billing Application PWA and share experiences.
servers:
  - url: https://api.splitbill.app/v1
    description: Production
  - url: https://staging-api.splitbill.app/v1
    description: Staging
paths:
  /sessions:
    post:
      summary: Create session from receipt capture
      security: []
      requestBody:
        required: true
        content:
          multipart/form-data:
            schema:
              type: object
              properties:
                receipt:
                  type: string
                  format: binary
                participants:
                  type: array
                  items:
                    type: string
      responses:
        '201':
          description: Session created and queued for OCR
  /sessions/{id}:
    get:
      summary: Fetch session state
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        '200':
          description: Session snapshot
  /sessions/{id}/participants:
    post:
      summary: Add or rename participants
      responses:
        '200':
          description: Updated participants
  /sessions/{id}/adjustments:
    post:
      summary: Submit conversational adjustment
      responses:
        '202':
          description: Adjustment accepted and applied
  /sessions/{id}/manual-items:
    post:
      summary: Manual override grid submission
      responses:
        '200':
          description: Manual override stored
  /sessions/{id}/share:
    post:
      summary: Create shareable link and optional export
      responses:
        '201':
          description: Share artifact created
  /sessions/{id}/settlements:
    post:
      summary: Mark participant settlement state
      responses:
        '200':
          description: Settlement updated
security:
  - ApiKeyAuth: []
components:
  securitySchemes:
    ApiKeyAuth:
      type: apiKey
      in: header
      name: X-Session-Token
```

## Components

### PWA Frontend
**Responsibility:** Drive capture, conversational adjustments, and share flows via mobile-optimized UI.

**Key Interfaces:**
- HTTPS `GET/POST` to `/sessions`, `/adjustments`, `/settlements`
- WebSocket channel for real-time updates

**Dependencies:** BFF API, Auth token signer, Feature flag service

**Technology Stack:** Next.js App Router, React Query, Tailwind CSS, WebSocket client

### API Gateway
**Responsibility:** Single entry point for REST/WebSocket traffic, orchestrates session state and delegates OCR/NLP jobs.

**Key Interfaces:**
- Receives frontend REST/WebSocket requests
- Publishes messages to Pub/Sub topics `ocr-jobs` and `adjustment-jobs`

**Dependencies:** Cloud SQL (PostgreSQL), Memorystore (Redis API), Cloud Storage, Pub/Sub

**Technology Stack:** Express, Fastify WebSocket bridge, TypeScript, Prisma ORM

### OCR Worker
**Responsibility:** Process receipt images asynchronously, transform Gemini Flash output into normalized line items.

**Key Interfaces:**
- Consumes Pub/Sub `ocr-jobs`
- Calls Vertex AI Gemini 1.5 Flash Vision API

**Dependencies:** Cloud Storage (receipt source), Cloud SQL, Secret Manager

**Technology Stack:** Python 3.11, FastAPI, Pydantic, Google Cloud SDK

### NLP Adjustment Worker
**Responsibility:** Interpret conversational commands, compute adjustments, and persist changes with audit details.

**Key Interfaces:**
- Consumes Pub/Sub `adjustment-jobs`
- Calls OpenAI GPT-4o mini API

**Dependencies:** Cloud SQL, Memorystore, Secret Manager

**Technology Stack:** Python 3.11, FastAPI, LangChain, OpenAI SDK

### Audit & Retention Service
**Responsibility:** Enforce 24-hour data purge, handle optional business retention, maintain adjustment audit snapshot for exports.

**Key Interfaces:**
- Triggered by Cloud Scheduler invoking a Cloud Run job endpoint
- Updates Cloud SQL records and Cloud Storage lifecycle statuses

**Dependencies:** Cloud SQL, Cloud Storage, Cloud Logging & Monitoring

**Technology Stack:** Node.js 20 Cloud Run job orchestrated via Cloud Scheduler

### Component Diagrams
```mermaid
flowchart TD
  User((User on Mobile)) -->|PWA| Frontend[Next.js PWA]
  Frontend -->|HTTPS / WebSocket| APIGateway[Express BFF]
  APIGateway -->|SQL| Postgres[(Cloud SQL PostgreSQL)]
  APIGateway -->|Cache| Redis[(Memorystore Redis)]
  APIGateway -->|GCS Upload| ReceiptBucket[GCS Receipt Bucket]
  APIGateway -->|Publish| OCRQueue[[Pub/Sub ocr-jobs]]
  APIGateway -->|Publish| NLPQueue[[Pub/Sub adjustment-jobs]]
  OCRQueue --> OCRWorker[FastAPI OCR Worker]
  NLPQueue --> NLPWorker[FastAPI NLP Worker]
  OCRWorker -->|Gemini Vision API| Gemini[Vertex AI Gemini 1.5 Flash]
  NLPWorker -->|OpenAI API| OpenAI[OpenAI GPT-4o mini]
  CloudScheduler[Cloud Scheduler] --> RetentionJob[Retention Cloud Run Job]
  RetentionJob -->|Clean| Postgres
  RetentionJob -->|Delete| ReceiptBucket
```

## External APIs

### Google Gemini Flash Vision API
- **Purpose:** LLM vision inference for receipt OCR and structured parsing.
- **Documentation:** https://cloud.google.com/vertex-ai/docs/generative-ai/multimodal
- **Base URL(s):** https://us-central1-aiplatform.googleapis.com
- **Authentication:** Google service account with Vertex AI IAM roles
- **Rate Limits:** Governed by Vertex AI quota (configure 60 RPM, 1000 requests/day for MVP)

**Key Endpoints Used:**
- `POST /v1beta1/projects/{project}/locations/us-central1/publishers/google/models/gemini-1.5-flash:generateContent`

**Integration Notes:** Store inference outputs in Cloud Storage only as transient artifacts; include trace IDs to correlate with Pub/Sub messages.

### OpenAI API
- **Purpose:** Interpret conversational adjustments and generate clarification prompts.
- **Documentation:** https://platform.openai.com/docs/api-reference
- **Base URL(s):** https://api.openai.com/v1
- **Authentication:** Bearer token
- **Rate Limits:** Model-specific RPM/TPM (plan to clamp to 60 RPM, 150k TPM by default)

**Key Endpoints Used:**
- `POST /responses` - GPT-4o mini structured prompt

**Integration Notes:** Provide deterministic system prompts, enforce max tokens, and log confidence metrics for fallback triggers.

## Core Workflows
```mermaid
sequenceDiagram
  participant U as Mobile User
  participant F as PWA Frontend
  participant A as API Gateway
  participant T as Pub/Sub Topics
  participant O as OCR Worker
  participant N as NLP Worker
  participant DB as Cloud SQL
  participant R as Memorystore
  participant G as GCS Bucket
  participant V as Gemini Flash
  participant AI as OpenAI

  U->>F: Capture receipt & submit
  F->>A: POST /sessions (multipart)
  A->>G: UploadObject(receipt)
  A->>DB: Insert session (status=processing)
  A->>T: Publish OCR job
  A-->>F: 202 Accepted + session token
  O->>T: Pull OCR job
  O->>G: Download receipt
  O->>V: Vision inference
  V-->>O: Parsed expense data
  O->>DB: Upsert line items
  O->>T: Publish NLP init job
  O->>A: Notify via Redis pub/sub
  A-->>F: WebSocket update (status=ready)
  U->>F: Chat command "Remove Sarah from wine"
  F->>A: POST /sessions/{id}/adjustments
  A->>T: Publish NLP job
  N->>AI: Interpret command
  AI-->>N: Structured adjustment
  N->>DB: Apply adjustment + audit trail
  N->>R: Publish update payload
  A-->>F: WebSocket push updated totals
```

## Database Schema
```sql
CREATE TABLE receipt_sessions (
  id UUID PRIMARY KEY,
  status VARCHAR(20) NOT NULL,
  merchant_name TEXT,
  location TEXT,
  receipt_date DATE,
  subtotal NUMERIC(10,2) DEFAULT 0,
  tax NUMERIC(10,2) DEFAULT 0,
  tip NUMERIC(10,2) DEFAULT 0,
  discount NUMERIC(10,2) DEFAULT 0,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  share_token TEXT UNIQUE
);

CREATE TABLE participants (
  id UUID PRIMARY KEY,
  session_id UUID REFERENCES receipt_sessions(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  is_owner BOOLEAN DEFAULT FALSE,
  amount_owed NUMERIC(10,2) DEFAULT 0,
  amount_paid NUMERIC(10,2) DEFAULT 0,
  status VARCHAR(10) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE line_items (
  id UUID PRIMARY KEY,
  session_id UUID REFERENCES receipt_sessions(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity INT DEFAULT 1,
  unit_price NUMERIC(10,2) NOT NULL,
  total NUMERIC(10,2) NOT NULL,
  category TEXT,
  ocr_confidence NUMERIC(4,3),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE adjustments (
  id UUID PRIMARY KEY,
  session_id UUID REFERENCES receipt_sessions(id) ON DELETE CASCADE,
  actor TEXT NOT NULL,
  type VARCHAR(20) NOT NULL,
  payload JSONB NOT NULL,
  confidence NUMERIC(4,3),
  source VARCHAR(10) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE settlements (
  id UUID PRIMARY KEY,
  session_id UUID REFERENCES receipt_sessions(id) ON DELETE CASCADE,
  participant_id UUID REFERENCES participants(id) ON DELETE CASCADE,
  status VARCHAR(10) DEFAULT 'pending',
  marked_by TEXT NOT NULL,
  marked_at TIMESTAMPTZ DEFAULT now(),
  note TEXT
);

CREATE INDEX idx_participants_session ON participants(session_id);
CREATE INDEX idx_line_items_session ON line_items(session_id);
CREATE INDEX idx_adjustments_session ON adjustments(session_id);
CREATE INDEX idx_adjustments_created ON adjustments(created_at);
CREATE INDEX idx_sessions_expires_at ON receipt_sessions(expires_at);
```

## Frontend Architecture

### Component Architecture

#### Component Organization
```text
apps/web/src/
  app/
    (capture)/page.tsx
    (session)/[sessionId]/page.tsx
    (share)/[shareToken]/page.tsx
    layout.tsx
  components/
    CaptureCamera/
    ChatConsole/
    TotalsCard/
    ManualGrid/
    SettlementList/
  features/
    capture/
      hooks/
      services/
      components/
    chat/
    share/
  hooks/
    useSessionSubscription.ts
  services/
    api/
    analytics/
  stores/
    sessionContext.tsx
  styles/
    globals.css
```

#### Component Template
```typescript
import { memo } from 'react';
import { cn } from '@/utils/cn';
import type { Participant } from '@split/shared/types';

interface TotalsCardProps {
  participants: Participant[];
  onToggleSettlement: (id: string) => void;
}

export const TotalsCard = memo(({ participants, onToggleSettlement }: TotalsCardProps) => {
  return (
    <section className="rounded-xl bg-surface p-4 shadow-sm">
      <header className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Outstanding Balances</h2>
      </header>
      <ul className="mt-3 space-y-2">
        {participants.map((participant) => (
          <li key={participant.id} className="flex items-center justify-between">
            <span>{participant.displayName}</span>
            <div className="flex items-center gap-3">
              <span className="tabular-nums font-medium">${participant.amountOwed.toFixed(2)}</span>
              <button
                type="button"
                className={cn('rounded-full px-3 py-1 text-xs font-semibold', participant.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-700')}
                onClick={() => onToggleSettlement(participant.id)}
              >
                {participant.status === 'paid' ? 'Paid' : 'Mark Paid'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
});
```

### State Management Architecture

#### State Structure
```typescript
export interface SessionState {
  session: ReceiptSession | null;
  participants: Participant[];
  lineItems: LineItem[];
  auditTrail: Adjustment[];
  connectionState: 'connecting' | 'connected' | 'reconnecting';
}

export const useSessionStore = createSessionContext<SessionState>({
  session: null,
  participants: [],
  lineItems: [],
  auditTrail: [],
  connectionState: 'connecting',
});
```

#### State Management Patterns
- React Query for server data fetching with stale-while-revalidate caching
- Context provider for live session data hydrated via WebSocket stream
- Optimistic updates for manual adjustments to keep UI snappy
- Derived selectors to compute per-person totals and highlight anomalies

### Routing Architecture

#### Route Organization
```text
/app
  (capture)
    page.tsx
  (session)/[sessionId]
    page.tsx
    adjustments.tsx
  (share)/[shareToken]
    page.tsx
  api/
    revalidate
  middleware.ts
```

#### Protected Route Pattern
```typescript
import { getSessionTokenCookie } from '@/services/auth';
import { redirect } from 'next/navigation';

export function withSessionGuard<T>(Component: React.ComponentType<T>) {
  return (props: T) => {
    const token = getSessionTokenCookie();
    if (!token) {
      redirect('/capture');
    }
    return <Component {...props} />;
  };
}
```

### Frontend Services Layer

#### API Client Setup
```typescript
import ky from 'ky';

export const apiClient = ky.create({
  prefixUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
  headers: () => ({
    'X-Session-Token': getSessionToken(),
  }),
  timeout: 8000,
  hooks: {
    beforeRequest: [addRequestId],
    afterResponse: [handleErrors],
  },
});
```

#### Service Example
```typescript
import { apiClient } from './client';
import type { Adjustment } from '@split/shared/types';

export async function submitAdjustment(sessionId: string, payload: AdjustmentPayload) {
  const response = await apiClient.post(`sessions/${sessionId}/adjustments`, {
    json: payload,
  });
  return response.json<Adjustment>();
}
```

## Backend Architecture

### Service Architecture

#### Controller/Route Organization
```text
apps/api/src/
  index.ts
  config/
  middleware/
  routes/
    sessions.router.ts
    participants.router.ts
    adjustments.router.ts
    settlements.router.ts
    share.router.ts
  services/
    session.service.ts
    adjustment.service.ts
    share.service.ts
  repositories/
    session.repository.ts
    line-item.repository.ts
  websockets/
    hub.ts
  workers/
    publisher.ts
```

#### Controller Template
```typescript
import { Router } from 'express';
import { requireSessionToken } from '../middleware/auth';
import { adjustmentService } from '../services/adjustment.service';

const router = Router();

router.post('/:sessionId/adjustments', requireSessionToken, async (req, res, next) => {
  try {
    const result = await adjustmentService.queueAdjustment({
      sessionId: req.params.sessionId,
      token: req.sessionToken,
      payload: req.body,
    });
    res.status(202).json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
```

### Database Architecture

#### Schema Design
```sql
-- Managed via Prisma schema -> migrations
model ReceiptSession {
  id           String   @id @default(uuid())
  status       String
  merchantName String?
  subtotal     Decimal   @default(0)
  tax          Decimal   @default(0)
  tip          Decimal   @default(0)
  discount     Decimal   @default(0)
  createdBy    String
  createdAt    DateTime  @default(now())
  expiresAt    DateTime
  shareToken   String?   @unique
  participants Participant[]
  lineItems    LineItem[]
  adjustments  Adjustment[]
  settlements  Settlement[]
}
```

#### Data Access Layer
```typescript
export class SessionRepository {
  constructor(private prisma: PrismaClient) {}

  async findById(sessionId: string) {
    return this.prisma.receiptSession.findUnique({
      where: { id: sessionId },
      include: { participants: true, lineItems: true, adjustments: true },
    });
  }

  async updateTotals(sessionId: string, totals: Partial<ReceiptSessionTotals>) {
    return this.prisma.receiptSession.update({
      where: { id: sessionId },
      data: totals,
    });
  }
}
```

### Authentication and Authorization

#### Auth Flow
```mermaid
sequenceDiagram
  participant U as User
  participant F as Frontend
  participant A as API Gateway
  participant T as Token Service

  U->>F: Capture receipt (anonymous)
  F->>A: POST /sessions (no token)
  A->>T: Generate ephemeral session token (signed JWT)
  T-->>A: Session token + expiry
  A-->>F: Set httpOnly cookie (X-Session-Token)
  F->>A: Subsequent requests with cookie header
  A->>T: Verify token validity and expiry
  T-->>A: Valid -> include sessionId context
  A-->>F: Authorized response
```

#### Middleware/Guards
```typescript
import jwt from 'jsonwebtoken';
import type { RequestHandler } from 'express';

export const requireSessionToken: RequestHandler = (req, res, next) => {
  const token = req.get('X-Session-Token') ?? req.cookies['session-token'];
  if (!token) {
    return res.status(401).json({ error: { code: 'AUTH_REQUIRED', message: 'Session token missing' } });
  }
  try {
    const decoded = jwt.verify(token, process.env.SESSION_JWT_SECRET!);
    req.sessionToken = decoded as SessionTokenClaims;
    return next();
  } catch (error) {
    return res.status(401).json({ error: { code: 'AUTH_INVALID', message: 'Invalid or expired session token' } });
  }
};
```

## Unified Project Structure
```text
split-billing/
  .github/
    workflows/
      ci.yaml
      deploy.yaml
  apps/
    web/
      src/
        app/
        components/
        features/
        hooks/
        services/
        stores/
        styles/
      public/
      tests/
      package.json
    api/
      src/
        config/
        middleware/
        routes/
        services/
        repositories/
        websockets/
      tests/
      package.json
    workers/
      ocr/
        src/
        tests/
        pyproject.toml
      nlp/
        src/
        tests/
        pyproject.toml
  packages/
    shared/
      src/
        types/
        constants/
        utils/
      package.json
    config/
      eslint/
      typescript/
      jest/
    ui/
      src/
      package.json
  infrastructure/
    terraform/
      main.tf
      variables.tf
      outputs.tf
  scripts/
    bootstrap.ts
    sync-env.ts
  docs/
    brief.md
    prd.md
    architecture.md
  .env.example
  package.json
  turbo.json
  pnpm-workspace.yaml
  README.md
```

## Development Workflow

### Local Development Setup

#### Prerequisites
```bash
# macOS (homebrew) or Ubuntu (apt)
brew install pnpm node@20 redis postgresql google-cloud-sdk
pip install uv
```

#### Initial Setup
```bash
pnpm install
pnpm turbo run build --filter=web
pnpm turbo run build --filter=api
uv pip install -r apps/workers/ocr/requirements.txt
uv pip install -r apps/workers/nlp/requirements.txt
```

#### Development Commands
```bash
# Start all services
pnpm turbo run dev --parallel

# Start frontend only
pnpm --filter web dev

# Start backend only
pnpm --filter api dev

# Run tests
pnpm turbo run test
```

### Environment Configuration
```bash
# Frontend (.env.local)
NEXT_PUBLIC_API_BASE_URL=https://localhost:4000/v1
NEXT_PUBLIC_WS_URL=wss://localhost:4000/ws
NEXT_PUBLIC_ANALYTICS_WRITE_KEY=abc123

# Backend (.env)
SESSION_JWT_SECRET=super-secret
DATABASE_URL=postgresql://postgres:password@localhost:5432/split
REDIS_URL=redis://localhost:6379
GCS_RECEIPT_BUCKET=split-receipts-dev
PUBSUB_OCR_TOPIC=projects/demo/topics/ocr-jobs
PUBSUB_ADJUSTMENT_TOPIC=projects/demo/topics/adjustment-jobs
OPENAI_API_KEY=your-openai-key
GEMINI_API_ENDPOINT=https://us-central1-aiplatform.googleapis.com
GCP_PROJECT_ID=split-billing-dev

# Shared
LOG_LEVEL=info
FEATURE_FLAGS={"manualGrid":true}
```

## Deployment Architecture

### Deployment Strategy
**Frontend Deployment:**
- **Platform:** Vercel Edge Network
- **Build Command:** pnpm --filter web build
- **Output Directory:** apps/web/.next
- **CDN/Edge:** Vercel CDN with ISR for share pages

**Backend Deployment:**
- **Platform:** Google Cloud Run (api and websocket service) in us-central1
- **Build Command:** pnpm --filter api build && gcloud builds submit --config cloudbuild.api.yaml
- **Deployment Method:** GitHub Actions -> Cloud Build -> Cloud Run revision rollout

### CI/CD Pipeline
```yaml
name: Pipeline
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
jobs:
  build-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
        with:
          version: 9
      - run: pnpm install
      - run: pnpm turbo run lint test
  deploy:
    needs: build-test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
        with:
          version: 9
      - run: pnpm install
      - run: pnpm --filter web build
      - run: pnpm --filter api build
      - name: Deploy Frontend
        run: npx vercel deploy --prod
      - name: Authenticate to GCP
        uses: google-github-actions/auth@v2
        with:
          credentials_json: ${{ secrets.GCP_SA_KEY }}
      - uses: google-github-actions/setup-gcloud@v2
        with:
          project_id: ${{ secrets.GCP_PROJECT_ID }}
          install_components: 'beta'
      - name: Deploy Backend to Cloud Run
        run: ./scripts/deploy-cloud-run.sh
```

### Environments
| Environment | Frontend URL | Backend URL | Purpose |
| --- | --- | --- | --- |
| Development | http://localhost:3000 | http://localhost:4000 | Local development |
| Staging | https://staging.splitbill.app | https://staging-api.splitbill.app | Pre-production testing |
| Production | https://splitbill.app | https://api.splitbill.app | Live environment |

## Security and Performance

### Security Requirements
**Frontend Security:**
- CSP Headers: default-src 'self'; connect-src 'self' https://api.splitbill.app https://api.openai.com; img-src 'self' data:
- XSS Prevention: Strict React sanitization, DOMPurify on OCR previews
- Secure Storage: httpOnly cookie for session token, localStorage only for non-sensitive hints

**Backend Security:**
- Input Validation: Zod schema validation on every REST payload
- Rate Limiting: Redis-backed sliding window per session token and IP
- CORS Policy: `splitbill.app` and staging origins only

**Authentication Security:**
- Token Storage: Signed JWT in httpOnly cookies + HSTS
- Session Management: 24-hour TTL enforced in Redis cache and DB
- Password Policy: N/A (accountless), enforce strong admin credentials for analytics dashboard

### Performance Optimization
**Frontend Performance:**
- Bundle Size Target: < 250 KB gzipped initial payload
- Loading Strategy: App Router streaming + suspense boundaries
- Caching Strategy: Service Worker caches static assets; React Query cacheTime 5 minutes for session fetches

**Backend Performance:**
- Response Time Target: P95 under 300 ms for BFF endpoints
- Database Optimization: Composite indexes on (session_id, created_at), connection pooling via Prisma
- Caching Strategy: Redis caching for session snapshots and share view materialization

## Testing Strategy

### Testing Pyramid
```text
E2E Tests
/        \
Integration Tests
/            \
Frontend Unit  Backend Unit
```

### Test Organization

#### Frontend Tests
```text
apps/web/tests/
  unit/
    components/
  integration/
    features/
  e2e/
    playwright.config.ts
```

#### Backend Tests
```text
apps/api/tests/
  unit/
    services/
    repositories/
  integration/
    routes/
  fixtures/
```

#### E2E Tests
```text
apps/web/tests/e2e/
  capture.spec.ts
  chat.spec.ts
  share.spec.ts
```

### Test Examples

#### Frontend Component Test
```typescript
import { render, screen } from '@testing-library/react';
import { TotalsCard } from '@/components/TotalsCard';

it('marks participant as paid when status is paid', () => {
  render(
    <TotalsCard
      participants={[{ id: '1', displayName: 'Sarah', amountOwed: 25.5, amountPaid: 25.5, status: 'paid', sessionId: 's1', isOwner: false }]}
      onToggleSettlement={() => {}}
    />
  );
  expect(screen.getByText('Paid')).toBeInTheDocument();
});
```

#### Backend API Test
```typescript
import request from 'supertest';
import { app } from '../../src/app';

describe('POST /sessions/:id/adjustments', () => {
  it('queues adjustment job and returns 202', async () => {
    const response = await request(app)
      .post('/sessions/abc/adjustments')
      .set('X-Session-Token', 'valid-token')
      .send({ command: 'Split appetizers three ways' });

    expect(response.status).toBe(202);
  });
});
```

#### E2E Test
```typescript
import { test, expect } from '@playwright/test';

test('scan to share happy path', async ({ page }) => {
  await page.goto('/capture');
  await page.setInputFiles('input[type=file]', 'tests/fixtures/receipt.jpg');
  await page.getByRole('button', { name: 'Create Split' }).click();
  await page.getByRole('textbox', { name: 'Chat' }).fill('Remove Sarah from wine');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByText('Updated total for Sarah')).toBeVisible();
  await page.getByRole('button', { name: 'Share Summary' }).click();
  await expect(page.getByText('Link copied')).toBeVisible();
});
```

## Coding Standards

### Critical Fullstack Rules
- **Shared Types Only:** Always import shared entities from `@split/shared` to prevent drift between services.
- **Session Token Handling:** Never read or write session tokens outside the provided auth helpers.
- **Asynchronous Jobs:** All OCR or NLP heavy operations must publish to Pub/Sub topics; never run inside request/response cycle.
- **Audit Trail Integrity:** Adjustments must be appended via the adjustment service to ensure audit history and websocket emission.
- **Deleted Data:** Any deletion must pass through the retention service to comply with the 24-hour purge policy.

### Naming Conventions
| Element | Frontend | Backend | Example |
| --- | --- | --- | --- |
| Components | PascalCase | - | `TotalsCard.tsx` |
| Hooks | camelCase with 'use' | - | `useSessionSubscription.ts` |
| API Routes | - | kebab-case | `/api/sessions` |
| Database Tables | - | snake_case | `receipt_sessions` |

## Error Handling Strategy

### Error Flow
```mermaid
sequenceDiagram
  participant F as Frontend
  participant A as API Gateway
  participant S as Service Layer
  participant H as Error Handler

  F->>A: Request payload
  A->>S: Execute use case
  S-->>A: Throws DomainError
  A->>H: Handle error
  H-->>A: ApiError response
  A-->>F: JSON error + requestId
  F->>F: Display toast + log to monitoring
```

### Error Response Format
```typescript
interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
    timestamp: string;
    requestId: string;
  };
}
```

### Frontend Error Handling
```typescript
export function handleApiError(error: unknown) {
  if (isHTTPError(error)) {
    const body = (error as HTTPError).response?.data as ApiError | undefined;
    captureException(error, body?.error.requestId);
    showToast(body?.error.message ?? 'Something went wrong. Try again.');
  } else {
    captureException(error);
    showToast('Network issue detected. Check your connection.');
  }
}
```

### Backend Error Handling
```typescript
import type { RequestHandler } from 'express';

export const errorHandler: RequestHandler = (error, req, res, _next) => {
  const requestId = req.id ?? crypto.randomUUID();
  const status = mapErrorToStatus(error);
  res.status(status).json({
    error: {
      code: error.code ?? 'INTERNAL_ERROR',
      message: error.message ?? 'Unexpected server error',
      details: error.details,
      timestamp: new Date().toISOString(),
      requestId,
    },
  });
};
```

## Monitoring and Observability

### Monitoring Stack
- **Frontend Monitoring:** Vercel Web Analytics + Datadog RUM
- **Backend Monitoring:** Datadog APM with OpenTelemetry exporters
- **Error Tracking:** Sentry for both frontend and backend
- **Performance Monitoring:** Datadog dashboards (latency, OCR duration, NLP confidence)

### Key Metrics
**Frontend Metrics:**
- Core Web Vitals
- JavaScript errors
- API response times
- User interactions

**Backend Metrics:**
- Request rate
- Error rate
- Response time
- Database query performance

## Checklist Results Report
| Checklist | Date | Outcome | Notes |
| --- | --- | --- | --- |
| Architect Solution Validation | 2025-09-17 | In Review | YOLO run completed; see latest validation report for open risks around resilience, accessibility, compliance, and dependency fallbacks. |
