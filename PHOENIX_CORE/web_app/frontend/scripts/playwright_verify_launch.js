(async () => {
  try {
    const { chromium } = require('playwright');
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto('about:blank');
    console.log('PLAYWRIGHT_LAUNCH_OK');
    await browser.close();
    process.exit(0);
  } catch (err) {
    console.error('PLAYWRIGHT_LAUNCH_FAIL', err && err.message);
    process.exit(2);
  }
})();
