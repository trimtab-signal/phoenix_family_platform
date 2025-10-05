const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const url = process.env.FRONTEND_URL || 'http://localhost:3001';
  console.log('Opening', url);
  await page.goto(url, { waitUntil: 'networkidle' });

  // Remove likely blocking overlays
  await page.evaluate(() => {
    const overlays = Array.from(document.querySelectorAll('div, dialog, section'))
      .filter(el => {
        try {
          const s = window.getComputedStyle(el);
          return (s.position === 'fixed' || s.position === 'sticky') && parseInt(s.zIndex || '0') > 1000;
        } catch (e) { return false }
      });
    for (const o of overlays) {
      o.style.pointerEvents = 'none';
      o.style.opacity = '0.01';
      o.style.display = 'none';
    }

    // Try to click any confirmations labeled 'Enable sounds'
    const enableBtn = Array.from(document.querySelectorAll('button, a, input'))
      .find(el => /enable sounds/i.test(el.textContent || el.getAttribute('aria-label') || ''));
    if (enableBtn) {
      try { (enableBtn).click(); } catch (e) {}
    }
  });

  await page.waitForTimeout(500);
  await page.screenshot({ path: 'tests/playwright/artifacts/visual_smoke_before.png', fullPage: true });

  // Try to find assistant toggle by text
  const toggle = await page.locator('text=💬').first();
  const exists = await toggle.count();
  console.log('Assistant toggle count:', exists);
  if (exists) {
    try {
      await toggle.click({ timeout: 2000 });
      console.log('Clicked assistant toggle');
    } catch (e) {
      console.warn('Failed to click toggle:', e.message);
    }
    await page.waitForTimeout(400);
    await page.screenshot({ path: 'tests/playwright/artifacts/visual_smoke_after_toggle.png', fullPage: true });
  } else {
    console.warn('Assistant toggle not found');
  }

  // Try to open theme selector (aria-label we added)
  const themeButton = await page.locator('[aria-label="Choose theme"]').first();
  if (await themeButton.count()) {
    try {
      await themeButton.click();
      await page.waitForTimeout(300);
      await page.screenshot({ path: 'tests/playwright/artifacts/visual_smoke_after_theme_open.png', fullPage: true });
      // Try to pick the second option in the list
      const option = page.locator('role=option').nth(1);
      if (await option.count()) {
        await option.click();
        console.log('Selected theme option');
        await page.waitForTimeout(500);
        await page.screenshot({ path: 'tests/playwright/artifacts/visual_smoke_after_theme_selected.png', fullPage: true });
      }
    } catch (e) {
      console.warn('Theme selector interaction failed:', e.message);
    }
  } else {
    console.warn('Theme selector not found by aria-label');
  }

  await browser.close();
  console.log('Done. Artifacts saved to tests/playwright/artifacts/');
})();
