/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickgrandma', look: 'v2', body: { height: 1.44, head: 1.36, legs: 0.86, neck: 0.8 }, motion: { weight: 0.5, energy: 0.25, age: 'old' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'dots', nose: true, lips: '#c4506a' }, face: { smile: 0.8, wrinkles: true, blush: 0.8, glasses: 'round' }, hair: { style: 'bun', color: '#d6d9e2', tie: '#8a5ab8' },
    wear: { top: { color: '#8a5ab8', sleeves: 1.8 }, legs: { type: 'skirt', color: '#8a5ab8', length: 1.35, wide: 0.9, trim: '#e4c8f4' }, scarf: '#f0c24a' } };
});
