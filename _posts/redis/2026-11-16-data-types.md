---
layout: post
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
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. 이름 대응: i-desk=lamp-desk, i-memo=sticky-note, i-card=id-card, i-line=list-ordered, i-roll=clipboard-check, i-stack=library. -->
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-desk" viewBox="0 0 24 24"><path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/><path d="m14.207 4.793-3.414 3.414"/><path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/></symbol>
<symbol id="i-memo" viewBox="0 0 24 24"><path d="M21 9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z"/><path d="M15 3v5a1 1 0 0 0 1 1h5"/></symbol>
<symbol id="i-card" viewBox="0 0 24 24"><path d="M16 10h2"/><path d="M16 14h2"/><path d="M6.17 15a3 3 0 0 1 5.66 0"/><circle cx="9" cy="11" r="2"/><rect x="2" y="5" width="20" height="14" rx="2"/></symbol>
<symbol id="i-line" viewBox="0 0 24 24"><path d="M11 5h10"/><path d="M11 12h10"/><path d="M11 19h10"/><path d="M4 4h1v5"/><path d="M4 9h2"/><path d="M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02"/></symbol>
<symbol id="i-roll" viewBox="0 0 24 24"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></symbol>
<symbol id="i-trophy" viewBox="0 0 24 24"><path d="M10 14.66v1.626a2 2 0 0 1-.976 1.696A5 5 0 0 0 7 21.978"/><path d="M14 14.66v1.626a2 2 0 0 0 .976 1.696A5 5 0 0 1 17 21.978"/><path d="M18 9h1.5a1 1 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/><path d="M6 9H4.5a1 1 0 0 1 0-5H6"/></symbol>
<symbol id="i-stack" viewBox="0 0 24 24"><rect width="8" height="18" x="3" y="3" rx="1"/><path d="M7 3v18"/><path d="M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z"/></symbol>
<symbol id="i-plus" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M12 5v14"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">방문 수: 책상이 더하면 두 번 다 남아요</h2>

