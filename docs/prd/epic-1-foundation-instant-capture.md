# Epic 1: Foundation & Instant Capture
Set up the technical baseline, deliver receipt capture with OCR parsing, and surface an initial equal split so users can see immediate value from the MVP.

## Story 1.1 Foundation Scaffold Ready
As a solo developer,
I want a deployable monorepo with frontend, API, and worker scaffolding,
so that I can build and ship features rapidly with CI support.

### Acceptance Criteria
1. CI pipeline runs linting, unit tests, and deploy previews on main branches.
2. PWA shell serves a branded landing page with health-check route returning 200.
3. Environment variables and secrets management documented for local and staging.

## Story 1.2 Receipt Capture & OCR Pipeline
As a social organizer,
I want to photograph a receipt and see the parsed totals and line items,
so that I know the bill is ready for splitting without manual entry.

### Acceptance Criteria
1. Mobile camera capture detects receipt edges and confirms photo before submission.
2. OCR service returns merchant, date, subtotal, tax, tip, discounts, and item list saved to session.
3. Fallback manual entry form available if OCR confidence < threshold with CTA in UI.

## Story 1.3 Initial Equal Split Display
As a user at the table,
I want an instant equal split preview with participant placeholders,
so that I can confirm everyone's base share before making adjustments.

### Acceptance Criteria
1. UI displays per-person totals with tax/tip proportionally distributed.
2. Users can add/remove/rename participants (2-6) and totals update live.
3. Summary card clearly flags OCR uncertainties requiring attention.
