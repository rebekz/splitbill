'use client';

import { useEffect } from 'react';

interface ConfirmationModalProps {
  isOpen: boolean;
  imageUrl: string;
  onConfirm: () => void;
  onCancel: () => void;
  onRetake: () => void;
}

export function ConfirmationModal({
  isOpen,
  imageUrl,
  onConfirm,
  onCancel,
  onRetake,
}: ConfirmationModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-2xl">
        <h2 className="mb-4 text-2xl font-bold text-gray-900">
          Confirm Receipt
        </h2>
        
        <div className="mb-6 overflow-hidden rounded-lg border border-gray-200">
          <img
            src={imageUrl}
            alt="Captured receipt"
            className="h-auto w-full"
          />
        </div>

        <p className="mb-6 text-gray-600">
          Does this image look clear and readable? We'll process it to extract the receipt details.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            onClick={onCancel}
            className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 transition-colors hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={onRetake}
            className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 transition-colors hover:bg-gray-50"
          >
            Retake
          </button>
          <button
            onClick={onConfirm}
            className="rounded-lg bg-primary-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-700"
          >
            Looks Good, Process It
          </button>
        </div>
      </div>
    </div>
  );
}
