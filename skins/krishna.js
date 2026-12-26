/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Krishna, the flute player: blue skin, dark curls, a peacock-feather crown, yellow dhoti, red shoulder cloth and a white garland.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'krishna', look: 'v2',
    body: {"height": 1.74, "weight": 0.14, "muscle": 0.25},
    motion: {"weight": 0.3, "energy": 0.6, "age": "adult"},
    skin: "#78b4ea",
    face: {"eyes": {"color": "brown", "w": 0.23, "h": 0.275}, "nose": 0, "jaw": 0.5, "smile": 0.75, "brow": {"t": 7, "c": "#1c1830"}, "lashes": true, "lips": "#c4566a", "earrings": "#f0b42a", "paint": {"type": "naam", "color": "#fff3e0", "dot": "#d8332c"}},
    hair: {"style": "curls", "color": "#1f1a33", "length": 1.15},
    hat: {"type": "mukut", "color": "#f0b42a", "gem": "#d8332c", "tall": 0.65, "feather": true},
    wear: {"legs": {"type": "dhoti", "color": "#f7c531", "length": 1.75, "wide": 0.7}, "stole": {"color": "#d8332c", "trim": "#f6cf5a"}, "garland": {"color": "#fff6e6", "second": "#f4a9b8", "length": 1.7}, "hold": {"type": "flute", "hand": "near"}, "bangles": {"color": "#f0b42a", "trim": "#b5761a"}, "anklets": {"color": "#f0b42a"}},
    shoes: "bare",
  };
});
