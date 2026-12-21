---
layout: post
product_ui: true
design: night
title: "선반을 왜 칸으로 나눌까? 택배 물류센터로 이해하는 Kafka 토픽과 파티션"
description: "그림으로 보는 Kafka 토픽과 파티션: 선반을 칸으로 나눠야 여럿이 함께 읽는 이유, 키로 칸을 고르는 방법, 순서가 지켜지는 범위, 칸 수를 늘리고 정할 때 조심할 점을 동화책처럼 설명합니다."
date: 2026-11-15 13:00:00 +0900
series: kafka
episode: 2
summary: "파티션은 같은 팀이 나눠 읽는 선반(토픽) 안의 칸이에요. 같은 키의 소식은 같은 칸에 모여 차례가 지켜지지만 칸 수를 늘리면 새 소식이 다른 칸으로 갈 수 있어요."
youtube: KgLt0RLMcHM
---

<div class="lesson lesson-hierarchy storybook">
<div class="kafka-art">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
{% include kafka-art.html %}
<!-- kf-tp-calc(계산기), kf-tp-split(칸 수로 나누는 기계), kf-tp-gear(도우미 톱니), kf-tp-file(기록 파일)은 이 글에서 직접 그린 소품. 색은 kafka-art 클래스만 쓴다. -->
<symbol id="kf-tp-calc" viewBox="0 0 96 76"><rect class="kf-roof" x="0" y="0" width="96" height="76" rx="6"/><rect class="kf-paper" x="6" y="6" width="84" height="40" rx="3"/><rect class="kf-door" x="8" y="54" width="16" height="14" rx="2"/><rect class="kf-door" x="30" y="54" width="16" height="14" rx="2"/><rect class="kf-door" x="52" y="54" width="16" height="14" rx="2"/><rect class="kf-orange" x="74" y="54" width="16" height="14" rx="2"/></symbol>
<symbol id="kf-tp-split" viewBox="0 0 96 76"><rect class="kf-roof" x="0" y="0" width="96" height="58" rx="6"/><rect class="kf-paper" x="6" y="6" width="84" height="40" rx="3"/><path class="kf-roof" d="M8 58H28V76H8ZM38 58H58V76H38ZM68 58H88V76H68Z"/><rect class="kf-orange" x="42" y="62" width="12" height="10" rx="2"/></symbol>
<symbol id="kf-tp-gear" viewBox="0 0 24 24"><path class="kf-roof" d="M10 0H14V5H10ZM10 19H14V24H10ZM0 10H5V14H0ZM19 10H24V14H19Z"/><path class="kf-roof" transform="rotate(45 12 12)" d="M10 0H14V5H10ZM10 19H14V24H10ZM0 10H5V14H0ZM19 10H24V14H19Z"/><circle class="kf-roof" cx="12" cy="12" r="8"/><circle class="kf-orange" cx="12" cy="12" r="3.5"/></symbol>
<symbol id="kf-tp-file" viewBox="0 0 18 22"><path class="kf-paper" d="M1 1H12L17 6V21H1Z"/><path class="kf-slat" d="M1 1H12L17 6V21H1ZM12 1V6H17M4 11H14M4 15H14"/></symbol>
</defs>
</svg>
<!-- 기획: 1편의 주문 상자 A12~A18을 하나의 배치로 끝까지 쓴다. 키는 배송 지역이다. 용산은 칸 0(A12·A15), 강남은 칸 1(A13·A16·A18, 해시 7 ÷ 3 나머지 1), 마포는 칸 2(A14·A17). 칸 3개에서 4개로 늘리면 새 강남 주문 A19만 칸 3으로 간다. 키 없는 주문(A21~A26)은 "다른 예시"로 표시한다. 담당자가 선반에 "주세요"라고 하고, 선반이 "건네요". -->

<div class="slide-group">
<h2 class="slide-group-title">문제: 한 칸은 한 명만 읽어요</h2>

<section class="slide">
<h3>한 칸을 한 명이 읽으면 상자가 쌓여요</h3>
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="가게(프로듀서)가 칸이 하나뿐인 주문 선반에 주문 상자를 계속 맡긴다. 선반 한 줄에 A12, A13, A14와 그 뒤로 더 많은 상자가 늘어서 있고 모두 아직 못 읽은 상자다. 담당자(컨슈머) 한 명이 선반에 상자를 달라고 해 혼자 읽느라 못 읽은 상자가 계속 쌓인다. 주문 번호는 설명용 예시다">
<defs><marker id="tp1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="188" rx="12"/>
<g class="product-art">
<use href="#kf-shop" x="10" y="66" width="72" height="62.8"/>
<text class="big" x="46" y="146">가게</text><text class="small" x="46" y="166">프로듀서</text>
<path class="line" d="M86,100 L120,100" marker-end="url(#tp1)"/>
<text class="chip" x="102" y="86">맡겨요</text>
<text class="chip" x="194" y="40">칸이 하나뿐인 주문 선반</text>
<rect class="kf-metal" x="126" y="60" width="4" height="60"/><rect class="kf-metal" x="262" y="60" width="4" height="60"/>
<use href="#kf-box" x="134" y="83.5" width="36" height="31.5"/><text class="chip" x="149" y="103.4">A12</text><use href="#kf-box" x="170" y="83.5" width="36" height="31.5"/><text class="chip" x="185" y="103.4">A13</text><use href="#kf-box" x="206" y="83.5" width="36" height="31.5"/><text class="chip" x="221" y="103.4">A14</text>
<text class="chip" x="252" y="100">⋯</text>
<rect class="kf-metal" x="126" y="115" width="140" height="5"/>
<path class="seam" fill="none" d="M134,127 L134,133 L258,133 L258,127"/>
<text class="chip" x="196" y="150">아직 못 읽음 · 계속 쌓여요</text>
<path class="line" d="M330,100 L270,100" marker-end="url(#tp1)"/>
<text class="chip" x="300" y="86">달라고 해요</text>
<use href="#kf-worker" x="336" y="76" width="30" height="48.0"/>
<text class="big" x="351" y="144">담당자</text><text class="small" x="351" y="164">컨슈머</text>
<circle class="packet" r="5"><animateMotion dur="1.2s" repeatCount="indefinite" path="M86,100 L120,100"/></circle>
</g>
</svg>
<ol class="steps">
<li>가게(프로듀서)는 쉬지 않고 주문을 맡겨요</li>
<li>담당자(컨슈머) 한 명이 읽는 속도에는 한계가 있어요</li>
<li>맡기는 양이 더 많으면 못 읽은 상자가 쌓여요</li>
</ol>
</section>

