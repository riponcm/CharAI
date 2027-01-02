# Case: tiger stalks a deer, the deer gets away

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-tiger-deer-chase.webp)

[Watch the clip](../../../website/media/cases/animal-tiger-deer-chase.mp4) · [Film](../../../stories/films/case-animal-tiger-deer-chase/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

A deer grazes while a tiger creeps in; the deer startles and bounds off, the tiger bursts into a gallop after it, and the deer outruns it.

## What to look for

Two gaits at once that are clearly different: the tiger's rotary gallop with the spine gathering and stretching, and the deer's bound with both hind feet together and the long flight. The gap between them grows, so the escape reads without any contact, and both stay in view to the end.

## Recipe

- `stalk` keeps the tiger low and quiet until the deer moves.
- `startle` then `flee(from=Tig)`: the deer runs away from the tiger, whichever side it is on, in its escape gait (`body.flee: 'bound'`), tail flagged up white.
- `chase(Doe)` asks where the deer will be: the tiger runs at `speed=` (or `close=` px/s faster or slower than the deer), never passes it and stops short. The deer's line comes first in the script, so the chase can see its move.
- The gait comes from each animal's speed in leg lengths per second: the tiger at 640 px/s is galloping, the deer at 800 px/s is bounding.
- The camera is at zoom 1 (the widest) and pans in steps (`+0` chains the `pan` lines) towards the middle of the pair, so the deer's escape and the tiger falling behind both stay in frame to the end.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-tiger-deer-chase
node tools/render.cjs stories/films/case-animal-tiger-deer-chase out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-tiger-deer-chase/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Tiger and deer: stalk, startle, chase" 5s
stage width=4200 ground=560 scale=68
puppet Doe = classic-deer at 1100
puppet Tig = classic-tiger at 400

0.0  cam: cut(to=800, zoom=1.05)
0.0  Doe: graze()
1.3  Doe: startle()
+0   Doe: flee(from=Tig, speed=800, for=2.6)
0.0  Tig: stalk(to=620, for=1.9)
+0   Tig: chase(Doe, for=2.8, speed=640)
1.9  cam: pan(to=1050, over=0.7), zoom(1, over=0.7)
+0   cam: pan(to=1500, over=0.6)
+0   cam: pan(to=1950, over=0.6)
+0   cam: pan(to=2300, over=0.6)
+0   cam: pan(to=2370, over=0.6)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-tiger-deer-chase` and printed `OK`. Copy the folder first if you want to keep the original.

1. The tiger keeps pace: change `speed=640` to `close=0` (it matches the deer's average speed and the gap holds).
2. The old camera: delete the five `cam: pan` lines and add `1.9  cam: follow(target=Tig)`; the deer is out of frame by about 4 s and the clip ends on the tiger alone.
3. The deer gallops instead of bounding: change `flee(from=Tig, speed=800, for=2.6)` to `gallop(to=3400)`.

## Not right yet

The camera steps are set by hand for these two speeds: change `speed=` and the pans may need new targets, or the pair leaves the frame. The tiger's switch from stalk to gallop happens in a few strides with no crouch and spring. Nothing turns: both run straight to the right.
