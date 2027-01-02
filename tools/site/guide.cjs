// The guide: the project's Markdown docs as web pages, plus two hand-written pages (the hub and Claude Code).
//   build()                  -> [{ file, html }] for tools/site.cjs
//   pageOf('docs/other-styles/PEOPLE.md') -> 'guide/make-a-person.html', or null
const { repo, address } = require('../paths.cjs');
const fs = require('node:fs'), path = require('node:path');
const { root, SITE, GH, esc, url, page, charHtml, code } = require('./shell.cjs');
const { convert } = require('./md.cjs');

// The article pages, in reading order. nav = the name in menus. src = the file the text comes from.
const PAGES = [
  { slug: 'claude-code', group: 'Start', nav: 'Use it with Claude Code', about: 'Install the skill, ask for a character or a film, and change it afterwards.',
    h1: 'How to animate 2D characters with Claude Code', title: '2D animation with Claude Code | CharAI guide',
    desc: 'Install CharAI as a Claude Code skill, ask for a character or a film, change one line, keep the character for later, and fix a step that fails.',
    lead: 'CharAI is an open-source 2D character animation engine and a skill for Claude Code. You ask for a character or a film, and the agent writes the files, checks them, looks at the picture and fixes what is wrong.' },
  { slug: 'getting-started', group: 'Start', nav: 'Get started', src: 'docs/GETTING-STARTED.md', about: 'Three paths from nothing to something you can see: the skill, the engine, your own page.',
    h1: 'Get started with CharAI', title: 'Get started with 2D animation | CharAI guide',
    desc: 'Three ways to start with CharAI: use the skill in Claude Code, run the engine yourself, or put characters in your own page, with each command.',
    lead: 'This page shows how to install CharAI and make a first result. There are three paths: the Claude Code skill, the engine on its own, and characters in your own page or tool.' },
  { slug: 'write-a-script', group: 'Direct', nav: 'Write a script', src: 'docs/SCRIPT.md', about: 'The whole script language on one page: who, what, when, camera, cars and fire.',
    h1: 'Write a script', title: 'Write a 2D animation script | CharAI guide',
    desc: 'The CharAI script language on one page: actors, actions, scenes, feelings, camera, cars and fire, with a complete short film to copy and change.',
    lead: 'A CharAI film is a short text file that says who is there, what they do and when. This page shows the whole language with one complete film, and how to check it and make a video.' },
  { slug: 'make-a-good-film', group: 'Direct', nav: 'Make a good film', src: 'docs/FILM-CRAFT.md', about: 'From an idea to a film people feel: story, distances, acting, camera, light.',
    h1: 'Make a good film', title: 'How to direct a 2D cartoon | CharAI guide',
    desc: 'How to turn an idea into a good 2D cartoon: one clear story, where people stand, acting, camera moves, light, and what to look for in the pictures.',
    lead: 'The script language says what happens, and this page shows how to make it good. It goes from an idea to a finished film, with numbers you can copy and a list of faults we see often.' },
  { slug: 'char-script', group: 'Direct', nav: 'The first script language', src: 'docs/other-styles/AUTHORING.md', about: 'Every line of a script: actors, timing, actions, camera and captions.',
    h1: 'Write a .char script', title: 'Animation script syntax (.char) | CharAI guide',
    desc: 'How to write a .char animation script: header lines, timing, actor and animal calls, camera moves, captions, sets and the commands that check it.',
    lead: 'A .char script is a text file that says who is in a film, what they do and when. This page gives its grammar, every actor, puppet and camera call, and the commands that check and render it.' },
  { slug: 'actions', group: 'Direct', nav: 'Actions and moods', src: 'docs/other-styles/ACTIONS.md', about: 'The action catalogue, moods, walking styles, and how to write a new action.',
    h1: 'Actions and moods', title: 'Character actions and moods | CharAI guide',
    desc: 'The list of CharAI character actions, moods and walking styles, and how to write a new action as a few key poses that fit every body shape.',
    lead: 'An action is a small file of key poses that works on every body, so one bow fits a toddler and a tall man. This page lists the actions and moods and shows how to write a new one.' },
  { slug: 'talking', group: 'Direct', nav: 'Talking and lip sync', src: 'docs/other-styles/SPEECH.md', about: 'One line makes a character speak, with mouth shapes, gestures and listeners.',
    h1: 'Talking and lip sync', title: 'Lip sync for 2D characters | CharAI guide',
    desc: 'Make a 2D character talk with one script line: moods on the face, gesture styles, listeners, timing from text or audio tracks, and nine mouth shapes.',
    lead: 'A character speaks from one script line, say("text"), with mouth shapes worked out from the text or from timings you give. CharAI draws pictures only, and sound is added when you render.' },
  { slug: 'two-characters', group: 'Direct', nav: 'Two characters', src: 'docs/other-styles/PAIRS.md', about: 'Hugs, handshakes, handovers and other actions that one line drives for both.',
    h1: 'Two characters acting together', title: 'Animate hugs and handshakes | CharAI guide',
    desc: 'How one script line drives two characters: hug, handshake, high five, give and throw, how hands find the partner, and how long each action takes.',
    lead: 'One script line can drive two characters, such as Kai: hug(with=Tot). This page explains how they walk up, touch and adjust to different sizes, and how to write a new paired action.' },
  { slug: 'props', group: 'Direct', nav: 'Props', src: 'docs/other-styles/PROPS.md', about: 'Boxes, chairs, doors and balls, and how characters hold and use them.',
    h1: 'Props', title: 'Objects characters can hold | CharAI guide',
    desc: 'How props work in CharAI: draw an object once, then pick it up, carry it, sit on it, knock on it, hand it over or throw it from a script line.',
    lead: 'A prop is an object in one file that characters can pick up, carry, sit on, knock on, hand over or throw. This page gives the fields of that file and the script lines that use it.' },
  { slug: 'long-films', group: 'Direct', nav: 'Long films', src: 'docs/other-styles/FIRST-SCRIPT.md', about: 'Keep the same character through many short scenes and join them.',
    h1: 'One character through a long film', title: 'Keep one character across scenes | CharAI guide',
    desc: 'Keep the same cartoon character through a long video: write short scenes and join them with ffmpeg, or use one script with camera cuts.',
    lead: 'To keep one character through a long film, keep one character file and write the film as many short scenes. This page shows two ways to do it, both tried.' },
  { slug: 'draw-a-person', group: 'Draw', nav: 'Draw a person', src: 'docs/DRAW-A-PERSON.md', about: 'Copy one small file, change a few words, and look at the character sheet.',
    h1: 'Draw a new person', title: 'Draw your own 2D character | CharAI guide',
    desc: 'Make your own 2D cartoon character from one small text file: body, face, hair, clothes and walk, with a checker and a character sheet from every side.',
    lead: 'A person in CharAI is one small text file, and the engine draws every pose and side from it. This page shows the file to copy, every part you can change, and how to look at the result.' },
  { slug: 'draw-a-background', group: 'Draw', nav: 'Draw a background', src: 'docs/DRAW-SCENERY.md', about: 'A place or an object in a few lines of text, with depth and evening light.',
    h1: 'Draw a background or an object', title: 'Draw a 2D cartoon background in code | CharAI guide',
    desc: 'Draw your own 2D cartoon background or object with a few lines of text: sky, layers, hills, water, trees, lamps and own shapes, with a complete example.',
    lead: 'A background in CharAI is a few lines of text in the script, and so is an object such as a boat or a postbox. This page has a complete example, every word, the rules of our style, and how to share what you drew.' },
  { slug: 'make-a-person', group: 'Draw', nav: 'Modern people', src: 'docs/other-styles/PEOPLE.md', about: 'One small data file: sizes, face, hair and clothes by name.',
    h1: 'Make a new person', title: 'Make a 2D cartoon character | CharAI guide',
    desc: 'Design a 2D cartoon person in one small file: body sizes, face, hair, hats, clothes, shoes and colours, then check the file and look at the picture.',
    lead: 'A person in CharAI is one small data file that names sizes, colours, face, hair and clothes. This page shows every field and how to check the result; the engine draws and moves the body.' },
  { slug: 'cartoon-style', group: 'Draw', nav: 'The cartoon style', src: 'docs/CARTOON.md', about: 'Big expressions, lively hands, planned footsteps, and 50 ready characters.',
    h1: 'The cartoon style', title: 'Make a 2D cartoon with AI and code | CharAI guide',
    desc: 'Make a 2D cartoon from a short script: 50 ready characters, ten walks, over fifty actions and many faces, plus how to draw your own person and render a video.',
    lead: 'The cartoon style is a drawing style in CharAI with expressive faces, clean outlines and lively hands. This page shows how to write a scene, how to describe a new person, and what is not possible yet.' },
  { slug: 'painted-people', group: 'Draw', nav: 'Painted people', src: 'docs/other-styles/PAINTED.md', about: 'Natural proportions and painted light, from one small text file.',
    h1: 'Painted people', title: 'Natural 2D people for animation | CharAI guide',
    desc: 'Use the painted CharAI people in a film, or draw your own: a small text file for body, face, hair and clothes, a checker, and commands for pictures and video.',
    lead: 'Painted people are another drawing style in CharAI, with natural proportions and painted light. This page shows how to put them in a film, how to describe a new person, and what they cannot do yet.' },
  { slug: 'make-a-stick-figure', group: 'Draw', nav: 'Make a stick figure', src: 'docs/other-styles/STICK.md', about: 'Line, solid or big-eyed cartoon figures with the same actions.',
    h1: 'Make a stick figure', title: 'Make a stick figure animation | CharAI guide',
    desc: 'Make an animated stick figure in one small file: classic line, solid black or big-eyed cartoon, with hair, hats, clothes and every CharAI action.',
    lead: 'A stick figure in CharAI is a normal person drawn with simple lines, so it can already walk, run, gesture and hug. This page shows the four looks and every part you can choose.' },
  { slug: 'make-an-animal', group: 'Draw', nav: 'Make an animal', src: 'docs/other-styles/ANIMALS-V2.md', about: 'Copy the nearest animal, change its numbers and colours, then look.',
    h1: 'Make a new animal', title: 'Make a 2D cartoon animal | CharAI guide',
    desc: 'Make a new cartoon animal by copying the nearest one and changing sizes, colours and head shape, with every field and the faults you may see.',
    lead: 'An animal in CharAI is one small data file that sets sizes, colours and a face, while the engine already knows how it moves. This page shows which animal to copy, what each field does and how to check it.' },
  { slug: 'your-own-page', group: 'Use it elsewhere', nav: 'Your own page or video', src: 'docs/HOSTS.md', about: 'A web component, a seekable clock, and transparent video or SVG exports.',
    h1: 'Put characters in your own page or video', title: 'Embed 2D animation in a page | CharAI guide',
    desc: 'Put CharAI characters in a web page or video tool: a web component, a seekable clock, transparent WebM and ProRes, PNG frames and animated SVG.',
    lead: 'CharAI draws characters on a transparent layer, and your page or video tool supplies the scenery. This page covers the web component, seeking by time, transparent video and animated SVG.' },
  { slug: 'evidence', group: 'Facts', nav: 'What it costs', src: 'docs/EVIDENCE.md', about: 'Token and time measurements, including the test CharAI lost.',
    h1: 'What it costs, measured', title: 'AI animation token cost | CharAI guide',
    desc: 'Measured token and time figures for making characters, actions and films with CharAI, how each was measured, and the test where CharAI lost.',
    lead: 'This page reports what it cost, in tokens and time, to make characters, actions and films with CharAI, including where CharAI lost. Each case was run once.' },
  { slug: 'comparison', group: 'Facts', nav: 'With and without CharAI', src: 'docs/COMPARISON.md', about: 'CharAI beside an agent that hand-codes each film.',
    h1: 'With and without CharAI', title: 'CharAI vs hand-coded animation | CharAI guide',
    desc: 'CharAI compared with an AI agent that hand-codes each animation: tokens, time, code size and looks, and when you should and should not use it.',
    lead: 'This page compares CharAI with an AI agent that hand-codes each film, using measured figures. It also says when to use CharAI and when not to.' },
  { slug: 'known-issues', group: 'Facts', nav: 'Known issues', src: 'docs/KNOWN-ISSUES.md', about: 'What is wrong, missing or untested today.',
    h1: 'Known issues', title: 'Known issues and limits | CharAI guide',
    desc: 'What is wrong, missing or untested in CharAI: views and actions not built, drawing faults in people and animals, speech limits and untested hosts.',
    lead: 'This page lists what is known to be wrong, missing or untested in CharAI. Read it before you plan a film around something unusual.' },
].map(p => ({ ...p, file: `guide/${p.slug}.html` }));

