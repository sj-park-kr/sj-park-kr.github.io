---
layout: post
design: night
product_ui: true
title: "바깥 요청은 어떻게 안으로 들일까? 항구 정문으로 이해하는 쿠버네티스 Ingress와 Gateway API"
description: "그림으로 보는 쿠버네티스 Ingress와 Gateway API: NodePort·LoadBalancer와의 차이, 웹 주소와 경로로 Service를 고르는 정문, Ingress controller가 필요한 이유, Ingress 동결, GatewayClass·Gateway·HTTPRoute 역할, ingress-nginx 은퇴와 옮길 때 조심할 점을 동화책처럼 설명합니다."
date: 2026-12-04 21:46:00 +0900
series: kubernetes
episode: 9
summary: "Ingress와 Gateway API는 항구 정문의 길을 적는 방법이에요. 담당 프로그램이 그 설정대로 정문을 설정하면 바깥 요청이 웹 주소에 맞는 창구로 들어가요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
{% include kubernetes-art.html %}
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. 이름 대응: i-bell=concierge-bell, i-door=door-open, i-doorc=door-closed, i-file=file-text, i-guard=shield-user. -->
<symbol id="i-split" viewBox="0 0 24 24"><path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"/><path d="m15 9 6-6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 바깥 손님이 들어올 입구가 필요해요</h2>

<section class="slide">
<h3>고정 창구는 기본으로 안에서만 열려요</h3>
<svg class="dg" viewBox="0 0 400 264" role="img" aria-label="항구 안의 앱이 보낸 요청은 고정 창구 Service를 거쳐 묶음에 전달된다. 항구 바깥의 손님이 보낸 주문 요청은 항구 경계 앞에서 끊겨 창구에 닿지 못한다.">
<g class="product-art">
<defs><marker id="ig1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="256" rx="12"/>
<rect class="line dash" x="14" y="14" width="372" height="138" rx="12"/>
<text class="label center" x="200" y="32">항구 안</text>
<path class="line" d="M86,82 L166,82" marker-end="url(#ig1)"/>
<path class="line" d="M234,82 L314,82" marker-end="url(#ig1)"/>
<use href="#clay-app" x="38" y="60" width="44" height="44"/>
<use href="#clay-bell" x="170" y="52" width="60" height="60"/>
<use href="#clay-container" x="318" y="67.5" width="44" height="29"/>
<text class="chip" x="126" y="66">요청</text>
<text class="chip" x="274" y="66">전달</text>
<text class="chip" x="60" y="128">안의 앱</text>
<text class="big" x="200" y="132">고정 창구</text>
<text class="chip" x="340" y="128">묶음</text>
<path class="line" d="M86,206 L162,176"/>
<circle class="bad blink" cx="176" cy="170" r="11"/>
<text class="chip" x="176" y="170">✕</text>
<use href="#clay-globe" x="34" y="188" width="52" height="52"/>
<text class="alert" x="100" y="172">주문 요청</text>
<text class="chip" x="96" y="238" style="text-anchor:start">바깥 손님</text>
<text class="alert" x="280" y="190">창구에 못 닿아요</text>
</g>
</svg>
<ol class="steps">
<li>항구(클러스터) 안의 앱은 고정 창구(Service)를 써요</li>
<li>바깥 손님의 주문은 묶음(파드)까지 못 가요</li>
</ol>
<p class="more"><a href="{{ '/2026/11/24/service/' | relative_url }}">2편 Service</a> · 참고: <a href="https://kubernetes.io/docs/concepts/services-networking/service/#publishing-services-service-types">Service 종류</a></p>
</section>

