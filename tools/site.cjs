// Builds the website pages that are made from other files: the home page, the guide, the films, 404.html and sitemap.xml.
//   node tools/site.cjs          write them
//   node tools/site.cjs --check  say which are out of date (exit 1), write nothing
// The playground and the libraries are made by tools/playground.cjs, scenes.cjs and characters.cjs, with the same shell (tools/site/shell.cjs).
const { repo } = require('./paths.cjs');
const fs = require('node:fs'), path = require('node:path');
const { root, write, page, url, esc } = require('./site/shell.cjs');
const has = n => fs.existsSync(repo('tools/site', n + '.cjs'));
const pages = ['home', 'cartoon', 'play', 'painted', 'guide', 'watch', 'older'].filter(has).flatMap(n => require(`./site/${n}.cjs`).build());
pages.push({ file: '404.html', skipMap: true, html: page({ file: '404.html', base: '/', noindex: true, title: 'Page not found: CharAI', desc: 'This page does not exist.', body: `<div class="s-top"><h1>This page walked off the stage</h1><p class="s-lead">The address may be old or mistyped.</p><div class="s-btns"><a class="s-btn main" href="/">Go to the home page</a><a class="s-btn" href="/gallery/scenes.html">Browse the scenes</a></div></div>` }) });
// pages made by the other tools
const others = ['gallery/characters.html', 'gallery/scenes.html', 'gallery/index.html', 'gallery/classic.html', 'gallery/classic-characters.html', 'gallery/cases.html'];
const map = [...pages.filter(p => !p.skipMap), ...others.map(file => ({ file }))];
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${map.map(p => `  <url><loc>${url(p.file)}</loc>${p.video ? `<video:video><video:thumbnail_loc>${p.video.thumb}</video:thumbnail_loc><video:title>${esc(p.video.title)}</video:title><video:description>${esc(p.video.desc)}</video:description>${p.video.embed ? `<video:player_loc>${p.video.src}</video:player_loc>` : `<video:content_loc>${p.video.src}</video:content_loc>`}<video:duration>${Math.round(p.video.seconds)}</video:duration></video:video>` : ''}</url>`).join('\n')}
</urlset>
`;
const files = [...pages.map(p => [p.file, p.html]), ['sitemap.xml', xml]];
if (process.argv.includes('--check')) {
  const norm = s => s.replace(/\r\n/g, '\n'), old = files.filter(([f, s]) => !fs.existsSync(repo(f)) || norm(fs.readFileSync(repo(f), 'utf8')) !== norm(s)).map(f => f[0]);
  console.log(old.length ? 'out of date, run "node tools/site.cjs": ' + old.join(', ') : `website is up to date: ${pages.length} pages`); process.exit(old.length ? 1 : 0);
}
const n = files.filter(([f, s]) => write(f, s)).length;
console.log(`website: ${pages.length} pages, ${n} files changed`);
