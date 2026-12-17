---
layout: post
title: "데이터베이스 인덱스는 왜 빠를까? 가게 장부로 이해하는 B-tree"
description: "데이터베이스 인덱스란 무엇이고 왜 빠를까? B-tree로 찾는 원리, 복합 인덱스의 칸 순서, LIKE 검색, 인덱스의 장단점과 언제 만드는지 그림으로 설명합니다."
date: 2026-12-11 00:25:00 +0900
series: database
episode: 3
summary: "데이터베이스 인덱스(색인)는 장부 뒤의 찾아보기예요. 값 순서로 위치를 적어 두면 장부지기(DBMS)가 전부 읽지 않고 필요한 줄을 찾아가요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-key-round" viewBox="0 0 24 24"><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-terminal" viewBox="0 0 24 24"><path d="M12 19h8"/><path d="m4 17 6-6-6-6"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 몇 줄 때문에 전부 읽어요</h2>

<section class="slide">
<h3>찾아보기가 없으면 처음부터 다 읽어요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="점원인 서버 앱이 장부지기에게 3번 손님의 주문을 찾아 달라고 한다. 장부지기는 주문 표의 첫째 줄부터 여섯째 줄까지 모두 읽는다. 줄마다 손님 번호는 1, 1, 2, 3, 2, 1이고 3번 손님 주문은 넷째 줄 하나다. 번호는 설명용 예시다">
<defs><marker id="ix1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<circle class="box" cx="52" cy="70" r="26"/><use class="ic" href="#i-server" x="35" y="53" width="34" height="34"/><text class="big" x="52" y="118">점원</text>
<path class="line" d="M52,128 L52,166" marker-end="url(#ix1)"/><text class="chip" x="110" y="146">3번 손님</text><text class="chip" x="110" y="162">주문 찾아 줘</text>
<circle class="kafka" cx="52" cy="200" r="26"/><use class="ic" href="#i-user-round" x="35" y="183" width="34" height="34"/><text class="big" x="52" y="248">장부지기</text>
<path class="line" d="M82,200 L176,200" marker-end="url(#ix1)"/><text class="chip" x="128" y="222">6줄 읽기</text>
<text class="label center" x="270" y="32">주문 표</text>
<text class="small" x="214" y="52">위치</text><text class="small" x="298" y="52">손님 번호</text><text class="small" x="362" y="52">읽기</text>
<rect class="box" x="180" y="60" width="160" height="30" rx="6"/><rect class="box" x="180" y="96" width="160" height="30" rx="6"/><rect class="box" x="180" y="132" width="160" height="30" rx="6"/><rect class="new" x="180" y="168" width="160" height="30" rx="6"/><rect class="box" x="180" y="204" width="160" height="30" rx="6"/><rect class="box" x="180" y="240" width="160" height="30" rx="6"/>
<text class="chip" x="214" y="80">첫째 줄</text><text class="chip" x="298" y="80">1</text><text class="chip" x="214" y="116">둘째 줄</text><text class="chip" x="298" y="116">1</text><text class="chip" x="214" y="152">셋째 줄</text><text class="chip" x="298" y="152">2</text><text class="chip" x="214" y="188">넷째 줄</text><text class="chip" x="298" y="188">3</text><text class="chip" x="214" y="224">다섯째 줄</text><text class="chip" x="298" y="224">2</text><text class="chip" x="214" y="260">여섯째 줄</text><text class="chip" x="298" y="260">1</text>
<text class="small" x="362" y="80">읽음</text><text class="small" x="362" y="116">읽음</text><text class="small" x="362" y="152">읽음</text><text class="small" x="362" y="188">찾음</text><text class="small" x="362" y="224">읽음</text><text class="small" x="362" y="260">읽음</text>
</svg>
<ol class="steps">
<li>장부지기(DBMS)가 점원(서버 앱) 대신 찾아요</li>
<li>3번 손님의 주문이 더 있을 수 있어 끝까지 읽어요 (예시)</li>
</ol>
<p class="more">점원·장부지기·주문 표는 <a href="{{ '/2026/12/10/table-key-join/' | relative_url }}">2편 테이블과 키</a>에서 이어져요</p>
</section>

