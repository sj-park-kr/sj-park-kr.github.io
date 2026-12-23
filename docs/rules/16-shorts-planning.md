## Shorts planning and script review

Apply the [Shorts requirements](16-shorts-style.md#shorts-requirements). In the [planning stages](#planning-stages), use the [template](#stage-templates) for the current stage.

<a name="대본과-흐름"></a>

### Script and flow

- **Opening scene.** Show a plausible situation for the viewer and its unexpected outcome. Start with the episode's main question and include a number, name, or result in the first line (`~/.claude/youtube/voice.md`). Show what is unusual in the first three seconds, give a one-sentence answer, then explain the case. If the likely answer differs from the actual result, show that difference in each opening option. Reject openings that hide the conditions and simply ask the viewer to guess. For example, “왜 2m 뒤의 상품을 두고 8m 앞까지 갈까요? 그래야 전체 이동 거리가 4m 줄거든요.” gives the result first and leaves the reason for the main video. Explain terms from earlier episodes in plain language on first use.
- **Title and thumbnail.** Carry over the opening question. Draw interest with verified results or surprising numbers. Clearly distinguish estimates from facts and promise only answers the video delivers.
- **Between scenes.** Let each answer raise the next question. Show a process through its result before moving to comparisons or usage terms. In `SPEC.md`, pair the fact just established and the question left open with the line and action that answer it in the next scene. Use implied questions when appropriate. Give the reason for a calculation before introducing its terms and numbers.
- **Architecture and principles.** Use one case to connect the problem introduced by a simple implementation to its solution. For repeated calculations, explain why they repeat and what changes per step and in what units. Identify the values that separate selected and rejected candidates. Use the same case to show how intermediate results are used, and cover the benefits and limits.
- **Names and meanings.** Explain what an algorithm or process does before naming it. When naming it, distinguish official service terms confirmed in [sources](07-fact-checking.md), standard technical terms, and explanatory nicknames. Identify illustrative numbers and ranges as examples the first time they appear.
- **Final scene.** Fully answer the opening question with the same example. In a regular episode, use one sentence to tease the next episode with a question arising from a fact established here. Phrase it so viewers can see what is unusual without technical knowledge. Keep personal security issues out if unrelated to the event's cause. For example, if a server gave customer data to the wrong person, ask “서버는 왜 그 사람을 진짜 고객으로 받아들였을까요?” If the question is undecided, propose the next episode's topic and tease for approval. In the final episode, return to the user scenario that opened the series and state how the technology produced that experience. For a standalone, summarize the answer to the opening question in one memorable sentence. Close with the [shared channel outro](16-shorts-style.md#shared-channel-outro), without forced subscription requests or canned sign-offs.
- **Read the script on its own** before generating TTS to check the flow. Move optional tips to an article or later episode and cut repetition first. Reserve enough time for the explanation within [Shorts specifications](12-youtube-video.md#shorts-specifications). Read on-screen text aloud and break lines at meaningful word boundaries. Finalize particles, word endings, and line breaks in the plan.

<a name="시청자-질문-조사"></a>

#### Viewer question research

- For Korean IT Shorts, start with popular Shorts from Korean channels covering similar topics for a similar audience. Use [`yt-viral`](16-shorts-style.md#using-yt--skills) with [official YouTube APIs only](12-youtube-upload.md#youtube-api-only). Use views to find examples and comments to identify the question. Views alone cannot tell you which hook or visual worked.
- For Shorts that select a question, including explainers, introductions, and reviews, [the researcher](16-shorts-style.md#role-assignments) checks audience reactions before deciding the number of episodes and outline. Look at real-use YouTube videos, other creators' explanations and replication experiments, blog posts, and related news. Find repeated questions, conflicting interpretations, and gaps in YouTube and blog comments and replies. Cross-check against official documentation, demos, and provided data.
- Record findings in the following format in [planning execution step 1](02-series-files.md#run-shorts-planning). Write original URLs without parentheses. For a medium you could not check, write ‘미확인’ in place of the URL and the specific reason instead of a summary. If either YouTube or blog comments are unverified, supplement with original public community posts.

```text
- 유튜브 댓글 | 원문 URL | 댓글 요지
- 블로그 댓글 | 원문 URL | 댓글 요지
- 뉴스 | 기사 URL | 관련 사례
- 커뮤니티 | 원문 URL | 글 또는 댓글 요지
- 실제 질문 | 위 댓글·커뮤니티 원문과 동일한 URL | 사람들이 궁금해한 점
- 선정 이유 | 어떤 반응을 보고 어떤 질문을 골랐는지
```

- The lead compares summaries with originals, then includes the actual question, sources, and rationale in the proposed outline. Disclose a partial search review. Avoid using the total number of comments on a post as support for a particular opinion.
- Record the original link and summary for actual questions. For video, add the timestamp. Label follow-up questions inferred by the researcher separately. For example, the answer “내 차 지붕은 모형으로 보인다” may raise the question “그럼 모형이 없는 옆 차의 가려진 부분은 어떻게 그릴까?”
- For each question, research how inputs are processed and why changed conditions can change the result or make it wrong. Use comments to find questions and [primary sources](07-fact-checking.md) to verify the technical explanation. Distinguish confirmed product behavior, general principles supported by papers, separate experiments, and unverified speculation.
- The researcher gives the planner questions, sources, verified answers, and open questions. For current affairs, also check public social media and reactions from people involved as reported in articles. The planner checks that episode 1 directly answers the phenomenon the user first asked about. If the question is about growth, start with what grew, by how much, and which change explains it. State the scope if one case's mechanism cannot explain the overall trend. Order technical details by the questions that arise from the answer. Record the chosen question, evidence, and scene that will show the answer in `SPEC.md`.

<a name="시청-이유"></a>

#### Reasons to watch

Technical merit alone does not make a Short. Screen each question before proposing the outline. Skip this check for original-song highlights.

1. **What does the viewer already know?** Write the answer a general viewer would give after hearing only the first question. Explain any difference between the researched question and the episode's question. Reject claims of interest based on comments about another phenomenon or fabricated misunderstandings.
2. **What defies expectations?** Identify the verified outcome or mechanism that surprises viewers. Choose a new question if both the conclusion and the reason are obvious.
3. **Why keep watching after the first answer?** Write down what is still unresolved after giving the answer up front. Reject questions that merely announce when, where, or in what order the presenter will explain something.
4. **What is learned in the middle?** Identify the point where resolving an earlier question changes the viewer's understanding. Cut or reorder sequences that repeat one conclusion with different numbers or save all new information for the end.
5. **What would the viewer tell a friend?** Write one fact the viewer might share in their own words. Reject a repeated title or a vague expression of surprise.

The planner and independent reviewer each write one line. The lead advances the work only if all criteria pass. Return to question selection if the subject is weak, or scriptwriting if the delivery is weak.

```text
- 시청 이유 | 시청자의 예상 | 확인한 결과나 원리 | 첫 답 뒤에 남는 의문 | 중간의 새 발견 | 친구에게 전할 한 문장
```

<a name="주제별-확인"></a>

#### Topic-specific checks

- **Product and service introductions and reviews** answer [a question chosen in research](#viewer-question-research) with one [real example](16-shorts-style.md#shorts-requirements). Cover the feature's use and limits.
- Group cases that use the same process with different inputs or participant counts in one episode. Explain the principle once, then change the conditions and show the result. For example, compare one person's read position, then make the same comparison for several people and count unread participants in a group chat. Split into a [series](02-series-files.md#production-and-publication-order) if [Shorts specifications](12-youtube-video.md#shorts-specifications) would force you to skip a key step or rush the explanation. Before deciding the number of episodes, record in `SPEC.md` the distinct question for the next episode and the key step that would be lost in a single episode. Each episode answers its own question.
- Take claims, figures, defaults, and applicability for a Short linked to an article from that article and its sources. Preserve them when turning them into a story.
- **For incidents only.** Organize applicable material in order of time and event, scale and user impact, path and cause, similar cases, company and government response, and actions viewers can take. Distinguish confirmed facts, involved parties' judgments, and open investigations. Verify causes before equating similar incidents. If a hypothetical example illustrates a principle, return to the incident and show what was missed, then who checked or did what afterward. Reject scripts that only call for investigation and omit confirmed findings.
- **New versions.** Research major changes through official announcements, release notes, and price lists. Explain how the first example produces its result. Show what changed and by how much compared with the old version under the same conditions. Connect that to the cost and terms for viewers trying it. Claim improvements or price reductions only with a supported comparison. Distinguish subscription price, usage caps, API rates, and cost per task. Include the comparison baseline and applicable conditions with the figures. Name any benchmark.
  - **For AI news covering tools or models viewers can try**, return to the first example and suggest one concrete input to change. For example, show a prompt that swaps ingredients from an ad and invite viewers to try their own ingredients. Distinguish your example input from the original official demo. If extra features rush the ending, remove secondary demos first. Reject an ending that stops at a price list or vague invitation.
- **When explaining an original work's reasoning**, record its question, claims and evidence, the trigger for a change of perspective, and the conclusion in the plan. Identify each corresponding line in the finished script and fill gaps in the reasoning.

<a name="기획-단계"></a>

### Planning stages

The lead assigns one stage at a time. Check the pass criteria before requesting the next task. Return omissions to the stage responsible. Follow [script pre-review](12-youtube-video.md#script-review-before-production) for what to show the user after review.

1. **Select a question.** Check the user request against the [series outline](../todo.md) to identify the episode. If the user specifies an episode such as ‘1편’ and there is no outline, propose [series planning](02-series-files.md#production-and-publication-order) first. Avoid implicitly turning it into a standalone. From the research, the planner pairs a phenomenon that interests viewers with the problem the system must solve. The lead advances only when both the [reason to watch](#reasons-to-watch) and the system's decision are concrete.
2. **Verify the principle.** The planner works through one case using the [technical principles](16-shorts-style.md#shorts-requirements) and hands over the result and evidence. Save hooks, dialogue, and visuals for later. The lead changes one condition and works out the result under the same rule. Check any user-provided counterexample first. Test relevant edge cases such as unbounded growth, no candidates in range, or insufficient input. State what can be determined from limited information. Add evidence and calculations if the example needs an extra assumption or omits the reason for a decision. Include only counterexamples whose omission could mislead viewers about the opening answer or scope.
3. **Draft the script.** Give [`yt-script`](16-shorts-style.md#using-yt--skills) the selected [viewer question](#viewer-question-research) and verified case. For each opening candidate, note what viewers see first and which later action shows the answer. Choose the hook that makes the viewer's question clear and delivers on it with that action. Keep these notes separate from the [dialogue](#script-and-flow). Send only dialogue to [independent script review](#independent-script-review).
4. **Plan scenes.** The planner adds scene materials and actions to the approved dialogue. After the reviewer checks the scenes against the dialogue, the lead gets [user approval](12-youtube-video.md#script-review-before-production) and records the approved plan in `SPEC.md`.

<a name="대본-독립-검수"></a>

### Independent script review

- One reviewer who did not write the script checks it in two stages. Skip this review for visual changes that preserve the approved script.
- **Dialogue review.** Give the reviewer only the dialogue and a fresh context. The reviewer assesses the [reason to watch](#reasons-to-watch) independently. Reject any stretch between the first answer and the new discovery that viewers would likely skip, citing the line number and reason. Answer the [comprehension checks](#comprehension-checks) with evidence from the dialogue. At each topic shift, identify the question raised by the preceding line and the answer in the next. Check the [topic-specific ending](#topic-specific-checks). The lead compares the original script with the verified principle. Reject a list of features or numbers, a jump like “AI가 알아서 정한다”, or a gap the reviewer must fill from outside the dialogue.
- **Scene comparison.** Give the same reviewer the scene plan and main evidence. Match each decision step to a visible action. Check factual accuracy, difficulty, the first three seconds, flow through the ending, and feasibility on screen. Send the planner only problematic lines or scenes, the reasons, and directions for revision.
- The planner applies feedback and checks it. If dialogue is moved or removed, the lead reads around both the original and new positions and rereads from the opening question through the ending. Send major technical corrections or a full rewrite to the same reviewer for another pass.

<a name="이해-확인-질문"></a>

#### Comprehension checks

Select the questions needed to understand this episode's principle. The reviewer identifies an incorrect conclusion a new viewer might draw and the line or action that corrects it. Reject the stage if the provided material cannot answer a needed question or if the reviewer filled gaps with prior knowledge.

- What decision does the calculation support? What gets compared, which candidate stays, and why is the other excluded?
- Why repeat the calculation? What changes and what stays when you move one step?
- If one value changes, what result does the same rule produce? Does the decision need more information?
- Which visual marks only help explain the process? What information is actually stored and where is it used?
- Does the conclusion hold under extreme conditions? When can it fail?

<a name="단계별-기록"></a>

### Stage records

- On assignment, the lead specifies the slug, input files, and stage name to save. The assignee saves results immediately with the commands below, then reports the path and conclusion. The lead reads the saved file, checks the pass criteria, and gives the file to the next assignee.
- Prefix commands with `node scripts/shorts-plan.mjs <슬러그>`. Pass `-` in place of the result file to read standard input. Record decisions, rationale, sources, unresolved items, and follow-up work. Dialogue files contain spoken lines only.
- Use `note <담당자> <결과.md>` to save research, intermediate drafts, rejection reasons, revision instructions, implementation results, and final-review results individually. This keeps the current stage.
- Use `handoff <단계> <담당자> <결과.md>` to save a result that passes. In order, use `question` for question selection, `principle` for verification and recalculation, `script` for dialogue, `script-review` for independent dialogue review, `scenes` for the scene plan, `scene-review` for independent scene comparison, and `script-approval` for the user's approval verbatim and the version approved. For a rejection, record a `note` and revise the current stage.
  - Record one [reason to watch](#reasons-to-watch) line in each of `question` and `script-review`. In the ‘중간의 새 발견’ field for `script-review`, quote one original line between the first and last lines. Skip this check for original-song highlights.
  - Write one dialogue line per line in `script`. Count from 1, skipping blanks. In `scenes`, quote every line in script order on a separate line using `> 대사 원문`.
  - Record the following four items in `script-review`. Use one connection line per topic change and replace the numbers with the actual adjacent dialogue line numbers. Original-song highlights may omit the four flow fields and scene-by-scene dialogue quotations.
    ```text
    - 첫 대사 | 대본 첫 줄 원문 | 시청자가 품는 질문
    - 흐름 | 첫 질문 | 원리 | 달라진 결과 | 결말
    - 연결 1-2 | 앞 대사에서 생긴 질문 | 다음 대사가 주는 답
    - 마지막 대사 | 대본 마지막 줄 원문 | 첫 질문에 답한 대사와 그 답에서 예고의 의문이 생기는 이유(단편·마지막 회차는 첫 질문과 결말의 연결만 확인)
    ```
  - In `scene-review`, include `- 장면 대조 | 대사의 판단 과정이 실제로 보이는 장면과 동작`. Use the same reviewer name in both reviews, distinct from the author's. For a pass, write `판정: 통과` on the last line. The runner checks format, source text, and sequence. The lead checks actual continuity and reviewer independence.
- After a conversation summary or reassignment, the lead checks `status` for the current stage and latest review and approval. Read the active script and source text for the relevant stage with `read <단계>` and verify that the latest revision request was applied. Give the first dialogue reviewer only `read script` output. Saving the same stage again archives the old file and requires rerunning later stages. Update `SPEC.md` with the final approved version.

### Stage templates

1. **Question selection** — Series and episode or reason for a standalone [ ] · Phenomenon viewers saw [ ] · Actual question and source from research [ ] · Reason for the episode question [ ] · Inferred follow-up questions marked separately [ ] · System's decision [ ]
2. **Principle verification** — Public facts and sources [ ] · Example conditions and inputs [ ] · Calculation or state change by candidate [ ] · Decision rule and result [ ] · One condition changed by the lead and recalculation result [ ] · Conditions likely to cause confusion and whether the main video covers them [ ]
3. **Scriptwriting** — [Opening line with question and unexpected result] / [Dialogue explaining the decision] / [Answer to the opening question] / [One-sentence next episode tease or reason for omitting it]. Send the reviewer only dialogue.
4. **Scene planning** — Scene [ ] · Approved dialogue [ ] · Materials and sources [ ] · Value changing through the action [ ] · If [numbers and statistics](20-shorts-motion.md#numbers-and-statistics) are central, memorable value or relationship [ ] / visual treatment [ ] · For an [example illustration](18-shorts-screen.md#example-illustrations), fixed elements [ ] / moving subject and start and end positions [ ] / paths and text [ ] / reusable files and components [ ] / new props [ ] · Established fact [ ] · Question the next scene answers [ ]

[Return to Shorts production order](16-shorts-style.md#production-order)
