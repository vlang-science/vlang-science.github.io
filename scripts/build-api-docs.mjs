#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const EXCLUDED_DIRS = new Set([
  '.git',
  'examples',
  'benchmarks',
  'tests',
  'autograd_tests',
  'bin',
  'tools',
  'website',
  'docker',
  'node_modules',
  '.astro',
  'dist',
]);

function parseArgs(argv) {
  const defaultVmodules = path.join(os.homedir(), '.vmodules');
  const opts = {
    out: path.resolve(REPO_ROOT, 'dist'),
    vslDir: process.env.VSL_DIR || path.join(defaultVmodules, 'vsl'),
    vtlDir: process.env.VTL_DIR || path.join(defaultVmodules, 'vtl'),
    themeDir: path.resolve(REPO_ROOT, 'vdoc-theme'),
    direct: process.env.VDOC_DIRECT === '1' || process.env.CI === 'true',
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--out' && argv[i + 1]) {
      opts.out = path.resolve(REPO_ROOT, argv[++i]);
    } else if (arg === '--vsl-dir' && argv[i + 1]) {
      opts.vslDir = path.resolve(argv[++i]);
    } else if (arg === '--vtl-dir' && argv[i + 1]) {
      opts.vtlDir = path.resolve(argv[++i]);
    } else if (arg === '--theme-dir' && argv[i + 1]) {
      opts.themeDir = path.resolve(argv[++i]);
    } else if (arg === '--direct') {
      opts.direct = true;
    } else if (arg === '--local') {
      opts.direct = false;
    }
  }
  return opts;
}

function copyFilteredDir(srcDir, dstDir) {
  fs.mkdirSync(dstDir, { recursive: true });
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (EXCLUDED_DIRS.has(entry.name)) {
      continue;
    }
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyFilteredDir(srcPath, dstPath);
    } else if (entry.isSymbolicLink()) {
      const target = fs.readlinkSync(srcPath);
      const resolved = path.resolve(path.dirname(srcPath), target);
      if (fs.existsSync(resolved)) {
        const stat = fs.statSync(resolved);
        if (stat.isDirectory()) {
          if (!EXCLUDED_DIRS.has(entry.name)) {
            copyFilteredDir(resolved, dstPath);
          }
        } else {
          fs.copyFileSync(resolved, dstPath);
        }
      }
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

function isRelativeUrl(url) {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith('#') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
  ) {
    return false;
  }
  return true;
}

