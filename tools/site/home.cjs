// The home page, index.html.
const fs = require('node:fs'), path = require('node:path');
const { root, SITE, GH, esc, page, charHtml, code } = require('./shell.cjs');
const { DEMO } = require('./demo.cjs'), R = require('./readme-data.cjs');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const idx = JSON.parse(fs.readFileSync(path.join(root, 'scenes/index.json'), 'utf8')), scenes = Array.isArray(idx) ? idx : idx.scenes || Object.values(idx).flat();
const read = f => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n').trim();
const pic = (n, alt, w, h) => `<picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/${n}-dark.webp"><img src="docs/img/${n}-light.webp" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy"></picture>`;

exports.build = () => {
  const n = read('docs/CHARACTERS.md').match(/(\d+) characters: (\d+) people/), cast = { all: +n[1], people: +n[2] };
  // the group pictures of the popular cast, as the readme shows them
  const groups = [...read('README.md').matchAll(/### ([^\n]+)\n\n<a href="[^"#]*#(\w+)"><img src="[^"]*(docs\/img\/[\w\/-]+\.webp)" width="100%" alt="([^"]+)"/g)].map(m => ({ t: m[1], g: m[2], src: m[3], alt: m[4] }));
  const total = scenes.length, title = 'CharAI: 2D character animation engine and AI agent skill';
  const desc = `Open-source 2D character animation for AI agents. Describe a person or animal once, direct it with a short script, and get walking, talking, hugging and physics. ${cast.all} characters, ${total} scenes.`;
  // the demo shows only what directs the scene: no stage or camera lines
  const lines = s => read(`scenes/${s}.char`).split('\n').filter(l => l && !/^(film|stage|#)/.test(l) && !/\bcam:/.test(l)).slice(0, 7).map(l => l.replace(/^(\S+)\s+/, (m, a) => /^[+\d]/.test(a) ? a.padEnd(5) : m)).join('\n');
  const demo = DEMO.map(d => ({ ...d, ...scenes.find(x => x.slug === d.slug), src: lines(d.slug) }));
  const [head, ...rows] = R.saves;
  const soft = { '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', '@id': SITE + '#software', name: 'CharAI', alternateName: 'CharAI animation engine', description: desc, url: SITE, codeRepository: GH, programmingLanguage: 'JavaScript', runtimePlatform: ['Web browser', 'Node.js'], license: 'https://www.apache.org/licenses/LICENSE-2.0', version: pkg.version, image: SITE + 'docs/img/social-preview.png', keywords: '2D character animation, animation engine, AI agent skill, Claude Code skill, text to animation, lip sync', author: { '@type': 'Person', name: 'riponcm', url: 'https://github.com/riponcm' } };
  const site = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE + '#site', name: 'CharAI', url: SITE, about: { '@id': SITE + '#software' } };
  const faq = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: R.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: R.plain(f.a) } })) };
  const share = [['X', `https://x.com/intent/post?text=${encodeURIComponent('CharAI: draw a character once, then direct it with a script. Open-source 2D animation engine for AI agents.')}&url=${encodeURIComponent(SITE)}`], ['Reddit', `https://www.reddit.com/submit?url=${encodeURIComponent(SITE)}&title=${encodeURIComponent('CharAI: draw a character once, then direct it with a script')}`], ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(SITE)}`], ['Hacker News', `https://news.ycombinator.com/submitlink?u=${encodeURIComponent(GH)}&t=${encodeURIComponent('CharAI: 2D character animation engine for AI agents')}`]];
  const body = `
<div class="s-main">
<section class="hero">
<div class="say">
<h1>Draw a character once. Direct it with a script.</h1>
<p class="s-lead">CharAI is an open-source 2D character animation engine, and a skill for AI agents. Your agent describes a person or an animal in one small file. The engine makes them walk, talk, hug and carry things.</p>
<div class="s-btns"><a class="s-btn main" href="playground/">Try it in your browser</a><a class="s-btn" href="guide/claude-code.html">Use it with Claude Code</a></div>
</div>
<div class="demo">
<video muted loop playsinline preload="metadata" width="1280" height="720" poster="site/img/demo-${demo[0].slug}.webp" src="media/scenes/${demo[0].slug}.mp4" aria-label="${esc(demo[0].title)}"></video>
<div class="tabs" role="tablist" aria-label="Scenes">${demo.map((d, i) => `<button type="button" role="tab" id="t-${d.slug}" aria-controls="p-${d.slug}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-src="media/scenes/${d.slug}.mp4" data-poster="site/img/demo-${d.slug}.webp" data-alt="${esc(d.title)}">${d.label}</button>`).join('')}</div>
<div class="panels">${demo.map((d, i) => `<div role="tabpanel" id="p-${d.slug}" aria-labelledby="t-${d.slug}"${i ? ' hidden' : ''}><pre><code>${charHtml(d.src).split('\n').map(l => `<span class="l">${l}</span>`).join('')}</code></pre></div>`).join('\n')}</div>
</div>
</section>

