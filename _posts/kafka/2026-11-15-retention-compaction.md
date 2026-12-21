---
layout: post
product_ui: true
design: night
title: "선반이 꽉 차면 어떻게 할까? 택배 물류센터로 이해하는 Kafka 보관과 정리"
description: "그림으로 보는 Kafka 보관과 정리: 읽어도 남는 기록을 언제 지우는지, 오래된 세그먼트를 통째로 버리는 보관 한도, 키별 최신 값을 남기는 로그 컴팩션, 삭제를 알리는 톰스톤, 정리 방법을 고를 때 조심할 점을 동화책처럼 설명합니다."
date: 2026-11-15 15:00:00 +0900
series: kafka
episode: 6
summary: "읽은 소식도 남겨 두되 오래된 단을 통째로 버리거나 키별 최신 상태를 남겨요. 무엇을 다시 읽어야 하는지가 정리 방법을 결정해요."
youtube: YTL22xtEngI
---

<div class="lesson lesson-hierarchy storybook">
<div class="kafka-art">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
{% include kafka-art.html %}
<!-- 이 글 전용 소품(직접 그림): kf-rc-empty=뚜껑이 열린 빈 상자(톰스톤), kf-rc-cart=폐기 수레 -->
<symbol id="kf-rc-empty" viewBox="0 0 48 42"><path class="kf-side" d="M10 4L13 0H45L48 4Z"/><path class="kf-roof" d="M0 18L10 4H48L38 18Z"/><rect class="kf-box" x="0" y="18" width="38" height="24"/><path class="kf-side" d="M38 18L48 4V32L38 42Z"/><rect class="kf-paper" x="3" y="21" width="32" height="17" rx="2"/></symbol>
<symbol id="kf-rc-cart" viewBox="0 0 64 48"><rect class="kf-metal" x="2" y="8" width="60" height="6" rx="2"/><path class="kf-roof" d="M6 14H58L53 40H11Z"/><rect class="kf-orange" x="9" y="22" width="46" height="4"/><circle class="kf-roof" cx="16" cy="43" r="4.5"/><circle class="kf-roof" cx="48" cy="43" r="4.5"/><circle class="kf-door" cx="16" cy="43" r="1.6"/><circle class="kf-door" cx="48" cy="43" r="1.6"/></symbol>
</defs>
</svg>
<!-- 기획: 오늘은 11/15, 기본 보관 7일(예시). 칸 0의 자리 번호(오프셋)와 맡긴 날은 글 전체에서 같다: 0번 11/1, 1번 11/3, 2번 11/6, 3번 11/9, 4번 11/10, 5번 11/12, 6번 11/14, 7번 11/15. 컴팩션 예시 로그는 0번 용산 오전, 1번 강남 오전, 2번 용산 오후, 3번 강남 저녁, 4번 강남 휴무, 5번 용산 톰스톤(값 null). 색: 새로 남는 값 highlight, 지워질 값 surface, selected는 "쓰는 중"에만. 동사: 기간 정리는 버려요, 컴팩션은 덜어내요, 톰스톤은 치워요. -->

<div class="slide-group">
<h2 class="slide-group-title">문제: 읽어도 남기면 선반이 차요</h2>

