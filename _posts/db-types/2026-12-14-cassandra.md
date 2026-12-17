---
layout: post
title: "Cassandra(카산드라)는 어떤 DB일까? 가게 장부로 이해하는 분산 DB"
description: "Apache Cassandra(카산드라)란 무엇이고 언제 쓸까요? 대표 없는 분산 NoSQL(와이드 컬럼) DB, 파티션 키, 복제, 일관성 수준, 힌트, 툼스톤, DynamoDB와의 차이를 그림으로 이해해요."
date: 2026-12-14 11:10:00 +0900
series: db-types
episode: 8
summary: "Cassandra(카산드라)는 대표 없는 장부지기들이 장부를 나눠 맡는 분산 DB예요. 여러 서버가 주문을 나눠 받아요. 손님별로 찾을지 상품별로 찾을지에 따라 표를 따로 만들어요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-server" viewBox="0 0 24 24"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-power" viewBox="0 0 24 24"><path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/></symbol>
<symbol id="i-cloud" viewBox="0 0 24 24"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></symbol>
<symbol id="i-file-text" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 장부지기 한 명은 벅차요</h2>

<section class="slide">
<h3>주문이 몰리면 장부지기 혼자 다 적기 어려워요</h3>
<svg class="dg" viewBox="0 0 400 296" role="img" aria-label="점원인 앱 1, 2, 3이 서버 한 대에 있는 장부지기에게 주문을 보낸다. 장부지기 앞에는 아직 못 적은 대기 주문 세 건이 밀려 있고, 장부지기 혼자 장부에 적는다">
<defs><marker id="cs1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="284" rx="12"/>
<circle class="box" cx="40" cy="70" r="20"/><use class="ic" href="#i-server" x="27" y="57" width="27" height="27"/>
<text class="chip" x="40" y="108">점원 1</text>
<circle class="box" cx="40" cy="154" r="20"/><use class="ic" href="#i-server" x="27" y="141" width="27" height="27"/>
<text class="chip" x="40" y="192">점원 2</text>
<circle class="box" cx="40" cy="238" r="20"/><use class="ic" href="#i-server" x="27" y="225" width="27" height="27"/>
<text class="chip" x="40" y="276">점원 3</text>
<rect class="bad" x="106" y="84" width="72" height="36" rx="6"/>
<text class="chip" x="142" y="107">대기 주문</text>
<rect class="bad" x="106" y="136" width="72" height="36" rx="6"/>
<text class="chip" x="142" y="159">대기 주문</text>
<rect class="bad" x="106" y="188" width="72" height="36" rx="6"/>
<text class="chip" x="142" y="211">대기 주문</text>
<rect class="line dash" x="206" y="54" width="180" height="208" rx="10"/>
<text class="chip" x="296" y="78">서버 한 대</text>
<circle class="bad" cx="246" cy="154" r="30"/><use class="ic" href="#i-user-round" x="226" y="134" width="40" height="40"/>
<text class="chip" x="246" y="208">장부지기</text>
<text class="alert" x="260" y="240">혼자 적어요</text>
<circle class="new" cx="350" cy="154" r="26"/><use class="ic" href="#i-book-open" x="333" y="137" width="35" height="35"/>
<text class="chip" x="350" y="208">장부</text>
<path class="line" d="M64,76 L102,96" marker-end="url(#cs1)"/>
<path class="line" d="M64,154 L102,154" marker-end="url(#cs1)"/>
<path class="line" d="M64,232 L102,212" marker-end="url(#cs1)"/>
<path class="line" d="M180,154 L212,154" marker-end="url(#cs1)"/>
<path class="line" d="M278,154 L320,154" marker-end="url(#cs1)"/>
<text class="small" x="84" y="40">주문을 보내요</text>
</svg>
<ol class="steps">
<li>점원(앱)이 장부지기(DBMS)에게 주문을 맡겨요</li>
<li>이 글의 장부지기는 서버 한 대(노드)예요</li>
<li>서버 한 대의 성능을 높이는 데는 한계가 있어요</li>
</ol>
</section>

