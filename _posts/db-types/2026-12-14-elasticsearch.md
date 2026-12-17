---
layout: post
title: "Elasticsearch(엘라스틱서치)는 어떤 DB일까? 가게 장부로 이해하는 검색 엔진"
description: "Elasticsearch(엘라스틱서치)란 무엇이고 언제 쓸까요? 역색인과 검색 점수, 한국어 nori 분석기, 기본 1초마다 반영하는 refresh, 샤드, 매핑과 백업 주의점을 그림으로 이해해요."
date: 2026-12-14 11:20:00 +0900
series: db-types
episode: 9
summary: "Elasticsearch(엘라스틱서치)는 상품 설명을 낱말로 나누고, 낱말마다 상품 번호를 적어 두는 검색 엔진이에요. 상품 설명을 전부 읽지 않고도 '장화'가 들어간 상품을 찾을 수 있어요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></symbol>
<symbol id="i-table" viewBox="0 0 24 24"><path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"/></symbol>
<symbol id="i-file-text" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 글 속 낱말은 찾기 힘들어요</h2>

<section class="slide">
<h3>글자순 색인으로는 설명 중간의 낱말을 찾기 어려워요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="점원인 앱이 상품 설명에서 장화를 찾는다. 위는 상품이 3개라 설명 3개를 읽는다. 아래는 상품이 30만 개라 설명 30만 개를 읽는다. 개수는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="140" rx="12"/>
<text class="label center" x="200" y="28">상품 3개</text>
<circle class="box" cx="58" cy="62" r="22"/><use class="ic" href="#i-server" x="43" y="47" width="30" height="30"/><text class="chip" x="58" y="100">점원(앱)</text><text class="chip" x="58" y="119">'장화' 찾기</text><text class="small" x="58" y="137">3개 읽음</text>
<rect class="kafka" x="134" y="40" width="248" height="28" rx="6"/><text class="chip" x="258" y="59">1번 설명: 방수 장화</text>
<rect class="kafka" x="134" y="74" width="248" height="28" rx="6"/><text class="chip" x="258" y="93">2번 설명: 방수 우산</text>
<rect class="kafka" x="134" y="108" width="248" height="28" rx="6"/><text class="chip" x="258" y="127">3번 설명: 털 장갑</text>
<rect class="line" x="6" y="154" width="388" height="140" rx="12"/>
<text class="label center" x="200" y="176">상품 30만 개</text>
<circle class="box" cx="58" cy="210" r="22"/><use class="ic" href="#i-server" x="43" y="195" width="30" height="30"/><text class="chip" x="58" y="248">점원(앱)</text><text class="chip" x="58" y="267">'장화' 찾기</text><text class="alert" x="58" y="285">30만 개 읽음</text>
<rect class="kafka" x="134" y="188" width="248" height="28" rx="6"/><text class="chip" x="258" y="207">1번 설명: 방수 장화</text>
<text class="big" x="258" y="245">⋮</text>
<rect class="kafka" x="134" y="256" width="248" height="28" rx="6"/><text class="chip" x="258" y="275">30만 번째 설명</text>
<path class="rule" d="M12,150 L388,150"/>
</svg>
<ol class="steps">
<li>일반적인 글자순 색인은 설명의 첫 글자부터 정렬해요</li>
<li>설명 중간의 '장화'는 이 색인으로 바로 찾기 어려워요</li>
</ol>
<p class="more"><a href="{{ '/2026/12/11/database-index/' | relative_url }}">데이터베이스 3편: 찾아보기</a> · 참고: <a href="https://www.postgresql.org/docs/current/indexes-types.html">PostgreSQL 인덱스 종류</a> · <a href="https://www.postgresql.org/docs/current/textsearch-intro.html">PostgreSQL 전문 검색</a></p>
</section>

