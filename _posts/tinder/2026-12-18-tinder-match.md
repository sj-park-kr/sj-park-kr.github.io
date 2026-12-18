---
layout: post
title: "틴더에서 서로 좋아요를 누르면 어떻게 매칭될까?"
description: "틴더(Tinder) 매칭 조건을 예로 들어 소개팅 앱의 서버를 설계해요. 좋아요를 누른 사람과 상대를 바꿔 조회하고 기록 없음, 패스, 좋아요에 따라 매칭 여부를 판단해요."
date: 2026-12-18 01:10:00 +0900
series: tinder
episode: 3
summary: "나와 준호가 하트를 하나씩 받았어요. 그런데 내게 하트를 보낸 사람은 민지예요. 서버는 준호가 내 프로필에서 어떤 선택을 했는지 어떻게 찾을까요?"
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 1편의 프로필과 직접 그린 하트. -->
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
<symbol id="td-min" class="td-art" viewBox="0 0 48 52"><g clip-path="url(#td-crop)"><circle class="peach" cx="24" cy="26" r="23"/><path class="hair" d="M11 17H37L40 40H8Z"/><path class="navy" d="M0 52Q0 39 18 33H30Q48 39 48 52Z"/><path class="milk" d="M17 35H31L24 49Z"/><use href="#td-face" x="0" y="0" width="48" height="52"/><path class="hair" d="M11 32Q5 5 24 5Q40 5 37 34L32 26L34 20Q28 18 25 11Q21 18 15 20L17 29Z"/><use href="#td-jacket" x="0" y="0" width="48" height="52" class="rose"/></g></symbol>
<symbol id="td-me" class="td-art" viewBox="0 0 48 52"><g clip-path="url(#td-crop)"><circle class="grass" cx="24" cy="26" r="23"/><path class="navy" d="M0 52Q0 39 18 33H30Q48 39 48 52Z"/><path class="milk" d="M17 35H31L24 49Z"/><use href="#td-face" x="0" y="0" width="48" height="52"/><path class="hair" d="M14 22L10 13L15 14Q12 6 24 7L29 4L28 7Q39 7 34 22L31 14L24 17L26 13L16 17Z"/><use href="#td-jacket" x="0" y="0" width="48" height="52" class="blue"/></g></symbol>
<symbol id="td-jun" class="td-art" viewBox="0 0 48 52"><g clip-path="url(#td-crop)"><circle class="sky" cx="24" cy="26" r="23"/><circle class="butter" cx="38" cy="14" r="7"/><path class="blue" d="M0 32V23H7V27H11V25H39V22H43V26H48V34Z"/><path class="navy" d="M0 52Q0 39 18 33H30Q48 39 48 52Z"/><path class="milk" d="M17 35H31L24 49Z"/><use href="#td-face" x="0" y="0" width="48" height="52"/><path class="hair" d="M16 24L13 19Q9 15 14 11L11 12Q14 7 18 8L17 6L22 7Q28 3 31 7L31 5Q40 10 34 21L33 16Q30 15 28 11L24 18L25 15L18 19L19 17L17 19Z"/><use href="#td-jacket" x="0" y="0" width="48" height="52" class="navy"/></g></symbol>
<symbol id="td-heart" class="td-art" viewBox="0 0 40 40"><path class="rose" d="M20 37C15 33 1 23 1 13C1 2 14 0 20 9C26 0 39 2 39 13C39 23 25 33 20 37"/><ellipse class="glint" cx="10" cy="11" rx="4" ry="3"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">매칭 조건: 하트를 하나씩 받으면 매칭될까요?</h2>

<section class="slide">
<h3>나만 좋아요를 누르면 매칭되지 않아요</h3>
<svg class="dg" viewBox="0 0 400 266" role="img" aria-label="나는 준호의 프로필을 오른쪽으로 밀었다. 준호는 아직 내 프로필에서 선택하지 않았다.">
<rect class="line" x="6" y="6" width="388" height="254" rx="12"/>
<g class="td-art">
<rect class="navy" x="24" y="20" width="168" height="226" rx="20"/><text class="chip white" x="108" y="43">내 화면</text><rect class="milk" x="32" y="61" width="152" height="175" rx="15"/><use href="#td-jun" x="56" y="63" width="104" height="104"/><text class="chip ink title" x="108" y="177">준호</text><rect class="grass" x="42" y="197" width="132" height="28" rx="14"/><text class="chip ink" x="108" y="211">오른쪽 밀기 →</text>
<rect class="navy" x="208" y="20" width="168" height="226" rx="20"/><text class="chip white" x="292" y="43">준호 화면</text><rect class="milk" x="216" y="61" width="152" height="175" rx="15"/><use href="#td-me" x="240" y="63" width="104" height="104"/><text class="chip ink title" x="292" y="177">나</text><rect class="butter" x="226" y="197" width="132" height="28" rx="14"/><text class="chip ink" x="292" y="211">아직 선택 전</text>
</g>
</svg>
<ol class="steps">
<li>나는 준호의 프로필을 오른쪽으로 밀었어요</li>
<li>틴더에선 준호도 나를 골라야 매칭돼요</li>
</ol>
<p class="more">참고: <a href="https://tinder.com/ko/faq/">틴더 공식 FAQ의 매치 조건</a></p>
</section>