<section class="slide">
<h3>읽어도 남기면 선반이 가득 차요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="가게(프로듀서)가 새 상자를 주문 선반에 맡기려 한다. 선반 세 층의 아홉 자리는 모두 상자로 차 있다. 담당자(컨슈머)는 선반에서 소식을 읽어 가기만 해서 상자가 그대로 남고 새 상자를 놓을 자리가 모자란 그림">
<defs><marker id="rc1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="218" rx="12"/>
<g class="product-art">
<text class="label center" x="198" y="22">주문 선반</text>
<rect class="kf-metal" x="118" y="34" width="5" height="153"/><rect class="kf-metal" x="276" y="34" width="5" height="153"/>
<use href="#kf-box" x="127" y="40" width="44" height="38.5"/><use href="#kf-box" x="175" y="40" width="44" height="38.5"/><use href="#kf-box" x="223" y="40" width="44" height="38.5"/>
<rect class="kf-metal" x="118" y="78" width="163" height="5"/>
<use href="#kf-box" x="127" y="92" width="44" height="38.5"/><use href="#kf-box" x="175" y="92" width="44" height="38.5"/><use href="#kf-box" x="223" y="92" width="44" height="38.5"/>
<rect class="kf-metal" x="118" y="130" width="163" height="5"/>
<use href="#kf-box" x="127" y="144" width="44" height="38.5"/><use href="#kf-box" x="175" y="144" width="44" height="38.5"/><use href="#kf-box" x="223" y="144" width="44" height="38.5"/>
<rect class="kf-metal" x="118" y="182" width="163" height="5"/>
<use href="#kf-shop" x="8" y="78" width="66" height="57.6"/>
<text class="big" x="41" y="152">가게</text>
<text class="small" x="41" y="172">프로듀서</text>
<use href="#kf-box" x="84" y="90" width="28" height="24.5"/>
<path class="line" d="M84,124 L116,124" marker-end="url(#rc1)"/>
<text class="chip" x="98" y="140">맡겨요</text>
<use href="#kf-worker" x="330" y="62" width="30" height="48"/>
<text class="big" x="345" y="128">담당자</text><text class="small" x="345" y="148">컨슈머</text>
<path class="line" d="M284,86 L326,86" marker-end="url(#rc1)"/>
<text class="chip" x="305" y="72">읽기만</text>
<text class="small" x="198" y="206">자리가 모자라요</text>
<circle class="packet" r="5"><animateMotion dur="1.4s" repeatCount="indefinite" path="M84,124 L116,124"/></circle>
</g>
</svg>
<ol class="steps">
<li>담당자는 내용만 읽고 상자는 선반(토픽)에 남겨요</li>
<li>가게는 새 소식을 쉬지 않고 맡겨요</li>
<li>그래서 언젠가는 오래된 소식을 치워야 해요</li>
</ol>
<p class="more">읽어도 지우지 않는 기록은 <a href="{{ '/2026/11/15/why-kafka/' | relative_url }}">1편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>센터는 읽었는지 보지 않고 기간으로 지워요</h3>
<svg class="dg" viewBox="0 0 400 266" role="img" aria-label="보관 기간이 기본 7일(retention.ms)이고 오늘이 11/15인 주문 선반의 한 칸에 0번부터 7번 자리가 있다. 11/1, 11/3, 11/6에 맡긴 0번부터 2번 자리는 센터가 7일이 지나 버려서 비었고 11/9 이후에 맡긴 3번부터 7번 자리만 남았다. 담당자는 1번과 2번을 아직 안 읽었는데도 함께 버려졌다. 팀마다 읽는 속도가 달라서 센터는 기간만 본다. 담당자가 1번 자리 소식을 달라고 하지만 이미 없다. 번호와 날짜는 설명용 예시다">
<defs><marker id="rc2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="254" rx="12"/>
<g class="product-art">
<text class="label" x="16" y="22">주문 선반의 한 칸</text>
<rect class="highlight" x="150" y="11" width="238" height="22" rx="11"/><text class="chip" x="269" y="22">보관 기간 기본 7일 (retention.ms)</text>
<text class="chip" x="115" y="44">센터가 7일 지나 버렸어요</text>
<rect class="highlight" x="316" y="33" width="72" height="22" rx="11"/><text class="chip" x="352" y="44">오늘 11/15</text>
<path class="seam" fill="none" d="M61,62 L61,55 L169,55 L169,62"/>
<text class="small" x="32" y="72">맡긴 날</text><text class="chip" x="75" y="72">11/1</text><text class="chip" x="115" y="72">11/3</text><text class="chip" x="155" y="72">11/6</text><text class="chip" x="195" y="72">11/9</text><text class="chip" x="235" y="72">11/10</text><text class="chip" x="275" y="72">11/12</text><text class="chip" x="315" y="72">11/14</text><text class="chip" x="355" y="72">11/15</text>
<rect class="kf-metal" x="54" y="78" width="4" height="40"/><rect class="kf-metal" x="388" y="78" width="4" height="40"/>
<text class="small" x="32" y="100">자리</text>
<rect class="line dash" x="61" y="87" width="28" height="26" rx="3"/><text class="small" x="75" y="100">0번</text>
<rect class="line dash" x="101" y="87" width="28" height="26" rx="3"/><text class="small" x="115" y="100">1번</text>
<rect class="line dash" x="141" y="87" width="28" height="26" rx="3"/><text class="small" x="155" y="100">2번</text>
<use href="#kf-box" x="180" y="82" width="36" height="31.5"/><text class="chip" x="195" y="101.9">3번</text>
<use href="#kf-box" x="220" y="82" width="36" height="31.5"/><text class="chip" x="235" y="101.9">4번</text>
<use href="#kf-box" x="260" y="82" width="36" height="31.5"/><text class="chip" x="275" y="101.9">5번</text>
<use href="#kf-box" x="300" y="82" width="36" height="31.5"/><text class="chip" x="315" y="101.9">6번</text>
<use href="#kf-box" x="340" y="82" width="36" height="31.5"/><text class="chip" x="355" y="101.9">7번</text>
<rect class="kf-metal" x="54" y="113" width="338" height="5"/>
<path class="line" d="M115,186 L115,122" marker-end="url(#rc2)"/>
<text class="chip" x="182" y="146">1번 소식 주세요</text>
<text class="small" x="182" y="166">이미 없어요</text>
<use href="#kf-worker" x="101" y="190" width="28" height="44.8"/>
<text class="big" x="115" y="250">담당자</text>
<text class="small" x="262" y="214">팀마다 속도가 달라 안 읽어도 버려요</text>
</g>
</svg>
<ol class="steps">
<li>용량 한도를 넘어도 지워요 (보관 정책 retention)</li>
<li>오래 쉬면 못 읽은 소식도 지워져요 (예시)</li>
<li>지워진 소식은 다시 받을 수 없어요</li>
</ol>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>2011년 LinkedIn의 제이 크렙스(Jay Kreps), 네하 나크헤데(Neha Narkhede), 준 라오(Jun Rao)가 발표한 Kafka 논문에는 이미 읽은 메시지도 일정 기간 보관하고 오래된 기록 파일을 묶음째 지우는 설계가 나와요. 여러 서비스가 각자의 속도로 읽고 다시 읽으면서도 저장 공간을 되찾으려는 방법이었어요.</p>
<p>같은 키의 옛 값을 덜어내는 방식(컴팩션, 뒤에서 봐요)은 같은 회사에서 데이터가 바뀐 소식을 전하던 시스템에서 영감을 받았어요. 서비스는 다시 켜지면 지금 상태부터 알아야 해요. 오래 안 바뀐 항목도 지금 상태의 일부라서 기간으로만 지우면 부족했어요.</p>
<p>retention은 보관을 뜻하고 compaction은 불필요한 옛 기록을 덜어 더 작게 만든다는 뜻이에요.</p>
<p>참고: <a href="https://www.microsoft.com/en-us/research/wp-content/uploads/2017/09/Kafka.pdf">2011년 Kafka 논문: 오래된 기록의 보관</a> · <a href="https://kafka.apache.org/41/design/design/#log-compaction">Apache Kafka 4.1: 현재 상태를 복구하려는 이유</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">보관 한도: 오래된 단을 통째로 버려요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>기간이 지난 단은 통째로 버려요</h3>
<svg class="dg" viewBox="0 0 400 262" role="img" aria-label="오늘이 11/15이고 기본 보관이 7일일 때 칸 0(파티션)의 기록이 단 세 개(세그먼트, 칸 안의 기록 묶음 파일)로 나뉘어 있다. 단 A는 11/1부터 11/6까지 맡긴 0번부터 2번 자리, 단 B는 11/9부터 11/12까지 맡긴 3번부터 5번 자리, 지금 새 소식이 붙는 쓰는 중인 단 C는 11/14와 11/15에 맡긴 6번과 7번 자리를 담는다. 단 A는 가장 새 소식도 7일이 넘어 센터가 상자 세 개째 폐기 수레로 버리고 단 B와 쓰는 중인 단 C는 남긴다. 단 크기와 번호, 날짜, 보관 기간은 설명용 예시다">
<defs><marker id="rc3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="250" rx="12"/>
<g class="product-art">
<text class="label" x="16" y="22">칸 0 (파티션)</text>
<rect class="highlight" x="182" y="11" width="126" height="22" rx="11"/><text class="chip" x="245" y="22">기본 7일 보관 (예시)</text>
<rect class="highlight" x="316" y="11" width="72" height="22" rx="11"/><text class="chip" x="352" y="22">오늘 11/15</text>
<rect class="surface" x="10" y="38" width="250" height="66" rx="8"/>
<rect class="kf-metal" x="92" y="38" width="4" height="175"/><rect class="kf-metal" x="252" y="38" width="4" height="175"/>
<text class="big" x="50" y="54">단 A</text><text class="small" x="50" y="76">11/1~11/6</text>
<use href="#kf-box" x="103.3" y="44" width="40" height="35"/><text class="chip" x="120" y="66.1">0번</text>
<use href="#kf-box" x="153.3" y="44" width="40" height="35"/><text class="chip" x="170" y="66.1">1번</text>
<use href="#kf-box" x="203.3" y="44" width="40" height="35"/><text class="chip" x="220" y="66.1">2번</text>
<rect class="kf-metal" x="92" y="79" width="164" height="5"/>
<text class="chip" x="120" y="96">11/1</text><text class="chip" x="170" y="96">11/3</text><text class="chip" x="220" y="96">11/6</text>
<text class="big" x="50" y="116">단 B</text><text class="small" x="50" y="138">11/9~11/12</text>
<use href="#kf-box" x="103.3" y="106" width="40" height="35"/><text class="chip" x="120" y="128.1">3번</text>
<use href="#kf-box" x="153.3" y="106" width="40" height="35"/><text class="chip" x="170" y="128.1">4번</text>
<use href="#kf-box" x="203.3" y="106" width="40" height="35"/><text class="chip" x="220" y="128.1">5번</text>
<rect class="kf-metal" x="92" y="141" width="164" height="5"/>
<text class="chip" x="120" y="158">11/9</text><text class="chip" x="170" y="158">11/10</text><text class="chip" x="220" y="158">11/12</text>
<text class="big" x="50" y="178">단 C</text><text class="small" x="50" y="200">11/14~지금</text>
<use href="#kf-box" x="103.3" y="168" width="40" height="35"/><text class="chip" x="120" y="190.1">6번</text>
<use href="#kf-box" x="153.3" y="168" width="40" height="35"/><text class="chip" x="170" y="190.1">7번</text>
<rect class="line dash" x="205" y="174" width="29" height="29" rx="3"/>
<rect class="kf-metal" x="92" y="203" width="164" height="5"/>
<text class="chip" x="120" y="220">11/14</text><text class="chip" x="170" y="220">11/15</text>
<path class="line" d="M260,60 L296,60" marker-end="url(#rc3)"/>
<use href="#kf-rc-cart" x="300" y="36" width="64" height="48"/>
<text class="chip" x="332" y="98">센터가 단째 버려요</text>
<text class="chip" x="324" y="124">단 B는 남겨요</text>
<rect class="selected" x="290" y="174" width="68" height="24" rx="12"/><text class="chip white" x="324" y="186">쓰는 중</text>
<text class="small" x="200" y="244">가장 새 소식이 7일 넘은 단만 버려요</text>
</g>
</svg>
<ol class="steps">
<li>기록을 단(세그먼트)으로 나눠 통째로 지워요</li>
<li>단의 가장 새 소식이 기본 7일을 넘으면 버려요 (날짜는 예시)</li>
<li>용량 한도는 칸(파티션)마다 따로 재요</li>
</ol>
<p class="more">기본값은 Kafka 4.1 기준이에요 · 참고: <a href="https://kafka.apache.org/41/configuration/topic-configs/#retention.ms">retention.ms</a> · <a href="https://kafka.apache.org/41/configuration/topic-configs/#retention.bytes">retention.bytes</a> · <a href="https://kafka.apache.org/41/implementation/log/">세그먼트째 지우기</a></p>
</section>
<aside class="author-questions" aria-label="작성자 질문 목록">
<details class="author-question">
<summary>Q. 7일 지난 기록만 지우면 되지 왜 굳이 단으로 나눠요?</summary>
<p>A. 파일은 앞부분만 잘라내기 어려워서 파일 하나에 다 쓰면 오래된 줄을 지울 때마다 남은 기록을 새 파일로 다시 써야 해요. 단 파일로 나눠 두면 기한이 지난 단 파일만 지워서 금방 끝나요. 대신 단 안의 가장 새 소식이 기준이라 옛 소식은 7일보다 조금 더 남을 수 있어요.</p>
<p>참고: <a href="https://kafka.apache.org/41/configuration/topic-configs/#segment.bytes">Kafka 4.1: 정리는 늘 파일 하나씩 해요</a> · <a href="https://kafka.apache.org/41/implementation/log/">세그먼트째 지우기</a></p>
</details>
</aside>
</div>

