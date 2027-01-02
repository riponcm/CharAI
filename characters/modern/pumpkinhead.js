/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A tall lanky pumpkin-headed man with a glowing grin, vine-green scarf, long brown coat and a lantern.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'pumpkinhead', look: 'v2',
    body: { height: 1.8, weight: 0.02, hips: 0.86, legs: 1.1, head: 1.1, shoulders: 0.95 },
    motion: { weight: 0.25, energy: 0.65, age: 'adult' },
    skin: '#ee8420',
    face: { kind: 'pumpkin', color: '#ee8420', glow: '#ffd94a', smile: 1 },
    hair: { style: 'bald' },
    wear: {
      top: { color: '#7a4a2c', sleeves: 1.8, length: 0.95, flare: 1.4, ragged: true, collar: 'none', lapel: true, under: '#d9a640', buttons: 3, trim: '#c98f3c' },
      legs: { color: '#3b3346', length: 1.85, wide: 0 },
      scarf: { color: '#4f9a3c', length: 1.4, stripe: '#9fcf4a' },
      hold: { type: 'lantern', color: '#4a3b2c', gem: '#ffd34d' },
    },
    shoes: { style: 'curl', color: '#3a2618', sole: '#c98f3c' },
  };
});
