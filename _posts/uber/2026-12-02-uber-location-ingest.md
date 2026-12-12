---
layout: post
title: "Uber는 수많은 기사의 위치를 어떻게 받아 둘까?"
description: "그림으로 보는 Uber 아키텍처: 4초마다 오는 기사 위치, 초당 100만 쓰기 목표, 도시별 분할의 어려움, S2 칸과 담당 나누기, Ringpop, 복사본, 칸 크기의 대가를 2015년 발표 기준으로 설명합니다."
date: 2026-12-02 22:55:00 +0900
series: uber
episode: 1
summary: "Uber는 지구를 작은 칸으로 나누고 칸 번호로 담당을 정해 기사 위치를 나눠 받았어요. 2015년에 발표한 구조예요."
youtube: VpljoKiJvbM
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></symbol>
<symbol id="i-car" viewBox="0 0 24 24"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">요구: 기사 위치를 계속 받아요</h2>

<section class="slide">
<h3>기사 앱은 4초마다 위치를 보내요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="기사 1, 기사 2, 기사 3의 앱과 그 밖의 많은 기사 앱이 각자 4초마다 자기 위치를 Uber 서버로 보내는 그림">
<defs><marker id="ub1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="228" rx="12"/>
<circle class="box" cx="48" cy="44" r="20"/><use class="ic" href="#i-car" x="35" y="31" width="26" height="26"/><text class="chip" x="110" y="30">기사 1</text>
<circle class="box" cx="48" cy="104" r="20"/><use class="ic" href="#i-car" x="35" y="91" width="26" height="26"/><text class="chip" x="110" y="90">기사 2</text>
<circle class="box" cx="48" cy="164" r="20"/><use class="ic" href="#i-car" x="35" y="151" width="26" height="26"/><text class="chip" x="110" y="184">기사 3</text>
<text class="big" x="48" y="210">⋮</text>
<path class="line" d="M72,48 L286,92" marker-end="url(#ub1)"/>
<path class="line" d="M72,104 L286,104" marker-end="url(#ub1)"/>
<path class="line" d="M72,160 L286,118" marker-end="url(#ub1)"/>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M72,104 L286,104"/></circle>
<text class="chip" x="196" y="54">내 위치</text>
<circle class="kafka" cx="332" cy="104" r="40"/><use class="ic" href="#i-server" x="308" y="80" width="48" height="48"/>
<text class="big" x="332" y="170">Uber 서버</text>
</svg>
<ol class="steps">
<li>Uber가 가까운 기사를 찾으려면 위치가 필요해요</li>
<li>기사는 움직여서 위치를 계속 새로 보내요</li>
</ol>
<p class="more">2015년 발표 기준이라 지금은 다를 수 있어요 · 참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2차 자료)</a></p>
</section>

<section class="slide">
<h3>목표는 위치를 초당 100만 번 받기였어요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="왼쪽 카드는 기사 약 400만 명이 각자 4초에 한 번 위치를 보내는 계산 예시이고 오른쪽 카드는 서버가 1초에 100만 번의 위치 쓰기를 받는다는 2015년 설계 목표다. 기사 수는 설명용 예시다">
<rect class="line" x="6" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="101" y="32">400만 명 (예시)</text>
<circle class="box" cx="101" cy="94" r="34"/><use class="ic" href="#i-car" x="79" y="72" width="44" height="44"/>
<text class="big" x="101" y="162">4초에 1번씩</text>
<rect class="line" x="204" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="299" y="32">서버 전체</text>
<circle class="kafka" cx="299" cy="94" r="34"/><use class="ic" href="#i-server" x="277" y="72" width="44" height="44"/>
<text class="big" x="299" y="162">초당 100만 번</text>
<text class="small" x="299" y="192">2015년 설계 목표</text>
</svg>
<ol class="steps">
<li>400만 명이 4초마다 보내면 초당 100만 번 (예시)</li>
<li>새 위치를 받아 적는 일을 쓰기라고 해요</li>
</ol>
<p class="more">참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>