<section class="slide">
<h3>읽을 자리가 지워졌으면 시작 위치 설정을 따라요</h3>
<svg class="dg" viewBox="0 0 400 252" role="img" aria-label="주문 선반의 한 칸에서 11/1, 11/3, 11/6에 맡긴 0번부터 2번 자리는 이미 버렸고 11/9부터 11/15에 맡긴 3번부터 7번 자리가 남았다. 담당자는 1번 소식을 달라고 하는데 1번은 남은 맨 앞인 3번보다 앞이라 담당자 프로그램의 시작 위치 설정을 따른다. 시작 위치 설정(auto.offset.reset)이 earliest면 남은 맨 앞인 3번 자리부터, latest면 기록의 끝부터 새 소식만 읽는 그림. 번호와 날짜는 설명용 예시다">
<defs><marker id="rc4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="240" rx="12"/>
<g class="product-art">
<text class="label" x="16" y="22">주문 선반의 한 칸</text>
<text class="chip" x="115" y="44">이미 버렸어요</text>
<path class="seam" fill="none" d="M61,62 L61,55 L169,55 L169,62"/>
<rect class="kf-metal" x="54" y="62" width="4" height="44"/><rect class="kf-metal" x="388" y="62" width="4" height="44"/>
<text class="small" x="32" y="88">자리</text><text class="small" x="32" y="118">맡긴 날</text>
<rect class="line dash" x="61" y="75" width="28" height="26" rx="3"/><text class="small" x="75" y="88">0번</text>
<rect class="line dash" x="101" y="75" width="28" height="26" rx="3"/><text class="small" x="115" y="88">1번</text>
<rect class="line dash" x="141" y="75" width="28" height="26" rx="3"/><text class="small" x="155" y="88">2번</text>
<use href="#kf-box" x="180" y="70" width="36" height="31.5"/><text class="chip" x="195" y="89.9">3번</text>
<use href="#kf-box" x="220" y="70" width="36" height="31.5"/><text class="chip" x="235" y="89.9">4번</text>
<use href="#kf-box" x="260" y="70" width="36" height="31.5"/><text class="chip" x="275" y="89.9">5번</text>
<use href="#kf-box" x="300" y="70" width="36" height="31.5"/><text class="chip" x="315" y="89.9">6번</text>
<use href="#kf-box" x="340" y="70" width="36" height="31.5"/><text class="chip" x="355" y="89.9">7번</text>
<path class="line dash" d="M381,62 L381,106"/>
<rect class="kf-metal" x="54" y="101" width="338" height="5"/>
<text class="chip" x="75" y="118">11/1</text><text class="chip" x="115" y="118">11/3</text><text class="chip" x="155" y="118">11/6</text><text class="chip" x="195" y="118">11/9</text><text class="chip" x="235" y="118">11/10</text><text class="chip" x="275" y="118">11/12</text><text class="chip" x="315" y="118">11/14</text><text class="chip" x="355" y="118">11/15</text>
<use href="#kf-worker" x="18" y="172" width="28" height="44.8"/>
<text class="big" x="32" y="234">담당자</text>
<path class="line" d="M42,170 L108,128" marker-end="url(#rc4)"/>
<text class="chip" x="128" y="160">1번 소식 주세요</text>
<text class="small mono" x="288" y="152">auto.offset.reset</text>
<path class="line" d="M195,170 L195,128" marker-end="url(#rc4)"/>
<text class="chip mono" x="195" y="184">earliest</text><text class="chip" x="195" y="204">남은 맨 앞부터</text>
<path class="line" d="M381,170 L381,110" marker-end="url(#rc4)"/>
<text class="chip mono" x="354" y="184">latest</text><text class="chip" x="354" y="204">끝부터</text>
<text class="small" x="220" y="232">1번은 남은 맨 앞보다 앞이라 시작 위치 설정을 따라요</text>
</g>
</svg>
<ol class="steps">
<li>이어 읽을 자리(오프셋)가 이미 지워졌어요 (예시)</li>
<li>담당자는 시작 위치 설정에 따라 자리를 옮겨요</li>
<li>지워진 소식이 무엇이었는지는 알려 주지 않아요</li>
</ol>
<p class="more">시작 위치 설정(auto.offset.reset)과 커밋한 자리는 <a href="{{ '/2026/11/15/consumer-group/' | relative_url }}">4편 컨슈머 그룹</a>에서 봐요 · 참고: <a href="https://kafka.apache.org/41/configuration/consumer-configs/#auto.offset.reset">Kafka 4.1: 읽을 위치가 사라졌을 때의 시작 위치 설정</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">컴팩션: 키마다 마지막 값만 남겨요</h2>

