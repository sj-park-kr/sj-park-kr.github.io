---
layout: post
product_ui: true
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
<!-- 프로필은 예시용 AI 생성 이미지. -->
<clipPath id="td-crop"><circle cx="24" cy="26" r="23"/></clipPath>
<symbol id="td-min" viewBox="0 0 48 52"><g clip-path="url(#td-crop)"><image href="/assets/images/tinder-profiles.webp" x="0" y="2" width="96" height="96"/></g></symbol>
<symbol id="td-jun" viewBox="0 0 48 52"><g clip-path="url(#td-crop)"><image href="/assets/images/tinder-profiles.webp" x="-48" y="2" width="96" height="96"/></g></symbol>
<symbol id="td-su" viewBox="0 0 48 52"><g clip-path="url(#td-crop)"><image href="/assets/images/tinder-profiles.webp" x="0" y="-46" width="96" height="96"/></g></symbol>
<symbol id="td-me" viewBox="0 0 48 52"><circle cx="24" cy="26" r="23" class="td-location"/><circle cx="24" cy="26" r="12" class="td-dot"/></symbol>
</defs>
</svg>

<figure class="td-pair" style="--photos:url({{ '/assets/images/tinder-profiles.webp' | relative_url }})" aria-label="가상 프로필 두 장에 남긴 내 선택">
{% include product-profile.html name="민지 28" detail="1.5km 거리" state="no" status="← 패스" %}
{% include product-profile.html name="준호 29" detail="1km 거리" state="yes" status="좋아요 →" %}
</figure>

<div class="slide-group">
<h2 class="slide-group-title">다시 뜬 카드: 거리는 그대로예요</h2>

<section class="slide">
<h3>틴더에서 왼쪽으로 밀면 패스예요</h3>
<svg class="dg" viewBox="0 0 400 190" role="img" aria-label="내가 민지 카드를 왼쪽으로 밀어 패스하고 준호 카드를 오른쪽으로 밀어 좋아요를 보낸다.">
<g class="product-art">
<rect class="surface" x="10" y="8" width="184" height="174" rx="12"/><text class="big" x="102" y="32">← 왼쪽</text>
<use href="#td-min" x="74" y="42" width="56" height="60"/><text class="big" x="102" y="118">민지</text>
<rect class="highlight" x="21" y="138" width="162" height="34" rx="12"/><text class="big" x="102" y="155">패스</text>
<rect class="surface" x="206" y="8" width="184" height="174" rx="12"/><text class="big" x="298" y="32">오른쪽 →</text>
<use href="#td-jun" x="270" y="42" width="56" height="60"/><text class="big" x="298" y="118">준호</text>
<rect class="selected" x="217" y="138" width="162" height="34" rx="12"/><text class="big white" x="298" y="155">♥ 좋아요</text>
</g>
</svg>
<ol class="steps">
<li>카드 밀기(스와이프)로 내 뜻을 전해요</li>
<li>나는 민지를 넘기고 준호에게 좋아요를 보내요</li>
</ol>
<p class="more">참고: <a href="https://tinder.com/ko/faq/">틴더 스와이프 방법</a></p>
</section>

