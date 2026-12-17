---
layout: post
title: "Snowflake(스노우플레이크)란? 가게 장부로 이해하는 클라우드 데이터 웨어하우스"
description: "클라우드 데이터 웨어하우스 Snowflake(스노우플레이크)란 무엇이고 언제 쓸까요? 저장·계산 분리, 가상 웨어하우스, Time Travel, 크레딧 과금, ClickHouse·DuckDB 차이를 그림으로 이해해요."
date: 2026-12-15 20:00:00 +0900
series: db-types
episode: 16
summary: "Snowflake(스노우플레이크)는 여러 팀이 같은 장부를 보면서 계산용 컴퓨터는 따로 빌려 쓰는 분석 서비스예요. 계산을 마친 뒤에도 컴퓨터를 켜 두면 요금이 나와요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-server" viewBox="0 0 24 24"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-gauge" viewBox="0 0 24 24"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></symbol>
<symbol id="i-pencil" viewBox="0 0 24 24"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/></symbol>
<symbol id="i-users" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/></symbol>
<symbol id="i-cloud" viewBox="0 0 24 24"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></symbol>
<symbol id="i-laptop" viewBox="0 0 24 24"><path d="M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z"/><path d="M20.054 15.987H3.946"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 합계가 몰리면 서로 기다려요</h2>

<section class="slide">
<h3>여러 팀의 매출 집계가 한 컴퓨터에 몰리면 밀려요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="영업 점원과 재무 점원이 줄을 서서 기다리고, 맨 앞의 마케팅 점원이 장부지기 하나에게 물음을 보내 답을 받는다. 장부지기 하나가 장부를 읽어 답한다. 줄 선 점원은 차례를 기다린다">
<defs><marker id="sn1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="228" rx="12"/>
<rect class="line dash" x="16" y="44" width="134" height="132" rx="8"/><text class="chip" x="83" y="64">기다리는 줄</text>
<circle class="box" cx="46" cy="104" r="16"/><use class="ic" href="#i-server" x="36" y="94" width="20" height="20"/><text class="chip" x="46" y="138">영업</text><text class="small" x="46" y="156">점원(앱)</text>
<circle class="box" cx="118" cy="104" r="16"/><use class="ic" href="#i-server" x="108" y="94" width="20" height="20"/><text class="chip" x="118" y="138">재무</text><text class="small" x="118" y="156">점원(앱)</text>
<circle class="box" cx="194" cy="104" r="18"/><use class="ic" href="#i-server" x="183" y="93" width="22" height="22"/><text class="chip" x="194" y="142">마케팅</text><text class="small" x="194" y="160">점원(앱)</text>
<path class="line" d="M214,92 L268,92" marker-end="url(#sn1)"/><text class="chip" x="241" y="78">물음</text>
<path class="line" d="M268,112 L214,112" marker-end="url(#sn1)"/><text class="chip" x="241" y="132">답</text>
<text class="chip" x="300" y="60">장부지기 하나</text>
<circle class="bad" cx="300" cy="100" r="30"/><use class="ic" href="#i-user-round" x="280" y="80" width="40" height="40"/>
<path class="line" d="M300,134 L300,164" marker-end="url(#sn1)"/><text class="chip" x="350" y="152">읽어요</text>
<circle class="new" cx="300" cy="186" r="20"/><use class="ic" href="#i-book-open" x="286" y="172" width="28" height="28"/><text class="chip" x="300" y="224">장부</text>
</svg>
<ol class="steps">
<li>점원(앱)이 SQL로 매출 합계를 요청해요</li>
<li>한 컴퓨터가 모든 요청을 처리하니 대기 시간이 길어져요</li>
<li>월말 결산이 끝날 때까지 마케팅 팀의 집계가 밀려요 (예시)</li>
</ol>
<p class="more">장부와 장부지기가 뭔지는 <a href="{{ '/2026/12/08/why-database/' | relative_url }}">데이터베이스 1편</a>에서 봐요 · 합계와 통계를 내는 일(분석)에 맞춘 장부지기는 <a href="{{ '/2026/12/14/clickhouse/' | relative_url }}">10편</a></p>
</section>