// long-films shows one section of FIRST-SCRIPT.md, so that guide as a whole stays a GitHub link.
const BY_SRC = new Map(PAGES.filter(p => p.src && p.src !== 'docs/other-styles/FIRST-SCRIPT.md').map(p => [p.src, p.file]));
const pageOf = f => BY_SRC.get(path.posix.normalize(String(f))) || null;

const read = f => fs.readFileSync(repo(f), 'utf8').replace(/\r\n/g, '\n');
const exists = f => fs.existsSync(repo(f));

// Markdown from `src`, as it must read on a page inside guide/.
function markdown(text, src) {
  const at = f => path.posix.normalize(path.posix.join(path.posix.dirname(src), f));
  const web = f => { const g = pageOf(f); return g && g.slice('guide/'.length); };
  const link = href => {
    if (href.startsWith('#')) return href;
    if (href.startsWith(SITE)) return '../' + href.slice(SITE.length);
    if (/^[a-z][a-z+.-]*:/i.test(href)) return href;
    const [f, hash] = href.split('#'), file = at(f), tail = hash ? '#' + hash : '';
    if (web(file)) return web(file) + tail;
    const dir = exists(file) && fs.statSync(repo(file)).isDirectory();
    return `${GH}/${dir ? 'tree' : 'blob'}/main/${file.replace(/\/$/, '')}${tail}`;
  };
  return convert(text, {
    link,
    image: s => /^https?:/.test(s) ? s : '../' + address(at(s)),
    // `docs/other-styles/PAIRS.md` written as code is a way to that page too
    codeLink: c => /^docs\/[\w\/-]+\.md$/.test(c) && c !== src ? web(c) : null,
  });
}

