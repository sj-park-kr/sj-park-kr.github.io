---
layout: post
product_ui: true
design: night
title: "물류센터 건물 하나가 불타면? 택배 물류센터로 이해하는 Kafka 복제"
description: "그림으로 보는 Kafka 복제: 같은 칸을 여러 건물에 따라 적는 리더와 팔로워, 잘 따라오는 사본의 명단(ISR), 꺼내 읽을 경계선(HW), 최소 사본 수(min.insync.replicas), 리더 교체와 안전 후보(ELR), 뒤처진 사본 선출(unclean)의 위험을 동화책처럼 설명합니다."
date: 2026-11-15 14:30:00 +0900
series: kafka
episode: 5
youtube: g5ppw2sHY44
summary: "건물이 멈춰도 소식을 이어 가려면 사본이 필요해요. 누가 따라왔는지와 몇 곳에 남겨야 성공인지 함께 살펴봐요."
---

<div class="lesson lesson-hierarchy storybook">
<div class="kafka-art">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
{% include kafka-art.html %}
<!-- 이 글 전용 소품(직접 그림): kf-rp-disk 디스크. 건물·관리실·멈춤 배지는 공용 kf-bldg, kf-bldg-lead, kf-office, kf-stop을 쓴다. -->
<symbol id="kf-rp-disk" viewBox="0 0 40 34"><rect class="kf-roof" x="0" y="0" width="40" height="34" rx="4"/><circle class="kf-door" cx="17" cy="17" r="12"/><circle class="kf-roof" cx="17" cy="17" r="3"/><rect class="kf-metal" x="26" y="7" width="10" height="3" rx="1"/><circle class="kf-led" cx="34" cy="28" r="2"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 건물이 하나뿐이면 멈춰요</h2>

<section class="slide">
<h3>건물이 하나뿐이면 멈출 때 못 읽어요</h3>
<svg class="dg" viewBox="0 0 400 222" role="img" aria-label="가게(프로듀서)가 맡긴 소식이 건물(브로커) 1 한 곳의 칸 0 선반에만 있다. 선반에는 용산 주문 A12, A15, A20 상자가 놓여 있는데 그 건물이 멈춰 담당자(컨슈머)가 상자를 꺼내지 못하고 기다린다. 다른 건물에는 이 소식이 없다. 멈춘 건물은 흐리게 그리고 ✕ 표시와 멈춤 글자를 붙였다. 주문 번호는 설명용 예시다">
<defs><marker id="rp1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="210" rx="12"/>
<g class="product-art">
<use href="#kf-shop" x="10" y="52" width="76" height="66.33"/>
<text class="big" x="48" y="136">가게</text>
<text class="small" x="48" y="156">프로듀서</text>
<path class="line" d="M90,96 L128,96" marker-end="url(#rp1)"/>
<text class="chip" x="109" y="84">소식</text>
<g opacity=".5"><path class="kf-roof" d="M130,62 L150,40 L250,40 L270,62 Z"/><rect class="kf-wall" x="134" y="62" width="132" height="78"/><rect class="kf-metal" x="138" y="72" width="4" height="48.5"/><rect class="kf-metal" x="258" y="72" width="4" height="48.5"/><use href="#kf-box" x="145" y="84" width="36" height="31.5"/><use href="#kf-box" x="183" y="84" width="36" height="31.5"/><use href="#kf-box" x="221" y="84" width="36" height="31.5"/><rect class="kf-metal" x="138" y="115.5" width="124" height="5"/></g><text class="chip" x="160" y="103.88">A12</text><text class="chip" x="198" y="103.88">A15</text><text class="chip" x="236" y="103.88">A20</text><text class="chip" x="200" y="131">칸 0 · 용산</text><rect class="kf-paper" x="172" y="42" width="56" height="17" rx="3"/><text class="chip" x="200" y="50.5">건물 1</text><use class="blink" href="#kf-stop" x="255" y="33" width="18" height="18"/>
<text class="big" x="200" y="152">건물 · 멈춤</text>
<text class="small" x="200" y="172">브로커</text>
<use href="#kf-worker" x="330" y="58" width="30" height="48"/>
<text class="big" x="345" y="124">담당자</text>
<text class="small" x="345" y="144">컨슈머</text>
<path class="line dash" d="M326,84 L268,84" marker-end="url(#rp1)"/>
<text class="chip" x="297" y="72">기다려요</text>
<text class="small" x="200" y="198">다른 건물엔 이 소식이 없어요</text>
</g>
</svg>
<ol class="steps">
<li>담당자는 건물이 돌아올 때까지 기다려요</li>
<li>이 칸(파티션)의 소식이 그 건물에만 있어서예요</li>
</ol>
<p class="more">읽는 쪽(컨슈머)이 멈출 때 담당자를 바꾸는 법은 <a href="{{ '/2026/11/15/consumer-group/' | relative_url }}">4편 컨슈머 그룹</a>에서 봐요</p>
</section>

