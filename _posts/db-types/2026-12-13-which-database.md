---
layout: post
title: "데이터베이스 종류는 뭐가 있을까? 가게 장부로 이해하는 DB 선택"
description: "DB 종류와 차이를 그림으로 비교해요. 관계형(PostgreSQL·MySQL·SQLite)과 NoSQL(MongoDB·Redis·Cassandra), Elasticsearch, ClickHouse 중 무엇을 고를까요?"
date: 2026-12-13 11:30:00 +0900
series: db-types
episode: 1
summary: "데이터베이스(DB)는 데이터를 저장하는 방식에 따라 잘하는 일이 달라요. 보통은 표 장부(관계형 DB)로 시작하고, 검색이나 통계가 느려지면 그 일에 맞는 장부를 더해요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-calculator" viewBox="0 0 24 24"><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M8 6h8M16 14v4M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01"/></symbol>
<symbol id="i-file-text" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
<symbol id="i-key-round" viewBox="0 0 24 24"><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/></symbol>
<symbol id="i-monitor" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-table" viewBox="0 0 24 24"><path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 장부에 시키는 일이 달라요</h2>

<section class="slide">
<h3>장부에 시키는 일은 저마다 달라요</h3>
<svg class="dg" viewBox="0 0 400 382" role="img" aria-label="점원인 앱이 같은 주문 장부에 시키는 세 가지 일을 비교한다. 장부에는 손님, 상품 설명, 금액 칸이 있다. 주문 적기는 새 줄인 수아의 주문 한 줄만 쓴다. 방수 찾기는 세 줄의 상품 설명 칸을 모두 읽는다. 매출 더하기는 세 줄의 금액 칸을 모두 읽는다. 값은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="118" rx="12"/>
<circle class="box" cx="70" cy="54" r="22"/><use class="ic" href="#i-server" x="55" y="39" width="30" height="30"/><text class="chip" x="70" y="102">주문 적기</text><text class="small" x="70" y="118">1줄 적음</text>
<text class="small" x="166" y="26">손님</text><text class="small" x="250" y="26">상품 설명</text><text class="small" x="346" y="26">금액</text>
<rect class="box" x="140" y="34" width="52" height="25" rx="4"/><text class="chip" x="166" y="51">민지</text>
<rect class="box" x="196" y="34" width="108" height="25" rx="4"/><text class="chip" x="250" y="51">방수 장화</text>
<rect class="box" x="308" y="34" width="76" height="25" rx="4"/><text class="chip" x="346" y="51">15,000</text>
<rect class="box" x="140" y="63" width="52" height="25" rx="4"/><text class="chip" x="166" y="80">준호</text>
<rect class="box" x="196" y="63" width="108" height="25" rx="4"/><text class="chip" x="250" y="80">털 장갑</text>
<rect class="box" x="308" y="63" width="76" height="25" rx="4"/><text class="chip" x="346" y="80">6,000</text>
<rect class="kafka" x="140" y="92" width="52" height="25" rx="4"/><text class="chip" x="166" y="109">수아</text>
<rect class="kafka" x="196" y="92" width="108" height="25" rx="4"/><text class="chip" x="250" y="109">방수 우산</text>
<rect class="kafka" x="308" y="92" width="76" height="25" rx="4"/><text class="chip" x="346" y="109">9,000</text>
<rect class="line" x="6" y="132" width="388" height="118" rx="12"/>
<circle class="box" cx="70" cy="180" r="22"/><use class="ic" href="#i-server" x="55" y="165" width="30" height="30"/><text class="chip" x="70" y="228">'방수' 찾기</text><text class="small" x="70" y="244">2건 찾음</text>
<text class="small" x="166" y="152">손님</text><text class="small" x="250" y="152">상품 설명</text><text class="small" x="346" y="152">금액</text>
<rect class="box" x="140" y="160" width="52" height="25" rx="4"/><text class="chip" x="166" y="177">민지</text>
<rect class="kafka" x="196" y="160" width="108" height="25" rx="4"/><text class="chip" x="250" y="177">방수 장화</text>
<rect class="box" x="308" y="160" width="76" height="25" rx="4"/><text class="chip" x="346" y="177">15,000</text>
<rect class="box" x="140" y="189" width="52" height="25" rx="4"/><text class="chip" x="166" y="206">준호</text>
<rect class="kafka" x="196" y="189" width="108" height="25" rx="4"/><text class="chip" x="250" y="206">털 장갑</text>
<rect class="box" x="308" y="189" width="76" height="25" rx="4"/><text class="chip" x="346" y="206">6,000</text>
<rect class="box" x="140" y="218" width="52" height="25" rx="4"/><text class="chip" x="166" y="235">수아</text>
<rect class="kafka" x="196" y="218" width="108" height="25" rx="4"/><text class="chip" x="250" y="235">방수 우산</text>
<rect class="box" x="308" y="218" width="76" height="25" rx="4"/><text class="chip" x="346" y="235">9,000</text>
<rect class="line" x="6" y="258" width="388" height="118" rx="12"/>
<circle class="box" cx="70" cy="306" r="22"/><use class="ic" href="#i-server" x="55" y="291" width="30" height="30"/><text class="chip" x="70" y="354">매출 더하기</text><text class="small" x="70" y="370">합 30,000</text>
<text class="small" x="166" y="278">손님</text><text class="small" x="250" y="278">상품 설명</text><text class="small" x="346" y="278">금액</text>
<rect class="box" x="140" y="286" width="52" height="25" rx="4"/><text class="chip" x="166" y="303">민지</text>
<rect class="box" x="196" y="286" width="108" height="25" rx="4"/><text class="chip" x="250" y="303">방수 장화</text>
<rect class="kafka" x="308" y="286" width="76" height="25" rx="4"/><text class="chip" x="346" y="303">15,000</text>
<rect class="box" x="140" y="315" width="52" height="25" rx="4"/><text class="chip" x="166" y="332">준호</text>
<rect class="box" x="196" y="315" width="108" height="25" rx="4"/><text class="chip" x="250" y="332">털 장갑</text>
<rect class="kafka" x="308" y="315" width="76" height="25" rx="4"/><text class="chip" x="346" y="332">6,000</text>
<rect class="box" x="140" y="344" width="52" height="25" rx="4"/><text class="chip" x="166" y="361">수아</text>
<rect class="box" x="196" y="344" width="108" height="25" rx="4"/><text class="chip" x="250" y="361">방수 우산</text>
<rect class="kafka" x="308" y="344" width="76" height="25" rx="4"/><text class="chip" x="346" y="361">9,000</text>
<path class="rule" d="M12,128 L388,128"/><path class="rule" d="M12,254 L388,254"/>
</svg>
<ol class="steps">
<li>색칠한 칸은 점원이 주문을 적거나 조회할 때 보는 칸이에요</li>
<li>찾아보기가 없으면 설명을 다 읽어요</li>
<li>매출을 구하려면 주문 금액을 모두 더해요 (예시)</li>
</ol>
</section>

