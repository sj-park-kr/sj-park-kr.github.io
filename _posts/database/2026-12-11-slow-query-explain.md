---
layout: post
title: "DB 쿼리는 왜 느릴까? 가게 장부로 이해하는 실행 계획(EXPLAIN)"
description: "슬로우 쿼리(느린 쿼리)는 어떻게 찾고 실행 계획은 뭘까? EXPLAIN과 EXPLAIN ANALYZE, Seq Scan과 Index Scan, ORM에서 N+1 문제가 생기는 이유를 그림으로 설명합니다."
date: 2026-12-11 21:40:00 +0900
series: database
episode: 4
summary: "실행 계획을 보면 장부지기(DBMS)가 주문을 어떻게 찾는지 알 수 있어요. 느린 쿼리에 EXPLAIN을 붙여 어느 단계에서 표를 얼마나 읽을지 살펴봐요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-file-text" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-terminal" viewBox="0 0 24 24"><path d="M12 19h8"/><path d="m4 17 6-6-6-6"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 느린데 이유가 안 보여요</h2>

<section class="slide">
<h3>답이 맞아도 왜 느린지는 안 보여요</h3>
<svg class="dg" viewBox="0 0 400 228" role="img" aria-label="같은 부탁에 장부지기가 일한 시간을 위아래 같은 시간 축으로 비교한다. 3번 손님의 주문을 부탁하면 어제는 짧은 시간인 0.01초 만에 주문 1줄이 왔고, 오늘은 긴 시간인 3초 뒤에 같은 주문 1줄이 왔다. 시간은 설명용 예시이고 막대 길이는 실제 비율이 아니다">
<rect class="line" x="6" y="6" width="388" height="104" rx="12"/>
<text class="label center" x="200" y="28">어제: 금방 와요</text>
<circle class="kafka" cx="46" cy="70" r="22"/><use class="ic" href="#i-user-round" x="32" y="56" width="28" height="28"/><text class="chip" x="46" y="106">장부지기</text>
<text class="small" x="200" y="52">장부지기가 일한 시간</text>
<rect class="new" x="86" y="60" width="20" height="24" rx="5"/><text class="chip" x="236" y="77">0.01초 뒤 주문 1줄</text>
<rect class="line" x="6" y="118" width="388" height="104" rx="12"/>
<text class="label center" x="200" y="140">오늘: 한참 걸려요</text>
<circle class="kafka" cx="46" cy="182" r="22"/><use class="ic" href="#i-user-round" x="32" y="168" width="28" height="28"/><text class="chip" x="46" y="218">장부지기</text>
<text class="small" x="200" y="164">장부지기가 일한 시간</text>
<rect class="bad" x="86" y="172" width="170" height="24" rx="5"/><text class="alert" x="322" y="180">3초 뒤</text><text class="alert" x="322" y="198">주문 1줄</text>
<path class="rule" d="M12,114 L388,114"/></svg>
<ol class="steps">
<li>점원(서버 앱)의 부탁은 같았어요 (예시)</li>
<li>어떻게 찾았는지는 답에 안 담겨요</li>
</ol>
<p class="more">점원·장부지기(DBMS) 이야기는 <a href="{{ '/2026/12/08/why-database/' | relative_url }}">1편 데이터베이스</a>에서 시작해요</p>
</section>

<section class="slide">
<h3>느린 쿼리부터 로그에서 골라요</h3>
<svg class="dg" viewBox="0 0 400 244" role="img" aria-label="개발자가 장부지기에게 1초 넘게 걸린 부탁을 적으라고 정해 둔다. 장부지기가 받은 부탁 중 상품 목록은 0.01초, 로그인은 0.02초, 주문 내역은 3초가 걸렸다. 장부지기는 3초 걸린 주문 내역만 느린 쿼리 로그에 적는다. 시간은 설명용 예시다">
<defs><marker id="qp2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="232" rx="12"/>
<circle class="me" cx="230" cy="40" r="20"/><use class="ic" href="#i-terminal" x="217" y="27" width="26" height="26"/><text class="chip" x="282" y="45">개발자</text>
<path class="line" d="M230,64 L230,108" marker-end="url(#qp2)"/><text class="chip" x="312" y="90">1초 넘으면 적어</text>
<text class="small" x="88" y="84">받은 부탁</text>
<rect class="box" x="18" y="94" width="140" height="36" rx="6"/><text class="chip" x="88" y="117">상품 0.01초</text>
<rect class="box" x="18" y="138" width="140" height="36" rx="6"/><text class="chip" x="88" y="161">로그인 0.02초</text>
<rect class="bad" x="18" y="182" width="140" height="36" rx="6"/><text class="chip" x="88" y="205">주문 내역 3초</text>
<path class="line" d="M160,112 L204,130" marker-end="url(#qp2)"/><path class="line" d="M160,156 L202,142" marker-end="url(#qp2)"/><path class="line" d="M160,200 L210,158" marker-end="url(#qp2)"/>
<circle class="kafka" cx="230" cy="138" r="24"/><use class="ic" href="#i-user-round" x="215" y="123" width="30" height="30"/><text class="chip" x="236" y="188">장부지기</text>
<path class="line" d="M258,138 L312,138" marker-end="url(#qp2)"/>
<circle class="new" cx="342" cy="138" r="26"/><use class="ic" href="#i-file-text" x="326" y="122" width="32" height="32"/><text class="chip" x="332" y="188">느린 쿼리 로그</text><text class="small" x="316" y="214">3초만 적어요</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M258,138 L312,138"/></circle>
</svg>
<ol class="steps">
<li>느린 SQL(슬로우 쿼리)을 기록에서 찾아요</li>
<li>기준 시간은 개발자가 정해요 (예시)</li>
<li>PostgreSQL·MySQL은 별도 설정이 필요해요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/runtime-config-logging.html#GUC-LOG-MIN-DURATION-STATEMENT">PostgreSQL: 느린 문장 기록</a> · <a href="https://dev.mysql.com/doc/refman/8.4/en/slow-query-log.html">MySQL 8.4: slow query log</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">실행 계획: 장부지기가 고른 방법이에요</h2>

