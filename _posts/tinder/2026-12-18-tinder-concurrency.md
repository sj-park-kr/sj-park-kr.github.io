---
layout: post
product_ui: true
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
<!-- 1편과 같은 가상 프로필과 내 위치 표시. -->
<clipPath id="td-crop"><circle cx="24" cy="26" r="23"/></clipPath>
<symbol id="td-jun" viewBox="0 0 48 52"><g clip-path="url(#td-crop)"><image href="/assets/images/tinder-profiles.webp" x="-48" y="2" width="96" height="96"/></g></symbol>
<symbol id="td-me" viewBox="0 0 48 52"><circle cx="24" cy="26" r="23" class="td-location"/><circle cx="24" cy="26" r="12" class="td-dot"/></symbol>
<marker class="product-art" id="td-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="ink" d="M0,0 L10,5 L0,10 z"/></marker>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">중복 매칭: 한 번씩 눌렀는데 준호가 두 번 떠요</h2>

<section class="slide">
<h3>서로의 프로필에서 동시에 하트를 눌러요</h3>
<svg class="dg" viewBox="0 0 400 279" role="img" aria-label="내 화면에는 준호가 보이고 준호 화면에는 내가 보인다. 두 사람이 하트를 누르자 내 매칭 목록에 준호가 두 번 뜨는 설계 예시다.">
<g class="product-art">
<rect class="surface" x="10" y="8" width="184" height="184" rx="12"/><text class="big" x="102" y="32">내 화면</text>
<use href="#td-jun" x="72" y="47" width="60" height="64"/><text class="big" x="102" y="128">준호</text>
<rect class="selected" x="20" y="146" width="164" height="36" rx="12"/><text class="big white" x="102" y="164">♥ 좋아요</text>
<rect class="surface" x="206" y="8" width="184" height="184" rx="12"/><text class="big" x="298" y="32">준호 화면</text>
<use href="#td-me" x="268" y="47" width="60" height="64"/><text class="big" x="298" y="128">나</text>
<rect class="selected" x="216" y="146" width="164" height="36" rx="12"/><text class="big white" x="298" y="164">♥ 좋아요</text>
<rect class="surface" x="10" y="204" width="380" height="66" rx="12"/><text class="big" x="80" y="237">내 매칭 목록</text>
<use href="#td-jun" x="155" y="214" width="42" height="46"/><text class="big" x="224" y="237">준호</text>
<use href="#td-jun" x="275" y="214" width="42" height="46"/><text class="big" x="344" y="237">준호</text>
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
<g class="product-art">
<use href="#td-me" x="30" y="8" width="40" height="44"/><text class="chip" x="63" y="68">내 요청 · A</text>
<use href="#td-jun" x="330" y="8" width="40" height="44"/><text class="chip" x="337" y="68">준호 요청 · B</text>
<rect class="surface" x="129" y="23" width="142" height="40" rx="12"/><text class="big" x="200" y="43">좋아요 기록</text>
<path class="line dash" d="M32,90V267 M200,70V267 M368,90V267"/>
<text class="chip" x="116" y="108">① A가 내 기록을 써요</text><path class="line" d="M32,125H200" marker-end="url(#td-tip)"/>
<text class="chip" x="284" y="152">② B가 준호 기록을 써요</text><path class="line" d="M368,169H200" marker-end="url(#td-tip)"/>
<text class="chip" x="116" y="196">③ A가 준호 기록을 봐요</text><path class="line" d="M200,213H32" marker-end="url(#td-tip)"/>
<text class="chip" x="284" y="240">④ B가 내 기록을 봐요</text><path class="line" d="M200,257H368" marker-end="url(#td-tip)"/>
<rect class="surface" x="11" y="280" width="182" height="66" rx="12"/><use href="#td-jun" x="23" y="291" width="40" height="44"/><text class="chip" x="124" y="313">A가 만든 매칭</text>
<rect class="surface" x="207" y="280" width="182" height="66" rx="12"/><use href="#td-jun" x="219" y="291" width="40" height="44"/><text class="chip" x="320" y="313">B가 만든 매칭</text>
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
<g class="product-art">
<rect class="surface" x="6" y="6" width="388" height="216" rx="12"/>
<text class="label center" x="200" y="25">따로 실행 · 매칭 2건</text>
<text class="chip" x="44" y="50">서버 A</text><text class="chip" x="200" y="50">Redis</text><text class="chip" x="356" y="50">서버 B</text>
<path class="line dash" d="M32,64V213 M200,64V213 M368,64V213"/>
<text class="chip" x="116" y="76">① A가 내 기록을 써요</text><path class="line" d="M32,92H200" marker-end="url(#td-tip)"/>
<text class="chip" x="284" y="118">② B가 준호 기록을 써요</text><path class="line" d="M368,134H200" marker-end="url(#td-tip)"/>
<text class="chip" x="116" y="160">③ A가 준호 기록을 봐요</text><path class="line" d="M200,176H32" marker-end="url(#td-tip)"/>
<text class="chip" x="284" y="197">④ B가 내 기록을 봐요</text><path class="line" d="M200,213H368" marker-end="url(#td-tip)"/>
<path class="rule" d="M12,225 H388"/>
<rect class="surface" x="6" y="228" width="388" height="216" rx="12"/>
<text class="label center" x="200" y="247">저장과 확인을 묶으면 매칭 1건</text>
<text class="chip" x="44" y="272">서버 A</text><text class="chip" x="200" y="272">Redis</text><text class="chip" x="356" y="272">서버 B</text>
<path class="line dash" d="M32,286V435 M200,286V435 M368,286V435"/>
<rect class="highlight" x="40" y="280" width="152" height="80" rx="12"/><rect class="highlight" x="208" y="366" width="152" height="74" rx="12"/>
<text class="chip" x="116" y="298">① A가 내 기록을 써요</text><path class="line" d="M32,314H200" marker-end="url(#td-tip)"/>
<text class="chip" x="116" y="340">② 준호 기록이 없어요</text><path class="line" d="M200,356H32" marker-end="url(#td-tip)"/>
<text class="chip" x="284" y="382">③ B가 준호 기록을 써요</text><path class="line" d="M368,398H200" marker-end="url(#td-tip)"/>
<text class="chip" x="284" y="419">④ B가 내 기록을 봐요</text><path class="line" d="M200,435H368" marker-end="url(#td-tip)"/>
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
<svg class="dg" viewBox="0 0 400 258" role="img" aria-label="MULTI와 EXEC로 기록과 조회를 묶으면 앱 서버가 조회 결과를 보고 매칭을 결정한다. Lua 스크립트는 Redis 안에서 그 결과에 따라 매칭 카드까지 만들 수 있다.">
<g class="product-art">
<text class="big" x="102" y="25">MULTI / EXEC</text>
<rect class="surface" x="10" y="49" width="184" height="104" rx="12"/><text class="big" x="102" y="71">Redis</text>
<text class="chip" x="102" y="102">준호의 좋아요 저장</text>
<text class="chip" x="102" y="131">내 좋아요 확인</text>
<rect class="surface" x="10" y="163" width="184" height="84" rx="12"/><text class="chip" x="102" y="183">앱 서버에서 판단</text>
<rect class="selected" x="20" y="201" width="164" height="36" rx="12"/><text class="big white" x="102" y="219">있으면 매칭</text>
<text class="big" x="298" y="25">Lua 스크립트</text>
<rect class="surface" x="206" y="49" width="184" height="198" rx="12"/><text class="big" x="298" y="71">Redis</text>
<text class="chip" x="298" y="102">준호의 좋아요 저장</text>
<text class="chip" x="298" y="131">내 좋아요 확인</text>
<text class="chip" x="298" y="183">Redis에서 판단</text>
<rect class="selected" x="216" y="201" width="164" height="36" rx="12"/><text class="big white" x="298" y="219">있으면 매칭</text>
</g>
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
<svg class="dg" viewBox="0 0 400 265" role="img" aria-label="회원 1번과 2번의 매칭 키는 {1-2}:매칭이다. 준호의 첫 요청 때는 매칭 칸이 비어서 카드를 넣었다. 같은 요청이 다시 왔을 때는 이미 카드가 있어 원래 카드만 남긴다.">
<g class="product-art">
<rect class="surface" x="10" y="8" width="184" height="248" rx="12"/><text class="big" x="102" y="32">준호의 첫 요청</text>
<use href="#td-jun" x="78" y="50" width="48" height="52"/><text class="chip" x="102" y="120">내 좋아요 발견</text>
<text class="big" x="102" y="153">{1-2}:매칭</text>
<text class="chip" x="102" y="183">저장 전 0건</text>
<rect class="selected" x="20" y="208" width="164" height="36" rx="12"/><text class="big white" x="102" y="226">저장 · OK</text>
<rect class="surface" x="206" y="8" width="184" height="248" rx="12"/><text class="big" x="298" y="32">준호의 재요청</text>
<use href="#td-jun" x="274" y="50" width="48" height="52"/><text class="chip" x="298" y="120">내 좋아요 발견</text>
<text class="big" x="298" y="153">{1-2}:매칭</text>
<text class="chip" x="298" y="183">저장 전 1건</text>
<rect class="highlight" x="216" y="208" width="164" height="36" rx="12"/><text class="big" x="298" y="226">유지 · nil</text>
</g>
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
<svg class="dg" viewBox="0 0 400 274" role="img" aria-label="Redis Cluster의 해시 슬롯 하나에 두 방향의 좋아요와 매칭 카드가 함께 있다. 세 키의 중괄호 안에 같은 회원 번호 쌍을 작은 번호부터 적은 예시다.">
<g class="product-art">
<use href="#td-me" x="30" y="10" width="48" height="52"/><text class="big" x="126" y="36">나 · 1번</text>
<use href="#td-jun" x="226" y="10" width="48" height="52"/><text class="big" x="322" y="36">준호 · 2번</text>
<rect class="surface" x="10" y="76" width="380" height="188" rx="12"/><text class="big" x="200" y="103">Redis Cluster · 같은 칸(해시 슬롯)</text>
<rect class="highlight" x="23" y="126" width="196" height="36" rx="12"/><text class="big" x="121" y="144">{1-2}:좋아요:1→2</text><text class="chip" x="304" y="144">내가 준호에게</text>
<rect class="highlight" x="23" y="170" width="196" height="36" rx="12"/><text class="big" x="121" y="188">{1-2}:좋아요:2→1</text><text class="chip" x="304" y="188">준호가 나에게</text>
<rect class="highlight" x="23" y="214" width="196" height="36" rx="12"/><text class="big" x="121" y="232">{1-2}:매칭</text><text class="chip" x="304" y="232">둘의 매칭 1건</text>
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
