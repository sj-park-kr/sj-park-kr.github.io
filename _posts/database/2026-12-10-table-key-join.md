---
layout: post
title: "DB 테이블은 왜 나눌까? 가게 장부로 이해하는 기본 키·외래 키·조인"
description: "데이터베이스 테이블은 왜 나눌까? 정규화, 기본 키·외래 키의 뜻, 조인(JOIN)과 LEFT JOIN으로 다시 잇는 법, 언제 나누고 무엇을 조심하는지 그림으로 설명합니다."
date: 2026-12-10 22:20:00 +0900
series: database
episode: 2
summary: "장부(데이터베이스)에는 손님·상품·주문을 표로 나눠 한 번씩만 적고, 번호(키)로 가리켜 둬요. 볼 때는 번호가 같은 줄끼리 이어(조인) 보여 줘요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-x=circle-x. -->
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-key-round" viewBox="0 0 24 24"><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM15 9l-6 6M9 9l6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 한 표에 다 적으면 어긋나요</h2>

<section class="slide">
<h3>한 표에 다 적으면 같은 주소를 또 적어요</h3>
<svg class="dg" viewBox="0 0 400 214" role="img" aria-label="주문, 손님, 주소, 상품 칸이 있는 표 하나. 101번 주문은 민지, 부산, 우산이고 102번 주문은 민지, 부산, 장화이고 103번 주문은 준호, 대구, 우산이다. 민지와 부산이 두 줄에 똑같이 적혀 있다. 이름과 숫자는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="202" rx="12"/>
<text class="small" x="54" y="34">주문</text><text class="small" x="136" y="34">손님</text><text class="small" x="234" y="34">손님 주소</text><text class="small" x="334" y="34">상품</text>
<rect class="box" x="18" y="44" width="364" height="34" rx="6"/><rect class="box" x="18" y="84" width="364" height="34" rx="6"/><rect class="box" x="18" y="124" width="364" height="34" rx="6"/>
<rect class="bad" x="100" y="48" width="170" height="26" rx="6"/><rect class="bad" x="100" y="88" width="170" height="26" rx="6"/>
<text class="chip" x="54" y="66">101</text><text class="chip" x="136" y="66">민지</text><text class="chip" x="234" y="66">부산</text><text class="chip" x="334" y="66">우산</text>
<text class="chip" x="54" y="106">102</text><text class="chip" x="136" y="106">민지</text><text class="chip" x="234" y="106">부산</text><text class="chip" x="334" y="106">장화</text>
<text class="chip" x="54" y="146">103</text><text class="chip" x="136" y="146">준호</text><text class="chip" x="234" y="146">대구</text><text class="chip" x="334" y="146">우산</text>
<text class="alert" x="200" y="190">민지의 주소가 두 번 적혀 있어요</text>
</svg>
<ol class="steps">
<li>점원(서버 앱)은 주문마다 한 줄을 통째로 적어요</li>
<li>민지가 100번 주문하면 주소도 100번 적혀요 (예시)</li>
</ol>
<p class="more">점원·장부지기·장부 이야기는 <a href="{{ '/2026/12/08/why-database/' | relative_url }}">1편 데이터베이스</a>에서 시작해요</p>
</section>

