---
layout: post
title: "틴더 같은 앱에서 동시에 좋아요를 누르면 왜 매칭이 두 번 생길까?"
description: "틴더(Tinder)를 예로 동시성 문제가 생기는 순서와 Redis 트랜잭션, Lua 스크립트, SET NX로 중복 매칭을 막는 방법을 그림으로 설명해요."
date: 2026-12-18 01:20:00 +0900
series: tinder
episode: 4
summary: "나와 준호가 한 번씩만 눌렀는데 매칭 목록에 준호가 두 번 떠요. Redis에서 좋아요를 저장하고 상대의 기록을 확인하는 순서를 바꿔 봐요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 1편의 프로필과 매칭 화면을 직접 그린 SVG. -->
<radialGradient cx="32%" cy="25%" r="82%" id="td-peach" class="td-peach"><stop/><stop offset="1"/></radialGradient>
<radialGradient cx="32%" cy="25%" r="82%" id="td-rose" class="td-rose"><stop/><stop offset="1"/></radialGradient>
<linearGradient x2="0" y2="1" id="td-blue" class="td-blue"><stop/><stop offset="1"/></linearGradient>
<linearGradient x2="0" y2="1" id="td-hair" class="td-hair"><stop/><stop offset="1"/></linearGradient>
<linearGradient x2="0" y2="1" id="td-sky" class="td-sky"><stop/><stop offset="1"/></linearGradient>
<clipPath id="td-crop"><circle cx="24" cy="26" r="23"/></clipPath>
<symbol id="td-face" class="td-art" viewBox="0 0 48 52">
<path class="blush" d="M19 28L18 35L24 42L31 35L29 26Z"/>
<path class="peach" d="M19 31L29 29L30 35L24 40L19 35Z"/>
<path class="blush" d="M14 19Q12 11 24 10Q36 10 34 22L32 28Q26 34 24 33L17 28L16 25Q12 24 13 20Z"/>
<path class="peach" d="M16 17L26 9L34 16L33 24L31 28L26 32L21 30L18 26L18 21Z"/>
<path class="navy" d="M18 19Q20 17 23 19L23 20ZM26 19Q30 17 32 19L26 20ZM19 21H23Q21 24 19 21M27 21H31Q29 24 27 21"/>
<path class="blush" d="M25 21L27 25H24L26 24Z"/>
<path class="hair" d="M22 27Q25 28 29 26Q26 30 22 27"/>
</symbol>
<symbol id="td-jacket" viewBox="0 0 48 52"><path d="M18 33L12 36L11 40L14 41L12 43L24 49ZM30 33L36 36L37 40L34 41L36 43L24 49Z"/></symbol>
<symbol id="td-me" class="td-art" viewBox="0 0 48 52"><g clip-path="url(#td-crop)"><circle class="grass" cx="24" cy="26" r="23"/><path class="navy" d="M0 52Q0 39 18 33H30Q48 39 48 52Z"/><path class="milk" d="M17 35H31L24 49Z"/><use href="#td-face" x="0" y="0" width="48" height="52"/><path class="hair" d="M14 22L10 13L15 14Q12 6 24 7L29 4L28 7Q39 7 34 22L31 14L24 17L26 13L16 17Z"/><use href="#td-jacket" x="0" y="0" width="48" height="52" class="blue"/></g></symbol>
<symbol id="td-jun" class="td-art" viewBox="0 0 48 52"><g clip-path="url(#td-crop)"><circle class="sky" cx="24" cy="26" r="23"/><circle class="grass" cx="38" cy="14" r="7"/><path class="blue" d="M0 32V23H7V27H11V25H39V22H43V26H48V34Z"/><path class="navy" d="M0 52Q0 39 18 33H30Q48 39 48 52Z"/><path class="milk" d="M17 35H31L24 49Z"/><use href="#td-face" x="0" y="0" width="48" height="52"/><path class="hair" d="M16 24L13 19Q9 15 14 11L11 12Q14 7 18 8L17 6L22 7Q28 3 31 7L31 5Q40 10 34 21L33 16Q30 15 28 11L24 18L25 15L18 19L19 17L17 19Z"/><use href="#td-jacket" x="0" y="0" width="48" height="52" class="navy"/></g></symbol>
<symbol id="td-like" class="td-art" viewBox="0 0 40 40"><circle class="navy" cx="20" cy="20" r="20"/><path class="rose" d="M20 32C17 29 6 22 8 15Q11 7 20 14Q29 7 32 15C34 22 23 29 20 32"/></symbol>
<symbol id="td-match" class="td-art" viewBox="0 0 142 78">
<rect class="navy" x="1" y="5" width="140" height="72" rx="12"/><rect class="milk" x="1" y="1" width="140" height="72" rx="12"/>
<use href="#td-me" x="6" y="5" width="47" height="50"/><use href="#td-jun" x="89" y="5" width="47" height="50"/>
<path class="rose" d="M71 44C66 39 53 33 57 24Q62 14 71 23Q80 14 85 24C89 33 76 39 71 44"/>
<rect class="grass" x="20" y="56" width="102" height="10" rx="5"/>
</symbol>
<marker id="td-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">중복 매칭: 한 번씩 눌렀는데 준호가 두 번 떠요</h2>

