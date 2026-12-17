---
layout: post
title: "데이터베이스는 왜 필요할까? 가게 장부로 이해하는 DB"
description: "데이터베이스(DB)란 무엇이고 왜 필요할까? 변수·파일 저장의 문제, DBMS가 하는 일, SQL·트랜잭션·제약 조건, 복제와 백업의 차이를 그림으로 설명합니다."
date: 2026-12-08 22:30:00 +0900
series: database
episode: 1
summary: "데이터베이스(DB)는 주문이나 재고 같은 데이터를 정리해 둔 가게 장부예요. 점원(앱)이 주문을 받으면 장부지기(DBMS, 데이터베이스 관리 시스템)가 주문을 기록하고 재고를 갱신해요."
youtube: m5Sgk8zg-Ds
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-x=circle-x. -->
<symbol id="i-archive" viewBox="0 0 24 24"><rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></symbol>
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-file-text" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
<symbol id="i-key-round" viewBox="0 0 24 24"><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/></symbol>
<symbol id="i-monitor" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/></symbol>
<symbol id="i-package" viewBox="0 0 24 24"><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-terminal" viewBox="0 0 24 24"><path d="M12 19h8"/><path d="m4 17 6-6-6-6"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM15 9l-6 6M9 9l6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 앱이 혼자 적으면 어긋나요</h2>

<section class="slide">
<h3>변수에만 둔 주문은 앱을 다시 켜면 사라져요</h3>
<svg class="dg" viewBox="0 0 400 306" role="img" aria-label="같은 서버 앱을 위아래로 비교한다. 위 다시 켜기 전에는 점원인 서버 앱의 메모리에 주문 1, 주문 2, 주문 3이 있다. 아래 다시 켠 뒤에는 같은 메모리의 세 칸이 모두 비어 있다">
<rect class="line" x="6" y="6" width="388" height="142" rx="12"/>
<text class="label center" x="200" y="26">앱을 다시 켜기 전</text>
<circle class="box" cx="56" cy="78" r="28"/><use class="ic" href="#i-server" x="38" y="60" width="36" height="36"/>
<text class="big" x="56" y="126">점원</text><text class="small" x="56" y="142">서버 앱</text>
<rect class="line dash" x="110" y="40" width="272" height="94" rx="10"/>
<text class="chip" x="246" y="62">앱의 메모리</text>
<rect class="new" x="122" y="78" width="76" height="36" rx="8"/><text class="chip" x="160" y="101">주문 1</text>
<rect class="new" x="208" y="78" width="76" height="36" rx="8"/><text class="chip" x="246" y="101">주문 2</text>
<rect class="new" x="294" y="78" width="76" height="36" rx="8"/><text class="chip" x="332" y="101">주문 3</text>
<rect class="line" x="6" y="158" width="388" height="142" rx="12"/>
<text class="label center" x="200" y="178">앱을 다시 켠 뒤</text>
<circle class="box" cx="56" cy="230" r="28"/><use class="ic" href="#i-server" x="38" y="212" width="36" height="36"/>
<text class="big" x="56" y="278">점원</text><text class="small" x="56" y="294">서버 앱</text>
<rect class="line dash" x="110" y="192" width="272" height="100" rx="10"/>
<text class="chip" x="246" y="214">앱의 메모리</text>
<rect class="line dash" x="122" y="228" width="76" height="36" rx="8"/>
<rect class="line dash" x="208" y="228" width="76" height="36" rx="8"/>
<rect class="line dash" x="294" y="228" width="76" height="36" rx="8"/>
<text class="alert" x="246" y="283">주문이 모두 사라졌어요</text>
<path class="rule" d="M12,153 L388,153"/></svg>
<ol class="steps">
<li>점원(서버 앱)의 변수는 메모리에만 있어요</li>
<li>코드를 고쳐 앱을 다시 켜도 변수는 비어요</li>
<li>그래서 꺼도 남는 곳(디스크)에 적어야 해요</li>
</ol>
</section>

