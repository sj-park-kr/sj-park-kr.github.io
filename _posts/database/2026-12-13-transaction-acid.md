---
layout: post
title: "DB 트랜잭션은 뭘 보장할까? 가게 장부로 이해하는 ACID"
description: "트랜잭션과 ACID란 무엇이고 뭘 보장할까? COMMIT(커밋)과 ROLLBACK(롤백), 자동 커밋, 원자성·일관성·격리성·지속성, 언제 묶고 무엇을 조심하는지 그림으로 설명합니다."
date: 2026-12-13 00:30:00 +0900
series: database
episode: 5
summary: "트랜잭션은 주문 기록과 재고 차감처럼 함께 처리할 변경을 한데 묶어요. 점원(앱)은 COMMIT으로 확정하거나 ROLLBACK(롤백)으로 취소할 수 있어요. ACID는 트랜잭션의 네 가지 성질이에요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-x=circle-x. -->
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-credit-card" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></symbol>
<symbol id="i-file-text" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
<symbol id="i-mail" viewBox="0 0 24 24"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/></symbol>
<symbol id="i-power-off" viewBox="0 0 24 24"><path d="M18.36 6.64A9 9 0 0 1 20.77 15"/><path d="M6.16 6.16a9 9 0 1 0 12.68 12.68"/><path d="M12 2v4"/><path d="m2 2 20 20"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM15 9l-6 6M9 9l6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 주문 한 건에 여러 표가 바뀌어요</h2>

<section class="slide">
<h3>주문 한 건을 기록하려면 표 세 곳을 고쳐요</h3>
<svg class="dg" viewBox="0 0 400 236" role="img" aria-label="점원인 서버 앱이 장화 1개 주문을 받아 장부의 세 곳을 바꾼다. 첫째 주문 표에 105번 주문 줄을 더하고, 둘째 주문 상품 표에 장화 1개 줄을 더하고, 셋째 상품 표의 장화 재고를 2에서 1로 바꾼다. 번호와 숫자는 설명용 예시다">
<defs><marker id="tx1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="224" rx="12"/>
<circle class="box" cx="48" cy="118" r="26"/><use class="ic" href="#i-server" x="31" y="101" width="34" height="34"/>
<text class="big" x="48" y="166">점원</text><text class="small" x="48" y="184">서버 앱</text>
<path class="line" d="M76,104 L134,52" marker-end="url(#tx1)"/><path class="line" d="M80,118 L134,118" marker-end="url(#tx1)"/><path class="line" d="M76,132 L134,184" marker-end="url(#tx1)"/>
<rect class="box" x="140" y="24" width="242" height="56" rx="8"/><text class="chip" x="261" y="48">주문 표에 105번 줄 추가</text><text class="small" x="261" y="68">새 줄(INSERT)</text>
<rect class="box" x="140" y="90" width="242" height="56" rx="8"/><text class="chip" x="261" y="114">주문 상품 표에 장화 1개 추가</text><text class="small" x="261" y="134">새 줄(INSERT)</text>
<rect class="box" x="140" y="156" width="242" height="56" rx="8"/><text class="chip" x="261" y="180">상품 표의 장화 재고 2→1</text><text class="small" x="261" y="200">고치기(UPDATE)</text>
</svg>
<ol class="steps">
<li>손님이 장화 1개를 주문했어요 (예시)</li>
<li>하나만 빠져도 장부(데이터베이스)가 어긋나요</li>
</ol>
<p class="more">주문을 표 여러 개에 나눠 적는 까닭은 <a href="{{ '/2026/12/10/table-key-join/' | relative_url }}">2편 테이블과 키</a>에서 봐요</p>
</section>

