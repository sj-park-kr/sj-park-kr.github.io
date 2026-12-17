---
layout: post
title: "드롭박스는 사본을 여러 벌 두지 않고 어떻게 안 잃을까? 퍼즐 보관소로 이해하는 이레이저 코딩"
description: "드롭박스(Dropbox)는 사본 여러 벌 없이 어떻게 파일을 안 잃을까? 이레이저 코딩(erasure coding) 원리, 복제에서 계산 통(패리티)으로 바꾸는 이유, Reed-Solomon과 LRC의 차이, 복구와 조심할 점을 그림으로 설명합니다."
date: 2026-12-16 08:50:00 +0900
series: dropbox
episode: 5
summary: "조각 보관소는 새 조각을 사본 여러 벌로 두었다가 나중에 계산 통(이레이저 코딩)으로 바꿔, 자리를 덜 쓰면서도 고장 난 조각을 되살려요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 퍼즐 보관소 미니어처는 직접 그림 -->
<linearGradient id="dp-blue" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-gold" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-sea" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-steel" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-sky" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-box" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-new" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-bad" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-kafka" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-me" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<symbol id="dp-puzzle" viewBox="0 0 24 24"><g transform="translate(0 1.6)"><path class="dp-wood" d="M4 6Q2 6 2 8v3c6-3 6 7 0 4v4q0 2 2 2h5c-3-6 7-6 4 0h4q2 0 2-2v-4c6 3 6-7 0-4V8q0-2-2-2h-4c3-6-7-6-4 0Z"/></g><path class="dp-gold" d="M4 6Q2 6 2 8v3c6-3 6 7 0 4v4q0 2 2 2h5c-3-6 7-6 4 0h4q2 0 2-2v-4c6 3 6-7 0-4V8q0-2-2-2h-4c3-6-7-6-4 0Z"/><path class="dp-shine" d="M3 9V8q0-1 2-1h4v1H5q-1 0-1 1Z"/></symbol>
<symbol id="dp-hard-drive" viewBox="0 0 24 24"><rect class="dp-deep" x="1" y="11" width="22" height="10" rx="3"/><path class="dp-steel" d="M1 14l3-9q.5-2 3-2h10q2.5 0 3 2l3 9Z"/><rect class="dp-blue" x="1" y="12" width="22" height="8" rx="3"/><rect class="dp-deep" x="4" y="15" width="10" height="2" rx="1"/><circle class="dp-mint" cx="19" cy="16" r="1.5"/></symbol>
<symbol id="dp-server" viewBox="0 0 24 24"><rect class="dp-deep" x="2" y="4" width="20" height="18" rx="3"/><rect class="dp-blue" x="2" y="2" width="20" height="8" rx="2"/><rect class="dp-deep" x="5" y="5" width="8" height="2" rx="2"/><circle class="dp-mint" cx="18" cy="6" r="1.5"/><rect class="dp-blue" x="2" y="12" width="20" height="8" rx="2"/><rect class="dp-deep" x="5" y="15" width="8" height="2" rx="2"/><circle class="dp-mint" cx="18" cy="16" r="1.5"/></symbol>
<symbol id="dp-warehouse" viewBox="0 0 24 24"><rect class="dp-wood" x="2" y="9" width="20" height="14" rx="2"/><rect class="dp-gold" x="2" y="7" width="20" height="14" rx="2"/><rect class="dp-deep" x="5" y="10" width="14" height="12" rx="1"/><rect class="dp-blue" x="6" y="15" width="6" height="7" rx="1"/><rect class="dp-mint" x="13" y="15" width="5" height="7" rx="1"/><rect class="dp-gold" x="9" y="11" width="6" height="4" rx="1"/><path class="dp-sea" d="M0 8 12 1l12 7v3L12 5 0 11Z"/><path class="dp-mint" d="M0 8 12 1l12 7v1L12 3 0 9Z"/></symbol>
<symbol id="dp-calculator" viewBox="0 0 24 24"><rect class="dp-deep" x="3" y="2" width="18" height="21" rx="2"/><rect class="dp-blue" x="3" y="1" width="18" height="20" rx="2"/><rect class="dp-paper" x="5" y="3" width="14" height="5" rx="1"/><rect class="dp-deep" x="5" y="10" width="3" height="3" rx="1"/><rect class="dp-deep" x="5" y="15" width="3" height="3" rx="1"/><rect class="dp-deep" x="10" y="10" width="3" height="3" rx="1"/><rect class="dp-deep" x="10" y="15" width="3" height="3" rx="1"/><rect class="dp-gold" x="15" y="10" width="3" height="3" rx="1"/><rect class="dp-gold" x="15" y="15" width="3" height="3" rx="1"/></symbol>
<symbol id="dp-clock-3" viewBox="0 0 24 24"><circle class="dp-deep" cx="12" cy="13" r="11"/><circle class="dp-gold" cx="12" cy="11.5" r="11"/><circle class="dp-paper" cx="12" cy="11.5" r="8.5"/><path class="dp-deep" d="M11 5h2v6h5v2h-7Z"/></symbol>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></symbol>
<symbol id="i-search-check" viewBox="0 0 24 24"><path d="m8 11 2 2 4-4"/><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 사본은 자리를 많이 써요</h2>

<section class="slide">
<h3>사본 4벌씩 두 지역에 두면 8벌이에요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="서부 보관소의 컴퓨터 네 대와 중부 보관소의 컴퓨터 네 대가 4MB인 조각 2를 똑같이 하나씩 담아 지역마다 16MB, 모두 32MB를 쓰는 그림. 크기는 압축을 뺀 설명용 예시다">
<rect class="line" x="6" y="6" width="188" height="258" rx="12"/>
<text class="label center" x="100" y="30">서부 보관소</text>
<circle class="kafka" cx="54" cy="82" r="26"/>
<use class="dp-toy" href="#dp-hard-drive" x="32.5" y="60.5" width="43" height="43"/>
<text class="chip" x="54" y="124">컴퓨터 1</text>
<circle class="kafka" cx="146" cy="82" r="26"/>
<use class="dp-toy" href="#dp-hard-drive" x="124.5" y="60.5" width="43" height="43"/>
<text class="chip" x="146" y="124">컴퓨터 2</text>
<circle class="kafka" cx="54" cy="168" r="26"/>
<use class="dp-toy" href="#dp-hard-drive" x="32.5" y="146.5" width="43" height="43"/>
<text class="chip" x="54" y="210">컴퓨터 3</text>
<circle class="kafka" cx="146" cy="168" r="26"/>
<use class="dp-toy" href="#dp-hard-drive" x="124.5" y="146.5" width="43" height="43"/>
<text class="chip" x="146" y="210">컴퓨터 4</text>
<text class="chip" x="100" y="244">4MB × 4 = 16MB</text>
<rect class="line" x="206" y="6" width="188" height="258" rx="12"/>
<text class="label center" x="300" y="30">중부 보관소</text>
<circle class="kafka" cx="254" cy="82" r="26"/>
<use class="dp-toy" href="#dp-hard-drive" x="232.5" y="60.5" width="43" height="43"/>
<text class="chip" x="254" y="124">컴퓨터 1</text>
<circle class="kafka" cx="346" cy="82" r="26"/>
<use class="dp-toy" href="#dp-hard-drive" x="324.5" y="60.5" width="43" height="43"/>
<text class="chip" x="346" y="124">컴퓨터 2</text>
<circle class="kafka" cx="254" cy="168" r="26"/>
<use class="dp-toy" href="#dp-hard-drive" x="232.5" y="146.5" width="43" height="43"/>
<text class="chip" x="254" y="210">컴퓨터 3</text>
<circle class="kafka" cx="346" cy="168" r="26"/>
<use class="dp-toy" href="#dp-hard-drive" x="324.5" y="146.5" width="43" height="43"/>
<text class="chip" x="346" y="210">컴퓨터 4</text>
<text class="chip" x="300" y="244">4MB × 4 = 16MB</text>
<path class="rule" d="M200,12 L200,262"/>
</svg>
<ol class="steps">
<li>보관소는 여러 컴퓨터에 똑같이 적어요</li>
<li>4MB 조각(블록) 하나가 32MB를 써요 (예시)</li>
<li>12MB 파일(퍼즐 그림)이면 96MB예요 (예시)</li>
</ol>
<p class="more">조각 보관소(Magic Pocket)는 Dropbox가 만든 저장 시스템이에요 · 조각 자르기는 <a href="{{ '/2026/12/16/dropbox-blocks/' | relative_url }}">1편</a> · 지역 복제는 <a href="{{ '/2026/12/16/dropbox-zones/' | relative_url }}">4편</a> · 실제 조각은 압축해 둬요 · 참고: <a href="https://www.infoq.com/articles/dropbox-magic-pocket-exabyte-storage">Dropbox 발표 정리 (2023)</a></p>
</section>

