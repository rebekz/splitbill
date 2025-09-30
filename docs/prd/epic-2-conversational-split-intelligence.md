# Epic 2: Conversational Split Intelligence
Implement the conversational adjustment engine, NLP interpretation, and manual safeguards that make the chat-first workflow reliable.

## Story 2.1 Conversational Workspace
As a user managing the bill,
I want a chat-style workspace with system responses,
so that I can interact naturally and keep context of changes.

### Acceptance Criteria
1. Chat UI supports user input, system replies, and quick suggestion chips.
2. WebSocket (or SSE) keeps totals synchronized across connected clients.
3. Accessibility checks ensure chat interactions are keyboard and screen-reader friendly.

## Story 2.2 Natural Language Adjustment Engine
As a participant,
I want the system to understand commands like "Split appetizers three ways" and "Remove Sarah from wine,"
so that adjustments reflect what everyone agreed verbally.

### Acceptance Criteria
1. NLP service maps commands to structured adjustments with ≥90% confidence threshold.
2. Low-confidence interpretations prompt clarifying suggestions without applying changes.
3. Adjustments update totals, audit trail, and chat transcript atomically.

## Story 2.3 Manual Override & Audit Trail
As a cautious organizer,
I want to manually correct assignments and see a history of all changes,
so that I can guarantee fairness even when AI misinterprets something.

### Acceptance Criteria
1. Manual item-to-person matrix allows drag/drop or tap assignment with instant recalculation.
2. Audit trail lists action type, actor, timestamp, and before/after values.
3. Exported/shareable summary includes audit highlights for transparency.