<section class="slide">
<h3>사본을 둬도 새 주문은 대표에게 몰려요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="위아래 비교. 대표와 사본 장부지기를 둔 방식에서 평소에는 점원의 새 주문이 모두 대표에게 몰려 대기 주문이 생기고, 대표가 사본 장부지기에게 복사한다. 대표가 꺼지면 새 대표를 정하는 동안 점원의 새 주문은 적히지 못한다">
<defs><marker id="cs2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="150" rx="12"/>
<text class="label center" x="200" y="30">평소: 주문은 대표에게 몰려요</text>
<circle class="box" cx="38" cy="82" r="22"/><use class="ic" href="#i-server" x="24" y="68" width="29" height="29"/>
<text class="chip" x="38" y="130">점원(앱)</text>
<rect class="bad" x="92" y="64" width="76" height="36" rx="6"/>
<text class="chip" x="130" y="87">대기 주문</text>
<circle class="kafka" cx="214" cy="82" r="26"/><use class="ic" href="#i-user-round" x="197" y="65" width="35" height="35"/>
<text class="chip" x="214" y="132">대표 장부지기</text>
<circle class="box" cx="340" cy="82" r="24"/><use class="ic" href="#i-user-round" x="324" y="66" width="32" height="32"/>
<text class="chip" x="340" y="130">사본 장부지기</text>
<path class="line" d="M62,82 L88,82" marker-end="url(#cs2)"/>
<path class="line" d="M170,82 L184,82" marker-end="url(#cs2)"/>
<path class="line" d="M242,82 L312,82" marker-end="url(#cs2)"/>
<text class="chip" x="278" y="70">복사</text>
<rect class="line" x="6" y="166" width="388" height="158" rx="12"/>
<text class="label center" x="200" y="190">새 대표를 정하는 동안</text>
<circle class="box" cx="54" cy="246" r="24"/><use class="ic" href="#i-server" x="38" y="230" width="32" height="32"/>
<text class="chip" x="54" y="294">점원(앱)</text>
<circle class="bad blink" cx="200" cy="246" r="26"/><use class="ic" href="#i-power" x="183" y="229" width="35" height="35"/>
<text class="alert" x="200" y="296">대표 꺼짐</text>
<circle class="box" cx="336" cy="246" r="24"/><use class="ic" href="#i-user-round" x="320" y="230" width="32" height="32"/>
<text class="chip" x="336" y="294">사본 장부지기</text>
<path class="line dash" d="M82,246 L152,246"/>
<text class="alert" x="164" y="251">✕</text>
<text class="chip" x="118" y="234">새 주문</text>
<path class="rule" d="M12,161 L388,161"/>
</svg>
<ol class="steps">
<li>다른 서버에도 같은 장부를 복사해 둬요</li>
<li>사본이 늘어도 주문은 대표만 받아요</li>
<li>새 대표가 정해지기 전엔 주문을 못 적어요</li>
</ol>
<p class="more"><a href="{{ '/2026/12/14/mongodb/' | relative_url }}">7편 MongoDB</a>처럼 장부를 조각으로 나눠도 조각마다 대표가 있어요 · 참고: <a href="https://www.mongodb.com/docs/manual/core/sharded-cluster-shards/">MongoDB 샤드</a></p>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>2008년 페이스북에서 받은 편지함 검색에 쓰려고 만들었어요. 논문을 쓴 사람은 아비나시 락슈만(Avinash Lakshman)과 프라샨트 말릭(Prashant Malik)이에요.</p>
<p>나눠 담고 사본을 두는 방법은 아마존의 Dynamo(DynamoDB와는 다른 것)에서, 저장하는 구조는 구글의 Bigtable에서 가져왔어요. 2009년 아파치 재단에 들어가 2010년 2월 정식 프로젝트가 됐어요.</p>
<p>참고: <a href="https://www.cs.cornell.edu/projects/ladis2009/papers/lakshman-ladis2009.pdf">Cassandra 논문</a> · <a href="https://cassandra.apache.org/doc/latest/cassandra/architecture/overview.html">Cassandra 구조 개요</a> · <a href="https://news.apache.org/foundation/entry/the_apache_software_foundation_announces55">아파치 재단 발표</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정체: 대표 없이 함께 맡아요</h2>

<section class="slide">
<h3>Cassandra(카산드라)는 대표 없는 분산 DB예요</h3>
<svg class="dg" viewBox="0 0 400 318" role="img" aria-label="Apache Cassandra의 장부지기 1, 2, 3, 4가 대표 없이 장부 조각을 하나씩 맡는다. 고리는 조각을 맡는 순서를 나타낸다. 점원인 앱은 그중 아무에게나 주문을 보낸다. 그림에서는 장부지기 1에게 보낸다">
<defs><marker id="cs3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="306" rx="12"/>
<image href="{{ '/assets/images/db/cassandra.png' | relative_url }}" x="22" y="22" width="60" height="32" preserveAspectRatio="xMidYMid meet"/>
<text class="small" x="52" y="72">Cassandra</text>
<path class="line dash" d="M250,70 L340,154 L250,238 L160,154 Z"/>
<text class="chip" x="250" y="150">고리 = 맡는 순서</text>
<circle class="kafka" cx="250" cy="70" r="26"/><use class="ic" href="#i-user-round" x="233" y="53" width="35" height="35"/>
<text class="chip" x="318" y="62">장부지기 1</text>
<text class="small" x="318" y="81">장부 조각 1</text>
<circle class="kafka" cx="340" cy="154" r="26"/><use class="ic" href="#i-user-round" x="323" y="137" width="35" height="35"/>
<text class="chip" x="340" y="200">장부지기 2</text>
<text class="small" x="340" y="219">장부 조각 2</text>
<circle class="kafka" cx="250" cy="238" r="26"/><use class="ic" href="#i-user-round" x="233" y="221" width="35" height="35"/>
<text class="chip" x="250" y="286">장부지기 3</text>
<text class="small" x="250" y="305">장부 조각 3</text>
<circle class="kafka" cx="160" cy="154" r="26"/><use class="ic" href="#i-user-round" x="143" y="137" width="35" height="35"/>
<text class="chip" x="160" y="200">장부지기 4</text>
<text class="small" x="160" y="219">장부 조각 4</text>
<circle class="box" cx="50" cy="154" r="26"/><use class="ic" href="#i-server" x="33" y="137" width="35" height="35"/>
<text class="chip" x="50" y="200">점원(앱)</text>
<path class="line" d="M70,134 L222,74" marker-end="url(#cs3)"/>
<text class="chip" x="128" y="86">주문</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M70,134 L222,74"/></circle>
</svg>
<ol class="steps">
<li>장부지기들이 대표 없이 조각을 나눠 맡아요</li>
<li>점원은 누구에게 주문을 맡겨도 돼요</li>
<li>주문을 받은 서버가 그 주문을 맡은 서버에 전해요</li>
</ol>
<p class="more">참고: <a href="https://cassandra.apache.org/_/cassandra-basics.html">Cassandra 기본</a> · <a href="https://cassandra.apache.org/_/download.html">최신 정식판 5.0.9 (2026-12-14 확인)</a> · <a href="https://github.com/apache/cassandra/blob/trunk/LICENSE.txt">무료 오픈소스 Apache License 2.0</a></p>
</section>

