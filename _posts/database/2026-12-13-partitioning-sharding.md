---
layout: post
title: "DB 파티셔닝과 샤딩은 뭐가 다를까? 가게 장부로 이해하는 나눠 담기"
description: "파티셔닝과 샤딩의 차이는? 데이터가 한 대에 안 담기면 어떻게 나눌까? 수평 분할/수직 분할, 샤드 키, 범위·해시 분할, 핫스팟, 복제와의 차이, 리밸런싱을 그림으로 설명합니다."
date: 2026-12-13 10:30:00 +0900
series: database
episode: 8
summary: "파티셔닝은 큰 표를 작게 나누는 일이고, 샤딩은 나눈 몫을 여러 서버에 담는 일이에요. 복제가 같은 장부를 여러 벌 두는 것이라면 샤딩은 장부를 갈라 담아요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-x=circle-x. -->
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-image" viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></symbol>
<symbol id="i-monitor" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM15 9l-6 6M9 9l6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 장부가 한 대에 벅차요</h2>

<section class="slide">
<h3>주문이 계속 쌓이면 서버 한 대가 벅차요</h3>
<svg class="dg" viewBox="0 0 400 322" role="img" aria-label="손님의 브라우저가 서버 앱인 점원에게 주문하고 점원은 DB 서버 한 대의 장부지기에게 적어 달라고 한다. 아래에는 DB 서버의 디스크가 1년 뒤에는 조금, 2년 뒤에는 절반 넘게, 3년 뒤에는 꽉 차는 모습이다. 기간은 설명용 예시다">
<defs><marker id="sh1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="310" rx="12"/>
<circle class="me" cx="52" cy="56" r="22"/><use class="ic" href="#i-monitor" x="38" y="42" width="28" height="28"/>
<circle class="box" cx="182" cy="56" r="22"/><use class="ic" href="#i-server" x="168" y="42" width="28" height="28"/>
<circle class="kafka" cx="322" cy="56" r="24"/><use class="ic" href="#i-user-round" x="307" y="41" width="31" height="31"/><circle class="box" cx="340" cy="70" r="11"/><use class="ic" href="#i-book-open" x="333" y="63" width="14" height="14"/>
<text class="big" x="52" y="102">손님</text><text class="small" x="52" y="120">브라우저</text>
<text class="big" x="182" y="102">점원</text><text class="small" x="182" y="120">서버 앱</text>
<text class="big" x="322" y="102">DB 서버 한 대</text><text class="small" x="322" y="120">장부지기와 장부</text>
<path class="line" d="M78,56 L154,56" marker-end="url(#sh1)"/><text class="chip" x="117" y="42">주문</text>
<path class="line" d="M208,56 L292,56" marker-end="url(#sh1)"/><text class="chip" x="250" y="42">적어 줘</text>
<text class="label center" x="200" y="154">DB 서버의 디스크</text>
<rect class="line dash" x="40" y="170" width="80" height="108" rx="8"/>
<rect class="kafka" x="46" y="240" width="68" height="32" rx="4"/>
<rect class="line dash" x="160" y="170" width="80" height="108" rx="8"/>
<rect class="kafka" x="166" y="208" width="68" height="64" rx="4"/>
<rect class="bad" x="280" y="170" width="80" height="108" rx="8"/>
<text class="chip" x="320" y="224">꽉 참</text>
<text class="chip" x="80" y="300">1년 뒤</text><text class="chip" x="200" y="300">2년 뒤</text><text class="chip" x="320" y="300">3년 뒤</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M208,56 L292,56"/></circle>
</svg>
<ol class="steps">
<li>손님이 주문할 때마다 주문 표에 한 줄씩 쌓여요 (예시)</li>
<li>주문이 몰리면 장부지기(DBMS)가 기록하는 데 오래 걸려요</li>
<li>더 큰 서버도 디스크와 성능에는 한계가 있어요</li>
</ol>
<p class="more">손님·점원·장부지기 이야기는 <a href="{{ '/2026/12/08/why-database/' | relative_url }}">1편 데이터베이스</a>에서 시작해요 · 참고: <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding">Microsoft: 서버 한 대의 한계</a></p>
</section>

