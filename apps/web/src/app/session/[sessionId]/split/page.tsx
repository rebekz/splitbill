'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getSession } from '@/services/api/sessions';
import type { ReceiptSession, Participant, LineItem } from '@split/shared';
import { distributeProportionally } from '@split/shared';
import { TotalsCard } from '@/components/TotalsCard';
import { ParticipantManager } from '@/components/ParticipantManager';
import { OcrWarningBanner } from '@/components/OcrWarningBanner';

export default function SplitPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;
  const [session, setSession] = useState<ReceiptSession | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([
    {
      id: '1',
      sessionId,
      displayName: 'You',
      isOwner: true,
      amountOwed: 0,
      amountPaid: 0,
      status: 'pending',
    },
    {
      id: '2',
      sessionId,
      displayName: 'Friend 1',
      isOwner: false,
      amountOwed: 0,
      amountPaid: 0,
      status: 'pending',
    },
  ]);
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showManualReview, setShowManualReview] = useState(false);

  // Fetch session data
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const data = await getSession(sessionId);
        setSession(data);
        
        // Mock line items for MVP
        const mockLineItems: LineItem[] = [
          {
            id: '1',
            sessionId,
            description: 'Burger',
            quantity: 2,
            unitPrice: 12.50,
            total: 25.00,
            ocrConfidence: 0.95,
          },
          {
            id: '2',
            sessionId,
            description: 'Fries',
            quantity: 2,
            unitPrice: 5.00,
            total: 10.00,
            ocrConfidence: 0.88,
          },
          {
            id: '3',
            sessionId,
            description: 'Drinks',
            quantity: 3,
            unitPrice: 3.50,
            total: 10.50,
            ocrConfidence: 0.65, // Low confidence
          },
        ];
        
        setLineItems(mockLineItems);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch session:', error);
        setLoading(false);
      }
    };

    fetchSession();
  }, [sessionId]);

  // Recalculate totals when participants or session changes
  useEffect(() => {
    if (!session || participants.length === 0) return;

    const totalsMap = distributeProportionally(
      lineItems,
      participants,
      session.tax,
      session.tip
    );

    setParticipants(prev =>
      prev.map(p => ({
        ...p,
        amountOwed: totalsMap.get(p.id) || 0,
      }))
    );
  }, [session, lineItems, participants.length]);

  const handleToggleSettlement = (participantId: string) => {
    setParticipants(prev =>
      prev.map(p =>
        p.id === participantId
          ? { ...p, status: p.status === 'paid' ? 'pending' : 'paid' }
          : p
      )
    );
  };

  const lowConfidenceItems = lineItems.filter(item => item.ocrConfidence < 0.7);
  const avgConfidence = lineItems.length > 0
    ? lineItems.reduce((sum, item) => sum + item.ocrConfidence, 0) / lineItems.length
    : 1;

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-primary-600"></div>
          <p className="text-gray-600">Loading split details...</p>
        </div>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center p-4">
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-bold text-gray-900">
            Session Not Found
          </h1>
          <p className="text-gray-600">
            This session may have expired or doesn't exist.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <header className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">
            {session.merchantName}
          </h1>
          {session.receiptDate && (
            <p className="text-sm text-gray-500">{session.receiptDate}</p>
          )}
          
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <p className="text-xs text-gray-500">Subtotal</p>
              <p className="text-lg font-semibold">${session.subtotal.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Tax</p>
              <p className="text-lg font-semibold">${session.tax.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Tip</p>
              <p className="text-lg font-semibold">${session.tip.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Total</p>
              <p className="text-xl font-bold text-primary-600">
                ${(session.subtotal + session.tax + session.tip - session.discount).toFixed(2)}
              </p>
            </div>
          </div>
        </header>

        {/* OCR Warning Banner */}
        {lowConfidenceItems.length > 0 && (
          <OcrWarningBanner
            confidence={avgConfidence}
            affectedItems={lowConfidenceItems.map(item => item.description)}
            onReview={() => setShowManualReview(true)}
          />
        )}

        {/* Line Items */}
        <section className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
          <h2 className="mb-4 text-lg font-bold text-gray-900">Line Items</h2>
          <div className="space-y-2">
            {lineItems.map((item) => (
              <div
                key={item.id}
                className={`flex items-center justify-between rounded-lg p-3 ${
                  item.ocrConfidence < 0.7
                    ? 'bg-yellow-50 border border-yellow-200'
                    : 'bg-gray-50'
                }`}
              >
                <div className="flex-1">
                  <p className="font-medium text-gray-900">
                    {item.description}
                    {item.ocrConfidence < 0.7 && (
                      <span className="ml-2 text-xs text-yellow-600">⚠ Low confidence</span>
                    )}
                  </p>
                  <p className="text-sm text-gray-500">
                    {item.quantity} × ${item.unitPrice.toFixed(2)}
                  </p>
                </div>
                <span className="font-semibold text-gray-900">
                  ${item.total.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Participant Management */}
        <ParticipantManager
          participants={participants}
          onParticipantsChange={setParticipants}
        />

        {/* Totals Card */}
        <TotalsCard
          participants={participants}
          onToggleSettlement={handleToggleSettlement}
        />

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => window.history.back()}
            className="flex-1 rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 transition-colors hover:bg-gray-50"
          >
            Back
          </button>
          <button
            className="flex-1 rounded-lg bg-primary-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-700"
          >
            Share Summary
          </button>
        </div>
      </div>
    </main>
  );
}
