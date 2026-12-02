---
layout: post
title: "Uber는 수많은 기사의 위치를 어떻게 받아 둘까?"
description: "그림으로 보는 Uber 아키텍처: 4초마다 오는 기사 위치, 초당 100만 쓰기 목표, 도시별 분할의 어려움, S2 칸과 담당 나누기, Ringpop, 복사본, 칸 크기의 대가를 2015년 발표 기준으로 설명합니다."
date: 2026-12-02 22:55:00 +0900
series: uber
episode: 1
summary: "Uber는 지구를 작은 칸으로 나누고 칸 번호로 담당을 정해 기사 위치를 나눠 받았어요. 2015년에 발표한 구조예요."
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
<h3>그래서 지구를 작은 칸으로 나눠요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="지도를 칸 1부터 칸 6까지 여섯 칸으로 나눈 그림. 기사의 차가 칸 5 안에 있어 이 위치는 칸 5에 속한다. 네모 모양과 칸 번호는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<rect class="box" x="38" y="26" width="108" height="90"/><rect class="box" x="146" y="26" width="108" height="90"/><rect class="box" x="254" y="26" width="108" height="90"/>
<rect class="box" x="38" y="116" width="108" height="90"/><rect class="kafka" x="146" y="116" width="108" height="90"/><rect class="box" x="254" y="116" width="108" height="90"/>
<text class="chip" x="92" y="48">칸 1</text><text class="chip" x="200" y="48">칸 2</text><text class="chip" x="308" y="48">칸 3</text>
<text class="chip" x="92" y="138">칸 4</text><text class="chip" x="200" y="138">칸 5</text><text class="chip" x="308" y="138">칸 6</text>
<use class="ic" href="#i-car" x="180" y="152" width="40" height="40"/>
<text class="chip" x="200" y="236">이 기사의 위치는 칸 5</text>
</svg>
<ol class="steps">
<li>S2는 지구를 칸으로 나누는 Google 도구예요</li>
<li>칸마다 고유한 번호(cell ID)가 있어요</li>
<li>Uber 칸은 약 3~6㎢로 곳마다 조금 달라요</li>
</ol>
<p class="more">참고: <a href="https://s2geometry.io/devguide/s2cell_hierarchy">S2: Cell Hierarchy</a> · <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>

<section class="slide">
<h3>칸 번호로 맡을 담당을 정해요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="칸 1과 칸 4는 담당 A가, 칸 2와 칸 5는 담당 B가, 칸 3과 칸 6은 담당 C가 맡는 그림. 담당은 위치를 맡아 처리하는 프로그램이다. 어느 칸을 누가 맡는지는 설명용 예시다">
<defs><marker id="ub7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<rect class="box" x="30" y="24" width="100" height="40" rx="6"/><text class="chip" x="80" y="44">칸 1 · 칸 4</text>
<rect class="box" x="150" y="24" width="100" height="40" rx="6"/><text class="chip" x="200" y="44">칸 2 · 칸 5</text>
<rect class="box" x="270" y="24" width="100" height="40" rx="6"/><text class="chip" x="320" y="44">칸 3 · 칸 6</text>
<path class="line" d="M80,68 L80,118" marker-end="url(#ub7)"/>
<path class="line" d="M200,68 L200,118" marker-end="url(#ub7)"/>
<path class="line" d="M320,68 L320,118" marker-end="url(#ub7)"/>
<text class="chip" x="108" y="93">맡김</text><text class="chip" x="228" y="93">맡김</text><text class="chip" x="348" y="93">맡김</text>
<circle class="new" cx="80" cy="150" r="28"/><use class="ic" href="#i-server" x="62" y="132" width="36" height="36"/><text class="big" x="80" y="208">담당 A</text>
<circle class="new" cx="200" cy="150" r="28"/><use class="ic" href="#i-server" x="182" y="132" width="36" height="36"/><text class="big" x="200" y="208">담당 B</text>
<circle class="new" cx="320" cy="150" r="28"/><use class="ic" href="#i-server" x="302" y="132" width="36" height="36"/><text class="big" x="320" y="208">담당 C</text>
</svg>
<ol class="steps">
<li>담당은 칸 속 기사 위치를 맡는 프로그램이에요</li>
<li>칸 번호가 일을 나누는 기준(shard key)이에요</li>
<li>2015년 새 구조에선 담당 수백 개가 돌았어요</li>
</ol>
<p class="more">참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>

