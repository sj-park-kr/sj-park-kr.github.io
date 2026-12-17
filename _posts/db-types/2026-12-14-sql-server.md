---
layout: post
title: "SQL Server(MSSQL)는 어떤 DB일까? 가게 장부로 이해하는 잠금·RCSI"
description: "SQL Server(MSSQL)란 무엇이고 어떤 특징이 있을까요? T-SQL, 클러스터형 인덱스, 읽기가 기다리는 잠금, RCSI와 NOLOCK, Express 제한, 메모리와 로그 관리를 그림으로 이해해요."
date: 2026-12-14 00:20:00 +0900
series: db-types
episode: 4
summary: "SQL Server는 Microsoft의 관계형 DB예요. 관리자가 백업을 예약하고 느린 요청을 찾는 도구도 제공해요. 기본 설정에서는 다른 점원이 고치는 줄을 읽으려면 기다려야 해요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-server" viewBox="0 0 24 24"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-database-backup" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 12a9 3 0 0 0 5 2.69"/><path d="M21 9.3V5"/><path d="M3 5v14a9 3 0 0 0 6.47 2.88"/><path d="M12 12v4h4"/><path d="M13 20a5 5 0 0 0 9-3 4.5 4.5 0 0 0-4.5-4.5c-1.33 0-2.54.54-3.41 1.41L12 16"/></symbol>
<symbol id="i-alarm-clock" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M5 3 2 6"/><path d="m22 6-3-3"/><path d="M6.38 18.7 4 21"/><path d="M17.64 18.67 20 21"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></symbol>
<symbol id="i-monitor" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 적어 두기만 해서는 모자라요</h2>

<section class="slide">
<h3>장부는 적는 것 말고도 돌볼 일이 있어요</h3>
<svg class="dg" viewBox="0 0 400 256" role="img" aria-label="장부인 DB를 돌보는 일 세 가지. 장부 사본을 떠 두는 백업, 깨진 곳 검사 같은 밤 정리, 요청이 왜 느린지 찾는 일">
<rect class="line" x="6" y="6" width="388" height="244" rx="12"/>
<circle class="new" cx="200" cy="48" r="28"/><use class="ic" href="#i-book-open" x="182" y="30" width="36" height="36"/>
<text class="big" x="200" y="100">장부(DB)</text>
<rect class="line" x="16" y="112" width="120" height="128" rx="10"/>
<circle class="box" cx="76" cy="146" r="24"/><use class="ic" href="#i-database-backup" x="60" y="130" width="32" height="32"/>
<text class="big" x="76" y="198">백업</text><text class="small" x="76" y="224">사본 떠 두기</text>
<rect class="line" x="140" y="112" width="120" height="128" rx="10"/>
<circle class="box" cx="200" cy="146" r="24"/><use class="ic" href="#i-alarm-clock" x="184" y="130" width="32" height="32"/>
<text class="big" x="200" y="198">밤 정리</text><text class="small" x="200" y="224">깨짐 검사 등</text>
<rect class="line" x="264" y="112" width="120" height="128" rx="10"/>
<circle class="box" cx="324" cy="146" r="24"/><use class="ic" href="#i-search" x="308" y="130" width="32" height="32"/>
<text class="big" x="324" y="198">느린 이유</text><text class="small" x="324" y="224">왜 느린지 찾기</text>
<path class="rule" d="M138,118 L138,234"/><path class="rule" d="M262,118 L262,234"/>
</svg>
<ol class="steps">
<li>장부가 망가지면 사본으로 되살려야 해요</li>
<li>밤마다 사람이 직접 장부 손상을 검사하면 빠뜨리기 쉬워요</li>
<li>앱이 보낸 요청이 느리면 이유를 찾아야 해요</li>
</ol>
<p class="more">밤 정리에는 통계 갱신과 인덱스 다시 만들기도 있어요 · 참고: <a href="https://learn.microsoft.com/en-us/sql/relational-databases/maintenance-plans/maintenance-plans">유지 관리 계획</a></p>
</section>