<section class="slide">
<h3>담당자를 늘려도 칸이 하나면 한 명만 일해요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="위아래 두 칸 그림. 위 칸은 가정이다. 만약 담당자 둘이 칸이 하나뿐인 선반을 같이 읽으면 센터의 팀 기록에 적힌 다음 번호 1번 하나를 둘 다 보고 A13 상자를 달라고 해 한 명은 처리하고 다른 한 명은 또 처리해 중복이 된다. 아래 칸은 실제 동작이다. 그래서 Kafka는 담당자를 둘 더 늘려도 한 명만 1번 A13을 읽고 늘린 두 명은 쉰다. 번호는 설명용 예시다">
<defs><marker id="tp2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="318" rx="12"/>
<g class="product-art">
<rect class="line dash" x="12" y="12" width="376" height="152" rx="8"/>
<text class="label" x="22" y="30">만약 둘이 같이 읽으면</text>
<rect class="kf-metal" x="24" y="50" width="4" height="52"/><rect class="kf-metal" x="172" y="50" width="4" height="52"/>
<rect class="highlight" x="78" y="56" width="46" height="44" rx="4"/>
<use href="#kf-box" x="34" y="62" width="40" height="35.0"/><text class="chip" x="50.7" y="84.1">A12</text><use href="#kf-box" x="80" y="62" width="40" height="35.0"/><text class="chip" x="96.7" y="84.1">A13</text><use href="#kf-box" x="126" y="62" width="40" height="35.0"/><text class="chip" x="142.7" y="84.1">A14</text>
<rect class="kf-metal" x="24" y="97" width="152" height="5"/>
<text class="chip" x="96.7" y="114">1번</text>
<text class="chip" x="100" y="138">센터의 팀 기록: 다음은 1번</text>
<use href="#kf-worker" x="292" y="44" width="26" height="41.6"/>
<rect class="selected" x="324" y="54" width="60" height="22" rx="11"/><text class="chip white" x="354" y="65">A13 처리</text>
<use href="#kf-worker" x="292" y="104" width="26" height="41.6"/>
<rect class="highlight" x="324" y="114" width="60" height="22" rx="11"/><text class="chip" x="354" y="125">A13 중복</text>
<path class="line" d="M286,62 L126,56" marker-end="url(#tp2)"/><text class="chip" x="234" y="44">1번 주세요</text>
<path class="line dash" d="M286,125 L126,96" marker-end="url(#tp2)"/><text class="chip" x="220" y="134">1번 주세요</text>
<path class="rule" d="M12,174 L388,174"/>
<text class="label" x="22" y="190">그래서 Kafka는</text>
<rect class="kf-metal" x="24" y="206" width="4" height="52"/><rect class="kf-metal" x="172" y="206" width="4" height="52"/>
<rect class="highlight" x="78" y="212" width="46" height="44" rx="4"/>
<use href="#kf-box" x="34" y="218" width="40" height="35.0"/><text class="chip" x="50.7" y="240.1">A12</text><use href="#kf-box" x="80" y="218" width="40" height="35.0"/><text class="chip" x="96.7" y="240.1">A13</text><use href="#kf-box" x="126" y="218" width="40" height="35.0"/><text class="chip" x="142.7" y="240.1">A14</text>
<rect class="kf-metal" x="24" y="253" width="152" height="5"/>
<text class="chip" x="96.7" y="270">1번</text>
<use href="#kf-worker" x="294" y="196" width="24" height="38.4"/>
<rect class="selected" x="324" y="204" width="60" height="22" rx="11"/><text class="chip white" x="354" y="215">A13 처리</text>
<use href="#kf-worker" x="294" y="238" width="24" height="38.4"/><text class="chip" x="354" y="257">+1 쉬어요</text>
<use href="#kf-worker" x="294" y="280" width="24" height="38.4"/><text class="chip" x="354" y="299">+1 쉬어요</text>
<path class="line" d="M288,215 L126,212" marker-end="url(#tp2)"/><text class="chip" x="234" y="200">1번 주세요</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M288,215 L126,212"/></circle>
</g>
</svg>
<ol class="steps">
<li>같은 팀(컨슈머 그룹)에서 한 칸은 한 명만 맡아요</li>
<li>센터는 팀마다 칸 하나에 다음 번호(오프셋) 하나만 적어요</li>
<li>둘이 읽으면 번호가 하나라 둘 다 1번을 처리해요 (예시)</li>
</ol>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>1편에서 본 링크드인의 문제는 많은 활동 기록을 여러 시스템에 전하는 것이었어요. Kafka의 공식 설계 문서는 큰 데이터 흐름을 여러 서버에 나눠 담고 여러 컨슈머가 함께 처리할 수 있게 하는 것을 목표로 설명해요.</p>
<p>토픽 전체를 하나의 줄로 묶으면 한 번에 처리하는 양을 늘릴 때 그 줄이 한계가 돼요. 파티션은 줄을 여러 개로 나누고 각 줄 안의 차례를 유지하는 선택이에요.</p>
<p>참고: <a href="https://kafka.apache.org/41/design/design/#motivation">Apache Kafka 4.1: 설계 동기</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">칸: 선반을 나눠 함께 읽어요</h2>

