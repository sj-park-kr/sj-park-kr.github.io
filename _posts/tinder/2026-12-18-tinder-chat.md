---
layout: post
title: "틴더 같은 앱에서 서로 다른 사진을 눌러도 어떻게 같은 채팅방이 열릴까?"
description: "틴더(Tinder) 매칭 뒤 두 사람이 같은 채팅방을 찾는 과정을 가상 설계로 설명해요. 메시지를 읽거나 보낼 때마다 서버가 참여자와 매치 상태를 확인하는 이유도 살펴봐요."
date: 2026-12-18 01:30:00 +0900
series: tinder
episode: 5
summary: "내 화면에는 준호가 뜨고 준호 화면에는 내가 떠요. 두 앱이 같은 매칭 번호로 대화를 찾는 방법과 서버가 메시지마다 권한을 확인하는 이유를 살펴봐요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 프로필과 매칭 기록, 휴대폰은 직접 그린 SVG. -->
<radialGradient cx="32%" cy="25%" r="82%" id="td-peach" class="td-peach"><stop/><stop offset="1"/></radialGradient>
<radialGradient cx="32%" cy="25%" r="82%" id="td-rose" class="td-rose"><stop/><stop offset="1"/></radialGradient>
<radialGradient cx="32%" cy="25%" r="82%" id="td-leaf" class="td-leaf"><stop/><stop offset="1"/></radialGradient>
<linearGradient x2="0" y2="1" id="td-oak" class="td-oak"><stop/><stop offset="1"/></linearGradient>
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
<h3>사진을 누를 때마다 방을 만들면 인사가 엇갈려요</h3>
<svg class="dg" viewBox="0 0 400 238" role="img" aria-label="가상 설계의 실패 예시다. 내 화면의 1번 방과 준호 화면의 2번 방에 각자 보낸 인사만 남는다.">
<g class="td-art">
<g><rect class="line" x="10" y="10" width="186" height="218" rx="12"/><text class="label center" x="103" y="32">내 화면</text><use href="#td-phone" x="30" y="48" width="146" height="166"/><use href="#td-jun" x="44" y="56" width="48" height="52"/><text class="big ink" x="130" y="83">준호</text><rect class="navy" x="48" y="108" width="110" height="26" rx="13"/><text class="chip white" x="103" y="121">1번 방</text><rect class="sky" x="49" y="143" width="108" height="24" rx="12"/><text class="chip ink" x="103" y="155">나: 안녕하세요!</text></g>
<g><rect class="line" x="204" y="10" width="186" height="218" rx="12"/><text class="label center" x="297" y="32">준호 화면</text><use href="#td-phone" x="224" y="48" width="146" height="166"/><use href="#td-me" x="238" y="56" width="48" height="52"/><text class="big ink" x="324" y="83">나</text><rect class="navy" x="242" y="108" width="110" height="26" rx="13"/><text class="chip white" x="297" y="121">2번 방</text><rect class="sky" x="243" y="143" width="108" height="24" rx="12"/><text class="chip ink" x="297" y="155">준호: 반가워요!</text></g>
<path class="rule" d="M200,12 L200,226"/>
</g>
</svg>
<ol class="steps">
<li>틴더 같은 앱을 설계해 볼게요</li>
<li>서버가 내게 1번 방을 열어 줘요 (예시)</li>
<li>준호는 2번 방에 들어가서 내 인사를 못 봐요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">방 번호: 두 앱이 같은 매칭 번호를 써요</h2>

