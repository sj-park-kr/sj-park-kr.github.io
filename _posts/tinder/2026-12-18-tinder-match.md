---
layout: post
title: "틴더에서 서로 좋아요를 누르면 어떻게 매칭될까?"
description: "틴더(Tinder) 매칭 조건을 소개팅 주선소로 설명해요. 서버가 좋아요를 누른 사람과 상대를 기록한 뒤 두 사람을 바꿔 조회해 서로를 골랐는지 확인하는 과정을 그림으로 따라가요."
date: 2026-12-18 01:10:00 +0900
series: tinder
episode: 3
summary: "준호가 내게 좋아요를 보내면 주선소 직원은 내 장부에서 준호를 찾아요. 내가 준호에게 보낸 좋아요까지 확인하면 두 사람의 이름을 한 카드에 적어요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 1편의 미니어처 인물과 직접 그린 하트 -->
<radialGradient cx="32%" cy="25%" r="82%" id="td-peach" class="td-peach"><stop/><stop offset="1"/></radialGradient>
<radialGradient cx="32%" cy="25%" r="82%" id="td-rose" class="td-rose"><stop/><stop offset="1"/></radialGradient>
<radialGradient cx="32%" cy="25%" r="82%" id="td-leaf" class="td-leaf"><stop/><stop offset="1"/></radialGradient>
<linearGradient x2="0" y2="1" id="td-oak" class="td-oak"><stop/><stop offset="1"/></linearGradient>
<linearGradient x2="0" y2="1" id="td-honey" class="td-honey"><stop/><stop offset="1"/></linearGradient>
<linearGradient x2="0" y2="1" id="td-blue" class="td-blue"><stop/><stop offset="1"/></linearGradient>
<linearGradient x2="0" y2="1" id="td-hair" class="td-hair"><stop/><stop offset="1"/></linearGradient>
<symbol id="td-min" class="td-art" viewBox="0 0 48 52"><circle class="rose" cx="24" cy="29" r="21"/><rect class="hair" x="4" y="5" width="40" height="38" rx="16"/><rect class="hair" x="7" y="6" width="34" height="36" rx="16"/><path class="peach" d="M8 24C8 13 40 12 40 24V30C40 48 8 48 8 30Z"/><path class="hair" d="M7 26Q5 5 24 5Q43 5 41 26Q31 25 26 15Q21 24 7 26"/><circle class="navy" cx="18" cy="29" r="1.7"/><circle class="navy" cx="30" cy="29" r="1.7"/><circle class="blush" cx="13" cy="33" r="2"/><circle class="blush" cx="35" cy="33" r="2"/><path class="smile" d="M21 35q3 3 6 0"/></symbol>
<symbol id="td-me" class="td-art" viewBox="0 0 48 52"><circle class="blue" cx="24" cy="29" r="21"/><rect class="hair" x="7" y="6" width="34" height="36" rx="16"/><path class="peach" d="M8 24C8 13 40 12 40 24V30C40 48 8 48 8 30Z"/><path class="hair" d="M7 24Q5 7 24 7Q43 7 41 24Z"/><rect class="blue" x="6" y="5" width="36" height="16" rx="8"/><rect class="navy" x="4" y="15" width="40" height="7" rx="3"/><circle class="navy" cx="18" cy="29" r="1.7"/><circle class="navy" cx="30" cy="29" r="1.7"/><circle class="blush" cx="13" cy="33" r="2"/><circle class="blush" cx="35" cy="33" r="2"/><path class="smile" d="M21 35q3 3 6 0"/></symbol>
<symbol id="td-jun" class="td-art" viewBox="0 0 48 52"><circle class="leaf" cx="24" cy="29" r="21"/><rect class="hair" x="7" y="6" width="34" height="36" rx="16"/><path class="peach" d="M8 24C8 13 40 12 40 24V30C40 48 8 48 8 30Z"/><path class="hair" d="M7 24Q1 16 11 10Q13 2 23 6Q33 0 38 10Q46 16 40 25L32 18Q29 24 24 20Q18 25 14 20Z"/><circle class="navy" cx="18" cy="29" r="1.7"/><circle class="navy" cx="30" cy="29" r="1.7"/><circle class="blush" cx="13" cy="33" r="2"/><circle class="blush" cx="35" cy="33" r="2"/><path class="smile" d="M21 35q3 3 6 0"/></symbol>
<symbol id="td-clerk" class="td-art" viewBox="0 0 60 70"><path class="blue" d="M3 70Q3 47 30 47T57 70Z"/><path class="milk" d="M18 49L30 64L42 49Z"/><circle class="hair" cx="30" cy="26" r="23"/><rect class="peach" x="10" y="13" width="40" height="38" rx="18"/><path class="hair" d="M8 26Q4 1 29 2T52 26L35 13Q24 23 8 26"/><circle class="navy" cx="22" cy="31" r="2"/><circle class="navy" cx="38" cy="31" r="2"/><path class="smile" d="M15 27h13v5a6.5 6.5 0 0 1-13 0ZM32 27h13v5a6.5 6.5 0 0 1-13 0ZM28 30h4M26 42q4 4 8 0"/></symbol>
<symbol id="td-book" class="td-art" viewBox="0 0 166 196"><rect class="oak" x="4" y="5" width="160" height="188" rx="14"/><rect class="honey" x="2" y="1" width="160" height="186" rx="14"/><rect class="milk" x="10" y="6" width="146" height="174" rx="9"/><path class="measure" d="M9 19V173"/><path class="lanes" d="M20 56H150M20 114H150"/></symbol>
<symbol id="td-heart" class="td-art" viewBox="0 0 40 40"><path class="rose" d="M20 37C15 33 1 23 1 13C1 2 14 0 20 9C26 0 39 2 39 13C39 23 25 33 20 37"/><ellipse class="glint" cx="10" cy="11" rx="4" ry="3"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">매칭 조건: 서로를 골라야 해요</h2>

