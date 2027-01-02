// node --test tests/two.test.cjs : a clap opens and meets; a long thing stays in both fists; nothing jumps from one frame to the next.
const { repo, filesIn } = require('../tools/paths.cjs');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..'); globalThis.CharActions = globalThis.CharActions || {};
for (const f of filesIn('actions')) { const m = require(repo('actions', f)); Object.assign(globalThis.CharActions, m && m.CharActions); }
const P = require(repo('src/core', 'perform.js')), STOP = {}, sub = (a, b) => a.map((v, i) => v - b[i]), len = a => Math.hypot(...a), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
function run(name, action, front, args = {}) {   // where the hands are, 60 times a second
  const skin = require(repo('skins', name + '.js')), ev = [...(front ? [{ t: 0, action: 'turn', channel: 'body', args: { to: 'front' } }] : []), { t: 1, action, channel: 'arms', args }];
  const r = P.compile(skin, ev, { scale: 98, x: 0, ground: 0, width: 9000, height: 900 }), out = [];
  for (let t = 0.9; t < r.end(ev.length - 1) + 0.4; t += 1 / 60) {
    const s = r.sample(t); let o = null; s._hands = (h, TW, S) => { o = { t, wr: h.map(a => a.wr), G: h.map(a => a.G), arm: h.map(a => len(sub(a.wr, a.sh)) / (S.up + S.fo)), TW, h: S.h }; throw STOP; };
    try { P.draw(skin, s); } catch (e) { if (e !== STOP) throw e; } out.push(o);
  }
  return out;
}
const jump = L => { let w = 0; for (let k = 3; k < L.length; k++) for (const i of [0, 1]) { const [a, b, c, d] = [3, 2, 1, 0].map(m => L[k - m].wr[i]); w = Math.max(w, len(a.map((_, x) => d[x] - 3 * c[x] + 3 * b[x] - a[x])) / L[k].h); } return w; };
for (const front of [0, 1]) test(`clap: the hands open and meet, side and front (${front ? 'front' : 'side'})`, () => {
  for (const n of ['kai', 'mia', 'bigman', 'tot', 'gran', 'wizard', 'monkeyking', 'durga', 'robotpal', 'stickboss']) {
    const L = run(n, 'clap', front), gap = L.filter(o => o.t > 1.45 && o.t < 2.5).map(o => Math.abs(o.wr[0][2] - o.wr[1][2]) / o.h), lo = Math.min(...gap), hi = Math.max(...gap);
    assert.ok(hi > 0.2, `${n}: the hands open only ${hi.toFixed(2)} of the height`); assert.ok(lo < (n === 'tot' ? 0.09 : 0.06), `${n}: the hands stay ${lo.toFixed(2)} apart`);
    const met = gap.filter((v, k) => k && k < gap.length - 1 && v <= gap[k - 1] && v < gap[k + 1]).length; assert.ok(met >= 2, `${n}: met ${met} times`);
    assert.ok(jump(L) < 0.25, `${n}: a hand jumps (${jump(L).toFixed(2)})`);
  }
});
for (const [action, who] of [['ready', ['knight', 'wizard', 'viking', 'tot']], ['swing', ['reaper', 'knight', 'thor', 'witch', 'kai', 'hanuman']], ['sweep', ['witch', 'kisan', 'wizard']]])
  for (const front of [0, 1]) test(`${action}: both fists stay on the handle (${front ? 'front' : 'side'})`, () => {
    for (const n of who) {
      const L = run(n, action, front); assert.ok(jump(L) < 0.25, `${n}: a hand jumps (${jump(L).toFixed(2)})`);
      for (const o of L) {
        for (const a of o.arm) assert.ok(a < 1.001, `${n}: an arm is stretched at ${o.t.toFixed(2)}`);
        if (!o.TW || !o.TW.item || o.t < 1.5 || o.t > L[L.length - 1].t - 1) continue;
        const b = o.TW.item.base, d = sub(o.TW.item.top, b), l = len(d), u = d.map(v => v / l);
        for (const i of [0, 1]) { const v = sub(o.G[i], b), c = dot(v, u), e = len(sub(v, u.map(x => x * c))) / o.h; assert.ok(e < 0.02, `${n}: fist ${i} is ${e.toFixed(3)} off the handle at ${o.t.toFixed(2)}`); }
      }
    }
  });
test('the blow of a swing lands 0.7 to 1.2 s after its start, later for heavy and old people', () => {
  const land = n => { const L = run(n, 'swing', 0), a = L.map(o => o.TW && o.TW.item ? Math.atan2(...sub(o.TW.item.top, o.TW.item.base)) : null); let k = 1, w = 0; for (let j = 1; j < L.length; j++) if (a[j] !== null && a[j - 1] !== null && L[j].t > 1.45) { const v = Math.abs(a[j] - a[j - 1]); if (v > w) { w = v; k = j; } } return L[k].t - 1; };
  const T = Object.fromEntries(['littledevil', 'swordhero', 'knight', 'reaper', 'viking', 'wizard'].map(n => [n, land(n)])); if (process.env.SHOW) console.log(JSON.stringify(T));
  for (const n in T) assert.ok(T[n] > 0.65 && T[n] < 1.25, `${n}: ${T[n].toFixed(2)}`);
  assert.ok(T.viking > T.swordhero, 'a heavy man is not slower than a boy');
});
