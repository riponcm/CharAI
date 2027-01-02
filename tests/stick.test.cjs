// Stick figures: every part draws clean numbers, the checker knows the fields, and the bones stay the same as a person's.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path');
const B = require('../src/core/body.js'), P = require('../src/core/perform.js'), { checkSkinFile } = require('../tools/skincheck.cjs');
const K = B.stick, base = (o = {}) => ({ name: 'pip', look: 'v2', skin: '#f6c9a4', body: { height: 1.56, head: 1.4, legs: 0.88, neck: 0.8 }, motion: { weight: 0.3, energy: 0.7, age: 'adult' }, stick: { body: 'line', eyeStyle: 'big' }, face: {}, hair: { style: 'bald' }, wear: {}, ...o });
const draw = (skin, ev, t, front) => { const r = P.compile(skin, [...(front ? [{ t: 0, name: 'turn', args: { to: 'front' } }] : []), ...ev], { scale: 87, x: 0, ground: 0, width: 9000, height: 900 }), s = r.sample ? r.sample(t) : r.at(t); return P.draw(skin, s); };
const clean = (svg, what) => { assert.ok(svg.length > 2000, what + ' draws something'); assert.ok(!/NaN|undefined|Infinity/.test(svg), what + ' has clean numbers'); };
const check = skin => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'stick-')), f = path.join(d, 'pip.js'); fs.writeFileSync(f, `(function (g) { (g.CharSkins = g.CharSkins || {}).pip = ${JSON.stringify(skin)}; })(typeof self !== 'undefined' ? self : this);`); return checkSkinFile(f); };

test('every stick part draws and passes the checker', () => {
  const all = [...K.eyes.map(e => ({ stick: { body: 'line', eyeStyle: e } })), ...K.body.map(b => ({ stick: { body: b, eyeStyle: 'big' } })), ...K.hands.map(h => ({ stick: { body: 'solid', hands: h } })), ...K.hair.map(h => ({ hair: { style: h, color: '#5a3020' } })), ...K.hats.map(h => ({ hat: { type: h, color: '#e0483e' } })), ...K.legs.map(l => ({ wear: { top: { color: '#3a8fc4' }, legs: { type: l, color: '#39415c' } } })), ...K.shoes.map(s => ({ shoes: { style: s, color: '#ffffff' } })), ...K.glasses.map(g => ({ face: { glasses: g } })), { body: { height: 1.9, head: 1, muscle: 1 }, wear: { top: { color: '#38b0a0' } } }, { wear: { hold: { type: 'cards', color: '#3a5fc8' } } }, { wear: { cape: '#ef7a2f', belt: '#ffd24a', scarf: '#ffd24a', tie: '#c8343f', cane: '#a9713e' } }];
  for (const o of all) { const s = base(o), what = JSON.stringify(o); assert.deepStrictEqual(check(s).errors, [], what); clean(draw(s, [{ t: 0, name: 'walk', args: { to: 300 } }], 1.3), what); clean(draw(s, [{ t: 1, name: 'cheer', args: {} }], 1.8, true), what + ' front'); }
});
test('the checker names a wrong stick field and suggests the right one', () => {
  const e = check(base({ stick: { body: 'line', eyeStyle: 'hugee' }, hair: { style: 'spikey' } })).errors; assert.strictEqual(e.length, 2); assert.match(e[0].msg + e[1].msg, /huge/); assert.match(e[0].msg + e[1].msg, /spiky/);
});
test('a blink and an open mouth change the drawing', () => {
  const s = base(), at = t => draw(s, [{ t: 0, name: 'laugh', args: {} }], t); assert.notStrictEqual(at(0.05), at(0.7));
});
