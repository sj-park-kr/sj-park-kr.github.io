---
layout: post
product_ui: true
design: night
title: "택배가 두 번 오거나 사라지면? 물류센터로 이해하는 카프카 전달 보장"
description: "그림으로 보는 Kafka 전달 보장: 장부(오프셋 커밋)를 언제 적느냐로 갈리는 최대 한 번·최소 한 번·정확히 한 번, 자동 커밋의 함정, 결과와 장부를 함께 확정하는 트랜잭션과 read_committed, Kafka 밖의 일을 조심할 점을 동화책처럼 설명합니다."
date: 2026-11-15 15:30:00 +0900
series: kafka
episode: 7
summary: "소식이 남아 있어도 처리는 누락되거나 겹칠 수 있어요. 세 가지 약속을 비교하고 결과와 읽은 위치를 함께 확정하는 이유를 알아봐요."
youtube: -vq-8GKqIR0
---

<div class="lesson lesson-hierarchy storybook">
<div class="kafka-art">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
{% include kafka-art.html %}
<!-- 7편 전용 소품. 직접 그림. 색은 product.css의 kf- 클래스. ledger=장부(읽을 자리), db=저장소, stop=멈춤 표지, clock=제한 시간, phone=문자 받는 휴대폰, tally=집계판, gauge=측정 계기, screen=실시간 화면 -->
<symbol id="kf-ds-ledger" viewBox="0 0 64 48"><rect class="kf-roof" x="0" y="4" width="64" height="44" rx="4"/><rect class="kf-paper" x="5" y="8" width="54" height="36" rx="2"/><path class="kf-slat" d="M12 34H52M12 39H40"/><rect class="kf-metal" x="13" y="0" width="3" height="10" rx="1.5"/><rect class="kf-metal" x="25" y="0" width="3" height="10" rx="1.5"/><rect class="kf-metal" x="37" y="0" width="3" height="10" rx="1.5"/><path class="kf-orange" d="M50 4H56V18L53 15L50 18Z"/></symbol>
<symbol id="kf-ds-db" viewBox="0 0 48 56"><path class="kf-door" d="M2 8V48A22 6 0 0 0 46 48V8Z"/><ellipse class="kf-roof" cx="24" cy="8" rx="22" ry="6"/><path class="kf-slat" d="M2 19A22 6 0 0 0 46 19"/><rect class="kf-paper" x="7" y="28" width="34" height="14" rx="2"/></symbol>
<symbol id="kf-ds-stop" viewBox="0 0 32 32"><path class="kf-orange" d="M9.4 0H22.6L32 9.4V22.6L22.6 32H9.4L0 22.6V9.4Z"/></symbol>
<symbol id="kf-ds-clock" viewBox="0 0 32 36"><rect class="kf-roof" x="12" y="0" width="8" height="5" rx="1.5"/><circle class="kf-roof" cx="16" cy="20" r="15"/><circle class="kf-paper" cx="16" cy="20" r="12"/><path class="kf-check" d="M16 20V12M16 20L21 23"/></symbol>
<symbol id="kf-ds-phone" viewBox="0 0 28 46"><rect class="kf-roof" x="0" y="0" width="28" height="46" rx="5"/><rect class="kf-paper" x="3" y="6" width="22" height="31" rx="2"/><rect class="kf-orange" x="6" y="10" width="14" height="7" rx="2"/><rect class="kf-door" x="8" y="21" width="14" height="6" rx="2"/><circle class="kf-door" cx="14" cy="41.5" r="2"/></symbol>
<symbol id="kf-ds-tally" viewBox="0 0 40 32"><rect class="kf-roof" x="0" y="0" width="40" height="32" rx="3"/><rect class="kf-paper" x="3" y="3" width="34" height="26" rx="2"/><rect class="kf-orange" x="8.5" y="8" width="3" height="16" rx="1"/><rect class="kf-orange" x="13.5" y="8" width="3" height="16" rx="1"/><rect class="kf-orange" x="18.5" y="8" width="3" height="16" rx="1"/><rect class="kf-orange" x="23.5" y="8" width="3" height="16" rx="1"/><path class="kf-orange" d="M6 18.6L29.4 10.8L30.4 13.6L7 21.4Z"/></symbol>
<symbol id="kf-ds-screen" viewBox="0 0 40 32"><rect class="kf-roof" x="0" y="0" width="40" height="26" rx="3"/><rect class="kf-paper" x="3" y="3" width="34" height="20" rx="1"/><rect class="kf-orange" x="7" y="14" width="5" height="7" rx="1"/><rect class="kf-orange" x="14" y="10" width="5" height="11" rx="1"/><rect class="kf-orange" x="21" y="12" width="5" height="9" rx="1"/><rect class="kf-orange" x="28" y="6" width="5" height="15" rx="1"/><rect class="kf-roof" x="16" y="26" width="8" height="4"/><rect class="kf-roof" x="11" y="30" width="18" height="2"/></symbol>
<symbol id="kf-ds-gauge" viewBox="0 0 40 26"><path class="kf-roof" d="M0 24A20 20 0 0 1 40 24V26H0Z"/><path class="kf-paper" d="M5 24A15 15 0 0 1 35 24Z"/><path class="kf-orange" d="M18.4 22.8L27.4 10.6L21.6 25.2Z"/><circle class="kf-door" cx="20" cy="24" r="3"/></symbol>
</defs>
</svg>
<!-- 기획: 주문 선반 4번 자리의 주문 B 상자 하나를 끝까지 따라간다. 재고(보낼 수 있는 택배 수)는 10개에서 9개로 줄고, 장부는 4번(다음에 읽을 자리)에서 5번으로 바뀌어야 한다. 새 담당은 멈춘 담당의 칸을 이어받은 담당(4편). 결과 소식은 "B 결과" 상자, 확정은 ✓, 취소는 "취소" 도장, 확정 전 상태는 "열린 묶음"으로만 쓴다. 용어: 칸=파티션, N번 자리=오프셋, 담당→센터는 "주세요", 센터→담당은 "건네요". -->

<div class="slide-group">
<h2 class="slide-group-title">문제: 남아 있어도 일은 빠지거나 겹쳐요</h2>

