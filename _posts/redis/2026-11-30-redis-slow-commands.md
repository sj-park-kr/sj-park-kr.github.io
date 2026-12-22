---
layout: post
design: night
product_ui: true
title: "느린 명령 하나에 왜 다 같이 기다릴까? 공용 책상으로 보는 Redis 큰 키와 SCAN"
description: "Redis에서 느린 명령 하나 때문에 다른 요청까지 늦어지는 이유, 명령 실행과 I/O 스레드의 차이, 큰 키, KEYS와 SCAN의 차이, SLOWLOG로 느린 명령을 찾는 법, DEL과 UNLINK를 그림으로 설명합니다."
date: 2026-11-30 23:30:00 +0900
series: redis
episode: 8
summary: "공용 책상(Redis)은 명령을 하나씩 실행해요. 한 앱이 아주 큰 일을 시키면 그 일이 끝날 때까지 다른 앱의 짧은 명령도 차례를 기다려요."
youtube: JLy_OMdk9S0
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
{% include redis-art.html %}
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 짧은 요청도 같이 늦어져요</h2>

<section class="slide">
<h3>큰 값을 읽는 동안 짧은 요청도 기다려요</h3>
<svg class="dg" viewBox="0 0 400 316" role="img" aria-label="앱 A가 공용 책상 Redis에서 HGETALL로 재고 카드 100만 칸을 전부 읽어요. 도중에 도착한 앱 B의 GET 12는 A의 실행이 끝나야 12번 메모를 받아요. 숫자는 예시예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="308" rx="12"/>
<use href="#rd-app" x="19" y="28" width="72" height="62"/>
<text class="big" x="55" y="105">앱 A</text>
<use href="#rd-card" x="122" y="10" width="156" height="86"/>
<text class="big" x="200" y="35">재고 카드</text>
<rect class="highlight" x="129" y="50" width="44" height="36" rx="7"/>
<text class="chip" x="151" y="69">해님</text>
<rect class="highlight" x="178" y="50" width="44" height="36" rx="7"/>
<text class="chip" x="200" y="69">달님</text>
<rect class="highlight" x="227" y="50" width="44" height="36" rx="7"/>
<text class="chip" x="249" y="69">…</text>
<use href="#rd-desk" x="117" y="96" width="166" height="51"/>
<use href="#rd-app" x="309" y="28" width="72" height="62"/>
<text class="big" x="345" y="105">앱 B</text>
<text class="chip" x="55" y="131">HGETALL</text>
<text class="chip" x="345" y="131">GET 12</text>
<text class="label center" x="200" y="166">공용 책상(Redis) · 재고 100만 칸 (예시)</text>
<text class="alert" x="104" y="204">B가 메모를 요청해요</text>
<path class="line" d="M94,218 V233"/>
<rect class="highlight" x="24" y="233" width="270" height="36" rx="7"/>
<text class="chip" x="159" y="252">A가 재고를 전부 읽어요</text>
<rect class="selected" x="300" y="233" width="76" height="36" rx="7"/>
<text class="chip white" x="338" y="252">B 답변</text>
<path class="line" d="M94,274 v6 H294 v-6"/>
<text class="alert" x="194" y="301">B가 기다려요</text>
</g>
</svg>
<ol class="steps">
<li>GET은 원래 아주 짧게 끝나는 명령이에요</li>
<li>그동안 앱 B를 쓰는 사람도 기다려요</li>
</ol>
<p class="more">긴 리스트에서 같은 일이 생기는 모습은 <a href="{{ '/2026/11/16/data-types/' | relative_url }}">2편 자료형</a> · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/latency/#latency-generated-by-slow-commands">Redis 공식 문서: 느린 명령과 지연 시간</a> · <a href="https://redis.io/docs/latest/commands/hgetall/">HGETALL</a></p>
</section>

