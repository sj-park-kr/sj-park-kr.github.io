---
layout: post
design: night
product_ui: true
title: "파드가 사라지면 데이터는 어디로 갈까? 항구 보관함으로 이해하는 쿠버네티스 PersistentVolume"
description: "그림으로 보는 쿠버네티스 PersistentVolume: 파드를 새로 띄우면 파일이 사라지는 문제, PV와 PVC의 관계, StorageClass로 저장 공간을 자동으로 만들기, ReadWriteOnce와 ReadWriteOncePod의 차이, StatefulSet의 파드별 PVC, 회수 정책 Delete와 Retain, 백업과 조심할 점을 동화책처럼 설명합니다."
date: 2026-12-04 21:39:30 +0900
series: kubernetes
episode: 8
summary: "PersistentVolume은 묶음 밖에 두는 항구 보관함이에요. 보관 신청서(PVC)를 거쳐 연결해서 묶음이 새로 떠도 같은 데이터를 다시 써요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
{% include kubernetes-art.html %}
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. 이름 대응: i-tower=tower-control, i-form=file-pen-line, i-file=file-text, i-disk=hard-drive, i-trash=trash-2. -->
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 묶음을 새로 띄우면 파일이 없어요</h2>

<section class="slide">
<h3>상자 안에 쓴 파일은 새 상자에 없어요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="DB 앱 상자 안에 주문 1번부터 3번까지 적혀 있다. 이 묶음이 지워지고 새 묶음의 새 상자가 뜨면 새 상자 안에는 주문 기록이 하나도 없다. 주문 번호는 설명용 예시다.">
<g class="product-art">
<defs><marker id="pv1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="210" rx="12"/>
<path class="line" d="M146,92 L254,92" marker-end="url(#pv1)"/>
<use href="#clay-container" x="54" y="64.5" width="84" height="55" opacity=".52"/><use href="#clay-stop" x="105" y="50" width="33" height="33"/>
<use href="#clay-container" x="262" y="64.5" width="84" height="55"/>
<text class="chip" x="200" y="74">새로 띄움</text>
<text class="big" x="96" y="160">지운 묶음</text>
<text class="chip" x="96" y="190">주문 1, 2, 3</text>
<text class="big" x="304" y="160">새 묶음</text>
<text class="alert" x="304" y="190">주문 기록 없음</text>
</g>
</svg>
<ol class="steps">
<li>DB 앱이 상자(컨테이너) 안에 주문을 적어요 (예시)</li>
<li>묶음(파드)이 지워지면 적은 파일도 사라져요</li>
<li>상자만 다시 켜져도 깨끗한 상태로 시작해요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/storage/volumes/">쿠버네티스 볼륨</a></p>
</section>

<section class="slide">
<h3>배의 폴더에 적으면 다른 배에서는 못 찾아요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="왼쪽 배 1에서는 옛 묶음이 배 1의 폴더에 주문 기록을 적었고 배 1은 멈췄다. 오른쪽 배 2에 새로 뜬 묶음은 배 2의 폴더에서 기록을 찾지만 그 폴더는 비어 있다.">
<g class="product-art">
<defs><marker id="pv2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="185" height="230" rx="12"/>
<rect class="line" x="205" y="10" width="185" height="230" rx="12"/>
<text class="label center" x="102" y="34">배 1 멈춤</text>
<text class="label center" x="298" y="34">배 2</text>
<path class="line" d="M102,126 L102,148" marker-end="url(#pv2)"/>
<path class="line" d="M298,126 L298,148" marker-end="url(#pv2)"/>
<use href="#clay-container" x="74" y="77.5" width="56" height="37" opacity=".52"/><use href="#clay-stop" x="108" y="68" width="22" height="22" class="blink"/>
<use href="#clay-container" x="270" y="77.5" width="56" height="37"/>
<use href="#clay-disk" x="74" y="152" width="56" height="56"/>
<use href="#clay-disk" x="270" y="152" width="56" height="56"/>
<text class="chip" x="102" y="58">옛 묶음</text>
<text class="chip" x="298" y="58">새 묶음</text>
<text class="chip" x="140" y="138">적기</text>
<text class="chip" x="336" y="138">찾기</text>
<text class="chip" x="102" y="226">폴더에 기록 있음</text>
<text class="alert" x="298" y="226">폴더가 비었음</text>
<path class="rule" d="M200,14 L200,236"/>
</g>
</svg>
<ol class="steps">
<li>상자 밖 배(노드)의 폴더에 적으면 그 배에 남아요</li>
<li>새 묶음은 다른 배에 뜰 수 있어요</li>
</ol>
<p class="more">배가 멈췄을 때의 복구는 <a href="{{ '/2026/11/17/why-kubernetes/' | relative_url }}">1편</a>에서 봐요</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">보관함: 데이터는 묶음 밖에 둬요</h2>

