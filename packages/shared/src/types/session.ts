export type ReceiptSessionStatus = 'captured' | 'processing' | 'ready' | 'sharing' | 'archived';

export interface ReceiptSession {
  id: string;
  status: ReceiptSessionStatus;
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
  shareToken?: string;
}

export type ParticipantStatus = 'pending' | 'paid';

export interface Participant {
  id: string;
  sessionId: string;
  displayName: string;
  isOwner: boolean;
  amountOwed: number;
  amountPaid: number;
  status: ParticipantStatus;
}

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

export type AdjustmentType = 'include' | 'exclude' | 'split_equal' | 'split_ratio' | 'custom';
export type AdjustmentSource = 'chat' | 'manual';

export interface Adjustment {
  id: string;
  sessionId: string;
  actor: string;
  type: AdjustmentType;
  payload: Record<string, any>;
  createdAt: string;
  source: AdjustmentSource;
  confidence: number;
}

export type SettlementStatus = 'pending' | 'paid';

export interface Settlement {
  id: string;
  sessionId: string;
  participantId: string;
  status: SettlementStatus;
  markedBy: string;
  markedAt: string;
  note?: string;
}