<section class="slide">
<h3>한 줄만 고치면 주소가 두 개가 돼요</h3>
<svg class="dg" viewBox="0 0 400 214" role="img" aria-label="같은 표에서 민지가 서울로 이사한 뒤 102번 줄의 주소만 서울로 고쳤다. 101번 줄의 민지 주소는 부산 그대로라 민지의 주소가 두 개가 되었다">
<rect class="line" x="6" y="6" width="388" height="202" rx="12"/>
<text class="small" x="54" y="34">주문</text><text class="small" x="136" y="34">손님</text><text class="small" x="234" y="34">손님 주소</text><text class="small" x="334" y="34">상품</text>
<rect class="box" x="18" y="44" width="364" height="34" rx="6"/><rect class="box" x="18" y="84" width="364" height="34" rx="6"/><rect class="box" x="18" y="124" width="364" height="34" rx="6"/>
<rect class="bad" x="198" y="48" width="72" height="26" rx="6"/><rect class="new" x="198" y="88" width="72" height="26" rx="6"/>
<text class="chip" x="54" y="66">101</text><text class="chip" x="136" y="66">민지</text><text class="chip" x="234" y="66">부산</text><text class="chip" x="334" y="66">우산</text>
<text class="chip" x="54" y="106">102</text><text class="chip" x="136" y="106">민지</text><text class="chip" x="234" y="106">서울</text><text class="chip" x="334" y="106">장화</text>
<text class="chip" x="54" y="146">103</text><text class="chip" x="136" y="146">준호</text><text class="chip" x="234" y="146">대구</text><text class="chip" x="334" y="146">우산</text>
<text class="alert" x="200" y="190">민지는 부산에 살까요, 서울에 살까요?</text>
</svg>
<ol class="steps">
<li>민지가 이사해 점원이 102번 줄만 고쳤어요</li>
<li>장부지기(DBMS)는 어느 쪽이 맞는지 몰라요</li>
<li>101번 주문에는 민지의 옛 주소가 남아요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">나누기: 한 번만 적고 번호로 가리켜요</h2>

<section class="slide">
<h3>손님과 상품과 주문은 표를 따로 둬요</h3>
<svg class="dg" viewBox="0 0 400 292" role="img" aria-label="표 세 개. 손님 표에는 민지 서울, 준호 대구가 한 줄씩 있다. 상품 표에는 우산 5000원, 장화 9000원이 있다. 주문 표에는 주문 101, 102, 103이 있고 누가 무엇을 샀는지 칸은 아직 물음표다. 이름과 숫자는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="280" rx="12"/>
<rect class="box" x="18" y="18" width="176" height="112" rx="10"/>
<text class="label center" x="106" y="40">손님 표</text><text class="small" x="62" y="62">이름</text><text class="small" x="150" y="62">주소</text>
<text class="chip" x="62" y="88">민지</text><text class="chip" x="150" y="88">서울</text><text class="chip" x="62" y="114">준호</text><text class="chip" x="150" y="114">대구</text>
<rect class="box" x="206" y="18" width="176" height="112" rx="10"/>
<text class="label center" x="294" y="40">상품 표</text><text class="small" x="250" y="62">이름</text><text class="small" x="338" y="62">가격</text>
<text class="chip" x="250" y="88">우산</text><text class="chip" x="338" y="88">5000원</text><text class="chip" x="250" y="114">장화</text><text class="chip" x="338" y="114">9000원</text>
<rect class="box" x="18" y="142" width="364" height="132" rx="10"/>
<text class="label center" x="200" y="164">주문 표</text><text class="small" x="106" y="186">주문 번호</text><text class="small" x="294" y="186">누가 무엇을?</text>
<text class="chip" x="106" y="212">101</text><text class="chip" x="294" y="212">?</text><text class="chip" x="106" y="236">102</text><text class="chip" x="294" y="236">?</text><text class="chip" x="106" y="260">103</text><text class="chip" x="294" y="260">?</text>
</svg>
<ol class="steps">
<li>표(테이블) 하나에는 한 종류만 담아요</li>
<li>민지의 주소는 이제 한 곳에만 있어요</li>
<li>중복을 줄이려고 표를 나누는 게 정규화예요</li>
</ol>
<p class="more">참고: <a href="https://learn.microsoft.com/en-us/previous-versions/troubleshoot/microsoft-365/microsoft-365-apps/access/database-normalization-description">Microsoft: 데이터베이스 정규화</a></p>
</section>