<section class="slide">
<h3>PersistentVolume은 묶음 밖의 보관함이에요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="위 카드에서는 배 1의 옛 묶음이 보관함에 주문을 적는다. 아래 카드에서는 옛 묶음이 사라지고 배 2에 뜬 새 묶음이 같은 보관함에서 주문을 읽는다. 보관함은 두 카드에서 그대로다.">
<g class="product-art">
<defs><marker id="pv3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="136" rx="12"/>
<rect class="line" x="10" y="154" width="380" height="136" rx="12"/>
<text class="label" x="26" y="34">처음: 배 1</text>
<text class="label" x="26" y="178">새로 띄운 뒤: 배 2</text>
<path class="line" d="M128,80 L266,80" marker-end="url(#pv3)"/>
<path class="line" d="M266,224 L128,224" marker-end="url(#pv3)"/>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M128,80 L266,80"/></circle>
<use href="#clay-container" x="68" y="61.5" width="56" height="37"/>
<use href="#clay-locker" x="270" y="50" width="60" height="60"/>
<use href="#clay-container" x="68" y="205.5" width="56" height="37"/>
<use href="#clay-locker" x="270" y="194" width="60" height="60"/>
<text class="chip" x="197" y="64">주문 적기</text>
<text class="chip" x="197" y="208">주문 읽기</text>
<text class="chip" x="96" y="128">배 1의 묶음</text>
<text class="chip" x="300" y="128">보관함</text>
<text class="chip" x="96" y="272">배 2의 새 묶음</text>
<text class="chip" x="300" y="272">같은 보관함</text>
<path class="rule" d="M14,150 L386,150"/>
</g>
</svg>
<ol class="steps">
<li>보관함(PV)은 묶음과 따로 남는 저장 공간이에요</li>
<li>클라우드 디스크 같은 보관함은 다른 배에도 연결해요</li>
</ol>
<p class="more">저장 장치에 따라 연결할 수 있는 배가 제한됨 · 참고: <a href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/#introduction">PersistentVolume</a> · <a href="https://kubernetes.io/docs/concepts/storage/storage-classes/#volume-binding-mode">연결 가능한 노드의 제한</a></p>
</section>