<section class="slide">
<h3>찾아보기가 없으면 줄을 다 읽어야 해요</h3>
<svg class="dg" viewBox="0 0 400 312" role="img" aria-label="점원인 앱이 장부지기에게 주문 101번부터 103번을 달라고 한다. 장부의 주문 줄은 105, 101, 104, 102, 103번 순서로 뒤섞여 있어 장부지기가 다섯 줄을 모두 읽는다. 번호는 설명용 예시다">
<defs><marker id="ms1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="300" rx="12"/>
<text class="small" x="284" y="26">주문 번호</text>
<text class="chip" x="84" y="108">주문 101~103번</text>
<circle class="box" cx="42" cy="154" r="24"/><use class="ic" href="#i-server" x="27" y="139" width="30" height="30"/><text class="chip" x="42" y="204">점원(앱)</text>
<circle class="kafka" cx="144" cy="154" r="26"/><use class="ic" href="#i-user-round" x="127" y="137" width="34" height="34"/><text class="chip" x="144" y="204">장부지기</text>
<path class="line" d="M68,154 L116,154" marker-end="url(#ms1)"/>
<path class="line" d="M172,154 L218,154" marker-end="url(#ms1)"/><text class="chip" x="195" y="140">찾아요</text>
<rect class="kafka" x="222" y="34" width="124" height="40" rx="6"/><text class="chip" x="284" y="59">105번 우산</text><text class="small" x="369" y="59">읽어요</text>
<rect class="kafka" x="222" y="84" width="124" height="40" rx="6"/><text class="chip" x="284" y="109">101번 장화 ✓</text><text class="small" x="369" y="109">읽어요</text>
<rect class="kafka" x="222" y="134" width="124" height="40" rx="6"/><text class="chip" x="284" y="159">104번 컵</text><text class="small" x="369" y="159">읽어요</text>
<rect class="kafka" x="222" y="184" width="124" height="40" rx="6"/><text class="chip" x="284" y="209">102번 장갑 ✓</text><text class="small" x="369" y="209">읽어요</text>
<rect class="kafka" x="222" y="234" width="124" height="40" rx="6"/><text class="chip" x="284" y="259">103번 모자 ✓</text><text class="small" x="369" y="259">읽어요</text>
</svg>
<ol class="steps">
<li>주문 줄이 뒤섞여 쌓였다고 해 봐요 (예시)</li>
<li>찾아보기(인덱스)는 줄을 바로 찾게 해 줘요</li>
<li>없으면 3줄을 찾으려 5줄을 다 읽어요</li>
</ol>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>1988년에 Microsoft와 Ashton-Tate가 SQL Server를 발표했어요. Ashton-Tate는 당시 PC에서 많이 쓰던 dBase를 만든 회사예요. 바탕은 Sybase의 DB였고 1989년에 나온 첫 버전은 OS/2 컴퓨터용이었어요.</p>
<p>1994년에 Microsoft와 Sybase의 제휴가 끝났고 그 뒤로 Microsoft가 Windows NT용 코드를 따로 키웠어요. 2017 버전부터는 Linux에서도 돌아가요.</p>
<p>참고: <a href="https://learn.microsoft.com/en-us/archive/blogs/stevengu/20-years-ago-this-week">Microsoft 블로그: 20년 전의 발표</a> · <a href="https://learn.microsoft.com/en-us/archive/blogs/euanga/sql-mythbusters-sql-server-is-really-a-sybase-product-not-a-microsoft-one">Microsoft 블로그: SQL Server와 Sybase</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정체: Microsoft의 장부지기예요</h2>

<section class="slide">
<h3>SQL Server는 Microsoft의 장부지기예요</h3>
<svg class="dg" viewBox="0 0 400 184" role="img" aria-label="점원인 앱이 장부지기 SQL Server에게 T-SQL로 부탁하고, 장부지기가 장부를 읽고 쓴다">
<defs><marker id="ms2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="172" rx="12"/>
<circle class="box" cx="54" cy="72" r="28"/><use class="ic" href="#i-server" x="36" y="54" width="36" height="36"/><text class="big" x="54" y="128">점원(앱)</text>
<circle class="kafka" cx="200" cy="72" r="42"/><use class="ic" href="#i-user-round" x="175" y="47" width="50" height="50"/><text class="big" x="200" y="136">장부지기</text>
<image href="{{ '/assets/cursors/mssql.svg' | relative_url }}" x="138" y="146" width="22" height="22" preserveAspectRatio="xMidYMid meet"/><text class="small" x="210" y="162">SQL Server</text>
<circle class="new" cx="346" cy="72" r="28"/><use class="ic" href="#i-book-open" x="328" y="54" width="36" height="36"/><text class="big" x="346" y="128">장부</text>
<path class="line" d="M88,72 L152,72" marker-start="url(#ms2)" marker-end="url(#ms2)"/><text class="chip" x="120" y="58">T-SQL</text>
<path class="line" d="M248,72 L312,72" marker-start="url(#ms2)" marker-end="url(#ms2)"/><text class="chip" x="280" y="58">읽고 써요</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M88,72 L152,72"/></circle>
</svg>
<ol class="steps">
<li>표 장부(관계형 DB)를 맡는 DBMS예요</li>
<li>T-SQL은 Microsoft가 기능을 더한 SQL이에요</li>
<li>Windows나 Linux 컴퓨터에 설치해요</li>
</ol>
<p class="more">장부지기가 DBMS이고 흔히 MSSQL, MS-SQL이라고도 불러요 · 참고: <a href="https://learn.microsoft.com/en-us/sql/sql-server/what-is-sql-server">SQL Server란</a> · <a href="https://learn.microsoft.com/en-us/openspecs/sql_standards/ms-tsqliso14/e9ac017c-b3a5-436e-89e5-3bf6aef8b1d3">T-SQL과 표준 SQL</a></p>
</section>