<section class="slide">
<h3>줄마다 겹치지 않는 번호를 붙여요</h3>
<svg class="dg" viewBox="0 0 400 344" role="img" aria-label="손님 표에 이름이 민지인 새 손님이 와서 민지가 두 명이다. 위 이름으로 가리키면 장부지기가 민지를 찾을 때 서울의 민지와 인천의 민지 두 줄이 걸려 어느 쪽인지 모른다. 아래 번호로 가리키면 장부지기가 3번을 찾아 인천의 민지 한 줄만 걸린다. 이름은 설명용 예시다">
<defs><marker id="tk1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="162" rx="12"/>
<text class="label center" x="200" y="28">이름으로 가리키면</text>
<circle class="kafka" cx="44" cy="100" r="22"/><use class="ic" href="#i-user-round" x="30" y="86" width="28" height="28"/><text class="chip" x="44" y="144">장부지기</text>
<path class="line" d="M70,92 L196,74" marker-end="url(#tk1)"/><path class="line" d="M70,108 L196,142" marker-end="url(#tk1)"/><text class="chip" x="116" y="68">민지 찾기</text><text class="alert" x="142" y="108">어느 민지?</text>
<text class="small" x="220" y="52">번호</text><text class="small" x="280" y="52">이름</text><text class="small" x="346" y="52">주소</text>
<rect class="bad" x="198" y="60" width="184" height="28" rx="6"/><rect class="box" x="198" y="94" width="184" height="28" rx="6"/><rect class="bad" x="198" y="128" width="184" height="28" rx="6"/>
<text class="chip" x="220" y="79">1</text><text class="chip" x="280" y="79">민지</text><text class="chip" x="346" y="79">서울</text>
<text class="chip" x="220" y="113">2</text><text class="chip" x="280" y="113">준호</text><text class="chip" x="346" y="113">대구</text>
<text class="chip" x="220" y="147">3</text><text class="chip" x="280" y="147">민지</text><text class="chip" x="346" y="147">인천</text>
<rect class="line" x="6" y="176" width="388" height="162" rx="12"/>
<text class="label center" x="200" y="198">번호로 가리키면</text>
<circle class="kafka" cx="44" cy="270" r="22"/><use class="ic" href="#i-user-round" x="30" y="256" width="28" height="28"/><text class="chip" x="44" y="314">장부지기</text>
<path class="line" d="M70,272 L196,310" marker-end="url(#tk1)"/><text class="chip" x="130" y="268">3번 찾기</text><text class="small" x="112" y="322">딱 한 줄</text>
<text class="small" x="220" y="222">번호</text><text class="small" x="280" y="222">이름</text><text class="small" x="346" y="222">주소</text>
<rect class="box" x="198" y="230" width="184" height="28" rx="6"/><rect class="box" x="198" y="264" width="184" height="28" rx="6"/><rect class="new" x="198" y="298" width="184" height="28" rx="6"/>
<text class="chip" x="220" y="249">1</text><text class="chip" x="280" y="249">민지</text><text class="chip" x="346" y="249">서울</text>
<text class="chip" x="220" y="283">2</text><text class="chip" x="280" y="283">준호</text><text class="chip" x="346" y="283">대구</text>
<text class="chip" x="220" y="317">3</text><text class="chip" x="280" y="317">민지</text><text class="chip" x="346" y="317">인천</text>
<path class="rule" d="M12,172 L388,172"/></svg>
<ol class="steps">
<li>이 표에서는 손님을 한 명씩 구별하는 번호가 기본 키예요</li>
<li>장부지기는 번호가 없거나 겹치는 손님을 등록하지 않아요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-PRIMARY-KEYS">PostgreSQL: 기본 키(primary key)</a></p>
</section>