<section class="slide">
<h3>거리만 보면 넘긴 카드가 또 나와요</h3>
<svg class="dg" viewBox="0 0 400 190" role="img" aria-label="거리만 비교하면 패스한 민지와 좋아요를 보낸 준호가 각각 1.5km와 1km 거리에 있어 다시 추천된다.">
<g class="product-art">
<rect class="surface" x="10" y="8" width="184" height="174" rx="12"/><text class="big" x="102" y="32">민지</text>
<use href="#td-min" x="74" y="42" width="56" height="60"/><text class="big" x="102" y="118">1.5km</text>
<rect class="highlight" x="21" y="138" width="162" height="34" rx="12"/><text class="big" x="102" y="155">다시 추천</text>
<rect class="surface" x="206" y="8" width="184" height="174" rx="12"/><text class="big" x="298" y="32">준호</text>
<use href="#td-jun" x="270" y="42" width="56" height="60"/><text class="big" x="298" y="118">1km</text>
<rect class="highlight" x="217" y="138" width="162" height="34" rx="12"/><text class="big" x="298" y="155">다시 추천</text>
</g>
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
<svg class="dg" viewBox="0 0 400 190" role="img" aria-label="내가 좋아요를 보낸 경우와 민지가 좋아요를 보낸 경우 모두 준호 카드에 똑같은 좋아요 표시만 남는다.">
<g class="product-art">
<rect class="surface" x="10" y="8" width="184" height="174" rx="12"/><text class="big" x="102" y="32">내가 누르면</text>
<use href="#td-jun" x="74" y="42" width="56" height="60"/><text class="big" x="102" y="118">준호</text>
<rect class="selected" x="21" y="138" width="162" height="34" rx="12"/><text class="big white" x="102" y="155">♥ 좋아요</text>
<rect class="surface" x="206" y="8" width="184" height="174" rx="12"/><text class="big" x="298" y="32">민지가 누르면</text>
<use href="#td-jun" x="270" y="42" width="56" height="60"/><text class="big" x="298" y="118">준호</text>
<rect class="selected" x="217" y="138" width="162" height="34" rx="12"/><text class="big white" x="298" y="155">♥ 좋아요</text>
</g>
</svg>
<ol class="steps">
<li>준호의 카드는 여러 사람이 봐요</li>
<li>카드에 하트만 남기면 누른 사람은 빠져요</li>
</ol>
</section>

<section class="slide">
<h3>서버는 누가 누구를 골랐는지 저장해요</h3>
<svg class="dg" viewBox="0 0 400 174" role="img" aria-label="내 앱에서 준호에게 좋아요를 보내면 서버의 내 기록에 민지 패스와 준호 좋아요가 남는다.">
<g class="product-art">
<text class="big" x="87" y="25">선택한 사람</text><text class="big" x="211" y="25">상대</text><text class="big" x="323" y="25">선택</text>
<rect class="surface" x="8" y="50" width="384" height="54" rx="12"/><use href="#td-me" x="20" y="53.24" width="44" height="47.52"/><text class="big" x="106" y="77">나</text><text class="big" x="211" y="77">민지</text><rect class="highlight" x="268" y="59" width="110" height="36" rx="12"/><text class="big" x="323" y="77">패스</text>
<rect class="surface" x="8" y="110" width="384" height="54" rx="12"/><use href="#td-me" x="20" y="113.24" width="44" height="47.52"/><text class="big" x="106" y="137">나</text><text class="big" x="211" y="137">준호</text><rect class="selected" x="268" y="119" width="110" height="36" rx="12"/><text class="big white" x="323" y="137">좋아요</text>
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
<svg class="dg" viewBox="0 0 400 180" role="img" aria-label="나는 민지를 패스하고 준호에게 좋아요를 보냈다. 준호는 아직 아무도 선택하지 않았다.">
<g class="product-art">
<rect class="surface" x="8" y="8" width="188" height="164" rx="12"/><rect class="surface" x="204" y="8" width="188" height="164" rx="12"/><text class="big" x="102" y="35">내 기록 · 2건</text><text class="big" x="298" y="35">준호의 기록 · 0건</text>
<use href="#td-min" x="19" y="60.4" width="40" height="43.2"/><text class="big" x="88" y="82">민지</text><text class="big" x="151" y="82">패스</text><use href="#td-jun" x="19" y="114.4" width="40" height="43.2"/><text class="big" x="88" y="136">준호</text><text class="big" x="151" y="136">좋아요</text><text class="big" x="298" y="109">선택 없음</text>
</g>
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
<svg class="dg" viewBox="0 0 400 234" role="img" aria-label="수빈이 가까이 와서 주변 후보는 민지, 준호, 수빈이다. 내가 넘긴 민지와 준호를 빼면 수빈만 남는다.">
<g class="product-art">
<text class="big" x="87" y="25">주변 후보</text><text class="big" x="211" y="25">내 기록</text><text class="big" x="323" y="25">다음 추천</text>
<rect class="surface" x="8" y="50" width="384" height="54" rx="12"/><use href="#td-min" x="20" y="53.24" width="44" height="47.52"/><text class="big" x="106" y="77">민지</text><text class="big" x="211" y="77">패스</text><rect class="highlight" x="268" y="59" width="110" height="36" rx="12"/><text class="big" x="323" y="77">제외</text>
<rect class="surface" x="8" y="110" width="384" height="54" rx="12"/><use href="#td-jun" x="20" y="113.24" width="44" height="47.52"/><text class="big" x="106" y="137">준호</text><text class="big" x="211" y="137">좋아요</text><rect class="highlight" x="268" y="119" width="110" height="36" rx="12"/><text class="big" x="323" y="137">제외</text>
<rect class="surface" x="8" y="170" width="384" height="54" rx="12"/><use href="#td-su" x="20" y="173.24" width="44" height="47.52"/><text class="big" x="106" y="197">수빈</text><text class="big" x="211" y="197">없음</text><rect class="selected" x="268" y="179" width="110" height="36" rx="12"/><text class="big white" x="323" y="197">표시</text>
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
<svg class="dg" viewBox="0 0 400 190" role="img" aria-label="같은 두 사람이라도 내가 찾을 때는 내가 준호를 이미 넘겨서 제외한다. 준호가 찾을 때는 준호가 나를 넘긴 적이 없어 내 카드를 추천할 수 있다.">
<g class="product-art">
<rect class="surface" x="10" y="8" width="184" height="174" rx="12"/><text class="big" x="102" y="32">내 화면</text>
<use href="#td-jun" x="74" y="42" width="56" height="60"/><text class="big" x="102" y="118">준호에게 좋아요</text>
<rect class="highlight" x="21" y="138" width="162" height="34" rx="12"/><text class="big" x="102" y="155">준호 제외</text>
<rect class="surface" x="206" y="8" width="184" height="174" rx="12"/><text class="big" x="298" y="32">준호의 화면</text>
<use href="#td-me" x="270" y="42" width="56" height="60"/><text class="big" x="298" y="118">내 카드 미확인</text>
<rect class="selected" x="217" y="138" width="162" height="34" rx="12"/><text class="big white" x="298" y="155">내 카드 추천 가능</text>
</g>
</svg>
<ol class="steps">
<li>서버는 추천받을 사람의 선택을 확인해요</li>
<li>내가 보낸 좋아요는 준호의 선택과 별개예요</li>
</ol>
</section>

