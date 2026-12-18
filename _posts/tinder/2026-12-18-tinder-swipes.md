---
layout: post
title: "틴더 스와이프 기록으로 한 번 넘긴 사람을 어떻게 거를까?"
description: "틴더(Tinder)에서 좋아요와 패스를 보낸 프로필이 다시 뜨는 이유와 회원별 스와이프 기록으로 다음 추천에서 중복을 거르는 설계 예시를 그림으로 살펴봐요."
date: 2026-12-18 01:00:00 +0900
series: tinder
episode: 2
summary: "내가 준호에게 좋아요를 보내면 내 화면에선 준호가 빠져요. 그런데 준호의 화면엔 내가 나올 수 있어요. 두 사람의 스와이프 기록으로 추천을 걸러 볼게요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 틴더 1편과 같은 프로필과 이번 편의 카드 및 기록 화면은 직접 그린 SVG. -->
<radialGradient cx="32%" cy="25%" r="82%" id="td-peach" class="td-peach"><stop/><stop offset="1"/></radialGradient>
<radialGradient cx="32%" cy="25%" r="82%" id="td-rose" class="td-rose"><stop/><stop offset="1"/></radialGradient>
<radialGradient cx="32%" cy="25%" r="82%" id="td-leaf" class="td-leaf"><stop/><stop offset="1"/></radialGradient>
<linearGradient x2="0" y2="1" id="td-honey" class="td-honey"><stop/><stop offset="1"/></linearGradient>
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
<symbol id="td-su" class="td-art" viewBox="0 0 48 52"><g clip-path="url(#td-crop)"><circle class="sky" cx="24" cy="26" r="23"/><path class="navy" d="M0 52Q0 39 18 33H30Q48 39 48 52Z"/><path class="milk" d="M17 35H31L24 49Z"/><use href="#td-face" x="0" y="0" width="48" height="52"/><path class="hair" d="M10 28Q9 5 23 6Q39 4 38 29L33 31L34 17L29 18L28 14L27 18H16L17 31Z"/><use href="#td-jacket" x="0" y="0" width="48" height="52" class="leaf"/></g></symbol>
<symbol id="td-card" class="td-art" viewBox="0 0 88 106"><rect class="navy" x="2" y="5" width="84" height="100" rx="12"/><rect class="milk" x="2" y="1" width="84" height="100" rx="12"/><rect class="sky" x="8" y="7" width="72" height="66" rx="9"/></symbol>
<symbol id="td-history" class="td-art" viewBox="0 0 166 196"><rect class="navy" x="4" y="5" width="160" height="188" rx="14"/><rect class="blue" x="2" y="1" width="160" height="186" rx="14"/><rect class="milk" x="10" y="6" width="146" height="174" rx="9"/><path class="lanes" d="M20 56H150M20 114H150"/></symbol>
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
<svg class="dg" viewBox="0 0 400 211" role="img" aria-label="거리만 비교하면 처음 찾을 때와 카드를 넘긴 뒤 모두 같은 거리 안에 민지와 준호가 있다.">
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
<li>틴더 같은 앱의 추천 기능을 설계해 봐요</li>
<li>카드를 넘겨도 두 사람은 여전히 가까워요</li>
<li>서버가 거리만 따지면 두 사람을 또 추천해요</li>
</ol>
<p class="more">거리로 후보를 찾는 과정은 <a href="{{ '/2026/12/18/tinder-nearby/' | relative_url }}">1편 주변 사람 찾기</a>에서 봐요</p>
</section>

</div>

<div class="slide-group">
<h2 class="slide-group-title">스와이프 기록: 선택한 사람과 상대를 함께 저장해요</h2>