<section class="slide">
<h3>사본을 늘려도 장부 크기는 줄지 않아요</h3>
<svg class="dg" viewBox="0 0 400 390" role="img" aria-label="위아래 비교 그림이다. 위 복제는 DB 서버 두 대가 1번부터 6번까지 똑같은 주문을 모두 담는다. 아래 나눠 담기인 샤딩은 서버 한 대가 1번부터 3번까지, 다른 한 대가 4번부터 6번까지만 담고 각 서버에는 따로 사본을 둘 수 있다. 번호는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="184" rx="12"/>
<text class="label center" x="200" y="28">복제: 똑같이 여러 벌</text>
<circle class="kafka" cx="102" cy="70" r="24"/><use class="ic" href="#i-user-round" x="87" y="55" width="31" height="31"/><circle class="box" cx="120" cy="84" r="11"/><use class="ic" href="#i-book-open" x="113" y="77" width="14" height="14"/>
<circle class="new" cx="298" cy="70" r="24"/><use class="ic" href="#i-user-round" x="283" y="55" width="31" height="31"/><circle class="box" cx="316" cy="84" r="11"/><use class="ic" href="#i-book-open" x="309" y="77" width="14" height="14"/>
<text class="chip" x="102" y="116">원본</text><text class="chip" x="298" y="116">사본</text>
<rect class="box" x="30" y="130" width="44" height="24" rx="5"/><text class="chip" x="52" y="142">1</text><rect class="box" x="80" y="130" width="44" height="24" rx="5"/><text class="chip" x="102" y="142">2</text><rect class="box" x="130" y="130" width="44" height="24" rx="5"/><text class="chip" x="152" y="142">3</text>
<rect class="box" x="30" y="158" width="44" height="24" rx="5"/><text class="chip" x="52" y="170">4</text><rect class="box" x="80" y="158" width="44" height="24" rx="5"/><text class="chip" x="102" y="170">5</text><rect class="box" x="130" y="158" width="44" height="24" rx="5"/><text class="chip" x="152" y="170">6</text>
<rect class="box" x="226" y="130" width="44" height="24" rx="5"/><text class="chip" x="248" y="142">1</text><rect class="box" x="276" y="130" width="44" height="24" rx="5"/><text class="chip" x="298" y="142">2</text><rect class="box" x="326" y="130" width="44" height="24" rx="5"/><text class="chip" x="348" y="142">3</text>
<rect class="box" x="226" y="158" width="44" height="24" rx="5"/><text class="chip" x="248" y="170">4</text><rect class="box" x="276" y="158" width="44" height="24" rx="5"/><text class="chip" x="298" y="170">5</text><rect class="box" x="326" y="158" width="44" height="24" rx="5"/><text class="chip" x="348" y="170">6</text>
<rect class="line" x="6" y="200" width="388" height="184" rx="12"/>
<text class="label center" x="200" y="222">나눠 담기(샤딩): 갈라서 한 벌</text>
<circle class="kafka" cx="102" cy="264" r="24"/><use class="ic" href="#i-user-round" x="87" y="249" width="31" height="31"/><circle class="box" cx="120" cy="278" r="11"/><use class="ic" href="#i-book-open" x="113" y="271" width="14" height="14"/>
<circle class="kafka" cx="298" cy="264" r="24"/><use class="ic" href="#i-user-round" x="283" y="249" width="31" height="31"/><circle class="box" cx="316" cy="278" r="11"/><use class="ic" href="#i-book-open" x="309" y="271" width="14" height="14"/>
<path class="line dash" d="M128,264 L152,264"/><circle class="new" cx="166" cy="264" r="14"/><use class="ic" href="#i-book-open" x="157" y="255" width="18" height="18"/><text class="small" x="166" y="292">사본</text>
<path class="line dash" d="M324,264 L348,264"/><circle class="new" cx="362" cy="264" r="14"/><use class="ic" href="#i-book-open" x="353" y="255" width="18" height="18"/><text class="small" x="362" y="292">사본</text>
<text class="chip" x="102" y="310">서버 1</text><text class="chip" x="298" y="310">서버 2</text>
<rect class="new" x="30" y="326" width="44" height="24" rx="5"/><text class="chip" x="52" y="338">1</text><rect class="new" x="80" y="326" width="44" height="24" rx="5"/><text class="chip" x="102" y="338">2</text><rect class="new" x="130" y="326" width="44" height="24" rx="5"/><text class="chip" x="152" y="338">3</text>
<rect class="new" x="226" y="326" width="44" height="24" rx="5"/><text class="chip" x="248" y="338">4</text><rect class="new" x="276" y="326" width="44" height="24" rx="5"/><text class="chip" x="298" y="338">5</text><rect class="new" x="326" y="326" width="44" height="24" rx="5"/><text class="chip" x="348" y="338">6</text>
<text class="small" x="200" y="372">상자 속 번호는 주문 번호</text>
<path class="rule" d="M12,195 L388,195"/>
</svg>
<ol class="steps">
<li>복제하면 원본과 사본에 같은 주문이 모두 남아요</li>
<li>샤딩은 갈라 담아 서버마다 몫이 줄어요 (예시)</li>
<li>샤딩해도 몫마다 사본을 둘 수 있어요</li>
</ol>
<p class="more">복제는 <a href="{{ '/2026/12/13/replication-failover/' | relative_url }}">7편 복제와 장애 복구</a>에서 봐요 · 참고: <a href="https://learn.microsoft.com/en-us/azure/well-architected/design-guides/partition-data">Microsoft: 데이터 나누기와 사본</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">파티셔닝: 큰 표를 나눠요</h2>

<section class="slide">
<h3>파티셔닝은 큰 표를 작게 나누는 거예요</h3>
<svg class="dg" viewBox="0 0 400 304" role="img" aria-label="점원이 주문 표 하나에 읽고 적는다. DB 서버 한 대 안에서 주문 표는 실제로 2024년, 2025년, 2026년 주문을 담은 세 파티션으로 나뉘어 있다. 연도는 설명용 예시다">
<defs><marker id="sh3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="292" rx="12"/>
<circle class="box" cx="46" cy="166" r="22"/><use class="ic" href="#i-server" x="32" y="152" width="28" height="28"/>
<text class="big" x="46" y="212">점원</text>
<rect class="line dash" x="140" y="24" width="244" height="262" rx="12"/>
<circle class="kafka" cx="262" cy="62" r="24"/><use class="ic" href="#i-user-round" x="247" y="47" width="31" height="31"/><circle class="box" cx="280" cy="76" r="11"/><use class="ic" href="#i-book-open" x="273" y="69" width="14" height="14"/>
<text class="chip" x="262" y="108">DB 서버 한 대</text>
<text class="label center" x="262" y="134">주문 표</text>
<rect class="new" x="164" y="150" width="196" height="36" rx="8"/><text class="chip" x="262" y="168">2024년 파티션</text>
<rect class="new" x="164" y="194" width="196" height="36" rx="8"/><text class="chip" x="262" y="212">2025년 파티션</text>
<rect class="new" x="164" y="238" width="196" height="36" rx="8"/><text class="chip" x="262" y="256">2026년 파티션</text>
<path class="line" d="M72,166 L134,166" marker-end="url(#sh3)"/><text class="chip" x="102" y="134">읽고</text><text class="chip" x="102" y="152">적어요</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M72,166 L134,166"/></circle>
</svg>
<ol class="steps">
<li>연도별로 나눈 주문 묶음 하나가 파티션이에요 (예시)</li>
<li>점원은 표 하나처럼 읽고 적어요</li>
<li>같은 서버라 서버 한 대의 한계는 그대로예요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/ddl-partitioning.html">PostgreSQL: 표 파티셔닝</a> · <a href="https://dev.mysql.com/doc/refman/8.4/en/partitioning-overview.html">MySQL 8.4: 파티셔닝</a></p>
</section>

