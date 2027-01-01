// Builds dist/char-cartoon.js from src-cartoon/ : the cartoon style, a file of its own (char.js is not needed).
// Usage: node tools/cartoon-build.cjs
const fs = require('node:fs'), path = require('node:path'), ROOT = path.resolve(__dirname, '..'), DIR = path.join(ROOT, 'src-cartoon');
const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').trim();
const FIRST = ['krishna', 'radha', 'balram', 'yashoda', 'shiva', 'parvati', 'ganesha', 'kartikeya', 'juno', 'asuraking', 'asura', 'indra', 'deva'];   // some files share parts, so the order matters
const files = () => fs.readdirSync(DIR).filter(f => /^\d\d-.*\.js$/.test(f)).sort(), part = f => `// ---- src-cartoon/${path.relative(DIR, f).replace(/\\/g, '/')} ----\n${read(f)}\n`;
const people = () => { const all = fs.readdirSync(path.join(DIR, 'people')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort(); return [...FIRST.filter(n => all.includes(n)), ...all.filter(n => !FIRST.includes(n))].map(n => path.join(DIR, 'people', n + '.js')); };
// extra: your own character files, added after the ready ones
function bundle(extra = []) {
  const F = files(), cut = f => +f.slice(0, 2), sec = (a, b) => F.filter(f => cut(f) >= a && cut(f) <= b).map(f => part(path.join(DIR, f))).join('\n');
  return '/*! CharAI cartoon style | https://github.com/riponcm/CharAI\n * Copyright 2026 riponcm and the CharAI contributors | code: Apache License 2.0, characters: CC BY 4.0\n * Apps that include this file must keep this notice. */\n' +
    '/* Built by tools/cartoon-build.cjs from src-cartoon/. */\n(function (root) {\nconst CAST = {};\n' + sec(1, 11) + '\n' + [...people(), ...extra.map(f => path.resolve(f))].map(part).join('\n') + '\n' + sec(12, 99) +
    "\nconst API = { film: film_, motion: MotionLab, check: checkPerson, add: (name, C) => { const m = checkPerson(name, C); if (m.length) throw Error(m.join('\\n')); CAST[name] = C; },\n" +
    '  people: () => Object.fromEntries(Object.entries(CAST).map(([n, C]) => [n, C.title])), config: n => CAST[n], animals: () => Object.keys(BEASTS), places: () => Object.keys(PLACES), actions: () => [...OTHERS, ...ACTIONS()], faces: () => Object.keys(FACES), walks: () => Object.keys(GAIT), runs: () => Object.keys(RUNS), things: () => Object.keys(HELD),\n' +
    '  // everything a hand-made shot or a new part needs\n  kit: { MotionCloth, MotionExpression, MotionAct, MotionRig, MotionStride, CAST, HAIRS, TOPS, MARKS, BEARDS, EARS, HEADS, LOWERS, UPPERS, EXTRAS, HELD, POSES, FACES, GAIT, RUNS, H, V, E, INK, SHIVA, EPIC, BEASTS, PLACES, PKIT, addPlace, scenery, act, go, show, live, liveParts, liveTime, beast, armed, pullPose, speak, SPEAK, rank, stamp, person, props, fit, pose, face, walkPose, planWalk, checkGait, blob, tube, ell, poly, curve, shape, fill, line, ink, inside, place, mix, lerp, clamp, on: ctx => { g = ctx; L = 5.5; } } };\n' +
    "root.CharCartoon = API; if (typeof module === 'object' && module.exports) module.exports = API;\n})(typeof globalThis !== 'undefined' ? globalThis : self);\n";
}
function build() { const t = bundle(); fs.writeFileSync(path.join(ROOT, 'dist', 'char-cartoon.js'), t); return t.length; }
module.exports = { build, bundle, people };
if (require.main === module) console.log('wrote dist/char-cartoon.js (' + build() + ' bytes)');
