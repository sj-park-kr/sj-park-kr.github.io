# 03 · Audio production

Confirm the user's selected recording. Track the draft lyrics and the words actually sung separately.

<a name="입력과-실행"></a>

## Inputs and execution

1. Get the selected proposal number, song folder, user-specified file or link, or generation request from the main agent. Check the proposal's Title, Lyrics, Styles, and additional options in `02-song.md`. Skip generation if finished audio exists.
2. For generation requests, check available connected tools or APIs and their capabilities. In Suno MCP, verify the chosen model against `allowed_models` in `account-usage` and pass the exact ID as `model` to `audio-create`. Keep any user-selected model and report if unavailable. If an AI-selected model is missing or unsupported, pick a supported model under the [per-song criteria](02-song.md#suno-model-selection). Stay within authorized credits. If direct generation is unavailable, give the main agent the model and paste-ready prompt and record that generation is pending.
3. Locate the file at the user's specified download location. Prefer WAV for the same recording and use the selected MP3 if that is the chosen file. If only an MP4 exists, check its audio track. Preserve originals and copy each version to the project's `_motion/<곡>/`.
4. Compare each candidate's song ID, duration, first line, chorus, and ending. Pin the selected version to the link or ID used at selection. A matching filename is insufficient. If still ambiguous, send the audible differences to the main agent.

## Pass criteria and handoff

- Listen to the original and verify the language name, hook and answer, speaker changes, altered repetitions, words, and ad-libs. Distinguish the full song from a short preview. Proceed to video production only with the selected recording.
- In `_songs/<곡>/03-audio.md`, record each proposal's original path, source, song ID when available, duration, SHA-256, reason for selection, and differences between the input and actual vocals. For directly generated audio, also record the requested model ID and why it differs from the recommendation, if applicable. When a new original arrives, identify video and subtitles tied to the previous audio.
- Give the main agent the confirmation status and record path. Generated candidates remain unselected until a version is chosen.

[Stage list](index.md)
