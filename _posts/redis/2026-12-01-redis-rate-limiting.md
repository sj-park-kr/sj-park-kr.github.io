---
layout: post
design: night
product_ui: true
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
{% include redis-art.html %}
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 쏟아지는 요청은 횟수를 정해 막아요</h2>

<section class="slide">
<h3>요청이 쏟아지면 다른 사용자도 늦어질 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="사용자 1의 화면에서 같은 요청이 아홉 번 나가 서버 세 대에 세 건씩 쌓였어요. 사용자 2는 한 번만 보냈어도 답을 기다릴 수 있어요. 숫자는 예시예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="312" rx="12"/>
<text class="label center" x="200" y="25">사용자 1 · 같은 요청 9건</text>
<use href="#rd-server" x="55" y="45" width="50" height="50"/>
<text class="big" x="80" y="111">서버 A</text>
<use href="#rd-card" x="44" y="128" width="72" height="34"/>
<text class="chip" x="80" y="147">1번</text>
<use href="#rd-card" x="44" y="166" width="72" height="34"/>
<text class="chip" x="80" y="185">4번</text>
<use href="#rd-card" x="44" y="204" width="72" height="34"/>
<text class="chip" x="80" y="223">7번</text>
<use href="#rd-server" x="175" y="45" width="50" height="50"/>
<text class="big" x="200" y="111">서버 B</text>
<use href="#rd-card" x="164" y="128" width="72" height="34"/>
<text class="chip" x="200" y="147">2번</text>
<use href="#rd-card" x="164" y="166" width="72" height="34"/>
<text class="chip" x="200" y="185">5번</text>
<use href="#rd-card" x="164" y="204" width="72" height="34"/>
<text class="chip" x="200" y="223">8번</text>
<use href="#rd-server" x="295" y="45" width="50" height="50"/>
<text class="big" x="320" y="111">서버 C</text>
<use href="#rd-card" x="284" y="128" width="72" height="34"/>
<text class="chip" x="320" y="147">3번</text>
<use href="#rd-card" x="284" y="166" width="72" height="34"/>
<text class="chip" x="320" y="185">6번</text>
<use href="#rd-card" x="284" y="204" width="72" height="34"/>
<text class="chip" x="320" y="223">9번</text>
<rect class="highlight" x="30" y="257" width="340" height="52" rx="12"/>
<use href="#rd-app" x="41" y="264" width="44" height="38"/>
<text class="big" x="220" y="285">사용자 2 · 서버 A의 7번 뒤에 대기</text>
</g>
</svg>
<ol class="steps">
<li>화면 프로그램의 실수로 같은 요청이 계속 갈 수 있어요</li>
<li>서버가 한꺼번에 할 수 있는 일에는 끝이 있어요</li>
</ol>
</section>

