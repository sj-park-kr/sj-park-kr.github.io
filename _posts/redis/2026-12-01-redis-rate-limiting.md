---
layout: post
title: "한 사람이 요청을 너무 많이 보내면? 공용 책상으로 보는 Redis 요청 수 제한"
description: "그림으로 보는 Redis 요청 수 제한(rate limiting): 서버마다 따로 세면 안 되는 이유, INCR와 보관 기한으로 함께 세는 방법, Lua로 묶는 이유, 429와 Retry-After, 고정 창과 슬라이딩 창의 차이, 언제 쓰고 무엇을 조심하는지를 설명합니다."
date: 2026-12-01 21:00:00 +0900
series: redis
episode: 10
summary: "요청 수 제한은 정한 시간에 몇 번까지 받을지 정하는 규칙이에요. 앱 서버들이 공용 책상(Redis)의 횟수표를 함께 올리고 답받은 횟수를 보고 막아요."
youtube: 8gpZeKbTIXc
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-desk=lamp-desk -->
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-desk" viewBox="0 0 24 24"><path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/><path d="m14.207 4.793-3.414 3.414"/><path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/></symbol>
<symbol id="i-split" viewBox="0 0 24 24"><path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"/><path d="m15 9 6-6"/></symbol>
<symbol id="i-router" viewBox="0 0 24 24"><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6.01 18H6"/><path d="M10.01 18H10"/><path d="M15 10v4"/><path d="M17.84 7.17a4 4 0 0 0-5.66 0"/><path d="M20.66 4.34a8 8 0 0 0-11.31 0"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 쏟아지는 요청은 횟수를 정해 막아요</h2>

<section class="slide">
<h3>요청이 쏟아지면 다른 사용자도 늦어질 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 310" role="img" aria-label="화면 프로그램에 실수가 있는 사용자 1의 화면이 같은 요청을 앱 서버에 계속 보낸다. 사용자 2의 화면은 요청을 한 번 보낸다. 같은 앱 서버에 요청이 쌓이면 사용자 2의 답이 늦어질 수 있다">
<defs><marker id="rl1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="302" rx="12"/>
<path class="line" d="M96,66 L276,126" marker-end="url(#rl1)"/>
<path class="line" d="M96,84 L274,142" marker-end="url(#rl1)"/>
<path class="line" d="M96,102 L272,158" marker-end="url(#rl1)"/>
<circle class="packet" r="5"><animateMotion dur="0.9s" repeatCount="indefinite" path="M96,84 L274,142"/></circle>
<path class="line" d="M96,230 L276,176" marker-end="url(#rl1)"/>
<circle class="bad" cx="64" cy="84" r="28"/><use class="ic" href="#i-user" x="45" y="65" width="38" height="38"/>
<circle class="box" cx="64" cy="230" r="28"/><use class="ic" href="#i-user" x="45" y="211" width="38" height="38"/>
<circle class="kafka" cx="320" cy="150" r="42"/><use class="ic" href="#i-server" x="291.5" y="121.5" width="57" height="57"/>
<text class="chip" x="230" y="66">같은 요청이 계속</text>
<text class="chip" x="64" y="136">사용자 1</text>
<text class="chip" x="64" y="280">사용자 2</text>
<text class="chip" x="190" y="232">한 번만 보냄</text>
<text class="big" x="320" y="216">앱 서버</text>
<text class="small" x="320" y="240">요청이 쌓여요</text>
<text class="alert" x="240" y="284">사용자 2의 답이 늦어질 수 있어요</text>
</svg>
<ol class="steps">
<li>화면 프로그램의 실수로 같은 요청이 계속 갈 수 있어요</li>
<li>서버가 한꺼번에 할 수 있는 일에는 끝이 있어요</li>
</ol>
</section>

<section class="slide">
<h3>요청 수 제한은 받을 횟수를 정하는 규칙이에요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="사용자 1의 요청을 60초에 3번까지 받는다는 설명용 예시 규칙이다. 첫 요청부터 60초 동안 온 1번째, 2번째, 3번째 요청은 받고 4번째 요청은 막는다. 60초가 지난 뒤에 온 요청은 다시 1번째로 세어 받는다">
<rect class="line" x="4" y="4" width="392" height="242" rx="12"/>
<text class="label center" x="200" y="30">사용자 1의 한도: 60초에 3번</text>
<rect class="line" x="16" y="50" width="264" height="142" rx="10"/>
<text class="chip" x="148" y="72">첫 요청부터 60초</text>
<rect class="new" x="290" y="50" width="94" height="142" rx="10"/>
<text class="chip" x="337" y="72">60초 뒤</text>
<circle class="kafka" cx="50" cy="116" r="22"/>
<text class="chip" x="50" y="116">1</text>
<text class="chip" x="50" y="162">받아요</text>
<circle class="kafka" cx="115" cy="116" r="22"/>
<text class="chip" x="115" y="116">2</text>
<text class="chip" x="115" y="162">받아요</text>
<circle class="kafka" cx="180" cy="116" r="22"/>
<text class="chip" x="180" y="116">3</text>
<text class="chip" x="180" y="162">받아요</text>
<circle class="bad" cx="245" cy="116" r="22"/>
<text class="chip" x="245" y="116">4</text>
<text class="chip" x="245" y="162">막아요</text>
<circle class="kafka" cx="337" cy="116" r="22"/>
<text class="chip" x="337" y="116">1</text>
<text class="chip" x="337" y="162">받아요</text>
<text class="small" x="200" y="222">원 안은 몇 번째 요청인지예요</text>
</svg>
<ol class="steps">
<li>영어로는 rate limiting이라고 해요</li>
<li>이 예시는 60초 뒤에 처음부터 다시 세요</li>
<li>한도 3번과 60초는 설명을 위한 값이에요 (예시)</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">횟수표: 여러 서버가 함께 세요</h2>