<section class="slide">
<h3>손님 번호로 담당 장부지기를 찾아요</h3>
<svg class="dg" viewBox="0 0 400 276" role="img" aria-label="장부지기들은 손님별로 장부를 나눠 맡는다. 손님 번호를 계산해 나온 값으로 담당을 정한다. 1번 손님은 값 12라 1부터 25를 맡은 장부지기 1에게, 2번 손님은 38이라 장부지기 2에게, 3번 손님은 64라 장부지기 3에게, 4번 손님은 89라 장부지기 4에게 간다. 값과 구간은 설명용 예시다">
<defs><marker id="cs4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="264" rx="12"/>
<text class="small" x="68" y="30">손님 번호</text>
<text class="small" x="193" y="30">계산한 값</text>
<text class="small" x="324" y="30">담당</text>
<rect class="box" x="16" y="44" width="104" height="44" rx="8"/>
<text class="chip" x="68" y="71">1번 손님</text>
<path class="line" d="M124,66 L156,66" marker-end="url(#cs4)"/>
<rect class="new" x="160" y="44" width="66" height="44" rx="8"/>
<text class="chip" x="193" y="71">12</text>
<path class="line" d="M230,66 L260,66" marker-end="url(#cs4)"/>
<rect class="kafka" x="264" y="44" width="120" height="44" rx="8"/>
<text class="chip" x="324" y="63">장부지기 1</text>
<text class="small" x="324" y="81">담당 1~25</text>
<rect class="box" x="16" y="100" width="104" height="44" rx="8"/>
<text class="chip" x="68" y="127">2번 손님</text>
<path class="line" d="M124,122 L156,122" marker-end="url(#cs4)"/>
<rect class="new" x="160" y="100" width="66" height="44" rx="8"/>
<text class="chip" x="193" y="127">38</text>
<path class="line" d="M230,122 L260,122" marker-end="url(#cs4)"/>
<rect class="kafka" x="264" y="100" width="120" height="44" rx="8"/>
<text class="chip" x="324" y="119">장부지기 2</text>
<text class="small" x="324" y="137">담당 26~50</text>
<rect class="box" x="16" y="156" width="104" height="44" rx="8"/>
<text class="chip" x="68" y="183">3번 손님</text>
<path class="line" d="M124,178 L156,178" marker-end="url(#cs4)"/>
<rect class="new" x="160" y="156" width="66" height="44" rx="8"/>
<text class="chip" x="193" y="183">64</text>
<path class="line" d="M230,178 L260,178" marker-end="url(#cs4)"/>
<rect class="kafka" x="264" y="156" width="120" height="44" rx="8"/>
<text class="chip" x="324" y="175">장부지기 3</text>
<text class="small" x="324" y="193">담당 51~75</text>
<rect class="box" x="16" y="212" width="104" height="44" rx="8"/>
<text class="chip" x="68" y="239">4번 손님</text>
<path class="line" d="M124,234 L156,234" marker-end="url(#cs4)"/>
<rect class="new" x="160" y="212" width="66" height="44" rx="8"/>
<text class="chip" x="193" y="239">89</text>
<path class="line" d="M230,234 L260,234" marker-end="url(#cs4)"/>
<rect class="kafka" x="264" y="212" width="120" height="44" rx="8"/>
<text class="chip" x="324" y="231">장부지기 4</text>
<text class="small" x="324" y="249">담당 76~100</text>
</svg>
<ol class="steps">
<li>손님 번호(파티션 키)로 장부를 나눠 맡아요</li>
<li>손님 번호로 해시값을 계산해요</li>
<li>값이 12면 1~25 구간을 맡은 장부지기가 받아요</li>
</ol>
<p class="more">서버를 늘리면 새 장부지기가 구간 일부를 넘겨받아요 · 실제로는 장부지기마다 구간이 여러 개예요 · 참고: <a href="https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html">나눠 담는 법</a> · <a href="https://github.com/apache/cassandra/blob/cassandra-5.0/conf/cassandra.yaml">5.0 기본 설정</a> · <a href="https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/data-modeling_refining.html">파티션 크기</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">사본: 여러 곳에 적고 맞춰요</h2>