<section class="slide">
<h3>주문이 늘면 읽을 줄도 따라 늘어요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="위에는 주문이 100줄인 표에서 1줄을 찾으려고 100줄을 읽는 짧은 막대가 있다. 아래에는 주문이 100만 줄인 표에서 똑같이 1줄을 찾으려고 100만 줄을 읽는 긴 막대가 있다. 줄 수는 설명용 예시이고 막대 길이는 실제 비율이 아니다">
<rect class="line" x="6" y="6" width="388" height="100" rx="12"/>
<text class="label center" x="200" y="30">주문 100줄일 때</text>
<rect class="bad" x="24" y="46" width="56" height="26" rx="6"/>
<text class="chip" x="200" y="94">1줄 찾으려고 100줄 읽기</text>
<rect class="line" x="6" y="114" width="388" height="100" rx="12"/>
<text class="label center" x="200" y="138">주문 100만 줄일 때</text>
<rect class="bad" x="24" y="154" width="352" height="26" rx="6"/>
<text class="chip" x="200" y="202">1줄 찾으려고 100만 줄 읽기</text>
<path class="rule" d="M12,110 L388,110"/></svg>
<ol class="steps">
<li>찾을 주문은 한 건인데 읽어야 할 줄은 늘어요</li>
<li>주문 내역을 열 때마다 또 다 읽어요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/indexes-intro.html">PostgreSQL: 인덱스 소개</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">찾아보기: 값 순서로 위치를 적어요</h2>

<section class="slide">
<h3>인덱스는 장부 뒤의 찾아보기예요</h3>
<svg class="dg" viewBox="0 0 400 276" role="img" aria-label="왼쪽 찾아보기인 인덱스에는 손님 번호가 1, 1, 1, 2, 2, 3 순서로 정리되어 있고 번호마다 주문 표의 위치인 첫째, 둘째, 여섯째, 셋째, 다섯째, 넷째 줄이 적혀 있다. 오른쪽 주문 표는 적은 순서 그대로 손님 번호 1, 1, 2, 3, 2, 1이다. 찾아보기의 3번에서 주문 표 넷째 줄로 화살표가 간다. 번호는 설명용 예시다">
<defs><marker id="ix2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="264" rx="12"/>
<text class="label center" x="86" y="32">찾아보기(인덱스)</text><text class="label center" x="316" y="32">주문 표</text>
<text class="small" x="52" y="56">손님 번호</text><text class="small" x="124" y="56">위치</text>
<text class="small" x="282" y="56">위치</text><text class="small" x="352" y="56">손님 번호</text>
<rect class="box" x="18" y="64" width="138" height="28" rx="6"/><rect class="box" x="18" y="96" width="138" height="28" rx="6"/><rect class="box" x="18" y="128" width="138" height="28" rx="6"/><rect class="box" x="18" y="160" width="138" height="28" rx="6"/><rect class="box" x="18" y="192" width="138" height="28" rx="6"/><rect class="kafka" x="18" y="224" width="138" height="28" rx="6"/>
<text class="chip" x="52" y="83">1</text><text class="chip" x="124" y="83">첫째 줄</text><text class="chip" x="52" y="115">1</text><text class="chip" x="124" y="115">둘째 줄</text><text class="chip" x="52" y="147">1</text><text class="chip" x="124" y="147">여섯째 줄</text><text class="chip" x="52" y="179">2</text><text class="chip" x="124" y="179">셋째 줄</text><text class="chip" x="52" y="211">2</text><text class="chip" x="124" y="211">다섯째 줄</text><text class="chip" x="52" y="243">3</text><text class="chip" x="124" y="243">넷째 줄</text>
<rect class="box" x="248" y="64" width="136" height="28" rx="6"/><rect class="box" x="248" y="96" width="136" height="28" rx="6"/><rect class="box" x="248" y="128" width="136" height="28" rx="6"/><rect class="new" x="248" y="160" width="136" height="28" rx="6"/><rect class="box" x="248" y="192" width="136" height="28" rx="6"/><rect class="box" x="248" y="224" width="136" height="28" rx="6"/>
<text class="chip" x="282" y="83">첫째 줄</text><text class="chip" x="352" y="83">1</text><text class="chip" x="282" y="115">둘째 줄</text><text class="chip" x="352" y="115">1</text><text class="chip" x="282" y="147">셋째 줄</text><text class="chip" x="352" y="147">2</text><text class="chip" x="282" y="179">넷째 줄</text><text class="chip" x="352" y="179">3</text><text class="chip" x="282" y="211">다섯째 줄</text><text class="chip" x="352" y="211">2</text><text class="chip" x="282" y="243">여섯째 줄</text><text class="chip" x="352" y="243">1</text>
<path class="line" d="M158,238 L246,174" marker-end="url(#ix2)"/>
<text class="chip" x="204" y="262">위치로 가기</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M158,238 L246,174"/></circle>
</svg>
<ol class="steps">
<li>책 뒤 찾아보기처럼 값과 위치를 적어요</li>
<li>손님 번호순이라 3번을 찾을 범위를 좁힐 수 있어요</li>
<li>보통은 주문 표와 따로 저장해요</li>
</ol>
<p class="more">순서로 좁혀 가는 법은 아래 B-tree에서 봐요</p>
</section>

