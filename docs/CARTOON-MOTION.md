# Cartoon motion style guide

Use this guide when changing the Cartoon rig or directing a new scene. The same gesture should read on a child, a taller adult and a character with a different costume. Start with the shared rig and check the silhouette from both sides before adjusting a character file.

![Five stages of a running stride followed by wave, namaste, listening, drinking and offering poses](img/cartoon-motion.png)

The sheet shows the Cartoon renderer on this branch. The wave and namaste use a 49° view. The bottom right pose is a solo offer. For an actual handoff see [An orange for Juno](../src-cartoon/orange.char).

## Direct a run

Save this example as `run-test.char`. Juno covers 1300 stage units in 2.4 seconds and then waves. Change the start time of the wave when changing the run speed.

```text
film "Made it" 4.4s
place river day
actor J = cartoon juno at -650
0 camera: at(0, zoom=0.86, y=-470, cut=1)
0 J: motion(run, distance=1300, for=3, speed=1.25, view=1, fps=30)
2.4 J: motion(wave, for=2, view=0.54, emotion=happy, fps=30)
```

### Timing choices

These are suggested starting points for directing a scene. They are independent of the engine defaults.

| Performance | Distance | Base seconds with `for` | `speed` | Screen seconds | Average units/s at size 1 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Walk up to a friend | 646 | 2.5 | 1 | 2.5 | 258.4 |
| Brisk walk | 720 | 3 | 1.2 | 2.5 | 288 |
| Easy run | 1300 | 3 | 1 | 3 | 433.3 |
| Fast run | 1300 | 3 | 1.25 | 2.4 | 541.7 |
| Short sprint | 1300 | 3 | 1.5 | 2 | 650 |

Screen seconds equal base seconds divided by speed. For a fixed distance, increasing speed shortens the time between footfalls. Average travel includes the start and stop. The actor accelerates and brakes. Facing changes direction and actor size scales travel. Omit `for` to use the character's stride plan. The planner uses leg length, gait, distance and intensity to choose steps and timing. A walk has at least two steps and a run has at least four.

Use `fps=30` and render at 30 fps to judge a continuous motion first. For stepped acting try `fps=12, handFPS=24, faceFPS=24` with a 24 fps export. Separate hand and face exposures apply to gestures. Higher exposure rates alone do not make a run faster. Inspector playback speed only affects the preview.

## Keep these choices visible

| Moment | What to preserve | What to check frame by frame |
| --- | --- | --- |
| Standing and turning | Front shows two arms. At three-quarter view the shoulders overlap. In profile the resting far arm can disappear behind clothing. | Vary `view` from 0 to 1. A swing or deliberate reach must still come back into view. Mirror the actor too. |
| Walk | Contact, down, passing and rise. The opposing arm follows each leg. | Watch the heel and toe in stage space. Keep weight over the supporting leg. Check the first and last step against standing foot direction. |
| Run | Contact, compression, push-off and flight occupy successive parts of each step. The next contact swaps legs. | Look for a clear airborne interval, bent elbows, loose fists and a readable gap between limbs. Avoid sliding soles and forearms that collapse during a turn. |
| Jump | Prepare, load, take off, reach the apex, land, absorb and recover. | The body lowers before launch. Check the landing before the torso straightens. |
| Wave | Keep the relaxed spare arm and a small gap beside the hip at about 49°. | Shoulder leads, wrist follows, fingers finish. Preserve the more compact profile silhouette. |
| Namaste, bow and clap | Center the joined palms in front of the sternum, leaving room for both elbows. | Check the approach and release around 60° to 68°. Both hands stay aligned and the elbows keep a consistent bend. |
| Explain, listen and cheer | Gaze leads the main beat. The shoulders and hips shift at different times. Open gestures can be wide from the front or led by one hand in profile. | Keep the speaking hand aimed toward the listener. Leave room for an answering nod and a quiet settle. Check fist clearance against the face. |
| Drink | Keep the wrist aligned with the forearm while the palm turns through vertical. | Inspect thumb placement, finger contact, rim to lip alignment and the return. With `pickup=1`, the cup stays on its stand until the grip closes. |
| Give and receive | The supporting palm turns up. During a paired pass, the receiver arrives before the giver releases. | Only one orange is visible. Check both grips together, the change of owner and the trailing fingers after release. |
| Clothing | Sleeves follow the elbow. Shirt folds, sash and hems respond to the torso and legs. | Watch the outline for seams, sudden fold changes and cuffs covering the grip. |

## Review a change

Open the [Motion Inspector](../motion-lab/index.html) locally and use its rig and arc overlays. Compare a front view, 49°, an oblique angle and profile. Try two body shapes and both facings. Play at normal speed, then at quarter speed and step through the contact. Check the rendered silhouette even when all joint checks pass.

```sh
node tools/cartoon-build.cjs
node tools/site.cjs
node tools/cartoon.cjs check run-test.char
node tools/cartoon.cjs check src-cartoon/river.char
node tools/cartoon.cjs render src-cartoon/river.char ../review/river.mp4 --size=1280x720 --fps=30
node tools/motion-river-review.cjs ../review/river
node tools/motion-view-review.cjs ../review/views
node tools/motion-transfer-review.cjs ../review/orange
node --test tests/*.cjs
```

The [15-second film](../src-cartoon/river.char) shows the entrance and greeting at 0 s, conversation at 2.5 s, pickup and drink at 4.5 s, handoff at 8.5 s and departure at 12.5 s. The camera cuts introduce and remove the cup stand. The river review writes a pose sheet and frame measurements. Keep local videos and personal references outside the repository.

For controls, individual examples and the comparison workflow see the [inspector notes](../motion-lab/README.md). Edit the numbered files in [src-cartoon](../src-cartoon), then rebuild the bundle. The Cartoon motion pass uses projected 2D shapes, front through profile, with horizontal stage travel. Contact rules cover the cup and orange. Conversation beats follow scripted gesture timing. Audio analysis, arbitrary prop physics and a full back view are outside this version.

Characters and artwork adapted from [CharAI by riponcm](https://github.com/riponcm/CharAI), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