<section class="slide">
<h3>서로의 프로필에서 동시에 하트를 눌러요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="내 화면에는 준호가 보이고 준호 화면에는 내가 보인다. 두 사람이 하트를 누르자 내 매칭 목록에 준호가 두 번 뜨는 설계 예시다.">
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<g class="td-art">
<text class="label center" x="107" y="23">내 화면</text>
<rect class="navy" x="24" y="44" width="166" height="126" rx="20"/><rect class="sky" x="24" y="38" width="166" height="126" rx="20"/>
<use href="#td-jun" x="64" y="38" width="86" height="93"/>
<text class="big ink" x="93" y="144">준호</text><use href="#td-like" x="140" y="116" width="40" height="40"/>
<text class="label center" x="293" y="23">준호 화면</text>
<rect class="navy" x="210" y="44" width="166" height="126" rx="20"/><rect class="grass" x="210" y="38" width="166" height="126" rx="20"/>
<use href="#td-me" x="250" y="38" width="86" height="93"/>
<text class="big ink" x="279" y="144">나</text><use href="#td-like" x="326" y="116" width="40" height="40"/>
<text class="chip" x="75" y="210">내 매칭 목록</text>
<rect class="milk" x="135" y="186" width="114" height="48" rx="18"/><use href="#td-jun" x="140" y="188" width="40" height="44"/><text class="chip ink" x="211" y="210">준호</text>
<rect class="milk" x="258" y="186" width="114" height="48" rx="18"/><use href="#td-jun" x="263" y="188" width="40" height="44"/><text class="chip ink" x="334" y="210">준호</text>
</g>
</svg>
<ol class="steps">
<li>틴더 같은 앱을 설계해 볼게요</li>
<li>서로 좋아요를 보내면 매칭이 돼요</li>
<li>그런데 같은 사람이 두 번 떠요 (예시)</li>
</ol>
<p class="more">서로의 좋아요를 찾는 방법은 <a href="{{ '/2026/12/18/tinder-match/' | relative_url }}">3편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>두 서버가 모두 저장한 뒤에 확인했어요</h3>
<svg class="dg" viewBox="0 0 400 358" role="img" aria-label="처음엔 좋아요가 없다. 서버 A와 B가 좋아요를 하나씩 저장한 뒤 상대의 기록을 읽으면 둘 다 매칭을 만든다.">
<rect class="line" x="6" y="6" width="388" height="346" rx="12"/>
<g class="td-art">
<use href="#td-me" x="18" y="8" width="42" height="46"/><use href="#td-jun" x="340" y="8" width="42" height="46"/>
<text class="chip" x="54" y="68">내 요청 · A</text><text class="chip" x="346" y="68">준호 요청 · B</text>
<rect class="navy" x="136" y="25" width="128" height="40" rx="12"/><text class="chip white" x="200" y="45">좋아요 기록</text>
<path class="line dash" d="M32,90V267 M200,70V267 M368,90V267"/>
<text class="chip" x="116" y="108">① A가 내 기록을 써요</text><path class="line" d="M32,125H200" marker-end="url(#td-tip)"/>
<text class="chip" x="284" y="152">② B가 준호 기록을 써요</text><path class="line" d="M368,169H200" marker-end="url(#td-tip)"/>
<text class="chip" x="116" y="196">③ A가 준호 기록을 봐요</text><path class="line" d="M200,213H32" marker-end="url(#td-tip)"/>
<text class="chip" x="284" y="240">④ B가 내 기록을 봐요</text><path class="line" d="M200,257H368" marker-end="url(#td-tip)"/>
<use href="#td-match" x="43" y="272" width="112" height="62"/><use href="#td-match" x="245" y="272" width="112" height="62"/>
</g>
</svg>
<ol class="steps">
<li>처음엔 서로 보낸 좋아요가 없었어요</li>
<li>서버 A와 B가 좋아요를 하나씩 저장해요</li>
<li>둘 다 상대의 기록을 찾아 매칭을 만들어요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">실행 순서: 저장과 확인을 묶으면 한쪽만 매칭을 만들어요</h2>