const CSS = `
.g-wrap{padding:20px 0 0;min-width:0}
.g-art{min-width:0;max-width:760px;margin:0 auto}
.g-art h1{font-size:clamp(2rem,4.2vw,2.7rem)}
.s-prose{line-height:1.65;overflow-wrap:break-word}
.s-prose h2{font-size:clamp(1.45rem,2.6vw,1.75rem);margin:2.2em 0 .6em}
.s-prose h3{font-size:1.2rem;margin:1.8em 0 .5em}
.s-prose h4{font-size:1.02rem;margin:1.6em 0 .4em}
.s-prose p,.s-prose ul,.s-prose ol{margin:0 0 1.1em}
.s-prose ul,.s-prose ol{padding-left:1.4em}
.s-prose li{margin:0 0 .4em}
.s-prose li>ul,.s-prose li>ol{margin:.4em 0 0}
.s-prose li>.s-code{margin:.5em 0 .8em}
.s-prose :not(pre)>code{background:var(--raised);border-radius:5px;padding:.1em .34em;font-size:.88em}
.s-prose .s-code pre{padding-top:48px}
.s-prose .g-say pre{white-space:pre-wrap;font:400 1rem/1.55 var(--sans)}
.s-prose .g-say pre code{font-family:inherit}
.s-prose pre code{overflow-wrap:normal}
.s-prose img:not(.s-media){display:block;height:auto;border-radius:10px;margin:0 0 1.2em}
.s-prose blockquote{margin:0 0 1.2em;padding:0 0 0 16px;border-left:3px solid var(--edge);color:var(--second)}
.s-prose .s-table{margin:0 0 1.4em}
.s-prose td{overflow-wrap:normal}
.s-prose td:last-child,.s-prose th:last-child{padding-right:0}
.s-prose td code{white-space:nowrap}
.g-fig{margin:0 0 1.4em}.g-fig figcaption{color:var(--second);font-size:.95rem;margin:8px 0 0}
.g-side,.g-toc{display:none;font-size:.95rem;line-height:1.4}
.g-side ul,.g-toc ul,.g-all ul{list-style:none;margin:0 0 16px;padding:0}
.g-group{margin:0 0 4px;font-weight:600}
.g-side a,.g-toc a,.g-all a{display:block;padding:5px 10px;border-radius:8px;color:var(--second);text-decoration:none;overflow-wrap:anywhere}
.g-side a:hover,.g-toc a:hover,.g-all a:hover{color:var(--ink);background:var(--raised)}
.g-side a[aria-current],.g-all a[aria-current]{color:var(--ink);font-weight:500;background:var(--raised);box-shadow:inset 3px 0 0 var(--accent);border-radius:0 8px 8px 0}
.g-toc a{padding:4px 0}.g-toc a:hover{background:none;text-decoration:underline}
.g-toc code{font-size:.9em}
.g-all{border:1px solid var(--line);border-radius:12px;background:var(--card);margin:0 0 24px}
.g-all summary{cursor:pointer;font-weight:500;padding:12px 16px}
.g-all nav{padding:4px 12px 0}
.g-all a{padding:9px 10px}
.g-next{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;margin:56px 0 0;padding:20px 0 0;border-top:1px solid var(--line)}
.g-next a{display:block;text-decoration:none;max-width:48%}
.g-next span{display:block;color:var(--second);font-size:.9rem}
.g-next .n{margin-left:auto;text-align:right}
.g-edit{font-size:.92rem;margin:24px 0 0}
.g-edit a{color:var(--second)}
@media (min-width:1001px){
  .g-wrap{display:grid;grid-template-columns:200px minmax(0,1fr) 172px;gap:28px;align-items:start}
  .g-all{display:none}
  .g-side,.g-toc{display:block;position:sticky;top:calc(var(--top) + 20px);max-height:calc(100vh - var(--top) - 40px);overflow:auto;padding:4px}
  .g-art{width:100%}
}`;

