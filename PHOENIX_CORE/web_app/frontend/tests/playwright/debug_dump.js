const fs = require('fs');
const { chromium } = require('playwright');

(async () => {
  const url = process.env.FRONTEND_URL || 'http://localhost:3000/';
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'test-results/debug_screenshot.png', fullPage: true });
    const html = await page.content();
    fs.writeFileSync('test-results/debug_page.html', html);
    console.log('OK: artifacts written to test-results/');
  } catch (e) {
    console.error('ERROR:', e && e.message ? e.message : e);
    try { await page.screenshot({ path: 'test-results/debug_error.png', fullPage: true }); } catch (err) {}
  } finally {
    await browser.close();
  }
})();
