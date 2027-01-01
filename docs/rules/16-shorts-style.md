## 16. Shorts production (video-shotcraft)

For every new channel explainer, read the [channel workflow](16-hidden-if.md) and [visual references](../hidden-if-assets/index.md) before planning. Apply its opening, [native motion](16-hidden-if.md#native-motion) and ending decisions throughout planning, production and review.

Follow the [first principles](index.md#shared-quality-bar) and fully explain the question raised by the opening scene. Viewers unfamiliar with earlier episodes or the article should be able to see and say **what changed and why**.

<a name="쇼츠-필수-기준"></a>

### Shorts requirements

**Make substantive content visually appealing.** Apply this from the first planning pass. The script should explain the principle on its own. The visuals should show how it works with the sound off.

- **Technical principle.** Include the algorithm or process that determines the outcome. Before drafting, identify what the system has to decide in response to the first question. In `SPEC.md`, write out one case from input through intermediate calculations or state changes to the decision rule and outcome. Pair each step with speech and action. Show where a change in conditions changes the result. If the system chooses from candidates, compare each under the same conditions and show why one wins. For example, when both shelves have stock, total each path to the salt and pick the shorter one. Distinguish [publicly documented behavior and illustrative examples](07-fact-checking.md). If the internal calculation is private, identify any general principle as an example and distinguish it from the actual implementation.
- **Service UI.** Obtain actual frames from official app distribution images or demos after checking usage terms. Capture the missing views yourself using an example that can be published. Before implementation, extract fixed areas such as the top bar, tabs, and inputs from the original and use them as the base. Put changing text, lists, numbers, and button states on separate layers, and keep calculation labels and highlights absent from the app on an explanatory layer. Fit the whole screen to the vertical frame first. Preserve the app's menu, icon, and button placement, proportions, copy, colors, and spacing as much as possible. Match tab and scroll selection states, navigation, and alerts to actual behavior. Mark composites as reconstructions. Obtain permission for others' screenshots. Covering a username or watermark alone is insufficient.
- **Real imagery.** Use permitted original photos for actual listings, posts, products, and profiles within their corresponding UI. Avoid replacing an app scene with a single photo or inventing the appearance of a real object. Keep the same person's face and profile throughout. Verify sources and usage terms and cite sources in the relevant scenes. Keep personal information private.
- **Original examples.** Use [example illustrations](18-shorts-screen.md#example-illustrations) for people, objects, and places in hypothetical cases and analogies. If source material is unavailable and an example replaces it, state the scope of the substitution during script review.
- **Maps.** Use **Naver Map only** for actual locations in all map scenes. Avoid hand-drawn maps and other map services. For a neighborhood story, start at a scale that shows streets and nearby buildings. Preserve the same area and coordinates from the app interaction through the calculation. Keep pins and boundaries aligned while zooming or panning. Credit the source and layer only the points, lines, boundaries, and figures needed for the explanation. If the map cannot be obtained, propose a map-free treatment during script review.
- **Visual quality.** Keep the initial subject visible through the process and final result. Adjust size, margins, alignment, and contrast so viewers notice the subject and changed value first at phone size. Follow [subtitles and safe areas](18-shorts-screen.md#frame-specifications-and-safe-areas) and remove decorations that obscure cause and effect.

For example, start neighborhood verification on the same bike listing. Tapping the verification button opens a real neighborhood map. In the calculation example, draw a line to the right from each of the home and work locations and increment the count at each boundary crossing. Home crosses twice and is outside. Work crosses once and is inside. Return to the app to show the verification result.

See the separate [planning stages](16-shorts-planning.md#planning-stages) and [templates](16-shorts-planning.md#stage-templates), [script and flow](16-shorts-planning.md#script-and-flow), and [independent script review](16-shorts-planning.md#independent-script-review).

<a name="독립-검수"></a>

### Independent review

A reviewer who did not implement the video watches the full final cut **once** with fresh context. Keep production history and intent out of the briefing. For revisions, follow the [Shorts re-review scope](#shorts-re-review-scope).

1. **Watch the final cut first.** Before opening the plan, watch the entire final MP4 and summarize the opening question and conclusion in one sentence. At each transition, note the fact established and question left open, then check whether the next scene answers it. Answer the [comprehension checks](16-shorts-planning.md#comprehension-checks) using evidence and timestamps from the video. Reject it with a timestamp and the missing link if the calculation's purpose arrives late, the topic breaks the flow, or the conclusion misses the opening question.
2. **Watch with sound off.** In the opening and explanatory scenes, point to what changed and why using the visuals. Redo scenes where subtitle changes, transitions, or zooming do all the explaining. Check [repeated calculations and stored information](18-shorts-screen.md#repeated-calculations-and-stored-information). Preserve [intentional holds](18-shorts-screen.md#holds-and-overlaps) and the shared outro. Check subjects and values at the start, middle, and end, and just before, during, and after every transition against the [shared design rules](../../_design/index.md). Use [motion review](20-shorts-motion.md#motion-review) to check continuity of attention and action.
3. **Check the [requirements](#shorts-requirements).** Identify the processing step that determines the result and its timestamp. Compare the service's first appearance and frames before and after the key interaction with the original. Record the frames and sources used. Record [style review for example illustrations](18-shorts-screen.md#example-illustrations) for original artwork. Check photo and map sources, continuity of people and locations, and whether old screenshots, account names, or watermarks persist even during transitions. Reject any missed requirement with the timestamp and reason.
4. **Compare with the plan.** Check `SPEC.md`, `ref/final-review.md`, `ref/aesthetic-rules.md`, shot cards, and demo code. [Compare line by line](18-shorts-screen.md#subtitles-netflix-korean-guide) across script, screen text in the final MP4, actual speech, and SRT. Record frames or timestamps for omissions, repetition, changed particles or endings, awkward line breaks, or timing errors. Distinguish what you checked in the transcript or waveform from what you heard.

<a name="쇼츠-재검-범위"></a>

### Shorts re-review scope

- **Initial review and re-review.** Check the episode number in the plan and public copy against the user request and outline. For regular episodes, ensure the answer comes just before the shared outro, followed by the next episode tease. Record the tease timestamp. Send a missing tease back to scripting. Document the reason for omitting it in a standalone or final episode.

- **Partial revisions** go to the original video reviewer for the revised sections and affected scenes only. Include neighboring transitions, later appearances of shared elements, and synchronization of changed speech, subtitles, and effects. For example, if a button moves, check the tap position and following transition too.
- **Re-review the entire video only after major changes.** Examples include a complete rework of story structure or scene order, or replacement of shared layout or narration that changes placement or timing throughout the video. A fresh render alone does not require a full review.
- Record the sections actually rechecked and the result separately from the initial review. Always run [hash and specification checks](12-youtube-video.md#workflow) on the full final file.

<a name="순서"></a>

### Production order

First check the five-stage result from [series planning](02-series-files.md#run-shorts-planning). The lead gives the saved current and next questions to the episode planner.

Assign roles using [role assignments](#role-assignments). Cite the [first principles](index.md#shared-quality-bar), [Shorts requirements](#shorts-requirements), [shared design rules](../../_design/index.md), and the episode manuscript path in prompts for planning, implementation, and review. For [dialogue review](16-shorts-planning.md#independent-script-review), send only the dialogue. Follow [video production and YouTube upload](12-youtube-video.md#workflow) for approval timing and uploads.

1. **Script and scene plan.** Follow the [planning stages](16-shorts-planning.md#planning-stages) in order.
2. **Visual direction.** Record three composition options, the rationale for the choice, tokens, and sources, following the [requirements](#shorts-requirements). Prefer provided data. Disclose the conditions of separate experiments and distinguish them from product measurements.
   - Use [example illustrations](../video-templates/index.md#example-illustrations) for calculations and changes in hypothetical scenarios. Use [Shorts explainer scenes](../video-templates/index.md#shorts-explainer-scenes) for scenes comparing values and records alone.
   - If the service UI appears, obtain original frames first under the [service UI requirements](#shorts-requirements). Decide what to preserve and what changes in each scene.
   - Hold one representative opening shot long enough for the interaction and result to register. Avoid rapid demo swaps or repeated zooms for the same feature. For a small subject, consider [a fixed camera and highlights](20-shorts-motion.md#camera-selection) first.
   - For a company or service, source its logo from the official site, place it in the opening or by the relevant action, and record the source. Keep text and actions clear. Label reconstructions. Omit the logo where the scene could be mistaken for official guidance, such as in an impersonation example.
   - For each scene, choose features to emphasize, decorations to remove, and objects and values to carry forward. In both draft and final versions, cover the name and check that the scene still evokes the service through objects and actions. Check that highlight colors leave cause and effect clear.
   - For development topics, prioritize the terminal, IDE, or actual code output that best supports the explanation. Keep unrelated generated images and decorative fake code out of the background.
   - Where the location matters, use recognizable scenery and objects. For an airport, use a sky, clouds, and control tower to show location and depth. Avoid repeating decorative dots, grids, and neon across scenes.
3. **Changes and actions.** Under [events and actions](#events-and-actions), choose movement, accumulation, separation, and state changes that show the principle. Choose camera and transition techniques in [scene planning](20-shorts-motion.md#scene-planning). Record what viewers should understand before, during, and after the first action before implementing it.
4. **Select scene sources.** For the book opening and original 3D scenes, select the [composition and motion references](../hidden-if-assets/index.md#venue-study). Record the objects, controls and actions each scene needs. For Remotion shot cards, skim frontmatter in `references/shots/*/`. Record each scene's card name, variant, and demo path. Use each technique as the main treatment in only one scene.
5. **Setup and TTS (parallel delegation).** Add the [video font](../../_design/index.md#video-fonts) and logo. Follow [narration TTS](../tts.md) to generate narration and edit pauses.
6. **Finalize timing.** The planner sets `SHOTS`, `VO`, and `SUBS` to frame precision from actual speech boundaries. Record them with [scene motion values](20-shorts-motion.md#scene-planning) in `SPEC.md` §4. Include [holds and overlaps](18-shorts-screen.md#holds-and-overlaps) and [shared outro](#shared-channel-outro) timing.
7. **Implement scenes and generate candidate effects in parallel.**
   - For each scene, the implementer reads the full card document and demo TSX in that order and adapts the code. Do not lower the card's 命门 or 已知坑 values. Set the shared layout, colors, fonts, and main object placement in `src/` and [connect states and actions](#connecting-states-and-actions).
   - For new Shorts, run the selected [template checks](../video-templates/index.md) before rendering the opening scene and final cut.
   - **The implementer checks the opening scene.** Render through the first interaction and response, then watch at normal speed and with sound off. Compare service UI layout, labels, and behavior with the original. Check contrast, composition, motion, and speech timing. Show the user the opening and keep producing without a separate approval request. For every implemented scene, extract two review frames with `npx remotion still` and inspect them.
   - Create effects using [Shorts audio](19-shorts-sound.md).
8. **Select effects and BGM.** The planner selects candidates based on duration, peak time, and LUFS, and records the effects cue sheet (钉帧표) in `SPEC.md` §6.
9. **Apply audio and render.** Put the cue sheet in `src/sfx.ts` and use the same outro in both BGM and no-BGM versions. Measure and adjust [output delay, loudness, and format](19-shorts-sound.md#rendering-and-loudness).
10. **[Independent review](#independent-review).** Hand off the final MP4 and SRT for separate judgments of flow, visuals, and speech alignment.
11. **Revision and re-review.** The lead sets the [re-review scope](#shorts-re-review-scope) and the original assignee fixes the issues. Record the approved final MP4 path, SHA-256, reviewer, and scenes actually checked. Save the [review record](12-youtube-video.md#workflow) once the upload copy is ready.
12. **Final check.** The lead uses ffmpeg to assemble a contact sheet of about 15 frames and inspects it. Identify in the final report any vocal naturalness, BGM mood, and effects texture that was not checked by ear.

<a name="사건과-동작"></a>

### Events and actions

- **Show the opening question on screen.** Show the state before the interaction, then show what the user taps or moves and the immediate result in the same frame.
- **Distinguish cause and effect.** For every scene, note the prior state, cause of change, state after the action, and when numbers or labels change. When an object moves, set its start, path, speed changes, arrival frame, immediate response, and hold. For example, highlight a slot when the system detects it is empty and increase the count the instant a new object reaches it.
- **Draw attention to the change.** Keep the background and unchanged objects in place. Limit highlight color and motion to the emptied position or new subject. If two groups alternate, give them separate positions and establish which moves first.
- **Show one core event in full in the short silent mockup.** Allocate time for the initial state, cause, action, and result. Repeat an action only as often as needed for understanding. During review, watch without sound and point to what changed and why.

<a name="상태와-동작-연결"></a>

### Connecting states and actions

- For one event, calculate object visibility, count, number color, and highlight state together. When carrying an object, calculate the carrier and object's positions from the same movement value.
- Draw the background and subjects separately. Vary shading by face to create depth. Highlight an empty position only while it is empty and make the new object distinct on arrival.
- Calculate relative frames using the [timing rules](18-shorts-screen.md#holds-and-overlaps). Check that the actual objects, numbers, and labels agree before and after the key event.

<a name="채널-공통-엔딩"></a>

### Shared channel outro

#### Hidden IF

Return to the person or object from the question. Let the viewer see what changed and why. Record the last shot, sound and hold in the approved scene plan. Check that the result stays visible long enough to register.

- **Close the book.** Pull back continuously from the changed result until the same shot appears on the last page of the [opening book](16-hidden-if.md#build-the-opening-and-experiment). Match framing at the handoff. Pause on the spread, then reverse the opening motion of the pages and green cover. Give the cover the same time to close as it took to open. Subtract the last frame at the starting angle from the first frame at the final angle in each direction. Exclude pauses and moves where only the camera travels. For example, the Ethereum cover takes 126 intervals at 90 fps (1.4 s) each way. Align the page sounds and final contact.

#### Other Shorts

- Use the shared template in `_motion/channel/` for existing channel projects. Record the last scene's background, text color, highlight color, and empty progress bar color in the plan and carry them into the outro. Use photos or illustrations with main-video text and shapes removed, and adjust contrast if needed. Use the default black terminal only if it fits the main video.
- The fixed sequence shows `$ devbyte install -y` being typed with keystroke audio, fills eight slots, then displays a checkmark and `개발 한 입` with a completion sound. The command is fictional and for display only.
- Hold the main video for **27f (0.9 seconds)** after the later of the final speech or subtitle. Once [BGM](19-shorts-sound.md#bgm) ends, play the **72f (2.4 seconds)** outro once. Reserve 99f (3.3 seconds) total at 30fps.
- In the final cut, measure the 27f hold and at least 30f of complete stillness at the end of the outro. Compare before and after the transition for continuity in background and colors. Check that main-video text is gone and the command and channel name are clear.

<a name="역할-나누기"></a>

### Role assignments

- The lead delegates [script review](16-shorts-planning.md#independent-script-review) and [final-video review](#independent-review) to separate independent subagents. For re-review, brief the original reviewer on changes and the sections to check.
- Before settling the outline, delegate [viewer question research](16-shorts-planning.md#viewer-question-research) to a dedicated subagent separate from the planner.
- **Use `gpt-6.2-sol` for Codex Shorts research and `gpt-6.3-astra` for all other roles.** Use `high` effort throughout. Specify model and effort for each subagent. If the lead has different settings, disclose the actual settings and use designated models for production and review.
- Codex delegates each episode's planning and coding to separate subagents. The planner (steps 1–4, 6, and 8) finalizes the script, on-screen text and line breaks, composition, motion, and audio in `SPEC.md`. Enter wording changes in the plan first, then sync visuals, subtitles, and TTS. The lead handles assignments, handoffs, revision scope, and final checks.
- In Claude, the lead plans and runs the final check. It sets the product brief, visual direction, shot cards and storyboard, frame timeline, subtitle wording, effect selection and placement, and BGM.
- In Claude, use Sonnet (`model: "sonnet"`) for setup, TTS, and effect generation. Use the lead's model for coding and independent review.
- Delegate project setup, TTS and effect generation, scene implementation, rendering, and measurement. Run independent tasks in parallel.
- Use `SendMessage` to assign further revisions to the same subagent without making it reread the context.

### Required tools

| Task | Tool | Location |
|---|---|---|
| Original 3D scenes | Blender and Python | [Reference sources](../hidden-if-assets/index.md#venue-study) · [Flat caption compositing](18-shorts-screen.md#srt-and-in-video-subtitles) |
| Video production | video-shotcraft skill (Remotion 4.0.484) | `C:\Users\PC001\develop\_ext\shotcraft\repo\SKILL.md` |
| Sound effects | earshot (code-rendered sound effects) | `earshot` command (installed with `uv tool install`), docs in `C:\Users\PC001\develop\_ext\earshot\repo\docs\MAKE.md` |
| Subtitles | Netflix Korean Timed Text Style Guide | [Shorts subtitle summary](18-shorts-screen.md#subtitles-netflix-korean-guide) |
| Narration | Gemini TTS API | [Narration TTS invocation](../tts.md) |
| Titles and copy | `yt-*` skills | [Using `yt-*` skills](#using-yt--skills) below |

- Treat both `_ext/` repositories as read-only after download. Copy required files to the working project before running scripts or `npm`.
- After [script approval](12-youtube-video.md#script-review-before-production), produce the approved content in video-shotcraft's **autonomous creative mode (自主自由创作)** (`references/pipeline.md`).
- Use earshot for effects in place of Freesound. Skip video-shotcraft's `sfx-source.py`.

### Folders

- Create a working folder at `C:\Users\PC001\develop\shorts-lab\<슬러그>\`. For new Shorts, reuse only common code and review docs compatible with the specified Remotion version from the same parent folder. For long-form, follow the [series workflow](02-series-files.md#production-and-publication-order).
- Copy `src/lib/`, `src/fonts.ts`, `src/Subtitles.tsx`, [voice generation and mixing scripts](../tts.md#generate-the-full-script), `scripts/measure_out_offset.py`, `public/fonts/`, `ref/final-review.md`, and `ref/aesthetic-rules.md`. Match the typeface and weight in the copied font loader, subtitles, and scenes to the [shared font rules](../../_design/index.md#video-fonts). Take only the structure of `src/timeline.ts`. Skip `out/`, `public/audio/`, and `node_modules/`.
- Copy only the shot card documents and demo TSX files used in the video to `ref/cards/` and `src/demos/`. Skip preview Compositions and stills for demo files.
- Copy upload files according to [folders and files](12-youtube-video.md#folders-and-files).

### Using `yt-*` skills

Invoke the relevant skill from `.claude/skills/yt-*/` before starting. Follow the full procedure, including candidate counts, scoring tools, `voice.md`, and what to show the user. The skill takes precedence in a conflict. Save the final Shorts production question (`ship it, or change it?`) for [prepublication review](12-youtube-video.md#workflow) and follow the thumbnail text exception below.

Skills for every production

| When | Skill |
|---|---|
| Before drafting the script during planning | `yt-script` |
| After scripting and before creating the thumbnail, or when revising a title or thumbnail text | `yt-package` |
| When writing or updating the title and description in `youtube.md` | `yt-seo` |

Follow the [thumbnail rules](17-thumbnail.md#thumbnail-composition-and-scene-requirements) for Shorts thumbnail copy and layout. The `yt-package` three-word cap and corresponding `title.py` warning are waived here.

Skills for user requests

| Request | Skill |
|---|---|
| Analyze where viewers leave using [API](12-youtube-upload.md#youtube-api-only) data or a user-provided CSV | `yt-retention` |
| Draft comment replies | `yt-comment` |
| Audit the full channel | `yt-audit` |
| Research well-performing videos in the same field | `yt-viral` |
| Plan an upload schedule | `yt-plan` |
| Cut Shorts out of a long video, edit recordings, or add chapters | `yt-shorts`, `yt-edit`, `yt-chapters` |

Run the skills' Python tools with `uv run --no-project python -X utf8 <도구 경로>`. The Windows default encoding, cp949, cannot read these Korean files.

### Saving tokens

- Read the selected shot cards and demos in step 7. For the rest, use [visuals](18-shorts-screen.md), [audio](19-shorts-sound.md), [motion](20-shorts-motion.md), and the episode's `SPEC.md` and `ref/`. Skip rereading the full Netflix guide and shotcraft documentation.
