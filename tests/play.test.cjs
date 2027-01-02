// The playground (playground/index.html, made by tools/site/play.cjs): its ready stories, the words behind its buttons, its links.
const { repo } = require('../tools/paths.cjs');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
const root = path.join(__dirname, '..'), P = require('../tools/site/play.cjs'), { LINE } = require('../tools/credit.cjs'), html = fs.readFileSync(repo('playground/index.html'), 'utf8');
const dir = repo('stories'), files = fs.readdirSync(dir).filter(f => f.endsWith('.char'));

test('playground: every story in the folder has a button, and no story has a mistake or a note', () => {
  assert.strictEqual(P.STORIES.length, files.length);
  for (const f of files) { const out = execFileSync(process.execPath, ['tools/cartoon.cjs', 'check', path.join(dir, f)], { cwd: root, encoding: 'utf8' }); assert.ok(!/line \d+/.test(out), f + ': ' + out); }
});

test('playground: the page has the credit line, sends old links to the classic page and asks no other host for anything', () => {
  assert.ok(html.includes(LINE)); assert.ok(html.includes('classic.html'));
  for (const bad of [/\bfetch\s*\(/, /XMLHttpRequest/, /WebSocket/, /sendBeacon/, /@import/, /@font-face/, /<iframe/i, /<(?:img|script|video|source)[^>]+src=["']https?:/i]) assert.ok(!bad.test(html), 'forbidden: ' + bad);
  for (const m of html.matchAll(/(?:src|poster)="(\.\.?\/[^"#?]+)"/g)) assert.ok(fs.existsSync(repo('playground', m[1])), m[1]);
});

test('playground: the Explore side opens without a mistake, and every action, feeling, way of moving and camera in its controls is a word of the engine', () => {
  const M = require('../tools/cartoon-marks.cjs'); M.setup(); const C = require('../dist/char-cartoon.js'), check = (l, w) => { const f = C.film(P.EXPLORE.replace(/^ {2}0 [^]*?\n}/m, l + '\n}')); assert.deepStrictEqual(f.problems.map(String), [], w); return f; };
  assert.deepStrictEqual(C.film(P.EXPLORE).problems.map(String), []);
  for (const [name, call] of Object.values(P.SOLO).flat()) { const moves = /^(walk|run)/.test(call), c = call === 'emotion()' ? 'emotion(sad)' : moves ? call.replace('()', '(to=3000)') : call, more = s => c.replace(/\)$/, (/\(\)$/.test(c) ? '' : ', ') + s + ')'); check(`  0.3  Juno: ${c}`, name); check(`  0.3  Juno: ${more(`${call === 'emotion()' ? '' : 'emotion=sad, '}intensity=0.3${/^say/.test(call) ? '' : ', style=dramatic'}, speed=1.5${moves ? 'x' : ''}`)}\n  then Juno: wave()`, name + ' with every word'); }
  for (const e of P.FEELINGS) check(`  0.3  Juno: wave(emotion=${e})`, e); for (const s of P.STYLES) check(`  0.3  Juno: wave(style=${s})`, s); for (const [n, c] of P.SHOTS) check(`  0    camera: ${c.replace('{who}', 'Juno')}\n  0.3  Juno: wave()`, n);
});

test('the joints of a person are where the picture shows them: the head over the hips, the feet below, and nothing for an animal', () => {
  const C = require('../dist/char-cartoon.js'), f = C.film('film "x"\nplace beach\nactor Juno { who = cartoon juno }\nactor Calf { who = cartoon calf, x = 600 }\nscene "s" {\n  0.3 Juno: wave()\n}'), J = f.joints('Juno', .1), [hips, chest, neck, head] = J.spine;
  assert.ok(head[1] < neck[1] && neck[1] < chest[1] && chest[1] < hips[1]); for (const n of ['legR', 'legL']) assert.ok(J[n][1][1] > hips[1] && J[n][3][1] > J[n][1][1] && J[n][3][1] < 1080); assert.ok(Math.abs(head[0] - hips[0]) < 40); assert.strictEqual(f.joints('Calf', .1), null);
});
