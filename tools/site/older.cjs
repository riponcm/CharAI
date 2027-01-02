// The pages that are kept by hand: the playground, the gallery overview, the classic gallery and the classic motion library.
// Only the shared parts between <!-- site:NAME --> and <!-- /site:NAME --> are rewritten (head, header, crumbs, footer).
// The playground's data block belongs to tools/playground.cjs and is left alone.
//   node tools/site/older.cjs     (tools/site.cjs calls build() too)
const { repo } = require('../paths.cjs');
const fs = require('node:fs'), path = require('node:path');
const { root, SITE, esc, up, head, header, footer, write } = require('./shell.cjs');

const PAGES = [
  { file: 'playground/classic.html', active: 'playground', title: 'CharAI classic playground: the first script language',
    desc: 'The first CharAI playground, with the older script language: people and animals without scenery. Old share links open here.',
    ld: d => [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'CharAI classic playground', description: d, url: SITE + 'playground/classic.html', applicationCategory: 'MultimediaApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }] },
  { file: 'gallery/index.html', title: 'CharAI gallery: scenes, characters, films and classics',
    desc: 'The CharAI gallery in one place: ready scenes with their scripts, the character library, films, the playground and the classic v1 pages.' },
  { file: 'gallery/classic.html', title: 'CharAI classic gallery: films made with v1.x characters',
    desc: 'Little films about people made with CharAI v1.x and its classic characters: video clips, three test films and three scenes drawn live in your browser.',
    crumbs: [['Characters', 'gallery/characters.html'], ['Classic gallery']] },
  { file: 'gallery/cases.html', title: 'CharAI classic motion library: 30 clips and scripts',
    desc: 'Thirty five-second CharAI clips made with the v1.x characters, each with a short recipe and its full .char script. Copy it or a prompt for your agent.',
    crumbs: [['Characters', 'gallery/characters.html'], ['Classic motion library']] },
];

function parts(p) {
  const b = up(p.file);
  const crumbs = p.crumbs && `<nav class="s-crumbs" aria-label="Breadcrumb" style="padding-top:28px">${[...p.crumbs.slice(0, -1).map(([n, to]) => `<a href="${b}${to}">${esc(n)}</a>`), `<span aria-current="page">${esc(p.crumbs.at(-1)[0])}</span>`].join(' / ')}</nav>`;
  return { head: head({ file: p.file, title: p.title, desc: p.desc, ld: p.ld && p.ld(p.desc), crumbs: p.crumbs }), header: header(p.active, b), footer: footer(b), ...(crumbs ? { crumbs } : {}) };
}

exports.build = () => PAGES.map(p => {
  let html = fs.readFileSync(repo(p.file), 'utf8').replace(/\r\n/g, '\n');
  for (const [name, body] of Object.entries(parts(p))) {
    const a = `<!-- site:${name} -->`, z = `<!-- /site:${name} -->`, i = html.indexOf(a), j = html.indexOf(z);
    if (i < 0 || j < i) throw Error(`${p.file}: no ${a} ... ${z} markers`);
    html = html.slice(0, i + a.length) + '\n' + body + '\n' + html.slice(j);
  }
  return { file: p.file, html, skipMap: true };
});

if (require.main === module) console.log(`older pages: ${exports.build().filter(p => write(p.file, p.html)).length} files changed`);
