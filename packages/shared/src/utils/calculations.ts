import type { LineItem, Participant } from '../types/session';

export function calculateTotal(subtotal: number, tax: number, tip: number, discount: number): number {
  return Math.max(0, subtotal + tax + tip - discount);
}

export function distributeProportionally(
  lineItems: LineItem[],
  participants: Participant[],
  tax: number,
  tip: number
): Map<string, number> {
  const participantTotals = new Map<string, number>();
  const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0);

  if (subtotal === 0 || participants.length === 0) {
    return participantTotals;
  }

  // For equal split in MVP
  const perPersonSubtotal = subtotal / participants.length;
  const perPersonTax = tax / participants.length;
  const perPersonTip = tip / participants.length;

  for (const participant of participants) {
    const total = perPersonSubtotal + perPersonTax + perPersonTip;
    participantTotals.set(participant.id, Math.round(total * 100) / 100);
  }

  return participantTotals;
}

export function validateParticipantCount(count: number): boolean {
  return count >= 2 && count <= 6;
}
