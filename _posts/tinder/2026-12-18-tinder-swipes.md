---
layout: post
title: "틴더 스와이프 기록으로 한 번 넘긴 사람을 어떻게 거를까?"
description: "틴더(Tinder)에서 좋아요와 패스를 보낸 프로필이 다시 뜨는 이유와 회원별 스와이프 기록으로 다음 추천에서 중복을 거르는 설계 예시를 그림으로 살펴봐요."
date: 2026-12-18 01:00:00 +0900
series: tinder
episode: 2
summary: "내가 준호에게 좋아요를 보냈어도 준호는 아직 내 카드를 못 봤을 수 있어요. 가상의 소개팅 주선소에서 내 장부와 준호의 장부를 따로 펼쳐 봐요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 1편에서 직접 그린 주선소 인물과 이번 편의 회원 카드 및 장부. -->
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
<symbol id="td-su" class="td-art" viewBox="0 0 48 52"><circle class="honey" cx="24" cy="29" r="21"/><circle class="oak" cx="24" cy="8" r="8"/><rect class="oak" x="7" y="6" width="34" height="36" rx="16"/><path class="peach" d="M8 24C8 13 40 12 40 24V30C40 48 8 48 8 30Z"/><path class="oak" d="M8 26Q3 6 24 6Q44 6 40 26Q25 24 21 15Q18 22 8 26"/><circle class="navy" cx="18" cy="29" r="1.7"/><circle class="navy" cx="30" cy="29" r="1.7"/><circle class="blush" cx="13" cy="33" r="2"/><circle class="blush" cx="35" cy="33" r="2"/><path class="smile" d="M21 35q3 3 6 0"/></symbol>
<symbol id="td-clerk" class="td-art" viewBox="0 0 60 70"><path class="blue" d="M3 70Q3 47 30 47T57 70Z"/><path class="milk" d="M18 49L30 64L42 49Z"/><circle class="hair" cx="30" cy="26" r="23"/><rect class="peach" x="10" y="13" width="40" height="38" rx="18"/><path class="hair" d="M8 26Q4 1 29 2T52 26L35 13Q24 23 8 26"/><circle class="navy" cx="22" cy="31" r="2"/><circle class="navy" cx="38" cy="31" r="2"/><path class="smile" d="M15 27h13v5a6.5 6.5 0 0 1-13 0ZM32 27h13v5a6.5 6.5 0 0 1-13 0ZM28 30h4M26 42q4 4 8 0"/></symbol>
<symbol id="td-card" class="td-art" viewBox="0 0 88 106"><rect class="oak" x="2" y="5" width="84" height="100" rx="12"/><rect class="milk" x="2" y="1" width="84" height="100" rx="12"/><rect class="crease" x="8" y="7" width="72" height="66" rx="9"/></symbol>
<symbol id="td-book" class="td-art" viewBox="0 0 166 196"><rect class="oak" x="4" y="5" width="160" height="188" rx="14"/><rect class="honey" x="2" y="1" width="160" height="186" rx="14"/><rect class="milk" x="10" y="6" width="146" height="174" rx="9"/><path class="measure" d="M9 19V173"/><path class="lanes" d="M20 56H150M20 114H150"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">다시 뜬 카드: 거리는 그대로예요</h2>