<section class="slide">
<h3>문장마다 확정되면 반쪽 주문이 남아요</h3>
<svg class="dg" viewBox="0 0 400 276" role="img" aria-label="점원이 SQL 문장 세 개를 묶지 않고 하나씩 보낸다. 첫째 주문 적기는 바로 확정되고, 둘째 주문 상품 적기도 바로 확정된다. 셋째 장화 재고 빼기는 다른 손님이 2개를 먼저 사서 재고가 0이라 0 이상 규칙에 걸려 거절된다. 주문은 남고 재고는 빠지지 않는다. 숫자는 설명용 예시다">
<defs><marker id="tx2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="264" rx="12"/>
<text class="small" x="118" y="30">점원이 보낸 SQL 문장</text><text class="small" x="323" y="30">장부지기(DBMS)</text>
<rect class="box" x="18" y="42" width="200" height="54" rx="8"/><text class="chip" x="118" y="74">① 주문 적기</text>
<rect class="box" x="18" y="108" width="200" height="54" rx="8"/><text class="chip" x="118" y="140">② 주문 상품 적기</text>
<rect class="box" x="18" y="174" width="200" height="54" rx="8"/><text class="chip" x="118" y="197">③ 장화 재고 1개 빼기</text><text class="small" x="118" y="217">남이 2개 다 사서 재고 0</text>
<path class="line" d="M222,69 L260,69" marker-end="url(#tx2)"/><path class="line" d="M222,135 L260,135" marker-end="url(#tx2)"/><path class="line" d="M222,201 L260,201" marker-end="url(#tx2)"/>
<rect class="new" x="264" y="42" width="118" height="54" rx="8"/><text class="chip" x="323" y="74">바로 확정</text>
<rect class="new" x="264" y="108" width="118" height="54" rx="8"/><text class="chip" x="323" y="140">바로 확정</text>
<rect class="bad" x="264" y="174" width="118" height="54" rx="8"/><text class="chip" x="323" y="197">거절</text><text class="small" x="323" y="217">0 이상 규칙</text>
<text class="alert" x="200" y="254">주문은 남았는데 재고는 못 뺐어요</text>
</svg>
<ol class="steps">
<li>변경한 내용을 확정하는 게 커밋(COMMIT)이에요</li>
<li>자동 커밋이 켜져 있으면 문장마다 확정해요</li>
</ol>
<p class="more">자동 커밋 기본값은 DB와 도구마다 달라요 · 참고: <a href="https://www.postgresql.org/docs/current/tutorial-transactions.html">PostgreSQL: 문장 하나도 트랜잭션</a> · <a href="https://www.sqlite.org/lang_transaction.html">SQLite: 자동 트랜잭션</a> · <a href="https://peps.python.org/pep-0249/">Python DB 도구 표준: 자동 커밋 끄고 시작</a></p>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>트랜잭션은 원래 '거래'라는 뜻이에요. <b>짐 그레이(Jim Gray)</b>는 1981년 논문에서 이 개념이 계약법에서 왔다고 설명하며 일관성(규칙 지키기)·원자성(전부 아니면 전무)·지속성(확정한 것 남기기)을 정리했어요.</p>
<p><b>테오 헤르더(Theo Haerder)와 안드레아스 로이터(Andreas Reuter)</b>는 1983년 논문에서 격리성(서로 안 섞이기)까지 네 가지를 묶어 <b>ACID</b>라고 불렀어요.</p>
<p>참고: <a href="https://jimgray.azurewebsites.net/papers/thetransactionconcept.pdf">Gray: The Transaction Concept (1981)</a> · <a href="https://doi.org/10.1145/289.291">Haerder·Reuter: 트랜잭션 복구의 원리 (1983)</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">묶기: 점원이 시작과 끝을 말해요</h2>

<section class="slide">
<h3>트랜잭션은 함께 확정하는 묶음이에요</h3>
<svg class="dg" viewBox="0 0 400 322" role="img" aria-label="점원과 장부지기의 순서 그림. 1 점원이 BEGIN으로 시작을 알리고 2 주문을 적고 3 주문 상품을 적고 4 장화 재고를 빼 달라고 한 뒤 5 COMMIT으로 확정을 부탁하고 6 장부지기가 확정했다고 답한다">
<defs><marker id="tx3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="310" rx="12"/>
<rect class="new" x="20" y="232" width="360" height="76" rx="10"/>
<path class="line dash" d="M60,84 L60,306"/><path class="line dash" d="M340,84 L340,306"/>
<circle class="box" cx="60" cy="40" r="22"/><use class="ic" href="#i-server" x="46" y="26" width="28" height="28"/><text class="chip" x="60" y="78">점원</text>
<circle class="kafka" cx="340" cy="40" r="22"/><use class="ic" href="#i-user-round" x="326" y="26" width="28" height="28"/><text class="chip" x="340" y="78">장부지기</text>
<path class="line" d="M64,108 L336,108" marker-end="url(#tx3)"/><text class="chip" x="200" y="98">① BEGIN (묶음 시작)</text>
<path class="line" d="M64,146 L336,146" marker-end="url(#tx3)"/><text class="chip" x="200" y="136">② 주문 적어</text>
<path class="line" d="M64,184 L336,184" marker-end="url(#tx3)"/><text class="chip" x="200" y="174">③ 주문 상품 적어</text>
<path class="line" d="M64,222 L336,222" marker-end="url(#tx3)"/><text class="chip" x="200" y="212">④ 장화 재고 빼</text>
<path class="line" d="M64,260 L336,260" marker-end="url(#tx3)"/><text class="chip" x="200" y="250">⑤ COMMIT (확정해)</text>
<path class="line" d="M336,298 L64,298" marker-end="url(#tx3)"/><text class="chip" x="200" y="288">⑥ 확정했어요</text>
<circle class="packet" r="5"><animateMotion dur="7s" repeatCount="indefinite" path="M64,108 L336,108 M64,146 L336,146 M64,184 L336,184 M64,222 L336,222 M64,260 L336,260 M336,298 L64,298"/></circle>
</svg>
<ol class="steps">
<li>BEGIN부터 COMMIT까지가 한 트랜잭션이에요</li>
<li>COMMIT 전에는 취소할 수 있어요</li>
</ol>
<p class="more">SQL 표준의 시작 문장은 START TRANSACTION이고 쓰는 말은 DB마다 조금 달라요 · 참고: <a href="https://www.postgresql.org/docs/current/sql-start-transaction.html">PostgreSQL: START TRANSACTION과 표준</a></p>
</section>

