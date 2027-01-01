// Copies the new body rig into src-cartoon/rig/, builds dist/char-cartoon.js and makes the web pages that depend on it again: one command does it all.
// Usage: node tools/sync-rig.cjs <folder of the rig, for example ../../rig>      --check: only says what is different
// The files in src-cartoon/rig/ are copies. Never change them here: change them in the rig's own folder and copy again.
// The rig's own build script (build.cjs there) changes three things of the Cartoon engine with text patches. Here they are real code:
//   hand3(..., { frame })  in src-cartoon/02-hand.js     the hand gets its directions in space, and the thumb joins the palm without a line
//   ink with one point     in tools/cartoon-build.cjs    the rig has its own ink(), which draws nothing when there is no line
const fs = require('node:fs'), path = require('node:path'), ROOT = path.resolve(__dirname, '..'), TO = path.join(ROOT, 'src-cartoon', 'rig');
const args = process.argv.slice(2), only = args.includes('--check'), from = args.find(a => !a.startsWith('--')), stop = m => { console.error(m); process.exit(1); };
const SKIP = /^11-sheets/;   // draws the character sheets of the draft; no film needs it
const KNOWN = ['thumb patch failed', 'hand3 changed, patch failed', 'ink changed, patch failed'];
if (!from || !fs.existsSync(path.join(from, '1-bones.js'))) stop('Give the folder of the rig (the one with 1-bones.js): node tools/sync-rig.cjs <folder>');
const list = (d, re) => fs.existsSync(path.join(from, d)) ? fs.readdirSync(path.join(from, d)).filter(f => re.test(f)).sort().map(f => d ? d + '/' + f : f) : [];
const files = [...list('', /^\d+[a-z]?-.*\.js$/).filter(f => !SKIP.test(f)), ...list('people', /\.js$/), ...list('people-old', /\.js$/)], text = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').trimEnd() + '\n';
// a new patch in the rig's build script must be written here by hand first
const patches = fs.existsSync(path.join(from, 'build.cjs')) ? [...text(path.join(from, 'build.cjs')).matchAll(/throw Error\('([^']*patch failed)'\)/g)].map(m => m[1]) : [], news = patches.filter(p => !KNOWN.includes(p));
if (news.length) console.log('NOTE: build.cjs of the rig has a new patch, it is not in this engine yet: ' + news.join(', '));
// somebody may be in the middle of a change: then the last good copy stays
const good = {}; for (const f of files) { const t = text(path.join(from, f)); try { new Function(t); good[f] = t; } catch (e) { const old = path.join(TO, f); console.log(`${f}: ${e.message} (${fs.existsSync(old) ? 'the old copy stays' : 'left out'})`); if (fs.existsSync(old)) good[f] = text(old); } }
const walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [], had = walk(TO).map(f => path.relative(TO, f).replace(/\\/g, '/'));
const change = Object.keys(good).filter(f => !had.includes(f) || text(path.join(TO, f)) !== good[f]), gone = had.filter(f => !good[f]);
if (only) { console.log(change.length || gone.length ? `different: ${[...change, ...gone.map(f => '-' + f)].join(', ')}` : 'the copies are up to date'); process.exit(change.length || gone.length ? 1 : 0); }
// try the whole set together before anything is written
const B = require('./cartoon-build.cjs'), rig = B.rigPart(Object.entries(good)); B.load(B.bundle([], rig));
for (const [f, t] of Object.entries(good)) { fs.mkdirSync(path.dirname(path.join(TO, f)), { recursive: true }); fs.writeFileSync(path.join(TO, f), t); } for (const f of gone) fs.unlinkSync(path.join(TO, f));
console.log(`${Object.keys(good).length} files, ${change.length} changed, ${gone.length} removed`); console.log('wrote dist/char-cartoon.js (' + B.build() + ' bytes)');
require('node:child_process').execFileSync(process.execPath, [path.join(ROOT, 'tools/site.cjs')], { stdio: 'inherit' });
