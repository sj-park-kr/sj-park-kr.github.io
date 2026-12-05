---
layout: post
title: "손님이 몰리면 파드를 어떻게 늘릴까? 항구 개수 담당으로 이해하는 쿠버네티스 HPA"
description: "그림으로 보는 쿠버네티스 HPA(HorizontalPodAutoscaler): 손님이 몰릴 때 파드 수를 자동으로 늘리고 줄이는 원리, Metrics Server와 CPU requests 기준, 개수 계산식, 10% 허용 범위와 5분 줄이기 대기, VPA와의 차이, Pending 파드와 spec.replicas 주의점을 동화책처럼 설명합니다."
date: 2026-12-04 21:39:00 +0900
series: kubernetes
episode: 7
summary: "HPA는 항구의 개수 담당이에요. 묶음이 목표보다 바쁘면 계획표의 개수를 늘리고 한가해지면 다시 줄여요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. 이름 대응: i-tower=tower-control, i-clip=clipboard-list, i-bell=concierge-bell, i-slider=sliders-horizontal. -->
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-users" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/></symbol>
<symbol id="i-container" viewBox="0 0 24 24"><path d="M22 7.7c0-.6-.4-1.2-.8-1.5l-6.3-3.9a1.72 1.72 0 0 0-1.7 0l-10.3 6c-.5.2-.9.8-.9 1.4v6.6c0 .5.4 1.2.8 1.5l6.3 3.9a1.72 1.72 0 0 0 1.7 0l10.3-6c.5-.3.9-1 .9-1.5Z"/><path d="M10 21.9V14L2.1 9.1"/><path d="m10 14 11.9-6.9"/><path d="M14 19.8v-8.1"/><path d="M18 17.5V9.4"/></symbol>
<symbol id="i-bell" viewBox="0 0 24 24"><path d="M3 20a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1Z"/><path d="M20 16a8 8 0 1 0-16 0"/><path d="M12 4v4"/><path d="M10 4h4"/></symbol>
<symbol id="i-tower" viewBox="0 0 24 24"><path d="M18.2 12.27 20 6H4l1.8 6.27a1 1 0 0 0 .95.73h10.5a1 1 0 0 0 .96-.73Z"/><path d="M8 13v9"/><path d="M16 22v-9"/><path d="m9 6 1 7"/><path d="m15 6-1 7"/><path d="M12 6V2"/><path d="M13 2h-2"/></symbol>
<symbol id="i-clip" viewBox="0 0 24 24"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></symbol>
<symbol id="i-slider" viewBox="0 0 24 24"><path d="M10 5H3"/><path d="M12 19H3"/><path d="M14 3v4"/><path d="M16 17v4"/><path d="M21 12h-9"/><path d="M21 19h-5"/><path d="M21 5h-7"/><path d="M8 10v4"/><path d="M8 12H3"/></symbol>
<symbol id="i-gauge" viewBox="0 0 24 24"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></symbol>
<symbol id="i-ship" viewBox="0 0 24 24"><path d="M12 10.189V14"/><path d="M12 2v3"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-8.188-3.639a2 2 0 0 0-1.624 0L3 14a11.6 11.6 0 0 0 2.81 7.76"/><path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 손님 수는 계속 바뀌어요</h2>