<section class="slide">
<h3>선반만 봐서는 일을 마쳤는지 몰라요</h3>
<svg class="dg" viewBox="0 0 400 280" role="img" aria-label="① 담당자(컨슈머)가 선반(토픽)의 4번 자리에서 주문 B 상자를 읽고 ② 저장소(DB)의 재고(보낼 수 있는 택배 수)를 10개에서 9개로 줄였다. ③ 장부를 5번으로 고치기 전에 멈춰서 장부에는 아직 4번이 적혀 있고 다음에도 4번부터 읽는다. 새 담당은 멈춘 담당의 칸을 이어받은 담당이다. 번호와 재고 수는 설명용 예시다">
<defs><marker id="ds1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="268" rx="12"/>
<g class="product-art">
<rect class="kf-metal" x="8" y="84" width="5" height="49"/><rect class="kf-metal" x="100" y="84" width="5" height="49"/>
<use href="#kf-box" x="14" y="90" width="40" height="35.0"/>
<use href="#kf-box" x="56" y="90" width="40" height="35.0"/><text class="chip" x="72.7" y="112.1">B</text>
<rect class="kf-metal" x="8" y="125" width="97" height="5"/>
<text class="chip" x="30.7" y="146">3번</text><text class="chip" x="72.7" y="146">4번</text>
<text class="big" x="56" y="176">선반</text><text class="small" x="56" y="196">토픽</text>
<path class="line" d="M110,108 L190,108" marker-end="url(#ds1)"/><text class="chip" x="152" y="124">① 4번을 읽어요</text>
<use href="#kf-worker" x="196" y="76" width="32" height="51.2"/>
<text class="big" x="212" y="150">담당자</text><text class="small" x="212" y="170">컨슈머</text>
<path class="line" d="M232,94 L314,52" marker-end="url(#ds1)"/><text class="chip" x="238" y="40">② 재고를 9로 줄여요</text>
<use href="#kf-ds-db" x="318" y="26" width="40" height="46.7"/><text class="chip" x="338" y="55.2">9</text>
<text class="big" x="338" y="90">저장소</text><text class="chip" x="338" y="110">재고 10 → 9</text><text class="small" x="338" y="128">재고 = 보낼 택배 수</text>
<path class="line dash" d="M234,118 L252,142 M279,176 L290,190"/><text class="big" x="298" y="196">✕</text>
<use href="#kf-ds-stop" x="252" y="145" width="28" height="28"/><text class="chip white" x="266" y="159.5">멈춤</text>
<text class="chip" x="200" y="214">③ 멈춰서 5번을 못 적어요</text>
<use href="#kf-ds-ledger" x="310" y="176" width="64" height="48"/><text class="chip" x="342" y="197">4번</text>
<text class="big" x="342" y="240">장부</text><text class="chip" x="342" y="260">다음도 4번부터</text>
<text class="small" x="140" y="250">새 담당 = 멈춘 담당의 칸을 이어받은 담당</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M110,108 L190,108"/></circle>
</g>
</svg>
<ol class="steps">
<li>저장소(DB)는 서비스가 재고 수를 적어 두는 곳이에요</li>
<li>담당자(컨슈머)는 재고를 고친 뒤 장부를 따로 적어요</li>
<li>그 사이에 멈추면 새 담당은 4번을 또 읽어요 (예시)</li>
</ol>
<p class="more">장부와 커밋은 <a href="{{ '/2026/11/15/consumer-group/' | relative_url }}">4편 컨슈머 그룹</a>에서 봐요</p>
</section>

<section class="slide">
<h3>가게의 번호는 다시 읽기를 못 막아요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="가게(프로듀서)가 붙인 보낸 번호 7과 함께 맡긴 주문 B 상자는 센터 선반의 4번 자리에 한 번만 쌓였다. ① 센터가 4번 상자를 담당자에게 건네 재고가 10개에서 9개가 된 뒤 담당자가 멈춘다. ② 칸을 이어받은 새 담당이 4번을 달라고 하면 ③ 센터가 같은 상자를 또 건네 새 담당이 저장소의 재고를 9개에서 8개로 한 번 더 줄인다. 보낸 번호와 재고 수는 설명용 예시다">
<defs><marker id="ds2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="278" rx="12"/>
<g class="product-art">
<use href="#kf-shop" x="6" y="40" width="56" height="48.9"/>
<text class="chip" x="34" y="106">가게</text><text class="small" x="34" y="122">프로듀서</text>
<path class="line" d="M62,70 L160,70" marker-end="url(#ds2)"/><text class="chip" x="106" y="56">B · 보낸 번호 7</text><text class="small" x="110" y="86">가게가 붙임</text>
<path class="kf-roof" d="M156,48 L176,26 H284 L304,48 Z"/>
<rect class="kf-wall" x="162" y="48" width="136" height="78"/>
<rect class="kf-orange" x="200" y="29" width="60" height="17" rx="3"/><text class="chip white" x="230" y="37.5">센터</text>
<rect class="kf-metal" x="176" y="58" width="4" height="48"/><rect class="kf-metal" x="280" y="58" width="4" height="48"/>
<use href="#kf-box" x="188" y="66" width="40" height="35.0"/>
<use href="#kf-box" x="232" y="66" width="40" height="35.0"/><text class="chip" x="248.7" y="88.1">B</text>
<rect class="kf-metal" x="176" y="101" width="108" height="5"/>
<text class="chip" x="204.7" y="117">3번</text><text class="chip" x="252" y="117">4번 자리</text>
<text class="small" x="346" y="64">센터 선반에</text><text class="small" x="346" y="82">한 번만 쌓여요</text>
<path class="line" d="M170,128 L86,196" marker-end="url(#ds2)"/><text class="chip" x="92" y="150">① 4번 건네요</text>
<use href="#kf-worker" x="56" y="190" width="30" height="48"/>
<use href="#kf-ds-stop" x="20" y="196" width="28" height="28"/><text class="chip white" x="34" y="210.5">멈춤</text>
<text class="chip" x="71" y="254">담당자</text><text class="chip" x="71" y="272">재고 10 → 9</text>
<path class="line" d="M254,188 L254,132" marker-end="url(#ds2)"/><text class="chip" x="206" y="146">② 4번 주세요</text>
<path class="line" d="M268,132 L268,190" marker-end="url(#ds2)"/><text class="chip" x="316" y="176">③ 또 건네요</text>
<use href="#kf-worker" x="250" y="190" width="30" height="48"/>
<text class="chip" x="265" y="254">새 담당</text><text class="small" x="265" y="272">칸을 이어받음</text>
<path class="line" d="M284,216 L330,216" marker-end="url(#ds2)"/><text class="chip" x="307" y="202">−1</text>
<use href="#kf-ds-db" x="334" y="194" width="40" height="46.7"/><text class="chip" x="354" y="223.2">8</text>
<text class="chip" x="354" y="254">저장소</text><text class="chip" x="354" y="272">재고 9 → 8</text>
<rect class="highlight" x="104" y="222" width="124" height="24" rx="12"/><text class="chip" x="166" y="234">같은 일을 두 번 해요</text>
</g>
</svg>
<ol class="steps">
<li>3편의 번호(멱등성)는 가게가 다시 보낸 것만 걸러요</li>
<li>담당자가 다시 읽으면 재고 일도 한 번 더 해요 (예시)</li>
<li>그래서 읽는 쪽의 약속(전달 보장)이 따로 있어요</li>
</ol>
<p class="more">번호를 붙여 다시 보내는 법은 <a href="{{ '/2026/11/15/producer/' | relative_url }}">3편 프로듀서</a>에서 봐요</p>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>Apache Kafka 개발자들이 함께 제안한 <b>KIP-98</b>(Kafka 개선 제안 문서의 98번)은 재시도 중복을 막는 기능을 넘어 여러 파티션에 남기는 결과를 함께 확정하려고 나왔어요. Kafka 0.11.0.0부터 멱등 프로듀서(3편의 번호로 재시도 중복을 막는 방식)와 트랜잭션(여러 기록을 함께 확정하거나 취소하는 묶음)을 지원해요.</p>
<p>제안 제목의 “Exactly Once Delivery and Transactional Messaging”은 정확히 한 번 전달과 트랜잭션 메시징이라는 뜻이에요. 주문을 읽고 처리한 결과를 다시 Kafka에 쓰는 서비스에서 출력과 읽은 위치가 어긋나는 문제를 풀기 위한 기능이에요.</p>
<p>참고: <a href="https://cwiki.apache.org/confluence/display/KAFKA/KIP-98+-+Exactly+Once+Delivery+and+Transactional+Messaging">KIP-98: 제안 배경과 공동 제안자</a> · <a href="https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/producer/KafkaProducer.html">KafkaProducer: 도입 버전과 트랜잭션</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">세 약속: 빠짐과 겹침 중 무엇을 막을까요</h2>