<section class="slide">
<h3>Service만 열면 앱마다 입구가 늘어요</h3>
<svg class="dg" viewBox="0 0 400 328" role="img" aria-label="위 NodePort는 바깥 손님이 배의 30001번 문으로 상점 앱 shop의 창구를, 30002번 문으로 결제 앱 pay의 창구를 거쳐 각 묶음에 간다. 아래 LoadBalancer는 앱마다 바깥 창구가 따로 생겨 손님이 주소 1이나 주소 2로 오면 바깥 창구가 보통 배의 문으로 넘기고 창구를 거쳐 묶음에 간다. 앱 이름과 번호는 설명용 예시다.">
<g class="product-art">
<defs><marker id="ig2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="150" rx="12"/>
<rect class="line" x="6" y="162" width="388" height="160" rx="12"/>
<text class="label center" x="200" y="26">NodePort</text>
<text class="label center" x="200" y="184">LoadBalancer</text>
<use href="#clay-globe" x="12" y="75" width="36" height="36"/>
<text class="chip" x="30" y="128">손님</text>
<rect class="line dash" x="178" y="44" width="44" height="112" rx="8"/>
<text class="chip" x="200" y="146">배</text>
<path class="line" d="M48,87 L183,72" marker-end="url(#ig2)"/>
<path class="line" d="M48,99 L183,114" marker-end="url(#ig2)"/>
<text class="mono chip" x="104" y="64">30001</text>
<text class="mono chip" x="104" y="128">30002</text>
<use href="#clay-closed" x="185" y="55" width="30" height="30"/>
<use href="#clay-bell" x="269" y="55" width="30" height="30"/>
<use href="#clay-container" x="331" y="60" width="30" height="20"/>
<path class="line" d="M217,70 L267,70" marker-end="url(#ig2)"/>
<path class="line" d="M301,70 L329,70" marker-end="url(#ig2)"/>
<text class="mono chip" x="242" y="58">shop</text>
<text class="chip" x="379" y="70">묶음</text>
<use href="#clay-closed" x="185" y="101" width="30" height="30"/>
<use href="#clay-bell" x="269" y="101" width="30" height="30"/>
<use href="#clay-container" x="331" y="106" width="30" height="20"/>
<path class="line" d="M217,116 L267,116" marker-end="url(#ig2)"/>
<path class="line" d="M301,116 L329,116" marker-end="url(#ig2)"/>
<text class="mono chip" x="242" y="104">pay</text>
<text class="chip" x="379" y="116">묶음</text>
<use href="#clay-globe" x="12" y="237" width="36" height="36"/>
<text class="chip" x="30" y="290">손님</text>
<rect class="line dash" x="178" y="208" width="44" height="108" rx="8"/>
<text class="chip" x="200" y="306">배</text>
<path class="line" d="M48,249 L100,234" marker-end="url(#ig2)"/>
<path class="line" d="M48,261 L100,276" marker-end="url(#ig2)"/>
<text class="chip" x="66" y="220">주소 1</text>
<text class="chip" x="66" y="290">주소 2</text>
<circle class="new" cx="116" cy="232" r="15"/><use class="ic" href="#i-split" x="106" y="222" width="20" height="20"/>
<circle class="new" cx="116" cy="278" r="15"/><use class="ic" href="#i-split" x="106" y="268" width="20" height="20"/>
<text class="chip" x="116" y="306">바깥 창구</text>
<path class="line" d="M132,232 L183,232" marker-end="url(#ig2)"/>
<path class="line" d="M132,278 L183,278" marker-end="url(#ig2)"/>
<use href="#clay-closed" x="185" y="217" width="30" height="30"/>
<use href="#clay-bell" x="269" y="217" width="30" height="30"/>
<use href="#clay-container" x="331" y="222" width="30" height="20"/>
<path class="line" d="M217,232 L267,232" marker-end="url(#ig2)"/>
<path class="line" d="M301,232 L329,232" marker-end="url(#ig2)"/>
<text class="mono chip" x="242" y="220">shop</text>
<text class="chip" x="379" y="232">묶음</text>
<use href="#clay-closed" x="185" y="263" width="30" height="30"/>
<use href="#clay-bell" x="269" y="263" width="30" height="30"/>
<use href="#clay-container" x="331" y="268" width="30" height="20"/>
<path class="line" d="M217,278 L267,278" marker-end="url(#ig2)"/>
<path class="line" d="M301,278 L329,278" marker-end="url(#ig2)"/>
<text class="mono chip" x="242" y="266">pay</text>
<text class="chip" x="379" y="278">묶음</text>
<path class="rule" d="M10,159 L390,159"/>
</g>
</svg>
<ol class="steps">
<li>NodePort 손님은 배 주소와 문 번호를 알아야 해요</li>
<li>LoadBalancer는 앱마다 바깥 창구(로드 밸런서)를 둬요</li>
<li>앱이 늘 때마다 손님이 외울 입구도 늘어요 (예시)</li>
</ol>
<p class="more"><a href="{{ '/2026/11/24/service/' | relative_url }}">2편 Service</a> · 참고: <a href="https://kubernetes.io/docs/concepts/services-networking/service/#loadbalancer">NodePort와 LoadBalancer</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정문: 웹 주소를 보고 창구로 보내요</h2>

