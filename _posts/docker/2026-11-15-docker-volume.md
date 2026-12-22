---
layout: post
design: night
product_ui: true
title: "상자를 뜯고 요리하면 남은 음식은 어디에 둘까? 밀키트로 이해하는 Docker 볼륨"
description: "컨테이너를 지우면 안의 데이터도 사라지는 문제를 밀키트 주방 비유로 설명하고 Docker의 쓰기 레이어·볼륨·바인드 마운트·tmpfs 마운트가 어떻게 다르고 언제 무엇을 쓰는지 실제 동작으로 이어서 설명합니다."
date: 2026-11-15 21:10:00 +0900
series: docker
episode: 2
summary: "컨테이너 안에 쓴 데이터는 컨테이너와 함께 지워져요. 남길 데이터는 Docker가 맡는 볼륨에 두고 내가 고칠 파일은 바인드 마운트로 연결해요."
youtube: 8XFdJ9sP7Es
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
{% include docker-art.html %}
<!-- i-pot=cooking-pot, i-fridge=refrigerator, i-trash=trash-2, i-memory=memory-stick, i-box=package. 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-bowl만 Lucide에 맞는 것이 없어 1편과 같이 직접 그렸어요. -->
<symbol id="i-memory" viewBox="0 0 24 24"><path d="M12 12v-2M12 18v-2M16 12v-2M16 18v-2M2 11h1.5M20 18v-2M20.5 11H22M4 18v-2M8 12v-2M8 18v-2"/><rect x="2" y="6" width="20" height="10" rx="2"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 조리대를 바꾸면 주문 기록이 사라져요</h2>

<section class="slide">
<h3>조리대를 치우면 남은 음식도 사라져요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="요리를 마친 조리대를 통째로 치우고 새 조리대를 차리면 조리대 위에 두었던 남은 음식이 함께 버려져 새 조리대에는 남은 음식이 없다는 그림">
<g class="product-art">
<defs><marker id="v1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line" d="M108,78 L164,78" marker-end="url(#v1)"/>
<path class="line" d="M236,78 L292,78" marker-end="url(#v1)"/>
<use href="#clay-pot" x="23" y="36" width="84" height="84"/>
<use href="#clay-cart" x="168" y="46" width="64" height="64"/>
<use href="#clay-pot" x="293" y="36" width="84" height="84"/>
<text class="big" x="65" y="144">조리대</text><text class="small" x="65" y="163">삭제 전</text>
<text class="big" x="200" y="144">삭제</text><text class="small" x="200" y="163">컨테이너 삭제</text>
<text class="big" x="335" y="144">새 조리대</text><text class="alert" x="335" y="163">빈 조리대</text>
<rect class="line" x="10" y="184" width="380" height="96" rx="12"/>
<text class="label center" x="200" y="204">조리대 위에 둔 남은 음식</text>
<use href="#clay-soup" x="131" y="215" width="38" height="38"/>
<path class="line" d="M174,234 L222,234" marker-end="url(#v1)"/>
<circle class="line dash" cx="250" cy="234" r="19"/><path class="line" d="M237,247 L263,221"/>
<text class="chip" x="150" y="268">치우기 전</text><text class="chip" x="250" y="268">치운 뒤</text>
<circle class="packet" r="5"><animateMotion dur="1.2s" begin="0s" repeatCount="indefinite" path="M108,78 L164,78"/></circle>
<circle class="packet" r="5"><animateMotion dur="1.2s" begin="0.6s" repeatCount="indefinite" path="M236,78 L292,78"/></circle>
</g>
</svg>
<ol class="steps">
<li>남은 음식(주문 기록)을 조리대(컨테이너)에만 뒀어요</li>
<li>조리대를 지우면 그 위의 주문 기록도 사라져요</li>
</ol>
<p class="more">조리대(컨테이너)가 무엇인지는 <a href="{{ '/2026/11/15/why-container/' | relative_url }}">1편</a>에서 봐요 · 참고: <a href="https://docs.docker.com/engine/storage/">Docker 저장소 개요</a></p>
</section>