<section class="slide">
<h3>읽기는 더 많이 받는 게 목표였어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="기사의 앱은 Uber 서버에 새 위치를 쓰고, 승객 1, 승객 2, 승객 3의 앱은 Uber 서버에 근처 기사 위치를 읽겠다고 묻는 그림. 화살표 수는 읽기가 더 많다는 뜻의 예시다">
<defs><marker id="ub3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<circle class="box" cx="50" cy="134" r="26"/><use class="ic" href="#i-car" x="33" y="117" width="34" height="34"/><text class="chip" x="50" y="178">기사</text>
<path class="line" d="M80,134 L160,134" marker-end="url(#ub3)"/><text class="chip" x="118" y="112">쓰기</text>
<circle class="kafka" cx="200" cy="134" r="34"/><use class="ic" href="#i-server" x="178" y="112" width="44" height="44"/><text class="chip" x="200" y="188">Uber 서버</text>
<circle class="box" cx="350" cy="48" r="20"/><use class="ic" href="#i-user-round" x="337" y="35" width="26" height="26"/><text class="chip" x="350" y="84">승객 1</text>
<circle class="box" cx="350" cy="134" r="20"/><use class="ic" href="#i-user-round" x="337" y="121" width="26" height="26"/><text class="chip" x="350" y="170">승객 2</text>
<circle class="box" cx="350" cy="212" r="20"/><use class="ic" href="#i-user-round" x="337" y="199" width="26" height="26"/><text class="chip" x="350" y="248">승객 3</text>
<path class="line" d="M326,54 L232,112" marker-end="url(#ub3)"/>
<path class="line" d="M326,134 L240,134" marker-end="url(#ub3)"/>
<path class="line" d="M326,208 L232,158" marker-end="url(#ub3)"/>
<text class="chip" x="232" y="40">읽기 (예시)</text><text class="small" x="262" y="248">답: 근처 위치</text>
</svg>
<ol class="steps">
<li>앱을 켠 사람은 근처 기사 위치를 읽어요</li>
<li>쓰기보다 훨씬 많은 읽기도 견뎌야 했어요</li>
</ol>
<p class="more">참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">설계: 단순하게 받아 봐요</h2>

<section class="slide">
<h3>컴퓨터 한 대면 위치가 모두 몰려요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="비교를 위한 단순한 설계 그림. 기사 1, 기사 2, 기사 3과 그 밖의 많은 기사가 모두 컴퓨터 한 대에 위치를 보내 그 컴퓨터에 일이 몰린다">
<defs><marker id="ub4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="228" rx="12"/>
<circle class="box" cx="48" cy="44" r="20"/><use class="ic" href="#i-car" x="35" y="31" width="26" height="26"/><text class="chip" x="110" y="30">기사 1</text>
<circle class="box" cx="48" cy="104" r="20"/><use class="ic" href="#i-car" x="35" y="91" width="26" height="26"/><text class="chip" x="110" y="90">기사 2</text>
<circle class="box" cx="48" cy="164" r="20"/><use class="ic" href="#i-car" x="35" y="151" width="26" height="26"/><text class="chip" x="110" y="184">기사 3</text>
<text class="big" x="48" y="210">⋮</text>
<path class="line" d="M72,48 L286,92" marker-end="url(#ub4)"/>
<path class="line" d="M72,104 L286,104" marker-end="url(#ub4)"/>
<path class="line" d="M72,160 L286,118" marker-end="url(#ub4)"/>
<circle class="bad blink" cx="332" cy="104" r="40"/><use class="ic" href="#i-server" x="308" y="80" width="48" height="48"/>
<text class="big" x="332" y="170">컴퓨터 1대</text>
<rect class="bad" x="308" y="186" width="48" height="8" rx="2"/><rect class="bad" x="308" y="198" width="48" height="8" rx="2"/><rect class="bad" x="308" y="210" width="48" height="8" rx="2"/><text class="alert" x="238" y="204">일이 쌓여요</text>
</svg>
<ol class="steps">
<li>Uber 구조가 아닌 단순한 가정이에요</li>
<li>기사가 늘수록 이 한 대의 일이 늘어요</li>
<li>이 한 대가 꺼지면 위치를 못 받아요</li>
</ol>
</section>

