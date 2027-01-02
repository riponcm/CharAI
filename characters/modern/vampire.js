/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A tall pale vampire with sleek hair, fangs, a black suit, a crimson vest and a high-collared cape.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'vampire', look: 'v2',
    body: { height: 1.80, weight: 0.08, shoulders: 1.12, neck: 1.08, legs: 1.07 },
    motion: { weight: 0.3, energy: 0.35, age: 'adult' },
    skin: '#d5c6e6',
    face: { eyes: { color: 'amber', white: '#f8f2ff', w: 0.2, h: 0.215 }, nose: { bridge: true }, jaw: 0.48, chin: 1.08, cheek: 0.84, fangs: true, smile: 0.5, blush: 0, lips: '#8a2d55', ears: 'elf', brow: { t: 8, c: '#211a35' } },
    hair: { style: 'buzz', fringe: 'none', color: '#2b2346' },
    wear: {
      top: { color: '#f4f0f8', sleeves: 1.8 },
      vest: '#b8203c',
      legs: { color: '#3a3552', length: 1.85 },
      robe: { color: '#2b2740', trim: '#6b6390', open: true, length: 0.7 },
      cape: { color: '#c41f3e', length: 1.0 }, highcollar: '#d4233f',
      pendant: { color: '#ffcb3d', shape: 'diamond' },
    },
    shoes: { style: 'shoe', color: '#1c1826' },
  };
});
