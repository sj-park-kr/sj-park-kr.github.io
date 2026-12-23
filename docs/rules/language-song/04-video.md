# 04 · Full-song music video production

From the first beat through the final decay of the selected track, show the choices in the lyrics and their consequences through motion.

## Inputs and production approval

- Find the selected proposal in `_songs/<곡>/index.md`. Compare the character and events in `01-concept.md`, approved lyrics in `02-song.md`, and source audio and actual vocals in `03-audio.md`. Verify the file hash, first line, chorus, and ending. Return to 03 if the audio differs.
- Present the full lyrics and scene plan up front. If changes affect the approved protagonist, lyrics, audio, storyline, or similar aspects, propose the affected sections and reasons and get [production approval](../12-youtube-video.md#script-review-before-production). Limit work to research and proposals before approval.

<a name="화면-오류-수정"></a>

## Visual corrections

If the user or independent reviewer identifies a visual defect within the approved direction, check the matching vocals and surrounding shots. Correct the artwork, movement, or edit directly without a new script proposal or approval. Preserve the source and render a new MP4. Compare the footage around the reported timestamp and hand off for [recheck](05-review.md#decision-and-handoff) only when the change is visible. A revision log alone is insufficient. Replacing published or scheduled videos requires a separate request.

## Work

1. **Build a timing sheet.** For each line, note start and end, actual vocals, speaker, pause, initial visual state, action, and result. Start the action when its cause appears in the lyric or picture. Save later actions for their cues. Treat automated transcription as a draft. Listen to every chorus for repeat counts, stretched vowels, ad-libs, and altered words. Plan the instrumental breaks and final decay too.
2. **Draw the event.** Show who changes what and the other person's reaction. Track how the opening action changes at the end. Show comparison subjects together. Count items directly before and after the change. If only one of twelve lines remains, eleven must disappear. Keep analogy numbers out of language performance comparisons. For code, verify syntax and runtime behavior separately from recommendations.
3. **Choose the visual style.** Carry primary and secondary colors associated with the language through clothing, backgrounds, props, and titles. Keep clear silhouettes, simple color shapes and expressions, and the [channel fonts](../../../_design/index.md#video-fonts). Compare character designs and props across the opening, chorus, and ending for continuity.
4. **Connect the motion.** Start with illustrations and [motion graphics](../20-shorts-motion.md) that require no extra paid credits. Add illustrations for new compositions, backgrounds, and key poses. Draw intermediate joint positions, gazes, and expressions through anticipation, movement, and settling. Show what the character sees or hears before they turn. Use hand close-ups only to reveal a new action or result. Give the motion its own poses beyond holds, zooms, or pans on a still.
5. **Time mouths and subtitles separately.** Subtitle all actual vocals from the first line to the end. Close the mouth when pronunciation ends even if the subtitle remains. Match mouth width and opening to each syllable of the first hook and speaker switches. Show the listener responding with their eyes and expression. Keep the next line out of instrumental breaks, breaths, and pauses before answers.
6. **Check occlusion and continuity.** Compare the moment that causes the result with the result itself. For a photo, the printed pose must match the pose at shutter release. Across cuts, preserve each hand's role and each prop's position and owner. Match contact points, travel direction, folds, and settling to when the hand touches, grips, or releases the object. Check stacking of hair, faces, and fingers. Keep hands and feet in frame through the broadest dance movements and adjust colors if clothes blend into the background.
7. **Export the full song** at 16:9, 1920×1080, 30fps, H.264 `yuv420p`, AAC 48kHz, and `faststart`. Use the selected original track as the main audio. Omit narration, additional BGM, and the channel outro. Check [rendering and audio levels](../19-shorts-sound.md#rendering-and-loudness) and compare the actual duration, first beat, and last sound with the source.

## Pass and reject criteria

The full video's duration and audio must match the original, and subtitles, mouth shapes, and actions must align with each line. The producer fixes omissions and mismatches. If the audio changes, recheck in 03 and redo the timing sheet, subtitles, mouth shapes, choreography, and Shorts cut points.

## Handoff

- Store editable sources, used illustrations and prompts, subtitles, previews, and full MP4 in `_motion/<곡>/`. Distinguish short previews from the full song. For visual-only edits, keep the approved lyrics and audio and export to a new file.
- In `_songs/<곡>/04-video.md`, save approval scope, timing sheet, asset paths by scene, timestamp, substance, and reason for each version change, output files, and checks. Give the main agent the record and full video paths.
- On pass, the main agent updates the current stage in the song's `index.md` to [05 independent review](05-review.md). Give the fresh session only the criteria and output path. Keep production records, implementation details, and expected answers out of the handoff.

[Stage list](index.md)
