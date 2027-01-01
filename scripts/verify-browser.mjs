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
  '.wasm': 'application/wasm',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

const CORE_ROUTES = [
  { name: 'home', path: '/' },
  { name: 'vsl', path: '/vsl/' },
  { name: 'vsl-getting-started', path: '/vsl/getting-started/' },
  { name: 'vtl', path: '/vtl/' },
  { name: 'vtl-getting-started', path: '/vtl/getting-started/' },
  { name: 'vql', path: '/vql/' },
  { name: 'vpqc', path: '/vpqc/' },
  { name: 'langchainv', path: '/langchainv/' },
  { name: 'vdl', path: '/vdl/' },
  { name: 'vsciml', path: '/vsciml/' },
  { name: 'studio', path: '/studio/' },
  { name: 'science-mcp', path: '/science-mcp/' },
  { name: 'vsim', path: '/vsim/' },
  { name: 'simulations', path: '/simulations/' },
  { name: 'llama-v', path: '/llama.v/' },
  { name: 'architecture', path: '/architecture/' },
  { name: 'vsl-api', path: '/vsl/api/' },
  { name: 'vtl-api', path: '/vtl/api/' },
];

const OPTIONAL_API_ROUTES = [
  { name: 'vql-api', path: '/vql/api/' },
  { name: 'vpqc-api', path: '/vpqc/api/' },
  { name: 'langchainv-api', path: '/langchainv/api/' },
  { name: 'vdl-api', path: '/vdl/api/' },
  { name: 'vsciml-api', path: '/vsciml/api/' },
  { name: 'vsim-api', path: '/vsim/api/' },
];

