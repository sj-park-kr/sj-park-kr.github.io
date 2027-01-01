## 20. Shared motion graphics for Shorts and long-form videos

Reuse scene code and motion for the same event in both formats. Preserve direction, order, easing, highlight timing, and settling criteria. Adjust coordinates, sizes, and paths for the new aspect ratio. Keep subtitles and chapters independent of camera motion.

Identify what viewers should follow and what result they should see after the action. If both fit in one frame, lock the camera and move only the object. Borrow only motion and transitions from references. Follow the [shared design rules](../../_design/index.md) for screen design.

### Scene planning

- In step 3 of [production order](16-shorts-style.md#production-order), choose the tracking subject and reference point, camera technique, subject and direction carried into the next scene, and transition. Apply the same criteria to a compilation's opening, connections, and closing.
- In step 6, record start and end coordinates and scale, movement interval, easing, peak-speed interval, and settling frame in the scene timeline in `SPEC.md` §4. Specify the coordinate origin and units. Measure time from the scene start. Mark a locked camera as ‘고정’ and omit motion values.
- The examples below use 30 fps. For [Hidden IF renders](16-hidden-if.md#native-motion), preserve the seconds and scale the frame counts once. Adjust to distance and actual speech. Give priority to [speech, holds, and scene boundaries](18-shorts-screen.md#holds-and-overlaps), [subtitles](18-shorts-screen.md#subtitles-netflix-korean-guide), and the [approved opening](16-hidden-if.md#build-the-opening-and-experiment) and [closing scene](16-shorts-style.md#shared-channel-outro).

### Camera selection

- **Push-in / Pull-out.** Move closer to a specific value or pull back to reveal the full structure. Zoom around a reference point for flat UI. Dolly in or out in spaces where relative object positions change with depth.
- **Truck / Pedestal.** Move the camera along adjacent servers or stacked layers. Use pan or tilt to turn the view from a fixed position.
- **Follow.** Track a moving request. Reserve 15–25% of the frame along the axis of travel as lead room and slow the camera first once the destination appears.
- **Orbit / Fly-through.** Reveal a hidden side or enter a structure. Keep a marker that identifies the starting position during the move.
- **Rack focus.** Shift focus between subjects at different depths. Keep required numbers and sentences sharp.

<a name="좌표와-시선"></a>

### Coordinates and eye trace

- Place the background and objects in a common coordinate system for the same space. Apply camera center and scale together. Keep titles, descriptions, and subtitles in screen coordinates. Use the current subject as the zoom anchor point.
- Apply parallax only to layers at different depths. Start with horizontal travel ratios of 1.0, 0.6, and 0.3 for foreground, midground, and background. Group elements that must stay attached, such as a map and its pins, in the same layer.
- In a match cut on the same subject, start with centers within 5% of the frame width (54px at 1080px) across the cut. Carry screen direction and speed across cuts during motion. Show the cause of any reversal first, such as a return or reroute.

### Speed and settling

- Move the camera over 18–36 frames with `cubic-bezier(0.33, 0, 0.12, 1)` for a long deceleration. Stop it 3–6 frames before the result appears. Align object arrival and value changes with the corresponding speech.
- Restarting easing on every leg causes a stop at each waypoint. Apply easing once to progress along the path, or connect keyframes traveling in the same direction with monotone cubic interpolation. Match speed on both sides of each waypoint. Decelerate a reversing axis to zero before accelerating in the opposite direction. Avoid camera bounce.
- Use a speed ramp with a fast entry, slowdown, and renewed acceleration when the motion leads into another action. Hold the view for reading or comparison. For zooms on live footage, start with up to 5% in one direction over 3–5 seconds.
- Try a 6–9f whip pan to connect distant events quickly. Apply motion blur briefly along the direction of fast movement and remove it before settling. Keep subtitles sharp.

### Element motion

- For new Shorts, use [scene template](../video-templates/index.md) timing when elements appear, receive emphasis, or get replaced. Follow [Shorts visuals](18-shorts-screen.md#holds-and-overlaps) for speech timing and holds.
- Ease out on entry (18–27f) and ease in on exit (9–15f) for standard scene graphics. When moving a group, move its parent coordinates over 16–18f with `cubic-bezier(0.45, 0, 0.25, 1)`. Use separate timing for on-screen sentences and subtitles.
- Stagger sequential items by 1–3f. Keep simultaneous events simultaneous. Calculate line endpoints and moving points with the same proportion of total path length.
- Use brief anticipation to signal departure. Use follow-through when connected parts settle later. Use overlapping action when the next action begins before the previous one ends. Show causes such as clicks and arrivals before their results.

<a name="숫자와-통계"></a>

### Numbers and statistics

Choose **one value or relationship** for viewers to remember per scene. Compare animating the number with depicting the difference visually. Use a table when viewers need exact values side by side.

- **How many?** Count up quickly from zero and slow near the end, as with [CountUp.js](https://inorganik.github.io/countUp.js/). Fix the unit and right edge. Stop when the narrator says the total.
- **What changed?** Animate only the changing digits, as in [NumberFlow](https://number-flow.barvian.me/). For individually processed items, increment by one on each arrival.
- **How many times as much?** Keep the reference bar and grow the comparison bar from the same zero and scale. Mark intervals equal to the reference length to show the ratio. Use the [D3 bar example](https://observablehq.com/@d3/bar-chart-race) for how the bar endpoint and value move together.
- **How much of the whole?** Show the total as equal-sized dots or objects, then fill the relevant portion, as in [Flourish pictograms](https://flourish.studio/blog/pictogram-isotype/). Preserve the value per icon and the total count.
- **When did it change?** Reveal a line in chronological order and stop where the trend changes, as in the [D3 line chart](https://observablehq.com/@d3/learn-d3-animation). Avoid drawing a trend between two periods when only their totals are known.

When successive statistics scenes ask different questions, change the visual approach. For example, use length to compare ‘거의 네 배’, then show which members of the whole account for ‘그중 몇 곳’.

If intermediate counter values look like observations, keep the final number fixed and animate the illustration. Watch at phone size with sound off. Check that the main relationship is clear and that the hold leaves the period, unit, final value, and qualifiers like ‘약’ readable.

### Transition selection

- For Hidden IF, carry the viewer's gaze through each change of scene. Plan the last visible action, what stays in view and where the next action begins. Start the change while the old subject is still visible. Match direction, contact shadow, scale and sound. Reserve a direct cut for a deliberate break in time or meaning that a continuous move would obscure.
- Within one space, follow the action or reveal the next prop with a short camera move. In the [venue study](../hidden-if-assets/index.md#venue-study), the seats stay visible as the stage recedes. A chair comes forward and its ticket rises beside the price. Keep the viewer’s point of reference through the move.
- Keep two competing outcomes distinct. With nine tickets sold, show the refund beside the ten-seat minimum and the funds raised for the venue beside the nine-seat minimum. Keep the money in its own row as it moves. Never blend separate amounts, addresses, captions or decision states.

- In standard card changes, crossfade only the changing illustrations for 10f. Start by moving the outgoing illustration up 10px and the incoming one from 14px below its final position. For names, numbers, and states sharing a position, display one value per frame. Cut directly for any text that would overlap.

- Use a camera move to find the next subject in the same space. Use a hard cut to distinguish separate events immediately and a cross dissolve to show time passing.
- Use a **match cut** to align position or shape across a scene change. **Cut on action** to split an action across spaces and resume it in the next. For fast movement, try cutting near peak speed.
- Use a **morph** to show one subject changing form. Use a **mask reveal** to open a silhouette and reveal its interior. Use an **object wipe** to change scenes while an object covers the frame. When expanding an outline to fill the frame, try accelerating over 14f with `cubic-bezier(0.55, 0, 0.9, 0.4)`.
- Use a **zoom transition** to connect a whole and a detail around the same reference point. For a screen push-in, align the reference point in the embedded screen with the first frame of the next scene.

For example, track a booking request to the server and cut while it travels right. The same request number continues right inside the server. Show its queue position on arrival, then pull back to reveal where it sits in the full queue.

### Motion review

- For a local Hidden IF render at 60 or 90 fps, sample continuous movement in each major section, including motion before and after the book. Run `node scripts/check-posts.mjs --motion <film.mp4> <seconds> [seconds ...]` with the start of each half-second sample. The check measures 30 intervals at 60 fps or 45 at 90 fps. Pick visible travel above the caption band, away from cuts, easing endpoints and intentional rests. Record the timestamps and findings. Inspect flagged spans frame by frame against the source. Subtle changes, video noise and shadows affect the measurement. A passing count alone cannot prove genuine animation.
- Watch each join muted on a phone. Verify the eye can follow the old subject to the new one, and that distinct events still read as distinct. Check for sudden changes in materials and exposure, especially after a light, label or material slot changes.
- At each matched handoff, inspect the whole picture including all four corners and frames on both sides of the edit. When panning to the green book, clear or preserve every visible prop through the settling frame. A camera move that leaves part of the old desk visible requires the same desk at the start of the next shot. Use `node scripts/check-posts.mjs --join <movie.mp4> <frame> [frame ...]` at 60 or 90 fps. Supply the zero-based index of the first frame of the incoming shot at the encoded rate. The check compares adjacent frames in 9 by 16 regions and flags a mean luma change above 8 in any region. Inspect flagged areas in context. A planned subtitle appearing at the join can trigger a flag. Verify the background in the caption-free renders.

- The implementer measures movement speed (px/f) and change in scale from consecutive camera centers and scales. Check the speed graph for unexpected stops at waypoints, abrupt acceleration or reversal, and residual movement after settling. Exclude cuts from the continuous motion calculation.
- The independent reviewer checks that viewers can follow the subject at normal speed. Review transitions and settling at 0.5× speed and frame by frame. Compare the frames immediately before and after cuts and the start, middle, and end of continuous transitions.
- Record frames with jumps or disappearances, 1px text movement (subpixel jitter), detached line endpoints, blank frame edges, or result timing that differs from speech. Fix and recheck. Preserve the [vertical safe area](18-shorts-screen.md#frame-specifications-and-safe-areas) or [horizontal layout](21-longform.md#picture-and-subtitles) during motion.
