---
layout: post
title: "드롭박스는 데이터센터가 멈춰도 왜 파일이 살아 있을까? 퍼즐 보관소로 이해하는 zone 복제"
description: "드롭박스(Dropbox)는 데이터센터 장애에도 왜 파일이 살아 있을까? 지역 보관소(zone) 두 곳에 복제하는 이중화, 갓 올린 파일이 위험한 틈, 고장 때 읽는 법, 순서표(메타데이터) 재해 복구를 그림으로 설명합니다."
date: 2026-12-16 08:40:00 +0900
series: dropbox
episode: 4
summary: "Dropbox는 퍼즐 조각(블록)을 멀리 떨어진 지역 보관소(zone)에 따로 둬요. 한 지역이 멈춰도 복사가 끝난 조각은 다른 지역에서 꺼내요."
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
<symbol id="dp-laptop" viewBox="0 0 24 24"><rect class="dp-deep" x="2" y="3" width="20" height="15" rx="2"/><rect class="dp-sky" x="3.4" y="4.4" width="17.2" height="12" rx="2"/><circle class="dp-gold" cx="16" cy="8" r="2"/><path class="dp-sea" d="M4 16v-3l5-5 6 6 2-2 3 3v1Z"/><rect class="dp-deep" x="0.5" y="19" width="23" height="3" rx="1.5"/><path class="dp-steel" d="M2 17h20l2 3H0Z"/><rect class="dp-paper" x="9" y="18" width="6" height="1" rx="0.5"/></symbol>
<symbol id="dp-clipboard-list" viewBox="0 0 24 24"><rect class="dp-wood" x="3" y="3" width="18" height="20" rx="3"/><rect class="dp-gold" x="3" y="2" width="18" height="19" rx="3"/><rect class="dp-paper" x="5" y="4" width="14" height="16" rx="2"/><rect class="dp-sea" x="8" y="1" width="8" height="5" rx="2"/><circle class="dp-sea" cx="8" cy="9" r="1"/><rect class="dp-blue" x="10" y="8" width="7" height="2" rx="1"/><circle class="dp-sea" cx="8" cy="13" r="1"/><rect class="dp-blue" x="10" y="12" width="7" height="2" rx="1"/><circle class="dp-sea" cx="8" cy="17" r="1"/><rect class="dp-blue" x="10" y="16" width="7" height="2" rx="1"/></symbol>
<symbol id="dp-hard-drive" viewBox="0 0 24 24"><rect class="dp-deep" x="1" y="11" width="22" height="10" rx="3"/><path class="dp-steel" d="M1 14l3-9q.5-2 3-2h10q2.5 0 3 2l3 9Z"/><rect class="dp-blue" x="1" y="12" width="22" height="8" rx="3"/><rect class="dp-deep" x="4" y="15" width="10" height="2" rx="1"/><circle class="dp-mint" cx="19" cy="16" r="1.5"/></symbol>
<symbol id="dp-server" viewBox="0 0 24 24"><rect class="dp-deep" x="2" y="4" width="20" height="18" rx="3"/><rect class="dp-blue" x="2" y="2" width="20" height="8" rx="2"/><rect class="dp-deep" x="5" y="5" width="8" height="2" rx="2"/><circle class="dp-mint" cx="18" cy="6" r="1.5"/><rect class="dp-blue" x="2" y="12" width="20" height="8" rx="2"/><rect class="dp-deep" x="5" y="15" width="8" height="2" rx="2"/><circle class="dp-mint" cx="18" cy="16" r="1.5"/></symbol>
<symbol id="dp-warehouse" viewBox="0 0 24 24"><rect class="dp-wood" x="2" y="9" width="20" height="14" rx="2"/><rect class="dp-gold" x="2" y="7" width="20" height="14" rx="2"/><rect class="dp-deep" x="5" y="10" width="14" height="12" rx="1"/><rect class="dp-blue" x="6" y="15" width="6" height="7" rx="1"/><rect class="dp-mint" x="13" y="15" width="5" height="7" rx="1"/><rect class="dp-gold" x="9" y="11" width="6" height="4" rx="1"/><path class="dp-sea" d="M0 8 12 1l12 7v3L12 5 0 11Z"/><path class="dp-mint" d="M0 8 12 1l12 7v1L12 3 0 9Z"/></symbol>
<symbol id="dp-building-2" viewBox="0 0 24 24"><rect class="dp-deep" x="2" y="3" width="15" height="20" rx="2"/><rect class="dp-blue" x="2" y="1" width="14" height="20" rx="2"/><rect class="dp-sea" x="15" y="8" width="8" height="15" rx="2"/><rect class="dp-paper" x="5" y="4" width="3" height="2" rx="0.5"/><rect class="dp-paper" x="5" y="9" width="3" height="2" rx="0.5"/><rect class="dp-paper" x="5" y="14" width="3" height="2" rx="0.5"/><rect class="dp-paper" x="10" y="4" width="3" height="2" rx="0.5"/><rect class="dp-paper" x="10" y="9" width="3" height="2" rx="0.5"/><rect class="dp-paper" x="10" y="14" width="3" height="2" rx="0.5"/><rect class="dp-deep" x="7" y="18" width="4" height="5" rx="1"/></symbol>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-refresh-cw" viewBox="0 0 24 24"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></symbol>
<symbol id="i-search-check" viewBox="0 0 24 24"><path d="m8 11 2 2 4-4"/><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></symbol>
<symbol id="i-unplug" viewBox="0 0 24 24"><path d="m19 5 3-3"/><path d="m2 22 3-3"/><path d="M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z"/><path d="M7.5 13.5 10 11"/><path d="M10.5 16.5 13 14"/><path d="m12 6 6 6 2.3-2.3a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0Z"/></symbol>
<symbol id="i-wifi-off" viewBox="0 0 24 24"><path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 한 건물에 두면 함께 멈춰요</h2>