<section class="slide">
<h3>멈추면 기다리고 망가지면 잃어요</h3>
<svg class="dg" viewBox="0 0 400 192" role="img" aria-label="사본이 없는 건물 1 하나가 고장 나는 두 경우를 좌우로 나란히 비교한 그림. 두 건물 모두 멈췄다. 왼쪽 잠시 멈춤은 디스크가 정상이라 선반의 A12, A15, A20 상자가 또렷이 남아 있어 돌아오면 다시 읽는다. 오른쪽 디스크 고장은 디스크가 깨져 상자 A12, A15, A20이 점선 자리만 남고 되찾지 못한다. 멈춘 건물은 흐리게 그리고 ✕ 표시와 멈춤 글자를 붙였다. 주문 번호는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="180" rx="12"/>
<g class="product-art">
<path class="rule" d="M200,12 L200,180"/>
<text class="label center" x="103" y="26">잠시 멈춤</text>
<text class="label center" x="297" y="26">디스크 고장</text>
<g opacity=".5"><path class="kf-roof" d="M10,64 L30,42 L114,42 L134,64 Z"/><rect class="kf-wall" x="14" y="64" width="116" height="54"/></g><rect class="kf-paper" x="44" y="44" width="56" height="17" rx="3"/><text class="chip" x="72" y="52.5">건물 1</text><use href="#kf-stop" x="119" y="35" width="18" height="18"/>
<rect class="kf-metal" x="17" y="72" width="4" height="45"/><rect class="kf-metal" x="123" y="72" width="4" height="45"/><use href="#kf-box" x="22" y="84" width="32" height="28"/><use href="#kf-box" x="56" y="84" width="32" height="28"/><use href="#kf-box" x="90" y="84" width="32" height="28"/><rect class="kf-metal" x="17" y="112" width="110" height="5"/><text class="chip" x="35.33" y="101.67">A12</text><text class="chip" x="69.33" y="101.67">A15</text><text class="chip" x="103.33" y="101.67">A20</text>
<use href="#kf-rp-disk" x="146" y="66" width="36" height="30.6"/>
<text class="chip" x="164" y="112">디스크 정상</text>
<g opacity=".5"><path class="kf-roof" d="M204,64 L224,42 L308,42 L328,64 Z"/><rect class="kf-wall" x="208" y="64" width="116" height="54"/></g><rect class="kf-paper" x="238" y="44" width="56" height="17" rx="3"/><text class="chip" x="266" y="52.5">건물 1</text><use href="#kf-stop" x="313" y="35" width="18" height="18"/>
<rect class="kf-metal" x="211" y="72" width="4" height="45"/><rect class="kf-metal" x="317" y="72" width="4" height="45"/><rect class="line dash" x="216" y="89.33" width="26.67" height="22.67" rx="3"/><rect class="line dash" x="250" y="89.33" width="26.67" height="22.67" rx="3"/><rect class="line dash" x="284" y="89.33" width="26.67" height="22.67" rx="3"/><rect class="kf-metal" x="211" y="112" width="110" height="5"/><text class="chip" x="229.33" y="100.67">A12</text><text class="chip" x="263.33" y="100.67">A15</text><text class="chip" x="297.33" y="100.67">A20</text>
<use href="#kf-rp-disk" x="340" y="66" width="36" height="30.6"/><polygon class="kf-paper" points="357,66 362,76 356,82 363,96.6 359,96.6 352,83 358,77 353,66"/>
<text class="chip" x="358" y="112">디스크 깨짐</text>
<text class="chip" x="103" y="140">멈춤 · 이 칸을 못 써요</text>
<text class="chip" x="297" y="140">멈춤 · 이 칸을 못 써요</text>
<text class="chip" x="103" y="164">돌아오면 다시 읽어요</text>
<text class="chip" x="297" y="164">되찾지 못해요</text>
</g>
</svg>
<ol class="steps">
<li>멈춰도 저장된 소식은 그대로 남아 있어요</li>
<li>디스크(저장 장치)가 망가지면 되살릴 곳이 없어요</li>
<li>그래서 다른 건물에 사본을 남겨 둬요 (복제)</li>
</ol>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>링크드인에서 Kafka를 만들던 준 라오(Jun Rao) 등 개발자들은 브로커 한 대의 장애가 소식을 읽지 못하거나 잃는 문제로 이어지는 것을 줄이려 했어요. 그래서 여러 브로커에 같은 소식을 남기는 복제를 Kafka 0.8에 추가했어요.</p>
<p>준 라오는 2013년 링크드인 기술 블로그에서 복제 설계를 소개했어요. 장애가 나도 보내고 읽는 일을 이어 가며 소식을 지키는 설계예요. 복제(replication)는 같은 소식의 사본을 여러 곳에 만든다는 뜻이에요.</p>
<p>참고: <a href="https://www.linkedin.com/blog/engineering/open-source/intra-cluster-replication-apache-kafka">준 라오가 설명한 복제의 배경</a> · <a href="https://cwiki.apache.org/confluence/spaces/KAFKA/pages/30749496/Changes+in+Kafka+0.8">Apache Kafka 0.8의 복제 도입</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">사본: 같은 칸을 여러 건물에 적어요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>같은 칸을 다른 건물에도 따라 적어요</h3>
<svg class="dg" viewBox="0 0 400 306" role="img" aria-label="① 가게가 주문 A20 상자를 건물 1의 리더에게 맡긴다. ② 아래 왼쪽 건물 2와 오른쪽 건물 3의 팔로워가 리더에게 주세요 하고 달라고 한다. ③ 리더가 A20을 건네면 팔로워는 A12, A15 뒤에 A20을 같은 순서로 따라 적는 중이다(점선 자리). 리더 건물은 지붕 아래 주황 띠로 표시했다. 리더도 사본 1이고 팔로워 둘을 합쳐 사본이 3개이며 이것이 복제 계수 3이다. 숫자와 주문 번호는 설명용 예시다">
<defs><marker id="rp2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="294" rx="12"/>
<g class="product-art">
<use href="#kf-shop" x="12" y="30" width="72" height="62.84"/>
<text class="big" x="48" y="110">가게</text>
<path class="line" d="M88,74 L120,74" marker-end="url(#rp2)"/>
<text class="chip" x="104" y="60">① A20</text>
<path class="kf-roof" d="M120,42 L140,20 L260,20 L280,42 Z"/><path class="kf-orange" d="M123.64,38 L276.36,38 L280,42 L120,42 Z"/><rect class="kf-wall" x="124" y="42" width="152" height="58"/><rect class="kf-metal" x="128" y="52" width="4" height="46.5"/><rect class="kf-metal" x="268" y="52" width="4" height="46.5"/><use href="#kf-box" x="143" y="62" width="36" height="31.5"/><use href="#kf-box" x="182" y="62" width="36" height="31.5"/><use href="#kf-box" x="221" y="62" width="36" height="31.5"/><rect class="kf-metal" x="128" y="93.5" width="144" height="5"/><text class="chip" x="158" y="81.88">A12</text><text class="chip" x="197" y="81.88">A15</text><text class="chip" x="236" y="81.88">A20</text><rect class="kf-paper" x="172" y="22" width="56" height="17" rx="3"/><text class="chip" x="200" y="30.5">건물 1</text>
<text class="big" x="338" y="52">사본 1</text>
<text class="small" x="338" y="74">리더도 사본</text>
<path class="kf-roof" d="M12,172 L32,150 L160,150 L180,172 Z"/><rect class="kf-wall" x="16" y="172" width="160" height="58"/><rect class="kf-metal" x="20" y="182" width="4" height="46.5"/><rect class="kf-metal" x="168" y="182" width="4" height="46.5"/><use href="#kf-box" x="39" y="192" width="36" height="31.5"/><use href="#kf-box" x="78" y="192" width="36" height="31.5"/><rect class="line dash" x="117" y="198" width="30" height="25.5" rx="3"/><rect class="kf-metal" x="20" y="223.5" width="152" height="5"/><text class="chip" x="54" y="211.88">A12</text><text class="chip" x="93" y="211.88">A15</text><text class="chip" x="132" y="210.75">A20</text><rect class="kf-paper" x="68" y="152" width="56" height="17" rx="3"/><text class="chip" x="96" y="160.5">건물 2</text>
<path class="kf-roof" d="M220,172 L240,150 L368,150 L388,172 Z"/><rect class="kf-wall" x="224" y="172" width="160" height="58"/><rect class="kf-metal" x="228" y="182" width="4" height="46.5"/><rect class="kf-metal" x="376" y="182" width="4" height="46.5"/><use href="#kf-box" x="247" y="192" width="36" height="31.5"/><use href="#kf-box" x="286" y="192" width="36" height="31.5"/><rect class="line dash" x="325" y="198" width="30" height="25.5" rx="3"/><rect class="kf-metal" x="228" y="223.5" width="152" height="5"/><text class="chip" x="262" y="211.88">A12</text><text class="chip" x="301" y="211.88">A15</text><text class="chip" x="340" y="210.75">A20</text><rect class="kf-paper" x="276" y="152" width="56" height="17" rx="3"/><text class="chip" x="304" y="160.5">건물 3</text>
<path class="line" d="M136,148 L136,102" marker-end="url(#rp2)"/>
<text class="chip" x="100" y="125">② 주세요</text>
<path class="line" d="M160,102 L160,148" marker-end="url(#rp2)"/>
<text class="chip" x="183" y="110">③ A20</text>
<path class="line" d="M264,148 L264,102" marker-end="url(#rp2)"/>
<text class="chip" x="300" y="125">② 주세요</text>
<path class="line" d="M240,102 L240,148" marker-end="url(#rp2)"/>
<text class="chip" x="217" y="130">③ A20</text>
<text class="big" x="96" y="248">사본 2</text>
<text class="small" x="96" y="268">팔로워</text>
<text class="big" x="304" y="248">사본 3</text>
<text class="small" x="304" y="268">팔로워</text>
<text class="chip" x="200" y="290">사본 3개 = 복제 계수 3 (예시)</text>
<circle class="packet" r="5"><animateMotion dur="3s" repeatCount="indefinite" path="M88,74 L120,74 M136,148 L136,102 M160,102 L160,148"/></circle>
<circle class="packet" r="5"><animateMotion dur="3s" repeatCount="indefinite" path="M88,74 L120,74 M264,148 L264,102 M240,102 L240,148"/></circle>
</g>
</svg>
<ol class="steps">
<li>가게는 리더(받아 적는 건물)에만 맡겨요</li>
<li>팔로워(따라 적는 건물)는 리더에게 달라고 해 적어요</li>
<li>리더를 포함한 사본 수가 복제 계수예요</li>
</ol>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 사본을 3개 두면 저장 공간도 세 배가 드나요?</summary>
<p>A. 같은 메시지를 세 브로커에 각각 저장하므로 메시지를 보관하는 공간은 사본 하나일 때의 약 세 배가 필요해요. 리더도 그 세 사본 중 하나예요.</p>
</details>
<details class="author-question">
<summary>초보 독자 Q. 가게는 왜 리더에게만 맡기고 팔로워는 달라고 해요?</summary>
<p>A. 칸 하나의 순서를 리더 한 곳에서 정해야 사본들이 같은 순서로 적어요. 팔로워는 1편의 담당자처럼 리더에게 와서 가져가므로 밀린 소식을 한 번에 묶어 받을 수 있어요. 참고: <a href="https://kafka.apache.org/41/design/design/#replication">Kafka 4.1 설계: 복제</a></p>
</details>
</aside>
</div>