<section class="slide">
<h3>SQL에는 원하는 것만 적어요</h3>
<svg class="dg" viewBox="0 0 400 278" role="img" aria-label="점원이 장부지기에게 3번 손님의 주문을 달라는 SQL을 보낸다. 장부지기 앞에는 주문 표를 처음부터 다 읽는 방법과 찾아보기를 보고 찾아가는 방법이 있다. 두 방법의 답은 같다">
<defs><marker id="qp3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="266" rx="12"/>
<circle class="box" cx="52" cy="58" r="24"/><use class="ic" href="#i-server" x="37" y="43" width="30" height="30"/><text class="chip" x="52" y="104">점원</text>
<circle class="kafka" cx="348" cy="58" r="24"/><use class="ic" href="#i-user-round" x="333" y="43" width="30" height="30"/><text class="chip" x="348" y="104">장부지기</text>
<path class="line" d="M82,58 L318,58" marker-end="url(#qp3)"/><text class="chip" x="200" y="46">3번 손님 주문 줘</text><text class="small" x="200" y="80">SQL 한 문장</text>
<path class="line" d="M336,114 L296,158" marker-end="url(#qp3)"/><path class="line" d="M318,92 L124,158" marker-end="url(#qp3)"/>
<text class="small" x="88" y="134">방법 두 가지</text>
<rect class="box" x="24" y="162" width="168" height="76" rx="10"/><use class="ic" href="#i-book-open" x="94" y="170" width="28" height="28"/><text class="chip" x="108" y="224">처음부터 다 읽기</text>
<rect class="box" x="208" y="162" width="168" height="76" rx="10"/><use class="ic" href="#i-search" x="278" y="170" width="28" height="28"/><text class="chip" x="292" y="224">찾아보기로 찾기</text>
<text class="small" x="200" y="260">어느 쪽이든 답은 같아요</text>
</svg>
<ol class="steps">
<li>방법은 장부지기(DBMS)가 정해요</li>
<li>고른 방법에 따라 읽는 양이 달라요</li>
</ol>
<p class="more">찾아보기(인덱스)는 <a href="{{ '/2026/12/11/database-index/' | relative_url }}">3편 인덱스</a>에서 봐요</p>
</section>

<section class="slide">
<h3>고른 방법이 실행 계획이에요</h3>
<svg class="dg" viewBox="0 0 400 262" role="img" aria-label="장부지기 안의 옵티마이저가 두 방법의 비용을 어림한다. 처음부터 다 읽기는 비용 100, 찾아보기로 찾기는 비용 8이다. 비용이 작은 찾아보기 방법을 골라 실행 계획으로 삼는다. 숫자는 설명용 예시다">
<defs><marker id="qp4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="250" rx="12"/>
<circle class="kafka" cx="200" cy="48" r="24"/><use class="ic" href="#i-user-round" x="185" y="33" width="30" height="30"/><text class="chip" x="274" y="44">장부지기</text><text class="small" x="274" y="62">옵티마이저</text>
<path class="line" d="M178,60 L110,104" marker-end="url(#qp4)"/><path class="line" d="M222,60 L290,104" marker-end="url(#qp4)"/>
<rect class="box" x="24" y="108" width="168" height="60" rx="10"/><text class="chip" x="108" y="132">처음부터 다 읽기</text><text class="small" x="108" y="156">어림 비용 100</text>
<rect class="new" x="208" y="108" width="168" height="60" rx="10"/><text class="chip" x="292" y="132">찾아보기로 찾기</text><text class="small" x="292" y="156">어림 비용 8</text>
<path class="line" d="M292,172 L292,198" marker-end="url(#qp4)"/><text class="chip" x="338" y="190">고름</text>
<rect class="new" x="208" y="202" width="168" height="40" rx="10"/><use class="ic" href="#i-file-text" x="222" y="209" width="26" height="26"/><text class="big" x="308" y="228">실행 계획</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M292,172 L292,198"/></circle>
</svg>
<ol class="steps">
<li>계획 담당(옵티마이저)이 방법마다 비용을 예상해요</li>
<li>장부지기는 예상 비용이 가장 낮은 방법을 골라요</li>
<li>비용 8은 8초라는 뜻이 아니에요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/planner-optimizer.html">PostgreSQL: 계획 만들기</a> · <a href="https://www.postgresql.org/docs/current/using-explain.html">비용 읽기</a></p>
</section>

