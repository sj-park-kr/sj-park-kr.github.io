---
layout: post
title: "파드가 CPU와 메모리를 다 쓰면? 항구 자리 예약으로 이해하는 쿠버네티스 requests와 limits"
description: "그림으로 보는 쿠버네티스 requests와 limits: 한 앱이 서버 자원을 다 쓰는 문제, 스케줄러가 예약량(requests)으로 노드를 고르는 법, 상한(limits)을 넘을 때 CPU 스로틀링과 메모리 OOMKilled의 차이, 파드가 쫓겨나는 Eviction, 숫자를 정할 때 조심할 점을 동화책처럼 설명합니다."
date: 2026-12-04 21:20:00 +0900
series: kubernetes
episode: 6
summary: "requests는 배에 미리 잡아 두는 예약량이고 limits는 실행 중의 상한이에요. 상한에서 CPU는 늦어지고 메모리는 앱이 꺼질 수 있어요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. 이름 대응: i-tower=tower-control, i-memory=memory-stick, i-clip=clipboard-list. -->
<symbol id="i-ship" viewBox="0 0 24 24"><path d="M12 10.189V14"/><path d="M12 2v3"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-8.188-3.639a2 2 0 0 0-1.624 0L3 14a11.6 11.6 0 0 0 2.81 7.76"/><path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></symbol>
<symbol id="i-container" viewBox="0 0 24 24"><path d="M22 7.7c0-.6-.4-1.2-.8-1.5l-6.3-3.9a1.72 1.72 0 0 0-1.7 0l-10.3 6c-.5.2-.9.8-.9 1.4v6.6c0 .5.4 1.2.8 1.5l6.3 3.9a1.72 1.72 0 0 0 1.7 0l10.3-6c.5-.3.9-1 .9-1.5Z"/><path d="M10 21.9V14L2.1 9.1"/><path d="m10 14 11.9-6.9"/><path d="M14 19.8v-8.1"/><path d="M18 17.5V9.4"/></symbol>
<symbol id="i-tower" viewBox="0 0 24 24"><path d="M18.2 12.27 20 6H4l1.8 6.27a1 1 0 0 0 .95.73h10.5a1 1 0 0 0 .96-.73Z"/><path d="M8 13v9"/><path d="M16 22v-9"/><path d="m9 6 1 7"/><path d="m15 6-1 7"/><path d="M12 6V2"/><path d="M13 2h-2"/></symbol>
<symbol id="i-hourglass" viewBox="0 0 24 24"><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/></symbol>
<symbol id="i-cpu" viewBox="0 0 24 24"><path d="M12 20v2"/><path d="M12 2v2"/><path d="M17 20v2"/><path d="M17 2v2"/><path d="M2 12h2"/><path d="M2 17h2"/><path d="M2 7h2"/><path d="M20 12h2"/><path d="M20 17h2"/><path d="M20 7h2"/><path d="M7 20v2"/><path d="M7 2v2"/><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1"/></symbol>
<symbol id="i-memory" viewBox="0 0 24 24"><path d="M12 12v-2"/><path d="M12 18v-2"/><path d="M16 12v-2"/><path d="M16 18v-2"/><path d="M2 11h1.5"/><path d="M20 18v-2"/><path d="M20.5 11H22"/><path d="M4 18v-2"/><path d="M8 12v-2"/><path d="M8 18v-2"/><rect x="2" y="6" width="20" height="10" rx="2"/></symbol>
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-terminal" viewBox="0 0 24 24"><path d="M12 19h8"/><path d="m4 17 6-6-6-6"/></symbol>
<symbol id="i-clip" viewBox="0 0 24 24"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 한 앱이 배를 다 차지해요</h2>