<section class="slide">
<h3>같은 파일을 고치면 한 점원의 계산이 덮어써져요</h3>
<svg class="dg" viewBox="0 0 400 362" role="img" aria-label="우산 재고 5가 적힌 파일 하나를 점원 A와 점원 B가 함께 쓰고, 두 점원이 우산을 1개씩 판다. 1 A가 파일에서 5를 읽고 2 B도 5를 읽고 3 A가 4를 적고 4 B도 4를 적는다. 재고는 3이어야 하는데 파일에는 4가 남는다. 숫자는 설명용 예시다">
<defs><marker id="db1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="350" rx="12"/>
<path class="line dash" d="M60,104 L60,294"/><path class="line dash" d="M200,104 L200,294"/><path class="line dash" d="M340,104 L340,294"/>
<circle class="box" cx="60" cy="40" r="22"/><use class="ic" href="#i-server" x="46" y="26" width="28" height="28"/>
<circle class="box" cx="200" cy="40" r="22"/><use class="ic" href="#i-file-text" x="186" y="26" width="28" height="28"/>
<circle class="box" cx="340" cy="40" r="22"/><use class="ic" href="#i-server" x="326" y="26" width="28" height="28"/>
<text class="big" x="60" y="82">점원 A</text><text class="big" x="200" y="82">파일</text><text class="big" x="340" y="82">점원 B</text>
<text class="small" x="60" y="98">우산 1개 팔기</text><text class="small" x="200" y="98">우산 재고 5</text><text class="small" x="340" y="98">우산 1개 팔기</text>
<path class="line" d="M196,132 L66,132" marker-end="url(#db1)"/><text class="chip" x="130" y="120">① 5를 읽어요</text>
<path class="line" d="M204,178 L334,178" marker-end="url(#db1)"/><text class="chip" x="270" y="166">② 5를 읽어요</text>
<path class="line" d="M64,224 L194,224" marker-end="url(#db1)"/><text class="chip" x="130" y="212">③ 4를 적어요</text><text class="small" x="130" y="242">파일은 이제 4</text>
<path class="line" d="M336,270 L206,270" marker-end="url(#db1)"/><text class="chip" x="270" y="258">④ 4를 적어요</text><text class="small" x="270" y="288">파일은 또 4</text>
<rect class="bad" x="66" y="304" width="268" height="40" rx="8"/><text class="chip" x="200" y="329">3이어야 하는데 4가 남아요</text>
<circle class="packet" r="5"><animateMotion dur="6s" repeatCount="indefinite" path="M196,132 L66,132 M204,178 L334,178 M64,224 L194,224 M336,270 L206,270"/></circle>
</svg>
<ol class="steps">
<li>손님 둘의 주문이 거의 동시에 온 상황이에요</li>
<li>두 점원 모두 재고 5개에서 1개를 빼고 4개를 적어요 (예시)</li>
<li>한 명씩 고치게 하는 코드를 직접 짜야 해요</li>
</ol>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>이 시리즈에서 주로 보는 표 모양 데이터베이스(관계형 데이터베이스)의 바탕은 IBM 연구원 <b>에드거 코드(Edgar F. Codd)</b>가 1970년에 발표한 논문이에요.</p>
<p>데이터가 컴퓨터 안에 어떤 구조로 저장됐는지 몰라도 원하는 정보를 꺼낼 수 있게 하자는 생각이었어요.</p>
<p>참고: <a href="https://www.ibm.com/history/relational-database">IBM 역사: 관계형 데이터베이스</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">장부지기: 장부를 한곳에서 맡아요</h2>

<section class="slide">
<h3>데이터베이스는 장부지기가 맡은 장부예요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="점원 A와 점원 B라는 두 서버 앱이 장부를 직접 만지지 않고 장부지기인 DBMS에게 부탁하고, 장부지기만 장부인 데이터베이스를 읽고 쓴다">
<defs><marker id="db2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<circle class="box" cx="52" cy="60" r="24"/><use class="ic" href="#i-server" x="36" y="44" width="32" height="32"/>
<text class="big" x="52" y="104">점원 A</text><text class="small" x="52" y="122">서버 앱</text>
<circle class="box" cx="52" cy="168" r="24"/><use class="ic" href="#i-server" x="36" y="152" width="32" height="32"/>
<text class="big" x="52" y="212">점원 B</text><text class="small" x="52" y="230">서버 앱</text>
<path class="line" d="M80,68 L154,106" marker-end="url(#db2)"/><text class="chip" x="146" y="72">부탁해요</text>
<path class="line" d="M80,160 L154,130" marker-end="url(#db2)"/><text class="chip" x="138" y="165">부탁해요</text>
<circle class="kafka" cx="200" cy="118" r="42"/><use class="ic" href="#i-user-round" x="174" y="92" width="52" height="52"/>
<text class="big" x="200" y="186">장부지기</text><text class="small" x="200" y="204">DBMS</text>
<path class="line" d="M246,118 L306,118" marker-end="url(#db2)"/><text class="chip" x="276" y="106">읽고 써요</text>
<circle class="new" cx="342" cy="118" r="32"/><use class="ic" href="#i-book-open" x="320" y="96" width="44" height="44"/>
<text class="big" x="342" y="176">장부</text><text class="small" x="342" y="194">데이터베이스</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M80,68 L154,106 M246,118 L306,118"/></circle>
</svg>
<ol class="steps">
<li>장부지기(DBMS)는 DB를 관리하는 프로그램이에요</li>
<li>일상에서 DB는 장부지기까지 뜻하기도 해요</li>
<li>SQLite처럼 앱 안에 든 장부지기도 있어요</li>
</ol>
<p class="more">참고: <a href="https://docs.oracle.com/en/database/oracle/oracle-database/19/cncpt/introduction-to-oracle-database.html">Oracle: 데이터베이스와 DBMS</a> · <a href="https://www.sqlite.org/about.html">SQLite 소개</a></p>
</section>

