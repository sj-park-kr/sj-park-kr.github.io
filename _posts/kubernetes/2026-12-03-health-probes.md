---
layout: post
title: "앱이 살아 있는지 어떻게 알까? 항구 갑판장 점검으로 이해하는 쿠버네티스 probe"
description: "그림으로 보는 쿠버네티스 probe: 컨테이너가 켜져 있어도 앱이 일하지 못하는 문제, kubelet의 건강 확인 방법(httpGet·tcpSocket·exec·grpc), liveness·readiness·startup probe가 실패할 때의 차이, 기본값, DB 확인을 liveness에 넣으면 안 되는 이유, CrashLoopBackOff와 조심할 점을 동화책처럼 설명합니다."
date: 2026-12-03 23:15:00 +0900
series: kubernetes
episode: 5
summary: "probe는 항구 갑판장이 앱을 두드려 보는 점검이에요. 살아 있지 않으면 상자를 다시 켜고 준비가 안 됐으면 창구 명단에서 빼요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. 이름 대응: i-tower=tower-control, i-bell=concierge-bell, i-refresh=refresh-cw, i-db=database, i-snow=snowflake, i-steth=stethoscope. -->
<symbol id="i-tower" viewBox="0 0 24 24"><path d="M18.2 12.27 20 6H4l1.8 6.27a1 1 0 0 0 .95.73h10.5a1 1 0 0 0 .96-.73Z"/><path d="M8 13v9"/><path d="M16 22v-9"/><path d="m9 6 1 7"/><path d="m15 6-1 7"/><path d="M12 6V2"/><path d="M13 2h-2"/></symbol>
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-container" viewBox="0 0 24 24"><path d="M22 7.7c0-.6-.4-1.2-.8-1.5l-6.3-3.9a1.72 1.72 0 0 0-1.7 0l-10.3 6c-.5.2-.9.8-.9 1.4v6.6c0 .5.4 1.2.8 1.5l6.3 3.9a1.72 1.72 0 0 0 1.7 0l10.3-6c.5-.3.9-1 .9-1.5Z"/><path d="M10 21.9V14L2.1 9.1"/><path d="m10 14 11.9-6.9"/><path d="M14 19.8v-8.1"/><path d="M18 17.5V9.4"/></symbol>
<symbol id="i-bell" viewBox="0 0 24 24"><path d="M3 20a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1Z"/><path d="M20 16a8 8 0 1 0-16 0"/><path d="M12 4v4"/><path d="M10 4h4"/></symbol>
<symbol id="i-hourglass" viewBox="0 0 24 24"><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/></symbol>
<symbol id="i-refresh" viewBox="0 0 24 24"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></symbol>
<symbol id="i-db" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/></symbol>
<symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></symbol>
<symbol id="i-plug" viewBox="0 0 24 24"><path d="M12 22v-5"/><path d="M15 8V2"/><path d="M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z"/><path d="M9 8V2"/></symbol>
<symbol id="i-terminal" viewBox="0 0 24 24"><path d="M12 19h8"/><path d="m4 17 6-6-6-6"/></symbol>
<symbol id="i-radio" viewBox="0 0 24 24"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"/><path d="M19.075 4.933a10 10 0 0 1 0 14.134"/><path d="M4.925 19.067a10 10 0 0 1 0-14.134"/><path d="M7.753 16.239a6 6 0 0 1 0-8.478"/><circle cx="12" cy="12" r="2"/></symbol>
<symbol id="i-snow" viewBox="0 0 24 24"><path d="m10 20-1.25-2.5L6 18"/><path d="M10 4 8.75 6.5 6 6"/><path d="m14 20 1.25-2.5L18 18"/><path d="m14 4 1.25 2.5L18 6"/><path d="m17 21-3-6h-4"/><path d="m17 3-3 6 1.5 3"/><path d="M2 12h6.5L10 9"/><path d="m20 10-1.5 2 1.5 2"/><path d="M22 12h-6.5L14 15"/><path d="m4 10 1.5 2L4 14"/><path d="m7 21 3-6-1.5-3"/><path d="m7 3 3 6h4"/></symbol>
<symbol id="i-steth" viewBox="0 0 24 24"><path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 켜져 있다고 일하는 건 아니에요</h2>

