---
layout: post
title: "PostgreSQL은 어떤 DB일까? 가게 장부로 이해하는 MVCC·jsonb·확장"
description: "PostgreSQL(포스트그레SQL)이란 무엇이고 어떤 특징이 있을까요? 연결마다 붙는 프로세스, 읽기를 막지 않는 MVCC, VACUUM, jsonb, 확장, 커넥션 풀을 그림으로 이해해요."
date: 2026-12-13 21:00:00 +0900
series: db-types
episode: 2
summary: "PostgreSQL(포스트그레SQL)은 오픈소스 관계형 DB예요. 값을 고칠 때 이전 값도 남겨서 다른 점원이 계속 읽을 수 있어요. jsonb 칸에는 상품별 특징을 담고 확장 기능을 설치하면 위치나 뜻으로 검색할 수 있어요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-server" viewBox="0 0 24 24"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-map-pin" viewBox="0 0 24 24"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></symbol>
<symbol id="i-calendar-days" viewBox="0 0 24 24"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></symbol>
<symbol id="i-lock-keyhole" viewBox="0 0 24 24"><circle cx="12" cy="16" r="1"/><rect x="3" y="10" width="18" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/></symbol>
<symbol id="i-brush-cleaning" viewBox="0 0 24 24"><path d="m16 22-1-4"/><path d="M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1"/><path d="M19 14H5l-1.973 6.767A1 1 0 0 0 4 22h16a1 1 0 0 0 .973-1.233z"/><path d="m8 22 1-4"/></symbol>
<symbol id="i-cable" viewBox="0 0 24 24"><path d="M17 19a1 1 0 0 1-1-1v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1z"/><path d="M17 21v-2"/><path d="M19 14V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V10"/><path d="M21 21v-2"/><path d="M3 5V3"/><path d="M4 10a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2z"/><path d="M7 5V3"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 장부를 함께 쓰고 상품별 특징을 적으려면?</h2>

<section class="slide">
<h3>장부를 통째로 잠그면 다들 기다려요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="1 점원 1이 가격을 고치는 동안 장부 전체를 잠근다. 2 점원 2가 장부를 읽으려다 기다린다. 3 점원 3도 장부를 읽으려다 기다린다">
<defs><marker id="pg1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="278" rx="12"/>
<circle class="box" cx="58" cy="50" r="24"/><use class="ic" href="#i-server" x="42" y="34" width="32" height="32"/><text class="big" x="58" y="94">점원 1</text>
<circle class="box" cx="58" cy="140" r="24"/><use class="ic" href="#i-server" x="42" y="124" width="32" height="32"/><text class="big" x="58" y="184">점원 2</text>
<circle class="box" cx="58" cy="230" r="24"/><use class="ic" href="#i-server" x="42" y="214" width="32" height="32"/><text class="big" x="58" y="274">점원 3</text>
<circle class="new" cx="328" cy="138" r="40"/><use class="ic" href="#i-book-open" x="304" y="114" width="48" height="48"/>
<circle class="bad" cx="364" cy="102" r="17"/><use class="ic" href="#i-lock-keyhole" x="353" y="91" width="22" height="22"/>
<text class="big" x="328" y="202">장부</text><text class="alert" x="328" y="224">전체 잠김</text>
<path class="line" d="M88,52 L284,120" marker-end="url(#pg1)"/><text class="chip" x="222" y="62">① 가격 고치는 중</text>
<path class="line dash" d="M88,140 L214,140"/><text class="alert" x="224" y="140">✕</text><text class="chip" x="156" y="124">② 점원 2가 기다려요</text>
<path class="line dash" d="M88,226 L214,182"/><text class="alert" x="224" y="178">✕</text><text class="chip" x="192" y="226">③ 점원 3이 기다려요</text>
</svg>
<ol class="steps">
<li>점원 한 명이 값을 고치려고 장부 전체를 잠가요</li>
<li>읽기만 할 점원도 기다려야 해요</li>
</ol>
</section>