<section class="slide">
<h3>조회할 연도를 지정하면 그해의 파티션만 읽어요</h3>
<svg class="dg" viewBox="0 0 400 242" role="img" aria-label="점원이 2026년 주문을 달라고 하면 장부지기는 2024년과 2025년 파티션을 건너뛰고 2026년 파티션만 읽는다. 연도는 설명용 예시다">
<defs><marker id="sh4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="230" rx="12"/>
<circle class="box" cx="42" cy="124" r="22"/><use class="ic" href="#i-server" x="28" y="110" width="28" height="28"/><text class="chip" x="42" y="166">점원</text>
<circle class="kafka" cx="170" cy="124" r="24"/><use class="ic" href="#i-user-round" x="155" y="109" width="31" height="31"/><circle class="box" cx="187" cy="138" r="11"/><use class="ic" href="#i-book-open" x="180" y="131" width="15" height="15"/>
<text class="chip" x="170" y="166">장부지기</text>
<rect class="line dash" x="272" y="42" width="116" height="40" rx="8"/><text class="small" x="330" y="62">2024년 · 건너뜀</text>
<rect class="line dash" x="272" y="96" width="116" height="40" rx="8"/><text class="small" x="330" y="116">2025년 · 건너뜀</text>
<rect class="kafka" x="272" y="164" width="116" height="40" rx="8"/><text class="chip" x="330" y="184">2026년 파티션</text>
<path class="line" d="M68,124 L140,124" marker-end="url(#sh4)"/><text class="chip" x="104" y="92">2026년</text><text class="chip" x="104" y="110">주문 줘</text>
<path class="line" d="M198,142 L266,180" marker-end="url(#sh4)"/><text class="chip" x="216" y="196">이것만</text><text class="chip" x="216" y="214">읽어요</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M68,124 L140,124 M198,142 L266,180"/></circle>
</svg>
<ol class="steps">
<li>개발자가 점원의 조회에 연도를 넣어요 (예시)</li>
<li>다른 연도를 안 읽는 게 파티션 프루닝이에요</li>
<li>연도 조건이 없으면 다른 해의 파티션도 살펴봐요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/ddl-partitioning.html#DDL-PARTITION-PRUNING">PostgreSQL: 파티션 프루닝</a> · <a href="https://www.postgresql.org/docs/current/ddl-partitioning.html#DDL-PARTITIONING-DECLARATIVE-MAINTENANCE">파티션 삭제</a></p>
</section>

<section class="slide">
<h3>나누는 방향은 수평 분할과 수직 분할이에요</h3>
<svg class="dg" viewBox="0 0 400 312" role="img" aria-label="손님 표를 나누는 두 방향을 좌우로 비교한다. 왼쪽 수평 분할은 번호, 이름, 사진 칸을 모두 둔 채 1번 민지와 2번 준호의 행, 3번 서아와 4번 하늘의 행으로 나눈다. 오른쪽 수직 분할은 네 행을 모두 둔 채 번호와 이름 칸을 한쪽에, 번호와 사진 칸을 다른 쪽에 나눈다. 이름은 설명용 예시다">
<rect class="line" x="6" y="6" width="190" height="300" rx="12"/>
<text class="label center" x="101" y="28">손님 표 수평 분할</text>
<text class="chip" x="46" y="56">번호</text><text class="chip" x="101" y="56">이름</text><text class="chip" x="156" y="56">사진</text>
<rect class="kafka" x="22" y="70" width="48" height="28" rx="4"/><text class="chip" x="46" y="84">1</text><rect class="kafka" x="77" y="70" width="48" height="28" rx="4"/><text class="chip" x="101" y="84">민지</text><rect class="kafka" x="132" y="70" width="48" height="28" rx="4"/><use class="ic" href="#i-image" x="146" y="74" width="20" height="20"/>
<rect class="kafka" x="22" y="104" width="48" height="28" rx="4"/><text class="chip" x="46" y="118">2</text><rect class="kafka" x="77" y="104" width="48" height="28" rx="4"/><text class="chip" x="101" y="118">준호</text><rect class="kafka" x="132" y="104" width="48" height="28" rx="4"/><use class="ic" href="#i-image" x="146" y="108" width="20" height="20"/>
<rect class="new" x="22" y="172" width="48" height="28" rx="4"/><text class="chip" x="46" y="186">3</text><rect class="new" x="77" y="172" width="48" height="28" rx="4"/><text class="chip" x="101" y="186">서아</text><rect class="new" x="132" y="172" width="48" height="28" rx="4"/><use class="ic" href="#i-image" x="146" y="176" width="20" height="20"/>
<rect class="new" x="22" y="206" width="48" height="28" rx="4"/><text class="chip" x="46" y="220">4</text><rect class="new" x="77" y="206" width="48" height="28" rx="4"/><text class="chip" x="101" y="220">하늘</text><rect class="new" x="132" y="206" width="48" height="28" rx="4"/><use class="ic" href="#i-image" x="146" y="210" width="20" height="20"/>
<text class="small" x="101" y="262">행(줄)을 갈라요</text>
<text class="small" x="101" y="284">연도 파티션도 이쪽</text>
<rect class="line" x="204" y="6" width="190" height="300" rx="12"/>
<text class="label center" x="299" y="28">손님 표 수직 분할</text>
<text class="chip" x="228" y="56">번호</text><text class="chip" x="274" y="56">이름</text><text class="chip" x="328" y="56">번호</text><text class="chip" x="372" y="56">사진</text>
<rect class="kafka" x="212" y="70" width="32" height="28" rx="4"/><text class="chip" x="228" y="84">1</text><rect class="kafka" x="250" y="70" width="48" height="28" rx="4"/><text class="chip" x="274" y="84">민지</text><rect class="new" x="312" y="70" width="32" height="28" rx="4"/><text class="chip" x="328" y="84">1</text><rect class="new" x="352" y="70" width="40" height="28" rx="4"/><use class="ic" href="#i-image" x="362" y="74" width="20" height="20"/>
<rect class="kafka" x="212" y="104" width="32" height="28" rx="4"/><text class="chip" x="228" y="118">2</text><rect class="kafka" x="250" y="104" width="48" height="28" rx="4"/><text class="chip" x="274" y="118">준호</text><rect class="new" x="312" y="104" width="32" height="28" rx="4"/><text class="chip" x="328" y="118">2</text><rect class="new" x="352" y="104" width="40" height="28" rx="4"/><use class="ic" href="#i-image" x="362" y="108" width="20" height="20"/>
<rect class="kafka" x="212" y="172" width="32" height="28" rx="4"/><text class="chip" x="228" y="186">3</text><rect class="kafka" x="250" y="172" width="48" height="28" rx="4"/><text class="chip" x="274" y="186">서아</text><rect class="new" x="312" y="172" width="32" height="28" rx="4"/><text class="chip" x="328" y="186">3</text><rect class="new" x="352" y="172" width="40" height="28" rx="4"/><use class="ic" href="#i-image" x="362" y="176" width="20" height="20"/>
<rect class="kafka" x="212" y="206" width="32" height="28" rx="4"/><text class="chip" x="228" y="220">4</text><rect class="kafka" x="250" y="206" width="48" height="28" rx="4"/><text class="chip" x="274" y="220">하늘</text><rect class="new" x="312" y="206" width="32" height="28" rx="4"/><text class="chip" x="328" y="220">4</text><rect class="new" x="352" y="206" width="40" height="28" rx="4"/><use class="ic" href="#i-image" x="362" y="210" width="20" height="20"/>
<text class="small" x="299" y="262">칸(열)을 갈라요</text>
<path class="rule" d="M200,12 L200,304"/>
</svg>
<ol class="steps">
<li>이름만 자주 읽는다면 용량이 큰 사진 칸을 따로 둬요 (예시)</li>
<li>손님 번호로 이름과 사진을 다시 짝지어요</li>
<li>반복을 줄이는 2편 정규화와는 목적이 달라요</li>
</ol>
<p class="more">번호로 다시 잇는 법은 <a href="{{ '/2026/12/10/table-key-join/' | relative_url }}">2편 테이블과 키</a>에서 봐요 · DB별 차이는 <a href="{{ '/2026/12/13/which-database/' | relative_url }}">DB별 특징 시리즈</a>에서 봐요 · 참고: <a href="https://learn.microsoft.com/en-us/azure/well-architected/design-guides/partition-data">Microsoft: 수평·수직 분할</a> · <a href="https://dev.mysql.com/doc/refman/8.4/en/partitioning-overview.html">MySQL 8.4: 지원하는 분할</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">샤딩: 여러 서버에 나눠 담아요</h2>