<section class="slide">
<h3>한 건물이 칸마다 리더도 사본도 맡아요</h3>
<svg class="dg" viewBox="0 0 400 232" role="img" aria-label="건물 세 곳이 각각 칸 0, 1, 2 선반을 모두 보관하는 그림. 건물 1은 칸 0의 리더이고 칸 1과 2는 사본으로 둔다. 건물 2는 칸 1의 리더, 건물 3은 칸 2의 리더다. 연주황 줄이 리더 칸이고 리더 칸이 건물마다 달라 한 건물에 일이 몰리지 않는다. 같은 칸의 사본은 서로 다른 건물에 있다. 배치는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="220" rx="12"/>
<g class="product-art">
<path class="kf-roof" d="M6,42 L26,20 L114,20 L134,42 Z"/><rect class="kf-wall" x="10" y="42" width="120" height="116"/><rect class="kf-paper" x="42" y="22" width="56" height="17" rx="3"/><text class="chip" x="70" y="30.5">건물 1</text>
<rect class="highlight" x="14" y="48" width="112" height="30" rx="5"/>
<text class="chip" x="32" y="63">칸 0</text>
<use href="#kf-box" x="56" y="52" width="24" height="21"/>
<rect class="kf-metal" x="52" y="73" width="34" height="3"/>
<rect class="selected" x="96" y="54" width="28" height="18" rx="9"/><text class="chip white" x="110" y="63">리더</text>
<text class="chip" x="32" y="99">칸 1</text>
<use href="#kf-box" x="56" y="88" width="24" height="21"/>
<rect class="kf-metal" x="52" y="109" width="34" height="3"/>
<text class="chip" x="110" y="99">사본</text>
<text class="chip" x="32" y="135">칸 2</text>
<use href="#kf-box" x="56" y="124" width="24" height="21"/>
<rect class="kf-metal" x="52" y="145" width="34" height="3"/>
<text class="chip" x="110" y="135">사본</text>
<path class="kf-roof" d="M136,42 L156,20 L244,20 L264,42 Z"/><rect class="kf-wall" x="140" y="42" width="120" height="116"/><rect class="kf-paper" x="172" y="22" width="56" height="17" rx="3"/><text class="chip" x="200" y="30.5">건물 2</text>
<text class="chip" x="162" y="63">칸 0</text>
<use href="#kf-box" x="186" y="52" width="24" height="21"/>
<rect class="kf-metal" x="182" y="73" width="34" height="3"/>
<text class="chip" x="240" y="63">사본</text>
<rect class="highlight" x="144" y="84" width="112" height="30" rx="5"/>
<text class="chip" x="162" y="99">칸 1</text>
<use href="#kf-box" x="186" y="88" width="24" height="21"/>
<rect class="kf-metal" x="182" y="109" width="34" height="3"/>
<rect class="selected" x="226" y="90" width="28" height="18" rx="9"/><text class="chip white" x="240" y="99">리더</text>
<text class="chip" x="162" y="135">칸 2</text>
<use href="#kf-box" x="186" y="124" width="24" height="21"/>
<rect class="kf-metal" x="182" y="145" width="34" height="3"/>
<text class="chip" x="240" y="135">사본</text>
<path class="kf-roof" d="M266,42 L286,20 L374,20 L394,42 Z"/><rect class="kf-wall" x="270" y="42" width="120" height="116"/><rect class="kf-paper" x="302" y="22" width="56" height="17" rx="3"/><text class="chip" x="330" y="30.5">건물 3</text>
<text class="chip" x="292" y="63">칸 0</text>
<use href="#kf-box" x="316" y="52" width="24" height="21"/>
<rect class="kf-metal" x="312" y="73" width="34" height="3"/>
<text class="chip" x="370" y="63">사본</text>
<text class="chip" x="292" y="99">칸 1</text>
<use href="#kf-box" x="316" y="88" width="24" height="21"/>
<rect class="kf-metal" x="312" y="109" width="34" height="3"/>
<text class="chip" x="370" y="99">사본</text>
<rect class="highlight" x="274" y="120" width="112" height="30" rx="5"/>
<text class="chip" x="292" y="135">칸 2</text>
<use href="#kf-box" x="316" y="124" width="24" height="21"/>
<rect class="kf-metal" x="312" y="145" width="34" height="3"/>
<rect class="selected" x="356" y="126" width="28" height="18" rx="9"/><text class="chip white" x="370" y="135">리더</text>
<rect class="highlight" x="102" y="176" width="16" height="16" rx="3"/>
<text class="chip" x="206" y="184">= 리더 칸 · 건물마다 달라요</text>
<text class="small" x="200" y="208">한 건물에 일이 몰리지 않게</text>
</g>
</svg>
<ol class="steps">
<li>칸(파티션)마다 리더 건물이 따로 정해져요 (예시)</li>
<li>같은 칸의 사본은 늘 서로 다른 건물에 둬요</li>
</ol>
</section>