<section class="slide">
<h3>컴퓨터를 늘리면 장부 줄도 옮겨야 해요</h3>
<svg class="dg" viewBox="0 0 400 362" role="img" aria-label="위아래 비교. 위는 컴퓨터 2대가 장부 12줄을 나눠 가진 모습으로 컴퓨터 A는 1번부터 6번 줄, 컴퓨터 B는 7번부터 12번 줄을 가진다. 아래는 컴퓨터를 1대 늘린 모습으로 컴퓨터 A는 1번부터 4번 줄, B는 5번부터 8번 줄, 새 컴퓨터 C는 9번부터 12번 줄을 가진다. 그래서 5번부터 6번 줄은 A에서 B로, 9번부터 12번 줄은 B에서 C로 옮겨 가는 화살표가 있다. 줄 수는 설명용 예시다">
<defs><marker id="sn6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="144" rx="12"/>
<text class="label center" x="200" y="28">컴퓨터 2대가 장부를 나눠 가져요</text>
<circle class="box" cx="110" cy="58" r="20"/><use class="ic" href="#i-server" x="97" y="45" width="26" height="26"/><text class="chip" x="110" y="100">컴퓨터 A</text>
<circle class="box" cx="290" cy="58" r="20"/><use class="ic" href="#i-server" x="277" y="45" width="26" height="26"/><text class="chip" x="290" y="100">컴퓨터 B</text>
<rect class="new" x="45" y="108" width="130" height="32" rx="8"/><text class="chip" x="110" y="129">1~6번 줄</text>
<rect class="new" x="225" y="108" width="130" height="32" rx="8"/><text class="chip" x="290" y="129">7~12번 줄</text>
<rect class="line" x="6" y="160" width="388" height="190" rx="12"/>
<text class="label center" x="200" y="182">컴퓨터를 1대 늘리면</text>
<circle class="box" cx="76" cy="212" r="20"/><use class="ic" href="#i-server" x="63" y="199" width="26" height="26"/><text class="chip" x="76" y="254">컴퓨터 A</text>
<circle class="box" cx="200" cy="212" r="20"/><use class="ic" href="#i-server" x="187" y="199" width="26" height="26"/><text class="chip" x="200" y="254">컴퓨터 B</text>
<circle class="kafka" cx="324" cy="212" r="20"/><use class="ic" href="#i-server" x="311" y="199" width="26" height="26"/><text class="chip" x="324" y="254">새 컴퓨터 C</text>
<rect class="new" x="24" y="262" width="104" height="30" rx="8"/><text class="chip" x="76" y="282">1~4번 줄</text>
<rect class="new" x="148" y="262" width="104" height="30" rx="8"/><text class="chip" x="200" y="282">5~8번 줄</text>
<rect class="new" x="272" y="262" width="104" height="30" rx="8"/><text class="chip" x="324" y="282">9~12번 줄</text>
<path class="line" d="M100,296 Q138,324 176,296" marker-end="url(#sn6)"/><text class="chip" x="138" y="338">5~6번 이동</text>
<path class="line" d="M224,296 Q262,324 300,296" marker-end="url(#sn6)"/><text class="chip" x="262" y="338">9~12번 이동</text>
<path class="rule" d="M12,155 L388,155"/>
</svg>
<ol class="steps">
<li>옛 방식은 컴퓨터마다 장부 줄을 나눠 들고 있어요</li>
<li>새 컴퓨터도 자기 몫이 필요해 줄을 옮겨요 (예시)</li>
<li>줄을 옮기는 컴퓨터는 물음에도 답해야 해 느려져요</li>
</ol>
<p class="more">참고: <a href="https://dl.acm.org/doi/10.1145/2882903.2903741">2016년 Snowflake 논문 2장: 저장과 계산</a></p>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>Snowflake사의 엔지니어들이 클라우드용 분석 장부(데이터 웨어하우스)를 목표로 2012년 말에 만들기 시작했고 2015년 6월부터 누구나 쓸 수 있었어요.</p>
<p>참고: <a href="https://dl.acm.org/doi/10.1145/2882903.2903741">The Snowflake Elastic Data Warehouse (SIGMOD 2016)</a> · 이 글의 기능과 과금은 공식 문서로 2026-12-15에 확인했어요</p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">구조: 장부는 하나, 장부지기는 빌려 써요</h2>

