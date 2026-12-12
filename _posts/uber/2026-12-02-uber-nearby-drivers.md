---
layout: post
title: "Uber는 승객 근처의 기사를 어떻게 빨리 찾을까?"
description: "그림으로 보는 Uber 아키텍처: 승객 근처를 원으로 잡고 S2 칸으로 덮어 담당에게만 묻는 방법, 네모 칸과 육각 칸(H3)의 차이, 도착 예상 시간(ETA) 정렬, 느린 답 대책을 2015년 발표 기준으로 설명합니다."
date: 2026-12-02 23:04:00 +0900
series: uber
episode: 2
summary: "Uber는 승객 둘레의 원을 덮는 칸을 골라 그 칸의 담당에게만 묻고 후보를 도착 예상 시간으로 줄 세웠어요. 2015년에 발표한 구조예요."
youtube: FMPGYaEWmck
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-car" viewBox="0 0 24 24"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">요구: 승객 근처의 기사를 찾아요</h2>

<section class="slide">
<h3>차를 부르면 근처 기사부터 찾아요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="가운데 승객 둘레에 원이 있고 기사 1과 기사 2는 원 안에, 기사 3은 원 밖 먼 곳에 있는 그림. 위치는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<circle class="line dash" cx="160" cy="120" r="100" fill="none"/>
<circle class="kafka" cx="160" cy="110" r="28"/><use class="ic" href="#i-user-round" x="142" y="92" width="36" height="36"/><text class="big" x="160" y="158">승객</text><text class="chip" x="160" y="58">차를 불러요</text>
<circle class="box" cx="100" cy="76" r="20"/><use class="ic" href="#i-car" x="87" y="63" width="26" height="26"/><text class="chip" x="100" y="110">기사 1</text>
<circle class="box" cx="224" cy="130" r="20"/><use class="ic" href="#i-car" x="211" y="117" width="26" height="26"/><text class="chip" x="224" y="164">기사 2</text>
<circle class="box" cx="344" cy="52" r="20"/><use class="ic" href="#i-car" x="331" y="39" width="26" height="26"/><text class="chip" x="344" y="88">기사 3</text>
<text class="small" x="330" y="112">원 밖</text>
</svg>
<ol class="steps">
<li>승객 앱이 차를 부르면 후보가 필요해요</li>
<li>후보는 승객 가까이에 있는 기사예요</li>
<li>기사가 아주 많아도 빨리 찾아야 해요</li>
</ol>
<p class="more">기사 위치를 받는 방법은 <a href="{{ '/2026/12/02/uber-location-ingest/' | relative_url }}">1편</a>에서 봐요 · 참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015, 2차 자료)</a></p>
</section>

<section class="slide">
<h3>운행 중인 기사가 더 빨리 올 수도 있어요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="두 기사를 비교한 그림. 위 카드의 빈 기사는 멀리 있어 승객에게 오는 데 8분이 걸린다. 아래 카드의 손님을 태운 차는 가까운 곳에서 손님을 내려주고 승객에게 오는 데 모두 합쳐 3분이 걸린다. 시간은 설명용 예시다">
<defs><marker id="un2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="120" rx="12"/>
<text class="label center" x="200" y="28">빈 기사</text>
<circle class="box" cx="52" cy="72" r="22"/><use class="ic" href="#i-car" x="38" y="58" width="28" height="28"/>
<path class="line" d="M80,72 L316,72" marker-end="url(#un2)"/>
<text class="chip" x="198" y="94">8분 (예시)</text>
<circle class="kafka" cx="348" cy="72" r="22"/><use class="ic" href="#i-user-round" x="334" y="58" width="28" height="28"/>
<rect class="line" x="6" y="136" width="388" height="118" rx="12"/>
<text class="label center" x="200" y="158">운행 중인 기사</text>
<circle class="box" cx="60" cy="202" r="22"/><use class="ic" href="#i-car" x="46" y="188" width="28" height="28"/><text class="chip" x="60" y="238">손님 태운 차</text>
<path class="line" d="M88,202 L164,202" marker-end="url(#un2)"/>
<rect class="box" x="170" y="188" width="64" height="28" rx="6"/><text class="chip" x="202" y="202">손님 내림</text>
<path class="line" d="M238,202 L320,202" marker-end="url(#un2)"/>
<text class="chip" x="202" y="238">모두 합쳐 3분 (예시)</text>
<circle class="kafka" cx="348" cy="202" r="22"/><use class="ic" href="#i-user-round" x="334" y="188" width="28" height="28"/>
</svg>
<ol class="steps">
<li>발표 전 옛 구조는 빈 기사만 찾았어요</li>
<li>발표한 새 구조는 운행 중인 기사도 봐요</li>
<li>그러려면 그 기사가 갈 길도 알아야 해요</li>
</ol>
<p class="more">참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">설계: 원에 걸친 칸만 물어요</h2>

