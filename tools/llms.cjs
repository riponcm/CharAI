// Regenerates llms.txt (index) and llms-full.txt (documents concatenated) from the repository.
// Usage: node tools/llms.cjs
const { repo, filesIn } = require('./paths.cjs');
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..');
const B = 'https://github.com/riponcm/CharAI/blob/main/';
const exists = p => fs.existsSync(repo(p));
const read = p => fs.readFileSync(repo(p), 'utf8').replace(/\r\n/g, '\n').trim();
const pkg = JSON.parse(read('package.json'));

const summary = 'CharAI is an open-source (engine Apache 2.0, characters CC BY 4.0) 2D character animation engine and agent skill. An AI agent, or a person, writes a person or an animal as a small data file and directs it with a short `.char` script; the engine supplies skeleton, motion, physics, moods, lip sync and speech, two-character contact and props. 336 characters in four styles that can play in one film: 45 cartoon people and 5 cartoon animals (the style new work goes into), 204 modern people, 16 painted people, 20 classic people and 46 more animals and creatures, and 206 short ready scenes. Scripts can use actor { }, action { } and scene { } blocks, feelings, camera moves, cars, fire and smoke (docs/CARTOON.md). Characters only (the host supplies scenery); people turn between side, three-quarter, front and back; no runtime dependencies, one script file: `dist/char-all.js` for every style, or `dist/char.js`. Exports MP4, transparent WebM and ProRes, PNG sequence and animated SVG. Version ' + pkg.version + '.';

const sections = [
  ['The skill', [
    ['docs/GETTING-STARTED.md', 'Step by step: use it as a Claude Code skill, use the engine yourself, or put characters in your own page.'],
    ['SKILL.md', 'Start here: the whole way from an idea to a film, which page to read for which job, and how to draw what is missing.'],
    ['README.md', 'What CharAI is, the .char script, install as an agent skill, FAQ.'],
    ['AGENTS.md', 'Rules and commands for coding agents working in this repository.'],
    ['CONTRIBUTING.md', 'How to contribute: characters, backgrounds, objects, stories, fixes, documents, hosts; the rules.'],
  ]],
  ['Documents', [
    ['docs/SCRIPT.md', 'The whole script language on one page: actors, actions, scenes, feelings, camera, cars, fire, with a complete film to copy.'],
    ['docs/FILM-CRAFT.md', 'How to make a good film with it: story, distances, acting, camera, light, and what to look for in the pictures.'],
    ['docs/DRAW-A-PERSON.md', 'Draw a new person: from a sentence to a file, every part explained, check it and look at the character sheet.'],
    ['docs/DRAW-SCENERY.md', 'Draw a background or an object in a few lines of text: layers, sky, hills, water, trees, lamps, own shapes, the style, and how to share it.'],
    ['docs/other-styles/FIRST-SCRIPT.md', 'The first script language: Modern and Classic people, wild animals, hugs and handshakes, transparent video.'],
    ['docs/other-styles/SCENES.md', '206 ready scripts, 5 seconds or less each, in scenes/: copy the nearest one and change it.'],
    ['docs/CHARACTERS.md', 'Character library: 204 people and 31 animals and creatures free to reuse and customise.'],
    ['docs/other-styles/CLASSIC.md', 'The classic (v1) characters, used as classic-<name>.'],
    ['docs/other-styles/PEOPLE.md', 'Make a new-look person: one data file of sizes, colours and clothes by name.'],
    ['docs/CARTOON.md', 'The cartoon style: 45 people and 5 animals with big expressions, a short script language, the new body that turns all the way round, crowds, and how to write a new person.'],
    ['docs/other-styles/PAINTED.md', 'Painted people: a second style with natural proportions. Use the 16 ready people or write a new one as a small JSON file.'],
    ['docs/other-styles/STICK.md', 'Make a stick figure: the same bones and actions, drawn with simple lines.'],
    ['docs/other-styles/ANIMALS-V2.md', 'Make a new-look animal: copy the nearest file, change numbers and colours.'],
    ['docs/other-styles/CHARACTER.md', 'Classic format: draw a character as one skin file of numbers plus a few SVG paths.'],
    ['docs/other-styles/RIG.md', 'The classic skin contract: every field and default.'],
    ['docs/other-styles/AUTHORING.md', 'Write a film as a .char script: actors, actions, camera, captions.'],
    ['docs/other-styles/ACTIONS.md', 'Action catalogue, moods, and how to write a new action.'],
    ['docs/other-styles/SPEECH.md', 'Faces, expressions, speech and lip sync.'],
    ['docs/other-styles/cases/README.md', 'Motion library: 30 clips (walks, hands, talking, 18 animals), each with a recipe and the complete script to copy and adapt.'],
    ['docs/other-styles/ANIMALS.md', 'Four-legged puppets: dog, cat, tiger, deer, lion, zebra, camel; states, gaits from speed, arguments and how to add a new animal.'],
    ['docs/other-styles/ANIMALS-OTHER.md', 'Snake and frog: legless and leaping bodies, states, arguments and body numbers.'],
    ['docs/other-styles/ANIMALS-MORE.md', 'Elephant, monkey and eagle: states, arguments and body numbers.'],
    ['docs/other-styles/PAIRS.md', 'Two-character actions: hug, handshake, shove, hand over.'],
    ['docs/other-styles/PROPS.md', 'Props: pick up, carry, throw, sit on, lean on.'],
    ['docs/HOSTS.md', 'Use CharAI from a web page, <char-stage>, HyperFrames, Remotion, GSAP; video and SVG export.'],
    ['docs/other-styles/VOICE-WINDOWS.md', 'Make a voice track with the built-in Windows voices.'],
  ]],
  ['Evidence and limits', [
    ['docs/COMPARISON.md', 'With and without CharAI: measured costs side by side, when to use it and when not.'],
    ['docs/EVIDENCE.md', 'Measured token and time costs, including a comparison CharAI lost.'],
    ['docs/KNOWN-ISSUES.md', 'What is missing, wrong or untested in this release.'],
  ]],
];
const ex = [];
if (exists('examples')) for (const f of filesIn('examples').sort()) {
  const isChar = f.endsWith('.char'), isHost = ['host.html', 'page.html', 'timeline.html'].includes(f);
  if (!isChar && !isHost && f !== 'README.md') continue;      // generated <name>.html pages are not listed
  let d = f === 'README.md' ? 'Index of the examples and a one-page tour of the .char language.' : 'Host page example (plain HTML).';
  if (isChar) {
    const first = fs.readFileSync(repo('examples', f), 'utf8').split('\n')[0].replace(/^#\s*/, '').replace(/^\S+\.char\s*-\s*/, '').trim();
    d = 'Single-file .char example: ' + (first || 'a short film') + (/[.!?]$/.test(first) ? '' : '.');
  }
  ex.push(['stories/examples/' + f, d]);
}
if (ex.length) sections.push(['Examples', ex]);
const caseNotes = exists('docs/other-styles/cases') ? filesIn('docs/other-styles/cases').filter(f => f.endsWith('.md') && f !== 'README.md').sort() : [];
const caseTitle = f => read('docs/other-styles/cases/' + f).split('\n')[0].replace(/^#\s*Case( \(bonus\))?:\s*/, '');
if (caseNotes.length) sections.push(['Motion cases', caseNotes.map(f => ['docs/other-styles/cases/' + f, 'Motion case: ' + caseTitle(f) + '. Recipe, the complete .char script and how to adapt it.'])]);
// web pages: the title and description each page gives itself
const WEB = 'https://charai.dev/', un = t => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const web = f => { const h = read(f), t = un(h.match(/<title>([^<]*)/)[1]).replace(/ \| CharAI( guide)?$/, ''), d = un(h.match(/name="description" content="([^"]*)/)[1]); return [f, d, t, WEB + f.replace(/(^|\/)index\.html$/, '$1')]; };
const pagesIn = d => exists(d) ? filesIn(d).filter(f => f.endsWith('.html')).sort((x, y) => (y === 'index.html') - (x === 'index.html') || x.localeCompare(y)).map(f => web(d + '/' + f)) : [];
sections.push(['Website', ['index.html', 'playground/index.html', 'cartoon/index.html', 'painted/index.html', 'gallery/characters.html', 'gallery/scenes.html'].map(web)]);
sections.push(['Website: guide', pagesIn('guide')]);
sections.push(['Website: films', pagesIn('watch')]);
sections.push(['Optional', ['gallery/index.html', 'gallery/classic.html', 'gallery/classic-characters.html', 'gallery/cases.html'].map(web)]);

