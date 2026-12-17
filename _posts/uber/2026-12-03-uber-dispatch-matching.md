---
layout: post
title: "Uber는 가장 가까운 기사를 바로 보낼까?"
description: "그림으로 보는 Uber 배차: 가까운 기사를 바로 보내면 왜 아쉬운지, 몇 초 모아 함께 짝짓는 묶음 배차(batched matching)가 뭔지, 2015년 DISCO의 목표, 기사 거절, 언제 효과가 크고 뭘 조심하는지 설명합니다."
date: 2026-12-03 22:30:00 +0900
series: uber
episode: 3
summary: "Uber 안내에 따르면 요청이 오자마자 가장 가까운 기사를 붙이는 대신 몇 초 동안 모은 승객과 기사를 함께 짝지어 모두의 기다림을 줄이려 해요. 지역마다 다를 수 있어요."
youtube: pWWf7baG2KY
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-check=circle-check, i-x=circle-x. -->
<symbol id="i-car" viewBox="0 0 24 24"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></symbol>
<symbol id="i-route" viewBox="0 0 24 24"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM9 12l2 2 4-4"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM15 9l-6 6M9 9l6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 가까운 기사가 늘 정답은 아니에요</h2>

<section class="slide">
<h3>후보를 찾으면 누구를 보낼지 정해야 해요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="승객 A의 앱이 배차 서비스에 차를 부른다. 배차 서비스 앞에는 후보 기사 1과 기사 2가 있고 누구를 보낼지 아직 정하지 않았다">
<defs><marker id="dm1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="228" rx="12"/>
<circle class="box" cx="54" cy="116" r="26"/><use class="ic" href="#i-user-round" x="37" y="99" width="34" height="34"/><text class="big" x="54" y="168">승객 A</text>
<path class="line" d="M84,116 L156,116" marker-end="url(#dm1)"/><text class="chip" x="120" y="98">호출</text>
<circle class="kafka" cx="196" cy="116" r="34"/><use class="ic" href="#i-server" x="174" y="94" width="44" height="44"/><text class="big" x="196" y="174">배차</text><text class="small" x="196" y="196">DISCO</text>
<path class="line dash" d="M230,100 L306,70"/>
<path class="line dash" d="M230,132 L306,166"/>
<text class="big" x="276" y="117">누구?</text>
<circle class="box" cx="334" cy="62" r="24"/><use class="ic" href="#i-car" x="318" y="46" width="32" height="32"/><text class="chip" x="334" y="100">기사 1</text>
<circle class="box" cx="334" cy="172" r="24"/><use class="ic" href="#i-car" x="318" y="156" width="32" height="32"/><text class="chip" x="334" y="210">기사 2</text>
</svg>
<ol class="steps">
<li>후보는 승객 근처에서 고른 기사들이에요</li>
<li>배차는 승객과 기사를 짝짓는 일이에요</li>
<li>2015년엔 DISCO(dispatch optimization)라 불렀어요</li>
</ol>
<p class="more">후보를 찾는 방법은 <a href="{{ '/2026/12/02/uber-nearby-drivers/' | relative_url }}">2편</a>에서 봐요 · 참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015, 2차 자료)</a></p>
</section>

