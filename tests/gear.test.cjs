// Wings, tails, things on the back and in the hand, machine bodies and lower bodies draw cleanly on a child and an adult, from the side and facing the camera.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const B = require('../src/core/body.js'), P = require('../src/core/perform.js'), { checkSkinFile } = require('../tools/skincheck.cjs'), GEAR = B.specOf.gear;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gear-')), file = path.join(dir, 'ada.js');
const person = (wear, height = 1.7, o = {}) => Object.assign({ name: 'ada', look: 'v2', body: { height, weight: 0.2 }, skin: '#d99a72', hair: { style: 'short', color: '#5a2f1c' }, wear: Object.assign({ top: { color: '#d8433f', sleeves: 1.8 } }, wear) }, o);
const check = skin => { fs.writeFileSync(file, `(function (g) { (g.CharSkins = g.CharSkins || {}).ada = ${JSON.stringify(skin)}; })(typeof self !== 'undefined' ? self : this);`); return checkSkinFile(file); };
const pic = (skin, action, args, t) => P.draw(skin, P.compile(skin, [{ t: 0, channel: P.actions[action].channel || 'body', action, args }], { scale: 90, x: 300, ground: 600, width: 3000 }).sample(t));
const drawsWell = (label, wear) => {
  assert.deepEqual(check(person(wear)), { errors: [], warnings: [] }, label);
  for (const h of [1.1, 1.75]) for (const [a, g, t] of [['walk', { to: 1400 }, 0.9], ['run', { to: 200 }, 0.5], ['turn', { to: 'front' }, 1.5], ['wave', {}, 0.8], ['clap', {}, 0.8]]) {
    const svg = pic(person(wear, h), a, g, t); assert.ok(svg.length > 15000 && !/NaN|undefined|Infinity/.test(svg), `${label}: ${a} at ${h} m`);
  }
};
const legs = { color: '#46558a' };
test('everything held draws, in either hand', () => { for (const type of GEAR.hold) for (const hand of ['near', 'far']) drawsWell(`hold ${type} ${hand}`, { legs, hold: { type, hand } }); });
test('wings, tails and slung things draw', () => { for (const k of ['wings', 'tail', 'back']) for (const type of GEAR[k]) drawsWell(`${k} ${type}`, { legs, [k]: type }); });
test('other bodies draw without legs', () => { for (const lower of GEAR.lower.slice(1)) drawsWell(lower, { lower, lowerColor: '#2fa39a' }); drawsWell('robot', { machine: '#9fb2c4' }); drawsWell('android', { machine: { color: '#e8ecf4', light: true } }); drawsWell('scales', { legs, scales: '#3f8f5a' }); });
test('a thing in the hand is there while standing and put away with folded arms', () => {
  const A = globalThis.CharActions = Object.assign(globalThis.CharActions || {}, require('../src/actions/armscrossed.js').CharActions), n = (wear, a, t) => pic(person(Object.assign({ legs }, wear)), a, {}, t).length; assert.ok(A.armscrossed);
  assert.ok(n({ hold: 'staff' }, 'stand', 0.2) > n({}, 'stand', 0.2) + 2000); assert.ok(Math.abs(n({ hold: 'staff' }, 'armscrossed', 1.8) - n({}, 'armscrossed', 1.8)) < 1500);
});
test('a wrong name is explained', () => { const e = check(person({ legs, hold: 'stafff' })).errors; assert.equal(e.length, 1); assert.match(e[0].msg, /Did you mean 'staff'/); });