<section class="slide">
<h3>사본이 두 벌이면 두 대만 멈춰도 못 읽어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="왼쪽 카드는 사본 4벌을 가진 컴퓨터 중 3대가 고장 나도 1대가 남고 오른쪽 카드는 사본 2벌을 가진 컴퓨터 2대가 모두 고장 나 남은 사본이 없는 그림">
<rect class="line" x="6" y="6" width="188" height="258" rx="12"/>
<rect class="line" x="206" y="6" width="188" height="258" rx="12"/>
<text class="label center" x="100" y="30">사본 4벌</text>
<text class="label center" x="300" y="30">사본 2벌</text>
<circle class="bad" cx="54" cy="82" r="26"/>
<use class="ic" href="#i-x" x="38" y="66" width="32" height="32"/>
<text class="alert" x="54" y="124">고장</text>
<circle class="bad" cx="146" cy="82" r="26"/>
<use class="ic" href="#i-x" x="130" y="66" width="32" height="32"/>
<text class="alert" x="146" y="124">고장</text>
<circle class="bad" cx="54" cy="168" r="26"/>
<use class="ic" href="#i-x" x="38" y="152" width="32" height="32"/>
<text class="alert" x="54" y="210">고장</text>
<circle class="bad" cx="254" cy="82" r="26"/>
<use class="ic" href="#i-x" x="238" y="66" width="32" height="32"/>
<text class="alert" x="254" y="124">고장</text>
<circle class="bad" cx="346" cy="82" r="26"/>
<use class="ic" href="#i-x" x="330" y="66" width="32" height="32"/>
<text class="alert" x="346" y="124">고장</text>
<circle class="kafka" cx="146" cy="168" r="26"/>
<use class="dp-toy" href="#dp-hard-drive" x="124.5" y="146.5" width="43" height="43"/>
<text class="chip" x="146" y="210">멀쩡</text>
<text class="chip" x="100" y="244">1벌이 남아요</text>
<text class="alert" x="300" y="244">남은 사본이 없어요</text>
<path class="rule" d="M200,12 L200,262"/>
</svg>
<ol class="steps">
<li>4벌은 3대가 고장 나도 하나가 남아요</li>
<li>2벌은 2대가 고장 나면 남는 게 없어요</li>
<li>자리를 아끼며 고장도 견딜 방법이 필요해요</li>
</ol>
<p class="more">한 지역 안의 사본만 본 이야기예요</p>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>조각 보관소(Magic Pocket)는 Dropbox가 직접 만든 저장 시스템이에요. 2013년 여름에 본격적으로 개발을 시작했어요. 그전에는 파일 내용을 Amazon S3에 보관했어요.</p>
<p>성능을 자기 서비스에 맞춰 높이고 비용도 낮추려고 만들었어요. 2015년 10월에는 사용자 데이터의 90%를 직접 만든 보관소에서 내주게 됐어요.</p>
<p>참고: <a href="https://dropbox.tech/infrastructure/magic-pocket-infrastructure">Dropbox: Scaling to exabytes and beyond (2016)</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">계산 통: 잃어버린 값을 어떻게 알아낼까요?</h2>

<section class="slide">
<h3>파일 조각도 0과 1로 이루어져 있어요</h3>
<svg class="dg" viewBox="0 0 400 234" role="img" aria-label="여행.mov의 조각 2를 통 1에 넣은 예시다. 네 통에서 같은 위치의 네 자리를 보면 0101, 0110, 1000, 0001이다. 각각 숫자 5, 6, 8, 1을 뜻한다.">
<rect class="line" x="6" y="6" width="388" height="222" rx="12"/>
<use class="dp-toy" href="#dp-puzzle" x="35" y="14" width="30" height="30"/>
<text class="chip" x="216" y="30">여행.mov · 조각 2(c91e)의 내용</text>
<text class="big" x="200" y="60">… 1011　0101　1100 …</text>
<text class="small" x="200" y="93">통마다 같은 위치의 네 자리</text>
<text class="chip" x="65" y="119">통 1</text>
<rect class="kafka" x="31" y="136" width="68" height="36" rx="6"/>
<text class="big" x="65" y="154">0101</text>
<text class="big" x="65" y="201">5</text>
<text class="chip" x="155" y="119">통 2</text>
<rect class="kafka" x="121" y="136" width="68" height="36" rx="6"/>
<text class="big" x="155" y="154">0110</text>
<text class="big" x="155" y="201">6</text>
<text class="chip" x="245" y="119">통 3</text>
<rect class="kafka" x="211" y="136" width="68" height="36" rx="6"/>
<text class="big" x="245" y="154">1000</text>
<text class="big" x="245" y="201">8</text>
<text class="chip" x="335" y="119">통 4</text>
<rect class="kafka" x="301" y="136" width="68" height="36" rx="6"/>
<text class="big" x="335" y="154">0001</text>
<text class="big" x="335" y="201">1</text>
</svg>
<ol class="steps">
<li>2편과 달리 조각 2를 통 1에 넣어 볼게요 (예시)</li>
<li>보관소는 각 통에서 같은 위치를 읽어요</li>
<li>0과 1을 묶어 읽으면 0101은 숫자 5예요</li>
</ol>
<p class="more">조각을 통에 담는 방법은 <a href="{{ '/2026/12/16/dropbox-metadata/' | relative_url }}">2편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>같은 위치끼리 계산해 한 통에 적어요</h3>
<svg class="dg" viewBox="0 0 400 256" role="img" aria-label="컴퓨터 1부터 4까지에 통 1부터 통 4까지 하나씩 있고 값은 5, 6, 8, 1이다. 통 1에는 여행.mov 조각 7f3a, c91e, 04bd와 다른 파일의 조각 a90b가 있다. 컴퓨터 5에는 네 값을 더한 20을 적은 계산 통이 있다. 값은 설명용 예시다">
<rect class="line dash" x="8" y="8" width="72" height="176" rx="10"/>
<text class="small" x="44" y="24">컴퓨터 1</text>
<rect class="box" x="14" y="36" width="60" height="106" rx="6"/>
<text class="chip" x="44" y="52">통 1</text>
<rect class="kafka" x="20" y="63" width="48" height="18" rx="4"/>
<text class="small" x="44" y="72">7f3a</text>
<rect class="kafka" x="20" y="82" width="48" height="18" rx="4"/>
<text class="small" x="44" y="91">c91e</text>
<rect class="kafka" x="20" y="101" width="48" height="18" rx="4"/>
<text class="small" x="44" y="110">04bd</text>
<text class="small" x="44" y="129">a90b</text>
<text class="big" x="44" y="164">5</text>
<rect class="line dash" x="86" y="8" width="72" height="176" rx="10"/>
<text class="small" x="122" y="24">컴퓨터 2</text>
<rect class="box" x="92" y="36" width="60" height="106" rx="6"/>
<text class="chip" x="122" y="52">통 2</text>
<text class="small" x="122" y="72">02fa</text>
<text class="small" x="122" y="91">c6b8</text>
<text class="small" x="122" y="110">51cd</text>
<text class="small" x="122" y="129">e274</text>
<text class="big" x="122" y="164">6</text>
<rect class="line dash" x="164" y="8" width="72" height="176" rx="10"/>
<text class="small" x="200" y="24">컴퓨터 3</text>
<rect class="box" x="170" y="36" width="60" height="106" rx="6"/>
<text class="chip" x="200" y="52">통 3</text>
<text class="small" x="200" y="72">4d77</text>
<text class="small" x="200" y="91">9e13</text>
<text class="small" x="200" y="110">b308</text>
<text class="small" x="200" y="129">6ac1</text>
<text class="big" x="200" y="164">8</text>
<rect class="line dash" x="242" y="8" width="72" height="176" rx="10"/>
<text class="small" x="278" y="24">컴퓨터 4</text>
<rect class="box" x="248" y="36" width="60" height="106" rx="6"/>
<text class="chip" x="278" y="52">통 4</text>
<text class="small" x="278" y="72">1f08</text>
<text class="small" x="278" y="91">8b2d</text>
<text class="small" x="278" y="110">ad54</text>
<text class="small" x="278" y="129">3c90</text>
<text class="big" x="278" y="164">1</text>
<rect class="line dash" x="320" y="8" width="72" height="176" rx="10"/>
<text class="small" x="356" y="24">컴퓨터 5</text>
<rect class="new" x="326" y="36" width="60" height="106" rx="6"/>
<text class="chip" x="356" y="52">계산 통</text>
<use class="dp-toy" href="#dp-calculator" x="341" y="81" width="30" height="30"/>
<text class="big" x="356" y="164">20</text>
<text class="big" x="200" y="208">5 + 6 + 8 + 1 = 20</text>
<text class="small" x="200" y="238">한 위치의 계산을 덧셈으로 풀어 본 예시</text>
</svg>
<ol class="steps">
<li>네 값을 더해 계산 통(패리티)에 적어요 (예시)</li>
<li>다음 위치도 같은 식으로 계산해 채워요</li>
<li>이렇게 복구할 값을 남기는 게 이레이저 코딩이에요</li>
</ol>
<p class="more">이레이저 코딩(erasure coding)은 지워진(erasure) 것을 계산으로 되살려요 · 계산 통(패리티, parity)은 통 하나와 크기가 같아요 · 통은 <a href="{{ '/2026/12/16/dropbox-metadata/' | relative_url }}">2편</a>의 1GB 통이에요. 4MB 조각은 하나씩 옮기고 계산하기엔 너무 작아 모아요(2016) · 노란 이름표가 여행.mov 조각(7f3a·c91e·04bd)이에요 · 참고: <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket (2016)</a></p>
</section>