<section class="slide">
<h3>같은 키는 마지막 값만 남겨요</h3>
<svg class="dg" viewBox="0 0 400 284" role="img" aria-label="칸 0의 선반에 동네(키)가 붙은 배송 시간 안내 상자 다섯 개가 있다. 0번 자리 용산 오전, 1번 자리 강남 오전, 2번 자리 용산 오후, 3번 자리 강남 저녁, 4번 자리 강남 휴무다. 센터가 닫힌 단을 틈틈이 정리한 뒤에는 0번, 1번, 3번 자리가 비고 동네마다 마지막인 2번 용산 오후와 4번 강남 휴무만 원래 자리에 남는다. 새 담당자는 동네별 지금 안내만 알면 되는 그림. 번호와 안내는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="272" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="22">정리 전 · 동네별 배송 시간 안내</text>
<text class="small" x="38" y="60">키(동네)</text><text class="small" x="38" y="93">값(안내)</text>
<rect class="kf-metal" x="72" y="32" width="5" height="48"/><rect class="kf-metal" x="380" y="32" width="5" height="48"/>
<use href="#kf-box" x="87.3" y="38" width="40" height="35"/><text class="chip" x="104" y="60.1">용산</text>
<use href="#kf-box" x="149.3" y="38" width="40" height="35"/><text class="chip" x="166" y="60.1">강남</text>
<use href="#kf-box" x="211.3" y="38" width="40" height="35"/><text class="chip" x="228" y="60.1">용산</text>
<use href="#kf-box" x="273.3" y="38" width="40" height="35"/><text class="chip" x="290" y="60.1">강남</text>
<use href="#kf-box" x="335.3" y="38" width="40" height="35"/><text class="chip" x="352" y="60.1">강남</text>
<rect class="kf-metal" x="72" y="73" width="313" height="5"/>
<rect class="surface" x="82" y="84" width="44" height="18" rx="9"/><text class="chip" x="104" y="93">오전</text>
<rect class="surface" x="144" y="84" width="44" height="18" rx="9"/><text class="chip" x="166" y="93">오전</text>
<rect class="highlight" x="206" y="84" width="44" height="18" rx="9"/><text class="chip" x="228" y="93">오후</text>
<rect class="surface" x="268" y="84" width="44" height="18" rx="9"/><text class="chip" x="290" y="93">저녁</text>
<rect class="highlight" x="330" y="84" width="44" height="18" rx="9"/><text class="chip" x="352" y="93">휴무</text>
<text class="small" x="104" y="116">0번 자리</text><text class="small" x="166" y="116">1번 자리</text><text class="small" x="228" y="116">2번 자리</text><text class="small" x="290" y="116">3번 자리</text><text class="small" x="352" y="116">4번 자리</text>
<path class="rule" d="M12,130 L388,130"/>
<text class="label center" x="200" y="148">센터가 닫힌 단을 틈틈이 정리한 뒤</text>
<rect class="kf-metal" x="72" y="158" width="5" height="48"/><rect class="kf-metal" x="380" y="158" width="5" height="48"/>
<rect class="line dash" x="89" y="169" width="30" height="28" rx="3"/>
<rect class="line dash" x="151" y="169" width="30" height="28" rx="3"/>
<use href="#kf-box" x="211.3" y="164" width="40" height="35"/><text class="chip" x="228" y="186.1">용산</text>
<rect class="line dash" x="275" y="169" width="30" height="28" rx="3"/>
<use href="#kf-box" x="335.3" y="164" width="40" height="35"/><text class="chip" x="352" y="186.1">강남</text>
<rect class="kf-metal" x="72" y="199" width="313" height="5"/>
<text class="chip" x="135" y="219">옛 안내는 덜어내요</text>
<rect class="highlight" x="206" y="210" width="44" height="18" rx="9"/><text class="chip" x="228" y="219">오후</text>
<rect class="highlight" x="330" y="210" width="44" height="18" rx="9"/><text class="chip" x="352" y="219">휴무</text>
<text class="small" x="104" y="242">0번 자리</text><text class="small" x="166" y="242">1번 자리</text><text class="small" x="228" y="242">2번 자리</text><text class="small" x="290" y="242">3번 자리</text><text class="small" x="352" y="242">4번 자리</text>
<text class="small" x="200" y="264">새 담당자는 동네별 지금 안내만 알면 돼요</text>
</g>
</svg>
<ol class="steps">
<li>동네 이름이 키이고 안내가 값이에요 (예시)</li>
<li>키마다 마지막 값만 남기는 정리(컴팩션)예요</li>
<li>새로 켠 담당자는 읽을 상자가 적어 빨리 알아요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/design/design/#log-compaction">Apache Kafka 4.1: 컴팩션</a></p>
</section>

<section class="slide">
<h3>남은 소식의 번호와 순서는 그대로예요</h3>
<svg class="dg" viewBox="0 0 400 244" role="img" aria-label="닫힌 단을 컴팩션한 뒤 칸 0에서 0번, 1번, 3번 자리는 비어 있고 2번 용산 오후와 4번 강남 휴무가 원래 번호로 남았다. 담당자가 1번 소식을 달라고 하면 칸 중간이 빈 것이라 센터는 다음 남은 2번부터 건네는 그림. 번호와 안내는 설명용 예시다">
<defs><marker id="rc5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="232" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="22">닫힌 단을 컴팩션한 뒤의 칸 0</text>
<rect class="kf-metal" x="72" y="32" width="5" height="48"/><rect class="kf-metal" x="380" y="32" width="5" height="48"/>
<rect class="line dash" x="89" y="43" width="30" height="28" rx="3"/>
<rect class="line dash" x="151" y="43" width="30" height="28" rx="3"/>
<use href="#kf-box" x="211.3" y="38" width="40" height="35"/><text class="chip" x="228" y="60.1">용산</text>
<rect class="line dash" x="275" y="43" width="30" height="28" rx="3"/>
<use href="#kf-box" x="335.3" y="38" width="40" height="35"/><text class="chip" x="352" y="60.1">강남</text>
<rect class="kf-metal" x="72" y="73" width="313" height="5"/>
<rect class="highlight" x="206" y="84" width="44" height="18" rx="9"/><text class="chip" x="228" y="93">오후</text>
<rect class="highlight" x="330" y="84" width="44" height="18" rx="9"/><text class="chip" x="352" y="93">휴무</text>
<text class="small" x="104" y="116">0번 자리</text><text class="small" x="166" y="116">1번 자리</text><text class="small" x="228" y="116">2번 자리</text><text class="small" x="290" y="116">3번 자리</text><text class="small" x="352" y="116">4번 자리</text>
<path class="line dash" d="M166,162 L166,126" marker-end="url(#rc5)"/>
<text class="chip" x="100" y="146">1번 소식 주세요</text>
<use href="#kf-worker" x="152" y="166" width="28" height="44.8"/>
<text class="big" x="166" y="226">담당자</text>
<path class="line" d="M228,126 Q228,176 186,184" marker-end="url(#rc5)"/>
<text class="small" x="300" y="150">칸 중간이 비었어요</text>
<text class="chip" x="300" y="170">다음 남은 2번부터 건네요</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M228,126 Q228,176 186,184"/></circle>
</g>
</svg>
<ol class="steps">
<li>지워진 번호를 달라면 다음 남은 것부터 받아요 (예시)</li>
<li>남은 소식끼리 차례는 바뀌지 않아요</li>
</ol>
<p class="more">같은 키가 같은 칸에 모이는 이유는 <a href="{{ '/2026/11/15/topic-partition/' | relative_url }}">2편</a>에서 봐요 · 참고: <a href="https://kafka.apache.org/41/design/design/#log-compaction-basics">Kafka 4.1: 컴팩션과 오프셋 보장</a></p>
</section>