const GROUPS = [...new Set(PAGES.map(p => p.group))];
const menu = current => GROUPS.map(g => `<p class="g-group">${g}</p>
<ul>${PAGES.filter(p => p.group === g).map(p => `<li><a href="${p.slug}.html"${p === current ? ' aria-current="page"' : ''}>${esc(p.nav)}</a></li>`).join('')}</ul>`).join('\n');

function article(p, body, headings) {
  const i = PAGES.indexOf(p), prev = PAGES[i - 1], next = PAGES[i + 1];
  const h2 = headings.filter(h => h.level === 2);
  const source = p.src || 'tools/site/guide.cjs';
  const ld = { '@context': 'https://schema.org', '@type': 'TechArticle', headline: p.h1, description: p.desc, url: url(p.file), inLanguage: 'en', isPartOf: { '@id': SITE + '#site' }, about: { '@id': SITE + '#software' } };
  return {
    file: p.file,
    html: page({
      file: p.file, title: p.title, desc: p.desc, type: 'article', active: 'guide', css: CSS, ld: [ld], crumbs: [['Guide', 'guide/'], [p.nav]],
      body: `<div class="g-wrap">
<aside class="g-side"><nav aria-label="Guide pages">
${menu(p)}
</nav></aside>
<article class="g-art s-prose">
<details class="g-all"><summary>All guide pages</summary><nav aria-label="All guide pages">
${menu(p)}
</nav></details>
<h1>${esc(p.h1)}</h1>
<p class="s-lead">${esc(p.lead)}</p>
${body}
<nav class="g-next" aria-label="Previous and next">
<a href="${prev ? prev.slug + '.html' : 'index.html'}"><span>Previous</span>${esc(prev ? prev.nav : 'Guide')}</a>${next ? `\n<a class="n" href="${next.slug}.html"><span>Next</span>${esc(next.nav)}</a>` : ''}
</nav>
<p class="g-edit"><a href="${GH}/edit/main/${source}">Edit this page on GitHub</a></p>
</article>
<aside class="g-toc">${h2.length > 1 ? `<nav aria-label="On this page"><p class="g-group">On this page</p><ul>
${h2.map(h => `<li><a href="#${esc(h.id)}">${h.html.replace(/<\/?a[^>]*>/g, '')}</a></li>`).join('\n')}
</ul></nav>` : ''}</aside>
</div>`,
    }),
  };
}