<section class="slide">
<h3>EXPLAIN을 붙이면 계획만 보여 줘요</h3>
<svg class="dg" viewBox="0 0 400 248" role="img" aria-label="개발자가 SQL 앞에 EXPLAIN을 붙여 장부지기에게 보낸다. 장부지기는 주문 표를 읽지 않고 어떻게 찾을지 적은 실행 계획을 개발자에게 돌려준다">
<defs><marker id="qp5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="236" rx="12"/>
<circle class="me" cx="52" cy="68" r="24"/><use class="ic" href="#i-terminal" x="37" y="53" width="30" height="30"/><text class="chip" x="52" y="116">개발자</text>
<circle class="kafka" cx="252" cy="68" r="24"/><use class="ic" href="#i-user-round" x="237" y="53" width="30" height="30"/><text class="chip" x="252" y="116">장부지기</text>
<path class="line" d="M82,56 L222,56" marker-end="url(#qp5)"/><text class="mono" x="152" y="44" style="text-anchor:middle">EXPLAIN SELECT …</text>
<path class="line" d="M222,82 L82,82" marker-end="url(#qp5)"/><text class="chip" x="152" y="104">계획만 답해요</text>
<path class="line dash" d="M280,68 L326,68"/><circle class="box" cx="354" cy="68" r="24"/><use class="ic" href="#i-book-open" x="339" y="53" width="30" height="30"/><text class="chip" x="354" y="116">주문 표</text><text class="small" x="334" y="140">안 읽어요</text>
<rect class="new" x="40" y="154" width="320" height="72" rx="10"/>
<text class="chip" x="200" y="180">돌려받은 실행 계획 (요약)</text>
<text class="chip" x="200" y="208">찾아보기로 3번 손님 주문 찾기</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M82,56 L222,56 M222,82 L82,82"/></circle>
</svg>
<ol class="steps">
<li>개발자는 느린 SQL 앞에 EXPLAIN을 붙여요</li>
<li>계획에는 표를 읽는 순서와 방법이 나와요</li>
<li>출력 모양은 DB마다 달라요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/sql-explain.html">PostgreSQL: EXPLAIN</a> · <a href="https://dev.mysql.com/doc/refman/8.4/en/explain.html">MySQL 8.4: EXPLAIN</a></p>
</section>

<section class="slide">
<h3>전부 읽는지 인덱스를 쓰는지 봐요</h3>
<svg class="dg" viewBox="0 0 400 276" role="img" aria-label="100만 줄짜리 주문 표에서 3번 손님의 주문 1줄을 찾는 두 계획을 좌우로 비교한다. 왼쪽 Seq Scan은 첫 줄부터 100만째 줄까지 모두 읽는다. 오른쪽 Index Scan은 찾아보기에서 3번의 위치를 확인한 뒤 그 줄만 읽고 나머지는 건너뛴다. 줄 수는 설명용 예시다">
<defs><marker id="qp10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="190" height="264" rx="12"/>
<text class="label center" x="101" y="32">Seq Scan</text><text class="small" x="101" y="52">전체 스캔(풀 스캔)</text>
<rect class="bad" x="24" y="66" width="154" height="30" rx="6"/><text class="chip" x="101" y="86">1째 줄 읽음</text>
<rect class="bad" x="24" y="102" width="154" height="30" rx="6"/><text class="chip" x="101" y="122">2째 줄 읽음</text>
<rect class="bad" x="24" y="138" width="154" height="30" rx="6"/><text class="chip" x="101" y="158">3째 줄 읽음</text>
<text class="big" x="101" y="194">⋮</text>
<rect class="bad" x="24" y="222" width="154" height="30" rx="6"/><text class="chip" x="101" y="242">100만째 줄 읽음</text>
<rect class="line" x="204" y="6" width="190" height="264" rx="12"/>
<text class="label center" x="299" y="32">Index Scan</text><text class="small" x="299" y="52">인덱스 스캔</text>
<rect class="kafka" x="222" y="66" width="154" height="46" rx="8"/><use class="ic" href="#i-search" x="232" y="77" width="24" height="24"/><text class="chip" x="316" y="94">3번 위치 확인</text>
<path class="line" d="M299,114 L299,134" marker-end="url(#qp10)"/>
<rect class="new" x="222" y="138" width="154" height="30" rx="6"/><text class="chip" x="299" y="158">그 줄만 읽음</text>
<rect class="line dash" x="222" y="222" width="154" height="30" rx="6"/><text class="small" x="299" y="242">나머지는 건너뜀</text>
<path class="rule" d="M200,12 L200,268"/></svg>
<ol class="steps">
<li>찾아보기(인덱스)를 썼는지부터 봐요</li>
<li>한 줄을 찾으려고 큰 표를 다 읽는지 확인해요</li>
<li>몇 줄 안 되는 표는 전부 읽어도 괜찮아요</li>
</ol>
<p class="more">이름은 PostgreSQL 기준이고 MySQL은 전부 읽기를 type 칸에 ALL로 적어요 · 참고: <a href="https://www.postgresql.org/docs/current/using-explain.html">PostgreSQL: EXPLAIN 읽기</a> · <a href="https://www.postgresql.org/docs/current/indexes-examine.html">인덱스 사용 살펴보기</a> · <a href="https://dev.mysql.com/doc/refman/8.4/en/explain-output.html">MySQL 8.4: EXPLAIN 출력</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">읽기: 어디서 일이 많은지 봐요</h2>

