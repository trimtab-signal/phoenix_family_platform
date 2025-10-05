import { test, expect } from '@playwright/test';

// Minimal smoke test to assert Assistant toggle mounts and Diary tab mounts
// The test enables the Assistant toggle via query param and localStorage so
// production builds that don't include test shims remain unchanged.

test('assistant toggle appears and diary mounts', async ({ page }) => {
  // Open app with query param and set localStorage to be deterministic
  await page.goto('http://127.0.0.1:5001/?showAssistant=1');
  await page.evaluate(() => localStorage.setItem('SHOW_ASSISTANT', '1'));

  // Wait for the assistant toggle button to appear
  const toggle = page.locator('[data-testid="assistant-toggle"]');
  await expect(toggle).toBeVisible({ timeout: 5000 });

  // Click it to open assistant
  await toggle.click();

  // Expect Assistant pane to show 'Assistant' heading
  await expect(page.locator('text=Assistant')).toBeVisible({ timeout: 2000 });

  // Navigate to Diary route if the app exposes it via URL (optional)
  // This is a best-effort assertion to ensure the Diary component can mount.
  // Adjust the path if your app puts Diary at a different route.
  await page.goto('http://127.0.0.1:5001/#/diary');
  await expect(page.locator('text=Diary')).toBeVisible({ timeout: 2000 });
});
