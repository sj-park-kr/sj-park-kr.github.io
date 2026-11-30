---
layout: post
title: "Redis 명령 여러 개는 어떻게 묶을까? 공용 책상으로 보는 트랜잭션·Lua·파이프라인"
description: "Redis 파이프라이닝, MULTI/EXEC 트랜잭션, WATCH, Lua 스크립트가 무엇이 다르고 언제 쓰는지, 롤백이 없어 조심할 점, Redis Cluster의 hash slot 조건을 그림으로 설명합니다."
date: 2026-11-30 23:47:35 +0900
series: redis
episode: 9
summary: "파이프라인은 명령 전달을 모으고, MULTI/EXEC와 Lua 스크립트는 남의 명령이 끼지 않게 실행해요. 남이 못 끼어도 실패하기 전에 고친 값을 되돌려 주진 않아요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-desk=lamp-desk -->
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-desk" viewBox="0 0 24 24"><path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/><path d="m14.207 4.793-3.414 3.414"/><path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 명령 사이에 틈이 있어요</h2>

<section class="slide">
<h3>두 명령 사이에 다른 요청이 낄 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 440" role="img" aria-label="순서 그림. 책 1번의 남은 수는 2권이고 대출 명단은 비어 있다. 1 앱 A가 Redis에 남은 수에서 1을 빼 달라고 보내 남은 수가 1이 된다. 2 앱 B가 남은 수와 대출 명단을 읽는다. 3 Redis가 앱 B에게 남은 수 1과 빈 명단을 답한다. 4 앱 A가 그제야 대출 명단에 이름을 넣어 달라고 보낸다. 수치는 설명용 예시다">
<defs><marker id="tx1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="432" rx="12"/>
<path class="line dash" d="M48,92 L48,386"/>
<path class="line dash" d="M200,92 L200,386"/>
<path class="line dash" d="M352,92 L352,386"/>
<circle class="box" cx="48" cy="40" r="22"/><use class="ic" href="#i-user" x="33" y="25" width="30" height="30"/>
<circle class="kafka" cx="200" cy="40" r="22"/><use class="ic" href="#i-desk" x="185" y="25" width="30" height="30"/>
<circle class="box" cx="352" cy="40" r="22"/><use class="ic" href="#i-user" x="337" y="25" width="30" height="30"/>
<text class="big" x="48" y="80">앱 A</text><text class="big" x="200" y="80">Redis</text><text class="big" x="352" y="80">앱 B</text>
<text class="chip" x="124" y="116">① 1 빼기</text>
<path class="line" d="M52,132 L196,132" marker-end="url(#tx1)"/>
<text class="small" x="124" y="154">남은 수 2 → 1</text>
<text class="chip" x="276" y="190">② 둘 다 읽기</text>
<path class="line" d="M348,206 L204,206" marker-end="url(#tx1)"/>
<text class="chip" x="276" y="242">③ 답: 1권</text>
<text class="small" x="276" y="262">명단은 비었음</text>
<path class="line" d="M204,278 L348,278" marker-end="url(#tx1)"/>
<text class="chip" x="124" y="330">④ 명단에 넣기</text>
<path class="line" d="M52,346 L196,346" marker-end="url(#tx1)"/>
<text class="alert" x="200" y="414">B는 반만 끝난 대출을 봤어요</text>
</svg>
<ol class="steps">
<li>책을 한 번 빌리는 데 명령이 두 개 필요해요</li>
<li>따로 보내면 사이에 남의 명령이 낄 수 있어요</li>
</ol>
</section>

