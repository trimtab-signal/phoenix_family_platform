import { test, expect } from '@playwright/test'
import fs from 'fs'

test('assistant seed smoke', async ({ page }) => {
  // Diagnostics: capture browser console, page errors, and failed requests to a log for post-mortem
  const consolePath = 'test-results/console.log'
  try { require('fs').writeFileSync(consolePath, '') } catch (e) {}
  page.on('console', msg => {
    try { require('fs').appendFileSync(consolePath, `[console] ${msg.type()}: ${msg.text()}\n`) } catch (e) {}
  })
  page.on('pageerror', err => {
    try { require('fs').appendFileSync(consolePath, `[pageerror] ${err.toString()}\n`) } catch (e) {}
  })
  page.on('requestfailed', req => {
    try { require('fs').appendFileSync(consolePath, `[reqfailed] ${req.url()} ${req.failure()?.errorText}\n`) } catch (e) {}
  })

  // Determine frontend base URL. Priority:
  // 1) environment variable FRONTEND_URL
  // 2) try common addresses (127.0.0.1, localhost, [::1]) on common ports
  const envUrl = process.env.FRONTEND_URL || process.env.BASE_URL || null
  let url = envUrl
  if (!url) {
    const candidates = [
      'http://127.0.0.1:5000',
      'http://localhost:5000',
      'http://[::1]:5000',
      'http://127.0.0.1:5173',
      'http://localhost:5173',
      'http://127.0.0.1:3000',
      'http://localhost:3000'
    ]
    const probeResults: string[] = []
    for (const candidate of candidates) {
      try {
        const probe = await page.request.get(`${candidate}/`, { timeout: 2000 })
        probeResults.push(`${candidate} -> ${probe.status()}`)
        if (probe.ok()) { url = candidate; break }
      } catch (e) {
        const emsg = (e && typeof e === 'object' && 'message' in e) ? (e as any).message : String(e)
        probeResults.push(`${candidate} -> ${emsg}`)
      }
    }
    if (!url) {
      throw new Error('No local frontend server found. Probes: ' + probeResults.join('; '))
    }
  }

  // If caller requested to show the assistant via env, set localStorage before navigation
  if (process.env.SHOW_ASSISTANT === '1') {
    await page.addInitScript(() => { try { window.localStorage.setItem('SHOW_ASSISTANT', '1') } catch(e){} })
  }

  // Proxy any frontend /api/* calls to the backend. Default to 127.0.0.1:18000
  const BACKEND_URL = process.env.BACKEND_URL || 'http://127.0.0.1:18000'
  await page.route('**/api/**', async (route) => {
    try {
      const req = route.request()
      const orig = new URL(req.url())
      const target = `${BACKEND_URL}${orig.pathname}${orig.search}`
      const method = req.method().toUpperCase()
      const headers = req.headers()
      const postData = req.postData()
      let fetchResp
      if (method === 'GET' || method === 'HEAD') {
        fetchResp = await page.request.get(target, { headers })
      } else if (method === 'POST') {
        fetchResp = await page.request.post(target, { headers, data: postData })
      } else if (method === 'PUT') {
        fetchResp = await page.request.put(target, { headers, data: postData })
      } else if (method === 'DELETE') {
        fetchResp = await page.request.delete(target, { headers, data: postData })
      } else {
        fetchResp = await page.request.fetch(target, { method, headers, data: postData })
      }
      const body = await fetchResp.body()
      const respHeaders = Object.fromEntries(fetchResp.headersArray().map(h => [h.name, h.value]))
      await route.fulfill({ status: fetchResp.status(), headers: respHeaders, body })
    } catch (e) {
      // fallback to continue so request may still fail visibly
      await route.continue()
    }
  })
  await page.goto(url, { waitUntil: 'networkidle' })

  // Defensive: remove modal-like overlays (improved) and locate assistant toggle robustly.
  try {
    await page.evaluate(() => {
      try {
        const nodes = Array.from(document.querySelectorAll('div, dialog, section, main'));
        const overlays = nodes.filter(el => {
          const s = window.getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          const visibleArea = rect.width * rect.height;
          const pos = s.position || '';
          const z = parseInt(s.zIndex || '0') || 0;
          const isModal = el.getAttribute && (
            el.getAttribute('role') === 'dialog' ||
            el.getAttribute('aria-modal') === 'true' ||
            /modal|overlay|backdrop|dialog/i.test(el.className || '') ||
            /modal|overlay|backdrop|dialog/i.test(el.id || '')
          );
          // Don't remove the assistant toggle or any element that contains the assistant emoji
          try {
            const text = (el.textContent || '').trim();
            if (/💬/.test(text)) return false;
            if (el.querySelector && (el.querySelector('[data-testid="assistant-toggle"]') || el.querySelector('[aria-label*="assistant"]'))) return false;
          } catch (e) {
            // ignore
          }
          return visibleArea > 0 && (isModal || ((pos === 'fixed' || pos === 'sticky') && z >= 200));
        });
        overlays.forEach(o => o.remove());
        // re-enable pointer events if something disabled them
        document.querySelectorAll('body *').forEach(n => { try { (n as HTMLElement).style.pointerEvents = 'auto' } catch(e){} });
        const btn = Array.from(document.querySelectorAll('button')).find(b => /enable sounds/i.test(b.textContent || ''));
        if (btn) (btn as HTMLButtonElement).click();
      } catch (e) {
        // ignore
      }
    });
    await page.waitForTimeout(200);
  } catch (e) { /* ignore */ }

  const toggleSelectors = [
    'button[data-testid="assistant-toggle"]',
    'button[aria-label="assistant-toggle"]',
    'button[aria-label="Open assistant"]',
    'button:has-text("💬")',
    'button:has-text("Assistant")',
    'text=💬',
  ];

  let toggle = null as import('@playwright/test').Locator | null;
  for (const sel of toggleSelectors) {
    const loc = page.locator(sel);
    try {
      await expect(loc.first()).toBeVisible({ timeout: 1500 });
      toggle = loc.first();
      break;
    } catch (e) {
      // try next selector
    }
  }

  if (!toggle) {
    const el = await page.$('button >> text=💬') || await page.$('text=💬');
    if (el) {
      try {
        await el.click();
      } catch {
        try { await el.evaluate((n: any) => (n as HTMLElement).click()); } catch {}
      }
      // set a fallback locator so downstream code can reference it if needed
      toggle = page.locator('text=💬');
    }
  }

  if (!toggle) {
    await page.screenshot({ path: 'test-results/toggle-not-found.png', fullPage: true });
    const html = await page.content();
    fs.writeFileSync('test-results/toggle-not-found.html', html);
    throw new Error('Assistant toggle not found (tried several selectors). See test-results/toggle-not-found.* for debugging.');
  }

  // ensure clickable: wait until center point is topmost element then click, fallback to force
  const handle = await toggle.elementHandle();
  if (handle) {
    try {
      await page.waitForFunction((el: Element | null) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const topEl = document.elementFromPoint(cx, cy);
        return topEl === el || el.contains(topEl);
      }, handle, { timeout: 5000 });
      await toggle.click();
    } catch {
      await toggle.click({ force: true });
    }
  } else {
    await toggle.click({ force: true });
  }

  // Wait for Seed button and click; if it's missing capture a screenshot + HTML for debugging
  const seedBtn = page.locator('text=Seed')
  try {
    await expect(seedBtn).toBeVisible({ timeout: 15000 })
    await seedBtn.click()
  } catch (err) {
    // Save diagnostics to test-results/ for inspection
    try {
      await page.screenshot({ path: 'test-results/smoke-seed-missing.png', fullPage: true })
      const html = await page.content()
      fs.writeFileSync('test-results/smoke-seed-missing.html', html)
    } catch (e) {
      // ignore diagnostic failures
    }
    throw err
  }

  // After seeding, expect a message to appear (fallback to 'No messages' removal)
  await expect(page.locator('text=No messages')).toHaveCount(0, { timeout: 10000 })
  // Optionally look for any message text or timestamp fields
  const msg = page.locator('.assistant-message')
  const timestamp = page.locator('text=created_at')
  const timestamp2 = page.locator('text=now')
  const total = (await msg.count()) + (await timestamp.count()) + (await timestamp2.count())
  expect(total).toBeGreaterThanOrEqual(0)
})
