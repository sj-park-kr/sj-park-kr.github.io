---
layout: post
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
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-desk=lamp-desk -->
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-desk" viewBox="0 0 24 24"><path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/><path d="m14.207 4.793-3.414 3.414"/><path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/></symbol>
<symbol id="i-send" viewBox="0 0 24 24"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></symbol>
<symbol id="i-layers" viewBox="0 0 24 24"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/></symbol>
<symbol id="i-file-code" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 12.5 8 15l2 2.5"/><path d="m14 12.5 2 2.5-2 2.5"/></symbol>
<symbol id="i-eye" viewBox="0 0 24 24"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 명령 사이에 틈이 있어요</h2>

<section class="slide">
<h3>두 명령 사이에 다른 요청이 낄 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 566" role="img" aria-label="책 1번 대출 예시의 순서 그림. 공용 책상 Redis에는 이름표(키)로 값을 담는다. 남은 책 수는 2권이다. 대출 명단은 중복 없는 모음인 셋(set)에 담는데 아직 아무도 적지 않아 명단 키가 없다. 1 앱 A가 남은 책 수를 1 빼서 2에서 1이 된다. 2 앱 B가 남은 수와 대출 명단을 읽는다. 3 책상이 앱 B에게 1권이고 명단은 없다고 답한다. 4 앱 A가 그제야 대출 명단에 이름을 적는다. 수치는 설명용 예시다">
<defs><marker id="tx1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="556" rx="12"/>
<text class="label center" x="200" y="24">책 1번 대출 예시</text>
<rect class="new" x="14" y="42" width="180" height="64" rx="8"/>
<text class="chip" x="104" y="56">이름표(키): 남은 책 수</text>
<text class="chip" x="104" y="75">처음에는 2권</text>
<rect class="new" x="206" y="42" width="180" height="64" rx="8"/>
<text class="chip" x="296" y="56">이름표(키): 대출 명단</text>
<text class="chip" x="296" y="75">셋(set, 중복 없는 모음)</text>
<text class="chip" x="296" y="94">아직 없음</text>
<path class="line dash" d="M48,208 L48,518"/>
<path class="line dash" d="M200,208 L200,518"/>
<path class="line dash" d="M352,208 L352,518"/>
<circle class="box" cx="48" cy="138" r="22"/><use class="ic" href="#i-user" x="33" y="123" width="30" height="30"/>
<circle class="kafka" cx="200" cy="138" r="22"/><use class="ic" href="#i-desk" x="185" y="123" width="30" height="30"/>
<circle class="box" cx="352" cy="138" r="22"/><use class="ic" href="#i-user" x="337" y="123" width="30" height="30"/>
<text class="big" x="48" y="178">앱 A</text><text class="big" x="200" y="178">공용 책상</text><text class="big" x="352" y="178">앱 B</text>
<text class="small" x="200" y="198">Redis</text>
<text class="chip" x="124" y="232">① A가 남은 책 수를</text>
<text class="chip" x="124" y="250">1 빼요</text>
<path class="line" d="M52,266 L196,266" marker-end="url(#tx1)"/>
<text class="small" x="124" y="288">남은 책 수 2 → 1</text>
<text class="chip" x="276" y="318">② B가 남은 수와</text>
<text class="chip" x="276" y="336">대출 명단을 읽어요</text>
<path class="line" d="M348,352 L204,352" marker-end="url(#tx1)"/>
<text class="chip" x="276" y="388">③ 책상이 B에게 답해요</text>
<text class="chip" x="276" y="406">1권 · 명단 없음</text>
<path class="line" d="M204,422 L348,422" marker-end="url(#tx1)"/>
<text class="chip" x="124" y="458">④ A가 대출 명단에</text>
<text class="chip" x="124" y="476">이름을 적어요</text>
<path class="line" d="M52,492 L196,492" marker-end="url(#tx1)"/>
<text class="alert" x="200" y="542">B는 반만 끝난 대출을 봤어요</text>
</svg>
<ol class="steps">
<li>대출은 수 빼기와 이름 적기 두 명령이에요</li>
<li>따로 보내면 사이에 남의 명령이 낄 수 있어요</li>
</ol>
</section>

