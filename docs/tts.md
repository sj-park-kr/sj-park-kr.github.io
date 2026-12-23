# Narration TTS with Gemini

Use Gemini TTS for Shorts narration. With one speaker, generate the whole script in one request and replace only problem sections at sentence level. Sync visuals and motion to **actual speech onsets and ends after editing**.

## Shared rules

- Scripts read `GEMIN_API_KEY` (fallback `GEMINI_API_KEY`) directly from the repo root's `.env`. Keep the key out of output and other files.
- Write English terms and numbers phonetically in Korean for TTS. Examples include `AI` as `에이아이`, `335줄` as `삼백삼십오 줄`, and `10줄` as `열 줄`. Keep the original numbers and spellings in captions.
- Follow the [matching copy rules](rules/18-shorts-screen.md#subtitles-netflix-korean-guide) for scripts, visuals, and captions.
- On 429, stop calls and report the limit type and reset time if provided. On user request to resume, reuse existing WAVs and request only missing audio. On 503, wait for the reported `retry in …s` or 10 seconds and retry up to 12 times.

<a name="전체-대본-한-번에-생성"></a>

## Generate the full script

For new Shorts, prepare `scripts/tts.mjs` and `scripts/mux.mjs` in the episode folder. The example generates a single WAV and passes its path to the mixer. For an existing project, check the scripts' arguments and outputs first. Run commands from the episode folder.

1. Join sentences within a scene naturally. Add `<short pause>` for breaths or scene breaks. The tag sets placement. Measure duration from the returned audio. [Gemini TTS documentation](https://aistudio.google.com/docs/speech-generation#pacing-and-pauses)
2. Put one `full` entry for the episode in `sentences` in `scripts/tts.mjs`. Run `node scripts/tts.mjs`. Generation skips an existing `public/audio/vo/full_raw.wav`. Archive the old original before running a revised script.
3. Keep the source WAV. Use transcription to find missing, repeated, or clipped lines and locate sentences. Measure speech boundaries on the waveform. Preserve breaths and word endings while trimming pauses or inserting silence to match [speech gaps](rules/18-shorts-screen.md#holds-and-overlaps).
4. If the mixer expects `NN.wav`, cut clips from the same source. Listen to lists and separately recorded lines in context. If voice or intonation shifts abruptly, regenerate them with adjoining lines in one take. [Measure again](#measure-duration) after editing and pickups.

## Mix narration and video

- Set the mix timeline, effects list, music path, and levels for the episode. Put the silent video with the outro in `out/silent.mp4` and edited narration in `public/audio/vo/full.wav`.
- Run `node scripts/mux.mjs public/audio/vo/full.wav`. Verify [loudness and output format](rules/19-shorts-sound.md#rendering-and-loudness) for `out/final.mp4` and `out/no-bgm.mp4`.

## Generate individual sentences

- In the [Shorts project folder](rules/16-shorts-style.md#folders), change only the lines to generate in `scripts/tts.mjs`.
- Edit `public/audio/vo/NN_raw.wav` into `NN.wav`. Reuse existing originals. If the script changes, move the old original for that number before regenerating.

## Request

| Field | Value |
|---|---|
| Endpoint | `POST https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-lite-tts:generateContent` |
| Authentication | `x-goog-api-key: <키>` header |
| Voice | `Kore` |
| Output | WAV (base64, `candidates[0].content.parts[].inlineData.data`, mimeType `audio/wav` as of 2026-12-12) |

Request body

```json
{
  "contents": [{ "parts": [{ "text": "<TTS 입력 대본>" }] }],
  "generationConfig": {
    "responseModalities": ["AUDIO"],
    "speechConfig": { "voiceConfig": { "prebuiltVoiceConfig": { "voiceName": "Kore" } } }
  }
}
```

- If the data starts with `RIFF` and `WAVE`, save the exact bytes. Adding a header makes trailing metadata play as noise. Add a WAV header only for raw PCM (`audio/L16;rate=…`).

## Edit sentence WAVs

Trim leading silence, reverse and trim trailing silence, then reverse again and speed up to 1.1×. Leave 0.08 s before speech and 0.15 s after.

```
silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08:detection=peak,
areverse,
silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.15:detection=peak,
afade=t=in:d=0.04,areverse,afade=t=in:d=0.01,atempo=1.1
```

Output 48 kHz mono 16-bit PCM (`-ar 48000 -ac 1 -c:a pcm_s16le`). Avoid using `silenceremove` with `stop_periods` to trim the end. It can cut at brief pauses inside a sentence.

## Measure duration

Use `ffprobe` for each WAV's duration, then convert to frames at 30 fps. Measure speech boundaries separately because the duration includes surrounding silence. Give the [Shorts planner](rules/16-shorts-style.md#role-assignments) actual per-sentence start and end times for whole-script and individual WAVs.