<section class="slide">
<h3>도시별로 나누니 관리가 어려웠어요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="일을 도시별 묶음으로 나눈 그림. 큰 도시 A의 묶음에는 기사가 많고 작은 도시 B의 묶음에는 기사가 적으며 묶음은 도시만큼 늘어난다. 기사 수는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="218" rx="12"/>
<rect class="line dash" x="20" y="20" width="170" height="160" rx="12"/>
<text class="label center" x="105" y="42">도시 A</text>
<text class="chip" x="105" y="82">큰 도시 묶음</text>
<use class="ic" href="#i-car" x="32" y="130" width="26" height="26"/><use class="ic" href="#i-car" x="62" y="130" width="26" height="26"/><use class="ic" href="#i-car" x="92" y="130" width="26" height="26"/><use class="ic" href="#i-car" x="122" y="130" width="26" height="26"/><use class="ic" href="#i-car" x="152" y="130" width="26" height="26"/>
<rect class="line dash" x="200" y="20" width="140" height="160" rx="12"/>
<text class="label center" x="270" y="42">도시 B</text>
<text class="chip" x="270" y="82">작은 도시 묶음</text>
<use class="ic" href="#i-car" x="257" y="130" width="26" height="26"/>
<text class="big" x="368" y="100">⋮</text>
<text class="chip" x="200" y="202">도시마다 일의 양이 달라요</text>
</svg>
<ol class="steps">
<li>승객과 기사를 짝짓는 배차를 도시별로 나눴어요</li>
<li>도시마다 크기와 몰리는 일의 양이 달랐어요</li>
<li>도시가 늘수록 관리가 점점 힘들어졌어요</li>
</ol>
<p class="more">참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">칸: 지도를 잘게 나눠 맡아요</h2>

<section class="slide">
<h3>지구를 상자 여섯 면에 옮겨 칸을 나눠요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="순서 그림. 1 둥근 지구를 상자의 여섯 면에 옮긴다. 2 상자의 한 면을 칸 1부터 칸 6까지 네모 칸으로 나눈다. 기사의 차가 칸 5 안에 있어 이 위치는 칸 5에 속한다. 칸 개수와 번호는 설명용 예시다">
<defs><marker id="ub5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<circle class="box" cx="80" cy="72" r="32"/><use class="ic" href="#i-globe" x="60" y="52" width="40" height="40"/><text class="chip" x="80" y="122">지구</text>
<text class="chip" x="190" y="50">① 상자 면에 옮겨요</text>
<path class="line" d="M122,72 L268,72" marker-end="url(#ub5)"/>
<path class="box" d="M320,34 L356,52 L320,70 L284,52 Z"/>
<path class="box" d="M284,52 L320,70 L320,110 L284,92 Z"/>
<path class="box" d="M320,70 L356,52 L356,92 L320,110 Z"/>
<text class="chip" x="320" y="128">상자 면 6개</text>
<text class="chip" x="200" y="152">② 한 면을 칸으로 나눠요</text>
<path class="line" d="M320,140 L320,164" marker-end="url(#ub5)"/>
<rect class="box" x="90" y="168" width="80" height="46"/><rect class="box" x="170" y="168" width="80" height="46"/><rect class="box" x="250" y="168" width="80" height="46"/>
<rect class="box" x="90" y="214" width="80" height="46"/><rect class="kafka" x="170" y="214" width="80" height="46"/><rect class="box" x="250" y="214" width="80" height="46"/>
<text class="chip" x="130" y="182">칸 1</text><text class="chip" x="210" y="182">칸 2</text><text class="chip" x="290" y="182">칸 3</text>
<text class="chip" x="130" y="228">칸 4</text><text class="chip" x="210" y="228">칸 5</text><text class="chip" x="290" y="228">칸 6</text>
<use class="ic" href="#i-car" x="198" y="234" width="24" height="24"/>
<text class="chip" x="210" y="278">이 기사의 위치는 칸 5</text>
</svg>
<ol class="steps">
<li>S2는 지구를 칸으로 나누는 Google 도구예요</li>
<li>둥근 지구를 상자 여섯 면에 옮겨요</li>
<li>면마다 네모 칸으로 나눠 위치가 든 칸을 찾아요</li>
</ol>
<p class="more">참고: <a href="https://s2geometry.io/devguide/s2cell_hierarchy">S2: Cell Hierarchy</a> · <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>

