---
layout: post
title: "ClickHouse(클릭하우스)란? 가게 장부로 이해하는 열 저장 분석 DB"
description: "열 저장(컬럼형) 분석(OLAP) DB ClickHouse(클릭하우스)란 무엇이고 언제 쓸까요? 열끼리 모아 적기, 파트 합치기, 비동기 삽입 기본값, UPDATE·DELETE 동작, ReplacingMergeTree의 중복 제거를 그림으로 이해해요."
date: 2026-12-14 11:30:00 +0900
series: db-types
episode: 10
summary: "ClickHouse(클릭하우스)는 분석 장부를 맡는 장부지기예요. 금액처럼 같은 열의 값을 모아 저장해서 많은 주문의 매출을 빠르게 더해요. 주문을 한 건씩 자주 고치는 일에는 다른 DB가 더 잘 맞아요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-server" viewBox="0 0 24 24"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-arrow-right-left" viewBox="0 0 24 24"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 합계를 내려면 장부를 다 넘겨요</h2>

<section class="slide">
<h3>통계를 낼 때는 여러 줄에서 필요한 칸만 봐요</h3>
<svg class="dg" viewBox="0 0 400 360" role="img" aria-label="같은 주문 세 줄을 두고 두 물음을 비교한다. 위 주문 한 건 보기는 준호의 한 줄에서 손님, 상품, 금액 세 칸이 필요하다. 아래 금액 합계는 세 줄 모두에서 금액 칸만 필요하다. 값은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="170" rx="12"/>
<text class="label center" x="200" y="28">준호 주문 보여 줘</text>
<text class="small" x="80" y="50">손님</text><text class="small" x="200" y="50">상품</text><text class="small" x="320" y="50">금액</text>
<rect class="box" x="24" y="60" width="112" height="32" rx="6"/><text class="chip" x="80" y="81">민지</text><rect class="box" x="144" y="60" width="112" height="32" rx="6"/><text class="chip" x="200" y="81">방수 장화</text><rect class="box" x="264" y="60" width="112" height="32" rx="6"/><text class="chip" x="320" y="81">15,000</text>
<rect class="kafka" x="24" y="98" width="112" height="32" rx="6"/><text class="chip" x="80" y="119">준호</text><rect class="kafka" x="144" y="98" width="112" height="32" rx="6"/><text class="chip" x="200" y="119">털 장갑</text><rect class="kafka" x="264" y="98" width="112" height="32" rx="6"/><text class="chip" x="320" y="119">6,000</text>
<rect class="box" x="24" y="136" width="112" height="32" rx="6"/><text class="chip" x="80" y="157">수아</text><rect class="box" x="144" y="136" width="112" height="32" rx="6"/><text class="chip" x="200" y="157">방수 우산</text><rect class="box" x="264" y="136" width="112" height="32" rx="6"/><text class="chip" x="320" y="157">9,000</text>
<rect class="line" x="6" y="184" width="388" height="170" rx="12"/>
<text class="label center" x="200" y="206">금액 다 더해 줘</text>
<text class="small" x="80" y="228">손님</text><text class="small" x="200" y="228">상품</text><text class="small" x="320" y="228">금액</text>
<rect class="box" x="24" y="238" width="112" height="32" rx="6"/><text class="chip" x="80" y="259">민지</text><rect class="box" x="144" y="238" width="112" height="32" rx="6"/><text class="chip" x="200" y="259">방수 장화</text><rect class="kafka" x="264" y="238" width="112" height="32" rx="6"/><text class="chip" x="320" y="259">15,000</text>
<rect class="box" x="24" y="276" width="112" height="32" rx="6"/><text class="chip" x="80" y="297">준호</text><rect class="box" x="144" y="276" width="112" height="32" rx="6"/><text class="chip" x="200" y="297">털 장갑</text><rect class="kafka" x="264" y="276" width="112" height="32" rx="6"/><text class="chip" x="320" y="297">6,000</text>
<rect class="box" x="24" y="314" width="112" height="32" rx="6"/><text class="chip" x="80" y="335">수아</text><rect class="box" x="144" y="314" width="112" height="32" rx="6"/><text class="chip" x="200" y="335">방수 우산</text><rect class="kafka" x="264" y="314" width="112" height="32" rx="6"/><text class="chip" x="320" y="335">9,000</text>
<path class="rule" d="M12,180 L388,180"/>
</svg>
<ol class="steps">
<li>주문 한 건은 한 줄만 찾으면 돼요 (예시)</li>
<li>합계는 모든 줄의 금액을 봐야 해요</li>
<li>여러 주문을 모아 매출 같은 통계를 내는 일이 분석이에요</li>
</ol>
<p class="more">참고: <a href="https://clickhouse.com/docs/get-started/about/intro">ClickHouse 소개: 분석</a></p>
</section>

