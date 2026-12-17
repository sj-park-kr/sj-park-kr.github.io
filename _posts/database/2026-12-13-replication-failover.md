---
layout: post
title: "DB 서버가 멈추면 어떻게 될까? 가게 장부로 이해하는 복제와 장애 복구"
description: "DB 복제(replication)와 장애 복구·장애 전환(failover)은 어떻게 동작할까? 동기·비동기 복제, 사본 지연(replication lag), 다시 켜진 원본 차단, 복제와 백업의 차이와 시점 복구를 그림으로 설명합니다."
date: 2026-12-13 00:50:00 +0900
series: database
episode: 7
summary: "복제는 사본 서버가 원본의 변경을 따라 적는 일이에요. 원본이 멈추면 사본을 새 원본으로 올려 이어 가고, 실수로 지운 주문은 백업으로 되살려요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-x=circle-x, i-outage=zap-off. -->
<symbol id="i-archive" viewBox="0 0 24 24"><rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></symbol>
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-eye" viewBox="0 0 24 24"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></symbol>
<symbol id="i-monitor" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/></symbol>
<symbol id="i-outage" viewBox="0 0 24 24"><path d="M10.513 4.856 13.12 2.17a.5.5 0 0 1 .86.46l-1.377 4.317"/><path d="M15.656 10H20a1 1 0 0 1 .78 1.63l-1.72 1.773"/><path d="M16.273 16.273 10.88 21.83a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14H4a1 1 0 0 1-.78-1.63l4.507-4.643"/><path d="m2 2 20 20"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM15 9l-6 6M9 9l6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 서버가 한 대면 같이 멈춰요</h2>

<section class="slide">
<h3>원본 서버가 멈추면 주문을 받지 못해요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="1 손님의 브라우저가 서버 앱인 점원에게 주문하고 2 점원이 원본 서버에 주문을 적어 달라고 하지만 원본 서버가 멈춰 있어 닿지 않는다. 3 점원은 손님에게 주문 실패를 알린다">
<defs><marker id="rp1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<path class="line dash" d="M52,104 L52,256"/><path class="line dash" d="M192,104 L192,256"/><path class="line dash" d="M344,104 L344,256"/>
<circle class="me" cx="52" cy="40" r="22"/><use class="ic" href="#i-monitor" x="38" y="26" width="28" height="28"/>
<circle class="box" cx="192" cy="40" r="22"/><use class="ic" href="#i-server" x="178" y="26" width="28" height="28"/>
<circle class="bad blink" cx="344" cy="40" r="22"/><use class="ic" href="#i-outage" x="330" y="26" width="28" height="28"/>
<text class="big" x="52" y="82">손님</text><text class="big" x="192" y="82">점원</text><text class="big" x="344" y="82">원본 서버</text>
<text class="small" x="52" y="98">브라우저</text><text class="small" x="192" y="98">서버 앱</text><text class="alert" x="344" y="98">멈춤</text>
<path class="line" d="M56,134 L186,134" marker-end="url(#rp1)"/><text class="chip" x="122" y="122">① 주문해요</text>
<path class="line" d="M196,182 L296,182"/><circle class="bad" cx="308" cy="182" r="10"/><use class="ic" href="#i-x" x="301" y="175" width="14" height="14"/><text class="chip" x="256" y="164">② 주문 적어 줘</text>
<path class="line" d="M188,234 L58,234" marker-end="url(#rp1)"/><text class="chip" x="122" y="222">③ 주문 실패예요</text>
</svg>
<ol class="steps">
<li>원본 서버는 장부지기(DBMS)가 일하는 컴퓨터예요</li>
<li>점원(서버 앱)이 멀쩡해도 적을 곳이 없어요</li>
<li>손님은 지난 주문 목록도 볼 수 없어요</li>
</ol>
<p class="more">손님·점원·장부지기 이야기는 <a href="{{ '/2026/12/08/why-database/' | relative_url }}">1편 데이터베이스</a>에서 시작해요</p>
</section>

<section class="slide">
<h3>사본 서버를 두면 멈추는 시간이 줄어요</h3>
<svg class="dg" viewBox="0 0 400 276" role="img" aria-label="원본 서버가 고장 난 경우를 위아래 같은 시간 축으로 비교한다. 위 서버 한 대일 때는 주문을 받다가 고장이 나면 고칠 때까지 오래 받지 못한다. 아래 사본 서버를 함께 둘 때는 원본이 멈춘 뒤 점원이 쓰는 곳을 사본으로 바꾸는 짧은 동안만 받지 못하고 그 뒤로는 사본 서버가 대신 받는다. 막대 길이는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="104" rx="12"/>
<text class="label center" x="200" y="28">서버 한 대</text>
<text class="chip" x="48" y="69">원본</text>
<rect class="kafka" x="90" y="48" width="64" height="32" rx="6"/><text class="chip" x="122" y="69">받음</text>
<rect class="bad" x="156" y="48" width="176" height="32" rx="6"/><text class="chip" x="244" y="69">고칠 때까지 못 받음</text>
<rect class="kafka" x="334" y="48" width="50" height="32" rx="6"/><text class="chip" x="359" y="69">받음</text>
<text class="small" x="244" y="100">시간이 왼쪽에서 오른쪽으로 흘러요</text>
<rect class="line" x="6" y="118" width="388" height="152" rx="12"/>
<text class="label center" x="200" y="140">사본 서버를 함께 둘 때</text>
<text class="chip" x="48" y="177">원본</text>
<rect class="kafka" x="90" y="156" width="64" height="32" rx="6"/><text class="chip" x="122" y="177">받음</text>
<rect class="bad" x="156" y="156" width="58" height="32" rx="6"/><text class="chip" x="185" y="177">멈춤</text>
<rect class="line dash" x="216" y="156" width="116" height="32" rx="6"/><text class="small" x="274" y="177">고치는 중</text>
<text class="chip" x="46" y="221">사본</text>
<rect class="new" x="86" y="200" width="68" height="32" rx="6"/><text class="chip" x="122" y="221">따라 적음</text>
<rect class="box" x="156" y="200" width="58" height="32" rx="6"/><text class="small" x="185" y="221">자리 바꿈</text>
<rect class="kafka" x="216" y="200" width="116" height="32" rx="6"/><text class="chip" x="274" y="221">대신 받음</text>
<rect class="kafka" x="334" y="200" width="50" height="32" rx="6"/><text class="chip" x="359" y="221">받음</text>
<text class="alert" x="185" y="254">이 사이만 못 받아요</text>
<path class="rule" d="M12,114 L388,114"/></svg>
<ol class="steps">
<li>디스크에 남긴 장부도 원본이 켜져야 읽어요</li>
<li>원본을 고치는 동안 점원은 사본을 써요 (예시)</li>
<li>운영자나 전환 도구가 앱을 사본 서버에 연결해요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/warm-standby.html">PostgreSQL: 대기 서버</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">복제: 사본이 따라 적어요</h2>

