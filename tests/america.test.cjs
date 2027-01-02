// The parts made for the American characters: a straight waist, a long beard, a thing held high, balls that are thrown and dribbled, and the trumpet.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
for (const a of ['dribble', 'throwball', 'playtrumpet']) Object.assign(globalThis.CharActions = globalThis.CharActions || {}, require(`../src/actions/${a}.js`).CharActions);
const P = require('../src/core/perform.js'), { checkSkinFile } = require('../tools/skincheck.cjs');
const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'america-')), 'sam.js');
const who = (wear = {}, o = {}) => ({ name: 'sam', look: 'v2', body: { height: 1.75, weight: 0.3 }, skin: '#d99a72', hair: { style: 'short', color: '#5a2f1c' }, wear: { top: { color: '#d8433f', sleeves: 1.8, length: 0 }, legs: { color: '#46558a' }, ...wear }, ...o });
const check = s => { fs.writeFileSync(file, `(function (g) { (g.CharSkins = g.CharSkins || {}).sam = ${JSON.stringify(s)}; })(typeof self !== 'undefined' ? self : this);`); return checkSkinFile(file); };
const draw = (s, name, t, front, args = {}) => { const svg = P.draw(s, P.compile(s, [...(front ? [{ t: 0, name: 'turn', args: { to: 'front' } }] : []), { t: front ? 1 : 0, name, args }], { scale: 90, x: 300, ground: 600, width: 3000 }).sample(front ? t + 1 : t)); assert.ok(svg.length > 12000 && !/NaN|undefined|Infinity/.test(svg), `${name} at ${t}`); return svg; };
const both = (s, label) => { assert.deepEqual(check(s).errors, [], label); for (const f of [false, true]) for (const [a, t] of [['stand', 0.2], ['bow', 0.8], ['run', 0.5], ['sit', 0.9]]) draw(s, a, t, f, a === 'run' ? { to: 700 } : {}); };

test('legs.waist draws at every weight and changes only who asks for it', () => {
  for (const weight of [0, 0.4, 0.9]) for (const height of [1.1, 1.75, 2.2]) both(who({ legs: { color: '#46558a', waist: true }, belt: '#5a3a24' }, { body: { height, weight, belly: weight } }), `waist ${weight} ${height}`);
  assert.notEqual(draw(who({ legs: { color: '#46558a', waist: true } }), 'stand', 0.2, true), draw(who(), 'stand', 0.2, true));
  assert.equal(draw(who({ legs: { color: '#46558a', waist: false } }), 'stand', 0.2, true), draw(who(), 'stand', 0.2, true));
});
test('beardLength makes a long beard longer', () => {
  const s = n => who({}, { face: { beard: 'long', ...(n ? { beardLength: n } : {}) } }); both(s(2.2), 'long beard');
  assert.notEqual(draw(s(2.2), 'stand', 0.2, true), draw(s(), 'stand', 0.2, true)); assert.equal(draw(s(1), 'stand', 0.2, true), draw(s(), 'stand', 0.2, true)); assert.equal(check(s(9)).errors.length, 1);
});
test('hold.raise lifts a torch, in either hand and beside a second thing', () => {
  for (const hand of ['near', 'far']) both(who({ hold: { type: 'torch', raise: true, hand } }), 'raised ' + hand); both(who({ hold: { type: 'torch', raise: true, hand: 'far' }, hold2: 'tablet' }), 'two things');
  assert.notEqual(draw(who({ hold: { type: 'torch', raise: true } }), 'stand', 0.2), draw(who({ hold: 'torch' }), 'stand', 0.2));
});
test('balls and the trumpet play from start to end, with and without the thing', () => {
  for (const [a, h] of [['dribble', 'basketball'], ['throwball', 'football'], ['throwball', 'baseball'], ['playtrumpet', 'trumpet'], ['dribble', null], ['throwball', null], ['playtrumpet', null]]) for (const f of [false, true]) for (let t = 0.1; t < 2.8; t += 0.3) draw(who(h ? { hold: h } : {}), a, t, f);
});