<section class="slide">
<h3>Microsoft는 장부를 관리하는 도구도 제공해요</h3>
<svg class="dg" viewBox="0 0 400 214" role="img" aria-label="앞의 세 가지 일에 쓰는 도구. 관리 화면인 SSMS에서 백업과 관리를 하고, 예약 일꾼인 Agent가 예약한 밤 정리를 실행하고, 요청 기록장인 Query Store가 남긴 기록으로 느린 이유를 찾는다">
<rect class="line" x="6" y="6" width="388" height="202" rx="12"/>
<rect class="line" x="16" y="18" width="120" height="178" rx="10"/>
<circle class="kafka" cx="76" cy="56" r="26"/><use class="ic" href="#i-monitor" x="58" y="38" width="36" height="36"/>
<text class="big" x="76" y="112">관리 화면</text><text class="small" x="76" y="140">SSMS</text><text class="chip" x="76" y="178">백업·관리</text>
<rect class="line" x="140" y="18" width="120" height="178" rx="10"/>
<circle class="kafka" cx="200" cy="56" r="26"/><use class="ic" href="#i-alarm-clock" x="182" y="38" width="36" height="36"/>
<text class="big" x="200" y="112">예약 일꾼</text><text class="small" x="200" y="140">Agent</text><text class="chip" x="200" y="178">밤 정리</text>
<rect class="line" x="264" y="18" width="120" height="178" rx="10"/>
<circle class="kafka" cx="324" cy="56" r="26"/><use class="ic" href="#i-search" x="306" y="38" width="36" height="36"/>
<text class="big" x="324" y="112">요청 기록장</text><text class="small" x="324" y="140">Query Store</text><text class="chip" x="324" y="178">느린 이유</text>
<path class="rule" d="M138,24 L138,190"/><path class="rule" d="M262,24 L262,190"/>
</svg>
<ol class="steps">
<li>SSMS는 따로 설치하는 관리 화면이에요</li>
<li>SQL Server Agent는 예약한 일을 대신 해요</li>
<li>Query Store는 요청과 걸린 시간을 적어 둬요</li>
</ol>
<p class="more">Agent는 설치할 때 자동 시작을 고르지 않으면 꺼져 있어요 · Query Store는 2022 버전부터 새 DB에 켜져 있어요 · 참고: <a href="https://learn.microsoft.com/en-us/ssms/sql-server-management-studio-ssms">SSMS</a> · <a href="https://learn.microsoft.com/en-us/ssms/agent/sql-server-agent">SQL Server Agent</a> · <a href="https://learn.microsoft.com/en-us/sql/relational-databases/performance/monitoring-performance-by-using-the-query-store">Query Store</a></p>
</section>

<section class="slide">
<h3>기본 키를 만들면 줄이 번호순이 돼요</h3>
<svg class="dg" viewBox="0 0 400 312" role="img" aria-label="점원인 앱이 장부지기에게 주문 101번부터 103번을 달라고 한다. 주문 번호가 기본 키라 장부의 줄 자체가 클러스터형 인덱스가 되어 101, 102, 103, 104, 105번 순서로 놓여 있어 장부지기가 앞의 세 줄만 읽는다. 번호는 설명용 예시다">
<defs><marker id="ms3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="300" rx="12"/>
<text class="small" x="284" y="26">기본 키: 주문 번호</text>
<rect class="new" x="216" y="30" width="132" height="270" rx="8"/><text class="chip" x="284" y="293">클러스터형 인덱스</text>
<text class="chip" x="84" y="108">주문 101~103번</text>
<circle class="box" cx="42" cy="154" r="24"/><use class="ic" href="#i-server" x="27" y="139" width="30" height="30"/><text class="chip" x="42" y="204">점원(앱)</text>
<circle class="kafka" cx="144" cy="154" r="26"/><use class="ic" href="#i-user-round" x="127" y="137" width="34" height="34"/><text class="chip" x="144" y="204">장부지기</text>
<path class="line" d="M68,154 L116,154" marker-end="url(#ms3)"/>
<path class="line" d="M172,154 L218,154" marker-end="url(#ms3)"/><text class="chip" x="195" y="140">찾아요</text>
<rect class="kafka" x="222" y="34" width="124" height="40" rx="6"/><text class="chip" x="284" y="59">101번 장화 ✓</text><text class="small" x="369" y="59">읽어요</text>
<rect class="kafka" x="222" y="84" width="124" height="40" rx="6"/><text class="chip" x="284" y="109">102번 장갑 ✓</text><text class="small" x="369" y="109">읽어요</text>
<rect class="kafka" x="222" y="134" width="124" height="40" rx="6"/><text class="chip" x="284" y="159">103번 모자 ✓</text><text class="small" x="369" y="159">읽어요</text>
<rect class="box" x="222" y="184" width="124" height="40" rx="6"/><text class="chip" x="284" y="209">104번 컵</text>
<rect class="box" x="222" y="234" width="124" height="40" rx="6"/><text class="chip" x="284" y="259">105번 우산</text>
</svg>
<ol class="steps">
<li>기본 키는 줄을 구별하는 번호예요 (예시)</li>
<li>클러스터형 인덱스는 줄을 번호순으로 저장해요</li>
<li>SQL Server가 기본 키에 자동으로 만들어요</li>
</ol>
<p class="more">클러스터형 인덱스는 표마다 하나라서 이미 있거나 따로 지정하면 기본 키에 안 생겨요 · 찾아보기(인덱스)는 <a href="{{ '/2026/12/11/database-index/' | relative_url }}">데이터베이스 3편</a>에서 봐요 · 참고: <a href="https://learn.microsoft.com/en-us/sql/relational-databases/indexes/clustered-and-nonclustered-indexes-described">클러스터형·비클러스터형 인덱스</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">잠금: 고치는 중인 줄은 누가 읽나요</h2>

