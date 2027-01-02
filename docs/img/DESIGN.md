# DESIGN.md: the readme graphics

All files live in `docs/img/`. Every graphic has a light and a dark version; GitHub picks one with `<picture>` and `prefers-color-scheme`. The moving ones are animated WebP, looping, without a visible seam. The characters are the engine's own, drawn by the engine from the films named below.

## Palette

A warm neutral ramp plus one ember accent. The characters are the only colourful thing; a thin ink ground line they stand on is the signature in every graphic that has characters. No gradients between hues, no radial washes or glows. Type weights 400 and 500 (600 for the wordmark only), sentence case.

| Role | Light | Dark |
| --- | --- | --- |
| Panel / page | `#f7f4ee` | `#161513` (page `#12110f`) |
| Card | `#fdfbf7` | `#1c1a18` |
| Raised | `#efe9df` | `#262421` |
| Primary text, ground line | `#1f1b16` | `#efe9de` |
| Secondary text | `#5e554a` | `#aaa398` |
| Muted text | `#7b7266` | `#8a847a` |
| Hairline | primary at 8% | primary at 8% |
| Accent (ember), one small mark per graphic | `#c2410c` | `#f08a4b` |

Radius: panels 20, cards 14, buttons 10, badges 8. Accent use: header, star and one-character cards a short bar above the title; each card a 3 px bar beside its title; contribute a short bar above the title; "Quick start" button fill.

## Files

| File | Size | Notes |
| --- | --- | --- |
| `social-preview.png` | 246.3 KB | 1280x640 |
| `badge-apache-2-dark.svg` | 0.7 KB | static SVG |
| `badge-apache-2-light.svg` | 0.9 KB | static SVG |
| `badge-no-dependencies-dark.svg` | 0.7 KB | static SVG |
| `badge-no-dependencies-light.svg` | 0.8 KB | static SVG |
| `badge-views-dark.svg` | 0.7 KB | static SVG |
| `badge-views-light.svg` | 0.9 KB | static SVG |
| `btn-agent-skill-dark.svg` | 0.5 KB | static SVG |
| `btn-agent-skill-light.svg` | 0.5 KB | static SVG |
| `btn-docs-dark.svg` | 0.5 KB | static SVG |
| `btn-docs-light.svg` | 0.5 KB | static SVG |
| `btn-evidence-dark.svg` | 0.5 KB | static SVG |
| `btn-evidence-light.svg` | 0.5 KB | static SVG |
| `btn-gallery-dark.svg` | 0.5 KB | static SVG |
| `btn-gallery-light.svg` | 0.5 KB | static SVG |
| `btn-quick-start-dark.svg` | 0.4 KB | static SVG |
| `btn-quick-start-light.svg` | 0.4 KB | static SVG |
| `contribute-dark.webp` | 292.3 KB | 1280x300, 104 frames, looping |
| `contribute-light.webp` | 308.5 KB | 1280x300, 104 frames, looping |
| `evidence-animation-size.svg` | 2.1 KB | static SVG |
| `evidence-skin-size.svg` | 3.2 KB | static SVG |
| `feature-any-body-from-numbers-dark.webp` | 345.0 KB | 420x260, 60 frames, looping |
| `feature-any-body-from-numbers-light.webp` | 389.8 KB | 420x260, 60 frames, looping |
| `feature-characters-that-touch-dark.webp` | 220.0 KB | 420x260, 80 frames, looping |
| `feature-characters-that-touch-light.webp` | 237.7 KB | 420x260, 80 frames, looping |
| `feature-moods-change-the-walk-dark.webp` | 171.5 KB | 420x260, 79 frames, looping |
| `feature-moods-change-the-walk-light.webp` | 193.6 KB | 420x260, 79 frames, looping |
| `feature-one-line-of-script-dark.webp` | 140.3 KB | 420x260, 80 frames, looping |
| `feature-one-line-of-script-light.webp` | 166.7 KB | 420x260, 80 frames, looping |
| `feature-physics-that-settles-dark.webp` | 136.3 KB | 420x260, 68 frames, looping |
| `feature-physics-that-settles-light.webp` | 158.0 KB | 420x260, 68 frames, looping |
| `feature-speech-and-lip-sync-dark.webp` | 227.8 KB | 420x260, 64 frames, looping |
| `feature-speech-and-lip-sync-light.webp` | 269.9 KB | 420x260, 64 frames, looping |
| `header-dark.webp` | 1054.1 KB | 1280x360, 164 frames, looping |
| `header-light.webp` | 1190.7 KB | 1280x360, 164 frames, looping |
| `one-character-dark.webp` | 833.6 KB | 1280x548, 75 frames, looping |
| `one-character-light.webp` | 820.5 KB | 1280x548, 75 frames, looping |
| `playground-dark.webp` | 216.4 KB | 960x646, 114 frames, looping |
| `playground-light.webp` | 223.5 KB | 960x646, 114 frames, looping |
| `star-dark.webp` | 963.8 KB | 1280x300, 100 frames, looping |
| `star-light.webp` | 1087.7 KB | 1280x300, 100 frames, looping |

## How they are used

The snippets are in `README.md` itself: copy them from there. The five buttons join edge to edge into one strip, so keep their links on one line with no spaces between the tags. Character pictures are in `docs/img/characters/`, made by `npm run characters`.

## Making them again

Needs Chrome or Edge, puppeteer-core, and ffmpeg with libwebp.

- `node docs/img/src/gfx-build.cjs [header|buttons|cards|contribute|star|all] [--only=<id>]` rebuilds the header (`stories/films/header`), the feature cards (`stories/films/card-*`), the contribute card (`stories/films/header-contribute`) and the star card (`stories/films/card-star`).
- `node docs/img/src/one-character-card.cjs [light|dark]` builds the "One character. Every scene." card from the clips in `media/scenes/`.
- `node docs/img/src/playground-card.cjs light|dark` records the playground being used.
- `node tools/preview.cjs` makes the small moving previews in `media/scenes/`; `node tools/readme.cjs` puts them into the readme.
- `node tools/webploop.cjs <film or .char> out.webp --from=0 --to=4 --w=420 --h=260 --bg=light` renders any film range as a loop.
- A loop is seamless when the film starts and ends at the same still pose, or with the character out of frame.
- ffprobe cannot read animated WebP; Pillow reads the frames.