<section class="slide">
<h3>받은 개수만 보면 엉뚱한 사람과 짝이 돼요</h3>
<svg class="dg" viewBox="0 0 400 224" role="img" aria-label="예시로 나와 준호가 좋아요를 하나씩 받았다. 준호에게 보낸 사람은 나지만 내게 보낸 사람은 민지다.">
<rect class="line" x="6" y="6" width="388" height="212" rx="12"/>
<g class="td-art">
<rect class="sky" x="24" y="18" width="168" height="186" rx="12"/><text class="chip ink title" x="108" y="43">준호가 받은 하트</text><use href="#td-heart" x="70" y="61" width="42" height="42"/><text class="chip ink title" x="133" y="82">1개</text><rect class="milk" x="34" y="113" width="148" height="81" rx="12"/><text class="chip ink title" x="108" y="131">보낸 사람</text><use href="#td-me" x="62" y="140" width="48" height="48"/><text class="chip ink title" x="131" y="164">나</text>
<rect class="sky" x="208" y="18" width="168" height="186" rx="12"/><text class="chip ink title" x="292" y="43">내가 받은 하트</text><use href="#td-heart" x="254" y="61" width="42" height="42"/><text class="chip ink title" x="317" y="82">1개</text><rect class="milk" x="218" y="113" width="148" height="81" rx="12"/><text class="chip ink title" x="292" y="131">보낸 사람</text><use href="#td-min" x="246" y="140" width="48" height="48"/><text class="chip ink title" x="315" y="164">민지</text>
</g>
</svg>
<ol class="steps">
<li>나와 준호가 하트를 하나씩 받았어요 (예시)</li>
<li>내게 하트를 보낸 사람은 민지예요</li>
<li>서버는 누가 누구를 골랐는지 알아야 해요</li>
</ol>
</section>

</div>

<div class="slide-group">
<h2 class="slide-group-title">선택 기록: 서버가 두 사람의 자리를 바꿔 찾아요</h2>

<section class="slide">
<h3>서버는 누른 사람과 상대를 구분해요</h3>
<svg class="dg" viewBox="0 0 400 205" role="img" aria-label="서버에 저장한 내 선택 기록이다. 민지에게는 패스, 준호에게는 좋아요를 눌렀다.">
<rect class="line" x="6" y="6" width="388" height="193" rx="12"/>
<g class="td-art">
<rect class="sky" x="17" y="18" width="366" height="170" rx="17"/><text class="chip ink title" x="85" y="43">누른 사람</text><text class="chip ink title" x="198" y="43">상대</text><text class="chip ink title" x="310" y="43">선택</text>
<rect class="milk" x="27" y="64" width="346" height="52" rx="12"/><use href="#td-me" x="40" y="68" width="44" height="44"/><text class="chip ink title" x="110" y="90">나</text><use href="#td-min" x="153" y="68" width="44" height="44"/><text class="chip ink title" x="222" y="90">민지</text><text class="chip ink title" x="310" y="90">패스</text>
<rect class="butter" x="27" y="124" width="346" height="52" rx="12"/><use href="#td-me" x="40" y="128" width="44" height="44"/><text class="chip ink title" x="110" y="150">나</text><use href="#td-jun" x="153" y="128" width="44" height="44"/><text class="chip ink title" x="222" y="150">준호</text><use href="#td-heart" x="266" y="138" width="24" height="24"/><text class="chip ink title" x="326" y="150">좋아요</text>
</g>
</svg>
<ol class="steps">
<li>틴더 같은 앱의 매칭 기능을 설계해 봐요</li>
<li>서버는 내 선택을 상대별로 저장해요</li>
<li>그림에는 회원 번호 대신 이름을 썼어요</li>
</ol>
<p class="more"><a href="{{ '/2026/12/18/tinder-swipes/' | relative_url }}">2편에서 저장한 내 선택 기록</a></p>
</section>

