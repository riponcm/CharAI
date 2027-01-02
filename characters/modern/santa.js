/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A very round, jolly Santa with a long white beard, little glasses, red fur-trimmed coat and black boots.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'santa', look: 'v2',
    body: { height: 1.76, weight: 0.95, belly: 1, head: 1.06, legs: 0.9 },
    motion: { weight: 0.95, energy: 0.6, age: 'elder' },
    skin: '#eeae8c',
    face: { eyes: { color: 'blue', w: 0.18, h: 0.22 }, nose: 27, jaw: 0.66, cheek: 1.03, smile: 1, blush: 1, cheekLines: true, brow: { t: 12, c: '#ffffff' }, glasses: '#c9952c', beard: 'long', moustache: 'big', beardColor: '#fbfaf6' },
    hair: { style: 'short', color: '#fbfaf6', fringe: 'none' },
    hat: { type: 'santa', color: '#d22f35', band: '#fbfaf6', trim: '#fbfaf6' },
    wear: {
      top: { color: '#d22f35', sleeves: 1.8, length: 0.8, loose: 1, flare: 1, collar: 'none', trim: '#fbfaf6', cuff: '#fbfaf6', hem: '#fbfaf6', buttons: 3 },
      legs: { color: '#b4252e', length: 1.7, wide: 0.9 },
      belt: '#23181c',
      furcollar: '#fbfaf6',
      gloves: '#2f7d4a',
    },
    shoes: { style: 'boot', color: '#23181c', cuff: '#fbfaf6' },
  };
});