<section class="slide">
<h3>한 앱이 메모리를 다 쓰면 이웃이 쓸 곳이 없어요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="같은 배의 메모리 막대를 위아래로 비교한다. 위는 처음 상태로 검색 앱, 주문 앱, 결제 앱이 쓰고 남은 곳이 있다. 아래는 검색 앱이 늘어난 뒤로 남은 곳이 없어 주문 앱과 결제 앱이 더 받을 곳이 없다. 크기는 설명용 예시다.">
<rect class="line" x="6" y="6" width="388" height="116" rx="12"/>
<circle class="box" cx="34" cy="28" r="15"/><use class="ic" href="#i-ship" x="24" y="18" width="20" height="20"/>
<text class="label center" x="200" y="28">처음 배의 메모리</text>
<rect class="box" x="24" y="52" width="96" height="36" rx="6"/><text class="chip" x="72" y="70">검색 앱</text>
<rect class="box" x="120" y="52" width="82" height="36" rx="6"/><text class="chip" x="161" y="70">주문 앱</text>
<rect class="box" x="202" y="52" width="82" height="36" rx="6"/><text class="chip" x="243" y="70">결제 앱</text>
<rect class="new" x="284" y="52" width="92" height="36" rx="6"/><text class="chip" x="330" y="70">남은 곳</text>
<text class="small" x="200" y="106">아직 더 쓸 곳이 있어요</text>
<rect class="line" x="6" y="128" width="388" height="116" rx="12"/>
<text class="label center" x="200" y="150">검색 앱이 늘어난 뒤</text>
<rect class="bad blink" x="24" y="170" width="188" height="36" rx="6"/><text class="chip" x="118" y="188">검색 앱</text>
<rect class="box" x="212" y="170" width="82" height="36" rx="6"/><text class="chip" x="253" y="188">주문 앱</text>
<rect class="box" x="294" y="170" width="82" height="36" rx="6"/><text class="chip" x="335" y="188">결제 앱</text>
<text class="alert" x="200" y="226">이웃이 더 받을 곳이 없어요</text>
</svg>
<ol class="steps">
<li>배(노드)의 CPU와 메모리는 정해져 있어요</li>
<li>같은 배의 상자(컨테이너)들이 나눠 써요</li>
<li>막는 장치가 없으면 한 앱이 다 가져가요 (예시)</li>
</ol>
</section>

<section class="slide">
<h3>필요한 양을 안 적은 앱은 0처럼 계산돼요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="CPU와 메모리 양이 적혀 있지 않은 새 묶음이 배정 담당에게 배를 골라 달라고 한다. 배정 담당에게는 필요한 양이 0으로 보여 남은 자리가 적은 배 1과 많은 배 2가 모두 후보가 된다.">
<defs><marker id="rl2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="248" rx="12"/>
<path class="line" d="M84,126 L146,126" marker-end="url(#rl2)"/>
<path class="line dash" d="M214,110 L294,72" marker-end="url(#rl2)"/>
<path class="line dash" d="M214,146 L294,182" marker-end="url(#rl2)"/>
<circle class="new" cx="54" cy="126" r="26"/><use class="ic" href="#i-container" x="38" y="110" width="32" height="32"/>
<text class="chip" x="114" y="108">골라 줘</text>
<text class="chip" x="54" y="170">새 묶음</text><text class="alert" x="54" y="192">양 안 적음</text>
<circle class="kafka" cx="182" cy="126" r="32"/><use class="ic" href="#i-tower" x="162" y="106" width="40" height="40"/>
<text class="big" x="182" y="180">배정 담당</text><text class="chip" x="182" y="204">필요한 양 0?</text>
<text class="chip" x="244" y="74">후보</text><text class="chip" x="244" y="184">후보</text>
<circle class="bad" cx="326" cy="60" r="28"/><use class="ic" href="#i-ship" x="308" y="42" width="36" height="36"/>
<text class="chip" x="326" y="102">배 1</text><text class="alert" x="326" y="122">남은 자리 적음</text>
<circle class="box" cx="326" cy="188" r="28"/><use class="ic" href="#i-ship" x="308" y="170" width="36" height="36"/>
<text class="chip" x="326" y="228">배 2</text><text class="chip" x="326" y="244">남은 자리 많음</text>
</svg>
<ol class="steps">
<li>배정 담당(스케줄러)은 적힌 양으로 따져요</li>
<li>묶음(파드)에 안 적으면 0처럼 보여요</li>
<li>그래서 빽빽한 배에도 올라갈 수 있어요</li>
</ol>
<p class="more">배정 담당은 <a href="{{ '/2026/11/17/why-kubernetes/' | relative_url }}">1편</a>에서 봐요</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">두 숫자: 예약량과 상한을 적어요</h2>

