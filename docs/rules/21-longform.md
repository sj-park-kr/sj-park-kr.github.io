## 21. Long-form series compilations

Combine the completed Shorts into one video following the [series workflow](02-series-files.md#production-and-publication-order). A first-time viewer should be able to follow one example through the video and answer the opening question.

<a name="제작과-소리"></a>

### Production and sound

- Plan the entire compilation under the [role assignments](16-shorts-style.md#role-assignments) and complete [script review before production](12-youtube-video.md#script-review-before-production). After approval, create a separate project in `../shorts-lab/<시리즈>-long/`. Keep the original Shorts. Assemble the final timeline, subtitles, and audio in one project even if production is divided by episode.
- In `SPEC.md`, record the opening question, the object tracked throughout, and each episode's answer and follow-up question. Reuse scene code, narration, and sound effects. Remove repeated openings, teasers, and episode outros. Add brief transitions where needed and answer the opening question at the end. Update art and dialogue when filenames, numbers, or examples change.
- **Link episodes into one story.** Keep the technical principles and examples from the Shorts. Let each episode's outcome raise the next question. For example, when the shop accepts an order, show ‘35분’ on the same order screen and ask how the estimate was calculated.
- Place narration and effects on separate tracks. Replace episode BGM with **one continuous track** throughout the main video. Keep it playing through chapter transitions without restarts or fades. For loops, align the beat and listen to the seam. [Lower the BGM](19-shorts-sound.md#bgm) at the end and play the [channel outro](16-shorts-style.md#shared-channel-outro) once.
- Place `DevByteOutro` in the horizontal project's last `Sequence` and render it at the video resolution. Center the command, progress bar, and channel name in the landscape frame and align the typing sound with the outro start. Reserve `append-outro.mjs` for portrait videos.

<a name="화면과-자막"></a>

### Picture and subtitles

- Use 1920×1080, 30fps, H.264 yuv420p, AAC 48kHz, and faststart. Follow the Shorts rules for [video fonts](../../_design/index.md#video-fonts) and [motion graphics](20-shorts-motion.md). Rerender scenes from source if subtitles or fonts are baked into the footage.
- Preserve the Shorts illustrations' relative positions and enlarge them around the center of the landscape frame. Set the scale to accommodate the widest motion. Check that the same object does not suddenly shrink between episodes. Leave side space free of explanation panels and fixed contents lists.
- Show only the current speech in **one position** under the illustration. Avoid duplicating it in a top heading or the original Shorts subtitles. Keep object names, states, and numbers in the illustration. Follow [shared subtitle styling and fixed first line](18-shorts-screen.md#srt-and-in-video-subtitles) and [speech alignment, SRT, and reading speed](18-shorts-screen.md#subtitles-netflix-korean-guide).
- For a 1080p draft, start with the first line centered at y=840, 62px type, 74px line height, the progress line at y=962, and 32px chapter names centered at y=1010. Check two subtitle lines against the progress line using the actual font. Check the longest sentences, the narrowest chapter segment, and the widest illustration movement before applying the layout throughout.

### Chapters

- Set each topic's start frame once in the final edit. Put the introduction in the first chapter, transitions that raise a new question in the next chapter, and the recap in the last chapter. Exclude the shared outro from chapter progress.
- Place short topic labels and segments proportional to playback time below the subtitles. Color and bold only the current topic. Use the same time ratio for the progress line and its endpoint from the first through last frame of the main video. Keep progress continuous and linear. Hide it during the outro.
- Convert the same start frames to seconds, round down, and write them to `chapters.txt` and the `youtube.md` description. Start with `00:00`. Use at least three chapters lasting at least 10 seconds each, including the last. Merge short segments with related topics and use the same divisions on screen. Update both lists after edits.

### Review and publication

- During [independent review](16-shorts-style.md#independent-review), watch the full video and listen on both sides of each episode boundary. Fix transitions where the preceding scene fails to explain the next question. Check for cut-off syllables, duplicated dialogue, BGM gaps, and volume differences. Include subtitle switches, lingering text, chapter highlighting, and the progress endpoint in [motion review](20-shorts-motion.md#motion-review).
- Put one final MP4, full SRT, chapters, upload copy, thumbnail, and thumbnail prompt in `_motion/<시리즈>-long/`. Lead with the **full video link** for review. Include a short preview with a chapter transition.
- Choose a title and illustration that represent the whole series. For a service compilation, start with a two-line title on the left and an explorer planting a flag on a service symbol on the right. Follow the [clay texture and mobile review rules](17-thumbnail.md) and export a landscape 16:9 PNG under 2 MB.
- Follow [review records and upload](12-youtube-video.md#workflow) for copy hashes, publication approval, and scheduling. Omit `#Shorts` from the description. Preserve existing Shorts links in articles. The `-long` folder suffix selects landscape validation and standard video publication checks.
  - Check with `node scripts/check-posts.mjs --video _motion/<시리즈>-long --standalone`.
  - After approval, run `node scripts/youtube-upload.mjs _motion/<시리즈>-long public`. Use `now` only for requested immediate publication. After the scheduled time, rerun the same `public` command without an article path. Use the ID from the existing upload record to check public playback.
- After release, open `https://www.youtube.com/watch?v=<ID>` without signing in and check playback state, duration, title, and chapter navigation. Check the actual thumbnails on the channel's Videos tab and link preview. Share the verified public link.