<section class="slide">
<h3>주문에는 손님 정보 대신 번호를 적어요</h3>
<svg class="dg" viewBox="0 0 400 232" role="img" aria-label="왼쪽 주문 표의 101번과 102번 주문에는 손님 번호 1이, 103번 주문에는 손님 번호 2가 적혀 있다. 화살표가 그 번호에서 오른쪽 손님 표의 1번 민지 서울 줄과 2번 준호 대구 줄을 가리킨다. 주문 표의 손님 번호 칸은 외래 키이고 손님 표의 번호 칸은 기본 키다">
<defs><marker id="tk2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="220" rx="12"/>
<text class="label center" x="86" y="30">주문 표</text><text class="label center" x="312" y="30">손님 표</text>
<text class="small" x="48" y="58">주문</text><text class="small" x="124" y="58">손님 번호</text>
<rect class="box" x="18" y="70" width="146" height="30" rx="6"/><rect class="box" x="18" y="106" width="146" height="30" rx="6"/><rect class="box" x="18" y="142" width="146" height="30" rx="6"/>
<rect class="kafka" x="100" y="73" width="48" height="24" rx="5"/><rect class="kafka" x="100" y="109" width="48" height="24" rx="5"/><rect class="kafka" x="100" y="145" width="48" height="24" rx="5"/>
<text class="chip" x="48" y="90">101</text><text class="chip" x="124" y="90">1</text><text class="chip" x="48" y="126">102</text><text class="chip" x="124" y="126">1</text><text class="chip" x="48" y="162">103</text><text class="chip" x="124" y="162">2</text>
<text class="small" x="252" y="74">번호</text><text class="small" x="304" y="74">이름</text><text class="small" x="354" y="74">주소</text>
<rect class="box" x="232" y="88" width="150" height="30" rx="6"/><rect class="box" x="232" y="142" width="150" height="30" rx="6"/>
<rect class="kafka" x="236" y="91" width="32" height="24" rx="5"/><rect class="kafka" x="236" y="145" width="32" height="24" rx="5"/>
<text class="chip" x="252" y="108">1</text><text class="chip" x="304" y="108">민지</text><text class="chip" x="354" y="108">서울</text>
<text class="chip" x="252" y="162">2</text><text class="chip" x="304" y="162">준호</text><text class="chip" x="354" y="162">대구</text>
<path class="line" d="M148,85 L234,100" marker-end="url(#tk2)"/><path class="line" d="M148,121 L234,106" marker-end="url(#tk2)"/><path class="line" d="M148,157 L234,157" marker-end="url(#tk2)"/>
<text class="chip" x="198" y="70">가리켜요</text>
<text class="chip" x="124" y="204">외래 키</text><text class="chip" x="252" y="204">기본 키</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M148,85 L234,100"/></circle>
</svg>
<ol class="steps">
<li>다른 표의 키를 가리키는 칸이 외래 키예요</li>
<li>개발자가 표를 만들 때 외래 키라고 정해요</li>
<li>민지가 이사해도 주문 표는 그대로예요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/tutorial-fk.html">PostgreSQL: 외래 키(foreign key)</a></p>
</section>