<section class="slide">
<h3>정문 하나가 주소의 경로로 창구를 골라요</h3>
<svg class="dg" viewBox="0 0 400 262" role="img" aria-label="담당 프로그램이 정문 하나를 만들고 설정한다. 바깥 손님이 shop.example.com으로 보낸 요청이 정문에 닿으면 경로가 /shop일 때 shop 창구를 거쳐 묶음으로 가고 /pay일 때 pay 창구를 거쳐 묶음으로 간다. 주소와 이름은 설명용 예시다.">
<g class="product-art">
<defs><marker id="ig3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="254" rx="12"/>
<path class="line dash" d="M164,70 L164,116" marker-end="url(#ig3)"/>
<use href="#clay-worker" x="142" y="24" width="44" height="44"/>
<text class="chip" x="194" y="36" style="text-anchor:start">담당 프로그램</text>
<text class="mono small" x="194" y="58" style="text-anchor:start">Ingress controller</text>
<text class="chip" x="116" y="92">만들고 설정</text>
<path class="line" d="M72,150 L130,150" marker-end="url(#ig3)"/>
<path class="line" d="M192,136 L248,106" marker-end="url(#ig3)"/>
<path class="line" d="M192,164 L248,202" marker-end="url(#ig3)"/>
<path class="line" d="M294,100 L334,100" marker-end="url(#ig3)"/>
<path class="line" d="M294,210 L334,210" marker-end="url(#ig3)"/>
<use href="#clay-globe" x="22" y="126" width="48" height="48"/>
<use href="#clay-gate" x="132" y="118" width="64" height="64"/>
<use href="#clay-bell" x="248" y="78" width="44" height="44"/>
<use href="#clay-bell" x="248" y="188" width="44" height="44"/>
<use href="#clay-container" x="338" y="88" width="36" height="24"/>
<use href="#clay-container" x="338" y="198" width="36" height="24"/>
<text class="chip" x="101" y="134">요청</text>
<text class="mono chip" x="204" y="104">/shop</text>
<text class="mono chip" x="204" y="200">/pay</text>
<text class="chip" x="314" y="84">전달</text>
<text class="chip" x="314" y="194">전달</text>
<text class="chip" x="46" y="190">바깥 손님</text>
<text class="mono small" x="72" y="214">shop.example.com</text>
<text class="big" x="164" y="200">정문</text>
<text class="chip" x="270" y="136">shop 창구</text>
<text class="chip" x="270" y="246">pay 창구</text>
<text class="chip" x="356" y="134">묶음</text>
<text class="chip" x="356" y="244">묶음</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" begin="0.4s" repeatCount="indefinite" path="M72,150 L130,150 M192,136 L248,106 M294,100 L334,100"/></circle>
</g>
</svg>
<ol class="steps">
<li>LoadBalancer와 달리 정문은 경로를 읽어요</li>
<li>그래서 두 앱이 바깥 주소 하나를 함께 써요 (예시)</li>
<li>담당 프로그램(Ingress controller)이 정문을 설정해요</li>
</ol>
<p class="more">이름을 주소로 바꾸는 안내소(DNS)는 <a href="{{ '/2026/11/24/service/' | relative_url }}">2편</a>에서 봐요 · 참고: <a href="https://kubernetes.io/docs/concepts/services-networking/ingress/#what-is-ingress">Ingress와 담당이 하는 일</a></p>
</section>

<section class="slide">
<h3>Ingress는 정문의 길을 적은 규칙표예요</h3>
<svg class="dg" viewBox="0 0 400 232" role="img" aria-label="개발자가 규칙표 Ingress에 shop.example.com의 /shop 경로는 shop 창구, /pay 경로는 pay 창구로 보낸다고 적는다. 주소와 이름은 설명용 예시다.">
<g class="product-art">
<defs><marker id="ig4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="224" rx="12"/>
<path class="line" d="M74,126 L112,126" marker-end="url(#ig4)"/>
<use href="#clay-person" x="24" y="102" width="48" height="48"/>
<text class="chip" x="48" y="168">개발자</text>
<text class="chip" x="92" y="108">적어요</text>
<rect class="line dash" x="114" y="16" width="272" height="200" rx="12"/>
<text class="label center" x="250" y="38">규칙표(Ingress)</text>
<text class="mono chip" x="250" y="64">shop.example.com</text>
<text class="mono chip" x="164" y="112">/shop</text>
<path class="line" d="M196,112 L258,112" marker-end="url(#ig4)"/>
<use href="#clay-bell" x="260" y="90" width="44" height="44"/>
<text class="chip" x="346" y="112">shop 창구</text>
<text class="mono chip" x="164" y="176">/pay</text>
<path class="line" d="M196,176 L258,176" marker-end="url(#ig4)"/>
<use href="#clay-bell" x="260" y="154" width="44" height="44"/>
<text class="chip" x="346" y="176">pay 창구</text>
<text class="chip" x="227" y="96">보낼 곳</text>
<text class="chip" x="227" y="160">보낼 곳</text>
</g>
</svg>
<ol class="steps">
<li>개발자는 웹 앱을 바깥에 열 때 규칙표를 적어요</li>
<li>웹 주소의 경로마다 보낼 창구를 골라 둬요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/services-networking/ingress/#ingress-rules">Ingress 규칙</a></p>
</section>

