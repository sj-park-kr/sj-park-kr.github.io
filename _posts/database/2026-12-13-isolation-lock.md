---
layout: post
title: "DB 격리 수준과 락은 뭘까? 가게 장부로 이해하는 dirty read·데드락"
description: "트랜잭션 격리 수준과 락(잠금)은 뭘까? dirty read, non-repeatable read, phantom read의 차이, SELECT FOR UPDATE와 낙관적 락·비관적 락, 데드락(교착 상태)을 그림으로 설명합니다."
date: 2026-12-13 00:40:00 +0900
series: database
episode: 6
summary: "여러 점원(앱)이 장부를 함께 읽고 고치면 값이 어긋날 수 있어요. 격리 수준에 따라 다른 점원이 바꾼 값이 보이는 시점이 달라져요. 같은 줄을 덮어쓰는 문제는 잠금이나 버전 확인으로 막을 수 있어요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-x=circle-x. -->
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-lock" viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></symbol>
<symbol id="i-monitor" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM15 9l-6 6M9 9l6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 다른 점원의 변경이 조회 결과에 영향을 줘요</h2>

<section class="slide">
<h3>A가 바꾼 재고가 확정 전에도 B에게 보일 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 392" role="img" aria-label="재고가 5인 장부를 점원(서버 앱) A와 B가 함께 쓰고 장부지기(DBMS)가 맡는다. 1 점원 A가 묶음 안에서 재고를 4로 고쳐 달라고 하고 아직 확정하지 않는다. 2 점원 B가 장부지기에게 재고를 묻고 3 확정 전 값인 4를 받는다. 4 점원 A가 묶음을 취소해 재고는 다시 5가 된다. 점원 B가 본 4는 확정된 적이 없는 값이다. 흔한 기본 설정은 가려 줘서 이 값을 읽지 못한다. 숫자는 설명용 예시다">
<defs><marker id="iso1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="380" rx="12"/>
<path class="line dash" d="M60,120 L60,312"/><path class="line dash" d="M200,120 L200,312"/><path class="line dash" d="M340,120 L340,312"/>
<circle class="box" cx="60" cy="38" r="22"/><use class="ic" href="#i-server" x="46" y="24" width="28" height="28"/>
<circle class="kafka" cx="200" cy="38" r="22"/><use class="ic" href="#i-user-round" x="186" y="24" width="28" height="28"/>
<circle class="box" cx="340" cy="38" r="22"/><use class="ic" href="#i-server" x="326" y="24" width="28" height="28"/>
<text class="big" x="60" y="80">점원 A</text><text class="big" x="200" y="80">장부지기</text><text class="big" x="340" y="80">점원 B</text>
<text class="small" x="60" y="96">서버 앱</text><text class="small" x="200" y="96">DBMS</text><text class="small" x="340" y="96">서버 앱</text>
<text class="small" x="60" y="112">1개 팔기</text><text class="small" x="200" y="112">재고 5</text><text class="small" x="340" y="112">재고 보기</text>
<path class="line" d="M64,150 L194,150" marker-end="url(#iso1)"/><text class="chip" x="130" y="138">① 4로 고쳐 줘</text><text class="small" x="130" y="168">아직 확정 전</text>
<path class="line" d="M336,194 L206,194" marker-end="url(#iso1)"/><text class="chip" x="270" y="182">② 몇 개야?</text>
<path class="line" d="M204,238 L334,238" marker-end="url(#iso1)"/><text class="chip" x="270" y="226">③ 4개예요</text>
<path class="line" d="M64,282 L194,282" marker-end="url(#iso1)"/><text class="chip" x="130" y="270">④ 취소해 줘</text><text class="small" x="130" y="300">재고는 다시 5</text>
<rect class="bad" x="40" y="322" width="320" height="58" rx="8"/><text class="chip" x="200" y="346">B가 본 4는 확정된 적이 없어요</text><text class="small" x="200" y="368">흔한 기본 설정은 가려 줘서 못 읽어요</text>
<circle class="packet" r="5"><animateMotion dur="6s" repeatCount="indefinite" path="M64,150 L194,150 M336,194 L206,194 M204,238 L334,238 M64,282 L194,282"/></circle>
</svg>
<ol class="steps">
<li>묶음(트랜잭션)은 확정(COMMIT)해야 남아요</li>
<li>확정 전 값 읽기가 dirty read(더러운 읽기, 더티 리드)예요</li>
<li>A가 취소(ROLLBACK)하면 B가 본 재고 4개는 장부에 남지 않아요 (예시)</li>
</ol>
<p class="more">확정(COMMIT)과 취소는 <a href="{{ '/2026/12/13/transaction-acid/' | relative_url }}">5편 트랜잭션과 ACID</a>에서 봐요 · 참고: <a href="https://www.postgresql.org/docs/current/transaction-iso.html">PostgreSQL: 이상 현상의 정의</a></p>
</section>

