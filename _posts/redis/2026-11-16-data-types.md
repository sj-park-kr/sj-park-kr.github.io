---
layout: post
design: night
product_ui: true
title: "Redis 값에는 왜 모양이 있을까? 책상 위 정리 도구로 이해하는 Redis 자료형"
description: "값을 통째로 꺼내 고치면 수정이 사라지는 문제를 도서관 책상 비유로 보여 주고 문자열과 INCR, 해시, 리스트, 셋, 정렬된 셋이 그 문제를 어떻게 푸는지 실제 동작으로 이어서 설명합니다."
date: 2026-11-16 23:30:00 +0900
series: redis
episode: 2
summary: "Redis는 값이 메모인지 카드인지 순위표인지 알아요. 그래서 앱이 값을 꺼내 고치지 않아도 Redis 안에서 바로 한 칸만 안전하게 고쳐 줘요."
youtube: Hmxc4cWaJjo
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
{% include redis-art.html %}
<marker id="visits-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z"/></marker>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">방문 수: 책상이 더하면 두 번 다 남아요</h2>

<section class="slide">
<h3>두 앱이 같은 수를 읽고 쓰면 방문 한 번이 빠져요</h3>
<svg class="dg" viewBox="0 0 400 482" role="img" aria-label="앱 두 대인 앱 A와 앱 B가 공용 책상(Redis)에서 책 소개 화면이 열린 횟수인 방문 수 메모를 읽고 저장하는 순서 그림. 1 앱 A가 100을 읽어요. 2 앱 A가 저장하기 전에 앱 B도 100을 읽어요. 3 앱 A가 읽은 수에 1을 더한 101을 저장하면 방문 수는 100에서 101이 돼요. 4 앱 B도 읽은 100에 1을 더한 101을 저장하면 방문 수는 101 그대로예요. 두 번 올렸는데 하나만 늘었어요. 수치는 설명용 예시다.">
<g class="product-art">
  <rect class="line" x="4" y="4" width="392" height="474" rx="12"/>
  <text class="big" x="200" y="23">해님 책 소개 · 방문 수</text>
  <use href="#rd-app" x="10" y="55" width="60" height="52"/>
  <use href="#rd-app" x="330" y="55" width="60" height="52"/>
  <use href="#rd-book" x="141" y="39" width="42" height="54"/>
  <use href="#rd-card" x="190" y="45" width="82" height="48"/>
  <text class="big" x="231" y="72">100</text>
  <use href="#rd-desk" x="128" y="93" width="144" height="44"/>
  <text class="big" x="40" y="126">앱 A</text>
  <text class="big" x="200" y="158">Redis</text>
  <text class="big" x="360" y="126">앱 B</text>
  <path class="line dash" d="M40 148V386M200 177V386M360 148V386"/>
  <path class="line" d="M200 205H40" marker-end="url(#visits-arrow)"/>
  <text class="chip" x="120" y="188">① A가 100을 읽어요</text>
  <path class="line" d="M200 245H360" marker-end="url(#visits-arrow)"/>
  <text class="chip" x="280" y="228">② B도 100을 읽어요</text>
  <path class="line" d="M40 285H200" marker-end="url(#visits-arrow)"/>
  <text class="chip" x="120" y="268">③ A가 101을 써요</text>
  <rect class="surface" x="219" y="262" width="122" height="34" rx="7"/>
  <text class="big" x="280" y="279">100 → 101</text>
  <path class="line" d="M360 351H200" marker-end="url(#visits-arrow)"/>
  <text class="chip" x="280" y="334">④ B가 101을 써요</text>
  <rect class="highlight" x="59" y="328" width="122" height="34" rx="7"/>
  <text class="big" x="120" y="345">101 → 101</text>
  <path class="rule" d="M12 386H388"/>
  <text class="label center" x="200" y="412">방문은 두 번인데 한 번만 늘었어요</text>
  <rect class="selected" x="111" y="433" width="178" height="34" rx="8"/>
  <text class="big white" x="200" y="450">방문 수 101</text>