<section class="slide">
<h3>승객 둘레의 원을 칸으로 덮어요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="칸 1부터 칸 6까지의 지도에서 승객을 가운데 둔 원이 칸 1, 칸 2, 칸 4, 칸 5에 걸쳐 그 네 칸이 색칠된 그림. 칸 3과 칸 6은 고르지 않는다. 칸 1의 한 기사는 색칠한 칸 안에 있지만 원 밖이다. 모양과 번호는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="248" rx="12"/>
<rect class="kafka" x="38" y="26" width="108" height="90"/><rect class="kafka" x="146" y="26" width="108" height="90"/><rect class="box" x="254" y="26" width="108" height="90"/>
<rect class="kafka" x="38" y="116" width="108" height="90"/><rect class="kafka" x="146" y="116" width="108" height="90"/><rect class="box" x="254" y="116" width="108" height="90"/>
<circle class="line dash" cx="150" cy="116" r="70" fill="none"/>
<text class="chip" x="62" y="42">칸 1</text><text class="chip" x="230" y="42">칸 2</text><text class="chip" x="338" y="42">칸 3</text>
<text class="chip" x="62" y="192">칸 4</text><text class="small" x="60" y="108">원 밖</text><text class="chip" x="230" y="192">칸 5</text><text class="chip" x="338" y="192">칸 6</text>
<circle class="box" cx="150" cy="116" r="20"/><use class="ic" href="#i-user-round" x="137" y="103" width="26" height="26"/><text class="chip" x="120" y="150">승객</text>
<use class="ic" href="#i-car" x="46" y="70" width="30" height="30"/>
<use class="ic" href="#i-car" x="170" y="150" width="30" height="30"/>
<use class="ic" href="#i-car" x="292" y="66" width="30" height="30"/>
<text class="small" x="200" y="232">색칠한 칸이 원을 덮는 칸</text>
</svg>
<ol class="steps">
<li>위치를 맡는 위치 서비스가 원을 잡아요</li>
<li>1편의 S2 도구로 원을 덮는 칸을 구해요</li>
<li>칸으로 먼저 좁혀 먼 기사는 안 살펴요</li>
</ol>
<p class="more">참고: <a href="https://s2geometry.io/devguide/examples/coverings">S2: Cell Coverings</a> · <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>