<section class="slide">
<h3>줄 단위로 저장하면 매출과 관계없는 칸도 읽어요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="1 점원이 표 장부의 장부지기에게 금액 합계를 묻는다. 장부지기가 주문 세 줄을 통째로 읽어 아홉 칸을 지나간다. 합계에 쓰는 것은 금액 세 칸뿐이다. 2 장부지기가 30,000원이라고 답한다. 값은 설명용 예시다">
<defs><marker id="ch1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="278" rx="12"/>
<circle class="box" cx="52" cy="48" r="24"/><use class="ic" href="#i-server" x="37" y="33" width="30" height="30"/><text class="chip" x="52" y="94">점원(앱)</text>
<circle class="box" cx="348" cy="48" r="24"/><use class="ic" href="#i-user-round" x="333" y="33" width="30" height="30"/><text class="chip" x="340" y="94">표 장부지기</text>
<path class="line" d="M82,36 L318,36" marker-end="url(#ch1)"/><text class="chip" x="200" y="26">① 금액 합계는?</text>
<path class="line" d="M318,62 L82,62" marker-end="url(#ch1)"/><text class="chip" x="200" y="82">② 30,000원</text>
<text class="chip" x="200" y="118">장부지기가 줄째 읽은 칸</text>
<path class="line" d="M348,100 L348,124" marker-end="url(#ch1)"/>
<rect class="bad" x="24" y="128" width="112" height="32" rx="6"/><text class="chip" x="80" y="149">민지</text><rect class="bad" x="144" y="128" width="112" height="32" rx="6"/><text class="chip" x="200" y="149">방수 장화</text><rect class="kafka" x="264" y="128" width="112" height="32" rx="6"/><text class="chip" x="320" y="149">15,000</text>
<rect class="bad" x="24" y="166" width="112" height="32" rx="6"/><text class="chip" x="80" y="187">준호</text><rect class="bad" x="144" y="166" width="112" height="32" rx="6"/><text class="chip" x="200" y="187">털 장갑</text><rect class="kafka" x="264" y="166" width="112" height="32" rx="6"/><text class="chip" x="320" y="187">6,000</text>
<rect class="bad" x="24" y="204" width="112" height="32" rx="6"/><text class="chip" x="80" y="225">수아</text><rect class="bad" x="144" y="204" width="112" height="32" rx="6"/><text class="chip" x="200" y="225">방수 우산</text><rect class="kafka" x="264" y="204" width="112" height="32" rx="6"/><text class="chip" x="320" y="225">9,000</text>
<text class="alert" x="200" y="264">빨간 여섯 칸은 합계에 안 써요</text>
</svg>
<ol class="steps">
<li>줄 단위 장부는 한 주문의 여러 값을 나란히 저장해요</li>
<li>주문이 1억 건이면 안 쓸 칸도 2억 개예요 (예시)</li>
</ol>
<p class="more">찾아보기(인덱스)로 덜 읽게 하는 방법은 <a href="{{ '/2026/12/11/database-index/' | relative_url }}">데이터베이스 3편</a>에서 봐요 · 참고: <a href="https://clickhouse.com/docs/get-started/about/intro">ClickHouse 소개: 줄 저장과 열 저장</a></p>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>알렉세이 밀로비도프(Alexey Milovidov)가 Yandex의 웹 방문 분석 서비스 Metrica를 위해 2009년 실험 프로젝트로 시작했어요. 합계를 미리 내 두지 않은 데이터로 보고서를 바로 만들 수 있는지가 물음이었어요.</p>
<p>2012년에 서비스에 처음 쓰였고 2016년에 오픈소스로 공개됐어요. 이름은 Clickstream(클릭 흐름)과 Data wareHouse(데이터 창고)를 합친 말이에요.</p>
<p>참고: <a href="https://clickhouse.com/blog/introducing-click-house-inc">ClickHouse, Inc. 소개 글</a> · <a href="https://clickhouse.com/docs/faq/general/dbms-naming">이름의 뜻</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정체: 분석 장부를 맡는 장부지기예요</h2>

