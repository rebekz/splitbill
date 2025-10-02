'use client';

import { OCR_CONFIDENCE_THRESHOLD } from '@split/shared';

interface OcrWarningBannerProps {
  confidence: number;
  affectedItems?: string[];
  onReview: () => void;
}

export function OcrWarningBanner({ confidence, affectedItems = [], onReview }: OcrWarningBannerProps) {
  if (confidence >= OCR_CONFIDENCE_THRESHOLD) {
    return null;
  }

  return (
    <div className="rounded-xl border-2 border-yellow-400 bg-yellow-50 p-6">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <svg
            className="h-6 w-6 text-yellow-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        <div className="flex-1">
          <h3 className="mb-2 text-lg font-bold text-yellow-900">
            Low OCR Confidence Detected
          </h3>
          <p className="mb-3 text-sm text-yellow-800">
            We detected some items with low confidence ({Math.round(confidence * 100)}%). 
            Please review the details below to ensure accuracy.
          </p>

          {affectedItems.length > 0 && (
            <div className="mb-3">
              <p className="mb-1 text-sm font-semibold text-yellow-900">
                Items requiring review:
              </p>
              <ul className="list-inside list-disc text-sm text-yellow-800">
                {affectedItems.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <button
            onClick={onReview}
            className="rounded-lg bg-yellow-600 px-6 py-2 font-semibold text-white transition-colors hover:bg-yellow-700"
          >
            Review & Edit Details
          </button>
        </div>
      </div>
    </div>
  );
}
