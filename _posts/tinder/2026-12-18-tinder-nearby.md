---
layout: post
title: "틴더는 내 주변 사람을 어떻게 찾을까? 지오해시로 보는 반경 검색"
description: "틴더(Tinder)의 거리 설정을 예로 들어 공간 인덱스와 지오해시(Geohash)로 주변 사람을 찾고 지도 경계에서 놓치기 쉬운 이웃까지 실제 거리로 거르는 방법을 그림으로 설명해요."
date: 2026-12-18 00:50:00 +0900
series: tinder
episode: 1
summary: "준호의 위치를 받아 지도를 반씩 접으면 어떻게 u1731이라는 주소가 나올까요? 가상의 소개팅 주선소에서 준호의 카드가 어느 서랍에 들어가고 어떻게 다시 나오는지 따라가 봐요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 틴더 1편용 미니어처와 인물은 직접 그린 SVG. -->
<radialGradient cx="32%" cy="25%" r="82%" id="td-peach" class="td-peach"><stop/><stop offset="1"/></radialGradient>
<radialGradient cx="32%" cy="25%" r="82%" id="td-rose" class="td-rose"><stop/><stop offset="1"/></radialGradient>
<radialGradient cx="32%" cy="25%" r="82%" id="td-leaf" class="td-leaf"><stop/><stop offset="1"/></radialGradient>
<linearGradient x2="0" y2="1" id="td-oak" class="td-oak"><stop/><stop offset="1"/></linearGradient>
<linearGradient x2="0" y2="1" id="td-honey" class="td-honey"><stop/><stop offset="1"/></linearGradient>
<linearGradient x2="0" y2="1" id="td-blue" class="td-blue"><stop/><stop offset="1"/></linearGradient>
<linearGradient x2="0" y2="1" id="td-hair" class="td-hair"><stop/><stop offset="1"/></linearGradient>
<linearGradient x2="0" y2="1" id="td-sky" class="td-sky"><stop/><stop offset="1"/></linearGradient>
<symbol id="td-tree" class="td-art" viewBox="0 0 24 38"><rect class="oak" x="10" y="20" width="4" height="17" rx="5"/><rect class="leaf" x="1" y="1" width="22" height="29" rx="11"/><circle class="glint" cx="7" cy="9" r="3"/></symbol>
<symbol id="td-house" class="td-art" viewBox="0 0 50 52"><rect class="oak" x="6" y="14" width="38" height="36" rx="5"/><rect class="milk" x="5" y="13" width="34" height="36" rx="5"/><path class="rose" d="M1 24Q0 21 4 17L18 4Q22 0 26 4L47 20Q50 25 46 26H4Q1 26 1 24"/><rect class="blue" x="11" y="31" width="9" height="10" rx="2"/><rect class="oak" x="24" y="31" width="10" height="18" rx="3"/><circle class="milk" cx="27" cy="41" r="1"/></symbol>
<symbol id="td-tower" class="td-art" viewBox="0 0 40 60"><rect class="oak" x="3" y="6" width="34" height="53" rx="5"/><rect class="honey" x="2" y="4" width="29" height="54" rx="5"/><rect class="milk" x="0" y="1" width="39" height="9" rx="5"/><path class="windows" d="M10 18h4m5 0h4M10 29h4m5 0h4M10 40h4m5 0h4"/></symbol>
<symbol id="td-min" class="td-art" viewBox="0 0 48 52"><circle class="rose" cx="24" cy="29" r="21"/><rect class="hair" x="4" y="5" width="40" height="38" rx="16"/><rect class="hair" x="7" y="6" width="34" height="36" rx="16"/><path class="peach" d="M8 24C8 13 40 12 40 24V30C40 48 8 48 8 30Z"/><path class="hair" d="M7 26Q5 5 24 5Q43 5 41 26Q31 25 26 15Q21 24 7 26"/><circle class="navy" cx="18" cy="29" r="1.7"/><circle class="navy" cx="30" cy="29" r="1.7"/><circle class="blush" cx="13" cy="33" r="2"/><circle class="blush" cx="35" cy="33" r="2"/><path class="smile" d="M21 35q3 3 6 0"/></symbol>
<symbol id="td-me" class="td-art" viewBox="0 0 48 52"><circle class="blue" cx="24" cy="29" r="21"/><rect class="hair" x="7" y="6" width="34" height="36" rx="16"/><path class="peach" d="M8 24C8 13 40 12 40 24V30C40 48 8 48 8 30Z"/><path class="hair" d="M7 24Q5 7 24 7Q43 7 41 24Z"/><rect class="blue" x="6" y="5" width="36" height="16" rx="8"/><rect class="navy" x="4" y="15" width="40" height="7" rx="3"/><circle class="navy" cx="18" cy="29" r="1.7"/><circle class="navy" cx="30" cy="29" r="1.7"/><circle class="blush" cx="13" cy="33" r="2"/><circle class="blush" cx="35" cy="33" r="2"/><path class="smile" d="M21 35q3 3 6 0"/></symbol>
<symbol id="td-jun" class="td-art" viewBox="0 0 48 52"><circle class="leaf" cx="24" cy="29" r="21"/><rect class="hair" x="7" y="6" width="34" height="36" rx="16"/><path class="peach" d="M8 24C8 13 40 12 40 24V30C40 48 8 48 8 30Z"/><path class="hair" d="M7 24Q1 16 11 10Q13 2 23 6Q33 0 38 10Q46 16 40 25L32 18Q29 24 24 20Q18 25 14 20Z"/><circle class="navy" cx="18" cy="29" r="1.7"/><circle class="navy" cx="30" cy="29" r="1.7"/><circle class="blush" cx="13" cy="33" r="2"/><circle class="blush" cx="35" cy="33" r="2"/><path class="smile" d="M21 35q3 3 6 0"/></symbol>
<symbol id="td-su" class="td-art" viewBox="0 0 48 52"><circle class="honey" cx="24" cy="29" r="21"/><circle class="oak" cx="24" cy="8" r="8"/><rect class="oak" x="7" y="6" width="34" height="36" rx="16"/><path class="peach" d="M8 24C8 13 40 12 40 24V30C40 48 8 48 8 30Z"/><path class="oak" d="M8 26Q3 6 24 6Q44 6 40 26Q25 24 21 15Q18 22 8 26"/><circle class="navy" cx="18" cy="29" r="1.7"/><circle class="navy" cx="30" cy="29" r="1.7"/><circle class="blush" cx="13" cy="33" r="2"/><circle class="blush" cx="35" cy="33" r="2"/><path class="smile" d="M21 35q3 3 6 0"/></symbol>
<symbol id="td-ji" class="td-art" viewBox="0 0 48 52"><circle class="sky" cx="24" cy="29" r="21"/><rect class="hair" x="7" y="6" width="34" height="36" rx="16"/><path class="peach" d="M8 24C8 13 40 12 40 24V30C40 48 8 48 8 30Z"/><path class="hair" d="M8 22Q6 7 25 7Q42 8 40 24L32 17Q22 24 8 22"/><circle class="navy" cx="18" cy="29" r="1.7"/><circle class="navy" cx="30" cy="29" r="1.7"/><circle class="blush" cx="13" cy="33" r="2"/><circle class="blush" cx="35" cy="33" r="2"/><path class="smile" d="M21 35q3 3 6 0"/><path class="smile" d="M12 27h10v3a5 5 0 0 1-10 0ZM26 27h10v3a5 5 0 0 1-10 0ZM22 28h4"/></symbol>
<symbol id="td-pin" class="td-art" viewBox="0 0 28 36"><path class="rose" d="M14 35C10 30 1 20 1 14A13 13 0 0 1 27 14C27 20 18 30 14 35"/><circle class="milk" cx="14" cy="14" r="6"/></symbol>
<symbol id="td-clerk" class="td-art" viewBox="0 0 60 70"><path class="blue" d="M3 70Q3 47 30 47T57 70Z"/><path class="milk" d="M18 49L30 64L42 49Z"/><circle class="hair" cx="30" cy="26" r="23"/><rect class="peach" x="10" y="13" width="40" height="38" rx="18"/><path class="hair" d="M8 26Q4 1 29 2T52 26L35 13Q24 23 8 26"/><circle class="navy" cx="22" cy="31" r="2"/><circle class="navy" cx="38" cy="31" r="2"/><path class="smile" d="M15 27h13v5a6.5 6.5 0 0 1-13 0ZM32 27h13v5a6.5 6.5 0 0 1-13 0ZM28 30h4M26 42q4 4 8 0"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">거리 설정: 가까운 사람을 찾고 싶어요</h2>

<section class="slide">
<h3>틴더에서는 내가 원하는 거리를 정해요</h3>
<svg class="dg" id="tinder-city" viewBox="0 0 400 318" role="img" aria-label="미니어처 도시에서 나를 중심으로 그린 점선 안에 민지와 준호가 있다. 수빈과 지우는 원 밖에 있다.">
<rect class="line" x="6" y="6" width="388" height="306" rx="12"/>
<g class="td-art">
<rect class="grass-edge" x="10" y="20" width="380" height="258" rx="40"/>
<rect class="grass" x="10" y="13" width="380" height="256" rx="40"/>
<path class="river" d="M14 209Q64 179 105 218T202 243T306 239T387 198"/>
<path class="roads" d="M29 114H370M84 30V251M315 33V240M183 30V255M27 192H369"/>
<path class="lanes" d="M29 114H370M84 30V251M315 33V240M183 30V255M27 192H369"/>
<g class="lift"><use href="#td-house" x="25" y="38" width="42" height="42"/><use href="#td-house" x="99" y="146" width="34" height="34"/><use href="#td-house" x="335" y="147" width="34" height="34"/><use href="#td-house" x="226" y="212" width="36" height="36"/><use href="#td-tower" x="262" y="33" width="30" height="53"/><use href="#td-tower" x="33" y="139" width="27" height="46"/><use href="#td-tree" x="98" y="34" width="19" height="31"/><use href="#td-tree" x="121" y="51" width="19" height="31"/><use href="#td-tree" x="231" y="35" width="19" height="31"/><use href="#td-tree" x="325" y="38" width="19" height="31"/><use href="#td-tree" x="345" y="54" width="19" height="31"/><use href="#td-tree" x="148" y="203" width="19" height="31"/><use href="#td-tree" x="161" y="222" width="19" height="31"/><use href="#td-tree" x="274" y="213" width="19" height="31"/><use href="#td-tree" x="54" y="216" width="19" height="31"/><use href="#td-tree" x="208" y="154" width="19" height="31"/></g>
<circle class="radius" cx="183" cy="125" r="99"/>
<g class="lift"><circle class="milk" cx="113" cy="118" r="23"/><use href="#td-min" x="91" y="91" width="44" height="48"/><rect class="milk" x="92" y="142" width="42" height="21" rx="10"/><text class="chip" x="113" y="153">민지</text>
<circle class="milk" cx="183" cy="125" r="23"/><use href="#td-me" x="161" y="98" width="44" height="48"/><rect class="navy" x="162" y="149" width="42" height="21" rx="10"/><text class="chip white" x="183" y="160">나</text>
<circle class="milk" cx="245" cy="98" r="23"/><use href="#td-jun" x="223" y="71" width="44" height="48"/><rect class="milk" x="224" y="122" width="42" height="21" rx="10"/><text class="chip" x="245" y="133">준호</text>
<circle class="milk" cx="314" cy="148" r="23"/><use href="#td-su" x="292" y="121" width="44" height="48"/><rect class="milk" x="293" y="172" width="42" height="21" rx="10"/><text class="chip" x="314" y="183">수빈</text>
<circle class="milk" cx="343" cy="74" r="23"/><use href="#td-ji" x="321" y="47" width="44" height="48"/><rect class="milk" x="322" y="98" width="42" height="21" rx="10"/><text class="chip" x="343" y="109">지우</text></g>
<rect class="navy" x="123" y="278" width="154" height="28" rx="14"/><text class="chip white" x="200" y="292">점선 안이 내가 정한 거리</text>
</g>
</svg>
<ol class="steps">
<li>추천 설정(디스커버리)에서 거리를 정해요</li>
<li>조금 더 먼 사람도 볼지 내가 골라요</li>
</ol>
<p class="more">참고: <a href="https://www.help.tinder.com/hc/en-us/articles/115003340963-Discovery-Settings">틴더 디스커버리 설정</a></p>
</section>

<section class="slide">
<h3>한 명씩 거리를 재면 먼 사람도 다 살펴봐요</h3>
<svg class="dg" viewBox="0 0 400 242" role="img" aria-label="가상 주선소에서 나와 민지, 준호, 수빈, 지우 사이의 거리를 모두 잰다. 네 명 중 두 명만 2km 이내인 예시다.">
<rect class="line" x="6" y="6" width="388" height="230" rx="12"/>
<g class="td-art">
<text class="chip title" x="200" y="24">소개팅 주선소 · 나와 2km 이내</text>
<rect class="oak" x="14" y="61" width="372" height="156" rx="12"/><rect class="honey" x="14" y="55" width="372" height="156" rx="12"/>
<g class="lift"><rect class="grass-edge" x="25" y="49" width="80" height="132" rx="10"/><rect class="milk" x="25" y="45" width="80" height="132" rx="10"/>
<use href="#td-min" x="37" y="51.76" width="56" height="60.480000000000004"/>
<text class="chip ink title" x="65" y="128">민지</text>
<rect class="navy" x="32" y="143" width="66" height="26" rx="12"/><text class="chip white" x="65" y="157">1.5km</text></g>
<g class="lift"><rect class="grass-edge" x="115" y="49" width="80" height="132" rx="10"/><rect class="milk" x="115" y="45" width="80" height="132" rx="10"/>
<use href="#td-jun" x="127" y="51.76" width="56" height="60.480000000000004"/>
<text class="chip ink title" x="155" y="128">준호</text>
<rect class="navy" x="122" y="143" width="66" height="26" rx="12"/><text class="chip white" x="155" y="157">1km</text></g>
<g class="lift"><rect class="grass-edge" x="205" y="49" width="80" height="132" rx="10"/><rect class="milk" x="205" y="45" width="80" height="132" rx="10"/>
<use href="#td-su" x="217" y="51.76" width="56" height="60.480000000000004"/>
<text class="chip ink title" x="245" y="128">수빈</text>
<rect class="grass" x="212" y="143" width="66" height="26" rx="12"/><text class="chip ink" x="245" y="157">3km</text></g>
<g class="lift"><rect class="grass-edge" x="295" y="49" width="80" height="132" rx="10"/><rect class="milk" x="295" y="45" width="80" height="132" rx="10"/>
<use href="#td-ji" x="307" y="51.76" width="56" height="60.480000000000004"/>
<text class="chip ink title" x="335" y="128">지우</text>
<rect class="grass" x="302" y="143" width="66" height="26" rx="12"/><text class="chip ink" x="335" y="157">5km</text></g>
<path class="measure" d="M31 192h338"/>
<text class="chip " x="200" y="227">네 명 모두 거리를 재요</text>
</g>
</svg>
<ol class="steps">
<li>지금부터는 가상 주선소를 설계해 봐요</li>
<li>나는 2km 안의 사람만 찾아요 (예시)</li>
<li>다른 회원이 100만 명이면 100만 번 재요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">지도 접기: 준호가 있는 쪽을 남겨요</h2>