<section class="slide">
<h3>같은 주문을 세 장부지기가 갖고 있어요</h3>
<svg class="dg" viewBox="0 0 400 306" role="img" aria-label="점원이 1번 손님의 주문을 장부지기 4에게 보낸다. 받은 장부지기 4는 1번 손님의 값 12 구간인 장부지기 1과 고리의 다음 장부지기 2, 3에게 주문을 전해 똑같은 사본이 세 벌이 된다. 사본 수 3은 설명용 예시다">
<defs><marker id="cs5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="294" rx="12"/>
<circle class="box" cx="46" cy="146" r="24"/><use class="ic" href="#i-server" x="30" y="130" width="32" height="32"/>
<text class="chip" x="46" y="192">점원(앱)</text>
<text class="small" x="46" y="212">1번 손님</text>
<circle class="box" cx="170" cy="146" r="28"/><use class="ic" href="#i-user-round" x="152" y="128" width="37" height="37"/>
<text class="chip" x="170" y="196">장부지기 4</text>
<text class="small" x="170" y="216">받아 전달</text>
<circle class="new" cx="312" cy="50" r="22"/><use class="ic" href="#i-user-round" x="298" y="36" width="29" height="29"/>
<text class="chip" x="312" y="94">장부지기 1</text>
<text class="small" x="312" y="112">값 12 구간</text>
<circle class="new" cx="312" cy="152" r="22"/><use class="ic" href="#i-user-round" x="298" y="138" width="29" height="29"/>
<text class="chip" x="312" y="196">장부지기 2</text>
<text class="small" x="312" y="214">고리의 다음</text>
<circle class="new" cx="312" cy="244" r="22"/><use class="ic" href="#i-user-round" x="298" y="230" width="29" height="29"/>
<text class="chip" x="312" y="276">장부지기 3</text>
<text class="small" x="312" y="294">그다음</text>
<path class="line" d="M74,146 L136,146" marker-end="url(#cs5)"/>
<text class="chip" x="106" y="132">주문</text>
<path class="line" d="M194,128 L284,62" marker-end="url(#cs5)"/>
<text class="chip" x="214" y="84">주문</text>
<path class="line" d="M202,148 L284,152" marker-end="url(#cs5)"/>
<text class="chip" x="242" y="136">주문</text>
<path class="line" d="M194,164 L284,234" marker-end="url(#cs5)"/>
<text class="chip" x="214" y="220">주문</text>
</svg>
<ol class="steps">
<li>1번 손님의 해시값 12는 장부지기 1의 구간에 들어요</li>
<li>1번과 고리에서 뒤를 잇는 2·3번이 한 벌씩 보관해요</li>
<li>셋은 똑같은 사본이고 대표가 없어요</li>
</ol>
<p class="more">사본 수 3(RF)은 예시이고 장부를 만들 때 사람이 정해요 · 참고: <a href="https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html">복제 전략</a></p>
</section>

<section class="slide">
<h3>쓸 때도 읽을 때도 세 곳 중 두 곳을 확인해요</h3>
<svg class="dg" viewBox="0 0 400 410" role="img" aria-label="점원이 우산 가격을 9,000원에서 8,000원으로 고친 뒤 읽는다. 점원의 요청은 받는 장부지기 4를 거친다. 위는 한 곳만 확인한다. 장부지기 1만 적었다고 답했고 장부지기 2와 3에는 새 값이 아직 닿지 않았고, 장부지기 4가 2에게 읽으면 2가 옛 값 9,000원을 답한다. 아래는 과반인 두 곳을 확인한다. 장부지기 1과 2가 적었다고 답했고 장부지기 4가 2와 3에게 읽어 그중 나중에 적은 8,000원을 고른다. 가격은 설명용 예시다">
<defs><marker id="cs6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="196" rx="12"/>
<text class="label center" x="200" y="30">한 곳만 확인 (Java 드라이버 기본)</text>
<circle class="box" cx="36" cy="108" r="18"/><use class="ic" href="#i-server" x="24" y="96" width="24" height="24"/>
<text class="chip" x="36" y="144">점원(앱)</text>
<path class="line" d="M56,108 L76,108" marker-end="url(#cs6)"/>
<rect class="box" x="80" y="42" width="74" height="132" rx="8"/>
<text class="chip" x="117" y="86">받는</text>
<text class="chip" x="117" y="110">장부지기</text>
<text class="chip" x="117" y="130">4</text>
<rect class="new" x="264" y="42" width="120" height="40" rx="8"/>
<text class="chip" x="324" y="59">장부지기 1</text>
<text class="small" x="324" y="76">새 우산 8,000</text>
<rect class="box" x="264" y="88" width="120" height="40" rx="8"/>
<text class="chip" x="324" y="105">장부지기 2</text>
<text class="small" x="324" y="122">옛 9,000·안 닿음</text>
<rect class="box" x="264" y="134" width="120" height="40" rx="8"/>
<text class="chip" x="324" y="151">장부지기 3</text>
<text class="small" x="324" y="168">옛 9,000·안 닿음</text>
<path class="line" d="M262,62 L158,62" marker-end="url(#cs6)"/>
<text class="chip" x="208" y="52">① 적었음</text>
<path class="line" d="M158,108 L262,108" marker-start="url(#cs6)" marker-end="url(#cs6)"/>
<text class="chip" x="208" y="98">② 9,000 답</text>
<path class="line dash" d="M156,154 L262,154"/>
<text class="small" x="208" y="144">새 값 가는 중</text>
<text class="alert" x="42" y="166">9,000 읽음</text>
<rect class="line" x="6" y="208" width="388" height="196" rx="12"/>
<text class="label center" x="200" y="232">과반 두 곳 확인 (QUORUM)</text>
<circle class="box" cx="36" cy="310" r="18"/><use class="ic" href="#i-server" x="24" y="298" width="24" height="24"/>
<text class="chip" x="36" y="346">점원(앱)</text>
<path class="line" d="M56,310 L76,310" marker-end="url(#cs6)"/>
<rect class="box" x="80" y="244" width="74" height="132" rx="8"/>
<text class="chip" x="117" y="288">받는</text>
<text class="chip" x="117" y="312">장부지기</text>
<text class="chip" x="117" y="332">4</text>
<rect class="new" x="264" y="244" width="120" height="40" rx="8"/>
<text class="chip" x="324" y="261">장부지기 1</text>
<text class="small" x="324" y="278">새 우산 8,000</text>
<rect class="new" x="264" y="290" width="120" height="40" rx="8"/>
<text class="chip" x="324" y="307">장부지기 2</text>
<text class="small" x="324" y="324">새 우산 8,000</text>
<rect class="box" x="264" y="336" width="120" height="40" rx="8"/>
<text class="chip" x="324" y="353">장부지기 3</text>
<text class="small" x="324" y="370">옛 9,000·안 닿음</text>
<path class="line" d="M262,264 L158,264" marker-end="url(#cs6)"/>
<text class="chip" x="208" y="254">① 적었음</text>
<path class="line" d="M158,310 L262,310" marker-start="url(#cs6)" marker-end="url(#cs6)"/>
<text class="chip" x="208" y="300">① 적기 ② 읽기</text>
<path class="line" d="M158,356 L262,356" marker-start="url(#cs6)" marker-end="url(#cs6)"/>
<text class="chip" x="208" y="346">② 9,000 답</text>
<text class="chip" x="42" y="368">8,000 읽음</text>
<text class="small" x="200" y="396">4가 나중에 적은 값을 골라요</text>
<path class="rule" d="M12,205 L388,205"/>
</svg>
<ol class="steps">
<li>몇 곳의 답을 기다릴지 앱이 요청마다 골라요</li>
<li>두 곳에 썼다면 어느 두 곳에서 읽어도 새 값이 있어요</li>
<li>셋 다 기다리면 한 대만 꺼져도 실패해요</li>
</ol>
<p class="more">한 곳만 확인하는 설정 이름은 LOCAL_ONE이에요 · 참고: <a href="https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html">일관성 수준</a> · <a href="https://github.com/apache/cassandra-java-driver/blob/4.x/core/src/main/resources/reference.conf">Java 드라이버 기본값</a></p>
</section>