<section class="slide">
<h3>사본이 원본의 변경을 따라 적는 게 복제예요</h3>
<svg class="dg" viewBox="0 0 400 334" role="img" aria-label="원본과 사본에는 장부지기와 장부가 하나씩 있다. 점원이 원본에 주문을 적어 달라고 한다. 원본은 처음에 장부를 통째로 사본에 복사하고 그 뒤에는 바뀐 일을 적은 변경 기록을 사본에 보낸다. 변경 기록은 1번 104번 주문 추가, 2번 우산 재고 5에서 4로다. 따라 적은 뒤에는 원본과 사본 모두 우산 재고가 4다. 숫자는 설명용 예시다">
<defs><marker id="rp2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="322" rx="12"/>
<circle class="box" cx="44" cy="68" r="22"/><use class="ic" href="#i-server" x="30" y="54" width="28" height="28"/><text class="big" x="44" y="120">점원</text>
<circle class="kafka" cx="184" cy="68" r="30"/><use class="ic" href="#i-user-round" x="165" y="49" width="38" height="38"/><circle class="box" cx="206" cy="86" r="14"/><use class="ic" href="#i-book-open" x="196" y="76" width="20" height="20"/><text class="big" x="184" y="120">원본</text><text class="small" x="184" y="138">primary</text><text class="small" x="184" y="154">장부지기와 장부</text>
<circle class="new" cx="344" cy="68" r="30"/><use class="ic" href="#i-user-round" x="325" y="49" width="38" height="38"/><circle class="box" cx="366" cy="86" r="14"/><use class="ic" href="#i-book-open" x="356" y="76" width="20" height="20"/><text class="big" x="344" y="120">사본</text><text class="small" x="344" y="138">replica</text><text class="small" x="340" y="154">장부지기와 장부</text>
<path class="line" d="M70,68 L150,68" marker-end="url(#rp2)"/><text class="chip" x="110" y="54">주문 적어</text>
<path class="line dash" d="M218,56 L310,56" marker-end="url(#rp2)"/><text class="small" x="264" y="28">처음 한 번</text><text class="small" x="264" y="44">통째로 복사</text>
<path class="line" d="M218,84 L310,84" marker-end="url(#rp2)"/><text class="small" x="264" y="104">변경 기록</text>
<rect class="box" x="60" y="168" width="280" height="80" rx="10"/><text class="small" x="200" y="188">원본이 사본에 보내는 변경 기록</text><text class="chip" x="200" y="212">① 104번 주문 추가</text><text class="chip" x="200" y="234">② 우산 재고 5에서 4로</text>
<rect class="kafka" x="30" y="272" width="164" height="42" rx="8"/><text class="chip" x="112" y="298">원본: 재고 4</text>
<rect class="new" x="206" y="272" width="164" height="42" rx="8"/><text class="chip" x="288" y="298">사본: 재고 4</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M218,84 L310,84"/></circle>
</svg>
<ol class="steps">
<li>쓰기를 받는 원본은 한 대예요</li>
<li>사본의 장부지기가 같은 순서로 적어요 (예시)</li>
<li>복제할 때 복구용 일지를 그대로 쓰는지는 DB마다 달라요</li>
</ol>
<p class="more">일지는 <a href="{{ '/2026/12/13/transaction-acid/' | relative_url }}">5편</a>에서 봐요 · DB별 차이는 DB별 특징 시리즈에서 봐요 · 참고: <a href="https://www.postgresql.org/docs/current/warm-standby.html">PostgreSQL: 스트리밍 복제</a> · <a href="https://dev.mysql.com/doc/refman/8.4/en/replication-semisync.html">MySQL 8.4: 복제의 기본 방식</a></p>
</section>

