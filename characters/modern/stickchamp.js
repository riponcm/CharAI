/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickchamp', look: 'v2', body: { height: 1.76, head: 1.06, legs: 0.9, neck: 0.8, muscle: 0.72 }, motion: { weight: 0.6, energy: 0.7, age: 'adult' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'big' }, face: { smile: 0.6, lashes: true }, hair: { style: 'ponytail', color: '#c8642a', tie: '#38b0a0' }, hat: { type: 'headband', color: '#38b0a0' },
    wear: { top: { color: '#38b0a0' }, legs: { type: 'shorts', color: '#2f3650', length: 0.6 } } };
});