<section class="slide">
<h3>내가 준호를 고르면 준호의 선택을 찾아요</h3>
<svg class="dg" viewBox="0 0 400 245" role="img" aria-label="내가 준호에게 좋아요를 보냈다. 누른 사람에 준호를, 상대에 나를 넣어 조회한 결과는 기록 없음이다.">
<rect class="line" x="6" y="6" width="388" height="233" rx="12"/>
<g class="td-art">
<rect class="sky" x="17" y="18" width="366" height="170" rx="17"/><text class="chip ink title" x="85" y="43">누른 사람</text><text class="chip ink title" x="198" y="43">상대</text><text class="chip ink title" x="310" y="43">선택</text>
<rect class="butter" x="27" y="64" width="346" height="52" rx="12"/><use href="#td-me" x="40" y="68" width="44" height="44"/><text class="chip ink title" x="110" y="90">나</text><use href="#td-jun" x="153" y="68" width="44" height="44"/><text class="chip ink title" x="222" y="90">준호</text><use href="#td-heart" x="266" y="78" width="24" height="24"/><text class="chip ink title" x="326" y="90">좋아요</text>
<rect class="milk" x="27" y="124" width="346" height="52" rx="12"/><use href="#td-jun" x="40" y="128" width="44" height="44"/><text class="chip ink title" x="110" y="150">준호</text><use href="#td-me" x="153" y="128" width="44" height="44"/><text class="chip ink title" x="222" y="150">나</text><text class="chip ink title" x="310" y="150">기록 없음</text><rect class="navy" x="96" y="198" width="208" height="28" rx="14"/><text class="chip white" x="200" y="212">준호가 나를 골랐을까?</text>
</g>
</svg>
<ol class="steps">
<li>서버는 누른 사람과 상대를 바꿔서 찾아요</li>
<li>준호는 아직 내 카드를 넘기지 않았어요</li>
<li>서버는 내가 보낸 좋아요만 남겨 둬요</li>
</ol>
</section>

</div>

<div class="slide-group">
<h2 class="slide-group-title">매칭 판단: 상대가 남긴 선택까지 확인해요</h2>

<section class="slide">
<h3>민지가 나를 골라도 내 선택은 패스예요</h3>
<svg class="dg" viewBox="0 0 400 245" role="img" aria-label="민지가 나에게 좋아요를 보냈다. 서버가 내 기록에서 민지를 찾으면 패스다. 준호에게 보낸 내 좋아요는 관계없다.">
<rect class="line" x="6" y="6" width="388" height="233" rx="12"/>
<g class="td-art">
<rect class="sky" x="17" y="18" width="366" height="170" rx="17"/><text class="chip ink title" x="85" y="43">누른 사람</text><text class="chip ink title" x="198" y="43">상대</text><text class="chip ink title" x="310" y="43">선택</text>
<rect class="grass" x="27" y="64" width="346" height="52" rx="12"/><use href="#td-min" x="40" y="68" width="44" height="44"/><text class="chip ink title" x="110" y="90">민지</text><use href="#td-me" x="153" y="68" width="44" height="44"/><text class="chip ink title" x="222" y="90">나</text><use href="#td-heart" x="266" y="78" width="24" height="24"/><text class="chip ink title" x="326" y="90">좋아요</text>
<rect class="butter" x="27" y="124" width="346" height="52" rx="12"/><use href="#td-me" x="40" y="128" width="44" height="44"/><text class="chip ink title" x="110" y="150">나</text><use href="#td-min" x="153" y="128" width="44" height="44"/><text class="chip ink title" x="222" y="150">민지</text><text class="chip ink title" x="310" y="150">패스</text><rect class="navy" x="104" y="198" width="192" height="28" rx="14"/><text class="chip white" x="200" y="212">나와 민지 · 매칭 안 됨</text>
</g>
</svg>
<ol class="steps">
<li>이번엔 민지가 내게 좋아요를 보냈어요</li>
<li>서버가 내 기록에서 민지를 찾아요</li>
<li>기록이 있어도 패스면 매칭되지 않아요</li>
</ol>
</section>

