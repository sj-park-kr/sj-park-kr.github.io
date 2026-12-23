# 22. IF CODE WAS HUMAN · Main workflow

If a programming language were a person, how would they speak and act? Make their choices audible in the song and visible in the scenes.

## When a request comes in

- The main agent checks the folder name in the [song index](../../_songs/index.md) and runs the [harness](../../scripts/language-song.mjs) from the repo root. For a new song, run `node scripts/language-song.mjs flow <곡> "요청 원문"` to create the folder and index. Retain the folder when the title or selected proposal changes.
- For an existing song, check progress with `node scripts/language-song.mjs status <곡>`. To continue, run `node scripts/language-song.mjs resume <곡>`. Use `reopen` first only to revise a completed stage. If the original episode folder exists, `python` and `python-keep-it-simple` refer to the same song.
- **Open a fresh subagent session for every stage.** Never run two stages in one session. Start new stages, rejected-stage retries, and independent rechecks without inherited history. In Codex, use `fork_turns="none"`.
- Give the assignee the relevant part of the user's request, the path to one [stage prompt](language-song/index.md), essential inputs and output paths, and the approval scope. Withhold the full set of six documents and production history for other songs. For 05, provide only the criteria and file to review.
- Each assignee saves results, evidence, pending decisions, and next work in `_songs/<곡>/<단계 파일명>`. The main agent reviews the saved result and performs the handoff below. On pass, update the current stage, version, and remaining work in the song's `index.md`, then open the next session.

<a name="실행과-인계"></a>

## Execution and handoff

Prefix these commands with `node scripts/language-song.mjs`. Use a two-digit stage number and the unique ID of the fresh session. The runner prints the next instructions and checks the handoff. The main agent opens sessions.

- Assign [actual user reaction research](language-song/00-research.md) to a dedicated researcher. Use `research <곡> <세션ID>` to check original sources, emotions, official evidence, and reasons for selection, then open 01. For revisions to research or new lyrics based on an existing plan without research, begin with `reopen <곡> 01 "수정 이유"`. Preserve the previous research record.
- `resume <곡>` prints the instructions, inputs, and output paths for the current stage only. Open 03, 04, or 06 on request with `resume <곡> <단계> "요청 범위"`. Reuse an existing request. Wait if there is no scope.
- Use `handoff <곡> <단계> <세션ID>` for stages 01 and 02 in order. Stage 02 checks the Title, Lyrics, Styles, and exclusions for each proposal. Deliver the first reply after 02.
- For stage 03, append the selected audio path to the handoff command. For 04, append the full-song MP4 path. Use paths of the form `_motion/<폴더>/<파일>`. Stay in 03 while audio selection is pending.
- Record 04 approval after the scene proposal and before production, and 06 approval before external publication, using `approve <곡> <단계> "승인 원문"`. The main agent matches the user's reply to the version. If reopening 04 for [visual corrections](language-song/04-video.md#visual-corrections), verify the scope of the existing production approval and record the same approval text again. Run approved render and publication commands with `run <곡> <단계> <실행파일> [인수...]`. Verify the actual result after success and hand it off. Stage 04 approval does not apply to 06.
- In 05, check the [lyrics-to-picture review record](language-song/05-review.md#decision-and-handoff) and append `pass` or `reject` to the handoff. On rejection, return to 04 or reopen the earliest stage that caused the issue. For 06, append `prepare` when only preparing materials and `publish` after verifying publication or scheduling.
- Before editing, run `reopen <곡> <단계> "수정 이유"`. This keeps previous handoffs and document contents from that stage onward in `language-song.json` and resets later approvals and handoffs. Preserve originals under separate names. `status` and `resume` verify document and media hashes. During recovery, check existing results and publication IDs before repeating external operations.

## Where to start

- **New song** — Complete [00 reaction research](language-song/00-research.md), [01 character and musical direction](language-song/01-concept.md), and [02 full lyrics and Suno inputs](language-song/02-song.md) in order, each in its own session. At each handoff, check that the selected source's emotion appears in the scenes and the sung lines.
- **Generate, select, or replace audio** — Start with [03 audio verification](language-song/03-audio.md). Continue when the song is selected and the production request covers a music video.
- **Produce a full-song video or revise scenes** — Complete [04 direction and render](language-song/04-video.md), then [05 independent review](language-song/05-review.md). On rejection, fix the stage that caused the issue and re-review.
- **Thumbnail, description, Shorts, or publication** — Complete only the [requested stage 06 items](language-song/06-release.md). Plan a music highlight from 06 using the [Shorts harness](02-series-files.md#run-shorts-planning) `flow`. Record the Shorts review result and paths in the song's `06-release.md` before handoff. Verify publication authorization for each request.

## Changing the rules

Check the runner and stage instructions together. From the repo root, run `node --test scripts/language-song.test.mjs scripts/shorts-plan.test.mjs` and `node scripts/check-posts.mjs --self-test`. When committing rule changes, check that the runner, tests, instructions, and indexes are included. Keep song records and source assets separate from rule changes.

Show the user the requested results and decisions that need confirmation. Keep stage lists and internal prompts out of routine replies.
