/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'toonrita', look: 'v2', body: { height: 1.52, head: 1.4, legs: 0.88, neck: 0.8 }, motion: { weight: 0.25, energy: 0.7, age: 'adult' },
    skin: '#c98a5c', stick: { body: 'line', eyeStyle: 'huge', fill: '#c98a5c', iris: '#5a3a22', lips: '#c8344f' }, face: { smile: 0.8, lashes: true, blush: 0.9, blushColor: '#e8705a' }, hair: { style: 'ponytail', color: '#2a1c1c', tie: '#ffd24a' },
    wear: { top: { color: '#ffc63a', sleeves: 0 }, legs: { type: 'skirt', color: '#ffc63a', length: 0.75, wide: 1.1 } } };
});