<section class="slide">
<h3>조리대를 멈추면 주문 기록은 남아요</h3>
<svg class="dg" viewBox="0 0 400 204" role="img" aria-label="이미지 v1으로 만든 같은 컨테이너를 멈췄다 다시 시작하면 기록 공간의 주문 100건이 남고 지운 뒤 같은 v1으로 다시 만들면 0건이에요. 주문 수는 예시예요.">
<g class="product-art">
<rect class="line" x="7" y="8" width="191" height="188" rx="12"/>
<text class="label center" x="102.5" y="35">멈춤 뒤 재시작</text>
<use href="#clay-pot" x="70.5" y="56" width="64" height="64"/>
<text class="chip" x="102.5" y="149">같은 기록 공간</text><text class="small" x="102.5" y="176">주문 100건 (예시)</text>
<rect class="line" x="202" y="8" width="191" height="188" rx="12"/>
<text class="label center" x="297.5" y="35">삭제 뒤 새로 생성</text>
<use href="#clay-pot" x="265.5" y="56" width="64" height="64"/><use href="#clay-warn" x="304.5" y="56" width="25" height="25"/>
<text class="chip" x="297.5" y="149">새 기록 공간</text><text class="small" x="297.5" y="176">주문 0건 (예시)</text>
<path class="rule" d="M200,12 L200,192"/>
</g>
</svg>
<ol class="steps">
<li>상자(이미지)는 읽기 전용이라 조리대에 기록해요</li>
<li>멈췄다 열면 같은 공간이라 100건이 남아요 (예시)</li>
<li>새 조리대에는 빈 기록 공간(쓰기 레이어)이 생겨요</li>
</ol>
<p class="more">참고: <a href="https://docs.docker.com/engine/storage/drivers/">쓰기 레이어</a></p>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>Docker가 공개되고 두 달이 안 된 <b>2013년 5월 3일 0.2.2 버전</b>에 이미 데이터 볼륨(<code>docker run -v</code>)과 다른 컨테이너의 볼륨을 함께 쓰는 기능이 들어갔어요. 컨테이너 바깥에 데이터를 두는 장치는 그만큼 처음부터 필요했어요.</p>
<p>호스트 컴퓨터의 폴더를 연결하는 기능은 0.4.7(2013년 6월 28일)에 <code>-b</code> 옵션으로 들어왔다가 0.5.0(2013년 7월 17일)부터 지금처럼 <code>-v</code>로 쓰게 됐어요. 볼륨을 컨테이너와 따로 만들고 이름을 붙여 관리하는 <code>docker volume</code> 명령은 <b>Docker 1.9.0(2015년 11월 3일)</b>에 생겼어요.</p>
<p>볼륨(volume)은 원래 디스크 같은 저장 공간 한 덩어리를 부르는 말이에요. 마운트(mount)는 저장 공간을 폴더 하나에 붙여 쓰는 일이고 바인드(bind)는 영어로 묶는다는 뜻이에요.</p>
<p>참고: <a href="https://github.com/moby/moby/blob/v1.9.0/CHANGELOG.md">Docker 1.9.0까지의 변경 기록(CHANGELOG)</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">냉장고: 다음 조리대에 데이터를 건네요</h2>

