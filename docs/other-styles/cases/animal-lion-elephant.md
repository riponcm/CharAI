# Case: lion and elephant: a standoff

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-lion-elephant.webp)

[Watch the clip](../../../website/media/cases/animal-lion-elephant.mp4) · [Film](../../../stories/films/case-animal-lion-elephant/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

A lion pads in and crouches. The elephant, browsing with its trunk, turns, spreads its ears, trumpets and takes a charging step with a swing of its trunk. The lion gets up, turns and trots away. No contact, no injury.

## What to look for

The size: the elephant stands about two and a half times the lion's height. The elephant turns through a squashed front view; its ears go out before the trumpet; the charge is a fast walk, never airborne, with the trunk whipping forward and up, tip last.

## Recipe

- The lion is `characters/animals/classic-lion.js` on `src/core/quad.js`; the elephant is `src/core/trunk.js`.
- `reach(at=x)` solves the trunk to a point (FABRIK) for the browsing at the start.
- `turn()` flips the facing; the elephant squashes through a front view and lifts its feet while it turns.
- `threat` spreads the ears, raises the head and steps the forefoot forward and back; `charge(swing=1)` swings the trunk as a blow during the charging step.
- The lion lies low (its crouch), then `getup`, `turn` and `trot` carry it away.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-lion-elephant
node tools/render.cjs stories/films/case-animal-lion-elephant out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-lion-elephant/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Lion and elephant: a standoff" 5s
stage width=1280 ground=600 scale=68
puppet Leo = classic-lion at 60
puppet Tembo = classic-elephant at 950

0.0  cam: cut(to=640, zoom=1.0)
0.0  Tembo: reach(at=1130)
0.0  Leo: walk(to=290, speed=185)
+0   Leo: lie()
1.0  Tembo: turn()
1.2  Tembo: threat(for=0.9)
+0   Tembo: trumpet(for=1.2)
+0   Tembo: charge(to=860, swing=1)
3.0  Leo: getup()
+0   Leo: turn()
+0   Leo: trot(to=-150)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-lion-elephant` and printed `OK`. Copy the folder first if you want to keep the original.

1. A bigger charge: change `charge(to=860, swing=1)` to `charge(to=760, swing=1)`.
2. A longer threat: change `threat(for=0.9)` to `threat(for=1.3)` and `3.0  Leo: getup()` to `3.4  Leo: getup()`.
3. A dog instead of the lion: change `puppet Leo = classic-lion at 60` to `puppet Leo = classic-dog at 60`.

## Not right yet

The lion cannot back away while facing the elephant (the four-legged rig only moves forward), so it turns at once and trots. Its crouch is the lie-down state, not a stalking crouch. The lion's turn is an instant flip. The 5 s is tight: the crouch lasts about a second.
