---
layout: post
design: night
product_ui: true
title: "Redis 명령 여러 개는 어떻게 묶을까? 공용 책상으로 보는 트랜잭션·Lua·파이프라인"
description: "Redis 파이프라이닝, MULTI/EXEC 트랜잭션, WATCH, Lua 스크립트가 무엇이 다르고 언제 쓰는지, 롤백이 없어 조심할 점을 그림으로 설명합니다."
date: 2026-11-30 23:47:35 +0900
series: redis
episode: 9
summary: "파이프라인은 명령 전달을 모으고, MULTI/EXEC와 Lua 스크립트는 남의 명령이 끼지 않게 실행해요. 남이 못 끼어도 실패하기 전에 고친 값을 되돌려 주진 않아요."
youtube: t14gqgGzGd8
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
{% include redis-art.html %}
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 명령 사이에 틈이 있어요</h2>

<section class="slide">
<h3>두 명령 사이에 다른 요청이 낄 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 484" role="img" aria-label="책 1번의 남은 책 수와 대출 명단은 Redis의 두 키다. 처음에는 2권이고 대출 명단 키는 없다. 명단은 이름이 중복되지 않는 셋이다. 앱 A가 1권을 빼고 명단에 kim을 적기 전에 앱 B가 읽으면 1권과 명단 없음을 본다. 수치는 설명용 예시다.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="476" rx="12"/>
<use href="#rd-book" x="18" y="12" width="56" height="72"/>
<use href="#rd-card" x="86" y="12" width="144" height="72"/>
<use href="#rd-card" x="238" y="12" width="144" height="72"/>
<text class="chip" x="158" y="39">남은 책 수</text>
<text class="big" x="158" y="65">2권</text>
<text class="chip" x="310" y="39">대출 명단</text>
<text class="big" x="310" y="65">없음</text>
<text class="chip" x="46" y="102">책 1번</text>
<use href="#rd-desk" x="43" y="84" width="144" height="44" transform="scale(2 1)"/>
<text class="label center" x="200" y="150">공용 책상 Redis의 이름표(키) 두 개</text>
<text class="chip" x="200" y="176">대출 명단은 이름이 중복되지 않는 셋(set)이에요</text>
<text class="chip" x="96" y="217">실행 순서</text>
<text class="chip" x="239" y="217">남은 책 수</text>
<text class="chip" x="335" y="217">대출 명단</text>
<rect class="surface" x="12" y="235" width="376" height="48" rx="8"/>
<text class="chip" x="96" y="259">① A가 1을 빼요</text>
<text class="big" x="239" y="259">1권</text>
<text class="big" x="335" y="259">없음</text>
<rect class="highlight" x="12" y="289" width="376" height="48" rx="8"/>
<text class="chip" x="96" y="313">② B가 읽어요</text>
<text class="big" x="239" y="313">1권</text>
<text class="big" x="335" y="313">없음</text>
<rect class="surface" x="12" y="343" width="376" height="48" rx="8"/>
<text class="chip" x="96" y="367">③ A가 kim을 적어요</text>
<text class="big" x="239" y="367">1권</text>
<text class="big" x="335" y="367">kim</text>
<use href="#rd-app" x="24" y="407" width="60" height="52"/>
<text class="big" x="242" y="433">앱 B가 본 기록　1권 · 명단 없음</text>
</g>
</svg>
<ol class="steps">
<li>대출은 수 빼기와 이름 적기 두 명령이에요</li>
<li>따로 보내면 사이에 남의 명령이 낄 수 있어요</li>
</ol>
</section>

<section class="slide">
<h3>읽고 나서 빌리면 한 권을 둘이 빌려요</h3>
<svg class="dg" viewBox="0 0 400 400" role="img" aria-label="책 1번이 한 권 남았다. 앱 A와 B가 차례로 1권을 읽어 둘 다 빌리기로 한다. A가 먼저 1을 빼면 0권이다. B도 1을 빼면 −1권이 된다. 수치는 설명용 예시다.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="392" rx="12"/>
<use href="#rd-book" x="142.5" y="14" width="49" height="63"/>
<text class="big" x="246" y="36">책 1번</text>
<text class="chip" x="246" y="62">마지막 1권</text>
<use href="#rd-desk" x="128" y="77" width="144" height="44"/>
<use href="#rd-app" x="25" y="32" width="60" height="52"/>
<text class="big" x="55" y="100">앱 A</text>
<use href="#rd-app" x="315" y="32" width="60" height="52"/>
<text class="big" x="345" y="100">앱 B</text>
<rect class="surface" x="12" y="138" width="182" height="62" rx="8"/>
<rect class="surface" x="206" y="138" width="182" height="62" rx="8"/>
<text class="big" x="103" y="156">① A가 읽은 수</text>
<text class="chip" x="103" y="183">1권이니 빌리자</text>
<text class="big" x="297" y="156">② B가 읽은 수</text>
<text class="chip" x="297" y="183">1권이니 빌리자</text>
<text class="chip" x="333" y="225">남은 책 수</text>
<rect class="surface" x="16" y="243" width="368" height="48" rx="8"/>
<text class="chip" x="148" y="267">③ A가 1을 빼요</text>
<text class="big" x="333" y="267">0권</text>
<rect class="highlight" x="16" y="297" width="368" height="48" rx="8"/>
<text class="chip" x="148" y="321">④ B도 1을 빼요</text>
<text class="big" x="333" y="321">−1권</text>
<use href="#rd-stop" x="69" y="358" width="28" height="28"/>
<text class="big" x="218" y="372">한 권을 둘이 빌렸어요</text>
</g>
</svg>
<ol class="steps">
<li>앱은 읽은 값으로 빌릴지 판단해요</li>
<li>그사이 값이 바뀌면 옛 값으로 판단해요</li>
<li>DECR(1 빼기)은 0 아래로 가는 걸 안 막아요</li>
</ol>
<p class="more">DECR처럼 명령 하나는 중간에 남이 안 낀다는 이야기는 <a href="{{ '/2026/11/16/data-types/' | relative_url }}">2편 자료형</a>에서 봐요 · 참고: <a href="https://redis.io/docs/latest/commands/decr/">Redis 공식 문서: DECR</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">파이프라인: 명령을 모아 보내요</h2>

