# Motion Inspector for CharAI Cartoon

See the [Cartoon motion style guide](../docs/CARTOON-MOTION.md) for walk and run speeds, pose references and the visual review checklist.

Open [index.html](index.html) in Chrome or Edge from this checkout. The preview reads the bundled Cartoon renderer directly. It runs locally without a server. Existing scenes only opt in when they use `motion()`.

## First review

1. Start with Juno waving. Slow playback to 0.25x. Pause, step through the lift, then turn on Rig and Arcs. Watch the shoulder lead the wrist and the fingers finish opening.
2. Choose Shiva, sitexplain and calm. Choose a video under Reference film, then set the start time to the beginning of the reference gesture. The two views share elapsed time. The video stays local and muted. Start time is manual. The player does no automatic tracing or pose extraction.
3. Try Krishna running in profile. Watch contact, compression, push-off and flight. The camera follows the actor and the ground ticks move. Arcs are relative to the moving character. Foot drift is measured in world space.
4. Try Radha jumping. Pause at loading, takeoff, apex, landing and recovery. Change the action speed to choose how long the movement takes. Playback speed only changes how you watch it.
5. Set the body to 12 fps and the hands and face to 24 fps for stepped timing. At 24 fps output, 12 fps holds each body drawing for two frames. Use 30 or 60 fps to see finer changes. The timeline steps at the body rate. The Timing curve controls the rise and fall of gesture weights.
6. Save Cartoon script to reuse the clip in a film. Save report gives the measured joint samples, motion settings and review flags in JSON.

With a single action selected, the left side uses the existing Cartoon drawings with a simple rest, pose, rest sequence. For a run or walk it uses the original gait planner, retimed to the same duration. Related poses stand in for new gestures such as clap. The right side uses the new motion sequence. Compare timing, silhouettes and contacts. The two sides can have different step counts.

## Compare two gestures

Set Action to wave and Then play to point. The left panel runs the two clips separately. The right panel carries the first pose into the second with a shoulder-relative wrist arc and delayed fingers. Click Transition on the timeline to inspect the difference. Script export saves both cues. Shared speed, expression and intensity carry over. The hand and target settings apply to the first cue.

Choose drink or give to inspect the cup or orange. The Rig overlay marks five pad contacts and the rim or top of the fruit. Joint analysis reports the largest pad gap, modeled body clearance and, during a sip, the distance from rim to lip. These are local geometric distances. A clean measurement cannot rule out an unwanted overlap in the final artwork.

## Pass an orange

[An orange for Juno](../src-cartoon/orange.char) is a six-second example. Put two Cartoon people on the same floor, facing each other. Name the recipient on the giver's cue.

```text
film "An orange for Juno" 6s
place river day
actor K = cartoon krishna at -270
actor J = cartoon juno at 270 facing left
0 K: motion(give, to=J, for=6, fps=30)
```

The planner reserves the other person's reach for the same interval. An explicit `0 J: motion(reach, for=6)` can supply the receiver's view and expression. The giver sets the exposure clock. The pair must be free at the same time, within arm's reach and able to use their far hands. Speech can overlap.

[24-transfer](../src-cartoon/24-transfer.js) gives the fruit a single path in stage coordinates. The empty hand moves under it before the fingers close. After a shared grip, the giver opens their fingers and the receiver lifts the orange. Foreground fingers are drawn over a single fruit so its leaf and highlight stay on the same side. The recipient holds the final pose until another action replaces it. To continue, author the next prop pose or cut to the next shot. Other actions do not maintain a persistent inventory.

Use `film.transfers(seconds)` to inspect active exchanges, the current owner ID, the world-space center and both palm targets. The fields `from.arm` and `to.arm` identify the arm used throughout the shot. At three-quarter views the giver can present the orange with the near arm. The planner falls back to the far arm for long reaches, locked poses and frontal views. The first frame with Juno as owner in the example is frame 98 counting from zero. This paired action is available in Cartoon films. The inspector's single-character give still previews an offer.

## Turn a gesture

Try [At the river](../src-cartoon/conversation.char). The walker speaks during the stride, stops to explain and then listens. Change either actor or mirror the blocking to compare silhouettes. In the inspector, pause a walk on its first frame and vary `view` between 0 and 1. At rest the far wrist moves behind the hip. At mid-stride it can pass outside the body again.

The rig projects sideways spread and forward swing separately for the upper arm and forearm. The torso and clothing cover the far arm in the drawing pass. Open gestures turn toward the listener, raised elbows make room for the face, and joined hands move together in front of the chest. Prop grips and explicit wrist targets keep their contact solve. Seated gestures keep their authored support points. For the final projected joints use `clip.draw(ctx, t, {measureOnly:true}).joints`.