<section class="slide">
<h3>칸은 넷씩 쪼개 알맞은 크기를 골라요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="큰 칸 하나를 넷으로 쪼개 4칸, 다시 넷씩 쪼개 16칸이 되는 그림. 기사의 차가 16칸 중 한 칸에 들어 있다. 쪼갤수록 칸이 작아진다. 쪼갠 횟수는 설명용 예시다">
<defs><marker id="ub6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<rect class="box" x="20" y="44" width="90" height="90"/>
<rect class="box" x="155" y="44" width="45" height="45"/><rect class="box" x="200" y="44" width="45" height="45"/><rect class="box" x="155" y="89" width="45" height="45"/><rect class="box" x="200" y="89" width="45" height="45"/>
<rect class="box" x="290" y="44" width="90" height="90"/><rect class="kafka" x="335" y="66.5" width="22.5" height="22.5"/><path class="line" d="M312.5,44 L312.5,134 M335,44 L335,134 M357.5,44 L357.5,134 M290,66.5 L380,66.5 M290,89 L380,89 M290,111.5 L380,111.5"/>
<use class="ic" href="#i-car" x="337" y="68" width="18" height="18"/>
<text class="chip" x="132" y="30">넷으로</text><text class="chip" x="267" y="30">넷으로</text>
<path class="line" d="M114,78 L150,78" marker-end="url(#ub6)"/>
<path class="line" d="M249,78 L285,78" marker-end="url(#ub6)"/>
<text class="chip" x="65" y="152">큰 칸 1개</text><text class="chip" x="200" y="152">4칸</text><text class="chip" x="335" y="152">16칸</text>
<text class="chip" x="200" y="190">쪼갤수록 칸이 작아져요</text>
</svg>
<ol class="steps">
<li>칸을 넷으로 쪼갤 때마다 단계가 하나 올라가요 (0~30단계)</li>
<li>Uber는 12번 쪼갠 칸을 썼어요</li>
<li>그 칸 하나는 한 변 약 2km, 동네 하나 크기예요</li>
</ol>
<p class="more">넓이는 약 3~6㎢로 곳마다 조금 달라요 · 참고: <a href="https://s2geometry.io/resources/s2cell_statistics">S2: Cell Statistics</a> · <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>

<section class="slide">
<h3>칸 번호를 시계에 놓아 맡을 담당을 정해요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="0분부터 59분까지 있는 시계 그림. 담당 A는 0분, 담당 B는 20분, 담당 C는 40분 자리에 있다. 1 칸 5를 계산식에 넣으면 10이 나와 칸 5는 10분 자리에 놓인다. 2 10분에서 시계 방향으로 처음 만나는 담당 B가 칸 5를 맡는다. 담당 자리와 계산 결과는 설명용 예시다">
<defs><marker id="ub7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<circle class="line" cx="200" cy="135" r="85"/>
<circle class="new" cx="200" cy="50" r="20"/><use class="ic" href="#i-server" x="187" y="37" width="26" height="26"/><text class="chip" x="140" y="44">담당 A</text><text class="small" x="140" y="62">0분</text>
<circle class="new" cx="274" cy="178" r="20"/><use class="ic" href="#i-server" x="261" y="165" width="26" height="26"/><text class="chip" x="274" y="212">담당 B</text><text class="small" x="274" y="230">20분</text>
<circle class="new" cx="126" cy="178" r="20"/><use class="ic" href="#i-server" x="113" y="165" width="26" height="26"/><text class="chip" x="126" y="212">담당 C</text><text class="small" x="126" y="230">40분</text>
<text class="chip" x="300" y="28">① 칸 5를 계산하면 10</text>
<circle class="kafka" cx="274" cy="92" r="7"/><text class="chip" x="336" y="84">칸 5 · 10분</text>
<path class="line" d="M281,97 A85,85 0 0 1 282,156" marker-end="url(#ub7)"/>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M274,92 A85,85 0 0 1 282,156"/></circle>
<text class="chip" x="338" y="128">② 시계 방향</text>
<text class="chip" x="200" y="252">칸 5의 담당은 B</text>
</svg>
<ol class="steps">
<li>칸 번호를 계산식(hash)에 넣어 시계 위 자리를 구해요</li>
<li>그 자리에서 시계 방향 첫 담당이 맡아요 (consistent hashing)</li>
<li>누가 계산해도 같아서 A로 온 요청도 B로 넘겨요</li>
</ol>
<p class="more">담당은 칸 속 기사 위치를 맡는 프로그램이고, 이 시계를 다루는 Uber 도구가 Ringpop이에요 · 참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>

