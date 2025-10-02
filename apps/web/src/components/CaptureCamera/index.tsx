'use client';

import { useState, useRef, useCallback } from 'react';
import { ConfirmationModal } from './ConfirmationModal';
import { uploadReceipt } from '@/services/api/sessions';

interface CaptureCameraProps {
  onCaptureComplete: (sessionId: string) => void;
  isProcessing: boolean;
}

export function CaptureCamera({ onCaptureComplete, isProcessing }: CaptureCameraProps) {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const supportedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!supportedTypes.includes(file.type)) {
      setError('Please upload a valid image file (JPEG, PNG, or WebP)');
      return;
    }

    // Validate file size (8MB limit)
    const maxSize = 8 * 1024 * 1024;
    if (file.size > maxSize) {
      setError('Image size must be less than 8MB');
      return;
    }

    // Read and preview image
    const reader = new FileReader();
    reader.onload = (e) => {
      const imageUrl = e.target?.result as string;
      setCapturedImage(imageUrl);
      setIsModalOpen(true);
      setError(null);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleConfirm = useCallback(async () => {
    if (!capturedImage) return;

    try {
      setError(null);
      
      // Convert base64 to blob
      const response = await fetch(capturedImage);
      const blob = await response.blob();
      
      // Upload to API
      const result = await uploadReceipt(blob);
      
      // Close modal and notify parent
      setIsModalOpen(false);
      onCaptureComplete(result.session.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload receipt');
      setIsModalOpen(false);
    }
  }, [capturedImage, onCaptureComplete]);

  const handleCancel = useCallback(() => {
    setIsModalOpen(false);
    setCapturedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const handleRetake = useCallback(() => {
    handleCancel();
    fileInputRef.current?.click();
  }, [handleCancel]);

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-800">
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="rounded-xl border-2 border-dashed border-gray-300 bg-white p-8 text-center hover:border-primary-500">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileSelect}
          className="hidden"
          disabled={isProcessing}
        />
        
        <div className="space-y-4">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-primary-100">
            <svg
              className="h-12 w-12 text-primary-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </div>

          <div>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="rounded-lg bg-primary-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-700 disabled:opacity-50"
            >
              {isProcessing ? 'Processing...' : 'Choose or Capture Photo'}
            </button>
            <p className="mt-2 text-sm text-gray-500">
              JPEG, PNG, or WebP up to 8MB
            </p>
          </div>
        </div>
      </div>

      {capturedImage && (
        <ConfirmationModal
          isOpen={isModalOpen}
          imageUrl={capturedImage}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          onRetake={handleRetake}
        />
      )}
    </div>
  );
}
