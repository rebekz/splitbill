import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test('should load and display main content', async ({ page }) => {
    await page.goto('/');

    // Check main heading
    await expect(page.getByRole('heading', { name: 'Split Billing' })).toBeVisible();
    
    // Check tagline
    await expect(page.getByText('Instant receipt scanning and conversational split intelligence')).toBeVisible();
    
    // Check CTA button
    await expect(page.getByRole('link', { name: 'Start Splitting' })).toBeVisible();
  });

  test('should have working health check link', async ({ page }) => {
    await page.goto('/');
    
    const [newPage] = await Promise.all([
      page.waitForEvent('popup'),
      page.getByRole('link', { name: 'Check Status' }).click(),
    ]);

    await newPage.waitForLoadState();
    const content = await newPage.content();
    expect(content).toContain('ok');
  });

  test('should have three feature cards', async ({ page }) => {
    await page.goto('/');

    // Check all three feature cards are present
    await expect(page.getByText('📸 Instant Capture')).toBeVisible();
    await expect(page.getByText('💬 Smart Splitting')).toBeVisible();
    await expect(page.getByText('🔗 Easy Sharing')).toBeVisible();
  });
});