<section class="slide">
<h3>주선소 직원은 준호의 위치를 받아요</h3>
<svg class="dg" viewBox="0 0 400 246" role="img" aria-label="준호의 휴대폰이 주선소에 동경 4.6216도와 북위 52.2290도를 보낸다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="234" rx="12"/>
<g class="td-art">
<g class="lift"><rect class="navy" x="16" y="29" width="90" height="157" rx="16"/>
<rect class="sky" x="21" y="35" width="80" height="143" rx="12"/>
<rect class="navy" x="45" y="40" width="32" height="6" rx="5"/>
<use href="#td-jun" x="28.5" y="57.9" width="65" height="70.2"/>
<rect class="milk" x="32" y="136" width="58" height="26" rx="12"/><text class="chip ink" x="61" y="150">준호</text></g>
<path class="seam" d="M108 111H287"/><path class="navy" d="M279 104l12 7-12 7Z"/>
<g class="send-pin"><use href="#td-pin" x="134" y="84" width="22" height="28"/></g>
<text class="chip title" x="194" y="59">동경 4.6216°</text>
<text class="chip title" x="194" y="154">북위 52.2290°</text>
<g class="lift"><rect class="honey" x="294" y="38" width="89" height="130" rx="12"/>
<rect class="milk" x="301" y="48" width="75" height="107" rx="5"/>
<path class="rose" d="M290 50L303 22H375L388 50Q377 68 363 52Q351 68 339 52Q324 68 314 52Q300 68 290 50"/>
<use href="#td-clerk" x="306" y="67" width="66" height="77"/>
<rect class="oak" x="287" y="145" width="102" height="40" rx="12"/><rect class="honey" x="287" y="139" width="102" height="40" rx="12"/>
<rect class="milk" x="317" y="150" width="43" height="16" rx="5"/>
<rect class="oak" x="327" y="155" width="23" height="5" rx="5"/></g>
<text class="chip title" x="61" y="211">준호의 앱</text>
<text class="chip title" x="337" y="211">주선소 직원</text>
<text class="chip " x="337" y="232">서버</text>
</g>
</svg>
<ol class="steps">
<li>검색할 때 열어 볼 카드부터 줄여 봐요</li>
<li>직원(서버)은 위치별로 카드를 모아 둬요</li>
<li>준호의 카드가 들어갈 칸을 찾아봐요 (예시)</li>
</ol>
</section>

<section class="slide">
<h3>세계 지도를 세로로 접어 동쪽을 남겨요</h3>
<svg class="dg" id="tinder-map" viewBox="0 0 400 312" role="img" aria-label="세계 지도를 경도 0도에서 접는다. 준호는 동경 4.6216도로 동쪽에 있어 첫 자리에 1을 적는다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="300" rx="12"/>
<g class="td-art">
<text class="chip title" x="200" y="17">준호의 위치  ·  동경 4.6216°</text>
<g class="lift"><rect class="milk" x="19" y="46" width="362" height="174" rx="9"/><rect class="sky" x="26" y="53" width="348" height="160" rx="5"/><path class="leaf" d="M201 83L217 75L228 63L242 69L258 63L287 70L299 62L351 78L342 87L356 90L334 106L326 122L313 128L303 143L292 126L276 125L269 143L257 120L239 119L252 132L240 138L229 117L211 112L201 111ZM201 117L226 117L238 142L249 142L232 160L223 183L212 176L208 151L201 149ZM307 162L325 153L334 159L339 151L351 173L341 186L326 177L306 181Z"/><path class="crease" d="M287 53V213H374V53Z"/><path class="grid" d="M201 94H374M201 133H374M201 173H374M287 53V213"/><g class="fold"><rect class="milk" x="19" y="46" width="181" height="174" rx="7"/><rect class="sky" x="26" y="53" width="174" height="160" rx="3"/><path class="leaf" d="M30 77L55 70L86 75L106 66L132 80L121 94L107 100L96 116L109 132L98 128L83 118L72 100L56 82L36 88ZM108 130L128 126L137 134L159 142L148 164L130 175L130 195L119 179L115 156L104 144ZM137 62L168 63L156 86L145 82ZM194 117H200V149L187 144L181 133ZM192 106L200 99V111H190Z"/><path class="grid" d="M26 94H199M26 133H199M26 173H199M113 53V213"/><path class="crease" d="M26 53H113V213H26Z"/></g></g>
<path class="seam" d="M200 37V228"/>
<text class="chip" x="200" y="242">0°</text>
<text class="chip" x="64" y="242">서경 180°</text>
<text class="chip" x="336" y="242">동경 180°</text>
<g class="lift"><use href="#td-pin" x="191" y="52" width="26" height="35"/><rect class="milk" x="220" y="60" width="46" height="22" rx="11"/><text class="chip" x="243" y="72">준호</text></g>
<rect class="milk" x="47" y="151" width="97" height="36" rx="18"/><text class="chip title" x="95" y="170">서쪽  0</text>
<rect class="navy" x="256" y="151" width="97" height="36" rx="18"/><text class="chip white title" x="304" y="170">동쪽  1</text>
<text class="chip" x="106" y="281">직원의 기록</text>
<rect class="rose" x="154" y="265" width="30" height="32" rx="8"/>
<rect class="vacant" x="190" y="265" width="30" height="32" rx="8"/>
<rect class="vacant" x="226" y="265" width="30" height="32" rx="8"/>
<rect class="vacant" x="262" y="265" width="30" height="32" rx="8"/>
<rect class="vacant" x="298" y="265" width="30" height="32" rx="8"/>
<text class="chip white title" x="169" y="282">1</text>
</g>
</svg>
<ol class="steps">
<li>직원은 동서 위치(경도)부터 봐요</li>
<li>왼쪽은 0, 오른쪽은 1로 적어요</li>
<li>준호는 0°보다 동쪽이라 1이에요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://github.com/firebase/geofire-js/blob/master/packages/geofire-common/src/index.ts">Firebase GeoFire의 지오해시 계산과 문자표</a></p>
</section>

<section class="slide">
<h3>동쪽 지도를 가로로 접어 북쪽을 남겨요</h3>
<svg class="dg" viewBox="0 0 400 312" role="img" aria-label="준호는 북위 52.2290°다. 남위 90°부터 북위 90°까지 0°를 기준으로 나눠 1을 기록한다. 지금까지 11이다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="300" rx="12"/>
<g class="td-art">
<text class="chip title" x="200" y="17">준호의 위치  ·  북위 52.2290°</text>
<g class="lift"><rect class="milk" x="87" y="46" width="280" height="198" rx="9"/><defs><clipPath id="td-part-5-0"><rect class="milk" x="94" y="53" width="266" height="92" rx="0"/></clipPath></defs><g clip-path="url(#td-part-5-0)"><rect class="sky" x="94" y="53" width="266" height="184" rx="4"/><path class="leaf" d="M94 93.9L99.9 91.8L102.9 89.8L108.8 89.8L107.3 86.7L113.2 89.8L123.6 88.8L129.5 84.7L136.9 83.7L126.5 82.6L128 78.6L120.6 79.6L113.2 87.8L101.4 85.7L102.9 81.6L119.1 75.5L132.4 72.4L151.6 75.5L144.2 78.6L156.1 77.5L163.5 74.5L188.6 75.5L196 70.4L213.7 72.4L244.7 66.3L265.4 71.4L283.2 70.4L300.9 73.4L330.4 74.5L360 78.6L334.9 83.7L327.5 92.9L320.1 83.7L305.3 85.7L300.9 94.9L286.1 102.1L284.6 109.2L277.2 105.1L272.8 113.3L265.4 121.5L253.6 123.5L249.2 135.8L238.8 128.6L241.8 137.8L228.5 121.5L222.6 123.5L212.2 137.8L200.4 124.6L179.7 119.4L164.9 114.3L176.8 126.6L160.5 131.7L144.2 115.4L145.7 108.2L135.4 107.2L130.9 103.1L123.6 104.1L128 108.2L116.2 101L119.1 105.1L111.7 102.1L105.8 100L98.4 101L94 105.1ZM94 108.2L108.8 107.2L113.2 111.3L141.3 113.3L156.1 132.7L169.4 133.8L157.5 144L147.2 165.4L129.5 179.8L117.6 177.7L110.3 163.4L113.2 141.9L94 139.9ZM261 168.5L275.8 159.3L293.5 161.4L303.8 156.2L320.1 172.6L311.2 183.8L286.1 177.7L262.5 180.8ZM234.4 139.9L253.6 151.1L249.2 151.1ZM256.6 143L266.9 138.9L268.4 149.1L255.1 148.1ZM287.6 112.3L302.4 103.1L306.8 100L300.9 109.2ZM157.5 161.4L167.9 158.3L162 170.6Z"/><path class="grid" d="M94 145h266M227 53v184M94 99h266M94 191h266M160.5 53v184M293.5 53v184"/><path class="crease" d="M94 53h66.5v184H94ZM227 53h66.5v184H227Z"/></g>
<g class="td-fold-bottom"><defs><clipPath id="td-part-5-1"><rect class="milk" x="94" y="145" width="266" height="92" rx="0"/></clipPath></defs><g clip-path="url(#td-part-5-1)"><rect class="sky" x="94" y="53" width="266" height="184" rx="4"/><path class="leaf" d="M94 93.9L99.9 91.8L102.9 89.8L108.8 89.8L107.3 86.7L113.2 89.8L123.6 88.8L129.5 84.7L136.9 83.7L126.5 82.6L128 78.6L120.6 79.6L113.2 87.8L101.4 85.7L102.9 81.6L119.1 75.5L132.4 72.4L151.6 75.5L144.2 78.6L156.1 77.5L163.5 74.5L188.6 75.5L196 70.4L213.7 72.4L244.7 66.3L265.4 71.4L283.2 70.4L300.9 73.4L330.4 74.5L360 78.6L334.9 83.7L327.5 92.9L320.1 83.7L305.3 85.7L300.9 94.9L286.1 102.1L284.6 109.2L277.2 105.1L272.8 113.3L265.4 121.5L253.6 123.5L249.2 135.8L238.8 128.6L241.8 137.8L228.5 121.5L222.6 123.5L212.2 137.8L200.4 124.6L179.7 119.4L164.9 114.3L176.8 126.6L160.5 131.7L144.2 115.4L145.7 108.2L135.4 107.2L130.9 103.1L123.6 104.1L128 108.2L116.2 101L119.1 105.1L111.7 102.1L105.8 100L98.4 101L94 105.1ZM94 108.2L108.8 107.2L113.2 111.3L141.3 113.3L156.1 132.7L169.4 133.8L157.5 144L147.2 165.4L129.5 179.8L117.6 177.7L110.3 163.4L113.2 141.9L94 139.9ZM261 168.5L275.8 159.3L293.5 161.4L303.8 156.2L320.1 172.6L311.2 183.8L286.1 177.7L262.5 180.8ZM234.4 139.9L253.6 151.1L249.2 151.1ZM256.6 143L266.9 138.9L268.4 149.1L255.1 148.1ZM287.6 112.3L302.4 103.1L306.8 100L300.9 109.2ZM157.5 161.4L167.9 158.3L162 170.6Z"/><path class="grid" d="M94 145h266M227 53v184M94 99h266M94 191h266M160.5 53v184M293.5 53v184"/><path class="crease" d="M94 53h66.5v184H94ZM227 53h66.5v184H227Z"/></g></g></g>
<path class="seam" d="M82 145H372"/><text class="chip" x="45" y="53">북위 90°</text><text class="chip" x="45" y="145">0°</text><text class="chip" x="45" y="237">남위 90°</text>
<g class="lift"><use href="#td-pin" x="87.8" y="56.6" width="26" height="36"/><rect class="milk" x="116.8" y="58.599999999999994" width="46" height="22" rx="11"/><text class="chip ink" x="139.8" y="69.6">준호</text></g>
<rect class="navy" x="241" y="77" width="96" height="36" rx="18"/><text class="chip white title" x="289" y="96">북쪽  1</text>
<rect class="milk" x="241" y="177" width="96" height="36" rx="18"/><text class="chip ink title" x="289" y="196">남쪽  0</text>
<text class="chip" x="106" y="281">직원의 기록</text>
<rect class="navy" x="154" y="265" width="30" height="32" rx="8"/><text class="chip white title" x="169" y="282">1</text>
<rect class="rose" x="190" y="265" width="30" height="32" rx="8"/><text class="chip white title" x="205" y="282">1</text>
<rect class="vacant" x="226" y="265" width="30" height="32" rx="8"/>
<rect class="vacant" x="262" y="265" width="30" height="32" rx="8"/>
<rect class="vacant" x="298" y="265" width="30" height="32" rx="8"/>
</g>
</svg>
<ol class="steps">
<li>이번엔 남북 위치(위도)를 봐요</li>
<li>아래는 0, 위는 1로 적어요</li>
<li>준호는 적도 위라 1을 덧붙여요 (예시)</li>
</ol>
</section>