<section class="slide">
<h3>요청 수 제한은 받을 횟수를 정하는 규칙이에요</h3>
<svg class="dg" viewBox="0 0 400 245" role="img" aria-label="사용자 1의 첫 요청부터 60초 동안 세 번까지 받고 네 번째부터 거절해요. 기한이 지나면 다시 첫 번째로 세요. 설명용 예시예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="237" rx="12"/>
<text class="label center" x="200" y="25">사용자 1 · 첫 요청부터 60초에 3번까지</text>
<rect class="surface" x="14" y="58" width="270" height="126" rx="12"/>
<path class="line dash" d="M294,48 L294,192"/>
<text class="chip" x="53" y="81">1번째</text>
<use href="#rd-ok" x="37" y="100" width="32" height="32"/>
<text class="chip" x="53" y="157">통과</text>
<text class="chip" x="117" y="81">2번째</text>
<use href="#rd-ok" x="101" y="100" width="32" height="32"/>
<text class="chip" x="117" y="157">통과</text>
<text class="chip" x="181" y="81">3번째</text>
<use href="#rd-ok" x="165" y="100" width="32" height="32"/>
<text class="chip" x="181" y="157">통과</text>
<text class="chip" x="245" y="81">4번째</text>
<use href="#rd-stop" x="229" y="100" width="32" height="32"/>
<text class="alert" x="245" y="157">거절</text>
<text class="chip" x="343" y="81">1번째</text>
<use href="#rd-ok" x="327" y="100" width="32" height="32"/>
<text class="chip" x="343" y="157">통과</text>
<use href="#rd-clock" x="231" y="193" width="36" height="36"/>
<text class="big" x="331" y="212">60초 경과</text>
</g>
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
<svg class="dg" viewBox="0 0 400 337" role="img" aria-label="사용자 1이 60초 안에 보낸 아홉 건을 서버 A, B, C에 차례로 나눠요. 각 서버가 세 번까지 허용하면 아홉 건 모두 통과해요. 한도와 요청 수는 예시예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="329" rx="12"/>
<text class="label center" x="200" y="25">사용자 1 · 서버마다 60초에 3번까지</text>
<use href="#rd-server" x="55" y="44" width="50" height="50"/>
<text class="big" x="80" y="110">서버 A</text>
<use href="#rd-ok" x="46" y="131" width="26" height="26"/>
<text class="chip" x="96" y="146">1번</text>
<use href="#rd-ok" x="46" y="169" width="26" height="26"/>
<text class="chip" x="96" y="184">4번</text>
<use href="#rd-ok" x="46" y="207" width="26" height="26"/>
<text class="chip" x="96" y="222">7번</text>
<text class="big" x="80" y="263">3건 통과</text>
<use href="#rd-server" x="175" y="44" width="50" height="50"/>
<text class="big" x="200" y="110">서버 B</text>
<use href="#rd-ok" x="166" y="131" width="26" height="26"/>
<text class="chip" x="216" y="146">2번</text>
<use href="#rd-ok" x="166" y="169" width="26" height="26"/>
<text class="chip" x="216" y="184">5번</text>
<use href="#rd-ok" x="166" y="207" width="26" height="26"/>
<text class="chip" x="216" y="222">8번</text>
<text class="big" x="200" y="263">3건 통과</text>
<use href="#rd-server" x="295" y="44" width="50" height="50"/>
<text class="big" x="320" y="110">서버 C</text>
<use href="#rd-ok" x="286" y="131" width="26" height="26"/>
<text class="chip" x="336" y="146">3번</text>
<use href="#rd-ok" x="286" y="169" width="26" height="26"/>
<text class="chip" x="336" y="184">6번</text>
<use href="#rd-ok" x="286" y="207" width="26" height="26"/>
<text class="chip" x="336" y="222">9번</text>
<text class="big" x="320" y="263">3건 통과</text>
<rect class="highlight" x="35" y="286" width="330" height="42" rx="12"/>
<text class="big" x="200" y="308">3건 + 3건 + 3건 = 9건 통과</text>
</g>
</svg>
<ol class="steps">
<li>각 서버는 다른 서버가 센 횟수를 몰라요</li>
<li>9번을 3번씩 나눈 것은 설명을 위한 값이에요 (예시)</li>
</ol>
<p class="more">요청을 서버에 나누는 장치는 <a href="{{ '/2026/11/23/load-balancer/' | relative_url }}">네트워크 7편 로드 밸런서</a>에서 봐요</p>
</section>

