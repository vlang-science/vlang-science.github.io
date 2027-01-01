#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const distDir = path.resolve(REPO_ROOT, process.argv[2] || 'dist');

const REQUIRED_BRAND_ASSETS = [
  'assets/brand/vlang-science-logo.svg',
  'assets/brand/vlang-science-logo.png',
  'assets/brand/vsl-logo.svg',
  'assets/brand/vsl-logo.png',
  'assets/brand/vtl-logo.svg',
  'assets/brand/vtl-logo.png',
  'assets/brand/vql-logo.svg',
  'assets/brand/vql-logo.png',
  'assets/brand/vpqc-logo.svg',
  'assets/brand/vpqc-logo.png',
  'assets/brand/langchainv-logo.svg',
  'assets/brand/langchainv-logo.png',
  'assets/brand/vdl-logo.svg',
  'assets/brand/vdl-logo.png',
  'assets/brand/vsciml-logo.svg',
  'assets/brand/vsciml-logo.png',
  'assets/brand/studio-logo.svg',
  'assets/brand/studio-logo.png',
  'assets/brand/science-mcp-logo.svg',
  'assets/brand/science-mcp-logo.png',
  'assets/brand/vsim-logo.svg',
  'assets/brand/vsim-logo.png',
  'assets/brand/llama-v-logo.svg',
  'assets/brand/llama-v-logo.png',
  'assets/brand/schrodingers-veasel.svg',
  'assets/brand/schrodingers-veasel.png',
  'assets/brand/vulpi-logo.svg',
  'assets/brand/vulpi-icon.svg',
  'assets/brand/vulpi-mascot.svg',
  'images/studio/01-ecosystem-hub-dark.webp',
  'images/studio/02-visual-pipeline-dark.webp',
  'images/studio/03-reactive-notebook-dark.webp',
  'images/studio/04-mcp-terminal-dark.webp',
  'images/studio/05-light-theme-notebook.webp',
  'wasm/fluid_ns.wasm',
  'wasm/fluid_lbm.wasm',
];

const REQUIRED_ROUTES = [
  'index.html',
  'simulations/index.html',
  'vsl/index.html',
  'vsl/getting-started/index.html',
  'vtl/index.html',
  'vtl/getting-started/index.html',
  'vql/index.html',
  'vpqc/index.html',
  'langchainv/index.html',
  'vdl/index.html',
  'vsciml/index.html',
  'studio/index.html',
  'science-mcp/index.html',
  'vsim/index.html',
  'llama.v/index.html',
  'architecture/index.html',
  'vsl/api/index.html',
  'vsl/api/search_index.js',
  'vtl/api/index.html',
  'vtl/api/search_index.js',
  'vql/api/index.html',
  'vql/api/search_index.js',
  'vpqc/api/index.html',
  'vpqc/api/search_index.js',
  'langchainv/api/index.html',
  'langchainv/api/search_index.js',
  'vdl/api/index.html',
  'vdl/api/search_index.js',
  'vsciml/api/index.html',
  'vsciml/api/search_index.js',
  'vsim/api/index.html',
  'vsim/api/search_index.js',
  'llms.txt',
  'llms-full.txt',
  'index.md',
  'architecture.md',
  'simulations.md',
  'vsl.md',
  'vsl/getting-started.md',
  'vtl.md',
  'vtl/getting-started.md',
  'vql.md',
  'vpqc.md',
  'langchainv.md',
  'llama.v.md',
  'science-mcp.md',
  'vdl.md',
  'vsciml.md',
  'studio.md',
  'vsim.md',
  'favicon.svg',
  'favicon.ico',
  '.nojekyll',
];