<section class="slide">
<h3>먼저 부른 A부터 붙이면 B가 밀릴 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="순서대로 짝짓는 그림. 위 카드에서 먼저 부른 승객 A에게는 기사 1이 2분, 기사 2가 4분 걸려 가까운 기사 1을 보낸다. 아래 카드에서 잠시 뒤 부른 승객 B에게는 4분이면 올 기사 1이 이미 A에게 갔으므로 9분 걸리는 기사 2가 간다. 시간은 설명용 예시다">
<defs><marker id="dm2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="150" rx="12"/>
<text class="label center" x="200" y="26">① A가 먼저 불러요</text>
<circle class="kafka" cx="60" cy="82" r="22"/><use class="ic" href="#i-user-round" x="46" y="68" width="28" height="28"/><text class="chip" x="60" y="122">승객 A</text>
<circle class="kafka" cx="300" cy="62" r="20"/><use class="ic" href="#i-car" x="287" y="49" width="26" height="26"/><text class="chip" x="352" y="62">기사 1</text>
<circle class="box" cx="300" cy="124" r="20"/><use class="ic" href="#i-car" x="287" y="111" width="26" height="26"/><text class="chip" x="352" y="124">기사 2</text>
<path class="line" d="M278,62 L86,76" marker-end="url(#dm2)"/><text class="chip" x="180" y="54">2분 · 기사 1이 감</text>
<path class="line dash" d="M278,122 L86,92"/><text class="chip" x="180" y="128">4분</text>
<rect class="line" x="6" y="166" width="388" height="148" rx="12"/>
<text class="label center" x="200" y="186">② 잠시 뒤 다른 곳의 B가 불러요</text>
<circle class="bad" cx="60" cy="254" r="22"/><use class="ic" href="#i-user-round" x="46" y="240" width="28" height="28"/><text class="chip" x="60" y="294">승객 B</text>
<circle class="box" cx="300" cy="222" r="20"/><use class="ic" href="#i-car" x="287" y="209" width="26" height="26"/><text class="chip" x="352" y="222">기사 1</text><text class="small" x="352" y="197">A에게 감</text>
<path class="line dash" d="M86,248 L204,233"/><text class="alert" x="220" y="231">✕</text><text class="chip" x="150" y="219">원래 4분</text>
<circle class="box" cx="300" cy="284" r="20"/><use class="ic" href="#i-car" x="287" y="271" width="26" height="26"/><text class="chip" x="352" y="284">기사 2</text>
<path class="line" d="M278,282 L86,260" marker-end="url(#dm2)"/><text class="alert" x="176" y="289">9분 걸려요</text>
</svg>
<ol class="steps">
<li>A에겐 2분이면 오는 기사 1이 좋아요 (예시)</li>
<li>B는 4분 기사를 놓쳐 9분 기다려요 (예시)</li>
<li>Uber 초기에는 가장 가까운 기사를 바로 붙였어요</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/us/en/marketplace/matching/">Uber: Marketplace Matching</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">묶음: 몇 초 모아 함께 짝지어요</h2>

<section class="slide">
<h3>Uber는 요청을 몇 초 모아 짝지어요</h3>
<svg class="dg" viewBox="0 0 400 322" role="img" aria-label="순서 그림. 1 승객 A가 배차에 차를 부른다. 2 배차는 바로 보내지 않고 몇 초 기다린다. 3 그 사이 승객 B도 차를 부른다. 4 배차가 근처 기사들과 두 승객을 함께 놓고 짝짓는다">
<defs><marker id="dm3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="310" rx="12"/>
<circle class="box" cx="60" cy="44" r="20"/><use class="ic" href="#i-user-round" x="47" y="31" width="26" height="26"/><text class="chip" x="60" y="80">승객 A</text>
<circle class="kafka" cx="200" cy="44" r="20"/><use class="ic" href="#i-server" x="187" y="31" width="26" height="26"/><text class="chip" x="200" y="80">배차</text>
<circle class="box" cx="340" cy="44" r="20"/><use class="ic" href="#i-user-round" x="327" y="31" width="26" height="26"/><text class="chip" x="340" y="80">승객 B</text>
<path class="line dash" d="M60,96 L60,280"/>
<path class="line dash" d="M200,96 L200,280"/>
<path class="line dash" d="M340,96 L340,280"/>
<text class="chip" x="130" y="112">① A가 불러요</text>
<path class="line" d="M60,130 L200,130" marker-end="url(#dm3)"/>
<rect class="new" x="106" y="148" width="188" height="30" rx="6"/><text class="chip" x="200" y="163">② 배차가 몇 초 기다려요</text>
<text class="chip" x="270" y="200">③ B도 불러요</text>
<path class="line" d="M340,218 L200,218" marker-end="url(#dm3)"/>
<rect class="kafka" x="106" y="240" width="188" height="30" rx="6"/><text class="chip" x="200" y="255">④ 배차가 함께 짝지어요</text>
<text class="chip" x="108" y="294">기사 1</text><use class="ic" href="#i-car" x="140" y="280" width="28" height="28"/><use class="ic" href="#i-car" x="232" y="280" width="28" height="28"/><text class="chip" x="292" y="294">기사 2</text>
<circle class="packet" r="5"><animateMotion dur="3s" repeatCount="indefinite" path="M60,130 L200,130 M340,218 L200,218"/></circle>
</svg>
<ol class="steps">
<li>그사이 짝지을 승객과 기사가 모여요</li>
<li>이를 묶음 배차(batched matching)라고 해요</li>
<li>목표는 모두의 평균 대기 시간 줄이기예요</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/us/en/marketplace/matching/">Uber: Marketplace Matching</a> (몇 초인지는 안 나오고 지역마다 다를 수 있어요)</p>
</section>

