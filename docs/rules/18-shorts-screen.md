## 18. Shorts visuals, timing, and subtitles

**Sync the visuals and actions to the actual speech.** Titles, descriptions, and subtitles reproduce the spoken lines. During [independent review](16-shorts-style.md#independent-review), check that cause and effect are visible with the sound off.

<a name="예시-일러스트"></a>

### Example illustrations

- Use the [shared code](../video-templates/index.md#example-illustrations) from the first draft for original hypothetical scenarios and analogies in Shorts and long-form videos. Follow [creating a new scene](../video-templates/index.md#creating-a-scene) to build props and actions for a new topic. Adapt the sample video's layout, materials, and length. Use the [source requirements](16-shorts-style.md#shorts-requirements) for photos, app screens, and maps that depict real subjects. Label the example when moving from live footage to a hypothetical case.
- **From the first draft, render objects in original examples with the clay texture used for [thumbnails](17-thumbnail.md).** Give props, buildings, roads, and similar structures rounded corners, subtle clay texture, and soft shading. Avoid thick outlines. Keep backgrounds simple and subtitles, charts, numbers, arrows, and dotted position markers flat.
- Choose background, text, and highlight colors for the episode's subject and tone. Vary template colors and character poses. Use the same color for the same subject or decision within an episode.
- When people and actions are central, such as showing who saw whose information, keep the same faces and props throughout. Reject scenes that only swap names and statuses in the same table. Orient characters so the viewer can see what they look at and how they react. Use a front or three-quarter view for facial expressions and an angle that makes paths clear for movement. In handoffs, check that eyes follow the object and that hands make natural contact.
- Keep only the details that establish the setting. Leave routes open and anchor the departure point and destination. Choose the composition to fit the explanation and preserve spatial relationships when adjusting the style. At phone size, remove props, highlights, or transitions that draw attention away from the change being explained. Check both side margins and the alignment of titles and subtitles in rendered frames.
- During planning, search the [shared component list](../video-templates/index.md#shared-components) for names and uses first. Identify the fixed background, moving objects, paths, and text in each scene. Record reusable code, new artwork, and positions before and after the action.
- Reuse [shared clay props](../video-templates/clay/index.md) across episodes. Make missing objects on transparent backgrounds and separate independently moving parts for rotation, lighting, opening, and other actions. Set position, size, state, and action order for each episode. Use SVG to combine backdrops, paths, and text with the props. Animate the parts directly.
- Watch one complete core action from the first draft with the sound off. For movement along a path, check that near and far locations are distinct. When an object moves from a shelf to a hand, check for obscured text and unexpected jumps back to its starting point.
- Review the visual style at the same display size using shared clay props and the new scene's start, in-motion, and arrival frames. Check texture, light direction, palette, line weight, character and prop proportions, contact with the ground, part connections, and side margins. If anything changes unintentionally, record the timestamp and issue and fix it. After a new prop passes, the implementer separates episode-specific lines, coordinates, and timing, adds the prop to the shared template, and lists its name, purpose, source, and usage.

<a name="반복-계산과-저장-정보"></a>

### Repeated calculations and stored information

- For repeated calculations, preserve the original values and positions. Move the reference point and comparison range together in steps. When reversing direction or reaching an edge, widen the view to show the full range if the range stays the same. Change it only when the actual rule changes and explain why.
- At the moment of selection or exclusion, show the comparison item and the deciding value. Keep rejected values visible if they take part in the next comparison.
- Explain what any dots, lines, or borders used to mark relationships mean. Remove the markers to show what values are actually kept and how the next step uses them. For example, erase the line between two points and compare the two frequencies and time interval with values from the recording.

<a name="정지와-겹침"></a>

### Holds and overlaps

- Edit the [narration](../tts.md) first. Measure the actual start and end of each sentence and sync actions with the corresponding phrase. An object should reach its destination when the narrator says it arrives. Update `SHOTS` and the action times inside each scene if a draft exists.
- Measure **from the end of one utterance to the start of the next**. Use 18f (0.6 seconds) by default within a scene and 24f (0.8 seconds) across scenes. Adjust within 15–30f for sentence length and breathing. Let key information stay readable during speech and add pauses only where needed.
- Set a scene boundary 3f before the next scene's first utterance. Manage timing in `SHOTS`, `VO`, and `SUBS` in `src/timeline.ts`. Place effects and subtitles using `SHOTS.<장면>.from + 오프셋` and avoid absolute frame numbers. [Combine the edited narration with the video](../tts.md#mix-narration-and-video).
- Hold every pixel still after the impact and its aftermath. Use critical damping for springs. Limit full-screen shakes and flashes to three combined. Use the [shared outro](16-shorts-style.md#shared-channel-outro) for the hold after the final line and the logo hold.
- The implementer checks holds using frame differences and measures overlaps. Route moving elements around required text and use [motion review](20-shorts-motion.md#motion-review) to check movement and settling.

### Subtitles (Netflix Korean guide)

#### Narration and on-screen sentences

- Use the scene's first sentence for the title and the second for the description below. Through the final card, take each sentence in the main video verbatim from the TTS script. Show one sentence at a time **on the frame where its speech begins**. Include only spoken sentences.
- Match on-screen sentences, actual speech, and subtitles down to particles, endings, and words. Differences are limited to pronunciation spellings for English and numbers (`Service` and `서비스`, `10.0.1.5` and `십 점 영 점 일 점 오`), commas and periods, and line breaks. Correct a screen that says `주소는 그대로` when the audio says `주소는 그대로예요`.
- Exclude visual elements such as labels, code, and IP addresses inside cards and the shared outro's command and channel name from the main video's sentences.
- **Optional upper text for IT Shorts.** At the opening or a surprising result, try a short question or key label in the upper [safe area](#frame-specifications-and-safe-areas). Use the exact spoken question or a label such as `신호 세기` when the signal stays full. Keep the usual lower subtitles and duplicate-line rule. Compare both versions muted at phone size. Keep the text only if it clarifies what to watch without crowding the action or repeating the subtitle.

<a name="srt와-영상에-넣는-자막"></a>

#### SRT and in-video subtitles

- **Include all main narration in the SRT.** Generate `subs/<슬러그>.srt` from `SUBS`. Omit an in-video subtitle when the on-screen sentence already shows the line at the same time.
- Place subtitles directly over the scene in Shorts and long-form videos. Avoid background cards, boxes, and strips. Apply a thin outline to the letters if they need more contrast.
- Center subtitles horizontally and keep the top of the first line fixed. Add any second line below it. Compare rendered frames where subtitles switch between one and two lines to check that the first line stays put.
- For Shorts, start with the [video font](../../_design/index.md#video-fonts) at 72px, 90px line height, and y=1260 for the top of the first line area. Use white text by default and the template's dark text color on light backgrounds. Check that both lines, including outlines, stay within the [safe line](#frame-specifications-and-safe-areas) (y=1440). If needed, adjust the first line position by the same amount throughout the video.
- Show each subtitle in full from its start. Avoid word-by-word blur.

Apply the Netflix Korean Timed Text Style Guide (2025-07-07 changelog) and timing from its general requirements. Use this summary in place of fetching the guides again.

- Keep each line to 16 characters or fewer. Count Latin letters, digits, spaces, and punctuation as half a character. If a line still exceeds the safe area, break it into two lines at a meaningful word boundary. Make the second line longer. If two lines still overflow, split the subtitle at a spoken phrase boundary.
- Keep the reading speed at or below 14 characters per second for Korean content. Aim for 12 or fewer.
- Omit periods and commas at line endings. Separate two sentences in one subtitle with a comma. Use the single ellipsis character `…` (U+2026). Omit ellipses and dashes in sentences spanning several subtitles. Avoid italics. Arabic numerals are allowed.
- Show each subtitle on the first spoken frame of its phrase. Keep each on screen for at least 25f (5/6 seconds) and at most 7 seconds. Leave at least 2f between subtitles.

<a name="장면-전환"></a>

### Scene transitions

- Show more than a blank background on the first frame. Keep the relative positions of the background and recurring objects fixed within the same space. Follow [choosing a transition](20-shorts-motion.md#transition-selection) for subjects and actions that carry over. Avoid adding a card crossfade to the same subject.
- Use the [shared transition rules](20-shorts-motion.md#transition-selection) for standard card changes. Keep the previous illustration visible as it fades over 10f when moving to the final card of the main video.
- Keep each new sentence hidden until speech starts and check for overlapping text in every transition.
- Preserve the original form and reference point when splitting or enlarging an object. For a map fold, scale shorelines and location pins in the same coordinate system. Check rendered frames before and after each step to make sure boundaries and numbers alone do not leave the viewer disoriented.

<a name="화면-규격과-안전-영역"></a>

### Frame specifications and safe areas

- Use the [Shorts specifications](12-youtube-video.md#shorts-specifications) for frame size, frame rate, and duration.
- Center **subtitles and key visuals** in the space left after reserving about 15% at the top, 25% at the bottom, and 10% at the right for YouTube UI. Keep **all required text** out of the top 220px, bottom 400px, and rightmost 140px. Where both rules apply, use the larger margin. Decorative lines may extend to x=940 on the right.
- Follow [Shorts explainer scenes](../video-templates/index.md#shorts-explainer-scenes) for explainer layout, spacing, and subtitle color on white. Use the [subtitle rules](#srt-and-in-video-subtitles) above for subtitle position and size.
- Preserve tokens, characters, and states from the [shared design rules](../../_design/index.md). Use backgrounds without gradients in the main video and outro.
- Render deterministically. Avoid `Math.random()` and `Date.now()`. Use a fixed seed for patterns and fragments (mulberry32 in `src/lib/helpers/rand.ts`).
