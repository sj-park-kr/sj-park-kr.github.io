## 19. Shorts audio and rendering

Keep **speech clear** by lowering BGM during narration and omitting quiet effects that overlap loud sounds. Align each effect's peak with the action that produces it.

### Sound effects (earshot)

- Use real object sounds such as keyboards, latches, pencils, and paper, along with cinematic whooshes, impacts, and risers. Avoid game-like synth sounds, chiptunes, and cartoon effects. Make one effect per item. For consecutive sounds such as typing or a list landing, alternate between two or three variants and step down the volume.
- Write prompts in English. Lead with the object and action, then describe the feel and numbers (`earshot make "a heavy deep thump" -o brake.wav`). Use `--sound <family/name>` for a particular design and `--dur` for duration.
- Use `earshot build` for unavailable sounds such as pen strokes, or trim a similar recorded design into a recipe.
- Save the reported design name, peak time, and LUFS in `public/audio/sfx/manifest.json`.
- Place the effect using `from = 목표 피크 프레임 − 파일 피크(프레임) − OUT_OFFSET`. Use floating-point arithmetic and round once at the end.
- The creator owns earshot renders and may use them commercially without attribution (README Licence).

### BGM

- If the sound itself is central to the service, verify usage terms and play the real sound immediately after the action. For example, during an app's ‘듣는 중’ state, play 2–3 seconds of a song by itself. Start narration and explanatory BGM after the demonstration. Keep the demo audio in the version without BGM. Play both versions and check action timing and audio overlap.
- Use tracks from video-shotcraft `assets/audio/bgm/` (Mixkit Free License, no attribution required) or Mixkit tracks with the same license. Choose a different track from the previous video.
- Measure loudness by section and pick an energetic section beyond the quiet intro.
- Sync the music drop or a strong beat to the video's biggest impact. Measure the drop with librosa and calculate `trimBefore` using a formula.
- Set the BGM signal alone to −30 to −27 LUFS. Fade it to zero over the main video's final 30f before the [shared outro](16-shorts-style.md#shared-channel-outro). Include the pause after the last spoken line and subtitle in the fade. Use the `bgm` input to render a version without BGM from the same timeline.
- Isolate the BGM to check it. `ffmpeg -i <bgm판> -i <무bgm판> -filter_complex "[0:a]aformat=channel_layouts=stereo[a];[1:a]aformat=channel_layouts=stereo,volume=-1[b];[a][b]amix=inputs=2:normalize=0,ebur128" -f null -`. Negative values in `amix` `weights` do not subtract the signal.

<a name="렌더와-음량"></a>

### Rendering and loudness

- Output delay (`OUT_OFFSET`) measured 2048 samples (1.28f) with Remotion 4.0.484, AAC at 48 kHz, and MP4 on 2026-12-12. Measure again with `scripts/measure_out_offset.py` if the version, codec, sample rate, or container changes.
- Set the final true peak to −1 dBTP or lower. If it exceeds that level, lower the `MASTER` multiplier applied to all volume levels. Use an integrated loudness of −14 to −17 LUFS.
- If `ffprobe` reports full-range `yuvj420p` for the Remotion output, convert it with `ffmpeg -i in.mp4 -vf "scale=in_range=pc:out_range=tv,format=yuv420p" -color_range tv -c:v libx264 -crf 16 -preset slow -c:a copy -movflags +faststart out.mp4`. Copy the audio stream to preserve the delay. Confirm the output is `yuv420p`.
- Play the actual render for [independent review](16-shorts-style.md#independent-review). Use only Remotion stills and frames extracted from the final render with ffmpeg for still-frame checks.