<section class="slide">
<h3>찾아보기를 보고 그 줄만 읽어요</h3>
<svg class="dg" viewBox="0 0 400 296" role="img" aria-label="① 점원이 장부지기에게 3번 손님의 주문을 부탁한다. ② 장부지기가 찾아보기에서 3번은 넷째 줄에 있다는 것을 확인한다. ③ 장부지기가 주문 표에서 넷째 줄만 읽는다. ④ 장부지기가 점원에게 주문을 돌려준다">
<defs><marker id="ix3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="284" rx="12"/>
<circle class="box" cx="48" cy="150" r="26"/><use class="ic" href="#i-server" x="31" y="133" width="34" height="34"/><text class="big" x="48" y="198">점원</text>
<circle class="kafka" cx="188" cy="150" r="26"/><use class="ic" href="#i-user-round" x="171" y="133" width="34" height="34"/><text class="big" x="188" y="198">장부지기</text>
<circle class="box" cx="344" cy="62" r="26"/><use class="ic" href="#i-search" x="327" y="45" width="34" height="34"/><text class="big" x="344" y="110">찾아보기</text>
<circle class="box" cx="344" cy="226" r="26"/><use class="ic" href="#i-book-open" x="327" y="209" width="34" height="34"/><text class="big" x="344" y="274">주문 표</text>
<path class="line" d="M78,138 L158,138" marker-end="url(#ix3)"/><text class="chip" x="118" y="126">① 3번 주문</text>
<path class="line" d="M158,164 L78,164" marker-end="url(#ix3)"/><text class="chip" x="118" y="184">④ 주문 답</text>
<path class="line" d="M204,124 L314,64" marker-end="url(#ix3)"/><text class="chip" x="222" y="68">② 3번 어디?</text><path class="line" d="M320,82 L214,140" marker-end="url(#ix3)"/><text class="chip" x="286" y="136">넷째 줄</text>
<path class="line" d="M214,164 L314,222" marker-end="url(#ix3)"/><text class="chip" x="226" y="226">③ 넷째 줄만</text><text class="chip" x="226" y="244">읽기</text>
<circle class="packet" r="5"><animateMotion dur="4s" repeatCount="indefinite" path="M78,138 L158,138 M204,124 L314,64 M320,82 L214,140 M214,164 L314,222 M158,164 L78,164"/></circle>
</svg>
<ol class="steps">
<li>주문 표에서는 넷째 줄만 읽으면 돼요</li>
<li>점원의 부탁은 예전과 똑같아요</li>
</ol>
</section>