<section class="slide">
<h3>규칙표만 만들면 아무 일도 안 일어나요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="위 카드는 규칙표만 있고 담당 프로그램이 없어서 아무도 규칙표를 읽지 않고 정문도 생기지 않는다. 아래 카드는 담당 프로그램이 규칙표를 읽고 정문을 설정한다.">
<g class="product-art">
<defs><marker id="ig5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="150" rx="12"/>
<rect class="line" x="6" y="164" width="388" height="130" rx="12"/>
<text class="label center" x="200" y="26">담당이 없으면</text>
<text class="label center" x="200" y="184">담당이 있으면</text>
<use href="#clay-file" x="36" y="46" width="48" height="48"/>
<circle class="line dash" cx="200" cy="70" r="24"/>
<circle class="line dash" cx="340" cy="70" r="24"/>
<text class="chip" x="60" y="112">규칙표</text>
<text class="chip" x="200" y="112">담당 프로그램 없음</text>
<text class="chip" x="340" y="112">정문 없음</text>
<text class="alert" x="200" y="138">아무도 규칙표를 안 읽어요</text>
<path class="line" d="M88,228 L170,228" marker-end="url(#ig5)"/>
<path class="line" d="M228,228 L310,228" marker-end="url(#ig5)"/>
<use href="#clay-file" x="36" y="204" width="48" height="48"/>
<use href="#clay-worker" x="176" y="204" width="48" height="48"/>
<use href="#clay-gate" x="316" y="204" width="48" height="48"/>
<text class="chip" x="129" y="212">담당이 읽어요</text>
<text class="chip" x="269" y="212">담당이 설정</text>
<text class="chip" x="60" y="270">규칙표</text>
<text class="chip" x="200" y="270">담당 프로그램</text>
<text class="chip" x="340" y="270">정문</text>
<path class="rule" d="M10,160 L390,160"/>
</g>
</svg>
<ol class="steps">
<li>1편의 점검 담당과 달리 저절로 켜지지 않아요</li>
<li>관리자가 설치하거나 클라우드의 담당을 켜서 써요</li>
<li>손님의 요청은 설정을 마친 정문이 받아요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/services-networking/ingress/#prerequisites">Ingress를 쓰기 위한 조건</a> · <a href="https://v1-33.docs.kubernetes.io/docs/concepts/services-networking/ingress-controllers/">자동으로 켜지지 않는 담당(1.33 문서)</a> · <a href="https://gateway-api.sigs.k8s.io/guides/getting-started/migrating-from-ingress/">담당을 맡는 사람</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">Gateway: 설정을 나눠 정문을 열어요</h2>

<section class="slide">
<h3>Gateway API는 Ingress 다음 방식이에요</h3>
<svg class="dg" viewBox="0 0 400 254" role="img" aria-label="Ingress는 설정 한 장이고 Gateway API는 Gateway를 포함한 설정 셋을 쓰는 방식이다. 경로 나누기는 둘 다 된다. 요청 비율 나누기는 Ingress 기본 설정에는 없고 Gateway API에는 있다. 새 기능은 Ingress에는 안 생기고 Gateway API에는 계속 생긴다.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="246" rx="12"/>
<text class="label center" x="176" y="24">Ingress</text>
<text class="label center" x="320" y="24">Gateway API</text>
<use href="#clay-file" x="160" y="40" width="32" height="32"/>
<use href="#clay-file" x="267" y="41" width="30" height="30"/>
<use href="#clay-file" x="305" y="41" width="30" height="30"/>
<use href="#clay-file" x="343" y="41" width="30" height="30"/>
<text class="chip" x="176" y="86">설정 한 장</text>
<text class="chip" x="320" y="86">Gateway 등 셋</text>
<text class="chip" x="55" y="124">경로 나누기</text>
<rect class="kafka" x="108" y="104" width="136" height="40" rx="8"/>
<rect class="kafka" x="252" y="104" width="136" height="40" rx="8"/>
<text class="chip" x="176" y="124">돼요</text>
<text class="chip" x="320" y="124">돼요</text>
<text class="chip" x="55" y="170">비율 나누기</text>
<rect class="box" x="108" y="150" width="136" height="40" rx="8"/>
<rect class="kafka" x="252" y="150" width="136" height="40" rx="8"/>
<text class="chip" x="176" y="170">기본엔 없어요</text>
<text class="chip" x="320" y="170">돼요</text>
<text class="chip" x="55" y="216">새 기능</text>
<rect class="box" x="108" y="196" width="136" height="40" rx="8"/>
<rect class="kafka" x="252" y="196" width="136" height="40" rx="8"/>
<text class="chip" x="176" y="216">안 생겨요</text>
<text class="chip" x="320" y="216">계속 생겨요</text>
</g>
</svg>
<ol class="steps">
<li>2편을 바로잡으면 Ingress도 경로를 나눠요</li>
<li>Ingress는 써도 되지만 새 기능은 안 생겨요</li>
<li>그래서 쿠버네티스는 Gateway API를 권해요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/services-networking/ingress/">Ingress 동결 안내</a> · <a href="https://kubernetes.io/docs/concepts/services-networking/gateway/">Gateway API 소개</a> · <a href="https://kubernetes.io/blog/2023/10/31/gateway-api-ga/">2023년 10월 Gateway API 정식 출시</a> · <a href="https://gateway-api.sigs.k8s.io/guides/getting-started/introduction/">Gateway API 설치 방법</a></p>
</section>

