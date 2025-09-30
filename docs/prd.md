# Split Billing Application Product Requirements Document (PRD)

## Goals and Background Context

### Goals
- Deliver an instant receipt-to-split workflow that converts a captured photo into a fair bill breakdown within 30 seconds.
- Remove social friction during group payments by enabling conversational adjustments that mirror real-life dialogue.
- Provide a zero-onboarding experience that works in any modern mobile browser without requiring accounts or app installs.
- Maintain user trust through transparent math, light-touch data retention, and clear visibility of adjustments.
- Establish a scalable foundation that can expand into business expense workflows once consumer MVP proves traction.

### Background Context
Group dining and shared expenses remain messy despite numerous fintech solutions. Existing tools either demand full account setups, lack nuanced item-level control, or require fiddly interfaces that slow people down when a bill hits the table. The Split Billing application targets the common "scan and chat" scenario: one person captures the receipt, the system parses it, and the group collaborates via conversational commands ("Sarah didn't have wine") to settle on a fair split. The MVP is deliberately lightweight, optimized for on-the-spot use by social organizers and adaptable to business teams who need clean exports for reimbursements.

### Change Log
| Date | Version | Description | Author |
| --- | --- | --- | --- |
| 2025-09-17 | v0.1 | Initial PRD draft generated from project brief | John (Product Manager) |

## Requirements

### Functional
1. FR1: The system shall allow users to capture or upload receipt photos via mobile web camera access with automatic edge detection and smart cropping.
2. FR2: The system shall perform OCR on captured receipts to extract merchant details, dates, subtotal, tax, tip, discounts, and individual line items.
3. FR3: The system shall initialize an equal split across 2-6 participants immediately after OCR completes, displaying per-person totals.
4. FR4: The system shall enable users to add, rename, and remove participants through a thumb-friendly interface.
5. FR5: The system shall provide a conversational chat interface where users can describe adjustments using natural language that reference participants, items, or percentages.
6. FR6: The system shall interpret chat commands to reallocate items, split specific costs among subsets, exclude participants from items, and recalculate totals accordingly.
7. FR7: The system shall offer an interactive fallback view that allows manual item-to-person assignments when conversational parsing is uncertain.
8. FR8: The system shall maintain an inline audit trail of adjustments (timestamp, actor, change description) visible to all session participants.
9. FR9: The system shall allow users to modify taxes, tips, and service charges separately from line items, applying proportional adjustments when requested.
10. FR10: The system shall generate a shareable summary (link or export) that lists final owed amounts, participant names, and adjustment history without requiring recipients to log in.
11. FR11: The system shall support marking participants as "settled" or "pending" once payment is confirmed to reduce follow-up friction.
12. FR12: The system shall automatically purge sensitive receipt images and chat transcripts within 24 hours unless the user explicitly opts to retain them for business documentation.

### Non Functional
1. NFR1: End-to-end receipt capture to shareable split must complete in ≤30 seconds on reference mobile devices with stable 4G connectivity.
2. NFR2: OCR processing must correctly detect overall receipt totals with ≥99% accuracy and line items with ≥95% accuracy for standard US restaurant receipts.
3. NFR3: The PWA shell must load interactive content in ≤3 seconds on a 3G throttled mobile connection and remain responsive at 60fps for chat interactions.
4. NFR4: Sensitive data (receipt images, amounts, participant names) must be encrypted in transit and at rest, with automatic deletion policies enforced by background jobs.
5. NFR5: The application must achieve WCAG 2.1 AA compliance for color contrast, focus states, and touch target sizing (≥44px) to support inclusive access.
6. NFR6: Backend services must degrade gracefully when external AI/OCR providers are unavailable, offering manual editing fallbacks and clear messaging.
7. NFR7: System uptime must remain ≥99.5% monthly, with observable metrics (latency, OCR success, NLP confidence) feeding alerting thresholds.
8. NFR8: All third-party AI and OCR calls must complete within 2 seconds on average; requests exceeding 5 seconds must time out with actionable user feedback.

## User Interface Design Goals