<section class="slide">
<h3>표가 바뀌면 장부지기가 인덱스도 고쳐요</h3>
<svg class="dg" viewBox="0 0 400 252" role="img" aria-label="위에서 개발자가 장부지기에게 손님 번호 인덱스를 만들라고 한 번 시킨다. 아래에서 점원이 새 주문을 적어 달라고 하면 장부지기가 주문 표에 적고 찾아보기에도 알아서 적는다">
<defs><marker id="ix4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="104" rx="12"/>
<circle class="me" cx="48" cy="48" r="22"/><use class="ic" href="#i-terminal" x="34" y="34" width="28" height="28"/><text class="chip" x="48" y="94">개발자</text>
<path class="line" d="M74,48 L244,48" marker-end="url(#ix4)"/><text class="chip" x="160" y="36">손님 번호 인덱스 만들어</text><text class="small" x="160" y="68">CREATE INDEX</text>
<circle class="kafka" cx="272" cy="48" r="22"/><use class="ic" href="#i-user-round" x="258" y="34" width="28" height="28"/><text class="chip" x="272" y="94">장부지기</text>
<rect class="line" x="6" y="118" width="388" height="128" rx="12"/>
<circle class="box" cx="48" cy="174" r="22"/><use class="ic" href="#i-server" x="34" y="160" width="28" height="28"/><text class="chip" x="48" y="222">점원</text>
<path class="line" d="M74,174 L142,174" marker-end="url(#ix4)"/><text class="chip" x="108" y="146">새 주문</text><text class="chip" x="108" y="162">적어 줘</text>
<circle class="kafka" cx="170" cy="174" r="22"/><use class="ic" href="#i-user-round" x="156" y="160" width="28" height="28"/><text class="chip" x="170" y="222">장부지기</text>
<path class="line" d="M196,166 L312,146" marker-end="url(#ix4)"/><path class="line" d="M196,184 L312,214" marker-end="url(#ix4)"/>
<text class="chip" x="250" y="138">적기</text><text class="chip" x="236" y="222">여기도</text>
<rect class="box" x="316" y="130" width="70" height="30" rx="6"/><text class="chip" x="351" y="149">주문 표</text>
<rect class="new" x="316" y="200" width="70" height="30" rx="6"/><text class="chip" x="351" y="219">찾아보기</text>
<path class="rule" d="M12,114 L388,114"/></svg>
<ol class="steps">
<li>개발자는 어느 칸에 만들지 정해요</li>
<li>새 주문을 적으면 그 위치도 인덱스에 들어가요</li>
<li>다 읽는 게 빠르면 인덱스를 안 써요</li>
</ol>
<p class="more">2편의 기본 키 칸에는 보통 인덱스가 자동으로 생겨요 · 참고: <a href="https://www.postgresql.org/docs/current/indexes-intro.html">PostgreSQL: 인덱스 만들기와 관리</a> · <a href="https://www.postgresql.org/docs/current/indexes-unique.html">고유 인덱스</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">원리: 순서가 있어 좁혀 가요</h2>

<section class="slide">
<h3>B-tree는 갈림길을 따라 좁혀 가요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="나무 모양 찾아보기에서 손님 45번을 찾는다. 맨 위 갈림길은 20 미만, 20부터 39까지, 40 이상 세 길로 나뉜다. 45는 40 이상이라 오른쪽 길로 내려가 40, 45, 52가 있는 상자에서 45를 찾고 주문 표의 그 줄로 간다. 번호는 설명용 예시다">
<defs><marker id="ix5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<text class="chip" x="70" y="40">손님 45번</text>
<rect class="kafka" x="144" y="22" width="112" height="34" rx="8"/><text class="chip" x="200" y="44">20 · 40</text>
<path class="line" d="M152,56 L74,108" marker-end="url(#ix5)"/><path class="line" d="M200,56 L200,108" marker-end="url(#ix5)"/><path class="line" d="M248,56 L326,108" marker-end="url(#ix5)"/>
<text class="small" x="76" y="78">20 미만</text><text class="small" x="232" y="94">20~39</text><text class="small" x="326" y="78">40 이상</text>
<rect class="box" x="18" y="112" width="112" height="34" rx="8"/><text class="chip" x="74" y="134">3 · 8 · 15</text>
<rect class="box" x="144" y="112" width="112" height="34" rx="8"/><text class="chip" x="200" y="134">20 · 27 · 33</text>
<rect class="kafka" x="270" y="112" width="112" height="34" rx="8"/><text class="chip" x="326" y="134">40 · 45 · 52</text>
<path class="line" d="M326,146 L326,188" marker-end="url(#ix5)"/><text class="chip" x="274" y="172">45의 위치</text>
<rect class="new" x="270" y="192" width="112" height="34" rx="8"/><text class="chip" x="326" y="214">주문 표의 줄</text>
<text class="small" x="104" y="206">다른 두 길은 안 가요</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M248,56 L326,108 L326,188"/></circle>
</svg>
<ol class="steps">
<li>찾아보기를 나무 모양으로 짠 게 B-tree예요</li>
<li>45는 40 이상이라 오른쪽만 가요 (예시)</li>
<li>많은 DB가 기본 인덱스로 B-tree를 써요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/btree.html">PostgreSQL: B-tree 구조</a> · <a href="https://dev.mysql.com/doc/refman/8.4/en/mysql-indexes.html">MySQL 8.4: 인덱스</a></p>
</section>