<section class="slide">
<h3>다른 점원이 고치는 줄을 읽으려면 기다려요</h3>
<svg class="dg" viewBox="0 0 400 344" role="img" aria-label="1 점원 1이 우산 가격 9,000원을 8,000원으로 고치고 아직 확정하지 않아 장부지기가 우산 줄을 잠근다. 2 점원 2가 우산 가격을 묻지만 기다린다. 3 점원 1이 확정한다. 4 그제야 장부지기가 점원 2에게 8,000원을 답한다. 가격은 설명용 예시다">
<defs><marker id="ms4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="332" rx="12"/>
<circle class="box" cx="56" cy="40" r="22"/><use class="ic" href="#i-server" x="41" y="25" width="30" height="30"/><text class="chip" x="56" y="80">점원 1</text>
<circle class="kafka" cx="200" cy="40" r="22"/><use class="ic" href="#i-user-round" x="185" y="25" width="30" height="30"/><text class="chip" x="200" y="80">장부지기</text>
<circle class="box" cx="344" cy="40" r="22"/><use class="ic" href="#i-server" x="329" y="25" width="30" height="30"/><text class="chip" x="344" y="80">점원 2</text>
<path class="line dash" d="M56,92 L56,328"/><path class="line dash" d="M200,92 L200,328"/><path class="line dash" d="M344,92 L344,328"/>
<text class="chip" x="128" y="108">① 우산 9,000원을</text><text class="chip" x="128" y="126">8,000원으로 고쳐요</text><path class="line" d="M60,136 L194,136" marker-end="url(#ms4)"/>
<rect class="bad" x="92" y="148" width="100" height="30" rx="6"/><text class="chip" x="142" y="168">우산 줄 잠금</text>
<path class="line" d="M340,204 L206,204" marker-end="url(#ms4)"/><text class="chip" x="272" y="192">② 우산 얼마?</text>
<text class="alert" x="272" y="228">점원 2는 기다려요</text>
<path class="line" d="M60,264 L194,264" marker-end="url(#ms4)"/><text class="chip" x="128" y="252">③ 확정할게</text>
<path class="line" d="M204,314 L338,314" marker-end="url(#ms4)"/><text class="chip" x="272" y="302">④ 8,000원</text>
</svg>
<ol class="steps">
<li>이번엔 상품 장부의 우산 줄을 고쳐요 (예시)</li>
<li>고친 줄은 확정(COMMIT) 전까지 잠겨요</li>
<li>취소될 수 있는 값이라 확정 전엔 안 보여 줘요</li>
</ol>
<p class="more">잠금은 흔히 락(lock)이라고 해요 · 기본 격리 수준(Read Committed)과 기본 설정 기준이에요 · 격리 수준은 <a href="{{ '/2026/12/13/isolation-lock/' | relative_url }}">데이터베이스 6편</a>에서 봐요 · 참고: <a href="https://learn.microsoft.com/en-us/sql/t-sql/statements/set-transaction-isolation-level-transact-sql">격리 수준 설정</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>RCSI 설정을 켜면 확정된 옛 값을 바로 읽어요</h3>
<svg class="dg" viewBox="0 0 400 384" role="img" aria-label="위아래 비교. 위의 RCSI 꺼짐은 앞 그림을 줄인 것으로 점원 2가 점원 1의 확정까지 기다린 뒤 8,000원을 받는다. 아래 RCSI 켜짐에서는 1 점원 1이 우산 9,000원을 8,000원으로 고치고 아직 확정하지 않아 장부지기가 우산 줄을 잠그고 옛 값 9,000원을 tempdb에 둔다. 2 점원 2가 우산 가격을 묻는다. 3 장부지기가 옛 값 9,000원을 바로 답한다. 4 점원 1은 그 뒤에 확정한다. 가격은 설명용 예시다">
<defs><marker id="ms5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="84" rx="12"/>
<text class="label center" x="200" y="30">RCSI 꺼짐 (앞 그림)</text>
<text class="chip" x="42" y="67">점원 2</text><rect class="bad" x="76" y="48" width="184" height="28" rx="6"/><text class="chip" x="168" y="67">확정까지 기다려요</text><rect class="box" x="268" y="48" width="114" height="28" rx="6"/><text class="chip" x="325" y="67">뒤에 8,000원</text>
<rect class="line" x="6" y="100" width="388" height="280" rx="12"/>
<text class="label center" x="200" y="122">RCSI 켜짐</text>
<circle class="box" cx="56" cy="152" r="18"/><use class="ic" href="#i-server" x="44" y="140" width="24" height="24"/><text class="chip" x="56" y="186">점원 1</text>
<circle class="kafka" cx="200" cy="152" r="18"/><use class="ic" href="#i-user-round" x="188" y="140" width="24" height="24"/><text class="chip" x="200" y="186">장부지기</text>
<circle class="box" cx="344" cy="152" r="18"/><use class="ic" href="#i-server" x="332" y="140" width="24" height="24"/><text class="chip" x="344" y="186">점원 2</text>
<path class="line dash" d="M56,196 L56,372"/><path class="line dash" d="M200,196 L200,372"/><path class="line dash" d="M344,196 L344,372"/>
<text class="chip" x="128" y="210">① 우산 9,000원을</text><text class="chip" x="128" y="226">8,000원으로 고쳐요</text><path class="line" d="M60,236 L194,236" marker-end="url(#ms5)"/>
<rect class="bad" x="92" y="244" width="100" height="26" rx="6"/><text class="chip" x="142" y="262">우산 줄 잠금</text>
<rect class="new" x="206" y="244" width="128" height="26" rx="6"/><text class="chip" x="270" y="262">tempdb 9,000원</text>
<path class="line" d="M340,296 L206,296" marker-end="url(#ms5)"/><text class="chip" x="272" y="284">② 우산 얼마?</text>
<path class="line" d="M204,330 L338,330" marker-end="url(#ms5)"/><text class="chip" x="272" y="320">③ 9,000원</text>
<path class="line" d="M60,366 L194,366" marker-end="url(#ms5)"/><text class="chip" x="128" y="356">④ 확정할게</text>
<path class="rule" d="M12,95 L388,95"/>
</svg>
<ol class="steps">
<li>개발자가 이전 값을 읽는 설정(RCSI)을 켜요</li>
<li>점원 2는 마지막으로 확정된 가격 9,000원을 읽어요 (예시)</li>
<li>옛 값은 임시 작업용 DB(tempdb) 공간을 써요</li>
</ol>
<p class="more">RCSI는 Read Committed Snapshot Isolation(확정된 값의 스냅숏을 읽는 격리 수준)의 줄임말이고 켜는 설정 이름은 READ_COMMITTED_SNAPSHOT이에요 · Azure SQL Database는 RCSI가 기본으로 켜져 있어요 · DB를 빨리 되살리는 기능(ADR)을 켠 DB는 옛 값을 그 DB 안에 둬요 · 참고: <a href="https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide">잠금과 행 버전 관리 안내</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. RCSI를 켜면 이제 아무도 안 기다리나요?</summary>
<p>A. 읽기만 하는 점원은 고치는 점원을 안 기다려요. 같은 줄을 두 점원이 함께 고치면 뒤 점원은 앞 점원이 확정하거나 취소할 때까지 기다려요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>NOLOCK을 붙이면 확정 전 값도 읽어요</h3>
<svg class="dg" viewBox="0 0 400 364" role="img" aria-label="1 점원 1이 우산 9,000원을 8,000원으로 고치고 확정하지 않는다. 2 점원 2가 기다리지 않으려고 NOLOCK을 붙인 SQL로 우산 가격을 묻는다. 3 장부지기는 확정 전 값 8,000원을 답한다. 4 점원 1이 취소해 장부는 다시 9,000원이 된다. 점원 2가 받은 8,000원은 없던 값이 된다. 가격은 설명용 예시다">
<defs><marker id="ms6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="352" rx="12"/>
<circle class="box" cx="56" cy="40" r="22"/><use class="ic" href="#i-server" x="41" y="25" width="30" height="30"/><text class="chip" x="56" y="80">점원 1</text>
<circle class="kafka" cx="200" cy="40" r="22"/><use class="ic" href="#i-user-round" x="185" y="25" width="30" height="30"/><text class="chip" x="200" y="80">장부지기</text>
<circle class="box" cx="344" cy="40" r="22"/><use class="ic" href="#i-server" x="329" y="25" width="30" height="30"/><text class="chip" x="344" y="80">점원 2</text>
<path class="line dash" d="M56,92 L56,348"/><path class="line dash" d="M200,92 L200,348"/><path class="line dash" d="M344,92 L344,348"/>
<text class="chip" x="128" y="108">① 우산 9,000원을</text><text class="chip" x="128" y="126">8,000원으로 고쳐요</text><path class="line" d="M60,136 L194,136" marker-end="url(#ms6)"/>
<rect class="box" x="92" y="148" width="100" height="30" rx="6"/><text class="chip" x="142" y="168">확정 전 8,000</text>
<path class="line" d="M340,206 L206,206" marker-end="url(#ms6)"/><text class="chip" x="272" y="178">② 안 기다리게</text><text class="chip" x="272" y="196">NOLOCK 우산?</text>
<path class="line" d="M204,242 L338,242" marker-end="url(#ms6)"/><text class="chip" x="272" y="230">③ 8,000원</text>
<path class="line" d="M60,286 L194,286" marker-end="url(#ms6)"/><text class="chip" x="128" y="274">④ 취소할게</text>
<rect class="box" x="92" y="298" width="100" height="30" rx="6"/><text class="chip" x="142" y="318">다시 9,000</text>
<text class="alert" x="272" y="312">점원 2의 8,000원은</text><text class="alert" x="272" y="334">없던 값이 돼요</text>
</svg>
<ol class="steps">
<li>개발자가 안 기다리려고 SQL에 NOLOCK을 붙여요</li>
<li>RCSI는 확정된 값, NOLOCK은 확정 전 값을 읽어요</li>
<li>손님에게 틀린 가격을 보여 줄 수 있어요</li>
</ol>
<p class="more">RCSI를 켜면 NOLOCK 없이도 읽기가 안 기다려요 · NOLOCK은 줄이 두 번 읽히거나 빠질 수도 있어요 · 참고: <a href="https://learn.microsoft.com/en-us/sql/t-sql/queries/hints-transact-sql-table">테이블 힌트 NOLOCK</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: SQL Server는 언제 골라요?</h2>