<section class="slide">
<h3>동기는 사본을 기다리고 비동기는 안 기다려요</h3>
<svg class="dg" viewBox="0 0 400 470" role="img" aria-label="점원, 원본, 사본의 순서를 위아래로 비교한다. 위 비동기 복제는 1 점원이 주문을 적어 달라고 하고 2 원본이 바로 적었다고 답하고 3 그 뒤에 원본이 사본에 변경 기록을 보낸다. 아래 동기 복제는 1 점원이 주문을 적어 달라고 하고 2 원본이 사본에 변경 기록을 보내고 3 사본이 받았다고 알리고 4 그제야 원본이 점원에게 적었다고 답한다">
<defs><marker id="rp3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="206" rx="12"/>
<text class="label center" x="200" y="26">비동기: 바로 답해요</text>
<path class="line dash" d="M60,96 L60,204"/><path class="line dash" d="M200,96 L200,204"/><path class="line dash" d="M340,96 L340,204"/>
<circle class="box" cx="60" cy="54" r="16"/><use class="ic" href="#i-server" x="49" y="43" width="22" height="22"/><text class="chip" x="60" y="88">점원</text>
<circle class="kafka" cx="200" cy="54" r="16"/><use class="ic" href="#i-user-round" x="189" y="43" width="22" height="22"/><circle class="box" cx="212" cy="64" r="8"/><use class="ic" href="#i-book-open" x="207" y="59" width="11" height="11"/><text class="chip" x="200" y="88">원본</text>
<circle class="new" cx="340" cy="54" r="16"/><use class="ic" href="#i-user-round" x="329" y="43" width="22" height="22"/><circle class="box" cx="352" cy="64" r="8"/><use class="ic" href="#i-book-open" x="347" y="59" width="11" height="11"/><text class="chip" x="340" y="88">사본</text>
<path class="line" d="M64,118 L196,118" marker-end="url(#rp3)"/><text class="chip" x="130" y="107">① 주문 적어</text>
<path class="line" d="M196,154 L64,154" marker-end="url(#rp3)"/><text class="chip" x="130" y="143">② 적었어요</text>
<path class="line" d="M204,190 L336,190" marker-end="url(#rp3)"/><text class="chip" x="270" y="179">③ 변경 기록</text>
<rect class="line" x="6" y="222" width="388" height="242" rx="12"/>
<text class="label center" x="200" y="242">동기: 사본을 기다려요</text>
<path class="line dash" d="M60,312 L60,456"/><path class="line dash" d="M200,312 L200,456"/><path class="line dash" d="M340,312 L340,456"/>
<circle class="box" cx="60" cy="270" r="16"/><use class="ic" href="#i-server" x="49" y="259" width="22" height="22"/><text class="chip" x="60" y="304">점원</text>
<circle class="kafka" cx="200" cy="270" r="16"/><use class="ic" href="#i-user-round" x="189" y="259" width="22" height="22"/><circle class="box" cx="212" cy="280" r="8"/><use class="ic" href="#i-book-open" x="207" y="275" width="11" height="11"/><text class="chip" x="200" y="304">원본</text>
<circle class="new" cx="340" cy="270" r="16"/><use class="ic" href="#i-user-round" x="329" y="259" width="22" height="22"/><circle class="box" cx="352" cy="280" r="8"/><use class="ic" href="#i-book-open" x="347" y="275" width="11" height="11"/><text class="chip" x="340" y="304">사본</text>
<path class="line" d="M64,334 L196,334" marker-end="url(#rp3)"/><text class="chip" x="130" y="323">① 주문 적어</text>
<path class="line" d="M204,370 L336,370" marker-end="url(#rp3)"/><text class="chip" x="270" y="359">② 변경 기록</text>
<path class="line" d="M336,406 L204,406" marker-end="url(#rp3)"/><text class="chip" x="270" y="395">③ 받았어요</text>
<path class="line" d="M196,442 L64,442" marker-end="url(#rp3)"/><text class="chip" x="130" y="431">④ 적었어요</text>
<path class="rule" d="M12,217 L388,217"/></svg>
<ol class="steps">
<li>DB를 돌보는 사람(운영자)이 둘 중 골라요</li>
<li>동기 복제는 사본의 응답을 기다린 뒤 저장 완료를 알려요</li>
<li>동기는 사본이 멈추면 쓰기도 막힐 수 있어요</li>
</ol>
<p class="more">DB별 차이는 DB별 특징 시리즈에서 봐요 · 참고: <a href="https://www.postgresql.org/docs/current/warm-standby.html#SYNCHRONOUS-REPLICATION">PostgreSQL: 동기 복제</a> · <a href="https://dev.mysql.com/doc/refman/8.4/en/replication-semisync.html">MySQL 8.4: 반동기 복제</a></p>
</section>