<section class="slide">
<h3>손님이 몰려도 묶음 수가 그대로면 벅차요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="많은 손님의 주문이 고정 창구를 거쳐 상품 앱 묶음 세 개로 몰린다. 세 묶음 모두 바빠서 답이 늦어진다. 묶음 수는 설명용 예시다.">
<defs><marker id="ha1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<path class="line" d="M90,116 L134,116" marker-end="url(#ha1)"/>
<path class="line" d="M206,102 L296,56" marker-end="url(#ha1)"/>
<path class="line" d="M210,116 L296,116" marker-end="url(#ha1)"/>
<path class="line" d="M206,130 L296,178" marker-end="url(#ha1)"/>
<text class="chip" x="112" y="98">주문</text>
<circle class="box" cx="52" cy="116" r="34"/><use class="ic" href="#i-users" x="30" y="94" width="44" height="44"/>
<text class="big" x="52" y="172">손님 몰림</text>
<circle class="kafka" cx="172" cy="116" r="34"/><use class="ic" href="#i-bell" x="150" y="94" width="44" height="44"/>
<text class="big" x="172" y="172">고정 창구</text>
<circle class="bad blink" cx="324" cy="48" r="24"/><use class="ic" href="#i-container" x="309" y="33" width="30" height="30"/>
<circle class="bad blink" cx="324" cy="116" r="24"/><use class="ic" href="#i-container" x="309" y="101" width="30" height="30"/>
<circle class="bad blink" cx="324" cy="186" r="24"/><use class="ic" href="#i-container" x="309" y="171" width="30" height="30"/>
<text class="alert" x="316" y="232">셋 다 CPU가 바빠요</text>
</svg>
<ol class="steps">
<li>고정 창구(Service)는 주문을 묶음(파드)에 나눠요</li>
<li>손님이 늘면 묶음마다 할 일이 많아져요</li>
<li>그러면 답이 늦거나 실패할 수 있어요 (3개는 예시)</li>
</ol>
<p class="more">고정 창구는 <a href="{{ '/2026/11/24/service/' | relative_url }}">2편 Service</a>에서 봐요</p>
</section>

<section class="slide">
<h3>사람이 고치면 늦게 늘고 늦게 줄어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="같은 시간 흐름의 두 카드. 위 카드는 낮에 손님이 몰린 뒤 개발자가 알아채기까지 묶음 세 개가 바쁘고 그 뒤에야 여섯 개가 된다. 아래 카드는 밤에 손님이 빠진 뒤 개발자가 알아채기까지 묶음 여섯 개가 켜져 있고 그 뒤에야 세 개가 된다. 개수와 시간 길이는 설명용 예시다.">
<rect class="line" x="6" y="6" width="388" height="126" rx="12"/>
<text class="label center" x="200" y="28">낮: 손님이 몰림 (시간 →)</text>
<rect class="bad" x="24" y="52" width="230" height="30" rx="6"/><text class="chip" x="139" y="67">묶음 3개가 계속 바쁨</text>
<rect class="new" x="260" y="52" width="118" height="30" rx="6"/><text class="chip" x="319" y="67">6개로 늘림</text>
<text class="small" x="139" y="104">개발자가 아직 모름</text><text class="small" x="319" y="104">개발자가 고침</text>
<rect class="line" x="6" y="138" width="388" height="126" rx="12"/>
<text class="label center" x="200" y="160">밤: 손님이 빠짐 (시간 →)</text>
<rect class="bad" x="24" y="184" width="230" height="30" rx="6"/><text class="chip" x="139" y="199">묶음 6개가 그대로 켜짐</text>
<rect class="new" x="260" y="184" width="118" height="30" rx="6"/><text class="chip" x="319" y="199">3개로 줄임</text>
<text class="small" x="139" y="236">개발자가 아직 모름</text><text class="small" x="319" y="236">개발자가 고침</text>
</svg>
<ol class="steps">
<li>개발자가 계속 지켜보다가 개수를 고쳐야 해요</li>
<li>필요 없는 묶음도 배(노드) 자리를 차지해요 (예시)</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">담당: 개수 담당이 계획표를 고쳐요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>HPA는 묶음 개수를 대신 고쳐 주는 담당이에요</h3>
<svg class="dg" viewBox="0 0 400 340" role="img" aria-label="개발자가 개수 담당 HPA에게 목표 CPU 50퍼센트와 최소 3개 최대 10개를 적어 준다. 개수 담당은 계획표의 개수를 3에서 6으로 고치고 관제실이 계획표를 읽어 상품 앱 묶음 세 개를 더 만들어 여섯 개가 된다. 숫자는 설명용 예시다.">
<defs><marker id="ha3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="328" rx="12"/>
<path class="line" d="M98,56 L250,56" marker-end="url(#ha3)"/>
<path class="line" d="M300,134 L300,174" marker-end="url(#ha3)"/>
<path class="line" d="M262,208 L130,208" marker-end="url(#ha3)"/>
<path class="line" d="M94,242 L94,272" marker-end="url(#ha3)"/>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M300,134 L300,174"/></circle>
<circle class="box" cx="66" cy="56" r="28"/><use class="ic" href="#i-user" x="49" y="39" width="34" height="34"/>
<text class="chip" x="66" y="100">개발자</text>
<text class="chip" x="174" y="38">목표 CPU 50%</text>
<text class="small" x="174" y="78">최소 3 · 최대 10</text>
<circle class="kafka" cx="300" cy="56" r="34"/><use class="ic" href="#i-slider" x="278" y="34" width="44" height="44"/>
<text class="big" x="300" y="106">개수 담당</text><text class="small" x="300" y="124">HPA</text>
<text class="chip" x="228" y="154">개수 3에서 6</text>
<circle class="box" cx="300" cy="208" r="30"/><use class="ic" href="#i-clip" x="281" y="189" width="38" height="38"/>
<text class="big" x="300" y="256">계획표</text><text class="small" x="300" y="274">Deployment</text>
<circle class="box" cx="94" cy="208" r="30"/><use class="ic" href="#i-tower" x="75" y="189" width="38" height="38"/>
<text class="chip" x="94" y="162">관제실</text>
<text class="chip" x="196" y="192">새 개수를 봄</text>
<text class="small" x="140" y="257">묶음을 만듦</text>
<circle class="box" cx="40" cy="298" r="20"/><use class="ic" href="#i-container" x="27" y="285" width="26" height="26"/><circle class="box" cx="84" cy="298" r="20"/><use class="ic" href="#i-container" x="71" y="285" width="26" height="26"/><circle class="box" cx="128" cy="298" r="20"/><use class="ic" href="#i-container" x="115" y="285" width="26" height="26"/>
<circle class="new" cx="172" cy="298" r="20"/><use class="ic" href="#i-container" x="159" y="285" width="26" height="26"/><circle class="new" cx="216" cy="298" r="20"/><use class="ic" href="#i-container" x="203" y="285" width="26" height="26"/><circle class="new" cx="260" cy="298" r="20"/><use class="ic" href="#i-container" x="247" y="285" width="26" height="26"/>
<text class="chip" x="334" y="310">6개 (예시)</text>
</svg>
<ol class="steps">
<li>HPA(HorizontalPodAutoscaler)는 기본 기능이에요</li>
<li>묶음을 직접 만들지 않고 계획표의 개수를 고쳐요</li>
<li>개수는 개발자가 정한 최소와 최대 안에서 바뀌어요</li>
</ol>
<p class="more">계획표는 <a href="{{ '/2026/11/26/deployment-rolling-update/' | relative_url }}">3편 Deployment</a>에서 봐요 · 참고: <a href="https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/#how-does-a-horizontalpodautoscaler-work">HPA가 동작하는 방식</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 3편의 작업반(ReplicaSet)도 개수를 맞추지 않나요?</summary>
<p>A. 작업반은 적힌 개수만큼 묶음을 유지해요. 개수 담당은 사용량을 보고 적힌 개수 자체를 바꿔요.</p>
</details>
<details class="author-question">
<summary>초보 독자 Q. 목표와 최소·최대는 어디에 적나요?</summary>
<p>A. HorizontalPodAutoscaler라는 설정을 따로 만들어 적어요. 그 안에서 어느 계획표를 조절할지도 가리켜요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>묶음을 늘리는 것과 키우는 것은 달라요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="위 카드의 HPA는 같은 크기의 묶음 수를 두 개에서 네 개로 늘린다. 아래 카드의 VPA는 묶음에 주는 CPU와 메모리 예약량을 크게 바꾼다.">
<defs><marker id="ha4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="136" rx="12"/>
<text class="label center" x="200" y="28">개수를 늘려요: HPA</text>
<circle class="box" cx="48" cy="76" r="22"/><use class="ic" href="#i-container" x="34" y="62" width="28" height="28"/>
<circle class="box" cx="98" cy="76" r="22"/><use class="ic" href="#i-container" x="84" y="62" width="28" height="28"/>
<path class="line" d="M134,76 L180,76" marker-end="url(#ha4)"/>
<circle class="box" cx="212" cy="76" r="22"/><use class="ic" href="#i-container" x="198" y="62" width="28" height="28"/>
<circle class="box" cx="260" cy="76" r="22"/><use class="ic" href="#i-container" x="246" y="62" width="28" height="28"/>
<circle class="new" cx="308" cy="76" r="22"/><use class="ic" href="#i-container" x="294" y="62" width="28" height="28"/>
<circle class="new" cx="356" cy="76" r="22"/><use class="ic" href="#i-container" x="342" y="62" width="28" height="28"/>
<text class="small" x="157" y="60">HPA</text>
<text class="chip" x="200" y="122">같은 묶음이 2개에서 4개로 (예시)</text>
<rect class="line" x="6" y="148" width="388" height="136" rx="12"/>
<text class="label center" x="200" y="170">크기를 키워요: VPA</text>
<circle class="box" cx="76" cy="220" r="22"/><use class="ic" href="#i-container" x="62" y="206" width="28" height="28"/>
<path class="line" d="M134,220 L220,220" marker-end="url(#ha4)"/>
<circle class="new" cx="284" cy="220" r="36"/><use class="ic" href="#i-container" x="262" y="198" width="44" height="44"/>
<text class="chip" x="177" y="202">VPA가 바꿈</text>
<text class="chip" x="200" y="270">묶음에 주는 CPU·메모리를 크게</text>
</svg>
<ol class="steps">
<li>HPA는 같은 묶음을 여러 개 두어 일을 나눠요</li>
<li>VPA(VerticalPodAutoscaler)는 예약량을 고쳐요</li>
<li>VPA는 따로 설치해야 쓸 수 있어요</li>
</ol>
<p class="more">예약량(requests)은 <a href="{{ '/2026/12/04/requests-limits/' | relative_url }}">6편</a>에서 봐요 · 참고: <a href="https://kubernetes.io/docs/concepts/workloads/autoscaling/">워크로드 자동 확장</a></p>
</section>

<section class="slide">
<h3>개수 담당은 계량기에서 사용량을 받아 와요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="계량기 Metrics Server가 배의 갑판장에게서 묶음의 CPU 사용량을 모으고 개수 담당이 계량기에서 사용량을 받아 온다.">
<defs><marker id="ha5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<path class="line" d="M104,90 L164,90" marker-end="url(#ha5)"/>
<path class="line" d="M236,90 L296,90" marker-end="url(#ha5)"/>
<circle class="packet" r="5"><animateMotion dur="2s" repeatCount="indefinite" path="M104,90 L164,90 M236,90 L296,90"/></circle>
<circle class="box" cx="68" cy="90" r="32"/><use class="ic" href="#i-user" x="48" y="70" width="40" height="40"/>
<text class="big" x="68" y="146">갑판장</text><text class="small" x="68" y="168">kubelet</text>
<circle class="box" cx="200" cy="90" r="32"/><use class="ic" href="#i-gauge" x="180" y="70" width="40" height="40"/>
<text class="big" x="200" y="146">계량기</text><text class="small" x="200" y="168">Metrics Server</text>
<circle class="kafka" cx="332" cy="90" r="32"/><use class="ic" href="#i-slider" x="312" y="70" width="40" height="40"/>
<text class="big" x="332" y="146">개수 담당</text><text class="small" x="332" y="168">HPA</text>
<text class="chip" x="134" y="72">사용량</text><text class="chip" x="266" y="72">사용량</text>
<text class="small" x="200" y="196">개수 담당은 15초마다 다시 계산해요 (기본값)</text>
</svg>
<ol class="steps">
<li>계량기(Metrics Server)가 갑판장에게서 사용량을 모아요</li>
<li>계량기는 보통 따로 설치하는 추가 기능이에요</li>
<li>계량기가 없으면 개수 담당이 CPU를 몰라요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/#support-for-metrics-apis">사용량을 받아 오는 API</a></p>
</section>

<section class="slide">
<h3>CPU 퍼센트는 적어 둔 예약량이 기준이에요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="위 카드는 CPU 예약량이 200m인 묶음이 160m를 써서 사용률이 80퍼센트다. 아래 카드는 예약량을 적지 않은 묶음이라 160m를 써도 퍼센트를 계산할 수 없다. 숫자는 설명용 예시다.">
<rect class="line" x="6" y="6" width="388" height="126" rx="12"/>
<text class="label center" x="200" y="28">예약량 200m를 적은 묶음</text>
<rect class="line dash" x="40" y="50" width="320" height="30" rx="6"/>
<rect class="kafka" x="40" y="50" width="256" height="30" rx="6"/><text class="chip" x="168" y="65">160m 사용</text>
<text class="big" x="200" y="110">160 ÷ 200 = 80%</text>
<rect class="line" x="6" y="138" width="388" height="126" rx="12"/>
<text class="label center" x="200" y="160">예약량을 안 적은 묶음</text>
<rect class="box" x="40" y="182" width="256" height="30" rx="6"/><text class="chip" x="168" y="197">160m 사용</text>
<circle class="bad" cx="328" cy="197" r="16"/><text class="big" x="328" y="198">?</text>
<text class="alert" x="200" y="242">나눌 기준이 없어 퍼센트를 몰라요</text>
</svg>
<ol class="steps">
<li>예약량(requests) 200m는 CPU 0.2개예요 (예시)</li>
<li>개수 담당은 묶음들의 평균 퍼센트를 봐요</li>
<li>상자 하나라도 빠지면 CPU로는 개수를 안 바꿔요</li>
</ol>
<p class="more">예약량은 <a href="{{ '/2026/12/04/requests-limits/' | relative_url }}">6편 requests와 limits</a>에서 봐요 · 참고: <a href="https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/#support-for-resource-metrics">CPU 사용률의 기준</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">계산: 목표에 맞는 개수를 구해요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>목표보다 두 배 바쁘면 묶음도 두 배예요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="위 카드는 묶음 세 개의 평균 CPU 사용률이 100퍼센트로 목표 50퍼센트의 두 배다. 아래 카드는 개수 담당이 여섯 개로 늘려 같은 일을 나눠 평균이 50퍼센트가 된다. 일의 양이 그대로라고 가정한 설명용 예시다.">
<rect class="line" x="6" y="6" width="388" height="126" rx="12"/>
<text class="label center" x="200" y="28">지금: 3개가 평균 100%</text>
<circle class="bad" cx="56" cy="78" r="22"/><use class="ic" href="#i-container" x="42" y="64" width="28" height="28"/>
<circle class="bad" cx="113" cy="78" r="22"/><use class="ic" href="#i-container" x="99" y="64" width="28" height="28"/>
<circle class="bad" cx="170" cy="78" r="22"/><use class="ic" href="#i-container" x="156" y="64" width="28" height="28"/>
<text class="alert" x="200" y="118">목표 50%의 두 배</text>
<rect class="line" x="6" y="138" width="388" height="126" rx="12"/>
<text class="label center" x="200" y="160">늘린 뒤: 6개가 평균 50%</text>
<circle class="box" cx="56" cy="210" r="22"/><use class="ic" href="#i-container" x="42" y="196" width="28" height="28"/>
<circle class="box" cx="113" cy="210" r="22"/><use class="ic" href="#i-container" x="99" y="196" width="28" height="28"/>
<circle class="box" cx="170" cy="210" r="22"/><use class="ic" href="#i-container" x="156" y="196" width="28" height="28"/>
<circle class="new" cx="227" cy="210" r="22"/><use class="ic" href="#i-container" x="213" y="196" width="28" height="28"/>
<circle class="new" cx="284" cy="210" r="22"/><use class="ic" href="#i-container" x="270" y="196" width="28" height="28"/>
<circle class="new" cx="341" cy="210" r="22"/><use class="ic" href="#i-container" x="327" y="196" width="28" height="28"/>
<text class="chip" x="200" y="250">3 × 100 ÷ 50 = 6개</text>
</svg>
<ol class="steps">
<li>새 개수는 지금 개수 × (평균 ÷ 목표)예요</li>
<li>4.5처럼 나오면 올려서 5개로 해요 (예시)</li>
<li>일이 그대로면 평균이 목표 근처로 내려가요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/#algorithm-details">개수 계산식</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. CPU 말고 다른 기준으로도 늘릴 수 있나요?</summary>
<p>A. 메모리나 직접 정한 지표도 기준으로 쓸 수 있어요(autoscaling/v2). 여러 기준을 두면 계산한 개수 중 가장 큰 쪽을 골라요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>목표에 가까우면 개수를 그대로 둬요</h3>
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="평균 CPU 사용률 눈금이다. 목표가 50퍼센트일 때 45퍼센트에서 55퍼센트 사이는 그대로 두고 그보다 낮으면 줄이기를 계산하고 높으면 늘리기를 계산한다. 목표 값은 설명용 예시다.">
<rect class="line" x="6" y="6" width="388" height="188" rx="12"/>
<text class="label center" x="200" y="34">목표가 50%라면</text>
<rect class="box" x="24" y="70" width="120" height="40" rx="6"/><text class="chip" x="84" y="90">줄일지 계산</text>
<rect class="new" x="150" y="70" width="100" height="40" rx="6"/><text class="chip" x="200" y="90">그대로</text>
<rect class="kafka" x="256" y="70" width="120" height="40" rx="6"/><text class="chip" x="316" y="90">늘릴지 계산</text>
<text class="chip" x="150" y="136">45%</text><text class="chip" x="250" y="136">55%</text>
<text class="small" x="200" y="172">평균 CPU 사용률</text>
</svg>
<ol class="steps">
<li>목표가 50%면 45~55%는 개수를 안 바꿔요 (예시)</li>
<li>목표의 10% 안쪽 흔들림은 넘어가요 (기본값)</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/#tolerance">허용 범위(tolerance)</a></p>
</section>

<section class="slide">
<h3>늘릴 때는 서두르고 줄일 때는 더 지켜봐요</h3>
<svg class="dg" viewBox="0 0 400 280" role="img" aria-label="위 카드는 개수 담당이 8개가 필요하다고 계산하면 바로 늘리기 시작한다. 아래 카드는 지난 5분 동안의 계산이 8개, 5개, 3개이면 가장 큰 8개를 골라 아직 줄이지 않는다. 숫자는 설명용 예시다.">
<defs><marker id="ha8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="116" rx="12"/>
<text class="label center" x="200" y="28">늘릴 때</text>
<path class="line" d="M156,70 L236,70" marker-end="url(#ha8)"/>
<rect class="box" x="24" y="54" width="130" height="32" rx="6"/><text class="chip" x="89" y="70">계산: 8개 필요</text>
<rect class="new" x="240" y="54" width="136" height="32" rx="6"/><text class="chip" x="308" y="70">바로 늘리기 시작</text>
<text class="small" x="200" y="108">기다리는 시간이 없어요</text>
<rect class="line" x="6" y="128" width="388" height="146" rx="12"/>
<text class="label center" x="200" y="150">줄일 때: 지난 5분의 계산</text>
<rect class="kafka" x="24" y="172" width="110" height="32" rx="6"/><text class="chip" x="79" y="188">5분 전: 8</text>
<rect class="box" x="145" y="172" width="110" height="32" rx="6"/><text class="chip" x="200" y="188">3분 전: 5</text>
<rect class="box" x="266" y="172" width="110" height="32" rx="6"/><text class="chip" x="321" y="188">방금: 3</text>
<text class="small" x="200" y="224">계산한 개수 · 시간 →</text>
<text class="chip" x="200" y="254">지금 켜진 8개를 그대로 둠</text>
</svg>
<ol class="steps">
<li>줄일 때는 지난 5분의 가장 큰 계산값을 따라요</li>
<li>잠깐 한가해졌다고 묶음을 바로 없애지 않아요</li>
<li>늘릴 때 3개는 15초에 7개까지 늘 수 있어요</li>
</ol>
<p class="more">5분과 15초 상한은 기본값이에요 (숫자는 예시) · 참고: <a href="https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/#default-behavior">늘리기와 줄이기의 기본 동작</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="왼쪽 카드의 이럴 때 써요는 손님 수가 오르내리는 앱, 여러 묶음이 일을 나눌 수 있는 앱이다. 오른쪽 카드의 이럴 땐 안 써요는 배마다 하나씩 띄우는 DaemonSet과 늘려도 일이 나뉘지 않는 앱이다.">
<rect class="line" x="6" y="6" width="190" height="248" rx="12"/>
<text class="label center" x="101" y="30">이럴 때 써요</text>
<circle class="new" cx="101" cy="76" r="24"/><use class="ic" href="#i-users" x="86" y="61" width="30" height="30"/>
<text class="chip" x="101" y="118">손님이 오르내림</text>
<circle class="new" cx="101" cy="178" r="24"/><use class="ic" href="#i-container" x="86" y="163" width="30" height="30"/>
<text class="chip" x="101" y="220">일을 나눠 맡음</text>
<rect class="line" x="204" y="6" width="190" height="248" rx="12"/>
<text class="label center" x="299" y="30">이럴 땐 안 써요</text>
<circle class="bad" cx="299" cy="76" r="24"/><use class="ic" href="#i-ship" x="284" y="61" width="30" height="30"/>
<text class="chip" x="299" y="118">배마다 하나씩</text><text class="small" x="299" y="138">DaemonSet</text>
<circle class="bad" cx="299" cy="178" r="24"/><use class="ic" href="#i-container" x="284" y="163" width="30" height="30"/>
<text class="chip" x="299" y="220">하나만 일함</text>
</svg>
<ol class="steps">
<li>배마다 하나씩 띄우는 설정(DaemonSet)은 못 늘려요</li>
<li>한 묶음만 일하고 나머지는 기다리는 앱도 안 맞아요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/#how-does-a-horizontalpodautoscaler-work">HPA가 늘릴 수 있는 대상</a></p>
</section>

<section class="slide">
<h3>HPA는 묶음만 늘리고 배는 늘리지 않아요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="개수 담당이 늘린 새 묶음은 배 두 척의 예약 자리가 모두 꽉 차서 어느 배에도 실리지 못하고 Pending 상태로 기다린다.">
<rect class="line" x="6" y="6" width="388" height="248" rx="12"/>
<path class="line dash" d="M176,92 L140,122"/>
<path class="line dash" d="M224,92 L260,122"/>
<circle class="bad" cx="130" cy="130" r="13"/><text class="big" x="130" y="131">✕</text>
<circle class="bad" cx="270" cy="130" r="13"/><text class="big" x="270" y="131">✕</text>
<circle class="kafka" cx="56" cy="56" r="24"/><use class="ic" href="#i-slider" x="41" y="41" width="30" height="30"/><text class="chip" x="56" y="98">개수 담당</text>
<circle class="new blink" cx="200" cy="62" r="34"/><use class="ic" href="#i-container" x="178" y="40" width="44" height="44"/>
<text class="big" x="306" y="52">새 묶음</text><text class="small" x="306" y="74">Pending</text>
<circle class="box" cx="90" cy="178" r="32"/><use class="ic" href="#i-ship" x="70" y="158" width="40" height="40"/>
<text class="alert" x="90" y="232">배 1 예약 꽉 참</text>
<circle class="box" cx="310" cy="178" r="32"/><use class="ic" href="#i-ship" x="290" y="158" width="40" height="40"/>
<text class="alert" x="310" y="232">배 2 예약 꽉 참</text>
</svg>
<ol class="steps">
<li>개수 담당(HPA)이 늘려도 놓을 자리가 필요해요</li>
<li>자리가 날 때까지 새 묶음은 대기(Pending)해요</li>
<li>배를 자동으로 늘리는 건 다른 도구의 일이에요</li>
</ol>
<p class="more">대기 상태는 <a href="{{ '/2026/12/04/requests-limits/' | relative_url }}">6편</a>에서 봐요 · 참고: <a href="https://kubernetes.io/docs/concepts/cluster-administration/node-autoscaling/">노드 자동 확장(Cluster Autoscaler·Karpenter)</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>계획표를 다시 보내면 개수가 덮여요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="개수 담당이 묶음을 8개로 늘려 둔 상태에서 개발자가 개수 3이 적힌 계획표 파일을 다시 보낸다. 관제실의 계획표 개수가 3이 되어 상품 앱 묶음이 8개에서 3개로 줄어든다. 숫자는 설명용 예시다.">
<defs><marker id="ha12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<path class="line" d="M104,70 L262,70" marker-end="url(#ha12)"/>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M104,70 L262,70"/></circle>
<circle class="box" cx="68" cy="70" r="30"/><use class="ic" href="#i-user" x="49" y="51" width="38" height="38"/>
<text class="big" x="68" y="126">개발자</text>
<text class="chip" x="183" y="50">개수 3인 파일</text>
<circle class="bad" cx="308" cy="70" r="32"/><use class="ic" href="#i-clip" x="288" y="50" width="40" height="40"/>
<text class="big" x="308" y="126">계획표</text><text class="alert" x="308" y="148">개수 8에서 3</text>
<text class="chip" x="200" y="176">보내기 전: 묶음 8개</text>
<circle class="box" cx="53" cy="204" r="17"/><use class="ic" href="#i-container" x="42" y="193" width="22" height="22"/><circle class="box" cx="95" cy="204" r="17"/><use class="ic" href="#i-container" x="84" y="193" width="22" height="22"/><circle class="box" cx="137" cy="204" r="17"/><use class="ic" href="#i-container" x="126" y="193" width="22" height="22"/><circle class="box" cx="179" cy="204" r="17"/><use class="ic" href="#i-container" x="168" y="193" width="22" height="22"/><circle class="box" cx="221" cy="204" r="17"/><use class="ic" href="#i-container" x="210" y="193" width="22" height="22"/><circle class="box" cx="263" cy="204" r="17"/><use class="ic" href="#i-container" x="252" y="193" width="22" height="22"/><circle class="box" cx="305" cy="204" r="17"/><use class="ic" href="#i-container" x="294" y="193" width="22" height="22"/><circle class="box" cx="347" cy="204" r="17"/><use class="ic" href="#i-container" x="336" y="193" width="22" height="22"/>
<text class="chip" x="200" y="240">보낸 뒤: 묶음 3개</text>
<circle class="box" cx="158" cy="268" r="17"/><use class="ic" href="#i-container" x="147" y="257" width="22" height="22"/><circle class="box" cx="200" cy="268" r="17"/><use class="ic" href="#i-container" x="189" y="257" width="22" height="22"/><circle class="box" cx="242" cy="268" r="17"/><use class="ic" href="#i-container" x="231" y="257" width="22" height="22"/>
</svg>
<ol class="steps">
<li>새 버전을 올리며 보낸 개수도 그대로 적용돼요</li>
<li>그래서 개수 항목(spec.replicas)을 빼길 권해요</li>
<li>순서 없이 지우면 한 번 1개로 줄 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/#migrating-deployments-and-statefulsets-to-horizontal-autoscaling">개수 항목을 안전하게 빼는 순서</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 개수 항목은 어떤 순서로 빼나요?</summary>
<p>A. kubectl apply를 쓴다면 먼저 kubectl apply edit-last-applied deployment/이름 명령으로 기록에서 spec.replicas를 지워요. 그다음 파일에서도 지우고 평소처럼 보내요. 서버 쪽 적용(server-side apply)은 순서가 달라 아래 문서를 따라요.</p>
</details>
<details class="author-question">
<summary>초보 독자 Q. 3개로 줄면 개수 담당이 다시 늘리지 않나요?</summary>
<p>A. 다음 계산에서 필요하면 다시 늘려요. 다만 새 묶음이 준비될 때까지는 적은 묶음이 일을 받아요.</p>
</details>
</aside>
</div>
</div>

</div>
