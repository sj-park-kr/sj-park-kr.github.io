---
layout: post
title: "틴더에서 동시에 좋아요를 누르면 어떻게 될까? Redis로 매칭 중복 막기"
description: "틴더(Tinder)를 예로 동시성 문제가 생기는 순서와 Redis 트랜잭션, Lua 스크립트, SET NX로 중복 매칭을 막는 방법을 그림으로 설명해요."
date: 2026-12-18 01:20:00 +0900
series: tinder
episode: 4
summary: "나와 준호가 동시에 좋아요를 눌렀어요. 가상의 소개팅 주선소에서 직원 둘이 같은 매칭 카드를 한 장씩 만들지 않으려면 어떻게 해야 할까요?"
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 직접 그린 1편 인물과 주선소의 매칭 카드, 서랍. -->
<radialGradient cx="32%" cy="25%" r="82%" id="td-peach" class="td-peach"><stop/><stop offset="1"/></radialGradient>
<radialGradient cx="32%" cy="25%" r="82%" id="td-rose" class="td-rose"><stop/><stop offset="1"/></radialGradient>
<radialGradient cx="32%" cy="25%" r="82%" id="td-leaf" class="td-leaf"><stop/><stop offset="1"/></radialGradient>
<linearGradient x2="0" y2="1" id="td-oak" class="td-oak"><stop/><stop offset="1"/></linearGradient>
<linearGradient x2="0" y2="1" id="td-honey" class="td-honey"><stop/><stop offset="1"/></linearGradient>
<linearGradient x2="0" y2="1" id="td-blue" class="td-blue"><stop/><stop offset="1"/></linearGradient>
<linearGradient x2="0" y2="1" id="td-hair" class="td-hair"><stop/><stop offset="1"/></linearGradient>
<symbol id="td-me" class="td-art" viewBox="0 0 48 52"><circle class="blue" cx="24" cy="29" r="21"/><rect class="hair" x="7" y="6" width="34" height="36" rx="16"/><path class="peach" d="M8 24C8 13 40 12 40 24V30C40 48 8 48 8 30Z"/><path class="hair" d="M7 24Q5 7 24 7Q43 7 41 24Z"/><rect class="blue" x="6" y="5" width="36" height="16" rx="8"/><rect class="navy" x="4" y="15" width="40" height="7" rx="3"/><circle class="navy" cx="18" cy="29" r="1.7"/><circle class="navy" cx="30" cy="29" r="1.7"/><circle class="blush" cx="13" cy="33" r="2"/><circle class="blush" cx="35" cy="33" r="2"/><path class="smile" d="M21 35q3 3 6 0"/></symbol>
<symbol id="td-jun" class="td-art" viewBox="0 0 48 52"><circle class="leaf" cx="24" cy="29" r="21"/><rect class="hair" x="7" y="6" width="34" height="36" rx="16"/><path class="peach" d="M8 24C8 13 40 12 40 24V30C40 48 8 48 8 30Z"/><path class="hair" d="M7 24Q1 16 11 10Q13 2 23 6Q33 0 38 10Q46 16 40 25L32 18Q29 24 24 20Q18 25 14 20Z"/><circle class="navy" cx="18" cy="29" r="1.7"/><circle class="navy" cx="30" cy="29" r="1.7"/><circle class="blush" cx="13" cy="33" r="2"/><circle class="blush" cx="35" cy="33" r="2"/><path class="smile" d="M21 35q3 3 6 0"/></symbol>
<symbol id="td-clerk" class="td-art" viewBox="0 0 60 70"><path class="blue" d="M3 70Q3 47 30 47T57 70Z"/><path class="milk" d="M18 49L30 64L42 49Z"/><circle class="hair" cx="30" cy="26" r="23"/><rect class="peach" x="10" y="13" width="40" height="38" rx="18"/><path class="hair" d="M8 26Q4 1 29 2T52 26L35 13Q24 23 8 26"/><circle class="navy" cx="22" cy="31" r="2"/><circle class="navy" cx="38" cy="31" r="2"/><path class="smile" d="M15 27h13v5a6.5 6.5 0 0 1-13 0ZM32 27h13v5a6.5 6.5 0 0 1-13 0ZM28 30h4M26 42q4 4 8 0"/></symbol>
<symbol id="td-match" class="td-art" viewBox="0 0 142 78">
<rect class="oak" x="1" y="5" width="140" height="72" rx="12"/><rect class="milk" x="1" y="1" width="140" height="72" rx="12"/>
<use href="#td-me" x="6" y="5" width="47" height="50"/><use href="#td-jun" x="89" y="5" width="47" height="50"/>
<path class="rose" d="M71 44C66 39 53 33 57 24Q62 14 71 23Q80 14 85 24C89 33 76 39 71 44"/>
<rect class="butter" x="20" y="56" width="102" height="10" rx="5"/>
</symbol>
<symbol id="td-drawer" class="td-art" viewBox="0 0 176 52">
<rect class="oak" y="5" width="176" height="47" rx="7"/><rect class="honey" width="176" height="47" rx="7"/>
<rect class="milk" x="9" y="5" width="158" height="26" rx="5"/><rect class="oak" x="68" y="35" width="40" height="7" rx="4"/>
</symbol>
<marker id="td-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">동시 요청: 같은 매칭 카드가 두 장 생겨요</h2>