<section class="slide">
<h3>틴더에서 왼쪽으로 밀면 패스예요</h3>
<svg class="dg" viewBox="0 0 400 208" role="img" aria-label="내가 민지 카드를 왼쪽으로 밀어 패스하고 준호 카드를 오른쪽으로 밀어 좋아요를 보낸다.">
<rect class="line" x="6" y="6" width="188" height="196" rx="12"/>
<rect class="line" x="206" y="6" width="188" height="196" rx="12"/>
<g class="td-art">
<text class="label center" x="100" y="30" text-anchor="middle">왼쪽으로 밀기</text>
<text class="label center" x="300" y="30" text-anchor="middle">오른쪽으로 밀기</text>
<use href="#td-card" x="86" y="48" width="88" height="106"/><use href="#td-min" x="102" y="57" width="56" height="60"/><text class="ink title" x="130" y="140" text-anchor="middle">민지</text>
<use href="#td-card" x="226" y="48" width="88" height="106"/><use href="#td-jun" x="242" y="57" width="56" height="60"/><text class="ink title" x="270" y="140" text-anchor="middle">준호</text>
<path class="arc" d="M74 100H27L43 84M27 100L43 116"/><path class="arc" d="M326 100H373L357 84M373 100L357 116"/><text class="big" x="100" y="185" text-anchor="middle">패스</text>
<text class="big" x="300" y="185" text-anchor="middle">좋아요</text>
</g>
<path class="rule" d="M200,12 L200,200"/>
</svg>
<ol class="steps">
<li>카드 밀기(스와이프)로 내 뜻을 전해요</li>
<li>나는 민지를 넘기고 준호에게 좋아요를 보내요</li>
</ol>
<p class="more">참고: <a href="https://tinder.com/ko/faq/">틴더 스와이프 방법</a></p>
</section>

<section class="slide">
<h3>거리만 보면 넘긴 카드가 또 나와요</h3>
<svg class="dg" viewBox="0 0 400 211" role="img" aria-label="가상 주선소에서 처음 찾을 때와 카드를 넘긴 뒤 모두 같은 거리 안에 민지와 준호가 있다.">
<rect class="line" x="6" y="6" width="188" height="199" rx="12"/>
<rect class="line" x="206" y="6" width="188" height="199" rx="12"/>
<g class="td-art">
<text class="label center" x="100" y="30" text-anchor="middle">처음 찾을 때</text>
<text class="label center" x="300" y="30" text-anchor="middle">넘긴 뒤 또 추천</text>
<rect class="grass" x="16" y="45" width="168" height="148" rx="24"/><circle class="radius" cx="100" cy="119" r="70"/><use href="#td-me" x="81" y="52" width="38" height="41"/><text class="ink title" x="100" y="110" text-anchor="middle">나</text>
<use href="#td-min" x="39" y="108" width="38" height="41"/><text class="ink title" x="58" y="165" text-anchor="middle">민지</text>
<use href="#td-jun" x="123" y="108" width="38" height="41"/><text class="ink title" x="142" y="165" text-anchor="middle">준호</text>
<rect class="grass" x="216" y="45" width="168" height="148" rx="24"/><circle class="radius" cx="300" cy="119" r="70"/><use href="#td-me" x="281" y="52" width="38" height="41"/><text class="ink title" x="300" y="110" text-anchor="middle">나</text>
<use href="#td-min" x="239" y="108" width="38" height="41"/><text class="ink title" x="258" y="165" text-anchor="middle">민지</text>
<use href="#td-jun" x="323" y="108" width="38" height="41"/><text class="ink title" x="342" y="165" text-anchor="middle">준호</text>
</g>
<path class="rule" d="M200,12 L200,203"/>
</svg>
<ol class="steps">
<li>가상의 소개팅 주선소를 설계해 봐요</li>
<li>카드를 넘겨도 두 사람은 여전히 가까워요</li>
<li>직원이 거리만 보면 두 카드를 또 내줘요</li>
</ol>
<p class="more">거리로 후보를 찾는 과정은 <a href="{{ '/2026/12/18/tinder-nearby/' | relative_url }}">1편 주변 사람 찾기</a>에서 봐요</p>
</section>

</div>

<div class="slide-group">
<h2 class="slide-group-title">선택 장부: 누가 누구를 어떻게 넘겼는지 적어요</h2>