</g>
</svg>
<ol class="steps">
<li>두 서버의 앱은 각각 1을 더해 저장(SET)해요</li>
<li>앱 A가 저장하기 전에 B도 읽어요(GET)</li>
<li>이렇게 순서가 겹쳐 값이 틀리면 경쟁 상태예요</li>
</ol>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>책상이 방문 수를 더하면 두 번 다 남아요</h3>
<svg class="dg" viewBox="0 0 400 404" role="img" aria-label="앱 두 대인 앱 A와 앱 B가 공용 책상인 Redis에 방문 수에 1을 더해 달라고 INCR 명령을 보내는 순서 그림. 1 앱 A가 INCR을 보내고 Redis가 방문 수에 1을 더해 100에서 101이 돼요. 2 앱 B가 INCR을 보내고 Redis가 1을 더해 101에서 102가 돼요. 두 번 더한 것이 다 남아요. 수치는 설명용 예시다. 두 방법을 비교하면 앱에서 SET으로 저장한 결과는 101이고 Redis에서 INCR로 더한 결과는 102다.">
<g class="product-art">
  <rect class="line" x="4" y="4" width="392" height="396" rx="12"/>
  <text class="big" x="200" y="23">해님 책 소개 · 방문 수</text>
  <use href="#rd-app" x="10" y="55" width="60" height="52"/>
  <use href="#rd-app" x="330" y="55" width="60" height="52"/>
  <use href="#rd-book" x="141" y="39" width="42" height="54"/>
  <use href="#rd-card" x="190" y="45" width="82" height="48"/>
  <text class="big" x="231" y="72">100</text>
  <use href="#rd-desk" x="128" y="93" width="144" height="44"/>
  <text class="big" x="40" y="126">앱 A</text>
  <text class="big" x="200" y="158">Redis</text>
  <text class="big" x="360" y="126">앱 B</text>
  <path class="line dash" d="M40 148V308M200 177V308M360 148V308"/>
  <path class="line" d="M40 211H200" marker-end="url(#visits-arrow)"/>
  <text class="chip" x="120" y="194">① A가 INCR을 보내요</text>
  <rect class="surface" x="219" y="188" width="122" height="34" rx="7"/>
  <text class="big" x="280" y="205">100 → 101</text>
  <path class="line" d="M360 277H200" marker-end="url(#visits-arrow)"/>
  <text class="chip" x="280" y="260">② B가 INCR을 보내요</text>
  <rect class="highlight" x="59" y="254" width="122" height="34" rx="7"/>
  <text class="big" x="120" y="271">101 → 102</text>
  <path class="rule" d="M12 308H388"/>
  <text class="big" x="100" y="334">앱에서 SET</text>
  <text class="big" x="300" y="334">Redis에서 INCR</text>
  <rect class="surface" x="21" y="355" width="158" height="34" rx="7"/>
  <text class="big" x="100" y="372">방문 수 101</text>
  <rect class="selected" x="221" y="355" width="158" height="34" rx="7"/>
  <text class="big white" x="300" y="372">방문 수 102</text>
</g>
</svg>
<ol class="steps">
<li>INCR은 읽고 더해 저장까지 해요 (예시)</li>
<li>Redis는 명령을 하나씩 처리해요</li>
<li>INCR 중간엔 다른 명령이 못 끼어요(원자성)</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/data-types/strings/">Redis 공식 문서: 문자열</a> · <a href="https://redis.io/docs/latest/commands/incr/">Redis 공식 문서: INCR</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. INCR 같은 명령은 누가 어디에 입력하나요?</summary>
<p>A. 서비스에서는 사람이 아니라 앱 코드가 보내요. 앱은 언어마다 있는 Redis 클라이언트 라이브러리를 써서 코드 한 줄로 INCR 같은 명령을 Redis에 보내고 결과를 받아요. 공부할 때는 redis-cli라는 프로그램을 열고 명령을 직접 쳐서 Redis가 어떻게 답하는지 볼 수도 있어요.</p>
</details>
</aside>
</div>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>Redis를 만든 살바토레 산필리포는 공개 당시부터 여러 모양의 값을 지원하려 했어요. 공식 문서는 Redis를 <b>자료구조 서버(data structure server)</b>라고 소개해요. 값을 그냥 바이트 덩어리로만 두지 않고 목록이나 집합처럼 프로그래밍에서 익숙한 자료구조로 두고 그 모양에 맞는 명령을 제공한다는 뜻이에요.</p>
<p>공식 FAQ는 다른 키-값 저장소와 다른 점으로 값에 복잡한 자료형을 담을 수 있고 그 자료형마다 원자적인 명령이 정해져 있다는 것을 꼽아요. 이 글의 문제처럼 앱이 꺼내 고치지 않고 Redis 안에서 고치게 하려는 설계예요.</p>
<p>참고: <a href="https://redis.io/blog/redis-turns-10/">Redis의 첫 공개</a> · <a href="https://redis.io/docs/latest/develop/data-types/">Redis 공식 문서: 자료형</a> · <a href="https://redis.io/docs/latest/develop/get-started/faq/">Redis 공식 문서: FAQ</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">자료형: Redis는 값의 모양을 알아요</h2>