<section class="slide">
<h3>같은 장부를 팀마다 따로 집계할 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 372" role="img" aria-label="마케팅 점원과 재무 점원이 각자의 장부지기에게 물음을 보내고 답을 받는다. 장부지기 A와 장부지기 B는 각각 컴퓨터 3대를 묶은 가상 웨어하우스이고 계산을 맡는다. 두 장부지기는 Snowflake의 하나뿐인 장부를 각자 읽는다. 장부는 저장을 맡는다">
<defs><marker id="sn2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="360" rx="12"/>
<text class="chip" x="100" y="26">마케팅 점원(앱)</text><circle class="box" cx="100" cy="56" r="22"/><use class="ic" href="#i-server" x="86" y="42" width="28" height="28"/>
<text class="chip" x="300" y="26">재무 점원(앱)</text><circle class="box" cx="300" cy="56" r="22"/><use class="ic" href="#i-server" x="286" y="42" width="28" height="28"/>
<path class="line" d="M90,78 L90,128" marker-end="url(#sn2)"/><text class="chip" x="62" y="106">물음</text>
<path class="line" d="M112,128 L112,78" marker-end="url(#sn2)"/><text class="chip" x="136" y="106">답</text>
<path class="line" d="M290,78 L290,128" marker-end="url(#sn2)"/><text class="chip" x="262" y="106">물음</text>
<path class="line" d="M312,128 L312,78" marker-end="url(#sn2)"/><text class="chip" x="336" y="106">답</text>
<rect class="line dash" x="16" y="130" width="180" height="106" rx="8"/><text class="chip" x="106" y="152">장부지기 A</text>
<circle class="kafka" cx="56" cy="184" r="14"/><use class="ic" href="#i-server" x="47" y="175" width="18" height="18"/>
<circle class="kafka" cx="106" cy="184" r="14"/><use class="ic" href="#i-server" x="97" y="175" width="18" height="18"/>
<circle class="kafka" cx="156" cy="184" r="14"/><use class="ic" href="#i-server" x="147" y="175" width="18" height="18"/>
<text class="chip" x="106" y="222">묶음이 받아요</text>
<rect class="line dash" x="204" y="130" width="180" height="106" rx="8"/><text class="chip" x="294" y="152">장부지기 B</text>
<circle class="kafka" cx="244" cy="184" r="14"/><use class="ic" href="#i-server" x="235" y="175" width="18" height="18"/>
<circle class="kafka" cx="294" cy="184" r="14"/><use class="ic" href="#i-server" x="285" y="175" width="18" height="18"/>
<circle class="kafka" cx="344" cy="184" r="14"/><use class="ic" href="#i-server" x="335" y="175" width="18" height="18"/>
<text class="chip" x="294" y="222">묶음이 받아요</text>
<path class="line" d="M110,240 L180,286" marker-end="url(#sn2)"/><text class="chip" x="92" y="272">읽어요</text>
<path class="line" d="M290,240 L220,286" marker-end="url(#sn2)"/><text class="chip" x="308" y="272">읽어요</text>
<circle class="new" cx="200" cy="304" r="26"/><use class="ic" href="#i-book-open" x="184" y="288" width="32" height="32"/>
<image href="{{ '/assets/images/db/snowflake.png' | relative_url }}" x="92" y="337" width="22" height="22" preserveAspectRatio="xMidYMid meet"/><text class="chip" x="240" y="352">Snowflake의 장부(저장)</text>
</svg>
<ol class="steps">
<li>계산을 맡는 컴퓨터 묶음을 가상 웨어하우스라고 해요</li>
<li>각 팀은 필요할 때 자기 웨어하우스를 켜서 써요</li>
<li>Snowflake(스노우플레이크)는 클라우드 데이터 웨어하우스예요</li>
</ol>
<p class="more">참고: <a href="https://docs.snowflake.com/en/user-guide/intro-key-concepts">Snowflake 핵심 개념: 저장·계산</a> · <a href="https://docs.snowflake.com/en/user-guide/warehouses-overview">가상 웨어하우스 개요</a></p>
</section>

<section class="slide">
<h3>크기를 한 단계 올리면 시간당 크레딧이 2배예요</h3>
<svg class="dg" viewBox="0 0 400 258" role="img" aria-label="장부지기 하나의 크기마다 시간당 크레딧을 보여 준다. 크레딧은 Snowflake에 내는 이용 단위다. X-Small은 1크레딧, Small은 2크레딧, Medium은 4크레딧, Large는 8크레딧이고 한 단계 오를 때마다 2배다">
<rect class="line" x="6" y="6" width="388" height="246" rx="12"/>
<text class="label center" x="200" y="30">시간당 크레딧 (장부지기 크기별)</text>
<text class="small" x="200" y="50">크레딧 = Snowflake에 내는 이용 단위</text>
<text class="chip" x="54" y="88">X-Small</text><rect class="kafka" x="100" y="70" width="28" height="26" rx="6"/><text class="chip" x="146" y="88">1</text>
<text class="chip" x="54" y="134">Small</text><rect class="kafka" x="100" y="116" width="56" height="26" rx="6"/><text class="chip" x="174" y="134">2</text>
<text class="chip" x="54" y="180">Medium</text><rect class="kafka" x="100" y="162" width="112" height="26" rx="6"/><text class="chip" x="230" y="180">4</text>
<text class="chip" x="54" y="226">Large</text><rect class="kafka" x="100" y="208" width="224" height="26" rx="6"/><text class="chip" x="342" y="226">8</text>
</svg>
<ol class="steps">
<li>크레딧은 컴퓨터를 얼마나 썼는지 재는 단위예요</li>
<li>복잡한 계산은 큰 웨어하우스에서 더 빨라질 수 있어요</li>
<li>간단한 조회는 크기를 키워도 빨라지지 않을 수 있어요</li>
</ol>
<p class="more">표는 Gen1 표준 웨어하우스 기준이고 Gen2는 소비량이 달라요 · 2026-12-15 확인 · 참고: <a href="https://docs.snowflake.com/en/user-guide/warehouses-overview">가상 웨어하우스 개요</a> · <a href="https://docs.snowflake.com/en/user-guide/warehouses-considerations">크기 고르기</a></p>
</section>

