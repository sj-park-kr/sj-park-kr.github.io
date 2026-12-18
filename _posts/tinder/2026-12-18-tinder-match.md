---
layout: post
product_ui: true
title: "틴더에서 서로 좋아요를 누르면 어떻게 매칭될까?"
description: "틴더(Tinder) 매칭 조건을 예로 들어 소개팅 앱의 서버를 설계해요. 좋아요를 누른 사람과 상대를 바꿔 조회하고 기록 없음, 패스, 좋아요에 따라 매칭 여부를 판단해요."
date: 2026-12-18 01:10:00 +0900
series: tinder
episode: 3
summary: "나와 준호가 하트를 하나씩 받았어요. 그런데 내게 하트를 누른 사람은 민지예요. 서버는 준호가 내 프로필에서 어떤 선택을 했는지 어떻게 찾을까요?"
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 프로필은 예시용 AI 생성 이미지. -->
<clipPath id="td-crop"><circle cx="24" cy="26" r="23"/></clipPath>
<symbol id="td-min" viewBox="0 0 48 52"><g clip-path="url(#td-crop)"><image href="/assets/images/tinder-profiles.webp" x="0" y="2" width="96" height="96"/></g></symbol>
<symbol id="td-jun" viewBox="0 0 48 52"><g clip-path="url(#td-crop)"><image href="/assets/images/tinder-profiles.webp" x="-48" y="2" width="96" height="96"/></g></symbol>
<symbol id="td-me" viewBox="0 0 48 52"><circle cx="24" cy="26" r="23" class="td-location"/><circle cx="24" cy="26" r="12" class="td-dot"/></symbol>
</defs>
</svg>

<figure class="td-pair" style="--photos:url({{ '/assets/images/tinder-profiles.webp' | relative_url }})" aria-label="민지와 준호에게 내가 남긴 선택">
{% include product-profile.html name="민지 28" detail="1.5km 거리" state="no" status="← 패스" %}
{% include product-profile.html name="준호 29" detail="1km 거리" state="yes" status="좋아요 →" %}
</figure>

<div class="slide-group">
<h2 class="slide-group-title">매칭 조건: 하트를 하나씩 받으면 매칭될까요?</h2>

<section class="slide">
<h3>나만 좋아요를 누르면 매칭되지 않아요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="나는 준호의 프로필을 오른쪽으로 밀었다. 준호는 아직 내 프로필에서 선택하지 않았다.">
<g class="product-art">
<text class="big" x="70" y="25">누른 사람</text><text class="big" x="218" y="25">상대</text><text class="big" x="334" y="25">선택</text>
<rect class="surface" x="8" y="49" width="384" height="54" rx="12"/><use href="#td-me" x="21" y="53" width="42" height="46"/><text class="big" x="94" y="76">나</text><text class="big" x="143" y="76">→</text><use href="#td-jun" x="169" y="53" width="42" height="46"/><text class="big" x="241" y="76">준호</text><rect class="selected" x="282" y="58" width="102" height="36" rx="12"/><text class="big white" x="333" y="76">좋아요</text>
<rect class="surface" x="8" y="111" width="384" height="54" rx="12"/><use href="#td-jun" x="21" y="115" width="42" height="46"/><text class="big" x="94" y="138">준호</text><text class="big" x="143" y="138">→</text><use href="#td-me" x="169" y="115" width="42" height="46"/><text class="big" x="241" y="138">나</text><rect class="highlight" x="282" y="120" width="102" height="36" rx="12"/><text class="big" x="333" y="138">기록 없음</text>
<rect class="highlight" x="8" y="178" width="384" height="44" rx="12"/><text class="big" x="200" y="200">준호의 선택을 기다리는 중</text>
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
<svg class="dg" viewBox="0 0 400 178" role="img" aria-label="예시로 나와 준호가 좋아요를 하나씩 받았다. 준호에게 누른 사람은 나지만 내게 누른 사람은 민지다.">
<g class="product-art">
<rect class="surface" x="10" y="8" width="184" height="162" rx="12"/><use href="#td-me" x="81" y="17" width="42" height="46"/><text class="big" x="102" y="82">나  ·  받은 ♥ 1개</text><rect class="highlight" x="20" y="105" width="164" height="48" rx="12"/><text class="big" x="102" y="129">민지 → 나</text>
<rect class="surface" x="206" y="8" width="184" height="162" rx="12"/><use href="#td-jun" x="277" y="17" width="42" height="46"/><text class="big" x="298" y="82">준호  ·  받은 ♥ 1개</text><rect class="highlight" x="216" y="105" width="164" height="48" rx="12"/><text class="big" x="298" y="129">나 → 준호</text>
</g>
</svg>
<ol class="steps">
<li>나와 준호가 하트를 하나씩 받았어요 (예시)</li>
<li>내게 하트를 누른 사람은 민지예요</li>
<li>서버는 누가 누구를 골랐는지 알아야 해요</li>
</ol>
</section>

