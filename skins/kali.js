/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Kali, the fierce and protecting mother: deep blue skin, long loose black hair, maroon sari, red hibiscus garland, four arms.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'kali', look: 'v2',
    body: { height: 1.78, weight: 0.16, muscle: 0.5, bust: 0.3, hips: 1.04 },
    motion: { weight: 0.45, energy: 0.65, age: 'adult' },
    skin: '#35698c',
    face: { eyes: { color: 'amber', w: 0.235, h: 0.27 }, nose: 0, jaw: 0.47, chin: 0.98, smile: 0.2, brow: { t: 9, c: '#0e0a16', tilt: -0.45 }, lashes: true, lips: '#d0243c', earrings: '#f0b42a', thirdeye: true, bindi: false },
    hair: { style: 'curls', color: '#120e1a', length: 2.6, fringe: 'none' },
    wear: {
      arms: { back: ['sabre', { pose: 'bless' }] },
      top: { color: '#5e1030', sleeves: 0.6, length: 0.1, collar: 'round', trim: '#e0a02c' },
      legs: { type: 'skirt', color: '#74123a', length: 1.85, wide: 0.6, hem: '#e0a02c' },
      sari: { color: '#74123a', trim: '#e0a02c' },
      garland: { color: '#e0262f', second: '#ff5a48', leaf: '#3f8a45', length: 1.8 },
      necklace: '#f0b42a',
      bangles: { color: '#f0b42a', trim: '#e0262f' },
      anklets: { color: '#f0b42a' },
      hold: { type: 'trident', hand: 'far', color: '#a8702a' },
    },
    shoes: 'bare',
  };
});
