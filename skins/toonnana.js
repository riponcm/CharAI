/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'toonnana', look: 'v2', body: { height: 1.4, head: 1.42, legs: 0.88, neck: 0.8 }, motion: { weight: 0.5, energy: 0.3, age: 'old' },
    skin: '#f0c0a0', stick: { body: 'line', eyeStyle: 'huge', fill: '#f0c0a0', iris: '#6a7fa8', lips: '#b8325a' }, face: { smile: 0.8, wrinkles: true, blush: 0.8 }, hair: { style: 'bun', color: '#e6e8ef', tie: '#c8346a' },
    wear: { top: { color: '#4fa39a', sleeves: 0 }, legs: { type: 'skirt', color: '#4fa39a', length: 1.25, wide: 0.9, dots: '#ffffff' } }, shoes: { style: 'plain', color: '#c8346a' } };
});