<section class="slide">
<h3>ClickHouse는 분석 장부의 장부지기예요</h3>
<svg class="dg" viewBox="0 0 400 184" role="img" aria-label="점원인 앱이 장부지기 ClickHouse에게 SQL로 부탁하고, 장부지기가 장부를 읽고 쓴다">
<defs><marker id="ch2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="172" rx="12"/>
<circle class="box" cx="54" cy="72" r="28"/><use class="ic" href="#i-server" x="36" y="54" width="36" height="36"/><text class="big" x="54" y="128">점원(앱)</text>
<circle class="kafka" cx="200" cy="72" r="42"/><use class="ic" href="#i-user-round" x="175" y="47" width="50" height="50"/><text class="big" x="200" y="136">장부지기</text>
<image href="{{ '/assets/images/db/clickhouse.png' | relative_url }}" x="136" y="146" width="22" height="22" preserveAspectRatio="xMidYMid meet"/><text class="small" x="208" y="162">ClickHouse</text>
<circle class="new" cx="346" cy="72" r="28"/><use class="ic" href="#i-book-open" x="328" y="54" width="36" height="36"/><text class="big" x="346" y="128">장부</text>
<path class="line" d="M88,72 L152,72" marker-start="url(#ch2)" marker-end="url(#ch2)"/><text class="chip" x="120" y="58">SQL</text>
<path class="line" d="M248,72 L312,72" marker-start="url(#ch2)" marker-end="url(#ch2)"/><text class="chip" x="280" y="58">읽고 써요</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M88,72 L152,72"/></circle>
</svg>
<ol class="steps">
<li>합계와 통계에 맞춘 장부지기(DBMS)예요</li>
<li>점원은 SQL이라는 말로 부탁해요</li>
<li>오픈소스라 직접 설치하면 무료예요</li>
</ol>
<p class="more">참고: <a href="https://clickhouse.com/docs/get-started/about/intro">ClickHouse 소개</a> · <a href="https://github.com/ClickHouse/ClickHouse/blob/master/LICENSE">Apache 2.0 라이선스</a></p>
</section>

<section class="slide">
<h3>열끼리 모아 적어 필요한 열만 읽어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="장부지기 ClickHouse는 주문을 손님 열, 상품 열, 금액 열로 나눠 적어 둔다. 금액 합계를 낼 때는 금액 열의 15,000, 6,000, 9,000 세 칸만 읽어 30,000원을 얻는다. 값은 설명용 예시다">
<defs><marker id="ch3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<circle class="kafka" cx="200" cy="42" r="24"/><use class="ic" href="#i-user-round" x="185" y="27" width="30" height="30"/><text class="chip" x="200" y="86">장부지기</text>
<path class="line" d="M228,50 L320,94" marker-end="url(#ch3)"/><text class="chip" x="328" y="60">금액만 읽어요</text>
<rect class="line dash" x="24" y="100" width="112" height="120" rx="8"/><text class="small" x="80" y="120">손님 열</text><text class="chip" x="80" y="148">민지</text><text class="chip" x="80" y="176">준호</text><text class="chip" x="80" y="204">수아</text>
<rect class="line dash" x="144" y="100" width="112" height="120" rx="8"/><text class="small" x="200" y="120">상품 열</text><text class="chip" x="200" y="148">방수 장화</text><text class="chip" x="200" y="176">털 장갑</text><text class="chip" x="200" y="204">방수 우산</text>
<rect class="kafka" x="264" y="100" width="112" height="120" rx="8"/><text class="chip" x="320" y="120">금액 열</text><text class="chip" x="320" y="148">15,000</text><text class="chip" x="320" y="176">6,000</text><text class="chip" x="320" y="204">9,000</text>
<text class="chip" x="320" y="246">합계 30,000</text>
<text class="small" x="130" y="246">같은 종류끼리라 압축도 잘 돼요</text>
</svg>
<ol class="steps">
<li>장부지기는 금액 열(세로줄)만 읽어요 (예시)</li>
<li>주문 한 건을 통째로 읽으려면 여러 열의 값을 모아야 해요</li>
</ol>
<p class="more">참고: <a href="https://clickhouse.com/docs/get-started/about/intro">열 저장</a> · <a href="https://clickhouse.com/docs/engines/table-engines/mergetree-family/mergetree">MergeTree 저장 방식</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">적기: 한 번에 많이 적을수록 좋아요</h2>

