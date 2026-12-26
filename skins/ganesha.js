/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Ganesha: elephant head with one broken tusk, round belly, orange dhoti and four arms with axe, lotus, sweets and blessing.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'ganesha', look: 'v2',
    body: { height: 1.52, weight: 0.85, belly: 0.85, head: 1.04, legs: 0.92 },
    motion: { weight: 0.6, energy: 0.5, age: 'adult' },
    skin: '#e9a08c',
    face: {
      smile: 0.6, eyes: { color: 'brown' },
      beast: { trunk: { side: 'far', len: 0.95 }, tusks: { color: '#fff8ea', broken: 'near' }, ears: { type: 'fan' }, palette: { coat: '#e9a08c', inner: '#f8c2b4' } },
      paint: { type: 'tilak', color: '#fff3e0', dot: '#d8332c' },
    },
    hair: { style: 'bald' },
    hat: { type: 'mukut', color: '#f0b42a', gem: '#d8332c', trim: '#1f9d8a', tall: 0.85 },
    wear: {
      arms: { back: [{ hold: 'axe', side: 'far' }, { hold: { type: 'lotus', color: '#f27ea6' }, side: 'near' }] },
      legs: { type: 'dhoti', color: '#f07a1e', length: 1.78, wide: 1.1 },
      stole: { color: '#c8302c', trim: '#f6cf5a' },
      beads: { color: '#f0b42a', neck: false },
      hold: { type: 'sweets', hand: 'far' },
      anklets: { color: '#f0b42a' },
    },
    shoes: 'bare',
  };
});