<section class="slide">
<h3>방금 한 주문이 사본에는 없을 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="점원은 쓰기를 원본에, 읽기를 사본에 보낸다. 1 점원이 원본에 주문을 적어 달라고 하고 2 원본이 104번으로 적었다고 답한다. 3 점원이 사본에 주문 목록을 달라고 하고 4 사본은 103번까지만 있는 목록을 준다. 5 원본이 보낸 104번 주문의 변경 기록은 아직 사본으로 가는 중이다. 번호는 설명용 예시다">
<defs><marker id="rp4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="318" rx="12"/>
<rect class="box" x="14" y="24" width="72" height="286" rx="10"/>
<circle class="box" cx="50" cy="150" r="22"/><use class="ic" href="#i-server" x="36" y="136" width="29" height="29"/>
<text class="chip" x="50" y="194">점원</text>
<circle class="kafka" cx="340" cy="64" r="24"/><use class="ic" href="#i-user-round" x="325" y="49" width="31" height="31"/><circle class="box" cx="358" cy="78" r="11"/><use class="ic" href="#i-book-open" x="351" y="71" width="14" height="14"/>
<text class="chip" x="340" y="108">원본</text>
<text class="small" x="340" y="126">104번까지</text>
<circle class="new" cx="340" cy="246" r="24"/><use class="ic" href="#i-user-round" x="325" y="231" width="31" height="31"/><circle class="box" cx="358" cy="260" r="11"/><use class="ic" href="#i-book-open" x="351" y="253" width="14" height="14"/>
<text class="chip" x="340" y="290">사본</text>
<text class="small" x="340" y="308">103번까지</text>
<path class="line" d="M90,48 L312,48" marker-end="url(#rp4)"/>
<text class="chip" x="200" y="38">① 주문 적어</text>
<path class="line" d="M312,86 L90,86" marker-end="url(#rp4)"/>
<text class="chip" x="200" y="76">② 104번 적었어요</text>
<text class="small" x="172" y="120">쓰기는 원본으로</text>
<text class="small" x="172" y="200">읽기는 사본으로</text>
<path class="line" d="M90,232 L312,232" marker-end="url(#rp4)"/>
<text class="chip" x="200" y="222">③ 주문 목록 줘</text>
<path class="line" d="M312,270 L90,270" marker-end="url(#rp4)"/>
<text class="chip" x="200" y="260">④ 103번까지예요</text>
<path class="line dash" d="M340,134 L340,216" marker-end="url(#rp4)"/>
<text class="chip" x="266" y="152">⑤ 104번 기록은</text>
<text class="chip" x="266" y="170">아직 가는 중</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M340,134 L340,216"/></circle>
</svg>
<ol class="steps">
<li>사본이 읽기를 맡으면 원본이 덜 바빠요</li>
<li>새 주문은 사본에 늦게 보여요 (사본 지연)</li>
<li>개발자가 방금 주문은 원본에서 읽게 짜요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/hot-standby.html">PostgreSQL: 사본에서 읽기</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">장애 전환: 사본이 원본을 이어받아요</h2>

<section class="slide">
<h3>원본이 멈추면 사본을 새 원본으로 올려요</h3>
<svg class="dg" viewBox="0 0 400 310" role="img" aria-label="1 원본이 멈춘다. 2 DB에 들어 있거나 따로 설치한 전환 도구가 알아챈다. 3 전환 도구가 사본을 새 원본으로 올린다. 4 전환 도구가 점원의 접속 주소를 새 원본으로 바꾼다. 5 점원이 끊긴 원본 대신 새 원본에 연결한다">
<defs><marker id="rp5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="298" rx="12"/>
<circle class="box" cx="200" cy="40" r="24"/><use class="ic" href="#i-eye" x="185" y="25" width="31" height="31"/>
<text class="chip" x="200" y="84">전환 도구</text>
<text class="small" x="200" y="102">DB 내장 또는</text>
<text class="small" x="200" y="118">외부 도구</text>
<circle class="bad blink" cx="64" cy="140" r="30"/><use class="ic" href="#i-outage" x="45" y="121" width="38" height="38"/><circle class="box" cx="42" cy="158" r="14"/><use class="ic" href="#i-book-open" x="33" y="149" width="18" height="18"/>
<text class="big" x="64" y="192">원본</text>
<text class="alert" x="64" y="210">① 멈춰요</text>
<circle class="kafka" cx="336" cy="140" r="30"/><use class="ic" href="#i-user-round" x="317" y="121" width="39" height="39"/><circle class="box" cx="358" cy="158" r="14"/><use class="ic" href="#i-book-open" x="349" y="149" width="18" height="18"/>
<text class="big" x="336" y="192">새 원본</text>
<text class="small" x="336" y="210">원래 사본</text>
<path class="line dash" d="M174,48 L94,118" marker-end="url(#rp5)"/>
<text class="chip" x="88" y="72">② 알아채요</text>
<path class="line" d="M226,48 L306,118" marker-end="url(#rp5)"/>
<text class="chip" x="320" y="72">③ 새로 올려요</text>
<circle class="box" cx="200" cy="252" r="24"/><use class="ic" href="#i-server" x="185" y="237" width="31" height="31"/>
<text class="chip" x="200" y="296">점원</text>
<path class="line" d="M200,126 L200,224" marker-end="url(#rp5)"/>
<text class="chip" x="250" y="148">④ 접속 주소를</text>
<text class="chip" x="250" y="166">바꿔요</text>
<path class="line dash" d="M174,242 L94,170"/>
<circle class="bad" cx="134" cy="206" r="10"/><use class="ic" href="#i-x" x="127" y="199" width="14" height="14"/>
<path class="line" d="M226,242 L306,170" marker-end="url(#rp5)"/>
<text class="chip" x="320" y="254">⑤ 새로 연결</text>
</svg>
<ol class="steps">
<li>장애 복구 중 원본을 바꾸는 게 장애 전환(failover, 페일오버)이에요</li>
<li>운영자가 하거나 전환 도구에 맡겨요</li>
<li>접속 주소는 점원이 DB를 찾는 주소예요</li>
</ol>
<p class="more">DB별 차이는 DB별 특징 시리즈에서 봐요 · 참고: <a href="https://www.postgresql.org/docs/current/warm-standby-failover.html">PostgreSQL: 장애 전환</a></p>
</section>

