'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getSession } from '@/services/api/sessions';
import type { ReceiptSession } from '@split/shared';
import { ProcessingScreen } from '@/components/ProcessingScreen';
import { ManualEntryFallback } from '@/components/ManualEntryFallback';

export default function SessionPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;
  const [session, setSession] = useState<ReceiptSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [showManualEntry, setShowManualEntry] = useState(false);

  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    const fetchSession = async () => {
      try {
        const data = await getSession(sessionId);
        setSession(data);
        setLoading(false);

        // Stop polling if session is ready
        if (data.status === 'ready' || data.status === 'sharing') {
          if (intervalId) clearInterval(intervalId);
        }
      } catch (error) {
        console.error('Failed to fetch session:', error);
        setLoading(false);
      }
    };

    // Initial fetch
    fetchSession();

    // Poll for updates if processing
    if (!session || session.status === 'processing') {
      intervalId = setInterval(fetchSession, 2000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [sessionId, session?.status]);

  if (loading) {
    return <ProcessingScreen />;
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

  if (session.status === 'processing') {
    return (
      <ProcessingScreen 
        onManualEntry={() => setShowManualEntry(true)}
      />
    );
  }

  if (showManualEntry) {
    return (
      <ManualEntryFallback
        sessionId={sessionId}
        onComplete={() => setShowManualEntry(false)}
      />
    );
  }

  // Redirect to split page for ready sessions
  if (session.status === 'ready') {
    window.location.href = `/session/${sessionId}/split`;
    return null;
  }

  return (
    <main className="min-h-screen p-4">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-6 text-3xl font-bold">Split Details</h1>
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-xl font-semibold">{session.merchantName}</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-semibold">${session.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tax:</span>
              <span className="font-semibold">${session.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tip:</span>
              <span className="font-semibold">${session.tip.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-gray-200 pt-2">
              <span className="font-bold">Total:</span>
              <span className="text-xl font-bold">
                ${(session.subtotal + session.tax + session.tip - session.discount).toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