<section class="slide">
<h3>에디션마다 쓰임과 용량 제한이 달라요</h3>
<svg class="dg" viewBox="0 0 400 298" role="img" aria-label="에디션 세 묶음. Developer는 무료이고 개발과 시험용이라 운영에는 못 쓴다. Express는 무료이고 운영에도 쓰지만 DB 하나가 50GB까지다. Standard와 Enterprise는 유료이고 DB, CPU, 메모리 제한이 더 크다">
<rect class="line" x="6" y="6" width="388" height="88" rx="12"/>
<text class="big" x="104" y="46">Developer</text><text class="small" x="104" y="74">무료</text>
<text class="chip" x="292" y="46">개발·시험용</text><text class="small" x="292" y="74">운영에는 못 써요</text>
<rect class="line" x="6" y="104" width="388" height="88" rx="12"/>
<text class="big" x="104" y="144">Express</text><text class="small" x="104" y="172">무료</text>
<text class="chip" x="292" y="144">운영에도 써요</text><text class="small" x="292" y="172">DB 하나 50GB까지</text>
<rect class="line" x="6" y="202" width="388" height="88" rx="12"/>
<text class="big" x="104" y="230">Standard</text><text class="big" x="104" y="254">Enterprise</text><text class="small" x="104" y="278">유료</text>
<text class="chip" x="292" y="242">더 큰 운영</text><text class="small" x="292" y="270">DB·CPU·메모리 더 크게</text>
<path class="rule" d="M12,99 L388,99"/><path class="rule" d="M12,197 L388,197"/>
</svg>
<ol class="steps">
<li>에디션은 용도와 기능에 따라 나눈 제품 종류예요</li>
<li>Express는 쓸 수 있는 CPU·메모리도 제한돼요</li>
<li>Express에는 예약 일꾼(Agent)이 없어요</li>
</ol>
<p class="more">SQL Server 2025 기준(2026-12-14 확인) · Express는 CPU가 1소켓이나 4코어 중 적은 쪽, 데이터 캐시(버퍼 풀)가 1,410MB까지예요 · 참고: <a href="https://learn.microsoft.com/en-us/sql/sql-server/editions-and-components-of-sql-server-2025">에디션별 기능</a> · <a href="https://www.microsoft.com/en-us/sql-server/sql-server-downloads">무료 에디션 내려받기</a> · <a href="https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/bade/documents/products-and-services/en-us/cloud/SQL-Server-2025-Pricing.pdf">가격 안내</a></p>
</section>