<section class="slide">
<h3>ROLLBACK을 실행하면 묶음 전체가 취소돼요</h3>
<svg class="dg" viewBox="0 0 400 344" role="img" aria-label="점원과 장부지기의 순서 그림. 1 BEGIN 2 주문 적기 3 주문 상품 적기 4 장화 재고 빼기를 보낸다. 5 재고가 0이라 장부지기가 오류를 돌려주고 6 점원이 ROLLBACK을 보낸다. 그 결과 장부에는 105번 주문도 주문 상품도 남지 않는다. 숫자는 설명용 예시다">
<defs><marker id="tx4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="332" rx="12"/>
<rect class="bad" x="20" y="218" width="360" height="68" rx="10"/>
<path class="line dash" d="M60,84 L60,286"/><path class="line dash" d="M340,84 L340,286"/>
<circle class="box" cx="60" cy="40" r="22"/><use class="ic" href="#i-server" x="46" y="26" width="28" height="28"/><text class="chip" x="60" y="78">점원</text>
<circle class="kafka" cx="340" cy="40" r="22"/><use class="ic" href="#i-user-round" x="326" y="26" width="28" height="28"/><text class="chip" x="340" y="78">장부지기</text>
<path class="line" d="M64,108 L336,108" marker-end="url(#tx4)"/><text class="chip" x="200" y="98">① BEGIN</text>
<path class="line" d="M64,142 L336,142" marker-end="url(#tx4)"/><text class="chip" x="200" y="132">② 주문 적어</text>
<path class="line" d="M64,176 L336,176" marker-end="url(#tx4)"/><text class="chip" x="200" y="166">③ 주문 상품 적어</text>
<path class="line" d="M64,210 L336,210" marker-end="url(#tx4)"/><text class="chip" x="200" y="200">④ 장화 재고 빼</text>
<path class="line" d="M336,244 L64,244" marker-end="url(#tx4)"/><text class="alert" x="200" y="234">⑤ 재고가 0이라 오류</text>
<path class="line" d="M64,278 L336,278" marker-end="url(#tx4)"/><text class="chip" x="200" y="268">⑥ ROLLBACK (취소해)</text>
<rect class="new" x="40" y="292" width="320" height="36" rx="8"/><text class="chip" x="200" y="315">장부에 105번 주문은 안 남아요</text>
</svg>
<ol class="steps">
<li>점원은 재고 차감에 실패하면 ROLLBACK을 보내요</li>
<li>먼저 적은 주문과 주문 상품도 없던 일이 돼요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/tutorial-transactions.html">PostgreSQL: COMMIT 대신 ROLLBACK</a></p>
</section>