<section class="slide">
<h3>손님이 주문하면 점원이 장부에 기록을 요청해요</h3>
<svg class="dg" viewBox="0 0 400 352" role="img" aria-label="1 손님의 브라우저가 서버 앱인 점원에게 HTTP로 주문하고 2 점원이 장부지기인 DBMS에게 SQL로 적어 달라고 하고 3 장부지기가 장부인 데이터베이스에 적고 4 장부지기가 점원에게 적었다고 답하고 5 점원이 손님에게 주문 완료를 알려 주는 순서 그림">
<defs><marker id="db3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="340" rx="12"/>
<path class="line dash" d="M48,102 L48,336"/><path class="line dash" d="M150,102 L150,336"/><path class="line dash" d="M252,102 L252,336"/><path class="line dash" d="M352,102 L352,336"/>
<circle class="me" cx="48" cy="38" r="22"/><use class="ic" href="#i-monitor" x="34" y="24" width="28" height="28"/>
<circle class="box" cx="150" cy="38" r="22"/><use class="ic" href="#i-server" x="136" y="24" width="28" height="28"/>
<circle class="kafka" cx="252" cy="38" r="22"/><use class="ic" href="#i-user-round" x="238" y="24" width="28" height="28"/>
<circle class="new" cx="352" cy="38" r="22"/><use class="ic" href="#i-book-open" x="338" y="24" width="28" height="28"/>
<text class="big" x="48" y="80">손님</text><text class="big" x="150" y="80">점원</text><text class="big" x="252" y="80">장부지기</text><text class="big" x="352" y="80">장부</text>
<text class="small" x="48" y="96">브라우저</text><text class="small" x="150" y="96">서버 앱</text><text class="small" x="252" y="96">DBMS</text><text class="small" x="352" y="96">데이터베이스</text>
<path class="line" d="M52,134 L144,134" marker-end="url(#db3)"/><text class="chip" x="99" y="122">① 주문해요</text><text class="small" x="99" y="152">HTTP</text>
<path class="line" d="M154,184 L246,184" marker-end="url(#db3)"/><text class="chip" x="201" y="172">② 주문 적어</text><text class="small" x="201" y="202">SQL</text>
<path class="line" d="M256,230 L346,230" marker-end="url(#db3)"/><text class="chip" x="302" y="218">③ 적어요</text>
<path class="line" d="M246,276 L156,276" marker-end="url(#db3)"/><text class="chip" x="201" y="264">④ 적었어요</text>
<path class="line" d="M144,322 L54,322" marker-end="url(#db3)"/><text class="chip" x="99" y="310">⑤ 주문 완료</text>
<circle class="packet" r="5"><animateMotion dur="7s" repeatCount="indefinite" path="M52,134 L144,134 M154,184 L246,184 M256,230 L346,230 M246,276 L156,276 M144,322 L54,322"/></circle>
</svg>
<ol class="steps">
<li>보통 브라우저는 장부지기에게 직접 말하지 않아요</li>
<li>점원이 손님의 로그인을 확인하고 주문 저장을 요청해요</li>
</ol>
<p class="more">브라우저와 서버가 말하는 법은 <a href="{{ '/2026/11/18/http-request-response/' | relative_url }}">네트워크 HTTP 편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>SQL로는 무엇이 필요한지만 말해요</h3>
<svg class="dg" viewBox="0 0 400 296" role="img" aria-label="점원이 장부지기에게 우산이 몇 개냐고 SQL 문장 SELECT stock FROM products WHERE name = '우산'으로 묻고 5개라는 답을 받는다. 장부지기는 이름과 재고 열이 있는 상품 표에서 우산 5, 장화 2 중 우산 줄을 찾는다. 숫자는 설명용 예시다">
<defs><marker id="db4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="284" rx="12"/>
<circle class="box" cx="50" cy="66" r="28"/><use class="ic" href="#i-server" x="32" y="48" width="36" height="36"/>
<text class="big" x="50" y="116">점원</text>
<circle class="kafka" cx="342" cy="66" r="32"/><use class="ic" href="#i-user-round" x="322" y="46" width="40" height="40"/>
<text class="big" x="342" y="120">장부지기</text>
<path class="line" d="M84,48 L302,48" marker-end="url(#db4)"/><text class="chip" x="193" y="36">우산이 몇 개야?</text>
<text class="mono" x="193" y="68" style="text-anchor:middle;font-size:13px">SELECT stock FROM products</text>
<text class="mono" x="193" y="86" style="text-anchor:middle;font-size:13px">WHERE name = '우산'</text>
<path class="line" d="M302,108 L84,108" marker-end="url(#db4)"/><text class="chip" x="193" y="128">5개예요</text>
<path class="line" d="M336,130 L314,170" marker-end="url(#db4)"/><text class="chip" x="338" y="162" style="text-anchor:start">찾아요</text>
<rect class="box" x="90" y="148" width="220" height="130" rx="10"/>
<text class="label center" x="200" y="170">상품 표(products)</text>
<text class="small" x="146" y="198">이름(name)</text><text class="small" x="254" y="198">재고(stock)</text>
<rect class="kafka" x="102" y="208" width="196" height="28" rx="6"/>
<text class="chip" x="146" y="227">우산</text><text class="chip" x="254" y="227">5</text>
<text class="chip" x="146" y="261">장화</text><text class="chip" x="254" y="261">2</text>
</svg>
<ol class="steps">
<li>SQL은 데이터베이스에 부탁하는 언어예요</li>
<li>장부지기가 우산을 찾아 재고가 5개라고 알려 줘요 (예시)</li>
<li>장부 속 데이터는 표(테이블)로 정리해요</li>
</ol>
<p class="more">표와 키는 2편, 빨리 찾는 법은 3·4편에서 다뤄요 · 참고: <a href="https://docs.oracle.com/en/database/oracle/oracle-database/19/cncpt/introduction-to-oracle-database.html">Oracle: SQL은 원하는 결과를 말해요</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">약속: 장부지기가 대신 지켜 줘요</h2>

