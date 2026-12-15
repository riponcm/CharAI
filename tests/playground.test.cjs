// node --test tests/playground.test.cjs : the playground page is self-contained, current and every script and button in it is valid.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const { check, loadEngine, ROOT } = require('../tools/check.cjs');
const gen = require('../tools/playground.cjs');

const html = fs.readFileSync(path.join(ROOT, 'playground', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const between = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b); assert.ok(i >= 0 && j > i, 'markers ' + a); return html.slice(i, j + b.length); };
const evalBlock = (a, b, name) => new Function(between(a, b) + '\nreturn ' + name + ';')();
const CHARS = evalBlock('/* playground:data:begin', '/* playground:data:end */', 'CHARS');
const FILES = evalBlock('/* playground:data:begin', '/* playground:data:end */', '[SKIN_FILES, PUPPET_FILES, ACTION_FILES, PROP_FILES]');
const STARTERS = evalBlock('/* playground:starters:begin */', '/* playground:starters:end */', 'STARTERS');
const PERSON = evalBlock('/* playground:people:begin */', '/* playground:people:end */', 'PERSON_ACTS');

test('the page exists and asks for nothing from another host', () => {
  const attrs = [...html.matchAll(/\b(?:src|href|action|poster|srcset|data|formaction)\s*=\s*["']?([^"'\s>]+)/gi)].map(m => m[1]);
  assert.ok(attrs.length > 5);
  for (const a of attrs) assert.ok(!/^(?:[a-z]+:)?\/\//i.test(a) && !/^(?:https?|ftp|wss?):/i.test(a), 'absolute URL in an attribute: ' + a);
  for (const bad of [/@import/, /url\(\s*["']?(?:https?:)?\/\//i, /@font-face/, /<link\b(?![^>]*rel="icon" href="data:,")/i, /\bfetch\s*\(/, /XMLHttpRequest/, /WebSocket/, /sendBeacon/, /EventSource/, /\bimport\s*\(/, /<iframe/i, /<img[^>]+src=["']https?:/i])
    assert.ok(!bad.test(html), 'forbidden: ' + bad);
  // every dynamic script load is a relative path up to the repository root
  for (const m of html.matchAll(/loadScript\(\s*'([^']+)'/g)) assert.ok(/^\.\.\//.test(m[1]), m[1]);
  assert.ok(!/[\\/]Users[\\/]|C:\\|@[a-z0-9-]+\.(com|org|net)/i.test(html), 'a personal path or address');
});

test('every file the page loads exists, from the folder the page sits in', () => {
  const need = ['../dist/char.js'];
  FILES[0].forEach(n => need.push('../skins/' + n + '.js'));
  FILES[1].forEach(n => need.push('../extras/puppets/' + n + '.js'));
  FILES[2].forEach(n => need.push('../actions/' + n + '.js'));
  FILES[3].forEach(n => need.push('../extras/props/' + n + '.js'));
  assert.ok(FILES[3].includes('loaf') && FILES[3].includes('ball'), 'the give and throw buttons need the loaf and ball props');
  CHARS.forEach(c => need.push('../docs/img/characters/' + c.id + '.png'));
  for (const a of html.matchAll(/\bhref="(\.\.\/[^"#]+)/g)) need.push(a[1]);
  for (const f of need) assert.ok(fs.existsSync(path.join(ROOT, 'playground', f)), 'missing ' + f);
  assert.ok(fs.existsSync(path.join(ROOT, 'dist', 'char.js')));
});

test('the generated data block is current (run: npm run playground)', () => {
  assert.strictEqual(gen.render(html), html, 'playground/index.html is out of date: run npm run playground');
  assert.ok(JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).scripts.playground);
});

test('all 35 characters are listed: 20 people, 15 animals in two groups', () => {
  assert.strictEqual(CHARS.length, 35);
  assert.strictEqual(CHARS.filter(c => c.group === 'people').length, 20);
  assert.strictEqual(CHARS.filter(c => c.group === 'four').length, 10);
  assert.strictEqual(CHARS.filter(c => c.group === 'other').length, 5);
  for (const c of CHARS) if (c.group !== 'people') assert.ok(c.acts.length >= 4, c.id + ' has buttons');
});

test('the starters are 5 to 7 scripts that pass the checker, with animals and an encounter', () => {
  assert.ok(STARTERS.length >= 5 && STARTERS.length <= 7, String(STARTERS.length));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'charai-playground-'));
  try {
    let animals = 0, pairs = 0;
    STARTERS.forEach((s, i) => {
      assert.ok(s.name && s.script.startsWith('film '), s.name);
      assert.ok(!/^set\s/m.test(s.script), s.name + ': the playground stage is bare');
      const f = path.join(dir, 'starter' + i + '.char');
      fs.writeFileSync(f, s.script);
      const r = check(f);
      assert.ok(r.ok, s.name + '\n' + r.text);
      if (/^puppet\s/m.test(s.script)) animals++;
      if ((s.script.match(/^(actor|puppet)\s/gm) || []).length >= 2) pairs++;
    });
    assert.ok(animals >= 2, 'at least two animal starters');
    assert.ok(pairs >= 1, 'at least one encounter');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

// Fill a button's call the way the page does and compile the film; every button must give a script without errors.
const compile = text => { const e = loadEngine(null); return e.CharStage.compile(e.CharScript.parse(text), e.lib); };
const errorsOf = film => film.diagnostics.filter(d => d.severity === 'error').map(d => d.line + ': ' + d.message);
const fillIn = (c, other, x) => c.replace(/\{X\}/g, x).replace(/\{O\}/g, other).replace(/\{T\}/g, other).replace(/\{N\}/g, 700).replace(/\{A\}/g, 900);

test('every animal button writes a line the engine accepts', () => {
  for (const c of CHARS.filter(c => c.group !== 'people')) {
    const decl = (id, name, at, scale) => `puppet ${name} = ${id} at ${at}${scale && scale !== 1 ? ' scale=' + scale : ''}`;
    const head = ['film "t" 900s', 'stage width=1280 ground=600 scale=60', decl(c.id, 'Me', 300, c.scale), decl('dog', 'Pal', 900, 1.4)];
    if (c.start) head.push(`0.0 Me: ${c.start}()`);
    const lines = c.acts.map(a => `+0.3 Me: ${fillIn(a[1], 'Pal', 640)}`);
    const film = compile(head.concat(lines).join('\n') + '\n');
    assert.deepStrictEqual(errorsOf(film), [], c.id);
  }
});

test('every person button writes a line the engine accepts, for every person', () => {
  const people = CHARS.filter(c => c.group === 'people');
  assert.ok(PERSON.length >= 6);
  const solo = [], pairs = [];   // pair actions make a film slow to compile (about half a second each), so they get one small film each
  for (const g of PERSON) for (const it of g.items) (it[2] === 'oa' || it[2] === 'op' ? pairs : solo).push(it);
  for (const c of people) {
    const head = ['film "t" 900s', 'stage width=1280 ground=600 scale=60', `actor Me = skin ${c.id} at 300`, 'actor Pal = skin vera at 900 facing left'];
    const lines = [];
    for (const it of solo) [].concat(it[1]).forEach(call => lines.push(`+0.3 Me: ${fillIn(call, 'Pal', 640)}`));
    lines.push('+0.3 Me: say("Hello there", for=1.5, style=whisper)', '+0.3 Me: say("It\'s a # test", for=1.5, style=excited)');
    assert.deepStrictEqual(errorsOf(compile(head.concat(lines).join('\n') + '\n')), [], c.id);
  }
  for (const it of pairs) for (const [me, pal, palDecl] of [['kai', 'vera', 'actor Pal = skin vera at 900 facing left'], ['baker', 'dog', 'puppet Pal = dog at 900 facing left scale=1.4']]) {
    const isActor = /^actor/.test(palDecl);
    if (it[2] === 'oa' && !isActor || it[2] === 'op' && isActor) continue;
    const head = ['film "t" 900s', 'stage width=1280 ground=600 scale=60', `actor Me = skin ${me} at 300`, palDecl, 'prop loaf', 'prop ball'];
    const lines = [].concat(it[1]).map(call => `+0.3 Me: ${fillIn(call, 'Pal', 640)}`);
    assert.deepStrictEqual(errorsOf(compile(head.concat(lines).join('\n') + '\n')), [], it[0]);
  }
});

test('a script with a mistake reports the line and the engine\'s own message', () => {
  const film = compile('film "t" 4s\nstage width=1280 ground=600 scale=60\nactor Kai = skin kai at 300\n+0.3 Kai: wallk(to=500)\n');
  const e = film.diagnostics.find(d => d.severity === 'error');
  assert.ok(e && e.line === 4 && /walk/.test(e.message), JSON.stringify(e));
});
