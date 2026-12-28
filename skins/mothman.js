/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A tall quiet night figure with glowing red eyes, feathery antennae and folded moth wings.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'mothman', look: 'v2',
    body: { height: 2.02, weight: 0.2, muscle: 0.3, shoulders: 1.05 },
    motion: { weight: 0.4, energy: 0.3, age: 'adult' },
    skin: '#5a4a50',
    face: { eyes: { color: 'black' }, smile: 0.2, beast: { type: 'moth', palette: { coat: '#51424a', ruff: '#9a8680' }, glow: '#ff3b2f' } },
    hair: { style: 'bald', color: '#51424a' },
    wear: {
      fur: { color: '#51424a', full: true },
      wings: { type: 'moth', color: '#7a6258' },
    },
    shoes: 'bare',
  };
});
