import { test, expect } from '@playwright/test';

test.describe('Health Check', () => {
  test('should return 200 status', async ({ request }) => {
    const response = await request.get('/api/health');
    expect(response.status()).toBe(200);
  });

  test('should return valid health response', async ({ request }) => {
    const response = await request.get('/api/health');
    const data = await response.json();
    
    expect(data).toHaveProperty('status');
    expect(data).toHaveProperty('version');
    expect(data).toHaveProperty('timestamp');
    expect(data.status).toBe('ok');
  });
});