<section class="slide">
<h3>장부를 먼저 적으면 빠지고 늦게 적으면 겹쳐요</h3>
<svg class="dg" viewBox="0 0 400 380" role="img" aria-label="담당자가 4번 상자(주문 B)를 처리하는 같은 일을 위아래로 나란히 비교한 그림. 위는 담당이 장부에 5번을 먼저 적고 멈춰 재고는 10개 그대로다. 칸을 이어받은 새 담당은 5번부터 읽어 재고 처리가 빠진다(최대 한 번, 처리 0번일 수도). 아래는 담당이 재고를 9개로 먼저 줄이고 멈춰 장부를 5번으로 못 적어 4번 그대로다. 새 담당은 4번부터 다시 읽어 재고를 두 번 줄인다(최소 한 번, 처리 2번일 수도). 점선 칸은 멈춰서 하지 못한 일로, 위는 재고 줄이기이고 아래는 장부 적기다. 장부는 센터에, 재고는 저장소에 있어 한 번에 못 적고 적는 순서는 개발자가 코드로 정한다. 번호와 재고 수는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="368" rx="12"/>
<g class="product-art">
<text class="chip" x="98" y="40">담당자</text>
<use href="#kf-worker" x="124" y="12" width="30" height="48"/>
<use href="#kf-box" x="162" y="22" width="40" height="35.0"/><text class="chip" x="178.7" y="44.1">B</text>
<text class="chip" x="294" y="30">4번 상자 · 주문 B</text>
<text class="small" x="294" y="52">새 담당 = 칸을 이어받은 담당</text>
<path class="rule" d="M12,70 L388,70"/>
<text class="label" x="16" y="90">담당이 장부를 먼저 적으면</text><text class="chip" x="300" y="90">최대 한 번 · 처리 0번일 수도</text>
<use href="#kf-ds-ledger" x="52" y="107" width="48" height="36"/><text class="chip" x="76" y="122.8">5번</text>
<use href="#kf-ds-stop" x="182" y="107" width="36" height="36"/><text class="chip white" x="200" y="125.5">멈춤</text>
<rect class="line dash" x="296" y="101" width="60" height="50" rx="8"/>
<use href="#kf-ds-db" x="308" y="104" width="36" height="42"/><text class="chip" x="326" y="130.3">10</text>
<text class="chip" x="76" y="166">① 장부에 5번 적어요</text><text class="chip" x="200" y="166">② 담당이 멈춰요</text><text class="chip" x="326" y="166">③ 재고는 못 줄여요</text>
<rect class="highlight" x="70" y="176" width="260" height="24" rx="12"/><text class="chip" x="200" y="188">새 담당은 5번부터 · 재고 처리가 빠져요</text>
<path class="rule" d="M12,210 L388,210"/>
<text class="label" x="16" y="230">담당이 재고를 먼저 줄이면</text><text class="chip" x="300" y="230">최소 한 번 · 처리 2번일 수도</text>
<use href="#kf-ds-db" x="58" y="244" width="36" height="42"/><text class="chip" x="76" y="270.3">9</text>
<use href="#kf-ds-stop" x="182" y="247" width="36" height="36"/><text class="chip white" x="200" y="265.5">멈춤</text>
<rect class="line dash" x="294" y="241" width="64" height="50" rx="8"/>
<use href="#kf-ds-ledger" x="302" y="247" width="48" height="36"/><text class="chip" x="326" y="262.8">4번</text>
<text class="chip" x="76" y="306">① 재고를 9로 줄여요</text><text class="chip" x="200" y="306">② 담당이 멈춰요</text><text class="chip" x="326" y="306">③ 장부는 못 적어요</text>
<rect class="highlight" x="70" y="316" width="260" height="24" rx="12"/><text class="chip" x="200" y="328">새 담당은 4번부터 · 재고를 두 번 줄여요</text>
<path class="rule" d="M12,350 L388,350"/>
<text class="small" x="200" y="364">장부는 센터에, 재고는 저장소에 있어 한 번에 못 적어요</text>
</g>
</svg>
<ol class="steps">
<li>장부를 먼저 적으면 최대 한 번(at-most-once)이에요 (예시)</li>
<li>재고를 먼저 하면 최소 한 번(at-least-once)이에요</li>
<li>둘 다 막는 약속은 정확히 한 번(exactly-once)이에요</li>
</ol>
<p class="more">새 담당이 장부부터 읽는 과정은 <a href="{{ '/2026/11/15/consumer-group/' | relative_url }}">4편</a> · 지워진 소식은 <a href="{{ '/2026/11/15/retention-compaction/' | relative_url }}">6편</a>에서 봐요 · 참고: <a href="https://kafka.apache.org/41/design/design/#message-delivery-semantics">Apache Kafka 4.1: 세 전달 보장과 컨슈머 복구</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>자동 커밋은 5초가 지난 뒤 처음 달라고 할 때 적어요</h3>
<svg class="dg" viewBox="0 0 400 256" role="img" aria-label="처리를 따로 맡기고 바로 다음 상자를 달라고 하는 담당자의 시간 줄 그림. 자동 커밋은 담당 프로그램(라이브러리)이 대신 적는다. 0초에 다음 상자를 달라고 할 때 3번까지 끝났으니 장부에 4번을 적는다. 3초에 달라고 할 때는 5초가 안 지나 건너뛰고 받은 4번 상자(주문 B)는 따로 처리하기 시작해 9초에 끝난다. 5초가 지나도 아직 적히지 않고 7초에 처음 달라고 할 때 4번도 끝난 걸로 쳐서 장부에 5번을 적는다. 이때 멈추면 새 담당은 5번부터 읽어 4번이 빠진다. 시각은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="244" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="22">처리를 따로 맡기고 다음 상자를 달라면</text>
<text class="small" x="200" y="40">자동 커밋 = 담당 프로그램(라이브러리)이 대신 적어요</text>
<circle class="kf-roof" cx="132" cy="58" r="6"/><text class="small" x="214" y="58">= 담당이 다음 상자 달라</text>
<use href="#kf-ds-ledger" x="42" y="72" width="36" height="27"/><text class="chip" x="60" y="83.8">4번</text>
<text class="small" x="60" y="112">3번까지 끝남</text>
<text class="small" x="150" y="114">건너뜀</text>
<use href="#kf-ds-ledger" x="252" y="72" width="36" height="27"/><text class="chip" x="270" y="83.8">5번</text>
<text class="small" x="270" y="112">4번도 끝난 걸로 침</text>
<path class="line dash" d="M210,120 L210,146"/>
<rect class="kf-metal" x="30" y="130" width="340" height="6" rx="3"/>
<circle class="kf-roof" cx="60" cy="133" r="6"/><circle class="kf-roof" cx="150" cy="133" r="6"/><circle class="kf-roof" cx="270" cy="133" r="6"/>
<text class="small" x="60" y="154">0초</text><text class="small" x="150" y="154">3초</text><text class="small" x="210" y="154">5초</text><text class="small" x="270" y="154">7초</text><text class="small" x="330" y="154">9초</text><text class="small" x="366" y="154">시간 →</text>
<use href="#kf-worker" x="74" y="162" width="24" height="38.4"/><text class="small" x="86" y="214">담당자</text>
<use href="#kf-box" x="112" y="164" width="34" height="29.75"/><text class="chip" x="126.2" y="182.8">B</text>
<rect class="highlight" x="150" y="162" width="180" height="34" rx="8"/><text class="big" x="210" y="179">4번 처리 중</text>
<path class="line dash" d="M270,164 L270,202"/>
<text class="chip" x="244" y="220">이때 멈추면 새 담당은 5번부터</text>
<text class="chip" x="244" y="238">4번이 빠져요</text>
</g>
</svg>
<ol class="steps">
<li>7초에야 적는 건 그때 처음 달라고 해서예요 (예시)</li>
<li>적을 땐 받아 간 상자를 다 끝난 걸로 쳐요</li>
<li>그래서 덜 끝낸 채 달라고 하면 빠질 수 있어요</li>
</ol>
<p class="more">자동 커밋(enable.auto.commit)은 기본으로 켜져 있고 간격(auto.commit.interval.ms)은 5초예요 (Kafka 4.1 Java 컨슈머) · 동작은 <a href="{{ '/2026/11/15/consumer-group/' | relative_url }}">4편</a> · 참고: <a href="https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html">KafkaConsumer</a> · <a href="https://kafka.apache.org/41/configuration/consumer-configs/#enable.auto.commit">컨슈머 설정</a></p>
</section>
<aside class="author-questions" aria-label="작성자 질문 목록">
<details class="author-question">
<summary>Q. 자동 커밋은 언제 적힐지 제어가 안 되는데 보통 언제 써요?</summary>
<p>A. 받은 상자를 다음 요청 전에 직접 다 처리하는 단순한 담당자가 가끔 빠지거나 겹쳐도 괜찮은 일을 할 때 써요. 로그 모으기나 통계 집계가 그런 예예요. 자동 커밋은 멈추는 때에 따라 빠질 수도 겹칠 수도 있어요. 결제·재고처럼 그러면 안 되거나 처리를 일꾼(따로 도는 처리 스레드)에게 넘길 때는 자동 커밋을 끄고(enable.auto.commit=false) 일을 끝낸 뒤 직접 적어요(commitSync(), 장부에 적힐 때까지 기다리는 커밋).</p>
</details>
</aside>
</div>