<section class="slide">
<h3>한 지역에 데이터센터가 여럿일 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 234" role="img" aria-label="Dropbox 조각 보관소 안에 미국 서부와 중부의 지역 보관소가 있다. 서부에는 데이터센터 두 곳이 있고 중부에는 한 곳이 있다. 건물 수는 예시다.">
<rect class="line" x="6" y="6" width="388" height="222" rx="12"/>
<text class="label center" x="200" y="30">조각 보관소(Magic Pocket)</text>
<rect class="line dash" x="16" y="54" width="230" height="162" rx="12"/>
<text class="label center" x="131" y="78">서부 보관소</text>
<rect class="line dash" x="256" y="54" width="128" height="162" rx="12"/>
<text class="label center" x="320" y="78">중부 보관소</text>
<rect class="box" x="48" y="106" width="60" height="60" rx="15"/><use class="dp-toy" href="#dp-building-2" x="53.5" y="111.5" width="49" height="49"/>
<text class="chip" x="78" y="190">데이터센터 1</text>
<rect class="box" x="154" y="106" width="60" height="60" rx="15"/><use class="dp-toy" href="#dp-building-2" x="159.5" y="111.5" width="49" height="49"/>
<text class="chip" x="184" y="190">데이터센터 2</text>
<rect class="box" x="290" y="106" width="60" height="60" rx="15"/><use class="dp-toy" href="#dp-building-2" x="295.5" y="111.5" width="49" height="49"/>
<text class="chip" x="320" y="190">데이터센터 3</text>
</svg>
<ol class="steps">
<li>데이터센터는 서버를 모아 둔 건물이에요</li>
<li>서버에 파일 조각(블록)을 저장해요</li>
<li>지역별로 센터를 묶은 게 지역 보관소(zone)예요</li>
</ol>
<p class="more">건물 수는 예시예요 · 참고: <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket (2016)</a> · <a href="https://dropbox.tech/infrastructure/how-we-optimized-magic-pocket-for-cold-storage">오래된 파일 저장 (2019)</a> · <a href="https://dropbox.tech/infrastructure/disaster-readiness-test-failover-blackhole-sjc">데이터센터 차단 실험 (2022)</a></p>
</section>

<section class="slide">
<h3>한 건물에만 두면 정전 때 사본도 못 읽어요</h3>
<svg class="dg" viewBox="0 0 400 340" role="img" aria-label="위아래 두 카드를 비교한 그림. 한 건물의 컴퓨터 네 대에 조각 2의 사본이 하나씩 있다. 위 카드는 컴퓨터 1만 고장 나서 남은 컴퓨터에서 받는다. 아래 카드는 데이터센터 건물이 정전돼 컴퓨터 네 대가 모두 멈춰 받을 곳이 없다. 컴퓨터 네 대는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="160" rx="12"/>
<text class="label center" x="200" y="28">컴퓨터 한 대가 고장 나면</text>
<circle class="bad blink" cx="65" cy="74" r="24"/><use class="dp-toy" href="#dp-hard-drive" x="45.5" y="54.5" width="39" height="39"/><text class="chip" x="65" y="114">조각 2</text>
<rect class="box" x="131" y="50" width="48" height="48" rx="12"/><use class="dp-toy" href="#dp-hard-drive" x="135.5" y="54.5" width="39" height="39"/><text class="chip" x="155" y="114">조각 2</text>
<rect class="box" x="221" y="50" width="48" height="48" rx="12"/><use class="dp-toy" href="#dp-hard-drive" x="225.5" y="54.5" width="39" height="39"/><text class="chip" x="245" y="114">조각 2</text>
<rect class="box" x="311" y="50" width="48" height="48" rx="12"/><use class="dp-toy" href="#dp-hard-drive" x="315.5" y="54.5" width="39" height="39"/><text class="chip" x="335" y="114">조각 2</text>
<text class="small" x="200" y="148">남은 컴퓨터에서 받아요 (4대는 예시)</text>
<rect class="line" x="6" y="174" width="388" height="160" rx="12"/>
<text class="label center" x="200" y="196">데이터센터 전체가 정전되면</text>
<circle class="bad" cx="65" cy="242" r="24"/><use class="dp-toy" href="#dp-hard-drive" x="45.5" y="222.5" width="39" height="39"/><text class="chip" x="65" y="282">조각 2</text>
<circle class="bad" cx="155" cy="242" r="24"/><use class="dp-toy" href="#dp-hard-drive" x="135.5" y="222.5" width="39" height="39"/><text class="chip" x="155" y="282">조각 2</text>
<circle class="bad" cx="245" cy="242" r="24"/><use class="dp-toy" href="#dp-hard-drive" x="225.5" y="222.5" width="39" height="39"/><text class="chip" x="245" y="282">조각 2</text>
<circle class="bad" cx="335" cy="242" r="24"/><use class="dp-toy" href="#dp-hard-drive" x="315.5" y="222.5" width="39" height="39"/><text class="chip" x="335" y="282">조각 2</text>
<text class="alert" x="200" y="316">받을 곳이 없어요</text>
<path class="rule" d="M12,170 L388,170"/>
</svg>
<ol class="steps">
<li>한 건물에 같은 조각을 네 벌 둬요 (예시)</li>
<li>전기가 끊기면 네 대가 다 멈춰요</li>
<li>큰 지진은 근처 건물까지 덮칠 수 있어요</li>
</ol>
<p class="more">파일을 조각내는 이야기는 <a href="{{ '/2026/12/16/dropbox-blocks/' | relative_url }}">1편</a>에서 봐요</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">지역 보관소: 먼 곳에 따로 둬요</h2>