<section class="slide">
<h3>함께 보면 기다림의 합을 줄일 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="두 방식을 같은 시간 축으로 비교한 막대 그림. 위의 바로 붙이기는 승객 A가 기사 1을 2분, 승객 B가 기사 2를 9분 기다려 합이 11분이다. 아래의 모아 붙이기는 승객 A가 기사 2를 4분, 승객 B가 기사 1을 4분 기다려 합이 8분이다. 시간은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="138" rx="12"/>
<text class="label center" x="200" y="26">바로 붙이기</text>
<text class="chip" x="58" y="60">A·기사 1</text><rect class="box" x="108" y="48" width="56" height="24" rx="4"/><text class="chip" x="136" y="60">2분</text>
<text class="chip" x="58" y="94">B·기사 2</text><rect class="bad" x="108" y="82" width="252" height="24" rx="4"/><text class="chip" x="234" y="94">9분</text>
<text class="alert" x="200" y="126">기다림 합 11분 (예시)</text>
<rect class="line" x="6" y="154" width="388" height="140" rx="12"/>
<text class="label center" x="200" y="174">모아 붙이기</text>
<text class="chip" x="58" y="208">A·기사 2</text><rect class="kafka" x="108" y="196" width="112" height="24" rx="4"/><text class="chip" x="164" y="208">4분</text>
<text class="chip" x="58" y="242">B·기사 1</text><rect class="kafka" x="108" y="230" width="112" height="24" rx="4"/><text class="chip" x="164" y="242">4분</text>
<text class="big" x="200" y="276">기다림 합 8분 (예시)</text>
</svg>
<ol class="steps">
<li>A는 2분 더, B는 5분 덜 기다려요 (예시)</li>
<li>두 사람의 합이 줄면 평균 기다림도 줄어요</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/us/en/marketplace/matching/">Uber: Marketplace Matching</a> · 모으는 몇 초는 뺀 예시예요</p>
</section>

<section class="slide">
<h3>사람이 늘면 짝의 경우가 빠르게 늘어요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="왼쪽 카드는 승객 2명과 기사 2명을 짝짓는 방법이 2가지이고 오른쪽 카드는 승객 3명과 기사 3명을 짝짓는 방법이 6가지라는 그림. 사람 수는 설명용 예시다">
<rect class="line" x="6" y="6" width="190" height="228" rx="12"/>
<text class="label center" x="101" y="30">승객 2 · 기사 2</text>
<use class="ic" href="#i-user-round" x="24" y="52" width="28" height="28"/><use class="ic" href="#i-user-round" x="64" y="52" width="28" height="28"/><use class="ic" href="#i-car" x="24" y="112" width="28" height="28"/><use class="ic" href="#i-car" x="64" y="112" width="28" height="28"/>
<path class="line" d="M38,84 L38,108 M78,84 L78,108"/>
<use class="ic" href="#i-user-round" x="112" y="52" width="28" height="28"/><use class="ic" href="#i-user-round" x="152" y="52" width="28" height="28"/><use class="ic" href="#i-car" x="112" y="112" width="28" height="28"/><use class="ic" href="#i-car" x="152" y="112" width="28" height="28"/>
<path class="line" d="M126,84 L166,108 M166,84 L126,108"/>
<path class="line dash" d="M101,48 L101,144"/>
<text class="chip" x="58" y="158">방법 ①</text><text class="chip" x="146" y="158">방법 ②</text>
<circle class="kafka" cx="101" cy="200" r="28"/><text class="big" x="101" y="200">2가지</text>
<rect class="line" x="204" y="6" width="190" height="228" rx="12"/>
<text class="label center" x="299" y="30">승객 3 · 기사 3</text>
<use class="ic" href="#i-user-round" x="225" y="52" width="32" height="32"/><use class="ic" href="#i-user-round" x="283" y="52" width="32" height="32"/><use class="ic" href="#i-user-round" x="341" y="52" width="32" height="32"/>
<use class="ic" href="#i-car" x="225" y="100" width="32" height="32"/><use class="ic" href="#i-car" x="283" y="100" width="32" height="32"/><use class="ic" href="#i-car" x="341" y="100" width="32" height="32"/>
<circle class="kafka" cx="299" cy="200" r="28"/><text class="big" x="299" y="200">6가지</text>
</svg>
<ol class="steps">
<li>승객과 기사를 한 명씩 잇는 방법을 셌어요</li>
<li>세 명씩이면 3×2×1로 6가지예요</li>
<li>사람이 많으면 눈으로 고르기 어려워요</li>
</ol>
<p class="more">Uber의 계산 방법은 안내에 없어요 · 참고: <a href="https://www.uber.com/us/en/marketplace/matching/">Uber: Marketplace Matching</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">설계: 2015년엔 앞일까지 내다보려 했어요</h2>

