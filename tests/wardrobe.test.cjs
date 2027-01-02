// Every hair style, hat, garment, pattern and shoe draws cleanly, on a child and on an adult, from the side and facing the camera.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const B = require('../src/core/body.js'), P = require('../src/core/perform.js'), { checkSkinFile } = require('../tools/skincheck.cjs');
const keys = o => Array.isArray(o) ? o : Object.keys(o);
const person = (o, height) => Object.assign({ name: 'ada', look: 'v2', body: { height, weight: 0.2 }, skin: '#d99a72', hair: { style: 'short', color: '#5a2f1c' }, wear: { top: { color: '#d8433f', sleeves: 1.8 }, legs: { color: '#46558a' } }, shoes: 'shoe' }, o);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wardrobe-')), file = path.join(dir, 'ada.js');
const errors = skin => { fs.writeFileSync(file, `(function (g) { (g.CharSkins = g.CharSkins || {}).ada = ${JSON.stringify(skin)}; })(typeof self !== 'undefined' ? self : this);`); return checkSkinFile(file).errors; };
const drawsWell = (label, o) => {
  assert.deepEqual(errors(person(o, 1.7)), [], label);
  for (const h of [1.1, 1.75]) {
    const skin = person(o, h), at = (action, args, t) => { const c = P.compile(skin, [{ t: 0, channel: 'body', action, args }], { scale: 90, x: 300, ground: 600, width: 3000 }); return P.draw(skin, c.sample ? c.sample(t) : c.at(t)); };
    for (const svg of [at('walk', { to: 1400 }, 0.9), at('turn', { to: 'front' }, 1.5)]) assert.ok(svg.length > 20000 && !/NaN|undefined|Infinity/.test(svg), `${label} at ${h} m`);
  }
};
test('every hair style draws', () => { assert.ok(keys(B.hair).length >= 19); for (const s of keys(B.hair)) drawsWell('hair ' + s, { hair: { style: s, color: '#5a2f1c' } }); });
test('every hat draws over short and long hair', () => { assert.ok(keys(B.hats).length >= 11); for (const t of keys(B.hats)) for (const s of ['short', 'long']) drawsWell(`hat ${t} on ${s}`, { hat: { type: t, color: '#264270' }, hair: { style: s, color: '#5a2f1c' } }); });
test('every shoe draws', () => { for (const s of keys(B.shoes)) drawsWell('shoe ' + s, { shoes: { style: s, color: '#3a241c' } }); });
test('every garment and pattern draws', () => {
  const top = o => ({ top: Object.assign({ color: '#d8433f', sleeves: 1.8 }, o), legs: { color: '#46558a' } }), over = o => Object.assign(top({}), o), c = '#2f7a5c';
  const all = { dots: top({ pattern: 'dots', trim: c }), check: top({ pattern: 'check', trim: c }), flowers: top({ pattern: 'flowers', trim: c }), hem: top({ length: 1.2, hem: c }), number: top({ number: '7' }),
    coat: top({ length: 0.7, lapel: true, under: '#f4f0e4', double: true }), trousers: { top: { color: '#d8433f' }, legs: { color: '#46558a', pattern: 'check', trim: c } } };
  for (const k of ['vest', 'shawl', 'apron', 'cape', 'scarf', 'tie', 'bowtie', 'necklace', 'gloves', 'backpack', 'belt', 'braces']) all[k] = over({ [k]: k === 'cape' ? { color: c } : c });
  all.sword = over({ sword: true }); all.cane = over({ cane: true });
  for (const k of keys(all)) drawsWell(k, { wear: all[k] });
});
test('goatee, beard and stubble draw', () => { for (const b of ['full', 'goatee', 'stubble']) drawsWell(b, { face: { beard: b } }); });