<section class="slide">
<h3>파이프라인은 답을 안 기다리고 모아 보내요</h3>
<svg class="dg" viewBox="0 0 400 490" role="img" aria-label="위아래 비교 그림. 둘 다 앱이 공용 책상 Redis에 명령 3개를 보낸다. 위 하나씩 보내기는 답을 받은 뒤에야 다음 명령을 보내 세 번 왕복한다. 아래 파이프라인은 1 앱이 명령 3개를 답을 기다리지 않고 이어 보내고 2 Redis가 답을 메모리에 모으며 3 앱이 답 3개를 차례대로 받아 왕복이 한 번이다. 그림은 설명용 예시다">
<defs><marker id="tx3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="482" rx="12"/>
<text class="label center" x="200" y="24">하나씩 보내면 왕복 3번</text>
<text class="chip" x="200" y="51">명령 1</text>
<text class="chip" x="200" y="83">답 1</text>
<text class="chip" x="200" y="115">명령 2</text>
<text class="chip" x="200" y="147">답 2</text>
<text class="chip" x="200" y="179">명령 3</text>
<text class="chip" x="200" y="211">답 3</text>
<path class="rule" d="M12,252 L388,252"/>
<text class="label center" x="200" y="279">파이프라인으로 보내면 왕복 1번</text>
<text class="chip" x="200" y="307">앞의 답을 기다리지 않아요</text>
<text class="chip" x="200" y="345">명령 1 · 2 · 3</text>
<rect class="highlight" x="98" y="379" width="204" height="36" rx="8"/>
<text class="chip" x="200" y="397">Redis가 답 3개를 임시 보관</text>
<text class="chip" x="200" y="432">답 1 · 2 · 3</text>
<use href="#rd-app" x="18" y="100" width="60" height="52"/>
<text class="big" x="48" y="168">앱</text>
<use href="#rd-server" x="326" y="100" width="52" height="52"/>
<text class="big" x="352" y="168">Redis</text>
<use href="#rd-app" x="18" y="360" width="60" height="52"/>
<text class="big" x="48" y="428">앱</text>
<use href="#rd-server" x="326" y="360" width="52" height="52"/>
<text class="big" x="352" y="428">Redis</text>
<path class="line dash" d="M96,45 L96,235 M304,45 L304,235 M96,340 L96,458 M304,340 L304,458"/>
<path class="line" d="M98,66 L302,66" marker-end="url(#tx3)"/>
<path class="line" d="M302,98 L98,98" marker-end="url(#tx3)"/>
<path class="line" d="M98,130 L302,130" marker-end="url(#tx3)"/>
<path class="line" d="M302,162 L98,162" marker-end="url(#tx3)"/>
<path class="line" d="M98,194 L302,194" marker-end="url(#tx3)"/>
<path class="line" d="M302,226 L98,226" marker-end="url(#tx3)"/>
<circle class="packet" r="5"><animateMotion dur="4.8s" repeatCount="indefinite" path="M98,66 L302,66 M302,98 L98,98 M98,130 L302,130 M302,162 L98,162 M98,194 L302,194 M302,226 L98,226"/></circle>
<path class="line" d="M98,362 L302,362" marker-end="url(#tx3)"/>
<path class="line" d="M302,448 L98,448" marker-end="url(#tx3)"/>
<circle class="packet" r="5"><animateMotion dur="4.8s" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;0.5;0.5;1;1" keyTimes="0;0.0;0.1667;0.2917;0.4583;1" path="M98,362 L302,362 M302,448 L98,448"/><animate attributeName="opacity" calcMode="discrete" dur="4.8s" repeatCount="indefinite" values="1;0;1;0" keyTimes="0;0.1667;0.2917;0.4583"/></circle>
<circle class="packet" r="5"><animateMotion dur="4.8s" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;0.5;0.5;1;1" keyTimes="0;0.0312;0.1979;0.3229;0.4896;1" path="M98,362 L302,362 M302,448 L98,448"/><animate attributeName="opacity" calcMode="discrete" dur="4.8s" repeatCount="indefinite" values="0;1;0;1;0" keyTimes="0;0.0312;0.1979;0.3229;0.4896"/></circle>
<circle class="packet" r="5"><animateMotion dur="4.8s" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;0.5;0.5;1;1" keyTimes="0;0.0625;0.2292;0.3542;0.5208;1" path="M98,362 L302,362 M302,448 L98,448"/><animate attributeName="opacity" calcMode="discrete" dur="4.8s" repeatCount="indefinite" values="0;1;0;1;0" keyTimes="0;0.0625;0.2292;0.3542;0.5208"/></circle>
</g>
</svg>
<ol class="steps">
<li>파이프라인은 왕복 대기를 줄여요</li>
<li>앞의 답을 보고 다음 명령을 정하진 못해요</li>
<li>답이 Redis 메모리에 쌓이니 많으면 나눠 보내요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/using-commands/pipelining/">Redis 공식 문서: 파이프라이닝</a></p>
</section>