<section class="slide">
<h3>꺼낼 칸이 많을수록 책상의 일이 커져요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="같은 재고 카드에서 HGET은 해님 한 칸만, HGETALL은 100만 칸의 이름과 값을 모두 꺼내요. 숫자는 예시예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="252" rx="12"/>
<text class="label center" x="200" y="25">재고 카드(해시) · 100만 칸 (예시)</text>
<text class="big" x="100" y="65">HGET</text>
<use href="#rd-card" x="22" y="91" width="156" height="86"/>
<text class="big" x="100" y="116">재고 카드</text>
<rect class="highlight" x="29" y="131" width="44" height="36" rx="7"/>
<text class="chip" x="51" y="150">해님</text>
<rect class="surface" x="78" y="131" width="44" height="36" rx="7"/>
<text class="chip" x="100" y="150">달님</text>
<rect class="surface" x="127" y="131" width="44" height="36" rx="7"/>
<text class="chip" x="149" y="150">…</text>
<text class="big" x="100" y="204">한 칸(필드)</text>
<text class="chip" x="100" y="233">해님 3권</text>
<text class="big" x="300" y="65">HGETALL</text>
<use href="#rd-card" x="222" y="91" width="156" height="86"/>
<text class="big" x="300" y="116">재고 카드</text>
<rect class="highlight" x="229" y="131" width="44" height="36" rx="7"/>
<text class="chip" x="251" y="150">해님</text>
<rect class="highlight" x="278" y="131" width="44" height="36" rx="7"/>
<text class="chip" x="300" y="150">달님</text>
<rect class="highlight" x="327" y="131" width="44" height="36" rx="7"/>
<text class="chip" x="349" y="150">…</text>
<text class="big" x="300" y="204">모든 칸</text>
<text class="chip" x="300" y="233">해님 3권, 달님 5권, …</text>
<path class="rule" d="M200,49 V247"/>
</g>
</svg>
<ol class="steps">
<li>HGETALL의 일은 카드의 칸 수만큼 늘어요</li>
<li>HGET은 앱이 고른 칸 하나만 읽어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/hgetall/">HGETALL</a> · <a href="https://redis.io/docs/latest/commands/hget/">HGET</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">실행: 명령은 한 번에 하나씩 해요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>책상은 명령을 한 줄로 하나씩 실행해요</h3>
<svg class="dg" viewBox="0 0 400 288" role="img" aria-label="세 앱이 Redis에 명령을 보내요. 주 스레드가 A의 재고 전체 읽기, B의 메모 조회, C의 숫자 올리기를 차례로 실행해요. 순서는 예시예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="280" rx="12"/>
<use href="#rd-app" x="36" y="8" width="72" height="62"/>
<text class="big" x="72" y="85">앱 A</text>
<text class="chip" x="72" y="111">HGETALL</text>
<path class="line dash" d="M72,128 v22"/>
<use href="#rd-app" x="164" y="8" width="72" height="62"/>
<text class="big" x="200" y="85">앱 B</text>
<text class="chip" x="200" y="111">GET 12</text>
<path class="line dash" d="M200,128 v22"/>
<use href="#rd-app" x="292" y="8" width="72" height="62"/>
<text class="big" x="328" y="85">앱 C</text>
<text class="chip" x="328" y="111">INCR</text>
<path class="line dash" d="M328,128 v22"/>
<rect class="surface" x="14" y="150" width="372" height="90" rx="7"/>
<text class="label center" x="200" y="171">주 스레드 · 명령을 실행하는 순서 (예시)</text>
<rect class="highlight" x="24" y="190" width="156" height="36" rx="7"/>
<text class="chip" x="102" y="209">① A 재고 전체</text>
<rect class="selected" x="186" y="190" width="98" height="36" rx="7"/>
<text class="chip white" x="235" y="209">② B 조회</text>
<rect class="highlight" x="290" y="190" width="86" height="36" rx="7"/>
<text class="chip" x="333" y="209">③ C 증가</text>
<text class="chip" x="200" y="264">스레드는 프로그램 안에서 일하는 흐름이에요</text>
</g>
</svg>
<ol class="steps">
<li>앞 명령이 길면 뒤의 앱은 그만큼 기다려요</li>
</ol>
<p class="more">한 명령 중간에 다른 명령이 못 끼는 이야기는 <a href="{{ '/2026/11/16/data-types/' | relative_url }}">2편 자료형</a> · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/latency/#single-threaded-nature-of-redis">Redis의 스레드 구조</a> · <a href="https://redis.io/docs/latest/develop/ai/search-and-query/administration/configuration/">Search 설정(search-workers)</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 모든 명령이 늘 한 줄로 실행되나요?</summary>
<p>A. 이 글의 GET, HGETALL 같은 데이터 명령은 한 줄로 실행돼요. 다만 검색 기능(Redis Search)은 search-workers 설정(기본 0)을 올리면 검색 일을 다른 스레드에 맡겨요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>I/O 스레드는 요청 읽기와 답 보내기를 도와요</h3>
<svg class="dg" viewBox="0 0 400 302" role="img" aria-label="I/O 스레드를 끈 Redis에서는 주 스레드가 B의 요청을 읽고 GET 12를 실행한 뒤 답을 보내요. 요청 읽기와 답 보내기가 네트워크 I/O예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="294" rx="12"/>
<text class="label center" x="200" y="24">I/O 스레드를 껐을 때 · 주 스레드가 맡는 일</text>
<use href="#rd-app" x="27" y="89" width="72" height="62"/>
<text class="big" x="63" y="166">앱 B</text>
<rect class="surface" x="152" y="49" width="228" height="190" rx="7"/>
<text class="big" x="266" y="76">① 요청 읽기 · I/O</text>
<path class="line" d="M98,97 H152 m-8,-6 8,6 -8,6"/>
<text class="chip" x="120" y="75">GET 12</text>
<rect class="highlight" x="164" y="122" width="204" height="36" rx="7"/>
<text class="chip" x="266" y="141">② 12번 메모 조회</text>
<text class="big" x="266" y="210">③ 답 보내기 · I/O</text>
<path class="line" d="M152,188 H63 m8,-6 -8,6 8,6"/>
<text class="chip" x="99" y="212">12번 메모</text>
<text class="chip" x="200" y="268">I/O는 네트워크로 요청과 답을 주고받는 일이에요</text>
</g>
</svg>
<ol class="steps">
<li>셋 중 답을 내보내는 일은 특히 느린 편이에요</li>
</ol>
<p class="more">참고: <a href="https://github.com/redis/redis/blob/8.0/redis.conf">Redis 8.0 redis.conf</a> · <a href="https://redis.io/blog/redis-8-0-m03-is-out-even-more-performance-new-features/">Redis 블로그: 8.0의 I/O 스레드(출시 전 단계 소개)</a></p>
</section>