<section class="slide">
<h3>동시에 누르면 두 직원이 따로 처리해요</h3>
<svg class="dg" viewBox="0 0 400 218" role="img" aria-label="나와 준호가 서로에게 보낸 좋아요를 주선소 직원 두 명이 동시에 하나씩 받는다.">
<rect class="line" x="6" y="6" width="388" height="206" rx="12"/>
<g class="td-art">
<use href="#td-me" x="71" y="10" width="54" height="57"/><text class="chip" x="56" y="47">나</text>
<path class="line" d="M98,70V131" marker-end="url(#td-tip)"/><text class="chip" x="142" y="91">준호에게</text><text class="chip" x="142" y="111">좋아요</text>
<use href="#td-clerk" x="75" y="134" width="46" height="52"/><text class="chip" x="98" y="200">내 담당</text>
<use href="#td-jun" x="275" y="10" width="54" height="57"/><text class="chip" x="260" y="47">준호</text>
<path class="line" d="M302,70V131" marker-end="url(#td-tip)"/><text class="chip" x="346" y="91">나에게</text><text class="chip" x="346" y="111">좋아요</text>
<use href="#td-clerk" x="279" y="134" width="46" height="52"/><text class="chip" x="302" y="200">준호 담당</text>
</g>
</svg>
<ol class="steps">
<li>가상 주선소에서 이번엔 동시에 눌러 봐요</li>
<li>처음엔 서로 보낸 좋아요가 없어요</li>
<li>직원(서버)은 서로의 진행 상황을 몰라요</li>
</ol>
</section>

<section class="slide">
<h3>두 직원이 먼저 적으면 둘 다 짝을 찾아요</h3>
<svg class="dg" viewBox="0 0 400 402" role="img" aria-label="내 담당과 준호 담당이 차례로 좋아요를 기록한 뒤 상대의 기록을 각각 발견한다. 두 직원이 같은 매칭 카드를 한 장씩 만드는 예시다.">
<rect class="line" x="6" y="6" width="388" height="390" rx="12"/>
<g class="td-art">
<use href="#td-clerk" x="12" y="12" width="40" height="48"/><use href="#td-drawer" x="128" y="15" width="144" height="43"/><use href="#td-clerk" x="348" y="12" width="40" height="48"/>
<text class="chip ink" x="200" y="30">선택 기록</text>
<text class="chip" x="45" y="75">내 담당</text><text class="chip" x="355" y="75">준호 담당</text>
<path class="line dash" d="M32,90V267 M200,70V267 M368,90V267"/>
<text class="chip" x="116" y="108">① 내 좋아요 저장</text><path class="line" d="M32,125H200" marker-end="url(#td-tip)"/>
<text class="chip" x="284" y="152">② 준호의 좋아요 저장</text><path class="line" d="M368,169H200" marker-end="url(#td-tip)"/>
<text class="chip" x="116" y="196">③ 준호의 하트 있음</text><path class="line" d="M200,213H32" marker-end="url(#td-tip)"/>
<text class="chip" x="284" y="240">④ 내 하트 있음</text><path class="line" d="M200,257H368" marker-end="url(#td-tip)"/>
<use href="#td-match" x="39" y="277" width="142" height="78"/><use href="#td-match" x="219" y="277" width="142" height="78"/>
<text class="alert" x="200" y="378">두 직원 모두 매칭 카드를 만들어요</text>
</g>
</svg>
<ol class="steps">
<li>직원은 좋아요를 적고 상대 기록을 찾아요</li>
<li>둘 다 적고 나면 서로의 좋아요가 보여요</li>
<li>같은 매칭 카드가 두 장 생겨요 (예시)</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">실행 순서: 기록과 확인을 한 묶음으로 처리해요</h2>

