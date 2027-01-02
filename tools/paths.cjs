// Where everything is. The website lives in website/, the engine, the characters and the stories beside it, but an address on charai.dev never changes:
// repo('gallery/scenes.html') is website/gallery/scenes.html, repo('skins/kai.js') is characters/modern/kai.js. Any other path is taken as it is.
const fs = require('node:fs'), path = require('node:path'), ROOT = path.resolve(__dirname, '..'), WEB = 'website';
// parts of the repository that also have an address on the website (tools/pages.cjs puts copies there): [address, folder or file]
const SHARED = [['skins', 'characters/modern'], ['extras/puppets', 'characters/animals'], ['extras/props', 'stories/props'], ['extras/sets', 'stories/sets'], ['actions', 'src/actions'], ['scenes', 'stories/scenes'], ['examples', 'stories/examples'],
  ['characters', 'characters'], ['stories', 'stories'], ['dist', 'dist'], ['docs', 'docs'], ...['LICENSE', 'LICENSE-CHARACTERS', 'NOTICE', 'README.md', 'SKILL.md', 'AGENTS.md'].map(f => [f, f])];
// older names that lists and film notes still use
const ALSO = [['films', 'stories/films']];
const inside = (p, dir) => p === dir || p.startsWith(dir + '/');
function real(p) {
  p = p.replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/$/, '');
  const s = [...SHARED, ...ALSO].find(([a]) => inside(p, a)); if (s) p = s[1] + p.slice(s[0].length);
  else if (!inside(p, WEB) && fs.existsSync(path.join(ROOT, WEB, p.split('/')[0])) && !fs.existsSync(path.join(ROOT, p.split('/')[0]))) p = WEB + '/' + p;
  if (/^docs\/[A-Z][\w-]*\.md$/.test(p) && !fs.existsSync(path.join(ROOT, p))) p = p.replace('docs/', 'docs/other-styles/');   // where the guides of the other styles were until v2.3.0
  return p.replace(/^characters\/modern\/(classic-[^/]+)$/, 'characters/classic/$1');
}
const repo = (...p) => path.join(ROOT, real(path.posix.join(...p.map(String).map(s => s.replace(/\\/g, '/')))));
// the characters that are drawn as skins: Modern and Classic are two folders and one list
const SKINS = ['characters/modern', 'characters/classic'].map(d => path.join(ROOT, d)), isSkinDir = d => SKINS.includes(path.resolve(d));
// the files of a folder; for skins the two folders together
const filesIn = (...p) => (real(p.join('/')) === 'characters/modern' ? SKINS : [repo(...p)]).flatMap(d => fs.readdirSync(d)).sort();
// the other way: the address of a file, for a link on a page
const address = f => { f = (path.isAbsolute(f) ? path.relative(ROOT, f) : f).replace(/\\/g, '/'); return inside(f, WEB) ? f.slice(WEB.length + 1) : f; };
module.exports = { ROOT, WEB, SHARED, SKINS, repo, real, filesIn, isSkinDir, address };