<section class="slide">
<h3>글자를 통째로 비교하면 '방수 장화'를 놓쳐요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="1 손님이 점원인 앱에 장화 방수를 찾아 달라고 한다. 2 점원이 표 장부의 1번 설명 방수 장화와 글자를 통째로 비교한다. 순서가 달라 3 손님에게 없다고 답한다">
<defs><marker id="es1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="278" rx="12"/>
<circle class="me" cx="58" cy="62" r="24"/><use class="ic" href="#i-user-round" x="42" y="46" width="32" height="32"/><text class="big" x="58" y="112">손님</text>
<circle class="box" cx="200" cy="62" r="24"/><use class="ic" href="#i-server" x="184" y="46" width="32" height="32"/><text class="big" x="200" y="112">점원(앱)</text>
<circle class="new" cx="342" cy="62" r="24"/><use class="ic" href="#i-table" x="326" y="46" width="32" height="32"/><text class="big" x="342" y="112">표 장부</text>
<path class="line" d="M86,62 L170,62" marker-end="url(#es1)"/><text class="chip" x="128" y="48">① 찾아 줘</text>
<path class="line" d="M230,62 L312,62" marker-end="url(#es1)"/><text class="chip" x="271" y="48">② 비교</text>
<path class="line" d="M170,80 L86,80" marker-end="url(#es1)"/><text class="alert" x="128" y="97">③ 없어요</text>
<rect class="box" x="84" y="132" width="232" height="50" rx="8"/><text class="small" x="200" y="152">찾는 글자</text><text class="chip" x="200" y="172">장화 방수</text>
<circle class="bad" cx="200" cy="200" r="12"/><text class="alert" x="200" y="205">✕</text><text class="alert" x="270" y="205">서로 달라요</text>
<rect class="new" x="84" y="218" width="232" height="50" rx="8"/><text class="small" x="200" y="238">적힌 글자 (1번 설명)</text><text class="chip" x="200" y="258">방수 장화</text>
</svg>
<ol class="steps">
<li>손님은 낱말 순서를 마음대로 써요</li>
<li>'장화 방수'는 '방수 장화'와 순서가 달라 빠져요</li>
</ol>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>샤이 배논(Shay Banon)은 아내를 위한 요리법 앱을 만들면서 2005년에 검색 도구 Compass를 공개했어요.</p>
<p>2009년에 Elasticsearch를 새로 쓰기 시작해 2010년에 공개했어요. 낱말 검색에는 Apache Lucene(루씬)이라는 검색 코드 묶음을 써요.</p>
<p>참고: <a href="https://www.elastic.co/blog/licensing-change">배논이 쓴 Elastic 블로그</a> · <a href="https://www.elastic.co/docs/manage-data/data-store/near-real-time-search">Lucene 위에서 동작</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">검색 장부: 낱말마다 번호를 적어요</h2>

<section class="slide">
<h3>Elasticsearch는 낱말을 찾는 검색 엔진이에요</h3>
<svg class="dg" viewBox="0 0 400 204" role="img" aria-label="점원인 앱이 장부지기 Elasticsearch에게 HTTP로 부탁하고, 장부지기가 검색 장부를 읽고 쓴다. 상품 한 건이 문서이고 문서 묶음이 인덱스다">
<defs><marker id="es2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="192" rx="12"/>
<circle class="box" cx="54" cy="72" r="28"/><use class="ic" href="#i-server" x="36" y="54" width="36" height="36"/><text class="big" x="54" y="128">점원(앱)</text>
<circle class="kafka" cx="200" cy="72" r="42"/><use class="ic" href="#i-user-round" x="175" y="47" width="50" height="50"/><text class="big" x="200" y="136">장부지기</text>
<image href="{{ '/assets/images/db/elasticsearch.png' | relative_url }}" x="126" y="145" width="22" height="22" preserveAspectRatio="xMidYMid meet"/><text class="small" x="208" y="161">Elasticsearch</text>
<circle class="new" cx="346" cy="72" r="28"/><use class="ic" href="#i-book-open" x="328" y="54" width="36" height="36"/><text class="big" x="346" y="128">검색 장부</text><text class="small" x="340" y="161">문서 묶음</text><text class="small" x="340" y="181">(인덱스)</text>
<path class="line" d="M88,72 L152,72" marker-start="url(#es2)" marker-end="url(#es2)"/><text class="chip" x="120" y="58">HTTP</text>
<path class="line" d="M248,72 L312,72" marker-start="url(#es2)" marker-end="url(#es2)"/><text class="chip" x="280" y="58">읽고 써요</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M88,72 L152,72"/></circle>
</svg>
<ol class="steps">
<li>점원(앱)은 웹 요청(HTTP)으로 상품을 저장하고 검색해요</li>
<li>여기서 인덱스는 상품(문서) 묶음 이름이에요</li>
<li>기본 기능은 무료로 쓸 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://www.elastic.co/docs/manage-data/data-store/index-basics">인덱스와 문서</a> · <a href="https://www.elastic.co/pricing/faq/licensing">라이선스(Elastic License·AGPL·SSPL)</a> · <a href="https://www.elastic.co/subscriptions">무료 Basic 등급</a> · <a href="https://www.elastic.co/docs/release-notes/elasticsearch">9.6 릴리스 노트</a></p>
</section>