<section class="slide">
<h3>정리는 틈틈이 해서 바로 사라지지 않아요</h3>
<svg class="dg" viewBox="0 0 400 244" role="img" aria-label="정리 도중의 칸 0. 11/1부터 11/6까지 쓰고 닫힌 단 A에는 0번부터 2번 자리, 11/9부터 지금까지 쓰는 중인 단 B에는 3번과 4번 자리가 있다. 컴팩션은 닫힌 단 A의 옛 용산인 0번 자리를 덜어냈지만 1번 강남 오전과 2번 용산 오후는 남았다. 새 강남인 3번 저녁과 4번 휴무가 쓰는 중인 단 B에 있어서 1번 강남을 아직 못 덜어내고 단 B도 아직 정리하지 않는다. 닫힌 단은 다 차서 새 소식이 더 안 붙는 단이다. 번호와 날짜, 안내는 설명용 예시다">
<defs><marker id="rc9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="232" rx="12"/>
<g class="product-art">
<text class="label" x="16" y="22">칸 0 · 정리 도중</text>
<text class="big" x="103" y="44">단 A</text><text class="small" x="103" y="64">11/1~11/6 · 닫힘</text>
<text class="big" x="272" y="44">단 B</text><rect class="selected" x="296" y="33" width="64" height="22" rx="11"/><text class="chip white" x="328" y="44">쓰는 중</text><text class="small" x="303" y="64">11/9~지금</text>
<rect class="kf-metal" x="12" y="74" width="4" height="46"/><rect class="kf-metal" x="190" y="74" width="4" height="46"/>
<rect class="kf-metal" x="214" y="74" width="4" height="46"/><rect class="kf-metal" x="388" y="74" width="4" height="46"/>
<rect class="line dash" x="30" y="85" width="28" height="28" rx="3"/><text class="small" x="44" y="99">용산</text>
<use href="#kf-box" x="86.3" y="80" width="40" height="35"/><text class="chip" x="103" y="102.1">강남</text>
<use href="#kf-box" x="145.3" y="80" width="40" height="35"/><text class="chip" x="162" y="102.1">용산</text>
<use href="#kf-box" x="233.3" y="80" width="40" height="35"/><text class="chip" x="250" y="102.1">강남</text>
<use href="#kf-box" x="293.3" y="80" width="40" height="35"/><text class="chip" x="310" y="102.1">강남</text>
<rect class="kf-metal" x="12" y="115" width="182" height="5"/><rect class="kf-metal" x="214" y="115" width="178" height="5"/>
<rect class="surface" x="81" y="126" width="44" height="18" rx="9"/><text class="chip" x="103" y="135">오전</text>
<rect class="highlight" x="140" y="126" width="44" height="18" rx="9"/><text class="chip" x="162" y="135">오후</text>
<rect class="surface" x="228" y="126" width="44" height="18" rx="9"/><text class="chip" x="250" y="135">저녁</text>
<rect class="highlight" x="288" y="126" width="44" height="18" rx="9"/><text class="chip" x="310" y="135">휴무</text>
<text class="small" x="44" y="158">0번 자리</text><text class="small" x="103" y="158">1번 자리</text><text class="small" x="162" y="158">2번 자리</text><text class="small" x="250" y="158">3번 자리</text><text class="small" x="310" y="158">4번 자리</text>
<path class="line dash" d="M250,168 Q176,204 108,168" marker-end="url(#rc9)"/>
<text class="small" x="176" y="212">새 강남(3·4번)이 쓰는 중인 단에 있어서</text>
<text class="small" x="176" y="230">1번 강남을 아직 못 덜어내요</text>
</g>
</svg>
<ol class="steps">
<li>쓰는 중인 단은 지우지도 덜어내지도 않아요</li>
<li>그래서 옛 강남 안내가 잠시 남아요 (예시)</li>
<li>기간 정리와 컴팩션 모두 틈틈이 해서 정확한 시각은 없어요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/design/design/#log-compaction-basics">Kafka 4.1: 컴팩션 동작</a> · <a href="https://kafka.apache.org/41/implementation/log/">정리 주기</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>오래 안 바뀐 키도 컴팩션은 지우지 않아요</h3>
<svg class="dg" viewBox="0 0 400 304" role="img" aria-label="같은 기록 0번 자리 용산 오전, 1번 강남 오전, 2번 용산 오후, 3번 강남 저녁, 4번 강남 휴무를 두 방식(토픽 설정 cleanup.policy)으로 나란히 정리한 그림. 위 기간 정리(delete)는 오래된 0번부터 2번 자리를 버려 용산 안내가 하나도 남지 않는다. 아래 컴팩션(compact)은 0번, 1번, 3번 자리의 옛 안내만 덜어내고 용산의 마지막인 2번 용산 오후와 강남의 마지막인 4번 강남 휴무를 남긴다. 번호와 안내는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="140" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="26">기간 정리 · cleanup.policy=delete</text>
<rect class="kf-metal" x="14" y="36" width="5" height="46"/><rect class="kf-metal" x="381" y="36" width="5" height="46"/>
<rect class="line dash" x="33" y="47" width="30" height="29" rx="3"/><text class="small" x="48" y="61.5">용산</text>
<rect class="line dash" x="109" y="47" width="30" height="29" rx="3"/><text class="small" x="124" y="61.5">강남</text>
<rect class="line dash" x="185" y="47" width="30" height="29" rx="3"/><text class="small" x="200" y="61.5">용산</text>
<use href="#kf-box" x="259.3" y="42" width="40" height="35"/><text class="chip" x="276" y="64.1">강남</text>
<use href="#kf-box" x="335.3" y="42" width="40" height="35"/><text class="chip" x="352" y="64.1">강남</text>
<rect class="kf-metal" x="14" y="77" width="372" height="5"/>
<rect class="surface" x="254" y="88" width="44" height="16" rx="8"/><text class="chip" x="276" y="96">저녁</text>
<rect class="highlight" x="330" y="88" width="44" height="16" rx="8"/><text class="chip" x="352" y="96">휴무</text>
<text class="small" x="48" y="118">0번 자리</text><text class="small" x="124" y="118">1번 자리</text><text class="small" x="200" y="118">2번 자리</text><text class="small" x="276" y="118">3번 자리</text><text class="small" x="352" y="118">4번 자리</text>
<text class="small" x="200" y="136">용산 안내가 하나도 없어요</text>
</g>
<path class="rule" d="M12,152 L388,152"/>
<rect class="line" x="6" y="158" width="388" height="140" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="178">컴팩션 · cleanup.policy=compact</text>
<rect class="kf-metal" x="14" y="188" width="5" height="46"/><rect class="kf-metal" x="381" y="188" width="5" height="46"/>
<rect class="line dash" x="33" y="199" width="30" height="29" rx="3"/><text class="small" x="48" y="213.5">용산</text>
<rect class="line dash" x="109" y="199" width="30" height="29" rx="3"/><text class="small" x="124" y="213.5">강남</text>
<use href="#kf-box" x="183.3" y="194" width="40" height="35"/><text class="chip" x="200" y="216.1">용산</text>
<rect class="line dash" x="261" y="199" width="30" height="29" rx="3"/><text class="small" x="276" y="213.5">강남</text>
<use href="#kf-box" x="335.3" y="194" width="40" height="35"/><text class="chip" x="352" y="216.1">강남</text>
<rect class="kf-metal" x="14" y="229" width="372" height="5"/>
<rect class="highlight" x="178" y="240" width="44" height="16" rx="8"/><text class="chip" x="200" y="248">오후</text>
<rect class="highlight" x="330" y="240" width="44" height="16" rx="8"/><text class="chip" x="352" y="248">휴무</text>
<text class="small" x="48" y="270">0번 자리</text><text class="small" x="124" y="270">1번 자리</text><text class="small" x="200" y="270">2번 자리</text><text class="small" x="276" y="270">3번 자리</text><text class="small" x="352" y="270">4번 자리</text>
<text class="small" x="200" y="288">용산 마지막 안내가 남아요</text>
</g>
</svg>
<ol class="steps">
<li>기간 정리는 용산의 마지막 안내도 버려요 (예시)</li>
<li>컴팩션은 새 용산 안내가 올 때까지 남겨요</li>
<li>토픽마다 고르고 기본은 기간 정리예요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/configuration/topic-configs/#cleanup.policy">Kafka 4.1: cleanup.policy</a></p>
</section>
<aside class="author-questions" aria-label="작성자 질문 목록">
<details class="author-question">
<summary>Q. 컴팩션이랑 기간 정리(retention)는 겹치는 거 아니에요?</summary>
<p>A. 기간 정리는 언제 썼는지 보고 단을 통째로 버리고, 컴팩션은 같은 키의 마지막 값인지 보고 옛 값만 덜어내요. 그래서 컴팩션만 고른 토픽은 7일이 지나도 지우지 않아요. 둘 다 필요하면 마지막 장처럼 두 방식을 함께 켜요.</p>
<p>참고: <a href="https://kafka.apache.org/41/configuration/topic-configs/#retention.ms">Kafka 4.1: retention.ms는 delete 정책에 적용</a> · <a href="https://kafka.apache.org/41/configuration/topic-configs/#cleanup.policy">cleanup.policy</a></p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">톰스톤: 컴팩션에서 키를 지우는 법</h2>

