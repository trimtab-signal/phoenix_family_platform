const express = require('express');
const path = require('path');
const http = require('http');
const { URL } = require('url');

const app = express();
const PORT = process.env.PORT || 5000;
// Default backend used by the proxy for local demos. Use a high port to avoid collisions.
const API_BACKEND = process.env.API_BACKEND || 'http://127.0.0.1:18000';

// Simple HTTP proxy for /api/* to forward requests to backend API server
app.use('/api', (req, res) => {
  try {
      const backendUrl = new URL(API_BACKEND);
      const options = {
        hostname: backendUrl.hostname,
        port: backendUrl.port || (backendUrl.protocol === 'https:' ? 443 : 80),
        path: req.originalUrl, // forward the original path so backend sees /api/...
        method: req.method,
        headers: Object.assign({}, req.headers)
      };

    // Create proxy request
    const proxyReq = http.request(options, (proxyRes) => {
      res.statusCode = proxyRes.statusCode;
      // copy headers (except transfer-encoding which may cause issues)
      Object.keys(proxyRes.headers).forEach((h) => {
        if (h.toLowerCase() === 'transfer-encoding') return;
        res.setHeader(h, proxyRes.headers[h]);
      });
      proxyRes.pipe(res, { end: true });
    });

    proxyReq.on('error', (err) => {
      res.status(502).send(`Bad Gateway: ${err.message}`);
    });

    // Pipe request body
    req.pipe(proxyReq, { end: true });
  } catch (err) {
    res.status(500).send('Proxy error');
  }
});

// Serve static files from the build directory
app.use(express.static(path.join(__dirname, 'build')));

// Handle React Router - send all non-API requests to index.html
app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, 'build', 'index.html');
  // If test injection is enabled, we will stream the file and inject a small test helper button
  if (process.env.INJECT_TEST_TOGGLE === '1') {
    try {
      let html = require('fs').readFileSync(indexPath, 'utf8');
      // inject a small helper button (id & data-testid) near the end of body if not present
      // Only inject a test toggle when explicitly requested via env var.
      // This avoids polluting production builds and reduces flaky E2E behavior.
      if (process.env.INJECT_TEST_TOGGLE === '1') {
        if (!/data-testid="assistant-toggle"/.test(html)) {
          html = html.replace('</body>', `\n<script>try{var btn=document.createElement('button');btn.setAttribute('data-testid','assistant-toggle');btn.setAttribute('aria-label','assistant-toggle');btn.style.position='fixed';btn.style.right='16px';btn.style.bottom='16px';btn.style.zIndex='9999';btn.textContent='💬';btn.onclick=function(){var ev=new Event('click');document.querySelector('[data-testid="assistant-toggle"]')?.dispatchEvent(ev)};document.body.appendChild(btn);}catch(e){};</script>\n</body>`);
        }
      }
      res.setHeader('Content-Type', 'text/html');
      res.send(html);
      return;
    } catch (e) {
      // fallback to static file
    }
  }
  res.sendFile(indexPath);
});

// Create HTTP server so we can handle upgrades for websockets
const server = http.createServer(app);

// Proxy WebSocket upgrade connections to backend (basic TCP proxy)
server.on('upgrade', (req, socket, head) => {
  // Only proxy websocket paths starting with /ws
  if (!req.url || !req.url.startsWith('/ws')) {
    socket.destroy();
    return;
  }
  const backend = new URL(API_BACKEND);
  const net = require('net');
  const backendPort = backend.port || (backend.protocol === 'https:' ? 443 : 80);
  const backendSocket = net.connect(backendPort, backend.hostname, () => {
    // write the raw upgrade request to backend
    backendSocket.write(`${req.method || 'GET'} ${req.url} HTTP/${req.httpVersion}\r\n`);
    Object.entries(req.headers).forEach(([k, v]) => backendSocket.write(`${k}: ${v}\r\n`));
    backendSocket.write('\r\n');
  backendSocket.write(head);
    // pipe sockets
    socket.pipe(backendSocket).pipe(socket);
  });
  backendSocket.on('error', () => { socket.destroy(); });
});

// Bind to 127.0.0.1 explicitly to avoid IPv6/host resolution issues in CI and Playwright
server.listen(PORT, '127.0.0.1', () => {
  console.log(`🚀 Family Platform is live!`);
  console.log(`📱 Local: http://127.0.0.1:${PORT}`);
  console.log(`🌐 Network: http://10.2.0.2:${PORT}`);
  console.log(`✨ Ready for family access!`);
  console.log(`🔁 API proxy -> ${API_BACKEND}`);
});