// The star of the "Star it. Share it." card: an outline that fills when the cast jumps. Film pixels: the card is y 340..640.
(() => {
  const dark = window.__theme === 'dark', on = dark ? '#f08a4b' : '#c2410c', off = dark ? '#8a847a' : '#7b7266';
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;left:590px;top:372px;width:64px;height:64px;z-index:5';
  const d = 'M32 5l8.2 17.4 19 2.5-14 13.1 3.6 18.9L32 47.6 15.2 56.9l3.6-18.9-14-13.1 19-2.5z';
  document.body.appendChild(el);
  const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  window.__frame = t => {
    const fill = ease((t - 1.35) / 0.18) * (1 - ease((t - 4.5) / 0.4)), k = t - 1.35;
    const pop = k > 0 && k < 1.2 ? 1 + 0.42 * Math.exp(-4.5 * k) * Math.cos(13 * k) * ease(k / 0.06) : 1, rot = k > 0 && k < 1.2 ? 16 * Math.exp(-4 * k) * Math.sin(12 * k) : 0;
    el.style.transform = 'rotate(' + rot.toFixed(2) + 'deg) scale(' + pop.toFixed(3) + ')';
    el.innerHTML = '<svg width="64" height="64" viewBox="0 0 64 64"><path d="' + d + '" fill="' + on + '" fill-opacity="' + fill.toFixed(3) + '" stroke="' + (fill > 0.5 ? on : off) + '" stroke-width="3" stroke-linejoin="round"/></svg>';
  };
})();
