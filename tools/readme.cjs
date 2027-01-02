// Writes the scene pictures in README.md from stories/scenes/index.json: every scene, one row per character.
// Usage: node tools/readme.cjs            (run tools/scenes.cjs first when scenes changed)
//        node tools/readme.cjs --check    exit 1 when the readme is out of date
// Every picture address is made absolute, on the website: GitHub's own file server refuses some requests when a page
// asks for many pictures (503 "max_conn reached"), and visitors then see broken pictures. Links stay relative.
// It fills the text between <!-- scenes:together --> <!-- scenes:people --> <!-- scenes:animals --> and their closing markers.
const { repo } = require('./paths.cjs');
const fs = require('node:fs'), path = require('node:path');
const { sitePics } = require('./site/shell.cjs');
const ROOT = path.join(__dirname, '..'), FILE = repo('README.md');
const j = JSON.parse(fs.readFileSync(repo('scenes', 'index.json'), 'utf8')), all = Array.isArray(j) ? j : j.scenes;
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const clip = (s, w) => `<a href="website/media/scenes/${s.slug}.mp4"><img src="media/scenes/${s.slug}.webp" width="${w}" alt="${esc(s.title)}" title="${esc(s.title)}"></a>`;
const groups = new Map(); for (const s of all) groups.set(s.group, [...(groups.get(s.group) || []), s]);
const SHARED = ['Together', 'Carrying, stumbling, listening', 'Animals together'];
const row = (g, list) => {
  const id = g.toLowerCase();
  return `<tr><td><b><a href="docs/CHARACTERS.md#${id}">${id}</a></b><br><sub><a href="docs/other-styles/SCENES.md#${id}">scripts</a></sub></td><td>${list.map(s => clip(s, 124)).join(' ')}</td></tr>`;
};
const person = g => fs.existsSync(repo('skins', g.toLowerCase() + '.js'));
const own = [...groups].filter(([g]) => !SHARED.includes(g));
const out = {
  together: SHARED.map(g => `**${g}** · [scripts](docs/other-styles/SCENES.md#${g.toLowerCase().replace(/,/g, '').replace(/ /g, '-')})\n\n<p>\n${groups.get(g).map(s => clip(s, 158)).join('\n')}\n</p>`).join('\n\n'),
  people: '<table>\n' + own.filter(([g]) => person(g)).map(([g, l]) => row(g, l)).join('\n') + '\n</table>',
  animals: '<table>\n' + own.filter(([g]) => !person(g)).map(([g, l]) => row(g, l)).join('\n') + '\n</table>',
};
const old = fs.readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n'); let md = old;
for (const [k, v] of Object.entries(out)) {
  const a = `<!-- scenes:${k} -->`, b = `<!-- /scenes:${k} -->`, i = md.indexOf(a), e = md.indexOf(b);
  if (i < 0 || e < i) { console.error(`README.md has no ${a} ... ${b}`); process.exit(1); }
  md = md.slice(0, i + a.length) + '\n' + v + '\n' + md.slice(e);
}
md = sitePics(md, 'README.md');
const shown = (md.match(/media\/scenes\/[\w-]+\.webp/g) || []).length;
if (shown !== all.length) { console.error(`README.md shows ${shown} of ${all.length} scenes`); process.exit(1); }
if (process.argv.includes('--check')) { if (md !== old) { console.error('README.md is out of date: run node tools/readme.cjs'); process.exit(1); } console.log('README.md is up to date: ' + shown + ' scenes'); }
else { fs.writeFileSync(FILE, md); console.log('README.md: ' + shown + ' scenes'); }
