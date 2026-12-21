---
layout: post
product_ui: true
design: night
title: "컨슈머와 컨슈머 그룹은 왜 필요할까? 배송 팀으로 이해하는 Kafka 컨슈머"
description: "물류센터 담당 팀의 비유로 Kafka 컨슈머 그룹의 파티션 배정·리밸런싱·오프셋 커밋과 처리 시점의 주의점을 설명합니다."
date: 2026-11-15 14:00:00 +0900
series: kafka
episode: 4
summary: "같은 팀은 칸을 나눠 맡고 다른 팀은 따로 읽어요. 팀원이 바뀌면 담당을 다시 나누고 커밋한 위치에서 이어 가요."
youtube: g97ZCCTyKf0
---

<div class="lesson lesson-hierarchy storybook">
<div class="kafka-art">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
{% include kafka-art.html %}
<!-- 이 글 전용 소품. 직접 그림. 장부(kf-cg-ledger, 오른쪽 쪽 가운데 58.5,25), 시계(kf-cg-clock). 멈춘 담당은 공용 규칙(kf-worker opacity .5 + kf-stop + 멈춤 이름표), 쉬는 담당은 보통 색 + 쉬어요 알약, 나간 담당은 점선 윤곽. 사무실은 공용 kf-office, 건물은 kf-bldg. 점선 칸은 8쪽 나간 자리·12쪽 지워진 자리만. -->
<symbol id="kf-cg-ledger" viewBox="0 0 80 56"><rect class="kf-roof" x="0" y="4" width="80" height="52" rx="3"/><rect class="kf-paper" x="4" y="0" width="35" height="50" rx="1"/><rect class="kf-paper" x="41" y="0" width="35" height="50" rx="1"/><path class="kf-slat" d="M9 10H33M9 18H33M9 26H33M9 34H27"/><path class="kf-orange" d="M66 0H72V12L69 9L66 12Z"/></symbol>
<symbol id="kf-cg-clock" viewBox="0 0 24 24"><rect class="kf-roof" x="10" y="0" width="4" height="3"/><circle class="kf-roof" cx="12" cy="13" r="11"/><circle class="kf-tape" cx="12" cy="13" r="8.5"/><rect class="kf-roof" x="11" y="6.5" width="2" height="7.5" rx="1"/><path class="kf-roof" d="M11.4 12.1L16.4 14.7L15.6 16.1L10.6 13.5Z"/><circle class="kf-roof" cx="12" cy="13" r="1.5"/></symbol>
</defs>
</svg>
<!-- 기획: 주문 선반(토픽)은 칸 0·1·2, 재고 팀(group.id=inventory)은 담당 1~3(+쉬는 담당 4). 다른 업무 팀은 알림 팀(notify). 교대(8쪽)에서 담당 2가 나가고 칸 1을 담당 1이 맡는다. 장부 이야기는 그 칸 1의 0~7번 자리를 끝까지 따라간다. 0~3번 처리 끝, 4~5번 받았지만 처리 전, 멈춘 담당의 다음에 읽을 자리 6, 센터 장부는 다음은 4. 자동 커밋은 4~5번을 받은 뒤 장부에 6을 적는다. 용어: 칸=파티션, N번 자리=오프셋. -->

<div class="slide-group">
<h2 class="slide-group-title">문제: 혼자 읽으면 밀리고 멈춰요</h2>