<section class="slide">
<h3>DB마다 장부에 기록을 담는 방식이 달라요</h3>
<svg class="dg" viewBox="0 0 400 410" role="img" aria-label="데이터베이스를 장부 모양으로 나눈 여섯 칸. 표 장부인 관계형 DB는 PostgreSQL과 SQLite 등, 문서 장부인 문서 DB는 MongoDB, 이름표 장부인 키-값 DB는 Redis, 나눠 담는 장부인 분산 DB는 Cassandra, 검색 장부인 검색 엔진은 Elasticsearch, 분석 장부인 분석 DB는 ClickHouse다">
<rect class="line" x="6" y="6" width="190" height="130" rx="12"/><image href="{{ '/assets/cursors/postgresql.svg' | relative_url }}" x="54" y="19" width="38" height="38" preserveAspectRatio="xMidYMid meet"/><image href="{{ '/assets/images/db/sqlite.png' | relative_url }}" x="106" y="19" width="58" height="38" preserveAspectRatio="xMidYMid meet"/><text class="big" x="101" y="82">표 장부</text><text class="small" x="101" y="104">관계형 DB</text><text class="small" x="101" y="124">PostgreSQL·SQLite 등</text>
<rect class="line" x="204" y="6" width="190" height="130" rx="12"/><image href="{{ '/assets/images/db/mongodb.png' | relative_url }}" x="280" y="19" width="38" height="38" preserveAspectRatio="xMidYMid meet"/><text class="big" x="299" y="82">문서 장부</text><text class="small" x="299" y="104">문서 DB</text><text class="small" x="299" y="124">MongoDB</text>
<rect class="line" x="6" y="140" width="190" height="130" rx="12"/><image href="{{ '/assets/cursors/redis.svg' | relative_url }}" x="82" y="153" width="38" height="38" preserveAspectRatio="xMidYMid meet"/><text class="big" x="101" y="216">이름표 장부</text><text class="small" x="101" y="238">키-값 DB</text><text class="small" x="101" y="258">Redis</text>
<rect class="line" x="204" y="140" width="190" height="130" rx="12"/><image href="{{ '/assets/images/db/cassandra.png' | relative_url }}" x="270" y="153" width="58" height="38" preserveAspectRatio="xMidYMid meet"/><text class="big" x="299" y="216">나눠 담는 장부</text><text class="small" x="299" y="238">분산 DB</text><text class="small" x="299" y="258">Cassandra</text>
<rect class="line" x="6" y="274" width="190" height="130" rx="12"/><image href="{{ '/assets/images/db/elasticsearch.png' | relative_url }}" x="82" y="287" width="38" height="38" preserveAspectRatio="xMidYMid meet"/><text class="big" x="101" y="350">검색 장부</text><text class="small" x="101" y="372">검색 엔진</text><text class="small" x="101" y="392">Elasticsearch</text>
<rect class="line" x="204" y="274" width="190" height="130" rx="12"/><image href="{{ '/assets/images/db/clickhouse.png' | relative_url }}" x="280" y="287" width="38" height="38" preserveAspectRatio="xMidYMid meet"/><text class="big" x="299" y="350">분석 장부</text><text class="small" x="299" y="372">분석 DB</text><text class="small" x="299" y="392">ClickHouse</text>
<path class="rule" d="M200,12 L200,130"/><path class="rule" d="M200,146 L200,264"/><path class="rule" d="M200,280 L200,398"/><path class="rule" d="M12,138 L388,138"/><path class="rule" d="M12,272 L388,272"/>
</svg>
<ol class="steps">
<li>여기서 장부는 데이터베이스(DB)예요</li>
<li>모양이 다르면 잘하는 일도 달라요</li>
<li>모양마다 대표 DB를 하나씩 볼 거예요</li>
</ol>
<p class="more">장부지기(DBMS)가 무엇인지는 <a href="{{ '/2026/12/08/why-database/' | relative_url }}">데이터베이스 1편</a>에서 봐요 · MongoDB·Redis·Cassandra처럼 표 장부가 아닌 DB는 흔히 NoSQL이라 불러요</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">표 장부: 칸을 정해 적어요</h2>

