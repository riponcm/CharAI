// Every style in one script: Modern, Classic, Painted people and animals on the stage of the cartoon style (src/cartoon/20-svg.js, 21-guests.js).
const { repo } = require('../tools/paths.cjs');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), M = require('../tools/cartoon-marks.cjs');
const e = require('../tools/check.cjs').loadEngine(fs.mkdtempSync(path.join(os.tmpdir(), 'char-'))); M.setup(); const C = require('../dist/char-cartoon.js'), root = path.resolve(__dirname, '..'), norm = s => s.replace(/\r\n/g, '\n');
C.others({ ...e.lib, CharStage: e.CharStage, CharScript: e.CharScript, painted: require('../dist/char-painted.js') });
const ok = s => { const f = C.film(s); assert.deepStrictEqual([...f.problems], [], s); return f; }, one = (who, l, head = 'x = 0') => ok(`film "t"\nactor A { who = ${who} ${head} }\nscene "s" {\n${l}\n}`), arms = (a, t) => a.me.sample(a.L(t)).pose.arms;

test('guests: dist/char-all.js is up to date', () => assert.ok(norm(fs.readFileSync(repo('dist/char-all.js'), 'utf8')) === norm(require('../tools/all-build.cjs').bundle()), 'run node tools/all-build.cjs'));
test('guests: everybody is there and can be read', () => {
  const l = C.guests(), n = s => l.filter(w => C.guestOf(w).style === s).length; assert.ok(n('modern') >= 204 && n('classic') >= 20 && n('painted') >= 16 && n('animal') >= 46);
  for (const w of l.filter((w, i) => i % 9 === 0)) { const pet = C.guestOf(w).style === 'animal', f = one(w, `0.2 A: walk(to=300)\nthen A: ${pet ? 'stand' : 'wave'}()`), a = f.cast[0]; assert.ok(Math.abs(a.at(a.cues[1].t) - 300) < 40, w + ' arrives'); }
});
test('guests: for= and speed= are kept, and then waits', () => {
  for (const w of ['pirate', 'classic kai', 'painted meera', 'dog']) { const f = one(w, '1 A: walk(to=500, for=2)\nthen A: look(at=900)'), [p, q] = f.cast[0].cues; assert.ok(Math.abs(p.done - 3) < .15 && Math.abs(q.t - p.done) < .02, `${w} ${p.done}`); }
  const d = v => { const c = one('knight', `1 A: wave(speed=${v})`).cast[0].cues[0]; return c.done - c.t; }; assert.ok(Math.abs(d(.5) / d(1) - 2) < .1 && Math.abs(d(1) / d(2) - 2) < .1);
});
test('guests: a held pose stays until the next action, with the right hand', () => {
  const r = one('ninja', '0 A: phone()\n5 A: wave()').cast[0], l = one('ninja', '0 A: phone()\n5 A: wave()', 'x = 0 facing = left').cast[0];
  for (const t of [1.5, 3, 4.5]) { assert.ok(arms(r, t).near.shoulder > 1, 'near ' + t); assert.ok(arms(l, t).far.shoulder > 1, 'far ' + t); }
});
test('guests: they stand up before the next thing, and turn to what frightens them', () => {
  const k = one('classic kai', '0 A: cower()\n3 A: clap()').cast[0]; const top = t => k.me.joints(k.L(t)).head[1]; assert.ok(top(1.5) - top(0) > 25 && top(4.2) - top(0) < 12, 'up again');
  const f = ok('film "t"\nactor A { who = knight x = 0 }\nactor B { who = cartoon juno x = -600 }\nscene "s" {\n1 A: startle(at=B)\n}'), a = f.cast[0]; assert.equal(a.me.sample(a.L(2)).facing, -1);
});
test('guests: an orange goes from one style to the other and back', () => {
  const f = ok('film "t"\nactor A { who = pirate x = -200 }\nactor B { who = cartoon juno x = 200 facing = left }\nactor C { who = painted meera x = 620 facing = left }\nscene "s" {\n1 B: give(item=orange, to=A)\nthen A: give(item=orange, to=B)\nthen C: give(item=key, to=B)\n}'); const [a, b] = f.cast; assert.ok(a.holds.some(h => h.item === 'orange')); assert.ok(b.cues.some(c => c.name === 'receive'));
});
test('guests: clear words for what they cannot do', () => {
  const no = (l, re, head = 'actor A = pirate at 0') => { const f = C.film(`film "t" 5s\n${head}\n${l}`); assert.match([...f.problems, ...f.notes].join(' | '), re); };
  no('1 A: wawe()', /line 3: .*wave/); no('', /rig=new is for Cartoon people/, 'actor A = pirate at 0 rig=new'); no('', /look=zombie is for Cartoon people/, 'actor A = pirate at 0 look=zombie'); no('1 A: clap()', /no action for the frog/, 'actor A = frog at 0'); no('1 A: sneak()', /has no sneak/); no('1 A: give(item=orange, to=B)', /animal has no hand/, 'actor A = pirate at 0\nactor B = dog at 300'); no('', /no cartoon character "pirat".*pirate/, 'actor A = pirat at 0');
});
test('guests: any moment can be asked for in any order', () => { const s = 'film "t"\nactor A { who = pirate x = -300 }\nactor B { who = painted meera x = 300 facing = left }\nscene "s" {\n0 A: run(to=0)\nthen B: wave()\n}', a = ok(s).cast, b = ok(s).cast, T = [0, .5, 1, 1.5, 2, 2.5], g = (c, t) => c.map(q => q.at(t).toFixed(3)).join(); const x = T.map(t => g(a, t)), y = [...T].reverse().map(t => g(b, t)).reverse(); assert.deepStrictEqual(x, y); });
test('weapons stay in the hand in a cheer', () => {
  const pic = (who, a, t) => { const f = e.CharStage.compile(e.CharScript.parse(`film "t" 5s\nstage width=2000 ground=1000 scale=100\nactor A = skin ${who} at 900\n1 A: ${a}()`), e.lib); return f.frame(t, 'world'); }, colours = s => new Set(s.match(/fill="#[0-9a-f]{3,6}"/gi) || []);
  for (const who of ['knight', 'pirate', 'viking']) { const gone = [...colours(pic(who, 'clap', .2))].filter(c => !colours(pic(who, 'clap', 1.9)).has(c)), cheer = colours(pic(who, 'cheer', 1.9)); assert.ok(gone.length > 0, who + ' puts it away to clap'); assert.ok(gone.some(c => cheer.has(c)), `${who} keeps it in a cheer`); }
});
