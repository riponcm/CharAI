/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A small curious green alien with huge dark eyes, antennae and a silver-violet suit.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'greenalien', look: 'v2',
    body: { height: 1.3, weight: 0.05, shoulders: 0.9, neck: 1.1 },
    motion: { weight: 0.15, energy: 0.6, age: 'child' },
    skin: '#8fd45e',
    face: { kind: 'alien', color: '#8fd45e', horns: 'antennae', hornColor: '#8fd45e', smile: 0.5 },
    hair: { style: 'bald' },
    wear: {
      top: { color: '#a79bd8', sleeves: 1.8, length: 0.2, collar: 'turtle', trim: '#e3e6f4', cuff: '#e3e6f4', emblem: { type: 'star', color: '#ffe066', back: 'disc' } },
      legs: { color: '#8578bd', length: 1.85, wide: 0.1 },
      highcollar: '#d9dcef',
      belt: '#e3e6f4',
    },
    shoes: { style: 'boot', color: '#d9dcef', sole: '#6d5fa8' },
  };
});