<section class="slide">
<h3>적는 사람이 달라서 설정을 셋으로 나눠요</h3>
<svg class="dg" viewBox="0 0 400 308" role="img" aria-label="클라우드 업체는 어떤 담당 프로그램이 맡을지를 GatewayClass에, 항구 관리자는 정문이 받을 요청을 Gateway에, 앱 개발자는 보낼 길을 경로표 HTTPRoute에 주로 적는다. Gateway는 실제 입구인 정문이 아니라 정문을 여는 법을 적은 설정이다. 경로표는 Gateway에 붙고 Gateway는 GatewayClass 하나를 고른다.">
<g class="product-art">
<defs><marker id="ig7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="300" rx="12"/>
<path class="line" d="M74,56 L164,56" marker-end="url(#ig7)"/>
<use href="#clay-person" x="28" y="34" width="44" height="44"/>
<use href="#clay-file" x="166" y="32" width="48" height="48"/>
<text class="chip" x="119" y="42">적어요</text>
<text class="chip" x="50" y="94">클라우드 업체</text>
<text class="big" x="226" y="46" style="text-anchor:start">GatewayClass</text>
<text class="chip" x="226" y="70" style="text-anchor:start">담당을 고르는 설정</text>
<path class="line" d="M74,156 L164,156" marker-end="url(#ig7)"/>
<use href="#clay-worker" x="28" y="134" width="44" height="44"/>
<use href="#clay-file" x="166" y="132" width="48" height="48"/>
<text class="chip" x="119" y="142">적어요</text>
<text class="chip" x="50" y="194">항구 관리자</text>
<text class="big" x="226" y="146" style="text-anchor:start">Gateway</text>
<text class="chip" x="226" y="170" style="text-anchor:start">정문 여는 법 설정</text>
<path class="line" d="M74,256 L164,256" marker-end="url(#ig7)"/>
<use href="#clay-person" x="28" y="234" width="44" height="44"/>
<use href="#clay-file" x="166" y="232" width="48" height="48"/>
<text class="chip" x="119" y="242">적어요</text>
<text class="chip" x="50" y="294">앱 개발자</text>
<text class="big" x="226" y="246" style="text-anchor:start">경로표</text>
<text class="chip" x="226" y="270" style="text-anchor:start">보낼 길 · HTTPRoute</text>
<path class="line" d="M190,130 L190,82" marker-end="url(#ig7)"/>
<path class="line" d="M190,230 L190,182" marker-end="url(#ig7)"/>
<text class="small" x="200" y="107" style="text-anchor:start">GatewayClass를 골라요</text>
<text class="small" x="200" y="207" style="text-anchor:start">Gateway에 붙어요</text>
</g>
</svg>
<ol class="steps">
<li>정문은 실제 입구이고 Gateway는 그 설정이에요</li>
<li>규칙표 한 장에 하던 일을 나눠 적어요</li>
<li>작은 팀은 한 사람이 셋 다 적기도 해요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/services-networking/gateway/#resource-model">Gateway API 설정 셋</a> · <a href="https://gateway-api.sigs.k8s.io/docs/concepts/roles-and-personas/">맡는 사람 구분</a> · <a href="https://gateway-api.sigs.k8s.io/guides/getting-started/migrating-from-ingress/">Ingress 설정과의 대응</a></p>
</section>