function resolveRepoRelPath(mdRelDir, rawTarget) {
  const cleanTarget = rawTarget.trim();
  const [withoutHash, hashPart] = cleanTarget.split('#', 2);
  const [pathOnly, queryPart] = withoutHash.split('?', 2);
  const joined = path.posix.normalize(path.posix.join(mdRelDir || '.', pathOnly));
  const normalized = joined.replace(/^(\.\.\/)+/, '').replace(/^\.\//, '');
  const suffix = (queryPart ? `?${queryPart}` : '') + (hashPart !== undefined ? `#${hashPart}` : '');
  return { normalized, pathOnly, suffix, isDir: pathOnly.endsWith('/') || pathOnly === '.' };
}

function toGitHubUrl(repoName, mdRelDir, rawTarget, isImage) {
  const trimmed = rawTarget.trim();

  // Brand logo rewrites
  if (
    repoName === 'vsl' &&
    /(?:^|\/)static\/vsl-logo\.(?:png|svg)(?:\?.*)?$/i.test(trimmed)
  ) {
    return '/assets/brand/vsl-logo.svg';
  }
  if (
    repoName === 'vtl' &&
    /(?:^|\/)static\/vtl-logo\.(?:png|svg)(?:\?.*)?$/i.test(trimmed)
  ) {
    return '/assets/brand/vtl-logo.svg';
  }

  // Normalize old or external docs site links to internal routes
  if (/^https?:\/\/(?:vlang|vlang-science)\.github\.io\/vsl\/?$/i.test(trimmed)) {
    return '/vsl/';
  }
  if (/^https?:\/\/(?:vlang|vlang-science)\.github\.io\/vtl\/?$/i.test(trimmed)) {
    return '/vtl/';
  }

  if (!isRelativeUrl(trimmed)) {
    return trimmed;
  }

  const { normalized, suffix, isDir } = resolveRepoRelPath(mdRelDir, trimmed);
  if (isImage) {
    return `https://raw.githubusercontent.com/vlang-science/${repoName}/main/${normalized}${suffix}`;
  }
  const kind = isDir ? 'tree' : 'blob';
  return `https://github.com/vlang-science/${repoName}/${kind}/main/${normalized}${suffix}`;
}

function splitMarkdownFences(content) {
  const lines = content.split(/\r?\n/);
  const segments = [];
  let current = [];
  let inFence = false;
  let fenceChar = '';

  for (const line of lines) {
    const trimmed = line.trimStart();
    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
    if (fenceMatch) {
      const ch = fenceMatch[1][0];
      if (!inFence) {
        if (current.length) {
          segments.push({ fenced: false, text: current.join('\n') });
          current = [];
        }
        inFence = true;
        fenceChar = ch;
        current.push(line);
        continue;
      }
      if (ch === fenceChar) {
        current.push(line);
        segments.push({ fenced: true, text: current.join('\n') });
        current = [];
        inFence = false;
        fenceChar = '';
        continue;
      }
    }
    current.push(line);
  }
  if (current.length) {
    segments.push({ fenced: inFence, text: current.join('\n') });
  }
  return segments;
}

function preprocessMarkdownContent(content, repoName, mdRelDir) {
  const segments = splitMarkdownFences(content);

  // Collect reference link/image definitions across all non-fenced segments
  const refDefs = new Map();
  for (const seg of segments) {
    if (seg.fenced) continue;
    for (const line of seg.text.split('\n')) {
      const m = line.match(/^\s*\[([^\]]+)\]:\s*(\S+)(?:\s+"[^"]*")?\s*$/);
      if (m) {
        refDefs.set(m[1].toLowerCase(), m[2]);
      }
    }
  }

  const processed = segments.map((seg) => {
    if (seg.fenced) return seg.text;

    let text = seg.text;

    // Collapse multiline HTML tags (<img ...>, <a ...>, <source ...>) to single-line tags
    // so vdoc's prepare_markdown_for_html does not misread '>' as a blockquote.
    text = text.replace(/<(img|a|source)\b[\s\S]*?>/gi, (tag) =>
      tag.replace(/\s*\r?\n\s*/g, ' ').replace(/\s{2,}/g, ' '),
    );

    // Ensure blank lines inside block <div ...>...</div> so vdoc's x.markdown parses inner Markdown
    text = text.replace(/(<div\b[^>]*>)\s*\n(?!\s*\n)/gi, '$1\n\n');
    text = text.replace(/(?<!\n\s*)\n(<\/div>)/gi, '\n\n$1');

    // Inline reference images: ![alt][ref]
    text = text.replace(/!\[([^\]]*)\]\[([^\]]+)\]/g, (m, alt, ref) => {
      const url = refDefs.get(ref.toLowerCase());
      if (!url) return m;
      return `![${alt}](${toGitHubUrl(repoName, mdRelDir, url, true)})`;
    });

    // Inline reference links (including nested [![alt](img)][ref])
    text = text.replace(/\[((?:!\[[^\]]*\]\([^)]*\)|[^\]]+))\]\[([^\]]+)\]/g, (m, label, ref) => {
      const url = refDefs.get(ref.toLowerCase());
      if (!url) return m;
      return `[${label}](${toGitHubUrl(repoName, mdRelDir, url, false)})`;
    });

    // Remove reference definition lines that were inlined (to avoid stray text)
    text = text.replace(/^\s*\[([^\]]+)\]:\s*(\S+)(.*)$/gm, (m, ref, url, rest) => {
      return `[${ref}]: ${toGitHubUrl(repoName, mdRelDir, url, false)}${rest}`;
    });

    // Rewrite raw HTML src="..." and href="..."
    text = text.replace(/(<img\b[^>]*?\bsrc=)(["'])([^"']+)\2/gi, (m, pre, q, url) => {
      return `${pre}${q}${toGitHubUrl(repoName, mdRelDir, url, true)}${q}`;
    });
    text = text.replace(/(<source\b[^>]*?\bsrc=)(["'])([^"']+)\2/gi, (m, pre, q, url) => {
      return `${pre}${q}${toGitHubUrl(repoName, mdRelDir, url, true)}${q}`;
    });
    text = text.replace(/(<a\b[^>]*?\bhref=)(["'])([^"']+)\2/gi, (m, pre, q, url) => {
      return `${pre}${q}${toGitHubUrl(repoName, mdRelDir, url, false)}${q}`;
    });

    // Markdown images: ![alt](url)
    text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)(\s+"[^"]*")?\)/g, (m, alt, url, title = '') => {
      return `![${alt}](${toGitHubUrl(repoName, mdRelDir, url, true)}${title})`;
    });

    // Markdown links: [text](url) (avoid matching ![alt](url))
    text = text.replace(/(^|[^!])\[([^\]]+)\]\(([^)\s]+)(\s+"[^"]*")?\)/gm, (m, lead, textLabel, url, title = '') => {
      return `${lead}[${textLabel}](${toGitHubUrl(repoName, mdRelDir, url, false)}${title})`;
    });

    return text;
  });

  return processed.join('\n');
}