### Overall UX Vision
Deliver a calm, confidence-inspiring mobile web experience that removes cognitive load during bill splitting. The interface should feel like a lightweight messenger with smart system responses, guiding users through capture, automatic split, and conversational refinements without exposing complex controls.

### Key Interaction Paradigms
- Chat-first adjustments with system-generated receipts of changes.
- Single-column mobile layout with progressive disclosure (capture → review → chat → share).
- Persistent sticky footer actions (capture, share, settle) for thumb reach.
- Inline suggestion chips that offer clarification commands when the AI is uncertain.

### Core Screens and Views
- Receipt Capture & Confirmation
- OCR Review & Participant Setup
- Conversational Split Workspace (chat + live totals)
- Adjustment History & Audit Trail
- Shareable Summary View

### Accessibility: WCAG AA
Design touch targets, contrast ratios, and focus management to meet WCAG AA. Provide text alternatives for icons, support dynamic text sizing, and ensure voice control users can trigger key flows.

### Branding
Adopt a neutral, modern visual palette (e.g., slate + accent) that keeps focus on content. Allow future theming once branding assets are defined. Emphasize clarity, friendly microcopy, and subtle haptics/animations to reinforce feedback.

### Target Device and Platforms: Web Responsive
Optimize primarily for mobile browsers (iOS Safari 14+, Chrome 90+, Firefox 88+, Edge 90+) while keeping layouts responsive enough for tablets and small desktop windows used by business teams.

## Technical Assumptions

### Repository Structure: Monorepo
Maintain a single monorepo containing the PWA frontend, Node.js API gateway, and Python-based OCR/NLP workers to streamline shared types, CI, and infrastructure-as-code.

### Service Architecture
Start with a modular monolith: Node.js/Express handles HTTP, WebSocket chat, and orchestrates asynchronous jobs routed to Python FastAPI workers for OCR/NLP. This preserves low-latency communication while allowing future extraction into discrete services.

### Testing Requirements
Adopt a Unit + Integration testing strategy: component/unit tests for UI and services, integration tests for receipt parsing and chat command flows, and smoke E2E scenarios covering capture→share. Include mock harnesses for third-party AI/OCR providers.

### Additional Technical Assumptions and Requests
- Frontend built with React + TypeScript + Tailwind CSS for rapid iteration and consistent design tokens.
- State management via React Query for server state and lightweight context for session data.
- PostgreSQL persists session metadata and participant adjustments; Redis (or Upstash) caches chat state and websocket presence.
- OCR via AWS Textract or Google Vision (evaluate cost/accuracy), NLP via OpenAI GPT-4o mini with deterministic command templates.
- Deploy on AWS (Fargate or ECS) or Vercel + AWS hybrid; ensure WebSocket support and background job scheduling (e.g., AWS EventBridge or Temporal-lite worker).
- Observability via OpenTelemetry, logging into CloudWatch/DataDog, and metrics dashboards tracking OCR accuracy, NLP confidence, and share link usage.
- Feature flag framework (e.g., ConfigCat or LaunchDarkly-lite) prepared for gradual rollout of advanced adjustments.

## Epic List
- **Epic 1: Foundation & Instant Capture** – Establish the monorepo, deployable PWA shell, camera capture, and OCR-backed initial split experience.
- **Epic 2: Conversational Split Intelligence** – Deliver the chat interface, natural language understanding, and manual fallback to make adjustments trustworthy.
- **Epic 3: Sharing & Settlement Experience** – Enable distribution of finalized splits, participant status tracking, and privacy-respecting data lifecycle.

## Epic 1: Foundation & Instant Capture
Set up the technical baseline, deliver receipt capture with OCR parsing, and surface an initial equal split so users can see immediate value from the MVP.

### Story 1.1 Foundation Scaffold Ready
As a solo developer,
I want a deployable monorepo with frontend, API, and worker scaffolding,
so that I can build and ship features rapidly with CI support.

#### Acceptance Criteria
1. CI pipeline runs linting, unit tests, and deploy previews on main branches.
2. PWA shell serves a branded landing page with health-check route returning 200.
3. Environment variables and secrets management documented for local and staging.

### Story 1.2 Receipt Capture & OCR Pipeline
As a social organizer,
I want to photograph a receipt and see the parsed totals and line items,
so that I know the bill is ready for splitting without manual entry.