<section class="slide">
<h3>남길 음식은 이름 붙인 냉장고 칸에 둬요</h3>
<svg class="dg" viewBox="0 0 400 180" role="img" aria-label="조리대 1에서 남은 음식을 카레라는 이름표를 붙인 냉장고 칸에 넣고 조리대 1을 치운 뒤 새 조리대가 같은 칸을 열어 음식을 꺼내 쓰는 그림">
<g class="product-art">
<defs><marker id="v3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line" d="M108,80 L156,80" marker-end="url(#v3)"/>
<path class="line" d="M244,80 L292,80" marker-end="url(#v3)"/>
<use href="#clay-pot" x="23" y="38" width="84" height="84"/>
<use href="#clay-fridge" x="158" y="38" width="84" height="84"/>
<use href="#clay-tag" x="229" y="19" width="34" height="34"/>
<use href="#clay-pot" x="293" y="38" width="84" height="84"/>
<text class="big" x="65" y="146">조리대 1</text><text class="small" x="65" y="165">이전 앱</text>
<text class="big" x="200" y="146">냉장고 칸</text><text class="small" x="200" y="165">이름표: 카레</text>
<text class="big" x="335" y="146">새 조리대</text><text class="small" x="335" y="165">새 앱</text>
<circle class="packet" r="5"><animateMotion dur="1.2s" begin="0s" repeatCount="indefinite" path="M108,80 L156,80"/></circle>
<circle class="packet" r="5"><animateMotion dur="1.2s" begin="0.7s" repeatCount="indefinite" path="M244,80 L292,80"/></circle>
</g>
</svg>
<ol class="steps">
<li>주방이 맡은 냉장고 칸(볼륨)에 카레를 넣어요</li>
<li>새 앱 이미지로 조리대를 바꿔도 같은 칸을 열어요</li>
</ol>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>앱이 쓰는 폴더에 볼륨을 연결해요</h3>
<svg class="dg" viewBox="0 0 400 256" role="img" aria-label="호스트 안에서 지운 컨테이너 v1과 새로 실행한 컨테이너 v2가 각 컨테이너의 /data 폴더에 같은 볼륨 db-data를 연결하고 볼륨은 Docker가 관리해서 컨테이너를 지워도 남는다는 그림">
<g class="product-art">
<defs><marker id="v4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="236" rx="12"/>
<text class="label center" x="200" y="30">Docker를 실행하는 컴퓨터(호스트)</text>
<use href="#clay-pot" x="59" y="44" width="58" height="58"/>
<use href="#clay-pot" x="283" y="44" width="58" height="58"/>
<text class="small" x="88" y="119">① 이전 조리대 삭제</text><text class="small" x="312" y="119">② 새 조리대 실행</text>
<text class="chip" x="88" y="139">/data</text><text class="chip" x="312" y="139">/data</text>
<path class="line dash" d="M88,151 L162,177"/><path class="line" d="M312,151 L235,177" marker-end="url(#v4)"/>
<use href="#clay-fridge" x="171" y="155" width="58" height="58"/>
<text class="chip" x="200" y="229">db-data</text>
</g>
</svg>
<ol class="steps">
<li><code>-v db-data:/data</code>에서 콜론 앞은 볼륨 이름이에요</li>
<li>콜론 뒤에는 앱 안에서 장부를 쓰는 폴더를 적어요</li>
<li>연결(마운트)하면 앱이 거기 쓸 때마다 볼륨에 남아요</li>
</ol>
<p class="more">참고: <a href="https://docs.docker.com/engine/storage/volumes/">볼륨 연결</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 볼륨 이름을 잘못 쓰면 어떻게 되나요?</summary>
<p>A. 없는 이름이면 Docker가 다른 볼륨을 새로 만들어 연결해서 예전 데이터가 없는 것처럼 보여요. 연결할 폴더에 이미지의 초기 파일이 있으면 새 볼륨으로 복사될 수 있어요. 기존 볼륨 이름을 확인해 다시 연결해요.</p>
</details>
<details class="author-question">
<summary>초보 독자 Q. 볼륨은 내 컴퓨터 어디에 있나요?</summary>
<p>A. Docker가 관리하는 저장 영역에 있어요. <code>docker volume inspect db-data</code>의 저장 경로(Mountpoint)로 위치를 확인해요. Mac·Windows의 Docker Desktop에서 리눅스 컨테이너를 쓰면 리눅스 가상 머신 안에 있어요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">집 서랍: 내가 고른 폴더를 함께 열어요</h2>

