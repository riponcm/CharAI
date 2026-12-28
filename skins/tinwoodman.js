/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// The tin man of the old book: a barrel body, a round riveted head, a funnel hat and an axe.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'tinwoodman', look: 'v2',
    body: { height: 1.82, weight: 0.3 },
    motion: { weight: 0.7, energy: 0.35, age: 'adult' },
    skin: '#b7c3cd',
    face: { kind: 'tin', color: '#b7c3cd', eyes: { color: 'blue', w: 0.19, h: 0.23 }, smile: 0.45, brow: { t: 8, c: '#4a5570', tilt: 0.35 } },
    hair: { style: 'bald' },
    hat: { type: 'funnel', color: '#a9b7c3' },
    wear: {
      machine: { tin: true, color: '#b7c3cd', joint: '#5a6478', trim: '#d9e1e8', heart: '#d8433f' },
      hold: { type: 'axe', color: '#a8703c', blade: '#e4ebf2' },
    },
    shoes: 'bare',
  };
});