<section class="slide">
<h3>읽고 나서 빌리면 한 권을 둘이 빌려요</h3>
<svg class="dg" viewBox="0 0 400 480" role="img" aria-label="순서 그림. 책 1번의 남은 수는 1권이다. 1 앱 A가 남은 수를 읽어 1을 받는다. 2 앱 B도 읽어 1을 받는다. 3 앱 A가 남아 있다고 판단해 1을 빼서 남은 수가 0이 된다. 4 앱 B도 앞에서 읽은 1을 믿고 1을 빼서 남은 수가 -1이 된다. 수치는 설명용 예시다">
<defs><marker id="tx2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="472" rx="12"/>
<path class="line dash" d="M48,92 L48,426"/>
<path class="line dash" d="M200,92 L200,426"/>
<path class="line dash" d="M352,92 L352,426"/>
<circle class="box" cx="48" cy="40" r="22"/><use class="ic" href="#i-user" x="33" y="25" width="30" height="30"/>
<circle class="kafka" cx="200" cy="40" r="22"/><use class="ic" href="#i-desk" x="185" y="25" width="30" height="30"/>
<circle class="box" cx="352" cy="40" r="22"/><use class="ic" href="#i-user" x="337" y="25" width="30" height="30"/>
<text class="big" x="48" y="80">앱 A</text><text class="big" x="200" y="80">Redis</text><text class="big" x="352" y="80">앱 B</text>
<text class="chip" x="124" y="116">① 남은 수 읽기</text>
<path class="line" d="M52,132 L196,132" marker-end="url(#tx2)"/>
<text class="small" x="124" y="156">답: 1권</text>
<path class="line" d="M196,172 L52,172" marker-end="url(#tx2)"/>
<text class="chip" x="276" y="206">② 남은 수 읽기</text>
<path class="line" d="M348,222 L204,222" marker-end="url(#tx2)"/>
<text class="small" x="276" y="246">답: 1권</text>
<path class="line" d="M204,262 L348,262" marker-end="url(#tx2)"/>
<text class="chip" x="124" y="304">③ A가 1 빼기</text>
<path class="line" d="M52,320 L196,320" marker-end="url(#tx2)"/>
<text class="small" x="124" y="342">남은 수 1 → 0</text>
<text class="chip" x="276" y="372">④ B도 1 빼기</text>
<path class="line" d="M348,388 L204,388" marker-end="url(#tx2)"/>
<text class="small" x="276" y="410">남은 수 0 → -1</text>
<text class="alert" x="200" y="454">한 권인데 둘 다 빌렸어요</text>
</svg>
<ol class="steps">
<li>남았는지는 앱이 읽은 값을 보고 정해요</li>
<li>그사이 값이 바뀌면 옛 값으로 판단해요</li>
</ol>
<p class="more">명령 하나인 INCR이 안전한 이유는 <a href="{{ '/2026/11/16/data-types/' | relative_url }}">2편 자료형</a>에서 봐요</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">파이프라인: 명령을 모아 보내요</h2>

<section class="slide">
<h3>파이프라인은 답을 안 기다리고 보내요</h3>
<svg class="dg" viewBox="0 0 400 444" role="img" aria-label="위아래 비교 그림. 둘 다 앱이 Redis에 명령 3개를 보낸다. 위 하나씩 보내기는 명령 1을 보내고 답 1을 받은 뒤에야 명령 2를 보내서 세 번 왕복한다. 아래 파이프라인은 명령 3개를 답을 기다리지 않고 이어 보낸 뒤 답 3개를 차례대로 받는다. 그림은 설명용 예시다">
<defs><marker id="tx3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="262" rx="12"/>
<text class="label center" x="200" y="28">하나씩: 왕복 3번</text>
<text class="chip" x="200" y="54">명령 1</text>
<path class="line" d="M98,66 L302,66" marker-end="url(#tx3)"/>
<text class="chip" x="200" y="86">답 1</text>
<path class="line" d="M302,98 L98,98" marker-end="url(#tx3)"/>
<text class="chip" x="200" y="118">명령 2</text>
<path class="line" d="M98,130 L302,130" marker-end="url(#tx3)"/>
<text class="chip" x="200" y="150">답 2</text>
<path class="line" d="M302,162 L98,162" marker-end="url(#tx3)"/>
<text class="chip" x="200" y="182">명령 3</text>
<path class="line" d="M98,194 L302,194" marker-end="url(#tx3)"/>
<text class="chip" x="200" y="214">답 3</text>
<path class="line" d="M302,226 L98,226" marker-end="url(#tx3)"/>
<circle class="box" cx="60" cy="146" r="28"/><use class="ic" href="#i-user" x="41" y="127" width="38" height="38"/>
<circle class="kafka" cx="340" cy="146" r="28"/><use class="ic" href="#i-desk" x="321" y="127" width="38" height="38"/>
<text class="chip" x="60" y="190">앱</text>
<text class="chip" x="340" y="190">Redis</text>
<rect class="line" x="4" y="274" width="392" height="166" rx="12"/>
<text class="label center" x="200" y="298">파이프라인: 모아 보내기</text>
<text class="chip" x="200" y="334">명령 1 · 2 · 3</text>
<path class="line" d="M98,350 L302,350" marker-end="url(#tx3)"/>
<text class="chip" x="200" y="378">답 1 · 2 · 3</text>
<path class="line" d="M302,394 L98,394" marker-end="url(#tx3)"/>
<circle class="box" cx="60" cy="368" r="28"/><use class="ic" href="#i-user" x="41" y="349" width="38" height="38"/>
<circle class="kafka" cx="340" cy="368" r="28"/><use class="ic" href="#i-desk" x="321" y="349" width="38" height="38"/>
<text class="chip" x="60" y="414">앱</text>
<text class="chip" x="340" y="414">Redis</text>
</svg>
<ol class="steps">
<li>이 방식(파이프라이닝)은 왕복 대기를 줄여요</li>
<li>앞의 답을 보고 다음 명령을 정하진 못해요</li>
<li>아주 많으면 나눠 보내요 (답이 메모리를 써요)</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/using-commands/pipelining/">Redis 공식 문서: 파이프라이닝</a></p>
</section>