<section class="slide">
<h3>저장할 때 낱말마다 상품 번호를 적어요</h3>
<svg class="dg" viewBox="0 0 400 362" role="img" aria-label="1 점원이 새 상품 4번 방수 장갑을 저장한다. 2 장부지기가 설명을 방수와 장갑 두 낱말로 자른다. 3 검색 장부인 인덱스의 낱말 목록에 4번을 더해 방수에는 1번, 2번, 4번, 장갑에는 3번, 4번이 적힌다. 장화는 1번, 우산은 2번, 털은 3번이다">
<defs><marker id="es3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="350" rx="12"/>
<circle class="box" cx="52" cy="48" r="24"/><use class="ic" href="#i-server" x="36" y="32" width="32" height="32"/><text class="chip" x="52" y="92">점원(앱)</text>
<circle class="kafka" cx="330" cy="48" r="24"/><use class="ic" href="#i-user-round" x="314" y="32" width="32" height="32"/><text class="chip" x="330" y="92">장부지기</text>
<path class="line" d="M80,48 L300,48" marker-end="url(#es3)"/><text class="chip" x="190" y="34">① 4번을 저장해요</text><text class="small" x="190" y="68">4번 방수 장갑</text>
<path class="line" d="M330,104 L330,120 L200,120 L200,146" marker-end="url(#es3)"/><text class="chip" x="120" y="125">② 낱말로 잘라요</text>
<rect class="kafka" x="96" y="154" width="88" height="34" rx="6"/><text class="chip" x="140" y="176">방수</text>
<rect class="kafka" x="216" y="154" width="88" height="34" rx="6"/><text class="chip" x="260" y="176">장갑</text>
<text class="label center" x="200" y="220">③ 검색 장부의 낱말 목록에 4번을 더해요</text>
<rect class="kafka" x="24" y="236" width="170" height="32" rx="6"/><text class="chip" x="109" y="257">방수 → 1, 2, 4</text>
<rect class="kafka" x="206" y="236" width="170" height="32" rx="6"/><text class="chip" x="291" y="257">장갑 → 3, 4</text>
<rect class="box" x="24" y="274" width="170" height="32" rx="6"/><text class="chip" x="109" y="295">장화 → 1</text>
<rect class="box" x="206" y="274" width="170" height="32" rx="6"/><text class="chip" x="291" y="295">우산 → 2</text>
<rect class="box" x="24" y="312" width="170" height="32" rx="6"/><text class="chip" x="109" y="333">털 → 3</text>
</svg>
<ol class="steps">
<li>글을 낱말로 자르는 일이 텍스트 분석이에요</li>
<li>낱말마다 상품 번호를 모아 둔 목록을 역색인이라고 해요</li>
</ol>
<p class="more">1번부터 3번까지의 상품: <a href="{{ '/2026/12/13/which-database/' | relative_url }}">1편</a> · 참고: <a href="https://www.elastic.co/docs/solutions/search/full-text/how-full-text-works">전문 검색 동작</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">찾기: 검색어도 낱말로 잘라요</h2>