The view review renders the pose with and without the far arm in a diagnostic copy of the renderer. It counts pixels that changed across five resting angles and checks profile walking, explaining and pointing in both directions. The counts depend on scale and costume. Use them to detect regressions alongside the drawings.

During the exchange, the free arm swings from the shoulder as the actor leans. The elbow leads the wrist, then the fingers open and settle in sequence. The wrist path comes from the upper arm and forearm angles, scaled to the character’s bone lengths. Solo `reach`, `wave` and `point` also use this follow-through. Adjust `intensity` for a smaller swing or use `secondary=0` to disable the extra motion. These are timed pose curves, so jumping to a frame gives the same result as playing through it.

[18-rig](../src-cartoon/18-rig.js) projects the rib cage and pelvis separately. [23-cloth](../src-cartoon/23-cloth.js) derives shirt tension, hems and drape from the arm, leg and trunk angles. Folds are stylized drawings and do not simulate fabric collisions. The new hand shapes use staggered curls and fan angles while keeping explicit hand overrides.

## Author a film

See [Snack break](../src-cartoon/snack.char) for connected gestures, a run and a cut to a drink and an orange. See [Over here](../src-cartoon/motion.char) for a ten second scene with Juno and Krishna.

```text
film "Look up" 6s
place grove day
actor J = cartoon juno at -400
0 J: motion(point, emotion=confident, tx=330, ty=-760, intensity=0.9, for=2, fps=30)
0.45 J: say("Look up!", for=1)
2 J: motion(run, distance=800, view=0.92, for=2.5, fps=30)
4.5 J: motion(jump, distance=140, for=1.5, fps=30)
```

The clip starts at the cue time. The actor is busy until it ends. Speech can overlap. Adjacent motion cues with a compatible start pose and prop connect across the beat. The eyes lead the shoulders, the fingers trail the wrist, and the feet keep their scheduled contacts. Leave a gap between cues for a rest. Treat a change between seated, standing or holding a prop as a separate transition or a cut. Use an explicit paired cue for an orange handoff. The system does not invent a pickup or sit-down.

| Control | Meaning |
| --- | --- |
| `blend` | Maximum transition duration on each side of the incoming cue, in seconds. Default 0.66. Set to 0 for a cut. |
| `for`, `speed` | Natural seconds override and rate multiplier. A 4 second clip at speed 2 plays in 2 seconds. |
| `fps`, `handFPS`, `faceFPS` | Discrete exposures at 12, 24, 30, 48, 60 or 120. Script default 120. The inspector starts at 30. Hand and face rates apply to gestures. Choose a compatible output rate when rendering. |
| `view` | 0 front, 0.5 three-quarter, 1 profile. Positive direction follows actor facing. |
| `emotion`, `intensity` | calm, happy, sad, angry, nervous, confident or surprised. Intensity runs from 0 to 1. |
| `distance` | Forward travel in local stage units before actor size and facing. Walk and run default to 1300, jump to 360. |
| `tx`, `ty` | Aim a pointing hand in fitted actor coordinates. Origin is the ground below the actor, forward is positive X and up is negative Y. |
| `shape`, `spread`, `curl` | Active hand preset, spread 0 to 2 and per-digit curl from thumb to little finger, e.g. `curl=0.7/0/1/1/1`. A prop grip has priority. |
| `lock` | Keep selected gesture channels at rest, e.g. `lock=legs+far`. Other choices are near, torso and head. IK may still adjust a connected joint. |
| `easeIn`, `easeOut` | Vertical coordinates of the two cubic control points, each from 0 to 1. The time coordinates are 1/3 and 2/3. |
| `secondary`, `correctives` | Set to 0 to disable the extra rig follow-through or contour pass. The original authored movement remains. |

## Embed or extend

```js
const clip = CharCartoon.motion.create({
  character: 'juno', action: 'wave', emotion: 'happy',
  duration: 3, fps: 24, handFPS: 48, view: .45
});
const frame = clip.draw(ctx, 1.25, { x: 450, y: 800, size: .7 });
console.log(frame.joints.farWrist, clip.keys);
```

Call `CharCartoon.motion.sequence([{character:'juno', action:'wave'}, {character:'juno', action:'point'}])` to join actions in JavaScript. The returned object uses the clip sampling and drawing methods. Pass `before:true` to draw the sequence without transitions.

Use `CharCartoon.motion.actions`, `.hands`, `.emotions` and `CharCartoon.people()` to list choices. Sample any time with `clip.sample(seconds)`. Sampling uses a deterministic clock with up to 120 samples per second by default. It evaluates each requested exposure directly, including 48 fps, so seeking does not depend on earlier frames. There is no physics simulation to warm up.