<section class="slide">
<h3>파이프라인 중간에도 남의 명령이 껴요</h3>
<svg class="dg" viewBox="0 0 400 366" role="img" aria-label="앱 A는 명령 3개를 파이프라인으로 보내고 앱 B는 같은 때 읽기 명령을 보낸다. Redis의 실행 순서 예시는 첫째 A의 남은 수 빼기, 둘째 B의 남은 수와 명단 읽기, 셋째 A의 명단에 넣기, 넷째 A의 대출 횟수 더하기다. B의 읽기가 A의 명령 사이에 실행된다">
<defs><marker id="tx4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="358" rx="12"/>
<circle class="box" cx="52" cy="52" r="26"/><use class="ic" href="#i-user" x="34.5" y="34.5" width="35" height="35"/>
<circle class="box" cx="348" cy="52" r="26"/><use class="ic" href="#i-user" x="330.5" y="34.5" width="35" height="35"/>
<text class="chip" x="52" y="94">앱 A</text>
<text class="chip" x="348" y="94">앱 B</text>
<text class="chip" x="142" y="36">A의 명령 3개</text>
<text class="chip" x="266" y="36">B의 읽기</text>
<path class="line" d="M82,56 L162,118" marker-end="url(#tx4)"/>
<path class="line" d="M318,56 L238,118" marker-end="url(#tx4)"/>
<rect class="line" x="80" y="122" width="240" height="228" rx="10"/>
<text class="label center" x="200" y="144">Redis가 실행한 순서</text>
<rect class="kafka" x="96" y="160" width="208" height="36" rx="8"/>
<text class="chip" x="200" y="178">1  A: 남은 수 빼기</text>
<rect class="bad" x="96" y="206" width="208" height="36" rx="8"/>
<text class="chip" x="200" y="224">2  B: 둘 다 읽기</text>
<rect class="kafka" x="96" y="252" width="208" height="36" rx="8"/>
<text class="chip" x="200" y="270">3  A: 명단에 넣기</text>
<rect class="kafka" x="96" y="298" width="208" height="36" rx="8"/>
<text class="chip" x="200" y="316">4  A: 대출 횟수 더하기</text>
</svg>
<ol class="steps">
<li>파이프라인은 명령 전달만 모아요</li>
<li>Redis는 사이에 B의 명령을 실행할 수 있어요</li>
<li>끼어들면 안 되는 일은 이것만으론 못 막아요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/programmability/eval-intro/#evalsha-in-the-context-of-pipelining">Redis 공식 문서: 파이프라인과 끼어드는 명령</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">트랜잭션: 쌓아 두고 이어 실행해요</h2>

<section class="slide">
<h3>MULTI 뒤의 명령은 EXEC 때 이어서 실행해요</h3>
<svg class="dg" viewBox="0 0 400 630" role="img" aria-label="순서 그림. 책 1번의 남은 수는 2권이다. 1 앱 A가 MULTI를 보내고 OK를 받는다. 2 앱 A가 남은 수 빼기 DECR을 보내면 Redis는 실행하지 않고 QUEUED라고 답한다. 3 앱 A가 명단에 넣기 SADD를 보내도 QUEUED라고 답한다. 4 아직 실행 전이라 앱 B의 읽기는 처리되고 남은 수 2를 받는다. 5 앱 A가 EXEC를 보내면 Redis가 쌓인 두 명령을 이어서 실행한다. 6 Redis가 앱 A에게 두 명령의 결과를 답한다. 수치는 설명용 예시다">
<defs><marker id="tx5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="622" rx="12"/>
<path class="line dash" d="M48,92 L48,578"/>
<path class="line dash" d="M200,92 L200,578"/>
<path class="line dash" d="M352,92 L352,578"/>
<circle class="box" cx="48" cy="40" r="22"/><use class="ic" href="#i-user" x="33" y="25" width="30" height="30"/>
<circle class="kafka" cx="200" cy="40" r="22"/><use class="ic" href="#i-desk" x="185" y="25" width="30" height="30"/>
<circle class="box" cx="352" cy="40" r="22"/><use class="ic" href="#i-user" x="337" y="25" width="30" height="30"/>
<text class="big" x="48" y="80">앱 A</text><text class="big" x="200" y="80">Redis</text><text class="big" x="352" y="80">앱 B</text>
<text class="chip" x="124" y="112">① MULTI</text>
<path class="line" d="M52,128 L196,128" marker-end="url(#tx5)"/>
<text class="small" x="124" y="148">답: OK</text>
<path class="line" d="M196,162 L52,162" marker-end="url(#tx5)"/>
<text class="chip" x="124" y="196">② DECR</text>
<path class="line" d="M52,212 L196,212" marker-end="url(#tx5)"/>
<text class="small" x="124" y="232">답: QUEUED</text>
<path class="line" d="M196,246 L52,246" marker-end="url(#tx5)"/>
<text class="chip" x="124" y="280">③ SADD</text>
<path class="line" d="M52,296 L196,296" marker-end="url(#tx5)"/>
<text class="small" x="124" y="316">답: QUEUED</text>
<path class="line" d="M196,330 L52,330" marker-end="url(#tx5)"/>
<text class="chip" x="276" y="364">④ 남은 수 읽기</text>
<path class="line" d="M348,380 L204,380" marker-end="url(#tx5)"/>
<text class="small" x="276" y="400">답: 2권</text>
<path class="line" d="M204,414 L348,414" marker-end="url(#tx5)"/>
<text class="chip" x="124" y="448">⑤ EXEC</text>
<path class="line" d="M52,464 L196,464" marker-end="url(#tx5)"/>
<rect class="kafka" x="92" y="480" width="216" height="40" rx="8"/>
<text class="chip" x="200" y="500">DECR과 SADD를 이어 실행</text>
<text class="chip" x="124" y="544">⑥ 결과 2개</text>
<path class="line" d="M196,562 L52,562" marker-end="url(#tx5)"/>
<text class="small" x="200" y="606">EXEC 전에는 아직 실행하지 않아요</text>
</svg>
<ol class="steps">
<li>MULTI와 EXEC로 묶는 것이 트랜잭션이에요</li>
<li>묶음을 실행하는 동안 남의 명령은 못 껴요</li>
<li>EXEC 전에 연결이 끊기면 하나도 실행 안 해요</li>
</ol>
<p class="more">DECR은 1 빼기, SADD는 셋에 이름 넣기예요 · 쌓은 명령은 DISCARD로 버려요 · 참고: <a href="https://redis.io/docs/latest/develop/using-commands/transactions/">Redis 공식 문서: 트랜잭션</a></p>
</section>