<section class="slide">
<h3>저장과 확인을 묶으면 서버 B만 짝을 찾아요</h3>
<svg class="dg" viewBox="0 0 400 450" role="img" aria-label="같은 두 요청을 비교한다. 저장부터 두 번 하면 양쪽이 상대의 좋아요를 찾는다. 저장과 확인을 묶으면 준호의 요청을 처리할 때만 상대 기록이 보인다.">
<g class="td-art">
<rect class="line" x="6" y="6" width="388" height="216" rx="12"/>
<text class="label center" x="200" y="25">따로 실행할 때</text>
<text class="chip" x="44" y="50">서버 A</text><text class="chip" x="200" y="50">Redis</text><text class="chip" x="356" y="50">서버 B</text>
<path class="line dash" d="M32,64V213 M200,64V213 M368,64V213"/>
<text class="chip" x="116" y="76">① A가 내 기록을 써요</text><path class="line" d="M32,92H200" marker-end="url(#td-tip)"/>
<text class="chip" x="284" y="118">② B가 준호 기록을 써요</text><path class="line" d="M368,134H200" marker-end="url(#td-tip)"/>
<text class="chip" x="116" y="160">③ A가 준호 기록을 봐요</text><path class="line" d="M200,176H32" marker-end="url(#td-tip)"/>
<text class="chip" x="284" y="197">④ B가 내 기록을 봐요</text><path class="line" d="M200,213H368" marker-end="url(#td-tip)"/>
<path class="rule" d="M12,225 H388"/>
<rect class="line" x="6" y="228" width="388" height="216" rx="12"/>
<text class="label center" x="200" y="247">저장과 확인을 묶을 때</text>
<text class="chip" x="44" y="272">서버 A</text><text class="chip" x="200" y="272">Redis</text><text class="chip" x="356" y="272">서버 B</text>
<path class="line dash" d="M32,286V435 M200,286V435 M368,286V435"/>
<rect class="sky" x="40" y="280" width="152" height="80" rx="12"/><rect class="grass" x="208" y="366" width="152" height="74" rx="12"/>
<text class="chip ink" x="116" y="298">① A가 내 기록을 써요</text><path class="line" d="M32,314H200" marker-end="url(#td-tip)"/>
<text class="chip ink" x="116" y="340">② 준호 기록이 없어요</text><path class="line" d="M200,356H32" marker-end="url(#td-tip)"/>
<text class="chip ink" x="284" y="382">③ B가 준호 기록을 써요</text><path class="line" d="M368,398H200" marker-end="url(#td-tip)"/>
<text class="chip ink" x="284" y="419">④ B가 내 기록을 봐요</text><path class="line" d="M200,435H368" marker-end="url(#td-tip)"/>
</g>
</svg>
<ol class="steps">
<li>저장 서버(Redis)에 저장과 확인을 묶어 보내요</li>
<li>실행 중엔 다른 요청이 끼지 못해요 (원자성)</li>
<li>서버 B만 내 좋아요를 찾아 매칭을 만들어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/using-commands/transactions/">Redis 트랜잭션</a></p>
</section>

