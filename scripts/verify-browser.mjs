#!/usr/bin/env node
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

const ROUTES = [
  { name: 'home', path: '/' },
  { name: 'vsl', path: '/vsl/' },
  { name: 'vsl-getting-started', path: '/vsl/getting-started/' },
  { name: 'vtl', path: '/vtl/' },
  { name: 'vtl-getting-started', path: '/vtl/getting-started/' },
  { name: 'vql', path: '/vql/' },
  { name: 'vpqc', path: '/vpqc/' },
  { name: 'architecture', path: '/architecture/' },
  { name: 'vsl-api', path: '/vsl/api/' },
  { name: 'vtl-api', path: '/vtl/api/' },
];

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

function parseArgs(argv) {
  let distDir = path.resolve(REPO_ROOT, 'dist');
  let screenshotDir = path.join(os.tmpdir(), 'vlang-science-screenshots');

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--screenshot-dir' && argv[i + 1]) {
      screenshotDir = path.resolve(argv[++i]);
    } else if (!arg.startsWith('--')) {
      distDir = path.resolve(REPO_ROOT, arg);
    }
  }
  return { distDir, screenshotDir };
}

function resolveChromiumExecutable() {
  if (
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH &&
    fs.existsSync(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH)
  ) {
    return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  }
  if (fs.existsSync('/usr/bin/chromium')) {
    return '/usr/bin/chromium';
  }
  return chromium.executablePath();
}

function startStaticServer(distDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let rel = decodeURIComponent(urlPath);
      if (rel.startsWith('/')) rel = rel.slice(1);
      let filePath = path.join(distDir, rel);

      if (!filePath.startsWith(distDir)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }

      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      } else if (!fs.existsSync(filePath) && fs.existsSync(path.join(filePath, 'index.html'))) {
        filePath = path.join(filePath, 'index.html');
      }

      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function main() {
  const { distDir, screenshotDir } = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(distDir)) {
    console.error(`dist directory not found: ${distDir}`);
    process.exit(1);
  }

  fs.mkdirSync(screenshotDir, { recursive: true });
  const executablePath = resolveChromiumExecutable();
  const { server, baseUrl } = await startStaticServer(distDir);
  const failures = [];

  let browser;
  try {
    browser = await chromium.launch({
      executablePath,
      headless: true,
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    });

    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
      });
      const page = await context.newPage();

      for (const route of ROUTES) {
        const consoleErrors = [];
        const pageErrors = [];
        const failedRequests = [];

        const onConsole = (msg) => {
          if (msg.type() === 'error') {
            consoleErrors.push(msg.text());
          }
        };
        const onPageError = (err) => {
          pageErrors.push(String(err));
        };
        const onResponse = (resp) => {
          if (resp.url().startsWith(baseUrl) && resp.status() >= 400) {
            failedRequests.push(`${resp.status()} ${resp.url()}`);
          }
        };

        page.on('console', onConsole);
        page.on('pageerror', onPageError);
        page.on('response', onResponse);

        const targetUrl = `${baseUrl}${route.path}`;
        await page.goto(targetUrl, { waitUntil: 'load', timeout: 30_000 });
        await page.waitForTimeout(250);

        const metrics = await page.evaluate((routePath) => {
          const docEl = document.documentElement;
          const imgs = Array.from(document.querySelectorAll('img'));
          const brokenImgs = imgs
            .filter((img) => {
              const style = window.getComputedStyle(img);
              const visible = style.display !== 'none' && style.visibility !== 'hidden';
              if (!visible) return false;
              return !img.complete || img.naturalWidth === 0;
            })
            .map((img) => img.getAttribute('src'));

          let apiHeaderOverlap = null;
          if (routePath === '/vsl/api/' || routePath === '/vtl/api/') {
            const ecoNav = document.querySelector('.eco-nav');
            const docNav = document.querySelector('header.doc-nav');
            const firstHeading =
              document.querySelector('.doc-content h1') ||
              document.querySelector('.doc-content');
            if (ecoNav && firstHeading) {
              const ecoBottom = ecoNav.getBoundingClientRect().bottom;
              const docNavBottom =
                window.innerWidth < 1024 && docNav
                  ? docNav.getBoundingClientRect().bottom
                  : 0;
              const headerBottom = Math.max(ecoBottom, docNavBottom);
              const headingTop = firstHeading.getBoundingClientRect().top;
              if (headingTop < headerBottom - 1) {
                apiHeaderOverlap = { headingTop, headerBottom };
              }
            }
          }

          return {
            scrollWidth: docEl.scrollWidth,
            innerWidth: window.innerWidth,
            scrollY: window.scrollY,
            brokenImgs,
            apiHeaderOverlap,
          };
        }, route.path);

        const shotPath = path.join(screenshotDir, `${route.name}-${vp.name}.png`);
        await page.screenshot({ path: shotPath, fullPage: false });

        page.off('console', onConsole);
        page.off('pageerror', onPageError);
        page.off('response', onResponse);

        if (consoleErrors.length > 0) {
          failures.push(`${route.path} [${vp.name}] console errors: ${consoleErrors.join('; ')}`);
        }
        if (pageErrors.length > 0) {
          failures.push(`${route.path} [${vp.name}] page errors: ${pageErrors.join('; ')}`);
        }
        if (failedRequests.length > 0) {
          failures.push(`${route.path} [${vp.name}] failed local requests: ${failedRequests.join('; ')}`);
        }
        if (!route.path.includes('#') && metrics.scrollY !== 0) {
          failures.push(`${route.path} [${vp.name}] unexpected initial scrollY=${metrics.scrollY} (expected 0)`);
        }
        if (metrics.apiHeaderOverlap) {
          failures.push(
            `${route.path} [${vp.name}] API heading clipped under fixed header: top=${metrics.apiHeaderOverlap.headingTop} < headerBottom=${metrics.apiHeaderOverlap.headerBottom}`,
          );
        }
        if (metrics.scrollWidth > metrics.innerWidth) {
          failures.push(
            `${route.path} [${vp.name}] horizontal overflow: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`,
          );
        }
        if (metrics.brokenImgs.length > 0) {
          failures.push(`${route.path} [${vp.name}] broken local <img>: ${metrics.brokenImgs.join(', ')}`);
        }

        console.log(
          `Checked ${route.path} [${vp.name}] -> scrollWidth=${metrics.scrollWidth}/${metrics.innerWidth}, screenshot=${shotPath}`,
        );
      }

      await context.close();
    }
  } finally {
    if (browser) await browser.close();
    server.close();
  }

  if (failures.length > 0) {
    console.error(`\nBrowser verification FAILED (${failures.length} issue(s)):`);
    for (const f of failures) {
      console.error(`  - ${f}`);
    }
    process.exit(1);
  }

  console.log(`\nBrowser verification PASSED across ${ROUTES.length} routes x ${VIEWPORTS.length} viewports.`);
}

main();