// a section of a document: the text under "## title", up to the next "## "
function section(src, title) {
  const md = read(src), i = md.indexOf(`\n## ${title}\n`);
  if (i < 0) throw Error(`${src} has no section "${title}"`);
  const j = md.indexOf('\n## ', i + 4);
  return md.slice(i + title.length + 5, j < 0 ? undefined : j).trim();
}

function claudeCode() {
  const { install, ask } = require('./readme-data.cjs');
  const hug = read('stories/scenes/pair-hug.char').trim();
  const say = t => `<div class="g-say">${code(esc(t))}</div>`;
  const failures = section('docs/GETTING-STARTED.md', 'When something goes wrong');
  // headings and lists in Markdown; commands, the clip and the script are added as HTML
  const parts = [
    `## What you need

- Claude Code. CharAI has only been tried with Claude models. Any agent that can read a skill file and run Node may work, but that is untested.
- Node 22.12 or newer.
- For pictures and video, Chrome or Edge. For MP4, also [ffmpeg](https://ffmpeg.org/) on your PATH.

## Install the skill

In your project folder, run these four lines. They fetch the engine without the gallery videos and pictures, so the download is about 5 MB instead of well over 100.`,
    { html: code(esc(install)) },
    `Then start Claude Code in that project. To have the skill in all your projects, clone into \`~/.claude/skills/charai\` instead (\`%USERPROFILE%\\.claude\\skills\\charai\` on Windows).

## Five things to ask for

Type a request in plain words. The agent finds the skill by itself.

### 1. A character in a short film`,
    { html: say(ask) },
    `You get a file for the grandmother and a short film of her: a film folder with \`film.char\`, a contact sheet and an MP4. To see her alone first, ask for her cast sheet. That is one picture of her standing, walking, running, jumping, waving and sitting.

### 2. Two characters in a film`,
    { html: say('Use CharAI to write a 15-second film with two characters: a courier and a baker meet at a door, he hands over a parcel, she is delighted. Render it to an MP4.') },
    `You get a film folder with the script \`film.char\`, a contact sheet and an MP4. The script is a plain text file that you can read and change.

### 3. A hug`,
    { html: say('Use CharAI to show two friends hugging.') },
    `The agent starts from the nearest ready scene, changes the cast, places and times, then checks it and looks at it. This is the ready scene it can start from, with its whole script. One line, \`hug(with=Zuri)\`, moves both characters.`,
    { html: `<figure class="g-fig"><video class="s-media" controls muted loop playsinline preload="none" width="1280" height="720" poster="../site/img/demo-pair-hug.webp" src="../media/scenes/pair-hug.mp4" aria-label="Two friends hug"></video><figcaption>stories/scenes/pair-hug.char, a ready scene in the library.</figcaption></figure>\n${code(charHtml(hug))}` },
    `### 4. A new animal`,
    { html: say('Use CharAI to make a fox and show it trotting in.') },
    `The agent copies the nearest animal file, changes its name, numbers and colours, then checks it and looks at the picture: feet on the ground, both eyes, nose on the muzzle. See [make a new animal](ANIMALS-V2.md).

### 5. A new action`,
    { html: say('Use CharAI to add a new action called cartwheel.') },
    `You get an action file in \`actions/\` and a strip image of the action on different bodies. See [actions and moods](ACTIONS.md).

## What the agent does by itself

1. It reads \`SKILL.md\`, then the one document for the job.
2. It writes a file: a character, a film script or an action.
3. It runs the check for that file (\`skincheck\`, \`check\` or \`actioncheck\`).
4. It looks at the picture it makes.
5. It fixes what it sees, and repeats.

## Change one thing afterwards

Say what to change, for example "make the wave a bow". Or edit the script yourself: each line has a time, a name and what that character does. Change \`wave()\` to \`bow()\`, save, and render again. Only the wave becomes a bow.`,
    { html: code('node tools/render.cjs films/&lt;name&gt; out.mp4 --fps=24 --bg=warm') },
    `Run that in the skill folder, \`.claude/skills/charai\`, with your film's folder name in place of \`<name>\`. Everything about the script is in [the .char script](AUTHORING.md).

## Keep a character for the next film

A character is one file. Ask the agent to keep it in \`characters/modern/\` in the skill folder. Then any film can use it by name. With the same file, \`scale\`, \`ground\` and \`--bg\` it looks the same everywhere. A character file kept in a film's own \`skins/\` folder is for that film.

To make a changed copy of a character, write only the differences:`,
    { html: code(esc("{ name: 'ada2', extends: 'ada', hair: { color: '#222038' } }")) },
    `For a story in many scenes, see [one character through a long film](long-films.html).

## Update

In the skill folder, run:`,
    { html: code('git pull') },
    `The install leaves out the gallery videos and pictures. To get everything, run \`git sparse-checkout disable\` in the same folder.

## When a step fails

${failures}

## What it cannot do

New-look people turn between side, three-quarter, front and back, and walk away from the camera and toward it. There is no scenery beyond one hillside set and no 3D. See [known issues](KNOWN-ISSUES.md).`,
  ];
  // one Markdown document, so heading ids are counted once; the HTML parts are put back afterwards
  const raw = [];
  const text = parts.map(x => typeof x === 'string' ? x : `@@${raw.push(x.html) - 1}@@`).join('\n\n');
  // written as if in docs/, so links to ANIMALS-V2.md and the like resolve
  const { html, headings } = markdown(text.replace('](long-films.html)', `](${SITE}guide/long-films.html)`), 'docs/claude-code.md');
  return { body: html.replace(/<p>@@(\d+)@@<\/p>/g, (_, i) => raw[+i]).replace('../guide/long-films.html', 'long-films.html'), headings };
}