<section class="slide">
<h3>범위로 찾을 때도 옆으로 이어 읽어요</h3>
<svg class="dg" viewBox="0 0 400 212" role="img" aria-label="앞 페이지와 같은 나무 모양 찾아보기에서 맨 아래 상자 세 개가 옆으로 이어져 있다. 손님 20번부터 39번까지 찾으면 맨 위 갈림길에서 가운데 상자로 내려가 20, 27, 33을 읽고, 옆 상자로 넘어가 40을 보고 멈춘다. 번호는 설명용 예시다">
<defs><marker id="ix6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="200" rx="12"/>
<text class="chip" x="74" y="34">손님 20번부터</text><text class="chip" x="74" y="52">39번까지</text>
<rect class="kafka" x="148" y="22" width="104" height="34" rx="8"/><text class="chip" x="200" y="44">20 · 40</text>
<path class="line" d="M156,56 L70,108" marker-end="url(#ix6)"/><path class="line" d="M200,56 L200,108" marker-end="url(#ix6)"/><path class="line" d="M244,56 L330,108" marker-end="url(#ix6)"/>
<rect class="box" x="18" y="112" width="104" height="34" rx="8"/><text class="chip" x="70" y="134">3 · 8 · 15</text>
<rect class="new" x="148" y="112" width="104" height="34" rx="8"/><text class="chip" x="200" y="134">20 · 27 · 33</text>
<rect class="box" x="278" y="112" width="104" height="34" rx="8"/><text class="chip" x="330" y="134">40 · 45 · 52</text>
<path class="line" d="M122,129 L148,129" marker-end="url(#ix6)"/><path class="line" d="M252,129 L278,129" marker-end="url(#ix6)"/>
<text class="small" x="200" y="168">여기서 읽기</text><text class="small" x="330" y="168">40 보고 멈춤</text>
<text class="small" x="200" y="194">맨 아래 상자끼리 옆으로 이어져요</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M200,56 L200,108 M252,129 L278,129"/></circle>
</svg>
<ol class="steps">
<li>갈림길에서 가운데 상자로 내려가요 (예시)</li>
<li>다음 번호는 맨 위로 안 가고 옆에서 읽어요</li>
<li>번호순 정렬(ORDER BY)에도 이 순서를 써요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/btree.html">PostgreSQL: B-tree 구조</a> · <a href="https://www.postgresql.org/docs/current/indexes-ordering.html">인덱스와 정렬</a></p>
</section>

