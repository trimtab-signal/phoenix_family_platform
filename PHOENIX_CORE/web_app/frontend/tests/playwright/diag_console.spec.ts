import { test, expect } from '@playwright/test';

test('diag: capture console and page errors', async ({ page, request }) => {
  const rootUrl = 'http://127.0.0.1:3000/';

  // wait for server
  const start = Date.now();
  const timeoutMs = 30000;
  let reachable = false;
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await request.get(rootUrl);
      if (r.status() === 200) { reachable = true; break; }
    } catch (e) {
      // ignore
    }
    await new Promise((res) => setTimeout(res, 500));
  }
  if (!reachable) throw new Error(`Dev server not reachable at ${rootUrl}`);

  const logs: string[] = [];
  page.on('console', (msg) => {
    logs.push(`CONSOLE ${msg.type()}: ${msg.text()}`);
  });
  page.on('pageerror', (err) => {
    logs.push(`PAGEERROR: ${err.message}`);
  });
  page.on('response', (resp) => {
    // track failed script loads
    if (resp.status() >= 400) logs.push(`RESP ${resp.status()} ${resp.url()}`);
  });

  await page.goto(rootUrl, { waitUntil: 'load', timeout: 30000 });

  // dump title and a small portion of HTML
  const title = await page.title().catch(() => 'NO TITLE');
  const html = await page.locator('body').innerHTML().catch(() => 'NO BODY');

  console.log('PAGE_TITLE: ' + title);
  console.log('BODY_SNIPPET: ' + html.slice(0, 500));

  for (const l of logs) console.log(l);

  // simple assertion: root element exists in DOM
  const hasRoot = await page.locator('#root').count();
  expect(hasRoot).toBeGreaterThan(0);
});