<section class="slide">
<h3>상품 칸을 모두 만들면 빈칸이 늘어요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="상품 표에 색, 크기, 용량 칸을 모두 만들었다. 우산은 색만, 장화는 크기만, 컵은 용량만 적고 나머지는 빈칸이다. 값은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<text class="small" x="56" y="32">상품</text><text class="small" x="148" y="32">색</text><text class="small" x="240" y="32">크기</text><text class="small" x="334" y="32">용량</text>
<rect class="box" x="18" y="46" width="76" height="40" rx="6"/><text class="chip" x="56" y="71">우산</text>
<rect class="kafka" x="102" y="46" width="90" height="40" rx="6"/><text class="chip" x="147" y="71">파랑</text>
<rect class="line dash" x="200" y="46" width="84" height="40" rx="6"/><text class="small" x="242" y="71">빈칸</text>
<rect class="line dash" x="292" y="46" width="90" height="40" rx="6"/><text class="small" x="337" y="71">빈칸</text>
<rect class="box" x="18" y="96" width="76" height="40" rx="6"/><text class="chip" x="56" y="121">장화</text>
<rect class="line dash" x="102" y="96" width="90" height="40" rx="6"/><text class="small" x="147" y="121">빈칸</text>
<rect class="kafka" x="200" y="96" width="84" height="40" rx="6"/><text class="chip" x="242" y="121">250</text>
<rect class="line dash" x="292" y="96" width="90" height="40" rx="6"/><text class="small" x="337" y="121">빈칸</text>
<rect class="box" x="18" y="146" width="76" height="40" rx="6"/><text class="chip" x="56" y="171">컵</text>
<rect class="line dash" x="102" y="146" width="90" height="40" rx="6"/><text class="small" x="147" y="171">빈칸</text>
<rect class="line dash" x="200" y="146" width="84" height="40" rx="6"/><text class="small" x="242" y="171">빈칸</text>
<rect class="kafka" x="292" y="146" width="90" height="40" rx="6"/><text class="chip" x="337" y="171">300ml</text>
</svg>
<ol class="steps">
<li>상품마다 적을 것이 달라요 (예시)</li>
<li>새 상품에 다른 특징이 있으면 칸을 더 만들어야 해요</li>
</ol>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>1986년 미국 버클리 대학교에서 마이클 스톤브레이커(Michael Stonebraker) 교수의 POSTGRES 프로젝트로 구현을 시작했어요. PostgreSQL은 그 코드를 이어받은 오픈소스예요.</p>
<p>한동안 Postgres95라는 이름을 쓰다가 1996년에 SQL을 지원한다는 뜻을 담아 PostgreSQL로 바꿨어요. 줄여서 Postgres(포스트그레스)라고도 불러요.</p>
<p>참고: <a href="https://www.postgresql.org/docs/current/history.html">PostgreSQL의 역사</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정체: 표 장부를 맡는 장부지기예요</h2>

<section class="slide">
<h3>PostgreSQL은 표 장부의 장부지기예요</h3>
<svg class="dg" viewBox="0 0 400 184" role="img" aria-label="점원인 앱이 장부지기 PostgreSQL에게 SQL로 부탁하고, 장부지기가 장부를 읽고 쓴다">
<defs><marker id="pg2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="172" rx="12"/>
<circle class="box" cx="54" cy="72" r="28"/><use class="ic" href="#i-server" x="36" y="54" width="36" height="36"/><text class="big" x="54" y="128">점원(앱)</text>
<circle class="kafka" cx="200" cy="72" r="42"/><use class="ic" href="#i-user-round" x="175" y="47" width="50" height="50"/><text class="big" x="200" y="136">장부지기</text>
<image href="{{ '/assets/cursors/postgresql.svg' | relative_url }}" x="136" y="146" width="22" height="22" preserveAspectRatio="xMidYMid meet"/><text class="small" x="208" y="158">PostgreSQL</text>
<circle class="new" cx="346" cy="72" r="28"/><use class="ic" href="#i-book-open" x="328" y="54" width="36" height="36"/><text class="big" x="346" y="128">장부</text>
<path class="line" d="M88,72 L152,72" marker-start="url(#pg2)" marker-end="url(#pg2)"/><text class="chip" x="120" y="58">SQL</text>
<path class="line" d="M248,72 L312,72" marker-start="url(#pg2)" marker-end="url(#pg2)"/><text class="chip" x="280" y="58">읽고 써요</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M88,72 L152,72"/></circle>
</svg>
<ol class="steps">
<li>표 장부(관계형 DB)를 다루는 DBMS예요</li>
<li>점원은 SQL이라는 말로 부탁해요</li>
<li>누구나 무료로 쓰는 오픈소스예요</li>
</ol>
<p class="more">1편의 '표 장부 PostgreSQL'이 이 장부지기예요 · 장부지기가 왜 필요한지는 <a href="{{ '/2026/12/08/why-database/' | relative_url }}">데이터베이스 1편</a>에서 봐요 · 참고: <a href="https://www.postgresql.org/docs/current/intro-whatis.html">PostgreSQL이란</a> · <a href="https://www.postgresql.org/about/licence/">라이선스</a></p>
</section>

