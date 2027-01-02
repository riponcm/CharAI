// films/case-pinch/props/table.js - a small side table, top 185 px up. Grip = middle of the top surface.
(function (g) {
  'use strict';
  (g.CharProps = g.CharProps || {}).table = {
    name: 'table', base: [0, 185], size: [150, 185], weight: 0.4, hang: false,
    draw() {
      const w = '#9a6a3e', d = '#4a2c12';
      return `<rect x="-62" y="8" width="9" height="177" rx="3" fill="${w}" stroke="${d}" stroke-width="2"/>` +
        `<rect x="53" y="8" width="9" height="177" rx="3" fill="${w}" stroke="${d}" stroke-width="2"/>` +
        `<rect x="-60" y="10" width="120" height="12" fill="#7d5230" stroke="${d}" stroke-width="1.5"/>` +
        `<rect x="-75" y="0" width="150" height="11" rx="3" fill="${w}" stroke="${d}" stroke-width="2"/>`;
    },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