<section class="slide">
<h3>두 앱은 매칭 번호를 방 번호로 써요</h3>
<svg class="dg" viewBox="0 0 400 258" role="img" aria-label="서버에 저장한 나와 준호의 매칭 번호는 1번이다. 내 앱은 준호 사진에, 준호 앱은 내 사진에 같은 1번을 연결한다. 번호는 예시다.">
<rect class="line" x="6" y="6" width="388" height="246" rx="12"/>
<g class="td-art">
<rect class="navy" x="48" y="18" width="304" height="78" rx="14"/>
<use href="#td-me" x="62" y="30" width="48" height="52"/>
<use href="#td-jun" x="290" y="30" width="48" height="52"/>
<text class="chip white" x="200" y="40">서버의 매칭 기록</text>
<rect class="butter" x="134" y="55" width="132" height="28" rx="12"/>
<text class="chip ink" x="200" y="69">나 · 준호 · 1번</text>
<text class="label center" x="104" y="121">내 앱</text>
<text class="label center" x="296" y="121">준호의 앱</text>
<rect class="milk" x="22" y="142" width="164" height="94" rx="14"/>
<use href="#td-jun" x="31" y="151" width="66" height="72"/>
<text class="big ink" x="137" y="169">준호</text>
<rect class="butter" x="98" y="193" width="78" height="28" rx="12"/>
<text class="chip ink" x="137" y="207">1번 방</text>
<rect class="milk" x="214" y="142" width="164" height="94" rx="14"/>
<use href="#td-me" x="223" y="151" width="66" height="72"/>
<text class="big ink" x="329" y="169">나</text>
<rect class="butter" x="290" y="193" width="78" height="28" rx="12"/>
<text class="chip ink" x="329" y="207">1번 방</text>
</g>
</svg>
<ol class="steps">
<li>서버가 우리 둘의 매칭에 1번을 붙여요 (예시)</li>
<li>각 앱에 상대 프로필과 매칭 번호를 보내요</li>
<li>사진을 누르면 앱은 이 번호로 방을 찾아요</li>
</ol>
<p class="more">매칭 기록이 하나만 생기는 이유는 <a href="{{ '/2026/12/18/tinder-concurrency/' | relative_url }}">4편 중복 매칭 막기</a>에서 봐요</p>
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
<li>서버는 내 인사에 1번을 붙여 저장해요 (예시)</li>
<li>준호의 답장에도 1번을 붙여요</li>
<li>두 앱 모두 1번이 붙은 메시지를 받아요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">대화 권한: 누가 메시지를 읽고 보낼 수 있을까요?</h2>

<section class="slide">
<h3>방 번호를 알아도 민지는 대화를 못 읽어요</h3>
<svg class="dg" viewBox="0 0 400 238" role="img" aria-label="1번 방의 참여자 명단에는 나와 준호만 있다. 로그인한 사람이 준호이면 읽기를 허용하고 민지이면 거절한다. 번호는 예시다.">
<g class="td-art">
<g><rect class="line" x="10" y="10" width="186" height="218" rx="12"/><text class="label center" x="103" y="31">1번 방 참여자</text><use href="#td-match" x="32" y="45" width="142" height="78"/><use href="#td-jun" x="37" y="129" width="48" height="52"/><text class="label center" x="135" y="157">준호가 요청</text><rect class="navy" x="48" y="186" width="110" height="26" rx="13"/><text class="chip white" x="103" y="199">읽기 허용</text></g>
<g><rect class="line" x="204" y="10" width="186" height="218" rx="12"/><text class="label center" x="297" y="31">1번 방 참여자</text><use href="#td-match" x="226" y="45" width="142" height="78"/><use href="#td-min" x="231" y="129" width="48" height="52"/><text class="label center" x="329" y="157">민지가 요청</text><rect class="rose" x="242" y="186" width="110" height="26" rx="13"/><text class="chip ink" x="297" y="199">읽기 거절</text></g>
<path class="rule" d="M200,12 L200,226"/>
</g>
</svg>
<ol class="steps">
<li>민지가 1번 방의 대화를 요청해요 (예시)</li>
<li>서버는 로그인한 계정과 참여자 계정을 대조해요</li>
<li>민지는 참여자가 아니라서 읽지도 쓰지도 못해요</li>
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
<li>서버는 읽기와 전송 요청마다 매치 상태를 확인해요</li>
</ol>
<p class="more">참고: <a href="https://www.help.tinder.com/hc/en-us/articles/115003360106-Unmatching-someone">틴더 매치 해제 안내</a></p>
</section>
</div>

</div>
