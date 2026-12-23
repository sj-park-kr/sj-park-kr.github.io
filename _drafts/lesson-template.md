---
layout: post
product_ui: true
title: "사용자가 겪는 구체적인 문제를 담은 질문"
description: "검색 결과용 한 문장. 이 글이 답하는 질문들(뭐야·왜·어떻게·뭐가 달라·언제·뭘 조심)을 키워드로 담는다"
date: YYYY-MM-DD HH:MM:SS +0900
series: 시리즈id   # id in _data/series.yml. Add new series there first.
episode: 1
summary: "글 상단과 목록에 보일 한 줄 요약. 입력값과 예상 밖 결과, 글에서 확인할 원인"
---

<!--
Storybook article template. _drafts is not published. Copy to _posts/시리즈id/YYYY-MM-DD-영문-슬러그.md.
- Read "Shared quality bar" in docs/rules/index.md and read _design/index.md. Start with the first page's question and the final answer. For each page, note which value or action changes and why the next page is necessary.
- For a service article, show the user's action and unexpected result, what happens to the same object and how the server decides, then the result on the opening screen.
- For a concept article, show the inconvenience, what the concept does and how it works, how it differs from a similar approach, and when to use it and what to watch for. For architecture articles, follow docs/rules/03-article-structure.md.
- Check shared components and product-art first. Preserve names, photos, states, and baselines. Make changed values easy to spot.
- Use at least 3 groups with at least 2 pages each. There is no maximum. Format group titles as "짧은 이름: 설명".
- Each page has one h3 sentence that answers a question, one large svg, 0–3 lines in ol.steps, and an optional p.more. Titles alone should tell the story, and illustrations alone should show the changes.
- Explain the role of each technical term at first use. Use analogies only when needed. Keep conditions that change the result in the body and link extra material with p.more.
- Compare two things side by side in one picture using the same baseline.
- Keep blank lines and Markdown out of section/details. Use unique marker ids across the article.
- Replace the parenthesized prompts with actual content, copying pages as needed. Use comparisons and origin only when useful. End h3 titles with ~해요 or ~예요.
-->

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- Icon source: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). License: assets/icons/LICENSE-lucide.txt. Icon alias: i-check=circle-check. -->
<symbol id="i-store" viewBox="0 0 24 24">(Lucide store 아이콘의 path)</symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: (사용자가 겪은 일)</h2>

<section class="slide">
<h3>(어떤 행동에 어떤 결과가 나왔는지)</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="(그림 내용 전체를 문장으로)">
<defs><marker id="sb1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<g class="product-art">
<path class="line" d="M104,125 L244,125" marker-end="url(#sb1)"/>
<text class="chip" x="174" y="148">(보낸 것)</text>
<circle class="box" cx="70" cy="125" r="30"/><use class="ic" href="#i-user-round" x="50" y="105" width="40" height="40"/>
<text class="big" x="70" y="192">(이름표)</text>
<circle class="highlight" cx="290" cy="125" r="42"/><use class="ic" href="#i-store" x="264" y="99" width="52" height="52"/>
<text class="big" x="290" y="192">(이름표)</text>
</g>
</svg>
<ol class="steps">
<li>(그림이 뜻하는 것 한 문장)</li>
<li>(그래서 생기는 문제 한 문장)</li>
</ol>
</section>

<section class="slide">
<h3>(두 방식을 비교해 답 한 문장으로)</h3>
<svg class="dg" viewBox="0 0 400 306" role="img" aria-label="(위 카드와 아래 카드가 각각 무엇을 보여 주는지 문장으로)">
<rect class="line" x="6" y="6" width="388" height="136" rx="12"/>
<text class="label center" x="200" y="26">(방식 A)</text>
<rect class="line" x="6" y="152" width="388" height="148" rx="12"/>
<text class="label center" x="200" y="172">(방식 B)</text>
<path class="rule" d="M12,147 L388,147"/>
</svg>
<ol class="steps">
<li>(A는 어떻게 되는지)</li>
<li>(B는 어떻게 되는지)</li>
</ol>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>(언제, 어디서, 누가, 어떤 문제 때문에 만들었는지)</p>
<p>(이름의 유래)</p>
<p>참고: <a href="(1차 출처)">(출처 이름)</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">(처리 단계): (누가 무엇을 하는지)</h2>

<section class="slide">
<h3>(누가 무엇을 받아 어떻게 처리하는지)</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="(그림 내용)">
<!-- Show where the same object and value from the first page are used. -->
</svg>
<ol class="steps">
<li>(처음 나오는 용어의 역할)</li>
<li>(처리 결과가 달라지는 조건)</li>
</ol>
</section>

<section class="slide">
<h3>(동작 순서를 답 한 문장으로)</h3>
<svg class="dg" viewBox="0 0 400 296" role="img" aria-label="(① ② ③ 순서를 문장으로)">
</svg>
<ol class="steps">
<li>(이 순서의 뜻)</li>
</ol>
<p class="more">(자세한 조건)은 <a href="{{ '/YYYY/MM/DD/슬러그/' | relative_url }}">(n편)</a>에서 봐요</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">(결과 또는 판단): (첫 질문의 답)</h2>

<section class="slide">
<h3>(조건에 따라 결과가 어떻게 갈리는지)</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="(왼쪽 카드와 오른쪽 카드의 항목을 문장으로)">
<rect class="line" x="6" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="101" y="80">(조건 A의 결과)</text>
<rect class="line" x="204" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="299" y="80">(조건 B의 결과)</text>
<path class="rule" d="M200,12 L200,242"/>
</svg>
</section>

<section class="slide">
<h3>(처음 본 결과의 이유 또는 사용 시 주의점)</h3>
<svg class="dg" viewBox="0 0 400 170" role="img" aria-label="(첫 장과 이어지는 결과를 문장으로)">
</svg>
<ol class="steps">
<li>(결과를 바꾼 조건) (<a href="{{ '/YYYY/MM/DD/슬러그/' | relative_url }}">n편</a>)</li>
</ol>
</section>
</div>

</div>
