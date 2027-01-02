# Case: deer grazes, startles, bounds away

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-deer-graze.webp)

[Watch the clip](../../../website/media/cases/animal-deer-graze.mp4) · [Film](../../../stories/films/case-animal-deer-graze/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

A buck crops grass, its head snaps up, it jumps on the spot with its white tail raised, then bounds away.

## What to look for

The muzzle reaches the grass with the chest dropped and the front legs braced; the startle is a single sharp snap of head and ears with a stiff hop; in the bound both hind feet push together and the body flies stretched out before the fore feet land.

## Recipe

- Graze brings the muzzle to the ground for any leg and neck length: the neck tips at most about 62 degrees and the chest drops for the rest. The head tugs at the grass and the jaw chews; every few seconds the head comes half up.
- Startle: in 0.1 s the head and ears go up and the tail flags up white, then a stiff jump on the spot (its height from the flight time), a landing dip, and alert stillness.
- The bound puts both hinds down together, then both fores, with the long flight after the hinds push off and a short gathered flight after the fores. Hooves sit on long cannon bones, so the lower legs are thin and long.
- The first strides after a stand are walking steps that turn into the bound as the speed rises; a hoof left far behind by the burst lifts early instead of stretching the leg.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-deer-graze
node tools/render.cjs stories/films/case-animal-deer-graze out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-deer-graze/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Deer: graze, startle, bound away" 5s
stage width=1600 ground=560 scale=68
puppet Doe = classic-deer at 420

0.0  cam: cut(to=640, zoom=1.4)
0.0  Doe: graze()
2.2  Doe: startle()
+0   Doe: bound(to=1450)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-deer-graze` and printed `OK`. Copy the folder first if you want to keep the original.

1. Alarm leaps instead of a bound: change `bound(to=1450)` to `stot(to=900)`.
2. A transverse gallop: change `bound(to=1450)` to `gallop(to=1450)`.
3. Look up instead of startling: change `startle()` to `look(at=up)`.

## Not right yet

The bound starts with two walking steps before the speed builds. The antlers point forward while the head is down. The far legs are a flat darker copy of the near legs.
