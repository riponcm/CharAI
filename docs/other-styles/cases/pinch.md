# Case: pinching a small thing off a table

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/pinch.webp)

[Watch the clip](../../../website/media/cases/pinch.mp4) · [Film](../../../stories/films/case-pinch/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

Vera, then Baker.

## What to look for

The fingers close on a pebble, lift it and turn it, with the free hand cupped under.

## Recipe

- The open hand eases into the last few centimetres, then thumb and index close.
- The pebble stays on the table until the pinch closes, then rises with the fingertips (film-local skin `grip: [0.21, -0.1]`).
- On the way up the wrist turns the pebble one way and back, the head tips in, and the free hand cups under it.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-pinch
node tools/render.cjs stories/films/case-pinch out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-pinch/film.char`, and the skins it uses sit next to it in `characters/modern/` (the pebble and table in `props/`).

```
film "Pinch and look" 5s
stage width=1280 ground=600 scale=60
prop table as tableA at 460
prop table as tableB at 840
prop pebble as stoneA at 403
prop pebble as stoneB at 905
actor Vera = skin classic-vera at 320
actor Baker = skin classic-baker at 990 facing left
0 cam: frame(on=Vera, top=head, bottom=thigh, x=0.3, over=0)
0 Vera: look(at=down)
0.1 Vera: pluck(ahead=1.3, up=-0.9)
0.62 Vera: hold(prop=stoneA, quick=1)
0.9 Vera: examine(for=1.3)
2.45 cam: frame(on=Baker, top=head, bottom=thigh, x=0.7, over=0)
2.45 Baker: pluck(ahead=1.1, up=0.45, lean=0.45), look(at=down)
3.08 Baker: hold(prop=stoneB, quick=1)
3.36 Baker: examine(for=1.3)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-pinch` and printed `OK`. Copy the folder first if you want to keep the original.

1. A smaller reach up: change Vera's `up=-0.9` to `up=-0.4`.
2. A longer look: change both `examine(for=1.3)` to `examine(for=2)`.
3. A deeper lean: change Baker's `lean=0.45` to `lean=0.8`.

## Not right yet

For about 0.3 s after the grab, Baker's hand dips into his belly. `hold` puts the arm in its front pose, and `examine` waits until that pose is done. Somewhat better than the old hands: the pinch reads, the hand-off does not.