<section class="slide">
<h3>샤딩은 여러 서버에 나눠 담는 거예요</h3>
<svg class="dg" viewBox="0 0 400 352" role="img" aria-label="같은 주문 표를 위아래로 비교한다. 위 파티셔닝은 DB 서버 한 대 안에서 손님 1~100번의 주문, 손님 101~200번의 주문, 손님 201~300번의 주문으로 나눈다. 아래 샤딩은 같은 세 몫을 DB 서버 1, 2, 3에 하나씩 담고 각각 샤드 1, 2, 3이라 부른다. 번호는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="150" rx="12"/>
<text class="label center" x="200" y="26">파티셔닝: 주문 표를 한 서버에</text>
<rect class="line dash" x="14" y="40" width="372" height="108" rx="10"/>
<circle class="kafka" cx="160" cy="66" r="20"/><use class="ic" href="#i-user-round" x="148" y="54" width="25" height="25"/><circle class="box" cx="175" cy="78" r="9"/><use class="ic" href="#i-book-open" x="169" y="72" width="13" height="13"/>
<text class="chip" x="224" y="66">DB 서버</text>
<rect class="new" x="22" y="98" width="112" height="44" rx="8"/><text class="chip" x="78" y="111">손님 1~100번</text><text class="chip" x="78" y="129">의 주문</text>
<rect class="new" x="144" y="98" width="112" height="44" rx="8"/><text class="chip" x="200" y="111">손님 101~200번</text><text class="chip" x="200" y="129">의 주문</text>
<rect class="new" x="266" y="98" width="112" height="44" rx="8"/><text class="chip" x="322" y="111">손님 201~300번</text><text class="chip" x="322" y="129">의 주문</text>
<rect class="line" x="6" y="166" width="388" height="180" rx="12"/>
<text class="label center" x="200" y="188">샤딩: 수평 분할해 여러 서버에</text>
<rect class="line dash" x="19" y="200" width="118" height="138" rx="10"/>
<circle class="kafka" cx="78" cy="226" r="20"/><use class="ic" href="#i-user-round" x="66" y="214" width="25" height="25"/><circle class="box" cx="93" cy="238" r="9"/><use class="ic" href="#i-book-open" x="87" y="232" width="13" height="13"/>
<text class="chip" x="78" y="262">DB 서버 1</text><text class="small" x="78" y="280">샤드 1</text>
<rect class="new" x="22" y="290" width="112" height="44" rx="8"/><text class="chip" x="78" y="303">손님 1~100번</text><text class="chip" x="78" y="321">의 주문</text>
<rect class="line dash" x="141" y="200" width="118" height="138" rx="10"/>
<circle class="kafka" cx="200" cy="226" r="20"/><use class="ic" href="#i-user-round" x="188" y="214" width="25" height="25"/><circle class="box" cx="215" cy="238" r="9"/><use class="ic" href="#i-book-open" x="209" y="232" width="13" height="13"/>
<text class="chip" x="200" y="262">DB 서버 2</text><text class="small" x="200" y="280">샤드 2</text>
<rect class="new" x="144" y="290" width="112" height="44" rx="8"/><text class="chip" x="200" y="303">손님 101~200번</text><text class="chip" x="200" y="321">의 주문</text>
<rect class="line dash" x="263" y="200" width="118" height="138" rx="10"/>
<circle class="kafka" cx="322" cy="226" r="20"/><use class="ic" href="#i-user-round" x="310" y="214" width="25" height="25"/><circle class="box" cx="337" cy="238" r="9"/><use class="ic" href="#i-book-open" x="331" y="232" width="13" height="13"/>
<text class="chip" x="322" y="262">DB 서버 3</text><text class="small" x="322" y="280">샤드 3</text>
<rect class="new" x="266" y="290" width="112" height="44" rx="8"/><text class="chip" x="322" y="303">손님 201~300번</text><text class="chip" x="322" y="321">의 주문</text>
<path class="rule" d="M12,161 L388,161"/>
</svg>
<ol class="steps">
<li>서버마다 맡은 몫을 샤드라고 해요</li>
<li>손님 정보와 그 손님 주문은 한 샤드에 둬요 (예시)</li>
<li>샤드 안에서도 표를 여러 파티션으로 나눌 수 있어요</li>
</ol>
<p class="more">DB별 차이는 DB별 특징 시리즈에서 봐요 · 참고: <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding">Microsoft: 샤딩 패턴</a></p>
</section>