<section class="slide">
<h3>I/O 스레드를 켜도 명령 실행은 한 줄이에요</h3>
<svg class="dg" viewBox="0 0 400 316" role="img" aria-label="Redis 8.0에서 I/O 스레드 가와 나가 A와 B의 요청을 나눠 읽고 답을 보내요. 주 스레드는 재고를 모두 읽은 다음 B의 GET을 실행해요. 배정과 순서는 예시예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="308" rx="12"/>
<text class="label center" x="200" y="24">Redis 8.0 · I/O 스레드를 켰을 때 (예시)</text>
<rect class="surface" x="16" y="53" width="168" height="36" rx="7"/>
<text class="chip" x="100" y="72">A · HGETALL</text>
<text class="chip" x="100" y="112">① 가 · 요청 읽기</text>
<path class="line dash" d="M100,128 v18 M100,234 v18"/>
<text class="chip" x="100" y="272">③ 가 · A에게 답 전송</text>
<rect class="surface" x="216" y="53" width="168" height="36" rx="7"/>
<text class="chip" x="300" y="72">B · GET 12</text>
<text class="chip" x="300" y="112">① 나 · 요청 읽기</text>
<path class="line dash" d="M300,128 v18 M300,234 v18"/>
<text class="chip" x="300" y="272">③ 나 · B에게 답 전송</text>
<rect class="surface" x="14" y="146" width="372" height="88" rx="7"/>
<text class="label center" x="200" y="168">② 주 스레드 하나가 차례로 실행해요</text>
<rect class="highlight" x="24" y="185" width="232" height="36" rx="7"/>
<text class="chip" x="140" y="204">먼저 A의 재고 전체</text>
<rect class="selected" x="262" y="185" width="114" height="36" rx="7"/>
<text class="chip white" x="319" y="204">다음 B 조회</text>
<text class="chip" x="200" y="300">가와 나는 I/O 스레드예요</text>
</g>
</svg>
<ol class="steps">
<li>설정 io-threads의 기본 1은 주 스레드만 써요</li>
<li>송수신이 느리고 CPU도 바쁠 때 켜 봐요</li>
<li>긴 명령 하나의 실행은 나눠지지 않아요</li>
</ol>
<p class="more">참고: <a href="https://github.com/redis/redis/blob/8.0/redis.conf">Redis 8.0 redis.conf</a> · <a href="https://redis.io/blog/redis-8-0-m03-is-out-even-more-performance-new-features/">Redis 블로그: 8.0의 I/O 스레드(출시 전 단계 소개)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">SCAN: 이름표는 나눠서 훑어요</h2>