<section class="slide">
<h3>한 명이 세 칸을 모두 맡으면 일이 밀려요</h3>
<svg class="dg" viewBox="0 0 400 304" role="img" aria-label="센터(건물 여러 채) 안 주문 선반(토픽)의 칸 0, 칸 1, 칸 2마다 상자가 두 층으로 밀려 쌓여 있다. 담당자(컨슈머) 한 명이 ① 칸 0, ② 칸 1, ③ 칸 2를 차례로 돌며 읽고 상자마다 재고를 줄여서 오래 걸린다">
<defs><marker id="cg1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="292" rx="12"/>
<g class="product-art">
<path class="kf-roof" d="M30,42 L50,18 L178,18 L198,42 Z"/>
<rect class="kf-orange" x="88" y="21" width="52" height="19" rx="3"/>
<text class="small" x="298" y="30">센터 = 건물(브로커) 여러 채</text>
<rect class="kf-wall" x="38" y="42" width="152" height="210"/>
<text class="chip" x="114" y="56">주문 선반 (토픽)</text>
<rect class="kf-metal" x="48" y="64" width="4" height="181"/><rect class="kf-metal" x="172" y="64" width="4" height="181"/>
<use href="#kf-box" x="111" y="71" width="28" height="24.5"/><use href="#kf-box" x="140" y="71" width="28" height="24.5"/>
<use href="#kf-box" x="53" y="95.5" width="28" height="24.5"/><use href="#kf-box" x="82" y="95.5" width="28" height="24.5"/><use href="#kf-box" x="111" y="95.5" width="28" height="24.5"/><use href="#kf-box" x="140" y="95.5" width="28" height="24.5"/>
<rect class="kf-metal" x="48" y="120" width="128" height="5"/>
<use href="#kf-box" x="111" y="133" width="28" height="24.5"/><use href="#kf-box" x="140" y="133" width="28" height="24.5"/>
<use href="#kf-box" x="53" y="157.5" width="28" height="24.5"/><use href="#kf-box" x="82" y="157.5" width="28" height="24.5"/><use href="#kf-box" x="111" y="157.5" width="28" height="24.5"/><use href="#kf-box" x="140" y="157.5" width="28" height="24.5"/>
<rect class="kf-metal" x="48" y="182" width="128" height="5"/>
<use href="#kf-box" x="111" y="191" width="28" height="24.5"/><use href="#kf-box" x="140" y="191" width="28" height="24.5"/>
<use href="#kf-box" x="53" y="215.5" width="28" height="24.5"/><use href="#kf-box" x="82" y="215.5" width="28" height="24.5"/><use href="#kf-box" x="111" y="215.5" width="28" height="24.5"/><use href="#kf-box" x="140" y="215.5" width="28" height="24.5"/>
<rect class="kf-metal" x="48" y="240" width="128" height="5"/>
<text class="chip" x="21" y="108">칸 0</text><text class="chip" x="21" y="170">칸 1</text><text class="chip" x="21" y="228">칸 2</text>
<path class="line" d="M332,170 L300,170 M300,108 L300,228"/>
<path class="line" d="M300,108 L182,108" marker-end="url(#cg1)"/><text class="chip" x="241" y="96">① 먼저 칸 0</text>
<path class="line" d="M300,170 L182,170" marker-end="url(#cg1)"/><text class="chip" x="241" y="158">② 다음 칸 1</text>
<path class="line" d="M300,228 L182,228" marker-end="url(#cg1)"/><text class="chip" x="241" y="216">③ 그다음 칸 2</text>
<use href="#kf-worker" x="336" y="138" width="40" height="64"/>
<text class="big" x="356" y="222">담당자</text><text class="small" x="356" y="242">컨슈머</text>
<rect class="highlight" x="40" y="266" width="170" height="24" rx="12"/><text class="chip" x="125" y="278">차례로 돌아서 오래 걸려요</text>
<text class="small" x="314" y="278">상자마다 재고를 줄여요</text>
</g>
</svg>
<ol class="steps">
<li>담당자(컨슈머) 한 명이 세 칸(파티션)을 돌며 읽어요</li>
<li>주문 처리가 느리면 다음 상자를 늦게 봐요</li>
<li>일을 나눠 맡을 사람이 더 필요해요</li>
</ol>
<p class="more">칸(파티션)이 무엇인지는 <a href="{{ '/2026/11/15/topic-partition/' | relative_url }}">2편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>담당자가 멈추면 그 칸은 아무도 안 읽어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="재고 팀의 담당 1은 칸 0을, 담당 3은 칸 2를 읽어 두 칸에는 상자가 두 개씩만 있다. 칸 1을 맡은 담당 2는 프로그램이 꺼지거나 고장 나 멈췄다. 칸 1로 가는 선이 끊기고 칸 1 선반에만 상자 여덟 개가 두 줄로 쌓인다">
<defs><marker id="cg2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<g class="product-art">
<text class="label center" x="118" y="26">주문 선반 (토픽)</text>
<rect class="kf-metal" x="54" y="40" width="4" height="187"/><rect class="kf-metal" x="180" y="40" width="4" height="187"/>
<use href="#kf-box" x="62" y="59.5" width="28" height="24.5"/><use href="#kf-box" x="91" y="59.5" width="28" height="24.5"/>
<rect class="kf-metal" x="54" y="84" width="130" height="5"/>
<use href="#kf-box" x="62" y="110" width="28" height="24.5"/><use href="#kf-box" x="91" y="110" width="28" height="24.5"/><use href="#kf-box" x="120" y="110" width="28" height="24.5"/><use href="#kf-box" x="149" y="110" width="28" height="24.5"/>
<use href="#kf-box" x="62" y="134.5" width="28" height="24.5"/><use href="#kf-box" x="91" y="134.5" width="28" height="24.5"/><use href="#kf-box" x="120" y="134.5" width="28" height="24.5"/><use href="#kf-box" x="149" y="134.5" width="28" height="24.5"/>
<rect class="kf-metal" x="54" y="159" width="130" height="5"/>
<use href="#kf-box" x="62" y="197.5" width="28" height="24.5"/><use href="#kf-box" x="91" y="197.5" width="28" height="24.5"/>
<rect class="kf-metal" x="54" y="222" width="130" height="5"/>
<text class="chip" x="30" y="72">칸 0</text><text class="chip" x="30" y="134">칸 1</text><text class="chip" x="30" y="210">칸 2</text>
<rect class="highlight" x="188" y="100" width="100" height="24" rx="12"/><text class="chip" x="238" y="112">칸 1이 쌓여요</text>
<text class="label center" x="350" y="26">재고 팀</text>
<path class="line" d="M296,72 L124,72" marker-end="url(#cg2)"/><text class="chip" x="240" y="60">칸 0 읽어요</text>
<path class="line dash" d="M296,140 L258,140"/><text class="big" x="248" y="140">✕</text><text class="chip" x="244" y="164">칸 1 못 읽어요</text>
<path class="line" d="M296,210 L124,210" marker-end="url(#cg2)"/><text class="chip" x="240" y="198">칸 2 읽어요</text>
<use href="#kf-worker" x="300" y="50" width="28" height="44.8"/><text class="chip" x="356" y="72">담당 1</text>
<use href="#kf-worker" x="300" y="112" width="28" height="44.8" opacity=".5"/><use href="#kf-stop" x="320" y="108" width="14" height="14"/><text class="chip" x="356" y="120">담당 2</text>
<rect class="selected" x="332" y="132" width="48" height="20" rx="10"/><text class="chip white" x="356" y="142">멈춤</text><text class="small" x="356" y="166">꺼짐·고장</text>
<use href="#kf-worker" x="300" y="188" width="28" height="44.8"/><text class="chip" x="356" y="210">담당 3</text>
</g>
</svg>
<ol class="steps">
<li>팀(컨슈머 그룹) 안에서 칸 1은 담당 2만 맡아요</li>
<li>다른 팀원은 칸 1을 대신 읽지 않아요</li>
<li>누가 이어받고 어디부터 읽을지 정해야 해요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">팀: 같은 팀은 칸을 나눠 맡아요</h2>

<section class="slide">
<h3>같은 팀 이름이면 칸을 나눠 맡아요</h3>
<svg class="dg" viewBox="0 0 400 280" role="img" aria-label="같은 재고 프로그램 세 개가 모두 프로그램 설정에 팀 이름 group.id=inventory를 적어 재고 팀(컨슈머 그룹)이 된다. 프로그램 1인 담당 1은 칸 0, 프로그램 2인 담당 2는 칸 1, 프로그램 3인 담당 3은 칸 2를 하나씩 맡는다">
<defs><marker id="cg3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="268" rx="12"/>
<g class="product-art">
<text class="label center" x="85" y="26">주문 선반 (토픽)</text>
<rect class="kf-metal" x="40" y="42" width="4" height="180"/><rect class="kf-metal" x="130" y="42" width="4" height="180"/>
<use href="#kf-box" x="48" y="56.5" width="36" height="31.5"/><use href="#kf-box" x="88" y="56.5" width="36" height="31.5"/>
<rect class="kf-metal" x="40" y="88" width="94" height="5"/>
<use href="#kf-box" x="48" y="120.5" width="36" height="31.5"/><use href="#kf-box" x="88" y="120.5" width="36" height="31.5"/>
<rect class="kf-metal" x="40" y="152" width="94" height="5"/>
<use href="#kf-box" x="48" y="184.5" width="36" height="31.5"/><use href="#kf-box" x="88" y="184.5" width="36" height="31.5"/>
<rect class="kf-metal" x="40" y="216" width="94" height="5"/>
<text class="chip" x="22" y="72">칸 0</text><text class="chip" x="22" y="136">칸 1</text><text class="chip" x="22" y="200">칸 2</text>
<text class="label center" x="318" y="26">재고 팀</text>
<path class="line" d="M246,72 L138,72" marker-end="url(#cg3)"/><text class="chip" x="190" y="60">칸 0 맡아요</text>
<path class="line" d="M246,136 L138,136" marker-end="url(#cg3)"/><text class="chip" x="190" y="124">칸 1 맡아요</text>
<path class="line" d="M246,200 L138,200" marker-end="url(#cg3)"/><text class="chip" x="190" y="188">칸 2 맡아요</text>
<use href="#kf-worker" x="250" y="49.6" width="28" height="44.8"/><text class="chip" x="328" y="66">담당 1</text><text class="small" x="328" y="84">프로그램 1</text>
<use href="#kf-worker" x="250" y="113.6" width="28" height="44.8"/><text class="chip" x="328" y="130">담당 2</text><text class="small" x="328" y="148">프로그램 2</text>
<use href="#kf-worker" x="250" y="177.6" width="28" height="44.8"/><text class="chip" x="328" y="194">담당 3</text><text class="small" x="328" y="212">프로그램 3</text>
<text class="chip mono" x="300" y="240">group.id=inventory</text><text class="small" x="300" y="258">프로그램 설정에 적는 팀 이름</text>
</g>
</svg>
<ol class="steps">
<li>켜 둔 재고 프로그램 하나가 담당자 한 명이에요</li>
<li>같은 이름(group.id)을 쓴 프로그램끼리 한 팀이에요</li>
<li>팀 안에서 한 칸은 한 명에게만 배정돼요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html">Apache Kafka 4.1 KafkaConsumer: 그룹과 파티션 배정</a></p>
</section>