<section class="slide">
<h3>장부지기는 켜져 있는 시간만큼 크레딧을 써요</h3>
<svg class="dg" viewBox="0 0 400 226" role="img" aria-label="장부지기 하나의 상태를 시간 순으로 보여 준다. 처음에는 꺼져 있어 크레딧 0이다. 1 점원이 물음을 보내면 저절로 켜져 일하며 크레딧을 쓴다. 물음이 끝나도 쉬는 동안 켜져 있으면 크레딧을 쓴다. 2 쉬는 시간이 10분(기본값)이 되면 저절로 꺼져 다시 크레딧 0이다. 칸의 길이는 설명용 예시다">
<defs><marker id="sn3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="214" rx="12"/>
<text class="chip" x="60" y="22">점원(앱)</text><circle class="box" cx="60" cy="46" r="16"/><use class="ic" href="#i-server" x="50" y="36" width="20" height="20"/>
<path class="line" d="M76,56 L116,94" marker-end="url(#sn3)"/><text class="chip" x="190" y="76">① 물음이 오면 켜져요</text>
<text class="chip" x="292" y="32">② 10분(기본) 쉬면 꺼져요</text>
<path class="line" d="M300,40 L300,92" marker-end="url(#sn3)"/>
<rect class="box" x="20" y="98" width="100" height="40" rx="8"/><text class="chip" x="70" y="123">꺼짐</text>
<rect class="kafka" x="120" y="98" width="100" height="40" rx="8"/><text class="chip" x="170" y="123">일해요</text>
<rect class="bad" x="220" y="98" width="80" height="40" rx="8"/><text class="chip" x="260" y="123">놀아요</text>
<rect class="box" x="300" y="98" width="80" height="40" rx="8"/><text class="chip" x="340" y="123">꺼짐</text>
<text class="chip" x="70" y="164">크레딧 0</text>
<text class="chip" x="195" y="164">크레딧 씀</text><text class="chip" x="260" y="186">(놀아도 씀)</text>
<text class="chip" x="340" y="164">크레딧 0</text>
<text class="small" x="200" y="208">칸 길이는 설명용 예시예요</text>
</svg>
<ol class="steps">
<li>켤 때마다 최소 60초분을 내고 그 뒤에는 초 단위로 내요</li>
<li>쉬는 시간이 10분(기본)이면 저절로 꺼져요</li>
<li>장부 보관료는 저장 용량으로 따로 내요</li>
</ol>
<p class="more">꺼졌다 켜지면 첫 물음이 느릴 수 있어요 · 2026-12-15 확인 · 참고: <a href="https://docs.snowflake.com/en/user-guide/cost-understanding-compute">컴퓨팅 비용</a> · <a href="https://docs.snowflake.com/en/sql-reference/sql/create-warehouse">CREATE WAREHOUSE의 AUTO_SUSPEND</a> · <a href="https://docs.snowflake.com/en/user-guide/cost-understanding-overall">전체 비용: 저장</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">조각: 필요한 조각만 읽어요</h2>

<section class="slide">
<h3>장부는 조각으로 나뉘고 조각 안은 열끼리 모여요</h3>
<svg class="dg" viewBox="0 0 400 216" role="img" aria-label="장부 속 표가 조각 1, 조각 2, 조각 3으로 나뉘어 있다. 조각마다 날짜 열과 금액 열이 세로로 따로 모여 있다. 조각 1은 10월, 조각 2는 11월, 조각 3은 12월 주문이다. 달은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="204" rx="12"/>
<text class="chip" x="74" y="34">조각 1 (10월)</text>
<rect class="line dash" x="20" y="48" width="50" height="112" rx="8"/><text class="chip" x="45" y="108">날짜</text>
<rect class="line dash" x="78" y="48" width="50" height="112" rx="8"/><text class="chip" x="103" y="108">금액</text>
<text class="chip" x="200" y="34">조각 2 (11월)</text>
<rect class="line dash" x="146" y="48" width="50" height="112" rx="8"/><text class="chip" x="171" y="108">날짜</text>
<rect class="line dash" x="204" y="48" width="50" height="112" rx="8"/><text class="chip" x="229" y="108">금액</text>
<text class="chip" x="326" y="34">조각 3 (12월)</text>
<rect class="line dash" x="272" y="48" width="50" height="112" rx="8"/><text class="chip" x="297" y="108">날짜</text>
<rect class="line dash" x="330" y="48" width="50" height="112" rx="8"/><text class="chip" x="355" y="108">금액</text>
<text class="small" x="200" y="190">달은 설명용 예시예요</text>
</svg>
<ol class="steps">
<li>장부 속 표는 알아서 조각(마이크로 파티션)으로 나뉘어요</li>
<li>열은 날짜·금액 같은 항목이고 한 줄은 주문 한 건이에요</li>
<li>열끼리 모아 두면 필요한 열만 읽어요</li>
</ol>
<p class="more">조각 하나는 압축하기 전 50~500MB예요(압축은 파일을 작게 줄이는 일) · 2026-12-15 확인 · 참고: <a href="https://docs.snowflake.com/en/user-guide/tables-clustering-micropartitions">마이크로 파티션</a></p>
</section>