<section class="slide">
<h3>검색 점수가 높은 상품부터 보여 줘요</h3>
<svg class="dg" viewBox="0 0 400 370" role="img" aria-label="1 점원이 장화 방수를 장부지기에게 보낸다. 2 장부지기가 장화와 방수로 자른다. 낱말 목록에서 장화는 1번, 방수는 1번, 2번, 4번이다. 3 점수 순서로 두 낱말이 맞는 1번이 먼저 나오고 한 낱말만 맞는 2번과 4번이 뒤에 나온다. 3번은 나오지 않는다">
<defs><marker id="es4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="358" rx="12"/>
<circle class="box" cx="52" cy="46" r="22"/><use class="ic" href="#i-server" x="37" y="31" width="30" height="30"/><text class="chip" x="52" y="86">점원(앱)</text>
<circle class="kafka" cx="330" cy="46" r="22"/><use class="ic" href="#i-user-round" x="315" y="31" width="30" height="30"/><text class="chip" x="330" y="86">장부지기</text>
<path class="line" d="M80,46 L302,46" marker-end="url(#es4)"/><text class="chip" x="190" y="32">① '장화 방수'</text>
<path class="line" d="M330,98 L330,114 L200,114 L200,136" marker-end="url(#es4)"/><text class="chip" x="120" y="119">② 낱말로 잘라요</text>
<rect class="kafka" x="24" y="142" width="170" height="34" rx="6"/><text class="chip" x="109" y="164">장화 → 1</text>
<rect class="kafka" x="206" y="142" width="170" height="34" rx="6"/><text class="chip" x="291" y="164">방수 → 1, 2, 4</text>
<path class="line" d="M200,182 L200,206" marker-end="url(#es4)"/><text class="chip" x="286" y="199">③ 점수 높은 순</text>
<rect class="kafka" x="24" y="218" width="352" height="34" rx="6"/><text class="chip" x="120" y="240">1번 방수 장화</text><text class="small" x="300" y="240">두 낱말 맞음</text>
<rect class="box" x="24" y="260" width="352" height="34" rx="6"/><text class="chip" x="120" y="282">2번 방수 우산</text><text class="small" x="300" y="282">한 낱말 맞음</text>
<rect class="box" x="24" y="302" width="352" height="34" rx="6"/><text class="chip" x="120" y="324">4번 방수 장갑</text><text class="small" x="300" y="324">한 낱말 맞음</text>
</svg>
<ol class="steps">
<li>검색어도 같은 방법으로 낱말로 잘라요</li>
<li>기본 검색은 한 낱말만 맞아도 찾아요</li>
<li>장부지기가 점수를 매겨 높은 것부터 줘요</li>
</ol>
<p class="more">참고: <a href="https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-match-query">match 검색(모두 맞게 찾기도 가능)</a> · <a href="https://www.elastic.co/docs/solutions/search/full-text/how-full-text-works">점수 계산(BM25)</a></p>
</section>

<section class="slide">
<h3>한국어는 '를' 같은 조사를 떼야 해요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="1번 설명이 방수 장화를 팔아요일 때 장화를 찾는 두 경우를 비교한다. 위 기본 분석기는 방수, 장화를, 팔아요로 자르므로 장화로 찾으면 1번이 안 나온다. 아래 nori 분석기는 조사 를을 떼어 장화를 따로 잘라 1번이 나온다. 나머지 낱말은 생략한 예시다">
<rect class="line" x="6" y="6" width="388" height="156" rx="12"/>
<text class="label center" x="200" y="30">기본 분석기 (standard)</text>
<text class="chip" x="200" y="60">1번 설명이 '방수 장화를 팔아요'라면</text>
<rect class="box" x="30" y="72" width="104" height="36" rx="6"/><text class="chip" x="82" y="95">방수</text>
<rect class="bad" x="148" y="72" width="104" height="36" rx="6"/><text class="chip" x="200" y="95">장화를</text>
<rect class="box" x="266" y="72" width="104" height="36" rx="6"/><text class="chip" x="318" y="95">팔아요</text>
<text class="alert" x="200" y="142">'장화'로 찾으면 1번이 없음</text>
<rect class="line" x="6" y="170" width="388" height="154" rx="12"/>
<text class="label center" x="200" y="194">한국어 분석기 (nori)</text>
<text class="chip" x="200" y="224">1번 설명이 '방수 장화를 팔아요'라면</text>
<rect class="box" x="30" y="236" width="104" height="36" rx="6"/><text class="chip" x="82" y="259">방수</text>
<rect class="kafka" x="148" y="236" width="104" height="36" rx="6"/><text class="chip" x="200" y="259">장화</text>
<rect class="box" x="266" y="236" width="104" height="36" rx="6"/><text class="chip" x="318" y="259">⋯</text>
<text class="chip" x="200" y="306">'장화'로 찾으면 1번이 나와요</text>
<path class="rule" d="M12,166 L388,166"/>
</svg>
<ol class="steps">
<li>기본 분석기는 '장화를'을 한 낱말로 봐요</li>
<li>개발자가 nori 추가 기능(플러그인)을 깔아요</li>
<li>설명 칸(필드)을 만들 때 nori로 정해요</li>
</ol>
<p class="more">참고: <a href="https://www.elastic.co/docs/reference/text-analysis/analysis-standard-analyzer">standard 분석기</a> · <a href="https://www.elastic.co/docs/reference/elasticsearch/plugins/analysis-nori">nori 플러그인</a> · <a href="https://www.elastic.co/docs/reference/elasticsearch/plugins/analysis-nori-analyzer">nori 분석기 구성</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">저장: 늦게 보이고 나눠 담아요</h2>