<section class="slide">
<h3>같은 줄을 다시 읽으면 값이 바뀔 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 400" role="img" aria-label="점원 B가 한 묶음 안에서 재고를 두 번 읽는다. 1 점원 B가 재고를 묻고 2 장부지기가 5개라고 답한다. 3 점원 A가 재고를 4로 고쳐 확정한다. 4 점원 B가 다시 묻고 5 장부지기가 4개라고 답한다. 같은 묶음에서 읽은 값이 5였다가 4가 된다. B가 처음 읽은 5개를 믿고 5개를 팔면 1개가 모자란다. Read Committed 이하의 낮은 단계에서 생긴다. 숫자는 설명용 예시다">
<defs><marker id="iso2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="388" rx="12"/>
<path class="line dash" d="M60,104 L60,320"/><path class="line dash" d="M200,104 L200,320"/><path class="line dash" d="M340,104 L340,320"/>
<circle class="box" cx="60" cy="38" r="22"/><use class="ic" href="#i-server" x="46" y="24" width="28" height="28"/>
<circle class="kafka" cx="200" cy="38" r="22"/><use class="ic" href="#i-user-round" x="186" y="24" width="28" height="28"/>
<circle class="box" cx="340" cy="38" r="22"/><use class="ic" href="#i-server" x="326" y="24" width="28" height="28"/>
<text class="big" x="60" y="80">점원 A</text><text class="big" x="200" y="80">장부지기</text><text class="big" x="340" y="80">점원 B</text>
<text class="small" x="60" y="96">1개 팔기</text><text class="small" x="200" y="96">재고 5</text><text class="small" x="340" y="96">한 묶음 안</text>
<path class="line" d="M336,134 L206,134" marker-end="url(#iso2)"/><text class="chip" x="270" y="122">① 몇 개야?</text>
<path class="line" d="M204,174 L334,174" marker-end="url(#iso2)"/><text class="chip" x="270" y="162">② 5개예요</text>
<path class="line" d="M64,218 L194,218" marker-end="url(#iso2)"/><text class="chip" x="130" y="206">③ 4로 확정</text>
<path class="line" d="M336,262 L206,262" marker-end="url(#iso2)"/><text class="chip" x="270" y="250">④ 또 몇 개야?</text>
<path class="line" d="M204,306 L334,306" marker-end="url(#iso2)"/><text class="chip" x="270" y="294">⑤ 4개예요</text>
<rect class="bad" x="40" y="328" width="320" height="58" rx="8"/><text class="chip" x="200" y="352">처음 5를 믿고 5개 팔면 1개 모자라요</text><text class="small" x="200" y="374">낮은 단계(Read Committed 이하)의 일이에요</text>
</svg>
<ol class="steps">
<li>B가 받은 4는 확정된 값이에요 (예시)</li>
<li>B는 한 트랜잭션에서 같은 재고를 읽고 다른 값을 받아요</li>
<li>이게 non-repeatable read(반복 안 되는 읽기)예요</li>
</ol>
</section>

<section class="slide">
<h3>같은 조건으로 다시 세면 줄이 늘 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 384" role="img" aria-label="점원 B가 한 묶음 안에서 장부지기에게 오늘 주문을 두 번 묻는다. 위에서는 점원 A가 아직 주문을 넣지 않았고 장부에 주문 1과 주문 2가 있어 2건이라는 답을 받는다. 아래에서는 점원 A가 주문 3을 넣고 확정한 뒤 B가 다시 물어 3건이라는 답을 받는다. 2건이라고 적은 보고서에 주문은 3개가 담기게 된다. 숫자는 설명용 예시다">
<defs><marker id="iso7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="156" rx="12"/>
<text class="label center" x="200" y="30">B가 오늘 주문을 처음 셀 때</text>
<circle class="box" cx="38" cy="72" r="20"/><use class="ic" href="#i-server" x="25" y="59" width="26" height="26"/><text class="chip" x="38" y="110">점원 A</text>
<circle class="kafka" cx="200" cy="72" r="20"/><use class="ic" href="#i-user-round" x="187" y="59" width="26" height="26"/><text class="chip" x="200" y="110">장부지기</text>
<circle class="box" cx="362" cy="72" r="20"/><use class="ic" href="#i-server" x="349" y="59" width="26" height="26"/><text class="chip" x="362" y="110">점원 B</text>
<path class="line" d="M60,72 L176,72"/><text class="chip" x="118" y="60">아직 안 넣음</text>
<path class="line" d="M340,64 L224,64" marker-end="url(#iso7)"/><text class="chip" x="282" y="52">몇 건?</text>
<path class="line" d="M224,82 L338,82" marker-end="url(#iso7)"/><text class="chip" x="282" y="101">2건</text>
<rect class="box" x="86" y="122" width="72" height="30" rx="8"/><text class="chip" x="122" y="142">주문 1</text><rect class="box" x="164" y="122" width="72" height="30" rx="8"/><text class="chip" x="200" y="142">주문 2</text><rect class="line dash" x="242" y="122" width="72" height="30" rx="8"/>
<rect class="line" x="6" y="170" width="388" height="156" rx="12"/>
<text class="label center" x="200" y="194">A가 주문을 넣은 뒤 다시 셀 때</text>
<circle class="box" cx="38" cy="236" r="20"/><use class="ic" href="#i-server" x="25" y="223" width="26" height="26"/><text class="chip" x="38" y="274">점원 A</text>
<circle class="kafka" cx="200" cy="236" r="20"/><use class="ic" href="#i-user-round" x="187" y="223" width="26" height="26"/><text class="chip" x="200" y="274">장부지기</text>
<circle class="box" cx="362" cy="236" r="20"/><use class="ic" href="#i-server" x="349" y="223" width="26" height="26"/><text class="chip" x="362" y="274">점원 B</text>
<path class="line" d="M60,236 L176,236" marker-end="url(#iso7)"/><text class="chip" x="118" y="224">주문 3 확정</text>
<path class="line" d="M340,228 L224,228" marker-end="url(#iso7)"/><text class="chip" x="282" y="216">또 몇 건?</text>
<path class="line" d="M224,246 L338,246" marker-end="url(#iso7)"/><text class="chip" x="282" y="265">3건</text>
<rect class="box" x="86" y="286" width="72" height="30" rx="8"/><text class="chip" x="122" y="306">주문 1</text><rect class="box" x="164" y="286" width="72" height="30" rx="8"/><text class="chip" x="200" y="306">주문 2</text><rect class="new" x="242" y="286" width="72" height="30" rx="8"/><text class="chip" x="278" y="306">주문 3</text>
<rect class="bad" x="24" y="336" width="352" height="40" rx="8"/><text class="chip" x="200" y="361">2건이라 적은 보고서에 주문이 3개예요</text>
<path class="rule" d="M12,166 L388,166"/></svg>
<ol class="steps">
<li>B는 한 묶음에서 같은 조건으로 또 셌어요</li>
<li>새 주문이 조건에 맞아서 두 번째 조회에 한 줄 더 나와요 (예시)</li>
<li>이 현상이 phantom read(유령 읽기, 팬텀 리드)예요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">격리 수준: 얼마나 가릴지 골라요</h2>

