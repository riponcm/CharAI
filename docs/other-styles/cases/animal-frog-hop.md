# Case: frog croaks, hops twice, takes a long leap

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-frog-hop.webp)

[Watch the clip](../../../website/media/cases/animal-frog-hop.mp4) · [Film](../../../stories/films/case-animal-frog-hop/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

A frog croaks twice, makes two small hops, then one long leap.

## What to look for

On the leap, look for the crouch, then the legs opening all the way, then the arc. The front feet land first, the body squashes and the hind legs fold back under.

## Recipe

- Croak: the throat sac swells under the chin and the body tips up slightly. At rest the throat keeps pulsing.
- Anticipation: the body sinks and flattens while x stays still.
- Push: the toes stay planted. The hip lifts and drives forward while hip and knee open, then the heel rises and the foot rolls over the toes. It leaves at about the flight speed.
- Flight: x moves at a steady speed and height follows a parabola. The body follows the path, the hind legs trail straight and the front legs tuck, then reach down.
- Landing: the hands touch where they will rest, the body slides on over them and squashes, and the hind feet fold back to their sitting place. Small hops open the legs only part way.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-frog-hop
node tools/render.cjs stories/films/case-animal-frog-hop out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-frog-hop/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Frog: croak, two hops, a long leap" 5s
stage width=1280 ground=560 scale=68
puppet Fern = classic-frog at 385

0.0  cam: cut(to=575, zoom=2.6)
0.1  Fern: croak(times=2)
+0.1 Fern: hop(to=505)
+0.15 Fern: leap(to=785)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-frog-hop` and printed `OK`. Copy the folder first if you want to keep the original.

1. Higher hops: change `hop(to=505)` to `hop(to=505, height=40)`.
2. One more croak: change `croak(times=2)` to `croak(times=3)`.
3. A shorter leap: change `leap(to=785)` to `leap(to=700)`.

## Not right yet

The far legs are a flat darker copy of the near legs. A leap always lasts the same time, so a very short one floats and a very long one rushes. A `turn` flips the frog at once instead of hopping round.
