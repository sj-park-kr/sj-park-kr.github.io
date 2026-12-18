---
layout: post
product_ui: true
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
<!-- 프로필은 예시용 AI 생성 이미지. -->
<clipPath id="td-crop"><circle cx="24" cy="26" r="23"/></clipPath>
<symbol id="td-min" viewBox="0 0 48 52"><g clip-path="url(#td-crop)"><image href="/assets/images/tinder-profiles.webp" x="0" y="2" width="96" height="96"/></g></symbol>
<symbol id="td-jun" viewBox="0 0 48 52"><g clip-path="url(#td-crop)"><image href="/assets/images/tinder-profiles.webp" x="-48" y="2" width="96" height="96"/></g></symbol>
<symbol id="td-me" viewBox="0 0 48 52"><circle cx="24" cy="26" r="23" class="td-location"/><circle cx="24" cy="26" r="12" class="td-dot"/></symbol>
<symbol id="td-pair" viewBox="0 0 152 60">
<use href="#td-me" x="0" y="0" width="56" height="60"/>
<use href="#td-jun" x="96" y="0" width="56" height="60"/>
</symbol>
<symbol id="td-match" class="product-art" viewBox="0 0 152 60">
<use href="#td-pair" x="0" y="0" width="152" height="60"/>
<path class="selected" d="M76 44C71 39 58 33 62 24Q67 14 76 23Q85 14 90 24C94 33 81 39 76 44"/>
</symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">첫인사: 둘이 같은 방에서 만나야 해요</h2>

