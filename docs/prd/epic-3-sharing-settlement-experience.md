# Epic 3: Sharing & Settlement Experience
Close the loop by making it effortless to distribute results, track who has paid, and respect privacy promises.

## Story 3.1 Shareable Summary Link
As the bill owner,
I want to share a secure link showing final amounts,
so that everyone can review and pay without installing an app.

### Acceptance Criteria
1. Generated link presents read-only summary with itemized owed amounts per participant.
2. Links expire automatically after 24 hours unless explicitly extended.
3. Summary supports export to PDF or text copy for messaging apps.

## Story 3.2 Settlement Tracking
As an organizer following up,
I want to mark participants as paid or pending,
so that I avoid repeated reminders and can close the loop quickly.

### Acceptance Criteria
1. Participants can be toggled between pending/paid with timestamps recorded.
2. Paid status reflects in shared summary (read-only view shows "Paid" badges).
3. Optional reminder template copy provided for manual follow-up messages.

## Story 3.3 Data Retention & Privacy Controls
As a privacy-conscious user,
I want reassurance that receipts and conversations disappear when no longer needed,
so that I feel safe using the service for sensitive expenses.

### Acceptance Criteria
1. Background job deletes receipt images and chat transcripts within retention window by default.
2. Business users can opt into extended retention (e.g., 30 days) with explicit notice.
3. Privacy notice and settings panel clearly state retention policy and allow manual purge.