<section class="slide">
<h3>남은 지도를 세로로 접으니 이번엔 왼쪽이에요</h3>
<svg class="dg" viewBox="0 0 400 312" role="img" aria-label="준호는 동경 4.6216°다. 0°부터 동경 180°까지 동경 90°를 기준으로 나눠 0을 기록한다. 지금까지 110이다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="300" rx="12"/>
<g class="td-art">
<text class="chip title" x="200" y="17">준호의 위치  ·  동경 4.6216°</text>
<g class="lift"><rect class="milk" x="19" y="46" width="362" height="174" rx="9"/><defs><clipPath id="td-part-6-0"><rect class="milk" x="26" y="53" width="174" height="160" rx="0"/></clipPath></defs><g clip-path="url(#td-part-6-0)"><rect class="sky" x="26" y="53" width="348" height="160" rx="4"/><path class="leaf" d="M26 124.1L33.7 120.6L37.6 117L45.3 117L43.4 111.7L51.1 117L64.7 115.2L72.4 108.1L82.1 106.3L68.5 104.6L70.5 97.4L60.8 99.2L51.1 113.4L35.7 109.9L37.6 102.8L58.9 92.1L76.3 86.8L101.4 92.1L91.7 97.4L107.2 95.7L116.9 90.3L149.7 92.1L159.4 83.2L182.6 86.8L223.2 76.1L250.3 85L273.5 83.2L296.7 88.6L335.3 90.3L374 97.4L341.1 106.3L331.5 122.3L321.8 106.3L302.5 109.9L296.7 125.9L277.3 138.3L275.4 150.8L265.7 143.7L259.9 157.9L250.3 172.1L234.8 175.7L229 197L215.5 184.6L219.3 200.6L201.9 172.1L194.2 175.7L180.7 200.6L165.2 177.4L138.1 168.6L118.8 159.7L134.3 181L113 189.9L91.7 161.4L93.7 149L80.1 147.2L74.3 140.1L64.7 141.9L70.5 149L55 136.6L58.9 143.7L49.2 138.3L41.5 134.8L31.8 136.6L26 143.7ZM26 149L45.3 147.2L51.1 154.3L87.9 157.9L107.2 191.7L124.6 193.4L109.1 211.2L95.6 248.6L72.4 273.4L56.9 269.9L47.3 245L51.1 207.7L26 204.1ZM244.5 253.9L263.8 237.9L287 241.4L300.5 232.6L321.8 261L310.2 280.6L277.3 269.9L246.4 275.2ZM209.7 204.1L234.8 223.7L229 223.7ZM238.7 209.4L252.2 202.3L254.1 220.1L236.7 218.3ZM279.3 156.1L298.6 140.1L304.4 134.8L296.7 150.8ZM109.1 241.4L122.7 236.1L114.9 257.4Z"/><path class="grid" d="M26 133h348M200 53v160M26 93h348M26 173h348M113 53v160M287 53v160"/><path class="crease" d="M26 53h87v160H26ZM200 53h87v160H200Z"/></g>
<g class="td-fold-right"><defs><clipPath id="td-part-6-1"><rect class="milk" x="200" y="53" width="174" height="160" rx="0"/></clipPath></defs><g clip-path="url(#td-part-6-1)"><rect class="sky" x="26" y="53" width="348" height="160" rx="4"/><path class="leaf" d="M26 124.1L33.7 120.6L37.6 117L45.3 117L43.4 111.7L51.1 117L64.7 115.2L72.4 108.1L82.1 106.3L68.5 104.6L70.5 97.4L60.8 99.2L51.1 113.4L35.7 109.9L37.6 102.8L58.9 92.1L76.3 86.8L101.4 92.1L91.7 97.4L107.2 95.7L116.9 90.3L149.7 92.1L159.4 83.2L182.6 86.8L223.2 76.1L250.3 85L273.5 83.2L296.7 88.6L335.3 90.3L374 97.4L341.1 106.3L331.5 122.3L321.8 106.3L302.5 109.9L296.7 125.9L277.3 138.3L275.4 150.8L265.7 143.7L259.9 157.9L250.3 172.1L234.8 175.7L229 197L215.5 184.6L219.3 200.6L201.9 172.1L194.2 175.7L180.7 200.6L165.2 177.4L138.1 168.6L118.8 159.7L134.3 181L113 189.9L91.7 161.4L93.7 149L80.1 147.2L74.3 140.1L64.7 141.9L70.5 149L55 136.6L58.9 143.7L49.2 138.3L41.5 134.8L31.8 136.6L26 143.7ZM26 149L45.3 147.2L51.1 154.3L87.9 157.9L107.2 191.7L124.6 193.4L109.1 211.2L95.6 248.6L72.4 273.4L56.9 269.9L47.3 245L51.1 207.7L26 204.1ZM244.5 253.9L263.8 237.9L287 241.4L300.5 232.6L321.8 261L310.2 280.6L277.3 269.9L246.4 275.2ZM209.7 204.1L234.8 223.7L229 223.7ZM238.7 209.4L252.2 202.3L254.1 220.1L236.7 218.3ZM279.3 156.1L298.6 140.1L304.4 134.8L296.7 150.8ZM109.1 241.4L122.7 236.1L114.9 257.4Z"/><path class="grid" d="M26 133h348M200 53v160M26 93h348M26 173h348M113 53v160M287 53v160"/><path class="crease" d="M26 53h87v160H26ZM200 53h87v160H200Z"/></g></g></g>
<path class="seam" d="M200 37V228"/><text class="chip" x="45" y="242">0°</text><text class="chip" x="200" y="242">동경 90°</text><text class="chip" x="333" y="242">동경 180°</text>
<g class="lift"><use href="#td-pin" x="21.9" y="85.1" width="26" height="36"/><rect class="milk" x="50.9" y="87.1" width="46" height="22" rx="11"/><text class="chip ink" x="73.9" y="98.1">준호</text></g>
<rect class="navy" x="62" y="148" width="96" height="36" rx="18"/><text class="chip white title" x="110" y="167">서쪽  0</text>
<rect class="milk" x="242" y="148" width="96" height="36" rx="18"/><text class="chip ink title" x="290" y="167">동쪽  1</text>
<text class="chip" x="106" y="281">직원의 기록</text>
<rect class="navy" x="154" y="265" width="30" height="32" rx="8"/><text class="chip white title" x="169" y="282">1</text>
<rect class="navy" x="190" y="265" width="30" height="32" rx="8"/><text class="chip white title" x="205" y="282">1</text>
<rect class="rose" x="226" y="265" width="30" height="32" rx="8"/><text class="chip white title" x="241" y="282">0</text>
<rect class="vacant" x="262" y="265" width="30" height="32" rx="8"/>
<rect class="vacant" x="298" y="265" width="30" height="32" rx="8"/>
</g>
</svg>
<ol class="steps">
<li>남은 경도는 0°부터 동경 180°예요</li>
<li>준호는 동경 90°보다 서쪽에 있어요</li>
<li>직원은 11 뒤에 0을 적어요 (예시)</li>
</ol>
</section>

<section class="slide">
<h3>가로로 접을 땐 북위 45°가 가운데예요</h3>
<svg class="dg" viewBox="0 0 400 312" role="img" aria-label="준호는 북위 52.2290°다. 0°부터 북위 90°까지 북위 45°를 기준으로 나눠 1을 기록한다. 지금까지 1101이다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="300" rx="12"/>
<g class="td-art">
<text class="chip title" x="200" y="17">준호의 위치  ·  북위 52.2290°</text>
<g class="lift"><rect class="milk" x="87" y="46" width="280" height="198" rx="9"/><defs><clipPath id="td-part-7-0"><rect class="milk" x="94" y="53" width="266" height="92" rx="0"/></clipPath></defs><g clip-path="url(#td-part-7-0)"><rect class="sky" x="94" y="53" width="266" height="184" rx="4"/><path class="leaf" d="M94 134.8L105.8 130.7L111.7 126.6L123.6 126.6L120.6 120.5L132.4 126.6L153.1 124.6L164.9 116.4L179.7 114.3L159 112.3L162 104.1L147.2 106.2L132.4 122.5L108.8 118.4L111.7 110.2L144.2 98L170.8 91.8L209.3 98L194.5 104.1L218.1 102.1L232.9 95.9L283.2 98L297.9 87.8L333.4 91.8L395.5 79.6L436.8 89.8L472.3 87.8L507.8 93.9L566.9 95.9L626 104.1L575.8 114.3L561 132.7L546.2 114.3L516.6 118.4L507.8 136.8L478.2 151.1L475.3 165.4L460.5 157.3L451.6 173.6L436.8 190L413.2 194.1L404.3 218.6L383.6 204.3L389.6 222.7L363 190L351.1 194.1L330.4 222.7L306.8 196.1L265.4 185.9L235.9 175.7L259.5 200.2L227 210.4L194.5 177.7L197.4 163.4L176.8 161.4L167.9 153.2L153.1 155.2L162 163.4L138.3 149.1L144.2 157.3L129.5 151.1L117.6 147L102.9 149.1L94 157.3ZM94 163.4L123.6 161.4L132.4 169.5L188.6 173.6L218.1 212.5L244.7 214.5L221.1 235L200.4 277.9L164.9 306.5L141.3 302.4L126.5 273.8L132.4 230.9L94 226.8ZM428 284L457.5 265.6L493 269.7L513.7 259.5L546.2 292.2L528.5 314.7L478.2 302.4L430.9 308.6ZM374.8 226.8L413.2 249.3L404.3 249.3ZM419.1 232.9L439.8 224.7L442.8 245.2L416.2 243.1ZM481.2 171.6L510.7 153.2L519.6 147L507.8 165.4ZM221.1 269.7L241.8 263.6L230 288.1Z"/><path class="grid" d="M94 145h266M227 53v184M94 99h266M94 191h266M160.5 53v184M293.5 53v184"/><path class="crease" d="M94 53h66.5v184H94ZM227 53h66.5v184H227Z"/></g>
<g class="td-fold-bottom"><defs><clipPath id="td-part-7-1"><rect class="milk" x="94" y="145" width="266" height="92" rx="0"/></clipPath></defs><g clip-path="url(#td-part-7-1)"><rect class="sky" x="94" y="53" width="266" height="184" rx="4"/><path class="leaf" d="M94 134.8L105.8 130.7L111.7 126.6L123.6 126.6L120.6 120.5L132.4 126.6L153.1 124.6L164.9 116.4L179.7 114.3L159 112.3L162 104.1L147.2 106.2L132.4 122.5L108.8 118.4L111.7 110.2L144.2 98L170.8 91.8L209.3 98L194.5 104.1L218.1 102.1L232.9 95.9L283.2 98L297.9 87.8L333.4 91.8L395.5 79.6L436.8 89.8L472.3 87.8L507.8 93.9L566.9 95.9L626 104.1L575.8 114.3L561 132.7L546.2 114.3L516.6 118.4L507.8 136.8L478.2 151.1L475.3 165.4L460.5 157.3L451.6 173.6L436.8 190L413.2 194.1L404.3 218.6L383.6 204.3L389.6 222.7L363 190L351.1 194.1L330.4 222.7L306.8 196.1L265.4 185.9L235.9 175.7L259.5 200.2L227 210.4L194.5 177.7L197.4 163.4L176.8 161.4L167.9 153.2L153.1 155.2L162 163.4L138.3 149.1L144.2 157.3L129.5 151.1L117.6 147L102.9 149.1L94 157.3ZM94 163.4L123.6 161.4L132.4 169.5L188.6 173.6L218.1 212.5L244.7 214.5L221.1 235L200.4 277.9L164.9 306.5L141.3 302.4L126.5 273.8L132.4 230.9L94 226.8ZM428 284L457.5 265.6L493 269.7L513.7 259.5L546.2 292.2L528.5 314.7L478.2 302.4L430.9 308.6ZM374.8 226.8L413.2 249.3L404.3 249.3ZM419.1 232.9L439.8 224.7L442.8 245.2L416.2 243.1ZM481.2 171.6L510.7 153.2L519.6 147L507.8 165.4ZM221.1 269.7L241.8 263.6L230 288.1Z"/><path class="grid" d="M94 145h266M227 53v184M94 99h266M94 191h266M160.5 53v184M293.5 53v184"/><path class="crease" d="M94 53h66.5v184H94ZM227 53h66.5v184H227Z"/></g></g></g>
<path class="seam" d="M82 145H372"/><text class="chip" x="45" y="53">북위 90°</text><text class="chip" x="45" y="145">북위 45°</text><text class="chip" x="45" y="237">0°</text>
<g class="lift"><use href="#td-pin" x="94.7" y="95.2" width="26" height="36"/><rect class="milk" x="123.7" y="97.19999999999999" width="46" height="22" rx="11"/><text class="chip ink" x="146.7" y="108.19999999999999">준호</text></g>
<rect class="navy" x="241" y="77" width="96" height="36" rx="18"/><text class="chip white title" x="289" y="96">북쪽  1</text>
<rect class="milk" x="241" y="177" width="96" height="36" rx="18"/><text class="chip ink title" x="289" y="196">남쪽  0</text>
<text class="chip" x="106" y="281">직원의 기록</text>
<rect class="navy" x="154" y="265" width="30" height="32" rx="8"/><text class="chip white title" x="169" y="282">1</text>
<rect class="navy" x="190" y="265" width="30" height="32" rx="8"/><text class="chip white title" x="205" y="282">1</text>
<rect class="navy" x="226" y="265" width="30" height="32" rx="8"/><text class="chip white title" x="241" y="282">0</text>
<rect class="rose" x="262" y="265" width="30" height="32" rx="8"/><text class="chip white title" x="277" y="282">1</text>
<rect class="vacant" x="298" y="265" width="30" height="32" rx="8"/>
</g>
</svg>
<ol class="steps">
<li>남은 위도는 적도부터 북위 90°예요</li>
<li>준호는 북위 45°보다 북쪽에 있어요</li>
<li>직원은 110 뒤에 1을 적어요 (예시)</li>
</ol>
</section>