<section class="slide">
<h3>표 장부는 나눠 적고 번호로 이어요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="손님 표에는 1번 민지와 2번 준호가 있고, 주문 표에는 1번 손님의 우산 주문과 장갑 주문, 2번 손님의 장화 주문이 있다. 번호 1인 주문은 1번 민지와, 번호 2인 주문은 2번 준호와 이어진다. 이름은 설명용 예시다">
<rect class="line" x="6" y="6" width="150" height="278" rx="12"/>
<text class="label center" x="81" y="32">손님 표</text>
<text class="small" x="46" y="62">번호</text><text class="small" x="112" y="62">이름</text>
<rect class="kafka" x="18" y="74" width="126" height="34" rx="6"/><text class="chip" x="46" y="96">1</text><text class="chip" x="112" y="96">민지</text>
<rect class="box" x="18" y="116" width="126" height="34" rx="6"/><text class="chip" x="46" y="138">2</text><text class="chip" x="112" y="138">준호</text>
<rect class="line" x="204" y="6" width="190" height="278" rx="12"/>
<text class="label center" x="299" y="32">주문 표</text>
<text class="small" x="254" y="62">손님 번호</text><text class="small" x="348" y="62">상품</text>
<rect class="kafka" x="216" y="74" width="166" height="34" rx="6"/><text class="chip" x="254" y="96">1</text><text class="chip" x="348" y="96">우산</text>
<rect class="kafka" x="216" y="116" width="166" height="34" rx="6"/><text class="chip" x="254" y="138">1</text><text class="chip" x="348" y="138">장갑</text>
<rect class="box" x="216" y="158" width="166" height="34" rx="6"/><text class="chip" x="254" y="180">2</text><text class="chip" x="348" y="180">장화</text>
<path class="line" d="M214,91 L146,91"/><path class="line" d="M214,133 L190,133 L190,91"/><path class="line" d="M214,175 L170,175 L170,133 L146,133"/>
<text class="chip" x="81" y="230">민지는</text><text class="chip" x="81" y="252">한 번만 적어요</text>
<path class="rule" d="M192,200 L192,278"/></svg>
<ol class="steps">
<li>표 장부(관계형 DB)는 칸을 먼저 정해요</li>
<li>읽을 때 번호로 표를 이어요 (조인)</li>
</ol>
<p class="more">표와 키는 <a href="{{ '/2026/12/10/table-key-join/' | relative_url }}">데이터베이스 2편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>표 장부 네 가지는 만든 곳과 가격이 달라요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="표 장부 네 가지의 만든 곳과 가격을 비교한 네 칸. PostgreSQL은 여러 사람이 함께 개발하고 모두 무료다. MySQL은 Oracle이 만들고 무료판과 유료판이 있다. SQL Server는 Microsoft가 만들고 무료판과 유료판이 있다. Oracle Database는 Oracle이 만들고 무료판과 유료판이 있다">
<rect class="line" x="6" y="6" width="190" height="150" rx="12"/><image href="{{ '/assets/cursors/postgresql.svg' | relative_url }}" x="78" y="21" width="46" height="42" preserveAspectRatio="xMidYMid meet"/><text class="big" x="101" y="90">PostgreSQL</text><text class="small" x="101" y="116">공동 개발</text><text class="chip" x="101" y="142">모두 무료</text>
<rect class="line" x="204" y="6" width="190" height="150" rx="12"/><image href="{{ '/assets/cursors/mysql.svg' | relative_url }}" x="270" y="21" width="58" height="42" preserveAspectRatio="xMidYMid meet"/><text class="big" x="299" y="90">MySQL</text><text class="small" x="299" y="116">Oracle</text><text class="chip" x="299" y="142">무료판·유료판</text>
<rect class="line" x="6" y="164" width="190" height="150" rx="12"/><image href="{{ '/assets/cursors/mssql.svg' | relative_url }}" x="78" y="179" width="46" height="42" preserveAspectRatio="xMidYMid meet"/><text class="big" x="101" y="248">SQL Server</text><text class="small" x="101" y="274">Microsoft</text><text class="chip" x="101" y="300">무료판·유료판</text>
<rect class="line" x="204" y="164" width="190" height="150" rx="12"/><image href="{{ '/assets/images/db/oracle.png' | relative_url }}" x="276" y="179" width="46" height="42" preserveAspectRatio="xMidYMid meet"/><text class="big" x="299" y="248">Oracle</text><text class="small" x="299" y="274">Oracle</text><text class="chip" x="299" y="300">무료판·유료판</text>
<path class="rule" d="M200,12 L200,150"/><path class="rule" d="M200,170 L200,308"/><path class="rule" d="M12,160 L388,160"/>
</svg>
<ol class="steps">
<li>넷 다 부탁하는 말로 SQL을 써요</li>
<li>PostgreSQL·MySQL 무료판은 오픈소스예요</li>
<li>SQL Server·Oracle 무료판은 용량을 제한해요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/about/licence/">PostgreSQL 라이선스</a> · <a href="https://github.com/mysql/mysql-server/blob/trunk/LICENSE">MySQL 라이선스</a> · <a href="https://learn.microsoft.com/en-us/sql/sql-server/editions-and-components-of-sql-server-2025?view=sql-server-ver17">SQL Server 에디션</a> · <a href="https://www.oracle.com/database/free/">Oracle Free</a></p>
</section>