<section class="slide">
<h3>샤드 키를 보고 담을 서버를 골라요</h3>
<svg class="dg" viewBox="0 0 400 362" role="img" aria-label="첫째, 150번 손님의 브라우저가 서버 앱인 점원에게 주문한다. 둘째, 점원이 구간표에서 150번이 샤드 2 구간인 것을 보고 101번부터 200번을 맡은 DB 서버 2, 곧 샤드 2에 바로 적어 달라고 한다. 샤드 1과 샤드 3에는 아무것도 보내지 않는다. 번호는 설명용 예시다">
<defs><marker id="sh7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="350" rx="12"/>
<circle class="me" cx="70" cy="56" r="22"/><use class="ic" href="#i-monitor" x="56" y="42" width="28" height="28"/><text class="chip" x="70" y="96">150번 손님</text>
<circle class="box" cx="300" cy="56" r="22"/><use class="ic" href="#i-server" x="286" y="42" width="28" height="28"/><text class="chip" x="300" y="96">점원</text>
<path class="line" d="M96,56 L272,56" marker-end="url(#sh7)"/><text class="chip" x="184" y="42">① 주문해요</text>
<rect class="new" x="196" y="108" width="194" height="58" rx="8"/><text class="chip" x="293" y="126">점원이 아는 구간표</text><text class="chip" x="293" y="150">101~200번 = 샤드 2</text>
<path class="line" d="M260,168 L216,208" marker-end="url(#sh7)"/><text class="chip" x="282" y="194">② 적어 줘</text>
<circle class="box" cx="70" cy="240" r="26"/><use class="ic" href="#i-user-round" x="54" y="224" width="33" height="33"/><circle class="box" cx="89" cy="255" r="12"/><use class="ic" href="#i-book-open" x="81" y="247" width="17" height="17"/>
<text class="chip" x="70" y="292">DB 서버 1</text><text class="small" x="70" y="310">샤드 1</text>
<text class="chip" x="70" y="338">손님 1~100번</text>
<circle class="kafka" cx="200" cy="240" r="26"/><use class="ic" href="#i-user-round" x="184" y="224" width="33" height="33"/><circle class="box" cx="219" cy="255" r="12"/><use class="ic" href="#i-book-open" x="211" y="247" width="17" height="17"/>
<text class="chip" x="200" y="292">DB 서버 2</text><text class="small" x="200" y="310">샤드 2</text>
<text class="chip" x="200" y="338">손님 101~200번</text>
<circle class="box" cx="330" cy="240" r="26"/><use class="ic" href="#i-user-round" x="314" y="224" width="33" height="33"/><circle class="box" cx="349" cy="255" r="12"/><use class="ic" href="#i-book-open" x="341" y="247" width="17" height="17"/>
<text class="chip" x="330" y="292">DB 서버 3</text><text class="small" x="330" y="310">샤드 3</text>
<text class="chip" x="330" y="338">손님 201~300번</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M260,168 L216,208"/></circle>
</svg>
<ol class="steps">
<li>주문을 둘 서버를 정하는 칸이 샤드 키예요</li>
<li>개발자가 손님 번호 칸을 키로 정했어요 (예시)</li>
<li>여기선 점원이 고르지만 DB가 대신하기도 해요</li>
</ol>
<p class="more">참고: <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding">Microsoft: 샤드 키와 보낼 곳 고르기</a></p>
</section>

<section class="slide">
<h3>해시로 나누면 새 손님의 주문이 한 서버에 덜 몰려요</h3>
<svg class="dg" viewBox="0 0 400 476" role="img" aria-label="새로 가입한 298번, 299번, 300번 손님을 두 방식으로 비교한다. 위 번호 구간으로 나누기는 손님 201~300번을 맡은 샤드 3 위에 셋이 모두 쌓인다. 아래 해시는 서버가 3대라 번호를 3으로 나눈 나머지에 따라 샤드 1, 2, 3에 하나씩 간다. 번호와 계산은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="244" rx="12"/>
<text class="label center" x="200" y="28">번호 구간으로 나누기</text>
<rect class="me" x="284" y="44" width="72" height="28" rx="6"/><text class="chip" x="320" y="58">새 300번</text>
<rect class="me" x="284" y="78" width="72" height="28" rx="6"/><text class="chip" x="320" y="92">새 299번</text>
<rect class="me" x="284" y="112" width="72" height="28" rx="6"/><text class="chip" x="320" y="126">새 298번</text>
<circle class="box" cx="80" cy="168" r="22"/><use class="ic" href="#i-user-round" x="66" y="154" width="28" height="28"/><circle class="box" cx="96" cy="181" r="10"/><use class="ic" href="#i-book-open" x="89" y="174" width="14" height="14"/>
<text class="chip" x="80" y="206">DB 서버 1</text><text class="small" x="80" y="224">샤드 1</text>
<text class="small" x="80" y="242">손님 1~100번</text>
<circle class="box" cx="200" cy="168" r="22"/><use class="ic" href="#i-user-round" x="186" y="154" width="28" height="28"/><circle class="box" cx="216" cy="181" r="10"/><use class="ic" href="#i-book-open" x="209" y="174" width="14" height="14"/>
<text class="chip" x="200" y="206">DB 서버 2</text><text class="small" x="200" y="224">샤드 2</text>
<text class="small" x="200" y="242">손님 101~200번</text>
<circle class="bad blink" cx="320" cy="168" r="22"/><use class="ic" href="#i-user-round" x="306" y="154" width="28" height="28"/><circle class="box" cx="336" cy="181" r="10"/><use class="ic" href="#i-book-open" x="329" y="174" width="14" height="14"/>
<text class="chip" x="320" y="206">DB 서버 3</text><text class="small" x="320" y="224">샤드 3</text>
<text class="alert" x="320" y="242">손님 201~300번</text>
<rect class="line" x="6" y="260" width="388" height="210" rx="12"/>
<text class="label center" x="200" y="282">해시: 서버 3대라 3으로 나눈 나머지</text>
<text class="small" x="80" y="308">나머지 1</text>
<rect class="me" x="44" y="322" width="72" height="28" rx="6"/><text class="chip" x="80" y="336">새 298번</text>
<text class="small" x="200" y="308">나머지 2</text>
<rect class="me" x="164" y="322" width="72" height="28" rx="6"/><text class="chip" x="200" y="336">새 299번</text>
<text class="small" x="320" y="308">나머지 0</text>
<rect class="me" x="284" y="322" width="72" height="28" rx="6"/><text class="chip" x="320" y="336">새 300번</text>
<circle class="kafka" cx="80" cy="388" r="22"/><use class="ic" href="#i-user-round" x="66" y="374" width="28" height="28"/><circle class="box" cx="96" cy="401" r="10"/><use class="ic" href="#i-book-open" x="89" y="394" width="14" height="14"/>
<text class="chip" x="80" y="426">DB 서버 1</text><text class="small" x="80" y="444">샤드 1</text>
<circle class="kafka" cx="200" cy="388" r="22"/><use class="ic" href="#i-user-round" x="186" y="374" width="28" height="28"/><circle class="box" cx="216" cy="401" r="10"/><use class="ic" href="#i-book-open" x="209" y="394" width="14" height="14"/>
<text class="chip" x="200" y="426">DB 서버 2</text><text class="small" x="200" y="444">샤드 2</text>
<circle class="kafka" cx="320" cy="388" r="22"/><use class="ic" href="#i-user-round" x="306" y="374" width="28" height="28"/><circle class="box" cx="336" cy="401" r="10"/><use class="ic" href="#i-book-open" x="329" y="394" width="14" height="14"/>
<text class="chip" x="320" y="426">DB 서버 3</text><text class="small" x="320" y="444">샤드 3</text>
<path class="rule" d="M12,255 L388,255"/>
</svg>
<ol class="steps">
<li>번호 구간으로 나누면 새 손님이 마지막 샤드에 몰려요 (핫스팟)</li>
<li>해시 방식은 손님 번호로 계산한 값에 따라 서버를 골라요</li>
<li>298~300번 손님의 주문은 서로 다른 서버로 가요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding">Microsoft: 범위·해시 나누기</a> · <a href="https://www.mongodb.com/docs/manual/core/sharding-choose-a-shard-key/">MongoDB: 늘기만 하는 샤드 키</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">대가: 나누면 어려워지는 일</h2>