<section class="slide">
<h3>잘 따라오는 사본만 명단에 남아요</h3>
<svg class="dg" viewBox="0 0 400 232" role="img" aria-label="왼쪽에 건물 1(리더, 지붕 아래 주황 띠), 건물 2, 건물 3의 칸 0 선반이 있다. 건물 1과 건물 2에는 A12, A15, A20이 모두 있다. 건물 3은 멈추지 않았지만 느려서 시계 표시가 붙어 있고 A12만 있고 나머지 자리는 비었다. 오른쪽 명단(ISR) 종이에는 건물 1 · 리더와 건물 2에 체크 표시가 있고 건물 3은 체크 없이 30초 넘게 뒤처져 빠졌다고 적혀 있다. 주문 번호는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="220" rx="12"/>
<g class="product-art">
<text class="chip" x="130" y="20">칸 0 · 용산</text>
<use href="#kf-bldg-lead" x="14" y="32" width="48" height="38.4"/>
<text class="chip" x="38" y="82">건물 1</text>
<rect class="kf-metal" x="72" y="32" width="4" height="39"/><rect class="kf-metal" x="184" y="32" width="4" height="39"/><use href="#kf-box" x="78" y="38" width="32" height="28"/><use href="#kf-box" x="113" y="38" width="32" height="28"/><use href="#kf-box" x="148" y="38" width="32" height="28"/><rect class="kf-metal" x="72" y="66" width="116" height="5"/><text class="chip" x="91.33" y="55.67">A12</text><text class="chip" x="126.33" y="55.67">A15</text><text class="chip" x="161.33" y="55.67">A20</text>
<use href="#kf-bldg" x="14" y="96" width="48" height="38.4"/>
<text class="chip" x="38" y="146">건물 2</text>
<rect class="kf-metal" x="72" y="96" width="4" height="39"/><rect class="kf-metal" x="184" y="96" width="4" height="39"/><use href="#kf-box" x="78" y="102" width="32" height="28"/><use href="#kf-box" x="113" y="102" width="32" height="28"/><use href="#kf-box" x="148" y="102" width="32" height="28"/><rect class="kf-metal" x="72" y="130" width="116" height="5"/><text class="chip" x="91.33" y="119.67">A12</text><text class="chip" x="126.33" y="119.67">A15</text><text class="chip" x="161.33" y="119.67">A20</text>
<use href="#kf-bldg" x="14" y="160" width="48" height="38.4"/>
<text class="chip" x="38" y="210">건물 3</text>
<rect class="kf-metal" x="72" y="160" width="4" height="39"/><rect class="kf-metal" x="184" y="160" width="4" height="39"/><use href="#kf-box" x="78" y="166" width="32" height="28"/><rect class="line dash" x="113" y="171.33" width="26.67" height="22.67" rx="3"/><rect class="line dash" x="148" y="171.33" width="26.67" height="22.67" rx="3"/><rect class="kf-metal" x="72" y="194" width="116" height="5"/><text class="chip" x="91.33" y="183.67">A12</text>
<g><circle class="kf-paper" cx="58" cy="164" r="8"/><circle class="line" cx="58" cy="164" r="8"/><path class="line" d="M58,159.2 L58,164 L61.6,166.4"/></g>
<rect class="kf-paper" x="210" y="20" width="176" height="196" rx="8"/>
<rect class="kf-metal" x="272" y="14" width="52" height="12" rx="4"/>
<text class="label center" x="298" y="44">명단 (ISR)</text>
<path class="kf-slat" d="M222,60 H374"/>
<path class="kf-check" d="M228,90 L233,95 L242,84"/>
<text class="chip" x="304" y="90">건물 1 · 리더</text>
<path class="kf-check" d="M228,128 L233,133 L242,122"/>
<text class="chip" x="304" y="128">건물 2</text>
<rect class="line dash" x="228" y="159" width="13" height="13" rx="2"/>
<text class="chip" x="304" y="166">건물 3</text>
<text class="small" x="298" y="190">30초 넘게 뒤처져 빠짐</text>
</g>
</svg>
<ol class="steps">
<li>명단(ISR, in-sync replicas)엔 리더도 들어가요</li>
<li>리더가 30초 넘게 못 따라온 사본을 빼요 (Kafka 4.1 기본)</li>
<li>밀린 소식을 따라잡으면 다시 들어와요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/configuration/broker-configs/#brokerconfigs_replica.lag.time.max.ms">Kafka 4.1: ISR에서 빠지는 조건 (replica.lag.time.max.ms)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">경계: 명단이 모두 적어야 믿어요</h2>

