---
layout: post
product_ui: true
image: /assets/images/nol-stage.jpg
title: "NOL 티켓 예매 버튼을 눌렀는데 왜 좌석표 대신 대기열이 뜰까?"
description: "NOL 티켓(인터파크 티켓) 예매 대기열은 왜 필요할까요? 동시 접속 인원과 분당 입장 인원을 따로 제한하는 이유를 콘서트 예매 예시로 알아봐요."
date: 2026-12-18 12:23:00 +0900
series: nol-ticket
episode: 1
summary: "내 앞에 2,000명이 있어요. 예매창에 3,000명이 더 들어갈 수 있는데도 왜 내 차례는 아직 안 올까요?"
---

<div class="lesson lesson-hierarchy storybook">
<!-- 기획: 쇼츠의 LUNAR LIVE 포스터와 회차 선택을 재사용한다. 2,001번째 신청자를 따라가며 입장 한도와 B열 3·4번의 상태를 비교한다. -->
<div class="nol-queue">
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 커서는 쇼츠 원본. -->
<symbol id="nol-pointer" viewBox="-7 -7 92 112">
<path fill="currentColor" d="M0 0L7 82 27 62 44 96 62 87 45 53 74 51Z" stroke="var(--ui-canvas)" stroke-width="6" stroke-linejoin="round"/>
</symbol>
<clipPath id="nol-poster"><rect x="12" y="12" width="158" height="198" rx="10"/></clipPath>
{% assign stage = '/assets/images/nol-stage.jpg' | relative_url %}
{% capture nol_seats %}
<image href="{{ stage }}" x="17" y="14" width="42" height="34" preserveAspectRatio="xMidYMid slice"/>
<text class="label big" x="70" y="32">LUNAR LIVE · 2회 19:00</text>
<path class="rule" d="M16 60H384"/>
<path class="surface" d="M104 60H332Q332 94 298 94H138Q104 94 104 60"/>
<text class="big" x="218" y="77">무대</text>
{% assign rows = 'A,B,C' | split: ',' %}
{% for row in rows %}
{% assign y = forloop.index0 | times: 43 | plus: 108 %}
<text class="big" x="32" y="{{ y | plus: 19 }}">{{ row }}</text>
{% for seat in (1..6) %}
{% if row == 'B' %}
{% if seat == 3 or seat == 4 %}{% continue %}{% endif %}
{% endif %}
{% assign x = forloop.index0 | times: 54 | plus: 60 %}
<rect class="highlight" x="{{ x }}" y="{{ y }}" width="46" height="36" rx="7"/>
<text class="big" x="{{ x | plus: 23 }}" y="{{ y | plus: 19 }}">{{ seat }}</text>
{% endfor %}
{% endfor %}
{% endcapture %}
<symbol id="nol-load" viewBox="0 0 24 24">
<circle cx="12" cy="12" r="9" fill="none" stroke="var(--ui-nol)" stroke-width="3" stroke-dasharray="43 14" stroke-linecap="round"/>
</symbol>
{% capture nol_capacity %}
<text class="label big" x="17" y="26">동시 이용 한도 1만 명</text>
<text x="327" y="26">한 칸에 1천 명</text>
{% for n in (0..6) %}
<rect fill="var(--ink)" opacity=".74" x="{{ n | times: 37 | plus: 17 }}" y="52" width="33" height="38" rx="6"/>
{% endfor %}
<rect fill="var(--ui-district)" x="350" y="52" width="33" height="38" rx="6"/>
{% endcapture %}
</defs>
</svg>
<svg class="dg" width="100%" viewBox="0 0 400 308" role="img" aria-label="가상 공연 LUNAR LIVE의 2회 19시를 선택해 예매하기를 눌렀더니 내 대기 순번이 2,001번째로 표시됐다.">
<g class="product-art">
<rect class="line" x="0" y="0" width="400" height="308" rx="12"/>
<rect class="district" x="0" y="0" width="400" height="308" rx="14"/>
<rect class="surface" x="3" y="3" width="394" height="302" rx="12"/>
<g clip-path="url(#nol-poster)">
<image href="{{ stage }}" x="12" y="12" width="158" height="198" preserveAspectRatio="xMidYMid slice"/>
<rect class="navy" x="12" y="12" width="158" height="198" opacity=".43"/>
<text class="white" x="91" y="48"><tspan font-size="37" font-weight="900" textLength="132" lengthAdjust="spacingAndGlyphs">LUNAR</tspan></text>
<text class="white" x="91" y="91"><tspan font-size="24" font-weight="900" textLength="128">LIVE</tspan></text>
</g>
<text class="label big" x="186" y="29">회차 선택</text>
<text x="347" y="29">가상 예시</text>
<rect class="vacant" x="186" y="53" width="198" height="40" rx="8"/>
<circle class="line" cx="212" cy="73" r="9"/>
<text class="big" x="296" y="74">1회　15:00</text>
<rect class="highlight" x="186" y="101" width="198" height="40" rx="8"/>
<circle class="selected" cx="212" cy="121" r="12"/>
<text class="white big" x="212" y="122">✓</text>
<text class="big" x="296" y="122">2회　19:00</text>
<rect class="selected" x="186" y="160" width="198" height="50" rx="9"/>
<text class="white" x="285" y="186"><tspan font-size="21" font-weight="800">예매하기</tspan></text>
<use href="#nol-pointer" x="337" y="187" width="27" height="33"/>
<path class="lanes" stroke-dasharray="5 5" d="M12 229H388"/>
<use href="#nol-load" x="20" y="254" width="25" height="25"/>
<text class="label" x="56" y="252">예매를 누른 뒤</text>
<text class="label" x="56" y="279"><tspan font-size="19">내 대기 순번</tspan></text>
<text class="big" x="267" y="268"><tspan font-size="41" font-weight="900" letter-spacing="-1">2,001</tspan></text>
<text class="big" x="354" y="272"><tspan font-size="21">번째</tspan></text>
</g>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">예매 시작: 좌석표를 바로 열면 무슨 일이 생길까요?</h2>
<section class="slide">
<h3>예매창을 열 때마다 앱이 빈자리를 확인해요</h3>
<svg class="dg" viewBox="0 0 400 293" role="img" aria-label="가상 공연 LUNAR LIVE 2회 19시 좌석표다. 먼저 온 사람이 B열 3번을 가리키면 선택 가능하다고 뜬다.">
<g class="product-art">
<rect class="line" x="0" y="0" width="400" height="293" rx="12"/>
{{ nol_seats }}
<text class="big" x="332" y="32">먼저 온 사람</text>
<rect class="highlight ic" x="168" y="151" width="46" height="36" rx="7"/>
<text class="big" x="191" y="170">3</text>
<rect class="highlight" x="222" y="151" width="46" height="36" rx="7"/>
<text class="big" x="245" y="170">4</text>
<use href="#nol-pointer" x="201" y="174" width="24" height="29"/>
<rect class="surface" x="15" y="246" width="370" height="40" rx="8"/>
<text class="big" x="200" y="267">B열 3번 선택 가능</text>
</g>
</svg>
<ol class="steps">
<li>저는 2회 공연의 B열 3번을 노렸어요(예시).</li>
<li>앱이 예매를 맡은 컴퓨터(서버)에 빈자리 목록을 요청해요.</li>
<li>먼저 들어간 사람의 좌석표엔 B열 3번이 비어 있었어요.</li>
</ol>
</section>

