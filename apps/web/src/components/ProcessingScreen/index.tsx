'use client';

interface ProcessingScreenProps {
  onManualEntry?: () => void;
}

export function ProcessingScreen({ onManualEntry }: ProcessingScreenProps) {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md text-center">
        <div className="mb-8">
          <div className="mx-auto mb-4 h-24 w-24 animate-spin rounded-full border-8 border-gray-200 border-t-primary-600"></div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900">
            Processing Receipt
          </h1>
          <p className="text-gray-600">
            Our AI is extracting items and totals from your receipt...
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <p className="mb-3 text-sm text-gray-600">
            Taking longer than expected?
          </p>
          <button
            onClick={onManualEntry}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
          >
            Enter Details Manually
          </button>
        </div>
      </div>
    </main>
  );
}
