/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickrocker', look: 'v2', body: { height: 1.56, head: 1.32, legs: 0.86, neck: 0.8 }, motion: { weight: 0.3, energy: 0.9, age: 'adult' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'big', lips: '#7a2a6a' }, face: { smile: 0.6, lashes: true }, hair: { style: 'spiky', color: '#c83a8a' },
    wear: { top: { color: '#2a2634', sleeves: 0.4, mark: { type: 'bolt', color: '#ffd24a' } }, legs: { type: 'skirt', color: '#d8433a', length: 0.6, wide: 0.9 }, hold: { type: 'guitar', color: '#ef8a2f' } }, shoes: { style: 'boot', color: '#2a2634' } };
});