<section class="slide">
<h3>2015년 배차 목표는 세 가지였어요</h3>
<svg class="dg" viewBox="0 0 400 190" role="img" aria-label="2015년 발표의 배차 목표 세 가지 그림. 더 달리는 거리 줄이기, 승객 기다림 줄이기, 전체 도착 예상 시간을 가장 낮게 하기">
<rect class="line" x="6" y="6" width="388" height="178" rx="12"/>
<circle class="box" cx="70" cy="68" r="36"/><use class="ic" href="#i-car" x="47" y="45" width="46" height="46"/><text class="big" x="70" y="132">헛주행</text><text class="small" x="70" y="156">줄이기</text>
<circle class="box" cx="200" cy="68" r="36"/><use class="ic" href="#i-clock" x="177" y="45" width="46" height="46"/><text class="big" x="200" y="132">기다림</text><text class="small" x="200" y="156">줄이기</text>
<circle class="kafka" cx="330" cy="68" r="36"/><use class="ic" href="#i-route" x="307" y="45" width="46" height="46"/><text class="big" x="330" y="132">전체 ETA</text><text class="small" x="330" y="156">가장 낮게</text>
</svg>
<ol class="steps">
<li>헛주행은 손님 없이 더 달리는 거리예요</li>
<li>ETA는 도착 예상 시간이에요</li>
<li>전체 ETA는 한 명이 아닌 모두를 본 목표예요</li>
</ol>
<p class="more">참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015, 2차 자료)</a> · 이 발표에는 전체 ETA 계산식과 묶음 배차 설명이 없어요</p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>옛 구조는 기사를 보내면 못 바꿨어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="옛 배차 구조의 그림. 1 배차가 먼 곳의 기사 1을 승객에게 보낸다. 2 그 뒤 승객 가까이에서 기사 2가 앱을 켠다. 3 배차는 결정을 기사 2로 바꾸지 못해 승객은 먼 기사 1을 기다린다. 위치는 설명용 예시다">
<defs><marker id="dm7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<circle class="box" cx="60" cy="56" r="24"/><use class="ic" href="#i-server" x="44" y="40" width="32" height="32"/><text class="chip" x="60" y="96">배차</text>
<path class="line" d="M60,110 L60,180" marker-end="url(#dm7)"/><text class="chip" x="156" y="146">① 배차가 기사 1을 보냄</text>
<circle class="box" cx="60" cy="208" r="24"/><use class="ic" href="#i-car" x="44" y="192" width="32" height="32"/><text class="chip" x="60" y="248">먼 기사 1</text>
<path class="line" d="M90,208 L308,208" marker-end="url(#dm7)"/><text class="chip" x="200" y="230">승객에게 가는 중</text>
<circle class="kafka" cx="340" cy="208" r="26"/><use class="ic" href="#i-user-round" x="323" y="191" width="34" height="34"/><text class="chip" x="340" y="248">승객</text>
<text class="chip" x="316" y="34">② 기사 2가 앱을 켬</text>
<circle class="new" cx="340" cy="82" r="22"/><use class="ic" href="#i-car" x="326" y="68" width="28" height="28"/><text class="chip" x="334" y="124">가까운 기사 2</text>
<path class="line dash" d="M90,60 L224,72"/><text class="alert" x="240" y="74">✕</text>
<text class="alert" x="180" y="100">③ 기사 2로 못 바꿔요</text>
</svg>
<ol class="steps">
<li>옛 구조는 그 순간 빈 차만 보고 골랐어요</li>
<li>보낸 뒤에 더 좋은 기사가 나타나도 그대로였어요</li>
</ol>
<p class="more">참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 먼 기사를 취소하고 다시 보내면 안 되나요?</summary>
<p>A. 발표 정리는 옛 구조에 결정을 바꿀 방법이 없었다고만 말해요. 왜 취소하고 다시 보낼 수 없었는지는 나오지 않아요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>새 설계는 새 정보로 계획을 고치려 했어요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="합승 예시의 두 칸 그림. 위 카드에서 승객 1을 태운 차는 목적지로 곧장 간다. 아래 카드에서는 가는 중에 승객 2의 요청이 들어와 길을 고쳐 승객 2를 태우고 목적지로 간다. 합승과 길 모양은 설명용 예시다">
<defs><marker id="dm8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="108" rx="12"/>
<text class="label center" x="200" y="26">처음 계획 (합승 예시)</text>
<circle class="box" cx="56" cy="66" r="22"/><use class="ic" href="#i-car" x="42" y="52" width="28" height="28"/><text class="chip" x="110" y="102">① 승객 1을 태우고 가요</text>
<path class="line" d="M84,66 L316,66" marker-end="url(#dm8)"/>
<rect class="box" x="322" y="46" width="60" height="40" rx="8"/><text class="chip" x="352" y="66">목적지</text>
<rect class="line" x="6" y="124" width="388" height="160" rx="12"/>
<text class="label center" x="200" y="144">고친 계획</text>
<circle class="box" cx="56" cy="188" r="22"/><use class="ic" href="#i-car" x="42" y="174" width="28" height="28"/><text class="chip" x="296" y="262">② 승객 2가 새로 요청</text>
<path class="line" d="M82,198 L176,238" marker-end="url(#dm8)"/>
<circle class="new" cx="200" cy="244" r="22"/><use class="ic" href="#i-user-round" x="186" y="230" width="28" height="28"/><text class="chip" x="96" y="262">③ 승객 2를 태워요</text>
<path class="line" d="M224,238 L326,206" marker-end="url(#dm8)"/>
<rect class="box" x="322" y="168" width="60" height="40" rx="8"/><text class="chip" x="352" y="188">목적지</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M82,198 L176,238 M224,238 L326,206"/></circle>
</svg>
<ol class="steps">
<li>새 설계는 새 정보가 오면 계획을 고치려 했어요</li>
<li>발표의 예는 가는 도중에 경로 고치기예요</li>
<li>그림은 합승(여럿이 한 차)으로 그린 예시예요</li>
</ol>
<p class="more">참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a> · 보낸 기사를 바꾸는 방법은 발표 정리에 없어요</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 전체 흐름과 조심할 점</h2>