<section class="slide">
<h3>없는 줄은 가리키지 못하게 막아요</h3>
<svg class="dg" viewBox="0 0 400 328" role="img" aria-label="두 가지 거절을 위아래로 보여 준다. 위에서는 점원이 없는 손님 9번의 주문을 적어 달라고 하지만 손님 표에는 1번과 2번만 있어 장부지기가 거절하고 오류를 돌려준다. 아래에서는 점원이 1번 손님을 지워 달라고 하지만 손님 번호가 외래 키로 등록돼 있고 주문 101과 102가 1번을 사용 중이라 장부지기가 거절하고 오류를 돌려준다">
<defs><marker id="tk3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="154" rx="12"/>
<text class="label center" x="200" y="28">없는 손님의 주문 적기</text>
<circle class="box" cx="42" cy="90" r="22"/><use class="ic" href="#i-server" x="28" y="76" width="28" height="28"/><text class="chip" x="42" y="136">점원</text>
<path class="line" d="M68,76 L178,76" marker-end="url(#tk3)"/><text class="chip" x="122" y="54">9번 손님 주문</text><circle class="bad" cx="122" cy="76" r="10"/><use class="ic" href="#i-x" x="115" y="69" width="14" height="14"/>
<path class="line" d="M178,106 L68,106" marker-end="url(#tk3)"/><text class="alert" x="122" y="126">오류</text>
<circle class="kafka" cx="208" cy="90" r="24"/><use class="ic" href="#i-user-round" x="193" y="75" width="30" height="30"/><text class="chip" x="208" y="136">장부지기</text>
<rect class="box" x="260" y="42" width="124" height="104" rx="8"/><text class="chip" x="322" y="64">손님 표</text><text class="small" x="322" y="94">1 민지</text><text class="small" x="322" y="116">2 준호</text><text class="alert" x="322" y="138">9번은 없음</text>
<rect class="line" x="6" y="168" width="388" height="154" rx="12"/>
<text class="label center" x="200" y="190">주문한 손님 지우기</text>
<circle class="box" cx="42" cy="252" r="22"/><use class="ic" href="#i-server" x="28" y="238" width="28" height="28"/><text class="chip" x="42" y="298">점원</text>
<path class="line" d="M68,238 L178,238" marker-end="url(#tk3)"/><text class="chip" x="122" y="216">1번 손님 지워</text><circle class="bad" cx="122" cy="238" r="10"/><use class="ic" href="#i-x" x="115" y="231" width="14" height="14"/>
<path class="line" d="M178,268 L68,268" marker-end="url(#tk3)"/><text class="alert" x="122" y="288">오류</text>
<circle class="kafka" cx="208" cy="252" r="24"/><use class="ic" href="#i-user-round" x="193" y="237" width="30" height="30"/><text class="chip" x="208" y="298">장부지기</text>
<rect class="box" x="260" y="204" width="124" height="104" rx="8"/><text class="chip" x="322" y="226">외래 키 등록</text><text class="small" x="322" y="248">손님 번호는</text><text class="small" x="322" y="266">손님 표에 필수</text><text class="alert" x="322" y="286">101·102가</text><text class="alert" x="322" y="302">1번 사용 중</text>
<path class="rule" d="M12,164 L388,164"/></svg>
<ol class="steps">
<li>주문의 손님 번호를 외래 키로 등록했어요</li>
<li>1번 손님의 주문이 남아 있어 손님을 지울 수 없어요</li>
<li>설정에 따라 손님을 지울 때 주문도 함께 지워져요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK">PostgreSQL: 지울 때의 동작(ON DELETE)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">잇기: 읽을 때 번호로 다시 모아요</h2>

<section class="slide">
<h3>여러 상품은 주문 상품 표에 나눠 적어요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="가운데 주문 상품 표에는 주문 104와 장화 8번, 주문 104와 우산 7번, 주문 101과 우산 7번이 한 줄씩 있다. 각 줄의 주문 번호는 왼쪽 주문 표를, 상품 번호는 오른쪽 상품 표를 가리킨다. 번호는 설명용 예시다">
<defs><marker id="tk4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<text class="label center" x="48" y="30">주문</text><text class="label center" x="200" y="30">주문 상품</text><text class="label center" x="350" y="30">상품</text>
<text class="small" x="166" y="56">주문</text><text class="small" x="234" y="56">상품</text>
<rect class="kafka" x="132" y="66" width="136" height="30" rx="6"/><rect class="kafka" x="132" y="104" width="136" height="30" rx="6"/><rect class="kafka" x="132" y="142" width="136" height="30" rx="6"/>
<text class="chip" x="166" y="86">104</text><text class="chip" x="234" y="86">8</text><text class="chip" x="166" y="124">104</text><text class="chip" x="234" y="124">7</text><text class="chip" x="166" y="162">101</text><text class="chip" x="234" y="162">7</text>
<rect class="box" x="18" y="82" width="60" height="30" rx="6"/><text class="chip" x="48" y="101">104</text>
<rect class="box" x="18" y="142" width="60" height="30" rx="6"/><text class="chip" x="48" y="162">101</text>
<rect class="box" x="316" y="66" width="68" height="30" rx="6"/><text class="chip" x="350" y="86">8 장화</text>
<rect class="box" x="316" y="124" width="68" height="30" rx="6"/><text class="chip" x="350" y="144">7 우산</text>
<path class="line" d="M132,81 L80,94" marker-end="url(#tk4)"/><path class="line" d="M132,119 L80,101" marker-end="url(#tk4)"/><path class="line" d="M132,157 L80,157" marker-end="url(#tk4)"/>
<path class="line" d="M268,81 L314,81" marker-end="url(#tk4)"/><path class="line" d="M268,119 L314,134" marker-end="url(#tk4)"/><path class="line" d="M268,157 L314,144" marker-end="url(#tk4)"/>
<text class="small" x="106" y="188">← 가리켜요</text><text class="small" x="294" y="188">가리켜요 →</text><text class="small" x="200" y="206">산 상품 하나가 한 줄</text>
</svg>
<ol class="steps">
<li>104번 주문에는 장화와 우산이 함께 들어 있어요 (예시)</li>
<li>상품이 늘면 칸이 아니라 줄이 늘어요</li>
<li>두 표를 잇는 이런 표가 연결 표예요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK">PostgreSQL: order_items 표 예시</a></p>
</section>