<section class="slide">
<h3>실행 중 한 명령이 실패해도 안 되돌려요</h3>
<svg class="dg" viewBox="0 0 400 480" role="img" aria-label="위아래 비교 그림. 둘 다 MULTI 뒤에 DECR 남은 수, SADD 대출 명단, INCR 대출 횟수를 보낸다. 위는 SADD에 넣을 이름을 빠뜨려 쌓을 때 오류가 난다. EXEC도 오류가 나고 세 명령 모두 실행되지 않아 남은 수 2와 대출 횟수 0이 그대로다. 아래는 명령 모양은 맞지만 대출 명단 키에 셋이 아닌 문자열이 들어 있다. EXEC 때 SADD만 WRONGTYPE 오류가 나고 DECR과 뒤의 INCR은 실행돼 남은 수는 1, 대출 횟수는 1이 된다. 수치는 설명용 예시다">
<rect class="line" x="4" y="4" width="392" height="230" rx="12"/>
<text class="label center" x="200" y="28">쌓을 때 오류: 이름을 빠뜨림</text>
<rect class="box" x="18" y="44" width="190" height="30" rx="8"/>
<text class="chip" x="113" y="59">DECR 남은 수</text>
<rect class="box" x="218" y="44" width="164" height="30" rx="8"/>
<text class="chip" x="300" y="59">실행 안 함</text>
<rect class="box" x="18" y="82" width="190" height="30" rx="8"/>
<text class="chip" x="113" y="97">SADD 명단 (이름 없음)</text>
<rect class="bad" x="218" y="82" width="164" height="30" rx="8"/>
<text class="chip" x="300" y="97">쌓을 때 오류</text>
<rect class="box" x="18" y="120" width="190" height="30" rx="8"/>
<text class="chip" x="113" y="135">INCR 대출 횟수</text>
<rect class="box" x="218" y="120" width="164" height="30" rx="8"/>
<text class="chip" x="300" y="135">실행 안 함</text>
<text class="chip" x="200" y="174">EXEC: 묶음 전체를 거절해요</text>
<text class="small" x="200" y="210">남은 수 2 · 대출 횟수 0 그대로</text>
<rect class="line" x="4" y="246" width="392" height="230" rx="12"/>
<text class="label center" x="200" y="270">실행 중 오류: 명단이 셋이 아님</text>
<rect class="box" x="18" y="286" width="190" height="30" rx="8"/>
<text class="chip" x="113" y="301">DECR 남은 수</text>
<rect class="new" x="218" y="286" width="164" height="30" rx="8"/>
<text class="chip" x="300" y="301">성공</text>
<rect class="box" x="18" y="324" width="190" height="30" rx="8"/>
<text class="chip" x="113" y="339">SADD 명단 kim</text>
<rect class="bad" x="218" y="324" width="164" height="30" rx="8"/>
<text class="chip" x="300" y="339">실패 (WRONGTYPE)</text>
<rect class="box" x="18" y="362" width="190" height="30" rx="8"/>
<text class="chip" x="113" y="377">INCR 대출 횟수</text>
<rect class="new" x="218" y="362" width="164" height="30" rx="8"/>
<text class="chip" x="300" y="377">뒤인데도 성공</text>
<text class="chip" x="200" y="416">EXEC: 나머지는 계속 실행해요</text>
<text class="alert" x="200" y="452">남은 수 1 · 대출 횟수 1로 남아요</text>
</svg>
<ol class="steps">
<li>쌓을 때 거절된 명령이 있으면 모두 안 해요</li>
<li>실행 중 실패해도 Redis는 롤백하지 않아요</li>
<li>앱은 EXEC 결과를 하나씩 확인해야 해요</li>
</ol>
<p class="more">롤백은 이미 바꾼 값을 되돌리는 일이에요 · 쌓을 때 오류가 난 묶음을 거절하는 건 Redis 2.6.5부터예요 · 참고: <a href="https://redis.io/docs/latest/develop/using-commands/transactions/#errors-inside-a-transaction">Redis 공식 문서: 트랜잭션 속 오류</a></p>
</section>