<section class="slide">
<h3>SQLite는 장부지기가 앱 안에 들어 있어요</h3>
<svg class="dg" viewBox="0 0 400 340" role="img" aria-label="위아래 비교. 위의 서버형 DB는 점원인 앱이 네트워크로 따로 켜 둔 장부지기 서버와 주고받고 장부지기가 장부를 읽고 쓴다. 아래 SQLite는 장부지기가 점원인 앱 안에 들어 있어 앱이 장부 파일 하나를 직접 읽고 쓴다">
<defs><marker id="dt1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="142" rx="12"/>
<text class="label center" x="200" y="28">따로 켜 두는 DB 서버</text>
<circle class="box" cx="56" cy="80" r="26"/><use class="ic" href="#i-server" x="39" y="63" width="34" height="34"/>
<text class="big" x="56" y="130">점원(앱)</text>
<circle class="kafka" cx="208" cy="80" r="26"/><use class="ic" href="#i-user-round" x="191" y="63" width="34" height="34"/>
<text class="big" x="208" y="130">장부지기</text>
<circle class="new" cx="344" cy="80" r="26"/><use class="ic" href="#i-book-open" x="327" y="63" width="34" height="34"/>
<text class="big" x="344" y="130">장부</text>
<path class="line" d="M88,80 L176,80" marker-start="url(#dt1)" marker-end="url(#dt1)"/><text class="chip" x="132" y="68">네트워크</text>
<path class="line" d="M240,80 L312,80" marker-start="url(#dt1)" marker-end="url(#dt1)"/><text class="chip" x="276" y="68">읽고 써요</text>
<rect class="line" x="6" y="156" width="388" height="178" rx="12"/>
<text class="label center" x="200" y="178">SQLite</text>
<rect class="line dash" x="18" y="192" width="232" height="110" rx="10"/>
<circle class="box" cx="70" cy="234" r="26"/><use class="ic" href="#i-server" x="53" y="217" width="34" height="34"/>
<text class="big" x="70" y="286">점원(앱)</text>
<circle class="kafka" cx="184" cy="234" r="26"/><use class="ic" href="#i-user-round" x="167" y="217" width="34" height="34"/>
<text class="big" x="184" y="286">장부지기</text>
<circle class="new" cx="344" cy="234" r="26"/><use class="ic" href="#i-book-open" x="327" y="217" width="34" height="34"/>
<text class="big" x="344" y="286">장부 파일</text>
<path class="line" d="M254,234 L312,234" marker-start="url(#dt1)" marker-end="url(#dt1)"/><text class="chip" x="282" y="220">읽고 써요</text>
<text class="small" x="134" y="324">장부지기가 앱 안에 있어요</text>
<path class="rule" d="M12,152 L388,152"/>
</svg>
<ol class="steps">
<li>장부지기(DBMS)를 따로 켜 둘 필요가 없어요</li>
<li>휴대폰 앱처럼 혼자 쓰는 곳에 잘 맞아요</li>
<li>쓰기가 겹치면 한 번에 하나씩 해요</li>
</ol>
<p class="more">참고: <a href="https://www.sqlite.org/serverless.html">SQLite는 서버가 없어요</a> · <a href="https://www.sqlite.org/whentouse.html">언제 쓰나</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">다른 모양: 통째로 또는 나눠 적어요</h2>