<div class="slide-with-question">
<section class="slide">
<h3>컴팩션에선 가게가 빈 안내로 키를 지워요</h3>
<svg class="dg" viewBox="0 0 400 378" role="img" aria-label="톰스톤은 값이 빈(null) 상자다. 선반은 끝에 덧붙이기만 해서 중간 상자를 바로 지울 수 없다. 칸 0을 세 단계 카드로 위아래에 그린 그림. 첫 카드는 0번 자리 용산 오전, 1번 강남 오전, 2번 용산 오후, 3번 강남 저녁, 4번 강남 휴무 뒤에 가게(프로듀서)가 뚜껑이 열린 빈 상자, 곧 값이 빈(null) 용산 소식을 5번 톰스톤(묘비, 지운다는 표시)으로 맡긴다. 둘째 카드는 컴팩션이 옛 용산과 강남 안내인 0번부터 3번 자리를 치워 4번 강남 휴무와 5번 톰스톤이 남는다. 셋째 카드는 기본 하루 뒤 컴팩션이 톰스톤도 치워 4번 강남 휴무만 남는다. 번호와 안내는 설명용 예시다">
<defs><marker id="rc6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="146" rx="12"/>
<rect class="line" x="6" y="158" width="388" height="104" rx="12"/>
<rect class="line" x="6" y="268" width="388" height="104" rx="12"/>
<g class="product-art">
<text class="big" x="200" y="20">톰스톤 = 값이 빈(null) 상자</text>
<text class="small" x="200" y="38">선반은 끝에 덧붙이기만 해서 중간 상자를 바로 못 지워요</text>
<text class="label center" x="200" y="64">① 가게가 빈 안내를 맡겨요</text>
<rect class="kf-metal" x="8" y="70" width="4" height="42"/><rect class="kf-metal" x="272" y="70" width="4" height="42"/>
<use href="#kf-box" x="14.2" y="74" width="38" height="33.25"/><text class="chip" x="30" y="95">용산</text>
<use href="#kf-box" x="58.2" y="74" width="38" height="33.25"/><text class="chip" x="74" y="95">강남</text>
<use href="#kf-box" x="102.2" y="74" width="38" height="33.25"/><text class="chip" x="118" y="95">용산</text>
<use href="#kf-box" x="146.2" y="74" width="38" height="33.25"/><text class="chip" x="162" y="95">강남</text>
<use href="#kf-box" x="190.2" y="74" width="38" height="33.25"/><text class="chip" x="206" y="95">강남</text>
<use href="#kf-rc-empty" x="234.2" y="74" width="38" height="33.25"/><text class="chip" x="249.2" y="97.4">용산</text>
<rect class="kf-metal" x="8" y="107" width="268" height="5"/>
<text class="chip" x="30" y="122">0번</text><text class="chip" x="74" y="122">1번</text><text class="chip" x="118" y="122">2번</text><text class="chip" x="162" y="122">3번</text><text class="chip" x="206" y="122">4번</text><text class="chip" x="250" y="122">5번</text>
<rect class="surface" x="12" y="130" width="36" height="16" rx="8"/><text class="small" x="30" y="138">오전</text>
<rect class="surface" x="56" y="130" width="36" height="16" rx="8"/><text class="small" x="74" y="138">오전</text>
<rect class="surface" x="100" y="130" width="36" height="16" rx="8"/><text class="small" x="118" y="138">오후</text>
<rect class="surface" x="144" y="130" width="36" height="16" rx="8"/><text class="small" x="162" y="138">저녁</text>
<rect class="highlight" x="188" y="130" width="36" height="16" rx="8"/><text class="small" x="206" y="138">휴무</text>
<rect class="surface" x="232" y="130" width="36" height="16" rx="8"/><text class="small mono" x="250" y="138">null</text>
<use href="#kf-shop" x="340" y="62" width="46" height="40.1"/>
<text class="big" x="363" y="120">가게</text>
<text class="small" x="363" y="140">프로듀서</text>
<path class="line" d="M336,84 L280,84" marker-end="url(#rc6)"/>
<text class="chip" x="306" y="102">톰스톤</text>
<path class="rule" d="M12,155 L388,155"/>
<text class="label center" x="200" y="174">② 컴팩션이 옛 용산·강남 안내를 치워요</text>
<rect class="kf-metal" x="8" y="180" width="4" height="42"/><rect class="kf-metal" x="272" y="180" width="4" height="42"/>
<rect class="line dash" x="16" y="189" width="28" height="26" rx="3"/>
<rect class="line dash" x="60" y="189" width="28" height="26" rx="3"/>
<rect class="line dash" x="104" y="189" width="28" height="26" rx="3"/>
<rect class="line dash" x="148" y="189" width="28" height="26" rx="3"/>
<use href="#kf-box" x="190.2" y="184" width="38" height="33.25"/><text class="chip" x="206" y="205">강남</text>
<use href="#kf-rc-empty" x="234.2" y="184" width="38" height="33.25"/><text class="chip" x="249.2" y="207.4">용산</text>
<rect class="kf-metal" x="8" y="217" width="268" height="5"/>
<text class="chip" x="30" y="232">0번</text><text class="chip" x="74" y="232">1번</text><text class="chip" x="118" y="232">2번</text><text class="chip" x="162" y="232">3번</text><text class="chip" x="206" y="232">4번</text><text class="chip" x="250" y="232">5번</text>
<rect class="highlight" x="188" y="240" width="36" height="16" rx="8"/><text class="small" x="206" y="248">휴무</text>
<rect class="surface" x="232" y="240" width="36" height="16" rx="8"/><text class="small mono" x="250" y="248">null</text>
<text class="small" x="334" y="192">톰스톤(묘비) =</text><text class="small" x="334" y="210">지운다는 표시</text>
<path class="rule" d="M12,265 L388,265"/>
<text class="label center" x="200" y="284">③ 하루 뒤 컴팩션이 빈 안내도 치워요</text>
<rect class="kf-metal" x="8" y="290" width="4" height="42"/><rect class="kf-metal" x="272" y="290" width="4" height="42"/>
<rect class="line dash" x="16" y="299" width="28" height="26" rx="3"/>
<rect class="line dash" x="60" y="299" width="28" height="26" rx="3"/>
<rect class="line dash" x="104" y="299" width="28" height="26" rx="3"/>
<rect class="line dash" x="148" y="299" width="28" height="26" rx="3"/>
<use href="#kf-box" x="190.2" y="294" width="38" height="33.25"/><text class="chip" x="206" y="315">강남</text>
<rect class="line dash" x="236" y="299" width="28" height="26" rx="3"/>
<rect class="kf-metal" x="8" y="327" width="268" height="5"/>
<text class="chip" x="30" y="342">0번</text><text class="chip" x="74" y="342">1번</text><text class="chip" x="118" y="342">2번</text><text class="chip" x="162" y="342">3번</text><text class="chip" x="206" y="342">4번</text><text class="chip" x="250" y="342">5번</text>
<rect class="highlight" x="188" y="350" width="36" height="16" rx="8"/><text class="small" x="206" y="358">휴무</text>
</g>
</svg>
<ol class="steps">
<li>가게가 값만 비워(null) 보낸 소식이 톰스톤이에요</li>
<li>마지막 값은 늘 남아서 지운다는 표시가 필요해요 (예시)</li>
<li>톰스톤을 얼마나 남길지만 정해요 (기본 하루)</li>
</ol>
<p class="more">기본값은 Kafka 4.1 기준이에요 · 참고: <a href="https://kafka.apache.org/41/design/design/#log-compaction-basics">Kafka 4.1: 삭제 표시와 컴팩션</a> · <a href="https://kafka.apache.org/41/configuration/topic-configs/#delete.retention.ms">delete.retention.ms</a></p>
</section>
<aside class="author-questions" aria-label="작성자 질문과 초보 독자 질문 목록">
<details class="author-question">
<summary>Q. 톰스톤은 따로 켜요? 기간 정리도 같이 켜야 해요?</summary>
<p>A. 둘 다 아니에요. 톰스톤은 켜는 기능이 아니라 가게(프로듀서)가 같은 키에 값만 비워 보낸 소식을 부르는 이름이에요. 컴팩션이 이 소식을 지우라는 뜻으로 보고 옛 값을 치운 뒤 나중에 톰스톤도 치워요. 그래서 톰스톤은 컴팩션 토픽에서만 뜻이 있고 컴팩션만 켜면 돼요.</p>
<p>7일(retention.ms)은 기간 정리가 오래된 단을 버리는 타이머예요. 컴팩션만 고른 토픽에서는 이 타이머로 지우지 않아요. 하루(delete.retention.ms)는 컴팩션이 톰스톤을 치우는 타이머예요. 이름에 delete와 retention이 들어 있어 7일 설정과 헷갈리지만 따로 있는 설정이에요.</p>
<p>참고: <a href="https://kafka.apache.org/41/design/design/#log-compaction-basics">Kafka 4.1: 삭제 표시와 컴팩션</a> · <a href="https://kafka.apache.org/41/configuration/topic-configs/#delete.retention.ms">delete.retention.ms</a></p>
</details>
<details class="author-question">
<summary>초보 독자 Q. 톰스톤은 왜 하루나 남겨요?</summary>
<p>A. 늦게 읽는 담당자도 지우라는 표지를 보게 하려는 거예요. 톰스톤을 바로 치우면 그 뒤에 읽은 담당자는 용산이 지워졌다는 걸 알 수 없어요. 그래서 처음부터 다시 읽는 담당자는 하루 안에 맨 끝 소식까지 따라잡아야 지운 표지를 놓치지 않아요.</p>
<p>참고: <a href="https://kafka.apache.org/41/configuration/topic-configs/#delete.retention.ms">Kafka 4.1: delete.retention.ms</a></p>
</details>
</aside>
</div>