<section class="slide">
<h3>WATCH한 값이 바뀌면 EXEC가 취소돼요</h3>
<svg class="dg" viewBox="0 0 400 560" role="img" aria-label="순서 그림. 책 1번의 남은 수는 1권이다. 1 앱 A가 남은 수 키를 WATCH로 감시한다. 2 앱 A가 남은 수를 읽어 1을 받는다. 3 앱 B가 먼저 1을 빼서 남은 수가 0이 된다. 4 앱 A가 MULTI 뒤에 DECR과 SADD를 쌓는다. 5 앱 A가 EXEC를 보낸다. 6 Redis는 감시한 값이 바뀌었으므로 하나도 실행하지 않고 nil을 답한다. 수치는 설명용 예시다">
<defs><marker id="tx7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="552" rx="12"/>
<path class="line dash" d="M48,92 L48,508"/>
<path class="line dash" d="M200,92 L200,508"/>
<path class="line dash" d="M352,92 L352,508"/>
<circle class="box" cx="48" cy="40" r="22"/><use class="ic" href="#i-user" x="33" y="25" width="30" height="30"/>
<circle class="kafka" cx="200" cy="40" r="22"/><use class="ic" href="#i-desk" x="185" y="25" width="30" height="30"/>
<circle class="box" cx="352" cy="40" r="22"/><use class="ic" href="#i-user" x="337" y="25" width="30" height="30"/>
<text class="big" x="48" y="80">앱 A</text><text class="big" x="200" y="80">Redis</text><text class="big" x="352" y="80">앱 B</text>
<text class="chip" x="124" y="116">① 남은 수 WATCH</text>
<path class="line" d="M52,132 L196,132" marker-end="url(#tx7)"/>
<text class="chip" x="124" y="166">② 남은 수 읽기</text>
<path class="line" d="M52,182 L196,182" marker-end="url(#tx7)"/>
<text class="small" x="124" y="204">답: 1권</text>
<path class="line" d="M196,220 L52,220" marker-end="url(#tx7)"/>
<text class="chip" x="276" y="254">③ B가 1 빼기</text>
<path class="line" d="M348,270 L204,270" marker-end="url(#tx7)"/>
<text class="small" x="276" y="292">남은 수 1 → 0</text>
<text class="chip" x="124" y="324">④ MULTI 후 쌓기</text>
<path class="line" d="M52,340 L196,340" marker-end="url(#tx7)"/>
<text class="small" x="124" y="362">DECR · SADD</text>
<text class="chip" x="124" y="394">⑤ EXEC</text>
<path class="line" d="M52,410 L196,410" marker-end="url(#tx7)"/>
<text class="chip" x="124" y="446">⑥ 답: nil</text>
<path class="line" d="M196,462 L52,462" marker-end="url(#tx7)"/>
<text class="alert" x="200" y="534">A의 묶음은 하나도 실행 안 해요</text>
</svg>
<ol class="steps">
<li>WATCH는 B를 안 막고 A의 실행을 취소해요</li>
<li>MULTI 안의 읽기는 답이 EXEC 뒤에야 와요</li>
<li>취소되면 앱이 WATCH부터 다시 해요</li>
</ol>
<p class="more">미리 막는 약속은 <a href="{{ '/2026/11/30/redis-distributed-lock/' | relative_url }}">7편 분산 락</a>에서 봐요 · 감시한 키가 만료되거나 메모리 정리로 지워져도 취소돼요(만료는 6.0.9부터) · RESP3 연결에서는 답이 null이에요 · 참고: <a href="https://redis.io/docs/latest/develop/using-commands/transactions/#watch-explained">Redis 공식 문서: WATCH</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">Lua: 판단까지 Redis에 맡겨요</h2>