<section class="slide">
<h3>Redis 안에서 매칭까지 끝낼 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 265" role="img" aria-label="MULTI와 EXEC로 기록과 조회를 묶으면 앱 서버가 조회 결과를 보고 매칭을 결정한다. Lua 스크립트는 Redis 안에서 그 결과에 따라 매칭 카드까지 만들 수 있다.">
<rect class="line" x="6" y="6" width="189" height="253" rx="12"/><rect class="line" x="205" y="6" width="189" height="253" rx="12"/>
<g class="td-art">
<text class="label center" x="100" y="28">MULTI / EXEC</text>
<rect class="navy" x="20" y="47" width="160" height="105" rx="12"/>
<rect class="sky" x="20" y="42" width="160" height="105" rx="12"/>
<text class="chip ink" x="100" y="61">Redis</text>
<rect class="milk" x="32" y="78" width="136" height="27" rx="6"/><text class="chip ink" x="100" y="92">준호 좋아요 기록</text>
<rect class="milk" x="32" y="110" width="136" height="27" rx="6"/><text class="chip ink" x="100" y="124">내 좋아요 확인</text>
<text class="chip" x="100" y="172">앱 서버가 결과를 보고</text>
<text class="chip" x="100" y="193">좋아요가 있으면 매칭</text>
<use href="#td-match" x="60" y="201" width="80" height="44"/>
<text class="label center" x="300" y="28">Lua 스크립트</text>
<rect class="navy" x="220" y="47" width="160" height="194" rx="12"/>
<rect class="sky" x="220" y="42" width="160" height="194" rx="12"/>
<text class="chip ink" x="300" y="61">Redis</text>
<rect class="milk" x="232" y="78" width="136" height="27" rx="6"/><text class="chip ink" x="300" y="92">준호 좋아요 기록</text>
<rect class="milk" x="232" y="110" width="136" height="27" rx="6"/><text class="chip ink" x="300" y="124">내 좋아요 확인</text>
<text class="chip ink" x="300" y="155">좋아요가 있으면 매칭</text>
<use href="#td-match" x="248" y="164" width="104" height="60"/>
</g>
<path class="rule" d="M200,12 L200,257"/>
</svg>
<ol class="steps">
<li>명령을 모아(MULTI) 실행해요(EXEC)</li>
<li>앱 서버는 실행 후에야 결과를 알아요</li>
<li>판단까지 맡길 땐 짧은 프로그램(Lua)을 써요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/using-commands/transactions/">Redis 트랜잭션</a> · <a href="https://redis.io/docs/latest/develop/programmability/eval-intro/">Redis Lua 스크립트</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">중복 방지: 다시 온 좋아요도 같은 매칭을 가리켜요</h2>