<section class="slide">
<h3>꺼진 장부지기에게 갈 주문은 맡아 둬요</h3>
<svg class="dg" viewBox="0 0 400 350" role="img" aria-label="위 칸. 주문을 받은 장부지기 4가 장부지기 1과 2에게는 전하지만 꺼진 장부지기 3에게는 못 전해, 장부지기 3의 몫을 메모인 힌트로 맡아 둔다. 아래 칸. 장부지기 3이 다시 켜지면 장부지기 4가 맡아 둔 메모를 건넨다">
<defs><marker id="cs7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="222" rx="12"/>
<text class="label center" x="200" y="30">장부지기 3이 꺼짐</text>
<circle class="box" cx="70" cy="104" r="26"/><use class="ic" href="#i-user-round" x="53" y="87" width="35" height="35"/>
<text class="chip" x="70" y="150">장부지기 4</text>
<rect class="new" x="18" y="162" width="142" height="54" rx="8"/>
<use class="ic" href="#i-file-text" x="26" y="177" width="24" height="24"/>
<text class="chip" x="104" y="184">장부지기 3 몫</text>
<text class="chip" x="104" y="204">메모(힌트)</text>
<circle class="kafka" cx="288" cy="66" r="18"/><use class="ic" href="#i-user-round" x="276" y="54" width="24" height="24"/>
<text class="chip" x="350" y="71">장부지기 1</text>
<circle class="kafka" cx="288" cy="124" r="18"/><use class="ic" href="#i-user-round" x="276" y="112" width="24" height="24"/>
<text class="chip" x="350" y="129">장부지기 2</text>
<circle class="bad blink" cx="288" cy="190" r="18"/><use class="ic" href="#i-power" x="276" y="178" width="24" height="24"/>
<text class="chip" x="350" y="195">장부지기 3</text>
<path class="line" d="M100,94 L264,68" marker-end="url(#cs7)"/>
<text class="chip" x="182" y="68">주문</text>
<path class="line" d="M100,108 L264,122" marker-end="url(#cs7)"/>
<text class="chip" x="190" y="102">주문</text>
<path class="line dash" d="M98,120 L232,166"/>
<text class="alert" x="244" y="176">✕</text>
<text class="alert" x="218" y="206">못 전해요</text>
<rect class="line" x="6" y="238" width="388" height="106" rx="12"/>
<text class="label center" x="200" y="262">장부지기 3이 다시 켜짐</text>
<circle class="box" cx="70" cy="294" r="22"/><use class="ic" href="#i-user-round" x="56" y="280" width="29" height="29"/>
<text class="chip" x="70" y="334">장부지기 4</text>
<circle class="kafka" cx="322" cy="294" r="22"/><use class="ic" href="#i-user-round" x="308" y="280" width="29" height="29"/>
<text class="chip" x="322" y="334">장부지기 3</text>
<path class="line" d="M98,294 L294,294" marker-end="url(#cs7)"/>
<text class="chip" x="196" y="282">맡아 둔 메모를 건네요</text>
<path class="rule" d="M12,233 L388,233"/>
</svg>
<ol class="steps">
<li>맡아 둔 메모를 힌트(hint)라고 불러요</li>
<li>기본 설정에선 서버가 꺼진 뒤 3시간 동안 힌트를 남겨요</li>
<li>더 오래 꺼져 있었다면 사본을 맞춰요(repair)</li>
</ol>
<p class="more">repair는 5.0.8부터 자동 기능도 있지만 기본은 꺼져 있어요 · 참고: <a href="https://cassandra.apache.org/doc/latest/cassandra/managing/operating/hints.html">힌트</a> · <a href="https://cassandra.apache.org/doc/latest/cassandra/managing/operating/repair.html">repair</a> · <a href="https://cassandra.apache.org/doc/latest/cassandra/managing/operating/auto_repair.html">자동 repair</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">적는 법: 질문부터 정해요</h2>