<section class="slide">
<h3>재고를 빼 달라면 장부지기가 차례로 빼요</h3>
<svg class="dg" viewBox="0 0 400 396" role="img" aria-label="재고 5에서 점원 A와 B가 거의 동시에 부탁하는 두 경우를 비교한다. 위는 둘 다 5를 읽고 계산한 4로 적어 달라고 해서 장부가 5, 4, 4가 되고 한 개가 틀린다. 아래는 둘 다 1을 빼 달라고 해서 장부지기가 차례로 빼 5, 4, 3이 된다. 숫자는 설명용 예시다">
<defs><marker id="db5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="188" rx="12"/>
<text class="label center" x="200" y="26">계산한 숫자를 적어 달라면</text><text class="small" x="200" y="46">먼저 둘 다 5를 읽었어요</text>
<circle class="box" cx="44" cy="68" r="18"/><use class="ic" href="#i-server" x="32" y="56" width="24" height="24"/><text class="chip" x="44" y="102">점원 A</text>
<circle class="box" cx="44" cy="144" r="18"/><use class="ic" href="#i-server" x="32" y="132" width="24" height="24"/><text class="chip" x="44" y="178">점원 B</text>
<path class="line" d="M66,70 L172,98" marker-end="url(#db5)"/><text class="chip" x="132" y="70">4로 적어</text>
<path class="line" d="M66,142 L172,116" marker-end="url(#db5)"/><text class="chip" x="132" y="152">4로 적어</text>
<circle class="kafka" cx="200" cy="106" r="24"/><use class="ic" href="#i-user-round" x="185" y="91" width="30" height="30"/><text class="chip" x="200" y="148">장부지기</text>
<path class="line" d="M228,106 L274,106" marker-end="url(#db5)"/><text class="chip" x="251" y="96">적어요</text>
<rect class="bad" x="278" y="78" width="106" height="56" rx="8"/><text class="chip" x="331" y="101">재고 5→4→4</text><text class="alert" x="331" y="123">3이어야 해요</text>
<rect class="line" x="6" y="202" width="388" height="188" rx="12"/>
<text class="label center" x="200" y="222">하나 빼 달라면</text><text class="small" x="200" y="242">숫자는 장부지기가 계산해요</text>
<circle class="box" cx="44" cy="264" r="18"/><use class="ic" href="#i-server" x="32" y="252" width="24" height="24"/><text class="chip" x="44" y="298">점원 A</text>
<circle class="box" cx="44" cy="340" r="18"/><use class="ic" href="#i-server" x="32" y="328" width="24" height="24"/><text class="chip" x="44" y="374">점원 B</text>
<path class="line" d="M66,266 L172,294" marker-end="url(#db5)"/><text class="chip" x="132" y="266">① 1 빼 줘</text>
<path class="line" d="M66,338 L172,312" marker-end="url(#db5)"/><text class="chip" x="132" y="348">② 1 빼 줘</text>
<circle class="kafka" cx="200" cy="302" r="24"/><use class="ic" href="#i-user-round" x="185" y="287" width="30" height="30"/><text class="chip" x="200" y="344">장부지기</text>
<path class="line" d="M228,302 L274,302" marker-end="url(#db5)"/><text class="chip" x="251" y="292">빼요</text>
<rect class="new" x="278" y="274" width="106" height="56" rx="8"/><text class="chip" x="331" y="297">재고 5→4→3</text><text class="chip" x="331" y="319">맞아요</text>
<path class="rule" d="M12,198 L388,198"/></svg>
<ol class="steps">
<li>두 점원이 모두 4개로 바꿔 달라고 하면 4개가 남아요</li>
<li>DB가 5개에서 두 번 빼면 3개가 남아요 (예시)</li>
<li>설정에 따라 두 번째 점원은 오류를 받고 다시 요청해요</li>
</ol>
<p class="more">읽은 뒤 계산해야 할 때의 방법은 <a href="{{ '/2026/12/13/isolation-lock/' | relative_url }}">6편</a>에서 다뤄요 · 참고: <a href="https://www.postgresql.org/docs/current/transaction-iso.html">PostgreSQL: 같은 줄을 함께 고칠 때(기본 격리 수준)</a></p>
</section>