<section class="slide">
<h3>연결마다 담당 일꾼이 하나씩 붙어요</h3>
<svg class="dg" viewBox="0 0 400 310" role="img" aria-label="점원인 앱 하나가 장부지기 PostgreSQL에 연결 1, 2, 3을 맺는다. 각 연결은 일꾼 1, 2, 3이 하나씩 맡고 세 일꾼이 같은 장부를 읽고 쓴다">
<defs><marker id="pg3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="298" rx="12"/>
<rect class="line dash" x="162" y="16" width="222" height="280" rx="10"/><text class="chip" x="274" y="36">장부지기 PostgreSQL</text>
<circle class="box" cx="46" cy="160" r="26"/><use class="ic" href="#i-server" x="31" y="145" width="30" height="30"/><text class="chip" x="46" y="204">점원(앱)</text>
<circle class="kafka" cx="208" cy="72" r="22"/><use class="ic" href="#i-user-round" x="193" y="57" width="30" height="30"/><text class="chip" x="208" y="112">일꾼 1</text>
<circle class="kafka" cx="208" cy="160" r="22"/><use class="ic" href="#i-user-round" x="193" y="145" width="30" height="30"/><text class="chip" x="208" y="200">일꾼 2</text>
<circle class="kafka" cx="208" cy="248" r="22"/><use class="ic" href="#i-user-round" x="193" y="233" width="30" height="30"/><text class="chip" x="208" y="288">일꾼 3</text>
<circle class="new" cx="342" cy="160" r="28"/><use class="ic" href="#i-book-open" x="324" y="142" width="36" height="36"/><text class="big" x="342" y="214">장부</text>
<path class="line" d="M64,140 L182,76" marker-end="url(#pg3)"/><text class="chip" x="106" y="92">연결 1</text>
<path class="line" d="M76,160 L182,160" marker-end="url(#pg3)"/><text class="chip" x="128" y="148">연결 2</text>
<path class="line" d="M64,180 L182,244" marker-end="url(#pg3)"/><text class="chip" x="106" y="232">연결 3</text>
<path class="line" d="M232,80 L314,144" marker-end="url(#pg3)"/><path class="line" d="M232,160 L310,160" marker-end="url(#pg3)"/><path class="line" d="M232,240 L314,176" marker-end="url(#pg3)"/><text class="chip" x="292" y="96">읽고 써요</text>
</svg>
<ol class="steps">
<li>연결은 앱과 장부지기를 잇는 통로예요</li>
<li>앱이 연결할 때마다 일꾼(프로세스)이 하나 생겨요</li>
<li>일꾼이 많을수록 메모리를 더 써요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/connect-estab.html">PostgreSQL: 연결이 만들어지는 과정</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">여러 버전: 고치는 중에도 읽어요</h2>