<div class="slide-with-question">
<section class="slide">
<h3>요청 하나는 이런 흐름으로 설계할 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 380" role="img" aria-label="공개 자료를 이어 그린 설계 예시의 순서 그림. 1 승객 앱이 배차에 차를 부른다. 2 배차가 몇 초 동안 요청을 모은다. 3 배차가 위치 서비스에 후보를 묻는다. 4 위치 서비스가 후보와 도착 예상 시간을 답한다. 5 배차가 짝을 정한다. 6 배차가 기사 앱에 운행을 제안한다. 위치 서비스는 도착 예상 시간 계산까지 묶어 그렸다">
<defs><marker id="dm9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="368" rx="12"/>
<circle class="box" cx="50" cy="42" r="20"/><use class="ic" href="#i-user-round" x="37" y="29" width="26" height="26"/><text class="chip" x="50" y="76">승객 앱</text>
<circle class="kafka" cx="150" cy="42" r="20"/><use class="ic" href="#i-server" x="137" y="29" width="26" height="26"/><text class="chip" x="150" y="76">배차</text>
<circle class="box" cx="250" cy="42" r="20"/><use class="ic" href="#i-server" x="237" y="29" width="26" height="26"/><text class="chip" x="250" y="76">위치·ETA</text>
<circle class="box" cx="350" cy="42" r="20"/><use class="ic" href="#i-car" x="337" y="29" width="26" height="26"/><text class="chip" x="350" y="76">기사 앱</text>
<path class="line dash" d="M50,92 L50,362"/>
<path class="line dash" d="M150,92 L150,362"/>
<path class="line dash" d="M250,92 L250,362"/>
<path class="line dash" d="M350,92 L350,362"/>
<text class="chip" x="100" y="108">① 차 호출</text>
<path class="line" d="M50,126 L150,126" marker-end="url(#dm9)"/>
<rect class="new" x="74" y="140" width="152" height="26" rx="6"/><text class="chip" x="150" y="153">② 배차가 몇 초 모음</text>
<text class="chip" x="200" y="188">③ 후보 요청</text>
<path class="line" d="M150,206 L250,206" marker-end="url(#dm9)"/>
<text class="chip" x="200" y="239">④ ETA순 답</text>
<path class="line" d="M250,254 L150,254" marker-end="url(#dm9)"/>
<rect class="kafka" x="74" y="266" width="152" height="26" rx="6"/><text class="chip" x="150" y="279">⑤ 배차가 짝 정함</text>
<text class="chip" x="300" y="318">⑥ 기사에게 제안</text>
<path class="line" d="M150,336 L350,336" marker-end="url(#dm9)"/>
<circle class="packet" r="5"><animateMotion dur="4s" repeatCount="indefinite" path="M50,126 L150,126 L150,206 L250,206 L250,254 L150,254 L150,336 L350,336"/></circle>
</svg>
<ol class="steps">
<li>2편의 흐름에 몇 초 모으기를 끼워 봤어요</li>
<li>확인된 Uber 구조가 아닌 설계 예시예요</li>
</ol>
<p class="more">참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a> · <a href="https://www.uber.com/us/en/marketplace/matching/">Uber: Marketplace Matching</a> · 2편의 기사 서비스는 이 그림에서 뺐어요 · 앱에 바로 전하는 법은 4편에서 다뤄요</p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 2015년 설계와 지금의 묶음 배차는 같은 건가요?</summary>
<p>A. 서로 다른 자료에서 온 설명이에요. 2015년 발표 정리에는 묶음 배차가 나오지 않고, 두 설명이 어떻게 이어지는지는 확인하지 못했어요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>기사가 거절하면 다른 기사에게 넘어가요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="순서 그림. 1 배차가 기사 1에게 운행을 제안한다. 2 기사 1이 거절한다. 3 배차가 기사 2에게 같은 요청을 제안한다">
<defs><marker id="dm10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<circle class="kafka" cx="60" cy="46" r="20"/><use class="ic" href="#i-server" x="47" y="33" width="26" height="26"/><text class="chip" x="60" y="82">배차</text>
<circle class="bad" cx="200" cy="46" r="20"/><use class="ic" href="#i-car" x="187" y="33" width="26" height="26"/><text class="chip" x="200" y="82">기사 1</text>
<circle class="new" cx="340" cy="46" r="20"/><use class="ic" href="#i-car" x="327" y="33" width="26" height="26"/><text class="chip" x="340" y="82">기사 2</text>
<path class="line dash" d="M60,98 L60,252"/>
<path class="line dash" d="M200,98 L200,252"/>
<path class="line dash" d="M340,98 L340,252"/>
<text class="chip" x="130" y="116">① 운행 제안</text>
<path class="line" d="M60,134 L200,134" marker-end="url(#dm10)"/>
<text class="alert" x="130" y="168">② 기사 1이 거절</text>
<path class="line" d="M200,186 L60,186" marker-end="url(#dm10)"/>
<text class="chip" x="270" y="216">③ 기사 2에게 제안</text>
<path class="line" d="M60,234 L340,234" marker-end="url(#dm10)"/>
<circle class="packet" r="5"><animateMotion dur="3s" repeatCount="indefinite" path="M60,134 L200,134 L200,186 L60,186 L60,234 L340,234"/></circle>
</svg>
<ol class="steps">
<li>짝을 정해도 기사가 받아야 운행이 시작돼요</li>
<li>거절한 요청은 다른 기사에게 넘어가요</li>
</ol>
<p class="more">참고: <a href="https://help.uber.com/driving-and-delivering/article/getting-a-trip-request?nodeId=e7228ac8-7c7f-4ad6-b120-086d39f2c94c">Uber Help: 운행 요청 받기</a> · <a href="https://www.uber.com/gb/en/drive/basics/how-to-take-trips/">Uber 영국: 장거리 요청 거절</a> (지역마다 다를 수 있어요)</p>
</section>