<section class="slide">
<h3>묶어 맡긴 일은 전부 되거나 전부 안 돼요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="점원이 주문 적기를 장부지기에게 맡긴 뒤 재고 빼기를 맡기기 전에 죽는다. 주문 적기와 재고 빼기 사이에서 앱이 멈춘 두 경우를 비교한다. 위 따로 맡기면 주문 적기는 남고 재고 빼기는 안 되어 주문은 있는데 재고는 그대로다. 아래 한 묶음으로 맡기면 주문 적기도 취소되고 재고 빼기도 안 되어 둘 다 처음 그대로다">
<defs><marker id="db9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="150" rx="12"/>
<text class="label center" x="200" y="28">따로 맡기면</text>
<circle class="box" cx="44" cy="84" r="22"/><use class="ic" href="#i-server" x="30" y="70" width="28" height="28"/><text class="alert" x="44" y="128">점원 죽음</text>
<path class="line" d="M68,62 L154,62" marker-end="url(#db9)"/><text class="chip" x="113" y="52">① 주문 적어</text>
<path class="line" d="M68,110 L108,110"/><circle class="bad" cx="118" cy="110" r="9"/><use class="ic" href="#i-x" x="112" y="104" width="12" height="12"/><text class="chip" x="113" y="96">② 재고 빼</text>
<circle class="kafka" cx="180" cy="84" r="22"/><use class="ic" href="#i-user-round" x="166" y="70" width="28" height="28"/><text class="chip" x="180" y="128">장부지기</text>
<path class="line" d="M206,84 L254,84" marker-end="url(#db9)"/><text class="chip" x="230" y="74">적어요</text>
<rect class="new" x="258" y="44" width="124" height="36" rx="8"/><text class="chip" x="320" y="67">주문 남음</text>
<rect class="box" x="258" y="90" width="124" height="36" rx="8"/><text class="chip" x="320" y="113">재고 5 그대로</text>
<text class="alert" x="200" y="148">주문은 있는데 재고는 안 빠졌어요</text>
<rect class="line" x="6" y="164" width="388" height="150" rx="12"/>
<text class="label center" x="200" y="186">한 묶음으로 맡기면</text>
<rect class="line dash" x="70" y="198" width="86" height="82" rx="8"/>
<circle class="box" cx="44" cy="242" r="22"/><use class="ic" href="#i-server" x="30" y="228" width="28" height="28"/><text class="alert" x="44" y="286">점원 죽음</text>
<path class="line" d="M68,220 L154,220" marker-end="url(#db9)"/><text class="chip" x="113" y="210">① 주문 적어</text>
<path class="line" d="M68,268 L108,268"/><circle class="bad" cx="118" cy="268" r="9"/><use class="ic" href="#i-x" x="112" y="262" width="12" height="12"/><text class="chip" x="113" y="254">② 재고 빼</text>
<circle class="kafka" cx="180" cy="242" r="22"/><use class="ic" href="#i-user-round" x="166" y="228" width="28" height="28"/><text class="chip" x="180" y="286">장부지기</text>
<path class="line" d="M206,242 L254,242" marker-end="url(#db9)"/><text class="chip" x="230" y="232">취소해요</text>
<rect class="line dash" x="258" y="202" width="124" height="36" rx="8"/><text class="chip" x="320" y="225">주문 취소</text>
<rect class="box" x="258" y="248" width="124" height="36" rx="8"/><text class="chip" x="320" y="271">재고 5 그대로</text>
<text class="chip" x="200" y="306">둘 다 처음 상태로 돌아가요</text>
<path class="rule" d="M12,160 L388,160"/></svg>
<ol class="steps">
<li>함께 성공해야 할 일의 묶음이 트랜잭션이에요</li>
<li>점원이 장부지기에게 시작과 끝을 말해요</li>
<li>점원 앱이 확정 전에 꺼지면 장부지기가 변경을 취소해요</li>
</ol>
<p class="more">자세한 약속(ACID)은 <a href="{{ '/2026/12/13/transaction-acid/' | relative_url }}">5편</a>에서 다뤄요 · 참고: <a href="https://www.postgresql.org/docs/current/tutorial-transactions.html">PostgreSQL: 트랜잭션</a></p>
</section>