<section class="slide">
<h3>적을 때마다 새 조각이 생기고 나중에 합쳐요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="점원이 주문을 1,000줄씩 두 번 보낸다. 1 장부지기가 조각 1을 만든다. 2 장부지기가 조각 2를 만든다. 3 장부지기가 나중에 두 조각을 2,000줄짜리 큰 조각으로 합친다. 줄 수는 설명용 예시다">
<defs><marker id="ch4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="308" rx="12"/>
<circle class="box" cx="54" cy="48" r="24"/><use class="ic" href="#i-server" x="39" y="33" width="30" height="30"/><text class="chip" x="54" y="92">점원(앱)</text>
<circle class="kafka" cx="200" cy="48" r="24"/><use class="ic" href="#i-user-round" x="185" y="33" width="30" height="30"/><text class="chip" x="200" y="92">장부지기</text>
<path class="line" d="M82,48 L170,48" marker-end="url(#ch4)"/>
<text class="chip" x="126" y="34">1,000줄씩</text>
<path class="line" d="M180,68 L112,128" marker-end="url(#ch4)"/>
<text class="chip" x="74" y="122">① 만들어요</text>
<path class="line" d="M220,68 L288,128" marker-end="url(#ch4)"/>
<text class="chip" x="326" y="122">② 만들어요</text>
<rect class="new" x="40" y="134" width="108" height="56" rx="8"/><text class="chip" x="94" y="157">조각 1</text><text class="small" x="94" y="179">1,000줄</text>
<rect class="new" x="252" y="134" width="108" height="56" rx="8"/><text class="chip" x="306" y="157">조각 2</text><text class="small" x="306" y="179">1,000줄</text>
<text class="chip" x="200" y="220">③ 나중에 합쳐요</text>
<path class="line" d="M94,194 L150,248" marker-end="url(#ch4)"/>
<path class="line" d="M306,194 L250,248" marker-end="url(#ch4)"/>
<rect class="kafka" x="146" y="246" width="108" height="56" rx="8"/><text class="chip" x="200" y="269">큰 조각</text><text class="chip" x="200" y="291">2,000줄</text>
</svg>
<ol class="steps">
<li>ClickHouse는 이 조각을 파트라고 불러요</li>
<li>ClickHouse가 작은 조각을 모아 큰 조각으로 합쳐요 (예시)</li>
<li>조각 하나 안에서도 열끼리 모아 적어요</li>
</ol>
<p class="more"><a href="{{ '/2026/12/14/elasticsearch/' | relative_url }}">9편</a>의 조각(샤드)과는 다른 조각이에요 · 참고: <a href="https://clickhouse.com/docs/engines/table-engines/mergetree-family/mergetree">MergeTree</a></p>
</section>

<section class="slide">
<h3>모으지 않고 한 줄씩 적으면 조각이 넘쳐요</h3>
<svg class="dg" viewBox="0 0 400 384" role="img" aria-label="같은 1,000줄을 적는 두 방식을 비교한다. 왼쪽은 모아 적기가 기본으로 꺼져 있던 옛 버전(26.3 전)에서 점원이 장부지기에게 한 줄씩 1,000번 보내 작은 조각이 많이 쌓인다. 오른쪽은 점원이 1,000줄을 모아 한 번에 보내 장부지기가 조각 하나를 만든다. 줄 수는 설명용 예시다">
<defs><marker id="ch5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="190" height="372" rx="12"/>
<text class="label center" x="101" y="30">한 줄씩 1,000번</text>
<text class="small" x="101" y="50">옛 버전(26.3 전)</text>
<circle class="box" cx="101" cy="82" r="22"/><use class="ic" href="#i-server" x="87" y="68" width="28" height="28"/>
<text class="chip" x="101" y="124">점원(앱)</text>
<path class="line" d="M101,132 L101,158" marker-end="url(#ch5)"/>
<text class="chip" x="145" y="150">1,000번</text>
<circle class="kafka" cx="101" cy="186" r="22"/><use class="ic" href="#i-user-round" x="87" y="172" width="28" height="28"/>
<text class="chip" x="101" y="228">장부지기</text>
<path class="line" d="M101,236 L101,258" marker-end="url(#ch5)"/>
<rect class="bad" x="30" y="266" width="30" height="22" rx="4"/><rect class="bad" x="68" y="266" width="30" height="22" rx="4"/><rect class="bad" x="106" y="266" width="30" height="22" rx="4"/><rect class="bad" x="144" y="266" width="30" height="22" rx="4"/><rect class="bad" x="30" y="294" width="30" height="22" rx="4"/><rect class="bad" x="68" y="294" width="30" height="22" rx="4"/><rect class="bad" x="106" y="294" width="30" height="22" rx="4"/><rect class="bad" x="144" y="294" width="30" height="22" rx="4"/>
<text class="big" x="101" y="338">⋮</text>
<text class="alert" x="101" y="366">합치기가 못 따라가요</text>
<rect class="line" x="204" y="6" width="190" height="372" rx="12"/>
<text class="label center" x="299" y="30">1,000줄 한 번에</text>
<text class="small" x="299" y="50">점원이 모아 보냄</text>
<circle class="box" cx="299" cy="82" r="22"/><use class="ic" href="#i-server" x="285" y="68" width="28" height="28"/>
<text class="chip" x="299" y="124">점원(앱)</text>
<path class="line" d="M299,132 L299,158" marker-end="url(#ch5)"/>
<text class="chip" x="343" y="150">1번</text>
<circle class="kafka" cx="299" cy="186" r="22"/><use class="ic" href="#i-user-round" x="285" y="172" width="28" height="28"/>
<text class="chip" x="299" y="228">장부지기</text>
<path class="line" d="M299,236 L299,258" marker-end="url(#ch5)"/>
<rect class="new" x="234" y="266" width="130" height="50" rx="8"/>
<text class="chip" x="299" y="288">조각 1</text>
<text class="chip" x="299" y="308">1,000줄</text>
<text class="chip" x="299" y="366">합칠 거리가 적어요</text>
<path class="rule" d="M200,12 L200,372"/>
</svg>
<ol class="steps">
<li>1,000번 나눠 적으면 조각이 쌓여요 (예시)</li>
<li>조각이 너무 많으면 새 기록을 거절해요(Too many parts)</li>
<li>공식 문서는 1,000줄 이상씩 권해요</li>
</ol>
<p class="more">참고: <a href="https://clickhouse.com/docs/optimize/bulk-inserts">한 번에 많이 넣기(1만~10만 줄 권장)</a> · <a href="https://clickhouse.com/docs/tips-and-tricks/too-many-parts">Too many parts</a></p>
</section>

