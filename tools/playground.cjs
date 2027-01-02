// Regenerates the data block of playground/classic.html from the files themselves:
//   the roster (name, group, one line)  from the PEOPLE, ANIMALS and CLASSIC_* lists at the top of tools/characters.cjs
//   what each animal can do             from the puppet files in characters/animals/ (their states), read by the engine
//   the files the page can load         from the folders characters/modern/, characters/animals/, stories/props/, src/actions/ and stories/scenes/actions/
// The block sits between the two "playground:data" marker comments. Everything else in the page is hand written.
// Usage: node tools/playground.cjs        (also: npm run playground)
// Run it after adding or changing a character, a puppet state or an action; tests/playground.test.cjs fails when the block is stale.
const { repo, filesIn } = require('./paths.cjs');
const fs = require('node:fs'), path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const PAGE = repo('playground', 'classic.html');
const BEGIN = '/* playground:data:begin (written by tools/playground.cjs: edit that file, not this block) */';
const END = '/* playground:data:end */';

// the roster lives in tools/characters.cjs, which writes files when it is run: read its two lists as text
function roster() {
  const src = fs.readFileSync(path.join(__dirname, 'characters.cjs'), 'utf8');
  const take = name => {
    const m = src.match(new RegExp('const ' + name + ' = (\\[[\\s\\S]*?\\n\\]);'));
    if (!m) throw Error('cannot find the ' + name + ' list in tools/characters.cjs');
    return new Function('return ' + m[1])();
  };
  return { people: take('PEOPLE'), popular: take('POPULAR'), animals: take('ANIMALS'), creatures: take('CREATURES'), classicPeople: take('CLASSIC_PEOPLE'), classicAnimals: take('CLASSIC_ANIMALS') };
}

// a short name to start each animal with (the ones the docs use), people simply get their own name
const PET = { dog: 'Rex', cat: 'Mimi', tiger: 'Tig', lion: 'Leo', deer: 'Doe', zebra: 'Zuri', camel: 'Cleo', elephant: 'Tembo', bear: 'Bruno', lamb: 'Lulu', bird: 'Pip', snake: 'Sable', frog: 'Fern', monkey: 'Miko', eagle: 'Aru',
  dragon: 'Ember', babydragon: 'Spark', unicorn: 'Luna', trex: 'Tiny', panda: 'Bao', fox: 'Rusty', wolf: 'Ash', penguin: 'Pippin', capybara: 'Coco', axolotl: 'Axel', shiba: 'Mochi', orangecat: 'Biscuit', duck: 'Quill', phoenix: 'Blaze', bison: 'Boone', turkey: 'Gus' };
// how big to draw an animal on a 1280 px stage (puppet scale=); the rest is worked out from the puppet's own height
const SCALE = { snake: 1.6, eagle: 1.5, elephant: 0.85, camel: 0.8, bear: 1.1, 'classic-snake': 1.6, 'classic-eagle': 1.5, 'classic-elephant': 0.8, 'classic-camel': 0.7, 'classic-bear': 0.7 };
// an animal's first state is not always one you can see (the bear starts lurking in the dark): say which line to write first
const START = { 'classic-bear': 'stand' };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const cap = s => s[0].toUpperCase() + s.slice(1);
const shorten = s => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > 100 ? s.slice(0, 97).replace(/[ ,;:(]+\S*$/, '') + '...' : s; };

// How far a moving state should go in one click, in stage px: about two seconds of its own speed
function distOf(d) {
  if (d.step && d.stepLength && d.stepLength < 1e5) return clamp(Math.round(d.stepLength * 4 / 10) * 10, 120, 300);   // hops and crawls
  if (d.step) return 320;   // one long leap
  return clamp(Math.round((d.speed || 150) * 2.2 / 10) * 10, 180, 640);
}