<section class="slide">
<h3>오류 뒤 COMMIT의 결과는 DB마다 달라요</h3>
<svg class="dg" viewBox="0 0 400 278" role="img" aria-label="주문 적기, 주문 상품 적기, 오류가 난 재고 빼기 뒤에 점원이 COMMIT을 보내는 같은 상황을 좌우로 비교한다. 왼쪽 어떤 DB는 묶음 전체를 취소해 남는 줄이 없다. 오른쪽 다른 DB는 오류 난 문장만 취소하고, COMMIT은 성공한 주문과 주문 상품 두 줄을 확정한다">
<defs><marker id="tx5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="190" height="266" rx="12"/>
<text class="label center" x="101" y="30">어떤 DB</text>
<rect class="line dash" x="18" y="44" width="166" height="30" rx="6"/><text class="chip" x="101" y="64">주문 적기</text>
<rect class="line dash" x="18" y="80" width="166" height="30" rx="6"/><text class="chip" x="101" y="100">주문 상품 적기</text>
<rect class="bad" x="18" y="116" width="166" height="30" rx="6"/><text class="chip" x="101" y="136">재고 빼기 오류</text>
<rect class="box" x="18" y="152" width="166" height="30" rx="6"/><text class="chip" x="101" y="172">COMMIT 보냄</text>
<path class="line" d="M101,184 L101,206" marker-end="url(#tx5)"/>
<rect class="new" x="18" y="210" width="166" height="50" rx="8"/><text class="chip" x="101" y="231">묶음 전체 취소</text><text class="small" x="101" y="251">남는 줄 없음</text>
<rect class="line" x="204" y="6" width="190" height="266" rx="12"/>
<text class="label center" x="299" y="30">다른 DB</text>
<rect class="box" x="216" y="44" width="166" height="30" rx="6"/><text class="chip" x="299" y="64">주문 적기</text>
<rect class="box" x="216" y="80" width="166" height="30" rx="6"/><text class="chip" x="299" y="100">주문 상품 적기</text>
<rect class="bad" x="216" y="116" width="166" height="30" rx="6"/><text class="chip" x="299" y="136">재고 빼기 오류</text>
<rect class="box" x="216" y="152" width="166" height="30" rx="6"/><text class="chip" x="299" y="172">COMMIT 보냄</text>
<path class="line" d="M299,184 L299,206" marker-end="url(#tx5)"/>
<rect class="bad" x="216" y="210" width="166" height="50" rx="8"/><text class="chip" x="299" y="231">그 문장만 취소</text><text class="small" x="299" y="251">성공한 두 줄은 확정</text>
<path class="rule" d="M200,12 L200,270"/></svg>
<ol class="steps">
<li>DB에 따라 오류 전에 성공한 변경은 확정될 수 있어요</li>
<li>전부 취소하려면 점원이 ROLLBACK해야 해요</li>
<li>AI가 짠 코드에 ROLLBACK이 있는지 확인해요</li>
</ol>
<p class="more">오류 종류에 따라서도 달라요. DB별 차이는 DB별 특징 시리즈에서 봐요 · 참고: <a href="https://www.postgresql.org/docs/current/tutorial-transactions.html">PostgreSQL: 오류 난 트랜잭션</a> · <a href="https://dev.mysql.com/doc/refman/8.4/en/innodb-error-handling.html">MySQL 8.4: 오류 처리</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">약속: ACID 네 가지를 지켜요</h2>

<section class="slide">
<h3>ACID는 트랜잭션의 네 가지 약속이에요</h3>
<svg class="dg" viewBox="0 0 400 344" role="img" aria-label="ACID 네 가지를 네 칸에 그린다. A 원자성 Atomicity는 세 변경이 다 되거나 다 안 된다. C 일관성 Consistency는 장부가 재고 0 이상이라는 적어 둔 규칙을 지킨다. I 격리성 Isolation은 점원 A의 확정 전 변경이 점원 B에게 안 보인다. D 지속성 Durability는 전원이 꺼져도 확정한 변경이 장부에 남는다">
<defs><marker id="tx10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="332" rx="12"/>
<rect class="box" x="18" y="18" width="176" height="150" rx="10"/><text class="big" x="106" y="42">A 원자성</text><text class="small" x="106" y="60">Atomicity</text>
<rect class="new" x="34" y="76" width="24" height="24" rx="5"/><rect class="new" x="64" y="76" width="24" height="24" rx="5"/><rect class="new" x="94" y="76" width="24" height="24" rx="5"/><text class="chip" x="156" y="93">다 됨</text>
<rect class="line dash" x="34" y="120" width="24" height="24" rx="5"/><rect class="line dash" x="64" y="120" width="24" height="24" rx="5"/><rect class="line dash" x="94" y="120" width="24" height="24" rx="5"/><text class="chip" x="156" y="137">다 안 됨</text>
<rect class="box" x="206" y="18" width="176" height="150" rx="10"/><text class="big" x="294" y="42">C 일관성</text><text class="small" x="294" y="60">Consistency</text>
<circle class="new" cx="240" cy="100" r="20"/><use class="ic" href="#i-book-open" x="227" y="87" width="26" height="26"/><path class="line" d="M262,100 L278,100"/><rect class="new" x="280" y="84" width="92" height="32" rx="6"/><text class="chip" x="326" y="105">재고 0 이상</text>
<text class="small" x="240" y="140">장부</text><text class="small" x="326" y="140">적어 둔 규칙</text>
<rect class="box" x="206" y="178" width="176" height="150" rx="10"/><text class="big" x="294" y="202">D 지속성</text><text class="small" x="294" y="220">Durability</text>
<circle class="bad" cx="240" cy="260" r="20"/><use class="ic" href="#i-power-off" x="227" y="247" width="26" height="26"/><path class="line" d="M264,260 L322,260" marker-end="url(#tx10)"/><circle class="new" cx="346" cy="260" r="20"/><use class="ic" href="#i-book-open" x="333" y="247" width="26" height="26"/>
<text class="small" x="240" y="302">전원 꺼짐</text><text class="small" x="346" y="302">장부에 남음</text>
<rect class="box" x="18" y="178" width="176" height="150" rx="10"/><text class="big" x="106" y="202">I 격리성</text><text class="small" x="106" y="220">Isolation</text>
<circle class="box" cx="54" cy="260" r="20"/><use class="ic" href="#i-server" x="41" y="247" width="26" height="26"/><path class="line dash" d="M106,236 L106,310"/><circle class="box" cx="158" cy="260" r="20"/><use class="ic" href="#i-server" x="145" y="247" width="26" height="26"/>
<text class="small" x="62" y="302">A 확정 전</text><text class="small" x="150" y="302">B는 못 봄</text>
</svg>
<ol class="steps">
<li>원자성 덕분에 주문과 재고가 함께 바뀌거나 함께 취소돼요</li>
<li>나머지 셋은 하나씩 그림으로 봐요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/glossary.html">PostgreSQL 용어집: ACID</a></p>
</section>