<div class="slide-with-question">
<section class="slide">
<h3>톰스톤을 놓치면 낡은 안내가 남아요</h3>
<svg class="dg" viewBox="0 0 400 272" role="img" aria-label="담당자가 읽는 때를 두 경우로 나란히 비교한 그림. 위는 용산 톰스톤이 남아 있는 하루 안에 그것을 읽고 담당자가 안내를 적어 두는 저장소(DB)의 용산 오후 줄을 지워 강남 휴무만 남는다. 아래는 컴팩션이 톰스톤을 이미 치운 뒤에 읽어서 읽을 표지가 없어 전달이 끊기고 저장소에는 낡은 용산 오후 줄이 그대로 남는다. 동네와 안내는 설명용 예시다">
<defs><marker id="rc7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="124" rx="12"/>
<rect class="line" x="6" y="142" width="388" height="124" rx="12"/>
<g class="product-art">
<text class="label center" x="200" y="26">하루 안에 톰스톤을 읽었어요</text>
<use href="#kf-rc-empty" x="30" y="46" width="44" height="38.5"/><text class="chip" x="47.4" y="73">용산</text>
<text class="chip" x="52" y="106">용산 톰스톤</text>
<path class="line" d="M78,66 L150,66" marker-end="url(#rc7)"/>
<text class="chip" x="113" y="52">읽어요</text>
<use href="#kf-worker" x="152" y="42" width="28" height="44.8"/>
<text class="chip" x="166" y="106">담당자</text>
<path class="line" d="M186,66 L262,66" marker-end="url(#rc7)"/>
<text class="chip" x="222" y="52">용산 지워요</text>
<rect class="kf-roof" x="264" y="40" width="122" height="18" rx="3"/><text class="chip white" x="325" y="49">담당자 저장소 (DB)</text>
<rect class="kf-paper" x="264" y="58" width="122" height="38"/>
<text class="chip" x="306" y="68">용산 · 오후</text><text class="chip" x="362" y="68">✕ 지움</text>
<text class="chip" x="325" y="86">강남 · 휴무</text>
<text class="chip" x="325" y="112">용산 지움</text>
<path class="rule" d="M12,136 L388,136"/>
<text class="label center" x="200" y="162">컴팩션이 톰스톤을 치운 뒤에 읽었어요</text>
<rect class="line dash" x="32" y="187" width="33" height="31" rx="3"/><text class="small" x="48.5" y="202.5">없음</text>
<text class="chip" x="52" y="242">표지 없음</text>
<path class="line dash" d="M70,202 L104,202"/>
<text class="chip" x="114" y="202">✕</text>
<text class="chip" x="100" y="182">못 읽어요</text>
<use href="#kf-worker" x="152" y="178" width="28" height="44.8"/>
<text class="chip" x="166" y="242">담당자</text>
<path class="line" d="M186,202 L262,202" marker-end="url(#rc7)"/>
<text class="chip" x="222" y="188">용산 그대로</text>
<rect class="kf-roof" x="264" y="176" width="122" height="18" rx="3"/><text class="chip white" x="325" y="185">담당자 저장소 (DB)</text>
<rect class="kf-paper" x="264" y="194" width="122" height="38"/>
<rect class="highlight" x="268" y="196" width="114" height="16" rx="3"/>
<text class="chip" x="325" y="204">용산 · 오후</text>
<text class="chip" x="325" y="222">강남 · 휴무</text>
<text class="chip" x="325" y="248">낡은 용산 남음</text>
</g>
</svg>
<ol class="steps">
<li>저장소(DB)는 담당자가 지금 안내를 적어 두는 곳이에요</li>
<li>톰스톤을 읽어야 저장소에서도 용산을 지워요 (예시)</li>
<li>놓쳤다면 담당자가 저장소를 비우고 처음부터 다시 읽어요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/configuration/topic-configs/#delete.retention.ms">Kafka 4.1: 톰스톤 보관과 컨슈머의 복구 범위</a></p>
</section>
<aside class="author-questions" aria-label="작성자 질문 목록">
<details class="author-question">
<summary>Q. 갑자기 저장소(DB)는 왜 나와요?</summary>
<p>A. 담당자는 손님이 물을 때마다 선반을 처음부터 다시 읽지 않아요. 지금 안내만 자기 저장소(DB)에 적어 두고 거기서 바로 답해요. 그래서 톰스톤을 놓치면 선반에선 용산이 사라져도 저장소에는 끝난 용산 안내가 그대로 남아요.</p>
<p>저장소에 적어 두는 방식은 <a href="{{ '/2026/11/15/delivery-semantics/' | relative_url }}">7편 전달 보장</a>에서도 나와요</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 무엇을 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>이럴 때 기간 정리, 이럴 땐 컴팩션을 써요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="왼쪽 기간 정리(delete)는 주문·클릭 기록 같은 예에 쓰고 용산 오전과 용산 오후 상자를 둘 다 남긴다. 남는 것은 최근 7일 안 이력 전부, 다시 읽을 때는 최근 기간만 다시 읽고, 버려도 되는 것은 7일 지난 기록이다. 오른쪽 컴팩션(compact)은 동네별 배송 안내 같은 예에 쓰고 옛 용산 오전 자리를 비워 마지막 용산 오후만 남긴다. 남는 것은 동네마다 마지막 안내, 다시 읽을 때는 담당자를 다시 켜면 복구하고, 버려도 되는 것은 같은 동네의 옛 안내인 그림">
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<g class="product-art">
<path class="rule" d="M200,12 L200,258"/>
<rect class="highlight" x="21" y="16" width="160" height="30" rx="15"/><text class="label center" x="101" y="31">기간 정리 (delete)</text>
<text class="small" x="102" y="58">예: 주문·클릭 기록</text>
<use href="#kf-box" x="44.3" y="66" width="40" height="35"/><text class="chip" x="61" y="88.1">용산</text>
<use href="#kf-box" x="124.3" y="66" width="40" height="35"/><text class="chip" x="141" y="88.1">용산</text>
<rect class="kf-metal" x="34" y="101" width="134" height="4"/>
<text class="small" x="61" y="116">오전</text><text class="small" x="141" y="116">오후</text>
<rect class="surface" x="14" y="126" width="176" height="40" rx="8"/><text class="small" x="102" y="139">남는 것</text><text class="chip" x="102" y="155">최근 7일 안 이력 전부</text>
<rect class="surface" x="14" y="170" width="176" height="40" rx="8"/><text class="small" x="102" y="183">다시 읽을 때</text><text class="chip" x="102" y="199">최근 기간만 다시 읽어요</text>
<rect class="surface" x="14" y="214" width="176" height="40" rx="8"/><text class="small" x="102" y="227">버려도 되는 것</text><text class="chip" x="102" y="243">7일 지난 기록</text>
<rect class="highlight" x="219" y="16" width="160" height="30" rx="15"/><text class="label center" x="299" y="31">컴팩션 (compact)</text>
<text class="small" x="298" y="58">예: 동네별 배송 안내</text>
<rect class="line dash" x="244" y="71" width="30" height="29" rx="3"/>
<use href="#kf-box" x="322.3" y="66" width="40" height="35"/><text class="chip" x="339" y="88.1">용산</text>
<rect class="kf-metal" x="232" y="101" width="134" height="4"/>
<text class="small" x="339" y="116">오후</text>
<rect class="surface" x="210" y="126" width="176" height="40" rx="8"/><text class="small" x="298" y="139">남는 것</text><text class="chip" x="298" y="155">동네마다 마지막 안내</text>
<rect class="surface" x="210" y="170" width="176" height="40" rx="8"/><text class="small" x="298" y="183">다시 읽을 때</text><text class="chip" x="298" y="199">담당자를 다시 켜면 복구해요</text>
<rect class="surface" x="210" y="214" width="176" height="40" rx="8"/><text class="small" x="298" y="227">버려도 되는 것</text><text class="chip" x="298" y="243">같은 동네의 옛 안내</text>
</g>
</svg>
<ol class="steps">
<li>무엇을 다시 읽어야 하는지가 정리 방법을 정해요</li>
<li>이력과 마지막 안내가 다 필요하면 토픽을 나눠요 (예시)</li>
<li>이력용 토픽도 보관 기간이 지나면 사라져요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/design/design/#log-compaction">Apache Kafka 4.1: 토픽마다 다른 보관 방식</a></p>
</section>