<section class="slide">
<h3>선반을 칸으로 나누면 여럿이 함께 읽어요</h3>
<svg class="dg" viewBox="0 0 400 344" role="img" aria-label="주문 선반(토픽)을 칸(파티션) 0, 1, 2 세 단으로 나눴다. 칸 0에는 A12와 A15, 칸 1에는 A13, A16, A18, 칸 2에는 A14와 A17 상자가 있다. 재고 팀의 담당자 1, 2, 3이 칸을 하나씩 맡아 각자 자기 칸에 상자를 달라고 하며 함께 읽는다. 어느 칸에 둘지는 다음 장의 키로 정한다. 아래에는 담당자가 둘이면 담당자 1이 칸 0, 담당자 2가 칸 1과 칸 2를 함께 맡는 작은 선반 장면이 있다. 주문 번호는 설명용 예시다">
<defs><marker id="tp3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="332" rx="12"/>
<g class="product-art">
<text class="label center" x="137" y="24">주문 선반 (토픽)</text>
<text class="label center" x="340" y="24">재고 팀</text>
<rect class="kf-metal" x="56" y="40" width="5" height="206"/><rect class="kf-metal" x="214" y="40" width="5" height="206"/>
<text class="chip" x="32" y="78">칸 0</text>
<use href="#kf-box" x="66" y="57.5" width="44" height="38.5"/><text class="chip" x="84.3" y="81.8">A12</text><use href="#kf-box" x="112" y="57.5" width="44" height="38.5"/><text class="chip" x="130.3" y="81.8">A15</text>
<rect class="kf-metal" x="56" y="96" width="163" height="5"/>
<text class="chip" x="32" y="148">칸 1</text>
<use href="#kf-box" x="66" y="127.5" width="44" height="38.5"/><text class="chip" x="84.3" y="151.8">A13</text><use href="#kf-box" x="112" y="127.5" width="44" height="38.5"/><text class="chip" x="130.3" y="151.8">A16</text><use href="#kf-box" x="158" y="127.5" width="44" height="38.5"/><text class="chip" x="176.3" y="151.8">A18</text>
<rect class="kf-metal" x="56" y="166" width="163" height="5"/>
<text class="chip" x="32" y="218">칸 2</text>
<use href="#kf-box" x="66" y="197.5" width="44" height="38.5"/><text class="chip" x="84.3" y="221.8">A14</text><use href="#kf-box" x="112" y="197.5" width="44" height="38.5"/><text class="chip" x="130.3" y="221.8">A17</text>
<rect class="kf-metal" x="56" y="236" width="163" height="5"/>
<use href="#kf-worker" x="296" y="56" width="26" height="41.6"/><text class="chip" x="358" y="77">담당자 1</text>
<use href="#kf-worker" x="296" y="126" width="26" height="41.6"/><text class="chip" x="358" y="147">담당자 2</text>
<use href="#kf-worker" x="296" y="196" width="26" height="41.6"/><text class="chip" x="358" y="217">담당자 3</text>
<path class="line" d="M292,77 L223,77" marker-end="url(#tp3)"/><text class="chip" x="257" y="63">달라고 해요</text>
<path class="line" d="M292,147 L223,147" marker-end="url(#tp3)"/><text class="chip" x="257" y="133">달라고 해요</text>
<path class="line" d="M292,217 L223,217" marker-end="url(#tp3)"/><text class="chip" x="257" y="203">달라고 해요</text>
<text class="small" x="200" y="258">칸 = 파티션 · 어느 칸에 둘지는 다음 장의 키로 정해요</text>
<path class="rule" d="M12,266 L388,266"/>
<text class="chip" x="62" y="300">담당자가 둘이면</text>
<rect class="kf-metal" x="122" y="270" width="3" height="66"/><rect class="kf-metal" x="180" y="270" width="3" height="66"/>
<text class="chip" x="152" y="280">칸 0</text><rect class="kf-metal" x="122" y="289" width="61" height="3"/>
<text class="chip" x="152" y="302">칸 1</text><rect class="kf-metal" x="122" y="311" width="61" height="3"/>
<text class="chip" x="152" y="324">칸 2</text><rect class="kf-metal" x="122" y="333" width="61" height="3"/>
<use href="#kf-worker" x="200" y="270" width="18" height="28.8"/><text class="chip" x="290" y="284">담당자 1 · 칸 0</text>
<use href="#kf-worker" x="200" y="304" width="18" height="28.8"/><text class="chip" x="294" y="318">담당자 2 · 칸 1·2</text>
</g>
</svg>
<ol class="steps">
<li>선반(토픽)을 여러 칸(파티션)으로 나눠요</li>
<li>담당자마다 맡은 칸이 달라 서로 기다리지 않아요</li>
<li>한 명이 여러 칸을 맡을 수는 있어요</li>
</ol>
<p class="more">쉬던 담당자는 누가 멈추거나 칸이 늘면 일을 맡아요 · 배정과 상자 단위로 나눠 읽는 공유 그룹은 <a href="{{ '/2026/11/15/consumer-group/' | relative_url }}">4편 컨슈머 그룹</a> · 참고: <a href="https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html">Kafka 4.1: 그룹의 파티션 배정</a></p>
</section>

<section class="slide">
<h3>칸마다 상자 번호를 따로 매겨요</h3>
<svg class="dg" viewBox="0 0 400 338" role="img" aria-label="같은 선반의 세 칸에 자리 번호를 붙인 그림. 칸 0에는 0번 A12와 1번 A15, 칸 1에는 0번 A13, 1번 A16, 2번 A18, 칸 2에는 0번 A14와 1번 A17이 놓여 있다. 칸 0과 칸 1에 모두 1번이 있지만 A15와 A16으로 서로 다른 상자다. 주문 번호는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="326" rx="12"/>
<g class="product-art">
<text class="label" x="48" y="22">칸 0 (파티션 0)</text>
<rect class="kf-metal" x="40" y="34" width="5" height="253"/><rect class="kf-metal" x="355" y="34" width="5" height="253"/>
<use href="#kf-box" x="70" y="36" width="48" height="42"/><text class="chip" x="90" y="62.5">A12</text><use href="#kf-box" x="160" y="36" width="48" height="42"/><text class="chip" x="180" y="62.5">A15</text>
<rect class="kf-metal" x="40" y="78" width="320" height="5"/>
<text class="chip" x="90" y="98">0번</text>
<rect class="selected" x="162" y="88" width="36" height="20" rx="10"/><text class="chip white" x="180" y="98">1번</text>
<text class="chip" x="304" y="98">← 자리 번호</text>
<text class="label" x="48" y="126">칸 1 (파티션 1)</text>
<use href="#kf-box" x="70" y="138" width="48" height="42"/><text class="chip" x="90" y="164.5">A13</text><use href="#kf-box" x="160" y="138" width="48" height="42"/><text class="chip" x="180" y="164.5">A16</text><use href="#kf-box" x="250" y="138" width="48" height="42"/><text class="chip" x="270" y="164.5">A18</text>
<rect class="kf-metal" x="40" y="180" width="320" height="5"/>
<text class="chip" x="90" y="200">0번</text>
<rect class="selected" x="162" y="190" width="36" height="20" rx="10"/><text class="chip white" x="180" y="200">1번</text>
<text class="chip" x="270" y="200">2번</text>
<text class="label" x="48" y="228">칸 2 (파티션 2)</text>
<use href="#kf-box" x="70" y="240" width="48" height="42"/><text class="chip" x="90" y="266.5">A14</text><use href="#kf-box" x="160" y="240" width="48" height="42"/><text class="chip" x="180" y="266.5">A17</text>
<rect class="kf-metal" x="40" y="282" width="320" height="5"/>
<text class="chip" x="90" y="302">0번</text><text class="chip" x="180" y="302">1번</text>
<text class="small" x="200" y="324">색칠한 두 1번은 서로 다른 상자예요</text>
</g>
</svg>
<ol class="steps">
<li>센터는 칸 끝에 붙이며 번호(오프셋)를 매겨요</li>
<li>번호는 그 칸 안의 차례만 나타내요</li>
<li>번호로 두 칸 사이의 앞뒤는 정할 수 없어요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">칸 고르기: 같은 키는 같은 칸으로 가요</h2>