<section class="slide">
<h3>조각마다 적힌 메모로 12월 조각만 열어요</h3>
<svg class="dg" viewBox="0 0 400 266" role="img" aria-label="12월 주문 합계를 묻는다. 각 조각에는 날짜 범위 메모가 있고 그 아래 날짜 열과 금액 열이 있다. 조각 1은 메모가 10월 1일부터 10월 31일이라 건너뛰고, 조각 2는 메모가 11월 1일부터 11월 30일이라 건너뛰고, 조각 3은 메모가 12월 1일부터 12월 31일이라 읽는다. 날짜 범위는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="254" rx="12"/>
<text class="label center" x="200" y="30">물음: 12월 주문 합계는?</text>
<text class="chip" x="74" y="62">조각 1</text><rect class="new" x="14" y="72" width="120" height="46" rx="8"/><text class="chip" x="74" y="90">메모</text><text class="chip" x="74" y="108">10/1~10/31</text>
<rect class="line dash" x="20" y="128" width="50" height="82" rx="8"/><text class="chip" x="45" y="174">날짜</text>
<rect class="line dash" x="78" y="128" width="50" height="82" rx="8"/><text class="chip" x="103" y="174">금액</text>
<text class="chip" x="74" y="238">건너뜀</text>
<text class="chip" x="200" y="62">조각 2</text><rect class="new" x="140" y="72" width="120" height="46" rx="8"/><text class="chip" x="200" y="90">메모</text><text class="chip" x="200" y="108">11/1~11/30</text>
<rect class="line dash" x="146" y="128" width="50" height="82" rx="8"/><text class="chip" x="171" y="174">날짜</text>
<rect class="line dash" x="204" y="128" width="50" height="82" rx="8"/><text class="chip" x="229" y="174">금액</text>
<text class="chip" x="200" y="238">건너뜀</text>
<text class="chip" x="326" y="62">조각 3</text><rect class="new" x="266" y="72" width="120" height="46" rx="8"/><text class="chip" x="326" y="90">메모</text><text class="chip" x="326" y="108">12/1~12/31</text>
<rect class="kafka" x="272" y="128" width="50" height="82" rx="8"/><text class="chip" x="297" y="174">날짜</text>
<rect class="kafka" x="330" y="128" width="50" height="82" rx="8"/><text class="chip" x="355" y="174">금액</text>
<text class="chip" x="326" y="238">읽음</text>
</svg>
<ol class="steps">
<li>조각마다 각 열의 최솟값과 최댓값을 기록해요</li>
<li>조회할 날짜가 범위 밖이면 그 조각은 건너뛰어요 (프루닝)</li>
<li>조각 3개 중 1개만 읽어요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://docs.snowflake.com/en/user-guide/tables-clustering-micropartitions">마이크로 파티션: 메타데이터와 프루닝</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">되돌리기: 지워도 되살리고 복사해요</h2>