<section class="slide">
<h3>저장해도 검색되기까지 잠깐 걸려요</h3>
<svg class="dg" viewBox="0 0 400 366" role="img" aria-label="낱말 목록의 장갑에는 처음에 3번만 있다. 1 점원이 4번 상품을 저장한다. 2 장부지기가 저장했다고 답한다. 3 점원이 바로 장갑을 찾는다. 4 장부지기는 3번만 있다고 답한다. 5 장부지기가 4번을 낱말 목록에 올려 장갑에 3번과 4번이 적힌다. 6 점원이 다시 찾으면 3번과 4번이 나온다">
<defs><marker id="es5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="354" rx="12"/>
<circle class="box" cx="40" cy="40" r="20"/><use class="ic" href="#i-server" x="26" y="26" width="28" height="28"/><text class="chip" x="40" y="80">점원</text>
<circle class="kafka" cx="170" cy="40" r="20"/><use class="ic" href="#i-user-round" x="156" y="26" width="28" height="28"/><text class="chip" x="170" y="80">장부지기</text>
<circle class="new" cx="284" cy="40" r="20"/><use class="ic" href="#i-book-open" x="270" y="26" width="28" height="28"/><text class="chip" x="284" y="80">낱말 목록</text>
<path class="line dash" d="M40,92 L40,350"/><path class="line dash" d="M170,92 L170,350"/><path class="line dash" d="M284,92 L284,350"/>
<rect class="box" x="294" y="102" width="92" height="44" rx="6"/><text class="small" x="340" y="120">장갑 목록</text><text class="chip" x="340" y="139">3</text>
<path class="line" d="M44,122 L166,122" marker-end="url(#es5)"/><text class="chip" x="105" y="110">① 4번 저장해요</text>
<path class="line" d="M166,164 L44,164" marker-end="url(#es5)"/><text class="chip" x="105" y="152">② 저장했어요</text>
<path class="line" d="M44,206 L166,206" marker-end="url(#es5)"/><text class="chip" x="105" y="194">③ '장갑' 찾아요</text>
<path class="line" d="M166,248 L44,248" marker-end="url(#es5)"/><text class="alert" x="105" y="236">④ 3번만 있어요</text>
<path class="line" d="M174,294 L280,294" marker-end="url(#es5)"/><text class="chip" x="227" y="282">⑤ 4번 올려요</text>
<rect class="new" x="294" y="272" width="92" height="44" rx="6"/><text class="small" x="340" y="290">장갑 목록</text><text class="chip" x="340" y="309">3, 4</text>
<path class="line" d="M166,338 L44,338" marker-end="url(#es5)"/><text class="chip" x="105" y="326">⑥ 이제 3·4번</text>
</svg>
<ol class="steps">
<li>기본 설정에서는 1초마다 새 상품을 검색에 반영해요(refresh)</li>
<li>자주 반영할수록 서버가 할 일이 늘어요</li>
<li>30초간 검색이 없으면 다음 검색까지 자동 반영을 쉬어요</li>
</ol>
<p class="more">참고: <a href="https://www.elastic.co/docs/manage-data/data-store/near-real-time-search">거의 실시간 검색</a> · <a href="https://www.elastic.co/docs/reference/elasticsearch/index-settings/index-modules">refresh_interval(Serverless는 5초)</a> · <a href="https://www.elastic.co/docs/reference/elasticsearch/rest-apis/refresh-parameter">바로 보여야 할 때의 refresh 옵션</a></p>
</section>

