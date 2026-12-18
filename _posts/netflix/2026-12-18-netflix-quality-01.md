---
layout: post
product_ui: true
image: /assets/images/netflix-sharp.jpg
title: "넷플릭스 화질이 갑자기 떨어져도 영상은 왜 계속 나올까?"
description: "넷플릭스에서 인터넷이 느려지면 왜 화면이 흐려질까요? 미리 받은 영상이 3초 남았을 때 고화질과 저화질의 다운로드 시간을 비교하며 적응형 스트리밍을 알아봐요."
date: 2026-12-18 16:37:00 +0900
series: netflix
episode: 1
summary: "기차 창문이 흐릿해졌는데 바퀴는 계속 돌아가요. 다음 장면을 언제까지 받아야 기차가 멈추지 않을까요?"
---

<div class="lesson lesson-hierarchy storybook">
{% assign sharp = '/assets/images/netflix-sharp.jpg' | relative_url %}
{% assign soft = '/assets/images/netflix-soft.jpg' | relative_url %}
<div class="slide-group">
<h2 class="slide-group-title">재생 중: 창문이 왜 흐릿해졌을까요?</h2>
<section class="slide">
<h3>화질을 바꾼 적이 없는데 화면이 흐려졌어요</h3>
<svg class="dg" viewBox="0 0 400 183" role="img" aria-label="재생을 누를 때 선명했던 기차가 인터넷이 느려진 뒤에도 흐릿한 채로 달려요.">
<g class="product-art">
<path class="rule" d="M200 6V176"/>
<text class="big" x="98" y="20">재생을 눌렀을 때</text>
<text class="big" x="302" y="20">인터넷이 느려진 뒤</text>
<image href="{{ sharp }}" x="4" y="40" width="188" height="106"/>
<image href="{{ soft }}" x="208" y="40" width="188" height="106"/>
<text class="big" x="98" y="165">재생 시작</text>
<text class="big" x="302" y="165">계속 재생 중</text>
</g>
</svg>
<ol class="steps">
<li>넷플릭스에서 기차 영상을 틀었어요.</li>
<li>창틀은 뭉개졌는데 풍경은 계속 지나가요.</li>
<li>인터넷이 느려져도 어떻게 다음 장면이 나올까요?</li>
</ol>
</section>
<section class="slide">
<h3>지금 보는 장면보다 3초 앞까지 받아 뒀어요</h3>
<svg class="dg" viewBox="0 0 400 218" role="img" aria-label="예시. 현재 재생 위치는 10초이고 기기는 13초까지 받았어요. 다음 장면을 받을 시간이 3초 남았어요.">
<g class="product-art">
<image href="{{ sharp }}" x="104" y="4" width="192" height="108"/>
<text class="big" x="95" y="135">지금 보는 곳</text>
<text class="big" x="305" y="135">받아 둔 끝</text>
<rect class="surface" x="20" y="151" width="360" height="18" rx="4"/>
<rect class="selected" x="95" y="151" width="210" height="18" rx="4"/>
<text class="big" x="95" y="194">10초</text>
<text class="big" x="200" y="194">3초 남음</text>
<text class="big" x="305" y="194">13초</text>
</g>
</svg>
<ol class="steps">
<li>기기는 짧게 나뉜 영상 조각을 미리 받아요.</li>
<li>이렇게 미리 받아 두는 공간을 버퍼라고 해요.</li>
<li>10초째에 13초까지 받았어요(예시).</li>
</ol>
</section>
</div>
<div class="slide-group">
<h2 class="slide-group-title">다음 장면: 3초 안에 받을 수 있을까요?</h2>
<section class="slide">
<h3>고화질로만 받으면 기차가 2초 동안 멈춰요</h3>
<svg class="dg" viewBox="0 0 400 205" role="img" aria-label="예시. 재생할 영상은 3초 뒤에 바닥나지만 고화질 조각은 5초 뒤에 도착해요.">
<g class="product-art">
<text class="big" x="100" y="22">남은 3초 재생</text>
<text class="big" x="307" y="22">2초 멈춤</text>
<rect class="selected" x="20" y="41" width="216" height="18" rx="4"/>
<rect class="highlight" x="236" y="41" width="144" height="18" rx="4"/>
<text class="big" x="200" y="95">고화질 조각 받기 · 5초</text>
<rect class="selected" x="20" y="116" width="360" height="18" rx="4"/>
<path class="rule" d="M236 34V72M236 113V151"/>
<text class="big" x="53" y="170">받기 시작</text>
<text class="big" x="236" y="170">3초</text>
<text class="big" x="375" y="170">5초</text>
</g>
</svg>
<ol class="steps">
<li>재생 10초째에 다음 조각을 받기 시작해요.</li>
<li>고화질로 받으면 5초 걸려요(예시).</li>
<li>3초 치를 다 보고도 2초를 더 기다려야 해요.</li>
</ol>
</section>
<section class="slide">
<h3>같은 구간을 여러 화질로 준비해 둬요</h3>
<svg class="dg" viewBox="0 0 400 215" role="img" aria-label="예시. 같은 시점의 고화질과 저화질 조각이 있어요. 오른쪽 조각은 용량이 더 작아요.">
<g class="product-art">
<text class="big" x="98" y="20">13초부터 · 고화질</text>
<text class="big" x="302" y="20">13초부터 · 저화질</text>
<image href="{{ sharp }}" x="4" y="40" width="188" height="106"/>
<image href="{{ soft }}" x="208" y="40" width="188" height="106"/>
<rect class="selected" x="4" y="155" width="188" height="18" rx="4"/>
<rect class="selected" x="208" y="155" width="75" height="18" rx="4"/>
<text class="big" x="98" y="194">큰 용량</text>
<text class="big" x="302" y="194">작은 용량</text>
</g>
</svg>
<ol class="steps">
<li>두 조각은 13초부터 시작해요(예시).</li>
<li>창틀이 덜 또렷한 쪽은 용량도 작아요.</li>
<li>같은 속도로 받으면 작은 쪽이 먼저 도착해요.</li>
</ol>
<p class="more"><a href="https://netflixtechblog.com/engineering-a-studio-quality-experience-with-high-quality-audio-at-netflix-eaa0b6145f32">넷플릭스 기술 블로그</a>에서 여러 화질의 조각을 준비하는 방식을 설명해요.</p>
</section>
</div>
<div class="slide-group">
<h2 class="slide-group-title">화질 선택: 기차가 멈추지 않은 이유는 뭘까요?</h2>
<section class="slide">
<h3>저화질로 받으면 1초가 남아요</h3>
<svg class="dg" viewBox="0 0 400 217" role="img" aria-label="예시. 재생할 영상이 바닥나는 3초 선보다 고화질은 2초 늦게, 저화질은 1초 일찍 도착해요.">
<g class="product-art">
<text class="big" x="200" y="20">다음 조각을 받을 시간은 3초예요</text>
<text class="big" x="93" y="53">고화질 · 5초</text>
<rect class="selected" x="20" y="72" width="360" height="18" rx="4"/>
<text class="big" x="93" y="119">저화질 · 2초</text>
<rect class="selected" x="20" y="138" width="144" height="18" rx="4"/>
<rect class="highlight" x="164" y="138" width="72" height="18" rx="4"/>
<text class="big" x="199" y="119">1초 여유</text>
<path class="rule" d="M236 34V173"/>
<text class="big" x="22" y="194">시작</text>
<text class="big" x="93" y="194">1초</text>
<text class="big" x="164" y="194">2초</text>
<text class="big" x="235" y="194">3초</text>
<text class="big" x="306" y="194">4초</text>
<text class="big" x="377" y="194">5초</text>
</g>
</svg>
<ol class="steps">
<li>이번엔 기기가 13초부터 볼 저화질 조각을 골라요.</li>
<li>2초 만에 받으면 볼 영상이 1초 남아요(예시).</li>
<li>남은 1초를 보고 바로 다음 조각을 틀어요.</li>
</ol>
</section>
<section class="slide">
<h3>인터넷이 빨라지면 창틀도 다시 또렷해질 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 181" role="img" aria-label="저화질로 이어 보다가 다음 고화질 조각을 제때 받을 수 있게 되면 창틀이 다시 선명해져요.">
<g class="product-art">
<image href="{{ soft }}" x="4" y="8" width="188" height="106"/>
<image href="{{ sharp }}" x="208" y="8" width="188" height="106"/>
<text class="big" x="98" y="137">속도가 느릴 때</text>
<text class="big" x="302" y="137">속도가 회복된 뒤</text>
<text class="big" x="98" y="164">작은 조각이 제때 도착</text>
<text class="big" x="302" y="164">큰 조각도 제때 도착</text>
</g>
</svg>
<ol class="steps">
<li>기기가 작은 조각을 제때 받아 기차가 계속 달렸어요.</li>
<li>저화질도 늦게 도착하면 재생이 멈춰요.</li>
<li>속도에 맞춰 화질을 바꾸는 게 적응형 스트리밍이에요.</li>
</ol>
<p class="more">계속 흐리다면 <a href="https://help.netflix.com/ko/node/13444">넷플릭스 화질 안내</a>에서 재생 설정과 기기 조건도 확인해 보세요.</p>
</section>
</div>
</div>