<section class="slide">
<h3>표준 격리 수준은 네 단계예요</h3>
<svg class="dg" viewBox="0 0 400 276" role="img" aria-label="SQL 표준의 네 격리 수준 표. 세 칸은 확정 전 값 읽기(dirty), 다시 읽을 때 값 바뀜(non-repeatable), 다시 셀 때 줄 늘음(phantom)이다. Read Uncommitted는 확정 전 값 읽기, 다시 읽을 때 값 바뀜, 다시 셀 때 줄 늘음이 모두 생길 수 있다. Read Committed는 확정 전 값 읽기만 막는다. Repeatable Read는 확정 전 값 읽기와 값 바뀜을 막고 줄 늘음은 생길 수 있다. Serializable은 셋 다 막는다. 단계는 개발자가 정할 수 있고 DB 제품은 표준보다 더 막아도 된다">
<rect class="line" x="6" y="6" width="388" height="264" rx="12"/>
<text class="small" x="90" y="36">SQL 표준 단계</text><text class="small" x="207" y="28">확정 전 값</text><text class="small" x="279" y="28">값 바뀜</text><text class="small" x="351" y="28">줄 늘음</text><text class="small" x="207" y="43" style="font-size:10px">dirty</text><text class="small" x="279" y="43" style="font-size:10px">non-repeatable</text><text class="small" x="351" y="43" style="font-size:10px">phantom</text>
<text class="chip" x="20" y="66" style="text-anchor:start">Read Uncommitted</text><text class="small" x="20" y="83" style="text-anchor:start">확정 전도 읽기</text>
<rect class="bad" x="174" y="50" width="66" height="36" rx="6"/><text class="chip" x="207" y="73">생김</text><rect class="bad" x="246" y="50" width="66" height="36" rx="6"/><text class="chip" x="279" y="73">생김</text><rect class="bad" x="318" y="50" width="66" height="36" rx="6"/><text class="chip" x="351" y="73">생김</text>
<text class="chip" x="20" y="108" style="text-anchor:start">Read Committed</text><text class="small" x="20" y="125" style="text-anchor:start">확정한 것만 읽기</text>
<rect class="new" x="174" y="92" width="66" height="36" rx="6"/><text class="chip" x="207" y="115">막음</text><rect class="bad" x="246" y="92" width="66" height="36" rx="6"/><text class="chip" x="279" y="115">생김</text><rect class="bad" x="318" y="92" width="66" height="36" rx="6"/><text class="chip" x="351" y="115">생김</text>
<text class="chip" x="20" y="150" style="text-anchor:start">Repeatable Read</text><text class="small" x="20" y="167" style="text-anchor:start">읽은 줄은 그대로</text>
<rect class="new" x="174" y="134" width="66" height="36" rx="6"/><text class="chip" x="207" y="157">막음</text><rect class="new" x="246" y="134" width="66" height="36" rx="6"/><text class="chip" x="279" y="157">막음</text><rect class="bad" x="318" y="134" width="66" height="36" rx="6"/><text class="chip" x="351" y="157">생김</text>
<text class="chip" x="20" y="192" style="text-anchor:start">Serializable</text><text class="small" x="20" y="209" style="text-anchor:start">차례로 한 것처럼</text>
<rect class="new" x="174" y="176" width="66" height="36" rx="6"/><text class="chip" x="207" y="199">막음</text><rect class="new" x="246" y="176" width="66" height="36" rx="6"/><text class="chip" x="279" y="199">막음</text><rect class="new" x="318" y="176" width="66" height="36" rx="6"/><text class="chip" x="351" y="199">막음</text>
<text class="small" x="200" y="236">단계는 개발자가 정할 수 있어요</text>
<text class="small" x="200" y="256">DB 제품은 표준보다 더 많이 막아도 돼요</text>
</svg>
<ol class="steps">
<li>아래쪽 단계일수록 더 많이 막아요</li>
<li>격리를 강화하면 대기나 재시도가 늘 수 있어요</li>
<li>따로 안 정할 때의 단계는 DB마다 달라요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/transaction-iso.html">PostgreSQL: 표준의 네 단계</a> · <a href="https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html">MySQL 8.4: 격리 수준</a> · <a href="https://www.microsoft.com/en-us/research/publication/a-critique-of-ansi-sql-isolation-levels/">표준 격리 수준의 빈틈(1995 논문)</a></p>
</section>