<section class="slide">
<h3>조인은 번호가 같은 줄끼리 이어 보여 줘요</h3>
<svg class="dg" viewBox="0 0 400 358" role="img" aria-label="주문 표의 손님 번호와 손님 표의 번호가 같은 줄끼리 장부지기가 이어 준다. 결과는 101 민지 서울, 102 민지 서울, 103 준호 대구 세 줄이다">
<defs><marker id="tk5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="346" rx="12"/>
<rect class="box" x="18" y="18" width="150" height="104" rx="8"/>
<text class="chip" x="93" y="38">주문 표</text><text class="small" x="93" y="64">101 · 손님 1</text><text class="small" x="93" y="88">102 · 손님 1</text><text class="small" x="93" y="112">103 · 손님 2</text>
<rect class="box" x="232" y="18" width="150" height="104" rx="8"/>
<text class="chip" x="307" y="38">손님 표</text><text class="small" x="307" y="64">1 · 민지 · 서울</text><text class="small" x="307" y="88">2 · 준호 · 대구</text>
<text class="chip" x="200" y="164">손님 번호가 같은 줄끼리</text>
<path class="line" d="M200,190 L200,218" marker-end="url(#tk5)"/><text class="chip" x="284" y="208">장부지기가 이어요</text>
<rect class="new" x="42" y="228" width="316" height="112" rx="10"/>
<text class="small" x="102" y="248">주문</text><text class="small" x="200" y="248">이름</text><text class="small" x="298" y="248">주소</text>
<text class="chip" x="102" y="274">101</text><text class="chip" x="200" y="274">민지</text><text class="chip" x="298" y="274">서울</text>
<text class="chip" x="102" y="300">102</text><text class="chip" x="200" y="300">민지</text><text class="chip" x="298" y="300">서울</text>
<text class="chip" x="102" y="326">103</text><text class="chip" x="200" y="326">준호</text><text class="chip" x="298" y="326">대구</text>
<circle class="packet" r="5"><animateMotion dur="1.4s" repeatCount="indefinite" path="M200,190 L200,218"/></circle>
</svg>
<ol class="steps">
<li>점원이 장부지기에게 조인(JOIN)을 부탁해요</li>
<li>민지 주소는 손님 표에 한 번만 저장돼 있어요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/tutorial-join.html">PostgreSQL: 표 잇기(join)</a></p>
</section>