<section class="slide">
<h3>같은 키의 상자는 늘 같은 칸에 가요</h3>
<svg class="dg" viewBox="0 0 400 262" role="img" aria-label="키는 배송 지역이다. 상자마다 주문 번호가 적힌 송장과 키 꼬리표가 따로 붙어 있다. 가게(프로듀서)가 키를 보고 칸을 골라 보낸다. 용산 주문 A12와 A15는 칸 0, 강남 주문 A13, A16, A18은 칸 1, 마포 주문 A14와 A17은 칸 2에 놓인다. 칸 0, 1, 2는 위에서 아래로 놓인 선반 세 단이다. 같은 칸에 모여야 차례가 지켜진다. 어느 키가 어느 칸으로 가는지는 설명용 예시다">
<defs><marker id="tp4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="250" rx="12"/>
<g class="product-art">
<rect class="kf-paper" x="22" y="15" width="38" height="19" rx="3"/><text class="chip" x="41" y="24.5">용산</text><text class="chip" x="150" y="24.5">← 키 꼬리표 (배송 지역)</text>
<text class="chip" x="290" y="24">주문 선반</text>
<use href="#kf-shop" x="8" y="104" width="72" height="62.8"/>
<text class="big" x="44" y="186">가게</text><text class="small" x="44" y="206">프로듀서</text>
<rect class="kf-metal" x="196" y="40" width="5" height="189"/><rect class="kf-metal" x="380" y="40" width="5" height="189"/>
<rect class="kf-paper" x="205.3" y="37.5" width="38" height="19" rx="3"/><text class="chip" x="224.3" y="47">용산</text><rect class="kf-paper" x="251.3" y="37.5" width="38" height="19" rx="3"/><text class="chip" x="270.3" y="47">용산</text>
<use href="#kf-box" x="206" y="57.5" width="44" height="38.5"/><text class="chip" x="224.3" y="81.8">A12</text><use href="#kf-box" x="252" y="57.5" width="44" height="38.5"/><text class="chip" x="270.3" y="81.8">A15</text>
<text class="chip" x="362" y="78">칸 0</text>
<rect class="kf-metal" x="196" y="96" width="189" height="5"/>
<rect class="kf-paper" x="205.3" y="101.5" width="38" height="19" rx="3"/><text class="chip" x="224.3" y="111">강남</text><rect class="kf-paper" x="251.3" y="101.5" width="38" height="19" rx="3"/><text class="chip" x="270.3" y="111">강남</text>
<use href="#kf-box" x="206" y="121.5" width="44" height="38.5"/><text class="chip" x="224.3" y="145.8">A13</text><use href="#kf-box" x="252" y="121.5" width="44" height="38.5"/><text class="chip" x="270.3" y="145.8">A16</text>
<text class="chip" x="362" y="142">칸 1</text>
<rect class="kf-paper" x="297.3" y="101.5" width="38" height="19" rx="3"/><text class="chip" x="316.3" y="111">강남</text>
<use href="#kf-box" x="298" y="121.5" width="44" height="38.5"/><text class="chip" x="316.3" y="145.8">A18</text>
<rect class="kf-metal" x="196" y="160" width="189" height="5"/>
<rect class="kf-paper" x="205.3" y="165.5" width="38" height="19" rx="3"/><text class="chip" x="224.3" y="175">마포</text>
<use href="#kf-box" x="206" y="185.5" width="44" height="38.5"/><text class="chip" x="224.3" y="209.8">A14</text>
<rect class="kf-paper" x="251.3" y="165.5" width="38" height="19" rx="3"/><text class="chip" x="270.3" y="175">마포</text>
<use href="#kf-box" x="252" y="185.5" width="44" height="38.5"/><text class="chip" x="270.3" y="209.8">A17</text>
<text class="chip" x="362" y="206">칸 2</text>
<rect class="kf-metal" x="196" y="224" width="189" height="5"/>
<path class="line" d="M84,110 L120,110 L120,78 L192,78" marker-end="url(#tp4)"/><text class="chip" x="154" y="64">용산</text>
<path class="line" d="M84,142 L192,142" marker-end="url(#tp4)"/><text class="chip" x="152" y="128">강남</text>
<path class="line" d="M84,160 L120,160 L120,206 L192,206" marker-end="url(#tp4)"/><text class="chip" x="156" y="192">마포</text>
<text class="small" x="200" y="244">같은 칸에 모여야 차례가 지켜져요 (설명용 예시)</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M84,110 L120,110 L120,78 L192,78"/></circle>
<circle class="packet" r="5"><animateMotion dur="2.1s" repeatCount="indefinite" path="M84,142 L192,142"/></circle>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M84,160 L120,160 L120,206 L192,206"/></circle>
</g>
</svg>
<ol class="steps">
<li>가게는 보내기 전에 키를 보고 칸을 골라요</li>
<li>키는 배송 지역처럼 소식을 묶는 값이에요 (다른 값도 돼요)</li>
<li>같은 키는 한 담당자가 들어온 차례대로 읽어요</li>
</ol>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>키를 계산한 숫자로 칸 번호를 정해요</h3>
<svg class="dg" viewBox="0 0 400 214" role="img" aria-label="가게(프로듀서) 안에서 두 단계 계산이 일어난다. 송장에 키(배송 지역) 강남이 적힌 상자를 ① 숫자로 바꾸는 계산기(해시)에 넣으면 화면에 강남이 숫자 7로 바뀐다. ② 나누는 기계는 7을 칸 수 3으로 나눠 나머지 1을 보여 주고 출구 셋 가운데 칸 1 출구에 불이 들어온다. 칸 0, 1, 2 세 단 선반에서 칸 1(파티션 1)이 골라진다. 7과 칸 3개는 설명용 예시다">
<defs><marker id="tp5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="202" rx="12"/>
<g class="product-art">
<rect class="line dash" x="8" y="12" width="282" height="160" rx="8"/>
<use href="#kf-shop" x="18" y="20" width="50" height="43.6"/>
<text class="chip" x="176" y="38">가게(프로듀서)가 계산해요</text>
<use href="#kf-box" x="14" y="84" width="44" height="38.5"/><text class="chip" x="32.3" y="108.3">강남</text>
<text class="chip" x="50" y="146">키: 배송 지역</text>
<path class="line" d="M62,103 L96,103" marker-end="url(#tp5)"/><text class="chip" x="79" y="88">강남</text>
<use href="#kf-tp-calc" x="100" y="72" width="78" height="61.75"/>
<text class="chip" x="139" y="86.6">강남</text><text class="chip" x="139" y="99.6">→ 7</text>
<text class="chip" x="139" y="148">① 해시</text>
<path class="line" d="M182,103 L200,103" marker-end="url(#tp5)"/><text class="chip" x="191" y="60">해시 7</text>
<use href="#kf-tp-split" x="204" y="72" width="78" height="61.75"/>
<text class="chip" x="243" y="86.6">7 ÷ 3</text><text class="chip" x="243" y="99.6">나머지 1</text>
<text class="chip" x="243" y="148">② 나누기</text>
<path class="line" d="M286,103 L314,103" marker-end="url(#tp5)"/><text class="chip" x="304" y="88">칸 1</text>
<text class="chip" x="353" y="50">칸 3개</text>
<rect class="kf-metal" x="318" y="64" width="4" height="88"/><rect class="kf-metal" x="384" y="64" width="4" height="88"/>
<text class="chip" x="353" y="80">칸 0</text>
<rect class="kf-metal" x="318" y="92" width="70" height="4"/>
<rect class="selected" x="324" y="97" width="58" height="21" rx="4"/><text class="chip white" x="353" y="107.5">칸 1</text>
<rect class="kf-metal" x="318" y="120" width="70" height="4"/>
<text class="chip" x="353" y="136">칸 2</text>
<rect class="kf-metal" x="318" y="148" width="70" height="4"/>
<text class="big" x="353" y="176">칸 1</text><text class="small" x="353" y="196">파티션 1</text>
<text class="small" x="150" y="192">7과 칸 3개는 예시</text>
</g>
</svg>
<ol class="steps">
<li>해시(키를 숫자로 바꾸는 계산)는 같은 키면 늘 같아요</li>
<li>칸 수로 나눈 나머지가 칸 번호예요 (Kafka 4.1 Java 기본)</li>
<li>키가 달라도 나머지가 같으면 같은 칸에 모여요</li>
</ol>
<p class="more">칸을 직접 정하거나 분배 규칙을 바꾸거나 키를 무시하게 설정하면 달라져요 · 참고: <a href="https://kafka.apache.org/41/configuration/producer-configs/#partitioner.class">Kafka 4.1: 키를 붙인 소식과 안 붙인 소식의 분배</a> · <a href="https://github.com/apache/kafka/blob/4.1.0/clients/src/main/java/org/apache/kafka/clients/producer/internals/BuiltInPartitioner.java">키 해시 계산 원본</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. Python 같은 다른 언어의 가게가 보내도 같은 칸에 가나요?</summary>
<p>A. 꼭 같지는 않아요. 다른 언어 도구는 계산 방식이 달라서 같은 키도 다른 칸에 갈 수 있어요. 예를 들어 Python 가게가 많이 쓰는 도구(confluent-kafka, 안쪽은 librdkafka)는 기본으로 다른 해시(CRC32)를 써요. 여러 언어의 가게가 한 선반에 맡긴다면 분배 규칙을 Java와 같은 방식(murmur2_random)으로 맞춰요.</p>
<p>참고: <a href="https://github.com/confluentinc/librdkafka/blob/v2.16.0/CONFIGURATION.md">librdkafka 2.16.0 설정: partitioner</a></p>
</details>
</aside>
</div>