<section class="slide">
<h3>SCAN 사이사이에 다른 명령이 낄 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 348" role="img" aria-label="이제 A는 카드 안의 칸 대신 서랍 이름표인 키를 찾아요. KEYS를 쓰면 전부 훑은 뒤에 B가 답을 받아요. SCAN을 쓰면 첫 묶음 직후에도 답을 받을 수 있어요. 순서와 횟수는 예시예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="340" rx="12"/>
<text class="label center" x="200" y="24">A가 서랍 이름표(키)를 찾아요</text>
<use href="#rd-drawer" x="12" y="46" width="120" height="60"/>
<text class="chip" x="72" y="70">book:1</text>
<use href="#rd-drawer" x="140" y="46" width="120" height="60"/>
<text class="chip" x="200" y="70">book:2</text>
<use href="#rd-drawer" x="268" y="46" width="120" height="60"/>
<text class="chip" x="328" y="70">book:3</text>
<text class="alert" x="97" y="137">B의 GET 12 도착</text>
<path class="line" d="M94,150 v10"/>
<rect class="highlight" x="24" y="160" width="258" height="36" rx="7"/>
<text class="chip" x="153" y="179">KEYS · 한 번에 전부</text>
<rect class="selected" x="288" y="160" width="76" height="36" rx="7"/>
<text class="chip white" x="326" y="179">B 답변</text>
<text class="chip" x="200" y="217">B는 마지막 이름표까지 기다려요</text>
<text class="alert" x="97" y="246">B의 GET 12 도착</text>
<path class="line" d="M94,260 v10"/>
<rect class="highlight" x="24" y="270" width="90" height="36" rx="7"/>
<text class="chip" x="69" y="289">SCAN</text>
<rect class="selected" x="120" y="270" width="76" height="36" rx="7"/>
<text class="chip white" x="158" y="289">B 답변</text>
<rect class="highlight" x="202" y="270" width="84" height="36" rx="7"/>
<text class="chip" x="244" y="289">SCAN</text>
<rect class="highlight" x="292" y="270" width="84" height="36" rx="7"/>
<text class="chip" x="334" y="289">SCAN</text>
<text class="chip" x="200" y="327">나눠 찾으면 중간에도 B가 답을 받아요</text>
<path class="rule" d="M12,232 H388"/>
</g>
</svg>
<ol class="steps">
<li>카드 안의 칸을 나눠 볼 때는 HSCAN을 써요</li>
<li>앱의 평소 코드는 KEYS 대신 SCAN을 써요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/keys/">KEYS</a> · <a href="https://redis.io/docs/latest/commands/scan/">SCAN</a></p>
</section>

