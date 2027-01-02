/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Tom Sawyer: tousled sandy hair, freckles, straw hat, cream shirt, one brace, rolled brown trousers, bare feet, wide paintbrush.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'tomsawyer', look: 'v2',
    body: { height: 1.42, weight: 0.14 },
    motion: { weight: 0.2, energy: 0.9, age: 'child' },
    skin: '#f2bd96',
    face: { eyes: { color: 'green', w: 0.23, h: 0.28 }, nose: 14, jaw: 0.56, smile: 1, freckles: true, brow: { t: 8, c: '#9a5a2a', tilt: -0.25 } },
    hair: { style: 'short', color: '#d08a34', fringe: 'full', cowlick: true },
    hat: { type: 'straw', color: '#efc25c', band: '#c8433a' },
    wear: {
      top: { color: '#fbf1d8', sleeves: 1.4, length: 0.1, collar: 'flat', cuff: true, buttons: 3, trim: '#e2cfa4' },
      strap: { color: '#7a4226', bag: false },
      legs: { color: '#8a5a3a', length: 1.35, cuff: '#a87a54', waist: true },
      belt: '#5a3624',
      hold: { type: 'paintbrush', color: '#b8793c' },
    },
    shoes: 'bare',
  };
});