<section class="slide">
<h3>손님별 주문과 상품별 주문을 다른 표에 적어요</h3>
<svg class="dg" viewBox="0 0 400 336" role="img" aria-label="점원이 1번 손님의 우산 주문 하나를 두 표에 함께 적는다. 왼쪽 손님별 주문 표는 손님 번호로 나누고 상품으로 줄을 구분해 1번 손님의 우산 줄과 장갑 줄이 있다. 오른쪽 상품별 주문 표는 상품으로 나누고 손님 번호로 줄을 구분해 우산을 산 1번 손님 줄과 3번 손님 줄이 있다. 색이 다른 두 줄이 방금 적은 주문이다">
<defs><marker id="cs8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="324" rx="12"/>
<circle class="box" cx="200" cy="46" r="22"/><use class="ic" href="#i-server" x="186" y="32" width="29" height="29"/>
<text class="chip" x="266" y="40">점원(앱)</text>
<text class="small" x="296" y="62">새 주문 하나</text>
<text class="chip" x="92" y="50">1번 손님 우산</text>
<path class="line" d="M178,58 L116,108" marker-end="url(#cs8)"/>
<path class="line" d="M222,58 L284,108" marker-end="url(#cs8)"/>
<rect class="box" x="18" y="114" width="176" height="204" rx="8"/>
<text class="chip" x="106" y="138">손님별 주문 표</text>
<text class="small" x="106" y="158">서버: 손님 번호</text>
<text class="small" x="106" y="176">줄: 상품</text>
<rect class="new" x="30" y="188" width="152" height="30" rx="6"/>
<text class="chip" x="106" y="208">1번 손님: 우산</text>
<rect class="box" x="30" y="224" width="152" height="30" rx="6"/>
<text class="chip" x="106" y="244">1번 손님: 장갑</text>
<text class="small" x="106" y="292">1번 손님은 뭘 샀지?</text>
<rect class="box" x="206" y="114" width="176" height="204" rx="8"/>
<text class="chip" x="294" y="138">상품별 주문 표</text>
<text class="small" x="294" y="158">서버: 상품</text>
<text class="small" x="294" y="176">줄: 손님 번호</text>
<rect class="new" x="218" y="188" width="152" height="30" rx="6"/>
<text class="chip" x="294" y="208">우산: 1번 손님</text>
<rect class="box" x="218" y="224" width="152" height="30" rx="6"/>
<text class="chip" x="294" y="244">우산: 3번 손님</text>
<text class="small" x="294" y="292">우산은 누가 샀지?</text>
</svg>
<ol class="steps">
<li>손님 번호를 모르면 어느 서버인지 몰라요</li>
<li>Cassandra는 두 표를 잇는 조인을 지원하지 않아요</li>
<li>그래서 앱이 주문 하나를 두 표에 적어요</li>
</ol>
<p class="more">모든 줄을 뒤지는 찾기는 기본으로 거절하고 ALLOW FILTERING을 붙여야 해요 · 참고: <a href="https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/data-modeling_rdbms.html">관계형 DB와 다른 점</a> · <a href="https://cassandra.apache.org/doc/latest/cassandra/developing/cql/dml.html">찾기 규칙</a></p>
</section>

<section class="slide">
<h3>같은 키로 다시 쓰면 기존 값이 바뀌어요</h3>
<svg class="dg" viewBox="0 0 400 312" role="img" aria-label="손님 번호가 키인 손님 표에 1번 민지가 이미 있을 때 점원이 1번 준호를 새로 적어 달라고 한다. 왼쪽 관계형 DB의 장부지기는 번호를 확인하고 겹쳐 거절해 1번 민지가 남는다. 오른쪽 Cassandra의 장부지기는 번호를 확인하지 않고 1번 준호로 덮어쓴다">
<defs><marker id="cs9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="190" height="300" rx="12"/>
<text class="label center" x="101" y="30">관계형 DB</text>
<rect class="line" x="204" y="6" width="190" height="300" rx="12"/>
<text class="label center" x="299" y="30">Cassandra</text>
<rect class="box" x="24" y="44" width="154" height="34" rx="8"/>
<text class="chip" x="101" y="66">전: 1번 민지</text>
<circle class="box" cx="101" cy="104" r="16"/><use class="ic" href="#i-server" x="91" y="94" width="21" height="21"/>
<text class="chip" x="55" y="109">점원</text>
<path class="line" d="M101,122 L101,154" marker-end="url(#cs9)"/>
<text class="chip" x="145" y="143">1번 준호</text>
<circle class="kafka" cx="101" cy="178" r="20"/><use class="ic" href="#i-user-round" x="88" y="165" width="27" height="27"/>
<text class="chip" x="47" y="183">장부지기</text>
<text class="small" x="155" y="175">번호를</text>
<text class="small" x="155" y="193">확인해요</text>
<rect class="box" x="24" y="230" width="154" height="34" rx="8"/>
<text class="chip" x="101" y="252">후: 1번 민지</text>
<text class="alert" x="101" y="292">번호 겹침: 거절</text>
<path class="line" d="M101,200 L101,206"/>
<text class="alert" x="101" y="222">✕</text>
<rect class="box" x="222" y="44" width="154" height="34" rx="8"/>
<text class="chip" x="299" y="66">전: 1번 민지</text>
<circle class="box" cx="299" cy="104" r="16"/><use class="ic" href="#i-server" x="289" y="94" width="21" height="21"/>
<text class="chip" x="253" y="109">점원</text>
<path class="line" d="M299,122 L299,154" marker-end="url(#cs9)"/>
<text class="chip" x="343" y="143">1번 준호</text>
<circle class="kafka" cx="299" cy="178" r="20"/><use class="ic" href="#i-user-round" x="286" y="165" width="27" height="27"/>
<text class="chip" x="245" y="183">장부지기</text>
<text class="small" x="353" y="175">번호를</text>
<text class="small" x="353" y="193">안 봐요</text>
<rect class="new" x="222" y="230" width="154" height="34" rx="8"/>
<text class="chip" x="299" y="252">후: 1번 준호</text>
<text class="chip" x="299" y="292">덮어써요</text>
<path class="line" d="M299,200 L299,226" marker-end="url(#cs9)"/>
<path class="rule" d="M200,12 L200,300"/>
</svg>
<ol class="steps">
<li>앞의 주문 표는 상품도 키에 넣어 우산과 장갑이 다 남아요</li>
<li>기본 적기(INSERT)는 먼저 읽어 보지 않아요</li>
<li>없을 때만 적는 IF NOT EXISTS는 느려요</li>
</ol>
<p class="more">그림의 손님 표는 손님 번호 하나가 키예요 · IF NOT EXISTS는 같은 키가 있는지 사본끼리 합의(Paxos)한 뒤 적어요 · 참고: <a href="https://cassandra.apache.org/doc/latest/cassandra/developing/cql/dml.html">CQL 적기</a></p>
</section>

