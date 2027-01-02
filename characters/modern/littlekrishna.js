/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Krishna as a small boy: pale blue, curls with a peacock feather and a gold band, an orange-yellow dhoti and a big cheeky smile.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'littlekrishna', look: 'v2',
    body: {"height": 1.04, "weight": 0.35, "belly": 0.3, "head": 1.06},
    motion: {"weight": 0.2, "energy": 0.95, "age": "child"},
    skin: "#90c6f2",
    face: {"eyes": {"color": "brown", "w": 0.24, "h": 0.29}, "nose": 0, "jaw": 0.55, "cheek": 1.03, "chin": 0.92, "smile": 1, "brow": {"t": 6, "c": "#241c36"}, "lashes": true, "blush": 1, "earrings": "#f0b42a", "paint": {"type": "naam", "color": "#fff3e0", "dot": "#d8332c"}},
    hair: {"style": "curls", "color": "#241c36", "length": 1.1, "feather": true},
    hat: {"type": "circlet", "color": "#f0b42a", "gem": "#d8332c"},
    wear: {"legs": {"type": "dhoti", "color": "#f9a21f", "length": 1.4, "wide": 0.8}, "beads": "#d8332c", "waistcloth": {"color": "#d8332c", "trim": "#f6cf5a"}, "bangles": {"color": "#f0b42a", "trim": "#b5761a"}, "anklets": {"color": "#f0b42a"}},
    shoes: "bare",
  };
});