<section class="slide">
<h3>Lua 스크립트는 읽고 판단해 바로 고쳐요</h3>
<svg class="dg" viewBox="0 0 400 390" role="img" aria-label="앱 A가 Lua 스크립트와 키 이름 두 개, 빌리는 사람 이름 kim을 EVAL 명령으로 Redis에 보낸다. 스크립트는 Redis 안에서 남은 수를 읽고, 0보다 크면 1을 빼고 대출 명단에 kim을 넣은 뒤 1을 돌려주고, 아니면 아무것도 고치지 않고 0을 돌려준다. 키 이름과 값은 설명용 예시다">
<defs><marker id="tx8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="382" rx="12"/>
<circle class="box" cx="52" cy="52" r="26"/><use class="ic" href="#i-user" x="34.5" y="34.5" width="35" height="35"/>
<circle class="kafka" cx="348" cy="52" r="28"/><use class="ic" href="#i-desk" x="329" y="33" width="38" height="38"/>
<text class="chip" x="52" y="96">앱 A</text>
<text class="chip" x="348" y="96">Redis</text>
<text class="chip" x="200" y="36">코드 + 키 2개 + kim</text>
<path class="line" d="M86,52 L312,52" marker-end="url(#tx8)"/>
<text class="small" x="200" y="74">보내는 명령: EVAL</text>
<rect class="new" x="14" y="114" width="372" height="188" rx="10"/>
<text class="small mono" x="26" y="140" style="text-anchor:start">local n = tonumber(redis.call('GET', KEYS[1]))</text>
<text class="small mono" x="26" y="164" style="text-anchor:start">if n and n > 0 then</text>
<text class="small mono" x="46" y="188" style="text-anchor:start">redis.call('DECR', KEYS[1])</text>
<text class="small mono" x="46" y="212" style="text-anchor:start">redis.call('SADD', KEYS[2], ARGV[1])</text>
<text class="small mono" x="46" y="236" style="text-anchor:start">return 1</text>
<text class="small mono" x="26" y="260" style="text-anchor:start">end</text>
<text class="small mono" x="26" y="284" style="text-anchor:start">return 0</text>
<text class="small" x="200" y="326">KEYS[1] 남은 수 · KEYS[2] 대출 명단</text>
<text class="small" x="200" y="348">ARGV[1] 빌리는 사람 kim</text>
<text class="chip" x="200" y="372">이 코드는 Redis 안에서 돌아요</text>
</svg>
<ol class="steps">
<li>읽기와 판단과 고치기를 한 번에 맡겨요</li>
<li>도는 동안 다른 앱의 명령은 못 껴요</li>
<li>코드가 쓸 키 이름은 KEYS로 넘겨요</li>
</ol>
<p class="more">값이 맞을 때만 지우는 스크립트 이야기는 <a href="{{ '/2026/11/30/redis-distributed-lock/' | relative_url }}">7편 분산 락</a>에서 봤어요 · 참고: <a href="https://redis.io/docs/latest/develop/programmability/eval-intro/">Redis 공식 문서: Lua 스크립트</a></p>
</section>