<section class="slide">
<h3>일관성은 적어 둔 규칙까지만 지켜 줘요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="두 경우를 위아래로 비교한다. 위는 재고가 0 이상이라는 규칙을 표에 적어 둬서, 재고가 -1이 되는 변경을 장부지기가 거절한다. 아래는 주문하면 재고도 뺀다는 일이 규칙에 없어, 점원 코드가 재고 빼기 문장을 빠뜨리고 주문만 COMMIT하는데, 장부지기는 이를 알 수 없어 통과시킨다. 주문은 늘고 재고는 그대로다">
<defs><marker id="tx6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="134" rx="12"/>
<text class="label center" x="200" y="28">규칙에 적어 둔 것</text>
<circle class="box" cx="44" cy="78" r="22"/><use class="ic" href="#i-server" x="30" y="64" width="28" height="28"/><text class="chip" x="44" y="124">점원</text>
<path class="line" d="M70,78 L218,78" marker-end="url(#tx6)"/><text class="chip" x="144" y="56">재고를 -1로</text><circle class="bad" cx="144" cy="78" r="11"/><use class="ic" href="#i-x" x="136" y="70" width="16" height="16"/><text class="alert" x="144" y="108">거절해요</text>
<circle class="kafka" cx="246" cy="78" r="22"/><use class="ic" href="#i-user-round" x="232" y="64" width="28" height="28"/><text class="chip" x="246" y="124">장부지기</text>
<text class="chip" x="341" y="50">표의 규칙</text>
<rect class="new" x="300" y="58" width="82" height="40" rx="8"/><text class="chip" x="341" y="83">0 이상</text>
<rect class="line" x="6" y="150" width="388" height="144" rx="12"/>
<text class="label center" x="200" y="172">규칙에 없는 것: 주문하면 재고도 빼기</text>
<circle class="box" cx="44" cy="222" r="22"/><use class="ic" href="#i-server" x="30" y="208" width="28" height="28"/><text class="chip" x="44" y="268">점원</text>
<path class="line" d="M70,222 L218,222" marker-end="url(#tx6)"/><text class="chip" x="144" y="210">주문만 COMMIT</text><text class="small" x="144" y="244">재고 빼기를 빠뜨림</text>
<circle class="kafka" cx="246" cy="222" r="22"/><use class="ic" href="#i-user-round" x="232" y="208" width="28" height="28"/><text class="chip" x="246" y="268">장부지기</text>
<path class="line" d="M272,222 L296,222" marker-end="url(#tx6)"/>
<rect class="bad" x="300" y="202" width="82" height="40" rx="8"/><text class="chip" x="341" y="227">통과해요</text>
<text class="alert" x="200" y="288">주문은 늘었는데 재고는 그대로예요</text>
<path class="rule" d="M12,145 L388,145"/></svg>
<ol class="steps">
<li>장부지기는 제약 조건 같은 규칙을 검사해요</li>
<li>재고를 빼는 코드를 빠뜨려도 장부지기는 알아차리지 못해요</li>
<li>무엇을 함께 묶을지는 개발자가 정해요</li>
</ol>
<p class="more">제약 조건은 <a href="{{ '/2026/12/08/why-database/' | relative_url }}">1편 데이터베이스</a>에서 봤어요 · 참고: <a href="https://www.postgresql.org/docs/current/glossary.html">PostgreSQL 용어집: Consistency</a></p>
</section>