<section class="slide">
<h3>인덱스를 조각으로 나누고 조각마다 사본을 둬요</h3>
<svg class="dg" viewBox="0 0 400 232" role="img" aria-label="서버마다 장부지기 Elasticsearch가 하나씩 있고, 상품 인덱스를 두 조각으로 나눠 함께 맡는다. 서버 1에는 조각 1의 대표와 조각 2의 사본이 있고 서버 2에는 조각 2의 대표와 조각 1의 사본이 있다. 조각 1에는 1번과 2번, 조각 2에는 3번과 4번 상품이 있다. 배치는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="220" rx="12"/>
<rect class="line dash" x="18" y="18" width="176" height="196" rx="10"/>
<rect class="line dash" x="206" y="18" width="176" height="196" rx="10"/>
<circle class="kafka" cx="106" cy="52" r="22"/><use class="ic" href="#i-user-round" x="91" y="37" width="30" height="30"/><text class="big" x="106" y="96">서버 1 장부지기</text>
<circle class="kafka" cx="294" cy="52" r="22"/><use class="ic" href="#i-user-round" x="279" y="37" width="30" height="30"/><text class="big" x="294" y="96">서버 2 장부지기</text>
<rect class="kafka" x="30" y="108" width="152" height="44" rx="6"/><text class="chip" x="106" y="126">조각 1 대표</text><text class="small" x="106" y="145">상품 1·2번</text>
<rect class="new" x="30" y="160" width="152" height="44" rx="6"/><text class="chip" x="106" y="178">조각 2 사본</text><text class="small" x="106" y="197">상품 3·4번</text>
<rect class="kafka" x="218" y="108" width="152" height="44" rx="6"/><text class="chip" x="294" y="126">조각 2 대표</text><text class="small" x="294" y="145">상품 3·4번</text>
<rect class="new" x="218" y="160" width="152" height="44" rx="6"/><text class="chip" x="294" y="178">조각 1 사본</text><text class="small" x="294" y="197">상품 1·2번</text>
</svg>
<ol class="steps">
<li>서버 한 대에 벅차면 조각(샤드)으로 나눠요</li>
<li>대표 조각이 먼저 기록한 뒤 사본(레플리카)에 전해요</li>
<li>1~4번은 서버 한 대가 꺼져도 남아요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://www.elastic.co/docs/deploy-manage/distributed-architecture/clusters-nodes-shards">노드와 샤드</a> · <a href="https://www.elastic.co/docs/troubleshoot/elasticsearch/red-yellow-cluster-status">사본 배치 규칙</a> · <a href="https://www.elastic.co/docs/deploy-manage/distributed-architecture/reading-and-writing-documents">대표가 꺼지면</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 원본 옆에 두고 써요</h2>