<section class="slide">
<h3>한 줄씩 오면 장부지기가 모아 적어요</h3>
<svg class="dg" viewBox="0 0 400 342" role="img" aria-label="점원 1, 점원 2, 점원 3이 한 줄씩 보낸다. 1 장부지기가 받아 메모리에 모은다. 2 시간이 되거나 많이 모이면 3줄을 조각 하나로 한 번에 적는다. 3 다 적은 뒤에 장부지기가 점원들에게 답한다. 점원 수와 줄 수는 설명용 예시다">
<defs><marker id="ch6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="330" rx="12"/>
<rect class="line dash" x="60" y="18" width="280" height="92" rx="8"/>
<circle class="box" cx="110" cy="52" r="20"/><use class="ic" href="#i-server" x="96" y="38" width="28" height="28"/><text class="chip" x="110" y="94">점원 1</text>
<circle class="box" cx="200" cy="52" r="20"/><use class="ic" href="#i-server" x="186" y="38" width="28" height="28"/><text class="chip" x="200" y="94">점원 2</text>
<circle class="box" cx="290" cy="52" r="20"/><use class="ic" href="#i-server" x="276" y="38" width="28" height="28"/><text class="chip" x="290" y="94">점원 3</text>
<path class="line" d="M170,112 L184,160" marker-end="url(#ch6)"/>
<text class="chip" x="104" y="140">① 한 줄씩 보내요</text>
<path class="line" d="M216,160 L230,112" marker-end="url(#ch6)"/>
<text class="chip" x="302" y="140">③ 적은 뒤 답해요</text>
<circle class="kafka" cx="200" cy="188" r="26"/><use class="ic" href="#i-user-round" x="186" y="174" width="28" height="28"/>
<text class="chip" x="262" y="193">장부지기</text>
<text class="small" x="106" y="193">메모리에 모아요</text>
<path class="line" d="M200,218 L200,256" marker-end="url(#ch6)"/>
<text class="chip" x="274" y="242">② 한 번에 적어요</text>
<rect class="new" x="140" y="262" width="120" height="58" rx="8"/>
<text class="chip" x="200" y="286">조각 하나</text>
<text class="chip" x="200" y="308">3줄</text>
</svg>
<ol class="steps">
<li>점원이 못 모을 때 장부지기가 대신해요</li>
<li>모은 줄을 저장해야 점원이 응답을 받고 조회할 수 있어요</li>
<li>26.3부터는 기본 설정에서 줄을 모아 저장해요 (예시는 3줄)</li>
</ol>
<p class="more">참고: <a href="https://clickhouse.com/blog/clickhouse-release-26-03">26.3 LTS 출시 글</a> · <a href="https://clickhouse.com/docs/optimize/asynchronous-inserts">async_insert 설정</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">고치기: 고치고 지우기는 서툴러요</h2>