<section class="slide">
<h3>MongoDB는 주문 한 장에 함께 적어요</h3>
<svg class="dg" viewBox="0 0 400 352" role="img" aria-label="위아래 비교. 위 표 장부는 손님 표에 민지와 송파를 적고 주문 표에 우산과 장갑을 따로 적어 번호 1로 잇는다. 아래 문서 장부는 한 장에 민지, 송파, 우산과 장갑을 함께 적는다. 옆의 다른 장에는 준호, 장화, 선물 포장 칸이 있어 장마다 칸이 다르다">
<rect class="line" x="6" y="6" width="388" height="152" rx="12"/>
<text class="label center" x="200" y="28">표 장부: 나눠 적어요</text>
<rect class="box" x="18" y="40" width="150" height="108" rx="8"/>
<text class="chip" x="93" y="62">손님 표</text>
<rect class="kafka" x="28" y="76" width="130" height="30" rx="6"/>
<text class="chip" x="93" y="96">1 민지 송파</text>
<rect class="box" x="232" y="40" width="150" height="108" rx="8"/>
<text class="chip" x="307" y="62">주문 표</text>
<rect class="kafka" x="242" y="76" width="130" height="30" rx="6"/>
<text class="chip" x="307" y="96">1 우산</text>
<rect class="kafka" x="242" y="110" width="130" height="30" rx="6"/>
<text class="chip" x="307" y="130">1 장갑</text>
<path class="line" d="M242,91 L158,91"/><path class="line" d="M242,125 L200,125 L200,91"/>
<rect class="line" x="6" y="166" width="388" height="180" rx="12"/>
<text class="label center" x="200" y="188">문서 장부: 한 장에 담아요</text>
<rect class="kafka" x="18" y="202" width="178" height="132" rx="8"/>
<text class="chip" x="107" y="232">손님: 민지</text>
<text class="chip" x="107" y="268">주소: 송파</text>
<text class="chip" x="107" y="304">상품: 우산·장갑</text>
<rect class="box" x="204" y="202" width="178" height="132" rx="8"/>
<text class="chip" x="293" y="232">손님: 준호</text>
<text class="chip" x="293" y="268">상품: 장화</text>
<text class="chip" x="293" y="304">선물 포장: 예</text>
<path class="rule" d="M12,162 L388,162"/>
</svg>
<ol class="steps">
<li>문서 장부(문서 DB)는 함께 읽을 정보를 한 장에 모아요</li>
<li>장마다 칸이 달라도 돼요</li>
<li>대신 같은 주소가 장마다 겹칠 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://www.mongodb.com/docs/manual/data-modeling/">MongoDB 데이터 모델링</a></p>
</section>

<section class="slide">
<h3>Redis는 이름표로 바로 꺼내요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="점원이 장바구니:7이라는 이름표를 대면 이름표 장부가 그 이름표의 값인 우산 1개, 장갑 1개를 바로 돌려준다">
<defs><marker id="dt2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="228" rx="12"/>
<circle class="box" cx="52" cy="112" r="28"/><use class="ic" href="#i-server" x="34" y="94" width="36" height="36"/>
<text class="big" x="52" y="164">점원</text>
<path class="line" d="M86,88 L214,88" marker-end="url(#dt2)"/><text class="chip" x="148" y="74">'장바구니:7'</text>
<path class="line" d="M214,138 L86,138" marker-end="url(#dt2)"/><text class="chip" x="148" y="164">우산·장갑</text>
<text class="chip" x="302" y="27">Redis</text>
<rect class="box" x="224" y="34" width="156" height="44" rx="8"/><text class="chip" x="302" y="61">장바구니:3</text>
<rect class="kafka" x="224" y="88" width="156" height="52" rx="8"/><text class="chip" x="302" y="110">장바구니:7</text><text class="small" x="302" y="130">우산·장갑</text>
<rect class="box" x="224" y="150" width="156" height="44" rx="8"/><text class="chip" x="302" y="177">장바구니:9</text>
<text class="small" x="302" y="216">값마다 이름표 하나</text>
</svg>
<ol class="steps">
<li>이름표(키)를 대면 내용(값)을 줘요</li>
<li>Redis는 값을 메모리에 둬서 빨라요</li>
<li>우산 담은 사람 목록은 앱이 따로 적어요</li>
</ol>
<p class="more">캐시로 쓰는 법은 <a href="{{ '/2026/11/16/why-cache/' | relative_url }}">Redis 시리즈</a> · 참고: <a href="https://redis.io/docs/latest/develop/data-types/">Redis 데이터 타입</a></p>
</section>