<section class="slide">
<h3>파이프라인 중간에도 남의 명령이 껴요</h3>
<svg class="dg" viewBox="0 0 400 462" role="img" aria-label="앱 A는 책 1번의 재고에서 1을 빼는 명령과 명단에 kim을 적는 명령을 파이프라인으로 보낸다. Redis가 2권에서 1권을 빼고 이름을 적기 전에 앱 B가 읽으면 1권과 명단 없음을 본다. 실행 순서와 수치는 예시다.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="454" rx="12"/>
<use href="#rd-book" x="18" y="12" width="56" height="72"/>
<use href="#rd-card" x="86" y="12" width="144" height="72"/>
<use href="#rd-card" x="238" y="12" width="144" height="72"/>
<text class="chip" x="158" y="39">남은 책 수</text>
<text class="big" x="158" y="65">2권</text>
<text class="chip" x="310" y="39">대출 명단</text>
<text class="big" x="310" y="65">없음</text>
<text class="chip" x="46" y="102">책 1번</text>
<use href="#rd-desk" x="43" y="84" width="144" height="44" transform="scale(2 1)"/>
<text class="label center" x="200" y="148">앱 A가 두 명령을 한 번에 보내요</text>
<text class="chip" x="200" y="172">1 빼기와 kim 적기</text>
<text class="chip" x="96" y="198">실행 순서</text>
<text class="chip" x="239" y="198">남은 책 수</text>
<text class="chip" x="335" y="198">대출 명단</text>
<rect class="surface" x="12" y="216" width="376" height="48" rx="8"/>
<text class="chip" x="96" y="240">① A가 1을 빼요</text>
<text class="big" x="239" y="240">1권</text>
<text class="big" x="335" y="240">없음</text>
<rect class="highlight" x="12" y="270" width="376" height="48" rx="8"/>
<text class="chip" x="96" y="294">② B가 읽어요</text>
<text class="big" x="239" y="294">1권</text>
<text class="big" x="335" y="294">없음</text>
<rect class="surface" x="12" y="324" width="376" height="48" rx="8"/>
<text class="chip" x="96" y="348">③ A가 kim을 적어요</text>
<text class="big" x="239" y="348">1권</text>
<text class="big" x="335" y="348">kim</text>
<use href="#rd-app" x="24" y="388" width="60" height="52"/>
<text class="big" x="242" y="414">앱 B가 본 기록　1권 · 명단 없음</text>
</g>
</svg>
<ol class="steps">
<li>모아 보낼 뿐 이어 실행을 약속하진 않아요</li>
<li>Redis는 A의 명령 사이에 B를 처리할 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/programmability/eval-intro/#evalsha-in-the-context-of-pipelining">Redis 공식 문서: 파이프라인과 끼어드는 명령</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">트랜잭션: 쌓아 두고 이어 실행해요</h2>

