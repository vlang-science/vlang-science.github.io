#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const ALWAYS_EXCLUDED_DIRS = new Set([
  '.git',
  '.github',
  'examples',
  'benchmarks',
  'tests',
  'autograd_tests',
  'bin',
  'scripts',
  'website',
  'docker',
  'node_modules',
  '.astro',
  'dist',
  'assets',
  'docs',
]);

function hasVFiles(dirPath) {
  if (!fs.existsSync(dirPath)) return false;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isFile() && entry.name.endsWith('.v') && !entry.name.endsWith('_test.v')) {
      return true;
    }
    if (entry.isDirectory() && hasVFiles(path.join(dirPath, entry.name))) {
      return true;
    }
  }
  return false;
}

function parseArgs(argv) {
  const defaultVmodules = path.join(os.homedir(), '.vmodules');
  const aiRepos = path.join(os.homedir(), '.ai-workspace', 'repos');
  const pickExisting = (candidates) => candidates.find((p) => p && fs.existsSync(p)) || candidates[0];

  const opts = {
    out: path.resolve(REPO_ROOT, 'dist'),
    vslDir: process.env.VSL_DIR || path.join(defaultVmodules, 'vsl'),
    vtlDir: process.env.VTL_DIR || path.join(defaultVmodules, 'vtl'),
    vqlDir: process.env.VQL_DIR || path.join(defaultVmodules, 'vql'),
    vpqcDir: process.env.VPQC_DIR || path.join(defaultVmodules, 'vpqc'),
    langchainvDir:
      process.env.LANGCHAINV_DIR ||
      pickExisting([path.join(defaultVmodules, 'langchainv'), path.join(aiRepos, 'langchainv')]),
    vdlDir: process.env.VDL_DIR || path.join(defaultVmodules, 'vdl'),
    vscimlDir: process.env.VSCIML_DIR || path.join(defaultVmodules, 'vsciml'),
    vsimDir: process.env.VSIM_DIR || path.join(defaultVmodules, 'vsim'),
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
    if (ALWAYS_EXCLUDED_DIRS.has(entry.name)) {
      continue;
    }
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.name === 'tools' && entry.isDirectory() && !hasVFiles(srcPath)) {
      continue;
    }
    if (entry.isDirectory()) {
      copyFilteredDir(srcPath, dstPath);
    } else if (entry.isSymbolicLink()) {
      const target = fs.readlinkSync(srcPath);
      const resolved = path.resolve(path.dirname(srcPath), target);
      if (fs.existsSync(resolved)) {
        const stat = fs.statSync(resolved);
        if (stat.isDirectory()) {
          if (!ALWAYS_EXCLUDED_DIRS.has(entry.name)) {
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

  // Brand logo rewrites across all 10 products + mascot
  const logoMatch = trimmed.match(
    /(?:^|\/)(?:static|assets)\/(vsl|vtl|vql|vpqc|langchainv|vdl|vsciml|studio|science-mcp|vsim)-logo\.(?:png|svg)(?:\?.*)?$/i,
  );
  if (logoMatch) {
    return `/assets/brand/${logoMatch[1].toLowerCase()}-logo.svg`;
  }
  if (/(?:^|\/)assets\/schrodingers-veasel\.(?:png|svg)(?:\?.*)?$/i.test(trimmed)) {
    return '/assets/brand/schrodingers-veasel.svg';
  }

  // Normalize old or external docs site links to internal routes
  const portalMatch = trimmed.match(
    /^https?:\/\/(?:vlang|vlang-science)\.github\.io\/(vsl|vtl|vql|vpqc|langchainv|vdl|vsciml|studio|science-mcp|vsim)\/?$/i,
  );
  if (portalMatch) {
    return `/${portalMatch[1].toLowerCase()}/`;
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

    text = text.replace(/<(img|a|source)\b[\s\S]*?>/gi, (tag) =>
      tag.replace(/\s*\r?\n\s*/g, ' ').replace(/\s{2,}/g, ' '),
    );

    text = text.replace(/(<div\b[^>]*>)\s*\n(?!\s*\n)/gi, '$1\n\n');
    text = text.replace(/(?<!\n\s*)\n(<\/div>)/gi, '\n\n$1');

    text = text.replace(/!\[([^\]]*)\]\[([^\]]+)\]/g, (m, alt, ref) => {
      const url = refDefs.get(ref.toLowerCase());
      if (!url) return m;
      return `![${alt}](${toGitHubUrl(repoName, mdRelDir, url, true)})`;
    });

    text = text.replace(/\[((?:!\[[^\]]*\]\([^)]*\)|[^\]]+))\]\[([^\]]+)\]/g, (m, label, ref) => {
      const url = refDefs.get(ref.toLowerCase());
      if (!url) return m;
      return `[${label}](${toGitHubUrl(repoName, mdRelDir, url, false)})`;
    });

    text = text.replace(/^\s*\[([^\]]+)\]:\s*(\S+)(.*)$/gm, (m, ref, url, rest) => {
      return `[${ref}]: ${toGitHubUrl(repoName, mdRelDir, url, false)}${rest}`;
    });

    text = text.replace(/(<img\b[^>]*?\bsrc=)(["'])([^"']+)\2/gi, (m, pre, q, url) => {
      return `${pre}${q}${toGitHubUrl(repoName, mdRelDir, url, true)}${q}`;
    });
    text = text.replace(/(<source\b[^>]*?\bsrc=)(["'])([^"']+)\2/gi, (m, pre, q, url) => {
      return `${pre}${q}${toGitHubUrl(repoName, mdRelDir, url, true)}${q}`;
    });
    text = text.replace(/(<a\b[^>]*?\bhref=)(["'])([^"']+)\2/gi, (m, pre, q, url) => {
      return `${pre}${q}${toGitHubUrl(repoName, mdRelDir, url, false)}${q}`;
    });

    text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)(\s+"[^"]*")?\)/g, (m, alt, url, title = '') => {
      return `![${alt}](${toGitHubUrl(repoName, mdRelDir, url, true)}${title})`;
    });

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