<section class="slide">
<h3>좋아요 표시만으론 누가 눌렀는지 몰라요</h3>
<svg class="dg" viewBox="0 0 400 214" role="img" aria-label="내가 좋아요를 보낸 경우와 민지가 좋아요를 보낸 경우 모두 준호 카드에 똑같은 좋아요 표시만 남는다.">
<rect class="line" x="6" y="6" width="188" height="202" rx="12"/>
<rect class="line" x="206" y="6" width="188" height="202" rx="12"/>
<g class="td-art">
<text class="label center" x="100" y="30" text-anchor="middle">내가 누른 경우</text>
<text class="label center" x="300" y="30" text-anchor="middle">민지가 누른 경우</text>
<use href="#td-me" x="17" y="68" width="48" height="52"/><use href="#td-card" x="86" y="47" width="88" height="106"/><use href="#td-jun" x="102" y="56" width="56" height="60"/><text class="ink title" x="130" y="139" text-anchor="middle">준호</text>
<path class="rose" d="M130 180q-24 -14 -13 -23q7 -4 13 3q6 -7 13 -3q11 9 -13 23Z"/><text class="ink title" x="41" y="143" text-anchor="middle">나</text>
<text class="chip" x="130" y="198" text-anchor="middle">좋아요</text>
<use href="#td-min" x="217" y="68" width="48" height="52"/><use href="#td-card" x="286" y="47" width="88" height="106"/><use href="#td-jun" x="302" y="56" width="56" height="60"/><text class="ink title" x="330" y="139" text-anchor="middle">준호</text>
<path class="rose" d="M330 180q-24 -14 -13 -23q7 -4 13 3q6 -7 13 -3q11 9 -13 23Z"/><text class="ink title" x="241" y="143" text-anchor="middle">민지</text>
<text class="chip" x="330" y="198" text-anchor="middle">좋아요</text>
</g>
<path class="rule" d="M200,12 L200,206"/>
</svg>
<ol class="steps">
<li>준호의 카드는 여러 사람이 봐요</li>
<li>카드에 하트만 남기면 누른 사람은 빠져요</li>
</ol>
</section>

<section class="slide">
<h3>직원은 내 장부에 상대와 선택을 적어요</h3>
<svg class="dg" viewBox="0 0 400 236" role="img" aria-label="주선소 직원이 내 장부에 민지는 패스, 준호는 좋아요라고 적는다.">
<rect class="line" x="6" y="6" width="388" height="224" rx="12"/>
<g class="td-art">
<use href="#td-clerk" x="40" y="35" width="112" height="131"/><text class="big" x="96" y="191" text-anchor="middle">주선소 직원</text>
<use href="#td-book" x="200" y="22" width="166" height="196"/><use href="#td-me" x="221" y="30" width="39" height="42"/><text class="ink title" x="305" y="58" text-anchor="middle">내 장부</text>
<use href="#td-min" x="219" y="85" width="39" height="42"/><text class="ink title" x="274" y="112" text-anchor="middle">민지</text>
<text class="ink title" x="321" y="112" text-anchor="middle">패스</text>
<use href="#td-jun" x="219" y="142" width="39" height="42"/><text class="ink title" x="274" y="169" text-anchor="middle">준호</text>
<text class="ink title" x="321" y="169" text-anchor="middle">좋아요</text>
</g>
</svg>
<ol class="steps">
<li>직원(서버)은 회원마다 장부를 따로 둬요</li>
<li>앱이 내 선택을 보내면 직원이 받아 적어요</li>
<li>회원 번호 대신 그림엔 이름을 썼어요</li>
</ol>
</section>