<section class="slide">
<h3>개발자는 보관 신청서를 내요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="개발자가 10기가바이트가 필요하다는 보관 신청서를 내면 관제실이 조건에 맞는 보관함을 찾아 신청서와 보관함을 짝짓는다. 크기는 설명용 예시다.">
<g class="product-art">
<defs><marker id="pv4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<path class="line" d="M92,72 L162,72" marker-end="url(#pv4)"/>
<path class="line" d="M250,172 L214,106" marker-end="url(#pv4)"/>
<path class="line" d="M278,172 L316,104" marker-end="url(#pv4)"/>
<use href="#clay-person" x="32" y="44" width="56" height="56"/>
<use href="#clay-clipboard" x="168" y="40" width="64" height="64"/>
<use href="#clay-locker" x="300" y="44" width="56" height="56"/>
<use href="#clay-tower" x="236" y="168" width="56" height="56"/>
<text class="chip" x="127" y="54">신청</text>
<text class="chip" x="60" y="120">개발자</text>
<text class="chip" x="162" y="122">10Gi 신청서</text>
<text class="chip" x="356" y="120">보관함</text>
<text class="chip" x="264" y="138">짝지음</text>
<text class="chip" x="330" y="196">관제실</text>
</g>
</svg>
<ol class="steps">
<li>개발자는 저장 장치를 몰라도 신청할 수 있어요</li>
<li>신청서(PVC)에 크기와 연결 방식을 적어요 (예시)</li>
<li>관제실이 조건에 맞는 보관함과 짝지어요</li>
</ol>
<p class="more">보관함 하나는 신청서 하나하고만 짝 · 맞는 보관함이 없고 새로 만들지도 못하면 신청서는 계속 기다림 · PVC는 PersistentVolumeClaim · 참고: <a href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/#binding">짝짓기(Binding)</a></p>
</section>

<section class="slide">
<h3>묶음 설계에는 신청서 이름을 적어요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="개발자가 묶음 설계에 신청서 이름 db-data를 적는다. 묶음은 그 신청서를 가리키고 신청서와 짝인 보관함이 연결되어 상자 안 앱이 /data 폴더에 쓴 파일이 보관함에 저장된다. 이름은 설명용 예시다.">
<g class="product-art">
<defs><marker id="pv5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="218" rx="12"/>
<path class="line" d="M98,82 L302,82" marker-end="url(#pv5)"/>
<path class="line dash" d="M88,114 L170,162" marker-end="url(#pv5)"/>
<path class="line dash" d="M230,162 L312,114"/>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M98,82 L302,82"/></circle>
<use href="#clay-container" x="36" y="72" width="60" height="40"/>
<use href="#clay-locker" x="304" y="62" width="60" height="60"/>
<use href="#clay-clipboard" x="172" y="142" width="56" height="56"/>
<text class="chip" x="200" y="62">/data 폴더에 파일 쓰기</text>
<text class="chip" x="66" y="46">묶음</text>
<text class="chip" x="334" y="46">보관함</text>
<text class="chip" x="92" y="170">이름으로 가리킴</text>
<text class="chip" x="292" y="160">짝</text>
<text class="chip" x="200" y="212">신청서 db-data</text>
</g>
</svg>
<ol class="steps">
<li>개발자가 묶음 설계에 신청서 이름을 적어요</li>
<li>앱은 연결된 폴더에 평소처럼 파일을 써요 (예시)</li>
<li>묶음이 새로 떠도 같은 신청서를 가리켜요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/#claims-as-volumes">신청서를 볼륨으로 쓰기</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">준비: 보관함을 만들고 연결해요</h2>

<section class="slide">
<h3>보관함은 미리 만들거나 신청 때 만들어요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="위 카드는 관리자가 보관함을 미리 만들어 두고 나중에 온 신청서와 짝짓는 방식이다. 아래 카드는 신청서가 먼저 오면 저장 장치를 만드는 프로그램이 그 신청서를 보고 보관함을 새로 만드는 방식이다.">
<g class="product-art">
<defs><marker id="pv6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="136" rx="12"/>
<rect class="line" x="10" y="154" width="380" height="136" rx="12"/>
<text class="label center" x="200" y="32">미리 만들기</text>
<text class="label center" x="200" y="176">신청 때 만들기</text>
<path class="line" d="M98,82 L170,82" marker-end="url(#pv6)"/>
<path class="line dash" d="M302,82 L232,82"/>
<use href="#clay-person" x="42" y="56" width="52" height="52"/>
<use href="#clay-locker" x="172" y="54" width="56" height="56"/>
<use href="#clay-clipboard" x="306" y="56" width="52" height="52"/>
<text class="chip" x="134" y="64">미리 만듦</text>
<text class="chip" x="266" y="64">나중에 짝</text>
<text class="chip" x="68" y="126">관리자</text>
<text class="chip" x="200" y="126">보관함</text>
<text class="chip" x="332" y="126">신청서</text>
<path class="line" d="M98,226 L170,226" marker-end="url(#pv6)"/>
<path class="line" d="M230,226 L300,226" marker-end="url(#pv6)"/>
<use href="#clay-clipboard" x="42" y="200" width="52" height="52"/>
<use href="#clay-app" x="172" y="198" width="56" height="56"/>
<use href="#clay-locker" x="306" y="200" width="52" height="52"/>
<text class="chip" x="134" y="208">보고</text>
<text class="chip" x="266" y="208">새로 만듦</text>
<text class="chip" x="68" y="270">먼저 온 신청서</text>
<text class="chip" x="200" y="270">만드는 프로그램</text>
<text class="chip" x="332" y="270">새 보관함</text>
<path class="rule" d="M14,150 L386,150"/>
</g>
</svg>
<ol class="steps">
<li>관리자가 보관함 종류(StorageClass)를 정해 둬요</li>
<li>그 종류에 적힌 프로그램이 새 보관함을 만들어요</li>
<li>종류를 안 적으면 기본 종류가 있을 때 그걸 써요</li>
</ol>
<p class="more">미리 만들기는 정적, 신청 때 만들기는 동적 프로비저닝 · 참고: <a href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/#provisioning">프로비저닝</a> · <a href="https://kubernetes.io/docs/concepts/storage/storage-classes/#default-storageclass">기본 StorageClass</a></p>
</section>

<section class="slide">
<h3>ReadWriteOnce는 배 한 척에 연결해요</h3>
<svg class="dg" viewBox="0 0 400 328" role="img" aria-label="두 카드 모두 배 1에 묶음 두 개, 배 2에 묶음 하나가 있고 보관함은 하나다. 위 카드 ReadWriteOnce는 배 1의 두 묶음이 보관함을 읽고 쓰고 배 2의 묶음은 연결하지 못한다. 아래 카드 ReadWriteOncePod는 배 1의 묶음 하나만 읽고 쓰며 나머지 두 묶음은 연결하지 못한다.">
<g class="product-art">
<defs><marker id="pv7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="150" rx="12"/>
<rect class="line" x="10" y="168" width="380" height="150" rx="12"/>
<text class="label center" x="200" y="30">ReadWriteOnce</text>
<text class="label center" x="200" y="188">ReadWriteOncePod</text>
<rect class="line dash" x="20" y="42" width="96" height="108" rx="10"/>
<rect class="line dash" x="300" y="42" width="80" height="108" rx="10"/>
<path class="line" d="M88,66 L172,80" marker-end="url(#pv7)"/>
<path class="line" d="M88,106 L172,92" marker-end="url(#pv7)"/>
<path class="line" d="M322,86 L228,86" marker-end="url(#pv7)"/>
<use href="#clay-container" x="53" y="55" width="34" height="22"/>
<use href="#clay-container" x="53" y="95" width="34" height="22"/>
<use href="#clay-container" x="323" y="75" width="34" height="22"/>
<use href="#clay-locker" x="174" y="60" width="52" height="52"/>
<circle class="bad" cx="272" cy="86" r="11"/><text class="big" x="272" y="87">✕</text>
<text class="chip" x="145" y="52">읽고 쓰기</text>
<text class="chip" x="68" y="138">배 1 묶음 둘</text>
<text class="chip" x="340" y="138">배 2 묶음</text>
<text class="chip" x="200" y="138">보관함</text>
<rect class="line dash" x="20" y="202" width="96" height="108" rx="10"/>
<rect class="line dash" x="300" y="202" width="80" height="108" rx="10"/>
<path class="line" d="M88,226 L172,240" marker-end="url(#pv7)"/>
<path class="line" d="M88,266 L172,252" marker-end="url(#pv7)"/>
<path class="line" d="M322,246 L228,246" marker-end="url(#pv7)"/>
<use href="#clay-container" x="53" y="215" width="34" height="22"/>
<use href="#clay-container" x="53" y="255" width="34" height="22"/>
<use href="#clay-container" x="323" y="235" width="34" height="22"/>
<use href="#clay-locker" x="174" y="220" width="52" height="52"/>
<circle class="bad" cx="272" cy="246" r="11"/><text class="big" x="272" y="247">✕</text>
<text class="chip" x="145" y="212">읽고 쓰기</text>
<text class="chip" x="68" y="298">배 1 묶음 둘</text>
<text class="chip" x="340" y="298">배 2 묶음</text>
<text class="chip" x="200" y="298">보관함</text>
<circle class="bad" cx="130" cy="259" r="13"/><text class="big" x="130" y="260">✕</text>
<text class="alert" x="268" y="62">연결 못 함</text>
<text class="alert" x="268" y="222">연결 못 함</text>
<path class="rule" d="M14,164 L386,164"/>
</g>
</svg>
<ol class="steps">
<li>ReadWriteOnce면 같은 배의 두 묶음은 함께 써요</li>
<li>ReadWriteOncePod면 묶음 하나만 써요</li>
<li>한 묶음만 써야 하는 앱은 뒤의 방식을 골라요</li>
</ol>
<p class="more">여러 배에서 함께 쓰는 ReadWriteMany도 있고 저장 장치마다 지원이 다름 · ReadWriteOncePod는 1.29부터 정식(CSI 볼륨) · 참고: <a href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/#access-modes">접근 모드</a></p>
</section>

<section class="slide">
<h3>묶음마다 보관함이 필요하면 StatefulSet을 써요</h3>
<svg class="dg" viewBox="0 0 400 398" role="img" aria-label="위 카드는 Deployment의 묶음 세 개가 설계에 적힌 같은 신청서 하나를 가리키고 그 신청서는 보관함 하나와 짝이다. 아래 카드는 StatefulSet의 묶음 db-0, db-1, db-2가 각자 자기 신청서를 가리키고 신청서마다 보관함이 하나씩 있으며 데이터는 보관함마다 따로다. 이름은 설명용 예시다.">
<g class="product-art">
<defs><marker id="pv8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="160" rx="12"/>
<rect class="line" x="10" y="178" width="380" height="214" rx="12"/>
<text class="label center" x="200" y="32">Deployment: 신청서 하나를 가리켜요</text>
<text class="label center" x="200" y="200">StatefulSet: 묶음마다 하나씩 써요</text>
<path class="line" d="M84,80 L184,122" marker-end="url(#pv8)"/>
<path class="line" d="M200,86 L200,112" marker-end="url(#pv8)"/>
<path class="line" d="M316,80 L216,122" marker-end="url(#pv8)"/>
<path class="line dash" d="M222,134 L298,134"/>
<use href="#clay-container" x="50" y="53" width="40" height="26"/>
<use href="#clay-container" x="180" y="53" width="40" height="26"/>
<use href="#clay-container" x="310" y="53" width="40" height="26"/>
<use href="#clay-clipboard" x="180" y="114" width="40" height="40"/>
<use href="#clay-locker" x="300" y="114" width="40" height="40"/>
<text class="chip" x="110" y="118">가리킴</text>
<text class="chip" x="260" y="120">짝</text>
<text class="chip" x="200" y="163">신청서</text>
<text class="chip" x="320" y="163">보관함</text>
<path class="line" d="M60,246 L60,266" marker-end="url(#pv8)"/>
<path class="line dash" d="M60,304 L60,324"/>
<use href="#clay-container" x="42" y="216" width="36" height="24"/>
<use href="#clay-clipboard" x="42" y="268" width="36" height="36"/>
<use href="#clay-locker" x="42" y="324" width="36" height="36"/>
<text class="mono small" x="84" y="228" style="text-anchor:start">db-0</text>
<text class="small" x="84" y="286" style="text-anchor:start">신청서</text>
<text class="small" x="84" y="342" style="text-anchor:start">보관함</text>
<path class="line" d="M185,246 L185,266" marker-end="url(#pv8)"/>
<path class="line dash" d="M185,304 L185,324"/>
<use href="#clay-container" x="167" y="216" width="36" height="24"/>
<use href="#clay-clipboard" x="167" y="268" width="36" height="36"/>
<use href="#clay-locker" x="167" y="324" width="36" height="36"/>
<text class="mono small" x="209" y="228" style="text-anchor:start">db-1</text>
<text class="small" x="209" y="286" style="text-anchor:start">신청서</text>
<text class="small" x="209" y="342" style="text-anchor:start">보관함</text>
<path class="line" d="M310,246 L310,266" marker-end="url(#pv8)"/>
<path class="line dash" d="M310,304 L310,324"/>
<use href="#clay-container" x="292" y="216" width="36" height="24"/>
<use href="#clay-clipboard" x="292" y="268" width="36" height="36"/>
<use href="#clay-locker" x="292" y="324" width="36" height="36"/>
<text class="mono small" x="334" y="228" style="text-anchor:start">db-2</text>
<text class="small" x="334" y="286" style="text-anchor:start">신청서</text>
<text class="small" x="334" y="342" style="text-anchor:start">보관함</text>
<text class="chip" x="90" y="256" style="text-anchor:start">가리킴</text>
<text class="chip" x="90" y="314" style="text-anchor:start">짝</text>
<text class="chip" x="200" y="376">데이터는 보관함마다 따로예요</text>
<path class="rule" d="M14,174 L386,174"/>
</g>
</svg>
<ol class="steps">
<li>StatefulSet은 묶음에 고정 번호를 주는 계획표예요</li>
<li>개발자가 적은 틀대로 신청서가 하나씩 생겨요</li>
<li>db-0이 새로 떠도 db-0의 신청서를 써요 (예시)</li>
</ol>
<p class="more">다른 배의 묶음들이 보관함 하나를 함께 쓰려면 ReadWriteMany 같은 방식이 필요 · 보관함끼리 데이터를 저절로 복사하지 않음 · 신청서 틀은 volumeClaimTemplates · 참고: <a href="https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/#stable-storage">StatefulSet의 저장 공간</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">지우기: 신청서를 지우면 보관함은?</h2>

<section class="slide">
<h3>쓰는 중인 신청서는 바로 지워지지 않아요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="위 카드는 개발자가 신청서를 지우라고 했지만 묶음이 그 신청서를 쓰는 중이라 삭제가 미뤄진다. 아래 카드는 그 묶음이 없어지면 앞서 요청한 삭제를 관제실이 마저 처리해 신청서가 지워진다.">
<g class="product-art">
<defs><marker id="pv9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="121" rx="12"/>
<rect class="line" x="10" y="139" width="380" height="121" rx="12"/>
<text class="label center" x="200" y="32">묶음이 쓰는 중</text>
<text class="label center" x="200" y="161">묶음이 없어진 뒤</text>
<path class="line" d="M92,74 L172,74" marker-end="url(#pv9)"/>
<path class="line" d="M306,74 L230,74" marker-end="url(#pv9)"/>
<path class="line" d="M92,203 L172,203" marker-end="url(#pv9)"/>
<use href="#clay-person" x="42" y="50" width="48" height="48"/>
<use href="#clay-clipboard" x="174" y="48" width="52" height="52"/>
<use href="#clay-container" x="310" y="58" width="48" height="32"/>
<use href="#clay-tower" x="42" y="179" width="48" height="48"/>
<use href="#clay-cart" x="174" y="177" width="52" height="52"/>
<circle class="line dash" cx="334" cy="203" r="24"/>
<text class="chip" x="132" y="58">지워</text>
<text class="chip" x="268" y="58">쓰는 중</text>
<text class="chip" x="66" y="114">개발자</text>
<text class="alert" x="200" y="114">신청서 삭제를 미룸</text>
<text class="chip" x="334" y="114">묶음</text>
<text class="chip" x="132" y="187">마저 지움</text>
<text class="chip" x="66" y="243">관제실</text>
<text class="chip" x="200" y="243">신청서 삭제됨</text>
<text class="chip" x="334" y="243">묶음 없음</text>
<path class="rule" d="M14,135 L386,135"/>
</g>
</svg>
<ol class="steps">
<li>묶음이 쓰는 중이면 삭제가 뒤로 미뤄져요</li>
<li>그 묶음이 모두 없어지면 신청서가 지워져요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/#storage-object-in-use-protection">사용 중인 저장 객체 보호</a></p>
</section>

<section class="slide">
<h3>신청 때 만든 보관함은 기본이 함께 삭제예요</h3>
<svg class="dg" viewBox="0 0 400 282" role="img" aria-label="신청서를 지운 뒤를 비교한다. 왼쪽 Delete 정책은 보관함과 실제 저장 장치의 데이터가 함께 지워진다. 오른쪽 Retain 정책은 보관함과 데이터가 남는다.">
<g class="product-art">
<defs><marker id="pv10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="185" height="262" rx="12"/>
<rect class="line" x="205" y="10" width="185" height="262" rx="12"/>
<text class="label center" x="102" y="34">Delete</text>
<text class="label center" x="298" y="34">Retain</text>
<path class="line" d="M102,122 L102,144" marker-end="url(#pv10)"/>
<use href="#clay-clipboard" x="80" y="48" width="44" height="44"/>
<text class="chip" x="102" y="108">신청서를 지움</text>
<use href="#clay-cart" x="72" y="148" width="60" height="60"/>
<path class="line" d="M298,122 L298,144" marker-end="url(#pv10)"/>
<use href="#clay-clipboard" x="276" y="48" width="44" height="44"/>
<text class="chip" x="298" y="108">신청서를 지움</text>
<use href="#clay-locker" x="268" y="148" width="60" height="60"/>
<text class="big" x="102" y="228">보관함 삭제</text>
<text class="big" x="298" y="228">보관함 남음</text>
<text class="alert" x="102" y="254">데이터도 삭제</text>
<text class="chip" x="298" y="254">데이터 남음</text>
<path class="rule" d="M200,14 L200,268"/>
</g>
</svg>
<ol class="steps">
<li>관리자가 회수 정책(reclaimPolicy)을 정해요</li>
<li>보관함 종류에 안 적으면 Delete가 돼요</li>
<li>Retain으로 남은 보관함은 관리자가 손봐야 써요</li>
</ol>
<p class="more">새로 만들 보관함은 StorageClass의 reclaimPolicy, 이미 있는 PV는 PV의 persistentVolumeReclaimPolicy를 봄 · StatefulSet을 지워도 신청서는 기본으로 남음 · 참고: <a href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/#reclaiming">회수 정책</a> · <a href="https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/#persistentvolumeclaim-retention">StatefulSet의 신청서 보존</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 무엇을 담고 무엇을 조심해요?</h2>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="왼쪽 쓰는 경우 카드에는 DB 파일, 사용자가 올린 파일, 쌓인 메시지가 있다. 오른쪽 안 쓰는 경우 카드에는 설정값, 다시 만드는 임시 파일, 앱 코드가 있다.">
<g class="product-art">
<rect class="line" x="10" y="10" width="185" height="230" rx="12"/>
<rect class="line" x="205" y="10" width="185" height="230" rx="12"/>
<text class="label center" x="102" y="36">이럴 때 써요</text>
<text class="label center" x="298" y="36">이럴 땐 안 써요</text>
<use href="#clay-locker" x="70" y="60" width="64" height="64"/>
<use href="#clay-file" x="266" y="60" width="64" height="64"/>
<text class="chip" x="102" y="152">DB 파일</text>
<text class="chip" x="102" y="184">올린 사진</text>
<text class="chip" x="102" y="216">쌓인 메시지</text>
<text class="chip" x="298" y="152">설정값</text>
<text class="chip" x="298" y="184">임시 파일</text>
<text class="chip" x="298" y="216">앱 코드</text>
<path class="rule" d="M200,14 L200,236"/>
</g>
</svg>
<ol class="steps">
<li>다시 만들 수 없는 데이터를 보관함에 둬요</li>
<li>설정값은 안내문(ConfigMap)이 맡아요</li>
<li>앱 코드는 상자 원본(이미지)에 담아요</li>
</ol>
<p class="more">안내문은 <a href="{{ '/2026/12/03/configmap-secret/' | relative_url }}">4편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>쓸 때는 세 가지를 조심해요</h3>
<svg class="dg" viewBox="0 0 400 180" role="img" aria-label="조심할 점 세 가지. 보관함은 백업이 아니고, 중요한 데이터는 회수 정책을 확인하고, 크기는 늘릴 수는 있어도 줄일 수 없다.">
<g class="product-art">
<rect class="line" x="6" y="6" width="124" height="168" rx="12"/>
<rect class="line" x="138" y="6" width="124" height="168" rx="12"/>
<rect class="line" x="270" y="6" width="124" height="168" rx="12"/>
<use href="#clay-file" x="38" y="34" width="60" height="60"/><use href="#clay-warn" x="75" y="34" width="23" height="23"/>
<use href="#clay-cart" x="170" y="34" width="60" height="60"/>
<use href="#clay-disk" x="302" y="34" width="60" height="60"/><use href="#clay-warn" x="339" y="34" width="23" height="23"/>
<text class="big" x="68" y="122">백업</text>
<text class="big" x="200" y="122">회수 정책</text>
<text class="big" x="332" y="122">크기</text>
<text class="chip" x="68" y="152">사본 따로</text>
<text class="chip" x="200" y="152">미리 확인</text>
<text class="chip" x="332" y="152">줄이기 불가</text>
<path class="rule" d="M134,10 L134,170"/>
<path class="rule" d="M266,10 L266,170"/>
</g>
</svg>
<ol class="steps">
<li>지운 파일은 보관함에도 없으니 사본을 둬요</li>
<li>중요한 보관함(PV)의 정책이 Retain인지 봐요</li>
<li>크기 늘리기는 보관함 종류가 허용해야 해요</li>
</ol>
<p class="more">allowVolumeExpansion 설정 · 참고: <a href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/#expanding-persistent-volumes-claims">PVC 크기 늘리기</a> · <a href="https://kubernetes.io/docs/concepts/storage/volume-snapshots/">볼륨 스냅숏</a></p>
</section>
</div>

</div>
