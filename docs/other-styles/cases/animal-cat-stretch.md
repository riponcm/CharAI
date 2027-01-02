# Case: cat walks, stretches, sits and curls its tail

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-cat-stretch.webp)

[Watch the clip](../../../website/media/cases/animal-cat-stretch.mp4) · [Film](../../../stories/films/case-animal-cat-stretch/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

A cat walks, stretches, sits and curls its tail.

## What to look for

Front paws reach forward, chest drops, rear stays high; then the tail curls round.

## Recipe

- The walk uses the same lateral four-beat sequence as the dog.
- In the stretch the front paws lift and reach forward flat, the chest drops and the rear and tail stay high. The cat yawns at the deepest point.
- When it sits, the tail comes down to the ground and sweeps forward round the haunch, and the tip keeps twitching.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-cat-stretch
node tools/render.cjs stories/films/case-animal-cat-stretch out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-cat-stretch/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Cat: walk, stretch, sit" 5s
stage width=1280 ground=560 scale=50
puppet Mog = classic-cat at 470

0.0  cam: cut(to=640, zoom=2.6)
0.0  Mog: walk(to=640)
+0   Mog: stretch(for=1.9)
+0   Mog: sit()
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-cat-stretch` and printed `OK`. Copy the folder first if you want to keep the original.

1. A longer stretch: change `stretch(for=1.9)` to `stretch(for=3)`.
2. A dog instead: change `puppet Mog = classic-cat at 470` to `puppet Mog = classic-dog at 470`.
3. A longer walk: change the film line to `8s` and `walk(to=640)` to `walk(to=900)`.

## Not right yet

The curled tail is thick and lies over the haunch with only a shadow edge to separate it. The walk does not have the cat's smooth, flat-backed glide.