<section class="slide">
<h3>내가 골라도 준호 장부는 비어 있어요</h3>
<svg class="dg" viewBox="0 0 400 251" role="img" aria-label="내 장부에는 민지와 준호에 대한 선택이 있다. 준호가 아직 아무도 선택하지 않아 준호 장부에는 내 기록도 없다.">
<rect class="line" x="6" y="6" width="188" height="239" rx="12"/>
<rect class="line" x="206" y="6" width="188" height="239" rx="12"/>
<g class="td-art">
<text class="label center" x="100" y="30" text-anchor="middle">내가 넘긴 카드</text>
<text class="label center" x="300" y="30" text-anchor="middle">준호가 넘긴 카드</text>
<use href="#td-book" x="17" y="43" width="166" height="196"/><use href="#td-me" x="38" y="51" width="39" height="42"/><text class="ink title" x="122" y="79" text-anchor="middle">내 장부</text>
<use href="#td-min" x="36" y="106" width="39" height="42"/><text class="ink title" x="91" y="133" text-anchor="middle">민지</text>
<text class="ink title" x="138" y="133" text-anchor="middle">패스</text>
<use href="#td-jun" x="36" y="163" width="39" height="42"/><text class="ink title" x="91" y="190" text-anchor="middle">준호</text>
<text class="ink title" x="138" y="190" text-anchor="middle">좋아요</text>
<use href="#td-book" x="217" y="43" width="166" height="196"/><use href="#td-jun" x="238" y="51" width="39" height="42"/><text class="ink title" x="322" y="79" text-anchor="middle">준호 장부</text>
<text class="ink title" x="304" y="135" text-anchor="middle">기록 없음</text>
</g>
<path class="rule" d="M200,12 L200,243"/>
</svg>
<ol class="steps">
<li>준호는 아직 내 카드를 못 봤어요</li>
<li>준호가 내 카드에서 선택해야 기록이 생겨요</li>
</ol>
</section>

</div>

<div class="slide-group">
<h2 class="slide-group-title">다음 추천: 내 장부에 없는 카드를 골라요</h2>

<section class="slide">
<h3>내가 다시 찾으면 민지와 준호를 빼요</h3>
<svg class="dg" viewBox="0 0 400 254" role="img" aria-label="수빈이 가까이 와서 주변 후보는 민지, 준호, 수빈이다. 내 장부에 있는 민지와 준호를 빼면 수빈만 남는다.">
<rect class="line" x="6" y="6" width="388" height="242" rx="12"/>
<g class="td-art">
<text class="label center" x="200" y="30" text-anchor="middle">내 주변 후보</text>
<use href="#td-card" x="34" y="45" width="88" height="106"/><use href="#td-min" x="50" y="54" width="56" height="60"/><text class="ink title" x="78" y="137" text-anchor="middle">민지</text>
<use href="#td-card" x="156" y="45" width="88" height="106"/><use href="#td-jun" x="172" y="54" width="56" height="60"/><text class="ink title" x="200" y="137" text-anchor="middle">준호</text>
<use href="#td-card" x="278" y="45" width="88" height="106"/><use href="#td-su" x="294" y="54" width="56" height="60"/><text class="ink title" x="322" y="137" text-anchor="middle">수빈</text>
<text class="chip" x="78" y="177" text-anchor="middle">패스 기록</text>
<text class="chip" x="200" y="177" text-anchor="middle">좋아요 기록</text>
<text class="chip" x="322" y="177" text-anchor="middle">기록 없음</text>
<rect class="vacant" x="27" y="193" width="102" height="40" rx="13"/><rect class="vacant" x="149" y="193" width="102" height="40" rx="13"/><rect class="honey" x="271" y="193" width="102" height="40" rx="13"/><text class="big" x="78" y="219" text-anchor="middle">제외</text>
<text class="big" x="200" y="219" text-anchor="middle">제외</text>
<text class="ink title" x="322" y="219" text-anchor="middle">추천</text>
</g>
</svg>
<ol class="steps">
<li>그사이 수빈이 내 검색 반경 안으로 왔어요</li>
<li>직원은 내 장부에서 후보의 이름을 찾아요</li>
<li>내가 아직 넘기지 않은 수빈만 남아요</li>
</ol>
</section>