<section class="slide">
<h3>A가 확정하기 전에는 B에게 원래 재고가 보여요</h3>
<svg class="dg" viewBox="0 0 400 356" role="img" aria-label="장화 재고가 2인 상황의 순서 그림. 1 점원 A가 재고를 1로 바꾸고 아직 확정하지 않는다. 2 점원 B가 장부지기에게 재고를 묻고 3 확정 전 값 1이 아니라 2를 받는다. 4 점원 A가 COMMIT한다. 5 점원 B가 새 트랜잭션으로 다시 묻고 6 1을 받는다. 숫자는 설명용 예시다">
<defs><marker id="tx7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="344" rx="12"/>
<path class="line dash" d="M60,104 L60,342"/><path class="line dash" d="M200,104 L200,342"/><path class="line dash" d="M340,104 L340,342"/>
<circle class="box" cx="60" cy="40" r="22"/><use class="ic" href="#i-server" x="46" y="26" width="28" height="28"/><text class="chip" x="60" y="80">점원 A</text>
<circle class="kafka" cx="200" cy="40" r="22"/><use class="ic" href="#i-user-round" x="186" y="26" width="28" height="28"/><text class="chip" x="200" y="80">장부지기</text><text class="small" x="200" y="96">재고 2</text>
<circle class="box" cx="340" cy="40" r="22"/><use class="ic" href="#i-server" x="326" y="26" width="28" height="28"/><text class="chip" x="340" y="80">점원 B</text>
<path class="line" d="M64,132 L196,132" marker-end="url(#tx7)"/><text class="chip" x="130" y="120">① 재고 2→1</text><text class="small" x="130" y="150">아직 확정 전</text>
<path class="line" d="M336,172 L204,172" marker-end="url(#tx7)"/><text class="chip" x="270" y="160">② 첫 묶음: 몇 개?</text>
<path class="line" d="M204,212 L336,212" marker-end="url(#tx7)"/><text class="chip" x="270" y="200">③ 2개예요</text>
<path class="line" d="M64,252 L196,252" marker-end="url(#tx7)"/><text class="chip" x="130" y="240">④ COMMIT</text>
<path class="line" d="M336,292 L204,292" marker-end="url(#tx7)"/><text class="chip" x="270" y="280">⑤ 새 묶음으로 묻기</text>
<path class="line" d="M204,332 L336,332" marker-end="url(#tx7)"/><text class="chip" x="270" y="320">⑥ 1개예요</text>
<circle class="packet" r="5"><animateMotion dur="7s" repeatCount="indefinite" path="M64,132 L196,132 M336,172 L204,172 M204,212 L336,212 M64,252 L196,252 M336,292 L204,292 M204,332 L336,332"/></circle>
</svg>
<ol class="steps">
<li>같은 트랜잭션에서는 계속 2개로 보일 수도 있어요</li>
<li>변경된 재고가 보이는 시점은 격리 수준에 따라 달라요</li>
</ol>
<p class="more">PostgreSQL과 MySQL의 기본 설정 기준이에요. 격리 수준과 락은 <a href="{{ '/2026/12/13/isolation-lock/' | relative_url }}">6편 격리 수준과 락</a>에서 봐요 · 참고: <a href="https://www.postgresql.org/docs/current/transaction-iso.html">PostgreSQL: 트랜잭션 격리</a> · <a href="https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html">MySQL 8.4: 격리 수준</a></p>
</section>

