// props/box.js - a heavy cardboard box, carried in both arms. Grip contract: docs/PROPS.md.
(function (g) {
  'use strict';
  // a cardboard box seen from the person's three-quarter camera: x forward, y up, z to the near side (metres)
  function solid(iso, size) {
    const w = size[0] / 2, h = size[1] / 2, d = size[2] / 2;
    const P = (pts) => pts.map(p => iso(p[0] * d, p[1] * h, p[2] * w).map(v => Math.round(v * 10) / 10).join(' ')).join('L');
    const lw = Math.max(1.6, Math.abs(iso(0, size[1], 0)[1]) * 0.035);
    const face = (pts, fill) => `<path d="M${P(pts)}Z" fill="${fill}" stroke="#3a2618" stroke-width="${lw.toFixed(1)}" stroke-linejoin="round"/>`;
    const tape = (pts, fill) => `<path d="M${P(pts)}Z" fill="${fill}"/>`;
    return face([[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]], '#dcb67c') +
      face([[1, 1, -1], [1, -1, -1], [1, -1, 1], [1, 1, 1]], '#a87f4e') +
      face([[-1, 1, 1], [1, 1, 1], [1, -1, 1], [-1, -1, 1]], '#c49a62') +
      tape([[-1, 1, -0.16], [1, 1, -0.16], [1, 1, 0.16], [-1, 1, 0.16]], '#e8d2a4') +
      tape([[1, 1, -0.16], [1, 1, 0.16], [1, 0.35, 0.16], [1, 0.35, -0.16]], '#c9ac7c') +
      `<path d="M${P([[-1, 0.62, 1], [1, 0.62, 1]])}" fill="none" stroke="#8a6a3e" stroke-width="${(lw * 0.7).toFixed(1)}"/>`;
  }
  (g.CharProps = g.CharProps || {}).box = {
    name: 'box', base: [0, 20], size: [52, 40], weight: 0.6, hang: false,
    grips: { near: [-24, 2], far: [24, 2] },   // a hand on each side
    carry: true,   // v2 people hold it against the belly; then ctx.iso and ctx.size draw it in space
    draw(t, ctx) {
      if (ctx && ctx.iso) return solid(ctx.iso, ctx.size);
      return '<rect x="-26" y="-20" width="52" height="40" rx="2" fill="#c49a62" stroke="#5c4223" stroke-width="2"/>' +
        '<path d="M-26 -12L26 -12M-6 -20L-6 -12M6 -20L6 -12" stroke="#8a6a3e" stroke-width="2"/>';
    },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