<section class="slide">
<h3>조회가 몰리면 좌석표가 늦게 뜰 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 276" role="img" aria-label="서버가 좌석 조회를 1분에 2천 건까지 처리하는 예시다. 매분 1천 명씩 조회하면 좌석표가 열리지만 첫 1분에 3천 명이 몰리면 1천 건은 기다린다.">
<g class="product-art">
<rect class="line" x="0" y="0" width="400" height="276" rx="12"/>
<text class="big" x="200" y="21">서버가 1분에 2천 건 처리 (예시)</text>
<rect class="line" x="0" y="44" width="194" height="232" rx="12"/>
<rect class="line" x="206" y="44" width="194" height="232" rx="12"/>
<text class="label center big" x="100" y="62">매분 1천 명</text>
<text class="label center big" x="300" y="62">첫 1분에 3천 명</text>
{% for n in (0..2) %}
{% assign x = n | times: 57 | plus: 43 %}
<rect class="selected" x="{{ x | minus: 26 }}" y="159" width="52" height="30" rx="5"/>
<text class="white big" x="{{ x }}" y="175">1천</text>
{% assign y = n | times: 34 | plus: 91 %}
<rect class="{% if n == 0 %}navy{% else %}selected{% endif %}" x="217" y="{{ y }}" width="52" height="30" rx="5"/>
<text class="white big" x="243" y="{{ y | plus: 16 }}">1천</text>
<text x="{{ x }}" y="209">{{ forloop.index }}분째</text>
<text x="{{ x | plus: 200 }}" y="209">{{ forloop.index }}분째</text>
{% endfor %}
<text class="big" x="330" y="106">1천 건 대기</text>
<path class="seam" stroke-dasharray="4 4" d="M14 123H186M214 123H386"/>
<path class="lanes" d="M14 193H186M214 193H386"/>
<text class="big" x="100" y="249">✓ 좌석표 열림</text>
<use href="#nol-load" x="244" y="237" width="22" height="22"/>
<text class="big" x="310" y="249">로딩 중</text>
<path class="rule" d="M12 41H388M200 44V268"/>
</g>
</svg>
<ol class="steps">
<li>한 사람이 입장할 때 빈자리를 한 번 조회해요(예시).</li>
<li>매분 1천 건씩 오면 그 안에 다 처리할 수 있어요.</li>
<li>한꺼번에 3천 건이 오면 1천 건은 다음 분으로 밀려요.</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">대기열: 제 앞에 2천 명이 있으면 언제 들어갈까요?</h2>
<section class="slide">
<h3>기다리는 동안 앱은 제 순번만 확인해요</h3>
<svg class="dg" viewBox="0 0 400 190" role="img" aria-label="예시에서 내 앞에 2,000명이 있다. 대기 중에는 2,001번째라는 내 순번만 확인하고 입장한 뒤에 좌석을 조회한다.">
<g class="product-art">
<rect class="line" x="0" y="0" width="194" height="190" rx="12"/>
<rect class="line" x="206" y="0" width="194" height="190" rx="12"/>
<text class="label center big" x="100" y="24">대기 중</text>
<text class="label center big" x="300" y="24">입장 후</text>
<rect class="surface" x="12" y="48" width="176" height="85" rx="10"/>
<text class="big" x="100" y="78"><tspan font-size="27">2,001번째</tspan></text>
<text x="100" y="111">내 앞에 2,000명</text>
{% for n in (0..17) %}
<rect class="selected" x="{{ n | modulo: 6 | times: 26 | plus: 225 }}" y="{{ n | divided_by: 6 | times: 25 | plus: 56 }}" width="20" height="18" rx="4"/>
{% endfor %}
<use href="#nol-load" x="44" y="152" width="22" height="22"/>
<text class="big" x="113" y="164">순번 확인</text>
<text class="big" x="300" y="164">좌석 조회</text>
<path class="rule" d="M200 12V182"/>
</g>
</svg>
<ol class="steps">
<li>서버가 줄(대기열)에서 제 순번을 알려 줘요(예시).</li>
<li>제 차례가 와야 앱이 서버에 빈자리를 물어요.</li>
<li>사람들이 나눠 들어가면 좌석 조회도 덜 몰려요.</li>
</ol>
<p class="more"><a href="https://ticket.interpark.com/OtherSite/Ticket/Ticket_GoodsInfo.asp?Ca=01003&amp;GroupCode=26013510">NOL 티켓의 2026 ROUND in Korea 공연</a>은 계정당 순번이 하나였어요. PC로 다시 줄을 서면 휴대폰 대기가 끝났어요.</p>
</section>