<section class="slide">
<h3>Serializable은 차례로 처리한 결과를 보장해요</h3>
<svg class="dg" viewBox="0 0 400 478" role="img" aria-label="Serializable 단계에서 점원 A와 B가 재고 5를 1개씩 판다. 1 A가 재고를 묻고 2 5개를 받는다. 3 B도 묻고 4 5개를 받는다. 5 A가 4로 확정한다. 6 B가 4로 고치려 하자 7 장부지기가 오류를 돌려주고 B의 묶음을 취소한다. 8 개발자가 짠 B의 코드가 묶음을 처음부터 다시 해 4를 읽고 3을 적는다. 이 순서는 DB에 따라 다른 예시다">
<defs><marker id="iso3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="466" rx="12"/>
<path class="line dash" d="M60,104 L60,400"/><path class="line dash" d="M200,104 L200,400"/><path class="line dash" d="M340,104 L340,400"/>
<circle class="box" cx="60" cy="38" r="22"/><use class="ic" href="#i-server" x="46" y="24" width="28" height="28"/>
<circle class="kafka" cx="200" cy="38" r="22"/><use class="ic" href="#i-user-round" x="186" y="24" width="28" height="28"/>
<circle class="box" cx="340" cy="38" r="22"/><use class="ic" href="#i-server" x="326" y="24" width="28" height="28"/>
<text class="big" x="60" y="80">점원 A</text><text class="big" x="200" y="80">장부지기</text><text class="big" x="340" y="80">점원 B</text>
<text class="small" x="60" y="96">1개 팔기</text><text class="small" x="200" y="96">재고 5</text><text class="small" x="340" y="96">1개 팔기</text>
<path class="line" d="M64,134 L194,134" marker-end="url(#iso3)"/><text class="chip" x="130" y="122">① 몇 개야?</text>
<path class="line" d="M196,170 L66,170" marker-end="url(#iso3)"/><text class="chip" x="130" y="158">② 5개예요</text>
<path class="line" d="M336,206 L206,206" marker-end="url(#iso3)"/><text class="chip" x="270" y="194">③ 몇 개야?</text>
<path class="line" d="M204,242 L334,242" marker-end="url(#iso3)"/><text class="chip" x="270" y="230">④ 5개예요</text>
<path class="line" d="M64,278 L194,278" marker-end="url(#iso3)"/><text class="chip" x="130" y="266">⑤ 4로 확정</text>
<path class="line" d="M336,314 L206,314" marker-end="url(#iso3)"/><text class="chip" x="270" y="302">⑥ 4로 고쳐 줘</text>
<path class="line" d="M204,350 L334,350" marker-end="url(#iso3)"/><text class="alert" x="270" y="338">⑦ 오류로 취소</text>
<path class="line" d="M336,388 L206,388" marker-end="url(#iso3)"/><text class="chip" x="270" y="376">⑧ 처음부터 다시</text>
<rect class="new" x="40" y="408" width="320" height="58" rx="8"/><text class="chip" x="200" y="432">다시 읽은 4에서 3을 적어요</text><text class="small" x="200" y="454">다시 하는 코드는 개발자가 짜 둬요</text>
</svg>
<ol class="steps">
<li>차례로 판 것처럼 재고가 3이 돼요 (예시)</li>
<li>오류를 받은 B의 앱이 처음부터 재고를 다시 읽어요</li>
<li>오류 대신 기다리게 하는 DB도 있어요</li>
</ol>
<p class="more">막는 방식의 차이는 DB별 특징 시리즈에서 봐요 · 참고: <a href="https://www.postgresql.org/docs/current/transaction-iso.html#XACT-SERIALIZABLE">PostgreSQL: Serializable</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">잠금: 읽고 고칠 때 차례를 만들어요</h2>

<section class="slide">
<h3>두 점원이 같은 재고를 읽고 덮어쓰면 한 번만 줄어요</h3>
<svg class="dg" viewBox="0 0 400 372" role="img" aria-label="재고 5에서 점원 A와 B가 1개씩 판다. 1 A가 5를 받고 2 B도 5를 받는다. 3 A가 4를 적어 확정하고 4 B도 4를 적어 확정한다. 2개를 팔았으니 3이어야 하는데 재고는 4다. 흔한 Read Committed 단계에서도 생길 수 있다. 숫자는 설명용 예시다">
<defs><marker id="iso8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="360" rx="12"/>
<path class="line dash" d="M60,104 L60,290"/><path class="line dash" d="M200,104 L200,290"/><path class="line dash" d="M340,104 L340,290"/>
<circle class="box" cx="60" cy="38" r="22"/><use class="ic" href="#i-server" x="46" y="24" width="28" height="28"/>
<circle class="kafka" cx="200" cy="38" r="22"/><use class="ic" href="#i-user-round" x="186" y="24" width="28" height="28"/>
<circle class="box" cx="340" cy="38" r="22"/><use class="ic" href="#i-server" x="326" y="24" width="28" height="28"/>
<text class="big" x="60" y="80">점원 A</text><text class="big" x="200" y="80">장부지기</text><text class="big" x="340" y="80">점원 B</text>
<text class="small" x="60" y="96">1개 팔기</text><text class="small" x="200" y="96">재고 5</text><text class="small" x="340" y="96">1개 팔기</text>
<path class="line" d="M196,134 L66,134" marker-end="url(#iso8)"/><text class="chip" x="130" y="122">① 5개예요</text>
<path class="line" d="M204,174 L334,174" marker-end="url(#iso8)"/><text class="chip" x="270" y="162">② 5개예요</text>
<path class="line" d="M64,218 L194,218" marker-end="url(#iso8)"/><text class="chip" x="130" y="206">③ 4로 확정</text><text class="small" x="130" y="236">장부는 4</text>
<path class="line" d="M336,262 L206,262" marker-end="url(#iso8)"/><text class="chip" x="270" y="250">④ 4로 확정</text><text class="small" x="270" y="280">장부는 또 4</text>
<rect class="bad" x="40" y="300" width="320" height="58" rx="8"/><text class="chip" x="200" y="324">2개 팔았는데 재고가 4예요</text><text class="small" x="200" y="346">흔한 Read Committed에서도 생겨요</text>
</svg>
<ol class="steps">
<li>3이어야 하는데 4가 남았어요 (예시)</li>
<li>B의 저장이 A의 저장을 덮어썼어요</li>
<li>먼저 반영한 변경이 사라지는 현상(lost update)이에요</li>
</ol>
<p class="more">이 장면은 <a href="{{ '/2026/12/08/why-database/' | relative_url }}">1편 데이터베이스</a>에서 처음 봤어요</p>
</section>