<section class="slide">
<h3>업무가 다르면 팀 이름도 달라야 해요</h3>
<svg class="dg" viewBox="0 0 400 356" role="img" aria-label="칸 0에 든 주문 A15과 칸 1에 든 주문 A18을 같은 배치로 위아래 비교한 그림. 위는 재고 프로그램과 알림 프로그램이 같은 팀 이름 inventory를 써서 한 팀이 되고 칸을 나눠 맡는다. A15은 재고만, A18은 알림만 받아 알림은 칸 1의 A18만 받는다. 아래는 재고 팀이 inventory, 알림 팀이 notify로 팀 이름이 달라서 두 팀 모두 A15과 A18을 받는다">
<defs><marker id="cg4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="344" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="22">같은 팀 이름</text>
<use href="#kf-box" x="178" y="34" width="44" height="38.5"/><text class="chip" x="196.3" y="58.3">A15</text><text class="chip" x="200" y="82">칸 0</text>
<use href="#kf-box" x="178" y="92" width="44" height="38.5"/><text class="chip" x="196.3" y="116.3">A18</text><text class="chip" x="200" y="140">칸 1</text>
<path class="line" d="M174,54 L102,78" marker-end="url(#cg4)"/><text class="chip" x="139" y="46">A15</text>
<path class="line" d="M226,110 L298,92" marker-end="url(#cg4)"/><text class="chip" x="250" y="121">A18</text>
<use href="#kf-worker" x="70" y="60" width="28" height="44.8"/><text class="chip" x="84" y="122">재고 프로그램</text><text class="chip mono" x="84" y="140">inventory</text>
<use href="#kf-worker" x="302" y="60" width="28" height="44.8"/><text class="chip" x="316" y="122">알림 프로그램</text><text class="chip mono" x="316" y="140">inventory</text>
<text class="small" x="200" y="160">칸을 나눠 맡아 알림은 칸 1의 A18만 받아요</text>
<path class="rule" d="M12,176 L388,176"/>
<text class="label center" x="200" y="200">다른 팀 이름</text>
<use href="#kf-box" x="178" y="212" width="44" height="38.5"/><text class="chip" x="196.3" y="236.3">A15</text><text class="chip" x="200" y="260">칸 0</text>
<use href="#kf-box" x="178" y="270" width="44" height="38.5"/><text class="chip" x="196.3" y="294.3">A18</text><text class="chip" x="200" y="318">칸 1</text>
<path class="line" d="M174,232 L102,256" marker-end="url(#cg4)"/><text class="chip" x="139" y="224">A15</text>
<path class="line" d="M174,288 L102,270" marker-end="url(#cg4)"/><text class="chip" x="150" y="299">A18</text>
<path class="line" d="M226,232 L298,256" marker-end="url(#cg4)"/><text class="chip" x="261" y="224">A15</text>
<path class="line" d="M226,288 L298,270" marker-end="url(#cg4)"/><text class="chip" x="250" y="299">A18</text>
<use href="#kf-worker" x="70" y="238" width="28" height="44.8"/><text class="chip" x="84" y="300">재고 팀</text><text class="chip mono" x="84" y="318">inventory</text>
<use href="#kf-worker" x="302" y="238" width="28" height="44.8"/><text class="chip" x="316" y="300">알림 팀</text><text class="chip mono" x="316" y="318">notify</text>
<text class="small" x="200" y="338">두 팀 모두 다 받아요</text>
</g>
</svg>
<ol class="steps">
<li>같은 팀이면 알림 쪽이 일부 주문을 못 받아요</li>
<li>팀 이름이 다르면 팀마다 모든 주문을 읽어요</li>
<li>같은 상자 하나를 두 팀이 각자 읽어요</li>
</ol>
<p class="more">팀마다 읽은 자리를 따로 적는 그림은 <a href="{{ '/2026/11/15/why-kafka/' | relative_url }}">1편</a>에 있어요</p>
</section>