<section class="slide">
<h3>두 방식을 함께 쓰면 최신 값도 지워져요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="정리 정책 cleanup.policy=delete,compact인 칸 0에서 오늘이 11/15이고 기본 보관이 7일일 때 11/1부터 11/6까지 쓴 단 A는 0번 자리 용산 오전, 1번 강남 오전, 2번 용산 오후를 담고 있다. 센터는 단 A를 기간이 지나 용산의 마지막 안내까지 폐기 수레로 단째 버린다. 11/9부터 11/10까지 쓰고 닫힌 단 B에서는 옛 강남인 3번 자리를 덜어내 마지막 강남인 4번 휴무만 남는다. 지금 새 소식이 붙는 쓰는 중인 단 C는 아직 비어 있는 그림. 번호와 날짜, 안내, 보관 기간은 설명용 예시다">
<defs><marker id="rc8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="278" rx="12"/>
<g class="product-art">
<text class="label mono" x="16" y="22">cleanup.policy=delete,compact</text>
<rect class="highlight" x="316" y="11" width="72" height="22" rx="11"/><text class="chip" x="352" y="22">오늘 11/15</text>
<rect class="kf-metal" x="84" y="38" width="4" height="229"/><rect class="kf-metal" x="252" y="38" width="4" height="229"/>
<text class="big" x="46" y="54">단 A</text><text class="small" x="46" y="74">11/1~11/6</text>
<use href="#kf-box" x="103.3" y="42" width="40" height="35"/><text class="chip" x="120" y="64.1">용산</text>
<use href="#kf-box" x="155.3" y="42" width="40" height="35"/><text class="chip" x="172" y="64.1">강남</text>
<use href="#kf-box" x="207.3" y="42" width="40" height="35"/><text class="chip" x="224" y="64.1">용산</text>
<rect class="kf-metal" x="84" y="77" width="172" height="5"/>
<rect class="surface" x="98" y="88" width="44" height="18" rx="9"/><text class="chip" x="120" y="97">오전</text>
<rect class="surface" x="150" y="88" width="44" height="18" rx="9"/><text class="chip" x="172" y="97">오전</text>
<rect class="surface" x="202" y="88" width="44" height="18" rx="9"/><text class="chip" x="224" y="97">오후</text>
<text class="small" x="120" y="116">0번</text><text class="small" x="172" y="116">1번</text><text class="small" x="224" y="116">2번</text>
<text class="big" x="46" y="148">단 B</text><text class="small" x="46" y="168">11/9~11/10</text><text class="chip" x="46" y="188">닫힘</text>
<rect class="line dash" x="105" y="141" width="30" height="29" rx="3"/><text class="small" x="120" y="155.5">강남</text>
<use href="#kf-box" x="155.3" y="136" width="40" height="35"/><text class="chip" x="172" y="158.1">강남</text>
<rect class="kf-metal" x="84" y="171" width="172" height="5"/>
<rect class="highlight" x="150" y="182" width="44" height="18" rx="9"/><text class="chip" x="172" y="191">휴무</text>
<text class="small" x="120" y="210">3번</text><text class="small" x="172" y="210">4번</text>
<text class="big" x="46" y="240">단 C</text><rect class="selected" x="16" y="252" width="60" height="22" rx="11"/><text class="chip white" x="46" y="263">쓰는 중</text>
<rect class="line dash" x="105" y="233" width="30" height="29" rx="3"/>
<rect class="kf-metal" x="84" y="262" width="172" height="5"/>
<path class="line" d="M260,60 L296,60" marker-end="url(#rc8)"/>
<use href="#kf-rc-cart" x="300" y="36" width="64" height="48"/>
<text class="chip" x="332" y="98">센터가 단째 버려요</text>
<text class="small" x="332" y="118">용산 마지막 안내도</text><text class="small" x="332" y="136">사라져요</text>
<text class="chip" x="326" y="180">옛 강남만 덜어내요</text>
</g>
</svg>
<ol class="steps">
<li>오래된 단은 버리고 남은 단은 덜어내요 (예시)</li>
<li>오래 안 바뀐 키까지 치우고 싶을 때 써요</li>
<li>모든 동네 마지막 안내가 늘 필요하면 함께 쓰지 않아요</li>
</ol>
<p class="more">참고: <a href="https://kafka.apache.org/41/configuration/topic-configs/#cleanup.policy">Kafka 4.1: 정리 정책의 조합</a> · <a href="https://kafka.apache.org/41/design/design/#log-compaction">컴팩션과 보관 한도</a></p>
</section>
</div>

</div>
</div>