<section class="slide">
<h3>많이 쓰는 값 모양은 다섯 가지예요</h3>
<svg class="dg" viewBox="0 0 400 348" role="img" aria-label="Redis가 많이 쓰는 값 모양(자료형) 다섯 가지를 예시로 보여 주는 그림. 메모는 문자열로 값 하나를 담고 카드는 해시로 칸으로 나눠 담고 번호 목록은 리스트로 순서대로 담고 출석부는 중복 없는 모음인 셋으로 담고 순위표는 정렬된 셋으로 점수 순으로 담는다.">
<g class="product-art">
  <rect class="line" x="4" y="4" width="392" height="340" rx="12"/>
  <text class="big" x="64" y="28">메모</text>
  <text class="chip" x="64" y="50">문자열</text>
  <use href="#rd-card" x="145" y="12" width="202" height="52"/>
  <text class="big" x="246" y="41">방문 수     102</text>
  <path class="rule" d="M12 72H388"/>
  <text class="big" x="64" y="96">상품 카드</text>
  <text class="chip" x="64" y="118">해시</text>
  <rect class="surface" x="128" y="89" width="118" height="34" rx="7"/>
  <text class="big" x="187" y="106">1,000원</text>
  <rect class="surface" x="253" y="89" width="118" height="34" rx="7"/>
  <text class="big" x="312" y="106">5개</text>
  <path class="rule" d="M12 140H388"/>
  <text class="big" x="64" y="164">번호 목록</text>
  <text class="chip" x="64" y="186">리스트</text>
  <rect class="surface" x="126" y="157" width="74" height="34" rx="7"/>
  <text class="big" x="163" y="174">민지</text>
  <rect class="surface" x="213" y="157" width="74" height="34" rx="7"/>
  <text class="big" x="250" y="174">준</text>
  <rect class="highlight" x="300" y="157" width="74" height="34" rx="7"/>
  <text class="big" x="337" y="174">민지</text>
  <path class="rule" d="M12 208H388"/>
  <text class="big" x="64" y="232">출석부</text>
  <text class="chip" x="64" y="254">셋</text>
  <rect class="surface" x="126" y="218" width="248" height="48" rx="24"/>
  <rect class="highlight" x="157" y="225" width="74" height="34" rx="7"/>
  <text class="big" x="194" y="242">민지</text>
  <text class="big" x="301" y="242">준</text>
  <path class="rule" d="M12 276H388"/>
  <text class="big" x="64" y="300">순위표</text>
  <text class="chip" x="64" y="322">정렬된 셋</text>
  <rect class="surface" x="128" y="293" width="118" height="34" rx="7"/>
  <text class="big" x="187" y="310">A  30점</text>
  <rect class="highlight" x="253" y="293" width="118" height="34" rx="7"/>
  <text class="big" x="312" y="310">C  29점</text>
</g>
</svg>
<ol class="steps">
<li>값의 모양을 자료형이라고 불러요</li>
<li>앱은 담을 값에 맞는 모양을 골라요</li>
<li>전용 명령으로 Redis 안에서 바로 고쳐요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/data-types/">Redis 공식 문서: 자료형</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>문자열은 글도 담고 정수면 1을 더할 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 206" role="img" aria-label="문자열 메모는 글과 이미지도 담고 정수로 읽히는 문자열에는 1을 더할 수 있다. 수치는 설명용 예시다.">
<g class="product-art">
  <rect class="line" x="4" y="4" width="392" height="198" rx="12"/>
  <text class="big" x="100" y="26">그대로 보관</text>
  <text class="big" x="300" y="26">방문 수에 INCR</text>
  <use href="#rd-card" x="28" y="53" width="144" height="86"/>
  <use href="#rd-book" x="41" y="71" width="42" height="54"/>
  <text class="chip" x="121" y="86">글 · JSON</text>
  <text class="chip" x="121" y="114">이미지</text>
  <use href="#rd-card" x="228" y="53" width="144" height="86"/>
  <text class="big" x="300" y="85">“100” + 1</text>
  <rect class="selected" x="246" y="100" width="108" height="34" rx="7"/>
  <text class="big white" x="300" y="117">“101”</text>
  <use href="#rd-desk" x="28" y="139" width="144" height="44"/>
  <use href="#rd-desk" x="228" y="139" width="144" height="44"/>
  <path class="rule" d="M200 12V194"/>
</g>
</svg>
<ol class="steps">
<li>숫자 전용 자료형은 없고 문자열로 담아요</li>
<li>정수로 읽히면 INCR로 1을 더해요 (예시)</li>
<li>문자열 하나는 기본 최대 512MB예요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/data-types/strings/">Redis 공식 문서: 문자열</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 문자열인데 어떻게 숫자를 더하나요? "abc"에 INCR을 보내면요?</summary>
<p>A. INCR은 문자열에 적힌 10진수 정수를 읽고 1을 더해요. 값과 결과는 부호 있는 64비트 정수 범위에 들어야 해요. "100"처럼 정수로 읽히는 값만 되고 "abc"처럼 정수가 아닌 값이면 오류를 돌려줘요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정리 도구: 고칠 곳에 맞춰 모양을 골라요</h2>

