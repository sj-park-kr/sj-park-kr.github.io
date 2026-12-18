---
layout: post
product_ui: true
title: "사용자가 겪는 구체적인 문제를 담은 질문"
description: "검색 결과용 한 문장. 이 글이 답하는 질문들(뭐야·왜·어떻게·뭐가 달라·언제·뭘 조심)을 키워드로 담는다"
date: YYYY-MM-DD HH:MM:SS +0900
series: 시리즈id   # _data/series.yml 의 id. 새 시리즈면 거기에 먼저 추가
episode: 1
summary: "글 상단과 목록에 보일 한 줄 요약. 입력값과 예상 밖 결과, 글에서 확인할 원인"
---

<!--
동화책 형식 작성 틀 (_drafts는 사이트에 올라가지 않음. 복사해서 _posts/시리즈id/YYYY-MM-DD-영문-슬러그.md 로 저장)
- docs/rules/index.md의 '먼저 볼 기준'과 _design/index.md를 읽는다. 첫 장의 질문과 마지막 답을 정한 뒤 각 장에서 달라질 값·동작과 다음 장이 필요한 이유를 적는다.
- 서비스 편은 화면 조작과 예상 밖 결과, 같은 대상의 중간 처리와 판정, 첫 화면에서 확인한 결과 순으로 짠다.
- 개념 편은 불편한 점, 개념의 역할과 동작, 비슷한 방법과 차이, 쓸 때와 조심할 점 순으로 짠다. 아키텍처 편은 docs/rules/03-article-structure.md를 따른다.
- 공통 부품과 product-art를 먼저 확인한다. 이름·사진·상태·기준점을 유지하고 달라진 값을 눈에 띄게 그린다.
- 묶음 3개 이상, 묶음마다 페이지 2장 이상, 분량 상한 없음. 묶음 제목은 "짧은 이름: 설명".
- 한 장에 h3 답 한 문장, 큰 svg 한 장, ol.steps 0~3줄, p.more(선택)를 넣는다. 제목만 이어 읽어도 답이 이어지고 그림만 봐도 변화가 보여야 한다.
- 기술 용어는 첫 등장 때 역할과 함께 설명한다. 비유는 꼭 필요한 경우만 쓴다. 결과를 바꾸는 조건은 본문에 남기고 추가 자료는 p.more로 연결한다.
- 비교할 두 가지는 한 그림 안에 같은 기준으로 나란히 그린다.
- section/details 안에는 빈 줄과 마크다운 금지. marker id는 글 전체에서 겹치지 않게.
- 아래 (괄호) 안내를 실제 내용으로 바꾸고 필요한 만큼 페이지를 복사한다. 비교와 origin은 필요할 때만 쓴다. h3는 ~해요, ~예요로 끝낸다.
-->

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. (이름이 다른 아이콘 대응: i-check=circle-check) -->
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
<!-- 첫 장의 같은 대상과 값이 어디에 쓰이는지 그린다. -->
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