<section class="slide">
<h3>샤드 키 없이 물으면 모든 샤드를 살펴요</h3>
<svg class="dg" viewBox="0 0 400 500" role="img" aria-label="두 질문을 위아래로 비교한다. 위 150번 손님의 주문은 점원이 샤드 2에만 묻고 답을 받는다. 아래 우산이 담긴 주문은 조건에 손님 번호가 없으므로 점원이 샤드 1, 2, 3 모두에 묻고 답을 모으는데 샤드 3의 답이 늦다">
<defs><marker id="sh9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="150" rx="12"/>
<text class="label center" x="200" y="28">150번 손님의 주문</text>
<rect class="box" x="16" y="42" width="70" height="104" rx="10"/><use class="ic" href="#i-server" x="36" y="70" width="30" height="30"/><text class="chip" x="51" y="118">점원</text>
<circle class="kafka" cx="336" cy="78" r="22"/><use class="ic" href="#i-user-round" x="322" y="64" width="28" height="28"/><circle class="box" cx="352" cy="91" r="10"/><use class="ic" href="#i-book-open" x="345" y="84" width="14" height="14"/>
<text class="chip" x="336" y="118">DB 서버 2</text><text class="small" x="336" y="136">샤드 2</text>
<path class="line" d="M90,70 L308,70" marker-end="url(#sh9)"/><text class="chip" x="196" y="56">150번 주문 줘</text>
<path class="line" d="M308,100 L90,100" marker-end="url(#sh9)"/><text class="chip" x="196" y="118">답해요</text>
<rect class="line" x="6" y="166" width="388" height="328" rx="12"/>
<text class="label center" x="200" y="188">우산이 담긴 주문 모두</text>
<rect class="box" x="16" y="202" width="70" height="278" rx="10"/><use class="ic" href="#i-server" x="36" y="316" width="30" height="30"/><text class="chip" x="51" y="364">점원</text>
<circle class="kafka" cx="336" cy="224" r="22"/><use class="ic" href="#i-user-round" x="322" y="210" width="28" height="28"/><circle class="box" cx="352" cy="237" r="10"/><use class="ic" href="#i-book-open" x="345" y="230" width="14" height="14"/>
<text class="chip" x="336" y="262">DB 서버 1</text><text class="small" x="336" y="280">샤드 1</text>
<path class="line" d="M90,216 L308,216" marker-end="url(#sh9)"/><text class="chip" x="196" y="203">우산 주문 줘</text>
<path class="line" d="M308,244 L90,244" marker-end="url(#sh9)"/><text class="chip" x="196" y="260">답해요</text>
<circle class="kafka" cx="336" cy="324" r="22"/><use class="ic" href="#i-user-round" x="322" y="310" width="28" height="28"/><circle class="box" cx="352" cy="337" r="10"/><use class="ic" href="#i-book-open" x="345" y="330" width="14" height="14"/>
<text class="chip" x="336" y="362">DB 서버 2</text><text class="small" x="336" y="380">샤드 2</text>
<path class="line" d="M90,316 L308,316" marker-end="url(#sh9)"/><text class="chip" x="196" y="303">우산 주문 줘</text>
<path class="line" d="M308,344 L90,344" marker-end="url(#sh9)"/><text class="chip" x="196" y="360">답해요</text>
<circle class="bad" cx="336" cy="424" r="22"/><use class="ic" href="#i-user-round" x="322" y="410" width="28" height="28"/><circle class="box" cx="352" cy="437" r="10"/><use class="ic" href="#i-book-open" x="345" y="430" width="14" height="14"/>
<text class="chip" x="336" y="462">DB 서버 3</text><text class="small" x="336" y="480">샤드 3</text>
<path class="line" d="M90,416 L308,416" marker-end="url(#sh9)"/><text class="chip" x="196" y="403">우산 주문 줘</text>
<path class="line dash" d="M308,444 L90,444" marker-end="url(#sh9)"/><text class="alert" x="196" y="460">늦은 답</text>
<path class="rule" d="M12,161 L388,161"/>
</svg>
<ol class="steps">
<li>손님 번호로 주문을 찾을 때는 샤드 하나만 조회해요</li>
<li>손님 번호가 없으면 모든 샤드에서 찾은 주문을 모아요</li>
<li>가장 늦은 샤드의 답까지 기다려요</li>
</ol>
<p class="more">참고: <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding">Microsoft: 여러 샤드 조회</a> · <a href="https://www.mongodb.com/docs/manual/core/sharding-choose-a-shard-key/">MongoDB: 모든 샤드에 묻는 조회</a></p>
</section>