<section class="slide">
<h3>앞 글자를 모르면 좁힐 수가 없어요</h3>
<svg class="dg" viewBox="0 0 400 276" role="img" aria-label="가나다순 이름 찾아보기를 좌우로 보여 준다. 이름은 강준호, 김민지, 김서아, 박민지, 이준호, 최서아다. 왼쪽에서 김으로 시작하는 이름을 찾으면 김민지와 김서아가 붙어 있다. 오른쪽에서 민지로 끝나는 이름을 찾으면 김민지와 박민지가 떨어져 있다. 이름은 설명용 예시다">
<rect class="line" x="6" y="6" width="190" height="264" rx="12"/>
<text class="label center" x="101" y="30">김으로 시작</text><text class="small" x="101" y="48">LIKE '김%'</text>
<rect class="box" x="18" y="58" width="166" height="30" rx="6"/><text class="chip" x="101" y="78">강준호</text>
<rect class="new" x="18" y="92" width="166" height="30" rx="6"/><text class="chip" x="101" y="112">김민지</text>
<rect class="new" x="18" y="126" width="166" height="30" rx="6"/><text class="chip" x="101" y="146">김서아</text>
<rect class="box" x="18" y="160" width="166" height="30" rx="6"/><text class="chip" x="101" y="180">박민지</text>
<rect class="box" x="18" y="194" width="166" height="30" rx="6"/><text class="chip" x="101" y="214">이준호</text>
<rect class="box" x="18" y="228" width="166" height="30" rx="6"/><text class="chip" x="101" y="248">최서아</text>
<rect class="line" x="204" y="6" width="190" height="264" rx="12"/>
<text class="label center" x="299" y="30">민지로 끝남</text><text class="small" x="299" y="48">LIKE '%민지'</text>
<rect class="box" x="216" y="58" width="166" height="30" rx="6"/><text class="chip" x="299" y="78">강준호</text>
<rect class="new" x="216" y="92" width="166" height="30" rx="6"/><text class="chip" x="299" y="112">김민지</text>
<rect class="box" x="216" y="126" width="166" height="30" rx="6"/><text class="chip" x="299" y="146">김서아</text>
<rect class="new" x="216" y="160" width="166" height="30" rx="6"/><text class="chip" x="299" y="180">박민지</text>
<rect class="box" x="216" y="194" width="166" height="30" rx="6"/><text class="chip" x="299" y="214">이준호</text>
<rect class="box" x="216" y="228" width="166" height="30" rx="6"/><text class="chip" x="299" y="248">최서아</text>
<path class="rule" d="M200,12 L200,268"/></svg>
<ol class="steps">
<li>이름 인덱스는 앞 글자부터 가나다순이에요</li>
<li>김씨는 모여 있어 그 부분만 봐요</li>
<li>민지로 끝나는 이름은 떨어져 있어 목록 전체를 봐요</li>
</ol>
<p class="more">SQL의 LIKE는 글자 패턴으로 검색해요. % 자리에는 글자가 몇 개든 올 수 있고 비어 있어도 돼요. DB 설정에 따라 '김%'도 인덱스를 못 써요 · 참고: <a href="https://www.postgresql.org/docs/current/indexes-types.html">PostgreSQL: 인덱스 종류</a></p>
</section>

<section class="slide">
<h3>복합 인덱스는 첫 번째 칸을 기준으로 먼저 정렬해요</h3>
<svg class="dg" viewBox="0 0 400 276" role="img" aria-label="손님 번호와 날짜를 묶은 복합 인덱스를 좌우로 보여 준다. 내용은 1번 12월 1일, 1번 12월 5일, 2번 12월 1일, 2번 12월 3일, 3번 12월 1일, 3번 12월 9일 순서다. 왼쪽에서 2번 손님을 찾으면 두 줄이 붙어 있다. 오른쪽에서 12월 1일을 찾으면 세 줄이 떨어져 있다. 번호와 날짜는 설명용 예시다">
<rect class="line" x="6" y="6" width="190" height="264" rx="12"/>
<text class="label center" x="101" y="30">2번 손님 찾기</text><text class="small" x="101" y="48">붙어 있어요</text>
<rect class="box" x="18" y="58" width="166" height="30" rx="6"/><text class="chip" x="101" y="78">1번 · 12/1</text>
<rect class="box" x="18" y="92" width="166" height="30" rx="6"/><text class="chip" x="101" y="112">1번 · 12/5</text>
<rect class="new" x="18" y="126" width="166" height="30" rx="6"/><text class="chip" x="101" y="146">2번 · 12/1</text>
<rect class="new" x="18" y="160" width="166" height="30" rx="6"/><text class="chip" x="101" y="180">2번 · 12/3</text>
<rect class="box" x="18" y="194" width="166" height="30" rx="6"/><text class="chip" x="101" y="214">3번 · 12/1</text>
<rect class="box" x="18" y="228" width="166" height="30" rx="6"/><text class="chip" x="101" y="248">3번 · 12/9</text>
<rect class="line" x="204" y="6" width="190" height="264" rx="12"/>
<text class="label center" x="299" y="30">12월 1일 찾기</text><text class="small" x="299" y="48">흩어져 있어요</text>
<rect class="new" x="216" y="58" width="166" height="30" rx="6"/><text class="chip" x="299" y="78">1번 · 12/1</text>
<rect class="box" x="216" y="92" width="166" height="30" rx="6"/><text class="chip" x="299" y="112">1번 · 12/5</text>
<rect class="new" x="216" y="126" width="166" height="30" rx="6"/><text class="chip" x="299" y="146">2번 · 12/1</text>
<rect class="box" x="216" y="160" width="166" height="30" rx="6"/><text class="chip" x="299" y="180">2번 · 12/3</text>
<rect class="new" x="216" y="194" width="166" height="30" rx="6"/><text class="chip" x="299" y="214">3번 · 12/1</text>
<rect class="box" x="216" y="228" width="166" height="30" rx="6"/><text class="chip" x="299" y="248">3번 · 12/9</text>
<path class="rule" d="M200,12 L200,268"/></svg>
<ol class="steps">
<li>손님과 날짜를 묶은 게 복합 인덱스예요</li>
<li>손님 번호가 같으면 날짜순으로 정렬해요</li>
<li>날짜만 알면 한곳만 골라 볼 수 없어요</li>
</ol>
<p class="more">날짜만으로도 인덱스를 쓰는 경우가 DB에 따라 있어요 · 참고: <a href="https://www.postgresql.org/docs/current/indexes-multicolumn.html">PostgreSQL: 여러 칸 인덱스</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 만들고 무엇을 조심해요?</h2>