<section class="slide">
<h3>키가 없으면 묶음마다 칸을 새로 골라요</h3>
<svg class="dg" viewBox="0 0 400 262" role="img" aria-label="다른 예시. 가게(프로듀서)가 키를 붙이지 않고(null) 주문을 보낸다. 칸 0, 1, 2 세 단 선반에서 첫 묶음 A21, A22, A23은 칸 0에 함께 놓이고 다음 묶음 A24, A25, A26은 바로 옆 칸 1이 아니라 칸 2로 간다. 주문 번호와 칸은 설명용 예시다">
<defs><marker id="tp6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="250" rx="12"/>
<g class="product-art">
<text class="chip" x="60" y="24">다른 예시</text>
<text class="chip" x="300" y="24">주문 선반</text>
<use href="#kf-shop" x="10" y="98" width="72" height="62.8"/>
<text class="big" x="46" y="180">가게</text><text class="chip" x="46" y="202">키 없음 · null</text>
<rect class="kf-metal" x="214" y="40" width="5" height="189"/><rect class="kf-metal" x="384" y="40" width="5" height="189"/>
<use href="#kf-box" x="224" y="59.25" width="42" height="36.75"/><text class="chip" x="241.5" y="82.4">A21</text><use href="#kf-box" x="268" y="59.25" width="42" height="36.75"/><text class="chip" x="285.5" y="82.4">A22</text><use href="#kf-box" x="312" y="59.25" width="42" height="36.75"/><text class="chip" x="329.5" y="82.4">A23</text>
<text class="chip" x="370" y="78">칸 0</text>
<rect class="kf-metal" x="214" y="96" width="175" height="5"/>
<text class="small" x="285" y="142">옆 칸이 아닐 수도</text>
<text class="chip" x="370" y="142">칸 1</text>
<rect class="kf-metal" x="214" y="160" width="175" height="5"/>
<use href="#kf-box" x="224" y="187.25" width="42" height="36.75"/><text class="chip" x="241.5" y="210.4">A24</text><use href="#kf-box" x="268" y="187.25" width="42" height="36.75"/><text class="chip" x="285.5" y="210.4">A25</text><use href="#kf-box" x="312" y="187.25" width="42" height="36.75"/><text class="chip" x="329.5" y="210.4">A26</text>
<text class="chip" x="370" y="206">칸 2</text>
<rect class="kf-metal" x="214" y="224" width="175" height="5"/>
<path class="line" d="M86,116 L100,116 L100,78 L210,78" marker-end="url(#tp6)"/><text class="chip" x="152" y="64">첫 묶음 A21~A23</text>
<path class="line dash" d="M86,150 L100,150 L100,206 L210,206" marker-end="url(#tp6)"/><text class="chip" x="156" y="222">다음 묶음 A24~A26</text>
<text class="small" x="200" y="246">키를 안 붙이고 보내면 null이에요</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M86,116 L100,116 L100,78 L210,78"/></circle>
</g>
</svg>
<ol class="steps">
<li>키가 없는(null) 상자는 한 묶음(배치)씩 한 칸에 모여요</li>
<li>정해진 크기(batch.size)만큼 보내면 칸을 새로 골라요</li>
<li>새 칸은 정해진 차례가 없어 바로 옆 칸이 아닐 수 있어요</li>
</ol>
<p class="more">묶어 보내면 센터까지 오가는 횟수가 줄어요 (<a href="{{ '/2026/11/15/producer/' | relative_url }}">3편 프로듀서</a>) · 참고: <a href="https://kafka.apache.org/41/configuration/producer-configs/#partitioner.class">Kafka 4.1: 키를 붙이지 않은 소식의 분배</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">순서: 차례는 한 칸 안에서만 지켜져요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>키가 같으면 한 줄로 이어지고 없으면 흩어져요</h3>
<svg class="dg" viewBox="0 0 400 236" role="img" aria-label="들어온 순서가 ①, ②, ③, ④인 상자를 칸 0, 1, 2 세 단 선반 두 개에 나란히 비교한 그림. 왼쪽 키가 같으면(모두 강남) 네 상자가 모두 칸 1에 차례대로 이어진다. 오른쪽 키가 없으면(null) 묶음마다 칸을 새로 골라 ①과 ②는 칸 0에, ③과 ④는 칸 2에 나뉘어 칸끼리의 전체 차례를 알 수 없다">
<rect class="line" x="6" y="6" width="388" height="224" rx="12"/>
<g class="product-art">
<text class="chip" x="200" y="20">①②③④ = 들어온 순서</text>
<path class="rule" d="M200,30 L200,224"/>
<text class="label center" x="101" y="42">키가 같아요</text><text class="small" x="101" y="60">모두 강남</text>
<rect class="kf-metal" x="12" y="70" width="4" height="129"/><rect class="kf-metal" x="192" y="70" width="4" height="129"/>
<text class="chip" x="30" y="94">칸 0</text>
<rect class="kf-metal" x="12" y="110" width="184" height="5"/>
<text class="chip" x="30" y="136">칸 1</text>
<use href="#kf-box" x="44" y="120.5" width="36" height="31.5"/><text class="chip" x="59" y="140.4">①</text><use href="#kf-box" x="80" y="120.5" width="36" height="31.5"/><text class="chip" x="95" y="140.4">②</text><use href="#kf-box" x="116" y="120.5" width="36" height="31.5"/><text class="chip" x="131" y="140.4">③</text><use href="#kf-box" x="152" y="120.5" width="36" height="31.5"/><text class="chip" x="167" y="140.4">④</text>
<rect class="kf-metal" x="12" y="152" width="184" height="5"/>
<text class="chip" x="30" y="178">칸 2</text>
<rect class="kf-metal" x="12" y="194" width="184" height="5"/>
<text class="chip" x="101" y="214">차례대로 이어져요</text>
<text class="label center" x="299" y="42">키가 없어요</text><text class="small" x="299" y="60">null</text>
<rect class="kf-metal" x="206" y="70" width="4" height="129"/><rect class="kf-metal" x="388" y="70" width="4" height="129"/>
<text class="chip" x="224" y="94">칸 0</text>
<use href="#kf-box" x="242" y="78.5" width="36" height="31.5"/><text class="chip" x="257" y="98.4">①</text><use href="#kf-box" x="278" y="78.5" width="36" height="31.5"/><text class="chip" x="293" y="98.4">②</text>
<rect class="kf-metal" x="206" y="110" width="186" height="5"/>
<text class="chip" x="224" y="136">칸 1</text><text class="small" x="305" y="136">묶음마다 새 칸</text>
<rect class="kf-metal" x="206" y="152" width="186" height="5"/>
<text class="chip" x="224" y="178">칸 2</text>
<use href="#kf-box" x="314" y="162.5" width="36" height="31.5"/><text class="chip" x="329" y="182.4">③</text><use href="#kf-box" x="350" y="162.5" width="36" height="31.5"/><text class="chip" x="365" y="182.4">④</text>
<rect class="kf-metal" x="206" y="194" width="186" height="5"/>
<text class="chip" x="299" y="214">전체 차례는 몰라요</text>
</g>
</svg>
<ol class="steps">
<li>같은 키는 한 칸에 모여 차례대로 읽혀요</li>
<li>키가 없으면 여러 칸에 흩어져요</li>
<li>칸끼리는 따로 읽어서 전체 차례는 정해지지 않아요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/getting-started/introduction/">Kafka 4.1: 같은 키의 메시지와 파티션 안의 순서</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 차례가 중요하면 칸을 하나만 쓰면 되나요?</summary>
<p>A. 그러면 다시 담당자 한 명만 일해서 상자가 쌓여요. 보통은 선반 전체의 차례가 아니라 같은 주문끼리의 차례만 필요해요. 그래서 주문 번호를 키로 붙여 같은 주문의 소식을 한 칸에 모으고, 칸은 여러 개로 둬요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>받은 뒤 동시에 처리하면 끝나는 순서가 섞여요</h3>
<svg class="dg" viewBox="0 0 400 310" role="img" aria-label="개발자가 빨리 하려고 담당자 안에서 나눠 맡길 때의 그림. 칸 1 선반의 0번 A13, 1번 A16, 2번 A18 상자를 선반이 담당자에게 차례대로 건넨다. 담당자 프로그램 틀 안에서 담당자는 0번, 1번, 2번을 세 갈래로 톱니 모양의 도우미 셋에게 하나씩 나눠 맡긴다. 세로 시간 막대의 길이는 걸린 시간이다. 도우미 셋이 동시에 처리하자 1번 처리가 가장 먼저 끝나고 0번, 2번 처리가 뒤에 끝난다. 시간은 설명용 예시다">
<defs><marker id="tp7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="298" rx="12"/>
<g class="product-art">
<text class="label" x="20" y="22">칸 1</text>
<rect class="kf-metal" x="16" y="32" width="4" height="60"/><rect class="kf-metal" x="156" y="32" width="4" height="60"/>
<use href="#kf-box" x="26" y="52" width="40" height="35.0"/><text class="chip" x="42.7" y="74.1">A13</text><use href="#kf-box" x="70" y="52" width="40" height="35.0"/><text class="chip" x="86.7" y="74.1">A16</text><use href="#kf-box" x="114" y="52" width="40" height="35.0"/><text class="chip" x="130.7" y="74.1">A18</text>
<rect class="kf-metal" x="16" y="87" width="144" height="5"/>
<text class="chip" x="42.7" y="106">0번</text><text class="chip" x="86.7" y="106">1번</text><text class="chip" x="130.7" y="106">2번</text>
<rect class="line dash" x="176" y="12" width="212" height="290" rx="8"/>
<text class="chip" x="282" y="28">담당자 프로그램</text>
<path class="line" d="M164,64 L261,64" marker-end="url(#tp7)"/><text class="chip" x="212" y="50">건네요</text>
<use href="#kf-worker" x="267" y="40" width="30" height="48.0"/>
<text class="chip" x="340" y="58">나눠 맡겨요</text><text class="small" x="340" y="76">개발자가 나눔</text>
<path class="line" d="M272,92 L216,134" marker-end="url(#tp7)"/><text class="chip" x="222" y="104">0번</text>
<path class="line" d="M282,92 L282,134" marker-end="url(#tp7)"/><text class="chip" x="268" y="120">1번</text>
<path class="line" d="M292,92 L348,134" marker-end="url(#tp7)"/><text class="chip" x="340" y="102">2번</text>
<use href="#kf-tp-gear" x="198" y="138" width="28" height="28"/><use href="#kf-tp-gear" x="268" y="138" width="28" height="28"/><use href="#kf-tp-gear" x="338" y="138" width="28" height="28"/>
<text class="chip" x="212" y="182">0번 처리</text><text class="chip" x="282" y="182">1번 처리</text><text class="chip" x="352" y="182">2번 처리</text>
<rect class="kf-metal" x="202" y="194" width="20" height="62" rx="4"/>
<rect class="selected" x="272" y="194" width="20" height="24" rx="4"/><text class="chip" x="282" y="234">↑ 먼저 끝나요</text>
<rect class="kf-metal" x="342" y="194" width="20" height="76" rx="4"/>
<text class="chip" x="282" y="288">막대 길이 = 걸린 시간</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M164,64 L261,64"/></circle>
</g>
</svg>
<ol class="steps">
<li>담당자는 칸에 쌓인 차례대로 받아요</li>
<li>도우미(스레드)는 담당자 프로그램 안의 일손이에요</li>
<li>끝나는 순서까지 Kafka가 맞춰 주지는 않아요 (시간은 예시)</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html">Kafka 4.1: 읽은 뒤 병렬 처리할 때 순서 주의</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 칸 수를 정할 때 무엇을 조심해요?</h2>

