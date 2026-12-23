# Incorporating feedback

**Follow the linked rule documents for execution.** Subagents read the rules for their assigned work.

<a name="작성자-취향"></a>

## Author preferences

- For mobile app scenes, the author prefers the app screen inside a phone outline. They preferred this composition in Toss Transfers episode 1. Consider it when choosing between drafts.

<a name="피드백을-받으면"></a>

## When receiving feedback

If author feedback changes the order, roles, decision criteria, or review method for future work, reflect it in the same task.

1. **Check whether future work will change.** Handle ordinary requests, one-off comparison criteria, approvals, and changes to a specific deliverable in that task. Leave them out of the feedback history. Track outstanding article edits under [article checks](todo.md#글-점검).
2. **Edit the relevant rules.**
   - If a similar rule exists, revise it in place.
   - Remove an old rule if new feedback supersedes it. Ask the user if it is unclear which guidance to follow.
   - State each rule in one place and link to it from other documents.
   - Write the traits to preserve, production order, and pass or reject conditions directly in the rule. A reader should be able to make the same decision without seeing the episode or draft the feedback referred to.
   - Limit the rule to what the author's words support. Omit circumstances specific to one article and keep one short example.
3. **Automate countable rules.** Put length, counts, and banned words in `scripts/check-posts.mjs`, and illustration overlap and spacing in `scripts/check-diagrams.mjs`. Run `--self-test`.
4. **Add one line to the [feedback change history](archive/writing-feedback-history.md).** Include the date, reason for the change, new working method, and rule link. Omit the original request text.
5. Name the updated rules in one line of the completion report.

| Feedback | Rule to edit |
|---|---|
| Shared goals and flow for articles and Shorts | [Shared standards](rules/index.md#shared-quality-bar) |
| Series, blog titles, logos, AI Skill and AI News articles | [02 Series and file structure](rules/02-series-files.md) |
| Page purpose, order, and length | [03 Article structure](rules/03-article-structure.md) |
| Titles, numbered lines, examples, terms, and analogies | [04 Page copy](rules/04-slides-writing.md) |
| Illustrations, comparisons, sequence diagrams, colors, and icons | [05 SVG rules](rules/05-svg.md) |
| Moving dots and speed | [06 Animation](rules/06-animation.md) |
| "이해가 안 돼" | [13 Reader pitfalls](rules/13-reader-pitfalls.md#when-the-user-says-they-do-not-understand) |
| Language songs, Suno inputs, full music videos, and highlights | [22 IF CODE WAS HUMAN](rules/22-language-song.md) |
| Uploads and article links | [12 YouTube uploads](rules/12-youtube-upload.md) |
| Instagram captions and Threads posts | [Instagram and Threads publishing](rules/12-social-upload.md) |
| Thumbnails and channel art | [17 Thumbnails](rules/17-thumbnail.md) |
| Shorts planning and script review | [Planning stages](rules/16-shorts-planning.md#planning-stages) |
| Shorts workflow and roles | [16 Shorts production](rules/16-shorts-style.md) |
| Shorts visuals, timing, and captions | [18 Shorts visuals](rules/18-shorts-screen.md) |
| Narration generation and timing edits | [Narration TTS](tts.md) |
| Sound effects, background music, and rendering | [19 Shorts audio](rules/19-shorts-sound.md) |
| Shorts and long-form cameras, easing, transitions, and frame review | [20 Shared motion graphics](rules/20-shorts-motion.md) |
| Series compilations, horizontal layout, chapters, and long-form publishing | [21 Long-form](rules/21-longform.md) |
| Shorts and long-form typefaces and weights | [Video fonts](../_design/index.md#video-fonts) |
| Article and Shorts design and independent review | [Shared design](../_design/index.md) |
| Article layout | [15 Night Library](rules/15-night-design.md) |