function longFilms() {
  const { html, headings } = markdown(`Every scene of a long film is a new script, and the character stays in its file. So the face in the last scene matches the face in the first. A library name such as \`mia\` works the same way as a file of your own.

## One character, a long film

${section('docs/other-styles/FIRST-SCRIPT.md', 'One character, a long film')}

## A finished example

Mia and Rex is one minute long, with 12 scenes and six characters. [Watch Mia and Rex](${SITE}watch/mia-and-rex.html). Its scripts are in [stories/films/mia-and-rex](stories/films/mia-and-rex).`, 'docs/other-styles/FIRST-SCRIPT.md');
  return { body: html, headings };
}

const slug = g => g.toLowerCase().replace(/ /g, '-');
const HUBCSS = `
.h-start{grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))}
.h-start a{display:block;height:100%;color:var(--second);text-decoration:none;line-height:1.5}
.h-start img{display:block;width:100%;height:auto;aspect-ratio:21/9;object-fit:cover;object-position:50% 60%}
.h-start .t{display:block}.h-start strong{display:block;color:var(--ink);font-size:1.25rem;font-weight:600}
.h-row{display:grid;grid-template-columns:220px minmax(0,1fr);gap:16px 32px;margin-top:44px;padding-top:24px;border-top:1px solid var(--line)}
.s-main .h-row h2{font-size:1.35rem}
.h-row ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:20px 32px}
.h-row a{display:block;font-weight:500;font-size:1.08rem}.h-row span{color:var(--second)}
@media (max-width:760px){.h-row{grid-template-columns:minmax(0,1fr)}}`;
function hub() {
  const file = 'guide/index.html';
  return {
    file,
    html: page({
      file, active: 'guide', css: HUBCSS, crumbs: [['Guide', 'guide/']],
      title: '2D character animation guide | CharAI',
      desc: 'The CharAI guide: install the Claude Code skill, write animation scripts, design people and animals, embed them in a page and see measured costs.',
      body: `<div class="s-top"><h1>Guide</h1>
<p class="s-lead">How to use CharAI, the open-source 2D character animation engine and agent skill: install it, direct characters with a script, draw new ones and put them in your own page.</p></div>
<ul class="s-cards h-start">
${PAGES.filter(p => p.group === GROUPS[0]).map((p, i) => `<li class="s-card"><a href="${p.slug}.html"><img src="../site/img/demo-${['mia-hello', 'wild-dog-child'][i] || 'pair-hug'}.webp" alt="" width="1280" height="720"><span class="t"><strong>${esc(p.nav)}</strong>${esc(p.about)}</span></a></li>`).join('\n')}
</ul>
${GROUPS.slice(1).map(g => `<section class="h-row" aria-labelledby="${slug(g)}"><h2 id="${slug(g)}">${g}</h2>
<ul>
${PAGES.filter(p => p.group === g).map(p => `<li><a href="${p.slug}.html">${esc(p.nav)}</a><span>${esc(p.about)}</span></li>`).join('\n')}
</ul></section>`).join('\n')}`,
    }),
  };
}

function build() {
  return [hub(), ...PAGES.map(p => {
    let r;
    if (p.slug === 'claude-code') r = claudeCode();
    else if (p.slug === 'long-films') r = longFilms();
    else { const m = markdown(read(p.src).replace(/^# .*\n+/, ''), p.src); r = { body: m.html, headings: m.headings }; }
    return article(p, r.body, r.headings);
  })];
}
module.exports = { build, pageOf };
