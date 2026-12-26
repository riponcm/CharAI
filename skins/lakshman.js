/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Lakshman, the younger brother of Rama: fair, slim and alert, in orange-red, with bow and quiver.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'lakshman', look: 'v2',
    body: {"height": 1.76, "weight": 0.08, "belly": 0, "muscle": 0.45},
    motion: {"weight": 0.4, "energy": 0.7, "age": "adult"},
    skin: "#eab48a",
    face: {"eyes": {"color": "brown", "w": 0.215, "h": 0.255}, "nose": 0, "jaw": 0.52, "smile": 0.2, "brow": {"t": 9, "c": "#2a1a14", "tilt": -0.2}, "earrings": "#f0b42a", "paint": {"type": "naam", "color": "#d8332c", "dot": "#fff3e0"}},
    hair: {"style": "bun", "color": "#2e1d16", "tie": "#d8332c", "fringe": "none"},
    wear: {"legs": {"type": "dhoti", "color": "#d9442a", "length": 1.75, "wide": 0.5}, "stole": {"color": "#e8622a", "trim": "#f6cf5a"}, "necklace": "#f0b42a", "bangles": {"color": "#f0b42a", "trim": "#b5761a"}, "hold": {"type": "bow", "hand": "far", "color": "#b9702a"}, "back": {"type": "quiver", "color": "#3f6a3a", "gem": "#f6cf5a"}},
    shoes: "bare",
  };
});