<section class="slide">
<h3>비동기 복제면 마지막 주문이 빠질 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 352" role="img" aria-label="비동기 복제에서 1 점원이 원본에 주문을 적어 달라고 하고 2 원본이 105번으로 적었다고 답한다. 3 그 직후 원본이 멈춘다. 4 105번 주문의 변경 기록은 사본에 가지 못한다. 원본 디스크에는 105번이 있지만 새 원본이 된 사본 디스크에는 105번이 없다. 번호는 설명용 예시다">
<defs><marker id="rp6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="340" rx="12"/>
<path class="line dash" d="M60,104 L60,262"/><path class="line dash" d="M190,104 L190,262"/><path class="line dash" d="M320,104 L320,262"/>
<circle class="box" cx="60" cy="40" r="22"/><use class="ic" href="#i-server" x="46" y="26" width="28" height="28"/>
<circle class="kafka" cx="190" cy="40" r="22"/><use class="ic" href="#i-user-round" x="176" y="26" width="28" height="28"/><circle class="box" cx="206" cy="53" r="10"/><use class="ic" href="#i-book-open" x="199" y="46" width="14" height="14"/>
<circle class="new" cx="320" cy="40" r="22"/><use class="ic" href="#i-user-round" x="306" y="26" width="28" height="28"/><circle class="box" cx="336" cy="53" r="10"/><use class="ic" href="#i-book-open" x="329" y="46" width="14" height="14"/>
<text class="big" x="60" y="82">점원</text><text class="big" x="190" y="82">원본</text><text class="big" x="320" y="82">사본</text>
<path class="line" d="M64,134 L186,134" marker-end="url(#rp6)"/><text class="chip" x="125" y="124">① 주문 적어</text>
<path class="line" d="M186,172 L64,172" marker-end="url(#rp6)"/><text class="chip" x="125" y="162">② 105번 적었어요</text>
<circle class="bad blink" cx="190" cy="204" r="16"/><use class="ic" href="#i-outage" x="179" y="193" width="22" height="22"/><text class="alert" x="120" y="209">③ 원본 멈춤</text>
<path class="line dash" d="M194,250 L250,250"/><circle class="bad" cx="264" cy="250" r="10"/><use class="ic" href="#i-x" x="257" y="243" width="14" height="14"/><text class="chip" x="256" y="230">④ 105번 변경 기록</text>
<text class="chip" x="190" y="290">원본 디스크</text><text class="chip" x="320" y="290">사본 디스크</text>
<rect class="box" x="128" y="300" width="124" height="36" rx="8"/><text class="chip" x="190" y="323">105번 있음</text>
<rect class="bad" x="258" y="300" width="124" height="36" rx="8"/><text class="chip" x="320" y="323">105번 없음</text>
</svg>
<ol class="steps">
<li>주문 완료 뒤에도 사본엔 기록이 없을 수 있어요 (예시)</li>
<li>사본이 새 원본이 되면 105번은 빠져요</li>
<li>완료한 주문을 잃으면 안 될 때는 동기 복제를 검토해요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/warm-standby.html#STREAMING-REPLICATION">PostgreSQL: 비동기 복제의 손실</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>옛 원본도 주문을 받으면 두 장부가 달라져요</h3>
<svg class="dg" viewBox="0 0 400 534" role="img" aria-label="장애 전환 뒤 원본이 다시 켜진 경우를 위아래로 비교한다. 점원 A는 아직 옛 접속 주소를 쓴다. 위 막지 않으면 1 원본이 다시 켜지고 2 A의 주문은 그 원본에, 3 B의 주문은 새 원본에 적혀 장부가 갈린다. 아래 막으면 1 전환 도구가 다시 켜진 원본을 막고 2 A의 주문이 거절되며 3 A가 새 접속 주소로 새 원본에 보내고 4 B의 주문도 새 원본에 적힌다">
<defs><marker id="rp7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="240" rx="12"/>
<text class="label center" x="200" y="28">막지 않으면</text>
<circle class="box" cx="52" cy="76" r="22"/><use class="ic" href="#i-server" x="38" y="62" width="29" height="29"/>
<text class="chip" x="52" y="116">점원 A</text>
<text class="small" x="52" y="132">옛 주소</text>
<circle class="box" cx="52" cy="176" r="22"/><use class="ic" href="#i-server" x="38" y="162" width="29" height="29"/>
<text class="chip" x="52" y="216">점원 B</text>
<circle class="bad" cx="340" cy="76" r="22"/><use class="ic" href="#i-user-round" x="326" y="62" width="29" height="29"/><circle class="box" cx="356" cy="89" r="10"/><use class="ic" href="#i-book-open" x="350" y="83" width="13" height="13"/>
<text class="chip" x="340" y="116">원본</text>
<text class="alert" x="340" y="132">① 다시 켜짐</text>
<circle class="kafka" cx="340" cy="176" r="22"/><use class="ic" href="#i-user-round" x="326" y="162" width="29" height="29"/><circle class="box" cx="356" cy="189" r="10"/><use class="ic" href="#i-book-open" x="350" y="183" width="13" height="13"/>
<text class="chip" x="340" y="216">새 원본</text>
<path class="line" d="M78,76 L312,76" marker-end="url(#rp7)"/>
<text class="chip" x="196" y="64">② A 주문 적어</text>
<path class="line" d="M78,176 L312,176" marker-end="url(#rp7)"/>
<text class="chip" x="196" y="164">③ B 주문 적어</text>
<text class="alert" x="200" y="236">A와 B의 주문이 다른 장부에 있어요</text>
<rect class="line" x="6" y="256" width="388" height="272" rx="12"/>
<text class="label center" x="200" y="278">막으면</text>
<circle class="box" cx="52" cy="328" r="22"/><use class="ic" href="#i-server" x="38" y="314" width="29" height="29"/>
<text class="chip" x="52" y="368">점원 A</text>
<text class="small" x="52" y="384">옛 주소</text>
<circle class="box" cx="52" cy="444" r="22"/><use class="ic" href="#i-server" x="38" y="430" width="29" height="29"/>
<text class="chip" x="52" y="484">점원 B</text>
<circle class="bad" cx="340" cy="328" r="22"/><use class="ic" href="#i-user-round" x="326" y="314" width="29" height="29"/><circle class="box" cx="356" cy="341" r="10"/><use class="ic" href="#i-book-open" x="350" y="335" width="13" height="13"/>
<text class="chip" x="340" y="368">원본</text>
<text class="alert" x="340" y="384">① 도구가 막음</text>
<circle class="kafka" cx="340" cy="444" r="22"/><use class="ic" href="#i-user-round" x="326" y="430" width="29" height="29"/><circle class="box" cx="356" cy="457" r="10"/><use class="ic" href="#i-book-open" x="350" y="451" width="13" height="13"/>
<text class="chip" x="340" y="484">새 원본</text>
<rect class="bad" x="300" y="306" width="8" height="44" rx="3"/>
<path class="line" d="M78,328 L294,328"/>
<circle class="bad" cx="284" cy="328" r="10"/><use class="ic" href="#i-x" x="277" y="321" width="14" height="14"/>
<text class="chip" x="180" y="316">② A 주문 거절</text>
<path class="line" d="M88,342 L312,432" marker-end="url(#rp7)"/>
<text class="chip" x="240" y="366">③ 새 주소로 보냄</text>
<path class="line" d="M78,444 L312,444" marker-end="url(#rp7)"/>
<text class="chip" x="180" y="464">④ B 주문 적어</text>
<text class="chip" x="200" y="514">두 주문 모두 새 원본에 있어요</text>
<path class="rule" d="M12,251 L388,251"/>
</svg>
<ol class="steps">
<li>옛 주소를 쓰는 점원은 옛 원본에 주문을 보내요</li>
<li>두 장부로 나뉘면 합치기 어려워요 (예시)</li>
<li>옛 원본의 전원을 끄거나 접속을 차단해요 (펜싱)</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/warm-standby-failover.html">PostgreSQL: 원본 막기(STONITH)</a></p>
</section>
<aside class="author-questions" aria-label="작성자 질문 목록">
<details class="author-question">
<summary>Q. 다시 켜진 원본은 기술적으로 어떻게 막아요?</summary>
<p>A. 막는 일(펜싱)은 전환 도구가 옛 원본 서버의 전원을 끄거나(STONITH) 접속 길을 끊어서 해요. 도구가 옛 원본에 닿지 못할 때를 대비해, PostgreSQL 전환 도구 Patroni는 "내가 원본" 자격을 제때 갱신하지 못한 쪽이 스스로 DB를 멈추게 해요. 멈추기까지 실패하면, 미리 켜 둔 감시 장치(watchdog)가 서버를 강제로 다시 시작해요(<a href="https://patroni.readthedocs.io/en/latest/watchdog.html">Patroni: watchdog</a>).</p>
</details>
</aside>
</div>