<section class="slide">
<h3>고친 값은 새 줄로 적고 옛 줄을 둬요</h3>
<svg class="dg" viewBox="0 0 400 322" role="img" aria-label="위아래 비교. 고치기 전에는 점원과 장부지기가 이어져 있고 장부에 우산 9,000원 줄 하나가 있다. 고친 뒤에는 점원이 8,000원으로 고쳐 달라고 하고 장부지기가 새 줄 우산 8,000원을 적는다. 옛 줄 우산 9,000원은 남는다. 가격은 설명용 예시다">
<defs><marker id="pg4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="118" rx="12"/>
<text class="label center" x="200" y="28">고치기 전</text>
<circle class="box" cx="44" cy="68" r="22"/><use class="ic" href="#i-server" x="29" y="53" width="30" height="30"/><text class="chip" x="44" y="108">점원</text>
<circle class="kafka" cx="140" cy="68" r="22"/><use class="ic" href="#i-user-round" x="125" y="53" width="30" height="30"/><text class="chip" x="140" y="108">장부지기</text>
<path class="line" d="M68,68 L116,68"/><path class="line" d="M164,68 L216,68"/>
<rect class="box" x="220" y="50" width="116" height="36" rx="6"/><text class="chip" x="278" y="73">우산 9,000</text>
<rect class="line" x="6" y="136" width="388" height="180" rx="12"/>
<text class="label center" x="200" y="158">고친 뒤</text>
<rect class="box" x="220" y="172" width="116" height="36" rx="6"/><text class="chip" x="278" y="195">우산 9,000</text><text class="small" x="364" y="195">옛 줄</text>
<rect class="new" x="220" y="236" width="116" height="36" rx="6"/><text class="chip" x="278" y="259">우산 8,000</text><text class="small" x="364" y="259">새 줄</text>
<circle class="box" cx="40" cy="254" r="22"/><use class="ic" href="#i-server" x="25" y="239" width="30" height="30"/><text class="chip" x="40" y="294">점원</text>
<circle class="kafka" cx="144" cy="254" r="22"/><use class="ic" href="#i-user-round" x="129" y="239" width="30" height="30"/><text class="chip" x="144" y="294">장부지기</text>
<path class="line" d="M64,254 L118,254" marker-end="url(#pg4)"/><text class="chip" x="92" y="222">8,000으로</text>
<path class="line" d="M168,254 L214,254" marker-end="url(#pg4)"/><text class="chip" x="190" y="240">적어요</text>
<path class="rule" d="M12,130 L388,130"/>
</svg>
<ol class="steps">
<li>장부지기는 옛 줄에 바로 덮어쓰지 않아요</li>
<li>그동안 다른 점원은 옛 줄을 읽어요 (예시)</li>
<li>이 방식이 여러 버전 관리(MVCC)예요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/mvcc-intro.html">PostgreSQL: MVCC 소개</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>확정 전에는 다른 점원이 옛 값을 읽어요</h3>
<svg class="dg" viewBox="0 0 400 358" role="img" aria-label="1 점원 1이 우산을 8,000원으로 고치고 아직 확정하지 않아, 장부지기에게 옛 줄 9,000원과 새 줄 8,000원이 함께 있다. 2 점원 2가 우산 가격을 묻고 3 장부지기는 옛 줄의 9,000원을 답한다. 4 점원 1이 확정한다. 5 점원 2가 다시 묻고 6 장부지기는 8,000원을 답한다. 가격은 설명용 예시다">
<defs><marker id="pg5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="346" rx="12"/>
<circle class="box" cx="56" cy="40" r="22"/><use class="ic" href="#i-server" x="41" y="25" width="30" height="30"/><text class="chip" x="56" y="80">점원 1</text>
<circle class="kafka" cx="200" cy="40" r="22"/><use class="ic" href="#i-user-round" x="185" y="25" width="30" height="30"/><text class="chip" x="200" y="80">장부지기</text>
<circle class="box" cx="344" cy="40" r="22"/><use class="ic" href="#i-server" x="329" y="25" width="30" height="30"/><text class="chip" x="344" y="80">점원 2</text>
<path class="line dash" d="M56,92 L56,338"/><path class="line dash" d="M200,92 L200,338"/><path class="line dash" d="M344,92 L344,338"/>
<path class="line" d="M60,118 L194,118" marker-end="url(#pg5)"/><text class="chip" x="128" y="106">① 8,000으로</text>
<rect class="box" x="108" y="130" width="86" height="28" rx="6"/><text class="chip" x="151" y="149">옛 9,000</text>
<rect class="new" x="206" y="130" width="86" height="28" rx="6"/><text class="chip" x="249" y="149">새 8,000</text>
<path class="line" d="M340,188 L206,188" marker-end="url(#pg5)"/><text class="chip" x="272" y="176">② 우산 얼마?</text>
<path class="line" d="M204,222 L338,222" marker-end="url(#pg5)"/><text class="chip" x="272" y="210">③ 9,000원</text>
<path class="line" d="M60,256 L194,256" marker-end="url(#pg5)"/><text class="chip" x="128" y="244">④ 확정할게</text>
<path class="line" d="M340,292 L206,292" marker-end="url(#pg5)"/><text class="chip" x="272" y="280">⑤ 우산 얼마?</text>
<path class="line" d="M204,326 L338,326" marker-end="url(#pg5)"/><text class="chip" x="272" y="314">⑥ 8,000원</text>
</svg>
<ol class="steps">
<li>읽기만 하는 점원 2는 안 기다려요 (예시)</li>
<li>확정(COMMIT) 전의 새 값은 안 보여요</li>
<li>점원 2가 확정 뒤에 다시 조회하면 새 값이 보여요</li>
</ol>
<p class="more">기본 격리 수준(Read Committed) 기준이고 다른 수준은 <a href="{{ '/2026/12/13/isolation-lock/' | relative_url }}">데이터베이스 6편</a>에서 봐요 · 참고: <a href="https://www.postgresql.org/docs/current/transaction-iso.html">PostgreSQL: 트랜잭션 격리</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 그럼 이제 아무도 안 기다리나요?</summary>
<p>A. 읽기만 하면 고치는 쪽을 안 기다려요. 같은 줄을 두 점원이 함께 고치면 뒤 점원은 앞 점원이 확정하거나 취소할 때까지 기다려요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>더는 읽을 사람이 없는 옛 줄은 치워요</h3>
<svg class="dg" viewBox="0 0 400 268" role="img" aria-label="위아래 비교. 청소 전에는 아무도 더 안 읽는 옛 줄 우산 9,000원과 새 줄 우산 8,000원이 있다. autovacuum이 옛 줄을 치우면 그 자리가 빈자리가 되고 우산 8,000원은 남는다. 다음에 적는 줄이 빈자리를 쓴다. 가격은 설명용 예시다">
<defs><marker id="pg8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="110" rx="12"/>
<text class="label center" x="200" y="30">청소 전</text>
<rect class="bad" x="134" y="44" width="118" height="40" rx="6"/><text class="chip" x="193" y="69">우산 9,000</text><text class="small" x="193" y="104">옛 줄</text>
<rect class="box" x="262" y="44" width="120" height="40" rx="6"/><text class="chip" x="322" y="69">우산 8,000</text><text class="small" x="322" y="104">새 줄</text>
<rect class="line" x="6" y="128" width="388" height="134" rx="12"/>
<text class="label center" x="200" y="152">청소 뒤</text>
<circle class="new" cx="52" cy="196" r="22"/><use class="ic" href="#i-brush-cleaning" x="37" y="181" width="30" height="30"/><text class="chip" x="60" y="240">autovacuum</text>
<path class="line" d="M76,196 L128,196" marker-end="url(#pg8)"/><text class="chip" x="103" y="180">치워요</text>
<rect class="line dash" x="134" y="176" width="118" height="40" rx="6"/><text class="small" x="193" y="201">빈자리</text>
<rect class="box" x="262" y="176" width="120" height="40" rx="6"/><text class="chip" x="322" y="201">우산 8,000</text>
<text class="small" x="256" y="240">다음에 적는 줄이 빈자리를 써요</text>
<path class="rule" d="M12,122 L388,122"/>
</svg>
<ol class="steps">
<li>안 치우면 옛 줄이 쌓여 파일이 커져요</li>
<li>autovacuum이 청소(VACUUM)를 알아서 해요</li>
<li>파일은 안 줄어도 빈자리를 다시 써요</li>
</ol>
<p class="more">autovacuum은 기본으로 켜져 있어요 · 참고: <a href="https://www.postgresql.org/docs/current/routine-vacuuming.html">PostgreSQL: 정기 VACUUM</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">확장: 상품별 특징을 담고 위치나 뜻으로 찾아요</h2>