// Buttons for one animal: [label, call, kind, doc, distance]. Kinds (the page fills the {tokens}):
//   m  moves: {X} is a place to go to, {B} a place behind (walking backwards)          p  plain          t  aims at {T}: the other character, or a place ahead
//   o  needs the other character, {O} is its name, {A} a place away from it              c  chase: the other animal runs away as this one chases
function actsFor(name, pup, skip) {
  const out = [], st = pup.states;
  const add = (label, call, kind, doc, dist) => out.push(dist ? [label, call, kind, shorten(doc), dist] : [label, call, kind, shorten(doc)]);
  for (const [s, d] of Object.entries(st)) {
    if (skip.includes(s)) continue;
    const doc = d.doc || '';
    if (s === 'chase') { add('chase {O}', 'chase({O}, for=2.6, close=-100)', 'c', doc); continue; }
    if (s === 'flee') { add('flee from {O}', 'flee(from={O}, to={A})', 'o', doc, 520); continue; }
    if (s === 'look') { add('look up', 'look(at=up)', 'p', doc); add('look at {O}', 'look(at={O})', 'o', doc); continue; }
    if (s === 'strike' || s === 'tongue' || s === 'reach') { add(s, s + '(at={T})', 't', doc); continue; }
    if (s === 'pounce') { add(s, 'pounce(to={T})', 't', doc); continue; }
    if (s === 'sit' && d.args && 'wag' in d.args) { add('sit', 'sit()', 'p', doc); add('sit, wagging', 'sit(wag=1)', 'p', doc); continue; }
    if (s === 'fly' && d.args && 'height' in d.args) { add(s, 'fly(to={X}, height=200)', 'm', doc, distOf(d)); continue; }
    if (s === 'charge') { add(s, 'charge(to={X})', 'm', doc, distOf(d)); add('charge, swinging', 'charge(to={X}, swing=1)', 'm', doc, distOf(d)); continue; }
    if (s === 'walk' && d.args && 'legs' in d.args) { add(s, 'walk(to={X})', 'm', doc, distOf(d)); add('walk upright', 'walk(to={X}, legs=2)', 'm', doc, distOf(d)); continue; }
    if (s === 'back') { add('back up', 'back(to={B})', 'm', doc, distOf(d)); continue; }
    if (d.travel) { add(s, s + '(to={X})', 'm', doc, distOf(d)); continue; }
    add(s, s + '()', 'p', doc);
  }
  add('turn', 'turn()', 'p', 'turn round to face the other way');
  // moving states first, then the rest in the order the puppet lists them
  return out.filter(a => a[2] === 'm').concat(out.filter(a => a[2] !== 'm'));
}

function data() {
  const { loadEngine } = require('./check.cjs');
  const eng = loadEngine(null);
  if (eng.errors.length) throw Error('library failed to load: ' + JSON.stringify(eng.errors));
  const R = roster(), chars = [];
  const base = id => id.replace('classic-', '');
  const person = (id, desc, classic) => chars.push(Object.assign({ id, group: 'people', pet: cap(base(id)), desc }, classic ? { classic: 1 } : {}));
  const animal = ([id, group, desc, , skip, title], classic) => {
    const pup = eng.lib.puppets[id];
    if (!pup) throw Error('no puppet ' + id);
    const scale = SCALE[id] || clamp(Math.round(220 / pup.height * 10) / 10, 0.7, 4);
    const c = { id, group, pet: PET[base(id)] || cap(base(id)), desc, scale, acts: actsFor(id, pup, skip) };
    if (title) c.title = title;
    if (START[id]) c.start = START[id];
    if (classic) c.classic = 1;
    chars.push(c);
  };
  for (const [id, desc] of R.people) person(id, desc);
  for (const [id, cat, title, desc] of R.popular) chars.push({ id, group: 'people', cat, title, pet: cap(id), desc });
  for (const a of [...R.animals, ...R.creatures]) animal(a);
  for (const [id, desc] of R.classicPeople) person(id, desc, true);
  for (const a of R.classicAnimals) animal(a, true);
  const ls = (dir, strip) => filesIn(dir).filter(f => f.endsWith('.js')).map(f => f.replace(/[.]js$/, '')).sort();
  return { chars, skins: ls('skins'), puppets: ls('extras/puppets'), props: ls('extras/props'), actions: ls('actions'), sceneActions: ls('stories/scenes/actions') };
}

// ASCII only, and nothing that could close the script element
const js = v => JSON.stringify(v).replace(/</g, '\\u003c').replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
function block() {
  const d = data();
  const L = [BEGIN];
  L.push('const SKIN_FILES = ' + js(d.skins) + ';');
  L.push('const PUPPET_FILES = ' + js(d.puppets) + ';');
  L.push('const PROP_FILES = ' + js(d.props) + ';');
  L.push('const ACTION_FILES = ' + js(d.actions) + ';');
  L.push('const SCENE_ACTION_FILES = ' + js(d.sceneActions) + ';');
  L.push('// id, group (people, four = four-legged, other, creatures), cat (the popular people: their group in the list), title (shown instead of the id), a name to start with, one line, puppet scale, first line to write, classic (v1), buttons [label, call, kind, doc, distance]');
  L.push('const CHARS = [');
  d.chars.forEach((c, i) => L.push('  ' + js(c) + (i < d.chars.length - 1 ? ',' : '')));
  L.push('];');
  L.push(END);
  return L.join('\n');
}

// the page with its data block replaced (line endings of the page are kept)
function render(html) {
  const crlf = html.includes('\r\n'), text = html.replace(/\r\n/g, '\n');
  const i = text.indexOf(BEGIN), j = text.indexOf(END);
  if (i < 0 || j < 0) throw Error('playground/classic.html has no playground:data markers');
  const out = text.slice(0, i) + block() + text.slice(j + END.length);
  return crlf ? out.replace(/\n/g, '\r\n') : out;
}

module.exports = { block, render, data, BEGIN, END, PAGE };

if (require.main === module) {
  const html = fs.readFileSync(PAGE, 'utf8'), out = render(html);
  if (out !== html) fs.writeFileSync(PAGE, out);
  const d = data();
  console.log(`playground/classic.html data block ${out !== html ? 'updated' : 'already current'}: ${d.chars.length} characters, ${d.skins.length} skins, ${d.puppets.length} puppets, ${d.props.length} props, ${d.actions.length} actions`);
}