<section class="slide">
<h3>예매창에는 3천 명이 더 들어갈 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="동시 이용 한도 1만 명에서 이용 중인 7천 명을 빼면 3천 명이 더 들어갈 수 있는 예시다. 한 칸은 1천 명이다.">
<g class="product-art">
<rect class="line" x="0" y="0" width="400" height="200" rx="12"/>
{{ nol_capacity }}
<rect class="district" x="276" y="52" width="33" height="38" rx="6"/>
<rect class="district" x="313" y="52" width="33" height="38" rx="6"/>
<text class="big" x="144" y="116">이용 중 7천 명</text>
<text class="big" x="330" y="116">여유 3천 명</text>
<rect class="surface" x="17" y="144" width="366" height="44" rx="8"/>
<text class="big" x="200" y="167"><tspan font-size="20">1만 명 − 7천 명 = 3천 명</tspan></text>
</g>
</svg>
<ol class="steps">
<li>예매창을 최대 1만 명이 함께 쓴다고 해 봐요(예시).</li>
<li>지금 7천 명이 좌석을 고르거나 결제 중이에요.</li>
<li>서버는 대기 중인 저를 이용자 수에 넣지 않아요.</li>
</ol>
<p class="more">입장 인원은 <a href="https://blog.cloudflare.com/waiting-room-random-queueing-and-custom-web-mobile-apps/">Cloudflare의 대기열 계산 예시</a>를 따랐어요. NOL 티켓의 실제 입장 기준은 확인되지 않았어요.</p>
</section>

