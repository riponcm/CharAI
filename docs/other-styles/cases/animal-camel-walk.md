# Case: camel paces, slows, grazes

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-camel-walk.webp)

[Watch the clip](../../../website/media/cases/animal-camel-walk.mp4) · [Film](../../../stories/films/case-animal-camel-walk/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

A one-humped camel paces across the frame, slows, stops and lowers its head.

## What to look for

The two legs of one side swing together, then the other two (a pace), under a steady body with the hump staying on the back. Then the steps shorten, the camel stops and the head goes down to the ground.

## Recipe

- The camel is a puppet on the four-legged rig: hoofed legs, a neck with an S bend, a small head with a split lip and the rig's `hump` part.
- The gait is set to `pace` (both legs of one side), but it only shows at speed: the gait follows the real speed in leg lengths per second, and this camel (leg 136 px) is a pure pace from about 490 px/s. The clip runs it at `speed=540`, a pace for about 2.4 s.
- The move ends in walking steps: the speed falls through the walk and the camel stops, then `graze` follows.
- The camera cuts in at zoom 1.8 and follows the camel.
- The `graze` state lowers the neck until the muzzle reaches the ground.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-camel-walk
node tools/render.cjs stories/films/case-animal-camel-walk out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-camel-walk/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Camel: pacing, then slow and stop" 5s
stage width=2400 ground=560 scale=68
puppet Cam = classic-camel at 340

0.0  cam: cut(to=470, zoom=1.8)
0.0  Cam: trot(to=1800, speed=540)
+0   Cam: graze(for=1.5)
0.0  cam: follow(target=Cam)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-camel-walk` and printed `OK`. Copy the folder first if you want to keep the original.

1. A faster pace: change `speed=540` to `speed=600`.
2. A shorter pass: change `to=1800` to `to=1500` (the pace lasts about a second and a half).
3. Another animal: change `camel` to `zebra` (it trots instead of pacing).

## Not right yet

Below about 490 px/s the gait is the four-beat walk, so the pace shows only from trot speed. The stop is the end of the move, with no separate easing-off walk. The legs look thin under the body.