<section class="slide">
<h3>내가 고칠 레시피는 집 서랍에 둬요</h3>
<svg class="dg" viewBox="0 0 400 180" role="img" aria-label="내 PC 폴더(집 서랍)와 조리대가 양쪽으로 이어져 내 PC에서 고친 파일이 조리대에서 바로 보이고 앱이 지운 파일은 내 PC에서도 삭제된다는 그림">
<g class="product-art">
<defs><marker id="v5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line" d="M108,64 L292,64" marker-end="url(#v5)"/>
<path class="line" d="M292,96 L108,96" marker-end="url(#v5)"/>
<use href="#clay-house" x="23" y="38" width="84" height="84"/>
<use href="#clay-pot" x="293" y="38" width="84" height="84"/>
<text class="small" x="200" y="48">PC에서 고치면 바로 반영</text>
<text class="alert" x="200" y="113">앱이 지우면 PC에서도 삭제</text>
<text class="big" x="65" y="146">집 서랍</text><text class="small" x="65" y="165">내 PC 폴더(호스트)</text>
<text class="big" x="335" y="146">조리대</text><text class="small" x="335" y="165">앱 폴더</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" begin="0s" repeatCount="indefinite" path="M108,64 L292,64"/></circle>
<circle class="packet" r="5"><animateMotion dur="1.6s" begin="0.8s" repeatCount="indefinite" path="M292,96 L108,96"/></circle>
</g>
</svg>
<ol class="steps">
<li>내 PC 폴더를 조리대에 연결해요 (바인드 마운트)</li>
<li>내 PC에서 고치면 조리대 안 파일도 바로 바뀌어요</li>
<li>반대로 앱이 고치거나 지워도 내 PC에 반영돼요</li>
</ol>
</section>

<section class="slide">
<h3>내 폴더를 연결하면 고친 파일이 바로 보여요</h3>
<svg class="dg" viewBox="0 0 400 204" role="img" aria-label="호스트의 my-app/src와 조리대의 /app/src가 같은 레시피 파일을 보여 줘서 편집 후 이미지 재빌드 없이 파일 내용이 바뀌어요.">
<g class="product-art">
<rect class="line" x="7" y="8" width="191" height="188" rx="12"/>
<text class="label center" x="102.5" y="35">내 편집기</text>
<use href="#clay-house" x="70.5" y="56" width="64" height="64"/>
<text class="chip" x="102.5" y="149">my-app/src</text><text class="small" x="102.5" y="176">고친 레시피</text>
<rect class="line" x="202" y="8" width="191" height="188" rx="12"/>
<text class="label center" x="297.5" y="35">조리대 안</text>
<use href="#clay-pot" x="265.5" y="56" width="64" height="64"/>
<text class="chip" x="297.5" y="149">/app/src</text><text class="small" x="297.5" y="176">같은 레시피</text>
<path class="rule" d="M200,12 L200,192"/>
</g>
</svg>
<ol class="steps">
<li><code>-v</code> 왼쪽에 내 폴더 경로를 쓰면 그 폴더가 열려요</li>
<li>코드나 설정 파일을 고쳐도 이미지를 다시 만들 필요가 없어요</li>
<li>앱에 읽기만 허용하려면 경로 끝에 <code>:ro</code>를 붙여요</li>
</ol>
<p class="more">참고: <a href="https://docs.docker.com/engine/storage/bind-mounts/">바인드 마운트</a></p>
</section>