<section class="slide">
<h3>계산해 덮어쓸 땐 읽을 때 줄을 잠가요</h3>
<svg class="dg" viewBox="0 0 400 456" role="img" aria-label="재고 5에서 점원 A는 1개, 점원 B는 2개를 판다. 1 A가 재고 줄을 잠그며 읽으면 그 뒤 재고 줄에 자물쇠가 걸리고 2 5개를 받는다. 3 B도 잠그며 읽으려 하지만 기다린다. 4 A가 4로 고쳐 확정하면 잠금이 풀린다. 5 B가 새 값 4를 받고 6 2로 고쳐 확정한다. 문법과 오류 여부, 일반 읽기도 기다리는지는 DB마다 다르다. 숫자는 설명용 예시다">
<defs><marker id="iso4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="444" rx="12"/>
<path class="line dash" d="M60,114 L60,352"/><path class="line dash" d="M200,114 L200,352"/><path class="line dash" d="M340,114 L340,352"/>
<circle class="box" cx="60" cy="38" r="22"/><use class="ic" href="#i-server" x="46" y="24" width="28" height="28"/>
<circle class="kafka" cx="200" cy="38" r="22"/><use class="ic" href="#i-user-round" x="186" y="24" width="28" height="28"/>
<circle class="box" cx="340" cy="38" r="22"/><use class="ic" href="#i-server" x="326" y="24" width="28" height="28"/>
<text class="big" x="60" y="80">점원 A</text><text class="big" x="200" y="80">장부지기</text><text class="big" x="340" y="80">점원 B</text>
<text class="small" x="60" y="96">1개 팔기</text><rect class="box" x="158" y="87" width="84" height="24" rx="6"/><text class="chip" x="200" y="104">재고 5 줄</text><text class="small" x="340" y="96">2개 팔기</text>
<path class="line" d="M64,134 L194,134" marker-end="url(#iso4)"/><text class="chip" x="130" y="122">① 잠그고 읽기</text>
<rect class="bad" x="214" y="122" width="112" height="24" rx="6"/><use class="ic" href="#i-lock" x="222" y="126" width="16" height="16"/><text class="chip" x="282" y="139">줄이 잠김</text>
<path class="line" d="M196,170 L66,170" marker-end="url(#iso4)"/><text class="chip" x="130" y="158">② 5개예요</text>
<path class="line" d="M336,210 L206,210" marker-end="url(#iso4)"/><text class="chip" x="270" y="198">③ 잠그고 읽기</text>
<rect class="bad" x="348" y="210" width="40" height="84" rx="6"/><text class="chip" x="368" y="256">대기</text>
<path class="line" d="M64,252 L194,252" marker-end="url(#iso4)"/><text class="chip" x="130" y="240">④ 4로 확정</text><text class="small" x="130" y="270">잠금이 풀려요</text>
<path class="line" d="M204,294 L334,294" marker-end="url(#iso4)"/><text class="chip" x="270" y="282">⑤ 4개예요</text>
<path class="line" d="M336,338 L206,338" marker-end="url(#iso4)"/><text class="chip" x="270" y="326">⑥ 2로 확정</text>
<rect class="new" x="40" y="362" width="320" height="80" rx="8"/><text class="chip" x="200" y="386">3개를 팔아 재고 2가 남아요</text><text class="small" x="200" y="408">먼저 잠그는 이 방법이 비관적 락이에요</text><text class="small" x="200" y="430">문법·오류·읽기 대기는 DB마다 달라요</text>
<circle class="packet" r="5"><animateMotion dur="8s" repeatCount="indefinite" path="M64,134 L194,134 M196,170 L66,170 M336,210 L206,210 M64,252 L194,252 M204,294 L334,294 M336,338 L206,338"/></circle>
</svg>
<ol class="steps">
<li>개발자는 SELECT 끝에 FOR UPDATE를 붙여요</li>
<li>잠금(락) 동안 B는 못 고치고 기다려요 (예시)</li>
<li>UPDATE만 해도 보통 확정까지 줄이 잠겨요</li>
</ol>
<p class="more"><a href="{{ '/2026/12/08/why-database/' | relative_url }}">1편</a>에서 미뤄 둔 방법이에요 · 참고: <a href="https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-ROWS">PostgreSQL: 줄 잠금</a> · <a href="https://dev.mysql.com/doc/refman/8.4/en/innodb-locking-reads.html">MySQL 8.4: 잠그며 읽기</a></p>
</section>