<section class="slide">
<h3>표가 둘이면 각각 찾아서 붙여요</h3>
<svg class="dg" viewBox="0 0 400 306" role="img" aria-label="3번 손님의 이름과 주문을 함께 찾는 실행 계획을 위에서 아래로 보여 준다. 손님 표에서는 인덱스로 3번 손님 1줄을 찾는다. 주문 표에는 손님 번호 인덱스가 없어 100만 줄을 전부 읽어 3번 손님 주문을 찾는다. 찾은 둘을 조인으로 붙여 결과를 만든다. 줄 수는 설명용 예시다">
<defs><marker id="qp6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="294" rx="12"/>
<rect class="box" x="18" y="18" width="166" height="84" rx="10"/><text class="chip" x="101" y="42">손님 찾기</text><text class="small" x="101" y="64">Index Scan</text><text class="small" x="101" y="84">3번 손님 1줄</text>
<rect class="bad" x="216" y="18" width="166" height="84" rx="10"/><text class="chip" x="299" y="42">주문 찾기</text><text class="small" x="299" y="62">Seq Scan</text><text class="small" x="299" y="80">인덱스가 없어</text><text class="small" x="299" y="96">100만 줄 읽기</text>
<path class="line" d="M101,106 L162,150" marker-end="url(#qp6)"/><path class="line" d="M299,106 L238,150" marker-end="url(#qp6)"/>
<rect class="kafka" x="110" y="154" width="180" height="52" rx="10"/><text class="chip" x="200" y="176">둘을 붙이기</text><text class="small" x="200" y="196">조인</text>
<path class="line" d="M200,210 L200,244" marker-end="url(#qp6)"/>
<rect class="new" x="90" y="248" width="220" height="40" rx="10"/><text class="chip" x="200" y="273">결과: 3번 손님과 주문</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M101,106 L162,150"/></circle><circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M299,106 L238,150"/></circle>
</svg>
<ol class="steps">
<li>이번엔 주문 표에 인덱스가 없어요 (예시)</li>
<li>계획에는 할 일이 여러 개 적혀요</li>
<li>가장 많은 줄을 읽는 단계부터 살펴봐요</li>
</ol>
<p class="more">조인은 <a href="{{ '/2026/12/10/table-key-join/' | relative_url }}">2편 테이블과 키</a>에서 봐요 · 참고: <a href="https://www.postgresql.org/docs/current/using-explain.html">PostgreSQL: 계획 단계</a></p>
</section>

<section class="slide">
<h3>EXPLAIN ANALYZE는 실행 시간을 재요</h3>
<svg class="dg" viewBox="0 0 400 258" role="img" aria-label="개발자가 받는 답을 위아래로 비교한다. 위의 EXPLAIN은 장부지기가 주문 표를 읽지 않고 예상 줄 수만 답한다. 아래의 EXPLAIN ANALYZE는 장부지기가 주문 표를 실제로 읽고 예상 줄 수, 실제 줄 수, 실제 시간을 답한다. 숫자는 설명용 예시다">
<defs><marker id="qp7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="116" rx="12"/>
<text class="label center" x="200" y="28">EXPLAIN</text>
<circle class="box" cx="42" cy="66" r="22"/><use class="ic" href="#i-book-open" x="28" y="52" width="28" height="28"/><text class="chip" x="42" y="108">표 안 읽음</text>
<path class="line dash" d="M68,66 L124,66"/>
<circle class="kafka" cx="150" cy="66" r="22"/><use class="ic" href="#i-user-round" x="136" y="52" width="28" height="28"/><text class="chip" x="150" y="108">장부지기</text>
<path class="line" d="M176,66 L222,66" marker-end="url(#qp7)"/>
<rect class="box" x="226" y="34" width="156" height="80" rx="10"/><text class="small" x="304" y="58">개발자가 받는 답</text><text class="chip" x="304" y="88">예상 1줄</text>
<rect class="line" x="6" y="130" width="388" height="122" rx="12"/>
<text class="label center" x="200" y="152">EXPLAIN ANALYZE</text>
<circle class="box" cx="42" cy="190" r="22"/><use class="ic" href="#i-book-open" x="28" y="176" width="28" height="28"/><text class="chip" x="42" y="232">표를 읽음</text>
<path class="line" d="M124,190 L68,190" marker-end="url(#qp7)"/>
<circle class="kafka" cx="150" cy="190" r="22"/><use class="ic" href="#i-user-round" x="136" y="176" width="28" height="28"/><text class="chip" x="150" y="232">장부지기</text>
<path class="line" d="M176,190 L222,190" marker-end="url(#qp7)"/>
<rect class="new" x="226" y="162" width="156" height="84" rx="10"/><text class="small" x="304" y="180">개발자가 받는 답</text><text class="chip" x="304" y="202">예상 1줄</text><text class="chip" x="304" y="220">실제 1줄</text><text class="chip" x="304" y="238">실제 0.01초</text>
<path class="rule" d="M12,126 L388,126"/></svg>
<ol class="steps">
<li>EXPLAIN에 나온 줄 수는 예상치예요</li>
<li>EXPLAIN ANALYZE로 실제 읽은 줄 수도 확인해요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/sql-explain.html">PostgreSQL: EXPLAIN ANALYZE</a></p>
</section>