<section class="slide">
<h3>이번 1분엔 제 앞의 2천 명만 들어가요</h3>
<svg class="dg" viewBox="0 0 400 262" role="img" aria-label="3천 명의 여유가 있어도 이번 1분에는 내 앞의 2천 명만 입장한다. 한 칸이 남아도 2,001번째인 나는 대기하는 예시다.">
<g class="product-art">
<rect class="line" x="0" y="0" width="400" height="262" rx="12"/>
{{ nol_capacity }}
<rect class="selected" x="276" y="52" width="33" height="38" rx="6"/>
<rect class="selected" x="313" y="52" width="33" height="38" rx="6"/>
<text class="white big" x="292" y="72">✓</text>
<text class="white big" x="329" y="72">✓</text>
<text class="big" x="144" y="116">기존 7천 명</text>
<text class="big" x="311" y="116">2천 명 입장</text>
<path class="rule" d="M17 141H383"/>
<text class="label big" x="17" y="168">입장 전 여유 3천 명</text>
<text class="big" x="295" y="168">분당 한도 2천 명</text>
<rect class="highlight" x="17" y="198" width="366" height="48" rx="8"/>
<text class="big" x="200" y="223">내 앞 0명 · 나는 아직 입장 대기</text>
</g>
</svg>
<ol class="steps">
<li>3천 명이 한 번씩 조회하면 1분 안에 못 끝내요.</li>
<li>그래서 서버는 1분에 2천 명까지만 들여보내요(예시).</li>
<li>앞사람들이 한도를 다 채워 저는 맨 앞에서 기다려요.</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">내 차례: 제가 들어갈 때도 B열 3번이 비어 있을까요?</h2>
<section class="slide">
<h3>다음 1분엔 제가 맨 먼저 들어가요</h3>
<svg class="dg" viewBox="0 0 400 262" role="img" aria-label="아무도 나가지 않으면 다음 1분에는 기존 7천 명과 새로 들어온 2천 명이 이용 중이다. 1천 명만 더 들어갈 수 있어 나부터 입장하는 예시다.">
<g class="product-art">
<rect class="line" x="0" y="0" width="400" height="262" rx="12"/>
{{ nol_capacity }}
<rect class="ink" opacity=".74" x="276" y="52" width="33" height="38" rx="6"/>
<rect class="ink" opacity=".74" x="313" y="52" width="33" height="38" rx="6"/>
<text class="big" x="150" y="116">7천 명 + 2천 명 = 9천 명</text>
<text class="big" x="337" y="116">여유 1천 명</text>
<path class="rule" d="M17 141H383"/>
<text class="label big" x="17" y="168">다음 1분 · 퇴장 0명</text>
<text class="big" x="295" y="168">분당 한도 2천 명</text>
<rect class="selected" x="17" y="198" width="366" height="48" rx="8"/>
<text class="white big" x="200" y="223">나부터 최대 1천 명 입장</text>
</g>
</svg>
<ol class="steps">
<li>아무도 안 나가서 9천 명이 이용 중이에요(예시).</li>
<li>다시 2천 명을 받으면 1만 1천 명이 돼요.</li>
<li>분당 한도는 2천 명이지만 1천 명만 더 들어가요.</li>
</ol>
</section>

<section class="slide">
<h3>대기 순번은 예매창에 들어갈 차례예요</h3>
<svg class="dg" viewBox="0 0 400 293" role="img" aria-label="가상 공연 LUNAR LIVE 2회 19시에 내가 입장했을 때는 B열 3번이 이미 팔려서 옆자리인 4번을 선택했다.">
<g class="product-art">
<rect class="line" x="0" y="0" width="400" height="293" rx="12"/>
{{ nol_seats }}
<text class="big" x="332" y="32">내 좌석표</text>
<rect class="district" x="168" y="151" width="46" height="36" rx="7"/>
<text class="big" x="191" y="170"><tspan font-size="22">×</tspan></text>
<rect class="selected" x="222" y="151" width="46" height="36" rx="7"/>
<text class="white big" x="245" y="170"><tspan font-size="23">✓</tspan></text>
<use href="#nol-pointer" x="255" y="174" width="24" height="29"/>
<rect class="surface" x="15" y="246" width="212" height="40" rx="8"/>
<text class="big" x="121" y="267">B열 3번 빈자리 → 팔림</text>
<rect class="selected" x="233" y="246" width="152" height="40" rx="8"/>
<text class="big white" x="309" y="267">B열 4번 선택</text>
</g>
</svg>
<ol class="steps">
<li>순번을 받아도 원하는 자리를 맡아 주진 않아요.</li>
<li>제가 기다리는 사이 앞사람이 B열 3번을 샀어요(예시).</li>
<li>저는 옆에 남아 있던 B열 4번을 골랐어요.</li>
</ol>
</section>
</div>
</div>
</div>