<section class="slide">
<h3>읽을 때 안 잠그고 적을 때 버전을 확인해요</h3>
<svg class="dg" viewBox="0 0 400 378" role="img" aria-label="장부의 재고 줄에 재고 5와 개발자가 만든 버전 칸 7이 있고 점원 A와 B가 둘 다 읽었다. 먼저 A가 버전이 7이면 4로 바꿔 달라고 해 바뀐 줄이 1개고 재고 4, 버전 8이 된다. 다음에 B가 버전이 7이면 3으로 바꿔 달라고 하지만 바뀐 줄이 0개라 재고 4, 버전 8 그대로다. 점원 B의 코드가 0개를 확인하고 다시 읽은 뒤 버전이 8이면 2로 바꿔 달라고 해 재고 2, 버전 9가 된다. 단계에 따라 0개 대신 오류를 주기도 한다. 숫자는 설명용 예시다">
<defs><marker id="iso5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="366" rx="12"/>
<text class="small" x="130" y="40">둘 다 5와 7을 읽었어요</text><rect class="box" x="250" y="20" width="64" height="34" rx="6"/><text class="chip" x="282" y="42">재고 5</text><rect class="box" x="318" y="20" width="64" height="34" rx="6"/><text class="chip" x="350" y="42">버전 7</text>
<circle class="box" cx="40" cy="98" r="20"/><use class="ic" href="#i-server" x="27" y="85" width="26" height="26"/><text class="chip" x="40" y="136">점원 A</text><path class="line" d="M64,98 L244,98" marker-end="url(#iso5)"/><text class="chip" x="154" y="86">버전 7이면 4로</text><rect class="new" x="250" y="81" width="64" height="34" rx="6"/><text class="chip" x="282" y="103">재고 4</text><rect class="new" x="318" y="81" width="64" height="34" rx="6"/><text class="chip" x="350" y="103">버전 8</text><text class="chip" x="316" y="136">바뀐 줄 1개</text>
<circle class="box" cx="40" cy="182" r="20"/><use class="ic" href="#i-server" x="27" y="169" width="26" height="26"/><text class="chip" x="40" y="220">점원 B</text><path class="line" d="M64,182 L244,182" marker-end="url(#iso5)"/><text class="chip" x="154" y="170">버전 7이면 3으로</text><rect class="box" x="250" y="165" width="64" height="34" rx="6"/><text class="chip" x="282" y="187">재고 4</text><rect class="box" x="318" y="165" width="64" height="34" rx="6"/><text class="chip" x="350" y="187">버전 8</text><text class="alert" x="316" y="220">바뀐 줄 0개</text>
<text class="small" x="200" y="248">B의 코드가 0개를 확인하고 다시 읽어요</text>
<circle class="box" cx="40" cy="280" r="20"/><use class="ic" href="#i-server" x="27" y="267" width="26" height="26"/><text class="chip" x="40" y="318">점원 B</text><path class="line" d="M64,280 L244,280" marker-end="url(#iso5)"/><text class="chip" x="154" y="268">버전 8이면 2로</text><rect class="new" x="250" y="263" width="64" height="34" rx="6"/><text class="chip" x="282" y="285">재고 2</text><rect class="new" x="318" y="263" width="64" height="34" rx="6"/><text class="chip" x="350" y="285">버전 9</text><text class="chip" x="316" y="318">바뀐 줄 1개</text>
<text class="small" x="200" y="354">단계에 따라 0개 대신 오류도 나요</text>
</svg>
<ol class="steps">
<li>버전은 개발자가 표에 만든 칸이에요</li>
<li>점원의 UPDATE가 버전 칸도 1 올려요 (예시)</li>
<li>충돌이 드물 때 쓰기 좋은 낙관적 잠금(낙관적 락)이에요</li>
</ol>
<p class="more">참고: <a href="https://learn.microsoft.com/en-us/ef/core/saving/concurrency">Microsoft: 동시성 충돌 처리</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">대기: 같은 줄을 고치는 점원은 기다려요</h2>