<section class="slide">
<h3>공용 책상에 사용자마다 횟수표를 둬요</h3>
<svg class="dg" viewBox="0 0 400 464" role="img" aria-label="같은 아홉 건을 Redis에서 함께 세요. 서버 A, B, C가 1, 2, 3을 받아 통과시키고 A가 4를 받아 거절해요. 5번부터 9번까지도 거절해요. 사용자 2는 따로 세요. 숫자는 예시예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="456" rx="12"/>
<text class="label center" x="200" y="25">사용자 1 · 세 서버 합쳐 60초에 3번까지</text>
<use href="#rd-server" x="55" y="42" width="50" height="50"/>
<text class="big" x="80" y="108">서버 A</text>
<use href="#rd-ok" x="46" y="129" width="26" height="26"/>
<text class="chip" x="96" y="144">1번</text>
<use href="#rd-stop" x="46" y="167" width="26" height="26"/>
<text class="chip" x="96" y="182">4번</text>
<use href="#rd-stop" x="46" y="205" width="26" height="26"/>
<text class="chip" x="96" y="220">7번</text>
<use href="#rd-server" x="175" y="42" width="50" height="50"/>
<text class="big" x="200" y="108">서버 B</text>
<use href="#rd-ok" x="166" y="129" width="26" height="26"/>
<text class="chip" x="216" y="144">2번</text>
<use href="#rd-stop" x="166" y="167" width="26" height="26"/>
<text class="chip" x="216" y="182">5번</text>
<use href="#rd-stop" x="166" y="205" width="26" height="26"/>
<text class="chip" x="216" y="220">8번</text>
<use href="#rd-server" x="295" y="42" width="50" height="50"/>
<text class="big" x="320" y="108">서버 C</text>
<use href="#rd-ok" x="286" y="129" width="26" height="26"/>
<text class="chip" x="336" y="144">3번</text>
<use href="#rd-stop" x="286" y="167" width="26" height="26"/>
<text class="chip" x="336" y="182">6번</text>
<use href="#rd-stop" x="286" y="205" width="26" height="26"/>
<text class="chip" x="336" y="220">9번</text>
<text class="big" x="200" y="258">3건 통과 · 6건 거절</text>
<use href="#rd-desk" x="56" y="349" width="288" height="88"/>
<use href="#rd-card" x="68" y="281" width="128" height="68"/>
<text class="chip" x="132" y="309">사용자 1</text>
<text class="big" x="132" y="334">시도 9건</text>
<use href="#rd-card" x="204" y="281" width="128" height="68"/>
<text class="chip" x="268" y="309">사용자 2</text>
<text class="big" x="268" y="334">첫 요청 통과</text>
<text class="chip" x="200" y="449">공용 책상 · Redis</text>
</g>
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
<svg class="dg" viewBox="0 0 400 352" role="img" aria-label="사용자 1의 횟수가 2에서 시작해요. 서버 C가 INCR로 받은 값 3은 한도 안이라 통과시켜요. 다음 서버 A는 4를 받아 거절해요. 숫자는 예시예요.">
<defs><marker id="rate-4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="344" rx="12"/>
<text class="label center" x="200" y="25">사용자 1 · 한도 3번</text>
<use href="#rd-server" x="41" y="44" width="48" height="48"/>
<use href="#rd-card" x="258" y="43" width="124" height="51"/>
<text class="big" x="320" y="73">Redis · 2번</text>
<path class="line dash" d="M65,122 L65,190 M89,240 L89,308 M320,100 L320,332"/>
<text class="label center" x="65" y="108">서버 C</text>
<path class="line" d="M70,145 L315,145" marker-end="url(#rate-4)"/>
<text class="chip" x="192.5" y="129">INCR · 1 더하기</text>
<path class="line" d="M315,173 L70,173" marker-end="url(#rate-4)"/>
<text class="chip" x="192.5" y="190">Redis가 3을 답해요</text>
<rect class="surface" x="329" y="151" width="62" height="42" rx="12"/>
<text class="big" x="360" y="172">3번</text>
<use href="#rd-ok" x="28" y="192" width="22" height="22"/>
<text class="chip" x="83" y="204">통과</text>
<use href="#rd-server" x="15" y="222" width="42" height="42"/>
<text class="label center" x="89" y="226">서버 A</text>
<path class="line" d="M94,263 L315,263" marker-end="url(#rate-4)"/>
<text class="chip" x="192.5" y="247">INCR · 1 더하기</text>
<path class="line" d="M315,291 L94,291" marker-end="url(#rate-4)"/>
<text class="chip" x="192.5" y="308">Redis가 4를 답해요</text>
<rect class="surface" x="329" y="269" width="62" height="42" rx="12"/>
<text class="big" x="360" y="290">4번</text>
<use href="#rd-stop" x="28" y="310" width="22" height="22"/>
<text class="alert" x="83" y="322">거절</text>
</g>
</svg>
<ol class="steps">
<li>INCR는 횟수를 1 올리고 새 값을 답하는 명령이에요</li>
<li>횟수표가 없으면 0에서 올려 1이 돼요</li>
</ol>
<p class="more">INCR는 <a href="{{ '/2026/11/16/data-types/' | relative_url }}">2편 자료형</a>에서도 봤어요 · 참고: <a href="https://redis.io/docs/latest/commands/incr/">Redis 공식 문서: INCR</a> · <a href="https://redis.io/tutorials/howtos/ratelimiting/">요청 수 제한 튜토리얼</a></p>
</section>

