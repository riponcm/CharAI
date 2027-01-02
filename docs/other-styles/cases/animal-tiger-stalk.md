# Case: tiger stalks, freezes, pounces

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-tiger-stalk.webp)

[Watch the clip](../../../website/media/cases/animal-tiger-stalk.mp4) · [Film](../../../stories/films/case-animal-tiger-stalk/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

A tiger creeps forward low to the ground, freezes in a crouch, then springs.

## What to look for

The body stays low and the head stays still while one paw at a time is lifted and set down; in the freeze only the tail tip moves, then the rear wiggles and the tiger leaps with its fore legs reaching.

## Recipe

- The stalk is a slow four-beat walk with three feet always down: shoulders dropped below the shoulder blades, neck level with the back, no head bob.
- The crouch holds the chest almost on the ground with the hind feet gathered; the tail tip twitches; in the last second the rear wiggles and the hind feet tread.
- The pounce gathers, springs from the hind legs, flies on a ballistic arc whose height comes from the flight time and the animal's weight (`mass`), and lands front feet first; the planted front feet do not slide while the hind end comes down.
- The travel of the pounce is still while gathering, steady in the air and a short slide after landing.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-tiger-stalk
node tools/render.cjs stories/films/case-animal-tiger-stalk out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-tiger-stalk/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Tiger: stalk, freeze, pounce" 5s
stage width=1280 ground=560 scale=68
puppet Tig = classic-tiger at 240

0.0  cam: cut(to=580, zoom=1.45)
0.0  Tig: stalk(to=440, for=2.4)
+0   Tig: crouch(for=1.2)
+0   Tig: pounce(to=780)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-tiger-stalk` and printed `OK`. Copy the folder first if you want to keep the original.

1. A shorter leap: change `pounce(to=780)` to `pounce(to=660)`.
2. A roar instead of the leap: change `pounce(to=780)` to `roar()` (it roars in the crouch).
3. A house cat: change `puppet Tig = classic-tiger at 240` to `puppet Tig = classic-cat at 240` (it stalks and pounces at its own size).

## Not right yet

The far legs are a flat darker copy of the near legs, so in the crouch the four legs read as two. The pounce lands on flat ground only and has no turn in the air. The tail is stiff in the flight.