<section class="slide">
<h3>멀리 떨어진 두 지역에 같은 조각을 둬요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="수천 km 떨어진 서부 보관소와 중부 보관소가 조각 1, 2, 3을 저마다 보관한다. 서부 보관소가 통째로 멈춰도 중부 보관소에서 조각 1, 2, 3을 꺼낸다. 어느 지역이 멈추는지는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<text class="chip" x="200" y="62">수천 km</text>
<path class="line dash" d="M140,80 L260,80"/>
<circle class="bad" cx="100" cy="80" r="36"/><use class="dp-toy" href="#dp-warehouse" x="70.5" y="50.5" width="59" height="59"/>
<circle class="kafka" cx="300" cy="80" r="36"/><use class="dp-toy" href="#dp-warehouse" x="270.5" y="50.5" width="59" height="59"/>
<text class="big" x="100" y="140">서부 보관소</text>
<text class="alert" x="100" y="164">통째로 멈춤</text>
<text class="big" x="300" y="140">중부 보관소</text>
<text class="small" x="300" y="164">켜져 있어요</text>
<use class="dp-toy" href="#dp-puzzle" x="28" y="186" width="22" height="22"/>
<rect class="bad" x="56" y="184" width="30" height="26" rx="6"/>
<text class="chip" x="71" y="197">1</text>
<rect class="bad" x="92" y="184" width="30" height="26" rx="6"/>
<text class="chip" x="107" y="197">2</text>
<rect class="bad" x="128" y="184" width="30" height="26" rx="6"/>
<text class="chip" x="143" y="197">3</text>
<use class="dp-toy" href="#dp-puzzle" x="228" y="186" width="22" height="22"/>
<rect class="kafka" x="256" y="184" width="30" height="26" rx="6"/>
<text class="chip" x="271" y="197">1</text>
<rect class="kafka" x="292" y="184" width="30" height="26" rx="6"/>
<text class="chip" x="307" y="197">2</text>
<rect class="kafka" x="328" y="184" width="30" height="26" rx="6"/>
<text class="chip" x="343" y="197">3</text>
<text class="small" x="200" y="240">중부에서 조각 1·2·3을 꺼내요</text>
</svg>
<ol class="steps">
<li>Dropbox는 지역 두 곳 이상에 조각을 둬요</li>
<li>한 건물이나 한 지역이 멈춰도 남아요</li>
<li>아직 복사 중인 조각은 한쪽에만 있어요</li>
</ol>
<p class="more">2016년 글에는 미국 서부·중부·동부가 나와요. 저장할 나라를 고른 고객은 거리가 다를 수 있어요 · 오래 안 여는 조각은 두는 방식이 달라요 (<a href="{{ '/2026/12/16/dropbox-erasure-coding/' | relative_url }}">5편</a>) · 참고: <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket</a> · <a href="https://dropbox.tech/infrastructure/how-we-optimized-magic-pocket-for-cold-storage">오래된 파일 저장 (2019)</a> · <a href="https://aem.dropbox.com/cms/content/dam/dropbox/www/en-us/business/solutions/solutions/dfb_security_whitepaper.pdf">Dropbox 보안 백서</a></p>
</section>

<section class="slide">
<h3>새 조각은 지역마다 네 벌씩 보관해요</h3>
<svg class="dg" viewBox="0 0 400 400" role="img" aria-label="서부 보관소와 중부 보관소에 조각 2의 사본이 컴퓨터 네 대씩 있다. 서부의 1번 컴퓨터가 고장 나자 접수 서버는 같은 서부의 2번 컴퓨터에 조각 2를 달라고 한다">
<defs><marker id="dz4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="388" rx="12"/>
<rect class="box" x="178" y="18" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-server" x="182" y="22" width="36" height="36"/>
<text class="chip" x="262" y="40">접수 서버</text>
<rect class="line" x="16" y="112" width="180" height="272" rx="12"/>
<text class="label center" x="106" y="134">서부 보관소</text>
<rect class="line" x="204" y="112" width="180" height="272" rx="12"/>
<text class="label center" x="294" y="134">중부 보관소</text>
<path class="line" d="M191,61 L160,150" marker-end="url(#dz4)"/>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M191,61 L160,150"/></circle>
<text class="chip" x="108" y="86">조각 2 주세요</text>
<circle class="bad" cx="61" cy="176" r="26"/><use class="dp-toy" href="#dp-hard-drive" x="39.5" y="154.5" width="43" height="43"/>
<text class="alert" x="61" y="220">1번 고장</text>
<circle class="kafka" cx="151" cy="176" r="26"/><use class="dp-toy" href="#dp-hard-drive" x="129.5" y="154.5" width="43" height="43"/>
<text class="chip" x="151" y="220">2번</text>
<rect class="box" x="35" y="252" width="52" height="52" rx="13"/><use class="dp-toy" href="#dp-hard-drive" x="39.5" y="256.5" width="43" height="43"/>
<text class="chip" x="61" y="322">3번</text>
<rect class="box" x="125" y="252" width="52" height="52" rx="13"/><use class="dp-toy" href="#dp-hard-drive" x="129.5" y="256.5" width="43" height="43"/>
<text class="chip" x="151" y="322">4번</text>
<rect class="box" x="223" y="150" width="52" height="52" rx="13"/><use class="dp-toy" href="#dp-hard-drive" x="227.5" y="154.5" width="43" height="43"/>
<text class="chip" x="249" y="220">1번</text>
<rect class="box" x="313" y="150" width="52" height="52" rx="13"/><use class="dp-toy" href="#dp-hard-drive" x="317.5" y="154.5" width="43" height="43"/>
<text class="chip" x="339" y="220">2번</text>
<rect class="box" x="223" y="252" width="52" height="52" rx="13"/><use class="dp-toy" href="#dp-hard-drive" x="227.5" y="256.5" width="43" height="43"/>
<text class="chip" x="249" y="322">3번</text>
<rect class="box" x="313" y="252" width="52" height="52" rx="13"/><use class="dp-toy" href="#dp-hard-drive" x="317.5" y="256.5" width="43" height="43"/>
<text class="chip" x="339" y="322">4번</text>
<text class="small" x="106" y="362">네 대 모두 조각 2</text>
<text class="small" x="294" y="362">네 대 모두 조각 2</text>
<path class="rule" d="M200,118 L200,378"/>
</svg>
<ol class="steps">
<li>한 대가 고장 나면 옆 컴퓨터에서 읽어요</li>
<li>중부까지 복사하면 모두 여덟 벌이에요</li>
<li>지역이 멈추면 네 벌도 함께 못 써요</li>
</ol>
<p class="more">접수 서버(Block Server)는 앱과 보관소 사이에서 조각을 받아요 · 지역마다 4벌은 갓 올린 조각의 2023년 발표 기준이고 네 대가 한 건물인지는 공개 자료에서 못 찾았어요 · 오래된 조각은 <a href="{{ '/2026/12/16/dropbox-erasure-coding/' | relative_url }}">5편</a> · 참고: <a href="https://www.infoq.com/articles/dropbox-magic-pocket-exabyte-storage">Dropbox 발표 정리 (2023)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">저장 응답: 다른 지역의 복사를 기다릴까요?</h2>

