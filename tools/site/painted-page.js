(() => {
  const $ = s => document.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)], cv = $('#cv'), msg = $('#msg'), say = $('#say'), box = $('#file');
  const BEGIN = 1.6, state = { name: 'wren', act: 'wave()', view: 'threequarter', mood: 'happy' };   // the turn at the start is over by BEGIN: that is where the loop starts
  let person = null, film = null, t = BEGIN, last = 0, paused = false, seen = true, busy = false, redraw = false;
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(Error('could not load ' + src)); document.head.append(s); });
  const press = (group, b) => all('button', group).forEach(x => x.setAttribute('aria-pressed', x === b));
  // the file as people like to read it: one line for each part
  const text = p => { const one = v => JSON.stringify(v).replace(/([,:])(?=(?:[^"]*"[^"]*")*[^"]*$)/g, '$1 ').replace(/^\{/, '{ ').replace(/\}$/, ' }'); return '{\n' + Object.entries(p).map(([k, v]) => k === 'wear' ? '  "wear": {\n' + Object.entries(v).map(([a, b]) => `    ${JSON.stringify(a)}: ${one(b)}`).join(',\n') + '\n  }' : `  ${JSON.stringify(k)}: ${one(v)}`).join(',\n') + '\n}'; };
  const get = (o, k) => k.split('.').reduce((a, b) => a && a[b], o), bottom = p => p.wear.skirt ? 'skirt' : 'trousers';
  function fillKnobs() { for (const i of all('[data-k]')) { const k = i.dataset.k, v = k === 'bottom' ? person.wear[bottom(person)].color : get(person, k); if (v !== undefined) i.value = v; else if (k === 'stance') i.value = 'hang'; } }
  function script() {
    const go = !state.act ? '' : /^(walk|run)/.test(state.act), view = go ? 'side' : state.view, len = go ? 7.5 : 14;
    return `film "painted" ${len}s\nactor A = painted ${person.name} at 0\n0 A: face(${state.mood})${view === 'side' ? '' : `\n0 A: turn(to=${view})`}${state.act ? `\n${go ? BEGIN : BEGIN + .5} A: ${state.act}` : ''}`;
  }
  // where the action is over: the last moment a hand, a foot or the head still moves on its own
  function length(f) { if (!state.act) return BEGIN + 6; if (/^(walk|run)/.test(state.act)) return f.duration - .3; const at = s => { const j = f.joints('A', s); return [...j.arms.map(a => a.wrist), j.head, ...j.legs.map(l => l.ankle)].flat(); }; let end = BEGIN + 2, a = at(BEGIN); for (let s = BEGIN; s < f.duration; s += .1) { const b = at(s); if (b.some((v, i) => Math.abs(v - a[i]) > .012)) end = s; a = b; } return Math.min(f.duration - .05, /say/.test(state.act) ? Math.max(end, BEGIN + 4.2) : end + .9); }
  function make(keep) {
    const bad = CharPainted.check(person); if (bad.length) { msg.textContent = bad.join('\n'); msg.className = 'p-msg bad'; return; }
    msg.textContent = 'No mistakes.'; msg.className = 'p-msg';
    film = CharPainted.film(script(), { width: 1280, height: 720, people: { [person.name]: person }, follow: 'A' }); film.end = length(film); if (!keep || t > film.end) t = BEGIN; redraw = true;
    if (film.problems.length) { msg.textContent = film.problems.join('\n'); msg.className = 'p-msg bad'; }
  }
  function choose(n) { person = CharPainted.people()[n]; state.name = n; box.value = text(person); fillKnobs(); make(); }
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000); last = now; if (!film || busy || !seen) return;
    if (!paused) { t += dt; if (t > film.end) t = BEGIN; } if (!paused || redraw) { redraw = false; film.draw(cv, t); }
  }
  const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); };
  async function record(b) {
    const types = ['video/mp4;codecs=avc1.4d401f', 'video/webm;codecs=vp8', 'video/webm'], type = window.MediaRecorder && types.find(x => MediaRecorder.isTypeSupported(x)); if (!type || !cv.captureStream) { say.textContent = 'This browser cannot save video. Chrome and Edge can.'; return; }
    busy = true; b.disabled = true; const parts = [], stream = cv.captureStream(30), rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8e6 }), done = new Promise(r => rec.onstop = r); rec.ondataavailable = e => e.data.size && parts.push(e.data);
    try { film.draw(cv, BEGIN); rec.start(250); const t0 = performance.now(), len = film.end - BEGIN; await new Promise(r => { const step = () => { const s = (performance.now() - t0) / 1000; film.draw(cv, BEGIN + Math.min(s, len)); say.textContent = `Recording ${Math.min(100, Math.round(s / len * 100))}%. Keep this tab open.`; s < len ? setTimeout(step, 1000 / 30) : r(); }; step(); }); rec.stop(); await done;
      save(new Blob(parts, { type }), `charai-${person.name}.${type.includes('mp4') ? 'mp4' : 'webm'}`); say.textContent = 'Video saved. In its description, please credit: Characters: CharAI by riponcm, https://github.com/riponcm/CharAI (CC BY 4.0)';
    } catch (e) { say.textContent = 'The video could not be saved: ' + e.message; } finally { stream.getTracks().forEach(x => x.stop()); busy = false; b.disabled = false; last = performance.now(); }
  }
  const copy = async (s, b) => { const was = b.dataset.t || (b.dataset.t = b.textContent); try { await navigator.clipboard.writeText(s); b.textContent = 'Copied'; } catch (e) { b.textContent = 'Could not copy'; } setTimeout(() => b.textContent = was, 1600); };
  say.textContent = 'Loading the painter.';
  load('CHAR_JS').then(() => load('PAINTED_JS')).then(() => {
    say.textContent = ''; const want = location.hash.slice(1), first = CharPainted.people()[want] ? want : 'wren'; press($('#who'), $(`#who [data-n="${first}"]`)); choose(first); requestAnimationFrame(frame);
    $('#who').onclick = e => { const b = e.target.closest('button'); if (!b || busy) return; press($('#who'), b); choose(b.dataset.n); history.replaceState(null, '', '#' + b.dataset.n); };
    $('#acts').onclick = e => { const b = e.target.closest('button'); if (!b || busy) return; press($('#acts'), b); state.act = b.dataset.a; paused = false; $('#pause').textContent = 'Pause'; $('#pause').setAttribute('aria-pressed', false); say.textContent = b.dataset.v ? 'Walking and running are shown from the side.' : ''; make(); };
    $('#views').onclick = e => { const b = e.target.closest('button'); if (!b || busy) return; press($('#views'), b); state.view = b.dataset.v; make(); };
    $('#mood').onchange = e => { state.mood = e.target.value; make(true); };
    $('#knobs').oninput = e => { const k = e.target.dataset.k; if (!k || busy) return; const v = e.target.type === 'range' ? +e.target.value : e.target.value; if (k === 'bottom') person.wear[bottom(person)].color = v; else { const q = k.split('.'), z = q.pop(); q.reduce((a, b) => a[b], person)[z] = v; } box.value = text(person); make(true); };
    let wait; box.oninput = () => { clearTimeout(wait); wait = setTimeout(() => { if (busy) return; let p; try { p = JSON.parse(box.value); } catch (e) { msg.textContent = 'This is not valid JSON yet: ' + e.message; msg.className = 'p-msg bad'; return; } person = p; if (!CharPainted.check(p).length) fillKnobs(); make(true); }, 250); };
    $('#pause').onclick = e => { paused = !paused; e.target.textContent = paused ? 'Play' : 'Pause'; e.target.setAttribute('aria-pressed', paused); };
    $('#png').onclick = () => cv.toBlob(b => save(b, `charai-${person.name}.png`)); $('#vid').onclick = e => record(e.target);
    $('#copy').onclick = e => copy(box.value, e.target); $('#undo').onclick = () => choose(state.name);
    $('#ask').onclick = e => copy(`Read https://charai.dev/guide/painted-people.html and write one new painted person for CharAI as a JSON file in the same form as the example below. The person: (describe them in one sentence: age, job, mood, one thing people will remember). Use an original design. Give me only the JSON, so I can paste it into https://charai.dev/painted/\n\nExample:\n${box.value}`, e.target);
    if (window.IntersectionObserver) new IntersectionObserver(x => seen = x[0].isIntersecting).observe(cv);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) $('#pause').click();
  }).catch(e => { say.textContent = 'The painter did not load: ' + e.message; });
})();