function walkReadmeFiles(dir, repoRoot, repoName) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkReadmeFiles(fullPath, repoRoot, repoName);
    } else if (entry.isFile() && entry.name.toLowerCase() === 'readme.md') {
      const relDir = path.relative(repoRoot, path.dirname(fullPath)).split(path.sep).join('/');
      const raw = fs.readFileSync(fullPath, 'utf8');
      const rewritten = preprocessMarkdownContent(raw, repoName, relDir === '.' ? '' : relDir);
      fs.writeFileSync(fullPath, rewritten, 'utf8');
    }
  }
}

function stageRepositories(tmpRoot, vslSrc, vtlSrc) {
  const vslStage = path.join(tmpRoot, 'vsl');
  const vtlStage = path.join(tmpRoot, 'vtl');

  console.log(`Staging vsl from ${vslSrc} -> ${vslStage}`);
  copyFilteredDir(vslSrc, vslStage);

  const vslDocsMd = path.join(vslStage, 'static', 'DOCS.md');
  const vslRootReadme = path.join(vslStage, 'README.md');
  if (fs.existsSync(vslDocsMd)) {
    fs.copyFileSync(vslDocsMd, vslRootReadme);
  }
  walkReadmeFiles(vslStage, vslStage, 'vsl');

  console.log(`Staging vtl from ${vtlSrc} -> ${vtlStage}`);
  copyFilteredDir(vtlSrc, vtlStage);
  walkReadmeFiles(vtlStage, vtlStage, 'vtl');

  return { vslStage, vtlStage };
}

function waitForNoRunningV() {
  const maxWaitMs = 60_000;
  const start = Date.now();
  while (true) {
    const res = spawnSync('pgrep', ['-a', '-x', 'v'], { encoding: 'utf8' });
    if (res.status !== 0 || !res.stdout.trim()) {
      return;
    }
    if (Date.now() - start > maxWaitMs) {
      throw new Error(`Timed out waiting for existing v process(es):\n${res.stdout}`);
    }
    console.log('Waiting for existing v process to finish...');
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1000);
  }
}

function hasSystemdRun() {
  const res = spawnSync('systemd-run', ['--user', '--version'], { stdio: 'ignore' });
  return res.status === 0;
}