<section class="slide">
<h3>jsonb 칸에는 상품마다 다른 특징을 담아요</h3>
<svg class="dg" viewBox="0 0 400 226" role="img" aria-label="상품 표에 상품, 가격, 추가 정보 칸이 있다. 추가 정보 칸에 우산은 색 파랑, 장화는 크기 250, 컵은 용량 300ml를 담는다. 값은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="214" rx="12"/>
<text class="small" x="56" y="32">상품</text><text class="small" x="150" y="32">가격</text><text class="small" x="292" y="32">추가 정보 (jsonb)</text>
<rect class="box" x="18" y="46" width="76" height="40" rx="6"/><text class="chip" x="56" y="71">우산</text><rect class="box" x="102" y="46" width="96" height="40" rx="6"/><text class="chip" x="150" y="71">9,000</text><rect class="kafka" x="206" y="46" width="176" height="40" rx="6"/><text class="chip" x="294" y="71">{색: 파랑}</text>
<rect class="box" x="18" y="96" width="76" height="40" rx="6"/><text class="chip" x="56" y="121">장화</text><rect class="box" x="102" y="96" width="96" height="40" rx="6"/><text class="chip" x="150" y="121">15,000</text><rect class="kafka" x="206" y="96" width="176" height="40" rx="6"/><text class="chip" x="294" y="121">{크기: 250}</text>
<rect class="box" x="18" y="146" width="76" height="40" rx="6"/><text class="chip" x="56" y="171">컵</text><rect class="box" x="102" y="146" width="96" height="40" rx="6"/><text class="chip" x="150" y="171">4,000</text><rect class="kafka" x="206" y="146" width="176" height="40" rx="6"/><text class="chip" x="294" y="171">{용량: 300ml}</text>
<text class="small" x="200" y="208">빈칸을 만들지 않아요</text>
</svg>
<ol class="steps">
<li>jsonb 칸에는 이름과 값을 짝지은 JSON을 담아요</li>
<li>상품마다 다른 값을 여기에 담아요 (예시)</li>
<li>칸 안의 값으로도 찾을 수 있어요</li>
</ol>
<p class="more">많이 찾는다면 <a href="{{ '/2026/12/11/database-index/' | relative_url }}">찾아보기(인덱스)</a>를 만들어요 · 장마다 칸이 다른 문서 장부는 <a href="{{ '/2026/12/13/which-database/' | relative_url }}">1편</a>에서 봐요 · 참고: <a href="https://www.postgresql.org/docs/current/datatype-json.html">PostgreSQL: JSON 타입</a></p>
</section>