<section class="slide">
<h3>상품 카드는 고칠 칸만 바꿔요</h3>
<svg class="dg" viewBox="0 0 400 418" role="img" aria-label="상품 정보를 문자열 하나로 두고 앱 A와 앱 B가 가격 1000원, 재고 5개를 둘 다 읽은 뒤 통째로 저장한다. 앱 A가 900원, 5개를 저장한 다음 앱 B가 1000원, 4개를 저장하면 A가 고친 900원이 사라진다. 칸이 나뉜 해시 카드로 두면 앱 A는 가격 칸만 900원으로, 앱 B는 재고 칸만 4개로 고쳐서 두 수정이 다 남는다. 수치는 설명용 예시다.">
<g class="product-art">
  <rect class="line" x="4" y="4" width="392" height="410" rx="12"/>
  <text class="big" x="200" y="24">두 앱이 읽은 값은 1,000원 · 5개예요</text>
  <text class="big" x="102" y="62">문자열 · 통째로</text>
  <text class="big" x="298" y="62">해시 · 한 칸씩</text>
  <text class="chip" x="200" y="96">① 앱 A가 가격을 내려요</text>
  <use href="#rd-card" x="18" y="116" width="168" height="108"/>
  <text class="big" x="102" y="146">해님</text>
  <path class="rule" d="M27 161h150"/>
  <text class="chip" x="64" y="176">가격</text>
  <text class="chip" x="147" y="176">재고</text>
  <rect class="highlight" x="22" y="185" width="84" height="34" rx="7"/>
  <text class="big" x="64" y="202">900원</text>
  <rect class="surface" x="117" y="185" width="60" height="34" rx="7"/>
  <text class="big" x="147" y="202">5개</text>
  <use href="#rd-card" x="214" y="116" width="168" height="108"/>
  <text class="big" x="298" y="146">해님</text>
  <path class="rule" d="M223 161h150M306 166v51"/>
  <text class="chip" x="260" y="176">가격</text>
  <text class="chip" x="343" y="176">재고</text>
  <rect class="highlight" x="218" y="185" width="84" height="34" rx="7"/>
  <text class="big" x="260" y="202">900원</text>
  <rect class="surface" x="313" y="185" width="60" height="34" rx="7"/>
  <text class="big" x="343" y="202">5개</text>
  <text class="chip" x="200" y="249">② B가 처음 읽은 1,000원에서 재고만 줄여요</text>
  <use href="#rd-card" x="18" y="268" width="168" height="108"/>
  <text class="big" x="102" y="298">가격과 재고 저장</text>
  <path class="rule" d="M27 313h150"/>
  <text class="chip" x="64" y="328">가격</text>
  <text class="chip" x="147" y="328">재고</text>
  <rect class="highlight" x="22" y="337" width="84" height="34" rx="7"/>
  <text class="big" x="64" y="354">1,000원</text>
  <rect class="surface" x="117" y="337" width="60" height="34" rx="7"/>
  <text class="big" x="147" y="354">4개</text>
  <use href="#rd-card" x="214" y="268" width="168" height="108"/>
  <text class="big" x="298" y="298">재고만 저장</text>
  <path class="rule" d="M223 313h150M306 318v51"/>
  <text class="chip" x="260" y="328">가격</text>
  <text class="chip" x="343" y="328">재고</text>
  <rect class="surface" x="218" y="337" width="84" height="34" rx="7"/>
  <text class="big" x="260" y="354">900원</text>
  <rect class="highlight" x="313" y="337" width="60" height="34" rx="7"/>
  <text class="big" x="343" y="354">4개</text>
  <text class="big" x="102" y="397">옛 가격으로 복귀</text>
  <text class="big" x="298" y="397">할인 가격 유지</text>
</g>
</svg>
<ol class="steps">
<li>이름표(키) 하나에 해시의 칸(필드)이 모여요</li>
<li>앱은 칸 하나만 읽고(HGET) 고쳐요(HSET)</li>
<li>두 앱이 서로 다른 칸을 고쳐도 덮어쓰지 않아요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/data-types/hashes/">Redis 공식 문서: 해시</a> · <a href="https://redis.io/docs/latest/commands/hincrby/">Redis 공식 문서: HINCRBY (해시 한 칸의 정수에 더하기 · 없는 칸은 0부터)</a></p>
</section>

<section class="slide">
<h3>셋(set)에는 같은 이름이 한 번만 남아요</h3>
<svg class="dg" viewBox="0 0 400 272" role="img" aria-label="민지, 준, 민지 순서로 이름을 넣는다. 리스트에 끝에 넣는 명령 RPUSH로 넣으면 민지 준 민지로 두 번 남고, 셋인 출석부에 SADD로 넣으면 민지와 준이 한 번씩만 남는다.">
<g class="product-art">
  <rect class="line" x="4" y="4" width="392" height="264" rx="12"/>
  <text class="big" x="200" y="26">넣는 순서    민지 → 준 → 민지</text>
  <text class="big" x="100" y="68">번호 목록 · 리스트</text>
  <text class="big" x="300" y="68">출석부 · 셋</text>
  <text class="chip" x="100" y="95">RPUSH</text>
  <text class="chip" x="300" y="95">SADD</text>
  <use href="#rd-card" x="23" y="119" width="154" height="140"/>
  <text class="chip" x="50" y="156">1</text>
  <rect class="highlight" x="69" y="139" width="96" height="34" rx="7"/>
  <text class="big" x="117" y="156">민지</text>
  <text class="chip" x="50" y="195">2</text>
  <rect class="surface" x="69" y="178" width="96" height="34" rx="7"/>
  <text class="big" x="117" y="195">준</text>
  <text class="chip" x="50" y="234">3</text>
  <rect class="highlight" x="69" y="217" width="96" height="34" rx="7"/>
  <text class="big" x="117" y="234">민지</text>
  <rect class="surface" x="224" y="119" width="152" height="140" rx="65"/>
  <rect class="highlight" x="239" y="149" width="80" height="34" rx="7"/>
  <text class="big" x="279" y="166">민지</text>
  <rect class="sky" x="286" y="197" width="72" height="34" rx="7"/>
  <text class="big" x="322" y="214">준</text>
  <path class="rule" d="M200 48V260"/>