<section class="slide">
<h3>빈 볼륨은 파일을 받고 빈 PC 폴더는 가려요</h3>
<svg class="dg" viewBox="0 0 400 246" role="img" aria-label="이미지의 /app 폴더에 파일이 있을 때의 두 명령 비교예요. docker run -v my-vol:/app은 콜론 왼쪽이 이름이라 볼륨을 연결해요. my-vol이 빈 볼륨이면 이미지의 파일이 복사돼 /app에 보여요. docker run -v ./empty:/app은 콜론 왼쪽이 경로라 내 PC 폴더를 연결해요. empty가 빈 폴더면 /app이 비어 보여요.">
<g class="product-art">
<rect class="line" x="7" y="8" width="386" height="110" rx="12"/>
<text class="label center" x="200" y="34">빈 볼륨: 왼쪽이 이름</text>
<text class="mono center" x="200" y="67" text-anchor="middle">-v my-vol:/app</text>
<text class="chip" x="200" y="100">이미지 파일이 복사돼 보여요 (기본)</text>
<rect class="line" x="7" y="128" width="386" height="110" rx="12"/>
<text class="label center" x="200" y="154">빈 PC 폴더: 왼쪽이 경로</text>
<text class="mono center" x="200" y="187" text-anchor="middle">-v ./empty:/app</text>
<text class="chip" x="200" y="220">복사 없이 /app이 비어 보여요</text>
<path class="rule" d="M11,123 L389,123"/>
</g>
</svg>
<ol class="steps">
<li><code>my-vol</code>처럼 이름만 쓰면 Docker 볼륨이에요</li>
<li><code>./empty</code>처럼 경로를 쓰면 내 PC 폴더예요</li>
<li>파일 든 볼륨도 이미지 파일을 지우지 않고 가려요</li>
</ol>
<p class="more">참고: <a href="https://docs.docker.com/engine/storage/volumes/#mounting-a-volume-over-existing-data">빈 볼륨의 초기 복사</a> · <a href="https://docs.docker.com/engine/storage/bind-mounts/#bind-mounting-over-existing-data">연결 중 가려지는 파일</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">선택: 남길 파일과 버릴 파일을 나눠요</h2>

<section class="slide">
<h3>언제까지 남길지 보고 저장할 곳을 골라요</h3>
<svg class="dg" viewBox="0 0 400 205" role="img" aria-label="볼륨과 바인드 마운트는 컨테이너를 지워도 파일이 남고 tmpfs는 멈추면 비워져요.">
<g class="product-art">
<rect class="line" x="7" y="8" width="126" height="188" rx="12"/>
<text class="label center" x="70" y="34">볼륨</text>
<use href="#clay-fridge" x="36" y="57" width="68" height="68"/>
<text class="chip" x="70" y="149">주문 기록</text><text class="small" x="70" y="175">조리대 삭제 후 남음</text>
<rect class="line" x="137" y="8" width="126" height="188" rx="12"/>
<text class="label center" x="200" y="34">집 서랍</text>
<use href="#clay-house" x="166" y="57" width="68" height="68"/>
<text class="chip" x="200" y="149">개발 코드</text><text class="small" x="200" y="175">조리대 삭제 후 남음</text>
<rect class="line" x="267" y="8" width="126" height="188" rx="12"/>
<text class="label center" x="330" y="34">임시 공간</text>
<circle class="bad" cx="330" cy="91" r="34"/><use class="ic" href="#i-memory" x="307" y="68" width="46" height="46"/>
<text class="chip" x="330" y="149">임시 계산 파일</text><text class="small" x="330" y="175">멈추면 비움</text>
<path class="rule" d="M135,12 L135,192"/>
<path class="rule" d="M265,12 L265,192"/>
</g>
</svg>
<ol class="steps">
<li>다음 조리대에서도 쓸 주문 장부는 볼륨에 둬요</li>
<li>편집기로 고칠 코드는 직접 고른 폴더에 둬요</li>
<li>리눅스의 메모리 공간(tmpfs)은 멈추면 비워져요</li>
</ol>
<p class="more">참고: <a href="https://docs.docker.com/engine/storage/tmpfs/">임시 메모리 공간</a></p>
</section>