<section class="slide">
<h3>하나를 잃으면 합에서 나머지를 빼요</h3>
<svg class="dg" viewBox="0 0 400 268" role="img" aria-label="통 1이 있는 컴퓨터 1이 고장 났다. 조각 보관소가 남은 통 2의 6, 통 3의 8, 통 4의 1과 계산 통의 20을 읽어 20에서 6, 8, 1을 빼면 통 1의 값 5가 다시 나온다. 값은 설명용 예시다">
<defs><marker id="ec1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line dash" x="8" y="8" width="72" height="136" rx="10"/>
<text class="small" x="44" y="24">컴퓨터 1</text>
<rect class="bad" x="14" y="36" width="60" height="62" rx="6"/>
<text class="chip" x="44" y="54">통 1</text>
<use class="ic" href="#i-x" x="31" y="67" width="26" height="26"/>
<text class="alert" x="44" y="130">?</text>
<text class="small" x="44" y="111">c91e</text>
<rect class="line dash" x="86" y="8" width="72" height="136" rx="10"/>
<text class="small" x="122" y="24">컴퓨터 2</text>
<rect class="kafka" x="92" y="36" width="60" height="62" rx="6"/>
<text class="chip" x="122" y="54">통 2</text>
<use class="dp-toy" href="#dp-puzzle" x="109" y="67" width="26" height="26"/>
<text class="big" x="122" y="130">6</text>
<rect class="line dash" x="164" y="8" width="72" height="136" rx="10"/>
<text class="small" x="200" y="24">컴퓨터 3</text>
<rect class="kafka" x="170" y="36" width="60" height="62" rx="6"/>
<text class="chip" x="200" y="54">통 3</text>
<use class="dp-toy" href="#dp-puzzle" x="187" y="67" width="26" height="26"/>
<text class="big" x="200" y="130">8</text>
<rect class="line dash" x="242" y="8" width="72" height="136" rx="10"/>
<text class="small" x="278" y="24">컴퓨터 4</text>
<rect class="kafka" x="248" y="36" width="60" height="62" rx="6"/>
<text class="chip" x="278" y="54">통 4</text>
<use class="dp-toy" href="#dp-puzzle" x="265" y="67" width="26" height="26"/>
<text class="big" x="278" y="130">1</text>
<rect class="line dash" x="320" y="8" width="72" height="136" rx="10"/>
<text class="small" x="356" y="24">컴퓨터 5</text>
<rect class="new" x="326" y="36" width="60" height="62" rx="6"/>
<text class="chip" x="356" y="54">계산 통</text>
<use class="dp-toy" href="#dp-calculator" x="343" y="67" width="26" height="26"/>
<text class="big" x="356" y="130">20</text>
<path class="line" d="M122,148 L122,192" marker-end="url(#ec1)"/>
<path class="line" d="M200,148 L168,192" marker-end="url(#ec1)"/>
<path class="line" d="M278,148 L214,192" marker-end="url(#ec1)"/>
<path class="line" d="M356,148 L262,192" marker-end="url(#ec1)"/>
<rect class="new" x="86" y="196" width="190" height="34" rx="8"/>
<text class="big" x="181" y="213">통 1 = 5</text>
<text class="small" x="338" y="213">보관소가 읽어요</text>
<text class="chip" x="200" y="252">20 − 6 − 8 − 1 = 5</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M122,148 L122,192"/></circle>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M200,148 L168,192"/></circle>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M278,148 L214,192"/></circle>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M356,148 L262,192"/></circle>
</svg>
<ol class="steps">
<li>보관소가 합 20에서 6과 8과 1을 빼요 (예시)</li>
<li>다른 자리도 이렇게 찾으면 조각 2가 돌아와요</li>
<li>계산 통을 잃으면 네 값을 다시 더해요</li>
</ol>
</section>

<section class="slide">
<h3>두 통을 잃으면 합만으로는 부족해요</h3>
<svg class="dg" viewBox="0 0 400 194" role="img" aria-label="통 1과 2를 잃었을 때 전체 합 20에서 8과 1을 빼면 11이다. 5와 6도 4와 7도 합이 11인 예시다.">
<rect class="line" x="6" y="6" width="388" height="182" rx="12"/>
<use class="dp-toy" href="#dp-calculator" x="18" y="18" width="24" height="24"/><text class="label center" x="200" y="30">통 1과 통 2의 합</text>
<text class="big" x="200" y="62">20 − 8 − 1 = 11</text>
<rect class="box" x="22" y="90" width="166" height="72" rx="8"/>
<text class="chip" x="105" y="110">통 1이 5라면</text>
<text class="big" x="105" y="140">5 + 6 = 11</text>
<rect class="box" x="212" y="90" width="166" height="72" rx="8"/>
<text class="chip" x="295" y="110">통 1이 4라면</text>
<text class="big" x="295" y="140">4 + 7 = 11</text>
</svg>
<ol class="steps">
<li>5와 6도 4와 7도 합은 11이에요 (예시)</li>
<li>같은 합을 두 번 적어도 둘을 구별할 수 없어요</li>
<li>그래서 다른 식으로 계산한 값도 미리 적어 둬요</li>
</ol>
</section>

<section class="slide">
<h3>두 식을 빼면 잃어버린 값이 나와요</h3>
<svg class="dg" viewBox="0 0 400 310" role="img" aria-label="통 1과 통 2를 잃어 값을 각각 ‘가’와 ‘나’로 둔다. 계산 통 A는 네 값을 그냥 더한 20이라 ‘가’ 더하기 ‘나’는 11이다. 계산 통 B는 네 값을 1배, 2배, 3배, 4배 해서 더한 45라 ‘가’ 더하기 ‘나’의 2배는 17이다. 아래 식에서 위 식을 빼면 ‘나’는 6이고 ‘가’는 5다. 값은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="298" rx="12"/>
<rect class="bad" x="20" y="18" width="60" height="58" rx="6"/>
<text class="chip" x="50" y="36">통 1</text>
<use class="ic" href="#i-x" x="38" y="46" width="24" height="24"/>
<text class="alert" x="50" y="96">가</text>
<rect class="bad" x="120" y="18" width="60" height="58" rx="6"/>
<text class="chip" x="150" y="36">통 2</text>
<use class="ic" href="#i-x" x="138" y="46" width="24" height="24"/>
<text class="alert" x="150" y="96">나</text>
<rect class="kafka" x="220" y="18" width="60" height="58" rx="6"/>
<text class="chip" x="250" y="36">통 3</text>
<use class="dp-toy" href="#dp-puzzle" x="238" y="46" width="24" height="24"/>
<text class="big" x="250" y="96">8</text>
<rect class="kafka" x="320" y="18" width="60" height="58" rx="6"/>
<text class="chip" x="350" y="36">통 4</text>
<use class="dp-toy" href="#dp-puzzle" x="338" y="46" width="24" height="24"/>
<text class="big" x="350" y="96">1</text>
<rect class="new" x="16" y="114" width="368" height="56" rx="8"/>
<text class="chip" x="200" y="130">계산 통 A: 그냥 더해 20</text>
<text class="big" x="200" y="153">가 + 나 = 20 − 8 − 1 = 11</text>
<rect class="new" x="16" y="178" width="368" height="56" rx="8"/>
<text class="chip" x="200" y="194">계산 통 B: 1·2·3·4배로 더해 45</text>
<text class="big" x="200" y="217">가 + 2×나 = 45 − 24 − 4 = 17</text>
<text class="small" x="200" y="256">아래 식에서 위 식을 빼요</text>
<text class="big" x="200" y="282">나 = 17 − 11 = 6 · 가 = 11 − 6 = 5</text>
</svg>
<ol class="steps">
<li>통 1의 값은 ‘가’, 통 2의 값은 ‘나’예요</li>
<li>위 식에는 ‘나’가 한 번, 아래 식에는 두 번 들어가요</li>
<li>두 식의 차이 17 − 11이 ‘나’예요 (예시)</li>
</ol>
<p class="more">실제로는 값이 커지지 않는 특별한 계산을 써요 · 참고: <a href="https://www.allthingsdistributed.com/2023/07/building-and-operating-a-pretty-big-storage-system.html">Amazon S3 설명 (2023)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">보관소: 처음엔 사본이고 나중엔 계산 통</h2>

