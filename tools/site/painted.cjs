// painted/index.html: the painted people, with a live stage. Pictures are made by tools/painted-cast.cjs.
const fs = require('node:fs'), path = require('node:path');
const { SITE, GH, esc, page, root, code, charHtml } = require('./shell.cjs'), { people } = require('../painted-build.cjs');
const crypto = require('node:crypto'), ver = f => crypto.createHash('sha1').update(fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);
const cap = s => s[0].toUpperCase() + s.slice(1);
// the actions that were looked at on several bodies: [button, script, view it needs]
const ACTS = [['Stand', ''], ['Wave', 'wave()'], ['Talk', 'say("Hello! I am so glad you came by today.")'], ['Walk', 'walk(to=1500)', 'side'], ['Run', 'run(to=2100)', 'side'], ['Dance', 'dance(for=6)'], ['Disco', 'disco(for=6)'], ['Clap', 'clap()'], ['Cheer', 'cheer()'], ['Jump for joy', 'jumpjoy()'], ['Arms up', 'armsup()'], ['Shrug', 'shrug()'], ['Bow', 'bow()'], ['Nod', 'nod()'], ['Look around', 'lookaround()'], ['Yawn', 'yawn()'], ['Gasp', 'gasp()'], ['Sit down', 'sit(on=130)']];
const FACES = [['Calm', 'neutral'], ['Happy', 'happy'], ['Sad', 'sad'], ['Angry', 'angry'], ['Surprised', 'surprised']];
const EXAMPLE = `film "Tea time" 9s\nactor Raj = painted raj at 0\nactor Tilda = painted tilda at 900 facing left\n0    Tilda: walk(to=330)\n0.5  Raj: turn(to=threequarter), face(happy)\n1.5  Raj: wave()\n4    Tilda: turn(to=threequarter), nod()\n5    Raj: say("Hot tea, fresh from the pot!")`;
const css = `
.p-stage{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:20px;margin-top:8px}
.p-view canvas{display:block;width:100%;height:auto;aspect-ratio:16/9;border-radius:14px;border:1px solid var(--line);background:#f1e3c4}
.p-bar{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0;align-items:center}
.p-bar .grow{flex:1}
.p-b{font:500 .95rem/1.2 var(--sans);min-height:40px;padding:8px 14px;border-radius:9px;border:1px solid var(--edge);background:transparent;color:var(--ink);cursor:pointer}
.p-b:hover{background:var(--raised);border-color:var(--ink)}
.p-b[aria-pressed=true]{background:var(--ink);color:var(--page);border-color:var(--ink)}
.p-b:disabled{opacity:.55;cursor:default}
.p-who{display:grid;grid-template-columns:repeat(8,1fr);gap:8px;margin:0 0 20px;padding:0;list-style:none}
.p-who button{display:block;width:100%;padding:0 0 6px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:500 .92rem/1.3 var(--sans);cursor:pointer;overflow:hidden}
.p-who button:hover{border-color:var(--edge)}.p-who button[aria-pressed=true]{outline:3px solid var(--accent);outline-offset:-1px}
.p-who i{display:block;aspect-ratio:1;background:url(portraits.webp) 0 0/800% 200%;margin-bottom:6px}
.p-side h2{font-size:1.05rem;margin:0 0 8px}.p-side h2:not(:first-child){margin-top:20px}
.p-side label{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:.95rem;min-height:38px}
.p-side input[type=color]{width:56px;height:30px;padding:0;border:1px solid var(--edge);border-radius:7px;background:none;cursor:pointer}
.p-side input[type=range]{width:150px;accent-color:var(--accent)}.p-side select{font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--edge);border-radius:7px;padding:5px 8px;max-width:150px}
.p-file textarea{width:100%;min-height:340px;font:400 .86rem/1.55 var(--mono,ui-monospace,monospace);color:var(--ink);background:var(--card);border:1px solid var(--edge);border-radius:12px;padding:14px;resize:vertical}
.p-msg{min-height:1.5em;margin:8px 0;font-size:.95rem;color:var(--second);white-space:pre-line}.p-msg.bad{color:var(--link)}
.p-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px}
@media (max-width:900px){.p-stage,.p-two{grid-template-columns:minmax(0,1fr)}.p-who{grid-template-columns:repeat(4,1fr)}.p-who i{background-size:800% 200%}}
`;
function build() {
  const P = people(), order = ['wren', 'pip', 'bram', 'oda', 'tilda', 'amos', 'kofi', 'suki', 'mara', 'emil', 'meera', 'finn', 'rosa', 'leo', 'raj', 'amara'], list = order.map(n => P.find(p => p.name === n)), desc = 'Sixteen painted people with natural proportions, drawn live by code. Pick one, make them walk, talk and dance, change the text file, and save a picture or video.';
  const body = `<div class="s-top"><h1>Painted people</h1>
<p class="s-lead">A second drawing style for CharAI: natural proportions, painted light and folded cloth. Each person is one small text file, and the same scripts make them walk, talk and dance.</p></div>
<ul class="p-who" id="who" aria-label="People">${list.map((p, i) => `<li><button type="button" data-n="${p.name}" aria-pressed="${!i}" title="${esc(cap(p.name) + ', ' + p.note)}"><i style="background-position:${(i % 8) / 7 * 100}% ${i < 8 ? 0 : 100}%"></i>${cap(p.name)}</button></li>`).join('')}</ul>
<div class="p-stage"><div class="p-view"><canvas id="cv" width="1280" height="720" role="img" aria-label="The chosen person, acting"></canvas>
<div class="p-bar" id="acts" role="group" aria-label="Actions">${ACTS.map(([t, a, v], i) => `<button type="button" class="p-b" data-a="${esc(a)}"${v ? ` data-v="${v}"` : ''} aria-pressed="${i === 1}">${t}</button>`).join('')}</div>
<div class="p-bar"><button type="button" class="p-b" id="pause" aria-pressed="false">Pause</button><span class="grow"></span><button type="button" class="p-b" id="png">Save picture</button><button type="button" class="p-b" id="vid">Save video</button></div>
<p class="p-msg" id="say" role="status" aria-live="polite"></p></div>
<div class="p-side"><h2>Facing</h2><div class="p-bar" id="views" role="group" aria-label="Facing" style="margin:0">${[['side', 'Side'], ['threequarter', 'Three-quarter'], ['front', 'Front']].map(([v, t]) => `<button type="button" class="p-b" data-v="${v}" aria-pressed="${v === 'threequarter'}">${t}</button>`).join('')}</div>
<h2>Mood</h2><label>Face <select id="mood">${FACES.map(([t, v]) => `<option value="${v}"${v === 'happy' ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
<h2>Change the person</h2><div id="knobs"><label>Skin <input type="color" data-k="skin"></label><label>Hair <input type="color" data-k="hair.color"></label><label>Hair style <select data-k="hair.style">${['crop', 'messy', 'swept', 'curly', 'locs', 'bob', 'long', 'braid', 'ponytail', 'puffs', 'bun', 'bald'].map(h => `<option>${h}</option>`).join('')}</select></label><label>Shirt <input type="color" data-k="wear.shirt.color"></label><label>Skirt or trousers <input type="color" data-k="bottom"></label><label>Height <input type="range" min="0.95" max="2" step="0.01" data-k="body.height"></label><label>Weight <input type="range" min="0" max="1" step="0.01" data-k="body.weight"></label><label>Standing <select data-k="stance">${[['hang', 'arms loose'], ['strap', 'hand on strap'], ['belt', 'hand at belt'], ['hip', 'hand on hip'], ['clasp', 'hands folded']].map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label></div></div></div>
<section class="s-sec p-file" aria-labelledby="h-file"><h2 id="h-file">The whole person is this file</h2>
<p>Change a word or a number and the picture follows. Mistakes are named below the box. An AI agent can write one from a single sentence; the <a href="../guide/painted-people.html">painted people guide</a> lists every word.</p>
<textarea id="file" spellcheck="false" aria-label="The person as text"></textarea><p class="p-msg" id="msg" role="status" aria-live="polite"></p>
<div class="p-bar"><button type="button" class="p-b" id="copy">Copy the file</button><button type="button" class="p-b" id="ask">Copy a request for your AI</button><button type="button" class="p-b" id="undo">Start again</button></div></section>
<section class="s-sec" aria-labelledby="h-use"><h2 id="h-use">Use them in a film</h2><div class="p-two"><div><p>Load one extra file after <code>char.js</code>. In the script, write <code>painted</code> where you would write <code>skin</code>.</p>
${code(charHtml(EXAMPLE))}</div><div><p>Your page:</p>
${code(esc(`<canvas id="c"></canvas>\n<script src="dist/char.js"></script>\n<script src="dist/char-painted.js"></script>\n<script>\n  const film = CharPainted.film(script, { width: 1280, height: 720 });\n  const start = performance.now();\n  (function next() {\n    const t = (performance.now() - start) / 1000 % film.duration;\n    film.draw(document.getElementById('c'), t);\n    requestAnimationFrame(next);\n  })();\n</script>`))}</div></div></section>
<section class="s-sec" aria-labelledby="h-know"><h2 id="h-know">Good to know</h2>
<p>Painted people take more work to draw than the usual CharAI characters. One or two on a page run smoothly on a normal computer; use video for a crowd. They have a side, a three-quarter and a front view, but no back view. Hugs, handshakes and holding things are not built for them yet. The other <a href="../gallery/characters.html">235 characters</a> can do all of that.</p>
<div class="s-btns"><a class="s-btn main" href="../guide/painted-people.html">Read the guide</a><a class="s-btn" href="../playground/">Try the other characters</a><a class="s-btn" href="${GH}">Star on GitHub</a></div></section>`;
  const script = fs.readFileSync(path.join(root, 'tools/site/painted-page.js'), 'utf8').replace(/\r\n/g, '\n').replace("'CHAR_JS'", `'../dist/char.js?v=${ver('dist/char.js')}'`).replace("'PAINTED_JS'", `'../dist/char-painted.js?v=${ver('dist/char-painted.js')}'`);
  return [{ file: 'painted/index.html', html: page({ file: 'painted/index.html', active: 'painted', title: 'Painted people: natural 2D characters drawn by code', desc, image: 'painted/lineup.jpg', css, body, script, crumbs: [['Painted people']], ld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'CharAI painted people', description: desc, url: SITE + 'painted/', applicationCategory: 'DesignApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }] }) }];
}
module.exports = { build };