<section class="slide">
<h3>서버 3대가 따로 세면 3배까지 통과할 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 442" role="img" aria-label="지키려던 한도는 사용자마다 세 서버를 합쳐 60초에 3번이다. 그런데 각 서버가 따로 3번까지 받는다. 사용자 1이 60초 안에 보낸 요청 9번을 로드 밸런서(요청을 나누는 장치)가 서버 A, B, C에 3번씩 나눠 보낸다. 세 서버가 3번씩 통과시켜 합쳐서 9번이 통과한다. 숫자는 설명용 예시다">
<defs><marker id="rl3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="434" rx="12"/>
<rect class="new" x="16" y="16" width="368" height="34" rx="8"/>
<text class="chip" x="200" y="33">지키려던 한도: 합쳐서 60초에 3번</text>
<path class="line" d="M200,118 L200,154" marker-end="url(#rl3)"/>
<path class="line" d="M176,194 L86,262" marker-end="url(#rl3)"/>
<path class="line" d="M200,212 L200,258" marker-end="url(#rl3)"/>
<path class="line" d="M224,194 L314,262" marker-end="url(#rl3)"/>
<circle class="box" cx="200" cy="88" r="28"/><use class="ic" href="#i-user" x="181" y="69" width="38" height="38"/>
<text class="chip" x="100" y="88">사용자 1</text>
<text class="chip" x="250" y="136">요청 9번</text>
<circle class="box" cx="200" cy="182" r="26"/><use class="ic" href="#i-split" x="182.5" y="164.5" width="35" height="35"/>
<text class="chip" x="300" y="164">로드 밸런서</text>
<text class="small" x="300" y="186">(요청 분배)</text>
<text class="small" x="96" y="224">3번</text>
<text class="small" x="222" y="238">3번</text>
<text class="small" x="304" y="224">3번</text>
<circle class="box" cx="70" cy="292" r="28"/><use class="ic" href="#i-server" x="51" y="273" width="38" height="38"/>
<text class="chip" x="70" y="340">서버 A</text>
<rect class="bad" x="14" y="354" width="112" height="34" rx="8"/>
<text class="chip" x="70" y="371">3번 통과</text>
<circle class="box" cx="200" cy="292" r="28"/><use class="ic" href="#i-server" x="181" y="273" width="38" height="38"/>
<text class="chip" x="200" y="340">서버 B</text>
<rect class="bad" x="144" y="354" width="112" height="34" rx="8"/>
<text class="chip" x="200" y="371">3번 통과</text>
<circle class="box" cx="330" cy="292" r="28"/><use class="ic" href="#i-server" x="311" y="273" width="38" height="38"/>
<text class="chip" x="330" y="340">서버 C</text>
<rect class="bad" x="274" y="354" width="112" height="34" rx="8"/>
<text class="chip" x="330" y="371">3번 통과</text>
<text class="alert" x="200" y="416">합쳐서 9번: 한도를 6번 넘었어요</text>
</svg>
<ol class="steps">
<li>각 서버는 다른 서버가 센 횟수를 몰라요</li>
<li>9번을 3번씩 나눈 것은 설명을 위한 값이에요 (예시)</li>
</ol>
<p class="more">요청을 서버에 나누는 장치는 <a href="{{ '/2026/11/23/load-balancer/' | relative_url }}">네트워크 7편 로드 밸런서</a>에서 봐요</p>
</section>

<section class="slide">
<h3>공용 책상에 사용자마다 횟수표를 둬요</h3>
<svg class="dg" viewBox="0 0 400 372" role="img" aria-label="사용자 1의 요청을 앱 서버 A와 앱 서버 B가 차례로 받는다. 1 A가 공용 책상 Redis에 사용자 1의 횟수를 1 올려 달라고 보낸다. 2 Redis가 2를 답한다. 3 B가 같은 사용자 1의 횟수를 1 올려 달라고 보낸다. 4 Redis가 3을 답한다. 사용자 1의 횟수표는 1에서 2, 3으로 바뀌고 사용자 2의 횟수표는 따로 있어 1 그대로다. 숫자는 설명용 예시다">
<defs><marker id="rl4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="364" rx="12"/>
<text class="label center" x="200" y="26">사용자 1의 요청을 A와 B가 받아요</text>
<path class="line" d="M96,88 L172,154" marker-end="url(#rl4)"/>
<path class="line" d="M155,174 L82,110" marker-end="url(#rl4)"/>
<path class="line" d="M304,88 L228,154" marker-end="url(#rl4)"/>
<path class="line" d="M245,174 L318,110" marker-end="url(#rl4)"/>
<text class="chip" x="68" y="52">앱 서버 A</text>
<text class="chip" x="332" y="52">앱 서버 B</text>
<circle class="box" cx="68" cy="90" r="28"/><use class="ic" href="#i-server" x="49" y="71" width="38" height="38"/>
<circle class="box" cx="332" cy="90" r="28"/><use class="ic" href="#i-server" x="313" y="71" width="38" height="38"/>
<circle class="kafka" cx="200" cy="194" r="46"/><use class="ic" href="#i-desk" x="169" y="163" width="62" height="62"/>
<text class="chip" x="156" y="86">① 횟수 +1</text>
<text class="chip" x="72" y="164">② 답: 2</text>
<text class="chip" x="244" y="86">③ 횟수 +1</text>
<text class="chip" x="328" y="164">④ 답: 3</text>
<text class="big" x="200" y="260">공용 책상</text>
<text class="small" x="200" y="282">Redis</text>
<rect class="new" x="10" y="304" width="184" height="48" rx="8"/>
<text class="chip" x="102" y="328">사용자 1: 1→2→3</text>
<rect class="line" x="206" y="304" width="184" height="48" rx="8"/>
<text class="chip" x="298" y="328">사용자 2: 1 그대로</text>
</svg>
<ol class="steps">
<li>횟수표는 이름표(키) 하나에 적은 횟수예요</li>
<li>그래서 서버가 달라도 횟수를 이어서 세요 (예시)</li>
<li>Redis는 횟수를 알려 주고 앱 서버가 거절해요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">원리: 횟수를 세고 때맞춰 지워요</h2>

