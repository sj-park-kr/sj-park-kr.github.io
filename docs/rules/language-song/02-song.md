# 02 · Full Korean lyrics and Suno inputs

As fictional producer NOIR, write a song **that names the language in the first hook and lets first-time listeners answer on the same beat**.

## Inputs

Compare the proposed scenes with the same song's `00-research.md`. Express users' expectations, mixed feelings, or delight in what the speaker says or does. Sing the lines without commentary and check that the emotion comes through. In each proposal's lyric interpretation, record `- 반영 | 장면의 원문 URL | Lyrics에 쓴 노랫말 한 줄 그대로 | 어떤 경험을 어떻게 바꿨는지`. Keep each row outside the input blocks and below its Title.

Read the user's request and the proposal in `01-concept.md` linked from `_songs/<곡>/index.md`. For revisions, check the relevant proposal in `02-song.md` and the user's feedback.

## First response and save order

For song requests, go beyond a genre survey or concept. Briefly introduce the title, character, and sound, then give **full lyrics, Styles, additional options, and lyric interpretation** in order. Make Lyrics, Styles, and Exclude Styles separately copyable blocks. Follow narrower requests as given.

1. In `### Title`, give the song title and a clue to the language. The publication title may include the series name and episode number.
2. In `### Lyrics`, give the full Korean lyrics. Use square brackets for section and speaker directions. Write out all repeated choruses.
   - Sing the language name in the first line or hook. Match repetitions, pauses, and stress to its actual pronunciation. In the chorus, put a short response from the event on the same beat.
   - In the verses, convey personality through speech, choices, and the other person's reaction. At the end, change the speaker, choice, or answer so the same hook takes on a different meaning. Cut syntax lists, developer-only jokes, advertising slogans, and forced puns.
3. In `### Styles`, write English input ready to paste into Suno. Specify genre, BPM, groove, main instruments, vocal range and diction, hook accents and response, then bridge and ending. Keep the speaker, hook, and final line aligned with the lyrics.
4. Under **More Options**, record the [Suno model choice](#suno-model-selection) and rationale. Keep `### Exclude Styles` separate and list unwanted qualities such as comedy rap or an advertising jingle. For lyric input mode, vocals, Weirdness, Style Influence, and similar options, give recommendations and reasons only for fields you can verify. Record actual settings separately and leave unrecorded slider values unknown.
5. In the **lyric interpretation**, point out memorable lines and explain in everyday language why they fit the programming language. Keep technical explanations out of the lyrics.

<a name="suno-모델-선택"></a>

## Suno model selection

Use the model specified by the user if given. Otherwise, the songwriter chooses the model that serves each proposal. Use no fixed default. Give the model name and the sound it should bring out in one sentence. For example, “`v6.1`로 첫 훅의 이름과 두 번째 목소리의 짧은 대답을 또렷하게 나눈다.”

These criteria follow [Suno's model guide](https://help.suno.com/en/articles/13924737-current-models-v6) and [v6.1 comparison](https://suno.com/blog/v6-1-and-v6-1-wild-crisper-vocals-more-control-and-bigger-exploration) as of 2026-12-22. Recheck official descriptions when models change.

- `v6-mini` — Quick sketch to hear the initial hook or rhythm.
- `v6` — Clear genre and groove, with a balanced take on a familiar style.
- `v6-wild` — Distinctive instrument combinations, timbres, and genre blends.
- `v6.1` — Clear diction, alternating duet speakers, section-specific directions, or audio quality later in a long track.
- `v6.1-wild` — Clear vocals with broader melodic exploration or an unusual genre texture.

## Pass and reject criteria

- Hide the title and visuals, then read the opening line and hook in time. Can you hear the language name? Can you repeat the response after one listen? Fix the hook first if the name appears only in the title or the response overruns the beat.
- With the name hidden, can you still recognize the language through action and sound? Can a first-time listener describe the protagonist in one sentence? If these are weak, revise the events in the verses and the vocal directions together.
- On save, place one `text` code block immediately below each of `### Lyrics`, `### Styles`, and `### Exclude Styles`. Keep Styles to **1–1,000 characters**, including whitespace and line breaks. Give the character count after the block. Run `node scripts/check-posts.mjs --song "_songs/<곡>/02-song.md"` from the project root. Check the printed count against the number of proposals. Fix any omissions or length errors and rerun the full check.

## Handoff

- In `_songs/<곡>/02-song.md`, save each proposal's title, link to the character and evidence in the concept, musical choices, full inputs, interpretation, revision rationale, and check results. Preserve previous lyrics, inputs, and audio. Keep the original inputs verbatim even if the resulting vocals differ.
- Give the main agent the file path, proposal number, check results, and open decisions. The main agent records the current stage, next work, and selection status in the song's `index.md`. Keep revision replies focused on changes and reasons. For a request for the full proposal, include the selected proposal's complete lyrics and styles.

[Stage list](index.md)
