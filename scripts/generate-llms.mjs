#!/usr/bin/env node
/**
 * Build-time llmstxt.org v2.1 generator for vlang-science.github.io.
 * Converts built Astro HTML pages under dist/ into clean Markdown mirrors,
 * /llms.txt, and /llms-full.txt so agent context never drifts from live pages.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
export const SITE_URL = 'https://vlang-science.github.io';

export const LLMS_SECTIONS = [
  {
    heading: 'Ecosystem Overview',
    pages: [
      {
        route: '/',
        md: 'index.md',
        title: 'Vlang Science Home',
        desc: '11 open-source V projects across scientific computing, AI, native LLM inference, quantum, PQC, data, SciML, notebooks, MCP, and robotics',
      },
      {
        route: '/architecture/',
        md: 'architecture.md',
        title: 'Architecture, Benchmarks & Security Gate',
        desc: '11-product dependency DAG, module boundaries, verified benchmark dashboard, and supply-chain security audit gate',
      },
      {
        route: '/simulations/',
        md: 'simulations.md',
        title: 'Pure-V WebAssembly Interactive Labs',
        desc: 'Four freestanding pure-V WASM kernels: Navier-Stokes, Lattice Boltzmann D2Q9, VSim Double-Pendulum & Galaxy Merger, and VSL Radix-2 FFT',
      },
    ],
  },
  {
    heading: 'Core Numerics & Tensors',
    pages: [
      {
        route: '/vsl/',
        md: 'vsl.md',
        title: 'VSL (V Scientific Library)',
        desc: 'Linear algebra, FFT, numerical methods, optimization, statistics, classical ML, plotting, and CUDA/Vulkan/OpenCL compute in pure V',
      },
      {
        route: '/vsl/getting-started/',
        md: 'vsl/getting-started.md',
        title: 'VSL Getting Started',
        desc: 'Installation, v.mod setup, first matrix and numerical routines, and backend flags for VSL',
      },
      {
        route: '/vtl/',
        md: 'vtl.md',
        title: 'VTL (V Tensor Library)',
        desc: 'N-dimensional tensors, broadcasting, reverse-mode autograd, neural network layers, optimizers, and VSL-backed CPU/GPU ML',
      },
      {
        route: '/vtl/getting-started/',
        md: 'vtl/getting-started.md',
        title: 'VTL Getting Started',
        desc: 'Installation, tensor creation, autograd backward pass, and training loop walkthrough for VTL',
      },
    ],
  },
  {
    heading: 'Quantum & Post-Quantum Cryptography',
    pages: [
      {
        route: '/vql/',
        md: 'vql.md',
        title: 'VQL (V Quantum Library)',
        desc: 'Pure-V quantum circuits, OOM-safe state-vector/density-matrix/Clifford simulators, QIS metrics, and quantum error correction (QEC)',
      },
      {
        route: '/vpqc/',
        md: 'vpqc.md',
        title: 'VPQC (V Post-Quantum Cryptography)',
        desc: 'Isolated pure-V FIPS 203 ML-KEM, FIPS 204 ML-DSA, FIPS 205 SLH-DSA, X25519+ML-KEM-768 hybrid, and NIST IR 8547 migration tooling',
      },
    ],
  },
  {
    heading: 'AI Engineering & Native LLM Inference',
    pages: [
      {
        route: '/langchainv/',
        md: 'langchainv.md',
        title: 'LangChainV',
        desc: 'Composable language model application framework in V with chains, prompts, memory, embeddings, vector stores, and tool agents',
      },
      {
        route: '/llama.v/',
        md: 'llama.v.md',
        title: 'llama.v',
        desc: 'Native LLM and multimodal GGUF inference engine in V supporting CPU SIMD, Vulkan, CUDA, Metal, and OpenCL',
      },
      {
        route: '/science-mcp/',
        md: 'science-mcp.md',
        title: 'Science MCP',
        desc: 'Bounded, typed Model Context Protocol (MCP) server and official agent skills for integrating AI coding agents with Vlang Science',
      },
    ],
  },
  {
    heading: 'Data, Scientific ML, Studio & Robotics',
    pages: [
      {
        route: '/vdl/',
        md: 'vdl.md',
        title: 'VDL (V Data Library)',
        desc: 'Columnar Series and DataFrames, Apache Arrow IPC, Parquet subset, lazy query engine, and vector tables in pure V',
      },
      {
        route: '/vsciml/',
        md: 'vsciml.md',
        title: 'VSciML',
        desc: 'Scientific Machine Learning in pure V: PINNs, Neural ODEs, FNO/DeepONet, SINDy, and uncertainty quantification on top of VSL and VTL',
      },
      {
        route: '/studio/',
        md: 'studio.md',
        title: 'Vlang Science Studio',
        desc: 'Sandboxed reactive notebooks, WCAG 2.2 AA scientific/QEC/PQC/AI visualizers, and static portal bundles powered by Vulpi',
      },
      {
        route: '/vsim/',
        md: 'vsim.md',
        title: 'VSim',
        desc: 'Physics, robotics, optimal control, and reinforcement learning simulation in pure V with simulation-only safety gates',
      },
    ],
  },
];

export const OPTIONAL_LINKS = [
  {
    title: 'VSL API Reference (vdoc)',
    url: `${SITE_URL}/vsl/api/`,
    desc: 'Generated V module API documentation for VSL',
  },
  {
    title: 'VTL API Reference (vdoc)',
    url: `${SITE_URL}/vtl/api/`,
    desc: 'Generated V module API documentation for VTL',
  },
  {
    title: 'VQL API Reference (vdoc)',
    url: `${SITE_URL}/vql/api/`,
    desc: 'Generated V module API documentation for VQL',
  },
  {
    title: 'VPQC API Reference (vdoc)',
    url: `${SITE_URL}/vpqc/api/`,
    desc: 'Generated V module API documentation for VPQC',
  },
  {
    title: 'LangChainV API Reference (vdoc)',
    url: `${SITE_URL}/langchainv/api/`,
    desc: 'Generated V module API documentation for LangChainV',
  },
  {
    title: 'VDL API Reference (vdoc)',
    url: `${SITE_URL}/vdl/api/`,
    desc: 'Generated V module API documentation for VDL',
  },
  {
    title: 'VSciML API Reference (vdoc)',
    url: `${SITE_URL}/vsciml/api/`,
    desc: 'Generated V module API documentation for VSciML',
  },
  {
    title: 'VSim API Reference (vdoc)',
    url: `${SITE_URL}/vsim/api/`,
    desc: 'Generated V module API documentation for VSim',
  },
  {
    title: 'Homebrew Tap (macOS / Linux)',
    url: 'https://github.com/vlang-science/homebrew-tap',
    desc: 'Official Homebrew tap for Studio, llama.v, and Science MCP',
  },
  {
    title: 'Arch Linux AUR Packages',
    url: 'https://github.com/vlang-science/aur-package',
    desc: 'Official Arch Linux AUR package definitions for Vlang Science applications',
  },
  {
    title: 'GitHub Organization',
    url: 'https://github.com/vlang-science',
    desc: 'All public Vlang Science repositories, issues, and releases',
  },
  {
    title: 'Security Policy',
    url: 'https://github.com/vlang-science/.github/blob/main/SECURITY.md',
    desc: 'Vulnerability disclosure, provenance verification, and security posture',
  },
  {
    title: 'Responsible AI Policy',
    url: 'https://github.com/vlang-science/.github/blob/main/RESPONSIBLE_AI.md',
    desc: 'Simulation-only safety gates, bounded agent execution, and AI governance',
  },
];

export function decodeEntities(input) {
  return input
    .replace(/&nbsp;/g, ' ')
    .replace(/&(?:mdash|ndash);/g, '-')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/[\u2013\u2014]/g, '-');
}

function stripTags(input) {
  return decodeEntities(input.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
}

function inlineToMd(html) {
  let s = html;
  s = s.replace(/<a\b[^>]*class="[^"]*anchor-link[^"]*"[^>]*>[\s\S]*?<\/a>/gi, '');
  s = s.replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_, inner) => {
    const code = decodeEntities(inner.replace(/<[^>]+>/g, '')).trim();
    return code ? `\`${code}\`` : '';
  });
  s = s.replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, inner) => {
    const txt = stripTags(inner);
    return txt ? `**${txt}**` : '';
  });
  s = s.replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, inner) => {
    const txt = stripTags(inner);
    return txt ? `*${txt}*` : '';
  });
  s = s.replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, inner) => {
    const label = stripTags(inner);
    if (!label) return '';
    if (href.startsWith('#')) return label;
    const url = href.startsWith('/') ? `${SITE_URL}${href}` : href;
    return `[${label}](${url})`;
  });
  s = s.replace(/<[^>]+>/g, '');
  return decodeEntities(s).replace(/[ \t]+/g, ' ').trim();
}

function tableToMarkdown(tableHtml) {
  const rows = [];
  for (const trMatch of tableHtml.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [];
    for (const cMatch of trMatch[1].matchAll(/<(th|td)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
      const cell = inlineToMd(cMatch[2]).replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
      cells.push(cell);
    }
    if (cells.length > 0) rows.push(cells);
  }
  if (rows.length === 0) return '';
  const cols = Math.max(...rows.map((r) => r.length));
  const padRow = (r) => {
    const out = [...r];
    while (out.length < cols) out.push('');
    return `| ${out.join(' | ')} |`;
  };
  const lines = [padRow(rows[0]), `| ${Array(cols).fill('---').join(' | ')} |`];
  for (let i = 1; i < rows.length; i += 1) {
    lines.push(padRow(rows[i]));
  }
  return `\n\n${lines.join('\n')}\n\n`;
}

function stripElementByMarker(html, markerPattern) {
  let out = html;
  const startRegex = new RegExp(`<([a-z0-9]+)\\b[^>]*${markerPattern}[^>]*>`, 'i');
  while (true) {
    const match = startRegex.exec(out);
    if (!match) break;
    const tagName = match[1].toLowerCase();
    const openEnd = match.index + match[0].length;
    const tokenRegex = new RegExp(`<(\\/)?${tagName}\\b[^>]*>`, 'gi');
    tokenRegex.lastIndex = openEnd;
    let depth = 1;
    let closeEnd = out.length;
    while (depth > 0) {
      const next = tokenRegex.exec(out);
      if (!next) {
        closeEnd = out.length;
        break;
      }
      if (next[1] === '/') {
        depth -= 1;
        if (depth === 0) {
          closeEnd = next.index + next[0].length;
        }
      } else if (!next[0].endsWith('/>')) {
        depth += 1;
      }
    }
    out = out.slice(0, match.index) + out.slice(closeEnd);
  }
  return out;
}

export function htmlToMarkdown(fullHtml, pageMeta) {
  const mainMatch = fullHtml.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  let body = mainMatch ? mainMatch[1] : fullHtml;

  // Strip scripts, styles, SVGs, canvases, interactive agent toolbar, and form controls
  body = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  body = body.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  body = body.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, '');
  body = body.replace(/<canvas\b[^>]*>[\s\S]*?<\/canvas>/gi, '');
  body = stripElementByMarker(body, 'data-agent-docs-bar');
  body = stripElementByMarker(body, 'class="[^"]*subnav-bar[^"]*"');
  body = stripElementByMarker(body, 'class="[^"]*logo-ribbon[^"]*"');
  body = body.replace(/<button\b[^>]*>[\s\S]*?<\/button>/gi, '');
  body = body.replace(/<select\b[^>]*>[\s\S]*?<\/select>/gi, '');
  body = body.replace(/<input\b[^>]*>/gi, '');
  body = body.replace(/<label\b[^>]*>[\s\S]*?<\/label>/gi, '');

  // Protect <pre><code> blocks with language detection
  const codeBlocks = [];
  body = body.replace(/<pre\b[^>]*>\s*<code\b([^>]*)>([\s\S]*?)<\/code>\s*<\/pre>/gi, (_, attrs, inner) => {
    const langMatch = attrs.match(/language-([a-z0-9_+-]+)/i);
    const lang = langMatch ? langMatch[1] : '';
    const code = decodeEntities(inner.replace(/<[^>]+>/g, '')).replace(/\n$/, '');
    if (!code.trim()) return '';
    const idx = codeBlocks.length;
    codeBlocks.push(`\n\n\`\`\`${lang}\n${code}\n\`\`\`\n\n`);
    return `@@CODEBLOCK_${idx}@@`;
  });

  // Protect tables
  body = body.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (tbl) => {
    const mdTbl = tableToMarkdown(tbl);
    if (!mdTbl) return '';
    const idx = codeBlocks.length;
    codeBlocks.push(mdTbl);
    return `@@CODEBLOCK_${idx}@@`;
  });

  // Convert headings
  body = body.replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, (_, inner) => {
    const txt = stripTags(inner);
    return txt ? `\n\n# ${txt}\n\n` : '';
  });
  body = body.replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, (_, inner) => {
    const txt = stripTags(inner);
    return txt ? `\n\n## ${txt}\n\n` : '';
  });
  body = body.replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi, (_, inner) => {
    const txt = stripTags(inner);
    return txt ? `\n\n### ${txt}\n\n` : '';
  });
  body = body.replace(/<h4\b[^>]*>([\s\S]*?)<\/h4>/gi, (_, inner) => {
    const txt = stripTags(inner);
    return txt ? `\n\n#### ${txt}\n\n` : '';
  });

  // Convert lists and paragraphs
  body = body.replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_, inner) => {
    const md = inlineToMd(inner);
    return md ? `\n- ${md}` : '';
  });
  body = body.replace(/<\/(?:ul|ol)>/gi, '\n\n');
  body = body.replace(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, (_, inner) => {
    const md = inlineToMd(inner);
    return md ? `\n\n${md}\n\n` : '';
  });
  body = body.replace(/<dt\b[^>]*>([\s\S]*?)<\/dt>/gi, (_, inner) => {
    const md = inlineToMd(inner);
    return md ? `\n\n**${md}**` : '';
  });
  body = body.replace(/<dd\b[^>]*>([\s\S]*?)<\/dd>/gi, (_, inner) => {
    const md = inlineToMd(inner);
    return md ? `\n${md}\n` : '';
  });
  body = body.replace(/<br\s*\/?>/gi, '\n');

  // Preserve standalone links that were not inside <p>/<li>
  body = body.replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, inner) => {
    const label = stripTags(inner);
    if (!label || href.startsWith('#')) return label ? ` ${label} ` : '';
    const url = href.startsWith('/') ? `${SITE_URL}${href}` : href;
    return ` [${label}](${url}) `;
  });

  // Strip remaining HTML tags
  body = body.replace(/<[^>]+>/g, '\n');
  body = decodeEntities(body);

  // Restore code blocks and tables
  body = body.replace(/@@CODEBLOCK_(\d+)@@/g, (_, idx) => codeBlocks[Number(idx)] || '');

  // Clean whitespace and collapse noisy standalone short UI badges
  const cleanedLines = body
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, '').replace(/^ {2,}(?=[-#|])/g, ''))
    .filter((line, i, arr) => !(line === '' && arr[i - 1] === ''));

  const normalized = cleanedLines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const headerLines = [
    `Source: ${SITE_URL}${pageMeta.route}`,
    `Markdown: ${SITE_URL}/${pageMeta.md}`,
    `Index: ${SITE_URL}/llms.txt`,
  ];

  return `${headerLines.join('\n')}\n\n${normalized}\n`;
}

export function buildLlmsTxt() {
  const lines = [
    '# Vlang Science',
    '',
    '> Vlang Science is an 11-project open-source ecosystem written in V for scientific computing, tensor autograd, native LLM and multimodal GGUF inference, quantum simulation and QEC, isolated NIST post-quantum cryptography, AI engineering, columnar analytics, scientific machine learning, sandboxed reactive notebooks, bounded MCP agent tools, and physics/robotics simulation.',
    '',
    'All documentation pages on this site are available both for humans (HTML) and for AI agents (clean Markdown `.md` mirrors without navigation or canvas chrome). Start with the links below, or fetch the single-file full context when your context window allows it.',
    '',
    `- Full single-file context: [llms-full.txt](${SITE_URL}/llms-full.txt)`,
    `- Official MCP server & agent skills: [Science MCP](${SITE_URL}/science-mcp.md)`,
    '',
  ];

  for (const section of LLMS_SECTIONS) {
    lines.push(`## ${section.heading}`);
    lines.push('');
    for (const page of section.pages) {
      lines.push(`- [${page.title}](${SITE_URL}/${page.md}): ${page.desc}`);
    }
    lines.push('');
  }

  lines.push('## Optional');
  lines.push('');
  for (const opt of OPTIONAL_LINKS) {
    lines.push(`- [${opt.title}](${opt.url}): ${opt.desc}`);
  }
  lines.push('');

  return lines.join('\n');
}

export function generateLlmsArtifacts(distDir) {
  if (!fs.existsSync(distDir)) {
    throw new Error(`dist directory not found: ${distDir}`);
  }

  const allPages = LLMS_SECTIONS.flatMap((s) => s.pages);
  const fullParts = [
    '# Vlang Science (Full Documentation Context)',
    '',
    '> Complete Markdown export of all 16 Vlang Science portal and project documentation pages.',
    '',
    `Canonical index: ${SITE_URL}/llms.txt`,
    '',
  ];

  let count = 0;
  for (const page of allPages) {
    const htmlRel = page.route === '/' ? 'index.html' : `${page.route.replace(/^\/|\/$/g, '')}/index.html`;
    const htmlPath = path.join(distDir, htmlRel);
    if (!fs.existsSync(htmlPath)) {
      throw new Error(`Missing HTML for llms mirror: ${htmlRel}`);
    }
    const html = fs.readFileSync(htmlPath, 'utf8');
    const md = htmlToMarkdown(html, page);
    const outPath = path.join(distDir, page.md);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, md, 'utf8');
    fullParts.push('---\n');
    fullParts.push(md);
    count += 1;
  }

  const llmsTxt = buildLlmsTxt();
  fs.writeFileSync(path.join(distDir, 'llms.txt'), llmsTxt, 'utf8');
  fs.writeFileSync(path.join(distDir, 'llms-full.txt'), fullParts.join('\n'), 'utf8');

  return { count, llmsTxtBytes: Buffer.byteLength(llmsTxt, 'utf8') };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const distDir = path.resolve(REPO_ROOT, process.argv[2] || 'dist');
  const { count } = generateLlmsArtifacts(distDir);
  console.log(
    `Generated llms.txt, llms-full.txt, and ${count} clean Markdown mirrors in ${path.relative(REPO_ROOT, distDir)}/`,
  );
}