<section class="slide">
<h3>ALTER로 한 칸만 고쳐도 열을 새로 써요</h3>
<svg class="dg" viewBox="0 0 400 280" role="img" aria-label="점원이 장부지기에게 ALTER TABLE UPDATE로 금액 9,000을 8,000으로 고쳐 달라고 한다. 장부지기는 금액 열의 15,000, 6,000, 9,000을 읽어 15,000, 6,000, 8,000인 새 금액 열을 통째로 쓴다. 옛 열은 나중에 버린다. 값은 설명용 예시다">
<defs><marker id="ch7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="268" rx="12"/>
<circle class="box" cx="52" cy="46" r="24"/><use class="ic" href="#i-server" x="38" y="32" width="28" height="28"/>
<text class="chip" x="52" y="90">점원(앱)</text>
<circle class="kafka" cx="270" cy="46" r="24"/><use class="ic" href="#i-user-round" x="256" y="32" width="28" height="28"/>
<text class="chip" x="270" y="90">장부지기</text>
<path class="line" d="M82,46 L240,46" marker-end="url(#ch7)"/>
<text class="chip" x="161" y="32">9,000을 8,000으로</text>
<rect class="box" x="16" y="112" width="142" height="128" rx="8"/>
<text class="chip" x="87" y="136">옛 금액 열</text>
<text class="chip" x="87" y="166">15,000</text>
<text class="chip" x="87" y="194">6,000</text>
<text class="alert" x="87" y="222">9,000</text>
<path class="line" d="M162,184 L236,184" marker-end="url(#ch7)"/>
<text class="chip" x="200" y="170">새로 써요</text>
<rect class="new" x="242" y="112" width="142" height="128" rx="8"/>
<text class="chip" x="313" y="136">새 금액 열</text>
<text class="chip" x="313" y="166">15,000</text>
<text class="chip" x="313" y="194">6,000</text>
<text class="chip" x="313" y="222">8,000</text>
<text class="small" x="87" y="262">나중에 버려요</text>
</svg>
<ol class="steps">
<li>ALTER TABLE … UPDATE 명령이에요 (예시)</li>
<li>남은 작업은 멈춰도 바꾼 값은 못 되돌려요</li>
<li>작업 도중 조회하면 아직 고치지 않은 값도 보여요</li>
</ol>
<p class="more">참고: <a href="https://clickhouse.com/docs/sql-reference/statements/alter">뮤테이션</a> · <a href="https://clickhouse.com/docs/sql-reference/statements/kill">KILL MUTATION</a> · <a href="https://clickhouse.com/docs/sql-reference/statements/alter/update">ALTER UPDATE</a> · <a href="https://clickhouse.com/docs/sql-reference/statements/update">가벼운 UPDATE(베타)</a></p>
</section>

<section class="slide">
<h3>지운 줄은 표시만 하고 나중에 치워요</h3>
<svg class="dg" viewBox="0 0 400 316" role="img" aria-label="점원이 장부지기에게 DELETE로 102번 줄을 지워 달라고 한다. 지운 직후에는 101, 102, 103번이 든 조각에서 102번에 지움 표시만 붙고 디스크에는 남아 있다. 나중에 104번이 든 다른 조각과 합치면 101, 103, 104번만 새 조각에 남는다. 번호는 설명용 예시다">
<defs><marker id="ch8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="304" rx="12"/>
<circle class="box" cx="54" cy="46" r="24"/><use class="ic" href="#i-server" x="40" y="32" width="28" height="28"/>
<text class="chip" x="54" y="90">점원(앱)</text>
<circle class="kafka" cx="270" cy="46" r="24"/><use class="ic" href="#i-user-round" x="256" y="32" width="28" height="28"/>
<text class="chip" x="270" y="90">장부지기</text>
<path class="line" d="M82,46 L240,46" marker-end="url(#ch8)"/>
<text class="chip" x="161" y="32">102 지워 (DELETE)</text>
<text class="chip" x="87" y="122">① 지운 직후</text>
<text class="chip" x="313" y="122">② 합친 뒤</text>
<rect class="box" x="30" y="134" width="114" height="108" rx="8"/>
<text class="chip" x="87" y="158">101</text>
<rect class="bad" x="46" y="170" width="82" height="28" rx="6"/>
<text class="chip" x="87" y="189">102 ✕</text>
<text class="chip" x="87" y="226">103</text>
<rect class="box" x="30" y="250" width="114" height="44" rx="8"/>
<text class="chip" x="87" y="277">104</text>
<path class="line" d="M150,188 L250,206" marker-end="url(#ch8)"/>
<path class="line" d="M150,272 L250,226" marker-end="url(#ch8)"/>
<text class="chip" x="198" y="160">합쳐요</text>
<rect class="new" x="256" y="160" width="114" height="120" rx="8"/>
<text class="chip" x="313" y="192">101</text>
<text class="chip" x="313" y="224">103</text>
<text class="chip" x="313" y="256">104</text>
</svg>
<ol class="steps">
<li>표시한 줄은 지우자마자 조회에서 빠져요</li>
<li>디스크에서는 조각을 합칠 때 치워요</li>
<li>언제 치워질지는 정해져 있지 않아요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://clickhouse.com/docs/sql-reference/statements/delete">DELETE</a></p>
</section>