<section class="slide">
<h3>확장 기능을 더하면 위치나 뜻으로 찾아요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="장부지기 PostgreSQL에 확장 두 가지를 붙인다. PostGIS를 붙이면 집에서 가까운 가게를 찾고, pgvector를 붙이면 비를 막는 것이라는 말과 뜻이 비슷한 상품인 우산을 찾는다. 예는 설명용이다">
<defs><marker id="pg6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<circle class="kafka" cx="200" cy="52" r="30"/><use class="ic" href="#i-user-round" x="181" y="33" width="38" height="38"/><text class="big" x="200" y="108">장부지기</text>
<path class="line" d="M166,66 L102,128" marker-end="url(#pg6)"/><path class="line" d="M234,66 L298,128" marker-end="url(#pg6)"/><text class="chip" x="96" y="88">붙여요</text><text class="chip" x="304" y="88">붙여요</text>
<rect class="new" x="18" y="132" width="168" height="150" rx="10"/>
<circle class="box" cx="102" cy="168" r="22"/><use class="ic" href="#i-map-pin" x="87" y="153" width="30" height="30"/><text class="big" x="102" y="214">PostGIS</text><text class="chip" x="102" y="244">집 근처 가게</text><text class="small" x="102" y="266">위치로 찾기</text>
<rect class="new" x="214" y="132" width="168" height="150" rx="10"/>
<circle class="box" cx="298" cy="168" r="22"/><use class="ic" href="#i-search" x="283" y="153" width="30" height="30"/><text class="big" x="298" y="214">pgvector</text><text class="chip" x="298" y="244">'비 막는 것'→우산</text><text class="small" x="298" y="266">뜻으로 찾기</text>
</svg>
<ol class="steps">
<li>둘 다 따로 설치하는 기능 꾸러미(확장)예요</li>
<li>DB 컴퓨터에 설치한 뒤 켜야 써요</li>
<li>뜻을 나타내는 숫자는 앱이 만들어 넣어요</li>
</ol>
<p class="more">뜻으로 찾는 원리는 <a href="{{ '/2026/12/05/rag/' | relative_url }}">RAG 글</a>에서 봐요 · 참고: <a href="https://www.postgresql.org/docs/current/sql-createextension.html">CREATE EXTENSION</a> · <a href="https://postgis.net/documentation/getting_started/">PostGIS</a> · <a href="https://github.com/pgvector/pgvector">pgvector</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: PostgreSQL은 언제 골라요?</h2>