<section class="slide">
<h3>Cassandra는 장부를 서버에 나눠 담아요</h3>
<svg class="dg" viewBox="0 0 400 316" role="img" aria-label="점원인 앱의 주문이 손님 번호에 따라 세 서버에 나뉜다. 1번 손님과 4번 손님의 주문은 서버 1에, 2번 손님의 주문은 서버 2에, 3번 손님의 주문은 서버 3에 담긴다. 번호 배치는 설명용 예시다">
<defs><marker id="dt4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="304" rx="12"/>
<text class="label center" x="200" y="30">나눠 담는 장부</text>
<circle class="box" cx="200" cy="66" r="24"/><use class="ic" href="#i-server" x="185" y="51" width="30" height="30"/>
<text class="chip" x="250" y="71">점원</text>
<path class="line" d="M176,76 L84,124" marker-end="url(#dt4)"/><path class="line" d="M200,92 L200,120" marker-end="url(#dt4)"/><path class="line" d="M224,76 L316,124" marker-end="url(#dt4)"/>
<text class="chip" x="86" y="90">주문</text>
<circle class="box" cx="68" cy="150" r="26"/><use class="ic" href="#i-book-open" x="51" y="133" width="34" height="34"/><text class="big" x="68" y="200">서버 1</text>
<circle class="box" cx="200" cy="150" r="26"/><use class="ic" href="#i-book-open" x="183" y="133" width="34" height="34"/><text class="big" x="200" y="200">서버 2</text>
<circle class="box" cx="332" cy="150" r="26"/><use class="ic" href="#i-book-open" x="315" y="133" width="34" height="34"/><text class="big" x="332" y="200">서버 3</text>
<rect class="box" x="12" y="214" width="112" height="40" rx="8"/><text class="chip" x="68" y="239">1번 손님 주문</text>
<rect class="box" x="12" y="262" width="112" height="40" rx="8"/><text class="chip" x="68" y="287">4번 손님 주문</text>
<rect class="box" x="144" y="214" width="112" height="40" rx="8"/><text class="chip" x="200" y="239">2번 손님 주문</text>
<rect class="box" x="276" y="214" width="112" height="40" rx="8"/><text class="chip" x="332" y="239">3번 손님 주문</text>
</svg>
<ol class="steps">
<li>손님 번호(파티션 키)에 따라 주문을 담을 서버가 정해져요 (예시)</li>
<li>서버를 늘리면 주문을 더 나눠 받아요</li>
<li>표끼리 조인할 수 없어 함께 읽을 정보는 한 표에 적어요</li>
</ol>
<p class="more">그림에는 사본을 뺐어요. 실제로는 여러 서버에 사본을 둬요 · 참고: <a href="https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/intro.html">Cassandra 데이터 모델링</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">찾기와 합계: 한 가지를 아주 잘해요</h2>

<section class="slide">
<h3>Elasticsearch는 낱말마다 번호를 적어요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="상품 설명 1번 방수 장화, 2번 방수 우산, 3번 털 장갑으로 Elasticsearch가 낱말 찾아보기를 만든다. 방수는 1번과 2번, 장화는 1번, 우산은 2번, 털과 장갑은 3번에 있다고 적는다. 방수를 찾으면 1번과 2번이 바로 나온다">
<rect class="line" x="6" y="6" width="190" height="278" rx="12"/>
<text class="label center" x="101" y="30">상품 설명</text>
<rect class="box" x="18" y="46" width="166" height="40" rx="8"/><text class="chip" x="101" y="71">1번 방수 장화</text>
<rect class="box" x="18" y="96" width="166" height="40" rx="8"/><text class="chip" x="101" y="121">2번 방수 우산</text>
<rect class="box" x="18" y="146" width="166" height="40" rx="8"/><text class="chip" x="101" y="171">3번 털 장갑</text>
<rect class="line" x="204" y="6" width="190" height="278" rx="12"/><text class="label center" x="299" y="30">Elasticsearch</text>
<rect class="kafka" x="216" y="42" width="166" height="32" rx="8"/><text class="chip" x="299" y="63">방수 → 1, 2</text>
<rect class="box" x="216" y="78" width="166" height="32" rx="8"/><text class="chip" x="299" y="99">장화 → 1</text>
<rect class="box" x="216" y="114" width="166" height="32" rx="8"/><text class="chip" x="299" y="135">우산 → 2</text>
<rect class="box" x="216" y="150" width="166" height="32" rx="8"/><text class="chip" x="299" y="171">털 → 3</text>
<rect class="box" x="216" y="186" width="166" height="32" rx="8"/><text class="chip" x="299" y="207">장갑 → 3</text>
<text class="small" x="299" y="248">'방수'를 찾으면</text>
<text class="chip" x="299" y="272">1번과 2번</text>
<path class="rule" d="M200,12 L200,278"/>
</svg>
<ol class="steps">
<li>낱말에서 번호를 찾는 목록이 역색인이에요</li>
<li>새로 적은 설명은 잠깐 뒤에 검색돼요</li>
</ol>
<p class="more">참고: <a href="https://www.elastic.co/docs/solutions/search/full-text/how-full-text-works">전문 검색 동작</a> · <a href="https://www.elastic.co/docs/manage-data/data-store/near-real-time-search">거의 실시간 검색</a></p>
</section>