<section class="slide">
<h3>지움 표시가 먼저 사라지면 주문이 되살아날 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 428" role="img" aria-label="첫 칸. 점원이 주문을 지울 때 장부지기 3은 3시간 넘게 꺼져 있어 1과 2에만 지움 표시가 생기고 3에는 주문이 남는다. 둘째 칸. 10일 안에 맞추면 장부지기 3도 지움 표시를 받는다. 셋째 칸. 10일이 지나 1과 2가 지움 표시를 치운 뒤에 맞추면 3에 남은 주문이 1과 2로 복사돼 되살아난다">
<defs><marker id="cs10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="100" rx="12"/>
<text class="label center" x="200" y="28">지울 때 장부지기 3은 3시간 넘게 꺼짐</text>
<rect class="new" x="20" y="40" width="112" height="54" rx="8"/>
<text class="chip" x="76" y="62">장부지기 1</text>
<text class="chip" x="76" y="84">지움 표시</text>
<rect class="new" x="144" y="40" width="112" height="54" rx="8"/>
<text class="chip" x="200" y="62">장부지기 2</text>
<text class="chip" x="200" y="84">지움 표시</text>
<rect class="bad" x="268" y="40" width="112" height="54" rx="8"/>
<text class="chip" x="324" y="62">장부지기 3</text>
<text class="chip" x="324" y="84">주문 남음</text>
<rect class="line" x="6" y="112" width="388" height="100" rx="12"/>
<text class="label center" x="200" y="134">10일 안에 사람이 맞추면</text>
<rect class="new" x="20" y="146" width="112" height="54" rx="8"/>
<text class="chip" x="76" y="168">장부지기 1</text>
<text class="chip" x="76" y="190">지움 표시</text>
<rect class="new" x="144" y="146" width="112" height="54" rx="8"/>
<text class="chip" x="200" y="168">장부지기 2</text>
<text class="chip" x="200" y="190">지움 표시</text>
<rect class="new" x="268" y="146" width="112" height="54" rx="8"/>
<text class="chip" x="324" y="168">장부지기 3</text>
<text class="chip" x="324" y="190">지움 표시</text>
<rect class="line" x="6" y="218" width="388" height="204" rx="12"/>
<text class="label center" x="200" y="240">10일 뒤 표시를 치우고 맞추면</text>
<rect class="box" x="20" y="252" width="112" height="54" rx="8"/>
<text class="chip" x="76" y="274">장부지기 1</text>
<text class="chip" x="76" y="296">표시 치움</text>
<rect class="box" x="144" y="252" width="112" height="54" rx="8"/>
<text class="chip" x="200" y="274">장부지기 2</text>
<text class="chip" x="200" y="296">표시 치움</text>
<rect class="bad" x="268" y="252" width="112" height="54" rx="8"/>
<text class="chip" x="324" y="274">장부지기 3</text>
<text class="chip" x="324" y="296">주문 남음</text>
<path class="line" d="M324,308 L324,336 L76,336 L76,356" marker-end="url(#cs10)"/>
<path class="line" d="M200,336 L200,356" marker-end="url(#cs10)"/>
<text class="chip" x="200" y="322">남은 주문이 복사돼요</text>
<rect class="bad" x="20" y="360" width="112" height="54" rx="8"/>
<text class="chip" x="76" y="382">장부지기 1</text>
<text class="chip" x="76" y="404">다시 생김</text>
<rect class="bad" x="144" y="360" width="112" height="54" rx="8"/>
<text class="chip" x="200" y="382">장부지기 2</text>
<text class="chip" x="200" y="404">다시 생김</text>
<rect class="box" x="268" y="360" width="112" height="54" rx="8"/>
<text class="chip" x="324" y="382">장부지기 3</text>
<text class="chip" x="324" y="404">주문</text>
<path class="rule" d="M12,109 L388,109"/>
<path class="rule" d="M12,215 L388,215"/>
</svg>
<ol class="steps">
<li>주문을 지우면 그 자리에 지움 표시(툼스톤)를 남겨요</li>
<li>사본을 맞출 때 다른 서버에도 지움 표시가 전해져요</li>
<li>표시가 사라진 뒤라면 옛 주문이 다른 사본에서 복사돼요</li>
</ol>
<p class="more">표시는 기본 10일(gc_grace_seconds)이 지나 파일을 합쳐 정리할 때 치워요 · 참고: <a href="https://cassandra.apache.org/doc/latest/cassandra/managing/operating/compaction/tombstones.html">툼스톤</a> · <a href="https://cassandra.apache.org/doc/latest/cassandra/managing/operating/repair.html">repair</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: Cassandra는 언제 골라요?</h2>