<section class="slide">
<h3>준호의 앱이 다시 보내도 매칭은 하나예요</h3>
<svg class="dg" viewBox="0 0 400 280" role="img" aria-label="준호의 첫 요청 때는 매칭 칸이 비어서 카드를 넣었다. 같은 요청이 다시 왔을 때는 이미 카드가 있어 원래 카드만 남긴다.">
<rect class="line" x="6" y="6" width="189" height="268" rx="12"/><rect class="line" x="205" y="6" width="189" height="268" rx="12"/>
<g class="td-art">
<text class="label center" x="100" y="26">준호의 첫 요청</text>
<use href="#td-jun" x="77" y="39" width="46" height="48"/>
<text class="chip" x="100" y="102">내 좋아요 발견</text>
<rect class="navy" x="15" y="131" width="170" height="105" rx="12"/><rect class="sky" x="15" y="125" width="170" height="105" rx="12"/><rect class="navy" x="23" y="133" width="154" height="90" rx="12"/>
<use href="#td-match" x="29" y="138" width="142" height="78"/>
<text class="chip" x="100" y="257">저장 성공 · OK</text>
<text class="label center" x="300" y="26">준호의 재요청</text>
<use href="#td-jun" x="277" y="39" width="46" height="48"/>
<text class="chip" x="300" y="102">내 좋아요 발견</text>
<rect class="navy" x="215" y="131" width="170" height="105" rx="12"/><rect class="sky" x="215" y="125" width="170" height="105" rx="12"/><rect class="navy" x="223" y="133" width="154" height="90" rx="12"/>
<use href="#td-match" x="229" y="138" width="142" height="78"/>
<text class="chip" x="300" y="257">저장 안 함 · nil</text>
</g>
<path class="rule" d="M200,12 L200,272"/>
</svg>
<ol class="steps">
<li>저장은 됐지만 앱이 답을 못 받아 다시 보내요</li>
<li>Redis는 둘의 매칭 칸이 빌 때만 써요 (SET NX)</li>
<li>두 서버가 같은 이름(키)으로 저장해야 해요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/set/">Redis SET의 NX 조건</a></p>
</section>

<section class="slide">
<h3>서버를 나눠도 한 쌍의 기록은 같은 칸에 둬요</h3>
<svg class="dg" viewBox="0 0 400 302" role="img" aria-label="Redis Cluster의 해시 슬롯 하나에 두 방향의 좋아요와 매칭 카드가 함께 있다. 세 키의 중괄호 안에 같은 회원 번호 쌍을 작은 번호부터 적은 예시다.">
<rect class="line" x="6" y="6" width="388" height="290" rx="12"/>
<g class="td-art">
<use href="#td-me" x="27" y="13" width="48" height="52"/><text class="chip" x="110" y="42">나 · 1번</text><use href="#td-jun" x="228" y="13" width="48" height="52"/><text class="chip" x="324" y="42">준호 · 2번</text>
<rect class="navy" x="12" y="80" width="376" height="207" rx="12"/><rect class="sky" x="12" y="74" width="376" height="207" rx="12"/>
<text class="chip ink" x="200" y="94">Redis Cluster · 같은 칸(해시 슬롯)</text>
<rect class="milk" x="23" y="113" width="176" height="36" rx="8"/><text class="chip ink" x="111" y="130">{1-2}:좋아요:1→2</text><rect class="milk" x="213" y="117" width="160" height="36" rx="8"/><text class="chip ink" x="293" y="135">1번이 2번에게</text>
<rect class="milk" x="23" y="167" width="176" height="36" rx="8"/><text class="chip ink" x="111" y="184">{1-2}:좋아요:2→1</text><rect class="milk" x="213" y="171" width="160" height="36" rx="8"/><text class="chip ink" x="293" y="189">2번이 1번에게</text>
<rect class="milk" x="23" y="221" width="176" height="36" rx="8"/><text class="chip ink" x="111" y="238">{1-2}:매칭</text><rect class="milk" x="213" y="225" width="160" height="36" rx="8"/><text class="chip ink" x="293" y="243">둘의 매칭 기록</text>
</g>
</svg>
<ol class="steps">
<li>여러 서버에 나눠 담을 때예요 (Redis Cluster)</li>
<li>칸(해시 슬롯)이 다르면 묶어 실행할 수 없어요</li>
<li>작은 번호부터 {1-2}로 통일해요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/#hash-tags">Redis Cluster 해시 태그</a></p>
</section>
</div>

</div>