<section class="slide">
<h3>담당이 꺼지면 명단에서 빼고 그 칸만 옮겨요</h3>
<svg class="dg" viewBox="0 0 400 350" role="img" aria-label="위아래 두 카드를 비교한 그림. 위 카드는 C가 있을 때로 명단이 A, B, C이고 담당 A가 칸 1과 4, 담당 B가 칸 2와 5, 담당 C가 칸 3과 6을 맡는다. 아래 카드는 C가 꺼져 명단이 A, B가 된 뒤로 C가 맡던 칸 3과 6이 담당 A에게 옮겨 가고, A의 칸 1과 4, B의 칸 2와 5는 그대로다. 어느 담당이 칸 3과 6을 이어받는지는 설명용 예시다">
<defs><marker id="ub9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="160" rx="12"/>
<text class="label center" x="200" y="26">명단 A B C</text>
<circle class="new" cx="80" cy="70" r="22"/><use class="ic" href="#i-server" x="66" y="56" width="28" height="28"/><text class="chip" x="80" y="108">담당 A</text>
<circle class="new" cx="200" cy="70" r="22"/><use class="ic" href="#i-server" x="186" y="56" width="28" height="28"/><text class="chip" x="200" y="108">담당 B</text>
<circle class="new" cx="320" cy="70" r="22"/><use class="ic" href="#i-server" x="306" y="56" width="28" height="28"/><text class="chip" x="320" y="108">담당 C</text>
<rect class="box" x="30" y="124" width="100" height="24" rx="6"/><text class="chip" x="80" y="136">칸 1·4</text>
<rect class="box" x="150" y="124" width="100" height="24" rx="6"/><text class="chip" x="200" y="136">칸 2·5</text>
<rect class="box" x="270" y="124" width="100" height="24" rx="6"/><text class="chip" x="320" y="136">칸 3·6</text>
<rect class="line" x="6" y="176" width="388" height="168" rx="12"/>
<text class="label center" x="200" y="196">C가 꺼진 뒤 명단 A B</text>
<circle class="new" cx="80" cy="240" r="22"/><use class="ic" href="#i-server" x="66" y="226" width="28" height="28"/><text class="chip" x="80" y="278">담당 A</text>
<circle class="new" cx="200" cy="240" r="22"/><use class="ic" href="#i-server" x="186" y="226" width="28" height="28"/><text class="chip" x="200" y="278">담당 B</text>
<circle class="bad blink" cx="320" cy="240" r="22"/><use class="ic" href="#i-server" x="306" y="226" width="28" height="28"/><text class="chip" x="320" y="278">담당 C 꺼짐</text>
<rect class="new" x="20" y="294" width="120" height="24" rx="6"/><text class="chip" x="80" y="306">칸 1·4 · 3·6</text>
<rect class="box" x="150" y="294" width="100" height="24" rx="6"/><text class="chip" x="200" y="306">칸 2·5</text>
<text class="alert" x="320" y="306">맡은 칸 없음</text>
<path class="line dash" d="M320,318 L320,332 L80,332 L80,322" marker-end="url(#ub9)"/>
<circle class="packet" r="5"><animateMotion dur="2s" repeatCount="indefinite" path="M320,318 L320,332 L80,332 L80,322"/></circle>
</svg>
<ol class="steps">
<li>답이 없는 담당은 명단에서 빼요</li>
<li>담당끼리 소식을 퍼뜨려 명단을 맞춰요 (gossip)</li>
<li>꺼진 담당의 칸만 다른 담당에게 가요</li>
</ol>
<p class="more">담당 수로 나눈 나머지로 정하면 담당이 줄 때 거의 모든 칸이 옮겨 가요 · 참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정리: 전체 흐름과 대가</h2>