<section class="slide">
<h3>인덱스가 늘면 새 줄 적는 일도 늘어요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="새 주문 하나를 적는 일을 위아래로 비교한다. 위 인덱스가 없을 때는 장부지기가 주문 표 한 곳에만 적는다. 아래 인덱스가 3개일 때는 주문 표와 손님 번호, 날짜, 상태 찾아보기까지 네 곳에 적는다">
<defs><marker id="ix7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="86" rx="12"/>
<text class="label center" x="90" y="28">인덱스 0개</text>
<circle class="kafka" cx="52" cy="60" r="22"/><use class="ic" href="#i-user-round" x="38" y="46" width="28" height="28"/>
<path class="line" d="M78,60 L244,60" marker-end="url(#ix7)"/><text class="chip" x="160" y="50">새 주문 적기</text>
<rect class="box" x="248" y="44" width="132" height="32" rx="6"/><text class="chip" x="314" y="65">주문 표</text>
<rect class="line" x="6" y="100" width="388" height="184" rx="12"/>
<text class="label center" x="90" y="122">인덱스 3개</text>
<circle class="kafka" cx="52" cy="196" r="22"/><use class="ic" href="#i-user-round" x="38" y="182" width="28" height="28"/>
<path class="line" d="M76,184 L244,140" marker-end="url(#ix7)"/><path class="line" d="M78,192 L244,178" marker-end="url(#ix7)"/><path class="line" d="M78,200 L244,218" marker-end="url(#ix7)"/><path class="line" d="M76,208 L244,258" marker-end="url(#ix7)"/>
<text class="chip" x="120" y="256">네 곳에 적기</text>
<rect class="box" x="248" y="124" width="132" height="32" rx="6"/><text class="chip" x="314" y="145">주문 표</text>
<rect class="new" x="248" y="163" width="132" height="32" rx="6"/><text class="chip" x="314" y="184">손님 찾아보기</text>
<rect class="new" x="248" y="203" width="132" height="32" rx="6"/><text class="chip" x="314" y="224">날짜 찾아보기</text>
<rect class="new" x="248" y="243" width="132" height="32" rx="6"/><text class="chip" x="314" y="264">상태 찾아보기</text>
<path class="rule" d="M12,96 L388,96"/></svg>
<ol class="steps">
<li>줄을 고치거나 지울 때도 일이 늘 수 있어요</li>
<li>인덱스는 저장 공간도 따로 써요</li>
<li>거의 안 쓰면 개발자가 지울지 살펴요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/indexes-intro.html">PostgreSQL: 인덱스의 비용</a></p>
</section>