let idx = '# CharAI\n\n> ' + summary + '\n\n';
const full = [];
for (const [title, items] of sections) {
  idx += '## ' + title + '\n\n';
  for (const [p, d, name, link] of items) if (exists(p)) idx += '- [' + (name || p) + '](' + (link || B + p) + '): ' + d + '\n';
  idx += '\n';
}
fs.writeFileSync(repo('llms.txt'), idx.trim() + '\n');

const order = ['README.md', 'docs/GETTING-STARTED.md', 'SKILL.md', 'docs/SCRIPT.md', 'docs/FILM-CRAFT.md', 'docs/DRAW-A-PERSON.md', 'docs/DRAW-SCENERY.md', 'CONTRIBUTING.md', 'AGENTS.md', 'docs/other-styles/FIRST-SCRIPT.md', 'docs/other-styles/SCENES.md', 'docs/other-styles/PEOPLE.md', 'docs/CARTOON.md', 'docs/other-styles/PAINTED.md', 'docs/other-styles/ANIMALS-V2.md', 'docs/other-styles/CHARACTER.md', 'docs/other-styles/RIG.md', 'docs/other-styles/AUTHORING.md', 'docs/other-styles/ACTIONS.md',
  'docs/other-styles/SPEECH.md', 'docs/other-styles/cases/README.md', 'docs/other-styles/ANIMALS.md', 'docs/other-styles/ANIMALS-OTHER.md', 'docs/other-styles/ANIMALS-MORE.md', 'docs/other-styles/PAIRS.md', 'docs/other-styles/PROPS.md', 'docs/HOSTS.md', 'docs/other-styles/VOICE-WINDOWS.md', 'docs/COMPARISON.md', 'docs/EVIDENCE.md', 'docs/KNOWN-ISSUES.md', 'stories/examples/README.md', 'stories/examples/hello.char']
  .filter(exists);
for (const f of caseNotes) order.push('docs/other-styles/cases/' + f);
let out = '# CharAI: full documentation\n\n> ' + summary + '\n\nGenerated by `node tools/llms.cjs`. Files in reading order; each begins with a separator line.\n';
for (const p of order) out += '\n\n========================================\nFILE: ' + p + '\nURL: ' + B + p + '\n========================================\n\n' + read(p) + '\n';
fs.writeFileSync(repo('llms-full.txt'), out);
console.log('wrote llms.txt and llms-full.txt (' + order.length + ' files)');
