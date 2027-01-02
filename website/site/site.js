// CharAI website: menu, copy buttons and the home page demo. Every page also works without it.
(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const menu = $('.s-menu'), nav = $('.s-nav');
  if (menu && nav) {
    const set = on => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); };
    menu.addEventListener('click', () => set(!nav.classList.contains('open')));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); menu.focus(); } });
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* fall through */ }
    const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = 0;
    document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* no clipboard */ } t.remove(); return ok;
  }
  $$('.s-copy').forEach(b => b.addEventListener('click', async () => {
    const ok = await copy($('pre', b.parentNode).textContent.trim()), was = b.textContent;
    b.textContent = ok ? 'Copied' : 'Select and copy'; setTimeout(() => { b.textContent = was; }, 1600);
  }));
  // demo: one clip plays, its script shows under it
  const demo = $('.demo');
  if (demo) {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, v = $('video', demo), tabs = $$('[role=tab]', demo);
    if (still) v.controls = true;
    const show = (b, play) => {
      tabs.forEach(x => { const on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
      v.poster = b.dataset.poster; v.src = b.dataset.src; v.setAttribute('aria-label', b.dataset.alt);
      if (play) v.play().catch(() => {});
    };
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => show(b, true));
      b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); show(n, true); });
    });
    if (!still) v.play().catch(() => {});
  }
  // the big film: plays while it is on screen, unless the visitor paused it or asked for less motion
  for (const box of $$('.promo, .show')) {
    const film = $('video', box), hold = $('.hold', box); if (!film || !hold) continue;
    let stopped = matchMedia('(prefers-reduced-motion: reduce)').matches, seen = false;
    const go = () => { if (seen && !stopped) film.play().catch(() => {}); else film.pause(); hold.textContent = stopped ? 'Play' : 'Pause'; };
    hold.hidden = false; hold.addEventListener('click', () => { stopped = !stopped; go(); });
    new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; go(); }, { threshold: 0.25 }).observe(film);
    go();
  }
})();