<section class="slide">
<h3>올린 뒤의 횟수로 앱 서버가 판단해요</h3>
<svg class="dg" viewBox="0 0 400 446" role="img" aria-label="순서 그림. 한도는 60초에 3번이고 시작할 때 Redis에 적힌 사용자 1의 횟수는 2다. 1 앱 서버 A가 Redis에 사용자 1의 횟수를 1 올려 달라고 보낸다. Redis의 횟수는 2에서 3이 된다. 2 Redis가 3을 답한다. 3 3은 한도 안이라 앱 서버 A가 요청을 처리한다. 4 앱 서버 B가 사용자 1의 횟수를 1 올려 달라고 보낸다. Redis의 횟수는 3에서 4가 된다. 5 Redis가 4를 답한다. 6 4는 한도를 넘어 앱 서버 B가 요청을 거절한다. 숫자는 설명용 예시다">
<defs><marker id="rl5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="438" rx="12"/>
<path class="line dash" d="M48,124 L48,428"/>
<path class="line dash" d="M200,124 L200,428"/>
<path class="line dash" d="M352,124 L352,428"/>
<rect class="new" x="72" y="14" width="256" height="30" rx="6"/>
<text class="chip" x="200" y="29">한도 3번 · 지금 횟수 2 (예시)</text>
<circle class="box" cx="48" cy="76" r="22"/><use class="ic" href="#i-server" x="33" y="61" width="30" height="30"/>
<circle class="kafka" cx="200" cy="76" r="22"/><use class="ic" href="#i-desk" x="185" y="61" width="30" height="30"/>
<circle class="box" cx="352" cy="76" r="22"/><use class="ic" href="#i-server" x="337" y="61" width="30" height="30"/>
<text class="chip" x="48" y="114">앱 서버 A</text>
<text class="chip" x="200" y="114">Redis</text>
<text class="chip" x="352" y="114">앱 서버 B</text>
<text class="chip" x="124" y="146">① 횟수 +1</text>
<path class="line" d="M52,162 L196,162" marker-end="url(#rl5)"/>
<rect class="new" x="214" y="148" width="104" height="28" rx="6"/>
<text class="chip" x="266" y="162">횟수 2→3</text>
<text class="chip" x="124" y="194">② 답: 3</text>
<path class="line" d="M196,210 L52,210" marker-end="url(#rl5)"/>
<rect class="kafka" x="12" y="224" width="160" height="46" rx="6"/>
<text class="chip" x="92" y="238">③ 3은 한도 안</text>
<text class="chip" x="92" y="257">A가 요청 처리</text>
<text class="chip" x="276" y="296">④ 횟수 +1</text>
<path class="line" d="M348,312 L204,312" marker-end="url(#rl5)"/>
<rect class="new" x="82" y="298" width="104" height="28" rx="6"/>
<text class="chip" x="134" y="312">횟수 3→4</text>
<text class="chip" x="276" y="344">⑤ 답: 4</text>
<path class="line" d="M204,360 L348,360" marker-end="url(#rl5)"/>
<rect class="bad" x="228" y="376" width="160" height="46" rx="6"/>
<text class="chip" x="308" y="390">⑥ 4는 한도 초과</text>
<text class="chip" x="308" y="409">B가 요청 거절</text>
</svg>
<ol class="steps">
<li>INCR는 횟수를 1 올리고 새 값을 답하는 명령이에요</li>
<li>횟수표가 없으면 0에서 올려 1이 돼요</li>
</ol>
<p class="more">INCR는 <a href="{{ '/2026/11/16/data-types/' | relative_url }}">2편 자료형</a>에서도 봤어요 · 참고: <a href="https://redis.io/docs/latest/commands/incr/">Redis 공식 문서: INCR</a> · <a href="https://redis.io/tutorials/howtos/ratelimiting/">요청 수 제한 튜토리얼</a></p>
</section>