<section class="slide">
<h3>한 직원이 확인을 마쳐야 다음 직원이 적어요</h3>
<svg class="dg" viewBox="0 0 400 402" role="img" aria-label="Redis에서 내 요청의 기록과 확인을 먼저 끝낸다. 준호의 좋아요는 아직 없다. 다음으로 준호의 요청을 처리하면 내 좋아요가 있어 준호 담당만 매칭 카드를 만든다.">
<rect class="line" x="6" y="6" width="388" height="390" rx="12"/>
<g class="td-art">
<use href="#td-clerk" x="12" y="12" width="40" height="48"/><use href="#td-drawer" x="128" y="15" width="144" height="43"/><use href="#td-clerk" x="348" y="12" width="40" height="48"/>
<text class="chip ink" x="200" y="30">Redis</text>
<text class="chip" x="45" y="75">내 담당</text><text class="chip" x="355" y="75">준호 담당</text>
<path class="line dash" d="M32,90V267 M200,70V267 M368,90V267"/>
<rect class="sky" x="40" y="90" width="152" height="80" rx="12"/><rect class="grass" x="208" y="179" width="152" height="80" rx="12"/>
<text class="chip ink" x="116" y="108">① 내 좋아요 저장</text><path class="line" d="M32,125H200" marker-end="url(#td-tip)"/>
<text class="chip ink" x="116" y="152">② 준호의 하트 없음</text><path class="line" d="M200,169H32" marker-end="url(#td-tip)"/>
<text class="chip ink" x="284" y="196">③ 준호의 좋아요 저장</text><path class="line" d="M368,213H200" marker-end="url(#td-tip)"/>
<text class="chip ink" x="284" y="240">④ 내 하트 있음</text><path class="line" d="M200,257H368" marker-end="url(#td-tip)"/>
<text class="chip" x="110" y="291">내 담당은 매칭 안 함</text><use href="#td-match" x="214" y="277" width="142" height="78"/>
<text class="chip title" x="200" y="378">준호 담당만 매칭 카드를 만들어요</text>
</g>
</svg>
<ol class="steps">
<li>직원이 저장과 조회를 묶어 저장 서버로 보내요</li>
<li>이 서버(Redis)는 한 묶음씩 처리해요</li>
<li>중간에 끼어들 수 없어요 (원자적 실행)</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/using-commands/transactions/">Redis 트랜잭션</a></p>
</section>

<section class="slide">
<h3>Redis 안에서 매칭까지 끝낼 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 265" role="img" aria-label="MULTI와 EXEC로 기록과 조회를 묶으면 앱 서버가 조회 결과를 보고 매칭을 결정한다. Lua 스크립트는 Redis 안에서 그 결과에 따라 매칭 카드까지 만들 수 있다.">
<rect class="line" x="6" y="6" width="189" height="253" rx="12"/><rect class="line" x="205" y="6" width="189" height="253" rx="12"/>
<g class="td-art">
<text class="label center" x="100" y="28">MULTI / EXEC</text>
<rect class="oak" x="20" y="47" width="160" height="105" rx="12"/>
<rect class="honey" x="20" y="42" width="160" height="105" rx="12"/>
<text class="chip ink" x="100" y="61">Redis</text>
<rect class="milk" x="32" y="78" width="136" height="27" rx="6"/><text class="chip ink" x="100" y="92">준호 좋아요 기록</text>
<rect class="milk" x="32" y="110" width="136" height="27" rx="6"/><text class="chip ink" x="100" y="124">내 좋아요 확인</text>
<text class="chip" x="100" y="172">직원이 결과를 보고</text>
<text class="chip" x="100" y="193">좋아요가 있으면 매칭</text>
<use href="#td-match" x="60" y="201" width="80" height="44"/>
<text class="label center" x="300" y="28">Lua 스크립트</text>
<rect class="oak" x="220" y="47" width="160" height="194" rx="12"/>
<rect class="honey" x="220" y="42" width="160" height="194" rx="12"/>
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
<li>실행이 끝나면 직원이 결과를 보고 판단해요</li>
<li>판단까지 맡길 땐 짧은 프로그램(Lua)을 써요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/using-commands/transactions/">Redis 트랜잭션</a> · <a href="https://redis.io/docs/latest/develop/programmability/eval-intro/">Redis Lua 스크립트</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">중복 방지: 다시 온 좋아요도 같은 서랍에서 처리해요</h2>

