---
layout: post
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
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. 이름 대응: i-tower=tower-control, i-form=file-pen-line, i-file=file-text, i-disk=hard-drive, i-trash=trash-2. -->
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-container" viewBox="0 0 24 24"><path d="M22 7.7c0-.6-.4-1.2-.8-1.5l-6.3-3.9a1.72 1.72 0 0 0-1.7 0l-10.3 6c-.5.2-.9.8-.9 1.4v6.6c0 .5.4 1.2.8 1.5l6.3 3.9a1.72 1.72 0 0 0 1.7 0l10.3-6c.5-.3.9-1 .9-1.5Z"/><path d="M10 21.9V14L2.1 9.1"/><path d="m10 14 11.9-6.9"/><path d="M14 19.8v-8.1"/><path d="M18 17.5V9.4"/></symbol>
<symbol id="i-ship" viewBox="0 0 24 24"><path d="M12 10.189V14"/><path d="M12 2v3"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-8.188-3.639a2 2 0 0 0-1.624 0L3 14a11.6 11.6 0 0 0 2.81 7.76"/><path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></symbol>
<symbol id="i-tower" viewBox="0 0 24 24"><path d="M18.2 12.27 20 6H4l1.8 6.27a1 1 0 0 0 .95.73h10.5a1 1 0 0 0 .96-.73Z"/><path d="M8 13v9"/><path d="M16 22v-9"/><path d="m9 6 1 7"/><path d="m15 6-1 7"/><path d="M12 6V2"/><path d="M13 2h-2"/></symbol>
<symbol id="i-archive" viewBox="0 0 24 24"><rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></symbol>
<symbol id="i-form" viewBox="0 0 24 24"><path d="M14.364 13.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 0 0-3.004-3.004z"/><path d="M14.487 7.858A1 1 0 0 1 14 7V2"/><path d="M20 19.645V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l2.516 2.516"/><path d="M8 18h1"/></symbol>
<symbol id="i-file" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
<symbol id="i-disk" viewBox="0 0 24 24"><path d="M10 16h.01"/><path d="M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><path d="M21.946 12.013H2.054"/><path d="M6 16h.01"/></symbol>
<symbol id="i-trash" viewBox="0 0 24 24"><path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 묶음을 새로 띄우면 파일이 없어요</h2>