<section class="slide">
<h3>횟수가 1일 때만 앱 서버가 기한을 걸어요</h3>
<svg class="dg" viewBox="0 0 400 434" role="img" aria-label="위아래 비교 그림. 위는 잘못된 방법, 아래는 올바른 방법이다. 위에서는 기한이 계속 밀려 횟수가 다시 시작되지 않는다. 한도는 3번이고 보관 기한은 60초다. 같은 사용자의 요청이 0초, 25초, 50초, 75초에 온다. 위는 앱 서버가 요청마다 EXPIRE로 기한을 새로 걸어 횟수표가 지워질 시각이 60초, 85초, 110초, 135초로 밀린다. 횟수는 1, 2, 3, 4가 되어 4번째 요청을 거절한다. 아래는 앱 서버가 횟수가 1일 때만 EXPIRE를 보낸다. 0초에 정한 대로 Redis가 60초에 횟수표를 지운다. 그래서 75초 요청은 횟수가 1이 되어 받고 135초에 지워지도록 EXPIRE를 보낸다. 숫자와 시간은 설명용 예시다">
<rect class="box" x="4" y="4" width="392" height="34" rx="8"/>
<text class="chip" x="200" y="21">원 안: 횟수표의 횟수 · 한도 3번</text>
<rect class="line" x="4" y="46" width="392" height="200" rx="12"/>
<text class="label center" x="200" y="68">❌ 잘못: EXPIRE를 매번 보내면</text>
<path class="line" d="M24,122 L376,122"/>
<text class="small" x="52" y="94">0초</text>
<circle class="kafka" cx="52" cy="122" r="16"/>
<text class="chip" x="52" y="122">1</text>
<text class="chip" x="52" y="154">받음</text>
<text class="chip" x="52" y="184">EXPIRE</text>
<text class="chip" x="52" y="206">60초에 삭제</text>
<text class="small" x="150" y="94">25초</text>
<circle class="kafka" cx="150" cy="122" r="16"/>
<text class="chip" x="150" y="122">2</text>
<text class="chip" x="150" y="154">받음</text>
<text class="chip" x="150" y="184">EXPIRE</text>
<text class="chip" x="150" y="206">85초에 삭제</text>
<text class="small" x="248" y="94">50초</text>
<circle class="kafka" cx="248" cy="122" r="16"/>
<text class="chip" x="248" y="122">3</text>
<text class="chip" x="248" y="154">받음</text>
<text class="chip" x="248" y="184">EXPIRE</text>
<text class="chip" x="248" y="206">110초에 삭제</text>
<text class="small" x="346" y="94">75초</text>
<circle class="bad" cx="346" cy="122" r="16"/>
<text class="chip" x="346" y="122">4</text>
<text class="chip" x="346" y="154">거절</text>
<text class="chip" x="346" y="184">EXPIRE</text>
<text class="chip" x="346" y="206">135초에 삭제</text>
<text class="alert" x="200" y="230">기한이 계속 밀려 횟수가 다시 시작되지 않아요</text>
<rect class="line" x="4" y="254" width="392" height="176" rx="12"/>
<text class="label center" x="200" y="276">⭕ 올바름: 답이 1일 때만 EXPIRE</text>
<path class="line" d="M24,330 L376,330"/>
<text class="small" x="52" y="302">0초</text>
<circle class="kafka" cx="52" cy="330" r="16"/>
<text class="chip" x="52" y="330">1</text>
<text class="chip" x="52" y="362">받음</text>
<text class="chip" x="52" y="392">EXPIRE</text>
<text class="chip" x="52" y="414">60초에 삭제</text>
<text class="small" x="150" y="302">25초</text>
<circle class="kafka" cx="150" cy="330" r="16"/>
<text class="chip" x="150" y="330">2</text>
<text class="chip" x="150" y="362">받음</text>
<text class="chip" x="150" y="392">안 보냄</text>
<text class="small" x="248" y="302">50초</text>
<circle class="kafka" cx="248" cy="330" r="16"/>
<text class="chip" x="248" y="330">3</text>
<text class="chip" x="248" y="362">받음</text>
<text class="chip" x="248" y="392">안 보냄</text>
<text class="small" x="346" y="302">75초</text>
<circle class="kafka" cx="346" cy="330" r="16"/>
<text class="chip" x="346" y="330">1</text>
<text class="chip" x="346" y="362">받음</text>
<text class="chip" x="346" y="392">EXPIRE</text>
<text class="chip" x="346" y="414">135초에 삭제</text>
<rect class="bad" x="264" y="290" width="66" height="24" rx="5"/>
<text class="chip" x="297" y="302">60초 삭제</text>
<path class="line dash" d="M297,314 L297,346"/>
</svg>
<ol class="steps">
<li>60초 뒤 다시 세려고 기한(TTL)을 걸어요 (예시)</li>
<li>INCR로 횟수를 올려도 걸어 둔 기한은 그대로예요</li>
<li>EXPIRE 명령을 다시 보내면 기한이 새로 정해져요</li>
</ol>
<p class="more">기한(TTL)은 <a href="{{ '/2026/11/16/why-cache/' | relative_url }}">1편 캐시</a>와 <a href="{{ '/2026/11/30/redis-distributed-lock/' | relative_url }}">7편 분산 락</a>에서도 봤어요 · 참고: <a href="https://redis.io/docs/latest/commands/expire/">Redis 공식 문서: EXPIRE</a></p>
</section>

