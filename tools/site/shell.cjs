// What every page of the website shares: the <head> data, the header menu, the footer.
//   const { page } = require('./site/shell.cjs')
//   page({ file: 'guide/speech.html', title, desc, active: 'guide', body, ld: [...], crumbs: [['Guide', 'guide/'], ['Speech']] })
// `file` is the path from the repository root; relative links and the canonical address come from it.
const { repo, ROOT, address } = require('../paths.cjs');
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = ROOT;
const SITE = 'https://charai.dev/', GH = 'https://github.com/riponcm/CharAI';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const NAV = [['playground', 'playground/', 'Playground'], ['characters', 'gallery/characters.html', 'Characters'], ['cartoon', 'cartoon/', 'Cartoon'], ['painted', 'painted/', 'Painted'], ['scenes', 'gallery/scenes.html', 'Scenes'], ['films', 'watch/', 'Films'], ['guide', 'guide/', 'Guide']];
const ver = f => crypto.createHash('sha1').update(fs.readFileSync(repo(f), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);
const up = file => '../'.repeat(file.split('/').length - 1);
const url = file => SITE + file.replace(/(^|\/)index\.html$/, '$1');
const jsonld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const GHICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.34c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.23 1.87.87 2.33.67.07-.52.28-.87.5-1.07-1.77-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.01.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.03 2.2-.82 2.2-.82.44 1.11.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0z"/></svg>';

// base: how to reach the site root from this page ('' , '../' or, for 404.html, '/')
function head(o) {
  const b = o.base ?? up(o.file), img = SITE + (o.image || 'docs/img/social-preview.png'), u = url(o.file);
  const ld = [...(o.ld || [])];
  if (o.crumbs) ld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['CharAI', ''], ...o.crumbs].map(([name, p], i, a) => ({ '@type': 'ListItem', position: i + 1, name, item: i === a.length - 1 ? u : SITE + p })) });
  return `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
${o.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${u}">\n<meta name="robots" content="max-image-preview:large,max-video-preview:-1">`}
<meta property="og:site_name" content="CharAI"><meta property="og:type" content="${o.type || 'website'}"><meta property="og:title" content="${esc(o.ogTitle || o.title)}"><meta property="og:description" content="${esc(o.desc)}"><meta property="og:url" content="${u}"><meta property="og:image" content="${img}">${o.og || ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f7f4ee" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#12110f" media="(prefers-color-scheme: dark)">
<link rel="icon" href="${b}site/img/logo.svg" type="image/svg+xml">
<link rel="stylesheet" href="${b}site/site.css?v=${ver('site/site.css')}">
<script>document.documentElement.classList.add('js')</script><script src="${b}site/site.js?v=${ver('site/site.js')}" defer></script>${ld.map(x => '\n' + jsonld(x)).join('')}`;
}
function header(active, b) {
  return `<a class="s-skip" href="#main">Skip to content</a>
<header class="s-head"><div class="s-in">
<a class="s-logo" href="${b || './'}"><img src="${b}site/img/logo.svg" alt="" width="30" height="30">CharAI</a>
<button type="button" class="s-menu" aria-expanded="false" aria-controls="s-nav">Menu</button>
<nav class="s-nav" id="s-nav" aria-label="Main">${NAV.map(([k, h, t]) => `<a href="${b}${h}"${k === active ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a class="s-gh" href="${GH}">${GHICON}Star on GitHub</a></nav>
</div></header>`;
}
function footer(b) {
  const col = (t, l) => `<div><h2>${t}</h2><ul>${l.map(([n, h]) => `<li><a href="${/^https/.test(h) ? h : b + h}">${n}</a></li>`).join('')}</ul></div>`;
  return `<footer class="s-foot">
<div class="s-cast"><img src="${b}site/img/cast-cartoon.webp" alt="Fifteen CharAI cartoon people side by side: a shopkeeper, children, a bike courier, Krishna, Shiva, Juno, Ganesha and a demon king" width="2400" height="500" loading="lazy"></div>
<div class="s-ground"><div class="s-in"><div class="s-cols">
<div><a class="s-logo" href="${b || './'}"><img src="${b}site/img/logo.svg" alt="" width="30" height="30">CharAI</a><p>An open-source 2D character animation engine, and a skill that teaches AI agents to use it.</p></div>
${col('Explore', [['Playground', 'playground/'], ['Characters', 'gallery/characters.html'], ['Cartoon style', 'cartoon/'], ['Painted people', 'painted/'], ['Scenes', 'gallery/scenes.html'], ['Films', 'watch/'], ['Classic (v1)', 'gallery/classic.html']])}
${col('Learn', [['Guide', 'guide/'], ['Use it with Claude Code', 'guide/claude-code.html'], ['Get started', 'guide/getting-started.html'], ['Make a person', 'guide/make-a-person.html'], ['What it saves', 'guide/evidence.html']])}
${col('Project', [['GitHub', GH], ['Releases', GH + '/releases'], ['Discussions', GH + '/discussions'], ['Contribute', GH + '/blob/main/CONTRIBUTING.md'], ['Known issues', 'guide/known-issues.html']])}
</div><div class="s-legal"><span>Engine: Apache 2.0. Characters: CC BY 4.0. Creators: free, credit optional. <a href="${b}guide/your-own-page.html#credit-charai-in-your-video">Companies and apps: credit required</a>.</span><a href="${b}llms.txt">llms.txt for AI agents</a></div></div></div>
</footer>`;
}
// A whole page. body goes inside <main>; `css` and `script` are for that page only; `bare` leaves out <main>'s width class.
function page(o) {
  const b = o.base ?? up(o.file);
  return `<!doctype html>
<html lang="en"><head>${head(o)}${o.css ? `\n<style>\n${o.css.trim()}\n</style>` : ''}</head>
<body>
${header(o.active, b)}
<main id="main"${o.bare ? '' : ' class="s-main"'}>
${o.crumbs?.length > 1 ? `<nav class="s-crumbs" aria-label="Breadcrumb" style="padding-top:28px">${[...o.crumbs.slice(0, -1).map(([n, p]) => `<a href="${b}${p}">${esc(n)}</a>`), `<span aria-current="page">${esc(o.crumbs.at(-1)[0])}</span>`].join(' / ')}</nav>\n` : ''}${o.body.trim()}
</main>
${footer(b)}${o.script ? `\n<script>\n${o.script.trim()}\n</script>` : ''}
</body></html>
`;
}
// Colours a .char script: comments, times, names, words in quotes. Returns HTML.
function charHtml(src) {
  return esc(src).split('\n').map(l => /^\s*#/.test(l) ? `<span class="s-k">${l}</span>`
    : l.replace(/^(\s*)([+-]?[\d.]+)(\s+)(\w+)(:)/, '$1<span class="s-k">$2</span>$3<span class="s-n">$4</span>$5').replace(/&quot;.*?&quot;/g, m => `<span class="s-s">${m}</span>`)).join('\n');
}
const code = (html, label = 'Copy') => `<div class="s-code"><pre tabindex="0"><code>${html}</code></pre><button type="button" class="s-copy">${label}</button></div>`;
// Writes only when the text changed, and keeps the file's own line endings.
function write(file, text) {
  const f = repo(file), old = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null, s = old && old.includes('\r\n') ? text.replace(/\r?\n/g, '\r\n') : text;
  if (old === s) return false; fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return true;
}
// Picture addresses in a Markdown file made absolute, on the website. GitHub's own file server refuses some requests
// when a page asks for many pictures (503 "max_conn reached") and visitors see broken ones. Links stay relative.
const sitePics = (md, file) => md.replace(/\b(src|srcset)="(?!https?:|data:)([^"]+)"/g, (_, k, u) => {
  const p = path.posix.normalize(path.posix.join(path.posix.dirname(file), u));
  if (!fs.existsSync(repo(p))) throw Error(file + ' shows a picture that is not in the repository: ' + u);
  return `${k}="${SITE}${address(p)}"`;
});

module.exports = { sitePics, root, SITE, GH, NAV, esc, up, url, head, header, footer, page, charHtml, code, write, jsonld };
