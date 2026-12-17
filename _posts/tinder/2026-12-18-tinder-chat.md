---
layout: post
title: "틴더에서 매칭되면 어떻게 두 사람만의 채팅방이 열릴까?"
description: "틴더(Tinder) 매칭 뒤 두 사람이 같은 채팅방을 찾는 과정을 가상 설계로 설명해요. 메시지를 읽거나 보낼 때마다 서버가 참여자와 매치 상태를 확인하는 이유도 살펴봐요."
date: 2026-12-18 01:30:00 +0900
series: tinder
episode: 5
summary: "내 화면에는 준호가 뜨고 준호 화면에는 내가 떠요. 가상의 소개팅 주선소에서 매칭 카드 한 장으로 두 사람이 같은 대화를 이어 가게 해 봐요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 소개팅 주선소의 인물과 매칭 카드, 휴대폰은 직접 그린 SVG. -->
<radialGradient cx="32%" cy="25%" r="82%" id="td-peach" class="td-peach"><stop/><stop offset="1"/></radialGradient>
<radialGradient cx="32%" cy="25%" r="82%" id="td-rose" class="td-rose"><stop/><stop offset="1"/></radialGradient>
<radialGradient cx="32%" cy="25%" r="82%" id="td-leaf" class="td-leaf"><stop/><stop offset="1"/></radialGradient>
<linearGradient x2="0" y2="1" id="td-oak" class="td-oak"><stop/><stop offset="1"/></linearGradient>
<linearGradient x2="0" y2="1" id="td-honey" class="td-honey"><stop/><stop offset="1"/></linearGradient>
<linearGradient x2="0" y2="1" id="td-blue" class="td-blue"><stop/><stop offset="1"/></linearGradient>
<linearGradient x2="0" y2="1" id="td-hair" class="td-hair"><stop/><stop offset="1"/></linearGradient>
<linearGradient x2="0" y2="1" id="td-sky" class="td-sky"><stop/><stop offset="1"/></linearGradient>
<symbol id="td-min" class="td-art" viewBox="0 0 48 52"><circle class="rose" cx="24" cy="29" r="21"/><rect class="hair" x="4" y="5" width="40" height="38" rx="16"/><rect class="hair" x="7" y="6" width="34" height="36" rx="16"/><path class="peach" d="M8 24C8 13 40 12 40 24V30C40 48 8 48 8 30Z"/><path class="hair" d="M7 26Q5 5 24 5Q43 5 41 26Q31 25 26 15Q21 24 7 26"/><circle class="navy" cx="18" cy="29" r="1.7"/><circle class="navy" cx="30" cy="29" r="1.7"/><circle class="blush" cx="13" cy="33" r="2"/><circle class="blush" cx="35" cy="33" r="2"/><path class="smile" d="M21 35q3 3 6 0"/></symbol>
<symbol id="td-me" class="td-art" viewBox="0 0 48 52"><circle class="blue" cx="24" cy="29" r="21"/><rect class="hair" x="7" y="6" width="34" height="36" rx="16"/><path class="peach" d="M8 24C8 13 40 12 40 24V30C40 48 8 48 8 30Z"/><path class="hair" d="M7 24Q5 7 24 7Q43 7 41 24Z"/><rect class="blue" x="6" y="5" width="36" height="16" rx="8"/><rect class="navy" x="4" y="15" width="40" height="7" rx="3"/><circle class="navy" cx="18" cy="29" r="1.7"/><circle class="navy" cx="30" cy="29" r="1.7"/><circle class="blush" cx="13" cy="33" r="2"/><circle class="blush" cx="35" cy="33" r="2"/><path class="smile" d="M21 35q3 3 6 0"/></symbol>
<symbol id="td-jun" class="td-art" viewBox="0 0 48 52"><circle class="leaf" cx="24" cy="29" r="21"/><rect class="hair" x="7" y="6" width="34" height="36" rx="16"/><path class="peach" d="M8 24C8 13 40 12 40 24V30C40 48 8 48 8 30Z"/><path class="hair" d="M7 24Q1 16 11 10Q13 2 23 6Q33 0 38 10Q46 16 40 25L32 18Q29 24 24 20Q18 25 14 20Z"/><circle class="navy" cx="18" cy="29" r="1.7"/><circle class="navy" cx="30" cy="29" r="1.7"/><circle class="blush" cx="13" cy="33" r="2"/><circle class="blush" cx="35" cy="33" r="2"/><path class="smile" d="M21 35q3 3 6 0"/></symbol>
<symbol id="td-clerk" class="td-art" viewBox="0 0 60 70"><path class="blue" d="M3 70Q3 47 30 47T57 70Z"/><path class="milk" d="M18 49L30 64L42 49Z"/><circle class="hair" cx="30" cy="26" r="23"/><rect class="peach" x="10" y="13" width="40" height="38" rx="18"/><path class="hair" d="M8 26Q4 1 29 2T52 26L35 13Q24 23 8 26"/><circle class="navy" cx="22" cy="31" r="2"/><circle class="navy" cx="38" cy="31" r="2"/><path class="smile" d="M15 27h13v5a6.5 6.5 0 0 1-13 0ZM32 27h13v5a6.5 6.5 0 0 1-13 0ZM28 30h4M26 42q4 4 8 0"/></symbol>
<symbol id="td-match" class="td-art" viewBox="0 0 142 78">
<rect class="oak" x="1" y="5" width="140" height="72" rx="12"/><rect class="milk" x="1" y="1" width="140" height="72" rx="12"/>
<use href="#td-me" x="6" y="5" width="47" height="50"/><use href="#td-jun" x="89" y="5" width="47" height="50"/>
<path class="rose" d="M71 44C66 39 53 33 57 24Q62 14 71 23Q80 14 85 24C89 33 76 39 71 44"/>
<rect class="butter" x="20" y="56" width="102" height="10" rx="5"/>
</symbol>
<symbol id="td-phone" class="td-art" viewBox="0 0 146 166">
<rect class="hair" x="1" y="4" width="144" height="161" rx="22"/>
<rect class="navy" x="1" y="1" width="144" height="161" rx="22"/>
<rect class="milk" x="7" y="7" width="132" height="149" rx="16"/>
<rect class="navy" x="54" y="5" width="38" height="8" rx="4"/>
</symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">첫인사: 둘이 같은 방에서 만나야 해요</h2>

