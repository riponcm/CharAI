// The website: every page has its own search data, the shared header and footer, and links that lead somewhere.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
const root = path.join(__dirname, '..'), SITE = 'https://charai.dev/';
const list = d => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.html')).map(f => d + '/' + f);
const files = ['index.html', 'playground/index.html', 'painted/index.html', 'cartoon/index.html', ...list('gallery'), ...list('guide'), ...list('watch')];
const pages = files.map(file => ({ file, html: fs.readFileSync(path.join(root, file), 'utf8') }));
const un = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const one = (p, re) => { const m = [...p.html.matchAll(re)]; assert.strictEqual(m.length, 1, `${p.file}: expected one ${re}, found ${m.length}`); return un(m[0][1]); };
const urlOf = f => SITE + f.replace(/(^|\/)index\.html$/, '$1');

test('website: generated pages are up to date', () => { execFileSync(process.execPath, [path.join(root, 'tools/site.cjs'), '--check'], { cwd: root }); });

test('website: titles and descriptions are present, unique and a useful length', () => {
  const t = new Map(), d = new Map();
  for (const p of pages) {
    const title = one(p, /<title>([^<]*)<\/title>/g), desc = one(p, /<meta name="description" content="([^"]*)"/g);
    assert.ok(title.length >= 15 && title.length <= 65, `${p.file}: title is ${title.length} characters: ${title}`);
    assert.ok(desc.length >= 80 && desc.length <= 200, `${p.file}: description is ${desc.length} characters`);
    assert.ok(!t.has(title), `${p.file} and ${t.get(title)} share a title`); t.set(title, p.file);
    assert.ok(!d.has(desc), `${p.file} and ${d.get(desc)} share a description`); d.set(desc, p.file);
    one(p, /<h1[^>]*>([\s\S]*?)<\/h1>/g);
    assert.strictEqual(one(p, /<link rel="canonical" href="([^"]*)"/g), urlOf(p.file), p.file);
  }
});

test('website: every page has the menu and the footer, and marks at most one menu item', () => {
  for (const p of pages) {
    assert.match(p.html, /<header class="s-head">/, p.file); assert.match(p.html, /<footer class="s-foot">/, p.file); assert.match(p.html, /<main[^>]* id="main"|<main id="main"/, p.file);
    const nav = p.html.match(/<nav class="s-nav"[\s\S]*?<\/nav>/)[0]; assert.ok((nav.match(/aria-current/g) || []).length <= 1, p.file);
  }
});

test('website: structured data parses, and every film page describes its video', () => {
  for (const p of pages) for (const m of p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const j = JSON.parse(m[1]); assert.strictEqual(j['@context'], 'https://schema.org', p.file); assert.ok(j['@type'], p.file);
  }
  for (const p of pages.filter(x => x.file.startsWith('watch/') && x.file !== 'watch/index.html')) {
    const v = [...p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1])).find(j => j['@type'] === 'VideoObject');
    assert.ok(v, p.file + ': no VideoObject'); assert.match(v.uploadDate, /^\d{4}-\d\d-\d\d/); assert.match(v.duration, /^PT(\d+M)?(\d+S)?$/);
    if (v.embedUrl) assert.match(v.embedUrl, /^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}$/);
    for (const u of [...(v.embedUrl ? [] : [v.contentUrl]), [].concat(v.thumbnailUrl)[0]]) assert.ok(u.startsWith(SITE) && fs.existsSync(path.join(root, u.slice(SITE.length))), `${p.file}: ${u}`);
  }
});

test('website: internal links, pictures and anchors exist', () => {
  const ids = new Map(), bad = [];
  const idsOf = f => { if (!ids.has(f)) ids.set(f, new Set([...fs.readFileSync(path.join(root, f), 'utf8').matchAll(/\s(?:id|name)="([^"]+)"/g)].map(m => m[1]))); return ids.get(f); };
  for (const p of pages) {
    // embedded scripts and character files are text, not links
    const html = p.html.replace(/<script[\s\S]*?<\/script>/g, '');
    for (const m of html.matchAll(/\s(?:href|src|poster|data-src|data-poster|srcset)="([^"]*)"/g)) {
      const raw = un(m[1]).split(' ')[0]; if (!raw || /^(https?:|data:|mailto:)/.test(raw)) { if (raw.startsWith(SITE) === false) continue; }
      const rel = raw.startsWith(SITE) ? '/' + raw.slice(SITE.length) : raw, [u, hash] = rel.split('#'), clean = u.split('?')[0];
      let f = clean === '' ? p.file : clean.startsWith('/') ? clean.slice(1) : path.posix.join(path.posix.dirname(p.file), clean);
      if (clean.endsWith('/') || f === '.' || f === '') f = path.posix.join(f, 'index.html');
      if (!fs.existsSync(path.join(root, f)) || fs.statSync(path.join(root, f)).isDirectory()) { bad.push(`${p.file}: ${raw}`); continue; }
      // scenes.html and characters.html also accept a character's name after the #, handled by their script
      // the playground opens a ready story: #story=hello
      if (f === 'playground/index.html' && /^story=/.test(hash || '')) { if (!fs.existsSync(path.join(root, 'playground/stories', hash.slice(6) + '.char'))) bad.push(`${p.file}: ${raw} (no such story)`); continue; }
      if (hash && f.endsWith('.html') && !idsOf(f).has(decodeURIComponent(hash)) && !/^gallery\/scenes\.html$/.test(f)) bad.push(`${p.file}: ${raw} (no such anchor)`);
    }
  }
  assert.deepStrictEqual([...new Set(bad)], []);
});

test('website: the sitemap lists every page once', () => {
  const locs = [...fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]*)<\/loc>/g)].map(m => m[1]);
  assert.deepStrictEqual([...locs].sort(), files.map(urlOf).sort());
});

test('website: no page loads anything from another site', () => {
  for (const p of pages) for (const m of p.html.replace(/<script type="text\/plain"[\s\S]*?<\/script>/g, '').matchAll(/<(?:script|img|video|source|iframe|link)\b[^>]*?\s(?:src|srcset|poster|href)="(https?:[^"]*)"[^>]*>/g)) {
    assert.ok(/rel="canonical"/.test(m[0]), `${p.file}: ${m[1]}`);
  }
});

test('pictures in the readme and the picture lists load from the website', () => {
  // GitHub's file server refuses some requests on pages with many pictures; relative addresses would bring that back
  const { sitePics, root } = require('../tools/site/shell.cjs'), fs = require('node:fs'), path = require('node:path');
  for (const f of ['README.md', 'docs/SCENES.md', 'docs/CLASSIC.md', 'docs/CHARACTERS.md', 'docs/cases/README.md']) {
    const md = fs.readFileSync(path.join(root, f), 'utf8');
    require('node:assert').ok(sitePics(md, f) === md, f + ' has a relative picture address');
  }
});