<section class="slide">
<h3>예상과 실제가 다르면 통계를 의심해요</h3>
<svg class="dg" viewBox="0 0 400 298" role="img" aria-label="순서를 보여 준다. 1번 장부지기의 통계 메모에는 3번 손님의 주문이 1줄이라고 적혀 있다. 2번 점원이 거래처인 3번 손님의 옛 주문 5만 줄을 한꺼번에 옮겨 담는다. 3번 메모는 그대로라 장부지기는 1줄로 믿고 찾아보기를 고른다. 4번 실제로는 5만 줄이라 하나씩 찾아가느라 느려진다. 숫자는 설명용 예시다">
<defs><marker id="qp8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="286" rx="12"/>
<circle class="kafka" cx="40" cy="39" r="19"/><use class="ic" href="#i-user-round" x="28" y="27" width="24" height="24"/><rect class="box" x="70" y="18" width="312" height="42" rx="8"/><text class="chip" x="226" y="44">① 장부지기 메모: 3번 손님 주문 1줄</text>
<path class="line" d="M226,62 L226,78" marker-end="url(#qp8)"/>
<circle class="box" cx="40" cy="108" r="19"/><use class="ic" href="#i-server" x="28" y="96" width="24" height="24"/><rect class="box" x="70" y="82" width="312" height="52" rx="8"/><text class="chip" x="226" y="104">② 거래처인 3번 손님의 옛 주문</text><text class="chip" x="226" y="124">5만 줄을 한꺼번에 옮겨 담아요</text>
<path class="line" d="M226,136 L226,152" marker-end="url(#qp8)"/>
<circle class="kafka" cx="40" cy="182" r="19"/><use class="ic" href="#i-user-round" x="28" y="170" width="24" height="24"/><rect class="bad" x="70" y="156" width="312" height="52" rx="8"/><text class="chip" x="226" y="178">③ 메모는 그대로라 1줄로 믿고</text><text class="chip" x="226" y="198">찾아보기를 골라요</text>
<path class="line" d="M226,210 L226,226" marker-end="url(#qp8)"/>
<circle class="box" cx="40" cy="256" r="19"/><use class="ic" href="#i-book-open" x="28" y="244" width="24" height="24"/><rect class="bad" x="70" y="230" width="312" height="52" rx="8"/><text class="chip" x="226" y="252">④ 실제는 5만 줄이라</text><text class="chip" x="226" y="272">하나씩 찾아가 느려져요</text>
</svg>
<ol class="steps">
<li>이 메모가 통계(표의 요약 정보)예요</li>
<li>첫 장의 3초도 낡은 통계 탓일 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/routine-vacuuming.html#VACUUM-FOR-STATISTICS">PostgreSQL: 계획용 통계</a></p>
</section>

<section class="slide">
<h3>표의 내용이 많이 바뀌면 DB가 통계를 새로 모아요</h3>
<svg class="dg" viewBox="0 0 400 228" role="img" aria-label="100만 줄짜리 주문 표를 위아래로 비교한다. 새로 모으는 기준은 약 10만 줄이다. 위처럼 5만 줄이 바뀌면 기준에 못 미쳐 통계가 그대로다. 아래처럼 15만 줄이 바뀌면 기준을 넘어 통계를 새로 모은다. 줄 수는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="104" rx="12"/>
<text class="label center" x="200" y="28">5만 줄이 바뀜</text>
<rect class="box" x="24" y="46" width="75" height="24" rx="5"/><path class="line dash" d="M174,40 L174,78"/><text class="small" x="174" y="96">기준 약 10만 줄</text>
<text class="alert" x="326" y="63">통계 그대로</text>
<rect class="line" x="6" y="118" width="388" height="104" rx="12"/>
<text class="label center" x="200" y="140">15만 줄이 바뀜</text>
<rect class="new" x="24" y="158" width="225" height="24" rx="5"/><path class="line dash" d="M174,152 L174,190"/><text class="small" x="174" y="208">기준 약 10만 줄</text>
<text class="chip" x="326" y="175">새로 모음</text>
<path class="rule" d="M12,114 L388,114"/>
</svg>
<ol class="steps">
<li>100만 줄 표는 약 10만 줄이 기준이에요 (예시)</li>
<li>5만 줄만 추가하면 예전 통계가 그대로 남아요</li>
<li>급하면 개발자가 ANALYZE를 실행해요</li>
</ol>
<p class="more">기본 설정 기준이고 MySQL 명령은 ANALYZE TABLE이에요 · 참고: <a href="https://www.postgresql.org/docs/current/routine-vacuuming.html#AUTOVACUUM">PostgreSQL: autovacuum</a> · <a href="https://dev.mysql.com/doc/refman/8.4/en/innodb-persistent-stats.html">MySQL 8.4: 통계 갱신</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">N+1: 편한 도구가 요청을 늘려요</h2>