<section class="slide">
<h3>SCAN은 커서 0이 돌아올 때까지 보내요</h3>
<svg class="dg" viewBox="0 0 400 344" role="img" aria-label="앱 A가 SCAN 0을 보내면 Redis가 book:1과 book:2, 다음 커서 1을 줘요. SCAN 1로 이어서 book:3과 끝 표시인 0을 받아요. 번호는 예시예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="336" rx="12"/>
<text class="label center" x="200" y="23">커서는 다음에 이어 찾을 때 넣는 번호예요</text>
<use href="#rd-app" x="20" y="51" width="72" height="62"/>
<text class="big" x="56" y="128">앱 A</text>
<use href="#rd-desk" x="292" y="72" width="104" height="32"/>
<text class="big" x="344" y="128">Redis</text>
<path class="line dash" d="M56,150 V326 M344,150 V326"/>
<text class="chip" x="200" y="151">SCAN 0 · 시작</text>
<path class="line" d="M56,165 H344 m-8,-6 8,6 -8,6"/>
<text class="alert" x="200" y="198">book:1, book:2 · 커서 1</text>
<path class="line" d="M344,212 H56 m8,-6 -8,6 8,6"/>
<text class="alert" x="200" y="253">SCAN 1 · 이어서</text>
<path class="line" d="M56,267 H344 m-8,-6 8,6 -8,6"/>
<text class="chip" x="200" y="302">book:3 · 커서 0 (끝)</text>
<path class="line" d="M344,316 H56 m8,-6 -8,6 8,6"/>
</g>
</svg>
<ol class="steps">
<li>앱은 받은 커서를 고치지 않고 그대로 넣어요</li>
<li>빈 목록을 받아도 앱은 커서 0까지 이어 보내요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/scan/">Redis 공식 문서: SCAN</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>SCAN은 같은 이름표를 또 줄 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 464" role="img" aria-label="내부 표를 서랍에 비유한 예시예요. SCAN 0으로 서랍 0의 book:1과 book:2, 커서 1을 받아요. 서랍 수가 줄어 book:3도 서랍 0으로 옮겨요. SCAN 1이 서랍 0을 다시 읽어 처음 두 이름표를 또 주고 커서 0으로 끝나요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="456" rx="12"/>
<text class="label center" x="200" y="24">① SCAN 0 · Redis가 서랍 0을 열어요</text>
<use href="#rd-drawer" x="40" y="46" width="120" height="60"/>
<text class="chip" x="100" y="70">서랍 0</text>
<use href="#rd-drawer" x="240" y="46" width="120" height="60"/>
<text class="chip" x="300" y="70">서랍 1</text>
<rect class="highlight" x="16" y="114" width="168" height="36" rx="7"/>
<text class="chip" x="100" y="133">book:1, book:2</text>
<text class="chip" x="300" y="133">book:3</text>
<text class="chip" x="200" y="171">앱이 받은 답 · book:1, book:2와 커서 1</text>
<path class="rule" d="M12,193 H388"/>
<text class="label center" x="200" y="217">② 서랍이 줄어 book:3이 서랍 0으로 옮겨요</text>
<use href="#rd-drawer" x="40" y="240" width="120" height="60"/>
<text class="chip" x="100" y="264">서랍 0</text>
<rect class="line dash" x="240" y="240" width="120" height="60" rx="5"/>
<text class="chip" x="300" y="270">서랍 1 사라짐</text>
<text class="chip" x="200" y="255">book:3</text>
<path class="line" d="M233,277 L166,277 M174,270 L166,277 L174,284"/>
<path class="rule" d="M12,313 H388"/>
<text class="label center" x="200" y="337">③ SCAN 1 · Redis가 서랍 0을 다시 열어요</text>
<rect class="highlight" x="20" y="356" width="152" height="36" rx="7"/>
<text class="chip" x="96" y="375">book:1, book:2</text>
<text class="chip" x="281" y="375">book:3과 커서 0 (끝)</text>
<text class="alert" x="96" y="411">두 번 받은 이름표</text>
<text class="chip" x="200" y="444">서랍은 Redis 내부 표에서 키를 담는 자리예요</text>
</g>
</svg>
<ol class="steps">
<li>커서 1이 가리키던 칸도 이제 0번에 있어요</li>
<li>Redis는 이미 준 이름표를 적어 두지 않아요</li>
<li>앱은 두 번 처리해도 괜찮게 짜요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/scan/#scan-guarantees">Redis 공식 문서: SCAN의 보장</a> · <a href="https://github.com/redis/redis/blob/8.0/src/dict.c">Redis 8.0 dict.c의 dictScan 설명</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. SCAN이 이름표를 빠뜨릴 수도 있나요?</summary>
<p>A. 커서 0이 돌아올 때까지 끝까지 보내면, 시작부터 끝까지 계속 있던 이름표는 적어도 한 번 받아요. 훑는 도중에 새로 생기거나 지워진 이름표는 받을 수도 있고 못 받을 수도 있어요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">찾기: 원인 명령과 큰 키를 찾아요</h2>