<section class="slide">
<h3>재고를 줄일 때 주문 번호도 같이 적으면 겹쳐도 괜찮아요</h3>
<svg class="dg" viewBox="0 0 400 284" role="img" aria-label="같은 주문 B가 두 번 오는 두 경우를 위아래로 나란히 비교한 그림. 재고 담당이 주문 B 상자를 받고 주문 번호 B가 저장소에 있는지 먼저 묻고 저장소가 없어요 또는 있어요라고 답한다. 위 처음 온 주문 B는 저장소에 없어서 재고를 10개에서 9개로 줄이며 주문 번호 B를 한 번에 함께 적는다. 아래 다시 온 같은 주문 B는 저장소에 이미 B가 적혀 있어 건너뛰고 재고는 9개 그대로다. DB 트랜잭션은 저장소 안에서 함께 적는 묶음으로, 뒤에 나올 Kafka 트랜잭션과 이름만 같다. 주문 번호와 재고 수는 설명용 예시다">
<defs><marker id="ds5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="272" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="26">처음 온 주문</text>
<use href="#kf-box" x="16" y="48" width="40" height="35.0"/><text class="chip" x="32.7" y="70.1">B</text>
<path class="line" d="M62,66 L90,66" marker-end="url(#ds5)"/><text class="chip" x="76" y="52">읽기</text>
<use href="#kf-worker" x="94" y="42" width="28" height="44.8"/>
<path class="line" d="M126,60 L172,60" marker-end="url(#ds5)"/><text class="chip" x="147" y="48">B 있나?</text>
<path class="line" d="M172,78 L126,78" marker-end="url(#ds5)"/><text class="chip" x="149" y="92">없어요</text>
<use href="#kf-ds-db" x="176" y="42" width="36" height="42"/>
<rect class="kf-paper" x="222" y="40" width="166" height="52" rx="6"/>
<text class="chip" x="305" y="56">재고 10 → 9</text>
<rect class="highlight" x="247" y="68" width="116" height="20" rx="10"/><text class="chip" x="305" y="78">주문 번호 B 적음</text>
<text class="chip" x="36" y="108">주문 B</text><text class="small" x="108" y="108">재고 담당</text><text class="small" x="194" y="108">저장소</text>
<text class="small" x="305" y="110">함께 적음</text>
<path class="rule" d="M12,132 L388,132"/>
<text class="label center" x="200" y="154">다시 온 같은 주문</text>
<use href="#kf-box" x="16" y="176" width="40" height="35.0"/><text class="chip" x="32.7" y="198.1">B</text>
<path class="line" d="M62,194 L90,194" marker-end="url(#ds5)"/><text class="chip" x="76" y="180">읽기</text>
<use href="#kf-worker" x="94" y="170" width="28" height="44.8"/>
<path class="line" d="M126,188 L172,188" marker-end="url(#ds5)"/><text class="chip" x="147" y="176">B 있나?</text>
<path class="line" d="M172,206 L126,206" marker-end="url(#ds5)"/><text class="chip" x="149" y="220">있어요</text>
<use href="#kf-ds-db" x="176" y="170" width="36" height="42"/>
<rect class="kf-paper" x="222" y="168" width="166" height="52" rx="6"/>
<text class="chip" x="305" y="184">재고 9 그대로</text>
<rect class="highlight" x="235" y="196" width="140" height="20" rx="10"/><text class="chip" x="305" y="206">주문 번호 B 이미 있음</text>
<text class="chip" x="36" y="236">주문 B</text><text class="small" x="108" y="236">재고 담당</text><text class="small" x="194" y="236">저장소</text>
<text class="small" x="305" y="238">건너뜀</text>
<path class="rule" d="M12,252 L388,252"/>
<text class="small" x="200" y="268">DB 트랜잭션은 Kafka 트랜잭션과 이름만 같아요</text>
</g>
</svg>
<ol class="steps">
<li>재고 담당은 상자에 적힌 주문 번호(B)부터 저장소에서 찾아요</li>
<li>없으면 재고 −1과 번호를 한 번에 함께 적어요 (DB 트랜잭션)</li>
<li>그래서 최소 한 번이어도 재고는 한 번만 줄어요 (예시)</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">트랜잭션: 결과와 장부를 함께 확정하거나 취소해요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>재고 담당은 결과를 다른 선반에 맡겨요</h3>
<svg class="dg" viewBox="0 0 400 256" role="img" aria-label="이번엔 결과를 저장소가 아니라 선반에 맡기는 경우다. 센터 안에 주문 선반과 결과 선반이 있다. 센터가 주문 선반 4번 자리의 주문 B 상자를 재고 담당(담당자, 컨슈머)에게 건넨다. 재고 담당은 처리한 결과 소식인 B 결과 상자(재고 확보됨)를 센터의 결과 선반에 맡기고, 센터는 그 결과를 다음 팀에게 건넨다. 읽을 때는 컨슈머이고 맡길 때는 프로듀서다">
<defs><marker id="ds6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="244" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="22">이번엔 결과를 선반에 맡길 때</text>
<path class="kf-roof" d="M10,50 L28,32 H372 L390,50 Z"/>
<rect class="kf-wall" x="16" y="50" width="368" height="80"/>
<rect class="kf-orange" x="166" y="30" width="68" height="20" rx="3"/><text class="chip white" x="200" y="40">센터</text>
<rect class="kf-metal" x="30" y="60" width="5" height="51"/><rect class="kf-metal" x="112" y="60" width="5" height="51"/>
<use href="#kf-box" x="38" y="76" width="34" height="29.75"/>
<use href="#kf-box" x="75" y="76" width="34" height="29.75"/><text class="chip" x="89.2" y="94.8">B</text>
<rect class="kf-metal" x="30" y="106" width="87" height="5"/>
<text class="chip" x="52.2" y="122">3번</text><text class="chip" x="89.2" y="122">4번</text>
<rect class="kf-metal" x="270" y="56" width="5" height="55"/><rect class="kf-metal" x="352" y="56" width="5" height="55"/>
<use href="#kf-box" x="282" y="60" width="58" height="50.75"/><text class="chip" x="306.2" y="92">B 결과</text>
<rect class="kf-metal" x="270" y="111" width="87" height="5"/>
<text class="chip" x="71" y="144">주문 선반</text>
<text class="chip" x="311" y="144">결과 선반</text><text class="small" x="322" y="160">재고 확보됨</text>
<path class="line" d="M110,132 L180,168" marker-end="url(#ds6)"/><text class="chip" x="110" y="170">4번 건네요</text>
<path class="line" d="M220,168 L282,132" marker-end="url(#ds6)"/><text class="chip" x="262" y="178">맡겨요</text>
<use href="#kf-worker" x="184" y="150" width="32" height="51.2"/>
<text class="big" x="200" y="218">재고 담당</text><text class="small" x="200" y="236">= 담당자(컨슈머)</text>
<path class="line" d="M362,132 L362,186" marker-end="url(#ds6)"/><text class="chip" x="334" y="190">건네요</text>
<use href="#kf-worker" x="350" y="190" width="26" height="41.6"/>
<text class="chip" x="363" y="244">다음 팀</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M110,132 L180,168 M220,168 L282,132"/></circle>
</g>
</svg>
<ol class="steps">
<li>이번엔 저장소 대신 결과 소식을 선반에 맡겨요</li>
<li>다음 팀이 그 결과를 읽고 배송을 준비해요 (예시)</li>
<li>읽을 땐 담당자(컨슈머), 맡길 땐 가게(프로듀서)예요</li>
</ol>
</section>
<aside class="author-questions" aria-label="작성자 질문 목록">
<details class="author-question">
<summary>Q. 주문을 읽은 다음 결과를 다시 프로듀스하는 건 보통 언제 해요?</summary>
<p>A. 내 일의 결과를 다른 팀도 알아야 할 때 해요. 재고 담당이 “재고 확보됨”을 맡기면 배송 담당이 읽고 출고하듯 서비스를 직접 부르지 않고 이어 갈 수 있어요. 해외 주문만 골라 맡기거나 1분마다 판매 수를 세어 맡기는 처리도 같은 모양이고 Kafka Streams가 이 일을 전문으로 해요.</p>
</details>
<details class="author-question">
<summary>초보 독자 Q. 2-3처럼 저장소에 주문 번호를 함께 적으면 되지 않나요?</summary>
<p>A. 결과를 저장소가 아니라 Kafka 선반에 쓰면 결과와 번호를 함께 적을 저장소가 없어요. 그래서 선반에 쓰는 결과와 장부를 Kafka 안에서 함께 확정하는 트랜잭션을 써요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>결과와 장부를 한 묶음으로 확정해요</h3>
<svg class="dg" viewBox="0 0 400 252" role="img" aria-label="재고 담당이 ① B 결과 상자와 다음 5번을 적은 장부(__consumer_offsets)를 센터 안의 한 묶음(트랜잭션)에 올리고 ② 확정한다. 장부도 센터 안의 선반이라 묶음에 들어간다. 장부는 읽은 자리이고 결과 선반은 일의 결과다. 확정되면 센터가 결과를 다음 팀에게 건네 다음 팀이 이제 읽는다. 자동 커밋은 끈다. 묶음 밖에서 장부가 따로 적히면 안 되기 때문이다. 번호는 설명용 예시다">
<defs><marker id="ds10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="240" rx="12"/>
<g class="product-art">
<use href="#kf-worker" x="14" y="96" width="26" height="41.6"/>
<text class="chip" x="30" y="156">재고 담당</text>
<text class="chip" x="88" y="70">① 묶음에</text><text class="chip" x="88" y="86">올려요</text>
<path class="line" d="M44,100 L126,100" marker-end="url(#ds10)"/>
<path class="line" d="M44,140 L126,140" marker-end="url(#ds10)"/><text class="chip" x="98" y="156">② 확정</text>
<path class="kf-roof" d="M124,52 L144,32 H298 L318,52 Z"/>
<rect class="kf-wall" x="130" y="52" width="182" height="160"/>
<rect class="kf-orange" x="187" y="30" width="68" height="20" rx="3"/><text class="chip white" x="221" y="40">센터</text>
<text class="label center" x="221" y="68">묶음에 든 것 (트랜잭션)</text>
<rect class="line dash" x="140" y="80" width="164" height="126" rx="10"/>
<use href="#kf-box" x="146" y="92" width="56" height="49"/><text class="chip" x="169.3" y="122.9">B 결과</text>
<use href="#kf-ds-ledger" x="214" y="99" width="56" height="42"/><text class="chip" x="242" y="117.4">5번</text>
<rect class="kf-box" x="144" y="141" width="156" height="5"/>
<text class="chip" x="170" y="160">결과 소식</text>
<text class="chip" x="242" y="158">장부</text><text class="small mono" x="230" y="176">__consumer_offsets</text>
<text class="small" x="230" y="194">장부도 센터 안 선반</text>
<path class="line" d="M314,124 L354,124" marker-end="url(#ds10)"/><text class="chip" x="335" y="110">건네요</text>
<use href="#kf-worker" x="358" y="104" width="24" height="38.4"/>
<text class="chip" x="370" y="162">다음 팀</text><text class="small" x="360" y="180">이제 읽어요</text>
<text class="small" x="200" y="232">장부 = 읽은 자리 · 결과 선반 = 일의 결과</text>
</g>
</svg>
<ol class="steps">
<li>묶음째 확정하거나 취소하는 걸 트랜잭션이라 해요</li>
<li>확정(트랜잭션 커밋)은 장부 적기(오프셋 커밋)와 달라요</li>
<li>자동 커밋은 꺼서 장부를 묶음 안에서만 적어요 (enable.auto.commit=false)</li>
</ol>
<p class="more">장부(__consumer_offsets)는 <a href="{{ '/2026/11/15/consumer-group/' | relative_url }}">4편</a>에서 봐요 · 참고: <a href="https://kafka.apache.org/41/design/design/#using-transactions">Kafka 4.1: 트랜잭션 쓰기</a> · <a href="https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/producer/KafkaProducer.html#sendOffsetsToTransaction(java.util.Map,org.apache.kafka.clients.consumer.ConsumerGroupMetadata)">출력과 오프셋 묶기</a></p>
</section>