<section class="slide">
<h3>이럴 때 골라요, 이럴 땐 다른 장부예요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="왼쪽 SQL Server를 고를 때는 팀이 이미 쓸 때와 돌보는 도구까지 원할 때다. 오른쪽 다른 장부를 볼 때는 사용료 없이 운영하려면 PostgreSQL, 앱 하나 속 저장은 SQLite, 잠깐 꺼내 둘 값은 Redis다">
<rect class="line" x="6" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="101" y="36">SQL Server</text>
<rect class="kafka" x="18" y="66" width="166" height="70" rx="8"/><text class="chip" x="101" y="106">팀이 이미 써요</text>
<rect class="kafka" x="18" y="150" width="166" height="70" rx="8"/><text class="chip" x="101" y="190">돌보는 도구도 원해요</text>
<rect class="line" x="204" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="299" y="36">다른 장부</text>
<rect class="box" x="216" y="56" width="166" height="50" rx="8"/><text class="chip" x="299" y="77">사용료 없이 운영</text><text class="small" x="299" y="98">PostgreSQL</text>
<rect class="box" x="216" y="118" width="166" height="50" rx="8"/><text class="chip" x="299" y="139">앱 하나 속 저장</text><text class="small" x="299" y="160">SQLite</text>
<rect class="box" x="216" y="180" width="166" height="50" rx="8"/><text class="chip" x="299" y="201">잠깐 꺼내 둘 값</text><text class="small" x="299" y="222">이름표 장부 Redis</text>
<path class="rule" d="M200,12 L200,242"/>
</svg>
<ol class="steps">
<li>Express 제한을 넘으면 유료 라이선스를 사요</li>
</ol>
<p class="more">PostgreSQL은 <a href="{{ '/2026/12/13/postgresql/' | relative_url }}">2편</a>에서 봐요 · 참고: <a href="https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/bade/documents/products-and-services/en-us/cloud/SQL-Server-2025-Pricing.pdf">SQL Server 2025 가격 안내</a></p>
</section>