<section class="slide">
<h3>좋아요 표시만으론 누가 눌렀는지 몰라요</h3>
<svg class="dg" viewBox="0 0 400 214" role="img" aria-label="내가 좋아요를 보낸 경우와 민지가 좋아요를 보낸 경우 모두 준호 카드에 똑같은 좋아요 표시만 남는다.">
<rect class="line" x="6" y="6" width="188" height="202" rx="12"/>
<rect class="line" x="206" y="6" width="188" height="202" rx="12"/>
<g class="td-art">
<text class="label center" x="100" y="30" text-anchor="middle">내가 누른 경우</text>
<text class="label center" x="300" y="30" text-anchor="middle">민지가 누른 경우</text>
<use href="#td-me" x="17" y="68" width="48" height="52"/><use href="#td-card" x="86" y="47" width="88" height="106"/><use href="#td-jun" x="102" y="56" width="56" height="60"/><text class="ink title" x="130" y="139" text-anchor="middle">준호</text>
<path class="rose" d="M130 180q-24 -14 -13 -23q7 -4 13 3q6 -7 13 -3q11 9 -13 23Z"/><text class="big" x="41" y="143" text-anchor="middle">나</text>
<text class="chip" x="130" y="198" text-anchor="middle">좋아요</text>
<use href="#td-min" x="217" y="68" width="48" height="52"/><use href="#td-card" x="286" y="47" width="88" height="106"/><use href="#td-jun" x="302" y="56" width="56" height="60"/><text class="ink title" x="330" y="139" text-anchor="middle">준호</text>
<path class="rose" d="M330 180q-24 -14 -13 -23q7 -4 13 3q6 -7 13 -3q11 9 -13 23Z"/><text class="big" x="241" y="143" text-anchor="middle">민지</text>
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
<h3>서버는 누가 누구를 골랐는지 저장해요</h3>
<svg class="dg" viewBox="0 0 400 236" role="img" aria-label="내 앱에서 준호에게 좋아요를 보내면 서버의 내 기록에 민지 패스와 준호 좋아요가 남는다.">
<rect class="line" x="6" y="6" width="388" height="224" rx="12"/>
<g class="td-art">
<rect class="navy" x="39" y="29" width="97" height="166" rx="16"/>
<rect class="milk" x="45" y="37" width="85" height="148" rx="12"/>
<use href="#td-jun" x="56" y="49" width="63" height="68"/>
<text class="ink title" x="87" y="135" text-anchor="middle">준호</text>
<path class="rose" d="M87 172q-24 -14 -13 -23q7 -4 13 3q6 -7 13 -3q11 9 -13 23Z"/>
<path class="brace" d="M142 123H195L185 114M195 123L185 132"/>
<text class="chip" x="168" y="104" text-anchor="middle">좋아요</text>
<text class="big" x="87" y="219" text-anchor="middle">내 앱</text>
<use href="#td-history" x="200" y="22" width="166" height="196"/><use href="#td-me" x="221" y="30" width="39" height="42"/><text class="ink title" x="305" y="58" text-anchor="middle">서버 기록</text>
<use href="#td-min" x="219" y="85" width="39" height="42"/><text class="ink title" x="274" y="112" text-anchor="middle">민지</text>
<text class="ink title" x="321" y="112" text-anchor="middle">패스</text>
<use href="#td-jun" x="219" y="142" width="39" height="42"/><text class="ink title" x="274" y="169" text-anchor="middle">준호</text>
<text class="ink title" x="321" y="169" text-anchor="middle">좋아요</text>
</g>
</svg>
<ol class="steps">
<li>앱이 준호의 회원 번호와 좋아요를 보내요</li>
<li>서버는 내 회원 번호에 이 선택을 저장해요</li>
<li>그림에선 회원 번호 대신 이름을 써요</li>
</ol>
</section>