#### Acceptance Criteria
1. Mobile camera capture detects receipt edges and confirms photo before submission.
2. OCR service returns merchant, date, subtotal, tax, tip, discounts, and item list saved to session.
3. Fallback manual entry form available if OCR confidence < threshold with CTA in UI.

### Story 1.3 Initial Equal Split Display
As a user at the table,
I want an instant equal split preview with participant placeholders,
so that I can confirm everyone's base share before making adjustments.

#### Acceptance Criteria
1. UI displays per-person totals with tax/tip proportionally distributed.
2. Users can add/remove/rename participants (2-6) and totals update live.
3. Summary card clearly flags OCR uncertainties requiring attention.

## Epic 2: Conversational Split Intelligence
Implement the conversational adjustment engine, NLP interpretation, and manual safeguards that make the chat-first workflow reliable.

### Story 2.1 Conversational Workspace
As a user managing the bill,
I want a chat-style workspace with system responses,
so that I can interact naturally and keep context of changes.

#### Acceptance Criteria
1. Chat UI supports user input, system replies, and quick suggestion chips.
2. WebSocket (or SSE) keeps totals synchronized across connected clients.
3. Accessibility checks ensure chat interactions are keyboard and screen-reader friendly.

### Story 2.2 Natural Language Adjustment Engine
As a participant,
I want the system to understand commands like "Split appetizers three ways" and "Remove Sarah from wine,"
so that adjustments reflect what everyone agreed verbally.

#### Acceptance Criteria
1. NLP service maps commands to structured adjustments with ≥90% confidence threshold.
2. Low-confidence interpretations prompt clarifying suggestions without applying changes.
3. Adjustments update totals, audit trail, and chat transcript atomically.

### Story 2.3 Manual Override & Audit Trail
As a cautious organizer,
I want to manually correct assignments and see a history of all changes,
so that I can guarantee fairness even when AI misinterprets something.

#### Acceptance Criteria
1. Manual item-to-person matrix allows drag/drop or tap assignment with instant recalculation.
2. Audit trail lists action type, actor, timestamp, and before/after values.
3. Exported/shareable summary includes audit highlights for transparency.

## Epic 3: Sharing & Settlement Experience
Close the loop by making it effortless to distribute results, track who has paid, and respect privacy promises.

### Story 3.1 Shareable Summary Link
As the bill owner,
I want to share a secure link showing final amounts,
so that everyone can review and pay without installing an app.

#### Acceptance Criteria
1. Generated link presents read-only summary with itemized owed amounts per participant.
2. Links expire automatically after 24 hours unless explicitly extended.
3. Summary supports export to PDF or text copy for messaging apps.

### Story 3.2 Settlement Tracking
As an organizer following up,
I want to mark participants as paid or pending,
so that I avoid repeated reminders and can close the loop quickly.

#### Acceptance Criteria
1. Participants can be toggled between pending/paid with timestamps recorded.
2. Paid status reflects in shared summary (read-only view shows "Paid" badges).
3. Optional reminder template copy provided for manual follow-up messages.

### Story 3.3 Data Retention & Privacy Controls
As a privacy-conscious user,
I want reassurance that receipts and conversations disappear when no longer needed,
so that I feel safe using the service for sensitive expenses.

#### Acceptance Criteria
1. Background job deletes receipt images and chat transcripts within retention window by default.
2. Business users can opt into extended retention (e.g., 30 days) with explicit notice.
3. Privacy notice and settings panel clearly state retention policy and allow manual purge.

## Checklist Results Report
YOLO mode engaged – PM checklist not yet executed. Schedule checklist run once stakeholders review this draft.

## Next Steps

### UX Expert Prompt
"Review the Split Billing PRD to craft a UX vision focusing on the chat-first adjustment flow. Identify critical micro-interactions for receipt capture confirmation, conversational suggestions, and audit trail visibility." 

### Architect Prompt
"Using the Split Billing PRD, outline the target architecture for a React/Node/Python monorepo that supports OCR, NLP, real-time chat, and short-lived data retention. Emphasize deployment, observability, and AI/OCR integration patterns."
