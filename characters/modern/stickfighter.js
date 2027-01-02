/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickfighter', look: 'v2', body: { height: 1.56, head: 1.26, legs: 0.9, neck: 0.8 }, motion: { weight: 0.25, energy: 0.8, age: 'adult' },
    skin: '#1d1b26', stick: { body: 'solid', eyeStyle: 'big', ink: '#1d1b26', waist: 0.032 }, face: { smile: 0.4, lashes: true }, hair: { style: 'ponytail', color: '#c2334f', tie: '#ffd24a' },
    wear: { belt: '#ffd24a' } };
});