<section class="slide">
<h3>DB는 변경 내역을 일지에 먼저 남겨요</h3>
<svg class="dg" viewBox="0 0 400 296" role="img" aria-label="일지와 장부의 표를 두 시점으로 비교한다. 위 COMMIT에 답하기 전에는 장부지기가 디스크의 일지에 105번 주문을 적고 장부의 표에는 아직 없다. 아래 서버가 꺼졌다 켜진 뒤에는 장부지기가 일지를 보고 표에 105번 주문을 채운다. 번호는 설명용 예시다">
<defs><marker id="tx8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="138" rx="12"/>
<text class="label center" x="200" y="28">COMMIT에 답하기 전</text>
<circle class="kafka" cx="38" cy="80" r="20"/><use class="ic" href="#i-user-round" x="25" y="67" width="26" height="26"/><text class="chip" x="38" y="124">장부지기</text>
<path class="line" d="M62,80 L130,80" marker-end="url(#tx8)"/><text class="chip" x="96" y="68">① 적어요</text>
<rect class="new" x="134" y="50" width="92" height="62" rx="8"/><text class="chip" x="180" y="76">일지</text><text class="small" x="180" y="100">105 있음</text>
<rect class="line dash" x="302" y="50" width="82" height="62" rx="8"/><text class="chip" x="343" y="76">장부의 표</text><text class="small" x="343" y="100">아직 없음</text>
<rect class="line" x="6" y="152" width="388" height="138" rx="12"/>
<text class="label center" x="200" y="174">서버가 꺼졌다 켜진 뒤</text>
<circle class="kafka" cx="38" cy="226" r="20"/><use class="ic" href="#i-user-round" x="25" y="213" width="26" height="26"/><text class="chip" x="38" y="270">장부지기</text>
<rect class="new" x="134" y="196" width="92" height="62" rx="8"/><text class="chip" x="180" y="222">일지</text><text class="small" x="180" y="246">105 있음</text>
<path class="line" d="M230,226 L298,226" marker-end="url(#tx8)"/><text class="chip" x="264" y="214">② 채워요</text>
<rect class="new" x="302" y="196" width="82" height="62" rx="8"/><text class="chip" x="343" y="222">장부의 표</text><text class="small" x="343" y="246">105 있음</text>
<path class="rule" d="M12,148 L388,148"/>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M230,226 L298,226"/></circle>
</svg>
<ol class="steps">
<li>표에는 현재 재고가, 일지에는 재고를 바꾼 내역이 남아요</li>
<li>표 여러 곳 고치기보다 일지 끝에 쓰기가 빨라요</li>
<li>서버를 다시 켜면 일지를 읽어 표를 복구해요</li>
</ol>
<p class="more">PostgreSQL의 WAL(일지) 방식이고 방법과 설정은 DB마다 달라요. 디스크 고장 대비는 <a href="{{ '/2026/12/13/replication-failover/' | relative_url }}">7편 복제와 장애 복구</a>에서 봐요 · 참고: <a href="https://www.postgresql.org/docs/current/wal-intro.html">PostgreSQL: WAL을 먼저 쓰는 이유</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 무엇을 묶고 조심해요?</h2>

<section class="slide">
<h3>이럴 때 묶어요, 이럴 땐 안 묶어요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="왼쪽 트랜잭션으로 묶는 경우는 주문 적기와 재고 빼기, 포인트 쓰기와 주문 적기, 송금에서 빼기와 넣기다. 오른쪽 따로 묶지 않아도 되는 경우는 조회수 올리기 한 문장, 메뉴 목록 한 번 조회, 후기와 찜 저장이다">
<rect class="line" x="6" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="101" y="32">묶어요</text>
<rect class="new" x="18" y="50" width="166" height="42" rx="8"/><text class="chip" x="101" y="76">주문 적기와 재고 빼기</text>
<rect class="new" x="18" y="102" width="166" height="42" rx="8"/><text class="chip" x="101" y="128">포인트 쓰기와 주문</text>
<rect class="new" x="18" y="154" width="166" height="42" rx="8"/><text class="chip" x="101" y="180">송금의 빼기와 넣기</text>
<rect class="line" x="204" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="299" y="32">안 묶어도 돼요</text>
<rect class="box" x="216" y="50" width="166" height="42" rx="8"/><text class="chip" x="299" y="76">조회수 올리기 한 문장</text>
<rect class="box" x="216" y="102" width="166" height="42" rx="8"/><text class="chip" x="299" y="128">메뉴 목록 한 번 조회</text>
<rect class="box" x="216" y="154" width="166" height="42" rx="8"/><text class="chip" x="299" y="180">후기와 찜 저장</text>
<path class="rule" d="M200,12 L200,212"/></svg>
<ol class="steps">
<li>한쪽만 저장되면 장부가 틀릴 때 묶어요</li>
<li>자동 커밋이면 문장 하나가 곧 한 묶음이에요</li>
</ol>
</section>