<section class="s-sec show" aria-labelledby="h-show">
<div class="screen"><video muted loop playsinline preload="none" width="1280" height="720" poster="site/img/film-the-firefly.jpg" src="media/the-firefly-720.mp4" aria-label="The Firefly: a firefly lands on a girl's nose while a cat sits on her head"></video><button type="button" class="hold" hidden>Pause</button></div>
<div class="cap"><div><h2 id="h-show">The film that set the look</h2>
<p>Claude Opus 5.6 drew The Firefly in code, with no image or video model. Its style became the look of every CharAI character, and the girl became Mia, who is in the library. The city and the lighting were drawn for this film only: CharAI animates the characters, and the scenery is yours.</p></div>
<div class="s-btns"><a class="s-btn" href="watch/the-firefly.html">Watch in full HD</a><a class="s-btn" href="gallery/characters.html#mia">Meet Mia</a></div></div>
</section>

<section class="s-sec" aria-labelledby="h-cartoon">
<h2 id="h-cartoon">New: the cartoon style</h2>
<p>Bigger faces, livelier hands and a natural walk. 17 people and 5 animals act in their own places, from a short script or a sentence to your AI agent.</p>
<a href="watch/meet-the-cartoon-style.html"><img src="cartoon/cartoon-style.webp" width="960" height="540" loading="lazy" alt="The cartoon style in motion: people walk, laugh, fight and dance in one place after another" style="display:block;width:100%;height:auto;border-radius:14px;margin:18px 0"></a>
<div class="s-btns"><a class="s-btn main" href="cartoon/">Try it live</a><a class="s-btn" href="watch/">Watch the films</a><a class="s-btn" href="gallery/characters.html#cartoon">See the characters</a><a class="s-btn" href="guide/cartoon-style.html">Read the guide</a></div>
</section>

<section class="s-sec once" aria-labelledby="h-once">
<div><h2 id="h-once">One character, every scene</h2>
<p class="s-lead">Most AI animation draws the character again for every clip, and you pay for it again each time. Here you make a character once and keep it.</p></div>
<a href="gallery/scenes.html#mia">${pic('one-character', 'Ten short clips of the same girl playing at once, each made by its own short script', 1280, 548).replace('<img', '<img class="s-media"')}</a>
<dl><div><dt>The same face in every shot</dt><dd>The look lives in one file, so shot 40 matches shot 1.</dd></div>
<div><dt>Long videos stay cheap</dt><dd>A new scene is a few lines of script. The ${total} ready scenes average 200 bytes each.</dd></div>
<div><dt>The physics is included</dt><dd>Feet stay planted, weight shifts, hair and coats follow. Nobody has to describe that.</dd></div></dl>
</section>

<section class="s-sec film" aria-labelledby="h-film">
<a href="watch/mia-and-rex.html"><img class="s-media" src="media/mia-and-rex.webp" width="1280" height="544" alt="The twelve scenes of the short film Mia and Rex, playing at once" loading="lazy"></a>
<div><h2 id="h-film">A one-minute film, no new drawing</h2>
<p>Mia and Rex has 12 scenes and six characters. Claude Sonnet made it with this skill for 166,394 tokens, in one run. Every character came from the library.</p>
<div class="s-btns"><a class="s-btn" href="watch/mia-and-rex.html">Watch Mia and Rex</a><a class="s-btn" href="watch/trailer.html">Watch the trailer</a><a class="s-btn" href="watch/">All films</a></div></div>
</section>