<section class="slide">
<h3>다시 세로로 접으면 동경 45°가 가운데예요</h3>
<svg class="dg" viewBox="0 0 400 312" role="img" aria-label="준호는 동경 4.6216°다. 0°부터 동경 90°까지 동경 45°를 기준으로 나눠 0을 기록한다. 지금까지 11010이다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="300" rx="12"/>
<g class="td-art">
<text class="chip title" x="200" y="17">준호의 위치  ·  동경 4.6216°</text>
<g class="lift"><rect class="milk" x="19" y="46" width="362" height="174" rx="9"/><defs><clipPath id="td-part-8-0"><rect class="milk" x="26" y="53" width="174" height="160" rx="0"/></clipPath></defs><g clip-path="url(#td-part-8-0)"><rect class="sky" x="26" y="53" width="348" height="160" rx="4"/><path class="leaf" d="M26 195.2L41.5 188.1L49.2 181L64.7 181L60.8 170.3L76.3 181L103.3 177.4L118.8 163.2L138.1 159.7L111.1 156.1L114.9 141.9L95.6 145.4L76.3 173.9L45.3 166.8L49.2 152.6L91.7 131.2L126.5 120.6L176.8 131.2L157.5 141.9L188.4 138.3L207.7 127.7L273.5 131.2L292.8 113.4L339.2 120.6L420.4 99.2L474.5 117L520.9 113.4L567.3 124.1L644.7 127.7L722 141.9L656.3 159.7L636.9 191.7L617.6 159.7L578.9 166.8L567.3 198.8L528.7 223.7L524.8 248.6L505.5 234.3L493.9 262.8L474.5 291.2L443.6 298.3L432 341L404.9 316.1L412.7 348.1L377.9 291.2L362.4 298.3L335.3 348.1L304.4 301.9L250.3 284.1L211.6 266.3L242.5 309L200 326.8L157.5 269.9L161.3 245L134.3 241.4L122.7 227.2L103.3 230.8L114.9 245L84 220.1L91.7 234.3L72.4 223.7L56.9 216.6L37.6 220.1L26 234.3ZM26 245L64.7 241.4L76.3 255.7L149.7 262.8L188.4 330.3L223.2 333.9L192.3 369.4L165.2 444.1L118.8 493.9L87.9 486.8L68.5 437L76.3 362.3L26 355.2ZM462.9 454.8L501.6 422.8L548 429.9L575.1 412.1L617.6 469L594.4 508.1L528.7 486.8L466.8 497.4ZM393.3 355.2L443.6 394.3L432 394.3ZM451.3 365.9L478.4 351.7L482.3 387.2L447.5 383.7ZM532.5 259.2L571.2 227.2L582.8 216.6L567.3 248.6ZM192.3 429.9L219.3 419.2L203.9 461.9Z"/><path class="grid" d="M26 133h348M200 53v160M26 93h348M26 173h348M113 53v160M287 53v160"/><path class="crease" d="M26 53h87v160H26ZM200 53h87v160H200Z"/></g>
<g class="td-fold-right"><defs><clipPath id="td-part-8-1"><rect class="milk" x="200" y="53" width="174" height="160" rx="0"/></clipPath></defs><g clip-path="url(#td-part-8-1)"><rect class="sky" x="26" y="53" width="348" height="160" rx="4"/><path class="leaf" d="M26 195.2L41.5 188.1L49.2 181L64.7 181L60.8 170.3L76.3 181L103.3 177.4L118.8 163.2L138.1 159.7L111.1 156.1L114.9 141.9L95.6 145.4L76.3 173.9L45.3 166.8L49.2 152.6L91.7 131.2L126.5 120.6L176.8 131.2L157.5 141.9L188.4 138.3L207.7 127.7L273.5 131.2L292.8 113.4L339.2 120.6L420.4 99.2L474.5 117L520.9 113.4L567.3 124.1L644.7 127.7L722 141.9L656.3 159.7L636.9 191.7L617.6 159.7L578.9 166.8L567.3 198.8L528.7 223.7L524.8 248.6L505.5 234.3L493.9 262.8L474.5 291.2L443.6 298.3L432 341L404.9 316.1L412.7 348.1L377.9 291.2L362.4 298.3L335.3 348.1L304.4 301.9L250.3 284.1L211.6 266.3L242.5 309L200 326.8L157.5 269.9L161.3 245L134.3 241.4L122.7 227.2L103.3 230.8L114.9 245L84 220.1L91.7 234.3L72.4 223.7L56.9 216.6L37.6 220.1L26 234.3ZM26 245L64.7 241.4L76.3 255.7L149.7 262.8L188.4 330.3L223.2 333.9L192.3 369.4L165.2 444.1L118.8 493.9L87.9 486.8L68.5 437L76.3 362.3L26 355.2ZM462.9 454.8L501.6 422.8L548 429.9L575.1 412.1L617.6 469L594.4 508.1L528.7 486.8L466.8 497.4ZM393.3 355.2L443.6 394.3L432 394.3ZM451.3 365.9L478.4 351.7L482.3 387.2L447.5 383.7ZM532.5 259.2L571.2 227.2L582.8 216.6L567.3 248.6ZM192.3 429.9L219.3 419.2L203.9 461.9Z"/><path class="grid" d="M26 133h348M200 53v160M26 93h348M26 173h348M113 53v160M287 53v160"/><path class="crease" d="M26 53h87v160H26ZM200 53h87v160H200Z"/></g></g></g>
<path class="seam" d="M200 37V228"/><text class="chip" x="45" y="242">0°</text><text class="chip" x="200" y="242">동경 45°</text><text class="chip" x="333" y="242">동경 90°</text>
<g class="lift"><use href="#td-pin" x="30.9" y="152.3" width="26" height="36"/><rect class="milk" x="59.9" y="154.3" width="46" height="22" rx="11"/><text class="chip ink" x="82.9" y="165.3">준호</text></g>
<rect class="navy" x="62" y="62" width="96" height="36" rx="18"/><text class="chip white title" x="110" y="81">서쪽  0</text>
<rect class="milk" x="242" y="62" width="96" height="36" rx="18"/><text class="chip ink title" x="290" y="81">동쪽  1</text>
<text class="chip" x="106" y="281">직원의 기록</text>
<rect class="navy" x="154" y="265" width="30" height="32" rx="8"/><text class="chip white title" x="169" y="282">1</text>
<rect class="navy" x="190" y="265" width="30" height="32" rx="8"/><text class="chip white title" x="205" y="282">1</text>
<rect class="navy" x="226" y="265" width="30" height="32" rx="8"/><text class="chip white title" x="241" y="282">0</text>
<rect class="navy" x="262" y="265" width="30" height="32" rx="8"/><text class="chip white title" x="277" y="282">1</text>
<rect class="rose" x="298" y="265" width="30" height="32" rx="8"/><text class="chip white title" x="313" y="282">0</text>
</g>
</svg>
<ol class="steps">
<li>경도는 0°부터 동경 90°까지 남았어요</li>
<li>준호는 동경 45°보다 서쪽에 있어요</li>
<li>직원이 다섯 번 적은 값은 11010이에요 (예시)</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">칸 주소: 다섯 번 접을 때마다 한 글자를 써요</h2>

<section class="slide">
<h3>11010에서 1이 있는 자리만 더하면 26이에요</h3>
<svg class="dg" viewBox="0 0 400 234" role="img" aria-label="다섯 자리의 값은 왼쪽부터 16, 8, 4, 2, 1이다. 11010에서는 16과 8과 2를 더한다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="222" rx="12"/>
<g class="td-art">
<text class="chip" x="50" y="61">기록</text><text class="chip" x="50" y="123">자릿값</text>
<g class="lift"><rect class="cavity" x="83" y="22" width="300" height="141" rx="17"/><rect class="honey" x="83" y="16" width="300" height="141" rx="17"/></g>
<rect class="oak" x="97" y="33" width="48" height="112" rx="11"/><rect class="milk" x="97" y="30" width="48" height="112" rx="11"/><rect class="navy" x="102" y="40" width="38" height="40" rx="9"/><text class="chip white title" x="121" y="61">1</text><path class="crease" d="M101 89h40v4h-40Z"/><text class="chip ink title" x="121" y="123">16</text>
<rect class="oak" x="153" y="33" width="48" height="112" rx="11"/><rect class="milk" x="153" y="30" width="48" height="112" rx="11"/><rect class="navy" x="158" y="40" width="38" height="40" rx="9"/><text class="chip white title" x="177" y="61">1</text><path class="crease" d="M157 89h40v4h-40Z"/><text class="chip ink title" x="177" y="123">8</text>
<rect class="oak" x="209" y="33" width="48" height="112" rx="11"/><rect class="peach" x="209" y="30" width="48" height="112" rx="11"/><rect class="milk" x="214" y="40" width="38" height="40" rx="9"/><text class="chip ink title" x="233" y="61">0</text><path class="crease" d="M213 89h40v4h-40Z"/><text class="chip ink title" x="233" y="123">4</text>
<rect class="oak" x="265" y="33" width="48" height="112" rx="11"/><rect class="milk" x="265" y="30" width="48" height="112" rx="11"/><rect class="navy" x="270" y="40" width="38" height="40" rx="9"/><text class="chip white title" x="289" y="61">1</text><path class="crease" d="M269 89h40v4h-40Z"/><text class="chip ink title" x="289" y="123">2</text>
<rect class="oak" x="321" y="33" width="48" height="112" rx="11"/><rect class="peach" x="321" y="30" width="48" height="112" rx="11"/><rect class="milk" x="326" y="40" width="38" height="40" rx="9"/><text class="chip ink title" x="345" y="61">0</text><path class="crease" d="M325 89h40v4h-40Z"/><text class="chip ink title" x="345" y="123">1</text>
<g class="lift"><rect class="hair" x="126" y="181" width="214" height="39" rx="18"/><rect class="navy" x="126" y="178" width="214" height="39" rx="18"/><text class="chip white title" x="233" y="198">16 + 8 + 2 = 26</text></g>
</g>
</svg>
<ol class="steps">
<li>0이나 1을 적은 한 자리가 1비트예요</li>
<li>맨 오른쪽부터 자릿값이 두 배씩 커져요</li>
<li>직원은 16과 8과 2만 더해요 (예시)</li>
</ol>
</section>

<section class="slide">
<h3>직원은 문자표에서 26번 글자 u를 찾아요</h3>
<svg class="dg" viewBox="0 0 400 316" role="img" aria-label="지오해시 문자표에는 0번부터 31번까지 글자가 하나씩 있다. 26번 글자는 u다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="304" rx="12"/>
<g class="td-art">
<text class="chip title" x="200" y="22">칸 주소(지오해시) 문자표</text>
<g class="lift"><rect class="cavity" x="12" y="44" width="376" height="258" rx="16"/><rect class="honey" x="12" y="39" width="376" height="258" rx="16"/></g>
<rect class="oak" x="23" y="52" width="39" height="53" rx="7"/><rect class="milk" x="23" y="49" width="39" height="53" rx="7"/><text class="chip ink" x="42.5" y="63">0</text><text class="chip ink title" x="42.5" y="86">0</text>
<rect class="oak" x="68" y="52" width="39" height="53" rx="7"/><rect class="milk" x="68" y="49" width="39" height="53" rx="7"/><text class="chip ink" x="87.5" y="63">1</text><text class="chip ink title" x="87.5" y="86">1</text>
<rect class="oak" x="113" y="52" width="39" height="53" rx="7"/><rect class="milk" x="113" y="49" width="39" height="53" rx="7"/><text class="chip ink" x="132.5" y="63">2</text><text class="chip ink title" x="132.5" y="86">2</text>
<rect class="oak" x="158" y="52" width="39" height="53" rx="7"/><rect class="milk" x="158" y="49" width="39" height="53" rx="7"/><text class="chip ink" x="177.5" y="63">3</text><text class="chip ink title" x="177.5" y="86">3</text>
<rect class="oak" x="203" y="52" width="39" height="53" rx="7"/><rect class="milk" x="203" y="49" width="39" height="53" rx="7"/><text class="chip ink" x="222.5" y="63">4</text><text class="chip ink title" x="222.5" y="86">4</text>
<rect class="oak" x="248" y="52" width="39" height="53" rx="7"/><rect class="milk" x="248" y="49" width="39" height="53" rx="7"/><text class="chip ink" x="267.5" y="63">5</text><text class="chip ink title" x="267.5" y="86">5</text>
<rect class="oak" x="293" y="52" width="39" height="53" rx="7"/><rect class="milk" x="293" y="49" width="39" height="53" rx="7"/><text class="chip ink" x="312.5" y="63">6</text><text class="chip ink title" x="312.5" y="86">6</text>
<rect class="oak" x="338" y="52" width="39" height="53" rx="7"/><rect class="milk" x="338" y="49" width="39" height="53" rx="7"/><text class="chip ink" x="357.5" y="63">7</text><text class="chip ink title" x="357.5" y="86">7</text>
<rect class="oak" x="23" y="112" width="39" height="53" rx="7"/><rect class="milk" x="23" y="109" width="39" height="53" rx="7"/><text class="chip ink" x="42.5" y="123">8</text><text class="chip ink title" x="42.5" y="146">8</text>
<rect class="oak" x="68" y="112" width="39" height="53" rx="7"/><rect class="milk" x="68" y="109" width="39" height="53" rx="7"/><text class="chip ink" x="87.5" y="123">9</text><text class="chip ink title" x="87.5" y="146">9</text>
<rect class="oak" x="113" y="112" width="39" height="53" rx="7"/><rect class="milk" x="113" y="109" width="39" height="53" rx="7"/><text class="chip ink" x="132.5" y="123">10</text><text class="chip ink title" x="132.5" y="146">b</text>
<rect class="oak" x="158" y="112" width="39" height="53" rx="7"/><rect class="milk" x="158" y="109" width="39" height="53" rx="7"/><text class="chip ink" x="177.5" y="123">11</text><text class="chip ink title" x="177.5" y="146">c</text>
<rect class="oak" x="203" y="112" width="39" height="53" rx="7"/><rect class="milk" x="203" y="109" width="39" height="53" rx="7"/><text class="chip ink" x="222.5" y="123">12</text><text class="chip ink title" x="222.5" y="146">d</text>
<rect class="oak" x="248" y="112" width="39" height="53" rx="7"/><rect class="milk" x="248" y="109" width="39" height="53" rx="7"/><text class="chip ink" x="267.5" y="123">13</text><text class="chip ink title" x="267.5" y="146">e</text>
<rect class="oak" x="293" y="112" width="39" height="53" rx="7"/><rect class="milk" x="293" y="109" width="39" height="53" rx="7"/><text class="chip ink" x="312.5" y="123">14</text><text class="chip ink title" x="312.5" y="146">f</text>
<rect class="oak" x="338" y="112" width="39" height="53" rx="7"/><rect class="milk" x="338" y="109" width="39" height="53" rx="7"/><text class="chip ink" x="357.5" y="123">15</text><text class="chip ink title" x="357.5" y="146">g</text>
<rect class="oak" x="23" y="172" width="39" height="53" rx="7"/><rect class="milk" x="23" y="169" width="39" height="53" rx="7"/><text class="chip ink" x="42.5" y="183">16</text><text class="chip ink title" x="42.5" y="206">h</text>
<rect class="oak" x="68" y="172" width="39" height="53" rx="7"/><rect class="milk" x="68" y="169" width="39" height="53" rx="7"/><text class="chip ink" x="87.5" y="183">17</text><text class="chip ink title" x="87.5" y="206">j</text>
<rect class="oak" x="113" y="172" width="39" height="53" rx="7"/><rect class="milk" x="113" y="169" width="39" height="53" rx="7"/><text class="chip ink" x="132.5" y="183">18</text><text class="chip ink title" x="132.5" y="206">k</text>
<rect class="oak" x="158" y="172" width="39" height="53" rx="7"/><rect class="milk" x="158" y="169" width="39" height="53" rx="7"/><text class="chip ink" x="177.5" y="183">19</text><text class="chip ink title" x="177.5" y="206">m</text>
<rect class="oak" x="203" y="172" width="39" height="53" rx="7"/><rect class="milk" x="203" y="169" width="39" height="53" rx="7"/><text class="chip ink" x="222.5" y="183">20</text><text class="chip ink title" x="222.5" y="206">n</text>
<rect class="oak" x="248" y="172" width="39" height="53" rx="7"/><rect class="milk" x="248" y="169" width="39" height="53" rx="7"/><text class="chip ink" x="267.5" y="183">21</text><text class="chip ink title" x="267.5" y="206">p</text>
<rect class="oak" x="293" y="172" width="39" height="53" rx="7"/><rect class="milk" x="293" y="169" width="39" height="53" rx="7"/><text class="chip ink" x="312.5" y="183">22</text><text class="chip ink title" x="312.5" y="206">q</text>
<rect class="oak" x="338" y="172" width="39" height="53" rx="7"/><rect class="milk" x="338" y="169" width="39" height="53" rx="7"/><text class="chip ink" x="357.5" y="183">23</text><text class="chip ink title" x="357.5" y="206">r</text>
<rect class="oak" x="23" y="232" width="39" height="53" rx="7"/><rect class="milk" x="23" y="229" width="39" height="53" rx="7"/><text class="chip ink" x="42.5" y="243">24</text><text class="chip ink title" x="42.5" y="266">s</text>
<rect class="oak" x="68" y="232" width="39" height="53" rx="7"/><rect class="milk" x="68" y="229" width="39" height="53" rx="7"/><text class="chip ink" x="87.5" y="243">25</text><text class="chip ink title" x="87.5" y="266">t</text>
<rect class="hair" x="113" y="232" width="39" height="53" rx="7"/><rect class="navy" x="113" y="229" width="39" height="53" rx="7"/><text class="chip white" x="132.5" y="243">26</text><text class="chip white title" x="132.5" y="266">u</text>
<rect class="oak" x="158" y="232" width="39" height="53" rx="7"/><rect class="milk" x="158" y="229" width="39" height="53" rx="7"/><text class="chip ink" x="177.5" y="243">27</text><text class="chip ink title" x="177.5" y="266">v</text>
<rect class="oak" x="203" y="232" width="39" height="53" rx="7"/><rect class="milk" x="203" y="229" width="39" height="53" rx="7"/><text class="chip ink" x="222.5" y="243">28</text><text class="chip ink title" x="222.5" y="266">w</text>
<rect class="oak" x="248" y="232" width="39" height="53" rx="7"/><rect class="milk" x="248" y="229" width="39" height="53" rx="7"/><text class="chip ink" x="267.5" y="243">29</text><text class="chip ink title" x="267.5" y="266">x</text>
<rect class="oak" x="293" y="232" width="39" height="53" rx="7"/><rect class="milk" x="293" y="229" width="39" height="53" rx="7"/><text class="chip ink" x="312.5" y="243">30</text><text class="chip ink title" x="312.5" y="266">y</text>
<rect class="oak" x="338" y="232" width="39" height="53" rx="7"/><rect class="milk" x="338" y="229" width="39" height="53" rx="7"/><text class="chip ink" x="357.5" y="243">31</text><text class="chip ink title" x="357.5" y="266">z</text>
</g>
</svg>
<ol class="steps">
<li>다섯 자리로 0부터 31까지 쓸 수 있어요</li>
<li>직원은 숫자마다 정해진 글자를 써요</li>
<li>준호의 칸 주소는 u로 시작해요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://github.com/firebase/geofire-js/blob/master/packages/geofire-common/src/index.ts">Firebase GeoFire의 지오해시 계산과 문자표</a></p>
</section>