<section class="slide">
<h3>고른 칸의 담당에게만 물어요</h3>
<svg class="dg" viewBox="0 0 400 402" role="img" aria-label="두 방식을 비교한 그림. 위 카드는 비교를 위한 설계로 위치 서비스가 담당 A, B, C 모두에게 묻는다. 담당 C는 원과 먼 칸 3과 6만 맡아 헛일을 한다. 아래 카드는 위치 서비스가 원을 덮는 칸 1, 2, 4, 5를 맡은 담당 A와 B에게만 묻고 담당 C와는 평소 연결만 있다. 담당과 칸의 짝은 설명용 예시다">
<defs><marker id="un5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="190" rx="12"/>
<text class="label center" x="200" y="26">비교: 모두에게 묻기</text>
<circle class="box" cx="200" cy="62" r="22"/><use class="ic" href="#i-server" x="186" y="48" width="28" height="28"/><text class="chip" x="282" y="62">위치 서비스</text>
<path class="line" d="M180,78 L92,124" marker-end="url(#un5)"/>
<path class="line" d="M200,86 L200,122" marker-end="url(#un5)"/>
<path class="line" d="M220,78 L308,124" marker-end="url(#un5)"/>
<text class="chip" x="82" y="82">기사 있어?</text><text class="chip" x="318" y="86">기사 있어?</text><text class="alert" x="364" y="144">헛일</text>
<circle class="new" cx="76" cy="144" r="20"/><use class="ic" href="#i-server" x="63" y="131" width="26" height="26"/><text class="chip" x="76" y="179">담당 A · 칸 1·4</text>
<circle class="new" cx="200" cy="144" r="20"/><use class="ic" href="#i-server" x="187" y="131" width="26" height="26"/><text class="chip" x="200" y="179">담당 B · 칸 2·5</text>
<circle class="new" cx="324" cy="144" r="20"/><use class="ic" href="#i-server" x="311" y="131" width="26" height="26"/><text class="chip" x="324" y="179">담당 C · 칸 3·6</text>
<rect class="line" x="6" y="206" width="388" height="190" rx="12"/>
<text class="label center" x="200" y="226">고른 칸만 묻기</text>
<circle class="box" cx="200" cy="262" r="22"/><use class="ic" href="#i-server" x="186" y="248" width="28" height="28"/><text class="chip" x="282" y="262">위치 서비스</text>
<path class="line" d="M180,278 L92,324" marker-end="url(#un5)"/>
<path class="line" d="M200,286 L200,322" marker-end="url(#un5)"/>
<path class="line dash" d="M220,278 L308,324"/>
<text class="chip" x="82" y="282">기사 있어?</text><text class="chip" x="318" y="286">묻지 않음</text>
<circle class="new" cx="76" cy="344" r="20"/><use class="ic" href="#i-server" x="63" y="331" width="26" height="26"/><text class="chip" x="76" y="379">담당 A · 칸 1·4</text>
<circle class="new" cx="200" cy="344" r="20"/><use class="ic" href="#i-server" x="187" y="331" width="26" height="26"/><text class="chip" x="200" y="379">담당 B · 칸 2·5</text>
<circle class="box" cx="324" cy="344" r="20"/><use class="ic" href="#i-server" x="311" y="331" width="26" height="26"/><text class="chip" x="324" y="379">담당 C · 칸 3·6</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M180,278 L92,324"/></circle>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M200,286 L200,322"/></circle>
</svg>
<ol class="steps">
<li>다 물으면 먼 칸의 담당까지 일해요</li>
<li>위치 서비스는 원을 덮는 칸만 물어요</li>
<li>담당은 맡은 칸의 기사 정보를 돌려줘요</li>
</ol>
<p class="more">칸으로 담당을 정하는 법은 <a href="{{ '/2026/12/02/uber-location-ingest/' | relative_url }}">1편</a>에서 봐요 · 참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>

