// A short mark for a picture of the cartoon style, made without a browser: how many drawing calls it has, the sum of all their numbers, and its colours.
// If an old picture changes, its mark changes. tests/cartoon-rig.test.cjs compares the marks with tests/data/cartoon-old.json.
// Usage: node tools/cartoon-marks.cjs <engine folder>      writes that file again, from the engine whose pictures are the right ones
const { repo } = require('./paths.cjs');
const fs = require('node:fs'), path = require('node:path'), ROOT = path.resolve(__dirname, '..');
let n = 0, sum = 0, col = 0;
const num = v => { if (typeof v === 'number') { if (!Number.isFinite(v)) throw Error('a number that is not a number'); sum += v * (1 + (n % 7)); } }, call = a => { n++; a.forEach(num); }, text = v => { if (typeof v === 'string') for (let i = 0; i < v.length; i++) col = (Math.imul(col, 31) + v.charCodeAt(i)) >>> 0; };
class P2 { addPath() { n++; } closePath() { n++; } } for (const k of ['moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'arc', 'ellipse', 'rect', 'roundRect']) P2.prototype[k] = function (...a) { call(a); };
const RET = { getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, transformPoint: p => p, inverse() { return this; } }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(4, w * h * 4)) }), getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, w * h * 4)) }), measureText: () => ({ width: 10 }), isPointInPath: () => false, isPointInStroke: () => false }, FN = {};
const fn = k => FN[k] || (FN[k] = RET[k] || (/^create/.test(k) ? (...a) => { call(a); return { addColorStop(o, c) { num(o); text(c); }, setTransform() {} }; } : (...a) => call(a)));
const ctx = c => new Proxy({ canvas: c, globalAlpha: 1 }, { get: (o, k) => k in o ? o[k] : typeof k === 'string' ? fn(k) : undefined, set: (o, k, v) => { o[k] = v; num(v); text(v); return true; } });
const canvas = () => { const c = { width: 300, height: 300 }, x = ctx(c); c.getContext = () => x; return c; };
// puts the false canvas in place; call it before an engine is loaded
const setup = () => { globalThis.document = { createElement: canvas }; globalThis.Path2D = P2; globalThis.DOMPoint = globalThis.DOMPoint || class { constructor(x, y) { this.x = x; this.y = y; } matrixTransform() { return this; } }; };
const marks = (C, script, times) => { const F = C.film(script, { width: 640, height: 360 }), c = canvas(); return times.map(t => { n = sum = col = 0; F.draw(c, t); return [n, +sum.toFixed(2), col]; }); };
// the first 17 people get the new body by themselves now: the same script with their first body
const FIRST = 'krishna radha balram yashoda shiva parvati ganesha kartikeya juno indra deva1 deva2 deva3 asuraking asura1 asura2 asura3'.split(' ');
const firstBody = s => s.replace(new RegExp(`^(\\s*actor\\s+\\w+\\s*=\\s*cartoon\\s+(?:${FIRST.join('|')})\\b(?!.*rig=)[^\\n#]*?)[ \\t]*$`, 'gm'), '$1 rig=old');
module.exports = { setup, marks, canvas, firstBody, FIRST };
if (require.main === module) {
  const dir = process.argv[2]; if (!dir) { console.error('node tools/cartoon-marks.cjs <engine folder>'); process.exit(1); }
  setup(); const C = require(path.resolve(dir, 'dist/char-cartoon.js')), list = require('./cartoon-same.cjs').scenes(C, path.resolve(dir)).map(([s, t]) => { const ts = t.length > 6 ? t.filter((_, i) => i % 6 === 1) : t.length > 2 ? [t[0], t[t.length >> 1]] : t; return [s, ts, marks(C, s, ts)]; });
  fs.mkdirSync(repo('tests/data'), { recursive: true }); fs.writeFileSync(repo('tests/data/cartoon-old.json'), '[\n' + list.map(l => JSON.stringify(l)).join(',\n') + '\n]\n'); console.log(list.reduce((a, l) => a + l[1].length, 0) + ' pictures of ' + list.length + ' scenes');
}