<section class="slide">
<h3>Gateway API는 담당이 읽는 설정이 달라요</h3>
<svg class="dg" viewBox="0 0 400 344" role="img" aria-label="위는 Ingress로 담당 프로그램이 규칙표 하나를 읽고 정문을 설정하며 정문이 요청을 창구로 전달한다. 아래는 Gateway API로 담당 프로그램 하나가 GatewayClass와 Gateway와 경로표를 읽고 정문을 설정하며 정문이 요청을 창구로 전달한다.">
<g class="product-art">
<defs><marker id="ig8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="136" rx="12"/>
<rect class="line" x="4" y="148" width="392" height="192" rx="12"/>
<text class="label center" x="200" y="24">Ingress</text>
<text class="label center" x="200" y="168">Gateway API</text>
<text class="chip" x="54" y="76">규칙표</text>
<use href="#clay-file" x="98" y="56" width="40" height="40"/>
<path class="line" d="M140,76 L182,76" marker-end="url(#ig8)"/>
<text class="chip" x="160" y="44">담당이 읽음</text>
<path class="line" d="M230,76 L266,76" marker-end="url(#ig8)"/>
<path class="line" d="M318,76 L346,76" marker-end="url(#ig8)"/>
<use href="#clay-worker" x="184" y="54" width="44" height="44"/>
<use href="#clay-gate" x="268" y="52" width="48" height="48"/>
<use href="#clay-bell" x="348" y="56" width="40" height="40"/>
<text class="chip" x="249" y="60">설정</text>
<text class="chip" x="332" y="60">전달</text>
<text class="chip" x="206" y="120">담당 프로그램</text>
<text class="chip" x="292" y="120">정문</text>
<text class="chip" x="368" y="120">창구</text>
<text class="chip" x="54" y="200">GatewayClass</text>
<text class="chip" x="54" y="252">Gateway</text>
<text class="chip" x="54" y="304">경로표</text>
<use href="#clay-file" x="104" y="186" width="28" height="28"/>
<use href="#clay-file" x="104" y="238" width="28" height="28"/>
<use href="#clay-file" x="104" y="290" width="28" height="28"/>
<path class="line" d="M134,200 L188,240" marker-end="url(#ig8)"/>
<path class="line" d="M134,252 L182,252" marker-end="url(#ig8)"/>
<path class="line" d="M134,304 L188,264" marker-end="url(#ig8)"/>
<text class="chip" x="190" y="196">담당이 읽음</text>
<path class="line" d="M230,252 L266,252" marker-end="url(#ig8)"/>
<path class="line" d="M318,252 L346,252" marker-end="url(#ig8)"/>
<use href="#clay-worker" x="184" y="230" width="44" height="44"/>
<use href="#clay-gate" x="268" y="228" width="48" height="48"/>
<use href="#clay-bell" x="348" y="232" width="40" height="40"/>
<text class="chip" x="249" y="236">설정</text>
<text class="chip" x="332" y="236">전달</text>
<text class="chip" x="206" y="296">담당 프로그램</text>
<text class="chip" x="292" y="296">정문</text>
<text class="chip" x="368" y="296">창구</text>
<path class="rule" d="M8,144 L392,144"/>
</g>
</svg>
<ol class="steps">
<li>Gateway API도 담당 하나가 설정 셋을 읽어요</li>
<li>정문이 경로를 보고 창구로 넘기는 건 같아요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/services-networking/gateway/#request-flow">Gateway 요청 흐름</a> · <a href="https://kubernetes.io/docs/concepts/services-networking/gateway/#api-kind-httproute">HTTPRoute가 요청을 보내는 곳</a></p>
</section>

