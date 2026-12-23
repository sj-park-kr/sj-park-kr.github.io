<a name="검토하는-태도"></a>

## How to review

**Use the actual pages to judge where a first-time reader would want to keep reading and where they would stop.** Apply the [shared standards](index.md#shared-quality-bar) in this order.

1. Look at the first page and explain in your own words what the reader did, what result surprised them, and what question it raises. Fix the first illustration if the title is needed to understand the problem.
2. Cover the numbered lines and flip through the pictures. Identify what value changed for the same object and why. Merge or remove a page if the next page reads just as well without it. Restore a missing step if a value changes without explanation.
3. Answer the opening question after reading to the end. Explain the condition that changes the screen result in a service article, the bottleneck and cost of the solution in an architecture article, or when to use and avoid the technique in a concept article.

### Review order and exceptions

- Review the whole article for every new post and every revision. After script checks, review **format, beginner experience, then SEO**. Start a fresh subagent for each article and stage using the [models by task](11-agent-models.md). Reviewers read and report. The writer makes the edits.
- Skip the three subagent reviews only for changes the user requests while directly reviewing the rendered page. The writer runs the scripts and checks the page. The independent review and record in [shared design standards](../../_design/index.md) still apply separately.
- During format and second-pass beginner review, identify what each page explains and what a first-time reader learns. Report a [reader pitfall](13-reader-pitfalls.md) when the cause matches, even if the wording differs from the examples. Scripts cannot judge meaning, facts, or analogies.

## 8-0. Format review (before beginner review)

1. Run `node scripts/check-posts.mjs <글 경로>` after writing or editing an article. If changing a rule the script enforces, update both the checker and its `--self-test`, then run them.
2. Resolve every `오류` before proceeding. Fix each `주의` (length, literal translation, or animation type) or report why it remains. Report pre-existing violations outside the edit scope without changing them. An article with a remaining error cannot pass.
3. Have the format reviewer compare the article against [blog identity](01-blog-identity.md), [article structure](03-article-structure.md), [page copy](04-slides-writing.md), [SVG rules](05-svg.md), [motion](06-animation.md), [reader pitfalls](13-reader-pitfalls.md), and the [pre-publication checklist](#8-1-pre-publication-checklist).
4. In addition to checking the rules, check P1–P10 for every page. Report the group and page titles, violated rule or pitfall number, sentence or illustration that blocks understanding, reason, and proposed fix. Mark checks that require a render as unverified if the reviewer could not see one.
5. The writer addresses the findings and reruns the checks before beginner review. Ask the user when a rule is ambiguous and reviews disagree.

## 8. Beginner persona review

1. **Prompt.** Give the reviewer only the article path, paths to previous episodes in the series if available, reading order, persona, and report format. Leave out the writer's intent and expected answers.
2. **Reading order.** Put "1차로 글만 읽고 보고를 다 적은 다음, [독자가 막힌 이유](13-reader-pitfalls.md)를 읽고 P1~P10으로 2차 확인을 하라" in the prompt. Seeing the pitfalls first biases the initial reaction.
3. **Persona.** The reader approaches the article like the author. They are learning development and unfamiliar with terms such as servers and networks. They stop when long text wears them out. They have read only this article and earlier episodes in the series. They look at pictures first, flag gaps immediately, and never pretend to understand. Include these reactions verbatim in the prompt.
   - Unfamiliar term — "갑자기 이게 뭔 소리야?"
   - Missing actor or timing — "이걸 누가, 언제 하는 거야?"
   - Two similar ideas — "결국 같은 거 아니야? 뭐가 달라?"
   - Proposed solution — "그냥 이렇게 하면 안 돼? 왜 굳이?"
   - Confusing analogy — "비유하니까 더 보기 힘들어"
   - Different explanations with similar pictures — "그림이 똑같은데?"
   - Compressed sentence, without guessing its meaning — "너무 축약돼 있어"
4. **Report format.** Include these six items with their page titles. The first-pass report should also include the first page's question, what made the reviewer continue or want to stop, why, and what answer they reached.
   - Pages the reviewer could not understand from the image alone and what was confusing.
   - Sentences the reviewer could not understand, with exact quotes and reasons.
   - Terms first introduced without an explanation of their meaning or role.
   - Pages the reviewer wanted to skip because of the amount of text.
   - Questions that came up while reading and that the reviewer would ask AI separately.
   - New issues from the second pass, with the P1–P10 number and reason.
5. **Address findings.** Evaluate each finding and take one of three actions.
   - If the first reading requires a missing explanation, fix the image or numbered lines. Add a page if it cannot fit. Avoid adding more text to an overcrowded page.
   - If the question falls outside the flow, check whether another episode covers it and link it in `p.more`. If no episode covers it and it needs to stay, add a collapsed `초보 독자 Q.` using [author questions](09-author-questions.md).
   - Set aside contrived findings or questions outside the series scope.
6. **Review again.** If illustrations or page structure changed substantially, repeat the same review once.
7. **Report.** Briefly tell the user what was fixed, kept as a link or question, or left out and why.

## 8-2. SEO review (after beginner review)
Beginner review may change the article. Run SEO review for each article once the content is settled. Check keywords in the title, description, and body.

1. **Prepare.** Start the local server (`serve.cmd`) and check that the article opens at `http://127.0.0.1:4000/YYYY/MM/DD/슬러그/`.
2. **Give the reviewer the article URL and file path.** Have them compare the rendered page with the source using the checks below. Also run `claude-seo:seo-page` when available in Claude.
3. **Site-specific checks**
   - Does the title, description, or first definition contain the Korean term readers would search for, such as "프롬프트 인젝션"? Flag articles that use only the English term.
   - Is the title about 60 characters with the main keyword near the front? Does the description use keywords for the questions answered?
   - Does the article have its own share image (`image:`)? Otherwise it falls back to `og-default.png`.
   - Do external source links in the body open? Do illustrations have an `aria-label`?
   - Accept `localhost:4000` in canonical, OG, and JSON-LD during local review.
4. **Report.** Group findings by high, medium, and low severity, with the location and proposed change.
5. **Address findings.** The writer evaluates the report and edits the front matter or body. If article content changes, rerun the `check-posts` script from [format review](#8-0-format-review-before-beginner-review). Tell the user why any findings were set aside.

## 8-1. Pre-publication checklist

**Whole article**
- [ ] Does the last page answer the opening question? Does each page help the reader understand the next? Were missing steps and repetition checked using [the review method](#how-to-review) and P1–P10?
- [ ] Does the article follow [article structure](03-article-structure.md) for group and page counts, titles, HTML order, prohibited elements, and optional element placement?
- [ ] Is each title and numbered line one sentence of about 25 characters? Do numbered lines explain first-use terms without repeating labels? Does any analogy match earlier episodes and preserve real conditions?
- [ ] Can readers track the same objects and values through the illustrations? Do comparisons show the difference in one image using the same baseline? Do symbol definitions and marker IDs match?

**Facts and files**
- [ ] Were facts [verified](07-fact-checking.md) and sources added to `p.more` or origin? Are published figures distinct from illustrative numbers `(예시)` and published architecture distinct from design proposals?
- [ ] If converting an existing article, are all original versions, defaults, dates, and operating conditions present?
- [ ] Do other episode links open, and is `date` no later than the current time?

**Final render and records**
- [ ] After building, did `node scripts/check-diagrams.mjs <글 경로>` check broken lines, overlap, clipping, and step spacing?
- [ ] Were independent review and the article's checks, records, and verification completed following [shared design review](../../_design/index.md#review-and-release-gates)? Does the report cover the first thing noticed in each scene, text contrast and wrapping, clipping and overlap, and how states are distinguished?
- [ ] If there is motion, does one cycle show the correct direction and order? Do the result and decision rule remain visible with reduced motion?
- [ ] Were all applicable reviews and post-edit checks completed? Record unverified or failed checks as such.
- [ ] Are [commits and pushes](10-git-workflow.md) within the user-requested scope?