<section class="slide">
<h3>모두 적은 곳까지만 꺼내 읽어요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="건물 2 · 사본, 건물 3 · 사본, 건물 1 · 리더의 칸 0 선반을 세 줄로 그린 그림. 맨 위 줄은 자리 번호 0번, 1번, 2번이고 상자 글자는 주문 번호다. 두 사본에는 0번 A12, 1번 A15만 있고 리더에는 2번 A20까지 있다. 세 곳 모두 적은 1번 뒤에 경계선(HW)이 세로로 그어져 있다. 2번은 리더에만 있어 접수증 전이고 리더가 고장 나면 사라질 수 있다. 그래서 담당자(컨슈머)는 리더 줄에서 경계선 앞 0~1번만 받아 간다. 번호와 주문 번호는 설명용 예시다">
<defs><marker id="rp3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<g class="product-art">
<text class="small" x="187" y="18">경계선 (HW, high watermark)</text>
<text class="chip" x="46" y="40">자리 번호</text>
<text class="chip" x="121" y="40">0번</text>
<text class="chip" x="163" y="40">1번</text>
<text class="chip" x="205" y="40">2번</text>
<text class="chip" x="316" y="40">상자 = 주문 번호</text>
<use href="#kf-bldg" x="28" y="58" width="36" height="28.8"/>
<text class="chip" x="46" y="98">건물 2 · 사본</text>
<rect class="kf-metal" x="100" y="56" width="4" height="38"/><rect class="kf-metal" x="248" y="56" width="4" height="38"/><use href="#kf-box" x="106" y="57.5" width="36" height="31.5"/><use href="#kf-box" x="148" y="57.5" width="36" height="31.5"/><rect class="line dash" x="190" y="63.5" width="30" height="25.5" rx="3"/><rect class="kf-metal" x="100" y="89" width="152" height="5"/><text class="chip" x="121" y="77.38">A12</text><text class="chip" x="163" y="77.38">A15</text>
<text class="chip" x="300" y="74">아직 없음</text>
<use href="#kf-bldg" x="28" y="114" width="36" height="28.8"/>
<text class="chip" x="46" y="154">건물 3 · 사본</text>
<rect class="kf-metal" x="100" y="112" width="4" height="38"/><rect class="kf-metal" x="248" y="112" width="4" height="38"/><use href="#kf-box" x="106" y="113.5" width="36" height="31.5"/><use href="#kf-box" x="148" y="113.5" width="36" height="31.5"/><rect class="line dash" x="190" y="119.5" width="30" height="25.5" rx="3"/><rect class="kf-metal" x="100" y="145" width="152" height="5"/><text class="chip" x="121" y="133.38">A12</text><text class="chip" x="163" y="133.38">A15</text>
<text class="chip" x="300" y="130">아직 없음</text>
<use href="#kf-bldg-lead" x="28" y="170" width="36" height="28.8"/>
<text class="chip" x="46" y="210">건물 1 · 리더</text>
<rect class="kf-metal" x="100" y="168" width="4" height="38"/><rect class="kf-metal" x="248" y="168" width="4" height="38"/><use href="#kf-box" x="106" y="169.5" width="36" height="31.5"/><use href="#kf-box" x="148" y="169.5" width="36" height="31.5"/><use href="#kf-box" x="190" y="169.5" width="36" height="31.5"/><rect class="kf-metal" x="100" y="201" width="152" height="5"/><text class="chip" x="121" y="189.38">A12</text><text class="chip" x="163" y="189.38">A15</text><text class="chip" x="205" y="189.38">A20</text>
<text class="chip" x="316" y="178">리더에만 · 접수증 전</text>
<text class="small" x="316" y="197">고장 나면 사라져요</text>
<path class="line" d="M187,28 L187,208"/>
<path class="seam" fill="none" d="M106,212 L106,218 L182,218 L182,212"/>
<path class="line" d="M144,220 L144,244" marker-end="url(#rp3)"/>
<text class="chip" x="230" y="232">경계선 앞 0~1번만 받아요</text>
<use href="#kf-worker" x="131" y="246" width="26" height="41.6"/>
<text class="chip" x="186" y="268">담당자</text>
</g>
</svg>
<ol class="steps">
<li>명단의 모든 사본이 적은 곳까지가 경계선(HW)이에요</li>
<li>담당자는 리더에서 경계선 앞까지만 받아요</li>
<li>2번은 리더에만 있어 리더 고장 때 사라질 수 있어요 (예시)</li>
</ol>
<p class="more">자리 번호(오프셋)는 <a href="{{ '/2026/11/15/why-kafka/' | relative_url }}">1편</a>에서 봤어요</p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>명단이 최소 수보다 적으면 거절해요</h3>
<svg class="dg" viewBox="0 0 400 362" role="img" aria-label="사본 3곳, acks=all, 명단 최소 2인 예를 세 줄로 나란히 비교한 그림. 명단이 줄어도 acks=all은 남은 곳만 기다려서 최소 수로 막는다. 줄마다 가게가 리더에게 주문 A20을 맡기고 멈추지 않은 사본은 리더에게서 A20을 따라 적는다. 다 적은 사본 옆에는 체크 표시가 있다. 명단 3곳이면 최소 2 이상이라 리더가 가게에 접수증을 준다. 멈춘 사본 하나가 명단에서 빠진 뒤 2곳이어도 최소 2 이상이라 접수증을 준다. 멈춘 사본 둘이 빠진 뒤 1곳이면 최소 2보다 적어 리더가 가게에 거절을 돌려준다. 멈춘 건물은 흐리게 그리고 ✕ 표시와 멈춤 글자를 붙였다. 숫자와 주문 번호는 설명용 예시다">
<defs><marker id="rp4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="350" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="20">예: 사본 3 · acks=all · 명단 최소 2</text>
<text class="small" x="200" y="38">명단이 줄어도 all은 남은 곳만 기다려서 최소 수로 막아요</text>
<path class="rule" d="M12,150 L388,150"/>
<path class="rule" d="M12,250 L388,250"/>
<text class="label" x="18" y="60">3곳 ≥ 2 → 접수</text>
<use href="#kf-shop" x="14" y="86" width="50" height="43.64"/>
<text class="chip" x="39" y="140">가게</text>
<path class="line" d="M68,96 L118,96" marker-end="url(#rp4)"/>
<text class="chip" x="93" y="83">A20</text>
<path class="line" d="M118,116 L68,116" marker-end="url(#rp4)"/>
<text class="chip" x="93" y="130">접수증</text>
<use href="#kf-bldg-lead" x="122" y="88" width="48" height="38.4"/>
<text class="chip" x="146" y="138">리더</text>
<use href="#kf-bldg" x="256" y="74" width="40" height="32"/>
<path class="line" d="M174,96 L252,90" marker-end="url(#rp4)"/><text class="chip" x="208" y="80">따라 적어요</text>
<use href="#kf-box" x="304" y="79" width="26" height="22.75"/>
<path class="kf-check" d="M336,90 L340,94 L348,85"/>
<use href="#kf-bldg" x="256" y="110" width="40" height="32"/>
<path class="line" d="M174,116 L252,126" marker-end="url(#rp4)"/><text class="chip" x="210" y="139">따라 적어요</text>
<use href="#kf-box" x="304" y="115" width="26" height="22.75"/>
<path class="kf-check" d="M336,126 L340,130 L348,121"/>
<text class="label" x="18" y="160">빠진 뒤 2곳 ≥ 2 → 접수</text>
<use href="#kf-shop" x="14" y="186" width="50" height="43.64"/>
<text class="chip" x="39" y="240">가게</text>
<path class="line" d="M68,196 L118,196" marker-end="url(#rp4)"/>
<text class="chip" x="93" y="183">A20</text>
<path class="line" d="M118,216 L68,216" marker-end="url(#rp4)"/>
<text class="chip" x="93" y="230">접수증</text>
<use href="#kf-bldg-lead" x="122" y="188" width="48" height="38.4"/>
<text class="chip" x="146" y="238">리더</text>
<use href="#kf-bldg" x="256" y="174" width="40" height="32"/>
<path class="line" d="M174,196 L252,190" marker-end="url(#rp4)"/><text class="chip" x="208" y="180">따라 적어요</text>
<use href="#kf-box" x="304" y="179" width="26" height="22.75"/>
<path class="kf-check" d="M336,190 L340,194 L348,185"/>
<use opacity=".5" href="#kf-bldg" x="256" y="210" width="40" height="32"/><use href="#kf-stop" x="286" y="207" width="14" height="14"/>
<text class="chip" x="318" y="226">멈춤</text>
<text class="label" x="18" y="260">빠진 뒤 1곳 < 2 → 거절</text>
<use href="#kf-shop" x="14" y="286" width="50" height="43.64"/>
<text class="chip" x="39" y="340">가게</text>
<path class="line" d="M68,296 L118,296" marker-end="url(#rp4)"/>
<text class="chip" x="93" y="283">A20</text>
<path class="line" d="M118,316 L68,316" marker-end="url(#rp4)"/>
<text class="chip" x="93" y="330">✕ 거절</text>
<use href="#kf-bldg-lead" x="122" y="288" width="48" height="38.4"/>
<text class="chip" x="146" y="338">리더</text>
<use opacity=".5" href="#kf-bldg" x="256" y="274" width="40" height="32"/><use href="#kf-stop" x="286" y="271" width="14" height="14"/>
<text class="chip" x="318" y="290">멈춤</text>
<use opacity=".5" href="#kf-bldg" x="256" y="310" width="40" height="32"/><use href="#kf-stop" x="286" y="307" width="14" height="14"/>
<text class="chip" x="318" y="326">멈춤</text>
</g>
</svg>
<ol class="steps">
<li>접수증 규칙(acks=all, <a href="{{ '/2026/11/15/producer/' | relative_url }}">3편</a>)은 명단 모두를 기다려요</li>
<li>명단 최소 수(min.insync.replicas)에는 리더도 포함해요</li>
<li>거절되면 가게는 제한 시간까지 다시 보내요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/configuration/broker-configs/#brokerconfigs_min.insync.replicas">Kafka 4.1: 최소 ISR</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 건물 두 곳이 동시에 멈추면 어떻게 되나요?</summary>
<p>A. 사본 3·명단 최소 2라면 한 곳만 남아 최소 2에 모자라므로 새 소식 쓰기는 거절돼요. 남은 곳이 명단 안 사본이면 이미 보관한 소식은 그곳에서 읽을 수 있어요. 명단 밖 사본만 남으면 보통 복구를 기다리고, 예외는 아래 「명단이 다 멈춰도 안전 후보를 기억해요」 페이지에서 봐요. 멈춘 건물이 돌아와 따라잡으면 다시 쓸 수 있어요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">리더 교체: 안전한 사본이 이어받아요</h2>