<section class="slide">
<h3>육각 칸은 이웃까지 거리가 모두 같아요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="두 칸 모양을 비교한 그림. 왼쪽 네모 칸은 가운데 칸에서 옆 이웃까지는 가깝고 대각선 이웃까지는 멀어 거리가 두 가지다. 오른쪽 육각 칸은 가운데 칸에서 여섯 이웃까지 거리가 모두 같다">
<rect class="line" x="6" y="6" width="190" height="248" rx="12"/>
<text class="label center" x="101" y="28">네모 칸</text>
<rect class="box" x="26" y="45" width="50" height="50"/><rect class="box" x="76" y="45" width="50" height="50"/><rect class="box" x="126" y="45" width="50" height="50"/>
<rect class="box" x="26" y="95" width="50" height="50"/><rect class="kafka" x="76" y="95" width="50" height="50"/><rect class="box" x="126" y="95" width="50" height="50"/>
<rect class="box" x="26" y="145" width="50" height="50"/><rect class="box" x="76" y="145" width="50" height="50"/><rect class="box" x="126" y="145" width="50" height="50"/>
<path class="line" d="M101,120 L151,120 M101,120 L51,120 M101,120 L101,70 M101,120 L101,170"/>
<path class="line dash" d="M101,120 L151,70 M101,120 L51,70 M101,120 L151,170 M101,120 L51,170"/>
<text class="big" x="101" y="218">거리 두 가지</text><text class="small" x="101" y="240">점선이 더 멀어요</text>
<rect class="line" x="204" y="6" width="190" height="248" rx="12"/>
<text class="label center" x="299" y="28">육각 칸</text>
<path class="kafka" d="M299,90 L325,105 L325,135 L299,150 L273,135 L273,105 Z"/>
<path class="box" d="M351,90 L377,105 L377,135 L351,150 L325,135 L325,105 Z"/>
<path class="box" d="M247,90 L273,105 L273,135 L247,150 L221,135 L221,105 Z"/>
<path class="box" d="M325,45 L351,60 L351,90 L325,105 L299,90 L299,60 Z"/>
<path class="box" d="M273,45 L299,60 L299,90 L273,105 L247,90 L247,60 Z"/>
<path class="box" d="M325,135 L351,150 L351,180 L325,195 L299,180 L299,150 Z"/>
<path class="box" d="M273,135 L299,150 L299,180 L273,195 L247,180 L247,150 Z"/>
<path class="line" d="M299,120 L351,120 M299,120 L247,120 M299,120 L325,75 M299,120 L273,75 M299,120 L325,165 M299,120 L273,165"/>
<text class="big" x="299" y="218">거리 한 가지</text><text class="small" x="299" y="240">여섯 선이 같아요</text>
</svg>
<ol class="steps">
<li>육각 칸을 한 바퀴씩 넓히면 원과 닮아요</li>
<li>Uber는 2018년에 육각 격자 H3를 소개했어요</li>
<li>그 글에 S2를 바꿨다는 말은 없어요</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/blog/h3/">Uber: H3 (2018)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">다듬기: 후보를 고르고 서버의 느림을 줄여요</h2>

<section class="slide">
<h3>조건에 맞는 기사만 먼저 골라요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="승객이 큰 차를 부른 그림. 근처의 기사 1은 큰 차라 후보에 남고 기사 2는 작은 차라 빠지고 기사 3은 큰 차라 후보에 남는다. 조건은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<circle class="box" cx="60" cy="46" r="22"/><use class="ic" href="#i-server" x="46" y="32" width="28" height="28"/><text class="big" x="222" y="36">위치 서비스</text><text class="chip" x="222" y="64">요청 조건: 큰 차 (예시)</text>
<rect class="kafka" x="24" y="88" width="108" height="140" rx="12"/>
<use class="ic" href="#i-car" x="52" y="100" width="52" height="52"/><text class="chip" x="78" y="170">기사 1 · 큰 차</text><text class="big" x="78" y="204">후보</text>
<rect class="bad" x="146" y="88" width="108" height="140" rx="12"/>
<use class="ic" href="#i-car" x="184" y="110" width="32" height="32"/><text class="chip" x="200" y="170">기사 2 · 작은 차</text><text class="big" x="200" y="204">제외</text>
<rect class="kafka" x="268" y="88" width="108" height="140" rx="12"/>
<use class="ic" href="#i-car" x="296" y="100" width="52" height="52"/><text class="chip" x="322" y="170">기사 3 · 큰 차</text><text class="big" x="322" y="204">후보</text>
</svg>
<ol class="steps">
<li>위치 서비스가 조건 안 맞는 기사를 빼요</li>
<li>남은 후보의 순서는 그다음에 정해요</li>
</ol>
<p class="more">참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>

