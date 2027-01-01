// Graspable profiles in the prop's drawing coordinates. The cup matches the
// original HELD.cup silhouette. An orange is a circle with a decorative stem.
const GRIP_PROFILE = {
  cup: { body: [[-29,-52],[-29,-6],[-20,1],[0,4],[20,1],[29,-6],[29,-52]], rim: [-29,-52] },
  orange: { radius: 30 }
};
HELD.orange = () => {
  const r = GRIP_PROFILE.orange.radius;
  shape(ell(0, 0, r), '#F99923', 4);
  inside(ell(0, 0, r - 2), null, () => {
    fill(blob([[-32,0],[-18,17],[4,21],[23,15],[34,3],[20,36],[-22,38]]), '#DF6225');
    ink([[-18,-7],[-15,-13],[-8,-17]], 4, '#FFDD80', .7, .8);
  });
  shape(blob([[0,-28],[9,-40],[26,-40],[15,-29]]), '#61A241', 3);
  ink([[2,-24],[0,-30],[-4,-36]], 4, '#6C4221', .75, 1);
};
// ---- weapons held in the hand. Drawn at the palm, x along the thing; use `ia` for the angle on screen.
(() => {
const gold = '#F2B93A', lit = '#FFE08A', iron = '#5C5058', steel = '#DCE3EE', bronze = '#B0773A';
// mace: held low on the handle, the head at +x
HELD.mace = () => {
  shape(tube([[-58, 0, 10], [150, 0, 11]]), '#7E4F2C', 4.4); fill(tube([[-52, -4, 2.4], [144, -4, 2.4]]), '#B07A46');
  shape(ell(-64, 0, 13, 15), gold, 4); for (const x of [-34, 34]) shape(tube([[x, -12, 5], [x, 12, 5]]), gold, 3.4);
  shape(tube([[140, -18, 9], [140, 18, 9]]), gold, 4);
  const head = blob([[144, -20], [166, -50], [204, -60], [242, -48], [262, -18], [262, 18], [242, 48], [204, 60], [166, 50], [144, 20]]); shape(head, gold, 5);
  inside(head, null, () => { fill(blob([[130, 14], [200, 30], [280, 0], [280, 80], [130, 80]]), '#C98A1C'); for (const y of [-30, 0, 30]) line(curve([[140, y * .5], [202, y * 1.15], [272, y * .5]]), 5, '#8A5C14'); const b = curve([[204, -70], [214, 0], [204, 70]]); line(b, 19, iron); line(b, 11, '#A9781F'); for (const y of [-38, -13, 13, 38]) fill(ell(213 - y * y * .004, y, 4.6), lit); ink([[168, -36], [190, -48], [216, -50]], 6, lit, .2, .2); });
  line(head, 4);
  shape(tube([[258, 0, 13], [274, 0, 8], [290, 0, 1.5]]), gold, 4); };
// khanda: straight broad sword, grip at 0, blade to +x
HELD.sword = () => {
  shape(tube([[-34, 0, 9.5], [34, 0, 9.5]]), '#6E2B28', 4.2); for (const x of [-16, 0, 16]) ink([[x - 4, -8], [x + 4, 8]], 3.4, gold, .5, .5);
  shape(ell(-42, 0, 8, 16), gold, 4); shape(tube([[-48, 0, 5], [-66, 0, 1.5]]), gold, 3.4);
  const blade = poly([[40, -14], [190, -20], [224, -24], [256, -18], [272, 0], [256, 18], [224, 24], [190, 20], [40, 14]]); shape(blade, steel, 4.6);
  inside(blade, null, () => { fill(poly([[30, 1], [280, 1], [280, 40], [30, 40]]), '#B7C1D2'); ink([[52, 0], [240, 0]], 4, '#8390A8', .3, .3); ink([[60, -8], [150, -10], [230, -14]], 4, '#FFFFFF', .2, .2); });
  shape(blob([[32, -30], [44, -26], [48, -12], [66, 0], [48, 12], [44, 26], [32, 30], [36, 0]]), gold, 4); fill(ell(46, 0, 4.5), '#B01F3C'); };
// round shield seen from the front; give the arm tips: 0 so it covers the hand
HELD.shield = () => {
  shape(ell(0, 0, 95, 95), bronze, 5.5); const face = ell(0, 0, 76, 76); shape(face, '#6E3A2A', 3.6);
  inside(face, null, () => fill(ell(30, 34, 80, 80), '#5A2C20'));
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; shape(ell(Math.cos(a) * 85.5, Math.sin(a) * 85.5, 5.4), '#E2B36A', 2.6); }
  line(ell(0, 0, 52, 52), 8, bronze);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; shape(ell(Math.cos(a) * 52, Math.sin(a) * 52, 11), '#E2B36A', 3.2); }
  shape(ell(0, 0, 25, 25), bronze, 4.2); shape(ell(0, 0, 11, 11), '#E2B36A', 3); ink([[-62, -26], [-46, -50], [-18, -64]], 5, '#B5735A', .2, .2); };
// vajra: two-ended thunderbolt, held at its middle
HELD.vajra = () => {
  for (const s of [-1, 1]) place(0, 0, 0, s, 1, () => {
    for (const d of [-1, 1]) shape(tube([[34, d * 8, 7], [52, d * 30, 7.5], [76, d * 30, 6.5], [94, d * 8, 2.5]]), gold, 4);
    shape(tube([[30, 0, 8], [70, 0, 6.5], [98, 0, 1.2]]), lit, 4);
    shape(blob([[20, -18], [34, -16], [42, 0], [34, 16], [20, 18]]), gold, 4); });
  shape(tube([[-22, 0, 11], [0, 0, 8.5], [22, 0, 11]]), gold, 4.2); shape(ell(0, 0, 8, 12), '#3A7BD5', 3.2); ink([[-18, -5], [-8, -4]], 3, lit, .2, .2); };
})();