</g>
</svg>
<ol class="steps">
<li>리스트는 넣은 이름을 모두 남겨요</li>
<li>출석부(셋)는 순서 없이 이름을 한 번씩만 담아요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/data-types/lists/">Redis 공식 문서: 리스트 (LPUSH·RPUSH·LRANGE)</a> · <a href="https://redis.io/docs/latest/develop/data-types/sets/">Redis 공식 문서: 셋 (SADD·SISMEMBER)</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>순위표는 점수를 고치면 자리가 바뀌어요</h3>
<svg class="dg" viewBox="0 0 400 276" role="img" aria-label="정렬된 셋 순위표에서 점수를 올리기 전에는 A 30점, C 29점, B 25점 순이다. C에 2점을 더하면 C가 31점이 되어 A를 넘어 첫 자리로 올라가고 A 30점, B 25점이 그 뒤를 잇는다. 점수는 설명용 예시다.">
<g class="product-art">
  <rect class="line" x="4" y="4" width="392" height="268" rx="12"/>
  <text class="big" x="200" y="24">ZINCRBY   ·   C에게 2점 추가</text>
  <text class="big" x="100" y="65">추가 전</text>
  <use href="#rd-card" x="17" y="91" width="166" height="166"/>
  <text class="chip" x="44" y="134">1위</text>
  <rect class="surface" x="70" y="117" width="102" height="34" rx="7"/>
  <text class="big" x="121" y="134">A   30점</text>
  <text class="chip" x="44" y="182">2위</text>
  <rect class="selected" x="70" y="165" width="102" height="34" rx="7"/>
  <text class="big white" x="121" y="182">C   29점</text>
  <text class="chip" x="44" y="230">3위</text>
  <rect class="surface" x="70" y="213" width="102" height="34" rx="7"/>
  <text class="big" x="121" y="230">B   25점</text>
  <text class="big" x="300" y="65">추가 후</text>
  <use href="#rd-card" x="217" y="91" width="166" height="166"/>
  <text class="chip" x="244" y="134">1위</text>
  <rect class="selected" x="270" y="117" width="102" height="34" rx="7"/>
  <text class="big white" x="321" y="134">C   31점</text>
  <text class="chip" x="244" y="182">2위</text>
  <rect class="surface" x="270" y="165" width="102" height="34" rx="7"/>
  <text class="big" x="321" y="182">A   30점</text>
  <text class="chip" x="244" y="230">3위</text>
  <rect class="surface" x="270" y="213" width="102" height="34" rx="7"/>
  <text class="big" x="321" y="230">B   25점</text>
  <path class="rule" d="M200 46V264"/>
</g>
</svg>
<ol class="steps">
<li>순위표(정렬된 셋)는 한 이름을 한 번만 담아요</li>
<li>점수 더하기(ZINCRBY)를 하면 다시 정렬돼요</li>
<li>없는 이름에 ZINCRBY하면 0점에서 시작해요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/data-types/sorted-sets/">Redis 공식 문서: 정렬된 셋과 ZADD</a> · <a href="https://redis.io/docs/latest/commands/zincrby/">Redis 공식 문서: ZINCRBY</a> · <a href="https://redis.io/docs/latest/commands/zrange/">Redis 공식 문서: ZRANGE (0 9 REV는 높은 점수 열 개 · REV는 6.2부터)</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 리스트·셋·정렬된 셋은 모두 여러 개를 담는데 어떻게 골라요?</summary>
<p>A. 무엇이 중요한지로 골라요. 넣은 순서가 중요하고 같은 이름이 두 번 남아도 되면 리스트예요. 순서는 상관없고 같은 이름을 한 번만 남기려면 셋이고 점수에 따른 순서가 필요하면 정렬된 셋이에요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">조심: 기한·큰 목록 한 번에 읽기·원본 보관</h2>