<section class="slide">
<h3>방문 수에 둘이 같이 1을 더하면 1만 늘어요</h3>
<svg class="dg" viewBox="0 0 400 478" role="img" aria-label="앱 두 대인 앱 A와 앱 B가 공용 책상(Redis)에서 책 소개 화면이 열린 횟수인 방문 수 메모를 읽고 저장하는 순서 그림. 1 앱 A가 100을 읽어요. 2 앱 A가 저장하기 전에 앱 B도 100을 읽어요. 3 앱 A가 읽은 수에 1을 더한 101을 저장하면 방문 수는 100에서 101이 돼요. 4 앱 B도 읽은 100에 1을 더한 101을 저장하면 방문 수는 101 그대로예요. 두 번 올렸는데 하나만 늘었어요. 수치는 설명용 예시다.">
<defs><marker id="d1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line dash" d="M60,130 L60,442 M200,130 L200,442 M340,130 L340,442"/>
<circle class="box" cx="60" cy="34" r="24"/><use class="ic" href="#i-user" x="44" y="18" width="32" height="32"/>
<circle class="kafka" cx="200" cy="34" r="24"/><use class="ic" href="#i-desk" x="184" y="18" width="32" height="32"/>
<circle class="box" cx="340" cy="34" r="24"/><use class="ic" href="#i-user" x="324" y="18" width="32" height="32"/>
<text class="big" x="60" y="74">앱 A</text><text class="big" x="200" y="74">Redis</text><text class="big" x="340" y="74">앱 B</text>
<text class="small" x="200" y="94">공용 책상의 방문 수 메모</text>
<text class="small" x="200" y="110">책 소개 화면이 열린 횟수</text>
<text class="chip" x="130" y="146">① 앱 A가</text><text class="chip" x="130" y="164">100을 읽어요</text>
<path class="line" d="M196,180 L66,180" marker-end="url(#d1)"/>
<text class="chip" x="270" y="216">② A 저장 전에</text><text class="chip" x="270" y="234">B도 읽어요</text>
<path class="line" d="M204,250 L334,250" marker-end="url(#d1)"/>
<text class="chip" x="130" y="286">③ A가</text><text class="chip" x="130" y="304">101을 저장해요</text>
<path class="line" d="M64,320 L196,320" marker-end="url(#d1)"/>
<text class="chip" x="130" y="338">방문 수 100 → 101</text>
<text class="chip" x="270" y="374">④ B도</text><text class="chip" x="270" y="392">101을 저장해요</text>
<path class="line" d="M336,408 L204,408" marker-end="url(#d1)"/>
<text class="chip" x="270" y="426">방문 수 101 → 101</text>
<text class="alert" x="200" y="462">두 번 올렸는데 하나만 늘었어요 (예시)</text>
</svg>
<ol class="steps">
<li>앱은 1 더한 값을 저장 명령(SET)으로 보내요</li>
<li>A 저장 전에 B도 읽기 명령(GET)을 해요</li>
<li>이렇게 순서가 겹쳐 값이 틀리면 경쟁 상태예요</li>
</ol>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>책상이 방문 수를 더하면 두 번 다 남아요</h3>
<svg class="dg" viewBox="0 0 400 420" role="img" aria-label="앱 두 대인 앱 A와 앱 B가 공용 책상인 Redis에 방문 수에 1을 더해 달라고 INCR 명령을 보내는 순서 그림. 1 앱 A가 INCR을 보내고 Redis가 방문 수에 1을 더해 100에서 101이 돼요. 2 앱 B가 INCR을 보내고 Redis가 1을 더해 101에서 102가 돼요. 두 번 더한 것이 다 남아요. 수치는 설명용 예시다.">
<defs><marker id="d2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line dash" d="M60,126 L60,382"/>
<path class="line dash" d="M200,126 L200,148 M200,240 L200,286"/>
<path class="line dash" d="M340,126 L340,382"/>
<circle class="box" cx="60" cy="34" r="24"/><use class="ic" href="#i-user" x="44" y="18" width="32" height="32"/>
<circle class="kafka" cx="200" cy="34" r="24"/><use class="ic" href="#i-desk" x="184" y="18" width="32" height="32"/>
<circle class="box" cx="340" cy="34" r="24"/><use class="ic" href="#i-user" x="324" y="18" width="32" height="32"/>
<text class="big" x="60" y="74">앱 A</text><text class="big" x="200" y="74">Redis</text><text class="big" x="340" y="74">앱 B</text>
<text class="small" x="200" y="94">공용 책상이</text>
<text class="small" x="200" y="110">방문 수 메모를 맡아요</text>
<path class="line" d="M64,162 L162,162" marker-end="url(#d2)"/><text class="chip" x="114" y="136">① 앱 A가 보내요</text><text class="chip mono" x="112" y="178">INCR</text>
<rect class="kafka" x="166" y="148" width="68" height="28" rx="8"/><text class="chip" x="200" y="162">Redis</text>
<path class="line" d="M200,178 L200,208" marker-end="url(#d2)"/><text class="chip mono" x="220" y="192">+1</text>
<rect class="box" x="132" y="212" width="136" height="28" rx="8"/><text class="chip" x="200" y="226">방문 수 100 → 101</text>
<path class="line" d="M336,300 L238,300" marker-end="url(#d2)"/><text class="chip" x="286" y="274">② 앱 B가 보내요</text><text class="chip mono" x="288" y="316">INCR</text>
<rect class="kafka" x="166" y="286" width="68" height="28" rx="8"/><text class="chip" x="200" y="300">Redis</text>
<path class="line" d="M200,316 L200,346" marker-end="url(#d2)"/><text class="chip mono" x="220" y="330">+1</text>
<rect class="box" x="132" y="350" width="136" height="28" rx="8"/><text class="chip" x="200" y="364">방문 수 101 → 102</text>
<text class="chip" x="200" y="404">두 번 더한 것이 다 남았어요</text>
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
<svg class="dg" viewBox="0 0 400 298" role="img" aria-label="Redis가 많이 쓰는 값 모양(자료형) 다섯 가지를 아이콘으로 나열한 그림. 메모는 문자열로 값 하나를 담고 카드는 해시로 칸으로 나눠 담고 번호 목록은 리스트로 순서대로 담고 출석부는 중복 없는 모음인 셋으로 담고 순위표는 정렬된 셋으로 점수 순으로 담는다.">
<circle class="box" cx="70" cy="48" r="26"/><use class="ic" href="#i-memo" x="53" y="31" width="34" height="34"/>
<text class="big" x="70" y="98">메모</text><text class="small" x="70" y="118">문자열</text><text class="chip" x="70" y="138">값 하나 담기</text>
<circle class="box" cx="200" cy="48" r="26"/><use class="ic" href="#i-card" x="183" y="31" width="34" height="34"/>
<text class="big" x="200" y="98">카드</text><text class="small" x="200" y="118">해시(hash)</text><text class="chip" x="200" y="138">칸으로 나눠 담기</text>
<circle class="box" cx="330" cy="48" r="26"/><use class="ic" href="#i-line" x="313" y="31" width="34" height="34"/>
<text class="big" x="330" y="98">번호 목록</text><text class="small" x="330" y="118">리스트(list)</text><text class="chip" x="330" y="138">순서대로 담기</text>
<circle class="box" cx="105" cy="190" r="26"/><use class="ic" href="#i-roll" x="88" y="173" width="34" height="34"/>
<text class="big" x="105" y="240">출석부</text><text class="small" x="105" y="260">셋(set, 중복 없는 모음)</text><text class="chip" x="105" y="280">같은 값은 한 번만</text>
<circle class="box" cx="295" cy="190" r="26"/><use class="ic" href="#i-trophy" x="278" y="173" width="34" height="34"/>
<text class="big" x="295" y="240">순위표</text><text class="small" x="295" y="260">정렬된 셋(sorted set)</text><text class="chip" x="295" y="280">점수 순으로 담기</text>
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
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="문자열 메모는 글과 이미지도 담고 정수로 읽히는 문자열에는 1을 더할 수 있다. 수치는 설명용 예시다.">
<rect class="line" x="10" y="8" width="184" height="182" rx="12"/>
<text class="label center" x="102" y="34">그대로 보관</text>
<circle class="box" cx="102" cy="88" r="32"/><use class="ic" href="#i-memo" x="81" y="67" width="42" height="42"/>
<text class="big" x="102" y="150">글 · JSON · 이미지</text><text class="small" x="102" y="174">문자열</text>
<rect class="line" x="206" y="8" width="184" height="182" rx="12"/>
<text class="label center" x="298" y="34">1 더하기</text>
<circle class="kafka" cx="298" cy="88" r="32"/><use class="ic" href="#i-plus" x="277" y="67" width="42" height="42"/>
<text class="big" x="298" y="150">41 → 42</text><text class="small" x="298" y="174">정수로 읽히는 문자열</text>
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
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="상품 정보를 문자열 하나로 두고 앱 A와 앱 B가 가격 1000원, 재고 5개를 둘 다 읽은 뒤 통째로 저장한다. 앱 A가 900원, 5개를 저장한 다음 앱 B가 1000원, 4개를 저장하면 A가 고친 900원이 사라진다. 칸이 나뉜 해시 카드로 두면 앱 A는 가격 칸만 900원으로, 앱 B는 재고 칸만 4개로 고쳐서 두 수정이 다 남는다. 수치는 설명용 예시다.">
<rect class="line" x="10" y="8" width="184" height="188" rx="12"/>
<text class="label center" x="102" y="28">둘 다 읽고 저장</text>
<rect class="box" x="22" y="44" width="160" height="26" rx="6"/><text class="chip" x="102" y="57">처음 1000원·5개</text>
<rect class="kafka" x="22" y="76" width="160" height="26" rx="6"/><text class="chip" x="102" y="89">① A: 900원·5개</text>
<rect class="bad" x="22" y="108" width="160" height="26" rx="6"/><text class="chip" x="102" y="121">② B: 1000원·4개</text>
<text class="big" x="102" y="156">900원이 사라짐</text><text class="small" x="102" y="178">문자열 통째 (예시)</text>
<rect class="line" x="206" y="8" width="184" height="188" rx="12"/>
<text class="label center" x="298" y="28">칸 나뉜 카드</text>
<rect class="box" x="226" y="44" width="144" height="26" rx="6"/><text class="chip" x="298" y="57">이름</text>
<rect class="kafka" x="226" y="76" width="144" height="26" rx="6"/><text class="chip" x="298" y="89">앱 A: 가격 900원</text>
<rect class="kafka" x="226" y="108" width="144" height="26" rx="6"/><text class="chip" x="298" y="121">앱 B: 재고 4개</text>
<text class="big" x="298" y="156">둘 다 남아요</text><text class="small" x="298" y="178">해시 (예시)</text>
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
<svg class="dg" viewBox="0 0 400 232" role="img" aria-label="민지, 준, 민지 순서로 이름을 넣는다. 리스트에 끝에 넣는 명령 RPUSH로 넣으면 민지 준 민지로 두 번 남고, 셋인 출석부에 SADD로 넣으면 민지와 준이 한 번씩만 남는다.">
<text class="chip" x="200" y="16">넣는 이름: 민지 → 준 → 민지</text>
<rect class="line" x="10" y="40" width="184" height="182" rx="12"/>
<text class="label center" x="102" y="66">리스트: 넣은 순서</text>
<circle class="box" cx="102" cy="120" r="32"/><use class="ic" href="#i-line" x="81" y="99" width="42" height="42"/>
<text class="big" x="102" y="182">민지 · 준 · 민지</text><text class="small" x="102" y="206">끝에 넣기(RPUSH)</text>
<rect class="line" x="206" y="40" width="184" height="182" rx="12"/>
<text class="label center" x="298" y="66">출석부: 중복 없이</text>
<circle class="kafka" cx="298" cy="120" r="32"/><use class="ic" href="#i-roll" x="277" y="99" width="42" height="42"/>
<text class="big" x="298" y="182">민지 · 준</text><text class="small" x="298" y="206">셋에 넣기(SADD)</text>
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
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="정렬된 셋 순위표에서 점수를 올리기 전에는 A 30점, C 29점, B 25점 순이다. C에 2점을 더하면 C가 31점이 되어 A를 넘어 첫 자리로 올라가고 A 30점, B 25점이 그 뒤를 잇는다. 점수는 설명용 예시다.">
<rect class="line" x="10" y="8" width="184" height="188" rx="12"/>
<text class="label center" x="102" y="28">올리기 전</text>
<rect class="box" x="30" y="44" width="144" height="28" rx="8"/><text class="chip" x="102" y="58">A 30점</text>
<rect class="box" x="30" y="78" width="144" height="28" rx="8"/><text class="chip" x="102" y="92">C 29점</text>
<rect class="box" x="30" y="112" width="144" height="28" rx="8"/><text class="chip" x="102" y="126">B 25점</text>
<text class="big" x="102" y="160">A가 1등</text><text class="small" x="102" y="180">정렬된 셋 (예시)</text>
<rect class="line" x="206" y="8" width="184" height="188" rx="12"/>
<text class="label center" x="298" y="28">C에 2점 더한 뒤</text>
<rect class="kafka" x="226" y="44" width="144" height="28" rx="8"/><text class="chip" x="298" y="58">C 31점</text>
<rect class="box" x="226" y="78" width="144" height="28" rx="8"/><text class="chip" x="298" y="92">A 30점</text>
<rect class="box" x="226" y="112" width="144" height="28" rx="8"/><text class="chip" x="298" y="126">B 25점</text>
<text class="big" x="298" y="160">C가 1등</text><text class="small" x="298" y="180">정렬된 셋 (예시)</text>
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
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="EXPIRE로 키에 기한을 걸면 기한이 지났을 때 상품 카드의 이름과 가격과 재고가 카드째 지워지고 HEXPIRE로 가격 칸에만 기한을 걸면 그 칸만 지워지고 이름과 재고는 남는다.">
<rect class="line" x="10" y="8" width="184" height="188" rx="12"/>
<text class="label center" x="102" y="28">키의 기한</text>
<rect class="line dash" x="30" y="44" width="144" height="26" rx="6"/><text class="small" x="102" y="57">이름 지워짐</text>
<rect class="line dash" x="30" y="76" width="144" height="26" rx="6"/><text class="small" x="102" y="89">가격 지워짐</text>
<rect class="line dash" x="30" y="108" width="144" height="26" rx="6"/><text class="small" x="102" y="121">재고 지워짐</text>
<text class="big" x="102" y="156">카드째 지워져요</text><text class="small" x="102" y="178">키 기한 명령(EXPIRE)</text>
<rect class="line" x="206" y="8" width="184" height="188" rx="12"/>
<text class="label center" x="298" y="28">칸의 기한</text>
<rect class="box" x="226" y="44" width="144" height="26" rx="6"/><text class="chip" x="298" y="57">이름</text>
<rect class="line dash" x="226" y="76" width="144" height="26" rx="6"/><text class="small" x="298" y="89">가격 지워짐</text>
<rect class="box" x="226" y="108" width="144" height="26" rx="6"/><text class="chip" x="298" y="121">재고</text>
<text class="big" x="298" y="156">한 칸만 지워져요</text><text class="small" x="298" y="178">칸 기한 명령(HEXPIRE)</text>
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
<svg class="dg" viewBox="0 0 400 396" role="img" aria-label="앱 A와 앱 B가 같은 Redis에 요청하는 위아래 두 칸 그림. 위는 1 앱 A가 50만 개 리스트를 전부 달라고 하고 2 앱 B도 요청하지만 3 앱 B는 앱 A의 읽기가 끝날 때까지 기다린다. 범위 읽기 명령 LRANGE key 0 -1은 처음부터 끝까지 읽는다. 아래는 1 앱 A가 앞 10개만 달라고 하고 2 앱 B도 요청하면 3 읽을 것이 적어 앱 B의 차례가 빨리 온다. 명령은 LRANGE key 0 9다. 개수는 설명용 예시다.">
<defs><marker id="d5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="4" width="388" height="188" rx="12"/>
<text class="label center" x="200" y="26">전부 달라고 하면</text>
<circle class="box" cx="48" cy="86" r="20"/><use class="ic" href="#i-user" x="34" y="72" width="28" height="28"/>
<circle class="bad" cx="200" cy="86" r="24"/><use class="ic" href="#i-line" x="184" y="70" width="32" height="32"/>
<circle class="box" cx="352" cy="86" r="20"/><use class="ic" href="#i-user" x="338" y="72" width="28" height="28"/>
<text class="chip" x="48" y="124">앱 A</text><text class="chip" x="200" y="124">Redis 리스트</text><text class="chip" x="352" y="124">앱 B</text>
<path class="line" d="M72,86 L172,86" marker-end="url(#d5)"/><text class="chip" x="118" y="52">① 50만 개 전부</text>
<path class="line dash" d="M328,86 L228,86" marker-end="url(#d5)"/><text class="chip" x="286" y="52">② B도 요청해요</text>
<text class="alert" x="200" y="148">③ B는 A의 읽기가 끝나길 기다려요</text>
<text class="small" x="200" y="174">범위 읽기(LRANGE) key 0 -1: 처음부터 끝까지</text>
<rect class="line" x="6" y="204" width="388" height="188" rx="12"/>
<text class="label center" x="200" y="226">앞 열 개만 달라고 하면</text>
<circle class="box" cx="48" cy="286" r="20"/><use class="ic" href="#i-user" x="34" y="272" width="28" height="28"/>
<circle class="kafka" cx="200" cy="286" r="24"/><use class="ic" href="#i-line" x="184" y="270" width="32" height="32"/>
<circle class="box" cx="352" cy="286" r="20"/><use class="ic" href="#i-user" x="338" y="272" width="28" height="28"/>
<text class="chip" x="48" y="324">앱 A</text><text class="chip" x="200" y="324">Redis 리스트</text><text class="chip" x="352" y="324">앱 B</text>
<path class="line" d="M72,286 L172,286" marker-end="url(#d5)"/><text class="chip" x="118" y="252">① 앞 10개만</text>
<path class="line dash" d="M328,286 L228,286" marker-end="url(#d5)"/><text class="chip" x="286" y="252">② B도 요청해요</text>
<text class="chip" x="200" y="348">③ 읽을 게 적어 B 차례가 빨리 와요</text>
<text class="small" x="200" y="374">범위 읽기(LRANGE) key 0 9: 앞 10개</text>
</svg>
<ol class="steps">
<li>A가 전부 달라고 하면 B가 기다려요</li>
<li>열 개만 읽으면 덜 기다려요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/lrange/">Redis 공식 문서: LRANGE</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/latency/#latency-generated-by-slow-commands">Redis 공식 문서: 느린 명령과 지연 시간</a></p>
</section>