<section class="slide">
<h3>requests는 예약량이고 limits는 상한이에요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="주문 앱 상자의 메모리를 가로 눈금으로 나타낸다. 256Mi 위치에 배를 고를 때 쓰는 requests 예약량이 있고 512Mi 위치에 실행 중에 쓰는 limits 상한이 있다. 값은 설명용 예시다.">
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<circle class="box" cx="48" cy="46" r="24"/><use class="ic" href="#i-container" x="33" y="31" width="30" height="30"/>
<text class="big" x="150" y="46">주문 앱 상자</text>
<text class="small" x="320" y="46">메모리 눈금</text>
<rect class="kafka" x="24" y="92" width="150" height="36" rx="6"/><text class="chip" x="99" y="110">예약</text>
<rect class="box" x="174" y="92" width="130" height="36" rx="6"/><text class="chip" x="239" y="110">더 쓰는 구간</text>
<rect class="bad" x="304" y="92" width="72" height="36" rx="6"/><text class="chip" x="340" y="110">상한 밖</text>
<polygon class="mark" points="174,134 166,150 182,150"/>
<polygon class="mark" points="304,134 296,150 312,150"/>
<text class="big" x="174" y="170">requests</text><text class="small" x="174" y="192">배 고를 때 256Mi</text>
<text class="big" x="304" y="170">limits</text><text class="small" x="304" y="192">실행 중 512Mi</text>
</svg>
<ol class="steps">
<li>배정 담당은 requests만큼 자리를 챙겨요</li>
<li>limits가 있으면 끝없이 늘지 못해요</li>
<li>개발자가 계획표(Deployment)에 적어요 (값은 예시)</li>
</ol>
<p class="more">묶음(파드) 전체에 적는 방식도 있어요 (1.34부터 베타) · 참고: <a href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/#requests-and-limits">requests와 limits</a> · <a href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/#pod-level-resource-specification">묶음(파드) 단위 설정</a></p>
</section>