<section class="slide">
<h3>Lua도 실패 전에 고친 값은 남아요</h3>
<svg class="dg" viewBox="0 0 400 316" role="img" aria-label="좌우 비교 그림. 둘 다 DECR 남은 수, SADD 대출 명단, INCR 대출 횟수를 차례로 실행하는데 대출 명단 키가 셋이 아니라서 SADD가 실패한다. 왼쪽 MULTI와 EXEC는 DECR 성공, SADD 실패, INCR 성공이다. 오른쪽 redis.call을 쓴 Lua 스크립트는 DECR 성공, SADD 실패, INCR은 실행되지 않는다. 양쪽 모두 남은 수는 2에서 1로 바뀐 채 남고, 대출 횟수는 왼쪽만 1이 되고 오른쪽은 0 그대로다. 수치는 설명용 예시다">
<rect class="line" x="6" y="6" width="190" height="304" rx="12"/>
<rect class="line" x="204" y="6" width="190" height="304" rx="12"/>
<text class="label center" x="101" y="30">MULTI/EXEC</text>
<text class="label center" x="299" y="30">Lua (redis.call)</text>
<rect class="new" x="16" y="50" width="170" height="36" rx="8"/>
<text class="chip" x="101" y="68">DECR 성공</text>
<rect class="new" x="214" y="50" width="170" height="36" rx="8"/>
<text class="chip" x="299" y="68">DECR 성공</text>
<rect class="bad" x="16" y="100" width="170" height="36" rx="8"/>
<text class="chip" x="101" y="118">SADD 실패</text>
<rect class="bad" x="214" y="100" width="170" height="36" rx="8"/>
<text class="chip" x="299" y="118">SADD 실패</text>
<rect class="new" x="16" y="150" width="170" height="36" rx="8"/>
<text class="chip" x="101" y="168">INCR 성공</text>
<rect class="line dash" x="214" y="150" width="170" height="36" rx="8"/>
<text class="chip" x="299" y="168">INCR 실행 안 함</text>
<text class="chip" x="101" y="218">남은 수 2 → 1</text>
<text class="chip" x="299" y="218">남은 수 2 → 1</text>
<text class="chip" x="101" y="244">대출 횟수 0 → 1</text>
<text class="chip" x="299" y="244">대출 횟수 0 그대로</text>
<text class="small" x="101" y="284">뒤 명령도 계속해요</text>
<text class="small" x="299" y="284">그 줄에서 멈춰요</text>
</svg>
<ol class="steps">
<li>남이 못 끼는 것과 롤백은 서로 달라요</li>
<li>두 방식 모두 먼저 뺀 1은 안 돌아와요</li>
<li>첫 값을 고치기 전에 조건을 검사하게 짜요</li>
</ol>
<p class="more">redis.pcall은 오류를 코드가 받아 처리하게 해요 · 참고: <a href="https://redis.io/docs/latest/develop/programmability/lua-api/#redis.call">redis.call과 pcall</a> · <a href="https://redis.io/blog/geographic-failover-for-net-with-seredis/">스크립트는 쓰고 나서 실패할 수 있음(영문)</a> · <a href="https://redis.io/blog/you-dont-need-transaction-rollbacks-in-redis/">롤백이 없는 이유(영문)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>끼어듦과 판단이 필요한지 보고 골라요</h3>
<svg class="dg" viewBox="0 0 400 308" role="img" aria-label="세 가지를 위아래로 비교한 그림. 파이프라인은 서로 상관없는 명령을 많이 보낼 때 쓰며 남의 명령이 낄 수 있다. MULTI와 EXEC는 미리 정한 변경을 이어서 실행할 때 쓰며 실행 중에는 남의 명령이 못 낀다. Lua 스크립트는 읽은 값으로 판단해 고칠 때 쓰며 도는 동안 남의 명령이 못 낀다">
<rect class="line" x="4" y="4" width="392" height="94" rx="12"/>
<text class="label center" x="200" y="26">파이프라인</text>
<text class="chip" x="200" y="50">서로 상관없는 명령을 많이 보낼 때</text>
<rect class="bad" x="100" y="64" width="200" height="26" rx="8"/>
<text class="chip" x="200" y="77">남의 명령이 껴요</text>
<rect class="line" x="4" y="106" width="392" height="94" rx="12"/>
<text class="label center" x="200" y="128">MULTI/EXEC</text>
<text class="chip" x="200" y="152">미리 정한 변경을 이어 실행할 때</text>
<rect class="new" x="100" y="166" width="200" height="26" rx="8"/>
<text class="chip" x="200" y="179">실행 중엔 못 껴요</text>
<rect class="line" x="4" y="208" width="392" height="94" rx="12"/>
<text class="label center" x="200" y="230">Lua 스크립트</text>
<text class="chip" x="200" y="254">읽은 값으로 판단해 고칠 때</text>
<rect class="new" x="100" y="268" width="200" height="26" rx="8"/>
<text class="chip" x="200" y="281">도는 동안 못 껴요</text>
</svg>
<ol class="steps">
<li>명령 하나로 되는 일은 그 명령을 먼저 써요</li>
<li>값이 자주 바뀌면 WATCH는 재시도가 늘어요</li>
<li>읽고 판단할 땐 대개 Lua가 더 간단해요</li>
</ol>
<p class="more">값이 드물게 바뀌거나 판단 코드를 Redis로 옮기기 어려우면 WATCH가 맞을 수 있어요 · 참고: <a href="https://redis.io/blog/you-dont-need-transaction-rollbacks-in-redis/">Redis 블로그: WATCH와 Lua 고르기(영문)</a></p>
</section>

