# Case: zebra walks, trots, grazes

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-zebra-trot.webp)

[Watch the clip](../../../website/media/cases/animal-zebra-trot.mp4) · [Film](../../../stories/films/case-animal-zebra-trot/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

A zebra walks across the frame, breaks into a trot, stops and lowers its head to the grass.

## What to look for

Two full walk strides in a four-beat sequence, each lifted leg folding at the knee or hock, the head nodding with the fore feet; then the diagonal pairs of the trot.

## Recipe

- The zebra is a stocky puppet on the four-legged rig with hoofed legs: a deep barrel, a thick neck, and legs about as long as the chest is deep.
- Hoofed legs have a muscled forearm and gaskin over a thin cannon, with knobs at the knee, hock and fetlock; their widths follow the barrel, not the leg length.
- The walk is the lateral four-beat sequence (left hind, left fore, right hind, right fore); the barrel stays steady and the head nods as each fore foot lands. The walk speeds up into a trot with no stop.
- The stripes are the rig's `stripes` pattern with `full: true`: they run from rump to shoulder and down to the belly, follow the spine, and band the neck (`neckN`), legs and tail.
- The `graze` state lowers the head to the grass, then tugs and chews.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-zebra-trot
node tools/render.cjs stories/films/case-animal-zebra-trot out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-zebra-trot/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Zebra: walk, trot, graze" 5s
stage width=1280 ground=560 scale=68
puppet Zed = classic-zebra at 200

0.0  cam: cut(to=440, zoom=1.6)
0.0  Zed: walk(to=560, speed=170)
+0   Zed: trot(to=880, speed=420)
+0   Zed: graze()
2.4  cam: pan(to=720, over=1.5)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-zebra-trot` and printed `OK`. Copy the folder first if you want to keep the original.

1. A canter: change `trot(to=880, speed=420)` to `gallop(to=880, speed=560)`.
2. A slower walk: change `walk(to=560, speed=170)` to `walk(to=520, speed=140)`.
3. Another animal: change `zebra at 200` to `deer at 200`.

## Not right yet

The graze has under a second, so the head is still going down at the end. The far legs are a flat darker copy of the near legs. The stripes do not wrap the face or fork on the rump.
