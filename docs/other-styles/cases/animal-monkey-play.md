# Case: monkey lopes in, sits, scratches, picks up a fruit, stands

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-monkey-play.webp)

[Watch the clip](../../../website/media/cases/animal-monkey-play.mp4) · [Film](../../../stories/films/case-animal-monkey-play/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

A monkey lopes in on all fours, sits, scratches its head, picks up a fruit, looks at it and stands up holding it.

## What to look for

The lope bounds: the hind feet land close behind the hands and the back gathers and stretches. The long tail arches up and overshoots when the posture changes. The monkey keeps the fruit after picking it up.

## Recipe

- The monkey is `src/core/primate.js`: long arms, short legs, the shoulders higher than the hips on all fours, knuckles down.
- On all fours it runs its own footfall simulation with primate gaits: a diagonal-sequence walk (left foot, right hand, right foot, left hand, the way monkeys walk) that turns into a bounding lope with speed.
- Sit, stand, scratch and pickup are body poses the stage blends between; the tail root is a damped spring driven by the posture, with a wave down the chain.
- Pickup: reach to the ground, grip, bring the fruit up and turn it over with the head tilting; after it the fruit stays in the near hand.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-monkey-play
node tools/render.cjs stories/films/case-animal-monkey-play out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-monkey-play/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Monkey: lope in, sit, scratch, pick up, stand" 5s
stage width=1280 ground=560 scale=68
puppet Miko = classic-monkey at 230

0.0  cam: cut(to=520, zoom=2.6)
0.0  Miko: run(to=560, speed=320)
+0   Miko: sit()
1.9  Miko: scratch(for=1.0)
+0   Miko: pickup(for=1.5)
+0   Miko: stand()
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-monkey-play` and printed `OK`. Copy the folder first if you want to keep the original.

1. Walk in instead: change `run(to=560, speed=320)` to `walk(to=480, speed=200)`.
2. Scratch the side: change `scratch(for=1.0)` to `scratch(where=side, for=1.0)`.
3. End with a call: change `+0   Miko: stand()` to `+0   Miko: hoot()`.

## Not right yet

The sit hides the knees, so it reads as a round blob with a head. The fruit pops into being at the start of pickup. Stand is upright on bent legs but there is no smooth rise: the stage blends sit into stand.