<section class="slide">
<h3>DynamoDB는 AWS가 대신 돌보는 장부예요</h3>
<svg class="dg" viewBox="0 0 400 350" role="img" aria-label="위아래 비교. Cassandra를 직접 설치하면 점원의 요청을 받는 장부지기 서버 여러 대를 우리 팀이 돌본다. DynamoDB는 점원이 아마존 클라우드인 AWS에 요청을 보내고 뒤의 서버는 AWS가 돌본다">
<defs><marker id="cs12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="164" rx="12"/>
<text class="label center" x="200" y="30">Cassandra 직접 설치</text>
<circle class="box" cx="54" cy="86" r="24"/><use class="ic" href="#i-server" x="38" y="70" width="32" height="32"/>
<text class="chip" x="54" y="134">점원(앱)</text>
<path class="line" d="M84,86 L178,86" marker-end="url(#cs12)"/>
<text class="chip" x="131" y="74">요청</text>
<circle class="kafka" cx="206" cy="86" r="22"/><use class="ic" href="#i-user-round" x="192" y="72" width="29" height="29"/>
<circle class="kafka" cx="270" cy="86" r="22"/><use class="ic" href="#i-user-round" x="256" y="72" width="29" height="29"/>
<circle class="kafka" cx="334" cy="86" r="22"/><use class="ic" href="#i-user-round" x="320" y="72" width="29" height="29"/>
<text class="chip" x="270" y="134">우리 팀이 돌보는 장부지기</text>
<text class="small" x="270" y="156">설치·증설·고장</text>
<rect class="line" x="6" y="180" width="388" height="164" rx="12"/>
<text class="label center" x="200" y="204">DynamoDB</text>
<circle class="box" cx="54" cy="262" r="24"/><use class="ic" href="#i-server" x="38" y="246" width="32" height="32"/>
<text class="chip" x="54" y="310">점원(앱)</text>
<path class="line" d="M84,262 L228,262" marker-end="url(#cs12)"/>
<text class="chip" x="156" y="250">요청</text>
<circle class="new" cx="270" cy="262" r="34"/><use class="ic" href="#i-cloud" x="248" y="240" width="45" height="45"/>
<text class="chip" x="270" y="316">AWS가 돌보는 서버</text>
<text class="small" x="270" y="336">우리는 설치 안 해요</text>
<path class="rule" d="M12,175 L388,175"/>
</svg>
<ol class="steps">
<li>둘 다 파티션 키로 나눠 담는 DB예요</li>
<li>AWS(아마존 클라우드)가 서버를 돌봐요</li>
<li>DynamoDB는 읽기·쓰기와 저장 용량에 요금을 매겨요</li>
</ol>
<p class="more">DynamoDB는 13편에서 따로 봐요 · 기본 읽기는 옛 값일 수 있어요 · 참고: <a href="https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html">DynamoDB란</a> · <a href="https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html">읽기 일관성</a> · <a href="https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.Partitions.html">파티션</a></p>
</section>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="Cassandra를 쓸 때는 적기가 아주 많고 서버를 늘려 확장하며 일부가 꺼져도 계속 받아야 할 때다. 안 쓸 때는 표를 이어 묻거나 여러 키를 함께 고치거나 질문이 자주 바뀔 때다">
<rect class="line" x="6" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="101" y="36">써요</text>
<rect class="line" x="204" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="299" y="36">안 써요</text>
<rect class="kafka" x="18" y="56" width="166" height="50" rx="8"/>
<text class="chip" x="101" y="86">적기가 아주 많음</text>
<rect class="box" x="216" y="56" width="166" height="50" rx="8"/>
<text class="chip" x="299" y="86">표를 이어 묻기</text>
<rect class="kafka" x="18" y="118" width="166" height="50" rx="8"/>
<text class="chip" x="101" y="148">서버 늘려 확장</text>
<rect class="box" x="216" y="118" width="166" height="50" rx="8"/>
<text class="chip" x="299" y="148">손님 여럿 함께 고침</text>
<rect class="kafka" x="18" y="180" width="166" height="50" rx="8"/>
<text class="chip" x="101" y="210">몇 대 꺼져도 받기</text>
<rect class="box" x="216" y="180" width="166" height="50" rx="8"/>
<text class="chip" x="299" y="210">질문이 자주 바뀜</text>
<path class="rule" d="M200,12 L200,238"/>
</svg>
<ol class="steps">
<li>대표 없이 여러 서버가 쓰기 요청을 나눠 받아요</li>
<li>위치나 활동 기록이 끊임없이 쌓일 때 잘 맞아요</li>
<li>작은 서비스라면 표 장부가 더 간단해요</li>
</ol>
<p class="more">참고: <a href="https://cassandra.apache.org/doc/latest/cassandra/architecture/overview.html">지원하지 않는 것</a></p>
</section>
</div>

</div>
