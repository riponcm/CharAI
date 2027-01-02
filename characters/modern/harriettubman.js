/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Harriet Tubman: short and strong, plain red tied headwrap, ochre shawl, dark plum dress, sturdy boots, lantern.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'harriettubman', look: 'v2',
    body: { height: 1.56, weight: 0.3, belly: 0.05, bust: 0.4, shoulders: 1.06, muscle: 0.3 },
    motion: { weight: 0.7, energy: 0.5, age: 'adult' },
    skin: '#7d4b30',
    face: { eyes: { color: 'brown', w: 0.205, h: 0.245 }, nose: 15, jaw: 0.62, smile: 0.3, blush: 0.4, lips: '#8a4034', brow: { t: 9, c: '#241618', tilt: -0.15 } },
    hair: { style: 'curly', color: '#241618' },
    hat: { type: 'headwrap', color: '#b23a30' },
    wear: {
      top: { color: '#63304f', sleeves: 1.8, length: 0.1, collar: 'round', trim: '#f0e2c4', cuff: '#f0e2c4', buttons: 3 },
      legs: { type: 'skirt', color: '#63304f', length: 1.85, wide: 1, waist: true },
      belt: '#3a2230',
      shawl: '#d2973c',
      hold: { type: 'lantern', color: '#4a3a34', gem: '#ffd36a' },
    },
    shoes: { style: 'boot', color: '#3a2a26' },
  };
});