<section class="slide">
<h3>틴더에서는 매칭이 되면 채팅할 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 238" role="img" aria-label="나와 준호가 매칭됐다. 내 매치 목록에는 준호가 뜨고 준호의 매치 목록에는 내가 뜬다.">
<rect class="line" x="6" y="6" width="388" height="226" rx="12"/>
<g class="td-art">
<use href="#td-match" x="129" y="17" width="142" height="78"/>
<text class="label center" x="107" y="116">내 매치 목록</text><rect class="oak" x="25" y="141" width="164" height="67" rx="18"/><rect class="milk" x="25" y="137" width="164" height="67" rx="18"/><use href="#td-jun" x="37" y="144" width="48" height="52"/><text class="big ink" x="127" y="171">준호</text>
<text class="label center" x="293" y="116">준호의 매치 목록</text><rect class="oak" x="211" y="141" width="164" height="67" rx="18"/><rect class="milk" x="211" y="137" width="164" height="67" rx="18"/><use href="#td-me" x="223" y="144" width="48" height="52"/><text class="big ink" x="313" y="171">나</text>
</g>
</svg>
<ol class="steps">
<li>매치 목록에서 준호를 누르면 채팅창이 열려요</li>
<li>준호도 내 사진을 눌러 대화를 열 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://www.help.tinder.com/hc/en-us/articles/115003341583-Messaging-a-Match">틴더에서 매치 상대와 채팅하기</a></p>
</section>

<section class="slide">
<h3>가상 주선소에서 방이 둘이면 인사가 엇갈려요</h3>
<svg class="dg" viewBox="0 0 400 238" role="img" aria-label="가상 설계의 실패 예시다. 내 화면의 1번 방과 준호 화면의 2번 방에 각자 보낸 인사만 남는다.">
<g class="td-art">
<g><rect class="line" x="10" y="10" width="186" height="218" rx="12"/><text class="label center" x="103" y="32">내 화면</text><use href="#td-phone" x="30" y="48" width="146" height="166"/><use href="#td-jun" x="44" y="56" width="48" height="52"/><text class="big ink" x="130" y="83">준호</text><rect class="navy" x="48" y="108" width="110" height="26" rx="13"/><text class="chip white" x="103" y="121">1번 방</text><rect class="sky" x="49" y="143" width="108" height="24" rx="12"/><text class="chip ink" x="103" y="155">나: 안녕하세요!</text></g>
<g><rect class="line" x="204" y="10" width="186" height="218" rx="12"/><text class="label center" x="297" y="32">준호 화면</text><use href="#td-phone" x="224" y="48" width="146" height="166"/><use href="#td-me" x="238" y="56" width="48" height="52"/><text class="big ink" x="324" y="83">나</text><rect class="navy" x="242" y="108" width="110" height="26" rx="13"/><text class="chip white" x="297" y="121">2번 방</text><rect class="sky" x="243" y="143" width="108" height="24" rx="12"/><text class="chip ink" x="297" y="155">준호: 반가워요!</text></g>
<path class="rule" d="M200,12 L200,226"/>
</g>
</svg>
<ol class="steps">
<li>가상의 소개팅 주선소를 설계해 봐요</li>
<li>사진을 누를 때마다 직원(서버)이 방을 만들어요 (예시)</li>
<li>방이 둘이라 서로의 인사를 못 봐요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">방 번호: 매칭 카드 한 장을 같이 써요</h2>