<section class="slide">
<h3>같은 방법으로 준호의 칸 주소 u1731을 만들어요</h3>
<svg class="dg" viewBox="0 0 400 302" role="img" aria-label="직원이 준호의 위치에 맞춰 25번 접은 기록을 5개씩 묶는다. 각 묶음의 값은 26, 1, 7, 3, 1이다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="290" rx="12"/>
<g class="td-art">
<g class="lift"><rect class="cavity" x="16" y="20" width="368" height="267" rx="15"/><rect class="honey" x="16" y="15" width="368" height="267" rx="15"/></g>
<text class="chip ink" x="75" y="39">접은 순서</text>
<text class="chip ink" x="177" y="39">기록</text>
<text class="chip ink" x="267" y="39">번호</text>
<text class="chip ink" x="339" y="39">글자</text>
<rect class="oak" x="28" y="57" width="282" height="36" rx="7"/><rect class="milk" x="28" y="54" width="282" height="36" rx="7"/><text class="chip ink" x="75" y="73">1~5번째</text><rect class="navy" x="119" y="59" width="21" height="26" rx="5"/><text class="chip white" x="129.5" y="73">1</text><rect class="navy" x="143" y="59" width="21" height="26" rx="5"/><text class="chip white" x="153.5" y="73">1</text><rect class="peach" x="167" y="59" width="21" height="26" rx="5"/><text class="chip ink" x="177.5" y="73">0</text><rect class="navy" x="191" y="59" width="21" height="26" rx="5"/><text class="chip white" x="201.5" y="73">1</text><rect class="peach" x="215" y="59" width="21" height="26" rx="5"/><text class="chip ink" x="225.5" y="73">0</text><text class="chip ink title" x="267" y="73">26</text><rect class="hair" x="317" y="57" width="45" height="36" rx="7"/><rect class="navy" x="317" y="54" width="45" height="36" rx="7"/><text class="chip white title" x="339" y="73">u</text>
<rect class="oak" x="28" y="101" width="282" height="36" rx="7"/><rect class="milk" x="28" y="98" width="282" height="36" rx="7"/><text class="chip ink" x="75" y="117">6~10번째</text><rect class="peach" x="119" y="103" width="21" height="26" rx="5"/><text class="chip ink" x="129.5" y="117">0</text><rect class="peach" x="143" y="103" width="21" height="26" rx="5"/><text class="chip ink" x="153.5" y="117">0</text><rect class="peach" x="167" y="103" width="21" height="26" rx="5"/><text class="chip ink" x="177.5" y="117">0</text><rect class="peach" x="191" y="103" width="21" height="26" rx="5"/><text class="chip ink" x="201.5" y="117">0</text><rect class="navy" x="215" y="103" width="21" height="26" rx="5"/><text class="chip white" x="225.5" y="117">1</text><text class="chip ink title" x="267" y="117">1</text><rect class="hair" x="317" y="101" width="45" height="36" rx="7"/><rect class="navy" x="317" y="98" width="45" height="36" rx="7"/><text class="chip white title" x="339" y="117">1</text>
<rect class="oak" x="28" y="145" width="282" height="36" rx="7"/><rect class="milk" x="28" y="142" width="282" height="36" rx="7"/><text class="chip ink" x="75" y="161">11~15번째</text><rect class="peach" x="119" y="147" width="21" height="26" rx="5"/><text class="chip ink" x="129.5" y="161">0</text><rect class="peach" x="143" y="147" width="21" height="26" rx="5"/><text class="chip ink" x="153.5" y="161">0</text><rect class="navy" x="167" y="147" width="21" height="26" rx="5"/><text class="chip white" x="177.5" y="161">1</text><rect class="navy" x="191" y="147" width="21" height="26" rx="5"/><text class="chip white" x="201.5" y="161">1</text><rect class="navy" x="215" y="147" width="21" height="26" rx="5"/><text class="chip white" x="225.5" y="161">1</text><text class="chip ink title" x="267" y="161">7</text><rect class="hair" x="317" y="145" width="45" height="36" rx="7"/><rect class="navy" x="317" y="142" width="45" height="36" rx="7"/><text class="chip white title" x="339" y="161">7</text>
<rect class="oak" x="28" y="189" width="282" height="36" rx="7"/><rect class="milk" x="28" y="186" width="282" height="36" rx="7"/><text class="chip ink" x="75" y="205">16~20번째</text><rect class="peach" x="119" y="191" width="21" height="26" rx="5"/><text class="chip ink" x="129.5" y="205">0</text><rect class="peach" x="143" y="191" width="21" height="26" rx="5"/><text class="chip ink" x="153.5" y="205">0</text><rect class="peach" x="167" y="191" width="21" height="26" rx="5"/><text class="chip ink" x="177.5" y="205">0</text><rect class="navy" x="191" y="191" width="21" height="26" rx="5"/><text class="chip white" x="201.5" y="205">1</text><rect class="navy" x="215" y="191" width="21" height="26" rx="5"/><text class="chip white" x="225.5" y="205">1</text><text class="chip ink title" x="267" y="205">3</text><rect class="hair" x="317" y="189" width="45" height="36" rx="7"/><rect class="navy" x="317" y="186" width="45" height="36" rx="7"/><text class="chip white title" x="339" y="205">3</text>
<rect class="oak" x="28" y="233" width="282" height="36" rx="7"/><rect class="milk" x="28" y="230" width="282" height="36" rx="7"/><text class="chip ink" x="75" y="249">21~25번째</text><rect class="peach" x="119" y="235" width="21" height="26" rx="5"/><text class="chip ink" x="129.5" y="249">0</text><rect class="peach" x="143" y="235" width="21" height="26" rx="5"/><text class="chip ink" x="153.5" y="249">0</text><rect class="peach" x="167" y="235" width="21" height="26" rx="5"/><text class="chip ink" x="177.5" y="249">0</text><rect class="peach" x="191" y="235" width="21" height="26" rx="5"/><text class="chip ink" x="201.5" y="249">0</text><rect class="navy" x="215" y="235" width="21" height="26" rx="5"/><text class="chip white" x="225.5" y="249">1</text><text class="chip ink title" x="267" y="249">1</text><rect class="hair" x="317" y="233" width="45" height="36" rx="7"/><rect class="navy" x="317" y="230" width="45" height="36" rx="7"/><text class="chip white title" x="339" y="249">1</text>
</g>
</svg>
<ol class="steps">
<li>이렇게 만든 칸 주소를 지오해시라고 해요</li>
<li>여섯 번째는 가로로 접어 위도를 봐요</li>
<li>여기선 25번 접고 다섯 글자를 써요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://github.com/firebase/geofire-js/blob/master/packages/geofire-common/src/index.ts">Firebase GeoFire의 지오해시 계산과 문자표</a></p>
</section>