<section class="slide">
<h3>트랜잭션은 명령을 쌓아 이어 실행해요</h3>
<svg class="dg" viewBox="0 0 400 498" role="img" aria-label="책 1번은 두 권이고 대출 명단은 없다. A가 MULTI 뒤에 1 빼기와 kim 적기를 맡긴다. B가 지금 읽으면 2권과 명단 없음을 본다. A가 EXEC를 보내면 Redis가 두 명령을 이어 실행한다. 기다리던 B는 1권과 kim을 본다. EXEC 전에 A의 연결이 끊기면 실행하지 않는다. 수치는 예시다.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="490" rx="12"/>
<use href="#rd-book" x="18" y="12" width="56" height="72"/>
<use href="#rd-card" x="86" y="12" width="144" height="72"/>
<use href="#rd-card" x="238" y="12" width="144" height="72"/>
<text class="chip" x="158" y="39">남은 책 수</text>
<text class="big" x="158" y="65">2권</text>
<text class="chip" x="310" y="39">대출 명단</text>
<text class="big" x="310" y="65">없음</text>
<text class="chip" x="46" y="102">책 1번</text>
<use href="#rd-desk" x="43" y="84" width="144" height="44" transform="scale(2 1)"/>
<text class="label center" x="200" y="150">MULTI로 A가 두 명령을 맡겨요</text>
<text class="chip" x="200" y="176">B가 지금 읽으면 2권 · 명단 없음</text>
<path class="rule" d="M12,200 L388,200"/>
<text class="label center" x="200" y="222">EXEC로 두 명령을 이어 실행해요</text>
<text class="chip" x="96" y="250">실행 순서</text>
<text class="chip" x="239" y="250">남은 책 수</text>
<text class="chip" x="335" y="250">대출 명단</text>
<rect class="surface" x="12" y="268" width="376" height="102" rx="8"/>
<text class="chip" x="96" y="292">① A가 1을 빼요</text>
<text class="big" x="239" y="292">1권</text>
<text class="big" x="335" y="292">없음</text>
<text class="chip" x="96" y="346">② A가 kim을 적어요</text>
<text class="big" x="239" y="346">1권</text>
<text class="big" x="335" y="346">kim</text>
<rect class="highlight" x="12" y="376" width="376" height="48" rx="8"/>
<text class="chip" x="96" y="400">③ 기다린 B가 읽어요</text>
<text class="big" x="239" y="400">1권</text>
<text class="big" x="335" y="400">kim</text>
<text class="chip" x="200" y="462">EXEC 전에 A의 연결이 끊기면 실행하지 않아요</text>
</g>
</svg>
<ol class="steps">
<li>MULTI부터 EXEC까지가 Redis 트랜잭션이에요</li>
<li>MULTI는 명령을 쌓을 뿐 조건은 안 따져요</li>
<li>B는 실행 전이나 모두 실행한 뒤만 봐요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/using-commands/transactions/">Redis 공식 문서: 트랜잭션</a></p>
</section>