<section class="slide">
<h3>비슷한 때 요청이 몰리면 모을 만해요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="설계 판단 그림. 왼쪽 모을 만해요 카드에는 승객 셋과 기사 셋이 있고 승객이 몇 초 기다릴 수 있다. 오른쪽 효과가 작아요 카드에는 승객 하나와 기사 하나뿐이거나 당장 답해야 한다">
<rect class="line" x="6" y="6" width="190" height="258" rx="12"/>
<circle class="kafka" cx="101" cy="36" r="18"/><use class="ic" href="#i-check" x="90" y="25" width="22" height="22"/>
<text class="label center" x="101" y="72">모을 만해요</text>
<use class="ic" href="#i-user-round" x="43" y="90" width="32" height="32"/><use class="ic" href="#i-car" x="43" y="132" width="32" height="32"/><use class="ic" href="#i-user-round" x="85" y="90" width="32" height="32"/><use class="ic" href="#i-car" x="85" y="132" width="32" height="32"/><use class="ic" href="#i-user-round" x="127" y="90" width="32" height="32"/><use class="ic" href="#i-car" x="127" y="132" width="32" height="32"/>
<rect class="box" x="20" y="178" width="162" height="32" rx="8"/><text class="chip" x="101" y="194">고를 짝이 여럿</text>
<rect class="box" x="20" y="218" width="162" height="32" rx="8"/><text class="chip" x="101" y="234">승객이 몇 초 기다림</text>
<rect class="line" x="204" y="6" width="190" height="258" rx="12"/>
<circle class="bad" cx="299" cy="36" r="18"/><use class="ic" href="#i-x" x="288" y="25" width="22" height="22"/>
<text class="label center" x="299" y="72">효과가 작아요</text>
<use class="ic" href="#i-user-round" x="283" y="90" width="32" height="32"/><use class="ic" href="#i-car" x="283" y="132" width="32" height="32"/>
<rect class="box" x="218" y="178" width="162" height="32" rx="8"/><text class="chip" x="299" y="194">고를 짝이 하나</text>
<rect class="box" x="218" y="218" width="162" height="32" rx="8"/><text class="chip" x="299" y="234">당장 답해야 함</text>
</svg>
<ol class="steps">
<li>고를 짝이 여럿이어야 모은 보람이 생겨요</li>
<li>Uber 기준이 아닌 일반적인 설계 판단이에요</li>
</ol>
</section>

