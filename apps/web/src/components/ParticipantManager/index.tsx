'use client';

import { useState } from 'react';
import type { Participant } from '@split/shared';
import { MIN_PARTICIPANTS, MAX_PARTICIPANTS } from '@split/shared';

interface ParticipantManagerProps {
  participants: Participant[];
  onParticipantsChange: (participants: Participant[]) => void;
}

export function ParticipantManager({ participants, onParticipantsChange }: ParticipantManagerProps) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const canAddMore = participants.length < MAX_PARTICIPANTS;
  const canRemove = participants.length > MIN_PARTICIPANTS;

  const handleAdd = () => {
    if (!newName.trim()) return;

    // Check for duplicate names
    if (participants.some(p => p.displayName.toLowerCase() === newName.trim().toLowerCase())) {
      alert('This name is already in use. Please choose a different name.');
      return;
    }

    const newParticipant: Participant = {
      id: `temp-${Date.now()}`,
      sessionId: participants[0]?.sessionId || '',
      displayName: newName.trim(),
      isOwner: false,
      amountOwed: 0,
      amountPaid: 0,
      status: 'pending',
    };

    onParticipantsChange([...participants, newParticipant]);
    setNewName('');
  };

  const handleRemove = (id: string) => {
    if (!canRemove) return;
    
    const participant = participants.find(p => p.id === id);
    if (participant?.isOwner) {
      alert("You can't remove yourself from the split.");
      return;
    }

    onParticipantsChange(participants.filter(p => p.id !== id));
  };

  const handleStartEdit = (participant: Participant) => {
    if (participant.isOwner) return; // Don't allow editing owner name in this MVP
    setEditingId(participant.id);
    setEditingName(participant.displayName);
  };

  const handleSaveEdit = () => {
    if (!editingName.trim() || !editingId) return;

    // Check for duplicate names (excluding current participant)
    if (participants.some(p => 
      p.id !== editingId && p.displayName.toLowerCase() === editingName.trim().toLowerCase()
    )) {
      alert('This name is already in use. Please choose a different name.');
      return;
    }

    onParticipantsChange(
      participants.map(p =>
        p.id === editingId ? { ...p, displayName: editingName.trim() } : p
      )
    );

    setEditingId(null);
    setEditingName('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  return (
    <section className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
      <h2 className="mb-4 text-lg font-bold text-gray-900">Manage Participants</h2>

      <div className="space-y-3">
        {participants.map((participant) => (
          <div
            key={participant.id}
            className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3"
          >
            {editingId === participant.id ? (
              <>
                <input
                  type="text"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  className="flex-1 rounded-lg border border-primary-500 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveEdit();
                    if (e.key === 'Escape') handleCancelEdit();
                  }}
                />
                <div className="ml-2 flex gap-2">
                  <button
                    onClick={handleSaveEdit}
                    className="rounded-lg bg-primary-600 px-3 py-2 text-sm font-semibold text-white hover:bg-primary-700"
                  >
                    Save
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className="font-medium text-gray-900">
                  {participant.displayName}
                  {participant.isOwner && (
                    <span className="ml-2 text-xs text-gray-500">(You)</span>
                  )}
                </span>
                <div className="flex gap-2">
                  {!participant.isOwner && (
                    <>
                      <button
                        onClick={() => handleStartEdit(participant)}
                        className="rounded-lg px-3 py-1 text-sm font-semibold text-primary-600 hover:bg-primary-50"
                      >
                        Rename
                      </button>
                      <button
                        onClick={() => handleRemove(participant.id)}
                        disabled={!canRemove}
                        className="rounded-lg px-3 py-1 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Remove
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {canAddMore && (
        <div className="mt-4 flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="Enter participant name"
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            onClick={handleAdd}
            disabled={!newName.trim()}
            className="rounded-lg bg-primary-600 px-6 py-2 font-semibold text-white transition-colors hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add
          </button>
        </div>
      )}

      {!canAddMore && (
        <p className="mt-4 text-sm text-gray-500">
          Maximum of {MAX_PARTICIPANTS} participants reached
        </p>
      )}

      <p className="mt-4 text-xs text-gray-500">
        * Minimum {MIN_PARTICIPANTS} participants required
      </p>
    </section>
  );
}
