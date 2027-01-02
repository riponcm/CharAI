# Case: lion walks in, roars, looks around

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-lion-walk-roar.webp)

[Watch the clip](../../../website/media/cases/animal-lion-walk-roar.mp4) · [Film](../../../stories/films/case-animal-lion-walk-roar/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

A male lion walks into frame, stops, roars and turns his head to look around.

## What to look for

The mane rides the neck without gaps, the jaw opens wide on the roar, and the paws stay planted.

## Recipe

- The lion is a puppet on the four-legged rig: body numbers (short legs, deep chest, big head) plus a drawn head with the mane behind the skull.
- The walk is a four-beat lateral sequence; the heavy paws and low belly give the slow, weighty look.
- The roar is the rig's `roar` state: the head draws back, then is thrown forward with the jaw wide. The mane is the rig's `ruff` part, so it follows the neck.
- The look turns the head to a point on the right, then to the left.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-lion-walk-roar
node tools/render.cjs stories/films/case-animal-lion-walk-roar out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-lion-walk-roar/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Lion: walk in, roar, look around" 5s
stage width=1280 ground=560 scale=68
puppet Leo = classic-lion at 90

0.0  cam: cut(to=400, zoom=2.4)
0.0  Leo: walk(to=330)
+0   Leo: roar()
+0   Leo: look(at=700)
+0   Leo: look(at=100)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-lion-walk-roar` and printed `OK`. Copy the folder first if you want to keep the original.

1. A shorter walk-in: change `walk(to=330)` to `walk(to=250)`.
2. A faster walk: change `walk(to=330)` to `walk(to=330, speed=200)`.
3. A lioness: copy `characters/animals/classic-lion.js`, drop the mane blobs in `head` and set `thick: 1`.

## Not right yet

The look-around is small next to the roar. The mane sways only a little.