<div class="slide-with-question">
<section class="slide">
<h3>응답이 끊기면 주문이 저장됐는지 먼저 확인해요</h3>
<svg class="dg" viewBox="0 0 400 392" role="img" aria-label="1 점원이 주문에 꼬리표 A7을 붙여 원본에 적어 달라고 한다. 2 원본이 답 없이 멈춘다. 3 장애 전환 뒤 점원이 새 원본에 A7이 있는지 묻는다. 4 새 원본이 있어요 또는 없어요로 답한다. 있어요면 다시 보내지 않고 없어요면 A7 주문을 다시 보낸다. 개발자는 표에 같은 표식을 두 번 적지 못하게 정해 둔다">
<defs><marker id="rp8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="380" rx="12"/>
<path class="line dash" d="M60,104 L60,270"/><path class="line dash" d="M200,104 L200,270"/><path class="line dash" d="M340,104 L340,270"/>
<circle class="box" cx="60" cy="40" r="22"/><use class="ic" href="#i-server" x="46" y="26" width="29" height="29"/>
<circle class="box" cx="200" cy="40" r="22"/><use class="ic" href="#i-user-round" x="186" y="26" width="29" height="29"/><circle class="box" cx="216" cy="53" r="10"/><use class="ic" href="#i-book-open" x="210" y="47" width="13" height="13"/>
<circle class="kafka" cx="340" cy="40" r="22"/><use class="ic" href="#i-user-round" x="326" y="26" width="29" height="29"/><circle class="box" cx="356" cy="53" r="10"/><use class="ic" href="#i-book-open" x="350" y="47" width="13" height="13"/>
<text class="big" x="60" y="82">점원</text>
<text class="big" x="200" y="82">원본</text>
<text class="big" x="340" y="82">새 원본</text>
<path class="line" d="M64,134 L196,134" marker-end="url(#rp8)"/>
<text class="chip" x="130" y="124">① A7 주문 적어</text>
<circle class="bad blink" cx="200" cy="174" r="16"/><use class="ic" href="#i-outage" x="189" y="163" width="22" height="22"/>
<text class="alert" x="124" y="179">② 답 없이 멈춤</text>
<path class="line" d="M64,222 L336,222" marker-end="url(#rp8)"/>
<text class="chip" x="130" y="212">③ A7 있어요?</text>
<path class="line" d="M336,262 L64,262" marker-end="url(#rp8)"/>
<text class="chip" x="270" y="252">④ 있어요 · 없어요</text>
<rect class="new" x="18" y="278" width="178" height="52" rx="8"/>
<text class="chip" x="107" y="299">있어요</text>
<text class="chip" x="107" y="319">다시 안 보내요</text>
<rect class="box" x="204" y="278" width="178" height="52" rx="8"/>
<text class="chip" x="293" y="299">없어요</text>
<text class="chip" x="293" y="319">A7을 다시 보내요</text>
<rect class="line dash" x="40" y="340" width="320" height="36" rx="8"/>
<text class="chip" x="200" y="363">표 규칙: 같은 표식은 한 번만</text>
</svg>
<ol class="steps">
<li>주문 번호는 답이 와야 알 수 있어요</li>
<li>점원이 보내기 전에 꼬리표(표식 A7)를 붙여요 (예시)</li>
<li>개발자는 같은 표식의 주문을 두 번 저장할 수 없게 해요</li>
</ol>
<p class="more">트랜잭션은 <a href="{{ '/2026/12/13/transaction-acid/' | relative_url }}">5편</a>에서 봐요 · 참고: <a href="https://www.postgresql.org/docs/current/functions-info.html">PostgreSQL: 끊긴 뒤 결과 확인(pg_xact_status)</a></p>
</section>
<aside class="author-questions" aria-label="작성자 질문 목록">
<details class="author-question">
<summary>Q. 비동기면 A7 기록이 나중에 새 원본에도 적혀서, 다시 보낸 주문과 중복되지 않아요?</summary>
<p>A. PostgreSQL 사본은 이미 받은 기록을 적고 새 원본이 된 뒤에는 옛 원본에서 더 받지 않아요. 못 넘어간 A7은 옛 원본 디스크에만 남고, 옛 원본을 사본으로 다시 쓸 때 새 원본에 맞추면서 버려져요(<a href="https://www.postgresql.org/docs/current/app-pgrewind.html">pg_rewind</a>). 누가 남은 A7을 손으로 옮겨도 "같은 표식은 한 번만" 규칙이 두 번째를 거절해요(<a href="https://www.postgresql.org/docs/current/warm-standby.html#STREAMING-REPLICATION">PostgreSQL: 대기 서버</a>).</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">백업: 실수로 지운 건 사본도 못 살려요</h2>