</div>

<div class="slide-group">
<h2 class="slide-group-title">선택 기록: 서버가 두 사람의 자리를 바꿔 찾아요</h2>

<section class="slide">
<h3>서버는 누른 사람과 상대를 구분해요</h3>
<svg class="dg" viewBox="0 0 400 174" role="img" aria-label="서버에 저장한 내 선택 기록이다. 민지에게는 패스, 준호에게는 좋아요를 눌렀다.">
<g class="product-art">
<text class="big" x="70" y="25">누른 사람</text><text class="big" x="218" y="25">상대</text><text class="big" x="334" y="25">선택</text>
<rect class="surface" x="8" y="49" width="384" height="54" rx="12"/><use href="#td-me" x="21" y="53" width="42" height="46"/><text class="big" x="94" y="76">나</text><text class="big" x="143" y="76">→</text><use href="#td-min" x="169" y="53" width="42" height="46"/><text class="big" x="241" y="76">민지</text><rect class="highlight" x="282" y="58" width="102" height="36" rx="12"/><text class="big" x="333" y="76">패스</text>
<rect class="surface" x="8" y="111" width="384" height="54" rx="12"/><use href="#td-me" x="21" y="115" width="42" height="46"/><text class="big" x="94" y="138">나</text><text class="big" x="143" y="138">→</text><use href="#td-jun" x="169" y="115" width="42" height="46"/><text class="big" x="241" y="138">준호</text><rect class="selected" x="282" y="120" width="102" height="36" rx="12"/><text class="big white" x="333" y="138">좋아요</text>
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
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="내가 준호에게 좋아요를 보냈다. 누른 사람에 준호를, 상대에 나를 넣어 조회한 결과는 기록 없음이다.">
<g class="product-art">
<text class="big" x="70" y="25">누른 사람</text><text class="big" x="218" y="25">상대</text><text class="big" x="334" y="25">선택</text>
<rect class="surface" x="8" y="49" width="384" height="54" rx="12"/><use href="#td-me" x="21" y="53" width="42" height="46"/><text class="big" x="94" y="76">나</text><text class="big" x="143" y="76">→</text><use href="#td-jun" x="169" y="53" width="42" height="46"/><text class="big" x="241" y="76">준호</text><rect class="selected" x="282" y="58" width="102" height="36" rx="12"/><text class="big white" x="333" y="76">좋아요</text>
<rect class="surface" x="8" y="111" width="384" height="54" rx="12"/><use href="#td-jun" x="21" y="115" width="42" height="46"/><text class="big" x="94" y="138">준호</text><text class="big" x="143" y="138">→</text><use href="#td-me" x="169" y="115" width="42" height="46"/><text class="big" x="241" y="138">나</text><rect class="highlight" x="282" y="120" width="102" height="36" rx="12"/><text class="big" x="333" y="138">기록 없음</text>
<rect class="highlight" x="8" y="178" width="384" height="44" rx="12"/><text class="big" x="200" y="200">준호 → 나   ·   기록 없음</text>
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
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="민지가 나에게 좋아요를 보냈다. 서버가 내 기록에서 민지를 찾으면 패스다. 준호에게 보낸 내 좋아요는 관계없다.">
<g class="product-art">
<text class="big" x="70" y="25">누른 사람</text><text class="big" x="218" y="25">상대</text><text class="big" x="334" y="25">선택</text>
<rect class="surface" x="8" y="49" width="384" height="54" rx="12"/><use href="#td-min" x="21" y="53" width="42" height="46"/><text class="big" x="94" y="76">민지</text><text class="big" x="143" y="76">→</text><use href="#td-me" x="169" y="53" width="42" height="46"/><text class="big" x="241" y="76">나</text><rect class="selected" x="282" y="58" width="102" height="36" rx="12"/><text class="big white" x="333" y="76">좋아요</text>
<rect class="surface" x="8" y="111" width="384" height="54" rx="12"/><use href="#td-me" x="21" y="115" width="42" height="46"/><text class="big" x="94" y="138">나</text><text class="big" x="143" y="138">→</text><use href="#td-min" x="169" y="115" width="42" height="46"/><text class="big" x="241" y="138">민지</text><rect class="highlight" x="282" y="120" width="102" height="36" rx="12"/><text class="big" x="333" y="138">패스</text>
<rect class="highlight" x="8" y="178" width="384" height="44" rx="12"/><text class="big" x="200" y="200">매칭 안 됨   ·   내 선택은 패스</text>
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
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="준호가 나를 선택했다. 내 선택 중 상대가 준호인 줄에 좋아요가 있다. 두 방향 모두 좋아요라서 매칭된다.">
<g class="product-art">
<text class="big" x="70" y="25">누른 사람</text><text class="big" x="218" y="25">상대</text><text class="big" x="334" y="25">선택</text>
<rect class="surface" x="8" y="49" width="384" height="54" rx="12"/><use href="#td-jun" x="21" y="53" width="42" height="46"/><text class="big" x="94" y="76">준호</text><text class="big" x="143" y="76">→</text><use href="#td-me" x="169" y="53" width="42" height="46"/><text class="big" x="241" y="76">나</text><rect class="selected" x="282" y="58" width="102" height="36" rx="12"/><text class="big white" x="333" y="76">좋아요</text>
<rect class="surface" x="8" y="111" width="384" height="54" rx="12"/><use href="#td-me" x="21" y="115" width="42" height="46"/><text class="big" x="94" y="138">나</text><text class="big" x="143" y="138">→</text><use href="#td-jun" x="169" y="115" width="42" height="46"/><text class="big" x="241" y="138">준호</text><rect class="selected" x="282" y="120" width="102" height="36" rx="12"/><text class="big white" x="333" y="138">좋아요</text>
<rect class="selected" x="8" y="178" width="384" height="44" rx="12"/><text class="big white" x="200" y="200">나와 준호 매칭</text>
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
<svg class="dg" viewBox="0 0 400 212" role="img" aria-label="예시에서 나와 준호가 보낸 좋아요 두 개는 방향이 다르다. 매칭 기록에는 두 사람이 한 쌍으로 남는다.">
<g class="product-art">
<rect class="surface" x="8" y="8" width="384" height="92" rx="12"/><use href="#td-me" x="29" y="31" width="42" height="46"/><text class="big" x="124" y="36">나 → 준호</text><text class="big" x="124" y="72">준호 → 나</text><text class="big" x="300" y="54">좋아요 2개</text>
<text class="big" x="200" y="119">↓</text><rect class="surface" x="8" y="138" width="384" height="66" rx="12"/><use href="#td-jun" x="29" y="148" width="42" height="46"/><text class="big" x="139" y="171">나와 준호</text><rect class="selected" x="233" y="150" width="143" height="42" rx="12"/><text class="big white" x="304" y="171">매칭 1건</text>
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
