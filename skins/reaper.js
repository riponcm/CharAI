/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A cheerful skeleton reaper in a black hooded robe with violet edges, leaning on a scythe.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'reaper', look: 'v2',
    body: { height: 1.88, weight: 0.05, shoulders: 1.08, head: 1.04 },
    motion: { weight: 0.3, energy: 0.3, age: 'adult' },
    skin: '#eee9da',
    face: { kind: 'skull', color: '#eee9da', glow: '#7ef0d0', smile: 0.6 },
    hat: { type: 'hood', color: '#322b47', trim: '#8a74c4', point: 0.7 },
    hair: { style: 'bald' },
    wear: {
      top: { color: '#322b47', sleeves: 1.8, length: 1.75, flare: 2, bell: 1.4, ragged: true, collar: 'none', trim: '#8a74c4', hem: '#8a74c4' },
      legs: { color: '#322b47', length: 1.6 },
      belt: '#8a74c4',
      hold: { type: 'scythe', color: '#8a5a34', blade: '#cfd8e6', gem: '#8a74c4' },
    },
    shoes: { style: 'boot', color: '#1d1929' },
  };
});