<section class="slide">
<h3>칸보다 사람이 많으면 남는 사람은 쉬어요</h3>
<svg class="dg" viewBox="0 0 400 280" role="img" aria-label="주문 선반에 칸이 세 개인데 재고 팀에 담당자가 네 명이다. 담당 1, 2, 3은 칸 0, 1, 2를 하나씩 맡는다. 담당 4는 정상으로 켜져 있지만 맡을 칸이 없어 선반 쪽 점선이 ✕에서 끊기고 쉰다">
<defs><marker id="cg5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="268" rx="12"/>
<g class="product-art">
<text class="label center" x="85" y="26">주문 선반 (토픽)</text>
<rect class="kf-metal" x="40" y="42" width="4" height="172"/><rect class="kf-metal" x="130" y="42" width="4" height="172"/>
<use href="#kf-box" x="48" y="56.5" width="36" height="31.5"/><use href="#kf-box" x="88" y="56.5" width="36" height="31.5"/>
<rect class="kf-metal" x="40" y="88" width="94" height="5"/>
<use href="#kf-box" x="48" y="116.5" width="36" height="31.5"/><use href="#kf-box" x="88" y="116.5" width="36" height="31.5"/>
<rect class="kf-metal" x="40" y="148" width="94" height="5"/>
<use href="#kf-box" x="48" y="176.5" width="36" height="31.5"/><use href="#kf-box" x="88" y="176.5" width="36" height="31.5"/>
<rect class="kf-metal" x="40" y="208" width="94" height="5"/>
<text class="chip" x="22" y="72">칸 0</text><text class="chip" x="22" y="132">칸 1</text><text class="chip" x="22" y="192">칸 2</text>
<text class="label center" x="318" y="26">재고 팀</text>
<path class="line" d="M246,72 L138,72" marker-end="url(#cg5)"/><text class="chip" x="190" y="60">칸 0 맡아요</text>
<path class="line" d="M246,132 L138,132" marker-end="url(#cg5)"/><text class="chip" x="190" y="120">칸 1 맡아요</text>
<path class="line" d="M246,192 L138,192" marker-end="url(#cg5)"/><text class="chip" x="190" y="180">칸 2 맡아요</text>
<path class="line dash" d="M246,242 L172,224"/><text class="big" x="162" y="221">✕</text><text class="chip" x="196" y="256">맡을 칸 없음</text>
<use href="#kf-worker" x="250" y="49.6" width="28" height="44.8"/><text class="chip" x="328" y="72">담당 1</text>
<use href="#kf-worker" x="250" y="109.6" width="28" height="44.8"/><text class="chip" x="328" y="132">담당 2</text>
<use href="#kf-worker" x="250" y="169.6" width="28" height="44.8"/><text class="chip" x="328" y="192">담당 3</text>
<use href="#kf-worker" x="250" y="222" width="28" height="44.8"/><text class="chip" x="328" y="234">담당 4</text>
<rect class="highlight" x="304" y="246" width="48" height="20" rx="10"/><text class="chip" x="328" y="256">쉬어요</text>
</g>
</svg>
<ol class="steps">
<li>함께 읽는 사람 수는 칸 수까지예요</li>
<li>쉬던 담당 4는 누가 나가면 그 칸을 이어받아요</li>
<li>더 나눠 읽으려면 칸을 늘려야 해요</li>
</ol>
<p class="more">칸을 늘릴 때 조심할 점은 <a href="{{ '/2026/11/15/topic-partition/' | relative_url }}">2편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>상자 단위로 나누는 공유 그룹도 있어요</h3>
<svg class="dg" viewBox="0 0 400 334" role="img" aria-label="Kafka 4.1에서 미리 보기 기능이라 지금은 몰라도 되는 그림. 공유 그룹은 컨슈머 그룹 대신 고를 수 있는 다른 방식이다. 센터(건물 여러 채) 안 같은 칸 0 선반과 상자 세 개, 담당자 세 명을 좌우로 비교한다. 왼쪽 보통 팀(컨슈머 그룹)은 가운데 한 명이 칸 0을 다 읽고 양옆 두 명은 정상이지만 쉰다. 오른쪽 공유 그룹(share group)은 세 명이 상자를 하나씩 나눠 읽고 상자마다 처리했다고 센터에 알린다. 커밋과 비슷하다">
<defs><marker id="cg6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="322" rx="12"/>
<g class="product-art">
<rect class="highlight" x="86" y="12" width="228" height="24" rx="12"/><text class="chip" x="200" y="24">미리 보기 기능 · 지금은 몰라도 돼요</text>
<path class="rule" d="M200,42 L200,302"/>
<text class="label center" x="100" y="54">컨슈머 그룹</text>
<text class="chip" x="100" y="74">센터 · 건물 여러 채</text>
<path class="kf-roof" d="M22,106 L40,88 L160,88 L178,106 Z"/>
<rect class="kf-orange" x="76" y="89" width="48" height="16" rx="3"/>
<rect class="kf-wall" x="28" y="106" width="144" height="42"/>
<rect class="kf-metal" x="34" y="110" width="4" height="36"/><rect class="kf-metal" x="162" y="110" width="4" height="36"/>
<use href="#kf-box" x="44" y="114" width="32" height="28"/><use href="#kf-box" x="84" y="114" width="32" height="28"/><use href="#kf-box" x="124" y="114" width="32" height="28"/>
<rect class="kf-metal" x="34" y="142" width="132" height="4"/>
<path class="line" d="M100,196 L100,152" marker-end="url(#cg6)"/><text class="chip" x="136" y="174">다 읽어요</text>
<use href="#kf-worker" x="26" y="200" width="28" height="44.8"/><use href="#kf-worker" x="86" y="200" width="28" height="44.8"/><use href="#kf-worker" x="146" y="200" width="28" height="44.8"/>
<rect class="highlight" x="16" y="250" width="48" height="20" rx="10"/><text class="chip" x="40" y="260">쉬어요</text>
<rect class="highlight" x="136" y="250" width="48" height="20" rx="10"/><text class="chip" x="160" y="260">쉬어요</text>
<text class="chip" x="100" y="282">한 칸 = 한 명</text>
<text class="label center" x="306" y="54">공유 그룹</text>
<text class="chip" x="306" y="74">센터 · 건물 여러 채</text>
<path class="kf-roof" d="M222,106 L240,88 L372,88 L390,106 Z"/>
<rect class="kf-orange" x="282" y="89" width="48" height="16" rx="3"/>
<rect class="kf-wall" x="228" y="106" width="156" height="42"/>
<rect class="kf-metal" x="232" y="110" width="4" height="36"/><rect class="kf-metal" x="376" y="110" width="4" height="36"/>
<use href="#kf-box" x="239.7" y="114" width="32" height="28"/><use href="#kf-box" x="291.7" y="114" width="32" height="28"/><use href="#kf-box" x="343.7" y="114" width="32" height="28"/>
<rect class="kf-metal" x="232" y="142" width="148" height="4"/>
<path class="line" d="M253,196 L253,152" marker-end="url(#cg6)"/><text class="chip" x="229" y="174">읽어요</text>
<path class="line" d="M305,196 L305,152" marker-end="url(#cg6)"/><text class="chip" x="281" y="174">읽어요</text>
<path class="line" d="M357,196 L357,152" marker-end="url(#cg6)"/><text class="chip" x="333" y="174">읽어요</text>
<use href="#kf-worker" x="239" y="200" width="28" height="44.8"/><use href="#kf-worker" x="291" y="200" width="28" height="44.8"/><use href="#kf-worker" x="343" y="200" width="28" height="44.8"/>
<text class="chip" x="253" y="260">✓ 처리</text><text class="chip" x="305" y="260">✓ 처리</text><text class="chip" x="357" y="260">✓ 처리</text>
<text class="small" x="306" y="288">센터에 알려요 (커밋과 비슷)</text>
<text class="small" x="200" y="316">컨슈머 그룹 대신 고를 수 있는 다른 방식이에요</text>
</g>
</svg>
<ol class="steps">
<li>공유 그룹(share group)은 칸 대신 상자 단위로 나눠 맡겨요</li>
<li>담당자는 상자마다 센터에 처리했다고 알려요</li>
<li>Kafka 4.1에서는 아직 미리 보기 기능이에요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/design/design/#share-groups">Apache Kafka 4.1: share group과 일반 그룹의 차이</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">교대: 사람이 바뀌면 칸을 다시 나눠요</h2>