<section class="slide">
<h3>같은 요청이 또 와도 빈칸에만 카드를 넣어요</h3>
<svg class="dg" viewBox="0 0 400 280" role="img" aria-label="준호의 첫 요청 때는 매칭 칸이 비어서 카드를 넣었다. 같은 요청이 다시 왔을 때는 이미 카드가 있어 원래 카드만 남긴다.">
<rect class="line" x="6" y="6" width="189" height="268" rx="12"/><rect class="line" x="205" y="6" width="189" height="268" rx="12"/>
<g class="td-art">
<text class="label center" x="100" y="26">준호의 첫 요청</text>
<use href="#td-jun" x="77" y="39" width="46" height="48"/>
<text class="chip" x="100" y="102">내 좋아요 발견</text>
<rect class="oak" x="15" y="131" width="170" height="105" rx="12"/><rect class="honey" x="15" y="125" width="170" height="105" rx="12"/><rect class="cavity" x="23" y="133" width="154" height="90" rx="12"/>
<use href="#td-match" x="29" y="138" width="142" height="78"/>
<text class="chip" x="100" y="257">빈칸에 첫 카드 저장</text>
<text class="label center" x="300" y="26">준호의 재요청</text>
<use href="#td-jun" x="277" y="39" width="46" height="48"/>
<text class="chip" x="300" y="102">내 좋아요 발견</text>
<rect class="oak" x="215" y="131" width="170" height="105" rx="12"/><rect class="honey" x="215" y="125" width="170" height="105" rx="12"/><rect class="cavity" x="223" y="133" width="154" height="90" rx="12"/>
<use href="#td-match" x="229" y="138" width="142" height="78"/>
<text class="chip" x="300" y="257">이미 있어요 · 유지</text>
</g>
<path class="rule" d="M200,12 L200,272"/>
</svg>
<ol class="steps">
<li>저장은 됐지만 앱이 답을 못 받아 다시 보내요</li>
<li>Redis는 둘의 매칭 칸이 빌 때만 써요 (SET NX)</li>
<li>두 직원이 같은 칸을 써야 중복을 막아요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/set/">Redis SET의 NX 조건</a></p>
</section>

<section class="slide">
<h3>서버를 나눠도 한 쌍의 기록은 같은 칸에 둬요</h3>
<svg class="dg" viewBox="0 0 400 302" role="img" aria-label="Redis Cluster의 해시 슬롯 하나에 두 방향의 좋아요와 매칭 카드가 함께 있다. 세 키의 중괄호 안에 같은 회원 번호 쌍을 작은 번호부터 적은 예시다.">
<rect class="line" x="6" y="6" width="388" height="290" rx="12"/>
<g class="td-art">
<use href="#td-me" x="27" y="13" width="48" height="52"/><text class="chip" x="110" y="42">나 · 1번</text><use href="#td-jun" x="228" y="13" width="48" height="52"/><text class="chip" x="324" y="42">준호 · 2번</text>
<rect class="oak" x="12" y="80" width="376" height="207" rx="12"/><rect class="honey" x="12" y="74" width="376" height="207" rx="12"/>
<text class="chip ink" x="200" y="94">Redis Cluster · 같은 칸(해시 슬롯)</text>
<use href="#td-drawer" x="23" y="112" width="176" height="52"/><text class="chip ink" x="111" y="130">{1-2}:좋아요:1→2</text><rect class="milk" x="213" y="117" width="160" height="36" rx="8"/><text class="chip ink" x="293" y="135">1번이 2번에게</text>
<use href="#td-drawer" x="23" y="166" width="176" height="52"/><text class="chip ink" x="111" y="184">{1-2}:좋아요:2→1</text><rect class="milk" x="213" y="171" width="160" height="36" rx="8"/><text class="chip ink" x="293" y="189">2번이 1번에게</text>
<use href="#td-drawer" x="23" y="220" width="176" height="52"/><text class="chip ink" x="111" y="238">{1-2}:매칭</text><rect class="milk" x="213" y="225" width="160" height="36" rx="8"/><text class="chip ink" x="293" y="243">둘의 매칭 카드</text>
</g>
</svg>
<ol class="steps">
<li>여러 서버에 나눠 담을 때예요 (Redis Cluster)</li>
<li>칸(해시 슬롯)이 다르면 묶어 실행할 수 없어요</li>
<li>이름표마다 같은 {1-2}를 넣어 칸을 맞춰요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/#hash-tags">Redis Cluster 해시 태그</a></p>
</section>
</div>

</div>