<section class="slide">
<h3>새 버전은 요청 조금으로 먼저 시험해요</h3>
<svg class="dg" viewBox="0 0 400 312" role="img" aria-label="앱 개발자가 경로표 HTTPRoute에 옛 버전 창구의 비율은 9, 새 버전 창구의 비율은 1이라고 적는다. 담당 프로그램이 경로표를 읽고 정문을 설정하면 정문은 요청 열 개 중 아홉 개를 옛 버전 창구와 묶음으로, 한 개를 새 버전 창구와 묶음으로 보낸다. 숫자는 설명용 예시다.">
<g class="product-art">
<defs><marker id="ig9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="304" rx="12"/>
<use href="#clay-file" x="38" y="22" width="36" height="36"/>
<text class="chip" x="84" y="28" style="text-anchor:start">경로표에 적은 비율</text>
<text class="chip" x="84" y="50" style="text-anchor:start">옛 버전 9 · 새 버전 1</text>
<path class="line dash" d="M56,60 L56,86" marker-end="url(#ig9)"/>
<use href="#clay-worker" x="38" y="90" width="36" height="36"/>
<text class="chip" x="84" y="108" style="text-anchor:start">담당 프로그램</text>
<text class="chip" x="28" y="73">읽음</text>
<path class="line dash" d="M56,128 L56,172" marker-end="url(#ig9)"/>
<text class="chip" x="28" y="148">설정</text>
<path class="line" d="M84,190 L246,153" marker-end="url(#ig9)"/>
<path class="line" d="M84,220 L246,257" marker-end="url(#ig9)"/>
<path class="line" d="M294,150 L330,150" marker-end="url(#ig9)"/>
<path class="line" d="M294,260 L330,260" marker-end="url(#ig9)"/>
<use href="#clay-gate" x="26" y="175" width="60" height="60"/>
<use href="#clay-bell" x="248" y="128" width="44" height="44"/>
<use href="#clay-bell" x="248" y="238" width="44" height="44"/>
<use href="#clay-container" x="334" y="138" width="36" height="24"/>
<use href="#clay-replacement" x="334" y="242" width="36" height="36"/>
<circle class="kafka" cx="110" cy="184" r="4"/><circle class="kafka" cx="124" cy="181" r="4"/><circle class="kafka" cx="137" cy="178" r="4"/><circle class="kafka" cx="151" cy="175" r="4"/><circle class="kafka" cx="165" cy="172" r="4"/><circle class="kafka" cx="179" cy="168" r="4"/><circle class="kafka" cx="193" cy="165" r="4"/><circle class="kafka" cx="206" cy="162" r="4"/><circle class="kafka" cx="220" cy="159" r="4"/>
<circle class="kafka" cx="165" cy="238" r="4"/>
<text class="chip" x="166" y="142">요청 9개</text>
<text class="chip" x="150" y="264">요청 1개</text>
<text class="chip" x="56" y="252">정문</text>
<text class="chip" x="270" y="188">옛 버전 창구</text>
<text class="chip" x="352" y="188">묶음</text>
<text class="chip" x="270" y="294">새 버전 창구</text>
<text class="chip" x="352" y="294">묶음</text>
</g>
</svg>
<ol class="steps">
<li>개발자가 버전별 Service·Deployment를 둬요</li>
<li>비율은 경로표의 숫자 칸(weight)에 적어요</li>
<li>3편 교대와 달리 두 버전이 계속 함께 떠 있어요</li>
</ol>
<p class="more"><a href="{{ '/2026/11/26/deployment-rolling-update/' | relative_url }}">3편 Deployment</a> · 참고: <a href="https://gateway-api.sigs.k8s.io/guides/user-guides/traffic-splitting/">HTTP 요청 나누기</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>담당 프로그램 Ingress NGINX는 은퇴했어요</h3>
<svg class="dg" viewBox="0 0 400 218" role="img" aria-label="Ingress NGINX는 규칙표를 읽는 담당 프로그램 하나다. 이 프로그램은 2025년 11월에 은퇴가 발표됐고 2026년 3월까지만 유지보수한다고 했으며 그 뒤에는 새로 발견된 보안 구멍을 고치지 않는다.">
<g class="product-art">
<defs><marker id="ig10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="210" rx="12"/>
<use href="#clay-worker" x="174" y="18" width="52" height="52"/>
<text class="big" x="200" y="90">Ingress NGINX</text>
<text class="chip" x="200" y="112">담당 프로그램 하나</text>
<path class="line" d="M30,144 L376,144" marker-end="url(#ig10)"/>
<circle class="box" cx="70" cy="144" r="7"/>
<circle class="box" cx="200" cy="144" r="7"/>
<circle class="bad blink" cx="320" cy="144" r="7"/>
<text class="chip" x="70" y="170">2025년 11월</text>
<text class="chip" x="200" y="170">2026년 3월</text>
<text class="chip" x="320" y="170">그 뒤</text>
<text class="chip" x="70" y="194">은퇴 발표</text>
<text class="chip" x="200" y="194">유지보수 끝</text>
<text class="alert" x="320" y="194">보안 구멍 안 고침</text>
</g>
</svg>
<ol class="steps">
<li>설치한 Ingress NGINX는 계속 돌기는 해요</li>
<li>은퇴한 건 이 프로그램이고 규칙표는 남아요</li>
<li>쿠버네티스는 Gateway API나 다른 담당을 권해요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/">2025년 11월 은퇴 발표</a> · <a href="https://kubernetes.io/blog/2026/01/29/ingress-nginx-statement/">2026년 1월 위원회 성명</a> · <a href="https://github.com/kubernetes/ingress-nginx">읽기 전용이 된 저장소</a> · <a href="https://kubernetes.io/docs/concepts/services-networking/ingress/">Ingress의 현재 상태</a></p>
</section>

<section class="slide">
<h3>이럴 때 정문을 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 212" role="img" aria-label="왼쪽은 정문을 쓰는 경우로 웹 앱 여러 개를 경로로 나눠 받을 때다. 오른쪽은 Service만 써도 되는 경우로 항구 안에서만 부를 때는 ClusterIP, 앱 하나만 바깥에 열 때는 LoadBalancer나 NodePort다.">
<g class="product-art">
<rect class="line" x="6" y="6" width="190" height="200" rx="12"/>
<rect class="line" x="204" y="6" width="190" height="200" rx="12"/>
<text class="label center" x="101" y="30">정문을 써요</text>
<text class="label center" x="299" y="30">Service만 써요</text>
<use href="#clay-gate" x="75" y="50" width="52" height="52"/>
<use href="#clay-bell" x="273" y="50" width="52" height="52"/>
<text class="chip" x="101" y="132">웹 앱이 여러 개</text>
<text class="chip" x="101" y="172">경로로 나눠 받기</text>
<text class="chip" x="299" y="124">안에서만 부르기</text>
<text class="small" x="299" y="142">ClusterIP</text>
<text class="chip" x="299" y="170">앱 하나만 열기</text>
<text class="small" x="299" y="188">LoadBalancer·NodePort</text>
<path class="rule" d="M200,10 L200,202"/>
</g>
</svg>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/services-networking/ingress/#what-is-ingress">Ingress와 Service의 쓰임</a></p>
</section>