<section class="slide">
<h3>Redis가 원본인 값은 DB에도 저장해 둬요</h3>
<svg class="dg" viewBox="0 0 400 640" role="img" aria-label="DB에 없는 새 방문 수를 Redis에서만 세는 경우에 Redis와 DB의 값이 바뀌는 순서 그림. 1 개발자가 넣은 코드로 앱이 가끔 Redis의 값을 DB에 저장해 Redis 100, DB 100이 돼요. 2 그 뒤 방문 5번은 Redis만 세어 Redis 105, DB 100이에요. 3 만료나 퇴출로 Redis의 키가 지워지고 DB는 100이에요. 4 앱이 Redis에 키가 없는 것을 확인해요. 5 앱이 INCR 전에 DB의 100을 Redis에 되돌려 Redis 100, DB 100이 돼요. 101부터 105까지 센 5번은 잃어요. 수치는 설명용 예시다.">
<defs><marker id="d4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line dash" d="M95,118 L95,172 M95,204 L95,270 M95,302 L95,368 M95,400 L95,466 M95,498 L95,564"/>
<path class="line dash" d="M305,118 L305,172 M305,204 L305,270 M305,302 L305,368 M305,400 L305,466 M305,498 L305,564"/>
<circle class="kafka" cx="95" cy="32" r="24"/><use class="ic" href="#i-desk" x="79" y="16" width="32" height="32"/>
<circle class="box" cx="305" cy="32" r="24"/><use class="ic" href="#i-stack" x="289" y="16" width="32" height="32"/>
<text class="big" x="95" y="74">Redis</text><text class="big" x="305" y="74">서고(DB)</text>
<text class="label center" x="200" y="102">새 방문 수는 Redis에서만 세요</text>
<text class="chip" x="200" y="136">① 개발자가 넣은 코드로</text><text class="chip" x="200" y="154">앱이 가끔 저장해요</text>
<rect class="kafka" x="30" y="172" width="130" height="32" rx="8"/><text class="chip" x="95" y="188">방문 수 100</text><rect class="box" x="240" y="172" width="130" height="32" rx="8"/><text class="chip" x="305" y="188">저장값 100</text>
<path class="line" d="M164,196 L236,196" marker-end="url(#d4)"/>
<text class="chip" x="200" y="180">저장</text>
<text class="chip" x="200" y="234">② 그 뒤 방문 5번은</text><text class="chip" x="200" y="252">Redis만 세요</text>
<rect class="kafka" x="30" y="270" width="130" height="32" rx="8"/><text class="chip" x="95" y="286">방문 수 105</text><rect class="box" x="240" y="270" width="130" height="32" rx="8"/><text class="chip" x="305" y="286">저장값 100</text>
<text class="chip" x="200" y="332">③ 만료나 퇴출로</text><text class="chip" x="200" y="350">Redis의 키가 지워져요</text>
<rect class="bad" x="30" y="368" width="130" height="32" rx="8"/><text class="chip" x="95" y="384">키 지워짐</text><rect class="box" x="240" y="368" width="130" height="32" rx="8"/><text class="chip" x="305" y="384">저장값 100</text>
<text class="chip" x="200" y="430">④ 앱이 Redis에</text><text class="chip" x="200" y="448">키가 없는 걸 확인해요</text>
<rect class="bad" x="30" y="466" width="130" height="32" rx="8"/><text class="chip" x="95" y="482">키 없음</text><rect class="box" x="240" y="466" width="130" height="32" rx="8"/><text class="chip" x="305" y="482">저장값 100</text>
<text class="chip" x="200" y="528">⑤ 앱이 INCR 전에</text><text class="chip" x="200" y="546">DB의 100을 되돌려요</text>
<rect class="kafka" x="30" y="564" width="130" height="32" rx="8"/><text class="chip" x="95" y="580">방문 수 100</text><rect class="box" x="240" y="564" width="130" height="32" rx="8"/><text class="chip" x="305" y="580">저장값 100</text>
<path class="line" d="M236,588 L164,588" marker-end="url(#d4)"/>
<text class="chip" x="200" y="572">되돌림</text>
<text class="alert" x="200" y="624">101~105로 센 5번은 잃어요 (예시)</text>
</svg>
<ol class="steps">
<li>되돌리기 전에 INCR하면 0부터 세요</li>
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
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="문자열 모양의 메모 키에 문자열 명령 GET을 보내면 값을 읽고 리스트 명령 LPUSH를 보내면 WRONGTYPE 오류가 난다.">
<rect class="line" x="10" y="8" width="184" height="182" rx="12"/>
<text class="label center" x="102" y="34">메모에 GET</text>
<circle class="kafka" cx="102" cy="88" r="32"/><use class="ic" href="#i-memo" x="81" y="67" width="42" height="42"/>
<text class="big" x="102" y="150">값을 읽어요</text><text class="small" x="102" y="174">읽기 명령(GET)</text>
<rect class="line" x="206" y="8" width="184" height="182" rx="12"/>
<text class="label center" x="298" y="34">메모에 LPUSH</text>
<circle class="bad" cx="298" cy="88" r="32"/><use class="ic" href="#i-memo" x="277" y="67" width="42" height="42"/>
<text class="big" x="298" y="150">WRONGTYPE 오류</text><text class="small" x="298" y="174">리스트 앞에 넣는 명령</text>
</svg>
<ol class="steps">
<li>리스트에 넣는 명령 LPUSH는 메모에 못 써요</li>
<li>앱은 키마다 모양을 정해 맞는 명령을 보내요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/reference/protocol-spec/#simple-errors">Redis 공식 문서: 프로토콜의 오류 응답</a></p>
</section>