<section class="slide">
<h3>리더가 멈추면 명단 안 사본이 이어받아요</h3>
<svg class="dg" viewBox="0 0 400 262" role="img" aria-label="건물 1의 리더가 멈추자 리더를 정하는 곳인 관리실(컨트롤러)이 명단 점선 안의 건물 2를 새 리더로 정하는 그림. 새 리더 건물 2는 지붕 아래 주황 띠로 표시했다. 명단은 다 적은 사본만 모은 곳이라 건물 2와 건물 3은 접수증을 준 소식 A12, A15, A20을 모두 가지고 있다. 멈춘 건물은 흐리게 그리고 ✕ 표시와 멈춤 글자를 붙였다. 주문 번호는 설명용 예시다">
<defs><marker id="rp5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="250" rx="12"/>
<g class="product-art">
<rect class="line dash" x="134" y="90" width="256" height="156" rx="10"/>
<text class="chip" x="324" y="106">명단 · 다 적은 사본</text>
<use href="#kf-office" x="172" y="10" width="56" height="52.5"/>
<text class="big" x="314" y="30">관리실</text>
<text class="small" x="314" y="50">리더를 정하는 곳 (컨트롤러)</text>
<path class="line" d="M200,68 L200,122" marker-end="url(#rp5)"/>
<text class="chip" x="132" y="74">새 리더로 정해요</text>
<g opacity=".5"><path class="kf-roof" d="M8,146 L28,124 L112,124 L132,146 Z"/><rect class="kf-wall" x="12" y="146" width="116" height="54"/><rect class="kf-metal" x="15" y="154" width="4" height="45"/><rect class="kf-metal" x="121" y="154" width="4" height="45"/><use href="#kf-box" x="20" y="166" width="32" height="28"/><use href="#kf-box" x="54" y="166" width="32" height="28"/><use href="#kf-box" x="88" y="166" width="32" height="28"/><rect class="kf-metal" x="15" y="194" width="110" height="5"/></g><text class="chip" x="33.33" y="183.67">A12</text><text class="chip" x="67.33" y="183.67">A15</text><text class="chip" x="101.33" y="183.67">A20</text><rect class="kf-paper" x="42" y="126" width="56" height="17" rx="3"/><text class="chip" x="70" y="134.5">건물 1</text><use href="#kf-stop" x="117" y="117" width="18" height="18"/>
<path class="kf-roof" d="M138,146 L158,124 L242,124 L262,146 Z"/><path class="kf-orange" d="M141.64,142 L258.36,142 L262,146 L138,146 Z"/><rect class="kf-wall" x="142" y="146" width="116" height="54"/><rect class="kf-metal" x="145" y="154" width="4" height="45"/><rect class="kf-metal" x="251" y="154" width="4" height="45"/><use href="#kf-box" x="150" y="166" width="32" height="28"/><use href="#kf-box" x="184" y="166" width="32" height="28"/><use href="#kf-box" x="218" y="166" width="32" height="28"/><rect class="kf-metal" x="145" y="194" width="110" height="5"/><text class="chip" x="163.33" y="183.67">A12</text><text class="chip" x="197.33" y="183.67">A15</text><text class="chip" x="231.33" y="183.67">A20</text><rect class="kf-paper" x="172" y="126" width="56" height="17" rx="3"/><text class="chip" x="200" y="134.5">건물 2</text>
<path class="kf-roof" d="M268,146 L288,124 L372,124 L392,146 Z"/><rect class="kf-wall" x="272" y="146" width="116" height="54"/><rect class="kf-metal" x="275" y="154" width="4" height="45"/><rect class="kf-metal" x="381" y="154" width="4" height="45"/><use href="#kf-box" x="280" y="166" width="32" height="28"/><use href="#kf-box" x="314" y="166" width="32" height="28"/><use href="#kf-box" x="348" y="166" width="32" height="28"/><rect class="kf-metal" x="275" y="194" width="110" height="5"/><text class="chip" x="293.33" y="183.67">A12</text><text class="chip" x="327.33" y="183.67">A15</text><text class="chip" x="361.33" y="183.67">A20</text><rect class="kf-paper" x="302" y="126" width="56" height="17" rx="3"/><text class="chip" x="330" y="134.5">건물 3</text>
<text class="big" x="70" y="216">리더 · 멈춤</text>
<text class="big" x="200" y="216">새 리더</text>
<text class="big" x="330" y="216">사본</text>
</g>
</svg>
<ol class="steps">
<li>관리실(컨트롤러)이 명단 안에서 새 리더를 골라요</li>
<li>명단 사본은 접수증 준 소식을 모두 적어 뒀어요</li>
</ol>
<p class="more">관리실이 건물 멈춤을 알아채는 법과 관리실이 멈추면 어떻게 되는지는 <a href="{{ '/2026/11/15/kraft/' | relative_url }}">8편 KRaft</a>에서 봐요</p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>명단이 다 멈춰도 안전 후보를 기억해요</h3>
<svg class="dg" viewBox="0 0 400 342" role="img" aria-label="같은 건물 세 곳을 시간 순서로 위아래에 그린 그림. 위 칸(먼저)에서 건물 1, 2, 3의 칸 0 선반을 줄마다 그렸고 A20 앞에 경계선(HW)이 세로로 그어져 멈춰 있다. 명단(ISR) 점선 안에는 리더인 건물 1뿐이다. 명단은 지금 잘 따라오는 곳이다. 건물 2는 명단에서 빠졌지만 경계선 앞 A12, A15를 다 가져 안전 후보다. 건물 3은 멈췄고 A12만 있다. 아래 칸(그다음)에서 건물 1까지 멈추자 관리실이 안전 후보인 건물 2를 새 리더로 정한다. 멈춘 건물은 흐리게 그리고 ✕ 표시와 멈춤 글자를 붙였다. 주문 번호는 설명용 예시다">
<defs><marker id="rp7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="330" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="22">먼저: 명단이 리더뿐이라 경계선이 멈춰요</text>
<text class="chip" x="175" y="42">경계선(HW) 멈춤</text>
<rect class="line dash" x="8" y="52" width="384" height="42" rx="8"/>
<use href="#kf-bldg-lead" x="12" y="62" width="28" height="22.4"/>
<text class="chip" x="66" y="74">건물 1</text>
<rect class="kf-metal" x="98" y="56" width="4" height="37"/><rect class="kf-metal" x="212" y="56" width="4" height="37"/><use href="#kf-box" x="102" y="60" width="32" height="28"/><use href="#kf-box" x="140" y="60" width="32" height="28"/><use href="#kf-box" x="178" y="60" width="32" height="28"/><rect class="kf-metal" x="98" y="88" width="118" height="5"/><text class="chip" x="115.33" y="77.67">A12</text><text class="chip" x="153.33" y="77.67">A15</text><text class="chip" x="191.33" y="77.67">A20</text>
<text class="chip" x="304" y="66">명단 (ISR): 리더뿐</text>
<text class="small" x="304" y="84">지금 잘 따라오는 곳</text>
<use href="#kf-bldg" x="12" y="106" width="28" height="22.4"/>
<text class="chip" x="66" y="118">건물 2</text>
<rect class="kf-metal" x="98" y="100" width="4" height="37"/><rect class="kf-metal" x="212" y="100" width="4" height="37"/><use href="#kf-box" x="102" y="104" width="32" height="28"/><use href="#kf-box" x="140" y="104" width="32" height="28"/><rect class="line dash" x="178" y="109.33" width="26.67" height="22.67" rx="3"/><rect class="kf-metal" x="98" y="132" width="118" height="5"/><text class="chip" x="115.33" y="121.67">A12</text><text class="chip" x="153.33" y="121.67">A15</text>
<rect class="highlight" x="266" y="101" width="76" height="20" rx="10"/>
<text class="chip" x="304" y="111">안전 후보</text>
<text class="small" x="304" y="129">빠졌지만 경계선 앞은 다 있음</text>
<use opacity=".5" href="#kf-bldg" x="12" y="150" width="28" height="22.4"/><use href="#kf-stop" x="30" y="147" width="14" height="14"/>
<text class="chip" x="66" y="162">건물 3</text>
<g opacity=".5"><rect class="kf-metal" x="98" y="144" width="4" height="37"/><rect class="kf-metal" x="212" y="144" width="4" height="37"/><use href="#kf-box" x="102" y="148" width="32" height="28"/><rect class="line dash" x="140" y="153.33" width="26.67" height="22.67" rx="3"/><rect class="line dash" x="178" y="153.33" width="26.67" height="22.67" rx="3"/><rect class="kf-metal" x="98" y="176" width="118" height="5"/></g><text class="chip" x="115.33" y="165.67">A12</text>
<text class="chip" x="304" y="162">멈춤</text>
<path class="line" d="M175,50 L175,182"/>
<path class="rule" d="M12,194 L388,194"/>
<text class="label center" x="200" y="210">그다음: 명단이 다 멈췄어요</text>
<use href="#kf-office" x="183" y="220" width="34" height="31.88"/>
<text class="chip" x="156" y="236">관리실</text>
<path class="line" d="M200,255 L200,272" marker-end="url(#rp7)"/>
<text class="chip" x="262" y="262">새 리더로 정해요</text>
<use opacity=".5" href="#kf-bldg" x="46" y="274" width="48" height="38.4"/><use href="#kf-stop" x="84" y="271" width="14" height="14"/>
<use href="#kf-bldg-lead" x="176" y="274" width="48" height="38.4"/>
<use opacity=".5" href="#kf-bldg" x="306" y="274" width="48" height="38.4"/><use href="#kf-stop" x="344" y="271" width="14" height="14"/>
<text class="chip" x="70" y="326">건물 1 · 멈춤</text>
<text class="chip" x="200" y="326">건물 2 · 새 리더</text>
<text class="chip" x="330" y="326">건물 3 · 멈춤</text>
</g>
</svg>
<ol class="steps">
<li>명단이 최소 수보다 적으면 경계선이 더 안 늘어요</li>
<li>건물 2는 경계선이 멈춘 뒤 빠져 그 앞 소식을 다 가져요</li>
<li>이런 사본이 안전 후보(ELR, eligible leader replicas)예요</li>
</ol>
<p class="more">4.1부터 새 센터(Kafka 클러스터)는 기본으로 켜져요 · 참고: <a href="https://kafka.apache.org/41/operations/eligible-leader-replicas/">Kafka 4.1: ELR</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 그냥 소식을 가장 많이 가진 사본을 고르면 안 돼요?</summary>
<p>A. 관리실은 사본마다 선반 끝 자리 번호(오프셋)를 따로 알고 있지 않아서, 건물마다 물어보지 않으면 누가 가장 많이 가졌는지 알 수 없어요. 그래서 경계선 앞 소식을 다 가졌다고 적어 둔 사본(안전 후보)에서만 골라요. 확인 없이 명단 밖 사본을 고르면 다음 페이지처럼 소식을 잃을 수 있어요. 참고: <a href="https://cwiki.apache.org/confluence/display/KAFKA/KIP-966%3A+Eligible+Leader+Replicas">KIP-966</a></p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 무엇을 조심해요?</h2>

