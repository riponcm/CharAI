/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Jazz trumpeter, New Orleans 1930s: burgundy double-breasted suit, small-brim hat, bow tie, white handkerchief, golden trumpet.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'jazztrumpeter', look: 'v2',
    body: { height: 1.72, weight: 0.48, belly: 0.2, shoulders: 1.05 },
    motion: { weight: 0.55, energy: 0.75, age: 'adult' },
    skin: '#6c4130',
    face: { eyes: { color: 'brown', w: 0.21, h: 0.255 }, nose: 25, jaw: 0.62, chin: 0.95, cheek: 1.03, smile: 1, lips: '#94483e', brow: { t: 9, c: '#171012' }, blush: 0.6 },
    hair: { style: 'buzz', color: '#171012' },
    hat: { type: 'fedora', color: '#4a2430', band: '#f2c14e' },
    wear: {
      top: { color: '#8e2440', sleeves: 1.8, length: 0.45, lapel: true, under: '#fbf3df', double: true, cuff: '#fbf3df' },
      bowtie: '#f2c14e',
      legs: { color: '#7a1f38', length: 1.85, wide: 0.45 },
      hold: { type: 'trumpet', hand: 'far' },
      hold2: { type: 'handkerchief', hand: 'near' },
    },
    shoes: { style: 'shoe', color: '#2a1a18', sole: '#fbf3df' },
  };
});
