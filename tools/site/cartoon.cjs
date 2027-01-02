// cartoon/index.html: the cartoon style, with a live stage. Pictures are made by tools/site/faces.cjs and tools/cartoon-sheets.cjs.
const { repo } = require('../paths.cjs');
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { SITE, GH, esc, page, root, code, } = require('./shell.cjs'), { PEOPLE, ANIMALS, GROUPS } = require('./cartoon-data.cjs');
const ver = f => crypto.createHash('sha1').update(fs.readFileSync(repo(f), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);
// [button, script line, seconds]: every one was looked at on several bodies
const ACTS = [['Wave', 'wave(face=laugh)', 3.4], ['Talk', 'say("Hello! Shall I tell you a story?"), explain()', 4], ['Turn round', 'turn(to=back)', 3], ['Walk', 'WALK'], ['Run', 'RUN'], ['Dance', 'dance()', 5], ['Laugh', 'bellylaugh()', 3.4], ['Giggle', 'giggle()', 3], ['Cheer', 'cheer()', 3.2], ['Namaste', 'namaste()', 3.4], ['Hands on hips', 'hips()', 3], ['Arms crossed', 'crossed()', 3], ['Think', 'think()', 3.2], ['Shrug', 'shrug()', 2.6], ['Look far', 'lookfar()', 3], ['Shy', 'clasp(face=shy)', 3], ['Surprised', 'surprised()', 2.8], ['Sit', 'sit()', 3.4], ['Meditate', 'meditate()', 4], ['Play the flute', 'playflute()', 4], ['Drink', 'drink(item=cup)', 3.2], ['Sword', 'guard(item=sword, hand=right)', 3], ['Sleep', 'doze()', 4]];
const PLACES = [['grove', 'Forest'], ['river', 'River'], ['courtyard', 'Village'], ['street', 'City street'], ['room', 'Room'], ['kailash', 'Snow mountain'], ['svarga', 'Heaven'], ['beach', 'Beach'], ['sea', 'In the sea']], FACES = ['calm', 'happy', 'laugh', 'sad', 'cry', 'angry', 'cross', 'shocked', 'shy', 'love', 'proud', 'sly', 'sleepy', 'worried'], WALKS = ['calm', 'happy', 'proud', 'sad', 'tired', 'angry', 'hurry', 'shy', 'old', 'sneak'];
const EXAMPLE = fs.readFileSync(repo('stories/the-hungry-zombie.char'), 'utf8').replace(/\r\n/g, '\n').trim();
const css = `
.p-stage{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:20px;margin-top:8px}
.p-view canvas{display:block;width:100%;height:auto;aspect-ratio:16/9;border-radius:14px;border:1px solid var(--line);background:#f1e3c4}
.p-bar{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0;align-items:center}
.p-bar .grow{flex:1}
.p-b{font:500 .95rem/1.2 var(--sans);min-height:40px;padding:8px 14px;border-radius:9px;border:1px solid var(--edge);background:transparent;color:var(--ink);cursor:pointer}
.p-b:hover{background:var(--raised);border-color:var(--ink)}
.p-b[aria-pressed=true]{background:var(--ink);color:var(--page);border-color:var(--ink)}
.p-b:disabled{opacity:.55;cursor:default}
.p-who{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px;margin:0 0 18px;padding:0;list-style:none}.p-cast{margin-top:36px!important}
.p-who button{display:block;width:100%;padding:0 0 6px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:500 .84rem/1.25 var(--sans);cursor:pointer;overflow:hidden}
.p-who button:hover{border-color:var(--edge)}.p-who button[aria-pressed=true]{outline:3px solid var(--accent);outline-offset:-1px}
.p-who i{display:block;aspect-ratio:1;background:#eadfcb url(../site/img/faces-cartoon.webp) 0 0/1600% 300%;margin-bottom:6px}
.p-side h2{font-size:1.05rem;margin:0 0 8px}.p-side h2:not(:first-child){margin-top:20px}
.p-side label{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:.95rem;min-height:38px}
.p-side input[type=color]{width:56px;height:30px;padding:0;border:1px solid var(--edge);border-radius:7px;background:none;cursor:pointer}
.p-side input[type=range]{width:150px;accent-color:var(--accent)}.p-side select{font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--edge);border-radius:7px;padding:5px 8px;max-width:150px}
.p-file textarea{width:100%;min-height:340px;font:400 .86rem/1.55 var(--mono,ui-monospace,monospace);color:var(--ink);background:var(--card);border:1px solid var(--edge);border-radius:12px;padding:14px;resize:vertical}
.p-msg{min-height:1.5em;margin:8px 0;font-size:.95rem;color:var(--second);white-space:pre-line}.p-msg.bad{color:var(--link)}
.p-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px}
@media (max-width:900px){.p-stage,.p-two{grid-template-columns:minmax(0,1fr)}.p-who{grid-template-columns:repeat(4,1fr)}}
`;
function build() {
  const all = [...PEOPLE, ...ANIMALS], cap = s => s[0].toUpperCase() + s.slice(1), desc = '45 people and 5 animals with big expressions, drawn live by code and seen from every side. Pick one, make them walk, talk, dance and laugh, edit the script, and save a picture or a video.';
  const faces = JSON.parse(fs.readFileSync(repo('site/img/faces.json'), 'utf8')), info = Object.fromEntries(all.map(p => [p[0], p]));
  const face = n => { const pet = ANIMALS.some(p => p[0] === n), i = pet ? faces.animals.indexOf('cartoon-' + n) : faces.cartoon.indexOf(n), rows = Math.ceil(faces[pet ? 'animals' : 'cartoon'].length / 16); return `<li id="${n}"><button type="button" data-n="${n}"${pet ? ' data-pet="1"' : ''} aria-pressed="${n === 'juno'}" title="${esc(info[n][2])}"><i style="${pet ? `background-image:url(../site/img/faces-animals.webp);background-size:1600% ${rows * 100}%;` : ''}background-position:${+(i % 16 / 15 * 100).toFixed(2)}% ${+(Math.floor(i / 16) / (rows - 1) * 100).toFixed(2)}%"></i>${esc(info[n][1].replace(/^(Little|Young) /, '').replace('God of the court, ', 'God, ').replace('Goddess of the court', 'Goddess').replace('Asura soldier, ', 'Asura, ').replace('King of the asuras', 'Asura king').replace('Girl with headphones', 'Headphones'))}</button></li>`; };
  const who = `<div id="who">${GROUPS.map(([t, l]) => `<h3 class="p-g">${t}</h3><ul class="p-who">${l.map(face).join('')}</ul>`).join('')}</div>`;
  const body = `<div class="s-top"><h1>The cartoon style</h1>
<p class="s-lead">Big faces, clean outlines and lively hands. 45 people and 5 animals act in ${PLACES.length} places, seen from every side, and everything you see here is drawn live by code.</p></div>
<div class="p-stage"><div class="p-view"><canvas id="cv" width="1280" height="720" role="img" aria-label="The chosen character, acting"></canvas>
<div class="p-bar" id="acts" role="group" aria-label="Actions">${ACTS.map(([t, a, d], i) => `<button type="button" class="p-b" data-a="${esc(a)}" data-d="${d || 0}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
<div class="p-bar"><button type="button" class="p-b" id="pause" aria-pressed="false">Pause</button><span class="grow"></span><button type="button" class="p-b" id="png">Save picture</button><button type="button" class="p-b" id="vid">Save video</button></div>
<p class="p-msg" id="say" role="status" aria-live="polite"></p></div>
<div class="p-side"><h2>Place</h2><label>Where <select id="place">${PLACES.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label><label>Light <select id="light"><option value="day">Day</option><option value="evening">Evening</option><option value="night">Night</option></select></label>
<h2>Mood</h2><label>Face <select id="mood"><option value="">As acted</option>${FACES.map(v => `<option value="${v}">${cap(v)}</option>`).join('')}</select></label><label>Walk <select id="walk">${WALKS.map(v => `<option value="${v}">${cap(v)}</option>`).join('')}</select></label>
<h2>Together with</h2><label>Friend <select id="friend"><option value="">Nobody</option>${all.map(p => `<option value="${p[0]}">${esc(p[1])}</option>`).join('')}</select></label>
<h2>Sheet</h2><p style="font-size:.95rem">Every person has a <a id="sheet" href="../site/img/sheets/cartoon-juno.webp">character sheet</a> with all sides, movements and faces.</p></div></div>
<section class="s-sec p-cast" aria-labelledby="h-who"><h2 id="h-who">Choose who acts</h2>${who}</section>
<section class="s-sec p-file" aria-labelledby="h-file"><h2 id="h-file">The whole scene is this script</h2>
<p>Change a word or a number and the scene follows. Mistakes are named below the box. An AI agent can write one from a single sentence; the <a href="../guide/cartoon-style.html">cartoon style guide</a> lists every word.</p>
<textarea id="file" spellcheck="false" aria-label="The scene as a script"></textarea><p class="p-msg" id="msg" role="status" aria-live="polite"></p>
<div class="p-bar"><button type="button" class="p-b" id="example">Show a longer example</button><button type="button" class="p-b" id="copy">Copy the script</button><button type="button" class="p-b" id="ask">Copy a request for your AI</button></div></section>
<section class="s-sec" aria-labelledby="h-films"><h2 id="h-films">Films in this style</h2><p>The Last Shutter, the intro, a story from the Bhagavata Purana, two small stories about Krishna, a study of how people walk, and Juno at the disco.</p><div class="s-btns"><a class="s-btn main" href="../watch/">Watch the films</a><a class="s-btn" href="../gallery/characters.html#cartoon">See the character sheets</a></div></section>
<section class="s-sec" aria-labelledby="h-use"><h2 id="h-use">Use it on your page</h2><p>The cartoon style is one file of its own. It does not need <code>char.js</code>. For people of every style in one film, load <code>dist/char-all.js</code> instead.</p>
${code(esc(`<canvas id="c"></canvas>\n<script src="dist/char-cartoon.js"></script>\n<script>\n  const film = CharCartoon.film(script, { width: 1280, height: 720 });\n  const start = performance.now();\n  (function next() {\n    film.draw(document.getElementById('c'), (performance.now() - start) / 1000 % film.duration);\n    requestAnimationFrame(next);\n  })();\n</script>`))}</section>
<section class="s-sec" aria-labelledby="h-know"><h2 id="h-know">Good to know</h2>
<p>The people can be seen from every side. Animals are drawn from the side. Two cartoon people cannot hug or shake hands in a script yet. Many of these characters are sacred to people, so please show them with respect.</p>
<div class="s-btns"><a class="s-btn main" href="../guide/cartoon-style.html">Read the guide</a><a class="s-btn" href="${GH}">Star on GitHub</a></div></section>`;
  const script = fs.readFileSync(repo('tools/site/cartoon-page.js'), 'utf8').replace(/\r\n/g, '\n').replace("'CARTOON_JS'", `'../dist/char-cartoon.js?v=${ver('dist/char-cartoon.js')}'`).replaceAll("'EXAMPLE'", () => JSON.stringify(EXAMPLE));
  return [{ file: 'cartoon/index.html', html: page({ file: 'cartoon/index.html', active: 'cartoon', title: 'Cartoon style: expressive 2D characters drawn by code', desc, image: 'cartoon/lineup.jpg', css, body, script, crumbs: [['Cartoon style']], ld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'CharAI cartoon style', description: desc, url: SITE + 'cartoon/', applicationCategory: 'DesignApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }] }) }];
}
module.exports = { build, ACTS, PLACES, FACES, WALKS };