<section class="slide">
<h3>뒤처진 사본을 리더로 고르면 소식을 잃어요</h3>
<svg class="dg" viewBox="0 0 400 366" role="img" aria-label="안전 후보도 없을 때 두 선택을 위아래로 나란히 비교한 그림. 위 기다리기(기본)는 멈춘 리더 건물 1이 돌아오기를 기다려 돌아온 건물 1에 A12, A15, A20 소식이 남지만 기다리는 동안 못 받는다. 아래 명단 밖 사본도 리더로 고르기(unclean)는 관리실이 A12만 가진 건물 3을 새 리더로 골라 멈추지 않고 계속 받지만 A15와 A20은 멈춘 건물 1에만 있어 새 리더에는 없다. 멈춘 건물은 흐리게 그리고 ✕ 표시와 멈춤 글자를 붙였다. 주문 번호는 설명용 예시다">
<defs><marker id="rp6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="354" rx="12"/>
<g class="product-art">
<rect class="highlight" x="134" y="12" width="132" height="22" rx="11"/>
<text class="chip" x="200" y="23">안전 후보도 없을 때</text>
<path class="rule" d="M12,188 L388,188"/>
<text class="label center" x="200" y="52">기다리기 (기본)</text>
<g opacity=".5"><path class="kf-roof" d="M14,90 L34,68 L118,68 L138,90 Z"/><rect class="kf-wall" x="18" y="90" width="116" height="54"/><rect class="kf-metal" x="21" y="98" width="4" height="45"/><rect class="kf-metal" x="127" y="98" width="4" height="45"/><use href="#kf-box" x="26" y="110" width="32" height="28"/><use href="#kf-box" x="60" y="110" width="32" height="28"/><use href="#kf-box" x="94" y="110" width="32" height="28"/><rect class="kf-metal" x="21" y="138" width="110" height="5"/></g><text class="chip" x="39.33" y="127.67">A12</text><text class="chip" x="73.33" y="127.67">A15</text><text class="chip" x="107.33" y="127.67">A20</text><rect class="kf-paper" x="48" y="70" width="56" height="17" rx="3"/><text class="chip" x="76" y="78.5">건물 1</text><use href="#kf-stop" x="123" y="61" width="18" height="18"/>
<text class="chip" x="76" y="160">리더 · 멈춤</text>
<path class="line dash" d="M144,122 L256,122" marker-end="url(#rp6)"/>
<text class="chip" x="200" y="108">돌아오길 기다려요</text>
<text class="chip" x="325" y="86">건물 1 돌아옴</text>
<rect class="kf-metal" x="260" y="100" width="4" height="43"/><rect class="kf-metal" x="386" y="100" width="4" height="43"/><use href="#kf-box" x="266" y="104.75" width="38" height="33.25"/><use href="#kf-box" x="305" y="104.75" width="38" height="33.25"/><use href="#kf-box" x="344" y="104.75" width="38" height="33.25"/><rect class="kf-metal" x="260" y="138" width="130" height="5"/><text class="chip" x="281.83" y="125.73">A12</text><text class="chip" x="320.83" y="125.73">A15</text><text class="chip" x="359.83" y="125.73">A20</text>
<text class="chip" x="325" y="158">소식이 남아요</text>
<text class="chip" x="318" y="176">기다리는 동안 못 받아요</text>
<text class="label center" x="200" y="208">명단 밖 사본도 리더로 고르기 (unclean)</text>
<path class="kf-roof" d="M14,246 L34,224 L118,224 L138,246 Z"/><path class="kf-orange" d="M17.64,242 L134.36,242 L138,246 L14,246 Z"/><rect class="kf-wall" x="18" y="246" width="116" height="54"/><rect class="kf-metal" x="21" y="254" width="4" height="45"/><rect class="kf-metal" x="127" y="254" width="4" height="45"/><use href="#kf-box" x="26" y="266" width="32" height="28"/><rect class="line dash" x="60" y="271.33" width="26.67" height="22.67" rx="3"/><rect class="line dash" x="94" y="271.33" width="26.67" height="22.67" rx="3"/><rect class="kf-metal" x="21" y="294" width="110" height="5"/><text class="chip" x="39.33" y="283.67">A12</text><rect class="kf-paper" x="48" y="226" width="56" height="17" rx="3"/><text class="chip" x="76" y="234.5">건물 3</text>
<text class="chip" x="76" y="316">뒤처진 사본</text>
<use href="#kf-office" x="185" y="220" width="30" height="28.13"/>
<path class="line" d="M144,276 L256,276" marker-end="url(#rp6)"/>
<text class="chip" x="200" y="262">관리실이 골라요</text>
<use opacity=".5" href="#kf-bldg" x="136" y="292" width="34" height="27.2"/><use href="#kf-stop" x="160" y="289" width="14" height="14"/>
<text class="chip" x="218" y="300">건물 1 · 멈춤</text>
<text class="chip" x="218" y="320">A15·A20 보유</text>
<text class="chip" x="325" y="242">새 리더 건물 3</text>
<rect class="kf-metal" x="260" y="256" width="4" height="43"/><rect class="kf-metal" x="386" y="256" width="4" height="43"/><use href="#kf-box" x="266" y="260.75" width="38" height="33.25"/><rect class="line dash" x="305" y="267.08" width="31.67" height="26.92" rx="3"/><rect class="line dash" x="344" y="267.08" width="31.67" height="26.92" rx="3"/><rect class="kf-metal" x="260" y="294" width="130" height="5"/><text class="chip" x="281.83" y="281.73">A12</text><text class="chip" x="320.83" y="280.54">A15</text><text class="chip" x="359.83" y="280.54">A20</text>
<text class="chip" x="325" y="314">일부가 없어요</text>
<text class="chip" x="310" y="338">멈추지 않고 계속 받아요</text>
</g>
</svg>
<ol class="steps">
<li>안전한 사본이 없으면 기본은 마지막 리더를 기다려요</li>
<li>뒤처진 사본엔 접수증 준 소식이 없을 수 있어요</li>
<li>Kafka 4.1은 명단 밖 사본을 기본으로 안 골라요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/operations/eligible-leader-replicas/">Kafka 4.1: ELR과 선출 순서</a> · <a href="https://kafka.apache.org/41/configuration/broker-configs/#brokerconfigs_unclean.leader.election.enable">unclean.leader.election.enable</a></p>
</section>