<section class="slide">
<h3>LEFT JOIN은 주문 없는 손님까지 보여 줘요</h3>
<svg class="dg" viewBox="0 0 400 356" role="img" aria-label="손님 민지, 준호, 서아 중 서아는 주문한 적이 없다. 위 JOIN 결과는 민지 101, 민지 102, 준호 103 세 줄이고 서아는 빠진다. 아래 손님 표를 왼쪽에 둔 LEFT JOIN 결과는 같은 세 줄에 서아 줄이 더 있고 주문 칸은 비어 있다. 이름은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="168" rx="12"/>
<text class="label center" x="200" y="28">JOIN: 짝이 있는 줄만</text>
<text class="small" x="130" y="50">손님</text><text class="small" x="270" y="50">주문</text>
<rect class="box" x="60" y="58" width="280" height="24" rx="5"/><rect class="box" x="60" y="86" width="280" height="24" rx="5"/><rect class="box" x="60" y="114" width="280" height="24" rx="5"/><rect class="line dash" x="60" y="142" width="280" height="24" rx="5"/>
<text class="chip" x="130" y="75">민지</text><text class="chip" x="270" y="75">101</text><text class="chip" x="130" y="103">민지</text><text class="chip" x="270" y="103">102</text><text class="chip" x="130" y="131">준호</text><text class="chip" x="270" y="131">103</text><text class="alert" x="200" y="159">주문 없는 서아는 빠져요</text>
<rect class="line" x="6" y="182" width="388" height="168" rx="12"/>
<text class="label center" x="200" y="204">LEFT JOIN: 손님은 모두</text>
<text class="small" x="130" y="226">손님</text><text class="small" x="270" y="226">주문</text>
<rect class="box" x="60" y="234" width="280" height="24" rx="5"/><rect class="box" x="60" y="262" width="280" height="24" rx="5"/><rect class="box" x="60" y="290" width="280" height="24" rx="5"/><rect class="new" x="60" y="318" width="280" height="24" rx="5"/>
<text class="chip" x="130" y="251">민지</text><text class="chip" x="270" y="251">101</text><text class="chip" x="130" y="279">민지</text><text class="chip" x="270" y="279">102</text><text class="chip" x="130" y="307">준호</text><text class="chip" x="270" y="307">103</text><text class="chip" x="130" y="335">서아</text><text class="chip" x="270" y="335">비어 있음</text>
<path class="rule" d="M12,178 L388,178"/></svg>
<ol class="steps">
<li>손님 표를 먼저 적고 LEFT JOIN을 부탁해요</li>
<li>먼저 적은 손님 표는 한 줄도 안 빠져요</li>
<li>주문한 적 없는 서아의 주문 칸에는 NULL(값 없음)이 나와요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/tutorial-join.html">PostgreSQL: LEFT OUTER JOIN</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 나누고 무엇을 조심해요?</h2>

<section class="slide">
<h3>이럴 때 나눠요, 이럴 땐 한 표에 둬요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="왼쪽 표를 나누는 경우는 손님 한 명에 주문 여럿, 주문 하나에 상품 여럿, 여러 주문에 담긴 상품이다. 오른쪽 한 표에 두는 경우는 손님의 이름과 주소, 상품의 이름과 지금 가격, 주문의 날짜와 상태다">
<rect class="line" x="6" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="101" y="32">표를 나눠요</text>
<rect class="new" x="18" y="50" width="166" height="42" rx="8"/><text class="chip" x="101" y="76">손님 1명에 주문 여럿</text>
<rect class="new" x="18" y="102" width="166" height="42" rx="8"/><text class="chip" x="101" y="128">주문 1건에 상품 여럿</text>
<rect class="new" x="18" y="154" width="166" height="42" rx="8"/><text class="chip" x="101" y="180">여러 주문에 담긴 상품</text>
<rect class="line" x="204" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="299" y="32">한 표에 둬요</text>
<rect class="box" x="216" y="50" width="166" height="42" rx="8"/><text class="chip" x="299" y="76">손님의 이름과 주소</text>
<rect class="box" x="216" y="102" width="166" height="42" rx="8"/><text class="chip" x="299" y="128">상품 이름과 지금 가격</text>
<rect class="box" x="216" y="154" width="166" height="42" rx="8"/><text class="chip" x="299" y="180">주문의 날짜와 상태</text>
<path class="rule" d="M200,12 L200,212"/></svg>
<ol class="steps">
<li>같은 내용이 여러 줄에 반복되면 나눠 봐요</li>
<li>손님마다 하나인 값은 손님 표에 둬요</li>
</ol>
</section>