<div class="slide-with-question">
<section class="slide">
<h3>새 위치는 담당에 적고 복사해요</h3>
<svg class="dg" viewBox="0 0 400 340" role="img" aria-label="순서 그림. 1 기사 앱이 새 위치를 보낸다. 2 Uber 서버가 위치로 칸 번호를 계산한다. 3 Uber 서버가 그 칸의 담당에게 보내 담당이 기사 위치를 바꾼다. 4 바뀐 위치가 복사본에도 가고 복사본은 읽기도 받는다">
<defs><marker id="ub10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="328" rx="12"/>
<circle class="box" cx="50" cy="42" r="20"/><use class="ic" href="#i-car" x="37" y="29" width="26" height="26"/><text class="chip" x="50" y="76">기사 앱</text>
<circle class="box" cx="150" cy="42" r="20"/><use class="ic" href="#i-server" x="137" y="29" width="26" height="26"/><text class="chip" x="150" y="76">Uber 서버</text>
<circle class="new" cx="250" cy="42" r="20"/><use class="ic" href="#i-server" x="237" y="29" width="26" height="26"/><text class="chip" x="250" y="76">칸 담당</text>
<circle class="new" cx="350" cy="42" r="20"/><use class="ic" href="#i-server" x="337" y="29" width="26" height="26"/><text class="chip" x="350" y="76">복사본</text>
<path class="line dash" d="M50,92 L50,320"/>
<path class="line dash" d="M150,92 L150,320"/>
<path class="line dash" d="M250,92 L250,320"/>
<path class="line dash" d="M350,92 L350,320"/>
<text class="chip" x="100" y="110">① 앱이 보냄</text>
<path class="line" d="M50,128 L150,128" marker-end="url(#ub10)"/>
<text class="chip" x="82" y="162">② 칸 계산</text>
<path class="line" d="M150,150 L124,150 L124,178 L150,178" marker-end="url(#ub10)"/>
<text class="chip" x="200" y="206">③ 서버가 전달</text>
<path class="line" d="M150,224 L250,224" marker-end="url(#ub10)"/>
<rect class="kafka" x="206" y="236" width="88" height="24" rx="6"/><text class="chip" x="250" y="248">위치 바꿈</text>
<text class="chip" x="300" y="280">④ 담당이 복사</text>
<path class="line" d="M250,298 L350,298" marker-end="url(#ub10)"/>
<text class="small" x="300" y="320">승객 읽기도</text>
<circle class="packet" r="5"><animateMotion dur="3s" repeatCount="indefinite" path="M50,128 L150,128 L150,224 L250,224 L250,298 L350,298"/></circle>
</svg>
<ol class="steps">
<li>위치는 칸 번호를 따라 담당을 찾아가요</li>
<li>복사본은 승객의 읽기를 나눠 받아요</li>
</ol>
<p class="more">참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 기사가 다른 칸으로 가면 옛 위치는 어떻게 되나요?</summary>
<p>A. 2015년 발표 정리에는 설명이 없어요. 이렇게 설계할 수 있어요: 옛 칸의 기록을 지우거나 한동안 새 위치가 없는 기록을 버려요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>칸이 작으면 물어볼 칸이 늘어요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="같은 크기의 원으로 승객 근처를 찾는 비교 그림. 왼쪽은 큰 칸 4개를 살피고 오른쪽은 작은 칸 16개를 살핀다. 칸 수는 설명용 예시다">
<rect class="line" x="6" y="6" width="190" height="218" rx="12"/>
<text class="label center" x="101" y="30">큰 칸</text>
<rect class="box" x="37" y="48" width="64" height="64"/><rect class="box" x="101" y="48" width="64" height="64"/><rect class="box" x="37" y="112" width="64" height="64"/><rect class="box" x="101" y="112" width="64" height="64"/>
<circle class="line dash" cx="101" cy="112" r="56" fill="none"/>
<use class="ic" href="#i-user-round" x="88" y="99" width="26" height="26"/>
<text class="big" x="101" y="204">4칸</text>
<rect class="line" x="204" y="6" width="190" height="218" rx="12"/>
<text class="label center" x="299" y="30">작은 칸</text>
<rect class="box" x="235" y="48" width="32" height="32"/><rect class="box" x="267" y="48" width="32" height="32"/><rect class="box" x="299" y="48" width="32" height="32"/><rect class="box" x="331" y="48" width="32" height="32"/>
<rect class="box" x="235" y="80" width="32" height="32"/><rect class="box" x="267" y="80" width="32" height="32"/><rect class="box" x="299" y="80" width="32" height="32"/><rect class="box" x="331" y="80" width="32" height="32"/>
<rect class="box" x="235" y="112" width="32" height="32"/><rect class="box" x="267" y="112" width="32" height="32"/><rect class="box" x="299" y="112" width="32" height="32"/><rect class="box" x="331" y="112" width="32" height="32"/>
<rect class="box" x="235" y="144" width="32" height="32"/><rect class="box" x="267" y="144" width="32" height="32"/><rect class="box" x="299" y="144" width="32" height="32"/><rect class="box" x="331" y="144" width="32" height="32"/>
<circle class="line dash" cx="299" cy="112" r="56" fill="none"/>
<use class="ic" href="#i-user-round" x="286" y="99" width="26" height="26"/>
<text class="big" x="299" y="204">16칸</text>
</svg>
<ol class="steps">
<li>Uber는 승객 주변 원에 걸친 칸을 모두 봐요</li>
<li>칸이 작을수록 물어볼 담당이 늘 수 있어요</li>
<li>2015년엔 칸 나누는 단계를 하나만 썼어요</li>
</ol>
<p class="more">참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>
</div>

</div>