<section class="slide">
<h3>잃지 않으려면 세 설정을 함께 맞춰요</h3>
<svg class="dg" viewBox="0 0 400 276" role="img" aria-label="사본 3개(복제 계수 3)와 다 적고 접수(acks=all)는 그대로 두고 명단 최소 수(min.insync.replicas)만 다른 세 칸. 칸마다 복제 계수 3, acks=all, 명단 최소 수가 적혀 있다. 왼쪽 추천 조합(3 · all · 2)은 건물 하나가 멈춰도 적은 곳 2라 리더가 가게에 접수증을 주며 접수를 이어 간다. 가운데 최소 3은 건물 하나만 멈춰도 적은 곳 2가 최소 3보다 적어 리더가 가게에 거절을 돌려준다. 오른쪽 최소 1(기본)은 건물 둘이 멈춰 리더 혼자여도 접수증을 주지만 리더가 멈추면 잃을 수 있다. 멈춘 건물은 흐리게 그리고 ✕ 표시와 멈춤 글자를 붙였다. 사본 3개와 최소 2·3은 설명용 예시이고 최소 1은 Kafka 4.1 기본값이다">
<defs><marker id="rp8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="264" rx="12"/>
<g class="product-art">
<rect class="selected" x="20" y="14" width="100" height="20" rx="10"/>
<text class="chip white" x="70" y="24">추천 3 · all · 2</text>
<rect class="highlight" x="12" y="40" width="116" height="210" rx="10"/>
<path class="rule" d="M133,40 L133,250"/>
<path class="rule" d="M266,40 L266,250"/>
<text class="chip" x="70" y="56">복제 계수 3</text>
<text class="chip mono" x="70" y="74">acks=all</text>
<text class="big" x="70" y="96">최소 2</text>
<text class="chip" x="70" y="118">적은 곳 2 / 최소 2</text>
<use href="#kf-bldg-lead" x="18" y="130" width="32" height="25.6"/>
<use href="#kf-bldg" x="54" y="130" width="32" height="25.6"/>
<use opacity=".5" href="#kf-bldg" x="90" y="130" width="32" height="25.6"/><use href="#kf-stop" x="112" y="127" width="14" height="14"/>
<text class="chip" x="106" y="166">멈춤</text>
<path class="line" d="M34,158 L34,186" marker-end="url(#rp8)"/>
<text class="chip" x="76" y="187">접수증</text>
<use href="#kf-shop" x="16" y="188" width="36" height="31.42"/>
<text class="chip" x="88" y="211">가게</text>
<text class="chip" x="70" y="236">접수 이어 가요</text>
<text class="chip" x="200" y="56">복제 계수 3</text>
<text class="chip mono" x="200" y="74">acks=all</text>
<text class="big" x="200" y="96">최소 3</text>
<text class="chip" x="200" y="118">적은 곳 2 / 최소 3</text>
<use href="#kf-bldg-lead" x="148" y="130" width="32" height="25.6"/>
<use href="#kf-bldg" x="184" y="130" width="32" height="25.6"/>
<use opacity=".5" href="#kf-bldg" x="220" y="130" width="32" height="25.6"/><use href="#kf-stop" x="242" y="127" width="14" height="14"/>
<text class="chip" x="236" y="166">멈춤</text>
<path class="line" d="M164,158 L164,186" marker-end="url(#rp8)"/>
<text class="chip" x="206" y="187">✕ 거절</text>
<use href="#kf-shop" x="146" y="188" width="36" height="31.42"/>
<text class="chip" x="218" y="211">가게</text>
<text class="chip" x="200" y="236">막혀요</text>
<text class="chip" x="330" y="56">복제 계수 3</text>
<text class="chip mono" x="330" y="74">acks=all</text>
<text class="big" x="330" y="96">최소 1 (기본)</text>
<text class="chip" x="330" y="118">적은 곳 1 / 최소 1</text>
<use href="#kf-bldg-lead" x="278" y="130" width="32" height="25.6"/>
<use opacity=".5" href="#kf-bldg" x="314" y="130" width="32" height="25.6"/><use href="#kf-stop" x="336" y="127" width="14" height="14"/>
<text class="chip" x="330" y="166">멈춤</text>
<use opacity=".5" href="#kf-bldg" x="350" y="130" width="32" height="25.6"/><use href="#kf-stop" x="372" y="127" width="14" height="14"/>
<text class="chip" x="366" y="166">멈춤</text>
<path class="line" d="M294,158 L294,186" marker-end="url(#rp8)"/>
<text class="chip" x="336" y="187">접수증</text>
<use href="#kf-shop" x="276" y="188" width="36" height="31.42"/>
<text class="chip" x="348" y="211">가게</text>
<text class="chip" x="330" y="236">잃을 수 있어요</text>
<text class="small" x="200" y="262">명단 최소 = min.insync.replicas</text>
</g>
</svg>
<ol class="steps">
<li>한 곳이 멈춰도 잃지 않고 접수를 이어 가요</li>
<li>최소 수를 3으로 올리면 한 곳만 멈춰도 막혀요 (예시)</li>
<li>기본(최소 1)은 리더 혼자여도 받아서 잃을 수 있어요</li>
</ol>
<p class="more">기본값은 Kafka 4.1 기준이에요 · Kafka 문서가 드는 흔한 조합이에요 · 참고: <a href="https://kafka.apache.org/41/configuration/broker-configs/#brokerconfigs_min.insync.replicas">Kafka 4.1: min.insync.replicas</a></p>
</section>
</div>

</div>
</div>