<section class="slide">
<h3>확정 전에 멈추면 묶음을 통째로 취소해요</h3>
<svg class="dg" viewBox="0 0 400 210" role="img" aria-label="재고 담당이 묶음을 확정하기 전에 멈춘 그림. 같은 이름으로 다시 켤 때나 1분이 지나면 센터가 묶음을 취소한다. 취소된 묶음 안에서 B 결과 상자에는 취소 도장이 찍히고 장부는 4번 그대로 남는다. 5번으로 바꾸려던 장부도 함께 취소된다. 번호는 설명용 예시다">
<defs><marker id="ds7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="198" rx="12"/>
<g class="product-art">
<use href="#kf-worker" x="36" y="74" width="32" height="51.2"/>
<g class="blink"><use href="#kf-ds-stop" x="38" y="34" width="28" height="28"/><text class="chip white" x="52" y="48.5">멈춤</text></g>
<text class="big" x="54" y="150">재고 담당</text><text class="small" x="54" y="170">멈췄어요</text>
<path class="line dash" d="M76,100 L144,100" marker-end="url(#ds7)"/><text class="chip" x="102" y="86">확정 못 함</text>
<rect class="line dash" x="148" y="20" width="240" height="170" rx="10"/>
<text class="label center" x="268" y="38">센터가 취소한 묶음</text>
<text class="chip" x="262" y="58">다시 켤 때나 1분이 지나면</text>
<use href="#kf-box" x="166" y="80" width="58" height="50.75"/><text class="chip" x="190.2" y="112">B 결과</text>
<g transform="rotate(-12 222 82)"><rect class="selected" x="200" y="71" width="44" height="22" rx="4"/><text class="chip white" x="222" y="82">취소</text></g>
<rect class="line dash" x="330" y="70" width="40" height="24" rx="3"/><text class="chip" x="350" y="82">5번</text>
<use href="#kf-ds-ledger" x="284" y="83" width="64" height="48"/><text class="chip" x="316" y="104">4번</text>
<rect class="kf-box" x="160" y="131" width="214" height="5"/>
<text class="chip" x="197" y="152">결과 · 취소 표시</text>
<text class="chip" x="318" y="152">장부 4번 그대로</text>
<text class="small" x="300" y="170">5번으로 바꾸려던 건 취소</text>
</g>
</svg>
<ol class="steps">
<li>결과와 장부가 함께 없던 일이 돼요</li>
<li>새 담당은 장부의 4번부터 다시 해요 (예시)</li>
<li>그래서 묶음 안에서는 멈춰도 확정된 결과는 한 번뿐이에요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/design/design/#using-transactions">Kafka 4.1: 트랜잭션과 복구 조건</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>열린 채 남은 묶음은 센터가 취소해요</h3>
<svg class="dg" viewBox="0 0 400 280" role="img" aria-label="확정도 취소도 안 된 열린 묶음이 취소되는 두 경우를 위아래로 나란히 비교한 그림. 위는 B 결과 상자가 든 열린 묶음을 센터가 1분이 지나 취소한다. 1분은 묶음에 처음 올린 때부터 센다. 아래는 앞 재고 담당이 멈춘 뒤 같은 묶음 이름(개발자가 설정에 적는 이름)의 담당이 다시 켜져 센터가 끝내지 못한 앞 묶음을 취소한다">
<defs><marker id="ds9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="268" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="26">열린 채 시간이 지나면</text>
<use href="#kf-center" x="14" y="52" width="70" height="47.8"/>
<text class="big" x="49" y="122">센터</text>
<path class="line" d="M88,70 L236,70" marker-end="url(#ds9)"/><text class="chip" x="162" y="56">1분 지나 취소</text>
<text class="small" x="162" y="90">묶음에 처음 올린 때부터 셈</text>
<rect class="line dash" x="240" y="44" width="146" height="62" rx="8"/>
<use href="#kf-box" x="250" y="50" width="58" height="50.75"/><text class="chip" x="274.2" y="82">B 결과</text>
<use href="#kf-ds-clock" x="322" y="56" width="28" height="31.5"/>
<g transform="rotate(-12 278 56)"><rect class="selected" x="260" y="46" width="36" height="20" rx="4"/><text class="chip white" x="278" y="56">취소</text></g>
<text class="chip" x="313" y="122">열린 묶음 취소</text>
<path class="rule" d="M12,136 L388,136"/>
<text class="label center" x="200" y="158">같은 이름으로 다시 켜면</text>
<use href="#kf-worker" x="16" y="186" width="26" height="41.6"/>
<use href="#kf-ds-stop" x="15" y="154" width="28" height="28"/><text class="chip white" x="29" y="168.5">멈춤</text>
<rect class="highlight" x="54" y="162" width="50" height="18" rx="9"/><text class="chip" x="79" y="171">다시 켬</text>
<use href="#kf-worker" x="62" y="184" width="30" height="48"/>
<text class="chip" x="56" y="248">같은 묶음 이름</text><text class="small" x="80" y="266">개발자가 설정에 적는 이름</text>
<path class="line" d="M98,206 L170,206" marker-end="url(#ds9)"/><text class="chip" x="134" y="192">같은 이름</text>
<use href="#kf-center" x="174" y="182" width="70" height="47.8"/>
<text class="big" x="209" y="248">센터</text>
<path class="line" d="M248,206 L290,206" marker-end="url(#ds9)"/><text class="chip" x="269" y="192">취소</text>
<rect class="line dash" x="294" y="174" width="94" height="62" rx="8"/>
<use href="#kf-box" x="302" y="180" width="58" height="50.75"/><text class="chip" x="326.2" y="212">B 결과</text>
<g transform="rotate(-12 352 188)"><rect class="selected" x="334" y="178" width="36" height="20" rx="4"/><text class="chip white" x="352" y="188">취소</text></g>
<text class="chip" x="341" y="248">앞 묶음 취소</text>
</g>
</svg>
<ol class="steps">
<li>확정도 취소도 안 한 묶음이 열린 묶음이에요</li>
<li>1분이 지나면 센터가 취소해요 (transaction.timeout.ms 기본)</li>
<li>같은 묶음 이름(transactional.id)으로 다시 켜면 센터가 앞 묶음을 취소해요</li>
</ol>
<p class="more">기본값은 Kafka 4.1 Java 프로듀서 기준 · 참고: <a href="https://kafka.apache.org/41/configuration/producer-configs/#transaction.timeout.ms">제한 시간</a> · <a href="https://kafka.apache.org/41/configuration/producer-configs/#transactional.id">transactional.id</a> · <a href="https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/producer/KafkaProducer.html#initTransactions()">앞 묶음 정리</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 같은 묶음 이름을 두 담당이 함께 쓰면요?</summary>
<p>A. 나중에 켠 쪽이 그 이름의 묶음을 이어 쓰고 먼저 켠 쪽은 더 쓰지 못하게 막혀요(ProducerFencedException). 그래서 동시에 도는 담당마다 이름을 다르게 정해요.</p>
<p>참고: <a href="https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/producer/KafkaProducer.html">Kafka 4.1 KafkaProducer</a></p>
</details>
<details class="author-question">
<summary>초보 독자 Q. 다시 켜면 왜 앞 묶음을 취소해요?</summary>
<p>A. 멈춘 줄 알았던 옛 담당이 늦게 살아나 결과를 또 쓰지 못하게 하려고요. 새 담당이 켜지면 센터는 앞 묶음을 정리하고 옛 담당을 막아요.</p>
</details>
</aside>
</div>

