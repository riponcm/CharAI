// The animals in the new look: every one draws every state it has, at several moments, with no broken numbers, facing either way.
const { repo } = require('../tools/paths.cjs');
const test = require('node:test'), assert = require('node:assert'), { loadEngine } = require('../tools/check.cjs');
const { CharScript, CharStage, lib } = loadEngine(), P = lib.puppets, NEW = Object.keys(P).filter(n => P[n].look === 'v2');
const frames = (name, act, times, side = '') => { const F = CharStage.compile(CharScript.parse(`film "x" 12s\nstage width=6000 ground=500 scale=68\npuppet A = ${name} at 2000${side}\n0.2 A: ${act}\n`), lib); return times.map(t => F.frame(t)); };
test('all fifteen animals exist in the new look', () => { for (const n of ['dog', 'cat', 'tiger', 'lion', 'bear', 'deer', 'zebra', 'camel', 'lamb', 'elephant', 'monkey', 'eagle', 'bird', 'frog', 'snake']) assert.ok(P[n] && P[n].look === 'v2', n + ' is missing'); });
for (const n of NEW) test(`${n} draws every state`, () => {
  for (const [s, d] of Object.entries(P[n].states)) { const act = d.travel ? `${s}(to=2400)` : `${s}()`; for (const svg of frames(n, act, [0.25, 0.6, 1.1, 2.3])) { assert.ok(!/NaN|undefined|Infinity/.test(svg), `${n} ${s} has a broken number`); assert.ok(svg.length > 20000, `${n} ${s} drew almost nothing (${svg.length})`); } }
  const [a] = frames(n, 'look()'.replace('look', P[n].states.look ? 'look' : 'perch'), [0.6], ' facing left'); assert.ok(!/NaN|undefined/.test(a));
});
test('the classic animals still draw with their own code', () => { for (const n of ['classic-dog', 'classic-elephant', 'classic-monkey', 'classic-eagle', 'classic-frog', 'classic-snake', 'classic-bird']) { const st = P[n].initial, [a] = frames(n, `${st}()`, [0.5]); assert.ok(!/mix-blend-mode/.test(a), n + ' took the new drawing'); } });
test('drawing the same moment twice gives the same picture', () => { for (const n of ['tiger', 'elephant', 'snake']) { const st = P[n].initial, a = frames(n, `${st}()`, [0.7]), b = frames(n, `${st}()`, [0.7]); assert.equal(a[0], b[0]); } });
test('each new animal works from its own file alone, as a film page loads it', () => {
  const fs = require('fs'), path = require('path'), vm = require('vm'), { ROOT } = require('../tools/check.cjs'), src = f => fs.readFileSync(repo(f), 'utf8');
  const engine = src('dist/char.js');
  for (const n of NEW) {
    const c = vm.createContext({ console }); vm.runInContext(engine, c); vm.runInContext('CharPuppets = {}', c); vm.runInContext(src(`characters/animals/${n}.js`), c);
    const len = vm.runInContext(`(() => { const P = CharPuppets['${n}']; return P ? P.render(P.pose(P.initial, 1, 1, {}), 1, { scale: 1, facing: 1, name: 'a' }).length : 0; })()`, c);
    assert.ok(len > 20000, `${n} needs another file (drew ${len})`);
  }
});