<section class="slide">
<h3>틴더에서는 매칭이 되면 채팅할 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 226" role="img" aria-label="나와 준호가 매칭됐다. 내 매치 목록에는 준호가 뜨고 준호의 매치 목록에는 내가 뜬다.">
<g class="product-art">
<use href="#td-match" x="124" y="8" width="152" height="60"/>
<rect class="surface" x="10" y="76" width="184" height="142" rx="12"/>
<text class="big" x="102" y="100">내 매치 목록</text>
<use href="#td-jun" x="20" y="120" width="72" height="78"/><text class="big" x="138" y="159">준호</text>
<rect class="surface" x="206" y="76" width="184" height="142" rx="12"/>
<text class="big" x="298" y="100">준호의 매치 목록</text>
<use href="#td-me" x="216" y="120" width="72" height="78"/><text class="big" x="334" y="159">나</text>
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
<g class="product-art">
<text class="big" x="102" y="24">내 화면</text>
<rect class="surface" x="10" y="44" width="184" height="186" rx="12"/>
<use href="#td-jun" x="23" y="50" width="56" height="60"/><text class="big" x="131" y="66">준호</text>
<text class="big" x="131" y="94">1번 방</text>
<rect class="selected" x="50" y="122" width="134" height="34" rx="12"/><text class="label center white" x="117" y="139">나: 안녕하세요!</text>
<text class="big" x="298" y="24">준호 화면</text>
<rect class="surface" x="206" y="44" width="184" height="186" rx="12"/>
<use href="#td-me" x="219" y="50" width="56" height="60"/><text class="big" x="327" y="66">나</text>
<text class="big" x="327" y="94">2번 방</text>
<rect class="selected" x="246" y="122" width="134" height="34" rx="12"/><text class="label center white" x="313" y="139">준호: 반가워요!</text>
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
<svg class="dg" viewBox="0 0 400 232" role="img" aria-label="서버에 저장한 나와 준호의 매칭 번호는 1번이다. 내 앱은 준호 사진에, 준호 앱은 내 사진에 같은 1번을 연결한다. 번호는 예시다.">
<g class="product-art">
<rect class="surface" x="10" y="8" width="380" height="78" rx="12"/>
<use href="#td-me" x="30" y="17" width="56" height="60"/><use href="#td-jun" x="314" y="17" width="56" height="60"/>
<text class="big" x="200" y="27">서버의 매칭 기록</text>
<rect class="selected" x="122" y="43" width="156" height="34" rx="12"/><text class="big white" x="200" y="60">나 · 준호 · 1번</text>
<rect class="surface" x="10" y="94" width="184" height="130" rx="12"/>
<text class="big" x="102" y="118">내 앱</text>
<use href="#td-jun" x="20" y="138" width="72" height="78"/><text class="big" x="138" y="155">준호</text>
<rect class="selected" x="97" y="177" width="82" height="34" rx="12"/><text class="big white" x="138" y="194">1번 방</text>
<rect class="surface" x="206" y="94" width="184" height="130" rx="12"/>
<text class="big" x="298" y="118">준호의 앱</text>
<use href="#td-me" x="216" y="138" width="72" height="78"/><text class="big" x="334" y="155">나</text>
<rect class="selected" x="293" y="177" width="82" height="34" rx="12"/><text class="big white" x="334" y="194">1번 방</text>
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
<g class="product-art">
<text class="big" x="102" y="24">내 화면</text>
<rect class="surface" x="10" y="44" width="184" height="186" rx="12"/>
<use href="#td-jun" x="23" y="50" width="56" height="60"/><text class="big" x="131" y="66">준호</text>
<text class="big" x="131" y="94">1번 방</text>
<rect class="selected" x="50" y="122" width="134" height="34" rx="12"/><text class="label center white" x="117" y="139">나: 안녕하세요!</text>
<rect class="highlight" x="20" y="166" width="134" height="34" rx="12"/><text class="label center" x="87" y="183">준호: 반가워요!</text>
<text class="big" x="298" y="24">준호 화면</text>
<rect class="surface" x="206" y="44" width="184" height="186" rx="12"/>
<use href="#td-me" x="219" y="50" width="56" height="60"/><text class="big" x="327" y="66">나</text>
<text class="big" x="327" y="94">1번 방</text>
<rect class="highlight" x="216" y="122" width="134" height="34" rx="12"/><text class="label center" x="283" y="139">나: 안녕하세요!</text>
<rect class="selected" x="246" y="166" width="134" height="34" rx="12"/><text class="label center white" x="313" y="183">준호: 반가워요!</text>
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
<g class="product-art">
<rect class="surface" x="10" y="8" width="184" height="222" rx="12"/>
<text class="big" x="102" y="32">1번 방 참여자</text>
<use href="#td-match" x="26" y="48" width="152" height="60"/>
<use href="#td-jun" x="22" y="120" width="48" height="52"/>
<text class="big" x="128" y="146">준호가 요청</text>
<rect class="selected" x="20" y="182" width="164" height="34" rx="12"/><text class="big white" x="102" y="199">읽기 허용</text>
<rect class="surface" x="206" y="8" width="184" height="222" rx="12"/>
<text class="big" x="298" y="32">1번 방 참여자</text>
<use href="#td-match" x="222" y="48" width="152" height="60"/>
<use href="#td-min" x="218" y="120" width="48" height="52"/>
<text class="big" x="324" y="146">민지가 요청</text>
<rect class="highlight" x="216" y="182" width="164" height="34" rx="12"/><text class="big" x="298" y="199">읽기 거절</text>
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
<g class="product-art">
<rect class="surface" x="10" y="8" width="184" height="222" rx="12"/>
<text class="big" x="102" y="32">매치 해제 전</text>
<use href="#td-match" x="26" y="48" width="152" height="60"/>
<use href="#td-jun" x="22" y="120" width="48" height="52"/>
<rect class="highlight" x="78" y="129" width="102" height="34" rx="12"/><text class="label center" x="129" y="146">잘 지내요?</text>
<rect class="selected" x="20" y="182" width="164" height="34" rx="12"/><text class="big white" x="102" y="199">서버가 전송 허용</text>
<rect class="surface" x="206" y="8" width="184" height="222" rx="12"/>
<text class="big" x="298" y="32">매치 해제 뒤</text>
<use href="#td-pair" x="222" y="48" width="152" height="60"/>
<text class="big" x="298" y="78">✕</text>
<use href="#td-jun" x="218" y="120" width="48" height="52"/>
<rect class="highlight" x="274" y="129" width="102" height="34" rx="12"/><text class="label center" x="325" y="146">잘 지내요?</text>
<rect class="highlight" x="216" y="182" width="164" height="34" rx="12"/><text class="big" x="298" y="199">서버가 전송 거절</text>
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