<section class="slide">
<h3>실수로 지운 주문은 백업에서 복원해요</h3>
<svg class="dg" viewBox="0 0 400 428" role="img" aria-label="주문 1번부터 100번까지 있는 가게의 두 사고를 위아래로 비교한다. 사고 1은 원본 컴퓨터 고장이다. 원본은 못 쓰지만 사본에는 1번부터 100번이 있어 점원이 사본을 쓴다. 사고 2는 누가 실수로 주문을 모두 지운 것이다. 1 원본의 주문을 지우고 2 사본이 따라 지워 둘 다 0개가 된다. 그래서 백업에서 되살린다. 번호는 설명용 예시다">
<defs><marker id="rp11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="202" rx="12"/>
<text class="label center" x="200" y="28">사고 1: 원본 컴퓨터가 고장</text>
<circle class="bad" cx="60" cy="78" r="24"/><use class="ic" href="#i-outage" x="45" y="63" width="31" height="31"/>
<circle class="box" cx="200" cy="78" r="24"/><use class="ic" href="#i-server" x="185" y="63" width="31" height="31"/>
<circle class="kafka" cx="340" cy="78" r="24"/><use class="ic" href="#i-book-open" x="325" y="63" width="31" height="31"/>
<text class="chip" x="60" y="124">원본</text><text class="chip" x="200" y="124">점원</text><text class="chip" x="340" y="124">사본</text>
<path class="line dash" d="M174,78 L108,78"/><circle class="bad" cx="100" cy="78" r="9"/><use class="ic" href="#i-x" x="94" y="72" width="12" height="12"/>
<path class="line" d="M226,78 L312,78" marker-end="url(#rp11)"/><text class="chip" x="269" y="66">사본을 써요</text>
<rect class="bad" x="18" y="136" width="84" height="32" rx="6"/><text class="chip" x="60" y="157">못 써요</text>
<rect class="kafka" x="292" y="136" width="96" height="32" rx="6"/><text class="chip" x="340" y="157">1~100번</text>
<text class="chip" x="200" y="194">해결: 사본으로 갈아타요</text>
<rect class="line" x="6" y="218" width="388" height="204" rx="12"/>
<text class="label center" x="200" y="240">사고 2: 누가 실수로 모두 지움</text>
<circle class="box" cx="60" cy="290" r="24"/><use class="ic" href="#i-book-open" x="45" y="275" width="31" height="31"/>
<circle class="box" cx="340" cy="290" r="24"/><use class="ic" href="#i-book-open" x="325" y="275" width="31" height="31"/>
<text class="chip" x="60" y="336">원본</text><text class="chip" x="340" y="336">사본</text>
<path class="line" d="M88,290 L312,290" marker-end="url(#rp11)"/><text class="chip" x="200" y="278">② 따라 지워요</text>
<circle class="me" cx="200" cy="344" r="18"/><use class="ic" href="#i-user-round" x="188" y="332" width="24" height="24"/>
<text class="chip" x="200" y="382">누군가</text>
<path class="line" d="M180,338 L92,302" marker-end="url(#rp11)"/><text class="chip" x="134" y="350">① 다 지워요</text>
<rect class="bad" x="28" y="346" width="64" height="32" rx="6"/><text class="chip" x="60" y="367">0개</text>
<rect class="bad" x="308" y="346" width="64" height="32" rx="6"/><text class="chip" x="340" y="367">0개</text>
<text class="chip" x="200" y="408">해결: 백업에서 되살려요</text>
<path class="rule" d="M12,213 L388,213"/>
</svg>
<ol class="steps">
<li>원본이 고장 나면 사본이 이어받아요</li>
<li>실수로 지우면 사본도 따라 지워요</li>
<li>그때는 따로 저장해 둔 백업이 필요해요</li>
</ol>
</section>

