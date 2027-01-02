(() => {
  const $ = s => document.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)], cv = $('#cv'), msg = $('#msg'), say = $('#say'), box = $('#file');
  const state = { name: 'juno', pet: false, act: 'wave(face=laugh)', len: 3.4, label: 'Wave' };
  let film = null, t = 0, last = 0, paused = false, seen = true, busy = false, redraw = false;
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(Error('could not load ' + src)); document.head.append(s); });
  const press = (group, b) => all('button', group).forEach(x => x.setAttribute('aria-pressed', x === b));
  const val = id => $(id).value, id = n => n[0].toUpperCase() + n.slice(1);
  function script() {
    const face = val('#mood'), friend = val('#friend'), A = id(state.name), F = friend && friend === state.name ? A + '2' : friend && id(friend), l = [], place = `place ${val('#place')}${val('#light') === 'day' ? '' : ' ' + val('#light')}`, pets = CharCartoon.animals();
    let act = state.act, len = state.len, at = friend ? -260 : 0;
    if (state.pet) { act = 'walk(to=360)'; len = 7; at = -500; } else if (act === 'WALK') { act = `walk(to=${friend ? 0 : 520}, mood=${val('#walk')}${face ? `, face=${face}` : ''})`; at = friend ? -900 : -520; } else if (act === 'RUN') { act = 'run(to=1100)'; at = -1100; } else if (face && !/face=/.test(act)) act = act.replace(/^(\w+)\(/, (m, n) => n === 'say' ? m : `${n}(face=${face}${/^\w+\(\)/.test(act) ? '' : ', '}`); else if (face) act = act.replace(/face=\w+/, 'face=' + face);
    if (face && /^say/.test(act)) act = `face(${face}), ` + act;
    if (/^(walk|run)/.test(act) && !state.pet) { const probe = CharCartoon.film(`film "x" 60s\nactor A = cartoon ${state.name} at ${at}\n0 A: ${act}`); let e = 60; while (e > .5 && Math.abs(probe.at('A', e - .1) - probe.at('A', 60)) < 1) e -= .1; len = Math.ceil((e + 1) * 2) / 2; }
    l.push(`film "${state.label}"`, place, `actor ${A} { who = cartoon ${state.name}, x = ${at} }`); if (friend) l.push(`actor ${F} { who = cartoon ${friend}, x = 320, facing = left }`);
    l.push('', `scene "${state.label}" ${len}s {`, `  0.3  ${A}: ${act}`); if (friend) l.push(pets.includes(friend) ? `  1    ${F}: look()` : `  1.4  ${F}: ${{ Wave: 'wave(face=happy)', Laugh: 'bellylaugh()', Dance: 'dance()', Cheer: 'cheer()', Namaste: 'namaste()', Sit: 'sit()', Sword: 'block(item=shield, hand=left)', Talk: 'listen()' }[state.label] || 'face(happy)'}`); if (/^run/.test(act)) l.push(`  0    camera: follow(${A})`); l.push('}');
    return l.join('\n');
  }
  function make(keep) { film = CharCartoon.film(box.value, { width: 1280, height: 720 }); const l = [...film.problems, ...film.notes.map(n => 'Note, ' + n)]; msg.textContent = l.join('\n') || 'No mistakes.'; msg.className = film.problems.length ? 'p-msg bad' : 'p-msg'; if (!keep || t > film.duration) t = 0; redraw = true; }
  const write = keep => { box.value = script(); make(keep); };
  function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000); last = now; if (!film || busy || !seen) return; if (!paused) { t += dt; if (t > film.duration) t = 0; } if (!paused || redraw) { redraw = false; film.draw(cv, t); } }
  const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); };
  async function record(b) {
    const types = ['video/mp4;codecs=avc1.4d401f', 'video/webm;codecs=vp8', 'video/webm'], type = window.MediaRecorder && types.find(x => MediaRecorder.isTypeSupported(x)); if (!type || !cv.captureStream) { say.textContent = 'This browser cannot save video. Chrome and Edge can.'; return; }
    busy = true; b.disabled = true; const parts = [], stream = cv.captureStream(30), rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8e6 }), done = new Promise(r => rec.onstop = r); rec.ondataavailable = e => e.data.size && parts.push(e.data);
    try { film.draw(cv, 0); rec.start(250); const t0 = performance.now(), len = film.duration; await new Promise(r => { const step = () => { const s = (performance.now() - t0) / 1000; film.draw(cv, Math.min(s, len)); say.textContent = `Recording ${Math.min(100, Math.round(s / len * 100))}%. Keep this tab open.`; s < len ? setTimeout(step, 1000 / 30) : r(); }; step(); }); rec.stop(); await done;
      save(new Blob(parts, { type }), `charai-${state.name}.${type.includes('mp4') ? 'mp4' : 'webm'}`); say.textContent = 'Video saved. Credit is optional for creators: Made with CharAI 2D Animation Engine. Companies and apps please write: Characters: CharAI by riponcm, https://github.com/riponcm/CharAI (CC BY 4.0)';
    } catch (e) { say.textContent = 'The video could not be saved: ' + e.message; } finally { stream.getTracks().forEach(x => x.stop()); busy = false; b.disabled = false; last = performance.now(); }
  }
  const copy = async (s, b) => { const was = b.dataset.t || (b.dataset.t = b.textContent); try { await navigator.clipboard.writeText(s); b.textContent = 'Copied'; } catch (e) { b.textContent = 'Could not copy'; } setTimeout(() => b.textContent = was, 1600); };
  function choose(b) { press($('#who'), b); state.name = b.dataset.n; state.pet = !!b.dataset.pet; all('button', $('#acts')).forEach(x => x.disabled = state.pet); $('#sheet').href = `../site/img/sheets/cartoon-${state.pet ? 'animals' : state.name}.webp`; if (state.pet) state.label = 'Walk'; say.textContent = state.pet ? 'Animals walk, look and sleep. Pick a person for the other actions.' : ''; write(); }
  say.textContent = 'Loading the characters.';
  load('CARTOON_JS').then(() => {
    say.textContent = ''; const want = location.hash.slice(1); choose($(`#who [data-n="${/^\w+$/.test(want) ? want : 'juno'}"]`) || $('#who button')); requestAnimationFrame(frame);
    const go = () => { paused = false; $('#pause').textContent = 'Pause'; $('#pause').setAttribute('aria-pressed', false); };
    $('#who').onclick = e => { const b = e.target.closest('button'); if (!b || busy) return; choose(b); history.replaceState(null, '', '#' + b.dataset.n); const r = cv.getBoundingClientRect(); if (r.bottom < 200 || r.top > innerHeight - 200) cv.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    $('#acts').onclick = e => { const b = e.target.closest('button'); if (!b || busy) return; press($('#acts'), b); state.act = b.dataset.a; state.len = +b.dataset.d; state.label = b.textContent; go(); write(); };
    for (const s of ['#place', '#light', '#mood', '#walk', '#friend']) $(s).onchange = () => { if (busy) return; if (s === '#walk') { state.act = 'WALK'; state.label = 'Walk'; press($('#acts'), all('button', $('#acts')).find(b => b.dataset.a === 'WALK')); } write(s === '#place' || s === '#light'); };
    let wait; box.oninput = () => { clearTimeout(wait); wait = setTimeout(() => busy || make(true), 250); };
    $('#pause').onclick = e => { paused = !paused; e.target.textContent = paused ? 'Play' : 'Pause'; e.target.setAttribute('aria-pressed', paused); };
    $('#png').onclick = () => cv.toBlob(b => save(b, `charai-${state.name}.png`)); $('#vid').onclick = e => record(e.target); $('#copy').onclick = e => copy(box.value, e.target);
    $('#example').onclick = () => { if (busy) return; box.value = 'EXAMPLE'; go(); make(); cv.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
    $('#ask').onclick = e => copy(`Read https://charai.dev/guide/write-a-script.html and write one short scene for the CharAI cartoon style, in the same form as the example below. The story: (say it in one sentence). Give me only the script, so I can paste it into https://charai.dev/cartoon/\n\nExample:\n${'EXAMPLE'}`, e.target);
    if (window.IntersectionObserver) new IntersectionObserver(x => seen = x[0].isIntersecting).observe(cv);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) $('#pause').click();
  }).catch(e => { say.textContent = 'The characters did not load: ' + e.message; });
})();