function stageRepo(tmpRoot, repoName, srcDir) {
  const stageDir = path.join(tmpRoot, repoName);
  console.log(`Staging ${repoName} from ${srcDir} -> ${stageDir}`);
  copyFilteredDir(srcDir, stageDir);

  if (repoName === 'vsl') {
    const vslDocsMd = path.join(stageDir, 'static', 'DOCS.md');
    const vslRootReadme = path.join(stageDir, 'README.md');
    if (fs.existsSync(vslDocsMd)) {
      fs.copyFileSync(vslDocsMd, vslRootReadme);
    }
  }

  // Handle legacy ulises_jeremias.langchainv namespace cleanly if unmerged checkout is staged
  if (repoName === 'langchainv') {
    const vmodPath = path.join(stageDir, 'v.mod');
    if (fs.existsSync(vmodPath) && fs.readFileSync(vmodPath, 'utf8').includes('ulises_jeremias.langchainv')) {
      const aliasParent = path.join(tmpRoot, 'ulises_jeremias');
      fs.mkdirSync(aliasParent, { recursive: true });
      const aliasTarget = path.join(aliasParent, 'langchainv');
      if (!fs.existsSync(aliasTarget)) {
        fs.symlinkSync(stageDir, aliasTarget);
      }
    }
  }

  walkReadmeFiles(stageDir, stageDir, repoName);
  return stageDir;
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

function hasFlock() {
  const res = spawnSync('which', ['flock'], { stdio: 'ignore' });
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
    const systemdArgs = [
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
    if (hasFlock()) {
      cmd = 'flock';
      args = ['/tmp/vlang_science_v.lock', 'systemd-run', ...systemdArgs];
    } else {
      cmd = 'systemd-run';
      args = systemdArgs;
    }
  } else {
    if (!env.VJOBS) {
      env.VJOBS = '1';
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

function postProcessGeneratedHtml(apiDir) {
  if (!fs.existsSync(apiDir)) return;
  const htmlFiles = fs.readdirSync(apiDir).filter((f) => f.endsWith('.html'));
  for (const file of htmlFiles) {
    const filePath = path.join(apiDir, file);
    let html = fs.readFileSync(filePath, 'utf8');

    html = html.replace(
      /(<img\b[^>]*?\bsrc=)(["'])https:\/\/github\.com\/vlang-science\/([^/]+)\/blob\/main\/([^"']+)\2/gi,
      '$1$2https://raw.githubusercontent.com/vlang-science/$3/main/$4$2',
    );

    html = html.replace(/https?:\/\/vlang\.github\.io\/vsl\/?/gi, '/vsl/');
    html = html.replace(/https?:\/\/vlang\.github\.io\/vtl\/?/gi, '/vtl/');
    html = html.replace(/<img\b(?![^>]*\balt=)([^>]*?)>/gi, '<img alt="Repository visual"$1>');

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

  const targets = [
    { name: 'vsl', dir: opts.vslDir, required: true, needsVmodules: false },
    { name: 'vtl', dir: opts.vtlDir, required: true, needsVmodules: true },
    { name: 'vql', dir: opts.vqlDir, required: false, needsVmodules: false },
    { name: 'vpqc', dir: opts.vpqcDir, required: false, needsVmodules: false },
    { name: 'langchainv', dir: opts.langchainvDir, required: false, needsVmodules: true },
    { name: 'vdl', dir: opts.vdlDir, required: false, needsVmodules: true },
    { name: 'vsciml', dir: opts.vscimlDir, required: false, needsVmodules: true },
    { name: 'vsim', dir: opts.vsimDir, required: false, needsVmodules: true },
  ];

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'vlang-science-vdoc-'));
  const generated = [];

  try {
    const stagedMap = new Map();
    for (const t of targets) {
      if (!t.dir || !fs.existsSync(t.dir) || !hasVFiles(t.dir)) {
        if (t.required) {
          throw new Error(`Required V module source directory missing or empty: ${t.dir}`);
        }
        console.log(`Skipping optional API docs for ${t.name} (not found or empty at ${t.dir})`);
        continue;
      }
      stagedMap.set(t.name, stageRepo(tmpRoot, t.name, t.dir));
    }

    for (const t of targets) {
      const stagedInput = stagedMap.get(t.name);
      if (!stagedInput) continue;
      const outDir = path.join(opts.out, t.name, 'api');
      try {
        runVDoc({
          direct: opts.direct,
          stagedInput,
          outDir,
          themeDir: opts.themeDir,
          extraEnv: t.needsVmodules ? { VMODULES: tmpRoot } : {},
        });
        postProcessGeneratedHtml(outDir);
        generated.push(outDir);
      } catch (err) {
        if (t.required) {
          throw err;
        }
        console.warn(`Warning: optional v doc build skipped for ${t.name}: ${err.message}`);
        fs.rmSync(outDir, { recursive: true, force: true });
      }
    }

    console.log(`API docs successfully generated in:\n${generated.map((p) => `  - ${p}`).join('\n')}`);
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

main();