<section class="slide">
<h3>원본은 표 장부에 두고 찾기만 맡겨요</h3>
<svg class="dg" viewBox="0 0 400 266" role="img" aria-label="점원은 주문과 상품을 원본 표 장부에 적는다. 옮기는 프로그램이 표 장부의 상품 내용을 읽어 장부지기 Elasticsearch에게 옮긴다. 낱말 검색은 점원이 Elasticsearch에 묻는다">
<defs><marker id="es6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="254" rx="12"/>
<circle class="box" cx="200" cy="46" r="24"/><use class="ic" href="#i-server" x="184" y="30" width="32" height="32"/><text class="chip" x="200" y="90">점원</text>
<circle class="kafka" cx="62" cy="152" r="28"/><use class="ic" href="#i-table" x="44" y="134" width="36" height="36"/><text class="big" x="62" y="208">표 장부</text><text class="small" x="62" y="230">원본</text>
<circle class="kafka" cx="338" cy="152" r="28"/><use class="ic" href="#i-user-round" x="320" y="134" width="36" height="36"/><text class="big" x="338" y="208">장부지기</text><text class="small" x="330" y="230">Elasticsearch</text>
<circle class="box" cx="200" cy="184" r="22"/><use class="ic" href="#i-server" x="185" y="169" width="30" height="30"/><text class="chip" x="200" y="228">옮기는 프로그램</text>
<path class="line" d="M172,60 L84,128" marker-end="url(#es6)"/><text class="chip" x="78" y="82">주문·재고 적기</text>
<path class="line" d="M228,60 L316,128" marker-end="url(#es6)"/><text class="chip" x="320" y="82">낱말 검색</text>
<path class="line" d="M94,164 L174,182" marker-end="url(#es6)"/><text class="chip" x="134" y="155">상품 내용</text>
<path class="line" d="M226,182 L306,164" marker-end="url(#es6)"/><text class="chip" x="266" y="155">옮겨요</text>
<circle class="packet" r="5"><animateMotion dur="2s" repeatCount="indefinite" path="M94,164 L174,182 L226,182 L306,164"/></circle>
</svg>
<ol class="steps">
<li>옮기는 프로그램은 개발자가 만들거나 골라요</li>
<li>바뀔 때마다 옮길지 모아 옮길지 정해요</li>
<li>바뀐 내용이 검색에 반영되기 전엔 옛 값이 보여요</li>
</ol>
<p class="more"><a href="{{ '/2026/12/13/which-database/' | relative_url }}">1편: 두 장부 맞추기</a> · 참고: <a href="https://www.elastic.co/blog/found-elasticsearch-as-nosql">Elastic 블로그: 다른 DB와 함께 쓰기(2013)</a></p>
</section>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="왼쪽 써요는 상품과 글의 낱말 검색, 잘 맞는 것부터 보여 주기, 쌓이는 기록인 로그 찾기다. 오른쪽 안 써요는 주문과 재고의 원본, 여러 건을 묶어 저장하는 일, 표 장부의 검색 기능으로 충분한 때다">
<rect class="line" x="6" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="101" y="34">써요</text>
<rect class="kafka" x="18" y="50" width="166" height="52" rx="8"/><text class="chip" x="101" y="81">상품·글 검색</text>
<rect class="kafka" x="18" y="112" width="166" height="52" rx="8"/><text class="chip" x="101" y="143">잘 맞는 것부터</text>
<rect class="kafka" x="18" y="174" width="166" height="52" rx="8"/><text class="chip" x="101" y="196">쌓이는 기록(로그)</text><text class="chip" x="101" y="218">찾기</text>
<rect class="line" x="204" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="299" y="34">안 써요</text>
<rect class="box" x="216" y="50" width="166" height="52" rx="8"/><text class="chip" x="299" y="81">주문·재고 원본</text>
<rect class="box" x="216" y="112" width="166" height="52" rx="8"/><text class="chip" x="299" y="143">여러 건 묶어 저장</text>
<rect class="box" x="216" y="174" width="166" height="52" rx="8"/><text class="chip" x="299" y="205">표 장부로 충분할 때</text>
<path class="rule" d="M200,12 L200,242"/>
</svg>
<ol class="steps">
<li>낱말로 찾고 순서를 매길 때 잘 맞아요</li>
<li>주문·재고를 한 묶음(트랜잭션)으로 못 적어요</li>
</ol>
<p class="more"><a href="{{ '/2026/12/13/transaction-acid/' | relative_url }}">데이터베이스 시리즈: 트랜잭션</a> · 참고: <a href="https://www.elastic.co/blog/found-elasticsearch-as-nosql">트랜잭션 없음(Elastic 블로그, 2013)</a> · <a href="https://www.elastic.co/docs/api/doc/elasticsearch/operation/operation-bulk">Bulk API의 건별 결과</a> · <a href="https://www.postgresql.org/docs/current/textsearch-intro.html">표 장부의 낱말 검색</a></p>
</section>