<section class="slide">
<h3>기한은 카드에도 한 칸에도 걸 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 346" role="img" aria-label="해님 상품 카드에 가격 900원과 재고 4개가 있다. EXPIRE로 키에 기한을 걸면 기한이 지났을 때 상품 카드의 이름과 가격과 재고가 카드째 지워지고 HEXPIRE로 가격 칸에만 기한을 걸면 그 칸만 지워지고 이름과 재고는 남는다. 수치는 설명용 예시다.">
<g class="product-art">
  <rect class="line" x="4" y="4" width="392" height="338" rx="12"/>
  <text class="big" x="200" y="24">기한이 지나기 전</text>
  <use href="#rd-card" x="116" y="46" width="168" height="108"/>
  <text class="big" x="200" y="76">해님</text>
  <path class="rule" d="M125 91h150M208 96v51"/>
  <text class="chip" x="162" y="106">가격</text>
  <text class="chip" x="245" y="106">재고</text>
  <rect class="surface" x="120" y="115" width="84" height="34" rx="7"/>
  <text class="big" x="162" y="132">900원</text>
  <rect class="surface" x="215" y="115" width="60" height="34" rx="7"/>
  <text class="big" x="245" y="132">4개</text>
  <use href="#rd-clock" x="54" y="75" width="48" height="48"/>
  <path class="rule" d="M12 171H388M200 184V336"/>
  <text class="big" x="100" y="197">카드 전체 · EXPIRE</text>
  <text class="big" x="300" y="197">가격만 · HEXPIRE</text>
  <rect class="line dash" x="16" y="223" width="168" height="108" rx="7"/>
  <text class="big" x="100" y="277">카드 없음</text>
  <use href="#rd-card" x="216" y="223" width="168" height="108"/>
  <text class="big" x="300" y="253">해님</text>
  <path class="rule" d="M225 268h150M308 273v51"/>
  <text class="chip" x="262" y="283">가격</text>
  <text class="chip" x="345" y="283">재고</text>
  <rect class="line dash" x="224" y="297" width="76" height="24" rx="4"/>
  <rect class="surface" x="315" y="292" width="60" height="34" rx="7"/>
  <text class="big" x="345" y="309">4개</text>
</g>
</svg>
<ol class="steps">
<li>앱이 보관 기한(TTL)을 명령으로 걸어요</li>
<li>지나면 Redis가 카드 전체나 그 칸만 지워요</li>
<li>칸마다 기한을 거는 건 Redis 7.4부터예요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/expire/">Redis 공식 문서: EXPIRE</a> · <a href="https://redis.io/docs/latest/commands/hexpire/">Redis 공식 문서: HEXPIRE</a></p>
</section>

<section class="slide">
<h3>긴 리스트는 필요한 구간만 읽어요</h3>
<svg class="dg" viewBox="0 0 400 394" role="img" aria-label="앱 A와 앱 B가 같은 Redis에 요청하는 위아래 두 칸 그림. 위는 1 앱 A가 50만 개 리스트를 전부 달라고 하고 2 앱 B도 요청하지만 3 앱 B는 앱 A의 읽기가 끝날 때까지 기다린다. 범위 읽기 명령 LRANGE key 0 -1은 처음부터 끝까지 읽는다. 아래는 1 앱 A가 앞 10개만 달라고 하고 2 앱 B도 요청하면 3 읽을 것이 적어 앱 B의 차례가 빨리 온다. 명령은 LRANGE key 0 9다. 개수는 설명용 예시다.">
<g class="product-art">
  <rect class="line" x="4" y="4" width="392" height="386" rx="12"/>
  <text class="big" x="98" y="26">50만 개 전체</text>
  <text class="chip" x="274" y="26">LRANGE key 0 -1</text>
  <text class="big" x="37" y="80">앱 A</text>
  <text class="big" x="37" y="127">앱 B</text>
  <rect class="sky" x="74" y="62" width="264" height="36" rx="7"/>
  <text class="big" x="206" y="80">리스트 읽기</text>
  <rect class="highlight" x="138" y="109" width="200" height="36" rx="7"/>
  <text class="big" x="238" y="127">대기</text>
  <rect class="selected" x="338" y="109" width="48" height="36" rx="7"/>
  <text class="chip white" x="362" y="127">실행</text>
  <path class="line dash" d="M138 100v56"/>
  <text class="chip" x="138" y="172">B 요청 도착</text>
  <text class="big" x="98" y="219">앞 10개</text>
  <text class="chip" x="274" y="219">LRANGE key 0 9</text>
  <text class="big" x="37" y="273">앱 A</text>
  <text class="big" x="37" y="320">앱 B</text>
  <rect class="sky" x="74" y="255" width="132" height="36" rx="7"/>
  <text class="big" x="140" y="273">리스트 읽기</text>
  <rect class="highlight" x="138" y="302" width="68" height="36" rx="7"/>
  <text class="big" x="172" y="320">대기</text>
  <rect class="selected" x="206" y="302" width="48" height="36" rx="7"/>
  <text class="chip white" x="230" y="320">실행</text>
  <path class="line dash" d="M138 293v56"/>
  <text class="chip" x="138" y="365">B 요청 도착</text>
  <path class="rule" d="M12 205H388"/>
