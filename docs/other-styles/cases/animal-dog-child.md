# Case: dog trots to a child and sits

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-dog-child.webp)

[Watch the clip](../../../website/media/cases/animal-dog-child.mp4) · [Film](../../../stories/films/case-animal-dog-child/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

A bonus case: a dog trots to a toddler and sits, wagging.

## What to look for

A dog slows from trot to walk and sits wagging next to a toddler.

## Recipe

- The dog speeds up from a standstill through a few walking steps into a trot.
- It slows down through a walk again, then settles into a sit with its tail wagging.
- Next to the toddler it is the size of a medium dog.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-dog-child
node tools/render.cjs stories/films/case-animal-dog-child out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-dog-child/film.char`, and the toddler skin sits next to it in `characters/modern/`.

```
film "Dog and child" 5s
stage width=1280 ground=560 scale=68
actor Tot = skin classic-tot at 880 facing left
puppet Rex = classic-dog at 120

0.0  cam: cut(to=560, zoom=1.3)
0.0  Tot: face(happy)
0.0  Rex: trot(to=650)
+0   Rex: sit(wag=1)
2.0  Tot: wave()
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-dog-child` and printed `OK`. Copy the folder first if you want to keep the original.

1. Faster: change `trot(to=650)` to `gallop(to=650)`.
2. A quiet sit: change `sit(wag=1)` to `sit()`.
3. A cat instead: change `puppet Rex = classic-dog at 120` to `puppet Rex = classic-cat at 120`.

## Not right yet

The film does not ask the dog to look at the child; `look(at=Tot)` now plays sitting. The child does not react to the dog, and the two never touch.