<section class="slide">
<h3>칸 종류를 비워 두면 첫 값에 따라 정해져요</h3>
<svg class="dg" viewBox="0 0 400 344" role="img" aria-label="칸의 종류를 미리 정하지 않았을 때를 비교한다. 왼쪽은 점원이 처음 가격을 따옴표로 감싼 9000으로 보내 장부지기가 글자 칸으로 정한다. 오른쪽은 따옴표 없는 9000을 보내 장부지기가 숫자 칸으로 정한다. 값은 설명용 예시다">
<defs><marker id="es7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="190" height="332" rx="12"/>
<text class="label center" x="101" y="30">따옴표 있음</text>
<circle class="box" cx="101" cy="68" r="22"/><use class="ic" href="#i-server" x="86" y="53" width="30" height="30"/><text class="chip" x="52" y="73">점원</text>
<path class="line" d="M101,92 L101,136" marker-end="url(#es7)"/><text class="mono" x="146" y="119">"9000"</text>
<circle class="kafka" cx="101" cy="164" r="22"/><use class="ic" href="#i-user-round" x="86" y="149" width="30" height="30"/><text class="chip" x="46" y="169">장부지기</text>
<path class="line" d="M101,188 L101,232" marker-end="url(#es7)"/><text class="chip" x="134" y="215">정해요</text>
<rect class="bad" x="24" y="240" width="154" height="56" rx="8"/><text class="chip" x="101" y="263">가격 칸(필드)</text><text class="chip" x="101" y="285">글자(text)</text>
<text class="alert" x="101" y="322">합계를 못 내요</text>
<rect class="line" x="204" y="6" width="190" height="332" rx="12"/>
<text class="label center" x="299" y="30">따옴표 없음</text>
<circle class="box" cx="299" cy="68" r="22"/><use class="ic" href="#i-server" x="284" y="53" width="30" height="30"/><text class="chip" x="250" y="73">점원</text>
<path class="line" d="M299,92 L299,136" marker-end="url(#es7)"/><text class="mono" x="344" y="119">9000</text>
<circle class="kafka" cx="299" cy="164" r="22"/><use class="ic" href="#i-user-round" x="284" y="149" width="30" height="30"/><text class="chip" x="244" y="169">장부지기</text>
<path class="line" d="M299,188 L299,232" marker-end="url(#es7)"/><text class="chip" x="332" y="215">정해요</text>
<rect class="new" x="222" y="240" width="154" height="56" rx="8"/><text class="chip" x="299" y="263">가격 칸(필드)</text><text class="chip" x="299" y="285">숫자(long)</text>
<text class="small" x="299" y="322">합계를 내요</text>
<path class="rule" d="M200,12 L200,332"/>
</svg>
<ol class="steps">
<li>글자·숫자 같은 칸 종류를 적은 게 매핑이에요</li>
<li>바꾸려면 대개 새 인덱스에 다시 넣어요</li>
<li>그러니 인덱스를 만들 때 직접 정해요</li>
</ol>
<p class="more">참고: <a href="https://www.elastic.co/docs/manage-data/data-store/mapping">매핑</a> · <a href="https://www.elastic.co/docs/manage-data/data-store/mapping/dynamic-field-mapping">자동 종류 정하기</a></p>
</section>

<section class="slide">
<h3>백업은 폴더 복사 말고 스냅숏으로 해요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="위아래 비교. 사람이 데이터 폴더를 복사한 복사본은 되살리기가 지원되지 않는다. 장부지기 Elasticsearch는 스냅숏을 만들어 보관함에 두고, 보관함에서 다시 읽어 되살린다">
<defs><marker id="es8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="118" rx="12"/>
<text class="label center" x="200" y="30">데이터 폴더 복사</text>
<circle class="me" cx="48" cy="70" r="24"/><use class="ic" href="#i-user-round" x="32" y="54" width="32" height="32"/><text class="chip" x="48" y="114">사람</text>
<rect class="box" x="160" y="48" width="96" height="44" rx="8"/><text class="chip" x="208" y="75">복사본</text>
<path class="line" d="M76,70 L156,70" marker-end="url(#es8)"/><text class="chip" x="116" y="56">폴더 복사</text>
<path class="line dash" d="M260,70 L316,70"/><text class="alert" x="326" y="75">✕</text><text class="chip" x="288" y="56">되살리기</text><text class="alert" x="326" y="114">보장 안 돼요</text>
<rect class="line" x="6" y="132" width="388" height="122" rx="12"/>
<text class="label center" x="200" y="156">스냅숏</text>
<circle class="kafka" cx="68" cy="198" r="24"/><use class="ic" href="#i-user-round" x="52" y="182" width="32" height="32"/><text class="chip" x="68" y="242">장부지기</text>
<rect class="new" x="274" y="176" width="108" height="56" rx="8"/><text class="chip" x="328" y="199">백업 보관함</text><text class="small" x="328" y="221">(저장소)</text>
<path class="line" d="M98,188 L270,188" marker-end="url(#es8)"/><text class="chip" x="184" y="178">① 만들어요</text>
<path class="line" d="M270,218 L98,218" marker-end="url(#es8)"/><text class="chip" x="184" y="236">② 되살려요</text>
<path class="rule" d="M12,128 L388,128"/>
</svg>
<ol class="steps">
<li>Elasticsearch의 공식 백업 방법은 스냅숏이에요</li>
<li>조각 사본(레플리카)은 백업이 아니에요</li>
<li>대표에서 지우면 사본에서도 같이 지워져요</li>
</ol>
<p class="more">참고: <a href="https://www.elastic.co/docs/deploy-manage/tools/snapshot-and-restore">스냅숏과 복구</a> · <a href="https://www.elastic.co/docs/deploy-manage/distributed-architecture/reading-and-writing-documents">사본에 반영되는 방식</a></p>
</section>
</div>

</div>