<section class="slide">
<h3>ClickHouse는 같은 열끼리 모아 적어요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="같은 주문 세 건의 금액을 더하는 두 방식을 비교한다. 위 줄 단위 저장은 손님, 상품, 금액이 한 줄에 붙어 있어 세 줄의 아홉 칸을 모두 지나간다. 아래 열 단위 저장은 금액만 한데 모여 있어 금액 세 칸만 읽는다. 값은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="152" rx="12"/>
<text class="label center" x="200" y="28">한 줄씩: 9칸을 읽어요</text>
<rect class="kafka" x="24" y="40" width="112" height="32" rx="6"/><text class="chip" x="80" y="61">민지</text><rect class="kafka" x="144" y="40" width="112" height="32" rx="6"/><text class="chip" x="200" y="61">방수 장화</text><rect class="kafka" x="264" y="40" width="112" height="32" rx="6"/><text class="chip" x="320" y="61">15,000</text>
<rect class="kafka" x="24" y="78" width="112" height="32" rx="6"/><text class="chip" x="80" y="99">준호</text><rect class="kafka" x="144" y="78" width="112" height="32" rx="6"/><text class="chip" x="200" y="99">털 장갑</text><rect class="kafka" x="264" y="78" width="112" height="32" rx="6"/><text class="chip" x="320" y="99">6,000</text>
<rect class="kafka" x="24" y="116" width="112" height="32" rx="6"/><text class="chip" x="80" y="137">수아</text><rect class="kafka" x="144" y="116" width="112" height="32" rx="6"/><text class="chip" x="200" y="137">방수 우산</text><rect class="kafka" x="264" y="116" width="112" height="32" rx="6"/><text class="chip" x="320" y="137">9,000</text>
<rect class="line" x="6" y="166" width="388" height="148" rx="12"/>
<text class="label center" x="200" y="188">열끼리: 3칸만 읽어요</text>
<rect class="line dash" x="24" y="200" width="112" height="104" rx="8"/><text class="chip" x="80" y="230">민지</text><text class="chip" x="80" y="258">준호</text><text class="chip" x="80" y="286">수아</text>
<rect class="line dash" x="144" y="200" width="112" height="104" rx="8"/><text class="chip" x="200" y="230">방수 장화</text><text class="chip" x="200" y="258">털 장갑</text><text class="chip" x="200" y="286">방수 우산</text>
<rect class="kafka" x="264" y="200" width="112" height="104" rx="8"/><text class="chip" x="320" y="230">15,000</text><text class="chip" x="320" y="258">6,000</text><text class="chip" x="320" y="286">9,000</text>
<path class="rule" d="M12,162 L388,162"/></svg>
<ol class="steps">
<li>매출을 더할 때는 금액 열만 읽어요 (예시)</li>
<li>이런 분석 장부는 통계를 낼 때 써요</li>
<li>주문을 한 건씩 고치는 일은 표 장부 몫이에요</li>
</ol>
<p class="more">참고: <a href="https://clickhouse.com/docs/get-started/about/intro">ClickHouse 소개</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 무엇부터 고를까요</h2>