<section class="slide">
<h3>ORM은 SQL을 대신 써 주는 도구예요</h3>
<svg class="dg" viewBox="0 0 400 232" role="img" aria-label="점원 코드가 ORM에게 코드로 부탁하면 ORM이 SQL로 바꿔 장부지기에게 보낸다. 예를 들어 개발자가 주문 전부 가져오기라고 쓴 코드는 ORM이 만든 SQL SELECT * FROM orders가 된다">
<defs><marker id="qp11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="220" rx="12"/>
<circle class="box" cx="46" cy="60" r="22"/><use class="ic" href="#i-server" x="32" y="46" width="28" height="28"/><text class="chip" x="46" y="106">점원 코드</text>
<circle class="new" cx="200" cy="60" r="22"/><use class="ic" href="#i-file-text" x="186" y="46" width="28" height="28"/><text class="chip" x="200" y="106">ORM</text>
<circle class="kafka" cx="354" cy="60" r="22"/><use class="ic" href="#i-user-round" x="340" y="46" width="28" height="28"/><text class="chip" x="354" y="106">장부지기</text>
<path class="line" d="M74,60 L170,60" marker-end="url(#qp11)"/><text class="chip" x="122" y="48">코드</text>
<path class="line" d="M228,60 L324,60" marker-end="url(#qp11)"/><text class="chip" x="276" y="48">SQL</text>
<rect class="box" x="24" y="124" width="352" height="40" rx="8"/><text class="small" x="92" y="149">개발자가 쓴 코드</text><text class="mono" x="268" y="149" style="text-anchor:middle">주문 전부 가져오기</text>
<path class="line" d="M200,166 L200,178" marker-end="url(#qp11)"/>
<rect class="new" x="24" y="180" width="352" height="40" rx="8"/><text class="small" x="92" y="205">ORM이 만든 SQL</text><text class="mono" x="268" y="205" style="text-anchor:middle">SELECT * FROM orders</text>
<circle class="packet" r="5"><animateMotion dur="2s" repeatCount="indefinite" path="M74,60 L170,60 M228,60 L324,60"/></circle>
</svg>
<ol class="steps">
<li>개발자는 SQL 대신 코드로 DB를 다뤄요</li>
<li>표의 한 줄을 코드에서 객체 하나로 다뤄요</li>
<li>그래서 SQL이 눈에 잘 안 보여요</li>
</ol>
<p class="more">ORM은 객체 관계 매핑의 줄임말이고 코드는 설명용 의사 코드예요 · 참고: <a href="https://guides.rubyonrails.org/active_record_basics.html">Rails 가이드: Active Record</a></p>
</section>

<section class="slide">
<h3>ORM은 주문 목록 조회를 미룰 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 244" role="img" aria-label="코드 세 줄에서 SQL이 언제 나가는지 위에서 아래로 보여 준다. 1번 결제된 주문 100건이라고 적는 줄에서는 DB에 가지 않는다. 2번 그 주문들을 하나씩 돌기 시작하는 줄에서 주문 SQL이 1번 나간다. 3번 주문의 손님 이름을 출력하는 줄에서 손님 SQL이 1번 더 나간다">
<defs><marker id="qp12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="232" rx="12"/>
<rect class="box" x="14" y="20" width="262" height="56" rx="8"/><text class="mono" x="22" y="53" style="text-anchor:start">① 주문들 = 결제된 주문 100건</text><path class="line" d="M278,48 L290,48" marker-end="url(#qp12)"/><rect class="line dash" x="294" y="20" width="92" height="56" rx="8"/><text class="chip" x="340" y="53">DB에 안 감</text>
<rect class="box" x="14" y="94" width="262" height="56" rx="8"/><text class="mono" x="22" y="127" style="text-anchor:start">② for 주문 in 주문들:</text><path class="line" d="M278,122 L290,122" marker-end="url(#qp12)"/><rect class="new" x="294" y="94" width="92" height="56" rx="8"/><text class="chip" x="340" y="118">주문 SQL</text><text class="chip" x="340" y="138">1번</text>
<rect class="box" x="14" y="168" width="262" height="56" rx="8"/><text class="mono" x="46" y="201" style="text-anchor:start">③ 출력(주문.손님.이름)</text><path class="line" d="M278,196 L290,196" marker-end="url(#qp12)"/><rect class="kafka" x="294" y="168" width="92" height="56" rx="8"/><text class="chip" x="340" y="192">손님 SQL</text><text class="chip" x="340" y="212">1번 더</text>
</svg>
<ol class="steps">
<li>목록을 읽을 때 쿼리를 실행해요 (지연 실행)</li>
<li>이름을 꺼낼 때 손님 정보를 읽어요 (지연 로딩)</li>
<li>안 쓸 손님 정보는 안 읽으려는 거예요</li>
</ol>
<p class="more">Django 기준이고 ORM마다 달라요 · 참고: <a href="https://docs.djangoproject.com/en/stable/topics/db/queries/#querysets-are-lazy">Django: QuerySet의 실행 시점</a> · <a href="https://docs.sqlalchemy.org/en/20/orm/queryguide/relationships.html">SQLAlchemy: 연결된 값 불러오기</a></p>
</section>

