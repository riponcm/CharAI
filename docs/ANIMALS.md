# Animals

Four-legged animals are puppets built on `src/quad.js` (`CharQuad`): body numbers, a palette and a drawn head. The engine supplies skeleton, gaits, behaviours and springs. Shipped: `dog`, `cat` (`bird`, `lamb`, `bear` are older hand-made puppets).

```
puppet Rex = dog at 300 [facing left] [scale=1]
2.0  Rex: trot(to=900)
+0   Rex: sit(wag=1)
5.0  Rex: look(at=Kai)
```

## States and arguments

Every state takes `for=` (seconds); moving states take `to=` and `speed=` (px/s).

| State | Arguments | What it does |
| --- | --- | --- |
| `stand` | | breathing, ear flicks, a slow look around |
| `walk` | `to`, `speed` | four-beat walk: LH, LF, RH, RF |
| `trot` | `to`, `speed` | diagonal pairs with a moment of suspension |
| `gallop` | `to`, `speed` | rotary gallop, spine gathers and extends (dog) |
| `sit` | `wag=0` | haunch down, hind paws step forward; `wag=1` wags; the cat curls its tail round its paws |
| `lie` | | hind end first, then the front paws walk out |
| `getup` | | front first, then the hind end |
| `sniff` | | nose to the ground, twitching |
| `look` | `at=front` | head to a name, an x, `up`, `down` or `front` (holds) |
| `bark` / `meow` | `times=2` | jaw, body jolt, ears and tail; the length follows `times` |
| `wag` | | stand and wag (dog) |
| `stretch` | | front down, rear up, a yawn |
| `shake` | | whole-body shake |
| `turn` | | face the other way |

`look(Kai)`, `bark(3)` work too. Timed states return to `stand`.

**Gait from speed.** The gait follows the real speed in leg lengths per second, not the state name: walk below `trotAt`, trot below `gallopAt`, else gallop. So `walk(to=900, speed=500)` trots, and every move starts and ends with walking steps. A move that starts as the last ends keeps its speed. A planted paw keeps its place until its leg lifts.

## Body numbers

All numbers are px at scale 1; the shoulders face +x.

| Number | Dog | Cat | Meaning |
| --- | --- | --- | --- |
| `length` | 112 | 72 | hip joint to shoulder joint |
| `chest` | 46 | 31 | chest depth |
| `leg` | 64 | 33 | ground to chest bottom (or `height` = leg + chest) |
| `head`, `neck`, `tail` | 42, 44, 56 | 32, 16, 68 | lengths; the tail has five spring segments |
| `tailWidth`, `tailCarry` | [0.26, 0.1], 18 | [0.34, 0.24], 40 | root and tip width in chests; rest angle |
| `neckAngle`, `headAngle` | 50, -10 | 38, -6 | degrees |
| `tuck`, `thick`, `paw` | 0.6, 1, 1 | 0.35, 1.15, 1 | belly tuck-up 0..1; limb and paw size |
| `ear` | `drop` | `prick` | `prick fold drop none` |
| `gallop`, `trotAt`, `gallopAt`, `ramp` | true, 4.6, 11, 0.5 | false, 5.2, -, 0.4 | `ramp` = s to reach speed |

Bones come from these: upper arm, forearm, pastern (elbow back); thigh, shin, hock (stifle forward). Horse-like `{ length: 170, chest: 70, leg: 120, neck: 80, head: 70, tuck: 0.3 }`, lamb-like `{ length: 80, chest: 44, leg: 40, tail: 18, ear: 'drop', tuck: 0.1 }`.

## Make a new animal

Copy `extras/puppets/cat.js` to `extras/puppets/<name>.js` (or `films/<film>/puppets/`), then:

1. Set body numbers and `palette` (`coat`, `coatDark` = the one shadow tone, `paw`, `pawDark`, `tailTip`).
2. Draw `head(p, B, C, kit)`: origin at the back of the skull, muzzle +x, y down, px. Read `p.jaw` (0..1), `p.blink`, `p.squint`, `p.ear`, `p.earFar`, `p.tongue`. Kit: `blob`, `limb`, `ell`, `ear(type, at, size, angle, fill, inner)`, `r1`.
3. Optional `headFar`, `marks` (trunk patches via `kit.at(s, sAbs, h)`: s 0 hip to 1 shoulder, h in chests), `collar`.
4. Options: `voice: 'bark'|'meow'`, `curl`, `wag: false`, `stretch: false`, `pant`.
5. Check, then look at one stride: `node tools/sheet.cjs films/<film> s.png --n=16 --from=2 --to=2.7`.

A minimal complete animal:

```js
// extras/puppets/fox.js
(function (g) {
  const Q = g.CharQuad; if (!Q) return;
  const head = (p, B, C, k) => {
    const s = B.head;
    return k.ear('prick', [0.15 * s, -0.3 * s], 0.5 * s, -10 - p.ear, C.coat) +
      k.blob([[0, 0.1 * s], [0.1 * s, -0.3 * s], [0.5 * s, -0.3 * s], [1.1 * s, 0], [0.5 * s, 0.2 * s]], C.coat) +
      `<circle cx="${k.r1(0.5 * s)}" cy="${k.r1(-0.12 * s)}" r="${k.r1(0.05 * s)}" fill="#222"/>`;
  };
  (g.CharPuppets = g.CharPuppets || {}).fox = Q.make({ name: 'fox', head, voice: 'bark',
    body: { length: 90, chest: 34, leg: 44, head: 36, neck: 26, tail: 70, tailWidth: [0.4, 0.3], tailCarry: 5 },
    palette: { coat: '#c8642c', coatDark: '#9a4a1f', paw: '#3a2a22', pawDark: '#2a1e18', tailTip: '#f3ece0' } });
})(typeof globalThis !== 'undefined' ? globalThis : this);
```

Use: `puppet Red = fox at 200`.

Puppet contract additions (all puppets): `pose(state, since, t, ctx)` gets `ctx = { x, y, facing, args, path(t), moves, place(name) }`; a state may set `blend`, `args` and a `dur` function; a puppet may set `ease(u, move, moves)`. Tests: `tests/quad.test.cjs`.

**Known gaps.** Side view only, so a wag is drawn up and down. `look` and `bark` stand a sitting animal up. No jumps or slopes. Far legs are a flat shade.