<section class="slide">
<h3>메모리 상한은 직접 정해 둬요</h3>
<svg class="dg" viewBox="0 0 400 284" role="img" aria-label="16GB 컴퓨터의 메모리를 위아래로 비교한다. 상한이 없으면 SQL Server가 많이 가져가 다른 앱이 밀릴 수 있다. 아래는 다른 앱이 4GB를 쓰는 때라 안 쓰는 몫이 12GB이고, 그 75%인 9GB를 상한으로 정해 3GB가 남는다. 크기는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="132" rx="12"/>
<text class="label center" x="200" y="30">상한 없음 (16GB 컴퓨터)</text>
<rect class="kafka" x="20" y="46" width="290" height="44" rx="6"/><text class="chip" x="165" y="73">SQL Server</text>
<rect class="bad" x="314" y="46" width="68" height="44" rx="6"/><text class="chip" x="348" y="73">다른 앱</text>
<text class="alert" x="270" y="118">다른 앱이 밀릴 수 있어요</text>
<rect class="line" x="6" y="148" width="388" height="130" rx="12"/>
<text class="label center" x="200" y="172">상한 9GB (16GB 컴퓨터)</text>
<rect class="kafka" x="20" y="188" width="203" height="44" rx="6"/><text class="chip" x="121" y="215">SQL Server 9GB</text>
<rect class="line dash" x="227" y="188" width="63" height="44" rx="6"/><text class="chip" x="258" y="215">남김 3GB</text>
<rect class="box" x="294" y="188" width="88" height="44" rx="6"/><text class="chip" x="338" y="215">다른 앱 4GB</text>
<path class="line" d="M20,238 L20,246 L290,246 L290,238"/>
<text class="small" x="155" y="266">안 쓰는 12GB의 75%가 9GB</text>
<path class="rule" d="M12,143 L388,143"/>
</svg>
<ol class="steps">
<li>SQL Server는 읽은 장부를 메모리에 모아 둬요</li>
<li>서버 담당자가 설치할 때 상한을 정해요 (예시)</li>
<li>다른 프로그램 몫을 뺀 메모리의 75%가 권장값이에요</li>
</ol>
<p class="more">설정 이름은 max server memory이고 기본값 2,147,483,647MB는 사실상 무제한이고 상한은 운영 중에도 바꿀 수 있어요 · 참고: <a href="https://learn.microsoft.com/en-us/sql/database-engine/configure-windows/server-memory-server-configuration-options">서버 메모리 설정</a> · <a href="https://learn.microsoft.com/en-us/sql/relational-databases/memory-management-architecture-guide">메모리 구조</a></p>
</section>