<section class="slide">
<h3>사무실이 팀원의 신호를 보고 칸을 정해요</h3>
<svg class="dg" viewBox="0 0 400 342" role="img" aria-label="담당이 멈추면 다른 담당에게 넘기려고 사무실이 신호를 살핀다. 센터 안 건물(브로커) 한 채에 칸 0 선반과 사무실(그룹 코디네이터)이 있다. 담당자(컨슈머)는 읽기 요청(poll())을 선반으로 보내고 선반은 상자를 건넨다. 담당자는 하트비트 신호를 사무실로 계속 보내고 사무실이 칸 0을 맡긴다. 하트비트가 기본 45초 끊기면 사무실이 칸을 넘기고, poll이 기본 5분 넘게 늦으면 담당이 스스로 팀에서 나간다">
<defs><marker id="cg7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="330" rx="12"/>
<g class="product-art">
<text class="small" x="200" y="22">담당이 멈추면 다른 담당에게 넘기려고 살펴요</text>
<rect class="surface" x="230" y="30" width="144" height="236" rx="10"/>
<use href="#kf-bldg" x="270" y="34" width="64" height="51.2"/>
<text class="chip" x="302" y="98">건물 한 채 (브로커)</text>
<rect class="kf-metal" x="246" y="110" width="4" height="40"/><rect class="kf-metal" x="358" y="110" width="4" height="40"/>
<use href="#kf-box" x="256" y="118" width="32" height="28"/><use href="#kf-box" x="290" y="118" width="32" height="28"/><use href="#kf-box" x="324" y="118" width="32" height="28"/>
<rect class="kf-metal" x="246" y="146" width="116" height="4"/>
<text class="chip" x="302" y="164">선반 · 칸 0</text>
<use href="#kf-office" x="274" y="176" width="56" height="52.5"/>
<text class="chip" x="302" y="242">사무실</text><text class="small" x="302" y="258">그룹 코디네이터</text>
<use href="#kf-worker" x="28" y="120" width="56" height="89.6"/>
<text class="big" x="56" y="228">담당자</text><text class="small" x="56" y="246">컨슈머</text>
<path class="line" d="M88,128 L242,128" marker-end="url(#cg7)"/><text class="chip" x="150" y="114">읽기 요청 poll()</text>
<path class="line" d="M242,144 L88,144" marker-end="url(#cg7)"/><text class="chip" x="150" y="158">상자 건네요</text>
<path class="line" d="M88,198 L270,198" marker-end="url(#cg7)"/><text class="chip" x="160" y="184">하트비트 신호</text>
<path class="line" d="M270,214 L88,214" marker-end="url(#cg7)"/><text class="chip" x="164" y="228">사무실이 칸 0을 맡겨요</text>
<rect class="highlight" x="14" y="272" width="372" height="26" rx="13"/><text class="chip" x="150" y="285">하트비트가 끊기면 → 사무실이 칸을 넘겨요</text><text class="chip" x="326" y="285">기본 45초</text>
<rect class="highlight" x="14" y="304" width="372" height="26" rx="13"/><text class="chip" x="150" y="317">poll이 늦으면 → 담당이 스스로 나가요</text><text class="chip" x="326" y="317">기본 5분</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M88,198 L270,198"/></circle>
</g>
</svg>
<ol class="steps">
<li>사무실(그룹 코디네이터)은 건물(브로커) 한 곳이 맡아요</li>
<li>담당자는 살아 있다는 신호(하트비트)를 계속 보내요</li>
<li>신호나 읽기 요청(poll())이 오래 끊기면 칸을 넘겨요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/design/design/#the-consumer">Apache Kafka 4.1 설계: 컨슈머와 그룹 관리</a> · <a href="https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html">KafkaConsumer: poll()과 그룹 탈퇴 조건</a> · 센터가 고장 나면 <a href="{{ '/2026/11/15/replication/' | relative_url }}">5편</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>사람이 드나들면 칸을 다시 나눠요</h3>
<svg class="dg" viewBox="0 0 400 376" role="img" aria-label="같은 칸 세 개를 위아래 두 장면으로 비교한 그림. 위는 담당 2 프로그램을 꺼서 담당 2가 나가 빈자리가 되고, 사무실이 담당 1에게 칸 1도 맡으라고 알려 담당 1이 칸 0과 칸 1을 맡는다. 아래는 담당 4 프로그램을 켜서 담당 4가 새로 들어오고 다시 나눠 담당 1은 칸 0, 담당 4는 칸 1, 담당 3은 칸 2를 맡는다">
<defs><marker id="cg8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="364" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="22">담당 2 프로그램을 끄면 다시 나눠요</text>
<use href="#kf-box" x="50" y="32" width="28" height="24.5"/><use href="#kf-box" x="82" y="32" width="28" height="24.5"/><rect class="kf-metal" x="46" y="57" width="68" height="4"/><text class="chip" x="80" y="74">칸 0</text>
<use href="#kf-box" x="170" y="32" width="28" height="24.5"/><use href="#kf-box" x="202" y="32" width="28" height="24.5"/><rect class="kf-metal" x="166" y="57" width="68" height="4"/><text class="chip" x="200" y="74">칸 1</text>
<use href="#kf-box" x="290" y="32" width="28" height="24.5"/><use href="#kf-box" x="322" y="32" width="28" height="24.5"/><rect class="kf-metal" x="286" y="57" width="68" height="4"/><text class="chip" x="320" y="74">칸 2</text>
<path class="line" d="M80,102 L80,86" marker-end="url(#cg8)"/><text class="chip" x="58" y="94">맡음</text>
<path class="line" d="M96,108 L168,64" marker-end="url(#cg8)"/><text class="chip" x="152" y="102">맡음</text>
<path class="line" d="M320,102 L320,86" marker-end="url(#cg8)"/><text class="chip" x="298" y="94">맡음</text>
<use href="#kf-worker" x="66" y="106" width="28" height="44.8"/><text class="chip" x="124" y="128">담당 1</text>
<rect class="line dash" x="186" y="106" width="28" height="44" rx="4"/><text class="chip" x="244" y="120">담당 2</text><text class="chip" x="244" y="138">나감</text>
<use href="#kf-worker" x="306" y="106" width="28" height="44.8"/><text class="chip" x="364" y="128">담당 3</text>
<use href="#kf-office" x="176" y="158" width="48" height="45"/><text class="chip" x="254" y="180">사무실</text>
<path class="line" d="M172,178 L96,152" marker-end="url(#cg8)"/><text class="chip" x="110" y="194">사무실이 칸 1도 맡겨요</text>
<path class="rule" d="M12,210 L388,210"/>
<text class="label center" x="200" y="234">담당 4 프로그램을 켜면 다시 나눠요</text>
<use href="#kf-box" x="50" y="244" width="28" height="24.5"/><use href="#kf-box" x="82" y="244" width="28" height="24.5"/><rect class="kf-metal" x="46" y="269" width="68" height="4"/><text class="chip" x="80" y="286">칸 0</text>
<use href="#kf-box" x="170" y="244" width="28" height="24.5"/><use href="#kf-box" x="202" y="244" width="28" height="24.5"/><rect class="kf-metal" x="166" y="269" width="68" height="4"/><text class="chip" x="200" y="286">칸 1</text>
<use href="#kf-box" x="290" y="244" width="28" height="24.5"/><use href="#kf-box" x="322" y="244" width="28" height="24.5"/><rect class="kf-metal" x="286" y="269" width="68" height="4"/><text class="chip" x="320" y="286">칸 2</text>
<path class="line" d="M80,314 L80,298" marker-end="url(#cg8)"/><text class="chip" x="58" y="306">맡음</text>
<path class="line" d="M200,314 L200,298" marker-end="url(#cg8)"/><text class="chip" x="178" y="306">맡음</text>
<path class="line" d="M320,314 L320,298" marker-end="url(#cg8)"/><text class="chip" x="298" y="306">맡음</text>
<use href="#kf-worker" x="66" y="318" width="28" height="44.8"/><text class="chip" x="124" y="340">담당 1</text>
<use href="#kf-worker" x="186" y="318" width="28" height="44.8"/><text class="chip" x="246" y="330">담당 4</text>
<rect class="highlight" x="220" y="342" width="52" height="20" rx="10"/><text class="chip" x="246" y="352">새로 옴</text>
<use href="#kf-worker" x="306" y="318" width="28" height="44.8"/><text class="chip" x="364" y="340">담당 3</text>
</g>
</svg>
<ol class="steps">
<li>칸 담당을 다시 나누는 일을 리밸런싱이라고 해요</li>
<li>팀원이 바뀌거나 읽는 선반의 칸이 늘면 일어나요</li>
<li>사무실이 담당 없는 칸이 없게 다시 맡겨요</li>
</ol>
<p class="more">칸을 늘리는 이야기는 <a href="{{ '/2026/11/15/topic-partition/' | relative_url }}">2편</a>에서 봐요 · 참고: <a href="https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html">Apache Kafka 4.1 KafkaConsumer: 리밸런싱 조건</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 리밸런싱 중에는 읽기가 멈추나요?</summary>
<p>A. 방식에 따라 달라요. 맡은 칸을 모두 내려놓고 다시 나누면 팀 전체가 잠깐 멈추고 필요한 칸만 넘기면 그 칸만 멈춰요. 기본은 모두 내려놓는 방식이에요.</p>
<p>참고: <a href="https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/ConsumerPartitionAssignor.RebalanceProtocol.html">Apache Kafka 4.1: 두 방식의 차이</a> · <a href="https://kafka.apache.org/41/configuration/consumer-configs/#partition.assignment.strategy">기본 배정 방식</a></p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">장부: 적어 둔 자리에서 이어 읽어요</h2>