<section class="slide">
<h3>글자가 하나 늘면 한 칸이 32칸으로 나뉘어요</h3>
<svg class="dg" viewBox="0 0 400 274" role="img" aria-label="u173 칸을 가로 8칸 세로 4칸으로 나눈다. 맨 아래 왼쪽에서 둘째 칸이 u1731이다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="262" rx="12"/>
<g class="td-art">
<text class="chip title" x="200" y="22">u173 한 칸을 확대했어요</text>
<g class="lift"><rect class="grass-edge" x="15" y="46" width="370" height="183" rx="15"/><rect class="grass" x="15" y="39" width="370" height="183" rx="15"/></g>
<rect class="grass-edge" x="26" y="177" width="40" height="36" rx="8"/><rect class="milk" x="26" y="174" width="40" height="36" rx="8"/><text class="chip ink title" x="46" y="193">0</text>
<rect class="oak" x="70" y="177" width="40" height="36" rx="8"/><rect class="honey" x="70" y="174" width="40" height="36" rx="8"/><text class="chip ink title" x="90" y="193">1</text>
<rect class="grass-edge" x="114" y="177" width="40" height="36" rx="8"/><rect class="milk" x="114" y="174" width="40" height="36" rx="8"/><text class="chip ink title" x="134" y="193">4</text>
<rect class="grass-edge" x="158" y="177" width="40" height="36" rx="8"/><rect class="milk" x="158" y="174" width="40" height="36" rx="8"/><text class="chip ink title" x="178" y="193">5</text>
<rect class="grass-edge" x="202" y="177" width="40" height="36" rx="8"/><rect class="milk" x="202" y="174" width="40" height="36" rx="8"/><text class="chip ink title" x="222" y="193">h</text>
<rect class="grass-edge" x="246" y="177" width="40" height="36" rx="8"/><rect class="milk" x="246" y="174" width="40" height="36" rx="8"/><text class="chip ink title" x="266" y="193">j</text>
<rect class="grass-edge" x="290" y="177" width="40" height="36" rx="8"/><rect class="milk" x="290" y="174" width="40" height="36" rx="8"/><text class="chip ink title" x="310" y="193">n</text>
<rect class="grass-edge" x="334" y="177" width="40" height="36" rx="8"/><rect class="milk" x="334" y="174" width="40" height="36" rx="8"/><text class="chip ink title" x="354" y="193">p</text>
<rect class="grass-edge" x="26" y="135" width="40" height="36" rx="8"/><rect class="milk" x="26" y="132" width="40" height="36" rx="8"/><text class="chip ink title" x="46" y="151">2</text>
<rect class="grass-edge" x="70" y="135" width="40" height="36" rx="8"/><rect class="milk" x="70" y="132" width="40" height="36" rx="8"/><text class="chip ink title" x="90" y="151">3</text>
<rect class="grass-edge" x="114" y="135" width="40" height="36" rx="8"/><rect class="milk" x="114" y="132" width="40" height="36" rx="8"/><text class="chip ink title" x="134" y="151">6</text>
<rect class="grass-edge" x="158" y="135" width="40" height="36" rx="8"/><rect class="milk" x="158" y="132" width="40" height="36" rx="8"/><text class="chip ink title" x="178" y="151">7</text>
<rect class="grass-edge" x="202" y="135" width="40" height="36" rx="8"/><rect class="milk" x="202" y="132" width="40" height="36" rx="8"/><text class="chip ink title" x="222" y="151">k</text>
<rect class="grass-edge" x="246" y="135" width="40" height="36" rx="8"/><rect class="milk" x="246" y="132" width="40" height="36" rx="8"/><text class="chip ink title" x="266" y="151">m</text>
<rect class="grass-edge" x="290" y="135" width="40" height="36" rx="8"/><rect class="milk" x="290" y="132" width="40" height="36" rx="8"/><text class="chip ink title" x="310" y="151">q</text>
<rect class="grass-edge" x="334" y="135" width="40" height="36" rx="8"/><rect class="milk" x="334" y="132" width="40" height="36" rx="8"/><text class="chip ink title" x="354" y="151">r</text>
<rect class="grass-edge" x="26" y="93" width="40" height="36" rx="8"/><rect class="milk" x="26" y="90" width="40" height="36" rx="8"/><text class="chip ink title" x="46" y="109">8</text>
<rect class="grass-edge" x="70" y="93" width="40" height="36" rx="8"/><rect class="milk" x="70" y="90" width="40" height="36" rx="8"/><text class="chip ink title" x="90" y="109">9</text>
<rect class="grass-edge" x="114" y="93" width="40" height="36" rx="8"/><rect class="milk" x="114" y="90" width="40" height="36" rx="8"/><text class="chip ink title" x="134" y="109">d</text>
<rect class="grass-edge" x="158" y="93" width="40" height="36" rx="8"/><rect class="milk" x="158" y="90" width="40" height="36" rx="8"/><text class="chip ink title" x="178" y="109">e</text>
<rect class="grass-edge" x="202" y="93" width="40" height="36" rx="8"/><rect class="milk" x="202" y="90" width="40" height="36" rx="8"/><text class="chip ink title" x="222" y="109">s</text>
<rect class="grass-edge" x="246" y="93" width="40" height="36" rx="8"/><rect class="milk" x="246" y="90" width="40" height="36" rx="8"/><text class="chip ink title" x="266" y="109">t</text>
<rect class="grass-edge" x="290" y="93" width="40" height="36" rx="8"/><rect class="milk" x="290" y="90" width="40" height="36" rx="8"/><text class="chip ink title" x="310" y="109">w</text>
<rect class="grass-edge" x="334" y="93" width="40" height="36" rx="8"/><rect class="milk" x="334" y="90" width="40" height="36" rx="8"/><text class="chip ink title" x="354" y="109">x</text>
<rect class="grass-edge" x="26" y="51" width="40" height="36" rx="8"/><rect class="milk" x="26" y="48" width="40" height="36" rx="8"/><text class="chip ink title" x="46" y="67">b</text>
<rect class="grass-edge" x="70" y="51" width="40" height="36" rx="8"/><rect class="milk" x="70" y="48" width="40" height="36" rx="8"/><text class="chip ink title" x="90" y="67">c</text>
<rect class="grass-edge" x="114" y="51" width="40" height="36" rx="8"/><rect class="milk" x="114" y="48" width="40" height="36" rx="8"/><text class="chip ink title" x="134" y="67">f</text>
<rect class="grass-edge" x="158" y="51" width="40" height="36" rx="8"/><rect class="milk" x="158" y="48" width="40" height="36" rx="8"/><text class="chip ink title" x="178" y="67">g</text>
<rect class="grass-edge" x="202" y="51" width="40" height="36" rx="8"/><rect class="milk" x="202" y="48" width="40" height="36" rx="8"/><text class="chip ink title" x="222" y="67">u</text>
<rect class="grass-edge" x="246" y="51" width="40" height="36" rx="8"/><rect class="milk" x="246" y="48" width="40" height="36" rx="8"/><text class="chip ink title" x="266" y="67">v</text>
<rect class="grass-edge" x="290" y="51" width="40" height="36" rx="8"/><rect class="milk" x="290" y="48" width="40" height="36" rx="8"/><text class="chip ink title" x="310" y="67">y</text>
<rect class="grass-edge" x="334" y="51" width="40" height="36" rx="8"/><rect class="milk" x="334" y="48" width="40" height="36" rx="8"/><text class="chip ink title" x="354" y="67">z</text>
<text class="chip title" x="200" y="251">노란 칸 · u1731</text>
</g>
</svg>
<ol class="steps">
<li>다섯 번 더 접으면 칸이 32개가 돼요</li>
<li>각 칸에는 마지막 글자만 적었어요</li>
<li>준호는 아래에서 왼쪽 두 번째 칸에 있어요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://firebase.google.com/docs/firestore/solutions/geoqueries?hl=ko">Firebase 지역 쿼리</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">회원 카드: 직원이 칸 주소순으로 서랍을 정리해요</h2>

<section class="slide">
<h3>직원은 준호의 카드에 주소표를 붙여요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="준호의 회원 카드에는 동경 4.6216도와 북위 52.2290도가 남고 위에 칸 주소 u1731이 붙는다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="248" rx="12"/>
<g class="td-art">
<g class="lift"><rect class="oak" x="39" y="63" width="322" height="171" rx="12"/><rect class="honey" x="39" y="57" width="322" height="171" rx="12"/>
<rect class="milk" x="48" y="66" width="304" height="151" rx="11"/>
<rect class="grass" x="62" y="72" width="106" height="126" rx="13"/>
<use href="#td-jun" x="74" y="75.72" width="82" height="88.56"/>
<text class="chip ink title" x="115" y="181">준호</text>
<path class="seam" d="M183 74V198"/>
<use href="#td-pin" x="203" y="86" width="18" height="24"/>
<text class="chip ink" x="268" y="96">회원 위치</text>
<text class="chip title ink" x="267" y="138">동경 4.6216°</text>
<text class="chip title ink" x="267" y="174">북위 52.2290°</text></g>
<g class="tag-in"><rect class="rose" x="208" y="16" width="120" height="53" rx="11"/><rect class="navy" x="213" y="20" width="110" height="44" rx="9"/><text class="chip white title" x="268" y="43">u1731</text></g>
</g>
</svg>
<ol class="steps">
<li>칸 주소만 보면 칸 안의 어디인지는 몰라요</li>
<li>직원은 나중에 거리를 잴 좌표도 남겨요</li>
<li>준호의 주소표에는 u1731을 써요 (예시)</li>
</ol>
</section>

<section class="slide">
<h3>직원은 같은 주소의 카드를 한 서랍에 모아요</h3>
<svg class="dg" id="tinder-drawer" viewBox="0 0 400 326" role="img" aria-label="직원이 준호의 주소표 u1731을 보고 수빈과 같은 가운데 서랍에 넣는다. 왼쪽에는 민지와 나, 오른쪽에는 지우가 있다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="314" rx="12"/>
<g class="td-art">
<g class="lift"><rect class="oak" x="15" y="98" width="370" height="171" rx="15"/><path class="honey" d="M15 109Q15 101 22 95L42 75Q45 72 54 72H346Q355 72 358 75L378 95Q385 101 385 109Z"/><rect class="honey" x="11" y="101" width="378" height="15" rx="7"/></g>
<rect class="cavity" x="26" y="123" width="112" height="134" rx="9"/><path class="oak" d="M26 133l-6 48v59l6 13ZM138 133l6 48v59l-6 13Z"/>
<rect class="cavity" x="144" y="123" width="112" height="134" rx="9"/><path class="oak" d="M144 133l-6 48v59l6 13ZM256 133l6 48v59l-6 13Z"/>
<rect class="cavity" x="262" y="123" width="112" height="134" rx="9"/><path class="oak" d="M262 133l-6 48v59l6 13ZM374 133l6 48v59l-6 13Z"/>
<g class="lift"><rect class="milk" x="31" y="112" width="48" height="82" rx="5"/><use href="#td-min" x="34" y="113" width="42" height="46"/><text class="chip" x="55" y="169">민지</text></g>
<g class="lift"><rect class="milk" x="84" y="112" width="48" height="82" rx="5"/><use href="#td-me" x="87" y="113" width="42" height="46"/><text class="chip" x="108" y="169">나</text></g>
<g class="lift"><rect class="milk" x="204" y="112" width="48" height="82" rx="5"/><use href="#td-su" x="207" y="113" width="42" height="46"/><text class="chip" x="228" y="169">수빈</text></g>
<g class="lift"><rect class="milk" x="295" y="112" width="48" height="82" rx="5"/><use href="#td-ji" x="298" y="113" width="42" height="46"/><text class="chip" x="319" y="169">지우</text></g>
<defs><clipPath id="td-slot"><rect x="141" y="0" width="60" height="215"/></clipPath></defs>
<g clip-path="url(#td-slot)"><g class="drop-card"><g class="lift"><rect class="milk" x="150" y="17" width="48" height="186" rx="6"/><use href="#td-jun" x="152" y="24" width="44" height="47"/><text class="chip" x="174" y="82">준호</text><rect class="navy" x="151" y="96" width="46" height="24" rx="5"/><text class="chip white" x="174" y="109">u1731</text></g></g></g>
<g class="lift"><rect class="oak" x="26" y="185" width="112" height="73" rx="8"/><rect class="honey" x="26" y="185" width="112" height="66" rx="8"/><rect class="milk" x="41" y="195" width="82" height="29" rx="5"/><text class="chip title" x="82" y="211">u1730</text><rect class="cavity" x="58" y="232" width="48" height="10" rx="5"/><rect class="oak" x="58" y="229" width="48" height="9" rx="5"/></g>
<g class="lift"><rect class="oak" x="144" y="199" width="112" height="73" rx="8"/><rect class="honey" x="144" y="199" width="112" height="66" rx="8"/><rect class="navy" x="159" y="209" width="82" height="29" rx="5"/><text class="chip white title" x="200" y="225">u1731</text><rect class="cavity" x="176" y="246" width="48" height="10" rx="5"/><rect class="oak" x="176" y="243" width="48" height="9" rx="5"/></g>
<g class="lift"><rect class="oak" x="262" y="185" width="112" height="73" rx="8"/><rect class="honey" x="262" y="185" width="112" height="66" rx="8"/><rect class="milk" x="277" y="195" width="82" height="29" rx="5"/><text class="chip title" x="318" y="211">u1734</text><rect class="cavity" x="294" y="232" width="48" height="10" rx="5"/><rect class="oak" x="294" y="229" width="48" height="9" rx="5"/></g>
<text class="chip title" x="200" y="305">칸 주소가 같은 준호와 수빈</text>
</g>
</svg>
<ol class="steps">
<li>직원은 다른 회원의 칸 주소도 구해요</li>
<li>준호와 수빈의 카드는 같은 서랍에 넣어요 (예시)</li>
<li>위치로 찾게 정리한 목록이 공간 인덱스예요</li>
</ol>
<p class="more">참고: <a href="https://firebase.google.com/docs/firestore/solutions/geoqueries?hl=ko">Firebase 지역 쿼리</a></p>
</section>

<section class="slide">
<h3>준호가 칸을 건너오면 카드도 옮겨요</h3>
<svg class="dg" viewBox="0 0 400 334" role="img" aria-label="이동 전에는 u1734에 준호와 지우가 있고 u1731에 수빈만 있다. 이동 후 준호의 카드는 u1731에만 있다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="322" rx="12"/>
<g class="td-art">
<text class="chip title" x="58" y="86">이동 전</text><g class="lift"><rect class="oak" x="106" y="23" width="274" height="137" rx="12"/><rect class="honey" x="106" y="17" width="274" height="137" rx="12"/>
<rect class="cavity" x="126" y="23" width="106" height="106" rx="7"/><rect class="milk" x="157" y="28" width="44" height="72" rx="5"/><use href="#td-su" x="161" y="30.56" width="36" height="38.88"/><text class="chip ink" x="179" y="81">수빈</text><rect class="oak" x="124" y="103" width="110" height="45" rx="12"/><rect class="honey" x="124" y="97" width="110" height="45" rx="12"/><rect class="milk" x="140" y="105" width="78" height="26" rx="12"/><text class="chip ink" x="179" y="119">u1731</text>
<rect class="cavity" x="254" y="23" width="106" height="106" rx="7"/><rect class="milk" x="260.5" y="28" width="44" height="72" rx="5"/><use href="#td-jun" x="264.5" y="30.56" width="36" height="38.88"/><text class="chip ink" x="282.5" y="81">준호</text>
<rect class="milk" x="309.5" y="28" width="44" height="72" rx="5"/><use href="#td-ji" x="313.5" y="30.56" width="36" height="38.88"/><text class="chip ink" x="331.5" y="81">지우</text><rect class="oak" x="252" y="103" width="110" height="45" rx="12"/><rect class="honey" x="252" y="97" width="110" height="45" rx="12"/><rect class="navy" x="268" y="105" width="78" height="26" rx="12"/><text class="chip white" x="307" y="119">u1734</text></g>
<text class="chip title" x="58" y="243">이동 후</text><g class="lift"><rect class="oak" x="106" y="180" width="274" height="137" rx="12"/><rect class="honey" x="106" y="174" width="274" height="137" rx="12"/>
<rect class="cavity" x="126" y="180" width="106" height="106" rx="7"/><rect class="milk" x="132.5" y="185" width="44" height="72" rx="5"/><use href="#td-jun" x="136.5" y="187.56" width="36" height="38.88"/><text class="chip ink" x="154.5" y="238">준호</text>
<rect class="milk" x="181.5" y="185" width="44" height="72" rx="5"/><use href="#td-su" x="185.5" y="187.56" width="36" height="38.88"/><text class="chip ink" x="203.5" y="238">수빈</text><rect class="oak" x="124" y="260" width="110" height="45" rx="12"/><rect class="honey" x="124" y="254" width="110" height="45" rx="12"/><rect class="navy" x="140" y="262" width="78" height="26" rx="12"/><text class="chip white" x="179" y="276">u1731</text>
<rect class="cavity" x="254" y="180" width="106" height="106" rx="7"/><rect class="milk" x="285" y="185" width="44" height="72" rx="5"/><use href="#td-ji" x="289" y="187.56" width="36" height="38.88"/><text class="chip ink" x="307" y="238">지우</text><rect class="oak" x="252" y="260" width="110" height="45" rx="12"/><rect class="honey" x="252" y="254" width="110" height="45" rx="12"/><rect class="milk" x="268" y="262" width="78" height="26" rx="12"/><text class="chip ink" x="307" y="276">u1734</text></g>
</g>
</svg>
<ol class="steps">
<li>준호가 옆 칸에서 지금 자리로 왔어요 (예시)</li>
<li>직원은 새 위치를 받으면 좌표를 고쳐요</li>
<li>칸이 바뀌면 주소표도 바꿔 새 서랍에 넣어요</li>
</ol>
</section>

