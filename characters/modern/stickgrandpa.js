/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickgrandpa', look: 'v2', body: { height: 1.5, head: 1.36, legs: 0.86, neck: 0.8 }, motion: { weight: 0.5, energy: 0.25, age: 'old' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'dots', nose: true }, face: { smile: 0.6, beard: '#e9ebf0', wrinkles: true, glasses: 'round' }, hair: { style: 'bald' },
    wear: { top: { color: '#4f8a6a', sleeves: 1.8, buttons: '#f6e2a8' }, legs: { type: 'trousers', color: '#7a6a5a' }, cane: '#a9713e' } };
});
