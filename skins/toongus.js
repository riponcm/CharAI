/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'toongus', look: 'v2', body: { height: 1.66, head: 1.34, legs: 0.86, neck: 0.8 }, motion: { weight: 0.6, energy: 0.5, age: 'adult' },
    skin: '#e79a5e', stick: { body: 'line', eyeStyle: 'huge', fill: '#e79a5e', iris: '#6a4a22' }, face: { smile: -0.3, brow: { tilt: -0.75 }, moustache: '#5a2f1c' }, hair: { style: 'bald' }, hat: { type: 'cap', color: '#2f6f5a', peak: '#1f4f40' },
    wear: { top: { color: '#c8433a', sleeves: 0, length: 0.08, loose: 1.6 } } };
});