<section class="slide">
<h3>지워도 기간 안에는 옛 장부를 읽어요</h3>
<svg class="dg" viewBox="0 0 400 364" role="img" aria-label="위는 점원이 주문을 전부 지운 뒤로, 장부에는 지금 0줄이 있고 Snowflake가 보관 중인 5분 전 모습 100줄도 있다. 아래는 5분 뒤 점원이 5분 전 장부를 달라고 하면 장부가 5분 전 100줄을 점원에게 답으로 돌려주는 모습이다. 5분과 100줄은 설명용 예시다. Time Travel 기간이 끝난 뒤 7일은 Snowflake만 복구한다">
<defs><marker id="sn4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="126" rx="12"/>
<text class="label center" x="200" y="28">점원이 주문을 전부 지운 뒤</text>
<circle class="box" cx="44" cy="84" r="20"/><use class="ic" href="#i-server" x="30" y="70" width="28" height="28"/><text class="chip" x="44" y="122">점원(앱)</text>
<path class="line" d="M66,84 L164,84" marker-end="url(#sn4)"/><text class="chip" x="116" y="66">① 전부 지워 줘</text>
<rect class="line dash" x="168" y="40" width="222" height="84" rx="8"/><text class="chip" x="190" y="58">장부</text>
<rect class="box" x="176" y="66" width="84" height="48" rx="8"/><text class="chip" x="218" y="86">지금</text><text class="chip" x="218" y="106">0줄</text>
<rect class="new" x="268" y="66" width="118" height="48" rx="8"/><text class="chip" x="327" y="86">5분 전 모습</text><text class="chip" x="327" y="106">100줄 보관 중</text>
<rect class="line" x="6" y="142" width="388" height="210" rx="12"/>
<text class="label center" x="200" y="164">5분 뒤 점원이 옛 장부를 읽어요</text>
<text class="chip" x="44" y="192">점원(앱)</text><circle class="box" cx="44" cy="224" r="20"/><use class="ic" href="#i-server" x="30" y="210" width="28" height="28"/>
<path class="line" d="M66,224 L164,224" marker-end="url(#sn4)"/><text class="chip" x="116" y="206">② 5분 전을 줘</text>
<rect class="line dash" x="168" y="180" width="222" height="84" rx="8"/><text class="chip" x="190" y="198">장부</text>
<rect class="box" x="176" y="206" width="84" height="48" rx="8"/><text class="chip" x="218" y="226">지금</text><text class="chip" x="218" y="246">0줄</text>
<rect class="kafka" x="268" y="206" width="118" height="48" rx="8"/><text class="chip" x="327" y="226">5분 전 모습</text><text class="chip" x="327" y="246">100줄 보관 중</text>
<path class="line" d="M327,268 L327,288 L44,288 L44,246" marker-end="url(#sn4)"/><text class="chip" x="190" y="308">③ 5분 전 100줄</text>
<text class="small" x="200" y="328">Time Travel 기간이 끝난 뒤</text>
<text class="small" x="200" y="344">7일은 Snowflake만 복구해요 (Fail-safe)</text>
<path class="rule" d="M12,137 L388,137"/>
</svg>
<ol class="steps">
<li>Time Travel(옛 장부 읽기) 기본 기간은 1일이에요</li>
<li>Enterprise 등급은 최대 90일까지 보관해요</li>
<li>UNDROP(되살리기 명령)으로 지운 표를 되살려요</li>
</ol>
<p class="more">5분 전은 AT(OFFSET =&gt; -60*5)로 물어요 · 길게 보관할수록 저장 비용이 늘어요 · 2026-12-15 확인 · 참고: <a href="https://docs.snowflake.com/en/user-guide/data-time-travel">Time Travel</a> · <a href="https://docs.snowflake.com/en/user-guide/data-failsafe">Fail-safe</a> · <a href="https://docs.snowflake.com/en/user-guide/intro-editions">에디션(요금 등급)</a></p>
</section>