<section class="slide">
<h3>중부의 확인까지 기다리면 답이 늦어져요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="같은 조각 저장을 두 방식으로 비교한 시간 막대 그림. 위는 서부에 저장한 뒤 중부로 조각을 보내고 확인이 돌아와야 접수 서버에 답한다. 아래는 서부 저장이 끝나면 바로 접수 서버에 답하고 중부 복사는 그 뒤에 한다. 시간 길이는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="146" rx="12"/>
<use class="dp-toy" href="#dp-warehouse" x="18" y="16" width="24" height="24"/><text class="label center" x="200" y="28">중부의 확인도 기다릴 때 (가정)</text>
<text class="chip" x="40" y="62">서부</text><text class="chip" x="40" y="96">중부</text>
<rect class="box" x="70" y="50" width="60" height="24" rx="4"/>
<rect class="bad" x="130" y="84" width="200" height="24" rx="4"/><text class="chip" x="230" y="96">조각 전송과 저장 확인</text>
<path class="line dash" d="M330,44 L330,118"/>
<text class="alert" x="276" y="136">저장 완료 응답</text>
<rect class="line" x="6" y="160" width="388" height="154" rx="12"/>
<use class="dp-toy" href="#dp-warehouse" x="18" y="170" width="24" height="24"/><text class="label center" x="200" y="182">서부에 저장하면 바로 답할 때 (Dropbox)</text>
<text class="chip" x="40" y="218">서부</text><text class="chip" x="40" y="252">중부</text>
<rect class="kafka" x="70" y="206" width="60" height="24" rx="4"/>
<path class="line dash" d="M130,200 L130,274"/>
<text class="chip" x="234" y="218">저장 완료 응답</text>
<rect class="new" x="130" y="240" width="200" height="24" rx="4"/><text class="chip" x="230" y="252">중부에 조각 복사</text>
<text class="small" x="200" y="296">시간 → (길이는 예시)</text>
<path class="rule" d="M12,156 L388,156"/>
</svg>
<ol class="steps">
<li>중부로 조각을 보내고 답을 받기까지 시간이 걸려요</li>
<li>서부는 저장을 마치면 접수 서버에 바로 답해요</li>
<li>복사 프로그램이 따로 중부에 조각을 보내요</li>
</ol>
<p class="more">2016년 자료에 따르면 다른 지역에도 1초 안에 복사했어요 · 답을 받은 뒤 순서표에 적어야 새 파일이 돼요 (<a href="{{ '/2026/12/16/dropbox-metadata/' | relative_url }}">2편</a>) · 참고: <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket: 복사 (2016)</a></p>
</section>

<section class="slide">
<h3>중부에 복사하기 전엔 서부에만 있어요</h3>
<svg class="dg" viewBox="0 0 400 368" role="img" aria-label="새 조각 2번이 중부로 복사되기 전에 서부가 멈춘 두 경우를 비교한 그림. 위는 전기나 통신만 끊겨 조각이 서부에 남아 있지만 서부가 돌아올 때까지 받지 못한다. 아래는 서부 디스크까지 망가져 조각을 되찾지 못할 수 있다">
<rect class="line" x="6" y="6" width="388" height="174" rx="12"/>
<text class="label center" x="200" y="28">전기나 통신만 끊기면</text>
<circle class="bad" cx="80" cy="72" r="28"/><use class="dp-toy" href="#dp-warehouse" x="57" y="49" width="46" height="46"/>
<rect class="box" x="292" y="44" width="56" height="56" rx="14"/><use class="dp-toy" href="#dp-warehouse" x="297" y="49" width="46" height="46"/>
<text class="chip" x="80" y="114">서부 꺼짐</text>
<text class="chip" x="320" y="114">중부</text>
<path class="line" d="M112,72 L186,72"/>
<circle class="bad" cx="200" cy="72" r="12"/><use class="ic" href="#i-x" x="193" y="65" width="14" height="14"/>
<text class="chip" x="200" y="48">복사 전</text>
<rect class="kafka" x="30" y="126" width="100" height="28" rx="6"/>
<text class="chip" x="80" y="140">2번(새)</text>
<rect class="line dash" x="270" y="126" width="100" height="28" rx="6"/>
<text class="chip" x="320" y="140">아직 없음</text>
<text class="alert" x="200" y="166">돌아올 때까지 못 받아요</text>
<rect class="line" x="6" y="188" width="388" height="174" rx="12"/>
<text class="label center" x="200" y="210">서부의 사본이 모두 망가지면</text>
<circle class="bad" cx="80" cy="254" r="28"/><use class="dp-toy" href="#dp-warehouse" x="57" y="231" width="46" height="46"/>
<rect class="box" x="292" y="226" width="56" height="56" rx="14"/><use class="dp-toy" href="#dp-warehouse" x="297" y="231" width="46" height="46"/>
<text class="chip" x="80" y="296">서부 망가짐</text>
<text class="chip" x="320" y="296">중부</text>
<path class="line" d="M112,254 L186,254"/>
<circle class="bad" cx="200" cy="254" r="12"/><use class="ic" href="#i-x" x="193" y="247" width="14" height="14"/>
<text class="chip" x="200" y="230">복사 전</text>
<rect class="bad" x="30" y="308" width="100" height="28" rx="6"/>
<text class="chip" x="80" y="322">2번(새)</text>
<circle class="bad" cx="146" cy="322" r="11"/><use class="ic" href="#i-x" x="139" y="315" width="14" height="14"/>
<rect class="line dash" x="270" y="308" width="100" height="28" rx="6"/>
<text class="chip" x="320" y="322">아직 없음</text>
<text class="alert" x="200" y="348">되찾지 못할 수 있어요</text>
<path class="rule" d="M12,184 L388,184"/>
</svg>
<ol class="steps">
<li>서부가 정전되면 복구될 때까지 못 받아요</li>
<li>서부의 사본이 다 망가지면 조각을 잃을 수 있어요</li>
<li>복사가 끝난 조각은 중부에서 받아요</li>
</ol>
<p class="more">두 경우는 복사 방식에서 따져 본 거예요. 이때의 처리 방법은 공식 글에서 못 찾았어요 · Dropbox는 조각을 잃을 확률을 계산할 때 복사에 걸리는 시간도 고려해요 · 참고: <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket (2016)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">고장: 다른 지역에서 꺼내요</h2>