<section class="slide">
<h3>로그를 백업하면 파일 안의 공간을 다시 쓸 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 430" role="img" aria-label="전체 복구 방식 DB의 로그 파일을 위아래로 비교한다. 위의 로그 백업 안 함은 월, 화, 수 기록이 쌓여 파일이 계속 커진다. 아래 로그 백업 함은 1 로그 파일이 월과 화 기록으로 가득 차고 2 Agent가 월과 화 기록을 별도의 백업 파일에 복사하고 3 비워진 자리에 수 기록을 다시 써서 로그 파일 크기가 그대로다. 크기는 설명용 예시다">
<defs><marker id="ms7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="146" rx="12"/>
<text class="label center" x="200" y="28">로그 백업 안 함</text>
<text class="small" x="34" y="62">월</text><rect class="bad" x="58" y="44" width="72" height="26" rx="4"/><text class="chip" x="94" y="62">월 기록</text>
<text class="small" x="34" y="96">화</text><rect class="bad" x="58" y="78" width="72" height="26" rx="4"/><text class="chip" x="94" y="96">월 기록</text><rect class="bad" x="134" y="78" width="72" height="26" rx="4"/><text class="chip" x="170" y="96">화 기록</text>
<text class="small" x="34" y="130">수</text><rect class="bad" x="58" y="112" width="72" height="26" rx="4"/><text class="chip" x="94" y="130">월 기록</text><rect class="bad" x="134" y="112" width="72" height="26" rx="4"/><text class="chip" x="170" y="130">화 기록</text><rect class="bad" x="210" y="112" width="72" height="26" rx="4"/><text class="chip" x="246" y="130">수 기록</text>
<text class="alert" x="338" y="130">계속 커져요</text>
<rect class="line" x="6" y="162" width="388" height="262" rx="12"/>
<text class="label center" x="200" y="186">로그 백업 함</text>
<text class="small" x="42" y="203">로그 파일</text>
<rect class="box" x="30" y="214" width="78" height="32" rx="4"/><text class="chip" x="69" y="235">월 기록</text><rect class="box" x="112" y="214" width="78" height="32" rx="4"/><text class="chip" x="151" y="235">화 기록</text><text class="chip" x="292" y="235">① 로그 파일이 가득 차요</text>
<path class="line" d="M110,250 L110,270" marker-end="url(#ms7)"/>
<circle class="new" cx="110" cy="300" r="24"/><use class="ic" href="#i-database-backup" x="95" y="285" width="30" height="30"/>
<text class="chip" x="192" y="268">② Agent가</text><text class="chip" x="192" y="284">로그를 복사해요</text>
<path class="line" d="M138,300 L246,300" marker-end="url(#ms7)"/>
<rect class="new" x="250" y="258" width="134" height="84" rx="10"/><text class="small" x="317" y="274">백업 파일</text>
<rect class="box" x="258" y="290" width="56" height="26" rx="4"/><text class="chip" x="286" y="308">월 기록</text><rect class="box" x="320" y="290" width="56" height="26" rx="4"/><text class="chip" x="348" y="308">화 기록</text>
<path class="line" d="M110,328 L110,352" marker-end="url(#ms7)"/>
<rect class="kafka" x="30" y="356" width="78" height="32" rx="4"/><text class="chip" x="69" y="377">수 기록</text><rect class="line dash" x="112" y="356" width="78" height="32" rx="4"/><text class="chip" x="151" y="377">빈자리</text><text class="chip" x="290" y="377">③ 빈자리에 수 기록을 써요</text>
<text class="small" x="200" y="406">로그 파일 크기는 그대로예요</text>
<path class="rule" d="M12,157 L388,157"/>
</svg>
<ol class="steps">
<li>전체 복구 모델은 백업 전까지 변경 기록을 보관해요</li>
<li>담당자가 Agent로 15분마다 로그를 백업해요 (예시)</li>
<li>백업 파일은 다른 디스크에 두고 오래된 건 지워요</li>
</ol>
<p class="more">Standard·Enterprise는 전체 복구가 기본이에요 · Express는 단순 복구가 기본이고 Agent가 없어 백업 예약에는 Windows 작업 스케줄러를 써요 · 참고: <a href="https://learn.microsoft.com/en-us/sql/relational-databases/backup-restore/recovery-models-sql-server">복구 모델</a> · <a href="https://learn.microsoft.com/en-us/sql/relational-databases/logs/the-transaction-log-sql-server">트랜잭션 로그</a> · <a href="https://learn.microsoft.com/en-us/troubleshoot/sql/database-engine/backup-restore/schedule-automate-backup-database">Express 백업 예약</a></p>
</section>
</div>

</div>
