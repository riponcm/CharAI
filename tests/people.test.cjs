// People drawn by the second-generation body (look: 'v2'): the locked hands and feet, the built file, the checker, and drawing.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const ROOT = path.join(__dirname, '..'), { checkSkinFile } = require('../tools/skincheck.cjs'), P = require('../src/perform.js');
const people = fs.readdirSync(path.join(ROOT, 'skins')).filter(f => /look: 'v2'/.test(fs.readFileSync(path.join(ROOT, 'skins', f), 'utf8')));
const lf = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const check = src => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'person-')), f = path.join(d, 'ada.js'); fs.writeFileSync(f, `(function (g) { (g.CharSkins = g.CharSkins || {}).ada = ${src}; })(typeof self !== 'undefined' ? self : this);`); const r = checkSkinFile(f); fs.unlinkSync(f); fs.rmdirSync(d); return r; };

test('the built body holds the locked hand and foot sources unchanged', () => {
  const body = lf('src/body.js');
  for (const f of ['src-human/hand3.js', 'src-human/foot3.js']) { const longest = lf(f).split('\n').filter(l => l.length > 200); assert.ok(longest.length > 0, f); for (const l of longest) assert.ok(body.includes(l.trim()), f + ' differs from src/body.js: run node tools/human.cjs'); }
});
test('every person passes the checker and draws without NaN in every core motion', () => {
  assert.ok(people.length >= 3);
  for (const f of people) {
    const r = checkSkinFile(path.join(ROOT, 'skins', f)); assert.deepEqual(r.errors, [], f);
    const skin = require(path.join(ROOT, 'skins', f));
    for (const [action, args] of [['walk', { to: 900 }], ['run', { to: 1400 }], ['wave', {}], ['jump', {}], ['sit', {}]]) {
      const c = P.compile(skin, [{ t: 0, channel: 'body', action, args }], { scale: 90, x: 100, ground: 600, width: 3000 });
      for (const t of [0, 0.6, 1.3]) { const svg = P.draw(skin, c.sample ? c.sample(t) : c.at(t)); assert.ok(svg.length > (skin.stick ? 4000 : 20000) && !/NaN|undefined|Infinity/.test(svg), `${f} ${action} at ${t}`); }
    }
  }
});
test('body.legs scales the legs instead of replacing them', () => {
  const B = require('../src/body.js'), h = l => B.specOf({ body: { height: 1.7, legs: l } }).S.hip;
  assert.ok(Math.abs(h(1.1) / h(1) - 1.1) < 1e-6);
});
test('the checker names the mistake and the fix', () => {
  const r = check("{ name: 'ada', look: 'v2', body: { height: 3 }, skin: 'pink', hair: { style: 'bobb' }, wear: { top: { colour: '#fff' }, legs: {} } }");
  const m = r.errors.map(e => e.field + ': ' + e.msg).join('\n');
  assert.match(m, /body\.height: 3 is outside 0\.7 to 2\.2/); assert.match(m, /skin: must be a colour like/); assert.match(m, /hair\.style: 'bobb' is not known\. Did you mean 'bob'/); assert.match(m, /wear\.top\.colour: unknown field 'colour'\. Did you mean 'color'/);
});
const skinOf = f => require(path.join(ROOT, 'skins', f)), run = (skin, evs) => { const c = P.compile(skin, evs.map(([t, action, args]) => ({ t, channel: 'body', action, args: args || {} })), { scale: 90, x: 300, ground: 600, width: 9000 }); return { at: t => (c.sample ? c.sample(t) : c.at(t)), end: i => c.end(i) }; };
test('turn(to=front) brings everyone round to face the camera, turn(to=side) back again', () => {
  for (const f of people) {
    const c = run(skinOf(f), [[0, 'turn', { to: 'front' }], [2, 'turn', { to: 'side' }]]);
    assert.ok(!c.at(0).pose.view, f); assert.ok(c.at(1.5).pose.view > 0.99, f); assert.ok(!(c.at(3.5).pose.view > 0.01), f);
  }
});
test('a walk followed at once by a run speeds up without stopping', () => {
  for (const f of people) {
    const skin = skinOf(f), e = run(skin, [[0, 'walk', { to: 1300 }]]).end(0), c = run(skin, [[0, 'walk', { to: 1300 }], [e, 'run', { to: 3000 }]]), v = t => (c.at(t + 0.1).x - c.at(t - 0.1).x) / 0.2;
    const cruise = v(e * 0.5); for (let t = e * 0.5; t < e + 0.6; t += 0.1) assert.ok(v(t) > 0.6 * cruise, `${f} slows to ${v(t).toFixed(0)} px/s at ${t.toFixed(1)}`);
    assert.ok(Math.abs(c.at(20).x - 3000) < 2, f + ' ends at the place it was sent to');
  }
});
test('hair and cloth trail behind a runner and settle afterwards', () => {
  const c = run(skinOf('rosa.js'), [[0, 'run', { to: 2600 }]]), cloth = t => c.at(t).pose.secondary.chains._cloth[1];
  assert.ok(cloth(1.4) < -0.3, 'trails'); assert.ok(Math.abs(cloth(12)) < 0.15, 'settles');
});
