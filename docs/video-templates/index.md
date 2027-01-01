# Shared Remotion video templates

<a name="예시-일러스트"></a>

## Example illustrations

For new Hidden IF animations, follow the [code-driven 3D workflow](../rules/18-shorts-screen.md#example-illustrations) and [opening and experiment flow](../rules/16-hidden-if.md). Start with the [venue frames and lighting notes](../hidden-if-assets/index.md#venue-study). Build a setting for this episode and [connect the shots](../rules/20-shorts-motion.md#transition-selection). The instructions below cover the existing Remotion illustration components.

Copy the two shared files, [MintScene.tsx](MintScene.tsx) and [illustration.ts](illustration.ts), to `src/templates/` in the Remotion 4 project. Prepare fonts and tokens using steps 2–4 of [Installation and checks](#installation-and-checks), then apply `ui.light.font` in the parent.

### Shared components

Keep the two core files and the props you need in the same folder. Follow the [design, reuse, review, and registration workflow](../rules/18-shorts-screen.md#example-illustrations).

- People and movement [MintScene.tsx](MintScene.tsx) — Person `<Person step={step}/>` and moving object `<Transfer from={[0,0]} to={[100,0]} progress={t}><Oil/></Transfer>`.
- Front-facing people and shops [PaperShop.tsx](PaperShop.tsx) and [cream palette](paper-palette.ts) — `<FrontPerson name="민지" look={-1} blink={1} reach={[1,0]}/>` anchors between the eyes. Gaze runs from −1 (left) to 1 (right). Eye and arm values run from 0 to 1. To receive a letter, overlay `<Envelope socks={false}/>` and `<Grip/>` in the same group over the person. Mirror the fingers for the left hand.
- The same file provides `<Shop name="신발" socks={false}/>`, `<Product socks={true}/>`, and `<Desk title="상담업체 A" incident="사고 1회"/>` for a shop, product, and service counter. Set position and timing in the parent SVG group.
- Clay library and records — Copy [ClayLibrary.tsx](ClayLibrary.tsx) to the video project's `src/templates/`, the [coordinates](../../_data/clay_library.json) to `_data/` at the project root, and the [two sheets](clay/index.md#library) to `public/clay/`. Use `<ClayLibrary kind="book" width={120}/>` in SVG. The origin is at the bottom center. Omit the height to retain the original aspect ratio.
- Clay shop and service counter — Copy [ClayShop.tsx](ClayShop.tsx) to `src/templates/` and the [prop sheet](clay/shops.png) to `public/clay/`. In SVG, use `<ClayShop kind="shoe"/>`. Valid kinds are sneaker shop `shoe`, sock shop `socks`, agent `agent`, and open envelope `letter`. The origin is at the bottom center. `<ClaySlip color={p.blue}/>` is a 202×72 inquiry slip with a centered origin. Set text and movement in the parent.
- For `<ClayCustomer kind="book"/>` in the same file, copy [two customers, a ledger, and a closed envelope](clay/customers.png) to `public/clay/`. The front-facing customer `minji`, customer with glasses `other`, ledger `book`, and closed envelope `closed` all use the bottom center as origin.
- Warehouse [Warehouse.tsx](Warehouse.tsx) — Picker `<Picker step={step}/>`, shelf and carton `<Rack><Carton/></Rack>`, aisle `<Route y={800}/>`, and distance `<Distance name="식용유" meters={8}/>`.
- Cooking oil and salt [Warehouse.tsx](Warehouse.tsx) — `<Oil/>` and `<Salt/>`.
- Cars, tunnel, and road [Road.tsx](Road.tsx) and [road palette](road-palette.ts) — `<Car/>` renders an orange car, `<Car color={roadInk.jade} brake/>` a stopped lead car, and `<Car color={roadInk.blue} outline/>` a dashed position marker. The origin is the midpoint of the tire contact line. Set `rotation` in degrees. `<Tunnel width={700} height={300}/>` and `<Road width={780}/>` use the left edge of the road surface as origin.
- Clay cars, tunnel, and road [ClayRoad.tsx](ClayRoad.tsx) and [eight transparent props](clay/index.md) — Copy the TSX to `src/templates/` and PNGs to `public/clay/`. Use `<ClayCar rotation={angle} brake={stopped}/>` in SVG and `variant="teal"` for a teal car. Move it from the midpoint of the tire contact line and set angles in degrees. `<ClayTunnel/>`, `<ClayRoad/>`, and `<ClaySlope/>` use the left edge of the road surface as origin.
- Clay [snowy road and gift sled](clay/index.md#snowy-road-and-gift-sled) — The road uses its upper-left surface as origin and the sled uses its bottom center. Place both with `Layer` from [ClayRoad.tsx](ClayRoad.tsx).
- Clay toll gate, antenna, transponder, prepaid card, ticket, and tree [six transparent props](clay/index.md#toll-gates-and-tolls) — Copy only the required PNGs to `public/clay/`. Call `Layer` from [ClayRoad.tsx](ClayRoad.tsx) within SVG, for example `<Layer src="clay/gate.png" x={0} y={0} width={460} height={660}/>`. The origin is the top-left corner of the PNG.
- Seaweed, ramen, canned tuna, snacks, and bottled water [Foods.tsx](Foods.tsx) — Pass one of the first four Korean names to `kind` as in `<Food kind="라면"/>`. Use `<WaterBottle/>` for bottled water.

### Creating a scene

- Under the [clay production and review rules](../rules/18-shorts-screen.md#example-illustrations), look through [shared props](clay/index.md) first. Place SVG group origin (0, 0) at the contact point or pivot, as in [ClayRoad.tsx](ClayRoad.tsx). Use the existing flat illustrations as references for placement and movement.
- `MintScene` defaults to `ink.mint`. Adjust the working folder's `illustration.ts` and person components under the [episode colors and character direction rules](../rules/18-shorts-screen.md#example-illustrations). The centered title uses x=540 and illustration bottom y=1244 at 1080×1920, or x=960 and illustration bottom y=780 at 1920×1080.
- `Person` is a back view with a 160×200 aspect ratio. One step cycle spans `step` from 0 to 1. Use 0 while stationary. Pass held props through `held`. `phase` returns linear progress and `motion` eases the start and finish. `Transfer` moves any SVG group between two points. `lift` sets lift height.

Combine the components in a new scene file as shown in this portrait example of passing a letter.

```tsx
import {useCurrentFrame} from 'remotion';
import {MintScene, Person, Transfer, motion} from './templates/MintScene';
import {ink} from './templates/illustration';

export function Letter() {
  const t = motion(useCurrentFrame(), 15, 45);
  return <MintScene title="편지 전달 예시">
    <svg x={200} y={650} width={240} height={300}><Person/></svg>
    <g transform="translate(1080 0) scale(-1 1)">
      <svg x={200} y={650} width={240} height={300}><Person/></svg>
    </g>
    <Transfer from={[409, 732]} to={[671, 732]} progress={t} lift={60}>
      <rect x={-45} y={-30} width={90} height={60} rx={4} fill={ink.cream}/>
      <path d="M-44 -28L0 5L44 -28" fill="none" stroke={ink.brown} strokeWidth={4}/>
    </Transfer>
  </MintScene>;
}
```

### Warehouse example

- Add the [warehouse props and scene](Warehouse.tsx) and [six-second muted demo](WarehouseDemo.tsx) alongside the two shared files only when recreating warehouse actions.
- In the main video, use `import {Warehouse} from './templates/Warehouse'` and render `<Sequence from={0} durationInFrames={180}><Warehouse/></Sequence>`. Run `loadFonts()` once in the parent and inherit `ui.light.font`. Use the demo with `registerRoot` only as a separate entry point.
- Select individual SVG parts from the same file for new scenes. `<Rack><Carton/></Rack>` is a rack with a carton and `<Rack/>` a short rack. Place the same `<Oil/>` in two positions and put `<Salt/>` across the aisle. `<Picker step={step}/>` stops at 0 and takes one step over 0–1. Repeat a cycle every 16 frames while moving. Give the end of `Route` and the picker center the same y value. Match `Distance`'s `pick` with the item's progress to hide the label while picking.
- The example uses 1080×1920, 30fps, center x=540, 56px outside each rack, and y=1000−52×distance(m). The front is at the top. Keep y=1260–1440 clear and overlay subtitles separately. Adapt layout and viewpoint to the actual explanation when changing the subject.

Run PowerShell from the video project.

```powershell
npx tsc --noEmit
npx remotion still src/templates/WarehouseDemo.tsx Warehouse warehouse-start.png --frame=0
npx remotion render src/templates/WarehouseDemo.tsx Warehouse warehouse.mp4 --muted --image-format=png
$video = ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames -of json warehouse.mp4 | ConvertFrom-Json
$v = $video.streams[0]
if ($v.width -ne 1080 -or $v.height -ne 1920 -or $v.r_frame_rate -ne '30/1' -or $v.nb_frames -ne 180) { throw '렌더 규격 오류' }
```

Review the 180 frames muted. Both racks and the starting point are visible at 0f. Advance 8m over 15–79f. Pick up only the front bottle over 79–95f, then carry it another 2m over 95–127f. Collect the salt over 127–143f. The rear bottle stays put throughout. Both products and the total of 10m hold still from 143–179f.

<a name="쇼츠-설명-장면"></a>

## Shorts explainer scenes

**Track a single change per screen.** When numbers are central, choose a display from [numbers and statistics](../rules/20-shorts-motion.md#numbers-and-statistics). Put a small context line on top and emphasize only the changed wording in the left-aligned two-line title. In comparison rows, align names left and numbers right. Keep the reference values in place after the decision and show the result on one line.

- Use [Editorial.tsx](Editorial.tsx) to explain figures, records, or states in new Shorts. Preserve the original composition and interactions for photos, maps, products, and official app screens. Phone frames and real app buttons or cards are allowed. Keep explanatory graphics outside the app UI. If spatial relationships or paths explain the principle, retain their positions and apply the color, alignment, and motion rules below.
- Use a white background, ink text, and one service accent color with the [shared tokens](../../assets/css/product.css) and [video fonts](../../_design/index.md#video-fonts). Reserve the accent for changed values and results. Make the decision clear through text and placement alone. Omit explanatory cards, badges, color blocks, rounded borders, shadows, glows, and gradients. Separate rows with thin horizontal rules and whitespace.
- Use 1080×1920 at 30fps. Content spans x=118–930 and starts at y=300. Use 46px for context, 50px for row labels, 112px for the title, and 116–152px for numbers. Reserve y=1260–1440 for the default template subtitles. For Hidden IF, reserve space for [flat narration captions](../rules/18-shorts-screen.md#srt-and-in-video-subtitles). Only in silent previews, use `silent` for 144px titles and numbers up to 202px. Break long copy at meaningful boundaries and keep natural glyph widths and sizes.
- Keep the camera fixed. Animate only the entry, replacement, and emphasis of changed values. [editorialAt](layout.ts) takes scene-relative `enter` (entry start, default 5f) and `decide` (decision, default 43f). Match both to actual speech. Entry takes 10f and folding a duplicate row takes 12f. The result enters 3f after the decision over 11f, then holds. Replace pre- and post-decision text on one frame. Use cubic-bezier(.62, 0, .17, 1). Omit unrelated shake and rotation.
- Review at phone size without sound before entry, while both values are visible, just before and after the decision, and after settling. Check that duplicates and distinct values are distinguishable, numbers stay separate, the result appears on cue, and subtitles stay clear. Record the cause and timestamp of failures and fix them.

### Choosing a scene

See [usage examples](Examples.tsx) and call the component directly in `src/explain/*.tsx` with `import {Editorial} from '../templates/Editorial'`. Keep visual settings in shared files. Use `context` for the setup, `before` and `after` for the two title lines, and `result` for the outcome label and value. Pass a registered name in `accent`. Add each new service to the shared color tokens and allowed names together.

- `merge` — Use only if the same request arrives twice. Show the `row` pair twice and fold the second row. Keep different requests separate.
- `compare` — Keep both `rows` pairs visible so viewers can read the difference. Show the result on one line below.
- `change` — Keep `label` in place and replace the previous value with the next one in `values`.
- For counters, pass a string calculated from the scene frame to `values` or `rows`. For new shapes such as bars, dots, or lines, add the motion to the shared `Editorial` before use.
- `unruled` removes dividers. Pass an empty string when waiting for a value or result label so there is no placeholder. In `compare`, `valueFrames={[첫째, 둘째]}` shows both labels from the start and reveals each value over 10f from its specified scene frame.

Draw subtitles once with `cues` or external subtitles. Use ink subtitles on white explainer screens. `Editorial` applies them automatically. For external subtitles, use `<Subtitles cues={SUBS} ink/>`. Wrap the scene in a `Sequence` so it starts at relative frame 0. The example's 90f is for the preview. In the main video, leave time to read the result under the [speech and holds rules](../rules/18-shorts-screen.md#holds-and-overlaps).

## Installation and checks

1. Copy [Scene.tsx](Scene.tsx), [layout.ts](layout.ts), [Editorial.tsx](Editorial.tsx), and the [test](layout.test.mjs) to `src/templates/` in the Remotion 4 project. To run the gallery, copy [Demo.tsx](Demo.tsx) there too and put [Examples.tsx](Examples.tsx) in `src/explain/`.
2. Follow the [video font rules](../../_design/index.md#video-fonts) and put `LINESeedKR-Rg.woff2` and `LINESeedKR-Bd.woff2` in `public/fonts/`. Register weights 400 and 700 in `src/fonts.ts`. If `loadFonts()` is missing, see [fonts.ts](fonts.ts) for how to wait until fonts load. For a new project, copy that file to `src/fonts.ts`.
3. From the dev-log root, run `node _design/check.mjs --tokens <프로젝트 경로>` to generate `product-tokens.ts` in the project root.
4. Before rendering the first scene or final video, run `node _design/check.mjs --check-shorts <프로젝트 경로>` from the dev-log root. Fix failures before rendering. `--review-video` runs the same check. It checks hardcoded colors and decoration in all TSX, and direct calls, style bypasses, and shared file consistency in TSX under `src/explain/`. The reviewer verifies scenes outside that folder by purpose and checks dynamically generated code.
5. Run the commands below from the video project's root. The test environment uses Node 26 (ES modules), TypeScript 6, and Remotion 4.0.484.

```sh
npx tsc --noEmit
node src/templates/layout.test.mjs
npx remotion render src/templates/Demo.tsx EditorialGallery gallery.mp4 --muted
npx remotion render src/templates/Demo.tsx PairShort PairShort.mp4 --muted
npx remotion render src/templates/Demo.tsx PairLong PairLong.mp4 --muted
```

## Calling from scenes

The [demo](Demo.tsx) gallery shows merge, comparison, and change for three seconds each. PairShort and PairLong demonstrate placement and camera movement for two objects. For photos, prepare `public/left.jpg` and `public/right.jpg` and call the components from a scene in `src/` as follows.

```tsx
import {staticFile} from 'remotion';
import {PhotoPair, Scene} from './templates/Scene';

export function Comparison() {
  return <Scene cues={[
    {from: 3, to: 48, lines: ['사진 두 장이에요']},
    {from: 54, to: 129, lines: ['오른쪽 사진을', '더 크게 볼게요']},
  ]} move={{from: 56, duration: 30, end: {zoom: 1.05}}}>
    <PhotoPair left={staticFile('left.jpg')} right={staticFile('right.jpg')}
      focus="right" focusAt={54}/>
  </Scene>;
}
```

## Mapping rules to code

- [Section 18 subtitles](../rules/18-shorts-screen.md) — Use one of `Scene cues={SUBS}` and `<Subtitles cues={SUBS}/>`. Display one or two lines over `[from, to)`. If the full spoken line is already on screen, `shownInScene: true` hides the video subtitle while keeping it in the SRT.
- For Hidden IF Shorts use [flat narration captions](../rules/18-shorts-screen.md#srt-and-in-video-subtitles). Composite each cue once. Disable any duplicate template overlay and keep the SRT.
- For other 1080×1920 Shorts, subtitles use x=500, first line top y=1260, white 72px type, and 90px line height. The second line ends at y=1440 and the width is 880px. Both formats keep the first line fixed without a background shape. On a white canvas, only Shorts use text outlines by default. Set `outline` for each cue based on scene contrast. When enabled, subtract 2px on each side when checking actual text width.
- [Section 20 movement and placement](../rules/20-shorts-motion.md) — Use the individual `{left, width}` values from `pairAt(format, 'right', frame - focusAt)` to position two interfaces. `equal` is 1:1. `left` and `right` enlarge one side over 18 frames. The default ratio is 3:2. `PhotoPair` fills both slots, so photo edges may be cropped.
- `Scene` stays fixed when `move` is omitted. It interpolates `x, y, zoom` from `start` to `end` along one path. The target scene coordinates map to (500, 760) in portrait and (960, 410) in landscape. The default move is 30 frames. Stop 3–6 frames before the result. Keep subtitles and `overlay` fixed to the screen.
- `<CardChange from={30} previous={a} next={b} labels={[oldText, newText]}/>` changes the illustration over 10 frames. Pass text and numbers occupying the same position in `labels` so they swap once at the start frame.
- [Section 21 landscape subtitles and chapters](../rules/21-longform.md) — At 1920×1080, use x=960, first line top y=803 and center y=840, ink 62px type, 74px line height, second line bottom y=951, and width 1728px. `<Chapters items={chapters} end={outroFrom}/>` draws the progress line at y=962 and chapter labels at y=1010. Draw chapters once for the full main video. The demo's two short segments illustrate behavior.
- For existing implementations, see the [shared outro](../rules/16-shorts-style.md#shared-channel-outro) and [TTS and mixing](../tts.md#generate-the-full-script). The local `scripts/check-posts.mjs` validates render specs. `_motion/ui-plus-comparison/instagram.html` demonstrates updating art, count, and emphasis from one state. `../shorts-lab/toss-transfer-01/scripts/subs.mjs` checks subtitles against the script, line length, a maximum of 14 characters per second, a display duration of 25 frames to 7 seconds, and gaps of at least 2 frames.

Verify actual speech alignment and reading speed for each video. In the final render, check transitions between one and two lines, cropping and overlap at maximum movement and zoom, text contrast, and scene polish. Implement multi-point paths, 3D motion, and match cuts per scene.