</g>
</svg>
<ol class="steps">
<li>A가 전부 달라고 하면 B가 기다려요</li>
<li>열 개만 읽으면 덜 기다려요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/lrange/">Redis 공식 문서: LRANGE</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/latency/#latency-generated-by-slow-commands">Redis 공식 문서: 느린 명령과 지연 시간</a></p>
</section>

<section class="slide">
<h3>DB에 저장한 뒤 센 방문 수는 잃을 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 506" role="img" aria-label="DB에 없는 새 방문 수를 Redis에서만 세는 경우에 Redis와 DB의 값이 바뀌는 순서 그림. 1 개발자가 넣은 코드로 앱이 가끔 Redis의 값을 DB에 저장해 Redis 100, DB 100이 돼요. 2 그 뒤 방문 5번은 Redis만 세어 Redis 105, DB 100이에요. 3 만료나 퇴출로 Redis의 키가 지워지고 DB는 100이에요. 4 앱이 Redis에 키가 없는 것을 확인해요. 5 앱이 INCR 전에 DB의 100을 Redis에 되돌려 Redis 100, DB 100이 돼요. 101부터 105까지 센 5번은 잃어요. 수치는 설명용 예시다.">
<g class="product-art">
  <rect class="line" x="4" y="4" width="392" height="498" rx="12"/>
  <use href="#rd-desk" x="7" y="60" width="108" height="33"/>
  <use href="#rd-app" x="164" y="30" width="72" height="62"/>
  <use href="#rd-shelf" x="289" y="8" width="100" height="86"/>
  <text class="big" x="61" y="116">Redis</text>
  <text class="big" x="200" y="116">앱</text>
  <text class="big" x="339" y="116">서고 · DB</text>
  <rect class="surface" x="15" y="140" width="92" height="34" rx="7"/>
  <text class="big" x="61" y="157">100</text>
  <text class="chip" x="200" y="157">앱이 DB에 100 저장</text>
  <rect class="surface" x="293" y="140" width="92" height="34" rx="7"/>
  <text class="big" x="339" y="157">100</text>
  <rect class="highlight" x="15" y="190" width="92" height="34" rx="7"/>
  <text class="big" x="61" y="207">105</text>
  <text class="chip" x="200" y="207">방문 5번 추가</text>
  <rect class="surface" x="293" y="190" width="92" height="34" rx="7"/>
  <text class="big" x="339" y="207">100</text>
  <rect class="line dash" x="15" y="240" width="92" height="34" rx="7"/>
  <text class="big" x="61" y="257">키 없음</text>
  <text class="chip" x="200" y="257">만료 또는 퇴출</text>
  <rect class="surface" x="293" y="240" width="92" height="34" rx="7"/>
  <text class="big" x="339" y="257">100</text>
  <path class="line dash" d="M61 285V431M200 285V431M339 285V431"/>
  <path class="line" d="M200 317H61" marker-end="url(#visits-arrow)"/>
  <text class="chip" x="130.5" y="300">앱이 키를 찾아요</text>
  <path class="line" d="M61 361H200" marker-end="url(#visits-arrow)"/>
  <text class="chip" x="130.5" y="344">키 없음</text>
  <path class="line" d="M339 397H200" marker-end="url(#visits-arrow)"/>
  <text class="chip" x="269.5" y="380">앱이 100을 읽어요</text>
  <path class="line" d="M200 428H61" marker-end="url(#visits-arrow)"/>
  <text class="chip" x="130.5" y="411">앱이 100을 써요</text>
  <rect class="highlight" x="15" y="448" width="92" height="34" rx="7"/>
  <text class="big" x="61" y="465">100</text>
  <text class="big" x="200" y="465">방문 5번 손실</text>
  <rect class="surface" x="293" y="448" width="92" height="34" rx="7"/>
  <text class="big" x="339" y="465">100</text>
</g>
</svg>
<ol class="steps">
<li>100을 복구하기 전에 INCR하면 0부터 세요</li>
<li>Redis는 퇴출 규칙을 켜면 자리 때문에 지워요</li>
<li>여러 앱이 동시에 되돌리면 덮어쓸 수 있어요</li>
</ol>
<p class="more">디스크에 남기는 방법(RDB·AOF)은 <a href="{{ '/2026/11/25/redis-persistence/' | relative_url }}">3편 RDB와 AOF</a>에서 · 인기 목록 복사본을 서고 원본으로 다시 채우기와 퇴출·기한은 <a href="{{ '/2026/11/16/why-cache/' | relative_url }}">1편 캐시와 퇴출</a>에서 봐요 · 참고: <a href="https://redis.io/docs/latest/develop/reference/eviction/">Redis 공식 문서: 키 퇴출</a> · <a href="https://redis.io/docs/latest/commands/incr/">Redis 공식 문서: INCR</a> · <a href="https://redis.io/docs/latest/commands/set/">Redis 공식 문서: SET</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 값에 맞는 모양을 하나 골라요</h2>