<section class="slide">
<h3>갓 올린 조각은 사본 4벌로 시작해요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="접수 서버가 새로 올라온 조각 2를 서부 보관소에 맡기고 컴퓨터 1부터 4까지 네 대가 똑같이 적는 그림">
<defs><marker id="ec2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="278" rx="12"/>
<rect class="line dash" x="156" y="14" width="230" height="262" rx="10"/>
<text class="label center" x="330" y="30">서부 보관소</text>
<rect class="box" x="24" y="120" width="60" height="60" rx="15"/><use class="dp-toy" href="#dp-server" x="29.5" y="125.5" width="49" height="49"/>
<text class="chip" x="54" y="196">접수 서버</text>
<text class="chip" x="54" y="104">새 조각 2</text>
<path class="line" d="M84,135 L232,64" marker-end="url(#ec2)"/>
<circle class="kafka" cx="258" cy="64" r="24"/>
<use class="dp-toy" href="#dp-hard-drive" x="238.5" y="44.5" width="39" height="39"/>
<text class="chip" x="330" y="64">컴퓨터 1</text>
<path class="line" d="M84,145 L232,122" marker-end="url(#ec2)"/>
<circle class="kafka" cx="258" cy="122" r="24"/>
<use class="dp-toy" href="#dp-hard-drive" x="238.5" y="102.5" width="39" height="39"/>
<text class="chip" x="330" y="122">컴퓨터 2</text>
<path class="line" d="M84,155 L232,180" marker-end="url(#ec2)"/>
<circle class="kafka" cx="258" cy="180" r="24"/>
<use class="dp-toy" href="#dp-hard-drive" x="238.5" y="160.5" width="39" height="39"/>
<text class="chip" x="330" y="180">컴퓨터 3</text>
<path class="line" d="M84,165 L232,238" marker-end="url(#ec2)"/>
<circle class="kafka" cx="258" cy="238" r="24"/>
<use class="dp-toy" href="#dp-hard-drive" x="238.5" y="218.5" width="39" height="39"/>
<text class="chip" x="330" y="238">컴퓨터 4</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M84,135 L232,64"/></circle>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M84,145 L232,122"/></circle>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M84,155 L232,180"/></circle>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M84,165 L232,238"/></circle>
</svg>
<ol class="steps">
<li>네 대가 모두 적어야 저장에 성공해요</li>
<li>읽을 때는 한 대에서 바로 받아요</li>
<li>한 대가 고장 나면 옆 사본을 읽어요</li>
</ol>
<p class="more">그림은 서버에서 컴퓨터로 가는 길을 줄여 그렸어요 · 참고: <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket (2016)</a> · <a href="https://www.infoq.com/articles/dropbox-magic-pocket-exabyte-storage">Dropbox 발표 정리 (2023)</a></p>
</section>

<section class="slide">
<h3>채우는 중인 통은 사본으로 지켜요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="위 카드는 조각이 올 때마다 채우는 중인 통 1의 값이 2, 3, 5로 바뀌어 계산 통도 17, 18, 20으로 계속 고쳐야 하는 그림이다. 아래 카드는 다 찬 통 1의 값이 5로 더는 안 바뀌어 계산 통 20을 한 번만 만든다. 값은 설명용 예시다">
<defs><marker id="ec3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="154" rx="12"/>
<rect class="line" x="6" y="168" width="388" height="116" rx="12"/>
<use class="dp-toy" href="#dp-hard-drive" x="18" y="16" width="24" height="24"/><text class="label center" x="200" y="28">채우는 중인 통</text>
<rect class="box" x="18" y="44" width="88" height="30" rx="6"/><rect class="dp-steel" x="17" y="42" width="90" height="5" rx="2"/>
<text class="chip" x="62" y="59">통 1 = 2</text>
<rect class="new" x="18" y="84" width="88" height="30" rx="6"/><rect class="dp-steel" x="17" y="82" width="90" height="5" rx="2"/>
<text class="chip" x="62" y="99">계산 통 17</text>
<rect class="box" x="156" y="44" width="88" height="30" rx="6"/><rect class="dp-steel" x="155" y="42" width="90" height="5" rx="2"/>
<text class="chip" x="200" y="59">통 1 = 3</text>
<rect class="new" x="156" y="84" width="88" height="30" rx="6"/><rect class="dp-steel" x="155" y="82" width="90" height="5" rx="2"/>
<text class="chip" x="200" y="99">계산 통 18</text>
<rect class="box" x="294" y="44" width="88" height="30" rx="6"/><rect class="dp-steel" x="293" y="42" width="90" height="5" rx="2"/>
<text class="chip" x="338" y="59">통 1 = 5</text>
<rect class="new" x="294" y="84" width="88" height="30" rx="6"/><rect class="dp-steel" x="293" y="82" width="90" height="5" rx="2"/>
<text class="chip" x="338" y="99">계산 통 20</text>
<path class="line" d="M110,59 L150,59" marker-end="url(#ec3)"/>
<path class="line" d="M248,59 L288,59" marker-end="url(#ec3)"/>
<text class="alert" x="200" y="140">조각이 올 때마다 계산 통도 고쳐요</text>
<use class="dp-toy" href="#dp-hard-drive" x="18" y="178" width="24" height="24"/><text class="label center" x="200" y="190">다 찬 통</text>
<rect class="box" x="96" y="206" width="88" height="30" rx="6"/><rect class="dp-steel" x="95" y="204" width="90" height="5" rx="2"/>
<text class="chip" x="140" y="221">통 1 = 5</text>
<rect class="new" x="216" y="206" width="88" height="30" rx="6"/><rect class="dp-steel" x="215" y="204" width="90" height="5" rx="2"/>
<text class="chip" x="260" y="221">계산 통 20</text>
<text class="big" x="200" y="262">한 번만 계산해요</text>
<path class="rule" d="M12,164 L388,164"/>
</svg>
<ol class="steps">
<li>통이 바뀌면 계산 통도 다시 만들어야 해요</li>
<li>사본은 새 조각을 그냥 더 적으면 돼요</li>
<li>갓 올린 파일은 자주 읽혀 사본이 편해요</li>
</ol>
<p class="more">읽기의 40% 이상이 올린 지 하루 안 된 데이터였어요(2019) · 공개 자료에 있는 것은 거의 찬 통을 닫고 계산 통으로 바꾼다는 순서예요. 값이 바뀌는 그림은 그 까닭을 원리로 풀어 본 거예요 · 참고: <a href="https://dropbox.tech/infrastructure/how-we-optimized-magic-pocket-for-cold-storage">Dropbox: 콜드(뜸하게 읽는) 저장소 (2019)</a> · <a href="https://www.infoq.com/articles/dropbox-magic-pocket-exabyte-storage">Dropbox 발표 정리 (2023)</a></p>
</section>

<section class="slide">
<h3>다 찬 통은 사본 대신 계산 통을 둬요</h3>
<svg class="dg" viewBox="0 0 400 266" role="img" aria-label="위 카드는 채우는 중인 통 1부터 통 4까지를 4벌씩 두어 16벌, 원래의 4배 자리를 쓴다. 아래 카드는 다 찬 뒤 통을 1벌씩만 두고 계산 통 하나를 더해 5통, 원래의 1.25배 자리를 쓴다. 이해하기 쉽게 통 4개와 계산 통 1개로 줄인 예시다">
<rect class="line" x="6" y="6" width="388" height="122" rx="12"/>
<rect class="line" x="6" y="136" width="388" height="122" rx="12"/>
<use class="dp-toy" href="#dp-hard-drive" x="18" y="16" width="24" height="24"/><text class="label center" x="200" y="28">채우는 중: 통마다 4벌</text>
<rect class="kafka" x="18" y="44" width="66" height="38" rx="6"/><rect class="dp-steel" x="17" y="42" width="68" height="5" rx="2"/>
<text class="chip" x="51" y="63">통 1 ×4</text>
<rect class="kafka" x="18" y="174" width="66" height="38" rx="6"/><rect class="dp-steel" x="17" y="172" width="68" height="5" rx="2"/>
<text class="chip" x="51" y="193">통 1</text>
<rect class="kafka" x="92" y="44" width="66" height="38" rx="6"/><rect class="dp-steel" x="91" y="42" width="68" height="5" rx="2"/>
<text class="chip" x="125" y="63">통 2 ×4</text>
<rect class="kafka" x="92" y="174" width="66" height="38" rx="6"/><rect class="dp-steel" x="91" y="172" width="68" height="5" rx="2"/>
<text class="chip" x="125" y="193">통 2</text>
<rect class="kafka" x="166" y="44" width="66" height="38" rx="6"/><rect class="dp-steel" x="165" y="42" width="68" height="5" rx="2"/>
<text class="chip" x="199" y="63">통 3 ×4</text>
<rect class="kafka" x="166" y="174" width="66" height="38" rx="6"/><rect class="dp-steel" x="165" y="172" width="68" height="5" rx="2"/>
<text class="chip" x="199" y="193">통 3</text>
<rect class="kafka" x="240" y="44" width="66" height="38" rx="6"/><rect class="dp-steel" x="239" y="42" width="68" height="5" rx="2"/>
<text class="chip" x="273" y="63">통 4 ×4</text>
<rect class="kafka" x="240" y="174" width="66" height="38" rx="6"/><rect class="dp-steel" x="239" y="172" width="68" height="5" rx="2"/>
<text class="chip" x="273" y="193">통 4</text>
<text class="big" x="200" y="108">16벌 ÷ 4통 = 4배</text>
<use class="dp-toy" href="#dp-hard-drive" x="18" y="146" width="24" height="24"/><text class="label center" x="200" y="158">다 찬 뒤: 1벌씩과 계산 통</text>
<rect class="new" x="318" y="174" width="66" height="38" rx="6"/><rect class="dp-steel" x="317" y="172" width="68" height="5" rx="2"/>
<text class="chip" x="351" y="193">계산 통</text>
<text class="big" x="200" y="238">5통 ÷ 4통 = 1.25배</text>
<path class="rule" d="M12,132 L388,132"/>
</svg>
<ol class="steps">
<li>거의 찬 통은 닫아서 더는 안 바꿔요</li>
<li>보관소가 뒤에서 계산 통을 만들어요</li>
<li>만든 뒤에 남는 사본을 치워요</li>
</ol>
<p class="more">쉽게 보려고 통 4개와 계산 통 1개로 줄인 그림이에요 · 2026년 글에는 급하지 않은 쓰기를 처음부터 계산 방식으로 적는 별도 서비스도 나와요 · 참고: <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket (2016)</a> · <a href="https://dropbox.tech/infrastructure/improving-storage-efficiency-in-magic-pocket-our-immutable-blob-store">Dropbox (2026)</a></p>
</section>