<section class="slide">
<h3>느린 명령 기록(SLOWLOG)은 실행만 재요</h3>
<svg class="dg" viewBox="0 0 400 326" role="img" aria-label="A의 HGETALL은 0ms부터 200ms까지 실행돼 SLOWLOG에 남아요. 50ms에 도착한 B의 GET 12는 150ms를 기다리고 1ms 미만만 실행돼 남지 않아요. 대기와 답 전송 시간은 제외해요. 시간은 예시예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="318" rx="12"/>
<text class="label center" x="200" y="24">느린 명령 기록(SLOWLOG) · 시간 예시</text>
<text class="chip" x="200" y="53">1ms는 1000분의 1초예요</text>
<text class="big" x="200" y="92">A · HGETALL 재고 전체</text>
<rect class="highlight" x="40" y="113" width="300" height="36" rx="7"/>
<text class="chip" x="190" y="132">실행 200ms · 기록에 남아요</text>
<path class="line" d="M40,157 H340 M40,153 v10 M115,153 v10 M340,153 v10"/>
<text class="chip" x="40" y="179">0ms</text>
<text class="chip" x="115" y="179">50ms</text>
<text class="chip" x="340" y="179">200ms</text>
<path class="line dash" d="M115,193 V216 M340,193 V216"/>
<text class="chip" x="62" y="234">B · GET 12</text>
<rect class="surface" x="115" y="216" width="225" height="36" rx="7"/>
<text class="chip" x="227.5" y="235">대기 150ms</text>
<rect class="selected" x="340" y="216" width="2" height="36" rx="0"/>
<text class="alert" x="233" y="273">실행 1ms 미만 · 기록에 안 남아요</text>
<text class="chip" x="200" y="307">기다린 시간과 답을 보내는 시간은 빼요</text>
</g>
</svg>
<ol class="steps">
<li>운영자는 B보다 앞서 오래 실행한 명령을 찾아요</li>
<li>기본은 실행 10ms를 넘으면 남겨요 (slowlog-log-slower-than)</li>
<li>운영자가 redis-cli(명령 도구)에서 SLOWLOG GET을 쳐요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/slowlog-get/">SLOWLOG GET</a> · <a href="https://github.com/redis/redis/blob/8.0/redis.conf">Redis 8.0 redis.conf</a></p>
</section>

<section class="slide">
<h3>큰 키는 개수·길이와 메모리로 찾아요</h3>
<svg class="dg" viewBox="0 0 400 313" role="img" aria-label="터미널에서 redis-cli --bigkeys로 재고 카드의 칸 수나 문자열 길이를 봐요. --memkeys는 같은 키의 메모리 사용량을 봐요. 둘 다 SCAN을 써요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="305" rx="12"/>
<text class="label center" x="200" y="24">터미널(명령을 치는 창)에서 실행해요</text>
<text class="big" x="100" y="67">redis-cli --bigkeys</text>
<use href="#rd-card" x="22" y="93" width="156" height="86"/>
<text class="big" x="100" y="118">재고 카드</text>
<rect class="highlight" x="29" y="133" width="44" height="36" rx="7"/>
<text class="chip" x="51" y="152">해님</text>
<rect class="highlight" x="78" y="133" width="44" height="36" rx="7"/>
<text class="chip" x="100" y="152">달님</text>
<rect class="highlight" x="127" y="133" width="44" height="36" rx="7"/>
<text class="chip" x="149" y="152">…</text>
<text class="chip" x="100" y="199">칸(원소) 100만 개</text>
<text class="chip" x="100" y="230">문자열은 길이</text>
<text class="big" x="300" y="67">redis-cli --memkeys</text>
<use href="#rd-card" x="222" y="93" width="156" height="86"/>
<text class="big" x="300" y="118">재고 카드</text>
<rect class="highlight" x="229" y="133" width="44" height="36" rx="7"/>
<text class="chip" x="251" y="152">해님</text>
<rect class="highlight" x="278" y="133" width="44" height="36" rx="7"/>
<text class="chip" x="300" y="152">달님</text>
<rect class="highlight" x="327" y="133" width="44" height="36" rx="7"/>
<text class="chip" x="349" y="152">…</text>
<rect class="surface" x="224" y="192" width="152" height="14" rx="7"/>
<rect class="selected" x="224" y="192" width="120" height="14" rx="7"/>
<text class="chip" x="300" y="230">차지한 메모리</text>
<path class="rule" d="M200,49 V253"/>
<path class="rule" d="M12,259 H388"/>
<text class="label center" x="200" y="287">두 도구 모두 SCAN으로 나눠 훑어요</text>
</g>
</svg>
<ol class="steps">
<li>이름표에 담긴 값이 크거나 원소가 아주 많으면 큰 키예요</li>
<li>운영자는 느려질 때 두 명령으로 큰 키를 찾아요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/tools/cli/#scan-for-big-keys-and-memory-usage">redis-cli: 큰 키 찾기</a> · <a href="https://github.com/redis/redis/blob/8.0/src/redis-cli.c">Redis 8.0 redis-cli.c(문자열은 STRLEN)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">대처: 다른 앱의 기다림을 줄여요</h2>