<section class="slide">
<h3>내 좋아요는 준호의 선택에 안 들어가요</h3>
<svg class="dg" viewBox="0 0 400 251" role="img" aria-label="나는 민지를 패스하고 준호에게 좋아요를 보냈다. 준호는 아직 아무도 선택하지 않았다.">
<rect class="line" x="6" y="6" width="188" height="239" rx="12"/>
<rect class="line" x="206" y="6" width="188" height="239" rx="12"/>
<g class="td-art">
<text class="label center" x="100" y="30" text-anchor="middle">내가 넘긴 카드</text>
<text class="label center" x="300" y="30" text-anchor="middle">준호가 넘긴 카드</text>
<use href="#td-history" x="17" y="43" width="166" height="196"/><use href="#td-me" x="38" y="51" width="39" height="42"/><text class="ink title" x="122" y="79" text-anchor="middle">내 기록</text>
<use href="#td-min" x="36" y="106" width="39" height="42"/><text class="ink title" x="91" y="133" text-anchor="middle">민지</text>
<text class="ink title" x="138" y="133" text-anchor="middle">패스</text>
<use href="#td-jun" x="36" y="163" width="39" height="42"/><text class="ink title" x="91" y="190" text-anchor="middle">준호</text>
<text class="ink title" x="138" y="190" text-anchor="middle">좋아요</text>
<use href="#td-history" x="217" y="43" width="166" height="196"/><use href="#td-jun" x="238" y="51" width="39" height="42"/><text class="ink title" x="322" y="79" text-anchor="middle">준호의 기록</text>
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
<h2 class="slide-group-title">다음 추천: 내 기록에 없는 카드를 골라요</h2>

<section class="slide">
<h3>내가 다시 찾으면 민지와 준호를 빼요</h3>
<svg class="dg" viewBox="0 0 400 254" role="img" aria-label="수빈이 가까이 와서 주변 후보는 민지, 준호, 수빈이다. 내가 넘긴 민지와 준호를 빼면 수빈만 남는다.">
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
<li>서버가 내 기록에서 각 후보의 번호를 찾아요</li>
<li>내가 아직 넘기지 않은 수빈만 남아요</li>
</ol>
</section>

<section class="slide">
<h3>준호가 찾을 때는 내 카드가 남아요</h3>
<svg class="dg" viewBox="0 0 400 238" role="img" aria-label="같은 두 사람이라도 내가 찾을 때는 내가 준호를 이미 넘겨서 제외한다. 준호가 찾을 때는 준호가 나를 넘긴 적이 없어 내 카드를 추천할 수 있다.">
<rect class="line" x="6" y="6" width="188" height="226" rx="12"/>
<rect class="line" x="206" y="6" width="188" height="226" rx="12"/>
<g class="td-art">
<text class="label center" x="100" y="30" text-anchor="middle">내가 찾을 때</text>
<text class="label center" x="300" y="30" text-anchor="middle">준호가 찾을 때</text>
<use href="#td-card" x="56" y="45" width="88" height="106"/><use href="#td-jun" x="72" y="54" width="56" height="60"/><text class="ink title" x="100" y="137" text-anchor="middle">준호</text>
<use href="#td-card" x="256" y="45" width="88" height="106"/><use href="#td-me" x="272" y="54" width="56" height="60"/><text class="ink title" x="300" y="137" text-anchor="middle">나</text>
<text class="chip" x="100" y="177" text-anchor="middle">내가 보낸 좋아요</text>
<text class="chip" x="300" y="177" text-anchor="middle">준호의 선택 없음</text>
<text class="big" x="100" y="213" text-anchor="middle">제외</text>
<text class="big" x="300" y="213" text-anchor="middle">추천 가능</text>
</g>
<path class="rule" d="M200,12 L200,230"/>
</svg>
<ol class="steps">
<li>서버는 추천받을 사람의 선택을 확인해요</li>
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
<rect class="navy" x="218" y="74" width="52" height="40" rx="5"/><rect class="milk" x="223" y="80" width="42" height="11" rx="3"/><rect class="milk" x="223" y="96" width="42" height="11" rx="3"/><rect class="navy" x="334" y="66" width="42" height="55" rx="8"/><rect class="milk" x="338" y="72" width="34" height="41" rx="4"/><use href="#td-min" x="339" y="74" width="32" height="35"/><path class="line dash" d="M311 94H334"/><path class="arc" d="M292 86L308 102M292 102L308 86"/><text class="chip" x="246" y="143" text-anchor="middle">틴더 서버</text>
<text class="chip" x="355" y="143" text-anchor="middle">내 앱</text>
<text class="chip" x="100" y="182" text-anchor="middle">계정 삭제 후 재가입</text>
<text class="chip" x="300" y="182" text-anchor="middle">패스 전송 실패</text>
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