function runVDoc({ direct, stagedInput, outDir, themeDir, extraEnv = {} }) {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(outDir), { recursive: true });

  const vdocArgs = [
    'doc',
    '-readme',
    '-m',
    '-f',
    'html',
    '-no-timestamp',
    '-theme-dir',
    themeDir,
    '-o',
    outDir,
    stagedInput,
  ];

  let cmd;
  let args;
  const env = { ...process.env, ...extraEnv };

  if (!direct && process.platform === 'linux' && hasSystemdRun()) {
    waitForNoRunningV();
    const defaultVmodules = path.join(os.homedir(), '.vmodules');
    const workDir = fs.existsSync(defaultVmodules)
      ? defaultVmodules
      : path.dirname(stagedInput);
    const envPairs = ['VJOBS=1'];
    for (const [k, v] of Object.entries(extraEnv)) {
      envPairs.push(`${k}=${v}`);
    }
    cmd = 'systemd-run';
    args = [
      '--user',
      '--scope',
      '--quiet',
      `--working-directory=${workDir}`,
      '-p',
      'MemoryMax=2G',
      '-p',
      'MemorySwapMax=0',
      '-p',
      'CPUQuota=150%',
      '/usr/bin/env',
      ...envPairs,
      'v',
      ...vdocArgs,
    ];
  } else {
    if (!env.VJOBS) {
      env.VJOBS = '2';
    }
    cmd = 'v';
    args = vdocArgs;
  }

  console.log(`Running: ${cmd} ${args.join(' ')}`);
  const res = spawnSync(cmd, args, {
    stdio: 'inherit',
    env,
  });

  if (res.status !== 0) {
    throw new Error(`v doc failed for ${stagedInput} with exit code ${res.status}`);
  }
}

function postProcessGeneratedHtml(apiDir, repoName) {
  const htmlFiles = fs.readdirSync(apiDir).filter((f) => f.endsWith('.html'));
  for (const file of htmlFiles) {
    const filePath = path.join(apiDir, file);
    let html = fs.readFileSync(filePath, 'utf8');

    // Ensure GitHub blob image links (if any slipped through) use raw.githubusercontent.com
    html = html.replace(
      /(<img\b[^>]*?\bsrc=)(["'])https:\/\/github\.com\/vlang-science\/([^/]+)\/blob\/main\/([^"']+)\2/gi,
      '$1$2https://raw.githubusercontent.com/vlang-science/$3/main/$4$2',
    );

    // Ensure any stale vlang.github.io links in generated HTML point to vlang-science.github.io or internal routes
    html = html.replace(/https?:\/\/vlang\.github\.io\/vsl\/?/gi, '/vsl/');
    html = html.replace(/https?:\/\/vlang\.github\.io\/vtl\/?/gi, '/vtl/');

    fs.writeFileSync(filePath, html, 'utf8');
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (!fs.existsSync(opts.vslDir)) {
    throw new Error(`VSL source directory not found: ${opts.vslDir}`);
  }
  if (!fs.existsSync(opts.vtlDir)) {
    throw new Error(`VTL source directory not found: ${opts.vtlDir}`);
  }
  if (!fs.existsSync(opts.themeDir)) {
    throw new Error(`vdoc theme directory not found: ${opts.themeDir}`);
  }

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'vlang-science-vdoc-'));
  try {
    const { vslStage, vtlStage } = stageRepositories(tmpRoot, opts.vslDir, opts.vtlDir);

    const vslOut = path.join(opts.out, 'vsl', 'api');
    const vtlOut = path.join(opts.out, 'vtl', 'api');

    // Run sequentially (never in parallel) per R4
    runVDoc({
      direct: opts.direct,
      stagedInput: vslStage,
      outDir: vslOut,
      themeDir: opts.themeDir,
    });
    postProcessGeneratedHtml(vslOut, 'vsl');

    runVDoc({
      direct: opts.direct,
      stagedInput: vtlStage,
      outDir: vtlOut,
      themeDir: opts.themeDir,
      extraEnv: { VMODULES: tmpRoot },
    });
    postProcessGeneratedHtml(vtlOut, 'vtl');

    console.log(`API docs successfully generated in:\n  - ${vslOut}\n  - ${vtlOut}`);
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

main();
