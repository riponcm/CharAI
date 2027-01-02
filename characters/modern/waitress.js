/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Diner waitress: mint dress with white collar and apron, paper cap, curled dark hair, red lips, tray with shake and burger.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'waitress', look: 'v2',
    body: { height: 1.64, weight: 0.24, bust: 0.45, hips: 1.08 },
    motion: { weight: 0.4, energy: 0.8, age: 'adult' },
    skin: '#d99c76',
    face: { eyes: { color: 'brown' }, nose: 13, jaw: 0.52, cheek: 0.98, smile: 0.8, lashes: true, lips: '#d22c34', brow: { t: 7, c: '#2a1a18' }, earrings: '#fbf8f0' },
    hair: { style: 'curls', color: '#2c1c1c', fringe: 'side' },
    hat: { type: 'diner', color: '#fbf8f0', trim: '#e2505a' },
    wear: {
      top: { color: '#7fd0b8', sleeves: 0.6, length: 0.1, collar: 'flat', trim: '#fbf8f0', cuff: '#fbf8f0', buttons: 2, buttonColor: '#fbf8f0' },
      legs: { type: 'skirt', color: '#7fd0b8', length: 1.15, wide: 0.7, hem: '#fbf8f0' },
      apron: '#fbf8f0',
      belt: '#fbf8f0',
      socks: { color: '#fbf6ea', length: 0.3 },
      hold: { type: 'tray', load: 'both' },
    },
    shoes: { style: 'sneaker', color: '#fbf6ea', sole: '#e2505a' },
  };
});