<section class="slide">
<h3>횟수 올리기와 기한 걸기는 Lua로 묶어요</h3>
<svg class="dg" viewBox="0 0 400 452" role="img" aria-label="위아래 비교 그림. 위는 앱 서버가 명령 두 개를 따로 보낸다. 1 앱 서버가 Redis에 횟수를 1 올려 달라고 보낸다. 2 Redis가 1을 답한다. 3 앱 서버가 멈춘다. 4 앱 서버의 EXPIRE 명령이 Redis에 가지 못해 Redis에는 기한 없는 횟수표가 남는다. 아래는 Lua 스크립트로 묶는다. 1 앱 서버가 Redis에 스크립트를 한 번 보낸다. 2 Redis가 횟수를 1 올린다. 3 올린 횟수가 1이면 Redis가 이어서 기한을 건다. 4 Redis가 올린 횟수를 앱 서버에 답한다. 2와 3은 Redis 안에서 하므로 앱 서버가 스크립트를 보낸 뒤에 멈춰도 Redis가 받은 스크립트를 실행한다. 숫자는 설명용 예시다">
<defs><marker id="rl7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="262" rx="12"/>
<text class="label center" x="200" y="26">명령 두 개를 따로 보내면</text>
<text class="chip" x="200" y="62">① 횟수 +1 요청</text>
<path class="line" d="M91,76 L309,76" marker-end="url(#rl7)"/>
<text class="chip" x="200" y="101">② 답: 1</text>
<path class="line" d="M309,114 L91,114" marker-end="url(#rl7)"/>
<circle class="bad" cx="60" cy="94" r="36"/><use class="ic" href="#i-server" x="35.5" y="69.5" width="49" height="49"/>
<circle class="kafka" cx="340" cy="94" r="36"/><use class="ic" href="#i-desk" x="315.5" y="69.5" width="49" height="49"/>
<text class="chip" x="60" y="148">앱 서버</text>
<text class="chip" x="340" y="148">Redis</text>
<rect class="bad" x="112" y="132" width="176" height="28" rx="6"/>
<text class="chip" x="200" y="146">③ 앱 서버가 멈춰요</text>
<path class="line" d="M28,111 L28,190 L120,190"/>
<path class="line" d="M122,182 L138,198 M138,182 L122,198"/>
<text class="chip" x="262" y="190">④ EXPIRE가 못 가요</text>
<rect class="bad blink" x="60" y="214" width="280" height="38" rx="8"/>
<text class="chip" x="200" y="233">Redis에 남음: 기한 없는 횟수표</text>
<rect class="line" x="4" y="274" width="392" height="174" rx="12"/>
<text class="label center" x="200" y="296">Lua 스크립트로 묶으면</text>
<rect class="box" x="166" y="310" width="222" height="128" rx="10"/>
<circle class="kafka" cx="234" cy="328" r="14"/><use class="ic" href="#i-desk" x="224.5" y="318.5" width="19" height="19"/>
<text class="chip" x="292" y="328">Redis 안</text>
<rect class="kafka" x="174" y="350" width="206" height="32" rx="6"/>
<text class="chip" x="277" y="366">② Redis가 횟수 +1</text>
<rect class="new" x="174" y="392" width="206" height="32" rx="6"/>
<text class="chip" x="277" y="408">③ 1이면 Redis가 기한 걸기</text>
<text class="chip" x="123" y="344">① 스크립트</text>
<path class="line" d="M91,362 L166,362" marker-end="url(#rl7)"/>
<path class="line" d="M166,396 L91,396" marker-end="url(#rl7)"/>
<text class="chip" x="123" y="412">④ 답: 1</text>
<circle class="box" cx="56" cy="378" r="36"/><use class="ic" href="#i-server" x="31.5" y="353.5" width="49" height="49"/>
<text class="chip" x="56" y="430">앱 서버</text>
</svg>
<ol class="steps">
<li>기한이 없으면 횟수가 저절로 지워지지 않아요</li>
<li>MULTI/EXEC(9편 트랜잭션)는 답을 보고 EXPIRE를 못 골라요</li>
<li>Lua 코드는 Redis 안에서 답을 보고 기한을 걸어요</li>
</ol>
<p class="more">트랜잭션(MULTI/EXEC)과 Lua의 차이는 <a href="{{ '/2026/11/30/redis-transaction-lua-pipeline/' | relative_url }}">9편 트랜잭션·Lua</a>에서 봐요 · 참고: <a href="https://redis.io/docs/latest/commands/incr/">Redis 공식 문서: INCR의 Rate limiter</a> · <a href="https://redis.io/tutorials/howtos/ratelimiting/">요청 수 제한 튜토리얼</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">거절과 비교: 거절 응답과 세는 시간 구간</h2>

