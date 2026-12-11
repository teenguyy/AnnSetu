/* Launch audit for the public pages: accessibility (axe-core, WCAG 2.1 AA), broken internal links,
   SEO tags and the legal/consent basics. Uses the same Supabase mock as run-tests.js, so it needs no network.
   Run: npm run build && npm run audit        Exit code 1 when anything fails. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const mock = fs.readFileSync(path.join(__dirname, 'mock-supabase.js'), 'utf8');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.xml': 'application/xml', '.txt': 'text/plain' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f)); });
const PUBLIC = ['', 'signin.html', 'signin.html?view=register', 'privacy.html', 'terms.html', '404.html'];
const PRIVATE = ['donor.html', 'receiver.html', 'admin.html', 'rep.html'];
// Files that exist only in the Vercel upload (git-ignored), not in the repository.
const DEPLOY_ONLY = [/^download\/.*\.apk$/];
let fail = 0; const ok = (c, m) => { if (c) console.log('  ✓', m); else { fail++; console.log('  ✗ FAIL:', m); } };

(async () => {
  await new Promise((r) => srv.listen(8127, r));
  const b = await chromium.launch(); const B = 'http://localhost:8127/';
  console.log('FILES');
  for (const f of ['robots.txt', 'sitemap.xml', 'privacy.html', 'terms.html', '404.html', 'assets/brand/og-image.png']) ok(fs.existsSync(path.join(ROOT, f)), f + ' exists');
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  for (const p of PRIVATE) {
    const html = fs.readFileSync(path.join(ROOT, p), 'utf8');
    ok(/name="robots" content="noindex/.test(html), p + ' is noindex');
    ok(!sitemap.includes(p), p + ' is not in the sitemap');
  }
  const seen = new Set(), broken = [];
  for (const theme of ['light', 'dark']) for (const pg of PUBLIC) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    await ctx.route(/supabase-js/, (r) => r.fulfill({ contentType: 'text/javascript', body: mock }));
    await ctx.route('**/fonts.g*/**', (r) => r.fulfill({ body: '' }));
    await ctx.addInitScript((t) => { try { localStorage.setItem('annsetu_theme', t); } catch (e) {} }, theme);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(B + pg, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
    console.log(`PAGE /${pg} (${theme})`);
    await p.addScriptTag({ content: axe });
    // aria-hidden decorative text is exempt from WCAG 1.4.3; axe still reports it, so it is filtered here.
    const v = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] })).violations
      .map((x) => ({ id: x.id, nodes: x.nodes.filter((n) => !(x.id === 'color-contrast' && n.target.some((t) => /aria-hidden="true"/.test(t)))).map((n) => n.target.join(' ')) }))
      .filter((x) => x.nodes.length));
    ok(v.length === 0, 'axe: no WCAG 2.1 AA violations' + (v.length ? ' → ' + v.map((x) => `${x.id}: ${x.nodes.slice(0, 2).join(', ')}`).join(' | ') : ''));
    ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs[0] : ''));
    if (theme === 'light') {
      const meta = await p.evaluate(() => ({ title: document.title, desc: document.querySelector('meta[name=description]')?.content || '', h1: document.querySelectorAll('h1').length, robots: document.querySelector('meta[name=robots]')?.content || '' }));
      ok(meta.title.length >= 10 && meta.title.length <= 65, `title length ${meta.title.length} (10–65)`);
      ok(meta.desc.length >= 50 && meta.desc.length <= 170, `meta description length ${meta.desc.length} (50–170)`);
      ok(meta.h1 === 1, `exactly one h1 (found ${meta.h1})`);
      if (!/noindex/.test(meta.robots)) ok(await p.locator('link[rel=canonical]').count() === 1, 'has a canonical URL');
      for (const h of await p.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')))) {
        if (/^(https?:|mailto:|tel:|javascript:)/.test(h) || seen.has(pg + h)) continue; seen.add(pg + h);
        const [file, hash] = h.split('#');
        if (file) { const f = file.split('?')[0]; if (!DEPLOY_ONLY.some((re) => re.test(f)) && !fs.existsSync(path.join(ROOT, f))) broken.push(`/${pg} → ${h}`); }
        else if (hash && !(await p.evaluate((id) => !!document.getElementById(id), hash))) broken.push(`/${pg} → #${hash}`);
      }
    }
    await ctx.close();
  }
  console.log('LINKS');
  ok(broken.length === 0, 'no broken internal links' + (broken.length ? ': ' + broken.join(', ') : ''));
  await b.close(); srv.close();
  console.log(fail ? `\n${fail} check(s) failed` : '\nAll launch checks passed');
  process.exit(fail ? 1 : 0);
})();