<section class="slide">
<h3>주문 상품 표에는 주문 당시의 가격을 적어요</h3>
<svg class="dg" viewBox="0 0 400 272" role="img" aria-label="우산을 5000원에 산 주문 101이 있고 나중에 우산 가격이 7000원으로 올랐다. 위 상품 표의 가격만 이어 보면 지난 주문이 7000원으로 보인다. 아래 주문 상품 표에 주문 때 가격 5000원을 적어 두면 지난 주문이 5000원으로 보인다. 금액은 설명용 예시다">
<defs><marker id="tk6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="126" rx="12"/>
<text class="label center" x="200" y="28">상품 표의 가격만 보면</text>
<rect class="box" x="18" y="44" width="136" height="74" rx="8"/><text class="chip" x="86" y="68">상품 표</text><text class="small" x="86" y="90">우산 5000원에서</text><text class="small" x="86" y="108">7000원으로 올림</text>
<path class="line" d="M158,81 L244,81" marker-end="url(#tk6)"/><text class="chip" x="200" y="70">이어 보면</text>
<rect class="bad" x="248" y="44" width="134" height="74" rx="8"/><text class="chip" x="315" y="68">지난 주문 101</text><text class="big" x="315" y="102">7000원</text>
<rect class="line" x="6" y="140" width="388" height="126" rx="12"/>
<text class="label center" x="200" y="162">주문 때 가격을 적어 두면</text>
<rect class="box" x="18" y="178" width="136" height="74" rx="8"/><text class="chip" x="86" y="202">주문 상품 표</text><text class="small" x="86" y="224">101 · 우산</text><text class="small" x="86" y="242">그때 5000원</text>
<path class="line" d="M158,215 L244,215" marker-end="url(#tk6)"/><text class="chip" x="200" y="204">이어 보면</text>
<rect class="new" x="248" y="178" width="134" height="74" rx="8"/><text class="chip" x="315" y="202">지난 주문 101</text><text class="big" x="315" y="236">5000원</text>
<path class="rule" d="M12,136 L388,136"/></svg>
<ol class="steps">
<li>우산값이 올라도 민지가 냈던 금액은 그대로예요</li>
<li>지금 가격과 그때 가격은 다른 사실이에요</li>
</ol>
</section>

<section class="slide">
<h3>쓸 때는 세 가지를 조심해요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="조심할 점 세 가지. 첫째 번호 칸만 만들고 외래 키를 정하지 않으면 검사하지 않는다. 둘째 DB마다 달라서 SQLite는 외래 키 검사가 기본으로 꺼져 있다. 셋째 큰 표를 이을 때는 줄이 많으면 느려질 수 있다">
<rect class="line" x="6" y="6" width="388" height="218" rx="12"/>
<rect class="box" x="18" y="18" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="47" r="20"/><use class="ic" href="#i-key-round" x="39" y="34" width="26" height="26"/><text class="big" x="88" y="44" style="text-anchor:start">번호 칸만 만들기</text><text class="chip" x="88" y="65" style="text-anchor:start">외래 키로 안 정하면 검사가 없어요</text>
<rect class="box" x="18" y="86" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="115" r="20"/><use class="ic" href="#i-book-open" x="39" y="102" width="26" height="26"/><text class="big" x="88" y="112" style="text-anchor:start">DB마다 다른 검사</text><text class="chip" x="88" y="133" style="text-anchor:start">SQLite는 기본이 꺼져 있어요</text>
<rect class="box" x="18" y="154" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="183" r="20"/><use class="ic" href="#i-search" x="39" y="170" width="26" height="26"/><text class="big" x="88" y="180" style="text-anchor:start">큰 표 잇기</text><text class="chip" x="88" y="201" style="text-anchor:start">줄이 많으면 느려질 수 있어요</text>
</svg>
<ol class="steps">
<li>AI가 만든 표도 외래 키가 있는지 확인해요</li>
<li>검사를 따로 켜야 하는 DB인지 확인해요</li>
<li>큰 표에서 빨리 찾는 법은 <a href="{{ '/2026/12/11/database-index/' | relative_url }}">3편</a>에서 다뤄요</li>
</ol>
<p class="more">DB별 차이는 DB별 특징 시리즈에서 봐요 · 참고: <a href="https://www.sqlite.org/foreignkeys.html">SQLite: 외래 키 켜기(PRAGMA foreign_keys)</a></p>
</section>
</div>

</div>