<section class="slide">
<h3>준호가 찾을 때는 내 카드가 남아요</h3>
<svg class="dg" viewBox="0 0 400 238" role="img" aria-label="같은 두 사람이라도 내가 찾을 때는 내 장부에 준호가 있어 제외한다. 준호가 찾을 때는 준호 장부에 내가 없어 내 카드를 추천할 수 있다.">
<rect class="line" x="6" y="6" width="188" height="226" rx="12"/>
<rect class="line" x="206" y="6" width="188" height="226" rx="12"/>
<g class="td-art">
<text class="label center" x="100" y="30" text-anchor="middle">내가 찾을 때</text>
<text class="label center" x="300" y="30" text-anchor="middle">준호가 찾을 때</text>
<use href="#td-card" x="56" y="45" width="88" height="106"/><use href="#td-jun" x="72" y="54" width="56" height="60"/><text class="ink title" x="100" y="137" text-anchor="middle">준호</text>
<use href="#td-card" x="256" y="45" width="88" height="106"/><use href="#td-me" x="272" y="54" width="56" height="60"/><text class="ink title" x="300" y="137" text-anchor="middle">나</text>
<text class="chip" x="100" y="177" text-anchor="middle">내 장부에 좋아요</text>
<text class="chip" x="300" y="177" text-anchor="middle">준호 장부에 기록 없음</text>
<text class="big" x="100" y="213" text-anchor="middle">제외</text>
<text class="big" x="300" y="213" text-anchor="middle">추천 가능</text>
</g>
<path class="rule" d="M200,12 L200,230"/>
</svg>
<ol class="steps">
<li>직원은 추천받을 사람의 장부만 봐요</li>
<li>내가 보낸 좋아요는 준호의 선택과 별개예요</li>
</ol>
</section>

<section class="slide">
<h3>실제 틴더에선 같은 프로필이 다시 뜰 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 211" role="img" aria-label="틴더에서 같은 프로필이 다시 보이는 경우다. 상대가 계정을 삭제하고 돌아왔거나 내가 스와이프할 때 인터넷 연결이 불안정한 경우다.">
<rect class="line" x="6" y="6" width="188" height="199" rx="12"/>
<rect class="line" x="206" y="6" width="188" height="199" rx="12"/>
<g class="td-art">
<text class="label center" x="100" y="30" text-anchor="middle">상대가 다시 가입할 때</text>
<text class="label center" x="300" y="30" text-anchor="middle">연결이 불안할 때</text>
<use href="#td-card" x="56" y="48" width="88" height="106"/><use href="#td-min" x="72" y="57" width="56" height="60"/><text class="ink title" x="100" y="140" text-anchor="middle">민지</text>
<rect class="navy" x="218" y="74" width="52" height="40" rx="5"/><rect class="milk" x="223" y="80" width="42" height="11" rx="3"/><rect class="milk" x="223" y="96" width="42" height="11" rx="3"/><rect class="navy" x="334" y="66" width="42" height="55" rx="8"/><rect class="milk" x="338" y="72" width="34" height="41" rx="4"/><use href="#td-min" x="339" y="74" width="32" height="35"/><path class="line dash" d="M274 94H287M313 94H326"/><path class="arc" d="M292 86L308 102M292 102L308 86"/><text class="chip" x="246" y="143" text-anchor="middle">틴더 서버</text>
<text class="chip" x="355" y="143" text-anchor="middle">내 앱</text>
<text class="chip" x="100" y="182" text-anchor="middle">계정 삭제 후 재가입</text>
<text class="chip" x="300" y="182" text-anchor="middle">스와이프 중 연결 문제</text>
</g>
<path class="rule" d="M200,12 L200,203"/>
</svg>
<ol class="steps">
<li>계정을 지우고 돌아온 상대가 다시 뜰 수 있어요</li>
<li>인터넷이 끊기면 선택이 안 전해질 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://www.help.tinder.com/hc/ko/articles/115003496683-이미-탭한-프로필이-다시-나타납니다">틴더에서 이미 본 프로필이 다시 나타나는 이유</a></p>
</section>

</div>

</div>