<section class="slide">
<h3>오류가 난 때에 따라 결과가 달라요</h3>
<svg class="dg" viewBox="0 0 400 422" role="img" aria-label="위아래 비교 그림. 처음에 1번 값은 0, 2번 값은 글자 abc, 3번 값은 0이다. 둘 다 MULTI 뒤에 1번, 2번, 3번에 1을 더하는 INCR 명령을 보낸다. 위는 2번 명령에 대상을 빠뜨려 적을 때 거절된다. EXEC가 전체를 거절해 값은 0, abc, 0 그대로다. 아래는 세 명령 모두 모양이 맞아 적힌다. 실행하면 글자에는 1을 더할 수 없어 2번만 실패하고 1번과 뒤의 3번은 성공해 값은 1, abc, 1이 된다. 값은 설명용 예시다">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="414" rx="12"/>
<text class="label center" x="200" y="23">MULTI 뒤에 1씩 더하기 · INCR</text>
<rect class="surface" x="20" y="45" width="112" height="57" rx="8"/>
<text class="chip" x="76" y="62">1번</text>
<text class="big" x="76" y="86">0</text>
<rect class="surface" x="144" y="45" width="112" height="57" rx="8"/>
<text class="chip" x="200" y="62">2번</text>
<text class="big" x="200" y="86">abc</text>
<rect class="surface" x="268" y="45" width="112" height="57" rx="8"/>
<text class="chip" x="324" y="62">3번</text>
<text class="big" x="324" y="86">0</text>
<text class="label center" x="200" y="130">명령을 쌓을 때 2번의 대상을 빠뜨리면</text>
<text class="chip" x="200" y="156">EXEC가 세 명령을 모두 거절해요</text>
<rect class="surface" x="20" y="180" width="112" height="57" rx="8"/>
<text class="chip" x="76" y="197">1번</text>
<text class="big" x="76" y="221">0</text>
<rect class="surface" x="144" y="180" width="112" height="57" rx="8"/>
<text class="chip" x="200" y="197">2번</text>
<text class="big" x="200" y="221">abc</text>
<rect class="surface" x="268" y="180" width="112" height="57" rx="8"/>
<text class="chip" x="324" y="197">3번</text>
<text class="big" x="324" y="221">0</text>
<path class="rule" d="M12,258 L388,258"/>
<text class="label center" x="200" y="282">세 명령을 다 쌓고 실행할 때는</text>
<text class="chip" x="200" y="308">글자 abc에 1을 더하는 2번만 실패해요</text>
<rect class="highlight" x="20" y="332" width="112" height="57" rx="8"/>
<text class="chip" x="76" y="349">1번</text>
<text class="big" x="76" y="373">1</text>
<rect class="surface" x="144" y="332" width="112" height="57" rx="8"/>
<text class="chip" x="200" y="349">2번</text>
<text class="big" x="200" y="373">abc</text>
<rect class="highlight" x="268" y="332" width="112" height="57" rx="8"/>
<text class="chip" x="324" y="349">3번</text>
<text class="big" x="324" y="373">1</text>
</g>
</svg>
<ol class="steps">
<li>쌓다 거절된 명령이 있으면 모두 실행 안 해요</li>
<li>실행 중 실패해도 바꾼 값은 안 되돌려요(롤백 없음)</li>
<li>앱은 EXEC 답에서 결과를 하나씩 확인해요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/using-commands/transactions/#errors-inside-a-transaction">Redis 공식 문서: 트랜잭션 속 오류(전체 거절은 2.6.5부터)</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>WATCH한 값이 바뀌면 EXEC가 취소돼요</h3>
<svg class="dg" viewBox="0 0 400 498" role="img" aria-label="책 1번이 한 권 남았다. A가 남은 수를 WATCH로 감시하고 1권을 읽는다. B가 먼저 빌려 0권이 된다. A는 MULTI 뒤에 1 빼기를 맡기지만 감시한 값이 바뀌어 EXEC가 취소된다. A가 빈 답 nil을 받으면 감시도 끝난다. 0권이 그대로 남는다. B는 제한을 받지 않고 A에게 변경 알림도 가지 않는다. 수치는 예시다.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="490" rx="12"/>
<use href="#rd-book" x="142.5" y="14" width="49" height="63"/>
<text class="big" x="246" y="36">책 1번</text>
<text class="chip" x="246" y="62">마지막 1권</text>
<use href="#rd-desk" x="128" y="77" width="144" height="44"/>
<rect class="surface" x="16" y="138" width="368" height="48" rx="8"/>
<text class="chip" x="148" y="162">① A가 남은 수를 WATCH해요</text>
<text class="big" x="333" y="162">1권</text>
<rect class="surface" x="16" y="192" width="368" height="48" rx="8"/>
<text class="chip" x="148" y="216">② A가 1권을 읽고 빌리기로 해요</text>
<text class="big" x="333" y="216">1권</text>
<rect class="highlight" x="16" y="246" width="368" height="48" rx="8"/>
<text class="chip" x="148" y="270">③ B가 먼저 한 권을 빌려요</text>
<text class="big" x="333" y="270">0권</text>
<rect class="surface" x="16" y="300" width="368" height="48" rx="8"/>
<text class="chip" x="148" y="324">④ A가 MULTI로 1 빼기를 맡겨요</text>
<text class="big" x="333" y="324">0권</text>
<rect class="highlight" x="16" y="354" width="368" height="48" rx="8"/>
<text class="chip" x="148" y="378">⑤ A의 EXEC가 취소돼요</text>
<text class="big" x="333" y="378">0권</text>
<use href="#rd-stop" x="50" y="420" width="32" height="32"/>
<text class="big" x="226" y="436">A가 받은 빈 답 nil · 감시 끝</text>
<text class="chip" x="200" y="473">B는 빌릴 수 있고 A에게 변경 알림은 안 가요</text>
</g>
</svg>
<ol class="steps">
<li>MULTI 안의 읽기는 답이 늦어 그 전에 읽어요</li>
<li>WATCH는 B를 안 막고 A의 실행을 취소해요</li>
<li>취소되면 앱이 다시 WATCH하고 재고를 읽어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/using-commands/transactions/#watch-explained">Redis 공식 문서: WATCH</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 7편의 분산 락과는 뭐가 달라요?</summary>
<p>A. 분산 락은 일을 시작하기 전에 팻말(키)을 놓고, 못 놓은 앱은 일하지 않게 코드를 짜는 약속이에요. WATCH는 다른 앱을 막지 않고, 감시한 값이 바뀌었으면 내 EXEC를 취소해요. 팻말을 놓는 방법은 <a href="{{ '/2026/11/30/redis-distributed-lock/' | relative_url }}">7편 분산 락</a>에 있어요.</p>
</details>
<details class="author-question">
<summary>초보 독자 Q. 다른 앱이 값을 안 고쳐도 취소될 수 있나요?</summary>
<p>A. 감시한 키가 만료되거나 Redis가 메모리를 비우려고 감시한 키를 지워도(퇴출) 취소돼요. 만료는 Redis 6.0.9 전에는 취소 이유가 되지 않았어요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">Lua: 판단까지 Redis에 맡겨요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>Lua 스크립트는 Redis 안에서 도는 코드예요</h3>
<svg class="dg" viewBox="0 0 400 512" role="img" aria-label="앱 A가 Lua 언어로 쓴 코드를 EVAL 명령으로 Redis에 보내고 Redis가 1 또는 0을 답하는 그림. EVAL은 코드를 보내 돌리는 명령이다. KEYS로는 이 코드가 쓸 키 목록인 남은 수와 대출 명단을, ARGV로는 그 밖의 값인 빌리는 사람 kim을 넘긴다. Redis 안에서 코드는 1 남은 수를 읽고 명단 키가 없거나 셋인지 확인한다. 2 남은 수가 1권 이상이고 명단이 괜찮은지 판단한다. 3 맞으면 1을 빼고 명단에 kim을 적은 뒤 1을 답하고 아니면 아무것도 고치지 않고 0을 답한다. 값은 설명용 예시다. 마지막 한 권을 빌리면 0권이 남고 답은 1이다. 이미 0권이면 0권 그대로이고 답은 0이다. 이 예시에서는 명단이 셋이 아닌 경우에도 0을 답한다.">
<defs><marker id="tx8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="504" rx="12"/>
<use href="#rd-app" x="18" y="14" width="60" height="52"/>
<text class="big" x="48" y="82">앱 A</text>
<use href="#rd-server" x="326" y="14" width="52" height="52"/>
<text class="big" x="352" y="82">Redis</text>
<text class="chip" x="200" y="23">EVAL로 Lua 코드를 보내요</text>
<path class="line" d="M91,39 L309,39" marker-end="url(#tx8)"/>
<text class="chip" x="200" y="65">답 1 또는 0</text>
<path class="line" d="M309,81 L91,81" marker-end="url(#tx8)"/>
<rect class="surface" x="16" y="105" width="368" height="68" rx="8"/>
<text class="chip" x="200" y="126">KEYS(키 목록)　책 1번의 남은 수와 대출 명단</text>
<text class="chip" x="200" y="151">ARGV　빌리는 사람 kim</text>
<text class="label center" x="200" y="202">Redis가 대출 조건을 확인해요</text>
<text class="chip" x="200" y="229">남은 수가 1권 이상인가요?</text>
<text class="chip" x="200" y="254">명단 키가 없거나 셋인가요?</text>
<text class="chip" x="80" y="294">판정</text>
<text class="chip" x="216" y="294">남은 책 수</text>
<text class="chip" x="333" y="294">앱에 보낸 답</text>
<rect class="highlight" x="12" y="312" width="376" height="56" rx="8"/>
<text class="big" x="80" y="329">둘 다 맞음</text>
<text class="chip" x="80" y="353">kim 추가</text>
<text class="big" x="216" y="340">1권 → 0권</text>
<text class="big" x="333" y="340">1</text>
<rect class="surface" x="12" y="376" width="376" height="56" rx="8"/>
<text class="big" x="80" y="393">재고 없음</text>
<text class="chip" x="80" y="417">변경 없음</text>
<text class="big" x="216" y="404">0권 그대로</text>
<text class="big" x="333" y="404">0</text>
<rect class="surface" x="12" y="440" width="376" height="56" rx="8"/>
<text class="big" x="80" y="457">명단이 문자열</text>
<text class="chip" x="80" y="481">변경 없음</text>
<text class="big" x="216" y="468">1권 그대로</text>
<text class="big" x="333" y="468">0</text>
</g>
</svg>
<ol class="steps">
<li>앱은 Lua라는 언어로 쓴 코드를 보내요</li>
<li>이 코드가 읽기와 판단과 고치기를 해요</li>
<li>스크립트가 도는 동안 남의 명령은 못 껴요</li>
</ol>
<p class="more">값이 맞을 때만 지우는 스크립트 이야기는 <a href="{{ '/2026/11/30/redis-distributed-lock/' | relative_url }}">7편 분산 락</a>에서 봤어요 · 참고: <a href="https://redis.io/docs/latest/develop/programmability/eval-intro/">Redis 공식 문서: Lua 스크립트</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. KEYS는 8편의 KEYS 명령인가요?</summary>
<p>A. 이름만 같아요. 8편의 KEYS는 패턴에 맞는 키를 찾는 명령이고, 여기의 KEYS는 앱이 넘긴 이 스크립트가 쓸 키 목록이에요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>Lua도 실패 전에 고친 값은 남아요</h3>
<svg class="dg" viewBox="0 0 400 650" role="img" aria-label="위아래 순서 그림. 처음에 1번 값은 0, 2번 값은 글자 abc, 3번 값은 0이다. 둘 다 1번, 2번, 3번에 차례로 1을 더한다. 위 MULTI와 EXEC는 앱이 EXEC를 보내면 Redis가 1번은 성공, 2번은 글자라서 실패하고 3번도 계속 실행해 성공한다. 앱은 성공, 실패, 성공을 답으로 받고 값은 1, abc, 1이 된다. 아래 Lua 스크립트는 앱이 EVAL을 보내면 코드가 Redis 명령을 부르는 redis.call로 차례로 실행한다. 1번은 성공하고 2번에서 오류가 나 멈춰 3번은 실행하지 않는다. 앱은 오류를 답으로 받고 값은 1, abc, 0이 된다. 양쪽 모두 성공한 1번은 되돌리지 않는다. 값은 설명용 예시다">
<defs><marker id="tx9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="642" rx="12"/>
<text class="label center" x="200" y="22">0 · abc · 0에 차례로 1을 더해요</text>
<text class="label center" x="200" y="59">MULTI · EXEC</text>
<use href="#rd-app" x="20" y="79" width="60" height="52"/>
<text class="big" x="50" y="147">앱</text>
<use href="#rd-server" x="324" y="79" width="52" height="52"/>
<text class="big" x="350" y="147">Redis</text>
<path class="line dash" d="M50,164 L50,313"/>
<path class="line dash" d="M350,164 L350,313"/>
<text class="chip" x="200" y="160">EXEC</text>
<path class="line" d="M54,177 L346,177" marker-end="url(#tx9)"/>
<rect class="highlight" x="63" y="192" width="86" height="77" rx="8"/>
<text class="chip" x="106" y="208">1번</text>
<text class="big" x="106" y="231">1</text>
<text class="chip" x="106" y="254">성공</text>
<rect class="surface" x="157" y="192" width="86" height="77" rx="8"/>
<text class="chip" x="200" y="208">2번</text>
<text class="big" x="200" y="231">abc</text>
<text class="chip" x="200" y="254">오류</text>
<rect class="highlight" x="251" y="192" width="86" height="77" rx="8"/>
<text class="chip" x="294" y="208">3번</text>
<text class="big" x="294" y="231">1</text>
<text class="chip" x="294" y="254">성공</text>
<text class="chip" x="200" y="289">앱이 성공 · 오류 · 성공을 받아요</text>
<path class="line" d="M346,305 L54,305" marker-end="url(#tx9)"/>
<path class="rule" d="M12,337 L388,337"/>
<text class="label center" x="200" y="365">Lua · redis.call로 명령 실행</text>
<use href="#rd-app" x="20" y="385" width="60" height="52"/>
<text class="big" x="50" y="453">앱</text>
<use href="#rd-server" x="324" y="385" width="52" height="52"/>
<text class="big" x="350" y="453">Redis</text>
<path class="line dash" d="M50,470 L50,619"/>
<path class="line dash" d="M350,470 L350,619"/>
<text class="chip" x="200" y="466">EVAL</text>
<path class="line" d="M54,483 L346,483" marker-end="url(#tx9)"/>
<rect class="highlight" x="63" y="498" width="86" height="77" rx="8"/>
<text class="chip" x="106" y="514">1번</text>
<text class="big" x="106" y="537">1</text>
<text class="chip" x="106" y="560">성공</text>
<rect class="surface" x="157" y="498" width="86" height="77" rx="8"/>
<text class="chip" x="200" y="514">2번</text>
<text class="big" x="200" y="537">abc</text>
<text class="chip" x="200" y="560">오류</text>
<rect class="surface" x="251" y="498" width="86" height="77" rx="8"/>
<text class="chip" x="294" y="514">3번</text>
<text class="big" x="294" y="537">0</text>
<text class="chip" x="294" y="560">실행 안 함</text>
<text class="chip" x="200" y="595">앱이 오류를 받아요</text>
<path class="line" d="M346,611 L54,611" marker-end="url(#tx9)"/>
</g>
</svg>
<ol class="steps">
<li>EXEC 실행 중 오류가 나도 뒤 명령은 실행돼요</li>
<li>Lua는 명령 부르기(redis.call)가 실패하면 멈춰요</li>
<li>개발자는 고치기 전에 값을 확인하는 코드를 써요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/programmability/lua-api/#redis.call">Redis 공식 문서: redis.call</a> · <a href="https://redis.io/blog/geographic-failover-for-net-with-seredis/">스크립트는 쓰고 나서 실패할 수 있음(영문)</a> · <a href="https://redis.io/blog/you-dont-need-transaction-rollbacks-in-redis/">롤백이 없는 이유(영문)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>읽고 판단해 고칠 땐 대개 Lua를 써요</h3>
<svg class="dg" viewBox="0 0 400 540" role="img" aria-label="네 가지를 위아래로 비교한 그림. 파이프라인은 서로 상관없는 명령을 많이 보낼 때 쓰며 남의 명령이 낄 수 있다. MULTI와 EXEC는 판단 없이 정한 명령을 함께 실행할 때 쓰며 실행 중에는 남의 명령이 못 낀다. Lua 스크립트는 읽고 판단해 고칠 때 대개 고르며 도는 동안 남의 명령이 못 낀다. WATCH와 MULTI는 값이 드물게 바뀌고 판단 코드를 Redis로 옮기기 어려울 때 고르며 감시한 값이 바뀌면 취소된다">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="532" rx="12"/>
<text class="label center" x="200" y="26">왕복 대기를 줄일 때</text>
<use href="#rd-app" x="176" y="49" width="48" height="48"/>
<text class="big" x="200" y="119">파이프라인</text>
<text class="chip" x="200" y="150">서로 독립적인 명령을</text>
<text class="chip" x="200" y="174">많이 보낼 때</text>
<rect class="highlight" x="114" y="194" width="172" height="38" rx="8"/>
<text class="big" x="200" y="213">남이 낄 수 있어요</text>
<path class="rule" d="M12,250 L388,250"/>
<text class="label center" x="200" y="275">실행 중 다른 요청을 막을 때</text>
<use href="#rd-card" x="40" y="298" width="64" height="48"/>
<text class="big" x="72" y="366">MULTI/EXEC</text>
<text class="chip" x="72" y="392">정해 둔 명령을</text>
<text class="chip" x="72" y="416">이어 실행</text>
<text class="big" x="72" y="448">중간 개입 차단</text>
<use href="#rd-server" x="168" y="298" width="64" height="48"/>
<text class="big" x="200" y="366">Lua</text>
<text class="chip" x="200" y="392">읽고 판단해서</text>
<text class="chip" x="200" y="416">고칠 때 선택</text>
<text class="big" x="200" y="448">중간 개입 차단</text>
<use href="#rd-clock" x="296" y="298" width="64" height="48"/>
<text class="big" x="328" y="366">WATCH+MULTI</text>
<text class="chip" x="328" y="392">앱이 판단한</text>
<text class="chip" x="328" y="416">뒤에 실행</text>
<text class="big" x="328" y="448">변경 시 취소</text>
<text class="chip" x="200" y="488">값이 드물게 바뀌고 판단을 Redis로 옮기기</text>
<text class="chip" x="200" y="513">어려울 때 WATCH를 써요</text>
</g>
</svg>
<ol class="steps">
<li>명령 하나로 되면 묶지 않아도 돼요</li>
<li>WATCH는 값이 자주 바뀌면 다시 할 일이 늘어요</li>
<li>파이프라인에 MULTI/EXEC를 담아 보낼 수도 있어요</li>
</ol>
<p class="more">Cluster에서는 함께 묶는 키가 같은 서랍(해시 슬롯)에 있어야 해요. 방법은 <a href="{{ '/2026/11/29/redis-cluster/' | relative_url }}">5편 Cluster</a>에서 봐요 · 참고: <a href="https://redis.io/blog/you-dont-need-transaction-rollbacks-in-redis/">Redis 블로그: WATCH와 Lua 고르기(영문)</a> · <a href="https://redis.io/docs/latest/develop/clients/redis-py/transpipe/#execute-a-transaction">redis-py의 파이프라인과 트랜잭션(영문)</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>긴 스크립트는 다른 앱의 요청을 막아요</h3>
<svg class="dg" viewBox="0 0 400 560" role="img" aria-label="순서 그림. 1 앱 A가 긴 Lua 스크립트를 보내고 Redis에서 계속 돈다. 2 앱 B가 읽기를 요청하지만 기다린다. 3 스크립트가 기본값 5초를 넘기면 Redis는 그때부터 다른 앱의 일반 명령에 BUSY 오류로 답하기 시작한다. 4 앱 B는 지금 바빠서 못 한다는 BUSY 오류를 받는다. 5 5초를 넘긴 뒤 운영자가 다른 연결에서 스크립트를 멈추는 SCRIPT KILL 명령을 보낼 수 있다. 스크립트가 값을 고치기 전이면 멈추고 값을 고친 뒤면 이 명령으로 못 멈춘다. 값을 고친 뒤 강제로 멈추려면 SHUTDOWN NOSAVE로 서버를 꺼야 한다. 저장하지 않고 끄므로 디스크에 못 남긴 변경은 잃을 수 있다">
<defs><marker id="tx12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="552" rx="12"/>
<use href="#rd-app" x="18" y="12" width="60" height="52"/>
<text class="big" x="48" y="80">앱 A</text>
<use href="#rd-server" x="174" y="12" width="52" height="52"/>
<text class="big" x="200" y="80">Redis</text>
<use href="#rd-app" x="322" y="12" width="60" height="52"/>
<text class="big" x="352" y="80">앱 B</text>
<text class="chip" x="124" y="108">① 긴 Lua 실행</text>
<path class="line" d="M48,125 L196,125" marker-end="url(#tx12)"/>
<text class="chip" x="276" y="154">② B가 읽기 요청</text>
<path class="line" d="M352,171 L204,171" marker-end="url(#tx12)"/>
<rect class="highlight" x="12" y="190" width="376" height="64" rx="8"/>
<use href="#rd-clock" x="28" y="200" width="44" height="44"/>
<text class="big" x="230" y="211">스크립트가 5초(기본값)를 넘겨요</text>
<text class="chip" x="230" y="236">실행은 계속되고 일반 명령은 BUSY</text>
<text class="chip" x="276" y="276">③ B가 받은 오류</text>
<path class="line" d="M204,293 L352,293" marker-end="url(#tx12)"/>
<text class="big" x="276" y="314">BUSY</text>
<path class="rule" d="M12,336 L388,336"/>
<text class="label center" x="200" y="360">운영자가 5초 초과 후 다른 연결로 SCRIPT KILL</text>
<rect class="surface" x="12" y="384" width="183" height="68" rx="8"/>
<text class="chip" x="103" y="406">값을 고치기 전</text>
<text class="big" x="103" y="431">스크립트 중단</text>
<rect class="surface" x="205" y="384" width="183" height="68" rx="8"/>
<text class="chip" x="296" y="406">값을 고친 뒤</text>
<text class="big" x="296" y="431">중단 불가</text>
<text class="chip" x="200" y="481">값을 고친 뒤 강제로 멈추려면 운영자가</text>
<text class="big" x="200" y="507">SHUTDOWN NOSAVE로 서버를 꺼요</text>
<text class="chip" x="200" y="534">저장하지 않아 디스크에 못 남긴 변경은 잃을 수 있어요</text>
</g>
</svg>
<ol class="steps">
<li>개발자는 스크립트가 짧게 끝나게 짜요</li>
<li>Redis는 긴 스크립트를 스스로 끄지 않아요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/programmability/#maximum-execution-time">Redis 공식 문서: 최대 실행 시간</a> · <a href="https://redis.io/docs/latest/commands/script-kill/">SCRIPT KILL</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 5초는 바꿀 수 있나요?</summary>
<p>A. busy-reply-threshold는 스크립트가 얼마나 오래 돌면 BUSY로 답하기 시작할지 정하는 설정이에요. 기본값은 5초이고 밀리초 단위로 바꿀 수 있어요.</p>
</details>
</aside>
</div>
</div>

</div>