<section class="slide">
<h3>상자가 켜져 있어도 앱은 멈출 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="주문 앱이 상품 앱 상자에 주문을 보내지만 상품 앱은 안에서 멈춰 버려 답이 없다. 갑판장은 상자가 켜져 있는 것만 보고 있다.">
<defs><marker id="hp1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<path class="line" d="M90,80 L188,80" marker-end="url(#hp1)"/>
<path class="line dash" d="M310,174 L258,112" marker-end="url(#hp1)"/>
<circle class="box" cx="60" cy="80" r="26"/><use class="ic" href="#i-container" x="44" y="64" width="32" height="32"/>
<text class="big" x="60" y="130">주문 앱</text>
<text class="chip" x="138" y="62">주문</text>
<text class="alert" x="138" y="102">답이 없어요</text>
<circle class="bad" cx="230" cy="80" r="36"/><use class="ic" href="#i-container" x="208" y="58" width="44" height="44"/>
<circle class="box blink" cx="264" cy="50" r="16"/><use class="ic" href="#i-snow" x="253" y="39" width="22" height="22"/>
<text class="big" x="200" y="136">상품 앱 상자</text>
<text class="alert" x="200" y="158">앱이 멈춰 버림</text>
<circle class="box" cx="330" cy="196" r="26"/><use class="ic" href="#i-user" x="314" y="180" width="32" height="32"/>
<text class="big" x="258" y="196">갑판장</text>
<text class="small" x="258" y="218">kubelet</text>
<text class="chip" x="310" y="136">지켜봄</text>
</svg>
<ol class="steps">
<li>갑판장(kubelet)은 상자가 꺼지면 알아채요</li>
<li>앱이 멈춰 버려도 상자는 켜진 채일 수 있어요</li>
<li>갑판장이 앱을 확인하지 않으면 주문이 계속 실패해요</li>
</ol>
<p class="more">갑판장은 <a href="{{ '/2026/11/17/why-kubernetes/' | relative_url }}">1편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>방금 켠 앱은 아직 주문을 못 받을 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 210" role="img" aria-label="고정 창구가 방금 켠 상품 앱 묶음에 주문을 보낸다. 상자는 켜졌지만 앱은 데이터를 읽는 중이라 주문이 실패한다.">
<defs><marker id="hp2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="198" rx="12"/>
<path class="line" d="M108,90 L270,90" marker-end="url(#hp2)"/>
<circle class="kafka" cx="70" cy="90" r="34"/><use class="ic" href="#i-bell" x="48" y="68" width="44" height="44"/>
<text class="big" x="70" y="148">고정 창구</text><text class="small" x="70" y="170">Service</text>
<text class="chip" x="146" y="72">주문</text>
<circle class="bad" cx="190" cy="90" r="14"/><text class="big" x="190" y="91">✕</text>
<text class="alert" x="190" y="124">실패해요</text>
<circle class="new" cx="310" cy="90" r="36"/><use class="ic" href="#i-container" x="288" y="68" width="44" height="44"/>
<circle class="box" cx="344" cy="60" r="16"/><use class="ic" href="#i-hourglass" x="334" y="50" width="20" height="20"/>
<text class="big" x="310" y="148">방금 켠 묶음</text><text class="small" x="310" y="170">데이터를 읽는 중</text>
</svg>
<ol class="steps">
<li>묶음(파드) 속 상자(컨테이너)는 켜졌어요</li>
<li>그 안의 앱은 아직 준비 중일 수 있어요</li>
<li>준비 확인이 없으면 창구(Service)는 바로 보내요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/workloads/pods/probes/#probe-results">확인이 없을 때의 결과</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">확인: 갑판장이 앱을 두드려요</h2>

<section class="slide">
<h3>건강 확인은 갑판장이 앱을 두드려 보는 일이에요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="갑판장이 상품 앱에게 괜찮은지 묻고 앱이 답한다. 갑판장은 이 일을 정해진 간격마다 되풀이한다.">
<defs><marker id="hp3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="218" rx="12"/>
<path class="line" d="M118,76 L270,76" marker-end="url(#hp3)"/>
<path class="line" d="M270,116 L118,116" marker-end="url(#hp3)"/>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M118,76 L270,76 M270,116 L118,116"/></circle>
<circle class="box" cx="76" cy="96" r="36"/><use class="ic" href="#i-user" x="54" y="74" width="44" height="44"/>
<text class="big" x="76" y="156">갑판장</text><text class="small" x="76" y="176">kubelet</text>
<circle class="kafka" cx="312" cy="96" r="36"/><use class="ic" href="#i-container" x="290" y="74" width="44" height="44"/>
<text class="big" x="312" y="156">상품 앱</text>
<text class="chip" x="194" y="58">괜찮아?</text>
<text class="chip" x="194" y="134">괜찮아</text>
<text class="small" x="200" y="206">정해진 간격마다 되풀이해요</text>
</svg>
<ol class="steps">
<li>갑판장이 하는 건강 확인을 probe라고 불러요</li>
<li>기본으로 10초마다 확인해요 (periodSeconds)</li>
<li>기본으로 1초 안에 답이 없으면 실패예요 (timeoutSeconds)</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/workloads/pods/probes/#configure-probes">확인 설정과 기본값</a></p>
</section>

<section class="slide">
<h3>두드리는 방법은 네 가지 중에 골라요</h3>
<svg class="dg" viewBox="0 0 400 294" role="img" aria-label="확인 방법 네 가지. 웹 요청 httpGet은 상태 코드가 200 이상 400 미만이면 성공이고, 포트 연결 tcpSocket은 포트가 열리면 성공이고, 명령 실행 exec은 종료 코드가 0이면 성공이고, gRPC 확인 grpc는 답이 SERVING이면 성공이다.">
<rect class="line" x="6" y="6" width="190" height="138" rx="12"/>
<circle class="box" cx="101" cy="40" r="22"/><use class="ic" href="#i-globe" x="87" y="26" width="28" height="28"/>
<text class="big" x="101" y="84">웹 요청</text><text class="small" x="101" y="104">httpGet</text><text class="chip" x="101" y="128">응답 번호 200~399</text>
<rect class="line" x="204" y="6" width="190" height="138" rx="12"/>
<circle class="box" cx="299" cy="40" r="22"/><use class="ic" href="#i-plug" x="285" y="26" width="28" height="28"/>
<text class="big" x="299" y="84">포트 연결</text><text class="small" x="299" y="104">tcpSocket</text><text class="chip" x="299" y="128">포트가 열리면 성공</text>
<rect class="line" x="6" y="150" width="190" height="138" rx="12"/>
<circle class="box" cx="101" cy="184" r="22"/><use class="ic" href="#i-terminal" x="87" y="170" width="28" height="28"/>
<text class="big" x="101" y="228">명령 실행</text><text class="small" x="101" y="248">exec</text><text class="chip" x="101" y="272">종료 코드 0이면 성공</text>
<rect class="line" x="204" y="150" width="190" height="138" rx="12"/>
<circle class="box" cx="299" cy="184" r="22"/><use class="ic" href="#i-radio" x="285" y="170" width="28" height="28"/>
<text class="big" x="299" y="228">gRPC 확인</text><text class="small" x="299" y="248">grpc</text><text class="chip" x="299" y="272">SERVING 답이면 성공</text>
</svg>
<ol class="steps">
<li>개발자가 계획표에 방법 하나를 골라 적어요</li>
<li>gRPC 확인은 쿠버네티스 1.27부터 정식이에요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/workloads/pods/probes/#check-mechanisms">확인 방법 네 가지</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">결과: 확인마다 실패 뒤가 달라요</h2>

<section class="slide">
<h3>살아 있나 확인에 실패하면 상자를 다시 켜요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="갑판장의 살아 있나 확인이 세 번 연속 실패한다. 갑판장은 같은 묶음 안에서 멈춘 상자를 끄고 새 상자를 켠다.">
<defs><marker id="hp5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="248" rx="12"/>
<circle class="bad" cx="120" cy="44" r="16"/><text class="big" x="120" y="45">✕</text>
<circle class="bad" cx="200" cy="44" r="16"/><text class="big" x="200" y="45">✕</text>
<circle class="bad" cx="280" cy="44" r="16"/><text class="big" x="280" y="45">✕</text>
<text class="chip" x="120" y="78">실패 1</text><text class="chip" x="200" y="78">실패 2</text><text class="chip" x="280" y="78">실패 3</text>
<rect class="line dash" x="96" y="98" width="288" height="144" rx="12"/>
<text class="label center" x="240" y="118">같은 묶음(파드)</text>
<path class="line" d="M72,162 L110,162" marker-end="url(#hp5)"/>
<path class="line" d="M182,162 L292,162" marker-end="url(#hp5)"/>
<circle class="box" cx="46" cy="162" r="24"/><use class="ic" href="#i-user" x="31" y="147" width="30" height="30"/>
<text class="chip" x="46" y="204">갑판장</text><text class="small" x="62" y="132">끄고 켬</text>
<circle class="bad" cx="146" cy="162" r="30"/><use class="ic" href="#i-container" x="128" y="144" width="36" height="36"/>
<circle class="new" cx="330" cy="162" r="30"/><use class="ic" href="#i-container" x="312" y="144" width="36" height="36"/>
<circle class="box" cx="238" cy="162" r="15"/><use class="ic" href="#i-refresh" x="228" y="152" width="20" height="20"/>
<text class="chip" x="146" y="214">멈춘 상자</text><text class="chip" x="330" y="214">새 상자</text>
<text class="small" x="238" y="192">새로 켬</text>
</svg>
<ol class="steps">
<li>살아 있나 확인(liveness)이 3번 연속 실패해요 (기본값)</li>
<li>갑판장은 묶음은 두고 그 상자만 다시 켜요</li>
<li>다시 켤 때는 새 상자를 띄워요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/workloads/pods/probes/#liveness-probe">liveness probe</a></p>
</section>

<section class="slide">
<h3>준비 확인에 실패하면 켜 둔 채 명단에서 빼요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="갑판장이 세 번째 상품 앱 묶음을 준비 안 됨으로 표시하고 관제실이 그 묶음을 창구 명단에서 뺀다. 고정 창구는 다른 두 묶음에는 주문을 보내고 세 번째 묶음으로 가는 주문은 끊긴다. 세 번째 묶음은 켜진 채다.">
<defs><marker id="hp6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<path class="line" d="M60,64 L66,96" marker-end="url(#hp6)"/>
<path class="line" d="M106,122 L294,64" marker-end="url(#hp6)"/>
<path class="line" d="M110,136 L292,136" marker-end="url(#hp6)"/>
<path class="line dash" d="M104,154 L196,188"/>
<circle class="bad" cx="202" cy="191" r="13"/><text class="big" x="202" y="192">✕</text>
<path class="line dash" d="M214,246 L294,222" marker-end="url(#hp6)"/>
<circle class="box" cx="56" cy="40" r="22"/><use class="ic" href="#i-tower" x="42" y="26" width="28" height="28"/>
<text class="chip" x="118" y="30">관제실</text><text class="small" x="140" y="50">명단에서 빼요</text>
<circle class="kafka" cx="70" cy="136" r="36"/><use class="ic" href="#i-bell" x="48" y="114" width="44" height="44"/>
<text class="big" x="70" y="196">고정 창구</text>
<text class="chip" x="188" y="80">주문</text><text class="chip" x="200" y="122">주문</text>
<circle class="box" cx="322" cy="56" r="24"/><use class="ic" href="#i-container" x="307" y="41" width="30" height="30"/>
<circle class="box" cx="322" cy="136" r="24"/><use class="ic" href="#i-container" x="307" y="121" width="30" height="30"/>
<circle class="bad blink" cx="322" cy="212" r="24"/><use class="ic" href="#i-container" x="307" y="197" width="30" height="30"/>
<text class="alert" x="322" y="254">켜 둔 묶음</text>
<circle class="box" cx="190" cy="252" r="22"/><use class="ic" href="#i-user" x="176" y="238" width="28" height="28"/>
<text class="chip" x="134" y="252">갑판장</text>
<text class="small" x="280" y="278">준비 안 됨 표시</text>
</svg>
<ol class="steps">
<li>갑판장이 준비 확인(readiness) 실패를 표시해요</li>
<li>관제실(컨트롤 플레인)이 명단에서 빼요</li>
<li>방금 켠 묶음도 통과해야 명단에 들어가요</li>
</ol>
<p class="more">창구 명단은 <a href="{{ '/2026/11/24/service/' | relative_url }}">2편 Service</a>에서 봐요 · 교대 때의 쓰임은 <a href="{{ '/2026/11/26/deployment-rolling-update/' | relative_url }}">3편</a> · 참고: <a href="https://kubernetes.io/docs/concepts/workloads/pods/probes/#readiness-probe">readiness probe</a></p>
</section>
<section class="slide">
<h3>같은 실패라도 확인에 따라 결과가 달라요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="위 카드는 살아 있나 확인에 실패한 경우로 갑판장이 멈춘 상자를 끄고 새 상자를 켠다. 아래 카드는 준비 확인에 실패한 경우로 상자는 그대로 켜 두고 고정 창구에서 오는 주문은 끊긴다.">
<defs><marker id="hp7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="126" rx="12"/>
<text class="label center" x="200" y="28">살아 있나 확인 실패</text>
<path class="line" d="M116,70 L286,70" marker-end="url(#hp7)"/>
<circle class="bad" cx="86" cy="70" r="24"/><use class="ic" href="#i-container" x="71" y="55" width="30" height="30"/>
<circle class="new" cx="316" cy="70" r="24"/><use class="ic" href="#i-container" x="301" y="55" width="30" height="30"/>
<text class="chip" x="200" y="54">끄고 새로 켬</text>
<text class="chip" x="86" y="112">멈춘 상자</text><text class="chip" x="316" y="112">새 상자</text>
<rect class="line" x="6" y="138" width="388" height="126" rx="12"/>
<text class="label center" x="200" y="160">준비 확인 실패</text>
<path class="line dash" d="M290,202 L214,202"/>
<text class="chip" x="254" y="188">주문</text>
<circle class="bad" cx="200" cy="202" r="13"/><text class="big" x="200" y="203">✕</text>
<circle class="box" cx="86" cy="202" r="24"/><use class="ic" href="#i-container" x="71" y="187" width="30" height="30"/>
<circle class="kafka" cx="316" cy="202" r="24"/><use class="ic" href="#i-bell" x="301" y="187" width="30" height="30"/>
<text class="chip" x="200" y="244">주문이 안 감</text>
<text class="chip" x="86" y="244">그대로 켜 둠</text><text class="chip" x="316" y="244">고정 창구</text>
</svg>
<ol class="steps">
<li>한 상자에 두 확인을 함께 적을 수 있어요</li>
<li>두 확인은 결과를 각자 따로 내요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/workloads/pods/probes/#liveness-probe">liveness probe</a></p>
</section>

</div>

<div class="slide-group">
<h2 class="slide-group-title">시작: 늦게 켜지는 앱은 따로 확인해요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>시작 확인이 통과할 때까지 다른 확인은 쉬어요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="늦게 켜지는 앱을 비교한다. 위 카드는 시작 확인이 없어 켜는 중에 살아 있나 확인이 실패하고 상자가 다시 켜져 처음부터 시작한다. 아래 카드는 시작 확인이 통과할 때까지 기다린 뒤 살아 있나 확인과 준비 확인을 시작한다. 시간 길이는 설명용이다.">
<rect class="line" x="6" y="6" width="388" height="114" rx="12"/>
<text class="label center" x="200" y="28">시작 확인이 없으면</text>
<rect class="bad" x="24" y="52" width="216" height="28" rx="6"/><text class="chip" x="132" y="66">켜는 중에 3번 실패</text>
<rect class="line dash" x="244" y="52" width="134" height="28" rx="6"/><text class="chip" x="311" y="66">처음부터 다시</text>
<text class="small" x="200" y="102">살아 있나 확인이 상자를 꺼요</text>
<rect class="line" x="6" y="130" width="388" height="114" rx="12"/>
<text class="label center" x="200" y="152">시작 확인이 있으면</text>
<rect class="box" x="24" y="176" width="216" height="28" rx="6"/><text class="chip" x="132" y="190">앱 켜는 중</text>
<rect class="new" x="244" y="176" width="48" height="28" rx="6"/><text class="chip" x="268" y="190">통과</text>
<rect class="kafka" x="296" y="176" width="82" height="28" rx="6"/><text class="chip" x="337" y="190">두 확인 시작</text>
<text class="small" x="200" y="226">통과 전에는 다른 확인이 쉬어요</text>
</svg>
<ol class="steps">
<li>늦게 켜지는 앱에는 시작 확인(startup)을 둬요</li>
<li>10초씩 30번이면 최대 300초를 기다려요 (예시)</li>
<li>끝내 실패하면 갑판장이 상자를 다시 켜요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/#define-startup-probes">startup probe 정하기</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 첫 확인을 그냥 늦게 시작하면 안 되나요?</summary>
<p>A. initialDelaySeconds로 첫 확인을 늦출 수 있어요. 다만 늘 정해진 시간을 기다려서 시작 시간이 들쭉날쭉하면 맞추기 어려워요. 시작 확인은 성공하면 바로 다음 확인으로 넘어가요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>살아 있나 확인만 늘리면 고장도 늦게 알아요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="같은 시간 축에서 잘 돌던 앱이 같은 시점에 얼어붙는다. 위 카드는 liveness를 30번까지 봐주게 해서 약 300초 뒤에야 다시 켠다. 아래 카드는 startup을 30번, liveness를 3번으로 나눠 약 30초 뒤에 다시 켠다. 확인 간격은 10초인 설명용 예시다.">
<rect class="line" x="6" y="6" width="388" height="114" rx="12"/>
<text class="label center" x="200" y="28">살아 있나 확인만: 30번까지</text>
<rect class="new" x="24" y="50" width="66" height="28" rx="6"/><text class="chip" x="57" y="64">정상</text>
<rect class="bad" x="90" y="50" width="282" height="28" rx="6"/><text class="chip" x="231" y="64">약 300초 멈춤</text>
<text class="small" x="372" y="100" style="text-anchor:end">다시 켬 ↑</text>
<rect class="line" x="6" y="130" width="388" height="114" rx="12"/>
<text class="label center" x="200" y="152">시작 30번 + 살아 있나 3번</text><text class="small" x="356" y="152">시간 →</text>
<rect class="new" x="24" y="174" width="66" height="28" rx="6"/><text class="chip" x="57" y="188">정상</text>
<rect class="bad blink" x="90" y="174" width="28" height="28" rx="6"/>
<rect class="line dash" x="118" y="174" width="254" height="28" rx="6"/><text class="chip" x="245" y="188">새 상자가 시작</text>
<text class="small" x="96" y="226" style="text-anchor:start">↑ 약 30초 멈춘 뒤 다시 켬</text>
</svg>
<ol class="steps">
<li>30번까지 봐주면 도는 중에도 30번을 기다려요</li>
<li>시작 확인은 한 번 통과하면 더 하지 않아요</li>
<li>그래서 시작할 때만 길게 기다려요 (시간은 예시)</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/workloads/pods/probes/#when-should-you-use-a-startup-probe">언제 시작 확인을 쓸까</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 무엇을 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>앱이 어떻게 멈추는지 보고 확인을 골라요</h3>
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="확인을 고르는 기준 세 가지. 시작이 오래 걸리면 startup, 스스로 꺼지지 못하고 얼어붙으면 liveness, 잠시 주문을 못 받을 때가 있으면 readiness를 쓴다.">
<rect class="line" x="6" y="6" width="388" height="188" rx="12"/>
<circle class="box" cx="70" cy="60" r="30"/><use class="ic" href="#i-hourglass" x="51" y="41" width="38" height="38"/>
<text class="big" x="70" y="118">늦게 켜져요</text><text class="chip" x="70" y="148">시작 확인</text><text class="small" x="70" y="174">startup</text>
<circle class="box" cx="200" cy="60" r="30"/><use class="ic" href="#i-snow" x="181" y="41" width="38" height="38"/>
<text class="big" x="200" y="118">얼어붙어요</text><text class="chip" x="200" y="148">살아 있나 확인</text><text class="small" x="200" y="174">liveness</text>
<circle class="box" cx="330" cy="60" r="30"/><use class="ic" href="#i-bell" x="311" y="41" width="38" height="38"/>
<text class="big" x="330" y="118">잠깐 못 받아요</text><text class="chip" x="330" y="148">준비 확인</text><text class="small" x="330" y="174">readiness</text>
</svg>
<ol class="steps">
<li>고장 때 앱이 알아서 꺼지면 갑판장이 다시 켜요</li>
<li>그런 앱은 살아 있나 확인이 없어도 돼요</li>
<li>안 적은 확인은 갑판장이 성공으로 쳐요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/workloads/pods/probes/#when-should-you-use-a-liveness-probe">언제 어떤 확인을 쓸까</a></p>
</section>

<section class="slide">
<h3>살아 있나 확인이 DB까지 보면 다 꺼져요</h3>
<svg class="dg" viewBox="0 0 400 276" role="img" aria-label="DB가 고장 났을 때를 비교한다. 위 카드는 liveness가 DB 연결까지 확인해 상품 앱 상자 세 개가 모두 다시 켜진다. 아래 카드는 readiness가 DB 연결을 확인해 상자 세 개는 켜진 채로 창구 명단에서 빠진다.">
<defs><marker id="hp9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="128" rx="12"/>
<text class="label center" x="200" y="28">살아 있나 확인이 DB를 보면</text>
<rect class="line dash" x="20" y="40" width="176" height="58" rx="10"/>
<path class="line dash" d="M196,70 L302,70" marker-end="url(#hp9)"/>
<circle class="bad" cx="248" cy="70" r="13"/><text class="big" x="248" y="71">✕</text>
<circle class="bad blink" cx="48" cy="70" r="22"/><use class="ic" href="#i-container" x="34" y="56" width="28" height="28"/>
<circle class="bad blink" cx="108" cy="70" r="22"/><use class="ic" href="#i-container" x="94" y="56" width="28" height="28"/>
<circle class="bad blink" cx="168" cy="70" r="22"/><use class="ic" href="#i-container" x="154" y="56" width="28" height="28"/>
<circle class="box" cx="66" cy="50" r="10"/><use class="ic" href="#i-refresh" x="59" y="43" width="14" height="14"/>
<circle class="box" cx="126" cy="50" r="10"/><use class="ic" href="#i-refresh" x="119" y="43" width="14" height="14"/>
<circle class="box" cx="186" cy="50" r="10"/><use class="ic" href="#i-refresh" x="179" y="43" width="14" height="14"/>
<circle class="bad" cx="330" cy="70" r="26"/><use class="ic" href="#i-db" x="314" y="54" width="32" height="32"/>
<text class="chip" x="248" y="50">연결 확인</text><text class="chip" x="108" y="114">셋 다 다시 켜요</text><text class="chip" x="330" y="114">DB 고장</text>
<rect class="line" x="6" y="142" width="388" height="128" rx="12"/>
<text class="label center" x="200" y="164">준비 확인이 DB를 보면</text>
<rect class="line dash" x="20" y="176" width="176" height="58" rx="10"/>
<path class="line dash" d="M196,206 L302,206" marker-end="url(#hp9)"/>
<circle class="bad" cx="248" cy="206" r="13"/><text class="big" x="248" y="207">✕</text>
<circle class="box" cx="48" cy="206" r="22"/><use class="ic" href="#i-container" x="34" y="192" width="28" height="28"/>
<circle class="box" cx="108" cy="206" r="22"/><use class="ic" href="#i-container" x="94" y="192" width="28" height="28"/>
<circle class="box" cx="168" cy="206" r="22"/><use class="ic" href="#i-container" x="154" y="192" width="28" height="28"/>
<circle class="bad" cx="330" cy="206" r="26"/><use class="ic" href="#i-db" x="314" y="190" width="32" height="32"/>
<text class="chip" x="248" y="186">연결 확인</text><text class="chip" x="108" y="250">켜 둔 채 명단에서 빠짐</text><text class="chip" x="330" y="250">DB 고장</text>
</svg>
<ol class="steps">
<li>앱을 다시 켜도 고장 난 DB(데이터베이스)는 그대로예요</li>
<li>살아 있나 확인은 앱이 답하는지만 보게 해요</li>
<li>준비 확인이면 DB 복구 뒤 통과만 하면 돼요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/workloads/pods/probes/#when-should-you-use-a-readiness-probe">readiness로 뒤쪽 서비스까지 확인하기</a></p>
</section>

<section class="slide">
<h3>쓸 때는 세 가지를 조심해요</h3>
<svg class="dg" viewBox="0 0 400 180" role="img" aria-label="조심할 점 세 가지. 시간이 빠듯한 확인은 바쁜 앱을 다시 켜게 만들고, 반복해서 죽는 상자는 다시 켜기 전 대기가 길어지고, 무거운 확인은 앱에 부담을 준다.">
<rect class="line" x="6" y="6" width="388" height="168" rx="12"/>
<circle class="bad" cx="70" cy="60" r="30"/><use class="ic" href="#i-hourglass" x="51" y="41" width="38" height="38"/>
<text class="big" x="70" y="118">빠듯한 시간</text><text class="chip" x="70" y="148">답이 늦어 실패</text>
<circle class="bad" cx="200" cy="60" r="30"/><use class="ic" href="#i-refresh" x="181" y="41" width="38" height="38"/>
<text class="big" x="200" y="118">반복 재시작</text><text class="chip" x="200" y="148">대기가 길어짐</text>
<circle class="bad" cx="330" cy="60" r="30"/><use class="ic" href="#i-steth" x="311" y="41" width="38" height="38"/>
<text class="big" x="330" y="118">무거운 확인</text><text class="chip" x="330" y="148">앱에 부담</text>
</svg>
<ol class="steps">
<li>한 앱을 다시 켜는 동안 다른 앱에 일이 몰려요</li>
<li>계속 죽으면 다시 켜기 전 대기가 최대 5분이 돼요</li>
<li>앱이 확인에 가볍고 빠르게 답하게 만들어요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#restart-policy">재시작 대기 상태 CrashLoopBackOff</a> · <a href="https://kubernetes.io/docs/concepts/workloads/pods/probes/#liveness-probe">잘못 만든 liveness의 연쇄 장애</a></p>
</section>
</div>

</div>