<section class="slide">
<h3>계산 통 3개로 세 대 고장에 대비해요</h3>
<svg class="dg" viewBox="0 0 400 316" role="img" aria-label="위 카드는 사본 4벌을 가진 컴퓨터 중 3대가 고장 나도 견디며 자리는 원래의 4배다. 아래 카드는 데이터 통 6개와 계산 통 3개를 둔 컴퓨터 9대 중 3대가 고장 나도 견디며 자리는 원래의 1.5배다">
<rect class="line" x="6" y="6" width="388" height="148" rx="12"/>
<rect class="line" x="6" y="162" width="388" height="148" rx="12"/>
<text class="label center" x="200" y="26">사본 4벌</text>
<text class="label center" x="200" y="182">데이터 6통 + 계산 통 3개 (Reed-Solomon)</text>
<circle class="bad" cx="50" cy="66" r="17"/>
<use class="ic" href="#i-x" x="39" y="55" width="22" height="22"/>
<circle class="bad" cx="92" cy="66" r="17"/>
<use class="ic" href="#i-x" x="81" y="55" width="22" height="22"/>
<circle class="bad" cx="134" cy="66" r="17"/>
<use class="ic" href="#i-x" x="123" y="55" width="22" height="22"/>
<circle class="kafka" cx="176" cy="66" r="17"/>
<use class="dp-toy" href="#dp-hard-drive" x="162" y="52" width="28" height="28"/>
<text class="chip" x="290" y="66">3대 고장 견딤</text>
<rect class="bad" x="70" y="104" width="240" height="24" rx="5"/>
<text class="big" x="200" y="142">4벌 ÷ 1 = 4배</text>
<circle class="bad" cx="32" cy="222" r="13"/>
<use class="ic" href="#i-x" x="24" y="214" width="16" height="16"/>
<circle class="bad" cx="62" cy="222" r="13"/>
<use class="ic" href="#i-x" x="54" y="214" width="16" height="16"/>
<circle class="bad" cx="92" cy="222" r="13"/>
<use class="ic" href="#i-x" x="84" y="214" width="16" height="16"/>
<circle class="kafka" cx="122" cy="222" r="13"/>
<use class="dp-toy" href="#dp-hard-drive" x="111.5" y="211.5" width="21" height="21"/>
<circle class="kafka" cx="152" cy="222" r="13"/>
<use class="dp-toy" href="#dp-hard-drive" x="141.5" y="211.5" width="21" height="21"/>
<circle class="kafka" cx="182" cy="222" r="13"/>
<use class="dp-toy" href="#dp-hard-drive" x="171.5" y="211.5" width="21" height="21"/>
<circle class="new" cx="212" cy="222" r="13"/>
<use class="dp-toy" href="#dp-hard-drive" x="201.5" y="211.5" width="21" height="21"/>
<circle class="new" cx="242" cy="222" r="13"/>
<use class="dp-toy" href="#dp-hard-drive" x="231.5" y="211.5" width="21" height="21"/>
<circle class="new" cx="272" cy="222" r="13"/>
<use class="dp-toy" href="#dp-hard-drive" x="261.5" y="211.5" width="21" height="21"/>
<text class="chip" x="340" y="222">3대 고장 견딤</text>
<rect class="kafka" x="70" y="258" width="90" height="24" rx="5"/>
<text class="big" x="200" y="297">9통 ÷ 6통 = 1.5배</text>
<path class="rule" d="M12,158 L388,158"/>
</svg>
<ol class="steps">
<li>앞의 4+1은 두 대가 고장 나면 복구할 수 없어요</li>
<li>세 대가 멈춰도 복구하려고 서로 다른 식 세 개를 써요</li>
<li>여섯 통이 계산 통 셋을 함께 써요 (6+3 예시)</li>
</ol>
<p class="more">아홉 통을 서로 다른 컴퓨터에 둬요 · 6+3은 2023년 발표에 나온 Reed-Solomon 예시예요 · 현재 구성은 확인하지 못했어요 · 한 지역 안만 비교했어요. 두 지역에 각각 두면 3배예요(예시 계산) · 참고: <a href="https://www.infoq.com/articles/dropbox-magic-pocket-exabyte-storage">Dropbox 발표 정리 (2023)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">복구: 잃은 조각을 되살려요</h2>

<section class="slide">
<h3>한 대가 멈추면 6대를 읽어 계산해요</h3>
<svg class="dg" viewBox="0 0 400 400" role="img" aria-label="위 카드는 평소로 조각 2가 든 컴퓨터 1 한 대에서 접수 서버로 조각 2가 간다. 아래 카드는 컴퓨터 1이 멈춘 때로 컴퓨터 2부터 7까지 6대에서 읽은 값을 조각 보관소가 계산해 조각 2를 접수 서버에 보낸다. 컴퓨터 1부터 6은 데이터 통, 7부터 9는 계산 통이다">
<defs><marker id="ec4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="152" rx="12"/>
<rect class="line" x="6" y="166" width="388" height="228" rx="12"/>
<text class="label center" x="200" y="26">평소</text>
<circle class="kafka" cx="30" cy="56" r="17"/>
<use class="dp-toy" href="#dp-hard-drive" x="16" y="42" width="28" height="28"/>
<text class="chip" x="30" y="86">1</text>
<rect class="box" x="55" y="39" width="34" height="34" rx="8"/><use class="dp-toy" href="#dp-hard-drive" x="58" y="42" width="28" height="28"/>
<text class="chip" x="72" y="86">2</text>
<rect class="box" x="98" y="39" width="34" height="34" rx="8"/><use class="dp-toy" href="#dp-hard-drive" x="101" y="42" width="28" height="28"/>
<text class="chip" x="115" y="86">3</text>
<rect class="box" x="141" y="39" width="34" height="34" rx="8"/><use class="dp-toy" href="#dp-hard-drive" x="144" y="42" width="28" height="28"/>
<text class="chip" x="158" y="86">4</text>
<rect class="box" x="183" y="39" width="34" height="34" rx="8"/><use class="dp-toy" href="#dp-hard-drive" x="186" y="42" width="28" height="28"/>
<text class="chip" x="200" y="86">5</text>
<rect class="box" x="225" y="39" width="34" height="34" rx="8"/><use class="dp-toy" href="#dp-hard-drive" x="228" y="42" width="28" height="28"/>
<text class="chip" x="242" y="86">6</text>
<rect class="box" x="268" y="39" width="34" height="34" rx="8"/><use class="dp-toy" href="#dp-hard-drive" x="271" y="42" width="28" height="28"/>
<text class="chip" x="285" y="86">7</text>
<rect class="box" x="311" y="39" width="34" height="34" rx="8"/><use class="dp-toy" href="#dp-hard-drive" x="314" y="42" width="28" height="28"/>
<text class="chip" x="328" y="86">8</text>
<rect class="box" x="353" y="39" width="34" height="34" rx="8"/><use class="dp-toy" href="#dp-hard-drive" x="356" y="42" width="28" height="28"/>
<text class="chip" x="370" y="86">9</text>
<path class="line" d="M40,98 L178,128" marker-end="url(#ec4)"/>
<text class="chip" x="76" y="128">조각 2</text>
<rect class="box" x="180" y="110" width="40" height="40" rx="10"/><use class="dp-toy" href="#dp-server" x="183.5" y="113.5" width="33" height="33"/>
<text class="chip" x="262" y="130">접수 서버</text>
<text class="label center" x="200" y="186">컴퓨터 1이 멈추면</text>
<circle class="bad" cx="30" cy="214" r="17"/>
<use class="ic" href="#i-x" x="19" y="203" width="22" height="22"/>
<text class="chip" x="30" y="244">1</text>
<circle class="kafka" cx="72" cy="214" r="17"/>
<use class="dp-toy" href="#dp-hard-drive" x="58" y="200" width="28" height="28"/>
<text class="chip" x="72" y="244">2</text>
<circle class="kafka" cx="115" cy="214" r="17"/>
<use class="dp-toy" href="#dp-hard-drive" x="101" y="200" width="28" height="28"/>
<text class="chip" x="115" y="244">3</text>
<circle class="kafka" cx="158" cy="214" r="17"/>
<use class="dp-toy" href="#dp-hard-drive" x="144" y="200" width="28" height="28"/>
<text class="chip" x="158" y="244">4</text>
<circle class="kafka" cx="200" cy="214" r="17"/>
<use class="dp-toy" href="#dp-hard-drive" x="186" y="200" width="28" height="28"/>
<text class="chip" x="200" y="244">5</text>
<circle class="kafka" cx="242" cy="214" r="17"/>
<use class="dp-toy" href="#dp-hard-drive" x="228" y="200" width="28" height="28"/>
<text class="chip" x="242" y="244">6</text>
<circle class="kafka" cx="285" cy="214" r="17"/>
<use class="dp-toy" href="#dp-hard-drive" x="271" y="200" width="28" height="28"/>
<text class="chip" x="285" y="244">7</text>
<rect class="box" x="311" y="197" width="34" height="34" rx="8"/><use class="dp-toy" href="#dp-hard-drive" x="314" y="200" width="28" height="28"/>
<text class="chip" x="328" y="244">8</text>
<rect class="box" x="353" y="197" width="34" height="34" rx="8"/><use class="dp-toy" href="#dp-hard-drive" x="356" y="200" width="28" height="28"/>
<text class="chip" x="370" y="244">9</text>
<path class="line" d="M72,256 L178,288" marker-end="url(#ec4)"/>
<path class="line" d="M115,256 L187,288" marker-end="url(#ec4)"/>
<path class="line" d="M158,256 L196,288" marker-end="url(#ec4)"/>
<path class="line" d="M200,256 L205,288" marker-end="url(#ec4)"/>
<path class="line" d="M242,256 L214,288" marker-end="url(#ec4)"/>
<path class="line" d="M285,256 L223,288" marker-end="url(#ec4)"/>
<circle class="new" cx="200" cy="308" r="20"/>
<use class="dp-toy" href="#dp-warehouse" x="183.5" y="291.5" width="33" height="33"/>
<text class="chip" x="286" y="308">보관소가 계산</text>
<path class="line" d="M178,312 L96,340" marker-end="url(#ec4)"/>
<text class="chip" x="150" y="344">조각 2</text>
<rect class="box" x="50" y="328" width="40" height="40" rx="10"/><use class="dp-toy" href="#dp-server" x="53.5" y="331.5" width="33" height="33"/>
<text class="chip" x="70" y="381">접수 서버</text>
<text class="small" x="304" y="362">1~6 데이터 · 7~9 계산</text>
<path class="rule" d="M12,162 L388,162"/>
</svg>
<ol class="steps">
<li>평소엔 조각 2가 든 통 1만 읽어요 (예시)</li>
<li>통 1을 잃으면 보관소가 여섯 통을 읽어요</li>
<li>각 통에서 조각 2와 같은 위치만 읽어 복구해요</li>
</ol>
<p class="more">6+3 예시에서 읽는 양은 평소의 6배예요 · 참고: <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket (2016)</a></p>
</section>