<div class="slide-with-question">
<section class="slide">
<h3>칸을 늘리면 같은 키도 다른 칸으로 가요</h3>
<svg class="dg" viewBox="0 0 400 406" role="img" aria-label="위아래로 나란히 비교한 선반 그림. 위 칸이 3개일 때는 강남 해시 7을 3으로 나눈 나머지 1이라 강남 주문 A13, A16, A18이 칸 1에 있고 담당 1이 읽는다. 칸 0과 칸 2는 다른 담당이 읽는다. 운영자가 칸을 4개로 늘리면 7을 4로 나눈 나머지 3이 되어 옛 상자 A13, A16, A18은 칸 1에 그대로 남고 새로 온 강남 주문 A19만 새 칸 3으로 간다. 칸 1은 담당 1, 칸 3은 담당 2가 읽어 A19가 A18보다 먼저 처리될 수 있다. 7은 설명용 숫자다">
<defs><marker id="tp9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="394" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="24">칸 3개: 강남 7 ÷ 3 나머지 1 → 칸 1</text>
<rect class="kf-metal" x="70" y="36" width="4" height="114"/><rect class="kf-metal" x="260" y="36" width="4" height="114"/>
<text class="chip" x="46" y="54">칸 0</text><text class="chip" x="165" y="54">다른 담당</text><rect class="kf-metal" x="70" y="70" width="194" height="4"/>
<text class="chip" x="46" y="92">칸 1</text><use href="#kf-box" x="84" y="76.5" width="36" height="31.5"/><text class="chip" x="99" y="96.4">A13</text><use href="#kf-box" x="124" y="76.5" width="36" height="31.5"/><text class="chip" x="139" y="96.4">A16</text><use href="#kf-box" x="164" y="76.5" width="36" height="31.5"/><text class="chip" x="179" y="96.4">A18</text><rect class="kf-metal" x="70" y="108" width="194" height="4"/>
<text class="chip" x="46" y="130">칸 2</text><text class="chip" x="165" y="130">다른 담당</text><rect class="kf-metal" x="70" y="146" width="194" height="4"/>
<use href="#kf-worker" x="344" y="72" width="24" height="38.4"/><text class="chip" x="356" y="122">담당 1</text>
<path class="line" d="M338,92 L268,92" marker-end="url(#tp9)"/><text class="chip" x="303" y="78">달라고 해요</text>
<path class="rule" d="M12,162 L388,162"/>
<text class="chip" x="200" y="178">운영자가 칸을 4개로 늘리면</text>
<text class="label center" x="200" y="198">칸 4개: 강남 7 ÷ 4 나머지 3 → 칸 3</text>
<rect class="kf-metal" x="70" y="210" width="4" height="152"/><rect class="kf-metal" x="260" y="210" width="4" height="152"/>
<text class="chip" x="46" y="228">칸 0</text><text class="chip" x="165" y="228">다른 담당</text><rect class="kf-metal" x="70" y="244" width="194" height="4"/>
<text class="chip" x="46" y="266">칸 1</text><use href="#kf-box" x="84" y="250.5" width="36" height="31.5"/><text class="chip" x="99" y="270.4">A13</text><use href="#kf-box" x="124" y="250.5" width="36" height="31.5"/><text class="chip" x="139" y="270.4">A16</text><use href="#kf-box" x="164" y="250.5" width="36" height="31.5"/><text class="chip" x="179" y="270.4">A18</text><text class="chip" x="225" y="266">그대로</text><rect class="kf-metal" x="70" y="282" width="194" height="4"/>
<text class="chip" x="46" y="304">칸 2</text><text class="chip" x="165" y="304">다른 담당</text><rect class="kf-metal" x="70" y="320" width="194" height="4"/>
<text class="chip" x="46" y="342">칸 3</text>
<rect class="highlight" x="78" y="324" width="48" height="34" rx="4"/><use href="#kf-box" x="84" y="326.5" width="36" height="31.5"/><text class="chip" x="99" y="346.4">A19</text><text class="chip" x="185" y="342">새 상자만 여기로</text>
<rect class="kf-metal" x="70" y="358" width="194" height="4"/>
<use href="#kf-worker" x="344" y="246" width="24" height="38.4"/><text class="chip" x="356" y="296">담당 1</text>
<path class="line" d="M338,266 L268,266" marker-end="url(#tp9)"/><text class="chip" x="303" y="252">달라고 해요</text>
<use href="#kf-worker" x="344" y="322" width="24" height="38.4"/><text class="chip" x="356" y="372">담당 2</text>
<path class="line" d="M338,342 L268,342" marker-end="url(#tp9)"/><text class="chip" x="303" y="328">달라고 해요</text>
<text class="small" x="200" y="390">A19가 A18보다 먼저 처리될 수 있어요 · 7은 예시</text>
</g>
</svg>
<ol class="steps">
<li>이미 놓인 상자는 원래 칸에 그대로 남아요</li>
<li>가게는 칸이 는 것을 알면 새 칸 수로 계산해요</li>
<li>옛 상자와 새 상자를 다른 담당자가 읽어 차례가 끊겨요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/operations/basic-kafka-operations/#modifying-topics">Kafka 4.1: 파티션 증가와 기존 데이터</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 가게는 칸이 는 것을 어떻게 알아요?</summary>
<p>A. 가게는 센터에서 선반 정보(메타데이터)를 정해진 간격마다 다시 받아요. 기본 간격은 5분(metadata.max.age.ms=300000)이라, 칸을 늘린 뒤 길면 그만큼 지나서야 새 칸 수로 계산해요.</p>
<p>참고: <a href="https://kafka.apache.org/41/configuration/producer-configs/#metadata.max.age.ms">Kafka 4.1: metadata.max.age.ms</a></p>
</details>
</aside>
</div>