<section class="slide">
<h3>담을 것에 맞춰 모양을 골라요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="담을 것에 맞는 값 모양을 짝지은 그림. 방문 수 세기는 문자열(메모), 상품 한 칸 고치기는 해시(카드), 순서대로 쌓기는 리스트(번호 목록), 중복 없이 모으기는 셋(출석부), 점수 순위 매기기는 정렬된 셋(순위표)이다.">
<defs><marker id="d3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="box" cx="34" cy="36" r="17"/><use class="ic" href="#i-memo" x="22" y="24" width="24" height="24"/>
<text class="label" x="62" y="36">방문 수 세기</text>
<path class="line" d="M192,36 L232,36" marker-end="url(#d3)"/>
<rect class="kafka" x="236" y="21" width="154" height="30" rx="8"/><text class="chip" x="313" y="36">문자열(메모)</text>
<circle class="box" cx="34" cy="90" r="17"/><use class="ic" href="#i-card" x="22" y="78" width="24" height="24"/>
<text class="label" x="62" y="90">상품 한 칸 고치기</text>
<path class="line" d="M192,90 L232,90" marker-end="url(#d3)"/>
<rect class="kafka" x="236" y="75" width="154" height="30" rx="8"/><text class="chip" x="313" y="90">해시(카드)</text>
<circle class="box" cx="34" cy="144" r="17"/><use class="ic" href="#i-line" x="22" y="132" width="24" height="24"/>
<text class="label" x="62" y="144">순서대로 쌓기</text>
<path class="line" d="M192,144 L232,144" marker-end="url(#d3)"/>
<rect class="kafka" x="236" y="129" width="154" height="30" rx="8"/><text class="chip" x="313" y="144">리스트(번호 목록)</text>
<circle class="box" cx="34" cy="198" r="17"/><use class="ic" href="#i-roll" x="22" y="186" width="24" height="24"/>
<text class="label" x="62" y="198">중복 없이 모으기</text>
<path class="line" d="M192,198 L232,198" marker-end="url(#d3)"/>
<rect class="kafka" x="236" y="183" width="154" height="30" rx="8"/><text class="chip" x="313" y="198">셋(출석부)</text>
<circle class="box" cx="34" cy="252" r="17"/><use class="ic" href="#i-trophy" x="22" y="240" width="24" height="24"/>
<text class="label" x="62" y="252">점수 순위 매기기</text>
<path class="line" d="M192,252 L232,252" marker-end="url(#d3)"/>
<rect class="kafka" x="236" y="237" width="154" height="30" rx="8"/><text class="chip" x="313" y="252">정렬된 셋(순위표)</text>
</svg>
<ol class="steps">
<li>값 하나면 문자열이고 칸이 있으면 해시예요</li>
<li>여럿을 담을 땐 순서·중복·점수를 먼저 봐요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/data-types/compare-data-types/">Redis 공식 문서: 자료형 비교</a></p>
</section>
</div>

</div>