<section class="slide">
<h3>넘친 요청에는 429로 답할 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 420" role="img" aria-label="순서 그림. 1 사용자 화면이 4번째 요청을 앱 서버에 보낸다. 2 앱 서버는 Redis가 답한 횟수 4가 한도 3을 넘은 것을 확인한다. 3 앱 서버가 상태 코드 429로 답하면서 Retry-After 헤더에 20을 적어 20초 뒤에 다시 보내라고 알린다. 4 사용자 화면의 코드가 20초를 기다린다. 5 사용자 화면이 요청을 다시 보낸다. 숫자는 설명용 예시다">
<defs><marker id="rl8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="412" rx="12"/>
<path class="line dash" d="M56,100 L56,396"/>
<path class="line dash" d="M344,100 L344,396"/>
<circle class="box" cx="56" cy="44" r="24"/><use class="ic" href="#i-user" x="40" y="28" width="32" height="32"/>
<circle class="kafka" cx="344" cy="44" r="24"/><use class="ic" href="#i-server" x="328" y="28" width="32" height="32"/>
<text class="chip" x="56" y="86">사용자 화면</text>
<text class="chip" x="344" y="86">앱 서버</text>
<text class="chip" x="200" y="124">① 4번째 요청</text>
<path class="line" d="M60,140 L340,140" marker-end="url(#rl8)"/>
<rect class="bad" x="168" y="158" width="216" height="48" rx="6"/>
<text class="chip" x="276" y="173">② Redis가 답한 횟수 4</text>
<text class="chip" x="276" y="192">한도 3번을 넘었어요</text>
<text class="chip" x="200" y="232">③ 상태 코드 429</text>
<path class="line" d="M340,248 L60,248" marker-end="url(#rl8)"/>
<text class="chip" x="200" y="266">헤더 Retry-After: 20</text>
<rect class="box" x="16" y="288" width="234" height="34" rx="6"/>
<text class="chip" x="133" y="305">④ 화면 코드가 20초 대기</text>
<text class="chip" x="200" y="354">⑤ 다시 요청</text>
<path class="line" d="M60,370 L340,370" marker-end="url(#rl8)"/>
<text class="small" x="200" y="390">20은 20초라는 뜻이에요 (예시)</text>
</svg>
<ol class="steps">
<li>429는 너무 많이 보냈다는 상태 코드(응답 결과 번호)예요</li>
<li>Retry-After 헤더는 응답에 넣어도 빼도 돼요</li>
<li>거절해도 INCR 횟수는 늘고 기한은 그대로예요 (앞의 방식)</li>
</ol>
<p class="more">상태 코드와 헤더는 <a href="{{ '/2026/11/18/http-request-response/' | relative_url }}">네트워크 1편 HTTP</a>에서 봐요 · 참고: <a href="https://www.rfc-editor.org/rfc/rfc6585#section-4">RFC 6585</a></p>
</section>

<section class="slide">
<h3>고정 창은 경계 앞뒤로 더 통과할 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 414" role="img" aria-label="위아래 비교 그림. 창은 횟수를 세는 시간 구간이다. 한도는 60초에 3번이고 두 방식 모두 요청이 0초, 50초, 55초, 64초, 69초에 온다. 0초와 50초 사이는 줄여 그렸다. 위 고정 창은 0초 요청이 첫 창을 열어 0초, 50초, 55초 요청을 통과시킨다. 첫 창은 경계인 60초에 끝나고 64초 요청이 새 창을 열어 64초, 69초 요청을 통과시킨다. 50초부터 69초까지 4번이 통과한다. 아래는 받은 요청의 시각을 기록하는 슬라이딩 창이다. 0초, 50초, 55초, 64초 요청은 통과한다. 69초에는 최근 60초 안에 통과한 요청이 50초, 55초, 64초로 이미 3번이라 69초 요청을 거절한다. 50초부터 69초까지 3번이 통과한다. 시간은 설명용 예시다">
<defs><marker id="rl9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="206" rx="12"/>
<text class="label center" x="200" y="26">고정 창: 앞의 INCR 방식</text>
<text class="chip" x="242" y="52">경계 60초</text>
<path class="line dash" d="M242,64 L242,134"/>
<text class="chip" x="130" y="66">첫 창 (0~60초)</text>
<path class="line" d="M36,88 L36,80 L242,80 L242,88"/>
<text class="chip" x="330" y="66">새 창</text>
<path class="line" d="M288,88 L288,80 L386,80" marker-end="url(#rl9)"/>
<text class="chip" x="82" y="114">⋯</text>
<circle class="kafka" cx="36" cy="114" r="11"/>
<path class="line" d="M31,114 L35,118 L41,110"/>
<text class="small" x="36" y="140">0초</text>
<text class="chip" x="36" y="162">통과</text>
<circle class="kafka" cx="128" cy="114" r="11"/>
<path class="line" d="M123,114 L127,118 L133,110"/>
<text class="small" x="128" y="140">50초</text>
<text class="chip" x="128" y="162">통과</text>
<circle class="kafka" cx="185" cy="114" r="11"/>
<path class="line" d="M180,114 L184,118 L190,110"/>
<text class="small" x="185" y="140">55초</text>
<text class="chip" x="185" y="162">통과</text>
<circle class="kafka" cx="288" cy="114" r="11"/>
<path class="line" d="M283,114 L287,118 L293,110"/>
<text class="small" x="288" y="140">64초</text>
<text class="chip" x="288" y="162">통과</text>
<circle class="kafka" cx="345" cy="114" r="11"/>
<path class="line" d="M340,114 L344,118 L350,110"/>
<text class="small" x="345" y="140">69초</text>
<text class="chip" x="345" y="162">통과</text>
<text class="alert" x="200" y="192">50~69초에 4번 통과 (한도 3번)</text>
<rect class="line" x="4" y="218" width="392" height="190" rx="12"/>
<text class="label center" x="200" y="240">슬라이딩 창: 최근 60초를 세요</text>
<text class="chip" x="224" y="270">69초의 최근 60초: 이미 3번</text>
<path class="line" d="M100,296 L100,288 L345,288 L345,296"/>
<text class="chip" x="82" y="318">⋯</text>
<circle class="kafka" cx="36" cy="318" r="11"/>
<path class="line" d="M31,318 L35,322 L41,314"/>
<text class="small" x="36" y="344">0초</text>
<text class="chip" x="36" y="366">통과</text>
<circle class="kafka" cx="128" cy="318" r="11"/>
<path class="line" d="M123,318 L127,322 L133,314"/>
<text class="small" x="128" y="344">50초</text>
<text class="chip" x="128" y="366">통과</text>
<circle class="kafka" cx="185" cy="318" r="11"/>
<path class="line" d="M180,318 L184,322 L190,314"/>
<text class="small" x="185" y="344">55초</text>
<text class="chip" x="185" y="366">통과</text>
<circle class="kafka" cx="288" cy="318" r="11"/>
<path class="line" d="M283,318 L287,322 L293,314"/>
<text class="small" x="288" y="344">64초</text>
<text class="chip" x="288" y="366">통과</text>
<circle class="bad" cx="345" cy="318" r="11"/>
<path class="line" d="M341,314 L349,322 M349,314 L341,322"/>
<text class="small" x="345" y="344">69초</text>
<text class="chip" x="345" y="366">거절</text>
<text class="alert" x="200" y="392">50~69초에 3번 통과</text>
</svg>
<ol class="steps">
<li>창은 횟수를 세는 시간 구간이에요</li>
<li>고정 창은 단순하지만 경계에서 더 통과할 수 있어요</li>
<li>시각을 적는 슬라이딩 창은 정확한 대신 메모리를 더 써요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/tutorials/howtos/ratelimiting/">Redis 공식 튜토리얼: 요청 수 제한</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 다른 장치도 필요해요</h3>
<svg class="dg" viewBox="0 0 400 236" role="img" aria-label="좌우 비교 그림. 왼쪽 요청 수 제한을 쓰는 곳은 비밀번호를 계속 넣어 보는 로그인 시도, 다른 프로그램이 부르는 입구인 공개 API 호출, 보낼 때마다 비용이 들 수 있는 인증 문자 요청이다. 오른쪽은 서버 앞의 몰림을 줄이려는 경우다. 앱 서버에서 횟수를 세면 거절할 요청들도 이미 앱 서버까지 도착해 있어 다른 장치도 필요하다">
<defs><marker id="rl10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="230" height="224" rx="12"/>
<text class="label center" x="121" y="32">요청 수 제한을 써요</text>
<rect class="kafka" x="14" y="60" width="214" height="46" rx="8"/>
<text class="chip" x="121" y="74">로그인 시도</text>
<text class="small" x="121" y="93">비밀번호 계속 넣어 보기</text>
<rect class="kafka" x="14" y="116" width="214" height="46" rx="8"/>
<text class="chip" x="121" y="130">공개 API(호출 입구)</text>
<text class="small" x="121" y="149">다른 프로그램이 불러요</text>
<rect class="kafka" x="14" y="172" width="214" height="46" rx="8"/>
<text class="chip" x="121" y="186">인증 문자 요청</text>
<text class="small" x="121" y="205">보낼 때마다 비용 가능</text>
<rect class="line" x="244" y="6" width="150" height="224" rx="12"/>
<text class="label center" x="319" y="32">몰림 줄이기</text>
<path class="line" d="M278,60 L304,134" marker-end="url(#rl10)"/>
<path class="line" d="M319,60 L319,128" marker-end="url(#rl10)"/>
<path class="line" d="M360,60 L334,134" marker-end="url(#rl10)"/>
<circle class="bad" cx="319" cy="160" r="28"/><use class="ic" href="#i-server" x="300" y="141" width="38" height="38"/>
<text class="chip" x="319" y="200">앱 서버까지</text>
<text class="chip" x="319" y="218">이미 도착</text>
</svg>
<ol class="steps">
<li>한 사용자가 되풀이하는 요청을 제한할 때 써요</li>
<li>앱 서버에서 세면 거절할 요청도 서버까지 와요</li>
<li>몰림을 줄이려면 서버 앞에서도 막아야 해요</li>
</ol>
<p class="more">일을 맡을 앱을 정하는 분산 락은 <a href="{{ '/2026/11/30/redis-distributed-lock/' | relative_url }}">7편 분산 락</a>에서 봐요</p>
</section>