<section class="slide">
<h3>서부의 응답이 늦으면 중부에도 요청해요</h3>
<svg class="dg" viewBox="0 0 400 370" role="img" aria-label="순서 그림. 노트북의 요청을 받은 접수 서버가 1 서부 보관소에 조각 2를 요청한다. 2 서부의 답이 실패하거나 정해 둔 시간이 지나도 오지 않는다. 3 접수 서버가 중부 보관소에도 조각 2를 요청한다. 4 중부 보관소가 조각 2를 보내 준다. 5 접수 서버가 노트북에 조각 2를 보낸다">
<defs><marker id="dz10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="358" rx="12"/>
<circle class="me" cx="46" cy="40" r="22"/><use class="dp-toy" href="#dp-laptop" x="28" y="22" width="36" height="36"/><text class="chip" x="46" y="78">노트북</text>
<rect class="box" x="122" y="18" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-server" x="126" y="22" width="36" height="36"/><text class="chip" x="144" y="78">접수 서버</text>
<circle class="bad" cx="250" cy="40" r="22"/><use class="dp-toy" href="#dp-warehouse" x="232" y="22" width="36" height="36"/><text class="chip" x="250" y="78">서부 (문제)</text>
<circle class="kafka" cx="350" cy="40" r="22"/><use class="dp-toy" href="#dp-warehouse" x="332" y="22" width="36" height="36"/><text class="chip" x="350" y="78">중부 보관소</text>
<path class="line dash" d="M46,94 L46,350"/>
<path class="line dash" d="M144,94 L144,350"/>
<path class="line dash" d="M250,94 L250,350"/>
<path class="line dash" d="M350,94 L350,350"/>
<text class="chip" x="95" y="100">파일 요청</text>
<path class="line" d="M46,114 L144,114" marker-end="url(#dz10)"/>
<text class="chip" x="197" y="110">① 조각 2 요청</text>
<path class="line" d="M144,128 L250,128" marker-end="url(#dz10)"/>
<rect class="bad" x="68" y="146" width="152" height="28" rx="6"/><text class="chip" x="144" y="160">② 답이 없거나 늦음</text>
<text class="chip" x="197" y="208">③ 중부에도 요청</text>
<path class="line" d="M144,226 L350,226" marker-end="url(#dz10)"/>
<text class="chip" x="300" y="262">④ 조각 2</text>
<path class="line" d="M350,276 L144,276" marker-end="url(#dz10)"/>
<text class="chip" x="95" y="308">⑤ 조각 2</text>
<path class="line" d="M144,326 L46,326" marker-end="url(#dz10)"/>
<circle class="packet" r="5"><animateMotion dur="2.8s" repeatCount="indefinite" path="M144,226 L350,226 L350,276 L144,276 L144,326 L46,326"/></circle>
</svg>
<ol class="steps">
<li>자주 보는 조각은 한 지역에 먼저 물어요</li>
<li>나는 지역을 고르지 않아도 돼요</li>
<li>중부에 복사된 조각이어야 받아요</li>
</ol>
<p class="more">2019년 설명이에요. 누가 다시 묻는지는 글에 없어 접수 서버로 그렸어요 · 오래 안 여는 조각은 읽는 법이 달라요 (<a href="{{ '/2026/12/16/dropbox-erasure-coding/' | relative_url }}">5편</a>) · 참고: <a href="https://dropbox.tech/infrastructure/how-we-optimized-magic-pocket-for-cold-storage">오래된 파일 저장 (2019)</a></p>
</section>

<section class="slide">
<h3>멈췄던 지역은 빠진 조각을 다시 받아요</h3>
<svg class="dg" viewBox="0 0 400 310" role="img" aria-label="중부가 멈춘 동안 생긴 새 조각 2번은 서부에만 있다. 중부가 돌아오면 1 복사 담당 프로그램이 서부에서 읽고 2 중부로 옮긴다. 3 검사 프로그램이 순서표 장부를 훑고 4 두 지역에 조각이 있는지 확인한다">
<defs><marker id="dz11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="298" rx="12"/>
<text class="small" x="340" y="24">돌아왔어요</text>
<rect class="box" x="30" y="36" width="60" height="60" rx="15"/><use class="dp-toy" href="#dp-warehouse" x="35.5" y="41.5" width="49" height="49"/>
<circle class="new" cx="200" cy="66" r="24"/><use class="ic" href="#i-refresh-cw" x="186" y="52" width="28" height="28"/>
<rect class="box" x="310" y="36" width="60" height="60" rx="15"/><use class="dp-toy" href="#dp-warehouse" x="315.5" y="41.5" width="49" height="49"/>
<text class="big" x="60" y="118">서부 보관소</text>
<text class="big" x="200" y="118">복사 담당</text>
<text class="big" x="340" y="118">중부 보관소</text>
<text class="chip" x="133" y="46">① 읽기</text>
<path class="line" d="M92,66 L172,66" marker-end="url(#dz11)"/>
<text class="chip" x="267" y="46">② 옮기기</text>
<path class="line" d="M226,66 L308,66" marker-end="url(#dz11)"/>
<rect class="kafka" x="234" y="76" width="64" height="24" rx="6"/><text class="chip" x="266" y="88">2번(새)</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M92,66 L308,66"/></circle>
<rect class="box" x="34" y="210" width="52" height="52" rx="13"/><use class="dp-toy" href="#dp-clipboard-list" x="38.5" y="214.5" width="43" height="43"/><text class="chip" x="60" y="280">순서표 장부</text>
<circle class="new" cx="200" cy="236" r="28"/><use class="ic" href="#i-search-check" x="182" y="218" width="36" height="36"/><text class="big" x="200" y="284">검사 프로그램</text>
<text class="chip" x="130" y="216">③ 훑기</text>
<path class="line" d="M90,236 L168,236" marker-end="url(#dz11)"/>
<path class="line dash" d="M178,214 L96,134" marker-end="url(#dz11)"/>
<path class="line dash" d="M222,214 L304,134" marker-end="url(#dz11)"/>
<text class="chip" x="92" y="174">④ 확인</text>
<text class="chip" x="308" y="174">④ 확인</text>
</svg>
<ol class="steps">
<li>중부가 멈춘 동안엔 서부에만 새 조각이 생겨요</li>
<li>중부가 복구되면 새 조각을 중부로 복사해요</li>
<li>조각이 두 지역에 다 있는지도 검사해요</li>
</ol>
<p class="more">이번에는 중부가 멈췄던 경우예요 · 참고: <a href="https://dropbox.tech/infrastructure/pocket-watch">Pocket watch (2016)</a> · <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">순서표: 파일 이름은 어느 지역에서 바꿀까요?</h2>