<section class="s-sec" aria-labelledby="h-cast">
<h2 id="h-cast">${cast.all} characters, free to use</h2>
<p class="s-lead">${cast.people} people and ${cast.all - cast.people} animals and creatures, from bakers and grandmothers to knights and dragons. Use one by name, or give its file to your agent and ask for changes. There are ${total} short scenes to copy too.</p>
<div class="s-btns"><a class="s-btn" href="gallery/characters.html">Meet the characters</a><a class="s-btn" href="gallery/scenes.html">Browse the scenes</a></div>
<div class="row"><img src="site/img/cast-animals.webp" width="2400" height="ANIMALS_H" alt="An elephant, a monkey, a camel, a dog, a lion, a lamb, a zebra, a cat and a tiger in a row" loading="lazy"></div>
<div class="cast">${groups.map(o => `<a href="gallery/characters.html#${o.g}"><b>${o.t}</b><img src="${o.src}" alt="${o.alt}" loading="lazy"></a>`).join('\n')}</div>
</section>

<section class="s-sec" aria-labelledby="h-painted">
<h2 id="h-painted">Painted people</h2>
<p>A second style with natural proportions and painted light. Sixteen people, each one small text file, and the same scripts make them walk, talk and dance.</p>
<a href="painted/"><img src="painted/lineup.webp" width="2000" height="760" loading="lazy" alt="Sixteen painted people standing on a country path" style="display:block;width:100%;height:auto;border-radius:14px;margin:18px 0"></a>
<div class="s-btns"><a class="s-btn main" href="painted/">Try the painted people</a><a class="s-btn" href="guide/painted-people.html">Read the guide</a></div>
</section>
<section class="s-sec" aria-labelledby="h-does">
<h2 id="h-does">What the engine does for you</h2>
<div class="feat">${R.features.map(f => pic(f.name, f.alt, 420, 260)).join('\n')}</div>
</section>

<section class="s-sec start" id="start" aria-labelledby="h-start">
<div><h2 id="h-start">Start in three steps</h2>
<p>You need Node 22.12 or newer. For pictures and video, also Chrome or Edge, and ffmpeg.</p>
<div class="s-btns"><a class="s-btn" href="guide/claude-code.html">The full guide</a></div></div>
<ol><li><p>In your project folder, run:</p>${code(esc(R.install))}</li>
<li><p>Start Claude Code in that project.</p></li>
<li><p>Ask for what you want:</p>${code(esc(R.ask))}</li></ol>
</section>