<section class="slide">
<h3>후보는 도착 예상 시간으로 줄 세워요</h3>
<svg class="dg" viewBox="0 0 400 310" role="img" aria-label="강이 있는 지도 그림. 기사 1은 강 건너 바로 위에 있어 지도에서는 가깝지만 다리로 돌아와야 해서 9분이 걸린다. 기사 2는 지도에서 더 멀지만 같은 쪽 길로 바로 와서 4분이 걸린다. 지도와 시간은 설명용 예시다">
<defs><marker id="un7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="298" rx="12"/>
<rect class="box" x="20" y="112" width="300" height="40" rx="6"/><text class="chip" x="150" y="132">강</text>
<rect class="line" x="326" y="112" width="46" height="40" rx="4"/><text class="chip" x="296" y="132">다리 →</text>
<circle class="box" cx="80" cy="60" r="22"/><use class="ic" href="#i-car" x="66" y="46" width="28" height="28"/><text class="chip" x="150" y="40">기사 1 · 9분 (예시)</text>
<circle class="kafka" cx="80" cy="204" r="22"/><use class="ic" href="#i-user-round" x="66" y="190" width="28" height="28"/><text class="chip" x="80" y="244">승객</text>
<circle class="box" cx="290" cy="204" r="22"/><use class="ic" href="#i-car" x="276" y="190" width="28" height="28"/><text class="chip" x="290" y="244">기사 2 · 4분 (예시)</text>
<path class="line" d="M104,68 L349,92 L349,166 L108,196" marker-end="url(#un7)"/>
<path class="line" d="M266,212 L108,212" marker-end="url(#un7)"/>
<text class="big" x="200" y="280">순서: ① 기사 2 ② 기사 1</text>
</svg>
<ol class="steps">
<li>도착 예상 시간(ETA)은 도로로 따져요</li>
<li>후보는 ETA를 계산하는 곳으로 가요</li>
<li>빨리 올 수 있는 후보가 앞에 서요</li>
</ol>
<p class="more">누구에게 호출할지는 <a href="{{ '/2026/12/03/uber-dispatch-matching/' | relative_url }}">3편</a>에서 봐요 · 참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>

<section class="slide">
<h3>담당 서버 하나가 느리면 다 기다려요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="시간 막대 그림. 위치 서비스가 담당 서버 A와 B에게 근처 기사 목록을 동시에 묻는다. 담당 A는 빨리 답하지만 담당 B의 답이 늦어 두 답을 모두 모으는 때도 늦어진다. 시간은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<text class="chip" x="150" y="32">위치 서비스가 기사 목록을 물음</text><text class="small" x="350" y="32">시간 →</text>
<text class="chip" x="58" y="72">담당 A</text>
<text class="chip" x="58" y="122">담당 B</text>
<rect class="new" x="106" y="60" width="54" height="24" rx="4"/><text class="chip" x="200" y="72">A가 빨리 답함</text>
<rect class="bad blink" x="106" y="110" width="240" height="24" rx="4"/><text class="chip" x="226" y="122">B의 답이 늦음</text>
<path class="line dash" d="M346,50 L346,160"/>
<text class="alert" x="286" y="182">이때야 답이 다 모여요</text>
</svg>
<ol class="steps">
<li>이번엔 기사가 아니라 담당 서버의 답이 늦어요</li>
<li>답을 다 모으려면 느린 담당 서버를 기다려요</li>
<li>많이 나눠 물을수록 느린 답을 만나기 쉬워요</li>
</ol>
<p class="more">기사가 호출을 받아 주는 일은 <a href="{{ '/2026/12/03/uber-dispatch-matching/' | relative_url }}">3편</a>에서 봐요 · 참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>