<section class="slide">
<h3>두 지역에서 따로 바꾸면 이름이 달라져요</h3>
<svg class="dg" viewBox="0 0 400 258" role="img" aria-label="가상의 예시다. 두 사람이 같은 여행.mov의 이름을 동시에 바꾼다. 서부는 제주.mov로 중부는 부산.mov로 각각 확정해 두 장부의 이름이 달라진다.">
<defs><marker id="dz12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="190" height="246" rx="12"/>
<text class="label center" x="101" y="28">서부의 여행.mov</text>
<circle class="me" cx="101" cy="68" r="24"/><use class="dp-toy" href="#dp-laptop" x="81.5" y="48.5" width="39" height="39"/>
<path class="line" d="M101,94 L101,150" marker-end="url(#dz12)"/>
<text class="chip" x="152" y="122">제주.mov로</text>
<circle class="bad" cx="101" cy="176" r="24"/><use class="dp-toy" href="#dp-clipboard-list" x="81.5" y="156.5" width="39" height="39"/>
<text class="big" x="101" y="226">제주.mov</text>
<rect class="line" x="204" y="6" width="190" height="246" rx="12"/>
<text class="label center" x="299" y="28">중부의 여행.mov</text>
<circle class="me" cx="299" cy="68" r="24"/><use class="dp-toy" href="#dp-laptop" x="279.5" y="48.5" width="39" height="39"/>
<path class="line" d="M299,94 L299,150" marker-end="url(#dz12)"/>
<text class="chip" x="350" y="122">부산.mov로</text>
<circle class="bad" cx="299" cy="176" r="24"/><use class="dp-toy" href="#dp-clipboard-list" x="279.5" y="156.5" width="39" height="39"/>
<text class="big" x="299" y="226">부산.mov</text>
<path class="rule" d="M200,12 L200,246"/>
</svg>
<ol class="steps">
<li>두 사람이 여행.mov의 이름을 동시에 바꿔요 (예시)</li>
<li>각 지역이 따로 확정하면 장부가 서로 달라져요</li>
<li>어느 이름을 최종 이름으로 쓸지 정해야 해요</li>
</ol>
</section>

<section class="slide">
<h3>Dropbox는 한 지역에서 이름을 확정했어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="왼쪽 카드는 조각 보관소로 서부와 중부가 동시에 일한다. 오른쪽 카드는 순서표 담당으로 지역 하나가 일하고 다른 지역은 대기한다. 조각 보관소를 두 지역만 그린 것은 설명용 예시다">
<rect class="line" x="6" y="6" width="190" height="258" rx="12"/>
<text class="label center" x="101" y="30">조각 보관소</text>
<circle class="kafka" cx="101" cy="82" r="28"/><use class="dp-toy" href="#dp-warehouse" x="78" y="59" width="46" height="46"/><text class="chip" x="101" y="124">서부에서 조각 읽기</text>
<circle class="kafka" cx="101" cy="180" r="28"/><use class="dp-toy" href="#dp-warehouse" x="78" y="157" width="46" height="46"/><text class="chip" x="101" y="222">중부에서 조각 읽기</text>
<text class="small" x="101" y="248">동시에 일해요</text>
<rect class="line" x="204" y="6" width="190" height="258" rx="12"/>
<text class="label center" x="299" y="30">순서표 담당</text>
<circle class="kafka" cx="299" cy="82" r="28"/><use class="dp-toy" href="#dp-clipboard-list" x="276" y="59" width="46" height="46"/><text class="chip" x="299" y="124">한 지역에서 이름 확정</text>
<circle class="new" cx="299" cy="180" r="28"/><use class="dp-toy" href="#dp-clipboard-list" x="276" y="157" width="46" height="46"/><text class="chip" x="299" y="222">다른 지역에 장부 복사</text>
<text class="small" x="299" y="248">대기 중인 사본</text>
<path class="rule" d="M200,12 L200,262"/>
</svg>
<ol class="steps">
<li>장부에 파일 이름과 조각 순서(메타데이터)를 적어요</li>
<li>한 곳에서 두 요청의 순서를 정할 수 있어요</li>
<li>다른 지역은 장부를 복사해 두고 대기했어요</li>
</ol>
<p class="more">2022년 공개 자료 기준이에요. 두 지역에서 빠르게 쓰면서 같은 결과를 보여 주기가 어려웠어요 · 순서표(메타데이터) 구조는 <a href="{{ '/2026/12/16/dropbox-metadata/' | relative_url }}">2편</a> · 참고: <a href="https://dropbox.tech/infrastructure/disaster-readiness-test-failover-blackhole-sjc">데이터센터 차단 실험</a></p>
</section>

