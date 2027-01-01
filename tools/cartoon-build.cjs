// Builds dist/char-cartoon.js from src-cartoon/ : the cartoon style, a file of its own (char.js is not needed).
// Usage: node tools/cartoon-build.cjs
const fs = require('node:fs'), path = require('node:path'), ROOT = path.resolve(__dirname, '..'), DIR = path.join(ROOT, 'src-cartoon');
const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').trim();
const FIRST = ['krishna', 'radha', 'balram', 'yashoda', 'shiva', 'parvati', 'ganesha', 'kartikeya', 'juno', 'asuraking', 'asura', 'indra', 'deva'];   // some files share parts, so the order matters
const files = () => fs.readdirSync(DIR).filter(f => /^\d\d-.*\.js$/.test(f)).sort(), part = f => `// ---- src-cartoon/${path.relative(DIR, f).replace(/\\/g, '/')} ----\n${read(f)}\n`;
const people = () => { const all = fs.readdirSync(path.join(DIR, 'people')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort(); return [...FIRST.filter(n => all.includes(n)), ...all.filter(n => !FIRST.includes(n))].map(n => path.join(DIR, 'people', n + '.js')); };
// ---- the new body rig (src-cartoon/rig/, copied there by tools/sync-rig.cjs): one closure inside the closure of the engine, so it has no global names. Lines that are only a comment are left out
const RIGDIR = path.join(DIR, 'rig'), rigFiles = () => { const l = (d, re) => fs.existsSync(path.join(RIGDIR, d)) ? fs.readdirSync(path.join(RIGDIR, d)).filter(f => re.test(f)).map(f => d ? d + '/' + f : f) : []; return [...l('', /^\d+[a-z]?-.*\.js$/), ...l('people', /\.js$/), ...l('people-old', /\.js$/)].map(f => [f, read(path.join(RIGDIR, f))]); };
const rank = f => f.startsWith('people/') ? 1e3 : f.startsWith('people-old/') ? 1e4 : parseInt(f), slim = t => t.replace(/\r\n/g, '\n').split('\n').filter(l => l.trim() && !/^\s*\/\//.test(l)).map(l => l.trim()).join('\n');
const rigPart = (list = rigFiles()) => '// ---- src-cartoon/rig/ (the new body rig) ----\nconst RIG = (ink_ => { const ink = (pts, ...a) => { if (pts.length > 1) ink_(pts, ...a); };\n' + list.slice().sort((a, b) => rank(a[0]) - rank(b[0]) || (a[0] < b[0] ? -1 : 1)).map(([f, t]) => `// -- ${f}\n${slim(t)}`).join('\n') + '\nreturn RIG; })(ink);\n';
// runs a bundle in Node, where there is no canvas
function load(text) { globalThis.Path2D = globalThis.Path2D || class { moveTo() {} lineTo() {} bezierCurveTo() {} quadraticCurveTo() {} arc() {} ellipse() {} rect() {} closePath() {} addPath() {} roundRect() {} }; const m = { exports: {} }; new Function('module', 'globalThis', text)(m, {}); return m.exports; }
// extra: your own character files, added after the ready ones
function bundle(extra = [], rig = rigPart()) {
  const F = files(), cut = f => +f.slice(0, 2), sec = (a, b) => F.filter(f => cut(f) >= a && cut(f) <= b).map(f => part(path.join(DIR, f))).join('\n');
  return '/*! CharAI cartoon style | https://github.com/riponcm/CharAI\n * Copyright 2026 riponcm and the CharAI contributors | code: Apache License 2.0, characters: CC BY 4.0\n * Apps that include this file must keep this notice. */\n' +
    '/* Built by tools/cartoon-build.cjs from src-cartoon/. */\n(function (root) {\nconst CAST = {};\n' + sec(1, 11) + '\n' + [...people(), ...extra.map(f => path.resolve(f))].map(part).join('\n') + '\n' + sec(12, 16) + '\n' + rig + '\n' + sec(17, 99) +
    "\nconst API = { film: film_, check: checkPerson, add: (name, C) => { const m = checkPerson(name, C); if (m.length) throw Error(m.join('\\n')); CAST[name] = C; },\n" +
    '  people: () => Object.fromEntries(Object.entries(CAST).map(([n, C]) => [n, C.title])), config: n => CAST[n], animals: () => Object.keys(BEASTS), places: () => Object.keys(PLACES), actions: () => [...OTHERS, ...ACTIONS()], faces: () => Object.keys(FACES), walks: () => Object.keys(GAIT), runs: () => Object.keys(RUNS), things: () => Object.keys(HELD),\n' +
    '  // the new body: who has it, its things, its ways to turn, its speeds in metres in a second\n  rig: { people: () => Object.fromEntries(rigPeople().map(n => [n, RIG.PEOPLE[n].name + (RIG.PEOPLE[n].about ? ", " + RIG.PEOPLE[n].about : "")])), also: rigOld, things: RIGITEMS, views: () => RIGVIEWS.slice(), speeds: () => ({ ...RIGSPEED }), walks: () => Object.keys(RIGWALK), runs: () => Object.keys(RIGRUN), actions: () => RIGONLY.slice() },\n' +
    '  // everything a hand-made shot or a new part needs\n  kit: { detail: v => { DET = RIG.detail = v; }, CAST, HAIRS, TOPS, MARKS, BEARDS, EARS, HEADS, LOWERS, UPPERS, EXTRAS, HELD, POSES, FACES, GAIT, RUNS, H, V, E, INK, SHIVA, EPIC, BEASTS, PLACES, PKIT, addPlace, scenery, act, go, show, live, liveParts, liveTime, beast, armed, pullPose, speak, SPEAK, rank, stamp, person, props, fit, pose, face, walkPose, planWalk, checkGait, RIG, RKIT, RACT, rigPlan, rigPlace, rigDraw, zombieOf, varyOf, blob, tube, ell, poly, curve, shape, fill, line, ink, inside, place, mix, lerp, clamp, on: ctx => { g = ctx; L = 5.5; } } };\n' +
    "root.CharCartoon = API; if (typeof module === 'object' && module.exports) module.exports = API;\n})(typeof globalThis !== 'undefined' ? globalThis : self);\n";
}
function build() { const t = bundle(); fs.writeFileSync(path.join(ROOT, 'dist', 'char-cartoon.js'), t); return t.length; }
module.exports = { build, bundle, people, rigPart, rigFiles, load };
if (require.main === module) console.log('wrote dist/char-cartoon.js (' + build() + ' bytes)');