<section class="slide">
<h3>남의 칸 요청은 맡은 담당에게 넘겨요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="순서 그림. 1 요청을 보내는 쪽이 칸 5에 관한 요청을 담당 A에게 보낸다. 2 담당 A가 칸 5의 담당이 B라고 계산한다. 3 담당 A가 담당 B에게 요청을 넘긴다. 담당 이름과 칸 번호는 설명용 예시다">
<defs><marker id="ub8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<circle class="box" cx="60" cy="46" r="20"/><use class="ic" href="#i-server" x="47" y="33" width="26" height="26"/><text class="chip" x="60" y="82">보내는 쪽</text>
<circle class="new" cx="200" cy="46" r="20"/><use class="ic" href="#i-server" x="187" y="33" width="26" height="26"/><text class="chip" x="200" y="82">담당 A</text>
<circle class="new" cx="340" cy="46" r="20"/><use class="ic" href="#i-server" x="327" y="33" width="26" height="26"/><text class="chip" x="340" y="82">담당 B</text>
<path class="line dash" d="M60,98 L60,248"/>
<path class="line dash" d="M200,98 L200,248"/>
<path class="line dash" d="M340,98 L340,248"/>
<text class="chip" x="130" y="118">① 칸 5 요청</text>
<path class="line" d="M60,134 L200,134" marker-end="url(#ub8)"/>
<text class="chip" x="130" y="168">② A가 계산</text>
<path class="line" d="M200,156 L174,156 L174,180 L200,180" marker-end="url(#ub8)"/>
<text class="chip" x="270" y="206">③ A가 넘겨요</text>
<path class="line" d="M200,222 L340,222" marker-end="url(#ub8)"/>
<circle class="packet" r="5"><animateMotion dur="2s" repeatCount="indefinite" path="M60,134 L200,134 L200,222 L340,222"/></circle>
<text class="small" x="270" y="248">칸 5 담당은 B</text>
</svg>
<ol class="steps">
<li>보내는 쪽은 진짜 담당을 몰라도 돼요</li>
<li>A는 칸 번호로 맡은 곳을 계산해요 (consistent hashing)</li>
<li>이 일을 돕는 Uber의 도구가 Ringpop이에요</li>
</ol>
<p class="more">Ringpop은 담당 프로그램 안에 넣어 써요 · 참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
</section>

<section class="slide">
<h3>담당들은 서로 소식을 전해 명단을 맞춰요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="담당 C가 꺼진 그림. 담당 A가 담당 C의 상태를 확인하다 응답이 없음을 알고, 담당 B에게 C가 빠졌다는 소식을 전한다. 소식이 닿기 전이라 A의 명단은 A와 B뿐이고 B의 명단에는 아직 C가 남아 있다. 고장 상황은 설명용 예시다">
<defs><marker id="ub9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<circle class="new" cx="70" cy="62" r="28"/><use class="ic" href="#i-server" x="52" y="44" width="36" height="36"/><text class="chip" x="70" y="108">담당 A</text>
<circle class="bad blink" cx="330" cy="62" r="28"/><use class="ic" href="#i-server" x="312" y="44" width="36" height="36"/><text class="chip" x="330" y="108">담당 C 꺼짐</text>
<text class="chip" x="200" y="38">① A가 C를 확인</text>
<path class="line" d="M102,62 L188,62"/>
<text class="alert" x="202" y="62">✕</text>
<text class="alert" x="200" y="88">답이 없어요</text>
<rect class="new" x="18" y="124" width="104" height="26" rx="6"/><text class="chip" x="70" y="137">명단: A B</text>
<circle class="new" cx="248" cy="188" r="28"/><use class="ic" href="#i-server" x="230" y="170" width="36" height="36"/><text class="chip" x="316" y="188">담당 B</text>
<path class="line dash" d="M98,78 L226,170" marker-end="url(#ub9)"/>
<text class="chip" x="262" y="136">② A가 알리는 중</text>
<rect class="box" x="188" y="228" width="120" height="26" rx="6"/><text class="chip" x="248" y="241">명단: A B C</text>
</svg>
<ol class="steps">
<li>담당은 켜진 담당 명단을 보고 넘길 곳을 정해요</li>
<li>담당끼리 소식을 퍼뜨려 명단을 맞춰요 (gossip)</li>
<li>퍼지는 동안은 명단이 서로 다를 수 있어요</li>
</ol>
<p class="more">Ringpop은 명단이 잠깐 달라도 계속 답하는 쪽을 골랐어요 · 참고: <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">High Scalability: Uber 발표 정리 (2015)</a></p>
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