<section class="slide">
<h3>복사 전에 멈추면 옛 이름만 남을 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 378" role="img" aria-label="한 지역에서 여행.mov를 제주.mov로 바꾼 뒤 새 이름을 복사하기 전에 그 지역이 멈춘다. 대기 지역에는 여행.mov로 남아 있다. 지역과 이름은 예시다">
<defs><marker id="dz14" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="160" rx="12"/>
<text class="label center" x="200" y="28">이름을 바꾼 직후</text>
<circle class="kafka" cx="80" cy="66" r="28"/><use class="dp-toy" href="#dp-clipboard-list" x="57" y="43" width="46" height="46"/>
<circle class="new" cx="320" cy="66" r="28"/><use class="dp-toy" href="#dp-clipboard-list" x="297" y="43" width="46" height="46"/>
<text class="big" x="80" y="112">맡은 지역</text>
<text class="big" x="320" y="112">대기 지역</text>
<text class="chip" x="200" y="50">새 이름 복사</text>
<path class="line" d="M116,66 L284,66" marker-end="url(#dz14)"/>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M116,66 L284,66"/></circle>
<rect class="box" x="20" y="128" width="120" height="28" rx="6"/>
<text class="chip" x="80" y="142">제주.mov</text>
<rect class="box" x="260" y="128" width="120" height="28" rx="6"/>
<text class="chip" x="320" y="142">여행.mov</text>
<rect class="line" x="6" y="174" width="388" height="198" rx="12"/>
<text class="label center" x="200" y="196">맡은 지역이 갑자기 멈추면</text>
<circle class="bad" cx="80" cy="240" r="28"/><use class="dp-toy" href="#dp-clipboard-list" x="57" y="217" width="46" height="46"/>
<circle class="kafka" cx="320" cy="240" r="28"/><use class="dp-toy" href="#dp-clipboard-list" x="297" y="217" width="46" height="46"/>
<text class="big" x="80" y="286">멈춤</text>
<text class="big" x="320" y="286">대기 지역</text>
<text class="chip" x="200" y="216">새 이름 전송 실패</text>
<path class="line" d="M116,240 L186,240"/>
<circle class="bad" cx="200" cy="240" r="12"/><use class="ic" href="#i-x" x="193" y="233" width="14" height="14"/>
<rect class="box" x="20" y="304" width="120" height="28" rx="6"/>
<text class="chip" x="80" y="318">제주.mov</text>
<rect class="box" x="260" y="304" width="120" height="28" rx="6"/>
<text class="chip" x="320" y="318">여행.mov</text>
<text class="alert" x="200" y="354">대기 지역에는 옛 이름만 있어요</text>
<path class="rule" d="M12,170 L388,170"/>
</svg>
<ol class="steps">
<li>여행.mov를 제주.mov로 바꿨어요 (예시)</li>
<li>대기 지역에는 아직 옛 이름만 있어요</li>
<li>이때는 대기 지역이 바로 일을 맡기 어려워요</li>
</ol>
<p class="more">새 이름을 적은 디스크가 모두 망가지면 변경 기록을 잃을 수 있다는 예시예요 · 참고: <a href="https://dropbox.tech/infrastructure/disaster-readiness-test-failover-blackhole-sjc">데이터센터 차단 실험 (2022)</a></p>
</section>

<section class="slide">
<h3>2021년에는 한 지역의 선을 뽑아 봤어요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="원래 순서표를 맡던 지역의 데이터센터 3곳은 네트워크 선이 뽑혀 끊겨 있고, 미리 준비한 다른 지역의 서버가 노트북의 요청을 받는 그림. 2021년 11월 18일 30분 동안의 실험이다">
<defs><marker id="dz15" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="248" rx="12"/>
<rect class="line dash" x="16" y="16" width="368" height="98" rx="12"/>
<text class="label center" x="200" y="36">원래 맡던 지역: 선 뽑음</text>
<circle class="bad" cx="90" cy="72" r="22"/><use class="ic" href="#i-unplug" x="76" y="58" width="28" height="28"/><text class="chip" x="90" y="104">건물 1</text>
<circle class="bad" cx="200" cy="72" r="22"/><use class="ic" href="#i-unplug" x="186" y="58" width="28" height="28"/><text class="chip" x="200" y="104">건물 2</text>
<circle class="bad" cx="310" cy="72" r="22"/><use class="ic" href="#i-unplug" x="296" y="58" width="28" height="28"/><text class="chip" x="310" y="104">건물 3</text>
<circle class="me" cx="70" cy="174" r="26"/><use class="dp-toy" href="#dp-laptop" x="48.5" y="152.5" width="43" height="43"/><text class="big" x="70" y="226">노트북</text>
<circle class="kafka" cx="320" cy="174" r="30"/><use class="dp-toy" href="#dp-server" x="295.5" y="149.5" width="49" height="49"/><text class="big" x="320" y="226">다른 지역</text>
<text class="chip" x="190" y="152">요청은 여기로</text>
<path class="line" d="M102,174 L282,174" marker-end="url(#dz15)"/>
<circle class="packet" r="5"><animateMotion dur="2s" repeatCount="indefinite" path="M102,174 L282,174"/></circle>
</svg>
<ol class="steps">
<li>먼저 대기 지역에 장부 관리를 넘겼어요</li>
<li>30분 동안 전체 접속률은 떨어지지 않았어요</li>
<li>갑자기 멈춘 상황을 시험한 건 아니에요</li>
</ol>
<p class="more">2021년 11월 18일, 데이터센터 시설 3곳. 일부 내부 서비스에는 뜻밖의 영향이 있었어요 · 참고: <a href="https://dropbox.tech/infrastructure/disaster-readiness-test-failover-blackhole-sjc">That time we unplugged a data center (2022)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 대가와 조심할 점</h2>

