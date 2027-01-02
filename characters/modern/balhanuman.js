/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Hanuman as a small boy: round cheeks, a little gold band, orange dhoti, gold arm bands and a happy tail.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'balhanuman', look: 'v2',
    body: {"height": 1.06, "weight": 0.45, "belly": 0.35, "head": 1.05},
    motion: {"weight": 0.25, "energy": 1, "age": "child"},
    skin: "#e0924a",
    face: {"vanara": "#fbdcb0", "eyes": {"color": "brown", "w": 0.27, "h": 0.31}, "nose": 12, "jaw": 0.6, "cheek": 1.0, "smile": 1, "brow": {"t": 9, "c": "#5a2c18"}, "paint": {"type": "naam", "color": "#fff3e0", "dot": "#d8332c"}, "earrings": "#f0b42a", "blush": 1},
    hair: {"style": "sage", "color": "#6a3418", "tie": "#f0b42a"},
    wear: {"legs": {"type": "dhoti", "color": "#ef6a1c", "length": 1.2, "wide": 0.8}, "beads": "#d8332c", "bangles": {"color": "#f0b42a", "trim": "#b5761a"}, "anklets": {"color": "#f0b42a"}, "armor": {"color": "#f0b42a", "trim": "#b5761a", "style": "gold", "parts": ["bracers"]}, "tail": {"type": "monkey", "color": "#e0924a"}},
    shoes: "bare",
  };
});