<section class="slide">
<h3>횟수가 1일 때만 앱 서버가 기한을 걸어요</h3>
<svg class="dg" viewBox="0 0 400 438" role="img" aria-label="0초, 25초, 50초, 75초에 요청이 와요. 매번 기한을 걸면 삭제 예정이 60초, 85초, 110초, 135초로 밀려 75초 요청은 네 번째예요. 처음에만 걸면 60초에 표가 비고 75초에 다시 첫 번째예요. 한도 3번과 시간은 예시예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="211" rx="12"/>
<text class="label center" x="200" y="25">요청마다 기한을 다시 걸어요</text>
<text class="chip" x="58" y="64">시각</text>
<text class="chip" x="58" y="105">횟수</text>
<text class="chip" x="58" y="143">삭제 예정</text>
<text class="chip" x="133" y="64">0초</text>
<use href="#rd-card" x="107" y="79" width="52" height="84"/>
<text class="big" x="133" y="107">1번</text>
<text class="chip" x="133" y="143">60초</text>
<text class="chip" x="189" y="64">25초</text>
<use href="#rd-card" x="163" y="79" width="52" height="84"/>
<text class="big" x="189" y="107">2번</text>
<text class="chip" x="189" y="143">85초</text>
<text class="chip" x="245" y="64">50초</text>
<use href="#rd-card" x="219" y="79" width="52" height="84"/>
<text class="big" x="245" y="107">3번</text>
<text class="chip" x="245" y="143">110초</text>
<text class="chip" x="301" y="64">60초</text>
<use href="#rd-card" x="275" y="79" width="52" height="84"/>
<text class="big" x="301" y="107">3번</text>
<text class="chip" x="301" y="143">110초</text>
<text class="chip" x="357" y="64">75초</text>
<use href="#rd-card" x="331" y="79" width="52" height="84"/>
<text class="big" x="357" y="107">4번</text>
<text class="chip" x="357" y="143">135초</text>
<use href="#rd-stop" x="80" y="173" width="26" height="26"/>
<text class="big" x="221" y="188">75초 · 네 번째라 거절</text>
<rect class="line" x="5" y="223" width="390" height="211" rx="12"/>
<text class="label center" x="200" y="244">횟수가 1일 때만 기한을 걸어요</text>
<text class="chip" x="58" y="283">시각</text>
<text class="chip" x="58" y="324">횟수</text>
<text class="chip" x="58" y="362">삭제 예정</text>
<text class="chip" x="133" y="283">0초</text>
<use href="#rd-card" x="107" y="298" width="52" height="84"/>
<text class="big" x="133" y="326">1번</text>
<text class="chip" x="133" y="362">60초</text>
<text class="chip" x="189" y="283">25초</text>
<use href="#rd-card" x="163" y="298" width="52" height="84"/>
<text class="big" x="189" y="326">2번</text>
<text class="chip" x="189" y="362">60초</text>
<text class="chip" x="245" y="283">50초</text>
<use href="#rd-card" x="219" y="298" width="52" height="84"/>
<text class="big" x="245" y="326">3번</text>
<text class="chip" x="245" y="362">60초</text>
<text class="chip" x="301" y="283">60초</text>
<rect class="line dash" x="276" y="300" width="50" height="82" rx="12"/>
<text class="chip" x="301" y="342">비움</text>
<text class="chip" x="357" y="283">75초</text>
<use href="#rd-card" x="331" y="298" width="52" height="84"/>
<text class="big" x="357" y="326">1번</text>
<text class="chip" x="357" y="362">135초</text>
<use href="#rd-ok" x="80" y="392" width="26" height="26"/>
<text class="big" x="221" y="407">75초 · 첫 요청이라 통과</text>
<path class="rule" d="M12,219 L388,219"/>
</g>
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
<svg class="dg" viewBox="0 0 400 416" role="img" aria-label="앱 서버가 INCR 뒤에 멈추면 EXPIRE를 못 보내 기한 없는 표가 남아요. Lua로 함께 보내면 Redis가 횟수를 올리고 값이 1일 때 기한까지 걸어요. 시간은 예시예요.">
<defs><marker id="rate-6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="200" rx="12"/>
<text class="label center" x="200" y="25">두 명령을 따로 보낼 때</text>
<use href="#rd-server" x="22" y="74" width="56" height="56"/>
<text class="chip" x="50" y="150">앱 서버</text>
<use href="#rd-card" x="247" y="57" width="128" height="68"/>
<text class="chip" x="311" y="84">횟수 1번</text>
<text class="big" x="311" y="108">기한 없음</text>
<use href="#rd-desk" x="239" y="125" width="144" height="44"/>
<text class="chip" x="311" y="182">Redis</text>
<path class="line" d="M86,80 L239,80" marker-end="url(#rate-6)"/>
<text class="chip" x="162.5" y="64">INCR</text>
<path class="line" d="M239,113 L86,113" marker-end="url(#rate-6)"/>
<text class="chip" x="162.5" y="97">횟수 1</text>
<path class="line dash" d="M86,153 L196,153"/>
<use href="#rd-stop" x="195" y="140" width="26" height="26"/>
<text class="chip" x="143" y="137">EXPIRE</text>
<text class="alert" x="104" y="182">앱 서버가 멈춰요</text>
<rect class="line" x="5" y="212" width="390" height="200" rx="12"/>
<text class="label center" x="200" y="233">Lua로 묶어서 보낼 때</text>
<use href="#rd-server" x="22" y="282" width="56" height="56"/>
<text class="chip" x="50" y="358">앱 서버</text>
<use href="#rd-card" x="247" y="265" width="128" height="68"/>
<text class="chip" x="311" y="292">횟수 1번</text>
<text class="big" x="311" y="316">60초 뒤 만료</text>
<use href="#rd-desk" x="239" y="333" width="144" height="44"/>
<text class="chip" x="311" y="390">Redis</text>
<path class="line" d="M86,288 L239,288" marker-end="url(#rate-6)"/>
<text class="chip" x="162.5" y="272">Lua 스크립트</text>
<text class="chip" x="162" y="312">Redis에서 INCR</text>
<text class="chip" x="162" y="335">첫 요청이면 EXPIRE</text>
<path class="line" d="M239,359 L86,359" marker-end="url(#rate-6)"/>
<text class="chip" x="162.5" y="377">횟수 1</text>
<path class="rule" d="M12,208 L388,208"/>
</g>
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
<svg class="dg" viewBox="0 0 400 312" role="img" aria-label="0초에 시작해 40초에 네 번째 요청이 오면 한도 3번을 넘어요. 앱 서버는 만료까지 남은 20초를 429 응답에 담아요. 화면은 60초에 다시 요청해요. 시간과 한도는 예시예요.">
<defs><marker id="rate-7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="304" rx="12"/>
<text class="label center" x="200" y="25">0초에 시작 · 60초에 만료</text>
<use href="#rd-app" x="24" y="46" width="64" height="56"/>
<use href="#rd-server" x="316" y="46" width="56" height="56"/>
<text class="chip" x="56" y="120">사용자 1</text>
<text class="chip" x="344" y="120">서버 A</text>
<path class="line" d="M96,83 L307,83" marker-end="url(#rate-7)"/>
<text class="chip" x="201.5" y="67">40초 · 네 번째 요청</text>
<text class="alert" x="201" y="108">4번 > 한도 3번</text>
<path class="line dash" d="M56,137 L56,291 M344,137 L344,291"/>
<rect class="highlight" x="90" y="137" width="220" height="44" rx="12"/>
<text class="big" x="200" y="160">60초 − 40초 = 20초</text>
<path class="line" d="M340,224 L60,224" marker-end="url(#rate-7)"/>
<text class="chip" x="200" y="208">429 · Retry-After: 20</text>
<path class="line" d="M60,288 L340,288" marker-end="url(#rate-7)"/>
<text class="chip" x="200" y="272">60초 · 다시 요청</text>
<use href="#rd-clock" x="79" y="233" width="30" height="30"/>
<text class="chip" x="157" y="248">20초 대기</text>
</g>
</svg>
<ol class="steps">
<li>429는 너무 많이 보냈다는 상태 코드(응답 결과 번호)예요</li>
<li>앱은 Retry-After를 보고 기다릴 수 있어요</li>
<li>거절해도 INCR 횟수는 늘고 기한은 그대로예요 (앞의 방식)</li>
</ol>
<p class="more">상태 코드와 헤더는 <a href="{{ '/2026/11/18/http-request-response/' | relative_url }}">네트워크 1편 HTTP</a>에서 봐요 · 참고: <a href="https://www.rfc-editor.org/rfc/rfc6585#section-4">RFC 6585</a></p>
</section>