<section class="slide">
<h3>나만 좋아요를 누르면 아직 매칭이 안 돼요</h3>
<svg class="dg" viewBox="0 0 400 228" role="img" aria-label="나는 준호의 프로필을 오른쪽으로 밀었다. 준호는 아직 내 프로필에서 선택하지 않았다.">
<rect class="line" x="6" y="6" width="388" height="216" rx="12"/>
<g class="td-art">
<rect class="oak" x="20" y="30" width="360" height="177" rx="16"/><rect class="honey" x="20" y="25" width="360" height="177" rx="16"/><g class="lift"><rect class="grass-edge" x="35" y="42" width="157" height="148" rx="10"/><rect class="milk" x="35" y="39" width="157" height="148" rx="10"/></g><g class="lift"><rect class="grass-edge" x="208" y="42" width="157" height="148" rx="10"/><rect class="milk" x="208" y="39" width="157" height="148" rx="10"/></g><text class="chip ink title" x="114" y="60">내 화면</text><text class="chip ink title" x="286" y="60">준호 화면</text><use href="#td-jun" x="84" y="72" width="60" height="60"/><use href="#td-me" x="256" y="72" width="60" height="60"/><rect class="butter" x="49" y="143" width="130" height="28" rx="14"/><text class="chip ink" x="114" y="157">오른쪽 밀기 →</text><rect class="grass" x="221" y="143" width="130" height="28" rx="14"/><text class="chip ink" x="286" y="157">아직 선택 전</text>
</g>
</svg>
<ol class="steps">
<li>나는 준호의 사진을 오른쪽으로 밀었어요</li>
<li>틴더에선 준호도 나를 골라야 매치가 돼요</li>
</ol>
<p class="more">참고: <a href="https://tinder.com/ko/faq/">틴더 공식 FAQ의 매치 조건</a></p>
</section>

<section class="slide">
<h3>좋아요 개수만 세면 누가 보냈는지 몰라요</h3>
<svg class="dg" viewBox="0 0 400 234" role="img" aria-label="가상의 소개팅 주선소에서 준호가 받은 좋아요 한 개의 발신자는 알 수 없다. 개수만 적은 카드에는 보낸 사람의 자리가 없다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="222" rx="12"/>
<g class="td-art">
<rect class="oak" x="18" y="33" width="364" height="176" rx="16"/><rect class="honey" x="18" y="28" width="364" height="176" rx="16"/><use href="#td-clerk" x="29" y="57" width="82" height="82"/><text class="chip ink title" x="70" y="151">직원</text><g class="lift"><rect class="grass-edge" x="135" y="46" width="229" height="143" rx="10"/><rect class="milk" x="135" y="43" width="229" height="143" rx="10"/></g><use href="#td-jun" x="148" y="62" width="76" height="76"/><text class="chip ink title" x="186" y="151">준호</text><text class="chip ink title" x="290" y="73">받은 좋아요</text><use href="#td-heart" x="252" y="94" width="36" height="36"/><text class="chip ink title" x="312" y="112">1개</text><rect class="butter" x="235" y="141" width="110" height="28" rx="14"/><text class="chip ink" x="290" y="155">보낸 사람 ?</text>
</g>
</svg>
<ol class="steps">
<li>가상의 소개팅 주선소를 설계해 봐요</li>
<li>준호가 나를 고른 상황을 가정해요 (예시)</li>
<li>준호가 받은 하트가 내 것일 때만 짝이 돼요</li>
</ol>
</section>

</div>

<div class="slide-group">
<h2 class="slide-group-title">선택 기록: 누른 사람과 상대를 구분해요</h2>