<section class="slide">
<h3>샤드를 늘리면 있던 데이터를 옮겨야 해요</h3>
<svg class="dg" viewBox="0 0 400 326" role="img" aria-label="손님 1번부터 6번의 자리를 서버 3대일 때와 4대일 때로 비교한다. 서버 3대일 때는 번호를 3으로 나눈 나머지로 정해 1번과 4번은 서버 1, 2번과 5번은 서버 2, 3번과 6번은 서버 3이다. 서버 4대일 때는 4로 나눈 나머지로 정해 1번은 서버 1, 2번은 서버 2, 3번은 서버 3에 남고, 4번은 서버 4, 5번은 서버 1, 6번은 서버 2로 옮긴다. 값은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="314" rx="12"/>
<text class="label center" x="200" y="28">서버 3대에서 4대로 늘리면</text>
<text class="chip" x="52" y="66">손님</text>
<text class="chip" x="162" y="58">서버 3대</text><text class="small" x="162" y="76">3으로 나눈 나머지</text>
<text class="chip" x="310" y="58">서버 4대</text><text class="small" x="310" y="76">4로 나눈 나머지</text>
<rect class="me" x="20" y="90" width="64" height="28" rx="6"/><text class="chip" x="52" y="104">1번</text>
<rect class="box" x="98" y="90" width="128" height="28" rx="6"/><text class="chip" x="162" y="104">1 · 서버 1</text>
<rect class="box" x="246" y="90" width="128" height="28" rx="6"/><text class="chip" x="310" y="104">1 · 서버 1</text>
<rect class="me" x="20" y="126" width="64" height="28" rx="6"/><text class="chip" x="52" y="140">2번</text>
<rect class="box" x="98" y="126" width="128" height="28" rx="6"/><text class="chip" x="162" y="140">2 · 서버 2</text>
<rect class="box" x="246" y="126" width="128" height="28" rx="6"/><text class="chip" x="310" y="140">2 · 서버 2</text>
<rect class="me" x="20" y="162" width="64" height="28" rx="6"/><text class="chip" x="52" y="176">3번</text>
<rect class="box" x="98" y="162" width="128" height="28" rx="6"/><text class="chip" x="162" y="176">0 · 서버 3</text>
<rect class="box" x="246" y="162" width="128" height="28" rx="6"/><text class="chip" x="310" y="176">3 · 서버 3</text>
<rect class="me" x="20" y="198" width="64" height="28" rx="6"/><text class="chip" x="52" y="212">4번</text>
<rect class="box" x="98" y="198" width="128" height="28" rx="6"/><text class="chip" x="162" y="212">1 · 서버 1</text>
<rect class="kafka" x="246" y="198" width="128" height="28" rx="6"/><text class="chip" x="310" y="212">0 · 서버 4</text>
<rect class="me" x="20" y="234" width="64" height="28" rx="6"/><text class="chip" x="52" y="248">5번</text>
<rect class="box" x="98" y="234" width="128" height="28" rx="6"/><text class="chip" x="162" y="248">2 · 서버 2</text>
<rect class="kafka" x="246" y="234" width="128" height="28" rx="6"/><text class="chip" x="310" y="248">1 · 서버 1</text>
<rect class="me" x="20" y="270" width="64" height="28" rx="6"/><text class="chip" x="52" y="284">6번</text>
<rect class="box" x="98" y="270" width="128" height="28" rx="6"/><text class="chip" x="162" y="284">0 · 서버 3</text>
<rect class="kafka" x="246" y="270" width="128" height="28" rx="6"/><text class="chip" x="310" y="284">2 · 서버 2</text>
</svg>
<ol class="steps">
<li>서버가 3대에서 4대로 늘면 손님 번호를 4로 나눠요 (예시)</li>
<li>1번 서버는 이제 4번 대신 5번 손님을 맡아요</li>
<li>샤드 사이에 데이터를 다시 나누는 작업이 리밸런싱이에요</li>
</ol>
<p class="more">참고: <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding">Microsoft: 적게 옮기는 방법(일관 해싱·가상 파티션)</a> · DB별 차이는 DB별 특징 시리즈에서 봐요</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 나누고 무엇을 조심해요?</h2>

<section class="slide">
<h3>더 쉬운 방법부터 써 보고 샤딩해요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="왼쪽 아래에서 오른쪽 위로 올라가는 다섯 계단이다. 첫째 인덱스로 빨리 찾기, 둘째 더 큰 DB 서버, 셋째 읽기를 나눠 맡는 사본이나 캐시, 넷째 한 서버 안의 파티션, 다섯째 여러 서버의 샤딩 순서다. 오를수록 손이 많이 간다">
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<rect class="box" x="16" y="232" width="70" height="46" rx="6"/><text class="chip" x="51" y="255">인덱스</text>
<circle class="box" cx="51" cy="200" r="20"/><use class="ic" href="#i-search" x="38" y="187" width="26" height="26"/>
<rect class="box" x="90" y="196" width="70" height="82" rx="6"/><text class="chip" x="125" y="228">큰 DB</text><text class="chip" x="125" y="246">서버</text>
<circle class="box" cx="125" cy="162" r="22"/><use class="ic" href="#i-user-round" x="110" y="147" width="30" height="30"/><circle class="box" cx="141" cy="175" r="10"/><use class="ic" href="#i-book-open" x="135" y="169" width="13" height="13"/>
<rect class="box" x="164" y="160" width="70" height="118" rx="6"/><text class="chip" x="199" y="219">사본·캐시</text>
<circle class="new" cx="190" cy="128" r="16"/><use class="ic" href="#i-book-open" x="180" y="118" width="20" height="20"/><circle class="new" cx="212" cy="128" r="16"/><use class="ic" href="#i-book-open" x="202" y="118" width="20" height="20"/>
<rect class="box" x="238" y="124" width="70" height="154" rx="6"/><text class="chip" x="273" y="201">파티션</text>
<rect class="new" x="251" y="62" width="44" height="15" rx="3"/><rect class="new" x="251" y="81" width="44" height="15" rx="3"/><rect class="new" x="251" y="100" width="44" height="15" rx="3"/>
<rect class="kafka" x="312" y="88" width="70" height="190" rx="6"/><text class="chip" x="347" y="183">샤딩</text>
<circle class="kafka" cx="347" cy="30" r="13"/><use class="ic" href="#i-user-round" x="339" y="22" width="17" height="17"/><circle class="box" cx="356" cy="38" r="6"/><use class="ic" href="#i-book-open" x="352" y="34" width="8" height="8"/><circle class="kafka" cx="326" cy="66" r="13"/><use class="ic" href="#i-user-round" x="318" y="58" width="17" height="17"/><circle class="box" cx="335" cy="74" r="6"/><use class="ic" href="#i-book-open" x="331" y="70" width="8" height="8"/><circle class="kafka" cx="364" cy="66" r="13"/><use class="ic" href="#i-user-round" x="356" y="58" width="17" height="17"/><circle class="box" cx="373" cy="74" r="6"/><use class="ic" href="#i-book-open" x="369" y="70" width="8" height="8"/>
<text class="small" x="112" y="40">위로 갈수록</text><text class="small" x="112" y="58">손이 많이 가요</text>
</svg>
<ol class="steps">
<li>느린 조회는 인덱스부터 확인해요</li>
<li>읽기만 몰리면 사본이나 임시 저장(캐시)을 써요</li>
<li>더 큰 서버로도 벅차면 그때 샤딩해요</li>
</ol>
<p class="more"><a href="{{ '/2026/12/11/database-index/' | relative_url }}">3편 인덱스</a> · <a href="{{ '/2026/12/11/slow-query-explain/' | relative_url }}">4편 실행 계획</a> · <a href="{{ '/2026/11/16/why-cache/' | relative_url }}">Redis 캐시 편</a> · 참고: <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding">Microsoft: 샤딩이 맞지 않는 경우</a></p>
</section>