<section class="slide">
<h3>정문 설정에서는 세 가지를 조심해요</h3>
<svg class="dg" viewBox="0 0 400 436" role="img" aria-label="조심할 점 세 가지. 첫째 담당 프로그램을 바꾸면 옛 담당 전용 설정을 새 담당이 알아듣지 못할 수 있다. 둘째 Ingress에서 옮길 때는 규칙표를 Gateway와 경로표로 새로 적으며 Gateway는 주로 항구 관리자가, 경로표는 주로 앱 개발자가 적는다. 셋째 Gateway와 다른 구역의 경로표는 기본으로 붙지 않고 관리자가 Gateway의 allowedRoutes에 허락을 적으면 붙는다.">
<g class="product-art">
<defs><marker id="ig12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="102" rx="12"/>
<rect class="line" x="4" y="112" width="392" height="124" rx="12"/>
<rect class="line" x="4" y="242" width="392" height="190" rx="12"/>
<text class="label center" x="200" y="24">① 담당 프로그램을 바꿀 때</text>
<path class="line" d="M80,56 L119,56 M141,56 L178,56" marker-end="url(#ig12)"/>
<use href="#clay-file" x="40" y="38" width="36" height="36"/>
<circle class="bad" cx="130" cy="56" r="11"/>
<text class="chip" x="130" y="56">✕</text>
<use href="#clay-worker" x="182" y="38" width="36" height="36"/>
<text class="chip" x="58" y="90">전용 설정</text>
<text class="chip" x="200" y="90">새 담당</text>
<text class="alert" x="312" y="56">못 알아들을 수도</text>
<text class="label center" x="200" y="132">② Ingress에서 옮길 때</text>
<path class="line" d="M80,170 L208,170" marker-end="url(#ig12)"/>
<use href="#clay-file" x="40" y="152" width="36" height="36"/>
<use href="#clay-file" x="214" y="152" width="36" height="36"/>
<use href="#clay-file" x="316" y="152" width="36" height="36"/>
<text class="chip" x="144" y="154">새로 적어요</text>
<text class="chip" x="283" y="170">+</text>
<text class="chip" x="58" y="202">규칙표</text>
<text class="chip" x="232" y="202">Gateway</text>
<text class="chip" x="334" y="202">경로표</text>
<text class="chip" x="232" y="222">주로 관리자</text>
<text class="chip" x="334" y="222">주로 개발자</text>
<text class="label center" x="200" y="262">③ Gateway와 다른 구역의 경로표</text>
<text class="chip" x="48" y="296">기본</text>
<path class="line" d="M142,296 L183,296 M205,296 L248,296" marker-end="url(#ig12)"/>
<use href="#clay-file" x="102" y="278" width="36" height="36"/>
<circle class="bad" cx="194" cy="296" r="11"/>
<text class="chip" x="194" y="296">✕</text>
<use href="#clay-file" x="252" y="278" width="36" height="36"/>
<text class="chip" x="48" y="360">허락 뒤</text>
<path class="line" d="M142,360 L248,360" marker-end="url(#ig12)"/>
<use href="#clay-file" x="102" y="342" width="36" height="36"/>
<use href="#clay-file" x="252" y="342" width="36" height="36"/>
<text class="chip" x="195" y="344">붙어요</text>
<path class="line" d="M342,360 L292,360" marker-end="url(#ig12)"/>
<use href="#clay-person" x="346" y="342" width="36" height="36"/>
<text class="chip" x="318" y="344">적어요</text>
<text class="chip" x="120" y="394">경로표</text>
<text class="chip" x="270" y="394">Gateway</text>
<text class="chip" x="364" y="394">관리자</text>
<text class="mono small" x="270" y="416">allowedRoutes</text>
<path class="rule" d="M8,109 L392,109"/>
<path class="rule" d="M8,239 L392,239"/>
</g>
</svg>
<ol class="steps">
<li>옛 담당의 전용 설정은 새 담당이 모를 수 있어요</li>
<li>옮길 때는 Gateway와 경로표를 새로 적어요</li>
<li>다른 구역(네임스페이스) 경로표는 허락해야 붙어요</li>
</ol>
<p class="more">참고: <a href="https://gateway-api.sigs.k8s.io/guides/getting-started/migrating-from-ingress/">Ingress에서 옮기기</a> · <a href="https://kubernetes.io/docs/concepts/services-networking/gateway/#api-kind-gateway">Gateway가 받는 경로 범위</a></p>
</section>
</div>

</div>