<section class="slide">
<h3>내가 검색하면 직원은 내 칸부터 열어 봐요</h3>
<svg class="dg" viewBox="0 0 400 280" role="img" aria-label="내 위치에서 찾은 u1730 서랍에는 민지와 내 카드가 있다. 내 카드를 빼면 민지만 남는다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="268" rx="12"/>
<g class="td-art">
<text class="chip title" x="200" y="26">내 위치 · 동경 4.6069°  북위 52.2290°</text>
<g class="lift"><rect class="oak" x="14" y="66" width="372" height="149" rx="12"/><rect class="honey" x="14" y="60" width="372" height="149" rx="12"/>
<rect class="cavity" x="25" y="68" width="106" height="106" rx="7"/><rect class="milk" x="31.5" y="73" width="44" height="72" rx="5"/><use href="#td-min" x="35.5" y="75.56" width="36" height="38.88"/><text class="chip ink" x="53.5" y="126">민지</text>
<rect class="milk" x="80.5" y="73" width="44" height="72" rx="5"/><use href="#td-me" x="84.5" y="75.56" width="36" height="38.88"/><text class="chip ink" x="102.5" y="126">나</text><rect class="oak" x="23" y="148" width="110" height="45" rx="12"/><rect class="honey" x="23" y="142" width="110" height="45" rx="12"/><rect class="navy" x="39" y="150" width="78" height="26" rx="12"/><text class="chip white" x="78" y="164">u1730</text>
<rect class="cavity" x="143" y="70" width="114" height="120" rx="8"/><rect class="oak" x="146" y="79" width="108" height="106" rx="12"/><rect class="honey" x="146" y="73" width="108" height="106" rx="12"/><rect class="milk" x="162" y="95" width="76" height="26" rx="12"/><text class="chip ink" x="200" y="109">u1731</text><rect class="oak" x="174" y="141" width="52" height="12" rx="5"/><rect class="cavity" x="174" y="138" width="52" height="9" rx="5"/>
<rect class="cavity" x="265" y="70" width="114" height="120" rx="8"/><rect class="oak" x="268" y="79" width="108" height="106" rx="12"/><rect class="honey" x="268" y="73" width="108" height="106" rx="12"/><rect class="milk" x="284" y="95" width="76" height="26" rx="12"/><text class="chip ink" x="322" y="109">u1734</text><rect class="oak" x="296" y="141" width="52" height="12" rx="5"/><rect class="cavity" x="296" y="138" width="52" height="9" rx="5"/></g>
<rect class="navy" x="117" y="234" width="166" height="26" rx="12"/><text class="chip white" x="200" y="248">내 칸의 후보 · 민지</text>
</g>
</svg>
<ol class="steps">
<li>직원은 내 위치로 칸 주소를 구해요</li>
<li>주소순으로 정리한 서랍에서 u1730을 찾아요</li>
<li>내 카드를 빼면 민지만 남아요 (예시)</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">경계: 옆 칸에도 가까운 사람이 있어요</h2>

<section class="slide">
<h3>내 칸만 보면 1km 옆 준호를 놓쳐요</h3>
<svg class="dg" viewBox="0 0 400 264" role="img" aria-label="경계 주변을 확대했다. 내 칸만 찾으면 민지만 나오지만 옆 칸까지 찾으면 준호도 나온다.">
<rect class="line" x="6" y="6" width="388" height="252" rx="12"/>
<g class="td-art">
<text class="chip title" x="103" y="26">내 칸만</text><g class="lift"><rect class="grass-edge" x="13" y="54" width="116" height="148" rx="9"/><rect class="butter" x="13" y="48" width="116" height="148" rx="9"/>
<rect class="grass-edge" x="129" y="54" width="64" height="148" rx="9"/><rect class="grass" x="129" y="48" width="64" height="148" rx="9"/>
<use href="#td-house" x="22" y="53" width="34" height="35"/>
<use href="#td-tree" x="162" y="52" width="20" height="32"/>
<path class="roads" d="M22 112h162"/>
<path class="lanes" d="M22 112h162"/>
<path class="seam" d="M129 50v145"/>
<circle class="milk" cx="38" cy="112" r="19"/><use href="#td-min" x="21" y="93.64" width="34" height="36.72"/><text class="chip ink" x="38" y="143">민지</text>
<circle class="milk" cx="104" cy="112" r="19"/><use href="#td-me" x="87" y="93.64" width="34" height="36.72"/><text class="chip ink" x="104" y="143">나</text>
<circle class="milk" cx="148" cy="112" r="19"/><use href="#td-jun" x="131" y="93.64" width="34" height="36.72"/><text class="chip ink" x="148" y="143">준호</text></g><rect class="navy" x="40" y="220" width="126" height="26" rx="12"/><text class="chip white" x="103" y="234">민지만</text>
<text class="chip title" x="296" y="26">옆 칸까지</text><g class="lift"><rect class="grass-edge" x="206" y="54" width="116" height="148" rx="9"/><rect class="butter" x="206" y="48" width="116" height="148" rx="9"/>
<rect class="grass-edge" x="322" y="54" width="64" height="148" rx="9"/><rect class="butter" x="322" y="48" width="64" height="148" rx="9"/>
<use href="#td-house" x="215" y="53" width="34" height="35"/>
<use href="#td-tree" x="355" y="52" width="20" height="32"/>
<path class="roads" d="M215 112h162"/>
<path class="lanes" d="M215 112h162"/>
<path class="seam" d="M322 50v145"/>
<circle class="milk" cx="231" cy="112" r="19"/><use href="#td-min" x="214" y="93.64" width="34" height="36.72"/><text class="chip ink" x="231" y="143">민지</text>
<circle class="milk" cx="297" cy="112" r="19"/><use href="#td-me" x="280" y="93.64" width="34" height="36.72"/><text class="chip ink" x="297" y="143">나</text>
<circle class="milk" cx="341" cy="112" r="19"/><use href="#td-jun" x="324" y="93.64" width="34" height="36.72"/><text class="chip ink" x="341" y="143">준호</text></g><rect class="navy" x="233" y="220" width="126" height="26" rx="12"/><text class="chip white" x="296" y="234">준호도 찾음</text>
</g>
</svg>
<ol class="steps">
<li>나와 준호 사이의 경계를 확대했어요</li>
<li>준호는 1km, 민지는 1.5km 거리예요 (예시)</li>
</ol>
</section>

<section class="slide">
<h3>옆 칸 주소는 한 칸 옮겨서 구해요</h3>
<svg class="dg" viewBox="0 0 400 258" role="img" aria-label="세 칸의 중심을 같은 간격으로 표시했다. 동쪽으로 한 칸씩 움직이면 주소 끝은 0, 1, 4로 바뀐다. 경도는 반올림한 예시다.">
<rect class="line" x="6" y="6" width="388" height="246" rx="12"/>
<g class="td-art">
<text class="chip title" x="200" y="26">동쪽으로 한 칸씩</text>
<g class="lift"><rect class="grass-edge" x="20" y="52" width="120" height="151" rx="9"/><rect class="grass" x="20" y="46" width="120" height="151" rx="9"/><rect class="milk" x="40" y="57" width="80" height="26" rx="12"/><text class="chip ink" x="80" y="71">u1730</text>
<rect class="grass-edge" x="140" y="52" width="120" height="151" rx="9"/><rect class="butter" x="140" y="46" width="120" height="151" rx="9"/><rect class="navy" x="160" y="57" width="80" height="26" rx="12"/><text class="chip white" x="200" y="71">u1731</text>
<rect class="grass-edge" x="260" y="52" width="120" height="151" rx="9"/><rect class="grass" x="260" y="46" width="120" height="151" rx="9"/><rect class="milk" x="280" y="57" width="80" height="26" rx="12"/><text class="chip ink" x="320" y="71">u1734</text>
<path class="roads" d="M33 130H364"/>
<path class="lanes" d="M33 130H364"/>
<path class="navy" d="M137 122l11 8-11 8ZM257 122l11 8-11 8Z"/>
<use href="#td-tree" x="32" y="90" width="19" height="30"/><use href="#td-pin" x="66" y="94" width="28" height="36"/><text class="chip ink title" x="80" y="171">4.5923°</text>
<use href="#td-tree" x="152" y="90" width="19" height="30"/><use href="#td-pin" x="186" y="94" width="28" height="36"/><text class="chip ink title" x="200" y="171">4.6362°</text>
<use href="#td-tree" x="272" y="90" width="19" height="30"/><use href="#td-pin" x="306" y="94" width="28" height="36"/><text class="chip ink title" x="320" y="171">4.6802°</text></g>
<text class="chip " x="200" y="234">칸 중심의 동경 · 한 칸은 약 0.0439°</text>
</g>
</svg>
<ol class="steps">
<li>직원은 내 칸의 중심에 연필을 놓아요</li>
<li>칸 너비만큼 동쪽으로 옮겨 주소를 다시 구해요</li>
<li>끝 글자는 1 다음에 4가 나와요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://www.movable-type.co.uk/scripts/geohash.html">지오해시와 이웃 칸</a></p>
</section>

<section class="slide">
<h3>주선소는 원에 걸친 칸을 모두 살펴봐요</h3>
<svg class="dg" viewBox="0 0 400 309" role="img" aria-label="반경 2km 원과 겹치는 두 칸에서 민지, 준호, 수빈을 찾는다. 지우의 칸은 원과 겹치지 않아 건너뛰는 예시다.">
<rect class="line" x="6" y="6" width="388" height="297" rx="12"/>
<g class="td-art">
<g class="lift"><rect class="grass-edge" x="20" y="23" width="120" height="242" rx="9"/><rect class="butter" x="20" y="17" width="120" height="242" rx="9"/><rect class="navy" x="40" y="28" width="80" height="26" rx="12"/><text class="chip white" x="80" y="42">u1730</text>
<rect class="grass-edge" x="140" y="23" width="120" height="242" rx="9"/><rect class="butter" x="140" y="17" width="120" height="242" rx="9"/><rect class="navy" x="160" y="28" width="80" height="26" rx="12"/><text class="chip white" x="200" y="42">u1731</text>
<rect class="grass-edge" x="260" y="23" width="120" height="242" rx="9"/><rect class="grass" x="260" y="17" width="120" height="242" rx="9"/><rect class="milk" x="280" y="28" width="80" height="26" rx="12"/><text class="chip ink" x="320" y="42">u1734</text>
<path class="roads" d="M36 154H362M282 67V242M46 221H364"/>
<path class="lanes" d="M36 154H362M282 67V242M46 221H364"/>
<use href="#td-house" x="220" y="69" width="42" height="44"/>
<use href="#td-tower" x="308" y="62" width="34" height="55"/>
<use href="#td-tree" x="44" y="70" width="18" height="30"/>
<use href="#td-tree" x="337" y="190" width="17" height="26"/>
<use href="#td-house" x="184" y="215" width="33" height="34"/>
<circle class="radius" cx="120" cy="154" r="80"/>
<circle class="milk" cx="60" cy="154" r="18"/><use href="#td-min" x="44" y="136.72" width="32" height="34.56"/><text class="chip ink" x="60" y="184">민지</text>
<circle class="milk" cx="120" cy="154" r="18"/><use href="#td-me" x="104" y="136.72" width="32" height="34.56"/><text class="chip ink" x="120" y="184">나</text>
<circle class="milk" cx="160" cy="154" r="18"/><use href="#td-jun" x="144" y="136.72" width="32" height="34.56"/><text class="chip ink" x="160" y="184">준호</text>
<circle class="milk" cx="240" cy="154" r="18"/><use href="#td-su" x="224" y="136.72" width="32" height="34.56"/><text class="chip ink" x="240" y="184">수빈</text>
<circle class="milk" cx="320" cy="154" r="18"/><use href="#td-ji" x="304" y="136.72" width="32" height="34.56"/><text class="chip ink" x="320" y="184">지우</text></g>
<text class="chip title" x="200" y="287">후보 · 민지, 준호, 수빈</text>
</g>
</svg>
<ol class="steps">
<li>직원은 내 위치를 중심으로 반경 2km 원을 그려요</li>
<li>대각선 칸도 원이 닿으면 서랍을 열어요</li>
<li>두 서랍에서 원 밖의 수빈까지 나와요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://firebase.google.com/docs/firestore/solutions/geoqueries?hl=ko">Firebase 지역 쿼리</a></p>
</section>

</div>

<div class="slide-group">
<h2 class="slide-group-title">거리 확인: 카드에 적어 둔 위치를 다시 봐요</h2>

<section class="slide">
<h3>같은 서랍에서도 사람마다 위치가 달라요</h3>
<svg class="dg" viewBox="0 0 400 264" role="img" aria-label="나와 준호, 수빈의 카드에 같은 위도와 각기 다른 경도가 적혀 있다. 준호와 수빈의 칸 주소는 같다. 좌표는 예시다.">
<rect class="line" x="6" y="6" width="388" height="252" rx="12"/>
<g class="td-art">
<text class="chip title" x="200" y="26">회원 카드 · 모두 북위 52.2290°</text>
<g class="lift"><rect class="grass-edge" x="20" y="57" width="112" height="184" rx="10"/><rect class="milk" x="20" y="53" width="112" height="184" rx="10"/>
<rect class="navy" x="33" y="63" width="86" height="26" rx="12"/><text class="chip white" x="76" y="77">u1730</text>
<use href="#td-me" x="44" y="95.44" width="64" height="69.12"/>
<text class="chip ink title" x="76" y="177">나</text>
<text class="chip ink" x="76" y="211">동경 4.6069°</text></g>
<g class="lift"><rect class="grass-edge" x="144" y="57" width="112" height="184" rx="10"/><rect class="milk" x="144" y="53" width="112" height="184" rx="10"/>
<rect class="navy" x="157" y="63" width="86" height="26" rx="12"/><text class="chip white" x="200" y="77">u1731</text>
<use href="#td-jun" x="168" y="95.44" width="64" height="69.12"/>
<text class="chip ink title" x="200" y="177">준호</text>
<text class="chip ink" x="200" y="211">동경 4.6216°</text></g>
<g class="lift"><rect class="grass-edge" x="268" y="57" width="112" height="184" rx="10"/><rect class="milk" x="268" y="53" width="112" height="184" rx="10"/>
<rect class="navy" x="281" y="63" width="86" height="26" rx="12"/><text class="chip white" x="324" y="77">u1731</text>
<use href="#td-su" x="292" y="95.44" width="64" height="69.12"/>
<text class="chip ink title" x="324" y="177">수빈</text>
<text class="chip ink" x="324" y="211">동경 4.6510°</text></g>
</g>
</svg>
<ol class="steps">
<li>서랍 주소는 누구를 꺼낼지 알려 줘요</li>
<li>직원은 카드에 적힌 두 사람의 위치를 읽어요</li>
<li>여기서는 동서로만 떨어져 있어요 (예시)</li>
</ol>
</section>