The action and emotion select a timing plan in [17-acting](../src-cartoon/17-acting.js) or [19-stride](../src-cartoon/19-stride.js). [20-motion](../src-cartoon/20-motion.js) selects timed channels and passes the fitted pose through [18-rig](../src-cartoon/18-rig.js). [04-body](../src-cartoon/04-body.js) solves elbows and knees, draws the contours and reports the joints. The inspector uses the same joint solver for analysis, skipping paint operations.

## Pick up a cup

[The riverside example](../src-cartoon/river.char) combines a walking entrance, greeting, conversation, drink, orange exchange and departure. Camera cuts introduce and remove the drink stand. Use the following cue to include the stand and both parts of the reach.

```text
4.5 J: motion(drink, pickup=1, view=0.67, for=4, fps=30)
```

The far hand approaches a cup resting on a small stand. It closes before the cup rises and opens after the cup has returned. The stand belongs to this cue. Leave the far arm free and use a cut when moving to another prop. Omitting `pickup` keeps the cup in the hand throughout.

The conversation controls use the duration, pose and emotion for each gesture. The main beat leads a smaller response if the line lasts long enough. The timing follows the action cue and does not analyze recorded speech.

## Review checks and limits

The speed plot measures the selected elbow or knee in scaled actor coordinates per second, excluding root travel. Peak wrist speed uses both arms. Each foot pivot is reconstructed from the final ankle, angle, shoe width and character scale. The readout shows maximum displacement between adjacent samples in the same support phase. There is no measurement during flight or across heel-to-toe changes.

Flags mark non-finite positions, large angle changes, elbow or knee reversals, a wrist moving over 100 reference pixels per sample, reach clipping, approximate face overlap or more than one world pixel of support drift. Click a flag to seek. Checks use at most 60 samples per second and 721 samples per clip in the inspector. Fast movements and low frame rates can trigger intentional changes. The checks cannot judge acting quality, every silhouette, fabric intersection or precise lip contact.

The expression pass customizes each face and turns the features into profile. The rig projects existing art. Standing feet pivot around the ankles as the view changes. In a walk the feet follow the step schedule and the stage travel axis stays horizontal. Listening, thinking and whispering follow the ear, chin and mouth as the head turns. Drinking and flute contacts keep the authored head angle. Ganesha has a separate head drawing and mouth offset. Cup and orange grips use shape-specific finger arcs and clearance checks. A solo give keeps the orange in the giver’s hand. Planted pivots assume a flat floor. There is no general collision solver, terrain solver, full back view or arbitrary two-person prop transfer.

## Reproduce locally

Run these from the repository root with Node, the project dependencies and a Chromium browser. Video export uses FFmpeg.

```sh
node tools/cartoon-build.cjs
node tools/site.cjs
node tools/cartoon.cjs check src-cartoon/motion.char
node tools/motion-view-review.cjs ../review/views
node tools/motion-river-review.cjs ../review/river
node tools/cartoon.cjs render src-cartoon/river.char ../review/river/river.mp4 --size=1280x720 --fps=30
node tools/cartoon.cjs render src-cartoon/conversation.char ../review/views/conversation.mp4 --size=1280x720 --fps=30
node tools/cartoon.cjs render src-cartoon/orange.char ../review/orange/orange.mp4 --size=1280x720 --fps=30
node tools/motion-transfer-review.cjs ../review/orange
node tools/cartoon.cjs render src-cartoon/motion.char ../review/motion-lab/over-here.mp4 --size=1280x720 --fps=30
node tools/motion-review.cjs ../review/motion-lab
node tools/cartoon.cjs render src-cartoon/snack.char ../review/motion-lab/snack.mp4 --size=1280x720 --fps=30
node --test tests/motion-*.cjs
node --test tests/*.cjs
node tools/site.cjs --check
```

For a revision comparison, save the previous trusted local Cartoon bundle before rebuilding. Run `node tools/motion-compare.cjs previous.js src-cartoon/snack.char ../review/motion-lab --video` to render the exact same film through both engines.

The browser review writes screenshots and a pose sheet, draws five samples of each action on every Cartoon person and measures default clips for the full cast at 30 fps. The review output belongs outside the engine. For a future PR, review the motion modules and tests first, then the script and renderer integration, then the inspector and generated site. Keep personal reference files outside the PR.

Characters: CharAI by riponcm, https://github.com/riponcm/CharAI (CC BY 4.0). The motion and projected drawings here are adaptations.