<section class="slide">
<h3>IP로만 세면 남 때문에 막힐 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 492" role="img" aria-label="순서 번호가 있는 그림. 한도는 60초에 3번이다. 사용자 1과 사용자 2는 같은 사무실 공유기를 거쳐 같은 IP 주소로 앱 서버에 요청을 보낸다. 1 사용자 1이 요청을 3번 보낸다. 2 사용자 2가 처음으로 요청을 보낸다. 3 앱 서버가 그 IP의 횟수를 1 올려 달라고 Redis에 보낸다. 4 Redis가 4번째라고 답한다. 5 앱 서버가 사용자 2에게 거절 응답을 보낸다. 숫자는 설명용 예시다">
<defs><marker id="rl11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="484" rx="12"/>
<path class="line" d="M92,86 L172,150" marker-end="url(#rl11)"/>
<path class="line" d="M308,86 L228,150" marker-end="url(#rl11)"/>
<path class="line" d="M200,200 L200,248" marker-end="url(#rl11)"/>
<path class="line" d="M182,304 L182,397" marker-end="url(#rl11)"/>
<path class="line" d="M218,397 L218,304" marker-end="url(#rl11)"/>
<path class="line" d="M230,278 L386,278 L386,64 L360,64" marker-end="url(#rl11)"/>
<circle class="box" cx="70" cy="64" r="28"/><use class="ic" href="#i-user" x="51" y="45" width="38" height="38"/>
<circle class="bad" cx="330" cy="64" r="28"/><use class="ic" href="#i-user" x="311" y="45" width="38" height="38"/>
<text class="chip" x="70" y="112">사용자 1</text>
<text class="chip" x="330" y="112">사용자 2</text>
<text class="chip" x="66" y="136">① 3번 보냄</text>
<text class="chip" x="322" y="136">② 처음 보냄</text>
<circle class="box" cx="200" cy="172" r="28"/><use class="ic" href="#i-router" x="181" y="153" width="38" height="38"/>
<text class="chip" x="90" y="164">사무실 공유기</text>
<text class="chip" x="90" y="186">IP 주소 1개</text>
<text class="chip" x="266" y="224">같은 IP로 도착</text>
<circle class="box" cx="200" cy="278" r="30"/><use class="ic" href="#i-server" x="180" y="258" width="40" height="40"/>
<text class="chip" x="130" y="278">앱 서버</text>
<text class="chip" x="308" y="258">⑤ 사용자 2에게 거절</text>
<text class="chip" x="106" y="348">③ IP 횟수 +1</text>
<text class="chip" x="290" y="348">④ 답: 4번째</text>
<circle class="kafka" cx="200" cy="426" r="32"/><use class="ic" href="#i-desk" x="178.5" y="404.5" width="43" height="43"/>
<text class="chip" x="200" y="474">Redis: IP의 횟수표</text>
<text class="small" x="324" y="430">60초에 3번 (예시)</text>
</svg>
<ol class="steps">
<li>IP 주소는 요청이 온 곳으로 보이는 인터넷 주소예요</li>
<li>회사나 카페에선 IP 하나를 함께 쓸 수 있어요</li>
<li>로그인한 요청은 사용자 ID로 셀 수 있어요</li>
</ol>
<p class="more">로그인한 사용자를 알아보는 방법은 <a href="{{ '/2026/11/19/cookie-session-token/' | relative_url }}">네트워크의 쿠키·세션·토큰</a>에서 봐요</p>
</section>