<section class="slide">
<h3>고정 창은 경계 앞뒤로 더 통과할 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 402" role="img" aria-label="0초부터 50초 사이는 줄여 그렸어요. 고정 창은 60초에 끝나고 64초에 새로 열려 69초 요청도 통과해요. 슬라이딩 창에서는 최근 60초 안에 50초, 55초, 64초 요청이 이미 통과해서 69초 요청을 거절해요. 시간과 한도는 예시예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="193" rx="12"/>
<text class="label center" x="200" y="25">고정 창 · 60초에 첫 구간 종료</text>
<rect class="surface" x="10" y="46" width="216" height="104" rx="12"/>
<rect class="highlight" x="235" y="46" width="151" height="104" rx="12"/>
<text class="chip" x="118" y="68">0초부터 3건</text>
<text class="chip" x="310" y="68">64초 첫 요청 · 2건</text>
<text class="chip" x="42" y="96">0초</text>
<use href="#rd-ok" x="29" y="112" width="26" height="26"/>
<text class="chip" x="127" y="96">50초</text>
<use href="#rd-ok" x="114" y="112" width="26" height="26"/>
<text class="chip" x="192" y="96">55초</text>
<use href="#rd-ok" x="179" y="112" width="26" height="26"/>
<text class="chip" x="273" y="96">64초</text>
<use href="#rd-ok" x="260" y="112" width="26" height="26"/>
<text class="chip" x="348" y="96">69초</text>
<use href="#rd-ok" x="335" y="112" width="26" height="26"/>
<path class="line" d="M69,107 l6,-18 M77,107 l6,-18"/>
<text class="big" x="200" y="175">50~69초 · 4건 통과, 69초 통과</text>
<rect class="line" x="5" y="205" width="390" height="193" rx="12"/>
<text class="label center" x="200" y="226">슬라이딩 창 · 69초에서 돌아본 60초</text>
<rect class="highlight" x="95" y="247" width="291" height="104" rx="12"/>
<text class="chip" x="236" y="269">최근 60초에 이미 3건 통과</text>
<text class="chip" x="42" y="297">0초</text>
<use href="#rd-ok" x="29" y="313" width="26" height="26"/>
<text class="chip" x="127" y="297">50초</text>
<use href="#rd-ok" x="114" y="313" width="26" height="26"/>
<text class="chip" x="192" y="297">55초</text>
<use href="#rd-ok" x="179" y="313" width="26" height="26"/>
<text class="chip" x="273" y="297">64초</text>
<use href="#rd-ok" x="260" y="313" width="26" height="26"/>
<text class="chip" x="348" y="297">69초</text>
<use href="#rd-stop" x="335" y="313" width="26" height="26"/>
<path class="line" d="M69,308 l6,-18 M77,308 l6,-18"/>
<text class="big" x="200" y="376">50~69초 · 3건 통과, 69초 거절</text>
<path class="rule" d="M12,201 L388,201"/>
</g>
</svg>
<ol class="steps">
<li>60초에 만료된 뒤 첫 요청이 새 창을 열어요</li>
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
<svg class="dg" viewBox="0 0 400 254" role="img" aria-label="로그인 시도, 공개 API 호출, 인증 문자 요청을 제한할 수 있어요. 앱 서버에서 세면 거절할 요청도 이미 서버까지 와 있어서 서버 앞의 몰림은 따로 막아야 해요.">
<defs><marker id="rate-9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="5" y="4" width="190" height="246" rx="12"/>
<text class="label center" x="100" y="28">한 사람의 반복 요청</text>
<rect class="line" x="205" y="4" width="190" height="246" rx="12"/>
<text class="label center" x="300" y="28">앱 서버 앞의 몰림</text>
<path class="rule" d="M200,12 L200,246"/>
<use href="#rd-card" x="26" y="51" width="148" height="51"/>
<text class="chip" x="100" y="81">로그인 시도</text>
<use href="#rd-card" x="26" y="113" width="148" height="51"/>
<text class="chip" x="100" y="143">공개 API 호출</text>
<use href="#rd-card" x="26" y="175" width="148" height="51"/>
<text class="chip" x="100" y="205">인증 문자 요청</text>
<use href="#rd-server" x="268" y="122" width="64" height="64"/>
<use href="#rd-card" x="247" y="52" width="32" height="26"/>
<text class="chip" x="263" y="69">4번</text>
<path class="line" d="M263,84 L281.5,118" marker-end="url(#rate-9)"/>
<use href="#rd-card" x="284" y="52" width="32" height="26"/>
<text class="chip" x="300" y="69">5번</text>
<path class="line" d="M300,84 L300,118" marker-end="url(#rate-9)"/>
<use href="#rd-card" x="321" y="52" width="32" height="26"/>
<text class="chip" x="337" y="69">6번</text>
<path class="line" d="M337,84 L318.5,118" marker-end="url(#rate-9)"/>
<text class="chip" x="300" y="205">앱 서버까지 도착</text>
<text class="alert" x="300" y="229">그 뒤에 거절</text>
</g>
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
<svg class="dg" viewBox="0 0 400 305" role="img" aria-label="같은 사무실 IP에서 사용자 1이 세 번, 사용자 2가 한 번 요청해요. 공유 IP로 세면 사용자 2는 네 번째라 거절돼요. 사용자 ID로 세면 첫 요청으로 통과해요. 한도 3번은 예시예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="190" height="297" rx="12"/>
<text class="label center" x="100" y="26">공유 IP로 집계</text>
<use href="#rd-person" x="25" y="48" width="36" height="42"/>
<text class="chip" x="120" y="70">사용자 1 · 3건</text>
<use href="#rd-person" x="25" y="105" width="36" height="42"/>
<text class="chip" x="120" y="127">사용자 2 · 1건</text>
<use href="#rd-card" x="21" y="161" width="158" height="80"/>
<text class="chip" x="100" y="191">두 사람 합계</text>
<text class="big" x="100" y="221">3건 + 1건 = 4건</text>
<use href="#rd-stop" x="29" y="256" width="26" height="26"/>
<text class="big" x="120" y="271">사용자 2 거절</text>
<rect class="line" x="205" y="4" width="190" height="297" rx="12"/>
<text class="label center" x="300" y="26">사용자 ID로 집계</text>
<use href="#rd-person" x="225" y="48" width="36" height="42"/>
<text class="chip" x="320" y="70">사용자 1 · 3건</text>
<use href="#rd-person" x="225" y="105" width="36" height="42"/>
<text class="chip" x="320" y="127">사용자 2 · 1건</text>
<use href="#rd-card" x="221" y="161" width="158" height="80"/>
<text class="chip" x="300" y="191">사용자 2만</text>
<text class="big" x="300" y="221">1건</text>
<use href="#rd-ok" x="229" y="256" width="26" height="26"/>
<text class="big" x="320" y="271">사용자 2 통과</text>
<path class="rule" d="M200,12 L200,297"/>
</g>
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
<svg class="dg" viewBox="0 0 400 404" role="img" aria-label="사용자 2의 첫 요청을 받은 앱 서버가 Redis에 닿지 않아요. 받기로 정하면 횟수 제한 없이 처리해요. 막기로 정하면 정상 요청도 거절해요.">
<defs><marker id="rate-11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="194" rx="12"/>
<text class="label center" x="200" y="25">연결 실패 시 허용</text>
<use href="#rd-app" x="17" y="62" width="60" height="52"/>
<use href="#rd-server" x="150" y="60" width="56" height="56"/>
<use href="#rd-desk" x="286" y="76" width="106" height="33"/>
<text class="chip" x="47" y="135">사용자 2</text>
<text class="chip" x="178" y="135">앱 서버</text>
<text class="chip" x="339" y="135">Redis</text>
<path class="line" d="M80,91 L145,91" marker-end="url(#rate-11)"/>
<text class="chip" x="112.5" y="75">첫 요청</text>
<path class="line dash" d="M211,91 L258,91"/>
<use href="#rd-stop" x="256" y="79" width="24" height="24"/>
<text class="chip" x="243" y="65">INCR</text>
<path class="line dash" d="M47,151 V193 M178,151 V193"/>
<path class="line" d="M174,188 L52,188" marker-end="url(#rate-11)"/>
<text class="chip" x="113" y="172">처리 결과</text>
<text class="chip" x="291" y="173">한도 확인 없이 처리</text>
<rect class="line" x="5" y="206" width="390" height="194" rx="12"/>
<text class="label center" x="200" y="227">연결 실패 시 거절</text>
<use href="#rd-app" x="17" y="264" width="60" height="52"/>
<use href="#rd-server" x="150" y="262" width="56" height="56"/>
<use href="#rd-desk" x="286" y="278" width="106" height="33"/>
<text class="chip" x="47" y="337">사용자 2</text>
<text class="chip" x="178" y="337">앱 서버</text>
<text class="chip" x="339" y="337">Redis</text>
<path class="line" d="M80,293 L145,293" marker-end="url(#rate-11)"/>
<text class="chip" x="112.5" y="277">첫 요청</text>
<path class="line dash" d="M211,293 L258,293"/>
<use href="#rd-stop" x="256" y="281" width="24" height="24"/>
<text class="chip" x="243" y="267">INCR</text>
<path class="line dash" d="M47,353 V395 M178,353 V395"/>
<path class="line" d="M174,390 L52,390" marker-end="url(#rate-11)"/>
<text class="chip" x="113" y="374">거절 응답</text>
<text class="alert" x="291" y="375">정상 요청도 거절</text>
<path class="rule" d="M12,202 L388,202"/>
</g>
</svg>
<ol class="steps">
<li>Redis에 못 닿으면 앱 서버는 횟수를 몰라요</li>
<li>요청을 받을지는 앱 서버 코드로 정해요</li>
<li>제한 없이 받는 위험과 막는 불편을 비교해요</li>
</ol>
</section>
</div>

</div>