<section class="slide">
<h3>묶음을 나누면 덜 읽고 자리는 더 써요</h3>
<svg class="dg" viewBox="0 0 400 318" role="img" aria-label="통 1을 잃었을 때의 비교. 위 Reed-Solomon 6+3은 통 2부터 6과 계산 통 하나, 모두 6통을 읽고 자리는 1.5배다. 아래 LRC는 통 1, 2, 3의 묶음 A와 통 4, 5, 6의 묶음 B에 계산 통을 하나씩 두고 전체용 계산 통 2개를 더한다. 통 2, 통 3, 계산 A 세 통만 읽고 자리는 1.67배다">
<rect class="line" x="6" y="6" width="388" height="128" rx="12"/>
<rect class="line" x="6" y="142" width="388" height="170" rx="12"/>
<use class="dp-toy" href="#dp-hard-drive" x="18" y="16" width="24" height="24"/><text class="label center" x="200" y="28">Reed-Solomon 6+3</text>
<rect class="bad" x="20" y="46" width="28" height="30" rx="4"/><rect class="dp-steel" x="19" y="44" width="30" height="5" rx="2"/>
<text class="chip" x="34" y="61">1</text>
<rect class="kafka" x="54" y="46" width="28" height="30" rx="4"/><rect class="dp-steel" x="53" y="44" width="30" height="5" rx="2"/>
<text class="chip" x="68" y="61">2</text>
<rect class="kafka" x="88" y="46" width="28" height="30" rx="4"/><rect class="dp-steel" x="87" y="44" width="30" height="5" rx="2"/>
<text class="chip" x="102" y="61">3</text>
<rect class="kafka" x="122" y="46" width="28" height="30" rx="4"/><rect class="dp-steel" x="121" y="44" width="30" height="5" rx="2"/>
<text class="chip" x="136" y="61">4</text>
<rect class="kafka" x="156" y="46" width="28" height="30" rx="4"/><rect class="dp-steel" x="155" y="44" width="30" height="5" rx="2"/>
<text class="chip" x="170" y="61">5</text>
<rect class="kafka" x="190" y="46" width="28" height="30" rx="4"/><rect class="dp-steel" x="189" y="44" width="30" height="5" rx="2"/>
<text class="chip" x="204" y="61">6</text>
<rect class="kafka" x="248" y="46" width="34" height="30" rx="4"/><rect class="dp-steel" x="247" y="44" width="36" height="5" rx="2"/>
<text class="chip" x="265" y="61">계</text>
<rect class="box" x="288" y="46" width="34" height="30" rx="4"/><rect class="dp-steel" x="287" y="44" width="36" height="5" rx="2"/>
<text class="chip" x="305" y="61">계</text>
<rect class="box" x="328" y="46" width="34" height="30" rx="4"/><rect class="dp-steel" x="327" y="44" width="36" height="5" rx="2"/>
<text class="chip" x="345" y="61">계</text>
<text class="big" x="200" y="108">6통 읽기 · 9 ÷ 6 = 1.5배</text>
<use class="dp-toy" href="#dp-hard-drive" x="18" y="150" width="24" height="24"/><text class="label center" x="200" y="162">LRC: 묶음마다 계산 통</text>
<rect class="line dash" x="14" y="178" width="134" height="70" rx="8"/>
<rect class="line dash" x="154" y="178" width="134" height="70" rx="8"/>
<rect class="line dash" x="294" y="178" width="94" height="70" rx="8"/>
<rect class="bad" x="20" y="188" width="26" height="30" rx="4"/><rect class="dp-steel" x="19" y="186" width="28" height="5" rx="2"/>
<text class="chip" x="33" y="203">1</text>
<rect class="kafka" x="50" y="188" width="26" height="30" rx="4"/><rect class="dp-steel" x="49" y="186" width="28" height="5" rx="2"/>
<text class="chip" x="63" y="203">2</text>
<rect class="kafka" x="80" y="188" width="26" height="30" rx="4"/><rect class="dp-steel" x="79" y="186" width="28" height="5" rx="2"/>
<text class="chip" x="93" y="203">3</text>
<rect class="kafka" x="112" y="188" width="32" height="30" rx="4"/><rect class="dp-steel" x="111" y="186" width="34" height="5" rx="2"/>
<text class="chip" x="128" y="203">계A</text>
<rect class="box" x="160" y="188" width="26" height="30" rx="4"/><rect class="dp-steel" x="159" y="186" width="28" height="5" rx="2"/>
<text class="chip" x="173" y="203">4</text>
<rect class="box" x="190" y="188" width="26" height="30" rx="4"/><rect class="dp-steel" x="189" y="186" width="28" height="5" rx="2"/>
<text class="chip" x="203" y="203">5</text>
<rect class="box" x="220" y="188" width="26" height="30" rx="4"/><rect class="dp-steel" x="219" y="186" width="28" height="5" rx="2"/>
<text class="chip" x="233" y="203">6</text>
<rect class="box" x="252" y="188" width="32" height="30" rx="4"/><rect class="dp-steel" x="251" y="186" width="34" height="5" rx="2"/>
<text class="chip" x="268" y="203">계B</text>
<rect class="box" x="302" y="188" width="36" height="30" rx="4"/><rect class="dp-steel" x="301" y="186" width="38" height="5" rx="2"/>
<text class="chip" x="320" y="203">계</text>
<rect class="box" x="344" y="188" width="36" height="30" rx="4"/><rect class="dp-steel" x="343" y="186" width="38" height="5" rx="2"/>
<text class="chip" x="362" y="203">계</text>
<text class="chip" x="81" y="234">묶음 A</text>
<text class="chip" x="221" y="234">묶음 B</text>
<text class="chip" x="341" y="234">전체용</text>
<text class="big" x="200" y="272">3통 읽기 · 10 ÷ 6 = 1.67배</text>
<text class="small" x="200" y="298">빨강은 잃은 통 · 노랑은 읽는 통</text>
<path class="rule" d="M12,138 L388,138"/>
</svg>
<ol class="steps">
<li>세 통씩 묶어 계산 통을 하나씩 둬요 (LRC 예시)</li>
<li>계산 통 A에는 통 1부터 3의 계산값만 적어요</li>
<li>통 2와 통 3, 계산 통 A로 통 1을 복구해요</li>
</ol>
<p class="more">LRC(Local Reconstruction Codes) · 전체용 계산 통은 한 묶음에서 여럿을 잃을 때 써요 · Dropbox는 2016년에 LRC와 비슷한 Reed-Solomon 변형이라고만 밝혔고 지금의 통 개수는 확인하지 못했어요. 그림의 6-2-2는 Microsoft 논문의 예예요 · 참고: <a href="https://dropbox.tech/infrastructure/pocket-watch">Dropbox: Pocket watch (2016)</a> · <a href="https://www.usenix.org/system/files/conference/atc12/atc12-final181_0.pdf">Azure 논문 (2012)</a></p>
</section>