<section class="slide">
<h3>늘린 칸은 다시 줄일 수 없어요</h3>
<svg class="dg" viewBox="0 0 400 226" role="img" aria-label="왼쪽 칸 늘리기는 2단 선반에 빈 새 칸을 하나 더해 3칸으로 늘릴 수 있다. 오른쪽 칸 줄이기는 3단 선반을 2칸으로 줄이려는 점선 화살표가 ✕에서 막혀 지원하지 않는다. 줄이려면 칸이 적은 새 토픽을 만들어 옮겨야 한다">
<defs><marker id="tp8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="214" rx="12"/>
<g class="product-art">
<path class="rule" d="M200,12 L200,198"/>
<rect class="selected" x="36" y="18" width="130" height="30" rx="15"/><text class="big white" x="101" y="33">✓ 칸 늘리기</text>
<rect class="kf-metal" x="22" y="88" width="3" height="62"/><rect class="kf-metal" x="70" y="88" width="3" height="62"/>
<use href="#kf-box" x="32" y="95" width="24" height="21"/><rect class="kf-metal" x="22" y="116" width="51" height="4"/>
<use href="#kf-box" x="32" y="125" width="24" height="21"/><rect class="kf-metal" x="22" y="146" width="51" height="4"/>
<path class="line" d="M78,120 L122,120" marker-end="url(#tp8)"/><text class="chip" x="100" y="102">늘려요</text>
<rect class="kf-metal" x="126" y="58" width="3" height="92"/><rect class="kf-metal" x="174" y="58" width="3" height="92"/>
<rect class="highlight" x="130" y="61" width="43" height="24" rx="3"/><text class="chip" x="151.5" y="73">새 칸</text>
<rect class="kf-metal" x="126" y="86" width="51" height="4"/>
<use href="#kf-box" x="136" y="95" width="24" height="21"/><rect class="kf-metal" x="126" y="116" width="51" height="4"/>
<use href="#kf-box" x="136" y="125" width="24" height="21"/><rect class="kf-metal" x="126" y="146" width="51" height="4"/>
<text class="chip" x="47" y="166">2칸</text><text class="chip" x="151.5" y="166">3칸</text>
<text class="chip" x="101" y="188">늘리기는 돼요</text>
<rect class="highlight" x="228" y="18" width="142" height="30" rx="15"/><text class="big" x="299" y="33">✕ 칸 줄이기</text>
<rect class="kf-metal" x="218" y="58" width="3" height="92"/><rect class="kf-metal" x="266" y="58" width="3" height="92"/>
<use href="#kf-box" x="228" y="65" width="24" height="21"/><rect class="kf-metal" x="218" y="86" width="51" height="4"/>
<use href="#kf-box" x="228" y="95" width="24" height="21"/><rect class="kf-metal" x="218" y="116" width="51" height="4"/>
<use href="#kf-box" x="228" y="125" width="24" height="21"/><rect class="kf-metal" x="218" y="146" width="51" height="4"/>
<path class="line dash" d="M274,120 L324,120" marker-end="url(#tp8)"/><text class="chip" x="299" y="98">줄여요</text>
<circle class="kf-paper" cx="299" cy="120" r="8"/><text class="chip" x="299" y="120">✕</text>
<rect class="kf-metal" x="330" y="88" width="3" height="62"/><rect class="kf-metal" x="378" y="88" width="3" height="62"/>
<use href="#kf-box" x="340" y="95" width="24" height="21"/><rect class="kf-metal" x="330" y="116" width="51" height="4"/>
<use href="#kf-box" x="340" y="125" width="24" height="21"/><rect class="kf-metal" x="330" y="146" width="51" height="4"/>
<text class="chip" x="243.5" y="166">3칸</text><text class="chip" x="355.5" y="166">2칸</text>
<text class="chip" x="299" y="188">줄이기는 지원하지 않아요</text>
<text class="small" x="200" y="210">줄이려면 칸이 적은 새 토픽을 만들어 옮겨야 해요</text>
</g>
</svg>
<ol class="steps">
<li>기존 토픽의 칸 수는 줄일 수 없어요 (Kafka 4.1)</li>
<li>칸이 늘면 컨슈머가 새 칸을 알고 배정을 다시 정해요</li>
<li>따로 정하지 않으면 1칸으로 만들어요 (num.partitions=1)</li>
</ol>
<p class="more">배정을 다시 정하는 과정은 <a href="{{ '/2026/11/15/consumer-group/' | relative_url }}">4편 컨슈머 그룹</a>에서 봐요 · 참고: <a href="https://kafka.apache.org/41/operations/basic-kafka-operations/#modifying-topics">파티션 감소 제한</a> · <a href="https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html">새 파티션과 그룹 배정</a> · <a href="https://kafka.apache.org/41/configuration/broker-configs/#num.partitions">num.partitions 기본값</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>칸을 나눌 때는 세 가지를 조심해요</h3>
<svg class="dg" viewBox="0 0 400 210" role="img" aria-label="조심할 점 세 가지 그림. 쏠림은 세 단 선반에서 한 키(예: 강남)의 주문만 한 칸에 몰려 그 칸만 바쁜 것이다. 적은 칸은 칸 4개에 담당자 6명이라 4명만 일하고 2명이 쉬는 것이다(예시). 많은 칸은 건물(브로커) 서버에 칸 0, 칸 1, 칸 2처럼 칸마다 기록 파일이 생겨 건물마다 열린 파일이 늘고 부담이 커지는 것이다">
<rect class="line" x="6" y="6" width="388" height="198" rx="12"/>
<g class="product-art">
<path class="rule" d="M133,12 L133,198"/>
<path class="rule" d="M266,12 L266,198"/>
<rect class="kf-metal" x="24" y="22" width="3" height="99"/><rect class="kf-metal" x="108" y="22" width="3" height="99"/>
<rect class="highlight" x="27" y="27" width="81" height="27" rx="3"/>
<use href="#kf-box" x="29" y="31.25" width="26" height="22.75"/><use href="#kf-box" x="56" y="31.25" width="26" height="22.75"/><use href="#kf-box" x="83" y="31.25" width="26" height="22.75"/>
<rect class="kf-metal" x="24" y="54" width="87" height="3"/>
<text class="chip" x="67.5" y="71">한 키에 몰림</text>
<rect class="kf-metal" x="24" y="86" width="87" height="3"/><rect class="kf-metal" x="24" y="118" width="87" height="3"/>
<text class="big" x="67" y="150">쏠림</text>
<text class="chip" x="200" y="20">칸 4 · 담당자 6</text>
<rect class="kf-metal" x="146" y="30" width="3" height="94"/><rect class="kf-metal" x="180" y="30" width="3" height="94"/>
<use href="#kf-box" x="152" y="36.25" width="18" height="15.75"/><rect class="kf-metal" x="146" y="52" width="37" height="3"/>
<use href="#kf-box" x="152" y="59.25" width="18" height="15.75"/><rect class="kf-metal" x="146" y="75" width="37" height="3"/>
<use href="#kf-box" x="152" y="82.25" width="18" height="15.75"/><rect class="kf-metal" x="146" y="98" width="37" height="3"/>
<use href="#kf-box" x="152" y="105.25" width="18" height="15.75"/><rect class="kf-metal" x="146" y="121" width="37" height="3"/>
<use href="#kf-worker" x="188" y="29.6" width="14" height="22.4"/><use href="#kf-worker" x="188" y="52.6" width="14" height="22.4"/><use href="#kf-worker" x="188" y="75.6" width="14" height="22.4"/><use href="#kf-worker" x="188" y="98.6" width="14" height="22.4"/>
<use href="#kf-worker" x="222" y="52" width="18" height="28.8"/><use href="#kf-worker" x="242" y="52" width="18" height="28.8"/>
<text class="chip" x="241" y="96">2명 쉼</text>
<text class="big" x="200" y="150">적은 칸</text>
<text class="chip" x="355" y="18">칸마다 파일</text>
<use href="#kf-server" x="278" y="30" width="40" height="54"/><text class="chip" x="298" y="98">브로커</text>
<use href="#kf-tp-file" x="326" y="30" width="20" height="24.4"/><text class="chip" x="368" y="42">칸 0</text>
<use href="#kf-tp-file" x="326" y="58" width="20" height="24.4"/><text class="chip" x="368" y="70">칸 1</text>
<use href="#kf-tp-file" x="326" y="86" width="20" height="24.4"/><text class="chip" x="368" y="98">칸 2</text>
<text class="big" x="333" y="150">많은 칸</text><text class="small" x="333" y="174">열린 파일이 늘어요</text>
</g>
</svg>
<ol class="steps">
<li>한 키에 몰리면 다른 칸이 비어도 그 칸만 바빠요</li>
<li>담당자를 6명까지 쓰려면 칸도 6개 이상 필요해요 (예시)</li>
<li>칸마다 기록 파일을 따로 둬서 파일 수와 메모리가 늘어요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/operations/hardware-and-os/">Kafka 4.1: 파티션 수와 파일 수</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 처음에 칸을 몇 개로 만들어야 해요?</summary>
<p>A. 앞으로 한 팀에 둘 담당자 수의 최대치보다 적지 않게 잡아요. 나중에 늘리면 같은 키가 다른 칸으로 가니, 키의 차례가 중요하면 처음에 조금 넉넉히 정해요. 그렇다고 너무 많이 만들면 칸마다 파일이 생겨 센터의 부담이 커져요.</p>
</details>
</aside>
</div>
</div>

</div>
</div>
