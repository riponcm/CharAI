/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A lean, sharp detective in a deerstalker and a check cape coat, with a pipe and a magnifying glass.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'sherlock', look: 'v2',
    body: { height: 1.83, weight: 0, shoulders: 0.98, neck: 1.1, legs: 1.06 },
    motion: { weight: 0.4, energy: 0.55, age: 'adult' },
    skin: '#eab994',
    face: { eyes: { color: 'grey', w: 0.195, h: 0.235 }, nose: { bridge: true }, jaw: 0.5, chin: 1.07, cheek: 0.84, smile: 0.15, brow: { t: 9, c: '#3b2619' }, pipe: '#8a5327' },
    hair: { style: 'short', color: '#3b2619', fringe: 'side' },
    hat: { type: 'deerstalker', color: '#a98553', band: '#6f4f31', trim: '#6f4f31' },
    wear: {
      top: { color: '#a98553', sleeves: 1.8, length: 1.1, flare: 1, collar: 'flat', buttons: 3, pattern: 'check', trim: '#6f4f31' },
      legs: { color: '#3d3b45', length: 1.85, wide: 0.1 },
      cape: { color: '#8a6a42', length: 0.45 },
      scarf: '#a8323c',
      hold: { type: 'magnifier', color: '#5a3a22', blade: '#e0a63a' },
    },
    shoes: { style: 'shoe', color: '#3a241a' },
  };
});