<section class="slide">
<h3>반복문에서 쓰면 101번 묻게 돼요</h3>
<svg class="dg" viewBox="0 0 400 282" role="img" aria-label="개발자가 결제된 주문 100건을 하나씩 돌며 손님 이름을 꺼내는 코드를 썼다. 점원은 주문 목록을 1번 조회한 뒤 주문마다 손님을 따로 조회해 장부지기에게 모두 101번 묻는다. 건수는 설명용 예시다">
<defs><marker id="qp9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="270" rx="12"/>
<rect class="box" x="60" y="16" width="280" height="86" rx="8"/><text class="small" x="200" y="36">개발자가 쓴 코드</text><text class="mono" x="84" y="58" style="text-anchor:start">주문들 = 결제된 주문 100건</text><text class="mono" x="84" y="76" style="text-anchor:start">for 주문 in 주문들:</text><text class="mono" x="108" y="94" style="text-anchor:start">출력(주문.손님.이름)</text>
<circle class="box" cx="46" cy="180" r="22"/><use class="ic" href="#i-server" x="32" y="166" width="28" height="28"/><text class="chip" x="46" y="226">점원</text>
<circle class="kafka" cx="354" cy="180" r="22"/><use class="ic" href="#i-user-round" x="340" y="166" width="28" height="28"/><text class="chip" x="354" y="226">장부지기</text>
<path class="line" d="M74,134 L326,134" marker-end="url(#qp9)"/><text class="chip" x="200" y="124">주문 100건 조회</text>
<path class="line" d="M74,166 L326,166" marker-end="url(#qp9)"/><text class="chip" x="200" y="156">1번째 손님 조회</text>
<path class="line" d="M74,198 L326,198" marker-end="url(#qp9)"/><text class="chip" x="200" y="188">2번째 손님 조회</text>
<text class="big" x="200" y="228">⋮</text>
<path class="line" d="M74,262 L326,262" marker-end="url(#qp9)"/><text class="chip" x="200" y="252">100번째 손님 조회</text>
</svg>
<ol class="steps">
<li>개발자는 이름을 꺼냈을 뿐이에요</li>
<li>목록 조회 한 번에 주문별 조회 N번이 더해져 N+1이에요</li>
<li>조회 한 번은 빨라서 느린 쿼리 로그에 안 남을 수 있어요</li>
</ol>
<p class="more">손님이 모두 다르다고 가정한 횟수예요. 손으로 SQL을 써도 반복문에서 부르면 생겨요 · 참고: <a href="https://guides.rubyonrails.org/active_record_querying.html#n-1-queries-problem">Rails 가이드: N+1 queries problem</a></p>
</section>

<section class="slide">
<h3>손님 정보도 미리 가져오면 조회 횟수가 줄어요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="손님도 함께 가져오라고 고친 코드는 손님도 쓸 것이라고 ORM에게 미리 알린다. 점원은 장부지기에게 1번 주문 100건을 묻고 2번 그 손님들을 한 번에 묻는다. 101번이던 요청이 2번이 된다. 건수는 설명용 예시다">
<defs><marker id="qp13" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<rect class="new" x="60" y="16" width="280" height="60" rx="8"/><text class="small" x="200" y="38">고친 코드</text><text class="mono" x="200" y="62" style="text-anchor:middle">결제된 주문 100건 (손님도 함께)</text>
<circle class="box" cx="46" cy="140" r="22"/><use class="ic" href="#i-server" x="32" y="126" width="28" height="28"/><text class="chip" x="46" y="186">점원</text>
<circle class="kafka" cx="354" cy="140" r="22"/><use class="ic" href="#i-user-round" x="340" y="126" width="28" height="28"/><text class="chip" x="354" y="186">장부지기</text>
<path class="line" d="M74,120 L326,120" marker-end="url(#qp13)"/><text class="chip" x="200" y="110">① 주문 100건 줘</text>
<path class="line" d="M74,164 L326,164" marker-end="url(#qp13)"/><text class="chip" x="200" y="154">② 그 손님들 한 번에 줘</text>
<text class="big" x="200" y="222">101번이 2번으로</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M74,120 L326,120 M74,164 L326,164"/></circle>
</svg>
<ol class="steps">
<li>쓸 값을 ORM에 미리 알려요(eager loading)</li>
<li>안 쓸 값까지 미리 받지는 않아요</li>
<li>ORM 로그에서 SQL이 몇 번 나갔는지 봐요</li>
</ol>
<p class="more">실제 코드는 ORM마다 달라요. JOIN으로 1번에 가져오는 방법도 있어요 · 참고: <a href="https://guides.rubyonrails.org/active_record_querying.html#eager-loading-associations">Rails 가이드: eager loading</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 무엇을 고치고 조심해요?</h2>