<section class="slide">
<h3>준호가 나를 고르면 내 좋아요를 찾아요</h3>
<svg class="dg" viewBox="0 0 400 305" role="img" aria-label="준호가 나를 선택했다. 내 선택 중 상대가 준호인 줄에 좋아요가 있다. 민지를 패스한 줄은 매칭 판단에서 제외한다.">
<rect class="line" x="6" y="6" width="388" height="293" rx="12"/>
<g class="td-art">
<rect class="sky" x="17" y="18" width="366" height="230" rx="17"/><text class="chip ink title" x="85" y="43">누른 사람</text><text class="chip ink title" x="198" y="43">상대</text><text class="chip ink title" x="310" y="43">선택</text>
<rect class="grass" x="27" y="64" width="346" height="52" rx="12"/><use href="#td-jun" x="40" y="68" width="44" height="44"/><text class="chip ink title" x="110" y="90">준호</text><use href="#td-me" x="153" y="68" width="44" height="44"/><text class="chip ink title" x="222" y="90">나</text><use href="#td-heart" x="266" y="78" width="24" height="24"/><text class="chip ink title" x="326" y="90">좋아요</text>
<rect class="milk" x="27" y="124" width="346" height="52" rx="12"/><use href="#td-me" x="40" y="128" width="44" height="44"/><text class="chip ink title" x="110" y="150">나</text><use href="#td-min" x="153" y="128" width="44" height="44"/><text class="chip ink title" x="222" y="150">민지</text><text class="chip ink title" x="310" y="150">패스</text>
<rect class="butter" x="27" y="184" width="346" height="52" rx="12"/><use href="#td-me" x="40" y="188" width="44" height="44"/><text class="chip ink title" x="110" y="210">나</text><use href="#td-jun" x="153" y="188" width="44" height="44"/><text class="chip ink title" x="222" y="210">준호</text><use href="#td-heart" x="266" y="198" width="24" height="24"/><text class="chip ink title" x="326" y="210">좋아요</text><rect class="navy" x="104" y="258" width="192" height="28" rx="14"/><text class="chip white" x="200" y="272">나와 준호 · 서로 좋아요</text>
</g>
</svg>
<ol class="steps">
<li>준호도 내 프로필을 오른쪽으로 밀었어요</li>
<li>서버는 준호의 선택을 저장해요</li>
<li>내가 준호에게 보낸 좋아요도 확인돼요</li>
</ol>
</section>

<section class="slide">
<h3>서로 보낸 좋아요는 두 개지만 매칭은 하나예요</h3>
<svg class="dg" viewBox="0 0 400 306" role="img" aria-label="예시에서 나와 준호가 보낸 좋아요 두 개는 방향이 다르다. 매칭 기록에는 두 사람이 한 쌍으로 남는다.">
<rect class="line" x="6" y="6" width="388" height="294" rx="12"/>
<g class="td-art">
<rect class="sky" x="17" y="18" width="366" height="170" rx="17"/><text class="chip ink title" x="85" y="43">누른 사람</text><text class="chip ink title" x="198" y="43">상대</text><text class="chip ink title" x="310" y="43">선택</text>
<rect class="grass" x="27" y="64" width="346" height="52" rx="12"/><use href="#td-jun" x="40" y="68" width="44" height="44"/><text class="chip ink title" x="110" y="90">준호</text><use href="#td-me" x="153" y="68" width="44" height="44"/><text class="chip ink title" x="222" y="90">나</text><use href="#td-heart" x="266" y="78" width="24" height="24"/><text class="chip ink title" x="326" y="90">좋아요</text>
<rect class="butter" x="27" y="124" width="346" height="52" rx="12"/><use href="#td-me" x="40" y="128" width="44" height="44"/><text class="chip ink title" x="110" y="150">나</text><use href="#td-jun" x="153" y="128" width="44" height="44"/><text class="chip ink title" x="222" y="150">준호</text><use href="#td-heart" x="266" y="138" width="24" height="24"/><text class="chip ink title" x="326" y="150">좋아요</text><rect class="navy" x="54" y="201" width="292" height="84" rx="18"/><use href="#td-me" x="62" y="207" width="72" height="72"/><use href="#td-jun" x="266" y="207" width="72" height="72"/><text class="chip white" x="200" y="230">매칭 기록</text><text class="chip white title" x="200" y="256">나와 준호</text>
</g>
</svg>
<ol class="steps">
<li>좋아요는 누가 보냈는지 구분해요</li>
<li>서버는 두 사람을 한 쌍으로 저장해요 (예시)</li>
<li>앱은 매칭 기록에서 대화 상대를 찾아요</li>
</ol>
<p class="more">두 사람이 동시에 누르면? <a href="{{ '/2026/12/18/tinder-concurrency/' | relative_url }}">4편 동시 좋아요 처리</a></p>
</section>

</div>

</div>