<section class="slide">
<h3>고장을 찾으면 새 자리에 다시 만들어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="컴퓨터가 15분 넘게 꺼지거나 검사 프로그램이 깨진 조각을 발견하면 조각 보관소가 남은 사본이나 계산 통으로 새 자리에 다시 적는 그림">
<defs><marker id="ec5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<circle class="bad" cx="72" cy="58" r="26"/>
<use class="dp-toy" href="#dp-hard-drive" x="50.5" y="36.5" width="43" height="43"/>
<text class="chip" x="72" y="98">15분 넘게 꺼짐</text>
<circle class="box" cx="72" cy="196" r="26"/>
<use class="ic" href="#i-search-check" x="56" y="180" width="32" height="32"/>
<text class="chip" x="72" y="236">깨진 조각 발견</text>
<path class="line" d="M98,70 L194,122" marker-end="url(#ec5)"/>
<path class="line" d="M98,188 L194,138" marker-end="url(#ec5)"/>
<circle class="kafka" cx="220" cy="130" r="26"/>
<use class="dp-toy" href="#dp-warehouse" x="198.5" y="108.5" width="43" height="43"/>
<text class="chip" x="220" y="170">조각 보관소</text>
<path class="line" d="M246,130 L314,130" marker-end="url(#ec5)"/>
<text class="chip" x="278" y="110">다시 적기</text>
<circle class="new" cx="342" cy="130" r="26"/>
<use class="dp-toy" href="#dp-hard-drive" x="320.5" y="108.5" width="43" height="43"/>
<text class="chip" x="342" y="170">새 자리</text>
<text class="small" x="272" y="226">남은 사본이나 계산 통을 써요</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M98,70 L194,122"/></circle>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M98,188 L194,138"/></circle>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M246,130 L314,130"/></circle>
</svg>
<ol class="steps">
<li>컴퓨터가 15분 넘게 꺼지면 시작해요</li>
<li>검사 프로그램은 1~2주마다 디스크를 읽어요</li>
<li>늦게 메우면 고장이 겹쳐 잃을 수 있어요</li>
</ol>
<p class="more">디스크 내용은 알림 없이 깨질 수 있어 읽어 봐야 알아요(disk scrubber, 2016) · 참고: <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket (2016)</a> · <a href="https://dropbox.tech/infrastructure/pocket-watch">Dropbox: Pocket watch (2016)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">지역 사이: 오래된 조각은 반씩 둬요</h2>

<section class="slide">
<h3>지역 사이에선 오래된 조각을 반씩 둬요</h3>
<svg class="dg" viewBox="0 0 400 304" role="img" aria-label="위 카드는 4MB 조각 2를 서부와 중부 보관소에 통째로 두어 8MB를 쓴다. 아래 카드는 앞 반쪽을 서부, 뒤 반쪽을 중부, 계산값을 동부 보관소에 2MB씩 두어 6MB를 쓴다. 지역 안의 여분은 뺀 크기이고 지역 배치는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="130" rx="12"/>
<rect class="line" x="6" y="144" width="388" height="152" rx="12"/>
<use class="dp-toy" href="#dp-warehouse" x="18" y="16" width="24" height="24"/><text class="label center" x="200" y="28">지금까지: 지역마다 통째로</text>
<rect class="box" x="70" y="44" width="116" height="54" rx="8"/>
<text class="chip" x="128" y="62">조각 2</text>
<text class="small" x="128" y="84">4MB</text>
<text class="chip" x="128" y="118">서부 보관소</text>
<rect class="box" x="214" y="44" width="116" height="54" rx="8"/>
<text class="chip" x="272" y="62">조각 2</text>
<text class="small" x="272" y="84">4MB</text>
<text class="chip" x="272" y="118">중부 보관소</text>
<text class="big" x="362" y="71">8MB</text>
<use class="dp-toy" href="#dp-warehouse" x="18" y="154" width="24" height="24"/><text class="label center" x="200" y="166">오래된 조각: 반씩 세 곳에</text>
<rect class="kafka" x="18" y="182" width="100" height="54" rx="8"/>
<text class="chip" x="68" y="200">앞 반쪽</text>
<text class="small" x="68" y="222">2MB</text>
<text class="chip" x="68" y="256">서부 보관소</text>
<rect class="kafka" x="128" y="182" width="100" height="54" rx="8"/>
<text class="chip" x="178" y="200">뒤 반쪽</text>
<text class="small" x="178" y="222">2MB</text>
<text class="chip" x="178" y="256">중부 보관소</text>
<rect class="new" x="238" y="182" width="100" height="54" rx="8"/>
<text class="chip" x="288" y="200">계산값</text>
<text class="small" x="288" y="222">2MB</text>
<text class="chip" x="288" y="256">동부 보관소</text>
<text class="big" x="366" y="209">6MB</text>
<text class="small" x="200" y="282">지역 안의 여분을 뺀 크기</text>
<path class="rule" d="M12,140 L388,140"/>
</svg>
<ol class="steps">
<li>보관소는 자주 읽지 않는 조각을 반으로 나눠요</li>
<li>두 반쪽과 계산값을 합쳐 6MB면 돼요 (예시)</li>
<li>공간을 25% 아끼지만 두 지역의 답을 기다려요</li>
</ol>
<p class="more">반쪽마다 지역 안에서 또 여분을 둬요 · 읽기가 뜸해진 데이터를 뒤에서 옮겨요 · 참고: <a href="https://dropbox.tech/infrastructure/how-we-optimized-magic-pocket-for-cold-storage">Dropbox: 콜드(뜸하게 읽는) 저장소 (2019)</a></p>
</section>

<section class="slide">
<h3>계산값이 1이면 두 자리가 달라요</h3>
<svg class="dg" viewBox="0 0 400 218" role="img" aria-label="첫 자리만 본 예시다. 앞 반쪽의 1과 뒤 반쪽의 0이 달라 계산값은 1이다. 앞 자리를 잃어도 계산값이 1이면 뒤의 0과 달라야 하므로 앞은 1이다.">
<rect class="line" x="6" y="6" width="388" height="206" rx="12"/>
<use class="dp-toy" href="#dp-calculator" x="18" y="16" width="24" height="24"/><text class="label center" x="200" y="28">두 반쪽의 첫 자리</text>
<text class="chip" x="72" y="58">앞 · 서부</text>
<text class="chip" x="200" y="58">뒤 · 중부</text>
<text class="chip" x="328" y="58">계산값 · 동부</text>
<rect class="box" x="40" y="72" width="64" height="36" rx="6"/>
<text class="big" x="72" y="90">1</text>
<rect class="box" x="168" y="72" width="64" height="36" rx="6"/>
<text class="big" x="200" y="90">0</text>
<rect class="new" x="296" y="72" width="64" height="36" rx="6"/>
<text class="big" x="328" y="90">1</text>
<rect class="bad" x="40" y="124" width="64" height="36" rx="6"/>
<text class="big" x="72" y="142">?</text>
<rect class="box" x="168" y="124" width="64" height="36" rx="6"/>
<text class="big" x="200" y="142">0</text>
<rect class="new" x="296" y="124" width="64" height="36" rx="6"/>
<text class="big" x="328" y="142">1</text>
<text class="big" x="200" y="188">0과 달라야 하니 앞은 1</text>
</svg>
<ol class="steps">
<li>두 자리가 같으면 0, 다르면 1을 적어요 (XOR)</li>
<li>계산값 1은 두 자리가 다르다는 뜻이에요 (예시)</li>
<li>뒤가 0이니 잃어버린 앞쪽 첫 자리는 1이에요</li>
</ol>
</section>