<section class="slide">
<h3>읽고 나서 빌리면 한 권을 둘이 빌려요</h3>
<svg class="dg" viewBox="0 0 400 640" role="img" aria-label="새 상황의 순서 그림. 책 1번의 남은 수는 1권이다. 1 앱 A가 남은 수를 읽어 1권이라는 답을 받는다. 2 앱 B도 읽어 1권이라는 답을 받는다. 3 앱 A가 남았다고 판단해 빌리기로 한다. 4 앱 B도 남았다고 판단해 빌리기로 한다. 5 앱 A가 1을 빼서 남은 수가 1에서 0이 된다. 6 앱 B도 1을 빼서 남은 수가 0에서 -1이 된다. 수치는 설명용 예시다">
<defs><marker id="tx2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="630" rx="12"/>
<text class="label center" x="200" y="26">새 상황: 남은 수 1권</text>
<path class="line dash" d="M48,122 L48,586"/>
<path class="line dash" d="M200,122 L200,586"/>
<path class="line dash" d="M352,122 L352,586"/>
<circle class="box" cx="48" cy="70" r="22"/><use class="ic" href="#i-user" x="33" y="55" width="30" height="30"/>
<circle class="kafka" cx="200" cy="70" r="22"/><use class="ic" href="#i-desk" x="185" y="55" width="30" height="30"/>
<circle class="box" cx="352" cy="70" r="22"/><use class="ic" href="#i-user" x="337" y="55" width="30" height="30"/>
<text class="big" x="48" y="110">앱 A</text><text class="big" x="200" y="110">Redis</text><text class="big" x="352" y="110">앱 B</text>
<text class="chip" x="124" y="142">① A가 남은 수를</text>
<text class="chip" x="124" y="160">읽어요</text>
<path class="line" d="M52,176 L196,176" marker-end="url(#tx2)"/>
<text class="small" x="124" y="196">답: 1권</text>
<path class="line" d="M196,210 L52,210" marker-end="url(#tx2)"/>
<text class="chip" x="276" y="244">② B도 남은 수를</text>
<text class="chip" x="276" y="262">읽어요</text>
<path class="line" d="M348,278 L204,278" marker-end="url(#tx2)"/>
<text class="small" x="276" y="298">답: 1권</text>
<path class="line" d="M204,312 L348,312" marker-end="url(#tx2)"/>
<rect class="kafka" x="10" y="336" width="150" height="48" rx="8"/>
<text class="chip" x="85" y="350">③ A의 판단:</text>
<text class="chip" x="85" y="370">남았으니 빌리자</text>
<rect class="kafka" x="240" y="396" width="150" height="48" rx="8"/>
<text class="chip" x="315" y="410">④ B의 판단:</text>
<text class="chip" x="315" y="430">남았으니 빌리자</text>
<text class="chip" x="124" y="470">⑤ A가 1 빼요</text>
<path class="line" d="M52,486 L196,486" marker-end="url(#tx2)"/>
<text class="small" x="124" y="506">남은 수 1 → 0</text>
<text class="chip" x="276" y="536">⑥ B도 1 빼요</text>
<path class="line" d="M348,552 L204,552" marker-end="url(#tx2)"/>
<text class="small" x="276" y="572">남은 수 0 → -1</text>
<text class="alert" x="200" y="614">한 권인데 둘 다 빌렸어요</text>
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
<circle class="packet" r="5"><animateMotion dur="4.8s" repeatCount="indefinite" path="M98,66 L302,66 M302,98 L98,98 M98,130 L302,130 M302,162 L98,162 M98,194 L302,194 M302,226 L98,226"/></circle>
<circle class="box" cx="60" cy="146" r="28"/><use class="ic" href="#i-user" x="41" y="127" width="38" height="38"/>
<circle class="kafka" cx="340" cy="146" r="28"/><use class="ic" href="#i-desk" x="321" y="127" width="38" height="38"/>
<text class="chip" x="60" y="190">앱</text>
<text class="chip" x="340" y="190">Redis</text>
<rect class="line" x="4" y="274" width="392" height="210" rx="12"/>
<text class="label center" x="200" y="298">파이프라인: 왕복 1번</text>
<text class="small" x="200" y="320">답을 안 기다리고 이어 보내요</text>
<text class="chip" x="200" y="346">명령 1 · 2 · 3</text>
<path class="line" d="M98,362 L302,362" marker-end="url(#tx3)"/>
<rect class="new" x="96" y="378" width="208" height="34" rx="8"/>
<text class="chip" x="200" y="395">Redis가 답을 메모리에 모음</text>
<text class="chip" x="200" y="432">답 1 · 2 · 3</text>
<path class="line" d="M302,448 L98,448" marker-end="url(#tx3)"/>
<circle class="packet" r="5"><animateMotion dur="4.8s" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;0.5;0.5;1;1" keyTimes="0;0.0;0.1667;0.2917;0.4583;1" path="M98,362 L302,362 M302,448 L98,448"/><animate attributeName="opacity" calcMode="discrete" dur="4.8s" repeatCount="indefinite" values="1;0;1;0" keyTimes="0;0.1667;0.2917;0.4583"/></circle>
<circle class="packet" r="5"><animateMotion dur="4.8s" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;0.5;0.5;1;1" keyTimes="0;0.0312;0.1979;0.3229;0.4896;1" path="M98,362 L302,362 M302,448 L98,448"/><animate attributeName="opacity" calcMode="discrete" dur="4.8s" repeatCount="indefinite" values="0;1;0;1;0" keyTimes="0;0.0312;0.1979;0.3229;0.4896"/></circle>
<circle class="packet" r="5"><animateMotion dur="4.8s" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;0.5;0.5;1;1" keyTimes="0;0.0625;0.2292;0.3542;0.5208;1" path="M98,362 L302,362 M302,448 L98,448"/><animate attributeName="opacity" calcMode="discrete" dur="4.8s" repeatCount="indefinite" values="0;1;0;1;0" keyTimes="0;0.0625;0.2292;0.3542;0.5208"/></circle>
<circle class="box" cx="60" cy="402" r="28"/><use class="ic" href="#i-user" x="41" y="383" width="38" height="38"/>
<circle class="kafka" cx="340" cy="402" r="28"/><use class="ic" href="#i-desk" x="321" y="383" width="38" height="38"/>
<text class="chip" x="60" y="466">앱</text>
<text class="chip" x="340" y="466">Redis</text>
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
<svg class="dg" viewBox="0 0 400 442" role="img" aria-label="앱 A는 남은 수 빼기와 이름 적기 두 명령을 한 묶음으로 파이프라인에 담아 보내고 앱 B는 같은 때 남은 수와 명단을 읽는 명령을 보낸다. Redis의 실행 순서 예시는 첫째 A의 남은 수 빼기, 둘째 B의 남은 수와 명단 읽기, 셋째 A의 이름 적기다. B의 읽기가 한 묶음으로 보낸 A의 두 명령 사이에 실행된다">
<defs><marker id="tx4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="434" rx="12"/>
<circle class="box" cx="110" cy="46" r="24"/><use class="ic" href="#i-user" x="94" y="30" width="32" height="32"/>
<circle class="box" cx="305" cy="46" r="24"/><use class="ic" href="#i-user" x="289" y="30" width="32" height="32"/>
<text class="chip" x="110" y="88">앱 A</text>
<text class="chip" x="305" y="88">앱 B</text>
<rect class="line" x="16" y="104" width="188" height="104" rx="10"/>
<text class="chip" x="110" y="122">A가 한 번에 보낸 묶음</text>
<rect class="kafka" x="30" y="136" width="160" height="28" rx="8"/>
<text class="chip" x="110" y="150">남은 수 빼기</text>
<rect class="kafka" x="30" y="170" width="160" height="28" rx="8"/>
<text class="chip" x="110" y="184">이름 적기</text>
<rect class="bad" x="226" y="136" width="158" height="48" rx="8"/>
<text class="chip" x="305" y="150">B의 명령</text>
<text class="chip" x="305" y="170">남은 수·명단 읽기</text>
<path class="line" d="M120,208 L160,242" marker-end="url(#tx4)"/>
<path class="line" d="M300,184 L250,242" marker-end="url(#tx4)"/>
<rect class="line" x="80" y="246" width="240" height="180" rx="10"/>
<text class="label center" x="200" y="268">Redis가 실행한 순서</text>
<rect class="kafka" x="96" y="284" width="208" height="36" rx="8"/>
<text class="chip" x="200" y="302">1  A: 남은 수 빼기</text>
<rect class="bad" x="96" y="330" width="208" height="36" rx="8"/>
<text class="chip" x="200" y="348">2  B: 남은 수·명단 읽기</text>
<rect class="kafka" x="96" y="376" width="208" height="36" rx="8"/>
<text class="chip" x="200" y="394">3  A: 이름 적기</text>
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
<svg class="dg" viewBox="0 0 400 600" role="img" aria-label="트랜잭션의 세 단계 그림. 트랜잭션은 명령을 쌓았다가 이어 실행하는 묶음이다. 처음에 1번 값과 2번 값은 모두 0이다. 1 모으기. 앱 A가 MULTI를 보낸 뒤 1번을 1로, 2번을 1로 바꾸는 명령을 맡겨 둔다. 값은 아직 0과 0이고 이때 앱 B가 읽으면 0, 0을 받는다. 2 실행. 앱 A가 EXEC를 보내면 Redis가 두 명령을 이어 실행한다. 그동안 앱 B의 읽기는 기다린다. 3 끝. 값은 1과 1이고 기다리던 앱 B는 1, 1을 받는다. EXEC 전에 앱 연결이 끊기면 실행하지 않는다. 값은 설명용 예시다">
<rect class="new" x="4" y="4" width="392" height="34" rx="8"/>
<text class="chip" x="200" y="21">트랜잭션: 쌓았다가 이어 실행하는 묶음</text>
<rect class="line" x="4" y="46" width="392" height="168" rx="12"/>
<text class="label center" x="200" y="70">① 모으기: MULTI</text>
<circle class="box" cx="40" cy="112" r="22"/><use class="ic" href="#i-user" x="25" y="97" width="30" height="30"/>
<text class="chip" x="40" y="150">앱 A</text>
<rect class="kafka" x="76" y="86" width="308" height="52" rx="8"/>
<text class="chip" x="230" y="102">"1번을 1로, 2번을 1로"</text>
<text class="chip" x="230" y="122">맡겨 둘게 (아직 실행 안 해요)</text>
<rect class="box" x="76" y="148" width="150" height="54" rx="8"/>
<text class="chip" x="151" y="165">1번 값: 0</text>
<text class="chip" x="151" y="185">2번 값: 0</text>
<rect class="box" x="234" y="148" width="150" height="54" rx="8"/>
<text class="chip" x="309" y="165">B가 읽으면</text>
<text class="chip" x="309" y="185">0, 0</text>
<rect class="line" x="4" y="224" width="392" height="168" rx="12"/>
<text class="label center" x="200" y="248">② 실행: EXEC</text>
<circle class="box" cx="40" cy="290" r="22"/><use class="ic" href="#i-user" x="25" y="275" width="30" height="30"/>
<text class="chip" x="40" y="328">앱 A</text>
<rect class="kafka" x="76" y="264" width="308" height="52" rx="8"/>
<text class="chip" x="230" y="280">"이제 맡겨 둔 것</text>
<text class="chip" x="230" y="300">두 개를 실행해!"</text>
<rect class="kafka" x="76" y="326" width="150" height="54" rx="8"/>
<text class="chip" x="151" y="343">1번을 1로</text>
<text class="chip" x="151" y="363">이어서 2번을 1로</text>
<rect class="box" x="234" y="326" width="150" height="54" rx="8"/>
<text class="chip" x="309" y="343">B가 읽으려 하면</text>
<text class="chip" x="309" y="363">기다려요</text>
<rect class="line" x="4" y="402" width="392" height="168" rx="12"/>
<text class="label center" x="200" y="426">③ 끝</text>
<circle class="box" cx="40" cy="468" r="22"/><use class="ic" href="#i-user" x="25" y="453" width="30" height="30"/>
<text class="chip" x="40" y="506">앱 A</text>
<rect class="kafka" x="76" y="442" width="308" height="52" rx="8"/>
<text class="chip" x="230" y="458">A는 실행 결과를</text>
<text class="chip" x="230" y="478">답으로 받아요</text>
<rect class="new" x="76" y="504" width="150" height="54" rx="8"/>
<text class="chip" x="151" y="521">1번 값: 1</text>
<text class="chip" x="151" y="541">2번 값: 1</text>
<rect class="box" x="234" y="504" width="150" height="54" rx="8"/>
<text class="chip" x="309" y="521">기다리던 B의 답</text>
<text class="chip" x="309" y="541">1, 1</text>
<text class="chip" x="200" y="586">EXEC 전에 앱 연결이 끊기면 실행 안 해요</text>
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
<svg class="dg" viewBox="0 0 400 436" role="img" aria-label="위아래 비교 그림. 처음에 1번 값은 0, 2번 값은 글자 abc, 3번 값은 0이다. 둘 다 MULTI 뒤에 1번, 2번, 3번에 1을 더하는 INCR 명령을 보낸다. 위는 2번 명령에 대상을 빠뜨려 적을 때 거절된다. EXEC가 전체를 거절해 값은 0, abc, 0 그대로다. 아래는 세 명령 모두 모양이 맞아 적힌다. 실행하면 글자에는 1을 더할 수 없어 2번만 실패하고 1번과 뒤의 3번은 성공해 값은 1, abc, 1이 된다. 값은 설명용 예시다">
<rect class="line" x="4" y="4" width="392" height="428" rx="12"/>
<text class="chip" x="200" y="24">처음 값(예시): 1번 0 · 2번 abc · 3번 0</text>
<rect class="line" x="12" y="44" width="376" height="172" rx="12"/>
<text class="label center" x="200" y="66">적을 때 오류: 전부 안 해요</text>
<rect class="box" x="18" y="80" width="190" height="30" rx="8"/>
<text class="chip" x="113" y="95">1번에 1 더하기</text>
<rect class="box" x="218" y="80" width="164" height="30" rx="8"/>
<text class="chip" x="300" y="95">실행 안 함</text>
<rect class="box" x="18" y="118" width="190" height="30" rx="8"/>
<text class="chip" x="113" y="133">1 더하기 (대상 빠뜨림)</text>
<rect class="bad" x="218" y="118" width="164" height="30" rx="8"/>
<text class="chip" x="300" y="133">적을 때 거절</text>
<rect class="box" x="18" y="156" width="190" height="30" rx="8"/>
<text class="chip" x="113" y="171">3번에 1 더하기</text>
<rect class="box" x="218" y="156" width="164" height="30" rx="8"/>
<text class="chip" x="300" y="171">실행 안 함</text>
<text class="chip" x="200" y="202">결과: 0 · abc · 0 (그대로)</text>
<rect class="line" x="12" y="244" width="376" height="172" rx="12"/>
<text class="label center" x="200" y="266">실행 중 오류: 그것만 실패해요</text>
<rect class="box" x="18" y="280" width="190" height="30" rx="8"/>
<text class="chip" x="113" y="295">1번에 1 더하기</text>
<rect class="new" x="218" y="280" width="164" height="30" rx="8"/>
<text class="chip" x="300" y="295">성공</text>
<rect class="box" x="18" y="318" width="190" height="30" rx="8"/>
<text class="chip" x="113" y="333">2번에 1 더하기</text>
<rect class="bad" x="218" y="318" width="164" height="30" rx="8"/>
<text class="chip" x="300" y="333">글자라서 실패</text>
<rect class="box" x="18" y="356" width="190" height="30" rx="8"/>
<text class="chip" x="113" y="371">3번에 1 더하기</text>
<rect class="new" x="218" y="356" width="164" height="30" rx="8"/>
<text class="chip" x="300" y="371">뒤인데도 성공</text>
<text class="chip" x="200" y="402">결과: 1 · abc · 1 (안 되돌려요)</text>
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
<svg class="dg" viewBox="0 0 400 704" role="img" aria-label="순서 그림. WATCH는 값 감시 명령이다. 처음 1번 값은 0이다. 앱 A 세로선 왼쪽의 띠가 WATCH부터 EXEC의 취소까지 이어져 그동안 WATCH 중임을 보여 준다. 1 앱 A가 1번을 WATCH한다. 여기서 감시가 시작된다. 2 앱 A가 1번을 읽어 0을 확인하고 1로 바꾸기로 한다. 3 그사이 앱 B가 1번을 5로 바꾼다. 4 앱 A가 MULTI를 보낸 뒤 1번을 1로 바꾸는 명령을 적어 둔다. 5 앱 A가 EXEC를 보낸다. 6 Redis는 1번이 바뀐 것을 확인해 전부 취소하고 A에게 빈 답 nil을 보낸다. EXEC가 끝나면 감시도 끝난다. 1번 값은 5 그대로다. B에게는 아무 제한이 없고 A에게 변경 알림이 가지도 않는다. 값은 설명용 예시다">
<defs><marker id="tx7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="694" rx="12"/>
<rect class="new" x="14" y="14" width="372" height="34" rx="8"/>
<text class="chip" x="200" y="31">WATCH(값 감시): 바뀌면 EXEC를 취소</text>
<path class="line dash" d="M48,134 L48,652"/>
<path class="line dash" d="M200,134 L200,652"/>
<path class="line dash" d="M352,134 L352,652"/>
<circle class="box" cx="48" cy="82" r="22"/><use class="ic" href="#i-user" x="33" y="67" width="30" height="30"/>
<circle class="kafka" cx="200" cy="82" r="22"/><use class="ic" href="#i-desk" x="185" y="67" width="30" height="30"/>
<circle class="box" cx="352" cy="82" r="22"/><use class="ic" href="#i-user" x="337" y="67" width="30" height="30"/>
<text class="big" x="48" y="122">앱 A</text><text class="big" x="200" y="122">Redis</text><text class="big" x="352" y="122">앱 B</text>
<rect class="kafka" x="12" y="192" width="26" height="400" rx="8"/>
<text class="chip" x="25" y="392" transform="rotate(-90 25 392)">1번 WATCH 중</text>
<text class="small" x="296" y="150">처음 1번 값: 0</text>
<text class="chip" x="124" y="158">① A: WATCH 1번</text>
<text class="chip" x="124" y="176">감시 시작</text>
<path class="line" d="M52,192 L196,192" marker-end="url(#tx7)"/>
<text class="chip" x="124" y="226">② A가 MULTI 전에</text>
<text class="chip" x="124" y="244">1번을 읽어요</text>
<path class="line" d="M52,260 L196,260" marker-end="url(#tx7)"/>
<text class="small" x="124" y="282">답: 0</text>
<path class="line" d="M196,296 L52,296" marker-end="url(#tx7)"/>
<text class="chip" x="276" y="330">③ B가 1번을</text>
<text class="chip" x="276" y="348">5로 바꿔요</text>
<path class="line" d="M348,364 L204,364" marker-end="url(#tx7)"/>
<text class="small" x="276" y="384">1번 값 0 → 5</text>
<text class="chip" x="124" y="412">④ A: MULTI</text>
<path class="line" d="M52,428 L196,428" marker-end="url(#tx7)"/>
<text class="chip" x="124" y="462">⑤ "1번을 1로" 적기</text>
<path class="line" d="M52,478 L196,478" marker-end="url(#tx7)"/>
<text class="chip" x="124" y="512">⑥ A: EXEC</text>
<path class="line" d="M52,528 L196,528" marker-end="url(#tx7)"/>
<rect class="bad" x="92" y="544" width="216" height="48" rx="8"/>
<text class="chip" x="200" y="558">1번이 바뀌었네</text>
<text class="chip" x="200" y="578">취소! 감시도 끝</text>
<text class="chip" x="124" y="624">⑦ 답: nil(빈 답)</text>
<path class="line" d="M196,640 L52,640" marker-end="url(#tx7)"/>
<text class="alert" x="200" y="678">1번 값은 B가 바꾼 5 그대로예요</text>
</svg>
<ol class="steps">
<li>MULTI 안의 읽기는 답이 늦어 그 전에 읽어요</li>
<li>WATCH는 B를 안 막고 A의 실행을 취소해요</li>
<li>취소되면 앱이 WATCH부터 다시 해요</li>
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
<svg class="dg" viewBox="0 0 400 446" role="img" aria-label="앱 A가 Lua 언어로 쓴 코드를 EVAL 명령으로 Redis에 보내고 Redis가 1 또는 0을 답하는 그림. EVAL은 코드를 보내 돌리는 명령이다. KEYS로는 이 코드가 쓸 키 목록인 남은 수와 대출 명단을, ARGV로는 그 밖의 값인 빌리는 사람 kim을 넘긴다. Redis 안에서 코드는 1 남은 수를 읽고 명단 키가 없거나 셋인지 확인한다. 2 남은 수가 1권 이상이고 명단이 괜찮은지 판단한다. 3 맞으면 1을 빼고 명단에 kim을 적은 뒤 1을 답하고 아니면 아무것도 고치지 않고 0을 답한다. 값은 설명용 예시다">
<defs><marker id="tx8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="438" rx="12"/>
<circle class="box" cx="46" cy="54" r="26"/><use class="ic" href="#i-user" x="28.5" y="36.5" width="35" height="35"/>
<circle class="kafka" cx="354" cy="54" r="28"/><use class="ic" href="#i-desk" x="335" y="35" width="38" height="38"/>
<text class="chip" x="46" y="98">앱 A</text>
<text class="chip" x="354" y="98">Redis</text>
<text class="chip" x="200" y="26">EVAL: 코드를 보내 돌리는 명령</text>
<path class="line" d="M80,40 L318,40" marker-end="url(#tx8)"/>
<path class="line" d="M318,70 L80,70" marker-end="url(#tx8)"/>
<text class="chip" x="200" y="88">답: 1(빌림) 또는 0(못 빌림)</text>
<text class="small" x="200" y="122">KEYS(쓸 키 목록): 남은 수 · 대출 명단</text>
<text class="small" x="200" y="142">ARGV(그 밖의 값): 빌리는 사람 kim</text>
<rect class="new" x="14" y="156" width="372" height="276" rx="10"/>
<text class="label center" x="200" y="178">Redis 안에서 Lua 코드가 돌아요</text>
<rect class="box" x="70" y="194" width="260" height="52" rx="8"/>
<text class="chip" x="200" y="210">① 남은 수를 읽고</text>
<text class="chip" x="200" y="230">명단 키가 없거나 셋인지 확인</text>
<path class="line" d="M200,246 L200,268" marker-end="url(#tx8)"/>
<rect class="kafka" x="70" y="270" width="260" height="52" rx="8"/>
<text class="chip" x="200" y="286">② 판단: 1권 이상 남았고</text>
<text class="chip" x="200" y="306">명단도 괜찮은가?</text>
<path class="line" d="M150,322 L112,358" marker-end="url(#tx8)"/>
<path class="line" d="M250,322 L288,358" marker-end="url(#tx8)"/>
<rect class="new" x="24" y="360" width="172" height="60" rx="8"/>
<text class="chip" x="110" y="380">③ 네: 1 빼고</text>
<text class="chip" x="110" y="400">kim 적고 답 1</text>
<rect class="box" x="204" y="360" width="172" height="60" rx="8"/>
<text class="chip" x="290" y="380">③ 아니요: 그대로</text>
<text class="chip" x="290" y="400">두고 답 0</text>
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
<svg class="dg" viewBox="0 0 400 714" role="img" aria-label="위아래 순서 그림. 처음에 1번 값은 0, 2번 값은 글자 abc, 3번 값은 0이다. 둘 다 1번, 2번, 3번에 차례로 1을 더한다. 위 MULTI와 EXEC는 앱이 EXEC를 보내면 Redis가 1번은 성공, 2번은 글자라서 실패하고 3번도 계속 실행해 성공한다. 앱은 성공, 실패, 성공을 답으로 받고 값은 1, abc, 1이 된다. 아래 Lua 스크립트는 앱이 EVAL을 보내면 코드가 Redis 명령을 부르는 redis.call로 차례로 실행한다. 1번은 성공하고 2번에서 오류가 나 멈춰 3번은 실행하지 않는다. 앱은 오류를 답으로 받고 값은 1, abc, 0이 된다. 양쪽 모두 성공한 1번은 되돌리지 않는다. 값은 설명용 예시다">
<defs><marker id="tx9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="706" rx="12"/>
<text class="chip" x="200" y="24">처음 값(예시): 1번 0 · 2번 abc · 3번 0</text>
<rect class="line" x="12" y="42" width="376" height="324" rx="12"/>
<text class="label center" x="200" y="64">MULTI/EXEC: 계속 실행해요</text>
<path class="line dash" d="M62,142 L62,334"/>
<path class="line dash" d="M266,142 L266,334"/>
<circle class="box" cx="62" cy="98" r="20"/><use class="ic" href="#i-user" x="48" y="84" width="28" height="28"/>
<text class="chip" x="62" y="132">앱</text>
<circle class="kafka" cx="266" cy="98" r="20"/><use class="ic" href="#i-desk" x="252" y="84" width="28" height="28"/>
<text class="chip" x="266" y="132">Redis</text>
<text class="chip" x="164" y="154">① EXEC</text>
<path class="line" d="M66,170 L262,170" marker-end="url(#tx9)"/>
<rect class="new" x="156" y="182" width="220" height="32" rx="8"/>
<text class="chip" x="266" y="198">② 1번에 1 더하기: 성공</text>
<rect class="bad" x="156" y="220" width="220" height="32" rx="8"/>
<text class="chip" x="266" y="236">③ 2번에 1 더하기: 실패</text>
<rect class="new" x="156" y="258" width="220" height="32" rx="8"/>
<text class="chip" x="266" y="274">④ 3번에 1 더하기: 성공</text>
<text class="chip" x="164" y="306">⑤ 답: 성공·실패·성공</text>
<path class="line" d="M262,322 L66,322" marker-end="url(#tx9)"/>
<text class="chip" x="200" y="350">결과: 1 · abc · 1</text>
<rect class="line" x="12" y="376" width="376" height="324" rx="12"/>
<text class="label center" x="200" y="398">Lua 스크립트: 거기서 멈춰요</text>
<path class="line dash" d="M62,476 L62,668"/>
<path class="line dash" d="M266,476 L266,668"/>
<circle class="box" cx="62" cy="432" r="20"/><use class="ic" href="#i-user" x="48" y="418" width="28" height="28"/>
<text class="chip" x="62" y="466">앱</text>
<circle class="kafka" cx="266" cy="432" r="20"/><use class="ic" href="#i-desk" x="252" y="418" width="28" height="28"/>
<text class="chip" x="266" y="466">Redis</text>
<text class="chip" x="164" y="488">① EVAL(코드)</text>
<path class="line" d="M66,504 L262,504" marker-end="url(#tx9)"/>
<rect class="new" x="156" y="516" width="220" height="32" rx="8"/>
<text class="chip" x="266" y="532">② 1번에 1 더하기: 성공</text>
<rect class="bad" x="156" y="554" width="220" height="32" rx="8"/>
<text class="chip" x="266" y="570">③ 2번 실패, 여기서 멈춤</text>
<rect class="line dash" x="156" y="592" width="220" height="32" rx="8"/>
<text class="chip" x="266" y="608">3번은 실행 안 함</text>
<text class="chip" x="164" y="640">④ 답: 오류</text>
<path class="line" d="M262,656 L66,656" marker-end="url(#tx9)"/>
<text class="chip" x="200" y="684">결과: 1 · abc · 0</text>
</svg>
<ol class="steps">
<li>MULTI는 실패해도 뒤 명령을 계속 실행해요</li>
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
<svg class="dg" viewBox="0 0 400 364" role="img" aria-label="네 가지를 위아래로 비교한 그림. 파이프라인은 서로 상관없는 명령을 많이 보낼 때 쓰며 남의 명령이 낄 수 있다. MULTI와 EXEC는 판단 없이 정한 명령을 함께 실행할 때 쓰며 실행 중에는 남의 명령이 못 낀다. Lua 스크립트는 읽고 판단해 고칠 때 대개 고르며 도는 동안 남의 명령이 못 낀다. WATCH와 MULTI는 값이 드물게 바뀌고 판단 코드를 Redis로 옮기기 어려울 때 고르며 감시한 값이 바뀌면 취소된다">
<rect class="line" x="4" y="4" width="392" height="84" rx="12"/>
<circle class="box" cx="40" cy="46" r="24"/><use class="ic" href="#i-send" x="24" y="30" width="32" height="32"/>
<text class="label" x="74" y="30" style="text-anchor:start">파이프라인</text>
<text class="chip" x="74" y="54" style="text-anchor:start">상관없는 명령을 많이 보내요</text>
<rect class="bad" x="264" y="30" width="124" height="32" rx="8"/>
<text class="chip" x="326" y="46">남이 낄 수 있음</text>
<rect class="line" x="4" y="94" width="392" height="84" rx="12"/>
<circle class="box" cx="40" cy="136" r="24"/><use class="ic" href="#i-layers" x="24" y="120" width="32" height="32"/>
<text class="label" x="74" y="120" style="text-anchor:start">MULTI/EXEC</text>
<text class="chip" x="74" y="144" style="text-anchor:start">판단 없이 함께 실행해요</text>
<rect class="new" x="264" y="120" width="124" height="32" rx="8"/>
<text class="chip" x="326" y="136">실행 중 못 껴요</text>
<rect class="line" x="4" y="184" width="392" height="84" rx="12"/>
<circle class="kafka" cx="40" cy="226" r="24"/><use class="ic" href="#i-file-code" x="24" y="210" width="32" height="32"/>
<text class="label" x="74" y="210" style="text-anchor:start">Lua 스크립트</text>
<text class="chip" x="74" y="234" style="text-anchor:start">읽고 판단해 고칠 때</text>
<text class="chip" x="74" y="254" style="text-anchor:start">대개 이것을 골라요</text>
<rect class="new" x="264" y="210" width="124" height="32" rx="8"/>
<text class="chip" x="326" y="226">도는 중 못 껴요</text>
<rect class="line" x="4" y="274" width="392" height="84" rx="12"/>
<circle class="box" cx="40" cy="316" r="24"/><use class="ic" href="#i-eye" x="24" y="300" width="32" height="32"/>
<text class="label" x="74" y="300" style="text-anchor:start">WATCH+MULTI</text>
<text class="chip" x="74" y="324" style="text-anchor:start">값이 드물게 바뀌고</text>
<text class="chip" x="74" y="344" style="text-anchor:start">판단 옮기기 어려울 때</text>
<rect class="new" x="264" y="300" width="124" height="32" rx="8"/>
<text class="chip" x="326" y="316">값 바뀌면 취소</text>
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
<svg class="dg" viewBox="0 0 400 664" role="img" aria-label="순서 그림. 1 앱 A가 긴 Lua 스크립트를 보내고 Redis에서 계속 돈다. 2 앱 B가 읽기를 요청하지만 기다린다. 3 스크립트가 기본값 5초를 넘기면 Redis는 그때부터 다른 앱의 일반 명령에 BUSY 오류로 답하기 시작한다. 4 앱 B는 지금 바빠서 못 한다는 BUSY 오류를 받는다. 5 5초를 넘긴 뒤 운영자가 다른 연결에서 스크립트를 멈추는 SCRIPT KILL 명령을 보낼 수 있다. 스크립트가 값을 고치기 전이면 멈추고 값을 고친 뒤면 이 명령으로 못 멈춘다. 값을 고친 뒤 강제로 멈추려면 SHUTDOWN NOSAVE로 서버를 꺼야 한다. 저장하지 않고 끄므로 디스크에 못 남긴 변경은 잃을 수 있다">
<defs><marker id="tx12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="656" rx="12"/>
<path class="line dash" d="M48,92 L48,400"/>
<path class="line dash" d="M200,92 L200,400"/>
<path class="line dash" d="M352,92 L352,400"/>
<circle class="box" cx="48" cy="40" r="22"/><use class="ic" href="#i-user" x="33" y="25" width="30" height="30"/>
<circle class="kafka" cx="200" cy="40" r="22"/><use class="ic" href="#i-desk" x="185" y="25" width="30" height="30"/>
<circle class="box" cx="352" cy="40" r="22"/><use class="ic" href="#i-user" x="337" y="25" width="30" height="30"/>
<text class="big" x="48" y="80">앱 A</text><text class="big" x="200" y="80">Redis</text><text class="big" x="352" y="80">앱 B</text>
<text class="chip" x="124" y="112">① A가 긴 스크립트를</text>
<text class="chip" x="124" y="130">보내요</text>
<path class="line" d="M52,146 L196,146" marker-end="url(#tx12)"/>
<rect class="bad blink" x="108" y="160" width="184" height="34" rx="8"/>
<text class="chip" x="200" y="177">스크립트가 계속 돌아요</text>
<text class="chip" x="276" y="218">② B가 읽기를</text>
<text class="chip" x="276" y="236">요청하고 기다려요</text>
<path class="line" d="M348,252 L204,252" marker-end="url(#tx12)"/>
<rect class="kafka" x="62" y="270" width="276" height="52" rx="8"/>
<text class="chip" x="200" y="286">③ 5초(기본값)를 넘기면</text>
<text class="chip" x="200" y="306">그때부터 BUSY 오류로 답해요</text>
<text class="chip" x="276" y="348">④ 답: BUSY 오류</text>
<text class="chip" x="276" y="366">(바빠서 못 해요)</text>
<path class="line" d="M204,382 L348,382" marker-end="url(#tx12)"/>
<circle class="box" cx="46" cy="442" r="22"/><use class="ic" href="#i-user" x="31" y="427" width="30" height="30"/>
<text class="chip" x="46" y="478">운영자</text>
<circle class="kafka" cx="354" cy="442" r="22"/><use class="ic" href="#i-desk" x="339" y="427" width="30" height="30"/>
<text class="chip" x="354" y="478">Redis</text>
<text class="chip" x="200" y="424">⑤ 5초 넘긴 뒤 다른 연결로</text>
<path class="line" d="M76,442 L324,442" marker-end="url(#tx12)"/>
<text class="chip" x="200" y="462">SCRIPT KILL(멈추기)</text>
<rect class="new" x="14" y="494" width="180" height="52" rx="8"/>
<text class="chip" x="104" y="510">값을 고치기 전</text>
<text class="chip" x="104" y="530">스크립트가 멈춰요</text>
<rect class="bad" x="206" y="494" width="180" height="52" rx="8"/>
<text class="chip" x="296" y="510">값을 고친 뒤</text>
<text class="chip" x="296" y="530">이 명령으론 못 멈춰요</text>
<rect class="bad" x="14" y="556" width="372" height="94" rx="8"/>
<text class="chip" x="200" y="574">값을 고친 뒤 강제로 멈추려면</text>
<text class="chip" x="200" y="594">운영자가 SHUTDOWN NOSAVE로 서버를 꺼요</text>
<text class="chip" x="200" y="614">끌 때 저장하지 않으므로</text>
<text class="chip" x="200" y="634">디스크에 못 남긴 변경은 잃을 수 있어요</text>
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
