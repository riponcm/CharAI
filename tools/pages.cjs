// Makes website/ complete: copies of the parts of the repository that have an address on charai.dev (dist/, docs/, characters/ ...; the list is SHARED in tools/paths.cjs).
// Usage: node tools/pages.cjs        then website/index.html opens with a double click, and the folder is ready to be published as it is
// GitHub runs this before it publishes the site (.github/workflows/pages.yml). The copies are not kept in git.
const fs = require('node:fs'), path = require('node:path'), { ROOT, WEB, SHARED, SKINS } = require('./paths.cjs');
const OLD_DOCS = fs.readdirSync(path.join(ROOT, 'docs/other-styles'));   // these guides had their address in docs/ until v2.3.0
let n = 0;
function copy(from, to) {
  if (path.basename(from).startsWith('.')) return;
  const st = fs.statSync(from); if (st.isDirectory()) { for (const f of fs.readdirSync(from)) copy(path.join(from, f), path.join(to, f)); return; }
  const old = fs.existsSync(to) && fs.statSync(to); if (old && old.size === st.size && old.mtimeMs >= st.mtimeMs) return;
  fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); n++;
}
for (const [a, b] of SHARED) copy(path.join(ROOT, b), path.join(ROOT, WEB, a));
copy(SKINS[1], path.join(ROOT, WEB, 'skins'));
for (const f of OLD_DOCS) copy(path.join(ROOT, 'docs/other-styles', f), path.join(ROOT, WEB, 'docs', f));
console.log(`website/ is complete: ${n} files copied`);
