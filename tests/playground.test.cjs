// node --test tests/playground.test.cjs : the playground page is self-contained, current, and its ready scripts and animal buttons are valid.
// The buttons for people are in tests/playground-people.test.cjs (slower, so it runs beside this one).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), vm = require('node:vm');
const { check, loadEngine, ROOT } = require('../tools/check.cjs');
const gen = require('../tools/playground.cjs');

const html = fs.readFileSync(path.join(ROOT, 'playground', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const between = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b); assert.ok(i >= 0 && j > i, 'markers ' + a); return html.slice(i, j + b.length); };
const evalBlock = (a, b, name) => new Function(between(a, b) + '\nreturn ' + name + ';')();
const CHARS = evalBlock('/* playground:data:begin', '/* playground:data:end */', 'CHARS');
const FILES = evalBlock('/* playground:data:begin', '/* playground:data:end */', '[SKIN_FILES, PUPPET_FILES, ACTION_FILES, PROP_FILES, SCENE_ACTION_FILES]');
const STARTERS = evalBlock('/* playground:starters:begin */', '/* playground:starters:end */', 'STARTERS');

test('the page exists and asks for nothing from another host', () => {
  // Two kinds of absolute address load nothing and are allowed: the canonical address of this page, and links a visitor
  // follows to the project on GitHub. Every other attribute must be relative.
  const loads = html.replace('<link rel="canonical" href="https://riponcm.github.io/CharAI/playground/">', '')
    .replace(/(<a\b[^>]*?)\shref="https:\/\/github\.com\/riponcm\/CharAI(?:\/[^"]*)?"/g, '$1');
  // the only <link>s are the site's own icon and style sheet, and the only script files are its own
  const linked = [...loads.matchAll(/<link\b[^>]*>/gi)].map(m => m[0]);
  for (const l of linked) assert.match(l, /^<link rel="(?:icon|stylesheet)" href="\.\.\/site\/[^":]+"[^>]*>$/);
  for (const m of loads.matchAll(/<script\b[^>]*\ssrc="([^"]*)"/g)) assert.match(m[1], /^\.\.\/site\//);
  // the shared script and style sheet ask for nothing either
  for (const shared of ['site/site.js', 'site/site.css']) assert.ok(!/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|@import|@font-face|url\(\s*["']?(?:https?:)?\/\//.test(fs.readFileSync(path.join(ROOT, shared), 'utf8')), shared);
  const attrs = [...loads.matchAll(/\b(?:src|href|action|poster|srcset|data|formaction)\s*=\s*["']?([^"'\s>]+)/gi)].map(m => m[1]);
  assert.ok(attrs.length > 5);
  for (const a of attrs) assert.ok(!/^(?:[a-z]+:)?\/\//i.test(a) && !/^(?:https?|ftp|wss?):/i.test(a), 'absolute URL in an attribute: ' + a);
  for (const bad of [/@import/, /url\(\s*["']?(?:https?:)?\/\//i, /@font-face/, /\bfetch\s*\(/, /XMLHttpRequest/, /WebSocket/, /sendBeacon/, /EventSource/, /\bimport\s*\(/, /<iframe/i, /<img[^>]+src=["']https?:/i])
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
  FILES[4].forEach(n => need.push('../scenes/actions/' + n + '.js'));
  for (const c of CHARS) assert.ok((c.group === 'people' ? FILES[0] : FILES[1]).includes(c.id), 'no file for ' + c.id);
  assert.ok(FILES[3].includes('loaf') && FILES[3].includes('ball'), 'the give and throw buttons need the loaf and ball props');
  CHARS.forEach(c => need.push('../docs/img/characters/' + c.id + '.png'));
  for (const a of html.matchAll(/\bhref="(\.\.\/[^"#]+)/g)) need.push(a[1]);
  // the project's own files linked on GitHub are files that are here
  for (const a of html.matchAll(/\bhref="https:\/\/github\.com\/riponcm\/CharAI\/blob\/main\/([^"#?]+)/g)) need.push('../' + a[1]);
  for (const f of need) assert.ok(fs.existsSync(path.join(ROOT, 'playground', f.split('?')[0])), 'missing ' + f);
  assert.ok(fs.existsSync(path.join(ROOT, 'dist', 'char.js')));
});

test('the generated data block is current (run: npm run playground)', () => {
  assert.strictEqual(gen.render(html), html, 'playground/index.html is out of date: run npm run playground');
  assert.ok(JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).scripts.playground);
});

const NEW = CHARS.filter(c => !c.classic), OLD = CHARS.filter(c => c.classic);
test('both groups are listed: 195 in the new look, the 35 classic ones kept apart', () => {
  for (const [list, people, creatures] of [[NEW, 166, 14], [OLD, 20, 0]]) {
    assert.strictEqual(list.length, people + 15 + creatures);
    assert.strictEqual(list.filter(c => c.group === 'creatures').length, creatures);
    assert.strictEqual(list.filter(c => c.group === 'people').length, people);
    assert.strictEqual(list.filter(c => c.group === 'four').length, 10);
    assert.strictEqual(list.filter(c => c.group === 'other').length, 5);
  }
  assert.ok(NEW.every(c => !c.id.startsWith('classic-')) && OLD.every(c => c.id.startsWith('classic-')));
  assert.deepStrictEqual(CHARS.slice(0, NEW.length), NEW, 'the new look comes first');
  for (const c of CHARS) if (c.group !== 'people') assert.ok(c.acts.length >= 4, c.id + ' has buttons');
  const menu = html.match(/const fillSelect = [^\n]*/)[0];   // a group missing here would hide its characters
  for (const c of CHARS) assert.ok(menu.includes(`['${c.cat || c.group}', `), c.id + ' is in the menu');
  assert.match(html, /<summary>Classic \(v1\)<\/summary>/);
  assert.match(html, /const DEFAULT_SCRIPT = `[^`]*skin kai /);
});

test('the starters pass the checker, use the new look, with animals and an encounter', () => {
  assert.ok(STARTERS.length >= 9 && STARTERS.length <= 13, String(STARTERS.length));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'charai-playground-'));
  try {
    loadEngine(null);   // then the scenes' own actions, as the page loads them for the scripts that use them
    for (const n of FILES[4]) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'scenes', 'actions', n + '.js'), 'utf8'));
    let animals = 0, pairs = 0;
    STARTERS.forEach((s, i) => {
      assert.ok(s.name && s.script.startsWith('film '), s.name);
      assert.ok(!/^set\s/m.test(s.script), s.name + ': the playground stage is bare');
      assert.ok(!/classic-/.test(s.script), s.name + ': ready scripts use the new look');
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
let engine = null;
const compile = text => { const e = engine || (engine = loadEngine(null)); return e.CharStage.compile(e.CharScript.parse(text), e.lib); };
const errorsOf = film => film.diagnostics.filter(d => d.severity === 'error').map(d => d.line + ': ' + d.message);
const fillIn = (c, other, x) => c.replace(/\{X\}/g, x).replace(/\{O\}/g, other).replace(/\{T\}/g, other).replace(/\{N\}/g, 700).replace(/\{A\}/g, 900).replace(/\{B\}/g, 200);

test('every animal button writes a line the engine accepts', () => {
  for (const c of CHARS.filter(c => c.group !== 'people')) {
    const decl = (id, name, at, scale) => `puppet ${name} = ${id} at ${at}${scale && scale !== 1 ? ' scale=' + scale : ''}`;
    const head = ['film "t" 900s', 'stage width=1280 ground=600 scale=60', decl(c.id, 'Me', 300, c.scale), decl(c.classic ? 'classic-dog' : 'dog', 'Pal', 900, 1.4)];
    if (c.start) head.push(`0.0 Me: ${c.start}()`);
    const lines = c.acts.map(a => `+0.3 Me: ${fillIn(a[1], 'Pal', 640)}`);
    const film = compile(head.concat(lines).join('\n') + '\n');
    assert.deepStrictEqual(errorsOf(film), [], c.id);
  }
});

test('a script with a mistake reports the line and the engine\'s own message', () => {
  const film = compile('film "t" 4s\nstage width=1280 ground=600 scale=60\nactor Kai = skin classic-kai at 300\n+0.3 Kai: wallk(to=500)\n');
  const e = film.diagnostics.find(d => d.severity === 'error');
  assert.ok(e && e.line === 4 && /walk/.test(e.message), JSON.stringify(e));
});

// ---------- the video download: the parts that need no browser ----------
const VIDEO = evalBlock('/* playground:video:begin */', '/* playground:video:end */', 'VIDEO');
const fakeSamples = n => Array.from({ length: n }, (_, i) => ({ index: i, key: i % 60 === 0, data: Uint8Array.from({ length: 5 + i % 7 }, () => i & 255) }));
const readBE = (b, at, n) => { let v = 0; for (let i = 0; i < n; i++) v = v * 256 + b[at + i]; return v; };

test('the video controls are on the page: Paper is the default, the mark is on, no transparent choice', () => {
  for (const id of ['download', 'vbg', 'vmark', 'vcancel', 'vprogress', 'vstatus']) assert.ok(html.includes('id="' + id + '"'), id);
  assert.match(html, /<select id="vbg"><option value="paper">Paper<\/option><option value="dark">Dark<\/option><\/select>/);
  assert.match(html, /<input type="checkbox" id="vmark" checked>/);
  assert.deepStrictEqual(Object.keys(VIDEO.BACKGROUNDS), ['paper', 'dark']);
  assert.strictEqual(VIDEO.frameCount(12), 360);
});

test('the file is named from the film title, safely', () => {
  assert.strictEqual(VIDEO.fileName('Fresh loaf', 'mp4'), 'Fresh-loaf.mp4');
  assert.strictEqual(VIDEO.fileName('../a/b\\c: "d"?*<>|', 'webm'), 'a-b-c-d.webm');
  assert.strictEqual(VIDEO.fileName(' ... ', 'mp4'), 'charai-film.mp4');
  assert.strictEqual(VIDEO.fileName(undefined, 'mp4'), 'charai-film.mp4');
  assert.strictEqual(VIDEO.fileName('CON', 'mp4'), 'film-CON.mp4');
  assert.ok(VIDEO.fileName('x'.repeat(200), 'mp4').length <= 64);
});

function boxes(b, from, to) {
  const out = {};
  for (let at = from; at < to;) {
    const size = readBE(b, at, 4), type = String.fromCharCode(...b.subarray(at + 4, at + 8));
    assert.ok(size >= 8 && at + size <= to, 'box ' + type);
    out[type] = { at, body: at + 8, end: at + size };
    at += size;
  }
  return out;
}

test('MP4: index before the data, one entry a frame, the offset points at the first frame', () => {
  const samples = fakeSamples(90), avcC = Uint8Array.from([1, 100, 0, 31, 255, 224, 0]);
  const b = VIDEO.mp4({ width: 1280, height: 720, samples, avcC });
  const top = boxes(b, 0, b.length);
  assert.deepStrictEqual(Object.keys(top), ['ftyp', 'moov', 'mdat']);
  const moov = boxes(b, top.moov.body, top.moov.end);
  assert.strictEqual(readBE(b, moov.mvhd.body + 12, 4), 30000);
  assert.strictEqual(readBE(b, moov.mvhd.body + 16, 4), 90000, 'three seconds');
  const trak = boxes(b, moov.trak.body, moov.trak.end), mdia = boxes(b, trak.mdia.body, trak.mdia.end);
  const minf = boxes(b, mdia.minf.body, mdia.minf.end), stbl = boxes(b, minf.stbl.body, minf.stbl.end);
  assert.ok(!stbl.ctts, 'no reordering');
  assert.strictEqual(readBE(b, stbl.stsz.body + 8, 4), 90);
  samples.forEach((s, i) => assert.strictEqual(readBE(b, stbl.stsz.body + 12 + 4 * i, 4), s.data.length));
  assert.deepStrictEqual([readBE(b, stbl.stss.body + 4, 4), readBE(b, stbl.stss.body + 8, 4), readBE(b, stbl.stss.body + 12, 4)], [2, 1, 61]);
  const first = readBE(b, stbl.stco.body + 8, 4);
  assert.strictEqual(first, top.mdat.body);
  assert.deepStrictEqual([...b.subarray(first, first + 5)], [...samples[0].data]);
  assert.strictEqual(top.mdat.end - top.mdat.body, samples.reduce((n, s) => n + s.data.length, 0));
});

test('MP4: frames given out of order get composition offsets', () => {
  const samples = [0, 2, 1].map(index => ({ index, key: index === 0, data: new Uint8Array(4) }));
  const b = VIDEO.mp4({ width: 1280, height: 720, samples, avcC: new Uint8Array(7) });
  assert.ok(Buffer.from(b).includes('ctts'));
});

function elements(b, from, to) {
  const out = [], vint = (at, keep) => { let len = 1; while (!(b[at] & (0x80 >> (len - 1)))) len++; let v = keep ? b[at] : b[at] & ((0x80 >> (len - 1)) - 1); for (let i = 1; i < len; i++) v = v * 256 + b[at + i]; return [v, len]; };
  for (let at = from; at < to;) {
    const [id, a] = vint(at, true), [size, c] = vint(at + a, false);
    assert.ok(at + a + c + size <= to, 'element ' + id.toString(16));
    out.push({ id, at, body: at + a + c, end: at + a + c + size });
    at += a + c + size;
  }
  return out;
}

test('WebM: header, segment, a length, a cluster per key frame and cues that point at them', () => {
  const samples = fakeSamples(150);
  const b = VIDEO.webm({ width: 1280, height: 720, samples, codec: 'vp09.00.31.08' });
  const [head, seg] = elements(b, 0, b.length);
  assert.strictEqual(head.id, 0x1a45dfa3);
  assert.strictEqual(seg.id, 0x18538067);
  assert.strictEqual(seg.end, b.length);
  const kids = elements(b, seg.body, seg.end);
  assert.deepStrictEqual(kids.map(k => k.id), [0x1549a966, 0x1654ae6b, 0x1c53bb6b, 0x1f43b675, 0x1f43b675, 0x1f43b675]);
  const dur = elements(b, kids[0].body, kids[0].end).find(e => e.id === 0x4489);
  assert.strictEqual(Buffer.from(b).readDoubleBE(dur.body), 5000);
  const clusters = kids.slice(3);
  elements(b, kids[2].body, kids[2].end).forEach((point, i) => {
    const pos = elements(b, point.body, point.end).find(e => e.id === 0xb7);
    const at = elements(b, pos.body, pos.end).find(e => e.id === 0xf1);
    assert.strictEqual(seg.body + readBE(b, at.body, at.end - at.body), clusters[i].at);
  });
  const blocks = clusters.flatMap(c => elements(b, c.body, c.end).filter(e => e.id === 0xa3));
  assert.strictEqual(blocks.length, 150);
});

test('WebM from a recorder: the length is set in place, or added when the segment size is unknown', () => {
  const made = VIDEO.webm({ width: 1280, height: 720, samples: fakeSamples(30), codec: 'vp8' });
  const set = VIDEO.webmDuration(made, 6000);
  assert.strictEqual(set.length, made.length);
  const at = Buffer.from(set).indexOf(Buffer.from([0x44, 0x89]));
  assert.strictEqual(Buffer.from(set).readDoubleBE(at + 10), 6000);   // after the 2 byte id and the 8 byte size
  const unknown = Uint8Array.from([0x1a, 0x45, 0xdf, 0xa3, 0x80, 0x18, 0x53, 0x80, 0x67, 0x01, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff,
    0x15, 0x49, 0xa9, 0x66, 0x87, 0x2a, 0xd7, 0xb1, 0x83, 0x0f, 0x42, 0x40, 0x1f, 0x43, 0xb6, 0x75, 0x80]);
  const added = VIDEO.webmDuration(unknown, 1234);
  assert.ok(added.length > unknown.length);
  const d = Buffer.from(added).indexOf(Buffer.from([0x44, 0x89]));
  assert.ok(d > 0);
  assert.strictEqual(Buffer.from(added).readDoubleBE(d + 10), 1234);
  assert.deepStrictEqual([...added.subarray(-5)], [0x1f, 0x43, 0xb6, 0x75, 0x80]);
});