<section class="slide">
<h3>계획에서 본 원인에 맞춰 고쳐요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="계획에서 본 것 세 가지와 해 볼 일. 첫째 몇 줄을 찾는데 전부 읽으면 인덱스를 검토한다. 둘째 예상 줄 수와 실제 줄 수가 크게 다르면 ANALYZE 명령으로 통계를 새로 모은다. 셋째 필요보다 많은 줄을 가져오면 조건이나 LIMIT으로 줄인다">
<rect class="line" x="6" y="6" width="388" height="218" rx="12"/>
<rect class="box" x="18" y="18" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="47" r="20"/><use class="ic" href="#i-book-open" x="39" y="34" width="26" height="26"/><text class="chip" x="88" y="44" style="text-anchor:start">몇 줄 찾는데 전부 읽어요</text><text class="small" x="88" y="65" style="text-anchor:start">인덱스를 만들지 검토해요</text>
<rect class="box" x="18" y="86" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="115" r="20"/><use class="ic" href="#i-file-text" x="39" y="102" width="26" height="26"/><text class="chip" x="88" y="112" style="text-anchor:start">예상과 실제가 크게 달라요</text><text class="small" x="88" y="133" style="text-anchor:start">ANALYZE 명령으로 통계를 새로 모아요</text>
<rect class="box" x="18" y="154" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="183" r="20"/><use class="ic" href="#i-search" x="39" y="170" width="26" height="26"/><text class="chip" x="88" y="180" style="text-anchor:start">안 쓸 줄까지 가져와요</text><text class="small" x="88" y="201" style="text-anchor:start">조건이나 LIMIT(줄 수 제한)으로 덜 받아요</text>
</svg>
<ol class="steps">
<li>개발자는 한 번에 하나만 바꿔요</li>
<li>AI가 추천한 방법도 시간을 다시 재요</li>
<li>ANALYZE만 쓰면 통계만 새로 모아요</li>
</ol>
</section>

<section class="slide">
<h3>쓸 때는 세 가지를 조심해요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="조심할 점 세 가지. 첫째 EXPLAIN ANALYZE를 지우기 문장에 붙이면 실제로 지워진다. 둘째 작은 연습용 표의 계획은 큰 표의 계획과 다를 수 있다. 셋째 계획이 괜찮아도 다른 작업이 고치는 줄의 잠금을 기다리면 느릴 수 있다">
<rect class="line" x="6" y="6" width="388" height="218" rx="12"/>
<rect class="box" x="18" y="18" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="47" r="20"/><use class="ic" href="#i-terminal" x="39" y="34" width="26" height="26"/><text class="chip" x="88" y="44" style="text-anchor:start">DELETE에 EXPLAIN ANALYZE</text><text class="small" x="88" y="65" style="text-anchor:start">PostgreSQL에서는 진짜 지워져요</text>
<rect class="box" x="18" y="86" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="115" r="20"/><use class="ic" href="#i-book-open" x="39" y="102" width="26" height="26"/><text class="chip" x="88" y="112" style="text-anchor:start">작은 연습용 표로 재기</text><text class="small" x="88" y="133" style="text-anchor:start">큰 표에서는 계획이 달라질 수 있어요</text>
<rect class="box" x="18" y="154" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="183" r="20"/><use class="ic" href="#i-user-round" x="39" y="170" width="26" height="26"/><text class="chip" x="88" y="180" style="text-anchor:start">계획만 탓하기</text><text class="small" x="88" y="201" style="text-anchor:start">남이 고치는 줄을 기다릴 수도 있어요</text>
</svg>
<ol class="steps">
<li>데이터를 바꾸는 SQL은 EXPLAIN만 먼저 써요</li>
<li>실제와 비슷한 양의 데이터로 재요</li>
<li>다른 작업이 잠근 줄을 기다리는지도 확인해요</li>
</ol>
<p class="more">PostgreSQL은 BEGIN과 ROLLBACK 사이에서 재면 변경을 되돌려요 · 잠금 때문에 기다리는 일은 <a href="{{ '/2026/12/13/isolation-lock/' | relative_url }}">6편</a>에서 다뤄요 · 참고: <a href="https://www.postgresql.org/docs/current/sql-explain.html">PostgreSQL: EXPLAIN 주의</a> · <a href="https://www.postgresql.org/docs/current/using-explain.html">작은 표의 결과</a></p>
</section>
</div>

</div>
