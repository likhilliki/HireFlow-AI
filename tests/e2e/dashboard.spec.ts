import { test, expect } from '@playwright/test';

test('dashboard loads and allows navigation', async ({ page }) => {
  await page.goto('/');

  // Check if header is visible
  await expect(page.getByText('Recruitment Pipeline Dashboard')).toBeVisible();

  // Check navigation
  await page.getByRole('button', { name: /candidates/i }).click();
  await expect(page.getByText(/candidate management/i)).toBeVisible();

  await page.getByRole('button', { name: /pipeline/i }).click();
  await expect(page.getByText(/pipeline view/i)).toBeVisible();

  // Switch to Sample Mode
  const sampleModeToggle = page.getByRole('button', { name: /sample data/i });
  if (await sampleModeToggle.isVisible()) {
    await sampleModeToggle.click();
    await expect(page.getByText('Sarah Chen')).toBeVisible();
  }
});

test('sidebar collapse functionality', async ({ page }) => {
  await page.goto('/');

  const sidebar = page.locator('aside, div').filter({ hasText: /AI Recruit Pro/ }).first();
  await expect(page.getByText(/Collapse/i)).toBeVisible();

  await page.getByRole('button', { name: /Collapse/i }).click();
  await expect(page.getByText(/Collapse/i)).not.toBeVisible();

  await page.locator('button').filter({ has: page.locator('svg.lucide-chevron-right') }).click();
  await expect(page.getByText(/Collapse/i)).toBeVisible();
});
