# 05 · Independent full-song video review

An independent reviewer judges the finished video as a **first-time viewer in a fresh session**. Record when each issue is actually seen or heard.

## Inputs

- Get only the latest full-song MP4 path and review criteria from the main agent. Keep production discussions, plans, implementation code, and explanations out of the review. Watch the result before looking for intentions or revisions in the song records.
- Follow the [independent review criteria](../../../_design/index.md#review-and-release-gates). Mark any audio or picture that cannot be played as unverified. Frame samples, transcripts, or automated checks alone are insufficient to pass.

<a name="재생-순서"></a>

## Playback order

Apply these steps to the full song for an initial review. For partial rechecks, cover the edited section, its surrounding transitions, and other occurrences of the same action.

1. **Listen before opening the picture.** Transcribe the MP4's actual vocals and use the lyrics to record who you expect to do what, when, and with what result. Cover the opening, every chorus, the ending, and lines where events change. Interpret instrumental breaks from the surrounding lyrics. Record the language name, hook, sing-along answer, first beat, and last decay. Listen for narration, added BGM, or a channel outro.
2. **Watch at normal speed** across the whole review scope. Write what actually happens and the result next to what the lyrics suggested. In one sentence, describe the character and what changes because of their choice. Note timestamps where the flow or gaze breaks.
3. **Watch muted.** Check that the character's actions, the other person's reactions, differences between candidates, the outcome of the choice, and changed behavior at the end are readable. Count items before and after each change. At phone size, check that text is legible and people and props stand out against the background.
4. **Check sound against picture.** Match actual vocals, speakers, mouth shapes, subtitles, and movement from the first line to the end. Listen to all repetitions. Check the first hook and speaker switches syllable by syllable. Watch for premature or lingering mouth movement while only subtitles remain, during instrumental breaks and breaths, and while waiting for an answer.
5. **Check [every transition and settle](../20-shorts-motion.md#motion-review)** at half speed and frame by frame. Check immediately before and after each cut and at the start, middle, and end of continuous transitions. Look for cropped hands or feet, clothes blending into backgrounds, jumping poses, and shaking text. For the three checks below, follow the action across cuts through its consequence.
   - **Cause and effect** — Do the quantity, pose, and prop position follow from the action? Can you see or hear what prompts a movement or glance?
   - **Anatomy** — Check hand count and sides, held objects, joint direction, gaze targets, and face occlusion per character. Look for one hand doing two things at once and close-ups that hide expressions or events.
   - **Contact** — Check for props moving before contact or slipping at the grip. Check pull direction, deformation, and motion after release.

## Decision and handoff

- In `_songs/<곡>/05-review.md`, save the reviewer, file path, SHA-256, actual playback scope, findings, and reason for passing or rejecting. For each issue, record the timestamp or frame, what was seen or heard, and what it obscured. Use `판정: 통과` or `판정: 반려` on the last line. Unverified results cannot pass. The reviewer leaves production files untouched.
- For each lyric, record `- 대조 | MM:SS | 실제 가사 또는 간주 | 가사로 예상한 행동과 결과 | 실제 화면과 판단 근거`. Fractional seconds are allowed. Record each of the three checks above in the form `- 점검 | 인과 | 시각과 관찰 근거`. If an action is absent, record the scope checked and why the check does not apply. The harness validates the record format on pass. The main agent checks scope and evidence.
- **Reject** — Give timestamps and return to [visual corrections](04-video.md#visual-corrections) for repeated action before its corresponding lyrics, effects that contradict their cause, anatomy or contact errors, unclear events or choices, and sound-picture mismatch. Accept direction that differs from expectations if it matches the lyrics and causality. Record why. Partially recheck a new version using the sequence above. Review the whole song again if audio or overall timing changes. The main agent links each issue to its fix and recheck result.
- **Pass** — After all required checks pass and no issues remain, identify the approved review version. The main agent links the result from the song's `index.md` and hands off to [06 release preparation](06-release.md) as requested. Publication requires separate approval.
- **User verification** — The main agent opens a local playback page serving only the latest reviewed video stored in the project. Verify actual playback in the Orca browser tab, then seek to the beginning. Give the playback link, expiration time and time zone, and edited sections. MP4 relative paths are for locating files.

[Stage list](index.md)