<section class="slide">
<h3>샤딩하기 전에 세 가지를 확인해요</h3>
<svg class="dg" viewBox="0 0 400 448" role="img" aria-label="확인할 세 가지를 위에서 아래로 그렸다. 첫째, 점원이 손님 번호를 넣어 조회하면 샤드 2 한 곳에만 간다. 둘째, 150번 손님의 정보와 주문이 같은 샤드 2에 있어 한 트랜잭션으로 묶인다. 셋째, 사는 지역을 샤드 키로 하면 서울 손님이 부산으로 이사할 때 데이터를 샤드 1에서 샤드 2로 옮겨야 한다. 값은 설명용 예시다">
<defs><marker id="sh12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="436" rx="12"/>
<text class="label center" x="200" y="28">① 조회에 손님 번호가 있나요?</text>
<circle class="box" cx="60" cy="72" r="22"/><use class="ic" href="#i-server" x="46" y="58" width="28" height="28"/><text class="chip" x="60" y="110">점원</text>
<circle class="kafka" cx="336" cy="72" r="22"/><use class="ic" href="#i-user-round" x="322" y="58" width="28" height="28"/><circle class="box" cx="352" cy="85" r="10"/><use class="ic" href="#i-book-open" x="345" y="78" width="14" height="14"/>
<text class="chip" x="336" y="110">DB 서버 2</text><text class="small" x="336" y="128">샤드 2</text>
<path class="line" d="M88,72 L306,72" marker-end="url(#sh12)"/><text class="chip" x="196" y="56">150번 주문 줘</text>
<text class="label center" x="200" y="162">② 함께 고칠 것이 한곳인가요?</text>
<rect class="line dash" x="24" y="178" width="352" height="96" rx="10"/>
<circle class="kafka" cx="64" cy="208" r="22"/><use class="ic" href="#i-user-round" x="50" y="194" width="28" height="28"/><circle class="box" cx="80" cy="221" r="10"/><use class="ic" href="#i-book-open" x="73" y="214" width="14" height="14"/>
<text class="chip" x="64" y="246">DB 서버 2</text><text class="small" x="64" y="264">샤드 2</text>
<rect class="new" x="128" y="190" width="112" height="34" rx="6"/><text class="chip" x="184" y="207">150번 정보</text>
<rect class="new" x="250" y="190" width="112" height="34" rx="6"/><text class="chip" x="306" y="207">150번 주문</text>
<text class="small" x="245" y="248">한 트랜잭션으로 묶여요</text>
<text class="label center" x="200" y="304">③ 키 값이 안 바뀌나요?</text>
<circle class="kafka" cx="70" cy="348" r="22"/><use class="ic" href="#i-user-round" x="56" y="334" width="28" height="28"/><circle class="box" cx="86" cy="361" r="10"/><use class="ic" href="#i-book-open" x="79" y="354" width="14" height="14"/>
<text class="chip" x="70" y="386">DB 서버 1</text><text class="small" x="70" y="404">샤드 1</text>
<circle class="kafka" cx="330" cy="348" r="22"/><use class="ic" href="#i-user-round" x="316" y="334" width="28" height="28"/><circle class="box" cx="346" cy="361" r="10"/><use class="ic" href="#i-book-open" x="339" y="354" width="14" height="14"/>
<text class="chip" x="330" y="386">DB 서버 2</text><text class="small" x="330" y="404">샤드 2</text>
<path class="line" d="M100,348 L300,348" marker-end="url(#sh12)"/><text class="alert" x="200" y="332">이사하면 옮겨야 해요</text>
<text class="chip" x="70" y="426">서울 손님</text><text class="chip" x="330" y="426">부산 손님</text>
</svg>
<ol class="steps">
<li>조회마다 손님 번호를 넣을 수 있는지 봐요</li>
<li>한 트랜잭션으로 묶을 데이터는 같은 샤드에 둬요</li>
<li>지역이 키라면 이사할 때 손님 데이터도 옮겨야 해요</li>
</ol>
<p class="more">트랜잭션은 <a href="{{ '/2026/12/13/transaction-acid/' | relative_url }}">5편 트랜잭션과 ACID</a>에서 봐요 · DB별 차이는 <a href="{{ '/2026/12/13/which-database/' | relative_url }}">DB별 특징 시리즈</a>에서 봐요 · 참고: <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding">Microsoft: 샤딩에서 고려할 점</a> · <a href="https://dev.mysql.com/doc/refman/8.4/en/xa.html">MySQL 8.4: 서버를 넘는 트랜잭션</a></p>
</section>
</div>

</div>