<section class="slide">
<h3>저장했다고 답한 주문은 서버가 꺼져도 남아요</h3>
<svg class="dg" viewBox="0 0 400 344" role="img" aria-label="1 점원이 장부지기에게 주문을 적어 달라고 하고 2 장부지기가 디스크의 장부에 남기고 3 점원에게 저장했다고 답한다. 4 그 뒤 DB 서버의 전원이 꺼진다. 5 다시 켜도 주문이 장부에 남아 있다">
<defs><marker id="db6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="332" rx="12"/>
<path class="line dash" d="M64,104 L64,232"/><path class="line dash" d="M204,104 L204,232"/><path class="line dash" d="M342,104 L342,232"/>
<circle class="box" cx="64" cy="38" r="22"/><use class="ic" href="#i-server" x="50" y="24" width="28" height="28"/>
<circle class="kafka" cx="204" cy="38" r="22"/><use class="ic" href="#i-user-round" x="190" y="24" width="28" height="28"/>
<circle class="new" cx="342" cy="38" r="22"/><use class="ic" href="#i-book-open" x="328" y="24" width="28" height="28"/>
<text class="big" x="64" y="80">점원</text><text class="big" x="204" y="80">장부지기</text><text class="big" x="342" y="80">장부</text>
<text class="small" x="342" y="96">디스크</text>
<path class="line" d="M68,134 L198,134" marker-end="url(#db6)"/><text class="chip" x="134" y="122">① 주문 적어 줘</text>
<path class="line" d="M208,176 L336,176" marker-end="url(#db6)"/><text class="chip" x="273" y="164">② 디스크에 남겨요</text>
<path class="line" d="M198,218 L70,218" marker-end="url(#db6)"/><text class="chip" x="134" y="206">③ 저장했어요</text>
<rect class="bad" x="60" y="244" width="280" height="36" rx="8"/><text class="chip" x="200" y="267">④ DB 서버의 전원이 꺼져요</text>
<rect class="new" x="60" y="290" width="280" height="36" rx="8"/><text class="chip" x="200" y="313">⑤ 다시 켜도 주문이 있어요</text>
<circle class="packet" r="5"><animateMotion dur="4.5s" repeatCount="indefinite" path="M68,134 L198,134 M208,176 L336,176 M198,218 L70,218"/></circle>
</svg>
<ol class="steps">
<li>장부지기는 디스크에 남긴 뒤에 답해요</li>
<li>설정에 따라 최근 주문은 사라질 수도 있어요</li>
<li>디스크가 망가지는 일은 따로 대비해야 해요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/tutorial-transactions.html">PostgreSQL: 끝난 트랜잭션은 남아요</a> · <a href="https://www.postgresql.org/docs/current/wal-async-commit.html">먼저 답하는 설정</a></p>
</section>