<section class="slide">
<h3>직원은 내가 누구를 골랐는지 적어요</h3>
<svg class="dg" viewBox="0 0 400 236" role="img" aria-label="내가 준호에게 보낸 좋아요와 민지에게 보낸 패스가 내 선택 기록에 나란히 남는다.">
<rect class="line" x="6" y="6" width="388" height="224" rx="12"/>
<g class="td-art">
<use href="#td-book" x="203" y="20" width="166" height="196"/><use href="#td-me" x="224" y="28" width="42" height="42"/><text class="chip ink title" x="308" y="49">내 장부</text><use href="#td-min" x="224" y="84" width="42" height="42"/><text class="chip ink" x="285" y="105">민지</text><text class="chip ink" x="328" y="105">패스</text><use href="#td-jun" x="224" y="142" width="42" height="42"/><text class="chip ink" x="285" y="163">준호</text><text class="chip ink" x="328" y="163">좋아요</text><use href="#td-clerk" x="48" y="43" width="100" height="100"/><text class="chip ink title" x="98" y="155">직원</text><rect class="navy" x="48" y="177" width="100" height="28" rx="14"/><text class="chip white" x="98" y="191">선택 접수</text>
</g>
</svg>
<ol class="steps">
<li>직원(서버)이 내 좋아요를 먼저 받아요</li>
<li>왼쪽으로 넘긴 민지는 패스로 남겨요</li>
<li>내 장부엔 준호 옆에 좋아요를 적어요</li>
</ol>
</section>

<section class="slide">
<h3>직원은 준호 장부에서 나를 찾아요</h3>
<svg class="dg" viewBox="0 0 400 285" role="img" aria-label="내가 준호에게 좋아요를 보냈다. 직원이 누른 사람에 준호를 놓고 상대에 나를 놓아 찾아보니 아직 기록이 없다.">
<rect class="line" x="6" y="6" width="388" height="273" rx="12"/>
<g class="td-art">
<rect class="oak" x="20" y="20" width="360" height="181" rx="16"/><rect class="honey" x="20" y="15" width="360" height="181" rx="16"/><text class="chip ink title" x="84" y="38">장부 주인</text><text class="chip ink title" x="185" y="38">상대</text><text class="chip ink title" x="302" y="38">선택</text>
<g class="lift"><rect class="grass-edge" x="34" y="57" width="332" height="54" rx="10"/><rect class="butter" x="34" y="54" width="332" height="54" rx="10"/></g><use href="#td-me" x="40" y="57" width="44" height="44"/><text class="chip ink title" x="105" y="81">나</text><use href="#td-jun" x="141" y="57" width="44" height="44"/><text class="chip ink title" x="205" y="81">준호</text><use href="#td-heart" x="248" y="67" width="28" height="28"/><text class="chip ink title" x="308" y="81">좋아요</text>
<g class="lift"><rect class="grass-edge" x="34" y="123" width="332" height="54" rx="10"/><rect class="milk" x="34" y="120" width="332" height="54" rx="10"/></g><use href="#td-jun" x="40" y="123" width="44" height="44"/><text class="chip ink title" x="105" y="147">준호</text><use href="#td-me" x="141" y="123" width="44" height="44"/><text class="chip ink title" x="205" y="147">나</text><text class="chip ink title" x="308" y="147">기록 없음</text>
<rect class="navy" x="104" y="223" width="192" height="28" rx="14"/><text class="chip white" x="200" y="237">준호가 나를 골랐을까?</text>
</g>
</svg>
<ol class="steps">
<li>직원은 장부 주인과 상대를 바꿔서 찾아요</li>
<li>준호가 나를 고른 기록은 아직 없어요</li>
<li>직원은 내 좋아요를 그대로 보관해요</li>
</ol>
</section>

</div>

<div class="slide-group">
<h2 class="slide-group-title">매칭 카드: 두 사람의 선택을 맞춰 봐요</h2>