<section class="slide">
<h3>backup request는 같은 칸을 한 번 더 물어요</h3>
<svg class="dg" viewBox="0 0 400 412" role="img" aria-label="순서 그림. 담당 A는 칸 1과 4를, 담당 B와 B 복사본은 둘 다 칸 2와 5를 들고 있다. 1 위치 서비스가 A에게 묻는다. 2 B에게도 묻는다. 3 잠시 뒤 B 복사본에도 같은 질문을 한다. 4 B가 먼저 끝내고 복사본의 일을 취소한다. 5 A가 답한다. 6 B가 답한다">
<defs><marker id="un9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="400" rx="12"/>
<circle class="box" cx="48" cy="40" r="20"/><use class="ic" href="#i-server" x="35" y="27" width="26" height="26"/><text class="chip" x="48" y="76">위치 서비스</text>
<path class="line dash" d="M48,108 L48,396"/>
<circle class="box" cx="152" cy="40" r="20"/><use class="ic" href="#i-server" x="139" y="27" width="26" height="26"/><text class="chip" x="152" y="76">담당 A</text><text class="small" x="152" y="94">칸 1·4</text>
<path class="line dash" d="M152,108 L152,396"/>
<circle class="kafka" cx="260" cy="40" r="20"/><use class="ic" href="#i-server" x="247" y="27" width="26" height="26"/><text class="chip" x="260" y="76">담당 B</text><text class="small" x="260" y="94">칸 2·5</text>
<path class="line dash" d="M260,108 L260,396"/>
<circle class="kafka" cx="356" cy="40" r="20"/><use class="ic" href="#i-server" x="343" y="27" width="26" height="26"/><text class="chip" x="356" y="76">B 복사본</text><text class="small" x="356" y="94">칸 2·5</text>
<path class="line dash" d="M356,108 L356,396"/>
<text class="chip" x="100" y="124">① A에게 물음</text>
<path class="line" d="M48,140 L152,140" marker-end="url(#un9)"/>
<text class="chip" x="206" y="168">② B에게도 물음</text>
<path class="line" d="M48,184 L260,184" marker-end="url(#un9)"/>
<text class="chip" x="308" y="206">③ 잠시 뒤</text><text class="chip" x="308" y="224">복사본에 물음</text>
<path class="line" d="M48,240 L356,240" marker-end="url(#un9)"/>
<text class="chip" x="308" y="264">④ B가 끝내고</text><text class="alert" x="308" y="282">복사본 일 취소</text>
<path class="line" d="M260,298 L356,298" marker-end="url(#un9)"/>
<text class="chip" x="100" y="324">⑤ A가 답함</text>
<path class="line" d="M152,340 L48,340" marker-end="url(#un9)"/>
<text class="chip" x="206" y="364">⑥ B가 답함</text>
<path class="line" d="M260,380 L48,380" marker-end="url(#un9)"/>
<circle class="packet" r="5"><animateMotion dur="4s" repeatCount="indefinite" path="M48,140 L152,140 M48,184 L260,184 M48,240 L356,240 M260,298 L356,298 M152,340 L48,340 M260,380 L48,380"/></circle>
</svg>
<ol class="steps">
<li>B 복사본은 B와 같은 칸의 기사를 들고 있어요</li>
<li>B와 복사본 중 먼저 끝낸 쪽이 남은 일을 취소해요</li>
<li>A의 칸은 A만 알아서 A의 답은 기다려요</li>
</ol>
<p class="more">발표는 여러 서버에 나눠 묻는 시스템의 느림 대책으로 소개했어요 · 참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정리: 전체 흐름과 대가</h2>