<section class="slide">
<h3>메모리에 m을 쓰면 아주 작아져요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="왼쪽 CPU 카드는 1이 코어 하나이고 500m이 절반이다. 오른쪽 메모리 카드는 256Mi처럼 적으며 400m이라고 적으면 0.4바이트가 된다.">
<rect class="line" x="6" y="6" width="190" height="218" rx="12"/>
<circle class="box" cx="101" cy="48" r="28"/><use class="ic" href="#i-cpu" x="83" y="30" width="36" height="36"/>
<text class="big" x="101" y="100">CPU</text>
<rect class="kafka" x="26" y="122" width="150" height="30" rx="6"/><text class="chip" x="101" y="137">1 = 코어 1개</text>
<rect class="kafka" x="26" y="164" width="75" height="30" rx="6"/><text class="chip" x="63" y="179">500m</text>
<rect class="line dash" x="101" y="164" width="75" height="30" rx="6"/><text class="small" x="138" y="179">절반</text>
<rect class="line" x="204" y="6" width="190" height="218" rx="12"/>
<circle class="box" cx="299" cy="48" r="28"/><use class="ic" href="#i-memory" x="281" y="30" width="36" height="36"/>
<text class="big" x="299" y="100">메모리</text>
<rect class="kafka" x="224" y="122" width="150" height="30" rx="6"/><text class="chip" x="299" y="137">400Mi</text>
<rect class="bad" x="224" y="164" width="6" height="30" rx="2"/><text class="chip" x="308" y="179">400m은 0.4바이트</text>
</svg>
<ol class="steps">
<li>CPU의 1000m은 코어(가상 코어) 1개예요</li>
<li>메모리의 1Mi는 약 100만 바이트예요</li>
<li>메모리에는 m 말고 Mi나 M을 써요</li>
</ol>
<p class="more">Mi는 1024씩 M은 1000씩 곱한 단위예요 · 참고: <a href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/#meaning-of-cpu">CPU 단위</a> · <a href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/#meaning-of-memory">메모리 단위</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">배정: 예약량으로 배를 골라요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>배정 담당은 지금 사용량보다 예약 합을 봐요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="CPU 4개를 내줄 수 있는 두 배에 CPU 1개를 requests로 적은 새 묶음을 놓는다. 위 배 1은 예약 합이 3.5이고 실제 사용은 1이라서 새 묶음을 더하면 4를 넘어 못 올린다. 아래 배 2는 예약 합이 2이고 실제 사용은 1.5라서 새 묶음을 올린다. 숫자는 설명용 예시다.">
<rect class="line" x="6" y="6" width="388" height="140" rx="12"/>
<text class="label center" x="200" y="26">배 1 · 내줄 CPU 4개</text>
<text class="chip" x="48" y="62">예약 합</text>
<rect class="kafka" x="90" y="50" width="210" height="24" rx="4"/><text class="chip" x="195" y="62">3.5</text>
<rect class="bad" x="300" y="50" width="60" height="24" rx="4"/><text class="chip" x="347" y="62">새 1</text>
<text class="chip" x="48" y="100">실제 사용</text>
<rect class="box" x="90" y="88" width="60" height="24" rx="4"/><text class="chip" x="120" y="100">1</text>
<path class="line dash" d="M330,42 L330,118"/>
<text class="alert" x="150" y="130">새 묶음은 못 올려요</text><text class="chip" x="330" y="130">4개 끝</text>
<rect class="line" x="6" y="154" width="388" height="140" rx="12"/>
<text class="label center" x="200" y="174">배 2 · 내줄 CPU 4개</text>
<text class="chip" x="48" y="210">예약 합</text>
<rect class="kafka" x="90" y="198" width="120" height="24" rx="4"/><text class="chip" x="150" y="210">2</text>
<rect class="new" x="210" y="198" width="60" height="24" rx="4"/><text class="chip" x="240" y="210">새 1</text>
<text class="chip" x="48" y="248">실제 사용</text>
<rect class="box" x="90" y="236" width="90" height="24" rx="4"/><text class="chip" x="135" y="248">1.5</text>
<path class="line dash" d="M330,190 L330,266"/>
<text class="chip" x="150" y="278">새 묶음을 올려요</text><text class="chip" x="330" y="278">4개 끝</text>
</svg>
<ol class="steps">
<li>묶음의 requests는 속 상자들의 값을 더해요</li>
<li>배 1은 덜 바빠도 예약이 넘쳐 못 받아요</li>
<li>메모리 예약량도 같은 방식으로 따져요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/#how-pods-with-resource-requests-are-scheduled">requests로 노드를 고르는 법</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 왜 실제 사용량이 아니라 예약 합을 보나요?</summary>
<p>A. 지금은 한가해도 붐비는 시간에는 사용량이 늘 수 있어요. 예약 합을 지키면 그때 자원이 모자라는 일을 막는 데 도움이 돼요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>들어갈 배가 없으면 묶음은 기다려요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="CPU 2개를 requests로 적은 새 묶음을 배정 담당이 배 1과 배 2에 맞춰 본다. 배 1은 예약하고 남은 CPU가 1개, 배 2는 0.5개라서 둘 다 못 받고 새 묶음은 Pending 상태로 기다린다. 숫자는 설명용 예시다.">
<defs><marker id="rl4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<path class="line" d="M82,120 L146,120" marker-end="url(#rl4)"/>
<path class="line dash" d="M214,104 L296,62" marker-end="url(#rl4)"/>
<path class="line dash" d="M214,136 L296,178" marker-end="url(#rl4)"/>
<circle class="new blink" cx="52" cy="120" r="26"/><use class="ic" href="#i-hourglass" x="36" y="104" width="32" height="32"/>
<text class="chip" x="114" y="102">골라 줘</text>
<text class="chip" x="52" y="164">새 묶음</text><text class="chip" x="52" y="186">CPU 2개</text>
<text class="chip" x="232" y="54">맞춰 봄</text><text class="chip" x="252" y="188">맞춰 봄</text>
<circle class="kafka" cx="184" cy="120" r="30"/><use class="ic" href="#i-tower" x="165" y="101" width="38" height="38"/>
<text class="big" x="184" y="172">배정 담당</text>
<circle class="bad" cx="255" cy="83" r="12"/><text class="big" x="255" y="84">✕</text>
<circle class="bad" cx="255" cy="157" r="12"/><text class="big" x="255" y="158">✕</text>
<circle class="box" cx="326" cy="48" r="28"/><use class="ic" href="#i-ship" x="308" y="30" width="36" height="36"/>
<text class="chip" x="326" y="90">배 1</text><text class="chip" x="326" y="108">더 예약할 CPU 1</text>
<circle class="box" cx="326" cy="188" r="28"/><use class="ic" href="#i-ship" x="308" y="170" width="36" height="36"/>
<text class="chip" x="326" y="230">배 2</text><text class="chip" x="326" y="248">더 예약할 CPU 0.5</text>
<text class="alert" x="140" y="232">받을 배가 없어요</text>
</svg>
<ol class="steps">
<li>묶음은 대기 상태(Pending)로 남아요</li>
<li>못 찾은 이유가 남아요 (FailedScheduling)</li>
<li>자리가 나거나 배가 늘면 올라가요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/#my-pods-are-pending-with-event-message-failedscheduling">Pending과 FailedScheduling</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">실행: 선을 넘으면 일이 달라져요</h2>

<section class="slide">
<h3>배에 여유가 있으면 상자는 예약보다 더 써요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="시간에 따른 상자의 CPU 또는 메모리 사용량 그림. 사용량은 requests 선 아래에서 시작해 배에 남는 것이 있어 requests 선을 넘고 limits 선 아래에서 쓴다. 모양은 설명용 예시다.">
<rect class="line" x="6" y="6" width="388" height="228" rx="12"/>
<path class="line dash" d="M96,66 L378,66"/>
<path class="line dash" d="M96,144 L378,144"/>
<text class="chip" x="52" y="66">limits</text><text class="chip" x="52" y="144">requests</text>
<path class="line" d="M96,190 L150,172 L206,112 L260,92 L320,104 L378,94"/>
<circle class="packet" r="5"><animateMotion dur="3s" repeatCount="indefinite" path="M96,190 L150,172 L206,112 L260,92 L320,104 L378,94"/></circle>
<text class="chip" x="290" y="118">예약보다 더 써요</text>
<text class="small" x="130" y="214">상자의 사용량</text><text class="small" x="340" y="214">시간 →</text>
</svg>
<ol class="steps">
<li>requests는 쓸 수 있는 최대량이 아니에요</li>
<li>배에 남는 CPU와 메모리는 더 가져다 써요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/#requests-and-limits">예약량보다 더 쓰는 조건</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>CPU는 늦어지고 메모리는 앱이 꺼질 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="위 카드는 CPU가 limits에 닿은 경우로 배의 리눅스가 상자를 일하고 쉬기를 되풀이하게 하며 상자는 계속 켜져 있다. 아래 카드는 메모리가 limits를 넘은 경우로 리눅스가 앱을 강제로 끌 수 있고 갑판장이 다시 켠다. 시간 길이는 설명용 예시다.">
<defs><marker id="rl6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="134" rx="12"/>
<text class="label center" x="200" y="24">CPU가 limits에 닿으면</text>
<circle class="box" cx="44" cy="72" r="20"/><use class="ic" href="#i-terminal" x="31" y="59" width="26" height="26"/>
<text class="chip" x="44" y="112">리눅스</text>
<path class="line" d="M66,72 L94,72" marker-end="url(#rl6)"/><text class="chip" x="76" y="46">제한</text><text class="chip" x="236" y="46">상자가 일하는 시간</text>
<rect class="kafka" x="96" y="57" width="68" height="30" rx="6"/><text class="chip" x="130" y="72">일해요</text>
<rect class="line dash" x="168" y="57" width="70" height="30" rx="6"/><text class="chip" x="203" y="72">쉬어요</text>
<rect class="kafka" x="242" y="57" width="68" height="30" rx="6"/><text class="chip" x="276" y="72">일해요</text>
<rect class="line dash" x="314" y="57" width="66" height="30" rx="6"/><text class="chip" x="347" y="72">쉬어요</text>
<text class="small" x="236" y="116">상자는 켜진 채 늦어져요</text>
<rect class="line" x="6" y="148" width="388" height="166" rx="12"/>
<text class="label center" x="200" y="167">메모리가 limits를 넘으면</text>
<circle class="box" cx="44" cy="212" r="20"/><use class="ic" href="#i-terminal" x="31" y="199" width="26" height="26"/>
<text class="chip" x="44" y="252">리눅스</text>
<path class="line" d="M66,212 L94,212" marker-end="url(#rl6)"/><text class="chip" x="72" y="188">앱을 끔</text><text class="chip" x="190" y="188">상자의 메모리</text>
<rect class="kafka" x="96" y="197" width="96" height="30" rx="6"/><text class="chip" x="144" y="212">늘어요</text>
<rect class="bad blink" x="196" y="197" width="88" height="30" rx="6"/><text class="chip" x="240" y="212">강제 종료</text>
<rect class="new" x="288" y="197" width="92" height="30" rx="6"/><text class="chip" x="334" y="212">다시 켜짐</text>
<circle class="box" cx="334" cy="276" r="18"/><use class="ic" href="#i-user" x="322" y="264" width="24" height="24"/>
<path class="line" d="M334,256 L334,230" marker-end="url(#rl6)"/><text class="chip" x="362" y="244">켜요</text>
<text class="chip" x="282" y="276">갑판장</text>
</svg>
<ol class="steps">
<li>CPU는 배의 운영체제(리눅스)가 잠깐씩 쉬게 해요</li>
<li>메모리 부족으로 꺼지면 OOMKilled로 남아요</li>
<li>계획표로 띄운 앱은 갑판장(kubelet)이 다시 켜요</li>
</ol>
<p class="more">메모리는 리눅스가 부족을 알아챌 때 꺼져서 바로가 아닐 수 있어요 · 자꾸 꺼지면 켜기 전 대기가 길어져요 (<a href="{{ '/2026/12/03/health-probes/' | relative_url }}">5편</a>) · 참고: <a href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/#requests-and-limits">CPU와 메모리 상한의 적용</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 왜 CPU는 늦추기만 하고 메모리는 끄나요?</summary>
<p>A. CPU는 일하는 시간을 나눠 쓰는 것이라 잠깐 쉬게 하면 덜 쓰게 돼요. 메모리는 이미 내용을 담고 있어서 잠깐 쉬게 해도 차지한 곳이 비지 않아요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>상자만 꺼지는 일과 묶음이 쫓겨나는 일은 달라요</h3>
<svg class="dg" viewBox="0 0 400 340" role="img" aria-label="위 카드는 상자가 자기 메모리 limits를 넘어 꺼지고 갑판장이 같은 묶음 테두리 안에서 상자를 다시 켠다. 아래 카드는 배의 메모리가 모자라 갑판장이 묶음을 통째로 끄고, 계획표에 따라 새 묶음이 따로 만들어진다.">
<defs><marker id="rl7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="158" rx="12"/>
<text class="label center" x="200" y="28">상자가 자기 limits를 넘으면</text>
<circle class="box" cx="44" cy="92" r="20"/><use class="ic" href="#i-user" x="31" y="79" width="26" height="26"/>
<text class="chip" x="44" y="130">갑판장</text>
<path class="line" d="M66,92 L98,92" marker-end="url(#rl7)"/>
<rect class="line dash" x="100" y="48" width="280" height="86" rx="10"/>
<circle class="bad" cx="148" cy="80" r="20"/><use class="ic" href="#i-container" x="135" y="67" width="26" height="26"/>
<text class="chip" x="148" y="118">꺼진 상자</text>
<path class="line" d="M172,80 L308,80" marker-end="url(#rl7)"/><text class="chip" x="240" y="64">다시 켜요</text>
<circle class="new" cx="332" cy="80" r="20"/><use class="ic" href="#i-container" x="319" y="67" width="26" height="26"/>
<text class="chip" x="332" y="118">새 상자</text>
<text class="small" x="240" y="150">묶음은 그대로예요</text>
<rect class="line" x="6" y="172" width="388" height="162" rx="12"/>
<text class="label center" x="200" y="194">배의 메모리가 모자라면</text>
<circle class="box" cx="44" cy="248" r="20"/><use class="ic" href="#i-user" x="31" y="235" width="26" height="26"/>
<text class="chip" x="44" y="286">갑판장</text>
<path class="line" d="M66,248 L118,248" marker-end="url(#rl7)"/><text class="chip" x="92" y="230">꺼요</text>
<rect class="bad blink" x="120" y="214" width="76" height="70" rx="10"/>
<circle class="box" cx="158" cy="249" r="20"/><use class="ic" href="#i-container" x="145" y="236" width="26" height="26"/>
<text class="chip" x="158" y="302">끈 묶음</text>
<circle class="box" cx="218" cy="249" r="15"/><use class="ic" href="#i-clip" x="208" y="239" width="20" height="20"/>
<text class="chip" x="218" y="286">계획표</text>
<path class="line" d="M235,249 L296,249" marker-end="url(#rl7)"/><text class="chip" x="265" y="228">새로 만듦</text>
<rect class="line dash" x="298" y="214" width="80" height="70" rx="10"/>
<circle class="new" cx="338" cy="249" r="20"/><use class="ic" href="#i-container" x="325" y="236" width="26" height="26"/>
<text class="chip" x="338" y="302">새 묶음</text>
</svg>
<ol class="steps">
<li>갑판장은 메모리를 되찾으려 묶음을 꺼요</li>
<li>이렇게 쫓아내는 일을 Eviction이라고 해요</li>
<li>계획표로 띄운 묶음은 새것이 만들어져요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/">노드 압박에 의한 Eviction</a></p>
</section>

<section class="slide">
<h3>갑판장은 예약을 넘긴 묶음부터 쫓아내요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="배의 메모리가 모자랄 때 requests가 같은 세 묶음을 비교한다. 검색 묶음과 주문 묶음은 사용량이 requests 선을 넘어 후보이고 그중 중요도가 낮은 검색 묶음이 첫 번째, 중요도가 높은 주문 묶음이 두 번째다. 선 아래인 결제 묶음은 뒤로 밀린다. 크기와 중요도는 설명용 예시다.">
<rect class="line" x="6" y="6" width="388" height="248" rx="12"/>
<text class="label center" x="200" y="26">배의 메모리가 모자랄 때</text>
<rect class="bad blink" x="44" y="92" width="52" height="92" rx="4"/>
<rect class="bad" x="142" y="70" width="52" height="114" rx="4"/>
<rect class="box" x="240" y="140" width="52" height="44" rx="4"/>
<path class="line dash" d="M24,116 L308,116"/>
<text class="chip" x="350" y="116">requests</text><text class="small" x="350" y="138">셋 다 같음</text>
<text class="alert" x="70" y="72">① 먼저</text><text class="alert" x="168" y="52">② 다음</text><text class="chip" x="266" y="100">나중</text>
<text class="chip" x="70" y="204">검색 묶음</text><text class="chip" x="168" y="204">주문 묶음</text><text class="chip" x="266" y="204">결제 묶음</text>
<text class="small" x="70" y="230">중요도 낮음</text><text class="small" x="168" y="230">중요도 높음</text>
</svg>
<ol class="steps">
<li>requests를 넘기면 limits 안이어도 후보예요</li>
<li>후보 중에는 중요도(Priority)가 낮은 쪽이 먼저예요</li>
</ol>
<p class="more">중요도는 묶음마다 정해 둘 수 있고 같으면 많이 넘긴 쪽이 먼저예요 · 참고: <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/#pod-selection-for-kubelet-eviction">쫓아낼 묶음을 고르는 순서</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 숫자를 적을 때 무엇을 조심해요?</h2>

<section class="slide">
<h3>limits만 적으면 requests도 같은 값이 돼요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="왼쪽 카드는 limits 512Mi만 적어 requests도 512Mi로 복사된다. 오른쪽 카드는 requests와 limits를 모두 적지 않아 예약도 상한도 없고 배의 메모리가 모자라면 쫓겨날 후보가 되기 쉽다. 따로 정한 기본값이 없는 경우이며 값은 설명용 예시다.">
<defs><marker id="rl9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="190" height="218" rx="12"/>
<text class="label center" x="101" y="28">limits만 적음</text>
<rect class="kafka" x="26" y="52" width="150" height="34" rx="8"/><text class="chip" x="101" y="69">limits 512Mi</text>
<path class="line" d="M60,92 L60,140" marker-end="url(#rl9)"/>
<text class="small" x="122" y="116">같은 값 복사</text>
<rect class="new" x="26" y="146" width="150" height="34" rx="8"/><text class="chip" x="101" y="163">requests 512Mi</text>
<text class="chip" x="101" y="204">512Mi를 예약해요</text>
<rect class="line" x="204" y="6" width="190" height="218" rx="12"/>
<text class="label center" x="299" y="28">둘 다 안 적음</text>
<rect class="line dash" x="224" y="52" width="150" height="34" rx="8"/><text class="chip" x="299" y="69">limits 없음</text>
<rect class="line dash" x="224" y="146" width="150" height="34" rx="8"/><text class="chip" x="299" y="163">requests 없음</text>
<text class="alert" x="299" y="204">쫓겨날 후보가 되기 쉬움</text>
</svg>
<ol class="steps">
<li>따로 정해 둔 기본값이 없을 때예요 (값은 예시)</li>
<li>둘 다 없으면 예약이 0이라 조금만 써도 넘겨요</li>
</ol>
<p class="more">관리자는 구역(네임스페이스)마다 기본값을 정할 수 있어요 · 참고: <a href="https://kubernetes.io/docs/concepts/policy/limit-range/">LimitRange</a></p>
</section>

<section class="slide">
<h3>requests는 너무 커도 너무 작아도 손해예요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="메모리 크기가 같은 배에서 두 경우를 비교한다. 위 카드는 requests를 크게 적어 두 묶음의 예약만으로 배가 꽉 차지만 실제 사용은 적다. 아래 카드는 requests를 작게 적어 네 묶음이 예약상 여유 있게 올라가지만 실제 사용은 배의 크기를 넘으려 한다. 크기는 설명용 예시다.">
<rect class="line" x="6" y="6" width="388" height="140" rx="12"/>
<text class="label center" x="200" y="26">requests를 크게 적으면</text>
<text class="chip" x="48" y="62">예약</text>
<rect class="kafka" x="90" y="50" width="120" height="24" rx="4"/><text class="chip" x="150" y="62">A</text>
<rect class="kafka" x="210" y="50" width="120" height="24" rx="4"/><text class="chip" x="270" y="62">B</text>
<text class="chip" x="48" y="100">쓰려는 양</text>
<rect class="box" x="90" y="88" width="40" height="24" rx="4"/><text class="chip" x="110" y="100">A</text>
<rect class="box" x="130" y="88" width="40" height="24" rx="4"/><text class="chip" x="150" y="100">B</text>
<path class="line dash" d="M330,42 L330,118"/>
<text class="alert" x="150" y="130">남아도 더 못 받아요</text><text class="small" x="330" y="130">배 크기</text>
<rect class="line" x="6" y="154" width="388" height="140" rx="12"/>
<text class="label center" x="200" y="174">requests를 작게 적으면</text>
<text class="chip" x="48" y="210">예약</text>
<rect class="kafka" x="90" y="198" width="30" height="24" rx="4"/><text class="chip" x="105" y="210">A</text>
<rect class="kafka" x="120" y="198" width="30" height="24" rx="4"/><text class="chip" x="135" y="210">B</text>
<rect class="kafka" x="150" y="198" width="30" height="24" rx="4"/><text class="chip" x="165" y="210">C</text>
<rect class="kafka" x="180" y="198" width="30" height="24" rx="4"/><text class="chip" x="195" y="210">D</text>
<text class="chip" x="48" y="248">쓰려는 양</text>
<rect class="box" x="90" y="236" width="70" height="24" rx="4"/><text class="chip" x="125" y="248">A</text>
<rect class="box" x="160" y="236" width="70" height="24" rx="4"/><text class="chip" x="195" y="248">B</text>
<rect class="box" x="230" y="236" width="70" height="24" rx="4"/><text class="chip" x="265" y="248">C</text>
<rect class="bad blink" x="300" y="236" width="70" height="24" rx="4"/><text class="chip" x="352" y="248">D</text>
<path class="line dash" d="M330,190 L330,266"/>
<text class="alert" x="150" y="278">메모리가 모자라요</text><text class="small" x="330" y="278">배 크기</text>
</svg>
<ol class="steps">
<li>크게 적으면 안 쓰는 몫까지 예약돼요</li>
<li>작게 적으면 많이 올라가 쫓겨날 수 있어요</li>
<li>실제 사용량을 재 보며 고쳐요 (크기는 예시)</li>
</ol>
<p class="more">묶음 수를 자동으로 바꾸는 법은 <a href="{{ '/2026/12/04/horizontal-pod-autoscaler/' | relative_url }}">7편</a>에서 봐요 · 참고: <a href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/#monitoring-compute-memory-resource-usage">자원 사용량 살펴보기</a></p>
</section>
</div>

</div>