<section class="slide">
<h3>새 담당은 장부에 적힌 자리부터 읽어요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="칸 1 선반에 0번부터 7번 자리까지 상자가 놓여 있다. 0~3번은 처리 끝, 4~5번은 받았지만 처리 전, 6~7번은 아직 안 받았다. 칸 1을 맡던 옛 담당은 처리를 끝낼 때마다 센터 장부에 다음 자리를 적었고(커밋) 지금은 멈췄다. 옛 담당은 다음에 읽을 자리 6을 기억하지만 4~5번은 처리 전이라 장부에는 아직 다음은 4라고 적혀 있다. 칸 1을 이어받은 새 담당은 ① 장부를 확인하고 ② 4번 자리부터 달라고 한다. 4부터 다시 읽으면 4~5번을 또 읽어 중복이 생기고 다음 장으로 이어진다. 번호는 설명용 예시다">
<defs><marker id="cg9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="318" rx="12"/>
<g class="product-art">
<text class="label" x="16" y="22">칸 1</text>
<path class="seam" fill="none" d="M20,38 L20,32 L188,32 L188,38"/><text class="small" x="104" y="20">처리 끝</text>
<path class="seam" fill="none" d="M196,38 L196,32 L278,32 L278,38"/><text class="small" x="237" y="20">받음·처리 전</text>
<path class="seam" fill="none" d="M284,38 L284,32 L366,32 L366,38"/><text class="small" x="325" y="20">안 받음</text>
<rect class="kf-metal" x="14" y="40" width="4" height="44"/><rect class="kf-metal" x="372" y="40" width="4" height="44"/>
<use href="#kf-box" x="20" y="44" width="40" height="35"/><text class="chip" x="36.7" y="66.1">0</text>
<use href="#kf-box" x="64" y="44" width="40" height="35"/><text class="chip" x="80.7" y="66.1">1</text>
<use href="#kf-box" x="108" y="44" width="40" height="35"/><text class="chip" x="124.7" y="66.1">2</text>
<use href="#kf-box" x="152" y="44" width="40" height="35"/><text class="chip" x="168.7" y="66.1">3</text>
<use href="#kf-box" x="196" y="44" width="40" height="35"/><text class="chip" x="212.7" y="66.1">4</text>
<use href="#kf-box" x="240" y="44" width="40" height="35"/><text class="chip" x="256.7" y="66.1">5</text>
<use href="#kf-box" x="284" y="44" width="40" height="35"/><text class="chip" x="300.7" y="66.1">6</text>
<use href="#kf-box" x="328" y="44" width="40" height="35"/><text class="chip" x="344.7" y="66.1">7</text>
<rect class="kf-metal" x="14" y="79" width="362" height="5"/>
<use href="#kf-worker" x="300" y="92" width="26" height="41.6" opacity=".5"/><use href="#kf-stop" x="318" y="88" width="14" height="14"/>
<rect class="selected" x="334" y="94" width="48" height="20" rx="10"/><text class="chip white" x="358" y="104">멈춤</text><text class="chip" x="358" y="124">옛 담당</text>
<text class="chip" x="330" y="150">기억: 다음은 6</text>
<path class="line" d="M313,162 L313,194" marker-end="url(#cg9)"/><text class="chip" x="226" y="178">처리 뒤 장부에 적어요 (커밋)</text>
<use href="#kf-worker" x="30" y="170" width="36" height="57.6"/>
<text class="big" x="48" y="246">새 담당</text><text class="small" x="48" y="264">칸 1 이어받음</text>
<path class="line" d="M60,166 L206,88" marker-end="url(#cg9)"/><text class="chip" x="92" y="94">② 4번 자리부터 주세요</text>
<path class="line" d="M74,224 L262,224" marker-end="url(#cg9)"/><text class="chip" x="150" y="212">① 장부 확인</text>
<use href="#kf-cg-ledger" x="266" y="198" width="96" height="67.2"/>
<text class="small" x="333" y="221">다음은</text><text class="big" x="336" y="244">4</text>
<text class="chip" x="314" y="280">센터 장부 · 칸 1</text>
<text class="small" x="200" y="298">4~5번은 받았지만 처리 전이라 장부엔 아직 4</text>
<text class="small" x="200" y="316">4부터 다시 읽으면 4~5번을 또 읽어요 (중복) → 다음 장</text>
</g>
</svg>
<ol class="steps">
<li>다음 자리는 담당자만 기억해서 교대하면 사라져요</li>
<li>다음 자리(오프셋)를 센터 장부에 적는 일이 커밋이에요</li>
<li>새 담당은 장부에 적힌 4번부터 읽어요 (예시)</li>
</ol>
<p class="more">장부(__consumer_offsets)도 여러 건물에 복사돼요 (<a href="{{ '/2026/11/15/replication/' | relative_url }}">5편</a>) · 참고: <a href="https://kafka.apache.org/41/implementation/distribution/">Apache Kafka 4.1: 코디네이터와 오프셋 저장</a></p>
</section>