function collectHtmlFiles(dir, results = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectHtmlFiles(full, results);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

function isExternalOrIgnored(url) {
  const t = url.trim();
  return (
    !t ||
    t.startsWith('http://') ||
    t.startsWith('https://') ||
    t.startsWith('mailto:') ||
    t.startsWith('tel:') ||
    t.startsWith('data:') ||
    t.startsWith('javascript:')
  );
}

function resolveDistTarget(fromHtmlFile, rawUrl) {
  const [withoutHash, fragment] = rawUrl.trim().split('#', 2);
  const [cleanPath] = withoutHash.split('?', 2);

  let targetFsPath;
  if (!cleanPath) {
    targetFsPath = fromHtmlFile;
  } else if (cleanPath.startsWith('/')) {
    targetFsPath = path.join(distDir, cleanPath.slice(1));
  } else {
    targetFsPath = path.resolve(path.dirname(fromHtmlFile), cleanPath);
  }

  if (!targetFsPath.startsWith(distDir)) {
    return { exists: false, reason: 'escapes dist root', targetFsPath, fragment };
  }

  if (fs.existsSync(targetFsPath)) {
    const stat = fs.statSync(targetFsPath);
    if (stat.isDirectory()) {
      const idx = path.join(targetFsPath, 'index.html');
      return { exists: fs.existsSync(idx), targetFsPath: idx, fragment };
    }
    return { exists: true, targetFsPath, fragment };
  }

  const idxFallback = path.join(targetFsPath, 'index.html');
  if (fs.existsSync(idxFallback)) {
    return { exists: true, targetFsPath: idxFallback, fragment };
  }

  return { exists: false, reason: 'missing file', targetFsPath, fragment };
}

const idCache = new Map();
function getHtmlIds(filePath) {
  if (idCache.has(filePath)) {
    return idCache.get(filePath);
  }
  const html = fs.readFileSync(filePath, 'utf8');
  const ids = new Set();
  for (const m of html.matchAll(/\b(?:id|name)=(["'])([^"']+)\1/gi)) {
    ids.add(m[2]);
    try {
      ids.add(decodeURIComponent(m[2]));
    } catch {
      // ignore malformed URI sequence
    }
  }
  idCache.set(filePath, ids);
  return ids;
}

function verify() {
  const errors = [];

  if (!fs.existsSync(distDir)) {
    console.error(`Error: dist directory not found at ${distDir}`);
    process.exit(1);
  }

  for (const rel of [...REQUIRED_BRAND_ASSETS, ...REQUIRED_ROUTES]) {
    const full = path.join(distDir, rel);
    if (!fs.existsSync(full)) {
      errors.push(`Missing required artifact: ${rel}`);
    } else if (rel !== '.nojekyll' && fs.statSync(full).size === 0) {
      errors.push(`Required artifact is empty: ${rel}`);
    }
  }

  for (const apiRoot of ['vsl/api', 'vtl/api', 'vql/api', 'vpqc/api', 'vdl/api', 'vsciml/api', 'vsim/api', 'langchainv/api']) {
    const strayMain = path.join(distDir, apiRoot, 'main.html');
    if (fs.existsSync(strayMain)) {
      errors.push(`Stray ${apiRoot}/main.html detected (examples/tests were not properly excluded)`);
    }
  }

  const llmsPath = path.join(distDir, 'llms.txt');
  if (fs.existsSync(llmsPath)) {
    const llmsContent = fs.readFileSync(llmsPath, 'utf8');
    if (!llmsContent.startsWith('# Vlang Science\n')) {
      errors.push('llms.txt must start with "# Vlang Science" H1 heading per llmstxt.org v2.1');
    }
    if (!/\n> .+/.test(llmsContent)) {
      errors.push('llms.txt must contain a concise blockquote summary per llmstxt.org v2.1');
    }
    if (!llmsContent.includes('\n## Optional\n')) {
      errors.push('llms.txt must contain an "## Optional" section per llmstxt.org v2.1');
    }
    if (/[\u2013\u2014]/.test(llmsContent)) {
      errors.push('llms.txt must not contain em-dashes or en-dashes');
    }
    for (const m of llmsContent.matchAll(/\(https:\/\/vlang-science\.github\.io\/([^)\s]+\.(?:md|txt))\)/g)) {
      const targetRel = m[1];
      const targetFile = path.join(distDir, targetRel);
      if (!fs.existsSync(targetFile) || fs.statSync(targetFile).size === 0) {
        errors.push(`llms.txt references missing or empty file: ${targetRel}`);
      }
    }
  }

  const htmlFiles = collectHtmlFiles(distDir);
  let checkedRefs = 0;

  for (const htmlFile of htmlFiles) {
    const relHtml = path.relative(distDir, htmlFile);
    const content = fs.readFileSync(htmlFile, 'utf8');

    if (!relHtml.includes('/api/')) {
      if (!/<link\b[^>]*rel=["']alternate["'][^>]*type=["']text\/markdown["']/i.test(content)) {
        errors.push(`${relHtml}: missing <link rel="alternate" type="text/markdown" ...> discovery tag`);
      }
      if (!/<link\b[^>]*rel=["']describedby["'][^>]*href=["']https:\/\/vlang-science\.github\.io\/llms\.txt["']/i.test(content)) {
        errors.push(`${relHtml}: missing <link rel="describedby" ... href="https://vlang-science.github.io/llms.txt"> tag`);
      }
    }

    const sanitized = content
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (tag) => {
        const srcMatch = tag.match(/\bsrc=(["'])([^"']+)\1/i);
        return srcMatch ? `<script src="${srcMatch[2]}"></script>` : '';
      })
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');

    const attrRegex = /<(a|img|link|script|source)\b[^>]*?\b(href|src)=(["'])([^"']*)\3/gi;
    for (const match of sanitized.matchAll(attrRegex)) {
      const tag = match[1].toLowerCase();
      const attr = match[2].toLowerCase();
      const rawUrl = match[4];

      if (tag === 'a' && attr !== 'href') continue;
      if ((tag === 'img' || tag === 'script' || tag === 'source') && attr !== 'src') continue;
      if (tag === 'link' && attr !== 'href') continue;

      if (isExternalOrIgnored(rawUrl)) continue;
      checkedRefs += 1;

      const resolved = resolveDistTarget(htmlFile, rawUrl);
      if (!resolved.exists) {
        errors.push(`${relHtml}: broken ${tag}[${attr}]="${rawUrl}" (${resolved.reason})`);
        continue;
      }

      if (
        resolved.fragment &&
        resolved.targetFsPath.endsWith('.html') &&
        !relHtml.includes('/api/')
      ) {
        const ids = getHtmlIds(resolved.targetFsPath);
        let decodedFrag = resolved.fragment;
        try {
          decodedFrag = decodeURIComponent(resolved.fragment);
        } catch {
          // ignore
        }
        if (!ids.has(resolved.fragment) && !ids.has(decodedFrag)) {
          errors.push(
            `${relHtml}: broken anchor #${resolved.fragment} on ${path.relative(distDir, resolved.targetFsPath)}`,
          );
        }
      }
    }
  }

  if (errors.length > 0) {
    console.error(`Verification FAILED with ${errors.length} error(s):`);
    for (const err of errors.slice(0, 100)) {
      console.error(`  - ${err}`);
    }
    if (errors.length > 100) {
      console.error(`  ... and ${errors.length - 100} more errors.`);
    }
    process.exit(1);
  }

  console.log(
    `Verification PASSED: ${htmlFiles.length} HTML files checked, ${checkedRefs} internal references verified, 0 errors.`,
  );
}

verify();