<section class="slide">
<h3>요청부터 ETA 순서까지 이렇게 흘러요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="순서 그림. 1 배차 서비스 DISCO가 위치 서비스에 근처 기사를 요청한다. 2 위치 서비스가 원을 덮는 칸의 담당에게 묻고 조건으로 거른다. 3 후보와 조건이 ETA 계산으로 간다. 4 ETA 계산 쪽에서 도착 예상 시간으로 줄 세운다. 5 정렬한 후보가 기사 서비스로 간다">
<defs><marker id="un10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="318" rx="12"/>
<circle class="kafka" cx="50" cy="42" r="20"/><use class="ic" href="#i-server" x="37" y="29" width="26" height="26"/><text class="chip" x="50" y="76">배차 DISCO</text>
<path class="line dash" d="M50,92 L50,312"/>
<circle class="box" cx="150" cy="42" r="20"/><use class="ic" href="#i-server" x="137" y="29" width="26" height="26"/><text class="chip" x="150" y="76">위치 서비스</text>
<path class="line dash" d="M150,92 L150,312"/>
<circle class="box" cx="250" cy="42" r="20"/><use class="ic" href="#i-server" x="237" y="29" width="26" height="26"/><text class="chip" x="250" y="76">ETA 계산</text>
<path class="line dash" d="M250,92 L250,312"/>
<circle class="box" cx="350" cy="42" r="20"/><use class="ic" href="#i-server" x="337" y="29" width="26" height="26"/><text class="chip" x="350" y="76">기사 서비스</text>
<path class="line dash" d="M350,92 L350,312"/>
<text class="chip" x="100" y="108">① 근처 요청</text>
<path class="line" d="M50,126 L150,126" marker-end="url(#un10)"/>
<rect class="kafka" x="74" y="142" width="152" height="28" rx="6"/><text class="chip" x="150" y="156">② 담당에게 묻고 거름</text>
<text class="chip" x="200" y="190">③ 후보</text>
<path class="line" d="M150,208 L250,208" marker-end="url(#un10)"/>
<rect class="kafka" x="184" y="224" width="132" height="28" rx="6"/><text class="chip" x="250" y="238">④ ETA로 줄 세움</text>
<text class="chip" x="300" y="274">⑤ 순서</text>
<path class="line" d="M250,292 L350,292" marker-end="url(#un10)"/>
<circle class="packet" r="5"><animateMotion dur="4s" repeatCount="indefinite" path="M50,126 L150,126 L150,208 L250,208 L250,292 L350,292"/></circle>
</svg>
<ol class="steps">
<li>DISCO는 승객과 기사를 짝짓는 서비스예요</li>
<li>기사 서비스가 받아 기사에게 호출을 제안해요</li>
</ol>
<p class="more">배차는 <a href="{{ '/2026/12/03/uber-dispatch-matching/' | relative_url }}">3편</a>에서 봐요 · 참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>

<section class="slide">
<h3>빨리 찾는 방법에도 대가가 있어요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="대가 세 가지를 위에서 아래로 그린 그림. 첫째, 위치 서비스가 고른 칸에는 원 밖의 기사도 섞인다. 둘째, 여러 담당 중 하나가 늦으면 전체 답이 늦어진다. 셋째, 같은 요청을 두 곳에 보내면 남은 쪽을 취소하는 장치가 필요하다">
<rect class="line" x="6" y="6" width="388" height="96" rx="12"/>
<rect class="kafka" x="24" y="18" width="72" height="72"/><circle class="line dash" cx="60" cy="54" r="28" fill="none"/><use class="ic" href="#i-car" x="24" y="19" width="16" height="16"/>
<text class="big" x="240" y="42">칸이 원보다 넓어요</text><text class="chip" x="240" y="72">원 밖 기사도 같이 와요</text>
<rect class="line" x="6" y="112" width="388" height="96" rx="12"/>
<circle class="new" cx="38" cy="160" r="18"/><use class="ic" href="#i-server" x="26" y="148" width="24" height="24"/>
<circle class="bad" cx="82" cy="160" r="18"/><use class="ic" href="#i-server" x="70" y="148" width="24" height="24"/>
<text class="big" x="240" y="146">나눠 묻기</text><text class="chip" x="240" y="176">느린 한 곳이 전체를 늦춰요</text>
<rect class="line" x="6" y="218" width="388" height="96" rx="12"/>
<circle class="new" cx="38" cy="266" r="18"/><use class="ic" href="#i-server" x="26" y="254" width="24" height="24"/>
<circle class="box" cx="82" cy="266" r="18"/><use class="ic" href="#i-server" x="70" y="254" width="24" height="24"/>
<text class="alert" x="82" y="298">✕ 취소</text>
<text class="big" x="240" y="252">두 곳에 보내기</text><text class="chip" x="240" y="282">남은 일을 취소해야 해요</text>
</svg>
<p class="more">칸 크기의 대가는 <a href="{{ '/2026/12/02/uber-location-ingest/' | relative_url }}">1편</a>에서 봐요 · 참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>
</div>

</div>