<section class="slide">
<h3>한 키에는 모양 하나만 담겨요</h3>
<svg class="dg" viewBox="0 0 400 255" role="img" aria-label="문자열 모양의 메모 키에 문자열 명령 GET을 보내면 값을 읽고 리스트 명령 LPUSH를 보내면 WRONGTYPE 오류가 난다.">
<g class="product-art">
  <rect class="line" x="4" y="4" width="392" height="247" rx="12"/>
  <use href="#rd-card" x="128" y="13" width="144" height="66"/>
  <text class="big" x="200" y="50">방문 수   “100”</text>
  <use href="#rd-desk" x="128" y="79" width="144" height="44"/>
  <text class="big" x="100" y="152">문자열 읽기</text>
  <text class="big" x="300" y="152">리스트 앞에 넣기</text>
  <text class="chip" x="100" y="181">GET</text>
  <text class="chip" x="300" y="181">LPUSH</text>
  <use href="#rd-ok" x="53" y="207" width="30" height="30"/>
  <text class="big" x="125" y="222">“100”</text>
  <use href="#rd-stop" x="216" y="207" width="30" height="30"/>
  <text class="big" x="318" y="222">WRONGTYPE</text>
  <path class="rule" d="M200 134V243"/>
</g>
</svg>
<ol class="steps">
<li>리스트에 넣는 명령 LPUSH는 메모에 못 써요</li>
<li>앱은 키마다 모양을 정해 맞는 명령을 보내요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/reference/protocol-spec/#simple-errors">Redis 공식 문서: 프로토콜의 오류 응답</a></p>
</section>

<section class="slide">
<h3>담을 것에 맞춰 모양을 골라요</h3>
<svg class="dg" viewBox="0 0 400 348" role="img" aria-label="담을 것에 맞는 값 모양을 짝지은 그림. 방문 수 세기는 문자열(메모), 상품 한 칸 고치기는 해시(카드), 순서대로 쌓기는 리스트(번호 목록), 중복 없이 모으기는 셋(출석부), 점수 순위 매기기는 정렬된 셋(순위표)이다.">
<g class="product-art">
  <rect class="line" x="4" y="4" width="392" height="340" rx="12"/>
  <text class="big" x="64" y="28">방문 수 세기</text>
  <text class="chip" x="64" y="50">문자열</text>
  <use href="#rd-card" x="145" y="12" width="202" height="52"/>
  <text class="big" x="246" y="41">INCR    100 → 101</text>
  <path class="rule" d="M12 72H388"/>
  <text class="big" x="64" y="96">재고 고치기</text>
  <text class="chip" x="64" y="118">해시</text>
  <rect class="surface" x="128" y="89" width="118" height="34" rx="7"/>
  <text class="big" x="187" y="106">900원</text>
  <rect class="highlight" x="253" y="89" width="118" height="34" rx="7"/>
  <text class="big" x="312" y="106">5개 → 4개</text>
  <path class="rule" d="M12 140H388"/>
  <text class="big" x="64" y="164">차례로 쌓기</text>
  <text class="chip" x="64" y="186">리스트</text>
  <rect class="surface" x="126" y="157" width="74" height="34" rx="7"/>
  <text class="big" x="163" y="174">민지</text>
  <rect class="surface" x="213" y="157" width="74" height="34" rx="7"/>
  <text class="big" x="250" y="174">준</text>
  <rect class="highlight" x="300" y="157" width="74" height="34" rx="7"/>
  <text class="big" x="337" y="174">민지</text>
  <path class="rule" d="M12 208H388"/>
  <text class="big" x="64" y="232">중복 빼기</text>
  <text class="chip" x="64" y="254">셋</text>
  <rect class="surface" x="126" y="218" width="248" height="48" rx="24"/>
  <rect class="highlight" x="157" y="225" width="74" height="34" rx="7"/>
  <text class="big" x="194" y="242">민지</text>
  <text class="big" x="301" y="242">준</text>
  <path class="rule" d="M12 276H388"/>
  <text class="big" x="64" y="300">순위 매기기</text>
  <text class="chip" x="64" y="322">정렬된 셋</text>
  <rect class="highlight" x="128" y="293" width="118" height="34" rx="7"/>
  <text class="big" x="187" y="310">C  31점</text>
  <rect class="surface" x="253" y="293" width="118" height="34" rx="7"/>
  <text class="big" x="312" y="310">A  30점</text>
</g>
</svg>
<ol class="steps">
<li>값 하나면 문자열이고 칸이 있으면 해시예요</li>
<li>여럿을 담을 땐 순서·중복·점수를 먼저 봐요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/data-types/compare-data-types/">Redis 공식 문서: 자료형 비교</a></p>
</section>
</div>

</div>