<section class="slide">
<h3>이럴 때 골라요, 이럴 땐 다른 장부예요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="왼쪽 PostgreSQL을 고를 때는 주문과 재고가 함께 맞아야 할 때, 표와 JSON이 섞일 때, 위치나 뜻으로도 찾을 때다. 오른쪽 다른 장부를 볼 때는 앱 하나 속 저장은 SQLite, 메모리 캐시는 Redis, 아주 큰 통계는 ClickHouse다">
<rect class="line" x="6" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="101" y="36">PostgreSQL</text>
<rect class="kafka" x="18" y="56" width="166" height="50" rx="8"/><text class="chip" x="101" y="86">주문·재고 맞추기</text>
<rect class="kafka" x="18" y="118" width="166" height="50" rx="8"/><text class="chip" x="101" y="148">표와 JSON 함께</text>
<rect class="kafka" x="18" y="180" width="166" height="50" rx="8"/><text class="chip" x="101" y="210">위치·뜻 찾기까지</text>
<rect class="line" x="204" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="299" y="36">다른 장부</text>
<rect class="box" x="216" y="56" width="166" height="50" rx="8"/><text class="chip" x="299" y="77">앱 하나 속 저장</text><text class="small" x="299" y="98">SQLite</text>
<rect class="box" x="216" y="118" width="166" height="50" rx="8"/><text class="chip" x="299" y="139">잠깐 꺼내 둘 값</text><text class="small" x="299" y="160">이름표 장부 Redis</text>
<rect class="box" x="216" y="180" width="166" height="50" rx="8"/><text class="chip" x="299" y="201">아주 큰 통계</text><text class="small" x="299" y="222">분석 장부 ClickHouse</text>
<path class="rule" d="M200,12 L200,242"/>
</svg>
<ol class="steps">
<li>웹 서비스의 첫 장부로 PostgreSQL을 쓸 만해요</li>
<li>처리하기 어려운 일이 생기면 그 일에 맞는 DB를 더해요</li>
</ol>
<p class="more">MySQL과의 차이는 다음 편에서 다룰 거예요 · 장부 종류 비교는 <a href="{{ '/2026/12/13/which-database/' | relative_url }}">1편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>연결은 몇 개만 만들어 돌려 써요</h3>
<svg class="dg" viewBox="0 0 400 278" role="img" aria-label="점원인 앱의 요청 1, 2, 3이 연결 모음인 커넥션 풀로 간다. 풀은 미리 만든 연결 1과 연결 2를 빌려줘 장부지기의 일꾼 1과 일꾼 2에게 보낸다. 요청 3은 연결이 빌 때까지 기다린다. 개수는 설명용 예시다">
<defs><marker id="pg7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="266" rx="12"/>
<rect class="line dash" x="300" y="18" width="88" height="210" rx="10"/><text class="chip" x="344" y="36">장부지기</text>
<circle class="box" cx="46" cy="124" r="32"/><use class="ic" href="#i-server" x="31" y="109" width="30" height="30"/><text class="chip" x="46" y="174">점원(앱)</text>
<path class="line" d="M68,94 L166,94" marker-end="url(#pg7)"/><text class="chip" x="118" y="82">요청 1</text>
<path class="line" d="M80,126 L154,126" marker-end="url(#pg7)"/><text class="chip" x="118" y="114">요청 2</text>
<path class="line" d="M68,158 L166,158" marker-end="url(#pg7)"/><text class="chip" x="118" y="146">요청 3</text>
<circle class="new" cx="192" cy="124" r="34"/><use class="ic" href="#i-cable" x="172" y="104" width="40" height="40"/>
<text class="big" x="192" y="188">연결 모음</text><text class="small" x="192" y="210">커넥션 풀</text>
<circle class="kafka" cx="346" cy="74" r="24"/><use class="ic" href="#i-user-round" x="331" y="59" width="30" height="30"/><text class="chip" x="346" y="116">일꾼 1</text>
<circle class="kafka" cx="346" cy="176" r="24"/><use class="ic" href="#i-user-round" x="331" y="161" width="30" height="30"/><text class="chip" x="346" y="218">일꾼 2</text>
<path class="line" d="M224,108 L316,80" marker-end="url(#pg7)"/><text class="chip" x="258" y="82">연결 1</text>
<path class="line" d="M224,140 L316,170" marker-end="url(#pg7)"/><text class="chip" x="258" y="180">연결 2</text>
<text class="small" x="200" y="254">요청 3은 연결이 빌 때까지 기다려요</text>
</svg>
<ol class="steps">
<li>일꾼이 메모리를 써서 연결에 상한이 있어요</li>
<li>상한(보통 100개)을 넘으면 연결이 거절돼요</li>
<li>풀은 다 쓴 연결을 다음 요청에 빌려줘요</li>
</ol>
<p class="more">풀은 앱 라이브러리에 있거나 따로 켜는 도구예요 · 참고: <a href="https://www.postgresql.org/docs/current/runtime-config-connection.html#GUC-MAX-CONNECTIONS">max_connections</a> · <a href="https://wiki.postgresql.org/wiki/Number_Of_Database_Connections">PostgreSQL 위키: 연결 수와 풀</a></p>
</section>