<section class="slide">
<h3>같은 번호를 또 적어도 받아 줘요</h3>
<svg class="dg" viewBox="0 0 400 342" role="img" aria-label="두 표에 똑같이 101번 9,000원을 적은 뒤 101번 8,000원을 또 적어 조각이 2개다. 위 보통 MergeTree 표는 조각을 합친 뒤에도 두 줄이 모두 남는다. 아래 ReplacingMergeTree 표는 합치면 나중에 적은 8,000원 한 줄만 남는다. 값은 설명용 예시다">
<defs><marker id="ch9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="160" rx="12"/>
<text class="label center" x="200" y="32">보통 표 (MergeTree)</text>
<text class="chip" x="90" y="60">조각 2개</text>
<text class="chip" x="310" y="60">합친 조각</text>
<rect class="box" x="24" y="72" width="132" height="34" rx="8"/>
<text class="chip" x="90" y="94">101 · 9,000</text>
<rect class="box" x="24" y="112" width="132" height="34" rx="8"/>
<text class="chip" x="90" y="134">101 · 8,000</text>
<path class="line" d="M164,109 L236,109" marker-end="url(#ch9)"/>
<text class="chip" x="200" y="97">합쳐요</text>
<rect class="bad" x="244" y="72" width="132" height="74" rx="8"/>
<text class="chip" x="310" y="102">101 · 9,000</text>
<text class="chip" x="310" y="130">101 · 8,000</text>
<rect class="line" x="6" y="176" width="388" height="160" rx="12"/>
<text class="label center" x="200" y="202">겹침 치우는 표 (ReplacingMergeTree)</text>
<text class="chip" x="90" y="230">조각 2개</text>
<text class="chip" x="310" y="230">합친 조각</text>
<rect class="box" x="24" y="242" width="132" height="34" rx="8"/>
<text class="chip" x="90" y="264">101 · 9,000</text>
<rect class="box" x="24" y="282" width="132" height="34" rx="8"/>
<text class="chip" x="90" y="304">101 · 8,000</text>
<path class="line" d="M164,279 L236,279" marker-end="url(#ch9)"/>
<text class="chip" x="200" y="267">합쳐요</text>
<rect class="new" x="244" y="242" width="132" height="74" rx="8"/>
<text class="chip" x="310" y="284">101 · 8,000</text>
<path class="rule" d="M12,171 L388,171"/>
</svg>
<ol class="steps">
<li>번호(기본 키)가 같아도 막지 않아요 (예시)</li>
<li>ReplacingMergeTree는 새 줄로 값을 고쳐요</li>
<li>FINAL로 최신 줄만 읽으면 조회가 느려질 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://clickhouse.com/docs/engines/table-engines/mergetree-family/mergetree">MergeTree 기본 키</a> · <a href="https://clickhouse.com/docs/engines/table-engines/mergetree-family/replacingmergetree">ReplacingMergeTree</a> · <a href="https://clickhouse.com/docs/sql-reference/statements/select/from">FINAL</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: ClickHouse는 언제 골라요?</h2>