<section class="slide">
<h3>이럴 때 만들어요, 이럴 땐 미뤄요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="왼쪽 인덱스를 만드는 경우는 큰 표에서 몇 줄 찾기, 조인에 쓰는 번호 칸, 자주 정렬하는 칸이다. 오른쪽 미루는 경우는 줄이 몇 안 되는 표, 대부분의 줄을 읽는 조회, 거의 안 찾는 칸이다">
<rect class="line" x="6" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="101" y="32">만들어 봐요</text>
<rect class="new" x="18" y="50" width="166" height="42" rx="8"/><text class="chip" x="101" y="76">큰 표에서 몇 줄 찾기</text>
<rect class="new" x="18" y="102" width="166" height="42" rx="8"/><text class="chip" x="101" y="128">조인에 쓰는 번호 칸</text>
<rect class="new" x="18" y="154" width="166" height="42" rx="8"/><text class="chip" x="101" y="180">자주 정렬하는 칸</text>
<rect class="line" x="204" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="299" y="32">미뤄요</text>
<rect class="box" x="216" y="50" width="166" height="42" rx="8"/><text class="chip" x="299" y="76">줄이 몇 안 되는 표</text>
<rect class="box" x="216" y="102" width="166" height="42" rx="8"/><text class="chip" x="299" y="128">대부분 줄을 읽는 조회</text>
<rect class="box" x="216" y="154" width="166" height="42" rx="8"/><text class="chip" x="299" y="180">거의 안 찾는 칸</text>
<path class="rule" d="M200,12 L200,212"/></svg>
<ol class="steps">
<li>자주 하는 조회를 보고 칸을 골라요</li>
<li>거의 다 읽을 땐 처음부터 읽기가 나아요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/indexes-examine.html">PostgreSQL: 인덱스 사용 살펴보기</a></p>
</section>

<section class="slide">
<h3>쓸 때는 세 가지를 조심해요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="조심할 점 세 가지. 첫째 PostgreSQL은 외래 키 칸에 인덱스를 자동으로 만들지 않는다. 둘째 lower(email)처럼 칸을 바꿔서 찾으면 email 인덱스를 못 쓸 수 있다. 셋째 PostgreSQL에서 큰 표에 인덱스를 만들면 만드는 동안 쓰기가 기다린다">
<rect class="line" x="6" y="6" width="388" height="218" rx="12"/>
<rect class="box" x="18" y="18" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="47" r="20"/><use class="ic" href="#i-key-round" x="39" y="34" width="26" height="26"/><text class="big" x="88" y="44" style="text-anchor:start">외래 키 칸</text><text class="chip" x="88" y="65" style="text-anchor:start">DB에 따라 자동으로 안 생겨요</text>
<rect class="box" x="18" y="86" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="115" r="20"/><use class="ic" href="#i-search" x="39" y="102" width="26" height="26"/><text class="big" x="88" y="112" style="text-anchor:start">값을 가공해 찾기</text><text class="chip" x="88" y="133" style="text-anchor:start">email 인덱스를 못 쓸 수 있어요</text>
<rect class="box" x="18" y="154" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="183" r="20"/><use class="ic" href="#i-book-open" x="39" y="170" width="26" height="26"/><text class="big" x="88" y="180" style="text-anchor:start">큰 표에 새로 만들기</text><text class="chip" x="88" y="201" style="text-anchor:start">만드는 동안 쓰기가 막힐 수 있어요</text>
</svg>
<ol class="steps">
<li>외래 키 칸에 인덱스가 있는지 확인해요</li>
<li>lower(email)로 찾으면 email 인덱스를 못 쓸 수 있어요</li>
<li>큰 표에는 한가할 때 만드는 게 안전해요</li>
</ol>
<p class="more">외래 키 인덱스는 PostgreSQL에서는 개발자가 만들고 MySQL은 자동으로 생겨요 · 인덱스를 썼는지 보는 법은 4편에서 다뤄요 · 참고: <a href="https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK">PostgreSQL 외래 키</a> · <a href="https://dev.mysql.com/doc/refman/8.4/en/constraint-foreign-key.html">MySQL 8.4 외래 키</a> · <a href="https://www.postgresql.org/docs/current/indexes-expressional.html">식 인덱스</a> · <a href="https://www.postgresql.org/docs/current/sql-createindex.html">CREATE INDEX</a></p>
</section>
</div>

</div>