<section class="slide">
<h3>무슨 일을 시킬지 보고 장부를 골라요</h3>
<svg class="dg" viewBox="0 0 400 404" role="img" aria-label="하는 일에 따라 고르는 장부 목록. 주문·재고 관리는 PostgreSQL 같은 표 장부, 한 사람 앱 속 저장은 SQLite, 칸이 제각각인 상품은 문서 장부 MongoDB, 이름표로 꺼내기는 이름표 장부 Redis, 아주 많은 쓰기는 나눠 담는 장부 Cassandra, 낱말 검색은 검색 장부 Elasticsearch, 큰 합계와 통계는 분석 장부 ClickHouse">
<rect class="line" x="6" y="6" width="388" height="392" rx="12"/>
<rect class="kafka" x="18" y="18" width="364" height="50" rx="8"/><image href="{{ '/assets/cursors/postgresql.svg' | relative_url }}" x="189" y="29" width="30" height="28" preserveAspectRatio="xMidYMid meet"/><text class="chip" x="111" y="48">주문·재고 관리</text><text class="big" x="295" y="41">표 장부</text><text class="small" x="295" y="61">PostgreSQL 등</text>
<rect class="box" x="18" y="72" width="364" height="50" rx="8"/><image href="{{ '/assets/images/db/sqlite.png' | relative_url }}" x="189" y="83" width="30" height="28" preserveAspectRatio="xMidYMid meet"/><text class="chip" x="111" y="102">한 사람 앱 속 저장</text><text class="big" x="295" y="95">SQLite</text><text class="small" x="295" y="115">표 장부</text>
<rect class="box" x="18" y="126" width="364" height="50" rx="8"/><image href="{{ '/assets/images/db/mongodb.png' | relative_url }}" x="189" y="137" width="30" height="28" preserveAspectRatio="xMidYMid meet"/><text class="chip" x="111" y="156">칸이 제각각인 상품</text><text class="big" x="295" y="149">문서 장부</text><text class="small" x="295" y="169">MongoDB</text>
<rect class="box" x="18" y="180" width="364" height="50" rx="8"/><image href="{{ '/assets/cursors/redis.svg' | relative_url }}" x="189" y="191" width="30" height="28" preserveAspectRatio="xMidYMid meet"/><text class="chip" x="111" y="210">이름표로 꺼내기</text><text class="big" x="295" y="203">이름표 장부</text><text class="small" x="295" y="223">Redis</text>
<rect class="box" x="18" y="234" width="364" height="50" rx="8"/><image href="{{ '/assets/images/db/cassandra.png' | relative_url }}" x="189" y="245" width="30" height="28" preserveAspectRatio="xMidYMid meet"/><text class="chip" x="111" y="264">아주 많은 쓰기</text><text class="big" x="295" y="257">나눠 담는 장부</text><text class="small" x="295" y="277">Cassandra</text>
<rect class="box" x="18" y="288" width="364" height="50" rx="8"/><image href="{{ '/assets/images/db/elasticsearch.png' | relative_url }}" x="189" y="299" width="30" height="28" preserveAspectRatio="xMidYMid meet"/><text class="chip" x="111" y="318">낱말 검색</text><text class="big" x="295" y="311">검색 장부</text><text class="small" x="295" y="331">Elasticsearch</text>
<rect class="box" x="18" y="342" width="364" height="50" rx="8"/><image href="{{ '/assets/images/db/clickhouse.png' | relative_url }}" x="189" y="353" width="30" height="28" preserveAspectRatio="xMidYMid meet"/><text class="chip" x="111" y="372">큰 합계·통계</text><text class="big" x="295" y="365">분석 장부</text><text class="small" x="295" y="385">ClickHouse</text>
</svg>
<ol class="steps">
<li>보통은 표 장부 하나로 시작해요</li>
<li>PostgreSQL로 JSON 저장과 낱말 검색도 해요</li>
<li>PostgreSQL로 부족하면 다른 장부를 더해요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/datatype-json.html">PostgreSQL JSON 타입</a> · <a href="https://www.postgresql.org/docs/current/textsearch-intro.html">PostgreSQL 전문 검색</a></p>
</section>

<section class="slide">
<h3>다른 장부를 더하면 내용을 맞춰야 해요</h3>
<svg class="dg" viewBox="0 0 400 350" role="img" aria-label="1 점원이 우산 가격을 9,000원에서 8,000원으로 원본 표 장부에 고쳐 적는다. 2 앱이나 도구가 그 값을 검색 장부로 아직 못 옮겼다. 3 손님은 검색 장부에서 옛 가격 9,000원을 본다. 가격은 설명용 예시다">
<defs><marker id="dt3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="338" rx="12"/>
<circle class="box" cx="200" cy="48" r="26"/><use class="ic" href="#i-server" x="183" y="31" width="34" height="34"/>
<text class="big" x="200" y="98">점원</text>
<path class="line" d="M172,62 L86,126" marker-end="url(#dt3)"/><text class="chip" x="72" y="90">① 8,000원으로</text>
<circle class="kafka" cx="70" cy="160" r="28"/><use class="ic" href="#i-table" x="52" y="142" width="36" height="36"/>
<text class="big" x="70" y="212">원본 표 장부</text>
<text class="chip" x="70" y="238">우산 8,000</text>
<circle class="bad" cx="330" cy="160" r="28"/><use class="ic" href="#i-search" x="312" y="142" width="36" height="36"/>
<text class="big" x="330" y="212">검색 장부</text>
<text class="alert" x="330" y="238">우산 9,000</text>
<path class="line dash" d="M104,160 L294,160" marker-end="url(#dt3)"/><text class="chip" x="200" y="146">② 아직 못 옮김</text><text class="small" x="200" y="182">앱이나 도구가 옮겨 줘야 해요</text>
<circle class="me" cx="200" cy="290" r="22"/><use class="ic" href="#i-monitor" x="185" y="275" width="30" height="30"/>
<text class="big" x="200" y="334">손님</text>
<path class="line" d="M310,250 L228,284" marker-end="url(#dt3)"/><text class="alert" x="324" y="286">③ 옛 가격</text>
</svg>
<ol class="steps">
<li>원본은 한곳으로 정해 둬요</li>
<li>다른 장부에 변경 사항을 옮기기 전에는 옛 값이 보여요 (예시)</li>
</ol>
</section>
</div>

</div>
