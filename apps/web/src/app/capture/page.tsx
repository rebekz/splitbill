'use client';

import { useState } from 'react';
import { CaptureCamera } from '@/components/CaptureCamera';
import { useRouter } from 'next/navigation';

export default function CapturePage() {
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();

  const handleCaptureComplete = async (sessionId: string) => {
    setIsProcessing(true);
    // Navigate to session page
    router.push(`/session/${sessionId}`);
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-4">
      <div className="w-full max-w-2xl">
        <header className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">
            Capture Receipt
          </h1>
          <p className="text-gray-600">
            Take a photo or upload a receipt image to get started
          </p>
        </header>

        <CaptureCamera 
          onCaptureComplete={handleCaptureComplete}
          isProcessing={isProcessing}
        />

        <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <h3 className="mb-2 font-semibold text-gray-900">Tips for best results:</h3>
          <ul className="space-y-1 text-sm text-gray-600">
            <li>• Ensure good lighting</li>
            <li>• Capture the entire receipt</li>
            <li>• Avoid shadows and reflections</li>
            <li>• Keep the receipt flat and straight</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