<section class="slide">
<h3>상자 안에 쓴 파일은 새 상자에 없어요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="DB 앱 상자 안에 주문 1번부터 3번까지 적혀 있다. 이 묶음이 지워지고 새 묶음의 새 상자가 뜨면 새 상자 안에는 주문 기록이 하나도 없다. 주문 번호는 설명용 예시다.">
<defs><marker id="pv1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="210" rx="12"/>
<path class="line" d="M146,92 L254,92" marker-end="url(#pv1)"/>
<circle class="bad" cx="96" cy="92" r="42"/><use class="ic" href="#i-container" x="70" y="66" width="52" height="52"/>
<circle class="box" cx="304" cy="92" r="42"/><use class="ic" href="#i-container" x="278" y="66" width="52" height="52"/>
<text class="chip" x="200" y="74">새로 띄움</text>
<text class="big" x="96" y="160">지운 묶음</text>
<text class="chip" x="96" y="190">주문 1, 2, 3</text>
<text class="big" x="304" y="160">새 묶음</text>
<text class="alert" x="304" y="190">주문 기록 없음</text>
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
<defs><marker id="pv2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="185" height="230" rx="12"/>
<rect class="line" x="205" y="10" width="185" height="230" rx="12"/>
<text class="label center" x="102" y="34">배 1 멈춤</text>
<text class="label center" x="298" y="34">배 2</text>
<path class="line" d="M102,126 L102,148" marker-end="url(#pv2)"/>
<path class="line" d="M298,126 L298,148" marker-end="url(#pv2)"/>
<circle class="bad blink" cx="102" cy="96" r="28"/><use class="ic" href="#i-container" x="85" y="79" width="34" height="34"/>
<circle class="box" cx="298" cy="96" r="28"/><use class="ic" href="#i-container" x="281" y="79" width="34" height="34"/>
<circle class="new" cx="102" cy="180" r="28"/><use class="ic" href="#i-disk" x="85" y="163" width="34" height="34"/>
<circle class="box" cx="298" cy="180" r="28"/><use class="ic" href="#i-disk" x="281" y="163" width="34" height="34"/>
<text class="chip" x="102" y="58">옛 묶음</text>
<text class="chip" x="298" y="58">새 묶음</text>
<text class="chip" x="140" y="138">적기</text>
<text class="chip" x="336" y="138">찾기</text>
<text class="chip" x="102" y="226">폴더에 기록 있음</text>
<text class="alert" x="298" y="226">폴더가 비었음</text>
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
<defs><marker id="pv3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="136" rx="12"/>
<rect class="line" x="10" y="154" width="380" height="136" rx="12"/>
<text class="label" x="26" y="34">처음: 배 1</text>
<text class="label" x="26" y="178">새로 띄운 뒤: 배 2</text>
<path class="line" d="M128,80 L266,80" marker-end="url(#pv3)"/>
<path class="line" d="M266,224 L128,224" marker-end="url(#pv3)"/>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M128,80 L266,80"/></circle>
<circle class="box" cx="96" cy="80" r="28"/><use class="ic" href="#i-container" x="79" y="63" width="34" height="34"/>
<circle class="new" cx="300" cy="80" r="30"/><use class="ic" href="#i-archive" x="282" y="62" width="36" height="36"/>
<circle class="kafka" cx="96" cy="224" r="28"/><use class="ic" href="#i-container" x="79" y="207" width="34" height="34"/>
<circle class="new" cx="300" cy="224" r="30"/><use class="ic" href="#i-archive" x="282" y="206" width="36" height="36"/>
<text class="chip" x="197" y="64">주문 적기</text>
<text class="chip" x="197" y="208">주문 읽기</text>
<text class="chip" x="96" y="128">배 1의 묶음</text>
<text class="chip" x="300" y="128">보관함</text>
<text class="chip" x="96" y="272">배 2의 새 묶음</text>
<text class="chip" x="300" y="272">같은 보관함</text>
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
<defs><marker id="pv4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<path class="line" d="M92,72 L162,72" marker-end="url(#pv4)"/>
<path class="line" d="M250,172 L214,106" marker-end="url(#pv4)"/>
<path class="line" d="M278,172 L316,104" marker-end="url(#pv4)"/>
<circle class="box" cx="60" cy="72" r="28"/><use class="ic" href="#i-user" x="43" y="55" width="34" height="34"/>
<circle class="kafka" cx="200" cy="72" r="32"/><use class="ic" href="#i-form" x="181" y="53" width="38" height="38"/>
<circle class="new" cx="328" cy="72" r="28"/><use class="ic" href="#i-archive" x="311" y="55" width="34" height="34"/>
<circle class="box" cx="264" cy="196" r="28"/><use class="ic" href="#i-tower" x="247" y="179" width="34" height="34"/>
<text class="chip" x="127" y="54">신청</text>
<text class="chip" x="60" y="120">개발자</text>
<text class="chip" x="162" y="122">10Gi 신청서</text>
<text class="chip" x="356" y="120">보관함</text>
<text class="chip" x="264" y="138">짝지음</text>
<text class="chip" x="330" y="196">관제실</text>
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
<defs><marker id="pv5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="218" rx="12"/>
<path class="line" d="M98,82 L302,82" marker-end="url(#pv5)"/>
<path class="line dash" d="M88,114 L170,162" marker-end="url(#pv5)"/>
<path class="line dash" d="M230,162 L312,114"/>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M98,82 L302,82"/></circle>
<circle class="box" cx="66" cy="92" r="30"/><use class="ic" href="#i-container" x="48" y="74" width="36" height="36"/>
<circle class="new" cx="334" cy="92" r="30"/><use class="ic" href="#i-archive" x="316" y="74" width="36" height="36"/>
<circle class="kafka" cx="200" cy="170" r="28"/><use class="ic" href="#i-form" x="183" y="153" width="34" height="34"/>
<text class="chip" x="200" y="62">/data 폴더에 파일 쓰기</text>
<text class="chip" x="66" y="46">묶음</text>
<text class="chip" x="334" y="46">보관함</text>
<text class="chip" x="92" y="170">이름으로 가리킴</text>
<text class="chip" x="292" y="160">짝</text>
<text class="chip" x="200" y="212">신청서 db-data</text>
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
<defs><marker id="pv6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="136" rx="12"/>
<rect class="line" x="10" y="154" width="380" height="136" rx="12"/>
<text class="label center" x="200" y="32">미리 만들기</text>
<text class="label center" x="200" y="176">신청 때 만들기</text>
<path class="line" d="M98,82 L170,82" marker-end="url(#pv6)"/>
<path class="line dash" d="M302,82 L232,82"/>
<circle class="box" cx="68" cy="82" r="26"/><use class="ic" href="#i-user" x="52" y="66" width="32" height="32"/>
<circle class="new" cx="200" cy="82" r="28"/><use class="ic" href="#i-archive" x="183" y="65" width="34" height="34"/>
<circle class="kafka" cx="332" cy="82" r="26"/><use class="ic" href="#i-form" x="316" y="66" width="32" height="32"/>
<text class="chip" x="134" y="64">미리 만듦</text>
<text class="chip" x="266" y="64">나중에 짝</text>
<text class="chip" x="68" y="126">관리자</text>
<text class="chip" x="200" y="126">보관함</text>
<text class="chip" x="332" y="126">신청서</text>
<path class="line" d="M98,226 L170,226" marker-end="url(#pv6)"/>
<path class="line" d="M230,226 L300,226" marker-end="url(#pv6)"/>
<circle class="kafka" cx="68" cy="226" r="26"/><use class="ic" href="#i-form" x="52" y="210" width="32" height="32"/>
<circle class="box" cx="200" cy="226" r="28"/><use class="ic" href="#i-disk" x="183" y="209" width="34" height="34"/>
<circle class="new" cx="332" cy="226" r="26"/><use class="ic" href="#i-archive" x="316" y="210" width="32" height="32"/>
<text class="chip" x="134" y="208">보고</text>
<text class="chip" x="266" y="208">새로 만듦</text>
<text class="chip" x="68" y="270">먼저 온 신청서</text>
<text class="chip" x="200" y="270">만드는 프로그램</text>
<text class="chip" x="332" y="270">새 보관함</text>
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
<circle class="box" cx="70" cy="66" r="17"/><use class="ic" href="#i-container" x="59" y="55" width="22" height="22"/>
<circle class="box" cx="70" cy="106" r="17"/><use class="ic" href="#i-container" x="59" y="95" width="22" height="22"/>
<circle class="box" cx="340" cy="86" r="17"/><use class="ic" href="#i-container" x="329" y="75" width="22" height="22"/>
<circle class="new" cx="200" cy="86" r="26"/><use class="ic" href="#i-archive" x="184" y="70" width="32" height="32"/>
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
<circle class="box" cx="70" cy="226" r="17"/><use class="ic" href="#i-container" x="59" y="215" width="22" height="22"/>
<circle class="box" cx="70" cy="266" r="17"/><use class="ic" href="#i-container" x="59" y="255" width="22" height="22"/>
<circle class="box" cx="340" cy="246" r="17"/><use class="ic" href="#i-container" x="329" y="235" width="22" height="22"/>
<circle class="new" cx="200" cy="246" r="26"/><use class="ic" href="#i-archive" x="184" y="230" width="32" height="32"/>
<circle class="bad" cx="272" cy="246" r="11"/><text class="big" x="272" y="247">✕</text>
<text class="chip" x="145" y="212">읽고 쓰기</text>
<text class="chip" x="68" y="298">배 1 묶음 둘</text>
<text class="chip" x="340" y="298">배 2 묶음</text>
<text class="chip" x="200" y="298">보관함</text>
<circle class="bad" cx="130" cy="259" r="13"/><text class="big" x="130" y="260">✕</text>
<text class="alert" x="268" y="62">연결 못 함</text>
<text class="alert" x="268" y="222">연결 못 함</text>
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
<defs><marker id="pv8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="160" rx="12"/>
<rect class="line" x="10" y="178" width="380" height="214" rx="12"/>
<text class="label center" x="200" y="32">Deployment: 신청서 하나를 가리켜요</text>
<text class="label center" x="200" y="200">StatefulSet: 묶음마다 하나씩 써요</text>
<path class="line" d="M84,80 L184,122" marker-end="url(#pv8)"/>
<path class="line" d="M200,86 L200,112" marker-end="url(#pv8)"/>
<path class="line" d="M316,80 L216,122" marker-end="url(#pv8)"/>
<path class="line dash" d="M222,134 L298,134"/>
<circle class="box" cx="70" cy="66" r="20"/><use class="ic" href="#i-container" x="58" y="54" width="24" height="24"/>
<circle class="box" cx="200" cy="66" r="20"/><use class="ic" href="#i-container" x="188" y="54" width="24" height="24"/>
<circle class="box" cx="330" cy="66" r="20"/><use class="ic" href="#i-container" x="318" y="54" width="24" height="24"/>
<circle class="kafka" cx="200" cy="134" r="20"/><use class="ic" href="#i-form" x="188" y="122" width="24" height="24"/>
<circle class="new" cx="320" cy="134" r="20"/><use class="ic" href="#i-archive" x="308" y="122" width="24" height="24"/>
<text class="chip" x="110" y="118">가리킴</text>
<text class="chip" x="260" y="120">짝</text>
<text class="chip" x="200" y="163">신청서</text>
<text class="chip" x="320" y="163">보관함</text>
<path class="line" d="M60,246 L60,266" marker-end="url(#pv8)"/>
<path class="line dash" d="M60,304 L60,324"/>
<circle class="box" cx="60" cy="228" r="18"/><use class="ic" href="#i-container" x="49" y="217" width="22" height="22"/>
<circle class="kafka" cx="60" cy="286" r="18"/><use class="ic" href="#i-form" x="49" y="275" width="22" height="22"/>
<circle class="new" cx="60" cy="342" r="18"/><use class="ic" href="#i-archive" x="49" y="331" width="22" height="22"/>
<text class="mono small" x="84" y="228" style="text-anchor:start">db-0</text>
<text class="small" x="84" y="286" style="text-anchor:start">신청서</text>
<text class="small" x="84" y="342" style="text-anchor:start">보관함</text>
<path class="line" d="M185,246 L185,266" marker-end="url(#pv8)"/>
<path class="line dash" d="M185,304 L185,324"/>
<circle class="box" cx="185" cy="228" r="18"/><use class="ic" href="#i-container" x="174" y="217" width="22" height="22"/>
<circle class="kafka" cx="185" cy="286" r="18"/><use class="ic" href="#i-form" x="174" y="275" width="22" height="22"/>
<circle class="new" cx="185" cy="342" r="18"/><use class="ic" href="#i-archive" x="174" y="331" width="22" height="22"/>
<text class="mono small" x="209" y="228" style="text-anchor:start">db-1</text>
<text class="small" x="209" y="286" style="text-anchor:start">신청서</text>
<text class="small" x="209" y="342" style="text-anchor:start">보관함</text>
<path class="line" d="M310,246 L310,266" marker-end="url(#pv8)"/>
<path class="line dash" d="M310,304 L310,324"/>
<circle class="box" cx="310" cy="228" r="18"/><use class="ic" href="#i-container" x="299" y="217" width="22" height="22"/>
<circle class="kafka" cx="310" cy="286" r="18"/><use class="ic" href="#i-form" x="299" y="275" width="22" height="22"/>
<circle class="new" cx="310" cy="342" r="18"/><use class="ic" href="#i-archive" x="299" y="331" width="22" height="22"/>
<text class="mono small" x="334" y="228" style="text-anchor:start">db-2</text>
<text class="small" x="334" y="286" style="text-anchor:start">신청서</text>
<text class="small" x="334" y="342" style="text-anchor:start">보관함</text>
<text class="chip" x="90" y="256" style="text-anchor:start">가리킴</text>
<text class="chip" x="90" y="314" style="text-anchor:start">짝</text>
<text class="chip" x="200" y="376">데이터는 보관함마다 따로예요</text>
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
<defs><marker id="pv9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="121" rx="12"/>
<rect class="line" x="10" y="139" width="380" height="121" rx="12"/>
<text class="label center" x="200" y="32">묶음이 쓰는 중</text>
<text class="label center" x="200" y="161">묶음이 없어진 뒤</text>
<path class="line" d="M92,74 L172,74" marker-end="url(#pv9)"/>
<path class="line" d="M306,74 L230,74" marker-end="url(#pv9)"/>
<path class="line" d="M92,203 L172,203" marker-end="url(#pv9)"/>
<circle class="box" cx="66" cy="74" r="24"/><use class="ic" href="#i-user" x="51" y="59" width="30" height="30"/>
<circle class="kafka" cx="200" cy="74" r="26"/><use class="ic" href="#i-form" x="184" y="58" width="32" height="32"/>
<circle class="box" cx="334" cy="74" r="24"/><use class="ic" href="#i-container" x="319" y="59" width="30" height="30"/>
<circle class="box" cx="66" cy="203" r="24"/><use class="ic" href="#i-tower" x="51" y="188" width="30" height="30"/>
<circle class="bad" cx="200" cy="203" r="26"/><use class="ic" href="#i-trash" x="184" y="187" width="32" height="32"/>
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
<defs><marker id="pv10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="185" height="262" rx="12"/>
<rect class="line" x="205" y="10" width="185" height="262" rx="12"/>
<text class="label center" x="102" y="34">Delete</text>
<text class="label center" x="298" y="34">Retain</text>
<path class="line" d="M102,122 L102,144" marker-end="url(#pv10)"/>
<circle class="kafka" cx="102" cy="70" r="22"/><use class="ic" href="#i-form" x="88" y="56" width="28" height="28"/>
<text class="chip" x="102" y="108">신청서를 지움</text>
<circle class="bad" cx="102" cy="178" r="30"/><use class="ic" href="#i-trash" x="83" y="159" width="38" height="38"/>
<path class="line" d="M298,122 L298,144" marker-end="url(#pv10)"/>
<circle class="kafka" cx="298" cy="70" r="22"/><use class="ic" href="#i-form" x="284" y="56" width="28" height="28"/>
<text class="chip" x="298" y="108">신청서를 지움</text>
<circle class="new" cx="298" cy="178" r="30"/><use class="ic" href="#i-archive" x="279" y="159" width="38" height="38"/>
<text class="big" x="102" y="228">보관함 삭제</text>
<text class="big" x="298" y="228">보관함 남음</text>
<text class="alert" x="102" y="254">데이터도 삭제</text>
<text class="chip" x="298" y="254">데이터 남음</text>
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
<rect class="line" x="10" y="10" width="185" height="230" rx="12"/>
<rect class="line" x="205" y="10" width="185" height="230" rx="12"/>
<text class="label center" x="102" y="36">이럴 때 써요</text>
<text class="label center" x="298" y="36">이럴 땐 안 써요</text>
<circle class="new" cx="102" cy="92" r="32"/><use class="ic" href="#i-archive" x="82" y="72" width="40" height="40"/>
<circle class="box" cx="298" cy="92" r="32"/><use class="ic" href="#i-file" x="278" y="72" width="40" height="40"/>
<text class="chip" x="102" y="152">DB 파일</text>
<text class="chip" x="102" y="184">올린 사진</text>
<text class="chip" x="102" y="216">쌓인 메시지</text>
<text class="chip" x="298" y="152">설정값</text>
<text class="chip" x="298" y="184">임시 파일</text>
<text class="chip" x="298" y="216">앱 코드</text>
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
<rect class="line" x="6" y="6" width="124" height="168" rx="12"/>
<rect class="line" x="138" y="6" width="124" height="168" rx="12"/>
<rect class="line" x="270" y="6" width="124" height="168" rx="12"/>
<circle class="bad" cx="68" cy="64" r="30"/><use class="ic" href="#i-file" x="50" y="46" width="36" height="36"/>
<circle class="bad" cx="200" cy="64" r="30"/><use class="ic" href="#i-trash" x="182" y="46" width="36" height="36"/>
<circle class="bad" cx="332" cy="64" r="30"/><use class="ic" href="#i-disk" x="314" y="46" width="36" height="36"/>
<text class="big" x="68" y="122">백업</text>
<text class="big" x="200" y="122">회수 정책</text>
<text class="big" x="332" y="122">크기</text>
<text class="chip" x="68" y="152">사본 따로</text>
<text class="chip" x="200" y="152">미리 확인</text>
<text class="chip" x="332" y="152">줄이기 불가</text>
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