<section class="slide">
<h3>Redis에 못 닿을 때 받을지 막을지 정해 둬요</h3>
<svg class="dg" viewBox="0 0 400 448" role="img" aria-label="위아래 비교 그림. 둘 다 사용자의 요청을 받은 앱 서버가 Redis에 횟수를 요청하지만 연결에 실패한다. 위는 받기로 정한 경우다. 앱 서버에서 요청 처리로 화살표가 나아간다. 서비스는 이어지지만 그동안 횟수를 제한하지 못한다. 아래는 막기로 정한 경우다. 앱 서버에서 화살표가 되돌아가 사용자에게 거절 응답을 보낸다. 정상 사용자의 요청도 거절된다">
<defs><marker id="rl12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="214" rx="12"/>
<text class="label center" x="200" y="28">받기로 정하면</text>
<text class="chip" x="56" y="56">사용자</text>
<text class="chip" x="180" y="56">앱 서버</text>
<text class="chip" x="348" y="56">Redis</text>
<text class="chip" x="115" y="80">① 요청</text>
<path class="line" d="M84,94 L150,94" marker-end="url(#rl12)"/>
<text class="chip" x="258" y="76">② 횟수 요청</text>
<path class="line" d="M208,94 L268,94"/>
<path class="line" d="M270,86 L286,102 M286,86 L270,102"/>
<text class="small" x="278" y="118">연결 실패</text>
<path class="line" d="M180,122 L180,164 L242,164" marker-end="url(#rl12)"/>
<rect class="kafka" x="246" y="146" width="138" height="36" rx="6"/>
<text class="chip" x="315" y="164">③ 요청을 처리</text>
<circle class="box" cx="56" cy="94" r="26"/><use class="ic" href="#i-user" x="38.5" y="76.5" width="35" height="35"/>
<circle class="kafka" cx="180" cy="94" r="28"/><use class="ic" href="#i-server" x="161" y="75" width="38" height="38"/>
<circle class="bad" cx="348" cy="94" r="26"/><use class="ic" href="#i-desk" x="330.5" y="76.5" width="35" height="35"/>
<text class="small" x="200" y="200">그동안 횟수 제한이 없어요</text>
<rect class="line" x="4" y="228" width="392" height="214" rx="12"/>
<text class="label center" x="200" y="252">막기로 정하면</text>
<text class="chip" x="56" y="280">사용자</text>
<text class="chip" x="180" y="280">앱 서버</text>
<text class="chip" x="348" y="280">Redis</text>
<text class="chip" x="115" y="304">① 요청</text>
<path class="line" d="M84,318 L150,318" marker-end="url(#rl12)"/>
<text class="chip" x="258" y="300">② 횟수 요청</text>
<path class="line" d="M208,318 L268,318"/>
<path class="line" d="M270,310 L286,326 M286,310 L270,326"/>
<text class="small" x="278" y="342">연결 실패</text>
<path class="line" d="M180,346 L180,392 L56,392 L56,346" marker-end="url(#rl12)"/>
<text class="chip" x="118" y="376">③ 거절 응답</text>
<circle class="box" cx="56" cy="318" r="26"/><use class="ic" href="#i-user" x="38.5" y="300.5" width="35" height="35"/>
<circle class="box" cx="180" cy="318" r="28"/><use class="ic" href="#i-server" x="161" y="299" width="38" height="38"/>
<circle class="bad" cx="348" cy="318" r="26"/><use class="ic" href="#i-desk" x="330.5" y="300.5" width="35" height="35"/>
<text class="small" x="200" y="424">정상 요청도 거절돼요</text>
</svg>
<ol class="steps">
<li>Redis에 못 닿으면 앱 서버는 횟수를 몰라요</li>
<li>요청을 받을지는 앱 서버 코드로 정해요</li>
<li>제한 없이 받는 위험과 막는 불편을 비교해요</li>
</ol>
</section>
</div>

</div>