<section class="slide">
<h3>규칙에 어긋난 기록은 장부지기가 거절해요</h3>
<svg class="dg" viewBox="0 0 400 168" role="img" aria-label="점원이 재고를 -1로 바꿔 달라고 하지만 장부지기는 재고는 0 이상이라는 표의 규칙을 보고 거절해 점원에게 오류를 돌려준다">
<defs><marker id="db7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="156" rx="12"/>
<circle class="box" cx="48" cy="82" r="28"/><use class="ic" href="#i-server" x="30" y="64" width="36" height="36"/>
<text class="big" x="48" y="134">점원</text>
<path class="line" d="M82,66 L196,66" marker-end="url(#db7)"/><text class="chip" x="139" y="42">재고를 -1로</text>
<circle class="bad" cx="139" cy="66" r="11"/><use class="ic" href="#i-x" x="131" y="58" width="16" height="16"/>
<path class="line" d="M196,100 L82,100" marker-end="url(#db7)"/><text class="alert" x="139" y="122">오류를 돌려줘요</text>
<circle class="kafka" cx="234" cy="82" r="32"/><use class="ic" href="#i-user-round" x="214" y="62" width="40" height="40"/>
<text class="big" x="234" y="136">장부지기</text>
<text class="chip" x="338" y="46">표의 규칙</text>
<rect class="new" x="292" y="58" width="92" height="48" rx="8"/><text class="chip" x="338" y="80">재고는</text><text class="chip" x="338" y="98">0 이상</text>
</svg>
<ol class="steps">
<li>개발자가 표에 적어 둔 규칙(제약 조건)이에요</li>
<li>재고가 0인데 하나 더 팔려 해도 막아 줘요</li>
<li>규칙을 적지 않으면 -1도 그대로 저장돼요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/ddl-constraints.html">PostgreSQL: 제약 조건</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>사본 서버가 있어도 백업은 따로 필요해요</h3>
<svg class="dg" viewBox="0 0 400 312" role="img" aria-label="실수로 주문을 지운 두 경우를 비교한다. 위 복제에서는 원본 장부에서 지운 일을 사본 장부가 바로 따라 해서 두 곳 모두 주문이 없다. 아래 백업에서는 원본 장부에는 주문이 없지만 어제 떠 둔 백업에는 주문이 남아 있다">
<defs><marker id="db8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="146" rx="12"/>
<text class="label center" x="200" y="26">복제: 곧 따라 적어요</text>
<circle class="box" cx="72" cy="72" r="26"/><use class="ic" href="#i-book-open" x="55" y="55" width="34" height="34"/>
<text class="big" x="72" y="120">원본 서버</text><text class="alert" x="72" y="140">실수로 지움</text>
<path class="line" d="M102,72 L294,72" marker-end="url(#db8)"/><text class="chip" x="200" y="60">지운 것도 보내요</text>
<circle class="box" cx="328" cy="72" r="26"/><use class="ic" href="#i-book-open" x="311" y="55" width="34" height="34"/>
<text class="big" x="328" y="120">사본 서버</text><text class="alert" x="328" y="140">주문이 없음</text>
<rect class="line" x="6" y="160" width="388" height="146" rx="12"/>
<text class="label center" x="200" y="180">백업: 어제 것을 보관해요</text>
<circle class="box" cx="72" cy="226" r="26"/><use class="ic" href="#i-book-open" x="55" y="209" width="34" height="34"/>
<text class="big" x="72" y="274">원본</text><text class="alert" x="72" y="294">오늘 실수로 지움</text>
<path class="line dash" d="M102,226 L294,226" marker-end="url(#db8)"/><text class="chip" x="200" y="214">어제 한 번 복사</text>
<circle class="new" cx="328" cy="226" r="26"/><use class="ic" href="#i-archive" x="311" y="209" width="34" height="34"/>
<text class="big" x="328" y="274">백업</text><text class="chip" x="328" y="294">주문이 있음</text>
<path class="rule" d="M12,156 L388,156"/></svg>
<ol class="steps">
<li>원본에서 주문을 지우면 사본에서도 그 주문이 지워져요</li>
<li>백업을 복원하면 지운 주문을 되찾을 수 있어요</li>
<li>백업을 만든 뒤에 들어온 주문은 거기서 복원할 수 없어요</li>
</ol>
<p class="more">복제와 장애 복구는 <a href="{{ '/2026/12/13/replication-failover/' | relative_url }}">7편</a>에서 다뤄요 · 참고: <a href="https://www.postgresql.org/docs/current/backup.html">PostgreSQL: 백업과 복원</a></p>
</section>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="왼쪽 데이터베이스를 쓰는 경우는 꺼도 남아야 하는 주문, 여럿이 함께 고치는 재고, 조건으로 골라 보는 목록이다. 오른쪽 없어도 되는 경우는 사라져도 되는 화면 상태, 큰 영상 파일 자체, 앱에 넣어 두는 고정 문구다">
<rect class="line" x="6" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="101" y="32">DB를 써요</text>
<rect class="new" x="18" y="50" width="166" height="42" rx="8"/><text class="chip" x="101" y="76">꺼도 남을 주문</text>
<rect class="new" x="18" y="102" width="166" height="42" rx="8"/><text class="chip" x="101" y="128">함께 고치는 재고</text>
<rect class="new" x="18" y="154" width="166" height="42" rx="8"/><text class="chip" x="101" y="180">골라 보는 주문 목록</text>
<rect class="line" x="204" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="299" y="32">DB가 없어도 돼요</text>
<rect class="box" x="216" y="50" width="166" height="42" rx="8"/><text class="chip" x="299" y="76">메뉴를 펼쳤는지 여부</text>
<rect class="box" x="216" y="102" width="166" height="42" rx="8"/><text class="chip" x="299" y="128">큰 영상 파일</text>
<rect class="box" x="216" y="154" width="166" height="42" rx="8"/><text class="chip" x="299" y="180">바뀌지 않는 안내 문구</text>
<path class="rule" d="M200,12 L200,212"/></svg>
<ol class="steps">
<li>영상은 파일 저장소에 두고 위치만 적기도 해요</li>
</ol>
<p class="more">자주 읽는 값의 복사본은 <a href="{{ '/2026/11/16/why-cache/' | relative_url }}">Redis 캐시</a> · 데이터가 서버 한 대에 안 담길 때는 <a href="{{ '/2026/12/13/partitioning-sharding/' | relative_url }}">8편</a>에서 다뤄요</p>
</section>