<section class="slide">
<h3>모아 짝지어도 대가는 남아요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="대가 세 가지를 위에서 아래로 그린 그림. 첫째, 모든 요청은 짝이 정해지기 전에 몇 초 기다린다. 둘째, 전체를 위해 승객 A처럼 누군가는 2분 대신 4분 걸리는 기사를 받는다. 셋째, 기사가 거절하면 짝을 다시 찾아야 한다. 시간은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="96" rx="12"/>
<circle class="box" cx="60" cy="54" r="26"/><use class="ic" href="#i-clock" x="43" y="37" width="34" height="34"/>
<text class="big" x="240" y="40">모으는 시간</text><text class="chip" x="240" y="72">짝이 정해지기 전에 기다려요</text>
<rect class="line" x="6" y="112" width="388" height="96" rx="12"/>
<circle class="bad" cx="60" cy="160" r="26"/><use class="ic" href="#i-user-round" x="43" y="143" width="34" height="34"/>
<text class="big" x="240" y="146">개인의 손해</text><text class="chip" x="240" y="178">A는 2분 대신 4분 (예시)</text>
<rect class="line" x="6" y="218" width="388" height="96" rx="12"/>
<circle class="bad" cx="60" cy="266" r="26"/><use class="ic" href="#i-x" x="43" y="249" width="34" height="34"/>
<text class="big" x="240" y="252">기사 거절</text><text class="chip" x="240" y="284">다른 기사를 다시 찾아요</text>
</svg>
<ol class="steps">
<li>오래 모을수록 승객이 더 기다려요</li>
<li>전체가 좋아져도 한 사람은 손해일 수 있어요</li>
<li>기사가 거절하면 다른 기사를 또 찾아야 해요</li>
</ol>
<p class="more">한 기사에게 두 운행이 겹치지 않게 지키는 법은 <a href="{{ '/2026/12/03/uber-trip-state/' | relative_url }}">5편</a>에서 다뤄요</p>
</section>
</div>

</div>