<section class="slide">
<h3>실제 틴더에선 같은 프로필이 다시 뜰 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 190" role="img" aria-label="틴더에서 같은 프로필이 다시 보이는 경우다. 상대가 계정을 삭제하고 돌아왔거나 내가 스와이프할 때 인터넷 연결이 불안정한 경우다.">
<g class="product-art">
<rect class="surface" x="10" y="8" width="184" height="174" rx="12"/><text class="big" x="102" y="32">계정 삭제</text>
<use href="#td-jun" x="74" y="42" width="56" height="60"/><text class="big" x="102" y="118">다시 가입</text>
<rect class="highlight" x="21" y="138" width="162" height="34" rx="12"/><text class="big" x="102" y="155">준호 재등장 가능</text>
<rect class="surface" x="206" y="8" width="184" height="174" rx="12"/><text class="big" x="298" y="32">연결 불안정</text>
<use href="#td-min" x="270" y="42" width="56" height="60"/><text class="big" x="298" y="118">패스 전송 실패</text>
<rect class="highlight" x="217" y="138" width="162" height="34" rx="12"/><text class="big" x="298" y="155">민지 재등장 가능</text>
</g>
</svg>
<ol class="steps">
<li>계정을 지우고 돌아온 상대가 다시 뜰 수 있어요</li>
<li>인터넷이 끊기면 선택이 안 전해질 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://www.help.tinder.com/hc/ko/articles/115003496683-이미-탭한-프로필이-다시-나타납니다">틴더에서 이미 본 프로필이 다시 나타나는 이유</a></p>
</section>

</div>

</div>