<section class="slide">
<h3>다른 점원이 잠근 줄은 잠금이 풀려야 고칠 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 318" role="img" aria-label="점원 B가 주문 한 줄을 고치는 시간을 위아래 같은 시간 축으로 비교한다. 위는 아무도 안 잠가서 0.01초 만에 끝난다. 아래는 점원 A가 같은 줄을 고치고 확정하지 않은 채 결제 답을 3초 기다려서 B도 3초를 기다린 뒤에야 0.01초 일한다. 시간은 설명용 예시이고 막대 길이는 실제 비율이 아니다">
<rect class="line" x="6" y="6" width="388" height="102" rx="12"/>
<text class="label center" x="200" y="28">아무도 안 잠갔을 때</text>
<circle class="box" cx="46" cy="60" r="18"/><use class="ic" href="#i-server" x="34" y="48" width="24" height="24"/><text class="chip" x="46" y="96">점원 B</text>
<rect class="new" x="86" y="48" width="20" height="24" rx="5"/><text class="chip" x="190" y="65">0.01초에 끝</text>
<rect class="line" x="6" y="116" width="388" height="196" rx="12"/>
<text class="label center" x="200" y="138">A가 UPDATE하고 확정 전일 때</text>
<circle class="box" cx="46" cy="176" r="18"/><use class="ic" href="#i-server" x="34" y="164" width="24" height="24"/><text class="chip" x="46" y="212">점원 A</text>
<circle class="box" cx="46" cy="242" r="18"/><use class="ic" href="#i-server" x="34" y="230" width="24" height="24"/><text class="chip" x="46" y="278">점원 B</text>
<rect class="kafka" x="86" y="164" width="230" height="26" rx="5"/><text class="chip" x="201" y="182">잠긴 채 결제 답 기다림</text>
<rect class="bad" x="86" y="230" width="230" height="26" rx="5"/><text class="chip" x="201" y="248">3초 동안 기다림</text>
<rect class="new" x="318" y="230" width="20" height="26" rx="5"/>
<text class="alert" x="200" y="300">B는 3초 뒤에야 0.01초 일해요</text>
<path class="rule" d="M12,112 L388,112"/></svg>
<ol class="steps">
<li>A가 고친 줄을 B도 고치려 해요 (예시)</li>
<li>A가 트랜잭션을 빨리 끝낼수록 B가 덜 기다려요</li>
<li>실행 계획만 봐선 누구를 기다리는지 몰라요</li>
</ol>
<p class="more">실행 계획은 <a href="{{ '/2026/12/11/slow-query-explain/' | relative_url }}">4편</a>에서 봐요 · 참고: <a href="https://www.postgresql.org/docs/current/explicit-locking.html">PostgreSQL: 잠금</a></p>
</section>

<section class="slide">
<h3>반대 순서로 잠그면 교착 상태가 돼요</h3>
<svg class="dg" viewBox="0 0 400 520" role="img" aria-label="점원 A와 B가 우산 줄과 장화 줄을 잠그는 두 경우를 비교한다. 위는 서로 반대 순서다. 1 A가 우산 줄을 잠그고 2 B가 장화 줄을 잠근다. 3 A는 장화 줄을, 4 B는 우산 줄을 기다려 둘 다 못 간다. 5 장부지기가 A의 묶음을 취소하면 6 B가 이어서 우산 줄을 잠근다. 취소된 A의 코드는 처음부터 다시 해야 한다. 어느 쪽이 취소될지는 예시다. 아래는 둘 다 우산부터다. 1 A가 우산 줄을 잠그고 2 B는 우산 줄을 기다린다. 3 A가 장화 줄까지 잠가 일을 끝내고 확정하면 장부지기가 B에게 우산 줄을 넘겨 B가 이어서 한다">
<defs><marker id="iso6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="262" rx="12"/>
<text class="label center" x="200" y="28">서로 반대 순서로 잠그면</text>
<circle class="box" cx="48" cy="124" r="22"/><use class="ic" href="#i-server" x="34" y="110" width="28" height="28"/><text class="chip" x="40" y="164">점원 A</text>
<circle class="box" cx="352" cy="124" r="22"/><use class="ic" href="#i-server" x="338" y="110" width="28" height="28"/><text class="chip" x="360" y="164">점원 B</text>
<rect class="box" x="150" y="46" width="100" height="32" rx="8"/><text class="chip" x="200" y="67">우산 줄</text>
<circle class="kafka" cx="200" cy="112" r="20"/><use class="ic" href="#i-user-round" x="187" y="99" width="26" height="26"/><text class="chip" x="200" y="150">장부지기</text>
<rect class="box" x="150" y="166" width="100" height="32" rx="8"/><text class="chip" x="200" y="187">장화 줄</text>
<path class="line" d="M70,112 L146,68" marker-end="url(#iso6)"/><text class="chip" x="90" y="76">① 잠금</text>
<path class="line" d="M330,136 L254,182" marker-end="url(#iso6)"/><text class="chip" x="310" y="186">② 잠금</text>
<path class="line dash" d="M70,136 L146,182" marker-end="url(#iso6)"/><text class="alert" x="90" y="188">③ 기다림</text>
<path class="line dash" d="M330,112 L254,68" marker-end="url(#iso6)"/><text class="alert" x="318" y="72">④ 기다림</text>
<path class="line" d="M176,114 L74,122" marker-end="url(#iso6)"/><text class="chip" x="134" y="104">⑤ 취소</text>
<text class="chip" x="200" y="228">⑥ B가 이어서 잠가요</text>
<text class="small" x="200" y="252">취소된 A는 처음부터 다시 해요</text>
<rect class="line" x="6" y="280" width="388" height="234" rx="12"/>
<text class="label center" x="200" y="302">둘 다 우산부터 잠그면</text>
<circle class="box" cx="48" cy="398" r="22"/><use class="ic" href="#i-server" x="34" y="384" width="28" height="28"/><text class="chip" x="40" y="438">점원 A</text>
<circle class="box" cx="352" cy="398" r="22"/><use class="ic" href="#i-server" x="338" y="384" width="28" height="28"/><text class="chip" x="360" y="438">점원 B</text>
<rect class="box" x="150" y="320" width="100" height="32" rx="8"/><text class="chip" x="200" y="341">우산 줄</text>
<circle class="kafka" cx="200" cy="386" r="20"/><use class="ic" href="#i-user-round" x="187" y="373" width="26" height="26"/><text class="chip" x="200" y="424">장부지기</text>
<rect class="box" x="150" y="440" width="100" height="32" rx="8"/><text class="chip" x="200" y="461">장화 줄</text>
<path class="line" d="M70,386 L146,342" marker-end="url(#iso6)"/><text class="chip" x="90" y="350">① 잠금</text>
<path class="line dash" d="M330,386 L254,342" marker-end="url(#iso6)"/><text class="chip" x="318" y="346">② 기다림</text>
<path class="line" d="M70,410 L146,456" marker-end="url(#iso6)"/><text class="chip" x="90" y="462">③ 잠금</text>
<text class="chip" x="200" y="498">A가 확정하면 B가 이어서 해요</text>
<path class="rule" d="M12,274 L388,274"/></svg>
<ol class="steps">
<li>서로 기다리는 게 교착 상태(데드락)예요</li>
<li>보통 장부지기가 알아채 한쪽을 취소해요</li>
<li>두 점원 모두 우산부터 잠그면 서로를 기다리지 않아요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-DEADLOCKS">PostgreSQL: 교착 상태</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 무엇을 고르고 조심해요?</h2>