<section class="slide">
<h3>매칭 카드 번호를 그대로 방 번호로 써요</h3>
<svg class="dg" viewBox="0 0 400 238" role="img" aria-label="주선소 직원이 나와 준호의 매칭 카드에 붙인 1번을 빈 대화 칸에도 붙인다. 번호는 예시다.">
<rect class="line" x="6" y="6" width="388" height="226" rx="12"/>
<g class="td-art">
<use href="#td-clerk" x="34" y="33" width="78" height="91"/><rect class="oak" x="18" y="120" width="364" height="94" rx="20"/><rect class="honey" x="18" y="112" width="364" height="94" rx="20"/>
<use href="#td-match" x="129" y="17" width="142" height="78"/><rect class="navy" x="135" y="78" width="130" height="26" rx="13"/><text class="chip white" x="200" y="91">매칭 카드 1번</text><rect class="cavity" x="34" y="127" width="332" height="64" rx="14"/><rect class="navy" x="56" y="146" width="92" height="26" rx="13"/><text class="chip white" x="102" y="159">1번 방</text><rect class="milk" x="165" y="136" width="188" height="46" rx="12"/><text class="chip ink" x="259" y="159">아직 메시지가 없어요</text>
</g>
</svg>
<ol class="steps">
<li>직원은 짝이 된 기록(매칭 카드)에 번호를 붙여요</li>
<li>나와 준호의 카드 번호는 1번이에요 (예시)</li>
<li>각자 사진을 누르면 직원은 1번 방을 찾아요</li>
</ol>
<p class="more">카드가 한 장만 생기는 이유는 <a href="{{ '/2026/12/18/tinder-concurrency/' | relative_url }}">4편 중복 매칭 막기</a>에서 봐요</p>
</section>

<section class="slide">
<h3>두 사람이 보낸 인사가 한 방에 모여요</h3>
<svg class="dg" viewBox="0 0 400 238" role="img" aria-label="두 화면 모두 1번 방을 연다. 내가 보낸 안녕하세요와 준호가 보낸 반가워요가 양쪽에 함께 보인다. 번호는 예시다.">
<g class="td-art">
<g><rect class="line" x="10" y="10" width="186" height="218" rx="12"/><text class="label center" x="103" y="32">내 화면</text><use href="#td-phone" x="30" y="48" width="146" height="166"/><use href="#td-jun" x="44" y="56" width="48" height="52"/><text class="big ink" x="130" y="83">준호</text><rect class="navy" x="48" y="108" width="110" height="26" rx="13"/><text class="chip white" x="103" y="121">1번 방</text><rect class="sky" x="49" y="143" width="108" height="24" rx="12"/><text class="chip ink" x="103" y="155">나: 안녕하세요!</text><rect class="grass" x="49" y="172" width="108" height="24" rx="12"/><text class="chip ink" x="103" y="184">준호: 반가워요!</text></g>
<g><rect class="line" x="204" y="10" width="186" height="218" rx="12"/><text class="label center" x="297" y="32">준호 화면</text><use href="#td-phone" x="224" y="48" width="146" height="166"/><use href="#td-me" x="238" y="56" width="48" height="52"/><text class="big ink" x="324" y="83">나</text><rect class="navy" x="242" y="108" width="110" height="26" rx="13"/><text class="chip white" x="297" y="121">1번 방</text><rect class="sky" x="243" y="143" width="108" height="24" rx="12"/><text class="chip ink" x="297" y="155">나: 안녕하세요!</text><rect class="grass" x="243" y="172" width="108" height="24" rx="12"/><text class="chip ink" x="297" y="184">준호: 반가워요!</text></g>
<path class="rule" d="M200,12 L200,226"/>
</g>
</svg>
<ol class="steps">
<li>직원은 내 인사를 1번 방에 적어요 (예시)</li>
<li>준호의 답장도 그 아래에 적어요</li>
<li>두 앱은 같은 방의 메시지를 읽어요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">대화 권한: 지금도 이 방의 짝인지 확인해요</h2>