<section class="slide">
<h3>커밋이 일과 어긋나면 중복이나 누락이 생겨요</h3>
<svg class="dg" viewBox="0 0 400 310" role="img" aria-label="칸 1의 4번 자리 상자를 두 순서로 나란히 비교한 그림. 위는 4번 자리를 읽고 재고를 줄인 뒤 장부에 적기 전에 담당이 멈춘다. 장부는 그대로 4라서 새 담당이 4번 자리를 또 처리한다(중복). 아래는 4번 자리를 읽고 처리하기 전에 장부에 5를 적은 뒤 담당이 멈춘다. 장부가 5라서 새 담당은 4번 자리를 건너뛴다(누락). 번호는 설명용 예시다">
<defs><marker id="cg10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="298" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="24">처리한 뒤 커밋 전에 멈추면</text>
<use href="#kf-box" x="50" y="38" width="40" height="35"/><text class="chip" x="66.7" y="60.1">4</text>
<path class="line" d="M96,56 L174,56" marker-end="url(#cg10)"/>
<use href="#kf-box" x="180" y="38" width="40" height="35"/><text class="chip" x="196.7" y="60.1">4</text>
<circle class="selected" cx="222" cy="66" r="9"/><text class="chip white" x="222" y="66">✓</text>
<path class="line" d="M234,56 L312,56" marker-end="url(#cg10)"/>
<use href="#kf-worker" x="318" y="34" width="24" height="38.4" opacity=".5"/><use href="#kf-stop" x="334" y="30" width="14" height="14"/>
<text class="chip" x="72" y="92">① 4번 자리 읽어요</text><text class="chip" x="200" y="92">② 재고를 줄여요</text><text class="chip" x="330" y="92">③ 담당이 멈춰요</text>
<use href="#kf-cg-ledger" x="20" y="110" width="40" height="28"/><text class="chip" x="88" y="124">장부 4</text>
<rect class="highlight" x="118" y="111" width="270" height="26" rx="13"/><text class="chip" x="253" y="124">새 담당이 4번 자리를 또 처리해요 (중복)</text>
<path class="rule" d="M12,154 L388,154"/>
<text class="label center" x="200" y="176">처리하기 전에 커밋하면</text>
<use href="#kf-box" x="50" y="190" width="40" height="35"/><text class="chip" x="66.7" y="212.1">4</text>
<path class="line" d="M96,208 L168,208" marker-end="url(#cg10)"/>
<use href="#kf-cg-ledger" x="172" y="188" width="56" height="39.2"/><text class="chip" x="213" y="207.5">5</text>
<path class="line" d="M234,208 L312,208" marker-end="url(#cg10)"/>
<use href="#kf-worker" x="318" y="186" width="24" height="38.4" opacity=".5"/><use href="#kf-stop" x="334" y="182" width="14" height="14"/>
<text class="chip" x="72" y="244">① 4번 자리 읽어요</text><text class="chip" x="200" y="244">② 장부에 5를 적어요</text><text class="chip" x="330" y="244">③ 담당이 멈춰요</text>
<use href="#kf-cg-ledger" x="20" y="262" width="40" height="28"/><text class="chip" x="88" y="276">장부 5</text>
<rect class="highlight" x="118" y="263" width="270" height="26" rx="13"/><text class="chip" x="253" y="276">새 담당이 4번 자리를 건너뛰어요 (누락)</text>
</g>
</svg>
<ol class="steps">
<li>처리 뒤 커밋 전에 멈추면 재고가 두 번 줄 수 있어요</li>
<li>처리 전에 커밋하면 그 주문의 재고가 안 줄 수 있어요</li>
<li>그래서 보통 처리를 끝낸 뒤 커밋해요</li>
</ol>
<p class="more">빠지면 모르지만 겹치면 거를 수 있어요. 같은 소식을 두 번 받아도 괜찮게 만드는 법은 <a href="{{ '/2026/11/15/delivery-semantics/' | relative_url }}">7편</a>에서 봐요</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 읽을 때 무엇을 조심해요?</h2>

<div class="slide-with-question">
<section class="slide">
<h3>자동 커밋은 일이 끝났는지 보지 않아요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="자동 커밋은 담당 프로그램이 5초마다 다음 읽기 요청 때 장부를 대신 적는 것이다. 처리를 일꾼에게 맡겨 다음 읽기 요청이 먼저 오는 경우의 시간 막대 그림으로, 요청, 받음, 처리, 커밋 네 줄이다. 담당자가 1번째 읽기 요청(poll())으로 4번과 5번 자리 상자를 받아 일꾼에게 맡긴다. 5초가 지나 2번째 읽기 요청 때 받은 5번까지 자동으로 커밋해 장부에 다음은 6을 적는다. 그때 4~5번 처리 막대는 아직 이어지고 있어서 끝나기 전에 커밋된다. 그 사이 담당이 멈추면 새 담당은 6부터 읽어 4~5번 자리를 건너뛴다. 번호는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="22">자동 커밋 (Kafka 4.1 Java 기본)</text><text class="small" x="364" y="22">시간 →</text>
<text class="small" x="200" y="42">담당 프로그램이 5초마다 다음 요청 때 장부를 대신 적어요</text>
<text class="chip" x="28" y="78">요청</text><text class="chip" x="28" y="116">받음</text><text class="chip" x="28" y="154">처리</text><text class="chip" x="28" y="195">커밋</text>
<rect class="selected" x="48" y="66" width="104" height="24" rx="12"/><text class="chip white mono" x="100" y="78">1번째 poll()</text>
<use href="#kf-cg-clock" x="168" y="66" width="24" height="24"/><text class="chip" x="208" y="78">5초</text>
<rect class="selected" x="236" y="66" width="104" height="24" rx="12"/><text class="chip white mono" x="288" y="78">2번째 poll()</text>
<path class="line dash" d="M240,92 L240,178"/>
<use href="#kf-box" x="68" y="102" width="32" height="28"/><text class="chip" x="81.3" y="119.7">4</text>
<use href="#kf-box" x="104" y="102" width="32" height="28"/><text class="chip" x="117.3" y="119.7">5</text>
<rect class="highlight" x="68" y="142" width="262" height="24" rx="6"/><text class="chip" x="148" y="154">일꾼에게 맡긴 4~5번 처리 중</text>
<text class="chip" x="362" y="154">처리 끝</text>
<use href="#kf-cg-ledger" x="232" y="180" width="44" height="30.8"/><text class="chip" x="318" y="195">다음은 6</text>
<text class="small" x="200" y="240">커밋 뒤 4~5번이 끝나기 전에 멈추면 건너뛰어요</text>
</g>
</svg>
<ol class="steps">
<li>1번째 읽기 요청(poll())으로 4~5번을 받아요 (예시)</li>
<li>5초가 지나면 다음 읽기 요청 때 받은 번호까지 커밋해요</li>
<li>이 동작은 기본으로 켜져 있어요 (enable.auto.commit)</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html">Kafka 4.1 KafkaConsumer: 자동 커밋</a> · <a href="https://kafka.apache.org/41/configuration/consumer-configs/">컨슈머 설정</a> · <a href="https://github.com/apache/kafka/blob/4.1/clients/src/main/java/org/apache/kafka/clients/consumer/internals/ConsumerCoordinator.java">poll과 자동 커밋 코드</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 자동 커밋이 기본이면 끄고 직접 커밋해야 하나요?</summary>
<p>A. 다음 요청 전에 받은 걸 다 처리한다면 자동 커밋도 괜찮아요. 처리를 따로 맡긴다면 끄고 끝낸 뒤 직접 커밋해요 (<a href="{{ '/2026/11/15/delivery-semantics/' | relative_url }}">7편</a>).</p>
</details>
</aside>
</div>