<section class="slide">
<h3>경도 차이를 거리로 바꿔 봐요</h3>
<svg class="dg" viewBox="0 0 400 282" role="img" aria-label="북위 52.229도에서는 경도 1도가 약 68.1km다. 나에서 준호까지의 경도 차이는 0.0147도, 수빈까지는 0.0441도다. 짧은 거리의 근삿값이다.">
<rect class="line" x="6" y="6" width="388" height="270" rx="12"/>
<g class="td-art">
<text class="chip title" x="200" y="25">이 위도에서 동서로 1° ≈ 68.1km</text>
<g class="lift"><rect class="grass-edge" x="16" y="55" width="368" height="115" rx="9"/><rect class="grass" x="16" y="49" width="368" height="115" rx="9"/>
<use href="#td-house" x="247" y="62" width="44" height="46"/>
<use href="#td-tree" x="221" y="74" width="22" height="35"/>
<path class="roads" d="M30 91H370"/>
<path class="lanes" d="M30 91H370"/>
<circle class="milk" cx="50" cy="90" r="22"/><use href="#td-me" x="30" y="68.4" width="40" height="43.2"/><text class="chip ink" x="50" y="124">나</text>
<circle class="milk" cx="150" cy="90" r="22"/><use href="#td-jun" x="130" y="68.4" width="40" height="43.2"/><text class="chip ink" x="150" y="124">준호</text>
<circle class="milk" cx="350" cy="90" r="22"/><use href="#td-su" x="330" y="68.4" width="40" height="43.2"/><text class="chip ink" x="350" y="124">수빈</text></g>
<path class="brace" d="M50 177v10H150v-10M50 224v10H350v-10"/>
<text class="chip title" x="100" y="207">0.0147° ≈ 1km</text>
<text class="chip title" x="200" y="256">0.0441° ≈ 3km</text>
</g>
</svg>
<ol class="steps">
<li>준호와의 경도 차이는 0.0147°예요 (예시)</li>
<li>0.0147에 68.1을 곱하면 약 1km예요</li>
<li>위도가 달라지면 1°의 길이도 달라져요</li>
</ol>
<p class="more">참고: <a href="https://www.movable-type.co.uk/scripts/latlong.html">위도와 경도로 거리 구하기</a></p>
</section>

<section class="slide">
<h3>방향이 달라도 지구 표면을 따라 재요</h3>
<svg class="dg" viewBox="0 0 400 298" role="img" aria-label="지구 중심에서 두 사람을 향해 그은 선 사이의 각도가 커질수록 표면을 따라 잰 거리도 길어진다. 지구를 구로 본 그림이다.">
<rect class="line" x="6" y="6" width="388" height="286" rx="12"/>
<g class="td-art">
<text class="chip title" x="200" y="22">표면을 따라 잰 거리</text>
<g class="lift"><circle class="sky" cx="200" cy="170" r="103"/>
<path class="leaf" d="M110 129L130 111L161 112L171 131L167 149L139 162L150 184L138 210L116 202L103 170ZM244 107L269 117L294 148L276 161L268 192L252 202L246 228L215 251L217 220L203 204L212 183L242 177L228 149Z"/>
<path class="grid" d="M98 170H302M200 67V273M200 67C119 97 119 243 200 273M200 67C281 97 281 243 200 273M118 110Q200 134 282 110M118 230Q200 206 282 230"/>
<path class="brace" d="M127 97L200 170L273 97M177 147A33 33 0 0 1 223 147"/>
<circle class="navy" cx="200" cy="170" r="5"/>
<path class="arc" d="M127 97A103 103 0 0 1 273 97"/>
<use href="#td-pin" x="114" y="63" width="26" height="34"/>
<use href="#td-pin" x="260" y="63" width="26" height="34"/>
<rect class="milk" x="151" y="196" width="98" height="26" rx="12"/><text class="chip ink" x="200" y="210">지구 중심</text></g>
<use href="#td-me" x="41" y="58.16" width="46" height="49.68000000000001"/>
<text class="chip title" x="64" y="125">나</text>
<use href="#td-jun" x="314" y="58.16" width="46" height="49.68000000000001"/>
<text class="chip title" x="337" y="125">상대방</text>
</g>
</svg>
<ol class="steps">
<li>직원은 지구본에 두 사람의 위치를 찍어요</li>
<li>지구 중심에서 본 두 점의 각도를 구해요 (하버사인 공식)</li>
<li>한 바퀴의 ¼이면 거리도 둘레의 ¼이에요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://www.movable-type.co.uk/scripts/latlong.html">구면 거리와 하버사인 공식</a></p>
</section>

<section class="slide">
<h3>실제 거리를 재서 원 밖의 수빈을 빼요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="민지는 1.5km, 준호는 1km라서 2km 안에 남는다. 수빈은 3km라서 빠지는 예시다.">
<rect class="line" x="6" y="6" width="388" height="248" rx="12"/>
<g class="td-art">
<text class="chip title" x="200" y="25">나와의 거리 · 최대 2km</text>
<g class="lift"><rect class="grass-edge" x="21" y="55" width="110" height="181" rx="10"/><rect class="milk" x="21" y="51" width="110" height="181" rx="10"/>
<use href="#td-min" x="43" y="60.36" width="66" height="71.28"/>
<text class="chip ink title" x="76" y="146">민지</text>
<text class="chip ink title" x="76" y="176">1.5km</text>
<rect class="navy" x="36" y="196" width="80" height="26" rx="12"/><text class="chip white" x="76" y="210">포함</text></g>
<g class="lift"><rect class="grass-edge" x="145" y="55" width="110" height="181" rx="10"/><rect class="milk" x="145" y="51" width="110" height="181" rx="10"/>
<use href="#td-jun" x="167" y="60.36" width="66" height="71.28"/>
<text class="chip ink title" x="200" y="146">준호</text>
<text class="chip ink title" x="200" y="176">1km</text>
<rect class="navy" x="160" y="196" width="80" height="26" rx="12"/><text class="chip white" x="200" y="210">포함</text></g>
<g class="lift"><rect class="grass-edge" x="269" y="55" width="110" height="181" rx="10"/><rect class="milk" x="269" y="51" width="110" height="181" rx="10"/>
<use href="#td-su" x="291" y="60.36" width="66" height="71.28"/>
<text class="chip ink title" x="324" y="146">수빈</text>
<text class="chip ink title" x="324" y="176">3km</text>
<rect class="honey" x="284" y="196" width="80" height="26" rx="12"/><text class="chip ink" x="324" y="210">제외</text></g>
</g>
</svg>
<ol class="steps">
<li>주선소는 후보마다 나와의 거리를 계산해요</li>
<li>지우의 칸은 원 밖이라 거리를 안 재요</li>
<li>네 명 중 세 명만 거리를 쟀어요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://firebase.google.com/docs/firestore/solutions/geoqueries?hl=ko">Firebase 지역 쿼리</a></p>
</section>

</div>

<div class="slide-group">
<h2 class="slide-group-title">칸 크기: 서랍을 더 나누면 언제 유리할까요?</h2>

<section class="slide">
<h3>한 곳에 몰리면 꺼낼 카드도 많아요</h3>
<svg class="dg" viewBox="0 0 400 271" role="img" aria-label="같은 크기의 칸과 같은 반경에 회원 여섯 명을 배치한 예시다. 왼쪽은 한 명만 검색할 칸에 있고 오른쪽은 여섯 명 모두 그 칸에 있다.">
<rect class="line" x="6" y="6" width="388" height="259" rx="12"/>
<g class="td-art">
<text class="chip title" x="104" y="25">흩어진 회원</text><g class="lift"><rect class="grass-edge" x="16" y="55" width="176" height="156" rx="10"/>
<rect class="grass" x="16" y="49" width="176" height="156" rx="10"/>
<rect class="butter" x="16" y="49" width="88" height="78" rx="9"/>
<path class="roads" d="M104 57v140M24 127h160"/>
<path class="lanes" d="M104 57v140M24 127h160"/>
<use href="#td-house" x="127" y="147" width="40" height="42"/>
<use href="#td-tree" x="114" y="168" width="16" height="25"/>
<circle class="radius" cx="60" cy="88" r="27"/>
<circle class="rose" cx="60" cy="88" r="5"/>
<circle class="milk" cx="60" cy="66" r="7"/><circle class="blue" cx="60" cy="66" r="5"/>
<circle class="milk" cx="128" cy="70" r="7"/><circle class="blue" cx="128" cy="70" r="5"/>
<circle class="milk" cx="160" cy="104" r="7"/><circle class="blue" cx="160" cy="104" r="5"/>
<circle class="milk" cx="41" cy="154" r="7"/><circle class="blue" cx="41" cy="154" r="5"/>
<circle class="milk" cx="74" cy="183" r="7"/><circle class="blue" cx="74" cy="183" r="5"/>
<circle class="milk" cx="178" cy="172" r="7"/><circle class="blue" cx="178" cy="172" r="5"/></g><rect class="navy" x="47" y="229" width="114" height="26" rx="12"/><text class="chip white" x="104" y="243">카드 1장</text>
<text class="chip title" x="296" y="25">역 앞에 모인 회원</text><g class="lift"><rect class="grass-edge" x="208" y="55" width="176" height="156" rx="10"/>
<rect class="grass" x="208" y="49" width="176" height="156" rx="10"/>
<rect class="butter" x="208" y="49" width="88" height="78" rx="9"/>
<path class="roads" d="M296 57v140M216 127h160"/>
<path class="lanes" d="M296 57v140M216 127h160"/>
<use href="#td-house" x="319" y="147" width="40" height="42"/>
<use href="#td-tree" x="306" y="168" width="16" height="25"/>
<circle class="radius" cx="252" cy="88" r="27"/>
<circle class="rose" cx="252" cy="88" r="5"/>
<circle class="milk" cx="228" cy="66" r="7"/><circle class="blue" cx="228" cy="66" r="5"/>
<circle class="milk" cx="252" cy="66" r="7"/><circle class="blue" cx="252" cy="66" r="5"/>
<circle class="milk" cx="276" cy="66" r="7"/><circle class="blue" cx="276" cy="66" r="5"/>
<circle class="milk" cx="228" cy="110" r="7"/><circle class="blue" cx="228" cy="110" r="5"/>
<circle class="milk" cx="252" cy="110" r="7"/><circle class="blue" cx="252" cy="110" r="5"/>
<circle class="milk" cx="276" cy="110" r="7"/><circle class="blue" cx="276" cy="110" r="5"/></g><rect class="navy" x="239" y="229" width="114" height="26" rx="12"/><text class="chip white" x="296" y="243">카드 6장</text>
</g>
</svg>
<ol class="steps">
<li>점선 안을 찾으려면 노란 칸의 카드를 꺼내요</li>
<li>모두 그 칸에 있으면 여섯 명을 다 확인해요 (예시)</li>
</ol>
</section>

<section class="slide">
<h3>칸을 줄이면 열어 볼 서랍이 늘어요</h3>
<svg class="dg" viewBox="0 0 400 275" role="img" aria-label="같은 영역과 같은 검색 원을 놓고 큰 한 칸과 작은 32칸을 비교했다. 작은 칸에서는 네 칸만 열어 여섯 명 중 두 명의 거리를 잰다. 예시다.">
<rect class="line" x="6" y="6" width="388" height="263" rx="12"/>
<g class="td-art">
<text class="chip title" x="104" y="25">큰 칸 하나</text><g class="lift"><rect class="grass-edge" x="16" y="54" width="176" height="168" rx="8"/>
<rect class="butter" x="16" y="48" width="176" height="168" rx="8"/>
<circle class="radius" cx="104" cy="132" r="18"/>
<circle class="rose" cx="104" cy="132" r="4"/>
<circle class="milk" cx="38" cy="60" r="7"/><circle class="blue" cx="38" cy="60" r="5"/>
<circle class="milk" cx="166" cy="80" r="7"/><circle class="blue" cx="166" cy="80" r="5"/>
<circle class="milk" cx="92" cy="123" r="7"/><circle class="blue" cx="92" cy="123" r="5"/>
<circle class="milk" cx="135" cy="142" r="7"/><circle class="blue" cx="135" cy="142" r="5"/>
<circle class="milk" cx="40" cy="183" r="7"/><circle class="blue" cx="40" cy="183" r="5"/>
<circle class="milk" cx="171" cy="205" r="7"/><circle class="blue" cx="171" cy="205" r="5"/></g><rect class="navy" x="24" y="235" width="160" height="26" rx="12"/><text class="chip white" x="104" y="249">서랍 1개 · 카드 6장</text>
<text class="chip title" x="296" y="25">주소 한 글자 추가</text><g class="lift"><rect class="grass-edge" x="208" y="54" width="176" height="168" rx="8"/>
<rect class="grass" x="208" y="48" width="176" height="168" rx="8"/>
<rect class="butter" x="252" y="111" width="88" height="42" rx="2"/><path class="blocks" d="M252 48v168M296 48v168M340 48v168M208 69h176M208 90h176M208 111h176M208 132h176M208 153h176M208 174h176M208 195h176"/>
<circle class="radius" cx="296" cy="132" r="18"/>
<circle class="rose" cx="296" cy="132" r="4"/>
<circle class="milk" cx="230" cy="60" r="7"/><circle class="blue" cx="230" cy="60" r="5"/>
<circle class="milk" cx="358" cy="80" r="7"/><circle class="blue" cx="358" cy="80" r="5"/>
<circle class="milk" cx="284" cy="123" r="7"/><circle class="blue" cx="284" cy="123" r="5"/>
<circle class="milk" cx="327" cy="142" r="7"/><circle class="blue" cx="327" cy="142" r="5"/>
<circle class="milk" cx="232" cy="183" r="7"/><circle class="blue" cx="232" cy="183" r="5"/>
<circle class="milk" cx="363" cy="205" r="7"/><circle class="blue" cx="363" cy="205" r="5"/></g><rect class="navy" x="216" y="235" width="160" height="26" rx="12"/><text class="chip white" x="296" y="249">서랍 4개 · 카드 2장</text>
</g>
</svg>
<ol class="steps">
<li>작은 칸에선 먼 사람 넷을 건너뛰어요 (예시)</li>
<li>대신 직원은 서랍 네 개를 열어야 해요</li>
<li>실제 검색으로 서랍 수와 카드 수를 함께 비교해요</li>
</ol>
<p class="more">참고: <a href="https://www.movable-type.co.uk/scripts/geohash.html">한 글자가 더 나누는 32칸</a></p>
</section>
</div>

</div>
