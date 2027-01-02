// The home page, index.html.
const { repo } = require('../paths.cjs');
const fs = require('node:fs'), path = require('node:path');
const { root, SITE, GH, esc, page, charHtml, code } = require('./shell.cjs');
const { DEMO } = require('./demo.cjs'), R = require('./readme-data.cjs'), TOON = require('./cartoon-data.cjs');
const pkg = JSON.parse(fs.readFileSync(repo('package.json'), 'utf8'));
const idx = JSON.parse(fs.readFileSync(repo('stories/scenes/index.json'), 'utf8')), scenes = Array.isArray(idx) ? idx : idx.scenes || Object.values(idx).flat();
const read = f => fs.readFileSync(repo(f), 'utf8').replace(/\r\n/g, '\n').trim();
const pic = (n, alt, w, h) => `<picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/${n}-dark.webp"><img src="docs/img/${n}-light.webp" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy"></picture>`;

exports.build = () => {
  const cast = { all: TOON.COUNT, people: TOON.COUNT - TOON.BEASTS }, films = JSON.parse(read('watch/films.json')), hello = read('stories/hello.char');
  // the group pictures of the popular cast, as the readme shows them
  const groups = [...read('README.md').matchAll(/### ([^\n]+)\n\n<a href="[^"#]*#(\w+)"><img src="[^"]*(docs\/img\/[\w\/-]+\.webp)" width="100%" alt="([^"]+)"/g)].map(m => ({ t: m[1], g: m[2], src: m[3], alt: m[4] }));
  const total = scenes.length, title = 'CharAI: 2D character animation engine and AI agent skill';
  const desc = `Open-source 2D character animation for AI agents. Describe a person or animal once, direct it with a short script, and get walking, talking, running and real physics. ${cast.all} characters, ${total} scenes.`;
  // the demo shows only what directs the scene: no stage or camera lines
  const lines = s => read(`stories/scenes/${s}.char`).split('\n').filter(l => l && !/^(film|stage|#)/.test(l) && !/\bcam:/.test(l)).slice(0, 7).map(l => l.replace(/^(\S+)\s+/, (m, a) => /^[+\d]/.test(a) ? a.padEnd(5) : m)).join('\n');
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
<p class="s-lead">CharAI is an open-source 2D character animation engine, and a skill for AI agents. Your agent describes a person or an animal in one small file. The engine makes them walk, run, talk, fight and laugh, with a camera like in a film.</p>
<div class="s-btns"><a class="s-btn main" href="playground/">Try it in your browser</a><a class="s-btn" href="guide/claude-code.html">Use it with Claude Code</a></div>
</div>
<div class="promo"><video muted loop playsinline autoplay preload="metadata" width="1120" height="772" poster="site/img/this-is-charai.webp" src="media/this-is-charai-small.mp4" aria-label="This is CharAI: people walk, turn, run from zombies, fight, crash a taxi, laugh and dance, and under each shot stands the script that made it"></video><button type="button" class="hold" hidden>Pause</button></div>
</section>

<section class="s-sec big" aria-labelledby="h-last">
<a class="pic" href="watch/the-last-shutter.html" aria-label="Watch The Last Shutter"><img src="site/img/film-the-last-shutter.jpg" width="1280" height="720" alt="The Last Shutter, Part 1: Dani and Leo behind the last shutter, with zombies outside"><span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 4l15 8-15 8z"/></svg></span></a>
<div><h2 id="h-last">New film: The Last Shutter</h2>
<p>A city in panic, a boy with a secret knock, and one last open door. Two and a half minutes in 4K, with voices and music. Its 20 people are in the library.</p>
<div class="s-btns"><a class="s-btn main" href="watch/the-last-shutter.html">Watch the film</a><a class="s-btn" href="watch/">All films</a></div></div>
</section>
<ul class="s-cards more">${['why-is-shivas-throat-blue', 'the-shy-calf', 'dhuk-dhuk', 'the-last-bit-of-pencil'].map(k => films.find(f => f.slug === k)).map(f => `<li><a class="s-card" href="watch/${f.slug}.html"><img src="site/img/film-${f.slug}.jpg" alt="" width="1280" height="720" loading="lazy"><div class="t"><h3>${esc(f.title)}</h3><p>${esc(f.summary)}</p></div></a></li>`).join('')}</ul>

<section class="s-sec" aria-labelledby="h-styles">
<h2 id="h-styles">Four styles, one engine and one script</h2>
<p>People of every style can play in the same film. New characters and new movements come to the cartoon style first.</p>
<div class="styles">${[['cartoon', 'Cartoon', `${TOON.PEOPLE.length} people and ${TOON.ANIMALS.length} animals with big faces, seen from every side`, 'cartoon/'], ['modern', 'Modern', 'Storybook people: heroes, legends, bakers and grandmothers', 'gallery/characters.html'], ['painted', 'Painted', 'Sixteen people with natural proportions and painted light', 'painted/'], ['classic', 'Classic', 'The flat people of version 1', 'gallery/classic-characters.html']].map(([k, t, d, h]) => `<a href="${h}"><img src="docs/img/readme/style-${k}.webp" alt="The ${t.toLowerCase()} style in motion" loading="lazy"><b>${t}</b><span>${d}</span></a>`).join('')}</div>
</section>

<section class="s-sec write" aria-labelledby="h-script">
<div><h2 id="h-script">Write it like a story</h2>
<p>Say who is there, what they do and when. Every action takes a feeling, a way of moving and a speed. You can write the script yourself, click it together, or ask an AI for it.</p>
<div class="s-btns"><a class="s-btn main" href="playground/#story=hello">Open it in the playground</a><a class="s-btn" href="guide/cartoon-style.html">Every word</a></div></div>
${code(charHtml(hello))}
</section>

<section class="s-sec once" aria-labelledby="h-once">
<div><h2 id="h-once">One character, every scene</h2>
<p class="s-lead">Most AI animation draws the character again for every clip, and you pay for it again each time. Here you make a character once and keep it.</p></div>
<a href="gallery/scenes.html#mia">${pic('one-character', 'Ten short clips of the same girl playing at once, each made by its own short script', 1280, 548).replace('<img', '<img class="s-media"')}</a>
<dl><div><dt>The same face in every shot</dt><dd>The look lives in one file, so shot 40 matches shot 1.</dd></div>
<div><dt>Long videos stay cheap</dt><dd>A new scene is a few lines of script. The ${total} ready scenes average 200 bytes each.</dd></div>
<div><dt>The physics is included</dt><dd>Feet stay planted, weight shifts, hair and coats follow. Nobody has to describe that.</dd></div></dl>
</section>

<section class="s-sec show" aria-labelledby="h-show">
<div class="screen"><video muted loop playsinline preload="none" width="1280" height="720" poster="site/img/film-the-firefly.jpg" src="media/the-firefly-720.mp4" aria-label="The Firefly: a firefly lands on a girl's nose while a cat sits on her head"></video><button type="button" class="hold" hidden>Pause</button></div>
<div class="cap"><div><h2 id="h-show">The film that set the look</h2>
<p>Claude Opus 5.6 drew The Firefly in code, with no image or video model. Its style became the look of every CharAI character, and the girl became Mia, who is in the library. The city and the lighting were drawn for this film only: CharAI animates the characters, and the scenery is yours.</p></div>
<div class="s-btns"><a class="s-btn" href="watch/the-firefly.html">Watch in full HD</a><a class="s-btn" href="gallery/characters.html#mia">Meet Mia</a></div></div>
</section>

<section class="s-sec short" aria-labelledby="h-short">
<div><h2 id="h-short">Short scenes to copy</h2><p>${total} small scenes are ready, with people and animals who hug, run and play. Choose one and change it.</p><div class="s-btns"><a class="s-btn" href="gallery/scenes.html">Browse the scenes</a></div></div>
<div class="demo">
<video muted loop playsinline preload="metadata" width="1280" height="720" poster="site/img/demo-${demo[0].slug}.webp" src="media/scenes/${demo[0].slug}.mp4" aria-label="${esc(demo[0].title)}"></video>
<div class="tabs" role="tablist" aria-label="Scenes">${demo.map((d, i) => `<button type="button" role="tab" id="t-${d.slug}" aria-controls="p-${d.slug}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-src="media/scenes/${d.slug}.mp4" data-poster="site/img/demo-${d.slug}.webp" data-alt="${esc(d.title)}">${d.label}</button>`).join('')}</div>
<div class="panels">${demo.map((d, i) => `<div role="tabpanel" id="p-${d.slug}" aria-labelledby="t-${d.slug}"${i ? ' hidden' : ''}><pre><code>${charHtml(d.src).split('\n').map(l => `<span class="l">${l}</span>`).join('')}</code></pre></div>`).join('\n')}</div>
</div>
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
<div class="cast">${[['a', 'Cartoon: everyday people'], ['b', 'Cartoon: people of the city'], ['c', 'Cartoon: gods and legends of India']].map(([k, t]) => `<a href="gallery/characters.html#cartoon"><b>${t}</b><img src="docs/img/readme/cast-cartoon-${k}.webp" alt="${t}" loading="lazy"></a>`).join('\n')}
${groups.map(o => `<a href="gallery/characters.html#${o.g}"><b>${o.t}</b><img src="${o.src}" alt="${o.alt}" loading="lazy"></a>`).join('\n')}</div>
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
.hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:48px;align-items:center;padding:48px 0 24px}
.promo{position:relative;border-radius:18px;overflow:hidden;border:1px solid var(--line)}.promo video{display:block;width:100%;height:auto}.promo .hold{top:16px;bottom:auto}@media (max-width:560px){.promo .hold{top:8px;right:8px;min-height:0;padding:3px 10px;font-size:.8rem}}
.big{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:40px;align-items:center}.big p{color:var(--second)}.big .pic{position:relative;display:block}.big .pic img{display:block;width:100%;height:auto;border-radius:18px}
.play{position:absolute;left:20px;bottom:20px;width:clamp(56px,7vw,84px);aspect-ratio:1;border-radius:50%;background:var(--accent);display:grid;place-items:center}.play svg{width:34px;height:34px;fill:var(--on);margin-left:5px}
.more{margin-top:28px;grid-template-columns:repeat(4,minmax(0,1fr))}
.styles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;margin-top:22px}.styles a{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--card);color:var(--ink);text-decoration:none;padding-bottom:14px}.styles a:hover{border-color:var(--ink)}.styles img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover}.styles b{padding:12px 16px 2px;font-size:1.1rem}.styles span{padding:0 16px;color:var(--second);font-size:.95rem;line-height:1.45}
.write,.short{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:48px;align-items:center}.write p,.short p{color:var(--second)}
@media (max-width:960px){.big,.write,.short{grid-template-columns:minmax(0,1fr);gap:24px}.more,.styles{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:480px){.more{grid-template-columns:minmax(0,1fr)}}
.hero h1{font-size:clamp(2.3rem,4.2vw,3.3rem);line-height:1.04;letter-spacing:-.032em}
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
  const h = f => { const b = fs.readFileSync(repo(f)); const i = b.indexOf('VP8X'); return b.readUIntLE(i + 15, 3) + 1; };
  return [{ file: 'index.html', priority: 1, html: page({ file: 'index.html', title, desc, body: body.replace('ANIMALS_H', h('site/img/cast-animals.webp')), css, bare: true, ld: [soft, site, faq] }) }];
};
