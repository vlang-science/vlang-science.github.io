import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  LLMS_SECTIONS,
  SITE_URL,
  buildLlmsTxt,
  generateLlmsArtifacts,
  htmlToMarkdown,
} from './generate-llms.mjs';

test('buildLlmsTxt follows llmstxt.org v2.1 structure without em/en dashes', () => {
  const txt = buildLlmsTxt();
  assert.ok(txt.startsWith('# Vlang Science\n'), 'must start with H1 title');
  assert.match(txt, /\n> Vlang Science is an 11-project open-source ecosystem/, 'must include blockquote summary');
  assert.ok(txt.includes(`(${SITE_URL}/llms-full.txt)`), 'must link to llms-full.txt');
  assert.ok(txt.includes('\n## Optional\n'), 'must include Optional section');
  assert.equal(/[\u2013\u2014]/.test(txt), false, 'must not contain em-dashes or en-dashes');

  for (const section of LLMS_SECTIONS) {
    assert.ok(txt.includes(`\n## ${section.heading}\n`), `missing section ${section.heading}`);
    for (const page of section.pages) {
      assert.ok(
        txt.includes(`- [${page.title}](${SITE_URL}/${page.md}):`),
        `missing markdown link for ${page.route}`,
      );
    }
  }
});

test('htmlToMarkdown strips agent toolbar chrome, canvas/svg noise, and converts code/tables cleanly', () => {
  const html = `
    <html><body>
      <main id="main-content">
        <div class="agent-docs-bar" data-agent-docs-bar>
          <div>For Humans For Agents Copy for LLM</div>
        </div>
        <h1>VSL Overview</h1>
        <p>Pure V scientific routines &mdash; zero Python required.</p>
        <canvas id="fluid"></canvas>
        <svg><path d="M0 0"/></svg>
        <pre><code class="language-v">import vsl.la\nprintln(la.version)</code></pre>
        <table>
          <tr><th>Library</th><th>Role</th></tr>
          <tr><td><strong>VSL</strong></td><td>Numerics</td></tr>
        </table>
      </main>
    </body></html>
  `;
  const md = htmlToMarkdown(html, { route: '/vsl/', md: 'vsl.md' });
  assert.ok(md.includes(`Source: ${SITE_URL}/vsl/`));
  assert.ok(md.includes(`Markdown: ${SITE_URL}/vsl.md`));
  assert.ok(md.includes('# VSL Overview'));
  assert.ok(md.includes('Pure V scientific routines - zero Python required.'));
  assert.equal(md.includes('For Humans'), false, 'must strip AgentDocsBar chrome');
  assert.equal(/[\u2013\u2014]/.test(md), false, 'must normalize em-dashes');
  assert.ok(md.includes('```v\nimport vsl.la\nprintln(la.version)\n```'));
  assert.ok(md.includes('| Library | Role |\n| --- | --- |\n| **VSL** | Numerics |'));
});

test('generateLlmsArtifacts writes llms.txt, llms-full.txt, and all Markdown mirrors', () => {
  const tmpDist = fs.mkdtempSync(path.join(os.tmpdir(), 'vlang-science-llms-'));
  try {
    const pages = LLMS_SECTIONS.flatMap((s) => s.pages);
    for (const page of pages) {
      const htmlRel = page.route === '/' ? 'index.html' : `${page.route.replace(/^\/|\/$/g, '')}/index.html`;
      const htmlPath = path.join(tmpDist, htmlRel);
      fs.mkdirSync(path.dirname(htmlPath), { recursive: true });
      fs.writeFileSync(
        htmlPath,
        `<!doctype html><html><body><main><h1>${page.title}</h1><p>${page.desc}</p></main></body></html>`,
        'utf8',
      );
    }

    const res = generateLlmsArtifacts(tmpDist);
    assert.equal(res.count, pages.length);
    assert.ok(fs.existsSync(path.join(tmpDist, 'llms.txt')));
    assert.ok(fs.existsSync(path.join(tmpDist, 'llms-full.txt')));
    for (const page of pages) {
      const mdPath = path.join(tmpDist, page.md);
      assert.ok(fs.existsSync(mdPath), `missing ${page.md}`);
      const content = fs.readFileSync(mdPath, 'utf8');
      assert.ok(content.includes(`# ${page.title}`));
    }
  } finally {
    fs.rmSync(tmpDist, { recursive: true, force: true });
  }
});