<section class="slide">
<h3>한 자리씩 계산하면 앞 반쪽이 돌아와요</h3>
<svg class="dg" viewBox="0 0 400 328" role="img" aria-label="위 카드는 앞 반쪽 1000과 뒤 반쪽 0110을 칸마다 견줘 다르면 1, 같으면 0을 적어 계산값 1110을 만든다. 아래 카드는 서부 보관소가 멈춰 앞 반쪽이 없을 때 뒤 반쪽 0110과 계산값 1110을 같은 방법으로 견줘 앞 반쪽 1000을 되살린다. 값은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="154" rx="12"/>
<rect class="line" x="6" y="168" width="388" height="154" rx="12"/>
<use class="dp-toy" href="#dp-calculator" x="18" y="14" width="24" height="24"/><text class="label center" x="200" y="26">만들 때: 위아래가 다르면 1</text>
<text class="chip" x="72" y="54">앞 반쪽</text>
<rect class="kafka" x="160" y="40" width="32" height="28" rx="5"/>
<text class="big" x="176" y="55">1</text>
<rect class="kafka" x="198" y="40" width="32" height="28" rx="5"/>
<text class="big" x="214" y="55">0</text>
<rect class="kafka" x="236" y="40" width="32" height="28" rx="5"/>
<text class="big" x="252" y="55">0</text>
<rect class="kafka" x="274" y="40" width="32" height="28" rx="5"/>
<text class="big" x="290" y="55">0</text>
<text class="small" x="346" y="54">서부</text>
<text class="chip" x="72" y="88">뒤 반쪽</text>
<rect class="kafka" x="160" y="74" width="32" height="28" rx="5"/>
<text class="big" x="176" y="89">0</text>
<rect class="kafka" x="198" y="74" width="32" height="28" rx="5"/>
<text class="big" x="214" y="89">1</text>
<rect class="kafka" x="236" y="74" width="32" height="28" rx="5"/>
<text class="big" x="252" y="89">1</text>
<rect class="kafka" x="274" y="74" width="32" height="28" rx="5"/>
<text class="big" x="290" y="89">0</text>
<text class="small" x="346" y="88">중부</text>
<path class="line" d="M40,110 L360,110"/>
<text class="chip" x="72" y="134">계산값</text>
<rect class="new" x="160" y="120" width="32" height="28" rx="5"/>
<text class="big" x="176" y="135">1</text>
<rect class="new" x="198" y="120" width="32" height="28" rx="5"/>
<text class="big" x="214" y="135">1</text>
<rect class="new" x="236" y="120" width="32" height="28" rx="5"/>
<text class="big" x="252" y="135">1</text>
<rect class="new" x="274" y="120" width="32" height="28" rx="5"/>
<text class="big" x="290" y="135">0</text>
<text class="small" x="346" y="134">동부</text>
<use class="dp-toy" href="#dp-calculator" x="18" y="176" width="24" height="24"/><text class="label center" x="200" y="188">서부 보관소가 멈추면</text>
<text class="chip" x="72" y="216">뒤 반쪽</text>
<rect class="kafka" x="160" y="202" width="32" height="28" rx="5"/>
<text class="big" x="176" y="217">0</text>
<rect class="kafka" x="198" y="202" width="32" height="28" rx="5"/>
<text class="big" x="214" y="217">1</text>
<rect class="kafka" x="236" y="202" width="32" height="28" rx="5"/>
<text class="big" x="252" y="217">1</text>
<rect class="kafka" x="274" y="202" width="32" height="28" rx="5"/>
<text class="big" x="290" y="217">0</text>
<text class="small" x="346" y="216">중부</text>
<text class="chip" x="72" y="250">계산값</text>
<rect class="new" x="160" y="236" width="32" height="28" rx="5"/>
<text class="big" x="176" y="251">1</text>
<rect class="new" x="198" y="236" width="32" height="28" rx="5"/>
<text class="big" x="214" y="251">1</text>
<rect class="new" x="236" y="236" width="32" height="28" rx="5"/>
<text class="big" x="252" y="251">1</text>
<rect class="new" x="274" y="236" width="32" height="28" rx="5"/>
<text class="big" x="290" y="251">0</text>
<text class="small" x="346" y="250">동부</text>
<path class="line" d="M40,272 L360,272"/>
<text class="chip" x="72" y="296">앞 반쪽 복구</text>
<rect class="new" x="160" y="282" width="32" height="28" rx="5"/>
<text class="big" x="176" y="297">1</text>
<rect class="new" x="198" y="282" width="32" height="28" rx="5"/>
<text class="big" x="214" y="297">0</text>
<rect class="new" x="236" y="282" width="32" height="28" rx="5"/>
<text class="big" x="252" y="297">0</text>
<rect class="new" x="274" y="282" width="32" height="28" rx="5"/>
<text class="big" x="290" y="297">0</text>
<path class="rule" d="M12,164 L388,164"/>
</svg>
<ol class="steps">
<li>뒤 반쪽 0110과 계산값 1110을 비교해요 (예시)</li>
<li>첫 자리만 다르니 앞 반쪽은 1000이에요</li>
<li>동부가 멈추면 두 반쪽을 그대로 읽어요</li>
</ol>
<p class="more">반쪽을 0과 1 네 칸으로 줄인 예시예요 · 통의 합처럼 값이 커지지 않아 칸이 넘치지 않아요 · 참고: <a href="https://dropbox.tech/infrastructure/how-we-optimized-magic-pocket-for-cold-storage">Dropbox: 콜드(뜸하게 읽는) 저장소 (2019)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정리: 전체 흐름과 대가</h2>

<section class="slide">
<h3>조각은 오래될수록 자리를 덜 써요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="조각 2의 평소 흐름. 1 지역마다 컴퓨터 네 대가 조각을 적는다. 2 통이 차면 계산 통을 만든다. 3 한참 안 열면 지역끼리 반씩 나눠 둔다. 고장 났을 때만 옆 갈래로 가서 남은 통으로 계산해서 읽고 새 자리에 다시 만든다">
<defs><marker id="ec6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="318" rx="12"/>
<circle class="kafka" cx="52" cy="44" r="22"/>
<use class="dp-toy" href="#dp-hard-drive" x="34" y="26" width="36" height="36"/>
<text class="chip" x="92" y="44" style="text-anchor:start">① 지역마다 4대가 조각 2를 적어요</text>
<path class="line" d="M52,68 L52,90" marker-end="url(#ec6)"/>
<circle class="new" cx="52" cy="116" r="22"/>
<use class="dp-toy" href="#dp-calculator" x="34" y="98" width="36" height="36"/>
<text class="chip" x="92" y="116" style="text-anchor:start">② 통이 차면 계산 통을 만들어요</text>
<path class="line" d="M52,140 L52,252" marker-end="url(#ec6)"/>
<rect class="line dash" x="96" y="146" width="288" height="90" rx="8"/>
<text class="alert" x="240" y="164">고장 났을 때만</text>
<text class="chip" x="240" y="190">남은 통으로 계산해서 읽어요</text>
<text class="chip" x="240" y="216">새 자리에 다시 만들어 둬요</text>
<path class="line dash" d="M72,128 L96,160"/>
<rect class="box" x="30" y="256" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-warehouse" x="34" y="260" width="36" height="36"/>
<text class="chip" x="92" y="278" style="text-anchor:start">③ 한참 안 열면 지역끼리 반씩 둬요</text>
<circle class="packet" r="5"><animateMotion dur="4s" repeatCount="indefinite" path="M52,68 L52,252"/></circle>
</svg>
<ol class="steps">
<li>새 조각은 빨리 읽으려고 자리를 더 써요</li>
<li>자주 읽지 않는 조각은 보관 공간을 아껴요</li>
</ol>
</section>

<section class="slide">
<h3>계산 통이 있어도 세 가지는 조심해요</h3>
<svg class="dg" viewBox="0 0 400 190" role="img" aria-label="조심할 점 세 가지 그림. 계산 통 수보다 많은 고장이 한꺼번에 나는 경우, 다시 만들기가 늦어 고장이 겹치는 경우, 버그나 잘못된 설정처럼 계산 통으로 못 막는 경우다">
<rect class="line" x="6" y="6" width="388" height="178" rx="12"/>
<circle class="bad" cx="70" cy="64" r="38"/><use class="ic" href="#i-x" x="47" y="41" width="46" height="46"/>
<text class="big" x="70" y="128">많은 고장</text>
<text class="small" x="70" y="154">한꺼번에 나요</text>
<rect class="box" x="162" y="26" width="76" height="76" rx="19"/><use class="dp-toy" href="#dp-clock-3" x="169" y="33" width="62" height="62"/>
<text class="big" x="200" y="128">늦은 복구</text>
<text class="small" x="200" y="154">고장이 겹쳐요</text>
<circle class="box" cx="330" cy="64" r="38"/><use class="ic" href="#i-search-check" x="307" y="41" width="46" height="46"/>
<text class="big" x="330" y="128">버그·설정</text>
<text class="small" x="330" y="154">계산으론 못 막아요</text>
</svg>
<ol class="steps">
<li>6+3은 통 4개를 잃으면 못 살려요</li>
<li>그래서 고장은 빨리 찾아 빨리 메워요</li>
<li>잘못된 설정은 지역을 나눠 안 번지게 해요</li>
</ol>
<p class="more">첫 줄은 한 지역 안 이야기이고 그때는 다른 지역의 조각이 필요해요 · 지역을 따로 두는 이야기는 <a href="{{ '/2026/12/16/dropbox-zones/' | relative_url }}">4편</a>에서 봐요 · 참고: <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket (2016)</a></p>
</section>
</div>

</div>
