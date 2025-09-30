import ky from 'ky';
import type { ReceiptSession } from '@split/shared';

const apiClient = ky.create({
  prefixUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/v1',
  timeout: 30000,
});

export interface CreateSessionResponse {
  session: ReceiptSession;
  token: string;
}

export async function uploadReceipt(imageBlob: Blob): Promise<CreateSessionResponse> {
  const formData = new FormData();
  formData.append('receipt', imageBlob, 'receipt.jpg');

  const response = await apiClient.post('sessions', {
    body: formData,
  });

  return response.json<CreateSessionResponse>();
}

export async function getSession(sessionId: string): Promise<ReceiptSession> {
  const response = await apiClient.get(`sessions/${sessionId}`);
  return response.json<ReceiptSession>();
}