<section class="slide">
<h3>Cluster에선 함께 묶을 키를 한 서랍에 둬요</h3>
<svg class="dg" viewBox="0 0 400 392" role="img" aria-label="위아래 비교 그림. 둘 다 책 1번의 남은 수 키와 대출 명단 키를 한 트랜잭션이나 한 Lua 스크립트에서 쓴다. 위의 book:1:stock은 8530번 서랍, book:1:loan은 14010번 서랍이라 CROSSSLOT 오류가 나서 함께 실행할 수 없다. 아래의 {book:1}:stock과 {book:1}:loan은 둘 다 759번 서랍이라 함께 실행할 수 있다. 책상이 맡는 서랍 범위는 설명용 예시다">
<rect class="line" x="4" y="4" width="392" height="172" rx="12"/>
<text class="label center" x="200" y="28">{ } 없음: 서랍이 달라요</text>
<rect class="box" x="16" y="44" width="170" height="34" rx="8"/><text class="mono" x="101" y="65" text-anchor="middle">book:1:stock</text>
<rect class="box" x="214" y="44" width="170" height="34" rx="8"/><text class="mono" x="299" y="65" text-anchor="middle">book:1:loan</text>
<text class="chip" x="101" y="100">8530번 서랍 · B</text>
<text class="chip" x="299" y="100">14010번 서랍 · C</text>
<text class="alert" x="200" y="148">함께 묶으면 CROSSSLOT 오류</text>
<rect class="line" x="4" y="188" width="392" height="200" rx="12"/>
<text class="label center" x="200" y="212">{ } 맞춤: 서랍이 같아요</text>
<rect class="new" x="16" y="228" width="170" height="34" rx="8"/><text class="mono" x="101" y="249" text-anchor="middle">{book:1}:stock</text>
<rect class="new" x="214" y="228" width="170" height="34" rx="8"/><text class="mono" x="299" y="249" text-anchor="middle">{book:1}:loan</text>
<text class="chip" x="101" y="284">759번 서랍 · A</text>
<text class="chip" x="299" y="284">759번 서랍 · A</text>
<text class="chip" x="200" y="332">한 묶음으로 실행할 수 있어요</text>
<text class="small" x="200" y="366">A·B·C의 서랍 범위는 예시예요</text>
</svg>
<ol class="steps">
<li>MULTI/EXEC의 모든 키는 한 서랍이어야 해요</li>
<li>Lua에 KEYS로 넘기는 키도 마찬가지예요</li>
<li>{ } 속 글자가 같으면 같은 서랍이에요</li>
</ol>
<p class="more">서랍 번호 계산은 <a href="{{ '/2026/11/29/redis-cluster/' | relative_url }}">5편 Cluster</a>에서 봐요 · WATCH 한 번에 넣는 키들도 한 서랍이어야 해요 · 공식 표는 파이프라인도 한 서랍 기준으로 적어서, 라이브러리가 나눠 보내는지는 그 문서에서 확인해요 · 참고: <a href="https://redis.io/docs/latest/develop/using-commands/multi-key-operations/">여러 키 작업</a> · <a href="https://redis.io/docs/latest/develop/programmability/lua-api/#script_flags">KEYS의 서랍 조건</a></p>
</section>

<section class="slide">
<h3>긴 스크립트는 다른 앱의 요청을 막아요</h3>
<svg class="dg" viewBox="0 0 400 344" role="img" aria-label="시간 순서 그림. 앱 A가 보낸 긴 Lua 스크립트가 Redis에서 계속 돈다. 1 처음에는 앱 B의 읽기 명령이 처리되지 못하고 기다린다. 2 기본값 5초를 넘겨도 Redis는 스크립트를 스스로 끄지 않는다. 3 그때부터 앱 B의 읽기 명령에는 BUSY 오류를 답한다">
<rect class="line" x="4" y="4" width="392" height="336" rx="12"/>
<circle class="box" cx="52" cy="48" r="24"/><use class="ic" href="#i-user" x="36" y="32" width="32" height="32"/>
<text class="chip" x="144" y="48">앱 A의 긴 코드</text>
<rect class="bad blink" x="24" y="90" width="352" height="34" rx="6"/>
<text class="chip" x="200" y="107">Redis에서 스크립트가 계속 돌아요</text>
<text class="small" x="200" y="146">위에서 아래로 시간이 흘러요</text>
<rect class="box" x="40" y="166" width="320" height="40" rx="8"/>
<text class="chip" x="200" y="186">① B의 읽기 명령은 기다려요</text>
<rect class="box" x="40" y="222" width="320" height="40" rx="8"/>
<text class="chip" x="200" y="242">② 5초(기본값)가 지나도 안 꺼요</text>
<rect class="bad" x="40" y="278" width="320" height="40" rx="8"/>
<text class="chip" x="200" y="298">③ B에게 BUSY 오류를 답해요</text>
</svg>
<ol class="steps">
<li>개발자는 스크립트가 짧게 끝나게 짜요</li>
<li>고치기 전이면 SCRIPT KILL로 멈출 수 있어요</li>
<li>이미 고쳤다면 SCRIPT KILL로 못 멈춰요</li>
</ol>
<p class="more">이미 고친 뒤라면 저장 없이 서버를 끄는 SHUTDOWN NOSAVE만 남아요 · 5초 설정 이름은 busy-reply-threshold예요 · 참고: <a href="https://redis.io/docs/latest/develop/programmability/#maximum-execution-time">Redis 공식 문서: 최대 실행 시간</a></p>
</section>
</div>

</div>