<section class="slide">
<h3>쓸 때는 두 가지를 챙겨요</h3>
<svg class="dg" viewBox="0 0 400 210" role="img" aria-label="챙길 점 두 가지. 왼쪽은 트랜잭션을 오래 열어 두면 옛 줄이 쌓인다. 오른쪽은 18, 19 같은 큰 버전 하나를 첫 출시 후 5년 동안 지원한다">
<rect class="line" x="6" y="6" width="190" height="198" rx="12"/>
<circle class="bad" cx="101" cy="62" r="32"/><use class="ic" href="#i-clock" x="81" y="42" width="40" height="40"/>
<text class="big" x="101" y="126">오래 연 트랜잭션</text><text class="chip" x="101" y="156">옛 줄이 쌓여요</text>
<rect class="line" x="204" y="6" width="190" height="198" rx="12"/>
<circle class="box" cx="299" cy="62" r="32"/><use class="ic" href="#i-calendar-days" x="279" y="42" width="40" height="40"/>
<text class="big" x="299" y="126">큰 버전</text><text class="chip" x="299" y="156">출시 후 5년 지원</text><text class="small" x="299" y="184">PostgreSQL 18, 19</text>
<path class="rule" d="M200,12 L200,202"/>
</svg>
<ol class="steps">
<li>트랜잭션은 확정이나 취소로 바로 끝내요</li>
<li>열어 두면 옛 줄을 못 치울 수 있어요</li>
<li>지원이 끝나기 전에 새 버전으로 올려요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/runtime-config-client.html#GUC-IDLE-IN-TRANSACTION-SESSION-TIMEOUT">열어 둔 트랜잭션과 VACUUM</a> · <a href="https://www.postgresql.org/support/versioning/">버전 지원 정책</a></p>
</section>
</div>

</div>