<section class="slide">
<h3>두 지역에 두면 자리가 두 배 들어요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="4MB짜리 조각 2를 보관하는 자리 비교. 왼쪽은 한 지역에 4벌을 두어 16MB를 쓰고 오른쪽은 두 지역에 4벌씩 두어 32MB를 쓴다. 압축하기 전 설명용 계산이다">
<rect class="line" x="6" y="6" width="190" height="218" rx="12"/>
<text class="label center" x="101" y="28">한 지역</text>
<rect class="box" x="73" y="46" width="56" height="56" rx="14"/><use class="dp-toy" href="#dp-warehouse" x="78" y="51" width="46" height="46"/>
<rect class="box" x="73" y="112" width="26" height="26" rx="6"/>
<text class="chip" x="86" y="125">2</text>
<rect class="box" x="103" y="112" width="26" height="26" rx="6"/>
<text class="chip" x="116" y="125">2</text>
<rect class="box" x="73" y="142" width="26" height="26" rx="6"/>
<text class="chip" x="86" y="155">2</text>
<rect class="box" x="103" y="142" width="26" height="26" rx="6"/>
<text class="chip" x="116" y="155">2</text>
<text class="big" x="101" y="200">16MB</text>
<rect class="line" x="204" y="6" width="190" height="218" rx="12"/>
<text class="label center" x="299" y="28">두 지역</text>
<circle class="kafka" cx="256" cy="74" r="28"/><use class="dp-toy" href="#dp-warehouse" x="233" y="51" width="46" height="46"/>
<circle class="kafka" cx="342" cy="74" r="28"/><use class="dp-toy" href="#dp-warehouse" x="319" y="51" width="46" height="46"/>
<rect class="box" x="228" y="112" width="26" height="26" rx="6"/>
<text class="chip" x="241" y="125">2</text>
<rect class="box" x="258" y="112" width="26" height="26" rx="6"/>
<text class="chip" x="271" y="125">2</text>
<rect class="box" x="314" y="112" width="26" height="26" rx="6"/>
<text class="chip" x="327" y="125">2</text>
<rect class="box" x="344" y="112" width="26" height="26" rx="6"/>
<text class="chip" x="357" y="125">2</text>
<rect class="box" x="228" y="142" width="26" height="26" rx="6"/>
<text class="chip" x="241" y="155">2</text>
<rect class="box" x="258" y="142" width="26" height="26" rx="6"/>
<text class="chip" x="271" y="155">2</text>
<rect class="box" x="314" y="142" width="26" height="26" rx="6"/>
<text class="chip" x="327" y="155">2</text>
<rect class="box" x="344" y="142" width="26" height="26" rx="6"/>
<text class="chip" x="357" y="155">2</text>
<text class="big" x="299" y="200">32MB</text>
<path class="rule" d="M200,12 L200,222"/>
</svg>
<ol class="steps">
<li>4MB짜리 조각을 여덟 벌 두면 32MB예요</li>
<li>12MB 파일이면 96MB를 써요 (예시)</li>
<li>한 지역이 멈춰도 읽을 수 있게 공간을 더 써요</li>
</ol>
<p class="more">압축 전 계산이에요 · 오래 안 여는 조각은 자리를 덜 쓰게 나눠 둬요 (<a href="{{ '/2026/12/16/dropbox-erasure-coding/' | relative_url }}">5편</a>)</p>
</section>

<section class="slide">
<h3>지역이 둘이어도 잘못 지운 건 못 막아요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="내가 노트북에서 여행.mov를 지우자 맡은 지역의 순서표에 지움이 적히고, 대기 지역의 순서표도 따라서 지움을 적는다">
<defs><marker id="dz13" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<circle class="me" cx="200" cy="46" r="24"/><use class="dp-toy" href="#dp-laptop" x="180.5" y="26.5" width="39" height="39"/>
<text class="chip" x="282" y="46">① 내가 지움</text>
<path class="line" d="M178,60 L110,114" marker-end="url(#dz13)"/>
<circle class="kafka" cx="80" cy="132" r="28"/><use class="dp-toy" href="#dp-clipboard-list" x="57" y="109" width="46" height="46"/>
<circle class="new" cx="320" cy="132" r="28"/><use class="dp-toy" href="#dp-clipboard-list" x="297" y="109" width="46" height="46"/>
<path class="line" d="M116,132 L284,132" marker-end="url(#dz13)"/>
<text class="chip" x="200" y="116">② 따라 적음</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M116,132 L284,132"/></circle>
<text class="big" x="80" y="180">맡은 지역</text>
<text class="big" x="320" y="180">대기 지역</text>
<rect class="bad" x="20" y="200" width="120" height="30" rx="6"/>
<text class="chip" x="80" y="215">여행.mov 지움</text>
<rect class="bad" x="260" y="200" width="120" height="30" rx="6"/>
<text class="chip" x="320" y="215">여행.mov 지움</text>
</svg>
<ol class="steps">
<li>지웠다는 기록도 다른 지역에 복사돼요</li>
<li>보관 기간 안이면 내가 되살릴 수 있어요</li>
<li>되살릴 수 있는 기간은 요금제마다 달라요</li>
</ol>
<p class="more">이전 버전은 <a href="{{ '/2026/12/16/dropbox-metadata/' | relative_url }}">2편</a>에서 봐요 · 참고: <a href="https://help.dropbox.com/delete-restore/deleted-files">지운 파일 되살리기</a></p>
</section>

<section class="slide">
<h3>접속이 끊기면 받아 둔 파일을 써요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="내 노트북과 Dropbox 서버 사이의 연결이 끊겨 있다. 노트북에 미리 받아 둔 여행.mov는 그대로 열 수 있다">
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<circle class="me" cx="80" cy="76" r="32"/><use class="dp-toy" href="#dp-laptop" x="54" y="50" width="52" height="52"/>
<rect class="box" x="288" y="44" width="64" height="64" rx="16"/><use class="dp-toy" href="#dp-server" x="294" y="50" width="52" height="52"/>
<path class="line dash" d="M120,76 L182,76"/>
<circle class="bad" cx="200" cy="76" r="18"/><use class="ic" href="#i-wifi-off" x="189" y="65" width="22" height="22"/>
<path class="line dash" d="M218,76 L280,76"/>
<text class="chip" x="200" y="44">연결 끊김</text>
<text class="big" x="80" y="134">내 노트북</text>
<text class="big" x="320" y="134">Dropbox 서버</text>
<rect class="new" x="30" y="158" width="100" height="32" rx="6"/>
<text class="chip" x="80" y="174">여행.mov</text>
<text class="small" x="254" y="174">받아 둔 파일은 열려요</text>
</svg>
<ol class="steps">
<li>지역이 여럿이어도 내 인터넷은 지키지 못해요</li>
<li>그때 고친 내용은 연결되면 올라가요</li>
<li>받아 두지 않은 파일은 연결돼야 열려요</li>
</ol>
<p class="more">다시 맞추는 방법은 <a href="{{ '/2026/12/16/dropbox-sync/' | relative_url }}">3편</a>에서 봐요 · 참고: <a href="https://aem.dropbox.com/cms/content/dam/dropbox/www/en-us/business/solutions/solutions/dfb_security_whitepaper.pdf">Dropbox 보안 백서</a></p>
</section>
</div>

</div>