<section class="slide">
<h3>변경 기록도 모으면 지우기 직전까지 살려요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="0시에 주문 1번부터 60번까지를 백업 파일로 뜬다. 그 뒤 61번부터 100번의 변경 기록을 따로 보관하던 중 14시에 주문을 모두 지운다. 백업 파일만 되살리면 1번부터 60번만 돌아온다. 백업에 13시 59분까지의 변경 기록을 적용하면 1번부터 100번이 돌아온다. 번호와 시각은 설명용 예시다">
<defs><marker id="rp9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<circle class="new" cx="56" cy="52" r="22"/><use class="ic" href="#i-archive" x="42" y="38" width="29" height="29"/>
<text class="chip" x="56" y="96">0시 백업</text>
<text class="small" x="56" y="114">1~60번</text>
<path class="line" d="M84,52 L310,52" marker-end="url(#rp9)"/>
<text class="chip" x="198" y="40">61~100번</text>
<text class="small" x="198" y="74">변경 기록 보관</text>
<circle class="bad" cx="340" cy="52" r="22"/><use class="ic" href="#i-x" x="326" y="38" width="29" height="29"/>
<text class="alert" x="336" y="96">14시에 지움</text>
<text class="label center" x="200" y="146">새 서버에 되살리면</text>
<rect class="box" x="18" y="160" width="176" height="90" rx="10"/>
<text class="chip" x="106" y="184">백업만</text>
<text class="chip" x="106" y="212">1~60번</text>
<text class="small" x="106" y="238">61~100번은 없음</text>
<rect class="new" x="206" y="160" width="176" height="90" rx="10"/>
<text class="chip" x="294" y="184">백업 + 변경 기록</text>
<text class="chip" x="294" y="212">1~100번</text>
<text class="small" x="294" y="238">13시 59분까지 적용</text>
</svg>
<ol class="steps">
<li>자정에 만든 백업에는 자정까지 받은 주문만 있어요</li>
<li>기록 보관은 사고 전에 미리 켜요 (예시)</li>
<li>삭제 직전으로 복원하면 그 뒤에 받은 주문은 빠져요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/continuous-archiving.html">PostgreSQL: 시점 복구</a> · <a href="https://dev.mysql.com/doc/refman/8.4/en/point-in-time-recovery.html">MySQL 8.4: 시점 복구</a></p>
</section>

<section class="slide">
<h3>사본 전환과 백업 복원을 미리 연습해요</h3>
<svg class="dg" viewBox="0 0 400 338" role="img" aria-label="운영자가 할 일 세 가지. 첫째 원본 자리를 사본으로 바꾸는 전환을 미리 연습한다. 둘째 사본이 늦으면 알림을 받는다. 셋째 백업을 따로 만든 서버에서 되살려 본다. 회사에 맡겨 쓰는 클라우드 DB도 사본과 백업이 켜졌는지 확인한다">
<defs><marker id="rp10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="326" rx="12"/>
<rect class="box" x="18" y="18" width="364" height="80" rx="10"/>
<circle class="box" cx="56" cy="48" r="19"/><use class="ic" href="#i-user-round" x="44" y="36" width="25" height="25"/>
<text class="chip" x="56" y="86">운영자</text>
<circle class="new" cx="344" cy="48" r="19"/><use class="ic" href="#i-book-open" x="332" y="36" width="25" height="25"/>
<text class="chip" x="344" y="86">사본</text>
<path class="line" d="M88,52 L312,52" marker-end="url(#rp10)"/>
<text class="chip" x="200" y="42">전환을 미리 해 봐요</text>
<text class="small" x="200" y="74">원본 자리를 바꾸는 연습</text>
<rect class="box" x="18" y="108" width="364" height="80" rx="10"/>
<circle class="bad" cx="56" cy="138" r="19"/><use class="ic" href="#i-book-open" x="44" y="126" width="25" height="25"/>
<text class="chip" x="56" y="176">사본</text>
<circle class="box" cx="344" cy="138" r="19"/><use class="ic" href="#i-user-round" x="332" y="126" width="25" height="25"/>
<text class="chip" x="344" y="176">운영자</text>
<path class="line" d="M88,142 L312,142" marker-end="url(#rp10)"/>
<text class="chip" x="200" y="132">늦으면 알려요</text>
<text class="small" x="200" y="164">얼마나 늦는지 지켜보기</text>
<rect class="box" x="18" y="198" width="364" height="80" rx="10"/>
<circle class="box" cx="56" cy="228" r="19"/><use class="ic" href="#i-user-round" x="44" y="216" width="25" height="25"/>
<text class="chip" x="56" y="266">운영자</text>
<circle class="new" cx="344" cy="228" r="19"/><use class="ic" href="#i-archive" x="332" y="216" width="25" height="25"/>
<text class="chip" x="344" y="266">백업</text>
<path class="line" d="M88,232 L312,232" marker-end="url(#rp10)"/>
<text class="chip" x="200" y="222">되살려 봐요</text>
<text class="small" x="200" y="254">따로 만든 서버에서</text>
<text class="chip" x="200" y="298">클라우드 DB(맡겨 쓰는 DB)도</text>
<text class="chip" x="200" y="318">사본과 백업이 켜졌나 확인해요</text>
</svg>
<ol class="steps">
<li>미리 사본으로 전환해 봐야 접속 문제를 찾아낼 수 있어요</li>
<li>사본이 뒤처질수록 전환할 때 빠질 수 있는 주문이 많아요</li>
<li>백업을 다른 서버에 복원해 주문을 읽을 수 있는지 확인해요</li>
</ol>
<p class="more">참고: <a href="https://www.postgresql.org/docs/current/warm-standby-failover.html">PostgreSQL: 전환 연습</a> · 데이터를 여러 대에 나누는 법은 <a href="{{ '/2026/12/13/partitioning-sharding/' | relative_url }}">8편</a>에서 다뤄요</p>
</section>
</div>

</div>
