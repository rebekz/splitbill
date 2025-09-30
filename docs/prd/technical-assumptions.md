# Technical Assumptions

## Repository Structure: Monorepo
Maintain a single monorepo containing the PWA frontend, Node.js API gateway, and Python-based OCR/NLP workers to streamline shared types, CI, and infrastructure-as-code.

## Service Architecture
Start with a modular monolith: Node.js/Express handles HTTP, WebSocket chat, and orchestrates asynchronous jobs routed to Python FastAPI workers for OCR/NLP. This preserves low-latency communication while allowing future extraction into discrete services.

## Testing Requirements
Adopt a Unit + Integration testing strategy: component/unit tests for UI and services, integration tests for receipt parsing and chat command flows, and smoke E2E scenarios covering capture→share. Include mock harnesses for third-party AI/OCR providers.

## Additional Technical Assumptions and Requests
- Frontend built with React + TypeScript + Tailwind CSS for rapid iteration and consistent design tokens.
- State management via React Query for server state and lightweight context for session data.
- PostgreSQL persists session metadata and participant adjustments; Redis (or Upstash) caches chat state and websocket presence.
- OCR via AWS Textract or Google Vision (evaluate cost/accuracy), NLP via OpenAI GPT-4o mini with deterministic command templates.
- Deploy on AWS (Fargate or ECS) or Vercel + AWS hybrid; ensure WebSocket support and background job scheduling (e.g., AWS EventBridge or Temporal-lite worker).
- Observability via OpenTelemetry, logging into CloudWatch/DataDog, and metrics dashboards tracking OCR accuracy, NLP confidence, and share link usage.
- Feature flag framework (e.g., ConfigCat or LaunchDarkly-lite) prepared for gradual rollout of advanced adjustments.