<div class="slide-with-question">
<section class="slide">
<h3>다음 팀은 취소된 결과를 건너뛰어요</h3>
<svg class="dg" viewBox="0 0 400 268" role="img" aria-label="결과 선반에 확정(✓), 열린 묶음(초시계), 취소(도장) 표시가 붙은 상자 세 개가 있다. 다음 팀(결과를 읽는 다른 서비스)은 확정만 읽는 모드(isolation.level=read_committed)로 읽어 확정된 상자는 꺼내 읽고 열린 묶음의 상자는 끝날 때까지 기다리고 취소된 상자는 건너뛴다. read_committed는 다음 팀 개발자가 설정에 적는다">
<defs><marker id="ds8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="256" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="22">결과 선반 · 확정만 읽기</text><text class="small mono" x="200" y="40">isolation.level=read_committed</text>
<rect class="kf-metal" x="84" y="56" width="5" height="62"/><rect class="kf-metal" x="377" y="56" width="5" height="62"/>
<use href="#kf-box" x="110" y="71" width="48" height="42"/><text class="chip" x="130" y="97.5">✓</text>
<use href="#kf-box" x="210" y="71" width="48" height="42"/>
<use href="#kf-ds-clock" x="244" y="56" width="22" height="24.75"/>
<use href="#kf-box" x="310" y="71" width="48" height="42"/>
<g transform="rotate(-12 340 80)"><rect class="selected" x="320" y="70" width="40" height="20" rx="4"/><text class="chip white" x="340" y="80">취소</text></g>
<rect class="kf-metal" x="84" y="113" width="298" height="5"/>
<text class="big" x="130" y="134">확정</text><text class="big" x="230" y="134">열린 묶음</text><text class="big" x="330" y="134">취소</text>
<path class="line" d="M130,146 L130,172" marker-end="url(#ds8)"/>
<path class="line" d="M230,146 L230,172" marker-end="url(#ds8)"/>
<path class="line" d="M330,146 L330,172" marker-end="url(#ds8)"/>
<rect class="selected" x="85" y="176" width="90" height="24" rx="12"/><text class="chip white" x="130" y="188">꺼내 읽어요</text>
<rect class="highlight" x="185" y="176" width="90" height="24" rx="12"/><text class="chip" x="230" y="188">기다려요</text>
<rect class="line dash" x="285" y="176" width="90" height="24" rx="12"/><text class="chip" x="330" y="188">건너뛰어요</text>
<use href="#kf-worker" x="22" y="164" width="28" height="44.8"/>
<path class="line" d="M48,148 L104,118" marker-end="url(#ds8)"/><text class="chip" x="52" y="116">읽기</text>
<text class="chip" x="36" y="222">다음 팀</text>
<path class="rule" d="M12,232 L388,232"/>
<text class="small" x="200" y="250">다음 팀 = 결과를 읽는 다른 서비스</text>
</g>
</svg>
<ol class="steps">
<li>다음 팀(컨슈머)도 확정만 읽게 설정해요 (read_committed)</li>
<li>열린 묶음은 취소될 수도 있어 끝날 때까지 기다려요</li>
<li>기본(read_uncommitted)은 취소된 것도 읽어요</li>
</ol>
<p class="more">기본값은 Kafka 4.1 Java 컨슈머 기준이에요 · 참고: <a href="https://kafka.apache.org/41/configuration/consumer-configs/#isolation.level">읽기 모드의 기본값</a> · <a href="https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html">KafkaConsumer: 트랜잭션 메시지 읽기</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 기본이 read_uncommitted면 트랜잭션이 소용없나요?</summary>
<p>A. 쓰는 쪽 묶음은 그대로 확정되거나 취소되지만 읽는 쪽이 기본값이면 취소된 결과도 읽어요. 그래서 다음 팀은 isolation.level=read_committed를 꼭 켜야 해요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>Kafka 밖의 일은 트랜잭션이 되돌리지 못해요</h3>
<svg class="dg" viewBox="0 0 400 362" role="img" aria-label="위 왼쪽 묶음에 든 것(센터 안)에는 B 결과 상자가 놓인 결과 선반과 5번을 적은 장부가 있다. 위 오른쪽 묶음에 안 든 것에는 재고 9개와 다음 번호 5번을 함께 적는 저장소(DB)와 주문 B 문자를 받는 문자·결제 회사가 있다. 저장소에 함께 적는 방법은 2-3과 같고 적는 값만 다르다. 아래 칸은 묶음이 취소된 뒤다. 묶음 안의 B 결과에는 취소 도장이 찍히고 장부는 4번으로 돌아가지만 묶음에 안 든 저장소의 재고 9개와 다음 5번은 그대로 남고 다시 처리하면 문자가 두 번 간다. 번호와 재고 수는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="350" rx="12"/>
<g class="product-art">
<path class="rule" d="M200,12 L200,210"/>
<text class="label center" x="101" y="28">묶음에 든 것</text>
<rect class="kf-metal" x="56" y="40" width="4" height="56"/><rect class="kf-metal" x="142" y="40" width="4" height="56"/>
<use href="#kf-box" x="70" y="40" width="58" height="50.75"/><text class="chip" x="94.2" y="72">B 결과</text>
<rect class="kf-metal" x="56" y="91" width="90" height="5"/>
<text class="chip" x="101" y="112">결과 선반</text>
<use href="#kf-ds-ledger" x="69" y="132" width="64" height="48"/><text class="chip" x="101" y="153">5번</text>
<text class="chip" x="101" y="198">장부</text>
<text class="label center" x="299" y="28">묶음에 안 든 것</text>
<use href="#kf-ds-db" x="226" y="46" width="36" height="42"/>
<rect class="kf-paper" x="270" y="46" width="112" height="42" rx="6"/>
<text class="chip" x="326" y="59">재고 9</text><text class="chip" x="326" y="77">다음 5번</text>
<text class="chip" x="299" y="108">저장소: 재고 + 다음 번호</text>
<text class="small" x="299" y="124">2-3과 같은 방법 · 값만 달라요</text>
<use href="#kf-ds-phone" x="232" y="140" width="26" height="42.7"/>
<rect class="highlight" x="272" y="148" width="106" height="26" rx="8"/><text class="chip" x="325" y="161">주문 B 문자</text>
<text class="chip" x="299" y="198">문자·결제 회사</text>
<path class="rule" d="M12,216 L388,216"/>
<text class="label center" x="200" y="236">묶음이 취소되면</text>
<path class="rule" d="M200,248 L200,350"/>
<use href="#kf-box" x="22" y="248" width="58" height="50.75"/><text class="chip" x="46.2" y="280">B 결과</text>
<g transform="rotate(-12 72 254)"><rect class="selected" x="54" y="244" width="36" height="20" rx="4"/><text class="chip white" x="72" y="254">취소</text></g>
<use href="#kf-ds-ledger" x="112" y="250" width="64" height="48"/><text class="chip" x="144" y="271">4번</text>
<text class="chip" x="101" y="324">결과 취소</text><text class="chip" x="101" y="340">장부 4번으로</text>
<use href="#kf-ds-db" x="214" y="246" width="28" height="32.7"/><text class="chip" x="228" y="266.4">9</text>
<rect class="highlight" x="245" y="250" width="144" height="24" rx="8"/><text class="chip" x="317" y="262">재고 9 · 다음 5번 그대로</text>
<use href="#kf-ds-phone" x="219" y="284" width="18" height="29.6"/>
<rect class="highlight" x="252" y="288" width="54" height="22" rx="8"/><text class="chip" x="279" y="299">B 문자</text>
<rect class="highlight" x="312" y="288" width="62" height="22" rx="8"/><text class="chip" x="343" y="299">또 B 문자</text>
<text class="chip" x="299" y="324">재고는 그대로 · 못 되돌려요</text><text class="chip" x="299" y="340">문자는 두 번 가요</text>
</g>
</svg>
<ol class="steps">
<li>재고와 다음 번호를 한곳에 적어야 함께 남아요 (예시)</li>
<li>다시 켜면 장부 말고 저장소에 적힌 번호부터 읽어요</li>
<li>문자는 받는 회사가 같은 주문 번호를 걸러야 해요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/design/design/#message-delivery-semantics">Apache Kafka 4.1: 외부 시스템과의 협력</a></p>
</section>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="같은 기준 세 줄로 짝지은 그림. 결과를 쓰는 곳: 왼쪽 Kafka 안에서 읽고 다시 써요(트랜잭션), 오른쪽 바깥 저장소에 써요(최소 한 번과 주문 번호 확인). 빠짐과 겹침: 왼쪽 겹치면 안 되는 합계인 집계(트랜잭션), 오른쪽 조금 빠져도 되는 값인 측정값(최대 한 번). 기다림: 왼쪽은 함께 다음 팀이 확정만 읽어 열린 묶음을 기다리고, 오른쪽 바로 보여야 하는 화면은 기다리지 않게 최대 한 번. 트랜잭션이 느린 이유는 다음 팀이 열린 묶음을 기다려서다">
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<g class="product-art">
<path class="rule" d="M200,12 L200,254"/>
<rect class="selected" x="21" y="18" width="160" height="32" rx="16"/><text class="big white" x="101" y="34">✓ 트랜잭션을 써요</text>
<text class="small" x="101" y="62">정확히 한 번</text>
<rect class="highlight" x="229" y="18" width="140" height="32" rx="16"/><text class="big" x="299" y="34">✕ 안 써도 돼요</text>
<text class="small" x="299" y="62">최소·최대 한 번</text>
<use href="#kf-box" x="18" y="86" width="32" height="28"/><text class="chip" x="122" y="92">Kafka 안에서</text><text class="chip" x="122" y="108">읽고 다시 써요</text>
<use href="#kf-ds-db" x="216" y="84" width="28" height="32.7"/><text class="chip" x="318" y="92">바깥 저장소에 써요</text><text class="small" x="318" y="108">최소 한 번 + 번호 확인</text>
<use href="#kf-ds-tally" x="16" y="148" width="36" height="28.8"/><text class="chip" x="122" y="154">집계예요</text><text class="small" x="122" y="170">겹치면 안 되는 합계</text>
<use href="#kf-ds-gauge" x="212" y="152" width="36" height="23.4"/><text class="chip" x="318" y="154">측정값이에요</text><text class="small" x="318" y="170">조금 빠져도 되는 값</text><text class="small" x="318" y="186">최대 한 번</text>
<use href="#kf-worker" x="23" y="206" width="22" height="35.2"/><text class="chip" x="122" y="216">함께: 다음 팀은</text><text class="chip" x="122" y="232">확정만 읽기</text>
<use href="#kf-ds-screen" x="212" y="210" width="36" height="28.8"/><text class="chip" x="318" y="216">바로 보여야 하는 화면</text><text class="small" x="318" y="232">기다리지 않게 최대 한 번</text>
<path class="rule" d="M12,258 L388,258"/>
<text class="small" x="200" y="276">트랜잭션이 느린 이유: 다음 팀이 열린 묶음을 기다려서</text>
</g>
</svg>
<ol class="steps">
<li>트랜잭션은 확정을 기다려 더 느려질 수 있어요</li>
<li>바깥 저장소면 최소 한 번에 주문 번호 확인을 더해요</li>
<li>조금 빠져도 되는 실시간 화면은 최대 한 번도 골라요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/design/design/#message-delivery-semantics">Apache Kafka 4.1: 전달 보장과 트랜잭션</a></p>
</section>
</div>

</div>
</div>
