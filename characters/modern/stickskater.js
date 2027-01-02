/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickskater', look: 'v2', body: { height: 1.48, head: 1.36, legs: 0.86, neck: 0.8 }, motion: { weight: 0.25, energy: 0.9, age: 'teen' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'dots', nose: true }, face: { smile: 0.7, blush: 0.8 }, hair: { style: 'bob', color: '#d8642f' }, hat: { type: 'beanie', color: '#3b6fd0', trim: '#ffd24a' },
    wear: { top: { color: '#ffd24a', sleeves: 0.6, loose: 1.4, length: 0.2, mark: { type: 'bolt', color: '#3b6fd0' } }, legs: { type: 'shorts', color: '#39415c', length: 0.85, wide: 1 }, hold: { type: 'skateboard', color: '#e8503a' } }, shoes: { style: 'sneaker', color: '#e8503a' } };
});