<section class="slide">
<h3>쓸 때는 세 가지를 조심해요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="조심할 점 세 가지. 첫째 접속 비밀번호를 브라우저 코드에 적으면 누구나 볼 수 있다. 둘째 사용자 입력을 SQL에 이어 붙이면 명령이 될 수 있다. 셋째 컨테이너에 띄운 DB의 볼륨 밖 데이터는 컨테이너와 함께 지워진다">
<rect class="line" x="6" y="6" width="388" height="218" rx="12"/>
<rect class="box" x="18" y="18" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="47" r="20"/><use class="ic" href="#i-key-round" x="39" y="34" width="26" height="26"/><text class="big" x="88" y="44" style="text-anchor:start">접속 비밀번호</text><text class="chip" x="88" y="65" style="text-anchor:start">브라우저 코드에 적으면 누구나 봐요</text>
<rect class="box" x="18" y="86" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="115" r="20"/><use class="ic" href="#i-terminal" x="39" y="102" width="26" height="26"/><text class="big" x="88" y="112" style="text-anchor:start">사용자 입력</text><text class="chip" x="88" y="133" style="text-anchor:start">SQL에 이어 붙이면 명령이 될 수 있어요</text>
<rect class="box" x="18" y="154" width="364" height="58" rx="10"/><circle class="bad" cx="52" cy="183" r="20"/><use class="ic" href="#i-package" x="39" y="170" width="26" height="26"/><text class="big" x="88" y="180" style="text-anchor:start">컨테이너 속 DB</text><text class="chip" x="88" y="201" style="text-anchor:start">컨테이너를 지우면 함께 사라져요</text>
</svg>
<ol class="steps">
<li>개발자는 비밀번호를 서버 쪽에만 둬요</li>
<li>입력값은 SQL 문장과 따로 넘겨요 (파라미터)</li>
<li>DB 데이터는 볼륨(바깥 저장 공간)에 둬요</li>
</ol>
<p class="more">볼륨은 <a href="{{ '/2026/11/15/docker-volume/' | relative_url }}">Docker 볼륨 편</a> · 참고: <a href="https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html">OWASP: SQL 인젝션(입력이 명령이 되는 공격) 막기</a></p>
</section>
</div>

</div>