<section class="slide">
<h3>장부 자리를 못 쓰면 시작 위치 설정을 따라요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="장부가 없는 새 팀이라는 같은 상황에서 시작 위치 설정만 다르게 위아래로 비교한 그림. 점선 칸은 보관 기간이 지나 지워진 0~2번 자리이고 3~7번 상자가 남아 있으며 끝에 새 상자가 온다. 위 latest(기본)는 3~7번을 건너뛰고 새 상자부터 읽는다. 새 소식만 필요할 때 쓴다. 아래 earliest는 남아 있는 가장 오래된 3번부터 새 상자까지 다 읽는다. 지난 것도 다 처리할 때 쓴다. 번호는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<g class="product-art">
<text class="chip" x="200" y="22">두 줄 모두 장부 없음 (새 팀)</text>
<text class="label center" x="200" y="48">latest · 끝부터 (Kafka 4.1 Java 기본)</text>
<rect class="kf-metal" x="10" y="58" width="4" height="40"/><rect class="kf-metal" x="356" y="58" width="4" height="40"/>
<rect class="line dash" x="16" y="67" width="28" height="27" rx="3"/><text class="chip" x="30" y="80.5">0</text>
<rect class="line dash" x="54" y="67" width="28" height="27" rx="3"/><text class="chip" x="68" y="80.5">1</text>
<rect class="line dash" x="92" y="67" width="28" height="27" rx="3"/><text class="chip" x="106" y="80.5">2</text>
<use href="#kf-box" x="128" y="64.25" width="34" height="29.75"/><text class="chip" x="142.2" y="83">3</text>
<use href="#kf-box" x="166" y="64.25" width="34" height="29.75"/><text class="chip" x="180.2" y="83">4</text>
<use href="#kf-box" x="204" y="64.25" width="34" height="29.75"/><text class="chip" x="218.2" y="83">5</text>
<use href="#kf-box" x="242" y="64.25" width="34" height="29.75"/><text class="chip" x="256.2" y="83">6</text>
<use href="#kf-box" x="280" y="64.25" width="34" height="29.75"/><text class="chip" x="294.2" y="83">7</text>
<use href="#kf-box" x="318" y="64.25" width="34" height="29.75"/><text class="chip" x="332.2" y="83">새</text>
<rect class="kf-metal" x="10" y="94" width="350" height="4"/>
<text class="chip" x="68" y="114">지워짐</text>
<path class="seam" fill="none" d="M128,102 L128,108 L314,108 L314,102"/><text class="chip" x="221" y="120">건너뜀</text>
<polygon class="selected" points="326.2,112 338.2,112 332.2,102"/><text class="chip" x="332" y="124">여기부터</text>
<text class="small" x="200" y="144">새 소식만 필요하면 latest</text>
<path class="rule" d="M12,158 L388,158"/>
<text class="label center" x="200" y="174">earliest · 남은 처음부터</text>
<rect class="kf-metal" x="10" y="184" width="4" height="40"/><rect class="kf-metal" x="356" y="184" width="4" height="40"/>
<rect class="line dash" x="16" y="193" width="28" height="27" rx="3"/><text class="chip" x="30" y="206.5">0</text>
<rect class="line dash" x="54" y="193" width="28" height="27" rx="3"/><text class="chip" x="68" y="206.5">1</text>
<rect class="line dash" x="92" y="193" width="28" height="27" rx="3"/><text class="chip" x="106" y="206.5">2</text>
<use href="#kf-box" x="128" y="190.25" width="34" height="29.75"/><text class="chip" x="142.2" y="209">3</text>
<use href="#kf-box" x="166" y="190.25" width="34" height="29.75"/><text class="chip" x="180.2" y="209">4</text>
<use href="#kf-box" x="204" y="190.25" width="34" height="29.75"/><text class="chip" x="218.2" y="209">5</text>
<use href="#kf-box" x="242" y="190.25" width="34" height="29.75"/><text class="chip" x="256.2" y="209">6</text>
<use href="#kf-box" x="280" y="190.25" width="34" height="29.75"/><text class="chip" x="294.2" y="209">7</text>
<use href="#kf-box" x="318" y="190.25" width="34" height="29.75"/><text class="chip" x="332.2" y="209">새</text>
<rect class="kf-metal" x="10" y="220" width="350" height="4"/>
<text class="chip" x="68" y="240">지워짐</text>
<path class="seam" fill="none" d="M128,228 L128,234 L352,234 L352,228"/><text class="chip" x="250" y="246">다 읽음</text>
<polygon class="selected" points="136.2,248 148.2,248 142.2,238"/><text class="chip" x="142" y="260">여기부터</text>
<text class="small" x="200" y="280">지난 것도 다 처리하려면 earliest</text>
</g>
</svg>
<ol class="steps">
<li>새 팀이라 장부 자리가 없을 때 써요</li>
<li>적힌 자리의 상자가 지워졌을 때도 써요</li>
<li>설정 이름은 auto.offset.reset이에요 (번호는 예시)</li>
</ol>
<p class="more">보관 기간은 <a href="{{ '/2026/11/15/retention-compaction/' | relative_url }}">6편</a>에서 봐요 · 참고: <a href="https://kafka.apache.org/41/configuration/consumer-configs/">Java 컨슈머 설정: 시작 위치</a></p>
</section>
</div>

</div>
</div>