<section class="slide">
<h3>UNLINK는 메모리 비우기를 뒤로 넘겨요</h3>
<svg class="dg" viewBox="0 0 400 389" role="img" aria-label="A가 큰 키 1~10번을 지우는 예시예요. DEL은 메모리를 비운 다음 B의 GET 12에 답해요. UNLINK는 이름표를 먼저 떼고 다른 스레드가 메모리를 비우는 중에도 B에게 답할 수 있어요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="381" rx="12"/>
<text class="label center" x="200" y="24">A가 큰 키 1~10번을 지워요 (예시)</text>
<text class="big" x="200" y="57">DEL · 주 스레드가 다 비워요</text>
<text class="alert" x="128" y="91">B의 GET 12 도착</text>
<path class="line" d="M128,102 v11"/>
<rect class="highlight" x="24" y="113" width="98" height="36" rx="7"/>
<text class="chip" x="73" y="132">이름표 삭제</text>
<rect class="surface" x="128" y="113" width="166" height="36" rx="7"/>
<text class="chip" x="211" y="132">메모리 비우기</text>
<rect class="selected" x="300" y="113" width="76" height="36" rx="7"/>
<text class="chip white" x="338" y="132">B 답변</text>
<text class="chip" x="211" y="175">B는 기다려요</text>
<text class="big" x="200" y="215">UNLINK · 이름표부터 떼요</text>
<text class="alert" x="128" y="249">B의 GET 12 도착</text>
<path class="line" d="M128,260 v11"/>
<rect class="highlight" x="24" y="271" width="98" height="36" rx="7"/>
<text class="chip" x="73" y="290">이름표 삭제</text>
<rect class="selected" x="128" y="271" width="76" height="36" rx="7"/>
<text class="chip white" x="166" y="290">B 답변</text>
<rect class="surface" x="128" y="315" width="166" height="36" rx="7"/>
<text class="chip" x="211" y="334">메모리 비우기</text>
<text class="chip" x="71" y="333">다른 스레드</text>
<path class="rule" d="M12,194 H388"/>
<text class="chip" x="200" y="371">이름표가 사라지면 1~10번은 읽을 수 없어요</text>
</g>
</svg>
<ol class="steps">
<li>지울 것이 많을수록 DEL은 오래 걸려요</li>
<li>UNLINK하면 1~10번은 곧바로 못 읽어요</li>
<li>메모리는 뒤에서 비워 늦게 돌아와요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/del/">DEL</a> · <a href="https://redis.io/docs/latest/commands/unlink/">UNLINK</a></p>
</section>

<section class="slide">
<h3>기한·퇴출 삭제도 설정하면 뒤에서 비워요</h3>
<svg class="dg" viewBox="0 0 400 359" role="img" aria-label="Redis 8.0에서 만료와 퇴출 설정은 각각 기본 no예요. 큰 키의 이름표를 지우고 주 스레드가 메모리를 비워요. 해당 설정을 yes로 바꾸면 다른 스레드가 뒤에서 비울 수 있어요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="351" rx="12"/>
<use href="#rd-clock" x="76" y="10" width="48" height="48"/>
<rect class="surface" x="242" y="23" width="116" height="24" rx="7"/>
<rect class="selected" x="246" y="27" width="106" height="16" rx="7"/>
<text class="big" x="100" y="78">만료 · 기한(TTL) 지남</text>
<text class="chip" x="100" y="110">lazyfree-lazy-expire</text>
<text class="chip" x="100" y="140">Redis 8.0 기본값 no</text>
<text class="big" x="300" y="78">퇴출 · 메모리 부족</text>
<text class="chip" x="300" y="110">lazyfree-lazy-eviction</text>
<text class="chip" x="300" y="140">Redis 8.0 기본값 no</text>
<path class="rule" d="M200,12 V155"/>
<path class="rule" d="M12,164 H388"/>
<text class="label center" x="200" y="189">큰 키의 이름표를 지운 뒤</text>
<text class="chip" x="55" y="231">no</text>
<rect class="highlight" x="94" y="212" width="188" height="36" rx="7"/>
<text class="chip" x="188" y="231">주 스레드가 비워요</text>
<rect class="selected" x="288" y="212" width="84" height="36" rx="7"/>
<text class="chip white" x="330" y="231">B 답변</text>
<text class="chip" x="55" y="282">yes</text>
<rect class="selected" x="94" y="263" width="84" height="36" rx="7"/>
<text class="chip white" x="136" y="282">B 답변</text>
<rect class="highlight" x="94" y="306" width="188" height="36" rx="7"/>
<text class="chip" x="188" y="325">다른 스레드가 비워요</text>
</g>
</svg>
<ol class="steps">
<li>앱이 UNLINK를 써도 만료·퇴출 삭제는 그대로예요</li>
<li>큰 키 만료로 느리면 운영자가 만료 설정을 yes로 해요</li>
<li>큰 키 퇴출로 느리면 운영자가 퇴출 설정을 yes로 해요</li>
</ol>
<p class="more">기한과 퇴출은 <a href="{{ '/2026/11/16/why-cache/' | relative_url }}">1편 캐시</a> · 참고: <a href="https://github.com/redis/redis/blob/8.0/redis.conf">Redis 8.0 redis.conf</a></p>
</section>