<section class="slide">
<h3>장부 밖 일은 ROLLBACK이 못 되돌려요</h3>
<svg class="dg" viewBox="0 0 400 292" role="img" aria-label="점원이 주문을 적고 카드 결제를 하고 메일을 보낸 뒤 ROLLBACK을 말한다. ROLLBACK은 장부에만 닿아 주문은 없어진다. 결제 회사와 메일에는 닿지 않아 빠진 돈과 보낸 메일은 그대로다">
<defs><marker id="tx9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="280" rx="12"/>
<circle class="box" cx="200" cy="36" r="22"/><use class="ic" href="#i-server" x="186" y="22" width="28" height="28"/><text class="chip" x="248" y="41">점원</text>
<path class="line" d="M178,44 L84,94" marker-end="url(#tx9)"/><text class="chip" x="90" y="56">ROLLBACK</text>
<path class="line" d="M200,60 L200,74"/><circle class="bad" cx="200" cy="82" r="8"/><use class="ic" href="#i-x" x="194" y="76" width="12" height="12"/>
<path class="line" d="M222,44 L296,82"/><circle class="bad" cx="303" cy="86" r="8"/><use class="ic" href="#i-x" x="297" y="80" width="12" height="12"/><text class="alert" x="318" y="56">안 닿아요</text>
<circle class="new" cx="72" cy="120" r="22"/><use class="ic" href="#i-book-open" x="58" y="106" width="28" height="28"/><text class="chip" x="72" y="162">장부</text>
<circle class="box" cx="200" cy="120" r="22"/><use class="ic" href="#i-credit-card" x="186" y="106" width="28" height="28"/><text class="chip" x="200" y="162">결제 회사</text>
<circle class="box" cx="328" cy="120" r="22"/><use class="ic" href="#i-mail" x="314" y="106" width="28" height="28"/><text class="chip" x="328" y="162">메일</text>
<rect class="box" x="18" y="172" width="108" height="36" rx="8"/><text class="chip" x="72" y="195">주문 적음</text>
<rect class="box" x="146" y="172" width="108" height="36" rx="8"/><text class="chip" x="200" y="195">돈 빠짐</text>
<rect class="box" x="274" y="172" width="108" height="36" rx="8"/><text class="chip" x="328" y="195">메일 발송</text>
<path class="line" d="M72,212 L72,236" marker-end="url(#tx9)"/><path class="line" d="M200,212 L200,236" marker-end="url(#tx9)"/><path class="line" d="M328,212 L328,236" marker-end="url(#tx9)"/>
<rect class="new" x="18" y="240" width="108" height="36" rx="8"/><text class="chip" x="72" y="263">주문 없어짐</text>
<rect class="bad" x="146" y="240" width="108" height="36" rx="8"/><text class="chip" x="200" y="263">빠진 채</text>
<rect class="bad" x="274" y="240" width="108" height="36" rx="8"/><text class="chip" x="328" y="263">보낸 채</text>
</svg>
<ol class="steps">
<li>ROLLBACK은 DB 안의 변경만 되돌려요</li>
<li>점원은 COMMIT에 성공한 뒤 메일을 보내요</li>
<li>이미 결제했다면 결제 회사에 취소를 요청해요</li>
</ol>
<p class="more">참고: <a href="https://jimgray.azurewebsites.net/papers/thetransactionconcept.pdf">Gray 1981: 되돌릴 수 없는 동작</a></p>
</section>

<section class="slide">
<h3>쓸 때는 세 가지를 조심해요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="조심할 점 세 가지. 첫째 BEGIN과 COMMIT이 다른 연결로 가면 한 묶음이 안 된다. 둘째 묶음을 오래 열어 두면 잠긴 줄 때문에 다른 점원이 기다린다. 셋째 COMMIT의 답이 끊긴 것을 실패로 알고 또 주문하면 주문이 두 번 될 수 있다">
<rect class="line" x="6" y="6" width="388" height="218" rx="12"/>
<rect class="box" x="18" y="18" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="47" r="20"/><use class="ic" href="#i-server" x="39" y="34" width="26" height="26"/><text class="big" x="88" y="53" style="text-anchor:start">연결 바뀜</text><text class="small" x="296" y="42">BEGIN과 COMMIT이 남남</text><text class="small" x="296" y="63">한 묶음이 안 됨</text>
<rect class="box" x="18" y="86" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="115" r="20"/><use class="ic" href="#i-user-round" x="39" y="102" width="26" height="26"/><text class="big" x="88" y="121" style="text-anchor:start">오래 열어 둠</text><text class="small" x="296" y="110">고친 줄이 계속 잠겨</text><text class="small" x="296" y="131">다른 점원이 대기</text>
<rect class="box" x="18" y="154" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="183" r="20"/><use class="ic" href="#i-x" x="39" y="170" width="26" height="26"/><text class="big" x="88" y="189" style="text-anchor:start">답 끊김</text><text class="small" x="296" y="178">성공했는데 또 주문하면</text><text class="small" x="296" y="199">두 번 될 수 있음</text>
</svg>
<ol class="steps">
<li>DB 도구(ORM 등)의 트랜잭션 기능은 한 연결을 써요</li>
<li>결제 응답을 기다리는 동안에는 트랜잭션을 열어 두지 않아요</li>
<li>답을 못 받은 점원은 주문이 남았는지 먼저 봐요</li>
</ol>
<p class="more">연결은 서버 앱과 DB를 잇는 통로예요. 잠금(락)은 <a href="{{ '/2026/12/13/isolation-lock/' | relative_url }}">6편 격리 수준과 락</a>에서 봐요 · 참고: <a href="https://node-postgres.com/features/transactions">node-postgres: 같은 연결 쓰기</a> · <a href="https://www.postgresql.org/docs/current/explicit-locking.html">PostgreSQL: 잠금</a> · <a href="https://www.postgresql.org/docs/current/functions-info.html">COMMIT 중 끊긴 뒤 확인(pg_xact_status)</a></p>
</section>
</div>

</div>
