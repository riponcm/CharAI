<!-- previews: webp -->
# media/

Clips: 1280x720, H.264, MP4. Previews: animated WebP, 640 px wide, 24 fps, 7 s, looping (`<clip>.webp`).

## Clips

The first six were rendered on one warm backdrop with a ground line (`node tools/render.cjs <film> <out.mp4> --fps=30 --bg=warm --crf=23`), 30 fps.

| Clip | Shows | Duration | Size | Preview (7 s, from) | Preview size |
| --- | --- | --- | --- | --- | --- |
| `cast-lineup.mp4` | Six very different people in one line-up, waving and walking (stories/films/cast) | 9 s | 1.53 MB | `cast-lineup.webp`, from 0.5 s | 1.41 MB |
| `toddler-and-captain.mp4` | The toddler runs to the captain, trips, cries, peekaboo (stories/films/scene) | 20 s | 0.99 MB | `toddler-and-captain.webp`, from 2.5 s | 0.66 MB |
| `talk-voice.mp4` | Voiced talking scene in close-up, Windows voices, has audio (stories/films/talk-voice); stereo AAC sound | 21 s | 1.69 MB | `talk-voice.webp`, from 0.5 s | 1.14 MB |
| `together.mp4` | Hug, loaf handover and scuffle (stories/films/together) | 20 s | 1.54 MB | `together.webp`, from 11.5 s | 0.79 MB |
| `gallery-moods.mp4` | The same walk in four moods on three bodies (stories/films/gallery-moods) | 24 s | 1.97 MB | `gallery-moods.webp`, from 3 s | 0.65 MB |
| `gallery-actions.mp4` | Ten catalogue actions on three bodies (stories/films/gallery-actions) | 25 s | 1.48 MB | `gallery-actions.webp`, from 0.5 s | 0.77 MB |

## From the experiments

Original films from the measured tests in `docs/EVIDENCE.md`, made with an earlier version of the engine, before the motion clips, spring physics and soft limbs. Re-encoded from the originals to H.264 1280x720 at a lower bitrate, no sound; the Kai episodes are 24 fps, First Jump 30 fps. Token and time figures are from `docs/EVIDENCE.md`. "First Jump" was lost by CharAI on cost and looks and has not been re-run with the newer engine.

| Clip | Shows | Duration | Size | Preview (7 s, from) | Preview size |
| --- | --- | --- | --- | --- | --- |
| `kai-the-bridge.mp4` | Kai, episode 1 ("the bridge"): Claude Sonnet, 203,205 tokens, 10.9 min | 30 s | 3.17 MB | `kai-the-bridge.webp`, from 10 s | 1.00 MB |
| `kai-the-cave.mp4` | Kai, episode 2 ("the cave"): Claude Sonnet, 221,852 tokens, 13.9 min | 30 s | 3.24 MB | `kai-the-cave.webp`, from 10 s | 0.89 MB |
| `first-jump.mp4` | "First Jump" silhouette film: Claude Opus, 391,611 tokens, 35.7 min; CharAI lost this comparison on cost and looks | 30 s | 2.89 MB | `first-jump.webp`, from 12 s | 0.93 MB |

## Stick figures

| Clip | Shows | Duration | Size |
| --- | --- | --- | --- |
| `stick-card-table.mp4` | Max laughs over his cards and Gus jumps off his chair | 5 s | 0.8 MB |

## Story films

Characters animated by the engine; places, music and sounds made for the film. 1080x1920, H.264, 30 fps, AAC sound. All rights reserved, see `NOTICE`.

| Clip | Shows | Duration | Size |
| --- | --- | --- | --- |
| `the-universe-in-his-mouth.mp4` | Little Krishna, the mud, and what his mother Yashoda saw | 52 s | 18.3 MB |
| `why-is-shivas-throat-blue.mp4` | The churning of the ocean, told to little Krishna at bedtime; with voices | 98 s | 39.0 MB |
| `the-butter-pot.mp4` | Krishna steals butter, Radha catches him, and the calf gets the blame; no spoken words | 48 s | 10.5 MB |
| `the-shy-calf.mp4` | A shy calf runs away with Krishna's flute; no spoken words | 50 s | 8.7 MB |
| `dhuk-dhuk.mp4` | A shy student in Bangladesh, a red flower and a song on a flute; no spoken words | 90 s | 32.3 MB |
| `the-last-bit-of-pencil.mp4` | The Pencil S01E01: Max draws a friend, and the pencil breaks before her smile; no spoken words | 38 s | 12.6 MB |
| `the-wrong-end.mp4` | The Pencil S01E02: the eraser wipes his smile away, and Rita draws a new one; no spoken words | 30 s | 13.7 MB |

## The cartoon style

Drawn by `dist/char-cartoon.js` and its film code, 1920x1080, H.264, with music and sounds made in code. The characters are under CC BY 4.0.

| Clip | Shows | Duration | Size |
| --- | --- | --- | --- |
| `meet-the-cartoon-style.mp4` | The new look: walks, faces, hands, a script that becomes a scene, and everybody together | 38 s | 12.6 MB |
| `how-people-walk.mp4` | A walk in five moods, then two families | 33 s | 8.9 MB |
| `juno-goes-dancing.mp4` | A walk, a run and a disco dance | 14 s | 2.0 MB |

## The films that set the look

Drawn directly in code by Claude Opus 5.6, not with a `.char` script. 1920x1080, H.264, 30 fps, no sound.

| Clip | Shows | Duration | Preview |
| --- | --- | --- | --- |
| `the-firefly.mp4` | A girl, a cat and a firefly above a city at dusk | 11 s | `the-firefly.webp`, whole film |
| `the-firefly-720.mp4` | The same film at 1280x720, for the website's home page | 11 s | |
| `natural-walk.mp4` | Bare feet on sand, a walk and a run | 5 s | `natural-walk.webp`, whole film |
