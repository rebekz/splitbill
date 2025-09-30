# Requirements

## Functional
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

## Non Functional
1. NFR1: End-to-end receipt capture to shareable split must complete in ≤30 seconds on reference mobile devices with stable 4G connectivity.
2. NFR2: OCR processing must correctly detect overall receipt totals with ≥99% accuracy and line items with ≥95% accuracy for standard US restaurant receipts.
3. NFR3: The PWA shell must load interactive content in ≤3 seconds on a 3G throttled mobile connection and remain responsive at 60fps for chat interactions.
4. NFR4: Sensitive data (receipt images, amounts, participant names) must be encrypted in transit and at rest, with automatic deletion policies enforced by background jobs.
5. NFR5: The application must achieve WCAG 2.1 AA compliance for color contrast, focus states, and touch target sizing (≥44px) to support inclusive access.
6. NFR6: Backend services must degrade gracefully when external AI/OCR providers are unavailable, offering manual editing fallbacks and clear messaging.
7. NFR7: System uptime must remain ≥99.5% monthly, with observable metrics (latency, OCR success, NLP confidence) feeding alerting thresholds.
8. NFR8: All third-party AI and OCR calls must complete within 2 seconds on average; requests exceeding 5 seconds must time out with actionable user feedback.