<section class="slide">
<h3>덮어쓰기는 하려는 일에 맞춰 막아요</h3>
<svg class="dg" viewBox="0 0 400 274" role="img" aria-label="lost update를 막는 방법을 하려는 일에 맞춰 고른다. 첫째 더하거나 빼기만 하면 1개 빼 달라는 SQL 한 문장으로 맡긴다. 둘째 읽고 계산하는데 자주 겹치면 먼저 잠근다. 셋째 겹침이 드물거나 사람이 오래 고치면 적을 때 버전을 확인한다. Serializable 단계로 올려 막을 수도 있다">
<rect class="line" x="6" y="6" width="388" height="262" rx="12"/>
<text class="small" x="200" y="30">lost update를 막는 방법을 골라요</text>
<rect class="box" x="18" y="40" width="364" height="58" rx="10"/><circle class="new" cx="52" cy="69" r="20"/><use class="ic" href="#i-book-open" x="39" y="56" width="26" height="26"/><text class="chip" x="88" y="66" style="text-anchor:start">더하거나 빼기만 해요</text><text class="small" x="88" y="87" style="text-anchor:start">'1개 빼 줘' 한 문장으로 맡겨요</text>
<rect class="box" x="18" y="108" width="364" height="58" rx="10"/><circle class="new" cx="52" cy="137" r="20"/><use class="ic" href="#i-lock" x="39" y="124" width="26" height="26"/><text class="chip" x="88" y="134" style="text-anchor:start">읽고 계산하는데 자주 겹쳐요</text><text class="small" x="88" y="155" style="text-anchor:start">먼저 잠가요 (비관적 잠금)</text>
<rect class="box" x="18" y="176" width="364" height="58" rx="10"/><circle class="new" cx="52" cy="205" r="20"/><use class="ic" href="#i-monitor" x="39" y="192" width="26" height="26"/><text class="chip" x="88" y="202" style="text-anchor:start">겹침이 드물거나 오래 고쳐요</text><text class="small" x="88" y="223" style="text-anchor:start">적을 때 버전을 확인해요 (낙관적 잠금)</text>
<text class="small" x="200" y="256">Serializable로 올려서 막을 수도 있어요</text>
</svg>
<ol class="steps">
<li>필요한 조회 결과에 맞춰 격리 수준을 정해요</li>
<li>같은 줄을 덮어쓸 위험이 있으면 잠금이나 버전 확인을 써요</li>
<li>UPDATE 문장에 '재고 1 이상'도 적어요</li>
</ol>
<p class="more">한 문장으로 빼는 그림은 <a href="{{ '/2026/12/08/why-database/' | relative_url }}">1편 데이터베이스</a>에 있어요</p>
</section>

<section class="slide">
<h3>쓸 때는 세 가지를 조심해요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="조심할 점 세 가지. 첫째 묶음 없이 잠그며 읽으면 자동 커밋에서는 문장이 바로 확정돼 잠금도 바로 풀린다. 둘째 오류로 취소된 묶음은 읽기부터 다시 해야 한다. 셋째 격리 수준 이름이 같아도 DB마다 막는 것이 다를 수 있다">
<rect class="line" x="6" y="6" width="388" height="218" rx="12"/>
<rect class="box" x="18" y="18" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="47" r="20"/><use class="ic" href="#i-lock" x="39" y="34" width="26" height="26"/><text class="chip" x="88" y="44" style="text-anchor:start">묶음 없이 잠그며 읽기</text><text class="small" x="88" y="65" style="text-anchor:start">자동 커밋이면 잠금도 바로 풀려요</text>
<rect class="box" x="18" y="86" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="115" r="20"/><use class="ic" href="#i-x" x="39" y="102" width="26" height="26"/><text class="chip" x="88" y="112" style="text-anchor:start">오류로 취소된 묶음</text><text class="small" x="88" y="133" style="text-anchor:start">보통 저절로 다시 되지 않아요</text>
<rect class="box" x="18" y="154" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="183" r="20"/><use class="ic" href="#i-book-open" x="39" y="170" width="26" height="26"/><text class="chip" x="88" y="180" style="text-anchor:start">단계 이름만 믿기</text><text class="small" x="88" y="201" style="text-anchor:start">같은 단계도 DB마다 막는 게 달라요</text>
</svg>
<ol class="steps">
<li>점원은 읽기와 고치기를 한 묶음에 담아요</li>
<li>취소된 트랜잭션을 다시 시도할 때는 재고부터 다시 읽어요</li>
<li>내 DB 문서에서 기본 단계를 확인해요</li>
</ol>
<p class="more">DB별 동작은 DB별 특징 시리즈에서 봐요</p>
</section>
</div>

</div>
