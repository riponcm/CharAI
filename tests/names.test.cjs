// node --test tests/names.test.cjs : plain names are the v2.0.0 characters, classic-<name> the ones before
const { filesIn } = require('../tools/paths.cjs');
const { test } = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const { loadEngine, ROOT } = require('../tools/check.cjs');
const E = loadEngine(), { CharScript, CharStage, lib } = E;
const files = d => filesIn(d).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));

test('every classic character has a new one of the same plain name', () => {
  for (const [dir, L] of [['skins', lib.skins], ['extras/puppets', lib.puppets]]) {
    const all = files(dir), old = all.filter(n => n.startsWith('classic-'));
    assert.strictEqual(old.length, dir === 'skins' ? 20 : 15);
    for (const n of all) { assert.ok(L[n], n + ' does not register its file name'); assert.strictEqual(L[n].name, n); assert.strictEqual(L[n].look === 'v2', !n.startsWith('classic-'), n); }
    for (const n of old) assert.ok(all.includes(n.slice(8)), n);
  }
});

test('a home-made skin from before v2.0.0 still gets the body it was written for', () => {
  const mine = { name: 'mine', extends: 'mannequin', build: { heads: 6 }, palette: { suit: '#336699' } };
  const film = (n, l) => CharStage.compile(CharScript.parse(`film "x" 4s\nstage width=1280\nactor A = skin ${n} at 300\n0 A: walk(to=600)\n`), l);
  const now = film('mine', Object.assign({}, lib, { skins: Object.assign({}, lib.skins, { mine }) }));
  const before = film('mine', Object.assign({}, lib, { skins: Object.assign({}, lib.skins, { mine: Object.assign({}, mine, { extends: 'classic-mannequin' }) }) }));
  assert.strictEqual(now.frame(1.5), before.frame(1.5));
  assert.strictEqual(CharStage.baseName(mine, lib.skins), 'classic-mannequin');
  assert.strictEqual(CharStage.baseName({ extends: 'kai', wear: {} }, lib.skins), 'kai');
});

test('scripts written before v2.0.0 with plain names still compile', () => {
  const f = CharStage.compile(CharScript.parse('film "x" 6s\nstage width=1400\nactor Kai = skin kai at 200\npuppet Rex = dog at 900\n0 Kai: walk(to=500)\n+0 Kai: wave()\n0 Rex: trot(to=700)\n+0 Rex: sit()\n'), lib);
  assert.deepStrictEqual(f.diagnostics.filter(d => d.severity === 'error'), []);
});
