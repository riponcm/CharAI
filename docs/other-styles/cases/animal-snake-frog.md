# Case: snake strikes, frog leaps clear

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-snake-frog.webp)

[Watch the clip](../../../website/media/cases/animal-snake-frog.mp4) · [Film](../../../stories/films/case-animal-snake-frog/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

A frog sits croaking. A snake glides in and lifts its neck into an S. It strikes, the frog leaps clear at the last moment and hops away, and the snake draws back and tastes the air.

## What to look for

The strike opens the S into a straight line in three frames and lands where the frog was a moment before. The frog's toes leave the ground just as the head arrives.

## Recipe

- `slither(rise=0.8)` lifts the neck into the S during the last 0.8 s of the approach, so the snake stops already coiled to strike.
- The strike aims at where its target was just before the strike, not where it is going. The S straightens in 0.1 s, holds, then recoils into the S with the mouth open.
- The frog's leap starts 0.4 s before the strike: the crouch takes 0.26 s and the push 0.16 s, so it is airborne as the head arrives.
- Both bodies are pure functions of time, so any frame looks the same in any seek order.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-snake-frog
node tools/render.cjs stories/films/case-animal-snake-frog out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-snake-frog/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Snake and frog: the strike that misses" 5s
stage width=1600 ground=560 scale=68
puppet Fern = classic-frog at 780
puppet Sable = classic-snake at 250

0.0  cam: cut(to=620, zoom=1.7)
0.1  Fern: croak(times=3)
0.0  Sable: slither(to=790, speed=240, rise=0.8)
2.3  Fern: look(at=Sable)
+0.05 Sable: look(at=Fern)
2.72 Fern: leap(to=1010)
3.1  Sable: strike(at=Fern)
3.3  cam: pan(to=800, over=1.2)
+0   Sable: flick()
4.1  Fern: hop(to=1080)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-snake-frog` and printed `OK`. Copy the folder first if you want to keep the original.

1. A faster approach: change `speed=240` to `speed=300`.
2. Raise the neck earlier: change `rise=0.8` to `rise=1.2`.
3. Fewer croaks: change `croak(times=3)` to `croak(times=2)`.

## Not right yet

The timing is set by hand: move the leap later than 2.75 and the strike appears to hit. The frog cannot see behind it, so `look(at=Sable)` only moves its eye. The straightened strike is a stiff rod with no follow-through of the body behind it.