<section class="slide">
<h3>준호가 나를 고르면 내 선택을 확인해요</h3>
<svg class="dg" viewBox="0 0 400 336" role="img" aria-label="준호가 나에게 좋아요를 보냈다. 직원은 내 선택 중 민지에게 보낸 패스를 건너뛰고 준호에게 보낸 좋아요를 찾는다.">
<rect class="line" x="6" y="6" width="388" height="324" rx="12"/>
<g class="td-art">
<rect class="oak" x="20" y="20" width="360" height="247" rx="16"/><rect class="honey" x="20" y="15" width="360" height="247" rx="16"/><text class="chip ink title" x="84" y="38">장부 주인</text><text class="chip ink title" x="185" y="38">상대</text><text class="chip ink title" x="302" y="38">선택</text>
<g class="lift"><rect class="grass-edge" x="34" y="57" width="332" height="54" rx="10"/><rect class="butter" x="34" y="54" width="332" height="54" rx="10"/></g><use href="#td-me" x="40" y="57" width="44" height="44"/><text class="chip ink title" x="105" y="81">나</text><use href="#td-jun" x="141" y="57" width="44" height="44"/><text class="chip ink title" x="205" y="81">준호</text><use href="#td-heart" x="248" y="67" width="28" height="28"/><text class="chip ink title" x="308" y="81">좋아요</text>
<g class="lift"><rect class="grass-edge" x="34" y="123" width="332" height="54" rx="10"/><rect class="milk" x="34" y="120" width="332" height="54" rx="10"/></g><use href="#td-me" x="40" y="123" width="44" height="44"/><text class="chip ink title" x="105" y="147">나</text><use href="#td-min" x="141" y="123" width="44" height="44"/><text class="chip ink title" x="205" y="147">민지</text><text class="chip ink title" x="308" y="147">패스</text>
<g class="lift"><rect class="grass-edge" x="34" y="189" width="332" height="54" rx="10"/><rect class="milk" x="34" y="186" width="332" height="54" rx="10"/></g><use href="#td-jun" x="40" y="189" width="44" height="44"/><text class="chip ink title" x="105" y="213">준호</text><use href="#td-me" x="141" y="189" width="44" height="44"/><text class="chip ink title" x="205" y="213">나</text><use href="#td-heart" x="248" y="199" width="28" height="28"/><text class="chip ink title" x="308" y="213">좋아요</text>
<rect class="navy" x="78" y="283" width="244" height="28" rx="14"/><text class="chip white" x="200" y="297">① 준호 장부에 기록　② 내 장부 확인</text>
</g>
</svg>
<ol class="steps">
<li>이제 준호도 나에게 좋아요를 보냈어요</li>
<li>직원은 준호 장부에 좋아요를 적어요</li>
<li>직원은 내 장부에서 준호의 줄만 확인해요</li>
</ol>
</section>

<section class="slide">
<h3>서로 좋아요를 보내면 한 쌍이 돼요</h3>
<svg class="dg" viewBox="0 0 400 321" role="img" aria-label="나와 준호가 서로에게 보낸 좋아요 두 개와 주선소 직원이 두 사람을 함께 적은 매칭 카드 한 장이다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="309" rx="12"/>
<g class="td-art">
<rect class="oak" x="20" y="20" width="360" height="181" rx="16"/><rect class="honey" x="20" y="15" width="360" height="181" rx="16"/><text class="chip ink title" x="84" y="38">장부 주인</text><text class="chip ink title" x="185" y="38">상대</text><text class="chip ink title" x="302" y="38">선택</text>
<g class="lift"><rect class="grass-edge" x="34" y="57" width="332" height="54" rx="10"/><rect class="milk" x="34" y="54" width="332" height="54" rx="10"/></g><use href="#td-me" x="40" y="57" width="44" height="44"/><text class="chip ink title" x="105" y="81">나</text><use href="#td-jun" x="141" y="57" width="44" height="44"/><text class="chip ink title" x="205" y="81">준호</text><use href="#td-heart" x="248" y="67" width="28" height="28"/><text class="chip ink title" x="308" y="81">좋아요</text>
<g class="lift"><rect class="grass-edge" x="34" y="123" width="332" height="54" rx="10"/><rect class="milk" x="34" y="120" width="332" height="54" rx="10"/></g><use href="#td-jun" x="40" y="123" width="44" height="44"/><text class="chip ink title" x="105" y="147">준호</text><use href="#td-me" x="141" y="123" width="44" height="44"/><text class="chip ink title" x="205" y="147">나</text><use href="#td-heart" x="248" y="133" width="28" height="28"/><text class="chip ink title" x="308" y="147">좋아요</text>
<g class="lift"><rect class="grass-edge" x="92" y="207" width="216" height="93" rx="10"/><rect class="milk" x="92" y="204" width="216" height="93" rx="10"/></g><use href="#td-me" x="107" y="210" width="56" height="56"/><use href="#td-jun" x="237" y="210" width="56" height="56"/><use href="#td-heart" x="176" y="224" width="48" height="48"/><text class="chip ink title" x="135" y="280">나</text><text class="chip ink title" x="265" y="280">준호</text><text class="chip ink" x="200" y="282">매칭 카드</text>
</g>
</svg>
<ol class="steps">
<li>좋아요에는 누가 누구를 골랐는지 남아요</li>
<li>짝이 된 기록(매칭 카드)으로 대화 상대를 찾아요</li>
<li>누가 먼저 눌러도 카드는 한 장만 만들어요 (예시)</li>
</ol>
<p class="more">두 사람이 동시에 누르는 경우는 <a href="{{ '/2026/12/18/tinder-concurrency/' | relative_url }}">4편 동시 좋아요 처리</a>에서 봐요</p>
</section>

</div>

</div>