<section class="slide">
<h3>복사본은 바꾼 만큼만 저장 공간을 써요</h3>
<svg class="dg" viewBox="0 0 400 376" role="img" aria-label="위아래 비교. 위는 복사한 직후로 관리자가 CLONE 명령으로 원본 표를 복사해 복사본 표가 생긴다. 저장 공간은 6칸 그대로다. 아래는 점원이 복사본의 줄을 고친 뒤로 원본 표는 그대로이고 저장 공간은 새로 생긴 2칸이 더해져 8칸이다. 칸 수는 설명용 예시다">
<defs><marker id="sn5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="164" rx="12"/>
<text class="label center" x="200" y="28">복사한 직후</text>
<rect class="box" x="20" y="44" width="100" height="40" rx="8"/><text class="chip" x="70" y="69">원본 표</text>
<path class="line" d="M120,64 L280,64" marker-end="url(#sn5)"/><text class="chip" x="200" y="50">관리자의 CLONE 명령</text>
<rect class="kafka" x="284" y="44" width="100" height="40" rx="8"/><text class="chip" x="334" y="69">복사본 표</text>
<text class="chip" x="50" y="124">저장 공간</text>
<rect class="new" x="96" y="106" width="24" height="24" rx="4"/><rect class="new" x="124" y="106" width="24" height="24" rx="4"/><rect class="new" x="152" y="106" width="24" height="24" rx="4"/><rect class="new" x="180" y="106" width="24" height="24" rx="4"/><rect class="new" x="208" y="106" width="24" height="24" rx="4"/><rect class="new" x="236" y="106" width="24" height="24" rx="4"/>
<text class="chip" x="300" y="124">6칸</text>
<text class="chip" x="200" y="154">복사만으로는 안 늘어요</text>
<rect class="line" x="6" y="180" width="388" height="190" rx="12"/>
<text class="label center" x="200" y="202">복사본의 줄을 고친 뒤</text>
<rect class="box" x="20" y="218" width="100" height="40" rx="8"/><text class="chip" x="70" y="243">원본 표</text>
<circle class="box" cx="200" cy="238" r="16"/><use class="ic" href="#i-server" x="190" y="228" width="20" height="20"/><text class="chip" x="200" y="272">점원(앱)</text>
<path class="line" d="M216,238 L280,238" marker-end="url(#sn5)"/><text class="chip" x="248" y="224">줄 고치기</text>
<rect class="kafka" x="284" y="218" width="100" height="40" rx="8"/><text class="chip" x="334" y="243">복사본 표</text>
<text class="chip" x="50" y="308">저장 공간</text>
<text class="chip" x="278" y="284">새로 생겨요</text>
<rect class="new" x="96" y="290" width="24" height="24" rx="4"/><rect class="new" x="124" y="290" width="24" height="24" rx="4"/><rect class="new" x="152" y="290" width="24" height="24" rx="4"/><rect class="new" x="180" y="290" width="24" height="24" rx="4"/><rect class="new" x="208" y="290" width="24" height="24" rx="4"/><rect class="new" x="236" y="290" width="24" height="24" rx="4"/><rect class="kafka" x="264" y="290" width="24" height="24" rx="4"/><rect class="kafka" x="292" y="290" width="24" height="24" rx="4"/>
<text class="chip" x="352" y="308">8칸</text>
<text class="small" x="200" y="352">칸 수는 설명용 예시예요</text>
<path class="rule" d="M12,175 L388,175"/>
</svg>
<ol class="steps">
<li>관리자가 CLONE 명령으로 복사해요 (zero-copy 클론)</li>
<li>복사본에서 값을 바꿔도 원본에는 반영되지 않아요</li>
<li>고치기 전엔 저장 공간이 안 늘고 고친 만큼 늘어요</li>
</ol>
<p class="more">지난 시점의 장부를 복사할 수도 있어요 · 2026-12-15 확인 · 참고: <a href="https://docs.snowflake.com/en/sql-reference/sql/create-clone">CREATE … CLONE</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>여러 팀이 함께 볼 장부엔 Snowflake가 맞아요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="세 분석 장부지기를 비교한다. ClickHouse는 직접 켠 서버에 두고 쌓이는 기록의 통계에 쓴다. DuckDB는 내 프로그램 안에 두고 내 PC의 파일 분석에 쓴다. Snowflake는 클라우드 서비스로 쓰고 여러 팀이 함께 보는 장부에 쓴다">
<rect class="line" x="6" y="6" width="388" height="74" rx="12"/>
<circle class="box" cx="40" cy="43" r="22"/><use class="ic" href="#i-server" x="27" y="30" width="26" height="26"/><text class="label" x="76" y="48">ClickHouse</text><text class="chip" x="290" y="38">직접 켠 서버</text><text class="small" x="290" y="60">쌓이는 기록의 통계</text>
<rect class="line" x="6" y="84" width="388" height="74" rx="12"/>
<circle class="box" cx="40" cy="121" r="22"/><use class="ic" href="#i-laptop" x="27" y="108" width="26" height="26"/><text class="label" x="76" y="126">DuckDB</text><text class="chip" x="290" y="116">내 프로그램 안</text><text class="small" x="290" y="138">내 PC의 파일 분석</text>
<rect class="line" x="6" y="162" width="388" height="74" rx="12"/>
<circle class="kafka" cx="40" cy="199" r="22"/><use class="ic" href="#i-cloud" x="27" y="186" width="26" height="26"/><text class="label" x="76" y="204">Snowflake</text><text class="chip" x="290" y="194">클라우드 서비스</text><text class="small" x="290" y="216">여러 팀이 함께 보는 장부</text>
<path class="rule" d="M12,82 L388,82"/><path class="rule" d="M12,160 L388,160"/>
</svg>
<ol class="steps">
<li>셋 다 합계와 통계에 맞춘 분석 장부지기예요</li>
<li>Snowflake는 팀마다 장부지기를 빌려 쓴 만큼 내요</li>
<li>클라우드 서비스라서 내 서버에 직접 설치할 수 없어요</li>
</ol>
<p class="more">ClickHouse에도 저장과 계산을 나눈 클라우드판이 있어요 · ClickHouse는 <a href="{{ '/2026/12/14/clickhouse/' | relative_url }}">10편</a> · DuckDB는 <a href="{{ '/2026/12/14/duckdb/' | relative_url }}">11편</a> · 참고: <a href="https://clickhouse.com/docs/cloud/reference/shared-merge-tree">ClickHouse Cloud: SharedMergeTree</a></p>
</section>

