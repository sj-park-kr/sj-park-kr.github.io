## 3. Storybook article structure

### Reading order and groups

Use the [shared standards](index.md#shared-quality-bar) to define **the question readers will ask on the first page** and **the result they can explain at the end**. Connect them through page titles first. Each group addresses one question. Each page answers in one sentence who does what and with what result. Research further if the answer is hard to express in plain language.

- **Service articles** explain what produced the result a user saw. What did the user do and on which screen? What did they see that they did not expect? How did the server handle the same object? Which value made the results diverge? Return to the first screen at the end and explain the result. Distinguish real product behavior from design examples.
- **Concept articles** explain when a tool or principle is needed. What becomes harder without it? What does it do? How does it work? Where does it differ from similar approaches? End with when to use it, when to avoid it, and what to watch for. Use an [analogy](04-slides-writing.md#analogies) when it helps.
- The first episode of a concept series gives an overview. Use one page per concept and link to the relevant episode for details. Start later episodes with the problem, too. Check [series exceptions](02-series-files.md).
- Place a needed comparison immediately after the principle it explains. [Compare cases on one page using the same baseline](05-svg.md#side-by-side-comparisons). Each group needs more than comparisons.

Suppose a design example starts with someone pressing Pay twice and seeing one authorization. Show both requests carrying the same retry key and the server using it to find the first authorization. The order and authorization numbers on the final screen must match the earlier records.

<a name="아키텍처-편"></a>

### Architecture articles

Connect the user's result through **requirements, simple design, bottleneck, and resolution with trade-offs**. The page counts below are examples.

1. Requirements (2–3 pages). Quantify the behavior users expect and the demanding conditions. Pick 3–4 features and 2–3 nonfunctional requirements that are particularly difficult for the service.
2. Design (2–3 pages). Handle one request with the simplest approach. For example, compare repeatedly asking whether there are new posts with keeping a connection open.
3. Bottleneck (3–4 pages). Show how many operations each component must handle as traffic grows. Explain why the responsibilities need to be divided. Tie each new component to an earlier problem and requirement.
4. Result (2 pages). Follow the original request to completion and show the cost and limits that remain after each solution.

- Use official sources to research the distinct engineering problems of representative features and how each handles its scale. Make one series per service and set the episode count by problem. Cover technology changes in the episodes for the corresponding periods.
- Distinguish published architecture and figures from illustrative assumptions and calculations. Introduce a design without a public source with "이렇게 설계할 수 있어요". Follow [fact-checking](07-fact-checking.md).
- During research, separately record the user action, unexpected result, and question about its cause that you find in the video. Develop the article's explanation independently of the video's analogy.
- Omit "이번 편" lists of what is in or out of scope, data model (entity) pages, and API pages.

### Deciding whether to keep a page

**What would readers fail to understand on the next page if you removed this one?** Cut the page if there is no answer. Keep any condition that changes the conclusion on the page where it applies.

- Avoid listing components already visible in a sequence diagram. For a principle illustrated in another episode, explain only the terms needed here and link through `p.more`.
- Cut principles unrelated to the opening problem, automatic processing and developer settings that affect neither the reader's decision nor the result, and comparisons that require weakening one side to show a difference.
- When operational optimization is the subject, start with what it costs to go without it. Keep countermeasures and side topics shorter than the main explanation.
- For a problem nobody would deliberately create, such as N+1, explain the tool's purpose, normal behavior, unexpected result, and solution in that order.
- Show intermediate calculations with concrete values. Split the page if it contains two ideas or its conditions cannot fit on one line.

### Overall markup

Use **at least 3 groups and at least 2 pages per group**. Add as many as the explanation needs. There is no maximum.

```html
<div class="lesson lesson-hierarchy storybook">
  <svg …아이콘 스프라이트…></svg>          <!-- 05-svg.md -->
  <div class="slide-group">                 <!-- 묶음 3개 이상 -->
    <h2 class="slide-group-title">짧은 이름: 설명</h2>
    <section class="slide">…페이지…</section>   <!-- 묶음마다 페이지 2장 이상 -->
  </div>
</div>
```
- Omit `intro`, "30초 요약", "한눈에 다시 보기", and tabs. The front matter `summary` supplies the one-line summary.
- Use the format `짧은 이름: 설명` for group titles. For example, only `기록` from `기록: 읽어도 지우지 않아요` appears in the right-hand table of contents. Leave numbering to the site.

### A single page
```html
<section class="slide">
<h3>서버가 앞선 승인번호를 돌려줘요</h3>       <!-- 이 페이지의 답 한 문장 -->
<svg class="dg" …>…</svg>                    <!-- 큰 그림 한 장 -->
<ol class="steps">                           <!-- 번호 줄 0~3개 -->
<li>서버가 같은 재시도 키로 승인 기록을 찾아요</li>
<li>서버는 결제를 다시 승인하지 않아요</li>
</ol>
<p class="more">기록을 보관하는 기간은 <a href="…">3편</a>에서 봐요</p>   <!-- 선택 -->
</section>
```
- Use this order: **title, illustration, numbered lines (0–3), optional further reading**. Omit `p.point`, `p.explain`, tables, and paragraphs.
- Follow [page copy](04-slides-writing.md) and the [SVG rules](05-svg.md). Check [series-specific requirements](02-series-files.md) for official screenshots and videos.

### Optional origin note
- Use one collapsed `<details class="origin">` block at the end of the first group to explain who made it, when, and why. Use `더 알아보기: 누가 왜 만들었을까?` for the summary.
- Use only two or three `<p>` elements and a `참고:` source line inside. Keep essential information in the article body.

### HTML requirements
- **Avoid blank lines** inside `<section>` and `<details>`. Kramdown interprets them as Markdown and breaks the HTML.
- Use HTML (`<b>`, `<ol>`, `<a>`) inside these elements. Markdown syntax (`**`, tables, `-` lists) is unsupported there.
- Link to another episode with `{{ '/YYYY/MM/DD/<슬러그>/' | relative_url }}`. The slug is the part of the filename after the date.