<section class="slide">
<h3>방 번호를 알아도 민지는 대화를 못 읽어요</h3>
<svg class="dg" viewBox="0 0 400 238" role="img" aria-label="1번 방의 매칭 카드에는 나와 준호만 있다. 로그인한 사람이 준호이면 읽기를 허용하고 민지이면 거절한다. 번호는 예시다.">
<g class="td-art">
<g><rect class="line" x="10" y="10" width="186" height="218" rx="12"/><text class="label center" x="103" y="31">1번 방 매칭 카드</text><use href="#td-match" x="32" y="45" width="142" height="78"/><use href="#td-jun" x="37" y="129" width="48" height="52"/><text class="chip ink" x="135" y="157">준호가 요청</text><rect class="navy" x="48" y="186" width="110" height="26" rx="13"/><text class="chip white" x="103" y="199">읽기 허용</text></g>
<g><rect class="line" x="204" y="10" width="186" height="218" rx="12"/><text class="label center" x="297" y="31">1번 방 매칭 카드</text><use href="#td-match" x="226" y="45" width="142" height="78"/><use href="#td-min" x="231" y="129" width="48" height="52"/><text class="chip ink" x="329" y="157">민지가 요청</text><rect class="navy" x="242" y="186" width="110" height="26" rx="13"/><text class="chip white" x="297" y="199">읽기 거절</text></g>
<path class="rule" d="M200,12 L200,226"/>
</g>
</svg>
<ol class="steps">
<li>민지도 1번 방 번호를 안다고 해 봐요 (예시)</li>
<li>직원은 로그인한 사람이 카드에 있는지 봐요</li>
<li>읽고 쓸 때마다 두 사람만 통과시켜요</li>
</ol>
<p class="more">참고: <a href="https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html#validate-the-permissions-on-every-request">OWASP의 요청별 권한 확인 지침</a></p>
</section>

<section class="slide">
<h3>매치를 해제하면 열어 둔 방에서도 못 보내요</h3>
<svg class="dg" viewBox="0 0 400 238" role="img" aria-label="예시로 준호가 1번 방을 열어 둔다. 내가 매치를 해제하기 전에는 전송할 수 있지만 해제한 뒤에는 서버가 전송을 거절한다.">
<g class="td-art">
<g><rect class="line" x="10" y="10" width="186" height="218" rx="12"/><text class="label center" x="103" y="31">매치 해제 전</text><use href="#td-match" x="32" y="45" width="142" height="78"/><use href="#td-jun" x="38" y="127" width="48" height="52"/><rect class="grass" x="91" y="139" width="82" height="30" rx="12"/><text class="chip ink" x="132" y="154">잘 지내요?</text><rect class="navy" x="27" y="186" width="152" height="26" rx="13"/><text class="chip white" x="103" y="199">서버가 전송 허용</text></g>
<g><rect class="line" x="204" y="10" width="186" height="218" rx="12"/><text class="label center" x="297" y="31">매치 해제 뒤</text><use href="#td-match" x="226" y="45" width="142" height="78"/><path class="arc" d="M285 62L309 86M309 62L285 86"/><use href="#td-jun" x="232" y="127" width="48" height="52"/><rect class="grass" x="285" y="139" width="82" height="30" rx="12"/><text class="chip ink" x="326" y="154">잘 지내요?</text><rect class="navy" x="221" y="186" width="152" height="26" rx="13"/><text class="chip white" x="297" y="199">서버가 전송 거절</text></g>
<path class="rule" d="M200,12 L200,226"/>
</g>
</svg>
<ol class="steps">
<li>틴더에선 서로의 매치 목록에서 사라져요</li>
<li>준호가 방을 연 채로 내가 매치를 해제해요 (예시)</li>
<li>직원은 읽기와 전송 요청마다 매칭을 확인해요</li>
</ol>
<p class="more">참고: <a href="https://www.help.tinder.com/hc/en-us/articles/115003360106-Unmatching-someone">틴더 매치 해제 안내</a></p>
</section>
</div>

</div>