<section class="s-sec" aria-labelledby="h-saves">
<h2 id="h-saves">What it saves, and when it does not</h2>
<p>"Without" means an agent hand-codes each film. These tests were made with version 1, and each was run once.</p>
<div class="s-table"><table><thead><tr>${head.map(c => `<th scope="col">${R.inline(c)}</th>`).join('')}</tr></thead><tbody>
${rows.map(r => `<tr><th scope="row">${R.inline(r[0])}</th>${r.slice(1).map(c => `<td>${R.inline(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></div>
<p style="margin-top:1.2em">Use it when characters come back: series, explainers, stories, games. For one film that is mostly scenery, it is not the cheaper way. <a href="guide/evidence.html">See how it was measured</a>.</p>
</section>

<section class="s-sec s-faq" aria-labelledby="h-faq">
<h2 id="h-faq">Questions</h2>
${R.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${R.inline(f.a)}</p></details>`).join('\n')}
</section>

<section class="s-sec share" aria-labelledby="h-share">
<h2 id="h-share">Help it grow</h2>
<p>A star helps other people find CharAI. If you make something with it, <a href="${GH}/discussions">show it in the discussions</a>.</p>
<div class="s-btns"><a class="s-btn main" href="${GH}">Star it on GitHub</a>${share.map(([n, h]) => `<a class="s-btn" href="${esc(h)}">Share on ${n}</a>`).join('')}</div>
</section>
</div>`;
  const css = `
.hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:56px;align-items:center;padding:64px 0 24px}
.hero h1{font-size:clamp(2.4rem,5vw,3.9rem);line-height:1.04;letter-spacing:-.032em}
.hero .s-lead{margin-bottom:1.6em}
.demo{background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden;min-width:0}
.demo video{display:block;width:100%;height:auto;aspect-ratio:16/9;background:#f5e4cf}
.tabs{display:flex;overflow-x:auto;border-top:2px solid var(--ink);border-bottom:1px solid var(--line);scrollbar-width:none}
.tabs button{flex:1 0 auto;min-height:48px;padding:0 14px;border:0;background:none;color:var(--second);font:500 .97rem var(--sans);white-space:nowrap;cursor:pointer}
.tabs button:hover{color:var(--ink)}.tabs button[aria-selected=true]{color:var(--ink);box-shadow:inset 0 -3px 0 var(--accent)}
.tabs button:focus-visible{outline-offset:-4px}
.panels{display:grid}.panels>*{grid-area:1/1;min-width:0}.panels>[hidden]{display:block!important;visibility:hidden}
.demo pre{margin:0;padding:16px 18px 18px;font-size:.88rem;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}.demo .l{display:block;padding-left:6ch;text-indent:-6ch}
.show .screen{position:relative;border-radius:18px;overflow:hidden;background:#2b2547}.show video{display:block;width:100%;height:auto;aspect-ratio:16/9}
.hold{position:absolute;right:16px;bottom:16px;min-height:44px;padding:0 18px;border:0;border-radius:10px;background:rgba(20,16,30,.72);color:#fff;font:500 .95rem var(--sans);cursor:pointer}
.show .cap{display:grid;grid-template-columns:minmax(0,1.6fr) auto;gap:20px 48px;align-items:end;margin-top:24px}.show .cap p{color:var(--second);margin:0}
.once dl{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;margin:28px 0 0}.once dt{font-weight:600;margin-bottom:4px}.once dd{margin:0;color:var(--second)}
.film{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:48px;align-items:center}
.film p{color:var(--second)}
.row{margin-top:40px;border-bottom:2px solid var(--ink)}.row img{display:block;width:100%;height:auto;margin-bottom:-2px}
.feat{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:16px}.feat img{display:block;width:100%;height:auto;border-radius:14px;border:1px solid var(--line)}
.start{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.7fr);gap:48px}
.start ol{margin:0;padding-left:1.4em}.start li p{margin:0 0 10px}.start li::marker{font-weight:600}.start pre{white-space:pre-wrap;overflow-wrap:anywhere;padding-right:84px}
.share{text-align:center}.share .s-btns{justify-content:center}.share p{margin:0 auto 1.4em!important}
@media (max-width:960px){.hero,.film,.start{grid-template-columns:minmax(0,1fr);gap:32px}.hero{padding-top:36px}.once dl{grid-template-columns:1fr;gap:16px}.film>a{order:2}}
@media (max-width:960px){.show .cap{grid-template-columns:minmax(0,1fr)}}
.cast{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:20px;margin-top:40px}.cast a{display:flex;flex-direction:column;background:#f7f4ee;border:1px solid var(--line);border-radius:14px;overflow:hidden;text-decoration:none}.cast a:hover{border-color:var(--ink)}.cast b{display:block;padding:14px 18px 0;color:#1f1b16;font-weight:600}.cast img{display:block;width:100%;height:auto;margin:auto 0}
@media (max-width:640px){.row{overflow:hidden}.row img{width:200%;max-width:none}}`;
  const h = f => { const b = fs.readFileSync(path.join(root, f)); const i = b.indexOf('VP8X'); return b.readUIntLE(i + 15, 3) + 1; };
  return [{ file: 'index.html', priority: 1, html: page({ file: 'index.html', title, desc, body: body.replace('ANIMALS_H', h('site/img/cast-animals.webp')), css, bare: true, ld: [soft, site, faq] }) }];
};