<section class="slide">
<h3>다른 앱이 덜 기다리는 명령으로 바꿔요</h3>
<svg class="dg" viewBox="0 0 400 394" role="img" aria-label="앱 A가 재고 카드 100만 칸을 HGETALL로 읽으면 B는 끝까지 기다려요. HMGET으로 해님과 달님만 읽거나 HSCAN으로 나눠 읽으면 B가 더 일찍 답을 받을 수 있어요. 순서와 횟수는 예시예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="386" rx="12"/>
<use href="#rd-card" x="122" y="8" width="156" height="86"/>
<text class="big" x="200" y="33">재고 카드</text>
<rect class="highlight" x="129" y="48" width="44" height="36" rx="7"/>
<text class="chip" x="151" y="67">해님</text>
<rect class="highlight" x="178" y="48" width="44" height="36" rx="7"/>
<text class="chip" x="200" y="67">달님</text>
<rect class="surface" x="227" y="48" width="44" height="36" rx="7"/>
<text class="chip" x="249" y="67">…</text>
<use href="#rd-desk" x="117" y="94" width="166" height="51"/>
<text class="chip" x="54" y="50">앱 A</text>
<text class="chip" x="54" y="76">재고 조회</text>
<text class="chip" x="346" y="50">앱 B</text>
<text class="chip" x="346" y="76">GET 12</text>
<text class="alert" x="99" y="165">B 요청 도착</text>
<path class="line dash" d="M94,178 V183 M94,219 V241 M94,277 V299"/>
<rect class="highlight" x="24" y="183" width="270" height="36" rx="7"/>
<text class="chip" x="159" y="202">HGETALL · 100만 칸 전부</text>
<rect class="selected" x="300" y="183" width="76" height="36" rx="7"/>
<text class="chip white" x="338" y="202">B 답변</text>
<rect class="highlight" x="24" y="241" width="185" height="36" rx="7"/>
<text class="chip" x="116.5" y="260">HMGET · 해님과 달님</text>
<rect class="selected" x="215" y="241" width="76" height="36" rx="7"/>
<text class="chip white" x="253" y="260">B 답변</text>
<rect class="highlight" x="24" y="299" width="90" height="36" rx="7"/>
<text class="chip" x="69" y="318">HSCAN</text>
<rect class="selected" x="120" y="299" width="76" height="36" rx="7"/>
<text class="chip white" x="158" y="318">B 답변</text>
<rect class="highlight" x="202" y="299" width="84" height="36" rx="7"/>
<text class="chip" x="244" y="318">HSCAN</text>
<rect class="highlight" x="292" y="299" width="84" height="36" rx="7"/>
<text class="chip" x="334" y="318">HSCAN</text>
<text class="chip" x="200" y="369">나눠 읽는 중에도 B가 답을 받을 수 있어요</text>
</g>
</svg>
<ol class="steps">
<li>HMGET은 앱이 고른 칸만 한 번에 읽어요</li>
<li>HSCAN 답에는 같은 칸이 또 올 수 있어요</li>
<li>도중에 생긴 칸은 HSCAN에서 빠질 수도 있어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/hmget/">HMGET</a> · <a href="https://redis.io/docs/latest/commands/scan/">SCAN과 HSCAN의 보장</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/latency/#latency-generated-by-slow-commands">느린 명령</a></p>
</section>
</div>

</div>
