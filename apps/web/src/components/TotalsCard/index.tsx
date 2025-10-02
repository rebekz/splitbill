'use client';

import type { Participant } from '@split/shared';

interface TotalsCardProps {
  participants: Participant[];
  onToggleSettlement?: (id: string) => void;
}

export function TotalsCard({ participants, onToggleSettlement }: TotalsCardProps) {
  const totalOwed = participants.reduce((sum, p) => sum + p.amountOwed, 0);

  return (
    <section className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
      <header className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Per-Person Split</h2>
        <span className="text-sm text-gray-500">
          {participants.length} {participants.length === 1 ? 'person' : 'people'}
        </span>
      </header>

      <ul className="space-y-3">
        {participants.map((participant) => (
          <li
            key={participant.id}
            className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-4"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-primary-700 font-semibold">
                {participant.displayName[0].toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-gray-900">
                  {participant.displayName}
                  {participant.isOwner && (
                    <span className="ml-2 text-xs text-gray-500">(You)</span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xl font-bold tabular-nums text-gray-900">
                ${participant.amountOwed.toFixed(2)}
              </span>
              
              {onToggleSettlement && (
                <button
                  type="button"
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    participant.status === 'paid'
                      ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                  onClick={() => onToggleSettlement(participant.id)}
                >
                  {participant.status === 'paid' ? 'Paid ✓' : 'Mark Paid'}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-4 border-t border-gray-200 pt-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-600">Total Split:</span>
          <span className="text-2xl font-bold text-gray-900">
            ${totalOwed.toFixed(2)}
          </span>
        </div>
      </div>
    </section>
  );
}