<section class="slide">
<h3>ClickHouse는 쌓이는 기록의 통계에 맞아요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="왼쪽 ClickHouse를 고를 때는 클릭과 방문 기록 통계, 서버 기록 모아 세기, 큰 합계 화면이다. 오른쪽 표 장부를 고를 때는 주문과 재고를 자주 고치기, 번호로 한 건씩 꺼내기, 여러 표를 함께 고치기다">
<rect class="line" x="6" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="101" y="36">ClickHouse</text>
<rect class="kafka" x="18" y="56" width="166" height="50" rx="8"/><text class="chip" x="101" y="86">클릭·방문 통계</text>
<rect class="kafka" x="18" y="118" width="166" height="50" rx="8"/><text class="chip" x="101" y="148">서버 기록 모아 세기</text>
<rect class="kafka" x="18" y="180" width="166" height="50" rx="8"/><text class="chip" x="101" y="210">큰 합계 화면</text>
<rect class="line" x="204" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="299" y="36">표 장부(관계형)</text>
<rect class="box" x="216" y="56" width="166" height="50" rx="8"/><text class="chip" x="299" y="86">주문·재고 고치기</text>
<rect class="box" x="216" y="118" width="166" height="50" rx="8"/><text class="chip" x="299" y="148">번호로 한 건 보기</text>
<rect class="box" x="216" y="180" width="166" height="50" rx="8"/><text class="chip" x="299" y="210">여러 표 함께 고치기</text>
<path class="rule" d="M200,12 L200,242"/>
</svg>
<ol class="steps">
<li>인덱스가 묶음을 가리켜 한 건만 찾아도 여러 줄을 읽어요</li>
<li>여러 표를 묶어 고치기는 아직 시험 기능이에요</li>
</ol>
<p class="more">참고: <a href="https://clickhouse.com/docs/guides/developer/transactional">트랜잭션</a> · <a href="https://clickhouse.com/docs/engines/table-engines/mergetree-family/mergetree">MergeTree 찾아보기</a> · <a href="https://clickhouse.com/docs/get-started/about/distinctive-features">특징과 한계</a></p>
</section>

<section class="slide">
<h3>원본은 표 장부에 두고 모아서 옮겨 적어요</h3>
<svg class="dg" viewBox="0 0 400 364" role="img" aria-label="1 점원이 주문을 표 장부인 PostgreSQL에 적는다. 2 옮기는 도구가 표 장부에서 주문을 가져간다. 3 도구가 모은 주문을 ClickHouse 분석 장부에 적는다. 4 점원이 이번 달 합계는 ClickHouse에 묻는다">
<defs><marker id="ch10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="352" rx="12"/>
<circle class="box" cx="56" cy="180" r="26"/><use class="ic" href="#i-server" x="41" y="165" width="30" height="30"/><text class="chip" x="56" y="226">점원(앱)</text>
<text class="big" x="300" y="34">표 장부</text>
<image href="{{ '/assets/cursors/postgresql.svg' | relative_url }}" x="228" y="40" width="20" height="20" preserveAspectRatio="xMidYMid meet"/><text class="small" x="300" y="55">PostgreSQL</text>
<circle class="box" cx="300" cy="94" r="30"/><use class="ic" href="#i-book-open" x="282" y="76" width="36" height="36"/>
<circle class="box" cx="300" cy="180" r="22"/><use class="ic" href="#i-arrow-right-left" x="286" y="166" width="28" height="28"/>
<text class="chip" x="360" y="176">옮기는</text><text class="chip" x="360" y="194">도구</text>
<circle class="kafka" cx="300" cy="272" r="30"/><use class="ic" href="#i-book-open" x="282" y="254" width="36" height="36"/><text class="big" x="300" y="324">분석 장부</text>
<image href="{{ '/assets/images/db/clickhouse.png' | relative_url }}" x="228" y="332" width="18" height="18" preserveAspectRatio="xMidYMid meet"/><text class="small" x="300" y="346">ClickHouse</text>
<path class="line" d="M84,162 L264,100" marker-end="url(#ch10)"/>
<text class="chip" x="146" y="110">① 주문 적기</text>
<path class="line" d="M300,128 L300,154" marker-end="url(#ch10)"/>
<text class="chip" x="350" y="146">② 가져가요</text>
<path class="line" d="M300,206 L300,238" marker-end="url(#ch10)"/>
<text class="chip" x="353" y="228">③ 모아 적어요</text>
<path class="line" d="M84,198 L264,264" marker-end="url(#ch10)"/>
<text class="chip" x="130" y="266">④ 이번 달 합계?</text>
</svg>
<ol class="steps">
<li>옮기는 앱이나 도구를 따로 둬요</li>
<li>아직 안 옮긴 주문은 합계에서 빠져요</li>
<li>원본을 고치면 분석 장부도 맞춰야 해요</li>
</ol>
<p class="more">장부를 더할 때의 대가는 <a href="{{ '/2026/12/13/which-database/' | relative_url }}">1편</a>에서 봐요</p>
</section>
</div>

</div>