const THEMES = ['light', 'dark'];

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

  const routes = [...CORE_ROUTES];
  for (const r of OPTIONAL_API_ROUTES) {
    const idx = path.join(distDir, r.path.slice(1), 'index.html');
    if (fs.existsSync(idx)) {
      routes.push(r);
    }
  }

  fs.mkdirSync(screenshotDir, { recursive: true });
  const executablePath = resolveChromiumExecutable();
  const { server, baseUrl } = await startStaticServer(distDir);
  const failures = [];

  let browser;
  try {
    const launchArgs = ['--no-sandbox', '--disable-dev-shm-usage'];
    if (process.env.PLAYWRIGHT_LOW_THREADS === '1') {
      launchArgs.push(
        '--disable-gpu',
        '--num-raster-threads=1',
        '--renderer-process-limit=1',
        '--js-flags=--single-threaded',
      );
    }
    browser = await chromium.launch({
      executablePath,
      headless: true,
      args: launchArgs,
    });

    for (const theme of THEMES) {
      for (const vp of VIEWPORTS) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          colorScheme: theme,
        });
        await context.addInitScript((chosenTheme) => {
          try {
            localStorage.setItem('vlang-science-theme', chosenTheme);
            localStorage.setItem('dark-mode', String(chosenTheme === 'dark'));
          } catch {}
        }, theme);

        // Stub third-party images (e.g. shields.io badges in v doc READMEs) to prevent external 408/503 flakes
        await context.route('**/*', (reqRoute) => {
          const url = reqRoute.request().url();
          if (url.startsWith(baseUrl) || url.startsWith('data:') || url.startsWith('blob:')) {
            return reqRoute.continue();
          }
          if (reqRoute.request().resourceType() === 'image') {
            return reqRoute.fulfill({
              status: 200,
              contentType: 'image/svg+xml',
              body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
            });
          }
          return reqRoute.continue();
        });

        const page = await context.newPage();

        for (const route of routes) {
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
          await page.waitForTimeout(200);

          if ((route.path === '/' || route.path === '/vsl/') && theme === 'dark') {
            const agentsBtn = page.locator('[data-agent-mode="agents"]');
            const humansBtn = page.locator('[data-agent-mode="humans"]');
            await agentsBtn.click();
            await page.waitForSelector('[data-agent-panel]:not([hidden])', { timeout: 5_000 });
            await page.waitForFunction(
              () => {
                const el = document.querySelector('[data-agent-preview] code');
                return Boolean(el && el.textContent && el.textContent.includes('Source: https://vlang-science.github.io/'));
              },
              { timeout: 5_000 },
            );
            const agentOverflow = await page.evaluate(() => ({
              scrollWidth: document.documentElement.scrollWidth,
              innerWidth: window.innerWidth,
            }));
            if (agentOverflow.scrollWidth > agentOverflow.innerWidth) {
              failures.push(
                `${route.path} [${vp.name}/${theme}] For Agents panel overflow: scrollWidth=${agentOverflow.scrollWidth} > innerWidth=${agentOverflow.innerWidth}`,
              );
            }
            await humansBtn.click();
            await page.waitForSelector('[data-agent-panel]', { state: 'hidden', timeout: 5_000 });
          }

          const metrics = await page.evaluate(
            ({ routePath, expectedTheme }) => {
              const docEl = document.documentElement;
              const isApiRoute = routePath.endsWith('/api/');
              const imgs = Array.from(document.querySelectorAll('img'));
              const brokenImgs = imgs
                .filter((img) => {
                  const style = window.getComputedStyle(img);
                  const visible = style.display !== 'none' && style.visibility !== 'hidden';
                  if (!visible) return false;
                  if (img.src && !img.src.startsWith(window.location.origin)) return false;
                  return !img.complete || img.naturalWidth === 0;
                })
                .map((img) => img.getAttribute('src'));

              let apiHeaderOverlap = null;
              if (isApiRoute) {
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

              const hasMain = Boolean(document.querySelector('main#main-content'));
              const hasSkipLink = Boolean(document.querySelector('a[href="#main-content"]'));
              const missingImgAlts = imgs
                .filter((img) => !img.hasAttribute('alt'))
                .map((img) => img.getAttribute('src'));
              const resolvedTheme = docEl.dataset.theme || (docEl.classList.contains('dark') ? 'dark' : 'light');

              return {
                scrollWidth: docEl.scrollWidth,
                innerWidth: window.innerWidth,
                scrollY: window.scrollY,
                brokenImgs,
                apiHeaderOverlap,
                hasMain,
                hasSkipLink,
                missingImgAlts,
                resolvedTheme,
                isApiRoute,
                expectedTheme,
              };
            },
            { routePath: route.path, expectedTheme: theme },
          );

          // Test interactive Studio screenshot gallery tabs on /studio/ once on desktop light
          if (route.path === '/studio/' && vp.name === 'desktop' && theme === 'light') {
            const pipeTab = page.locator('[data-gallery-tab="visual-pipeline"]');
            if ((await pipeTab.count()) > 0) {
              await pipeTab.click();
              const selected = await pipeTab.getAttribute('aria-selected');
              const panelHidden = await page.locator('[data-gallery-panel="visual-pipeline"]').evaluate((el) => el.hidden);
              if (selected !== 'true' || panelHidden) {
                failures.push('/studio/ interactive screenshot gallery tab "visual-pipeline" did not activate cleanly');
              }
              await page.locator('[data-gallery-tab="ecosystem-hub"]').click();
              await page.evaluate(() => window.scrollTo(0, 0));
            } else {
              failures.push('/studio/ missing interactive Studio screenshot gallery tabs');
            }
          }

          // Test interactive MultiPlatformInstall tabs on /, /studio/, /llama.v/, /science-mcp/
          if (
            ['/', '/studio/', '/llama.v/', '/science-mcp/'].includes(route.path) &&
            vp.name === 'desktop' &&
            theme === 'light'
          ) {
            const aurTab = page.locator('[data-mp-tab="aur"]').first();
            if ((await aurTab.count()) > 0) {
              await aurTab.click();
              const selected = await aurTab.getAttribute('aria-selected');
              const panelHidden = await page
                .locator('[data-mp-panel="aur"]')
                .first()
                .evaluate((el) => el.hidden);
              if (selected !== 'true' || panelHidden) {
                failures.push(`${route.path} MultiPlatformInstall "aur" tab did not activate cleanly`);
              }
              await page.locator('[data-mp-tab="homebrew"]').first().click();
              await page.evaluate(() => window.scrollTo(0, 0));
            } else {
              failures.push(`${route.path} missing MultiPlatformInstall tabs`);
            }
          }

          // Test interactive benchmark filter on /architecture/ once on desktop light
          if (route.path === '/architecture/' && vp.name === 'desktop' && theme === 'light') {
            const quantumBtn = page.locator('[data-bench-filter="quantum-crypto"]');
            if ((await quantumBtn.count()) > 0) {
              await quantumBtn.click();
              const visibleRows = await page.locator('[data-bench-row]:not([hidden])').count();
              if (visibleRows === 0) {
                failures.push('/architecture/ benchmark filter "quantum-crypto" resulted in 0 visible rows');
              }
              await page.locator('[data-bench-filter="all"]').click();
            }
          }

          // Test interactive Vlang->WASM Fluid Simulation Lab on /simulations/
          if (route.path === '/simulations/') {
            await page.waitForSelector('[data-fluid-lab][data-wasm-ready="true"]', { timeout: 15_000 });
            await page.waitForTimeout(500);
            const simCheck = await page.evaluate(() => {
              const canvas = document.querySelector('[data-fluid-canvas]');
              const stepEl = document.querySelector('[data-telemetry-steps]');
              if (!canvas || !(canvas instanceof HTMLCanvasElement) || !stepEl) {
                return { ok: false, reason: 'missing fluid canvas or telemetry step counter' };
              }
              const ctx = canvas.getContext('2d');
              if (!ctx) return { ok: false, reason: 'missing 2d canvas context' };
              const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
              let minSum = 9999;
              let maxSum = -1;
              for (let i = 0; i < img.length; i += 64) {
                const s = img[i] + img[i + 1] + img[i + 2];
                if (s < minSum) minSum = s;
                if (s > maxSum) maxSum = s;
              }
              const steps = Number(stepEl.textContent?.replace(/,/g, '') || '0');
              return {
                ok: maxSum > minSum && maxSum > 0 && steps > 0,
                steps,
                minSum,
                maxSum,
              };
            });
            if (!simCheck.ok) {
              failures.push(`/simulations/ [${vp.name}/${theme}] fluid canvas/steps check failed: ${JSON.stringify(simCheck)}`);
            }

            if (vp.name === 'desktop' && theme === 'light') {
              const stepsBefore = Number(
                (await page.locator('[data-telemetry-steps]').textContent())?.replace(/,/g, '') || '0',
              );
              await page.waitForTimeout(450);
              const stepsAfter = Number(
                (await page.locator('[data-telemetry-steps]').textContent())?.replace(/,/g, '') || '0',
              );
              if (!(stepsAfter > stepsBefore)) {
                failures.push(`/simulations/ step counter did not advance continuously (${stepsBefore} -> ${stepsAfter})`);
              }

              // Switch to LBM D2Q9 solver
              await page.locator('[data-solver-btn="fluid_lbm"]').click();
              await page.waitForSelector('[data-fluid-lab][data-active-solver="fluid_lbm"][data-wasm-ready="true"]', {
                timeout: 15_000,
              });
              await page.waitForTimeout(350);
              const lbmSteps = Number(
                (await page.locator('[data-telemetry-steps]').textContent())?.replace(/,/g, '') || '0',
              );
              if (!(lbmSteps > 0)) {
                failures.push(`/simulations/ LBM D2Q9 solver did not advance steps (${lbmSteps})`);
              }

              // Switch preset and reset
              await page.locator('[data-preset-select]').selectOption('1');
              await page.waitForTimeout(250);
              await page.locator('[data-reset-btn]').click();
              await page.waitForTimeout(200);
              await page.locator('[data-solver-btn="fluid_ns"]').click();
              await page.waitForSelector('[data-fluid-lab][data-active-solver="fluid_ns"][data-wasm-ready="true"]', {
                timeout: 15_000,
              });
              await page.evaluate(() => window.scrollTo(0, 0));
            }
          }

          const shotPath = path.join(screenshotDir, `${route.name}-${vp.name}-${theme}.png`);
          await page.screenshot({ path: shotPath, fullPage: false });

          page.off('console', onConsole);
          page.off('pageerror', onPageError);
          page.off('response', onResponse);

          if (consoleErrors.length > 0) {
            failures.push(`${route.path} [${vp.name}/${theme}] console errors: ${consoleErrors.join('; ')}`);
          }
          if (pageErrors.length > 0) {
            failures.push(`${route.path} [${vp.name}/${theme}] page errors: ${pageErrors.join('; ')}`);
          }
          if (failedRequests.length > 0) {
            failures.push(`${route.path} [${vp.name}/${theme}] failed local requests: ${failedRequests.join('; ')}`);
          }
          if (!route.path.includes('#') && metrics.scrollY !== 0) {
            failures.push(`${route.path} [${vp.name}/${theme}] unexpected initial scrollY=${metrics.scrollY}`);
          }
          if (metrics.apiHeaderOverlap) {
            failures.push(
              `${route.path} [${vp.name}/${theme}] API heading clipped under fixed header: top=${metrics.apiHeaderOverlap.headingTop} < headerBottom=${metrics.apiHeaderOverlap.headerBottom}`,
            );
          }
          if (metrics.scrollWidth > metrics.innerWidth) {
            failures.push(
              `${route.path} [${vp.name}/${theme}] horizontal overflow: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`,
            );
          }
          if (metrics.brokenImgs.length > 0) {
            failures.push(`${route.path} [${vp.name}/${theme}] broken local <img>: ${metrics.brokenImgs.join(', ')}`);
          }
          if (metrics.missingImgAlts.length > 0) {
            failures.push(`${route.path} [${vp.name}/${theme}] <img> missing alt: ${metrics.missingImgAlts.join(', ')}`);
          }
          if (!metrics.isApiRoute) {
            if (!metrics.hasMain) {
              failures.push(`${route.path} [${vp.name}/${theme}] missing <main id="main-content"> landmark`);
            }
            if (!metrics.hasSkipLink) {
              failures.push(`${route.path} [${vp.name}/${theme}] missing skip-to-content link`);
            }
            if (metrics.resolvedTheme !== theme) {
              failures.push(`${route.path} [${vp.name}/${theme}] expected theme=${theme}, got ${metrics.resolvedTheme}`);
            }
          }

          console.log(
            `Checked ${route.path} [${vp.name}/${theme}] -> scrollWidth=${metrics.scrollWidth}/${metrics.innerWidth}`,
          );
        }

        await context.close();
      }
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

  console.log(
    `\nBrowser verification PASSED across ${routes.length} routes x ${VIEWPORTS.length} viewports x ${THEMES.length} themes.`,
  );
}

main();