<section class="slide">
<h3>--rm으로 지워도 이름 있는 볼륨은 남아요</h3>
<svg class="dg" viewBox="0 0 400 246" role="img" aria-label="--rm을 붙여 실행한 컨테이너는 종료되면 자동으로 삭제돼요. docker run --rm -v db-data:/data는 이름 있는 볼륨이라 컨테이너가 삭제돼도 볼륨이 남아요. docker run --rm -v /data는 이름이 없는 익명 볼륨이라 컨테이너와 함께 볼륨도 삭제돼요.">
<g class="product-art">
<rect class="line" x="7" y="8" width="386" height="110" rx="12"/>
<text class="label center" x="200" y="34">이름 있는 볼륨</text>
<text class="mono" x="200" y="67">--rm -v db-data:/data</text>
<text class="chip" x="200" y="100">컨테이너만 삭제, 볼륨은 남음</text>
<rect class="line" x="7" y="128" width="386" height="110" rx="12"/>
<text class="label center" x="200" y="154">이름 없는 볼륨(익명 볼륨)</text>
<text class="mono" x="200" y="187">--rm -v /data</text>
<text class="chip" x="200" y="220">컨테이너와 볼륨 모두 삭제</text>
<path class="rule" d="M11,123 L389,123"/>
</g>
</svg>
<ol class="steps">
<li><code>--rm</code>을 붙이면 끝난 컨테이너를 자동으로 지워요</li>
<li>이름 없이 만든 익명 볼륨도 이때 함께 지워져요</li>
<li>이름 있는 볼륨도 앱이 안의 파일을 지우면 사라져요</li>
</ol>
</section>

<section class="slide">
<h3>정리 옵션에 따라 지워지는 칸이 달라요</h3>
<svg class="dg" viewBox="0 0 400 204" role="img" aria-label="어떤 컨테이너에도 연결되지 않은 볼륨 가운데 기본 정리는 익명 볼륨만 지우고 --all을 붙이면 이름 있는 볼륨까지 지워요.">
<g class="product-art">
<rect class="line" x="7" y="8" width="191" height="188" rx="12"/>
<text class="label center" x="102.5" y="35">기본 정리</text>
<use href="#clay-cart" x="70.5" y="56" width="64" height="64"/>
<text class="chip" x="102.5" y="149">미사용 익명 볼륨</text><text class="small" x="102.5" y="176">Docker 엔진 23.0</text>
<rect class="line" x="202" y="8" width="191" height="188" rx="12"/>
<text class="label center" x="297.5" y="35">--all (-a)</text>
<use href="#clay-cart" x="265.5" y="56" width="64" height="64"/>
<text class="chip" x="297.5" y="149">미사용 이름 있는 칸도</text><text class="small" x="297.5" y="176">명령 도구 23.0.5부터</text>
<path class="rule" d="M200,12 L200,192"/>
</g>
</svg>
<ol class="steps">
<li>멈춘 조리대라도 연결된 칸은 정리에서 빠져요</li>
<li><code>docker volume prune</code>은 연결이 끊긴 칸을 정리해요</li>
<li><code>--all</code>은 연결이 끊긴 이름 있는 칸도 지워요</li>
</ol>
<p class="more">참고: <a href="https://docs.docker.com/reference/cli/docker/volume/prune/">볼륨 정리(엔진 통신 규칙 API 1.42 이상)</a> · <a href="https://docs.docker.com/engine/release-notes/23.0/">Engine 23.0 변경 기록</a></p>
</section>

<section class="slide">
<h3>볼륨을 지우기 전에 장부를 따로 복사해요</h3>
<svg class="dg" viewBox="0 0 400 182" role="img" aria-label="주방 냉장고의 장부를 다른 저장소에 복사하면 원래 칸이 지워져도 사본은 남아요.">
<g class="product-art">
<defs><marker id="v11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<use href="#clay-fridge" x="46" y="41" width="80" height="80"/>
<path class="line" d="M133,81 L262,81" marker-end="url(#v11)"/><text class="chip" x="198" y="65">장부 복사</text>
<use href="#clay-house" x="276" y="41" width="80" height="80"/>
<text class="big" x="86" y="153">원래 칸</text><text class="big" x="316" y="153">다른 저장소</text>
</g>
</svg>
<ol class="steps">
<li>볼륨 자체를 지우면 그 안의 주문 장부도 사라져요</li>
<li>다른 곳에 둔 사본(백업)이 있으면 다시 꺼낼 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://docs.docker.com/engine/storage/volumes/#back-up-restore-or-migrate-data-volumes">볼륨 백업과 복원</a></p>
</section>

</div>

</div>
