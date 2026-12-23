## 2. Series and file structure

<a name="쇼츠-기획-실행"></a>

### Run Shorts planning

The main session calls the [runner](../../scripts/shorts-plan.mjs) from the repository root. Save each of the five stage results immediately as Markdown in `_motion/<슬러그>/planning/`. `planning/index.md` holds the history and `shorts-plan.json` holds current records and status. When resuming, read the last decision and any hold reason in `status` and the history first.

Save the overall draft as soon as it exists with `note` from [role-specific records](16-shorts-planning.md#stage-records). Consult existing videos and decisions before setting an episode count, even if the outline is missing. If records conflict, use `reopen <담당자> <사유.md>` to return to stage 1 with the history intact. Record verified details and open questions in the [topic list](../todo.md). During review, `flow` displays the hold reason. Restore the outline and run `save` to resume.

1. **Look up the plan.** Run `node scripts/shorts-plan.mjs <슬러그> flow "시리즈명" <회차>` and compare with existing records. Use `flow --single 1 "요청 원문"` only when the user explicitly requests a one-off video. The video check option `--standalone` only describes whether a post is linked.
   - If `research` is next, complete [audience question research](16-shorts-planning.md#viewer-question-research) and save it with `node scripts/shorts-plan.mjs <슬러그> research <담당자> <조사.md>`. Later episodes may reuse verified research from the same series. Keep previously approved versions. Register the research again after `reopen`. One-off clips using only the original song highlight follow their existing procedure.
2. **Save.** The main session writes the plan and records `- [ ] 시리즈명 (총 N편)` in the [topic list](../todo.md) with indented questions from `1. 질문` through N. Run `node scripts/shorts-plan.mjs <슬러그> save` to check the research record, count, consecutive numbering, and current episode, and save a copy of the outline.
3. **Get approval.** Show the overall plan to the user. Run `node scripts/shorts-plan.mjs <슬러그> resume "승인 원문"` only after the user actually approves that outline. Reuse approval for the same outline. The main session verifies that the approval text matches the conversation.
4. **Confirm the episode.** `resume` compares the saved and current outlines and prints this episode's question and the next one. If the outline changed, update it with `save` and get approval for the revised plan.
5. **Start episode planning.** `resume` writes the handoff question to `brief`. Proceed with the [script and scene plan](16-shorts-planning.md#planning-stages). Script and publication approvals are separate.

After an interruption, check `node scripts/shorts-plan.mjs <슬러그> status`. Continue with `verify` after stage 3 and `run brief` after stage 4. Once the script is approved, invoke external TTS and Remotion with `node scripts/shorts-plan.mjs <슬러그> run <실행파일> [인수...]`. Executable paths are relative to the current directory. Restore records for existing videos through the same process before rebuilding or reviewing them.

<a name="진행-순서"></a>

### Production and publication order

**Plan one complete series at a time. Produce and publish the episode Shorts first, then the long-form compilation, then the blog posts.** Existing posts in other series can be edited during this process.

1. **Overall plan.** Start with [Shorts planning](#run-shorts-planning). Record the series name, total count, and episode questions in the [topic list](../todo.md). Before making the first Short, decide the series question and ending, shared example, each episode's answer and follow-up question, and technology the article will cover in more depth.
   - Before proposing the outline, write a sentence per episode describing its new decision and result. Compare all episodes, including nonadjacent ones. If the same answer resolves two questions, [combine the episodes](16-shorts-planning.md#topic-specific-checks) or revise their questions. If an earlier episode already explained how a result is used, specify the new process the later episode explains.
2. **[Shorts](16-shorts-planning.md#script-and-flow).** Complete one episode at a time in outline order and follow [publication approval and scheduling](12-youtube-video.md#workflow).
3. **[Long-form](21-longform.md).** After finishing the final Short, combine the episodes in order.
4. **[Blog](01-blog-identity.md).** Once the long-form video is complete, write articles in `episode` order. Complete [article review](08-review.md) and user review, [link the published Shorts](12-youtube-upload.md#linking-a-video-to-an-article), and publish the articles after the series videos go live.

- When resuming, compare the outline with the [video index](../../_motion/index.md), upload logs, and [post index](../../_posts/index.md). Keep existing Shorts and their scheduled times.
- Follow the outline order agreed with the user. Record new ideas as candidates. If the episode count increases, update the outline first. Once the blog posts are done, remove the episode outline and leave one line with the series name and total count under "끝난 시리즈" at the bottom of the topic list.

<a name="편수와-진행-순서의-예외"></a>

### Exceptions to episode count and order
  - **The AI Skills series (`ai-skill`) is an exception.** It introduces useful skills one at a time, with no fixed count or outline. Write when the user chooses a skill, regardless of other active series. The analogy is "조수(AI)에게 건네는 설명서(스킬)".
    - Open the first group by showing what changes compared with working without the skill.
    - Show the meaning of the name and the official logo or character on main article pages. For tools that produce visible results, include official screenshots alongside original diagrams. Verify the file source and license.
  - **The AI News series (`ai-news`) is also an exception.** It covers new AI tools and models, with no fixed count or outline. Write when the user chooses a story (2026-12-10 user request).
    - Before planning a Short, compare [post numbers](../../_posts/ai-news/index.md) with the [video index](../../_motion/index.md), including unpublished videos. Reuse the number for the same story and assign the next number to a new story. Before `save`, add `- [슬러그/](슬러그/index.md) AI 뉴스 N편` to the video index. The runner checks both lists for duplicate, missing, or mismatched numbers and saves the public number separately from the production `episode`. Record `AI 뉴스 N편` and the basis for the number in `question`.
    - Focus on examples from official announcements and documentation. Reproduce published prompts verbatim and avoid inventing unpublished ones. Translate conversational requests from English to Korean, identify them as translations, and link to the originals (2026-12-11 user request).
    - An official sample image (`<a class="demo" href="원본"><img … alt="설명"></a>`) or video (`<video class="demo" … aria-label="설명">`) may replace an illustration. Embed official YouTube videos with `<div class="post-video"><iframe src="https://www.youtube-nocookie.com/embed/영상ID" title="설명" …></iframe></div>` (2026-12-11 user request). Include official announcement videos and verify embedding during research. Reference files on the official server and cite sources on each page or in `p.more`. Use SVG for concept and comparison pages.
    - Record each feature's availability, price, limits, and verification date.

### Series registration and article files

- Register a series in `_data/series.yml` with id, title, emoji, logo, color, and description. Start there when creating a series.
- `logo` points to an official logo file such as `/assets/cursors/docker.svg`. Lists and existing series badges fall back to emoji if the logo is missing. [Night Library post headers](15-night-design.md#where-the-layout-is-enforced) have no such fallback. Give new series a `logo` and make it available in the cursor menu. Label cursors by actual tool name and reuse existing logos. Record official sources and licenses for new logos in [cursor-icons.md](../cursor-icons.md).
- Put posts in `_posts/<시리즈id>/YYYY-MM-DD-영문-슬러그.md`. The folder is for organization. Front matter determines the series.
- Fill in [article template](../../_drafts/lesson-template.md) front matter for new posts. Follow [shared design](../../_design/index.md#implementation) for display settings. Use a unique numeric `episode` within the series and a `date` no later than the current time.
- The upload script writes `youtube:` after [publication and thumbnail checks](12-youtube-video.md#workflow).
- Title articles with a question the reader would ask. Avoid descriptive titles like `…달라진 점: …` and sensational wording like `미쳤다` or `ㄷㄷ`. Follow the [video rules](12-youtube-video.md) for Shorts titles and thumbnail text.
- Leave the table of contents, numbering, and previous/next links to the site. The contents come from h2 and h3. Previous/next links follow publication time across all posts. Follow the [Night Library design](15-night-design.md) for numbering and styling.