<section class="slide">
<h3>느린 까닭마다 푸는 방법이 달라요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="느린 까닭과 푸는 방법 세 쌍. 복잡한 큰 물음이 느리면 크기를 올려 크레딧이 2배로 늘어난다. 같은 장부지기를 쓰는 다른 팀 물음에 밀리면 팀마다 장부지기를 따로 둔다. 한 장부지기에 같은 물음이 몰려 줄을 서면 다중 클러스터로 같은 크기를 더 켠다. 다중 클러스터는 Enterprise 이상이다">
<defs><marker id="sn8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="74" rx="12"/>
<rect class="bad" x="16" y="18" width="160" height="50" rx="8"/><text class="chip" x="96" y="38">큰 물음이 느려요</text><text class="small" x="96" y="58">복잡한 물음 하나</text>
<path class="line" d="M180,43 L222,43" marker-end="url(#sn8)"/><text class="chip" x="201" y="30">해결</text>
<rect class="new" x="226" y="18" width="158" height="50" rx="8"/><text class="chip" x="305" y="38">크기를 올려요</text><text class="small" x="305" y="58">크레딧이 2배로 늘어요</text>
<rect class="line" x="6" y="84" width="388" height="74" rx="12"/>
<rect class="bad" x="16" y="96" width="160" height="50" rx="8"/><text class="chip" x="96" y="116">다른 팀 물음에 밀려요</text><text class="small" x="96" y="136">같은 장부지기를 써서</text>
<path class="line" d="M180,121 L222,121" marker-end="url(#sn8)"/><text class="chip" x="201" y="108">해결</text>
<rect class="new" x="226" y="96" width="158" height="50" rx="8"/><text class="chip" x="305" y="116">장부지기를 나눠요</text><text class="small" x="305" y="136">팀마다 따로</text>
<rect class="line" x="6" y="162" width="388" height="74" rx="12"/>
<rect class="bad" x="16" y="174" width="160" height="50" rx="8"/><text class="chip" x="96" y="194">한 장부지기에 몰려요</text><text class="small" x="96" y="214">같은 물음이 줄을 서요</text>
<path class="line" d="M180,199 L222,199" marker-end="url(#sn8)"/><text class="chip" x="201" y="186">해결</text>
<rect class="new" x="226" y="174" width="158" height="50" rx="8"/><text class="chip" x="305" y="194">다중 클러스터</text><text class="small" x="305" y="214">Enterprise 이상</text>
<path class="rule" d="M12,82 L388,82"/><path class="rule" d="M12,160 L388,160"/>
</svg>
<ol class="steps">
<li>집계 하나가 오래 걸리면 웨어하우스 크기를 늘려요</li>
<li>여러 팀의 요청이 겹치면 팀마다 웨어하우스를 따로 둬요</li>
<li>다중 클러스터는 같은 크기 장부지기를 더 켜는 기능이에요</li>
</ol>
<p class="more">2026-12-15 확인 · 참고: <a href="https://docs.snowflake.com/en/user-guide/warehouses-considerations">웨어하우스 고려사항</a> · <a href="https://docs.snowflake.com/en/user-guide/warehouses-multicluster">다중 클러스터</a></p>
</section>

<section class="slide">
<h3>Snowflake를 쓸 때는 두 가지를 조심해요</h3>
<svg class="dg" viewBox="0 0 400 164" role="img" aria-label="조심할 점 두 가지. 첫째 크레딧 한도 없이 쓰면 한도에 닿을 때 알리거나 끄는 설정이 없다. 둘째 주문을 한 건씩 자주 고치는 일은 하이브리드 표가 따로 있다">
<rect class="line" x="6" y="6" width="388" height="74" rx="12"/>
<circle class="bad" cx="44" cy="34" r="20"/><use class="ic" href="#i-gauge" x="31" y="21" width="26" height="26"/><text class="chip" x="44" y="70">비용</text><text class="chip" x="230" y="34">크레딧 한도 없이 쓰기</text><text class="small" x="230" y="56">한도에 닿으면 알리거나 꺼요</text>
<rect class="line" x="6" y="84" width="388" height="74" rx="12"/>
<circle class="bad" cx="44" cy="112" r="20"/><use class="ic" href="#i-pencil" x="31" y="99" width="26" height="26"/><text class="chip" x="44" y="148">고치기</text><text class="chip" x="230" y="112">주문 한 건씩 자주 고치기</text><text class="small" x="230" y="134">하이브리드 표가 따로 있어요</text>
<path class="rule" d="M12,82 L388,82"/>
</svg>
<ol class="steps">
<li>리소스 모니터(사용량 감시 기능)로 크레딧 상한을 걸어요</li>
<li>일반 표는 열별로 저장해서 대량 집계에 맞아요</li>
<li>한 건씩 읽고 쓰는 표는 하이브리드 표가 따로 있어요</li>
</ol>
<p class="more">2026-12-15 확인 · 참고: <a href="https://docs.snowflake.com/en/user-guide/resource-monitors">리소스 모니터</a> · <a href="https://docs.snowflake.com/en/user-guide/tables-hybrid">하이브리드 표</a></p>
</section>
</div>

</div>
