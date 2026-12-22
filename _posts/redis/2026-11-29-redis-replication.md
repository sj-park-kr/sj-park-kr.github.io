---
layout: post
design: night
product_ui: true
title: "Redis 서버가 멈추면 어떻게 될까? 복사 책상으로 보는 복제와 Sentinel"
description: "Redis 복제(replica)가 왜 필요하고 어떻게 동작하는지, 비동기 복제라 생기는 데이터 손실과 옛값 읽기, Sentinel 장애 전환(failover) 순서와 복제를 백업으로 믿으면 안 되는 이유를 그림으로 설명합니다."
date: 2026-11-29 15:00:00 +0900
series: redis
episode: 4
summary: "복제는 복사 책상이 대표 책상의 기록을 따라 적는 일이에요. 대표 책상이 멈추면 지킴이(Sentinel)들이 복사 책상 하나를 새 대표로 세워요."
youtube: Y2uOIBp-7qs
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
{% include redis-art.html %}
<marker id="rep-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 책상이 한 대면 같이 멈춰요</h2>

<section class="slide">
<h3>책상이 한 대면 멈춘 동안 답을 못 해요</h3>
<svg class="dg" viewBox="0 0 400 206" role="img" aria-label="학생이 앱으로 해님 책 대출 여부를 묻고 새 기록도 요청하지만 한 대뿐인 Redis 책상이 멈춰 답이 없어요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="198" rx="12"/>
<use href="#rd-app" x="25" y="62" width="60" height="52"/>
<text class="big" x="55" y="142">학생 앱</text>
<text class="chip" x="175" y="58">해님 책 대출 중인가요?</text>
<path class="line dash" d="M92,74 L243,74"/>
<use href="#rd-stop" x="241" y="61" width="26" height="26"/>
<text class="chip" x="175" y="111">대출을 적어 주세요</text>
<path class="line dash" d="M92,126 L243,126"/>
<use href="#rd-stop" x="241" y="113" width="26" height="26"/>
<use href="#rd-book" x="309" y="32" width="42" height="54"/>
<use href="#rd-desk" x="272" y="86" width="116" height="36"/>
<text class="big" x="330" y="142">공용 책상</text>
<text class="chip" x="330" y="162">Redis</text>
<rect class="highlight" x="92" y="158" width="136" height="34" rx="12"/>
<text class="chip" x="160" y="181">응답 없음</text>
</g>
</svg>
<ol class="steps">
<li>책상(Redis 서버)이 멈추면 값을 못 읽어요</li>
<li>새 기록도 책상에 적을 수 없어요</li>
</ol>
</section>

<section class="slide">
<h3>한 대가 멈추면 디스크 기록이 있어도 기다려요</h3>
<svg class="dg" viewBox="0 0 400 348" role="img" aria-label="책상이 한 대면 다시 켜고 디스크 기록을 읽을 때까지 기다려요. 복사 책상이 있으면 지킴이가 대신 답할 책상을 바꿔요. 막대 길이는 예시예요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="166" rx="12"/>
<text class="big" x="200" y="28">책상 한 대에 디스크 기록만 있을 때</text>
<use href="#rd-desk" x="15" y="59" width="86" height="27"/>
<use href="#rd-stop" x="70" y="47" width="26" height="26"/>
<text class="chip" x="58" y="112">멈춘 책상</text>
<rect class="surface" x="120" y="54" width="256" height="38" rx="12"/>
<rect class="highlight" x="120" y="54" width="190" height="38" rx="12"/>
<text class="chip" x="215" y="79">재시작과 기록 복구</text>
<text class="chip" x="343" y="79">응답</text>
<text class="chip" x="200" y="149">디스크에서 대출 기록을 다 읽어야 답해요</text>
<rect class="line" x="4" y="178" width="392" height="166" rx="12"/>
<text class="big" x="200" y="202">복사 책상과 지킴이가 있을 때</text>
<use href="#rd-desk" x="15" y="233" width="86" height="27"/>
<use href="#rd-stop" x="70" y="221" width="26" height="26"/>
<text class="chip" x="58" y="286">멈춘 책상</text>
<rect class="surface" x="120" y="228" width="256" height="38" rx="12"/>
<rect class="highlight" x="120" y="228" width="92" height="38" rx="12"/>
<text class="chip" x="166" y="253">대표 교체</text>
<text class="chip" x="294" y="253">응답</text>
<text class="chip" x="200" y="323">지킴이가 복사 책상을 새 대표로 세워요</text>
<path class="rule" d="M12,174 L388,174"/>
</g>
</svg>
<ol class="steps">
<li>디스크 기록은 책상이 켜질 때 값을 되살려요</li>
<li>복사 책상은 기록을 따라 적는 Redis 서버예요</li>
<li>지킴이가 복사 책상을 새 대표로 세워요 (예시)</li>
</ol>
<p class="more">디스크에 남기는 방법은 <a href="{{ '/2026/11/25/redis-persistence/' | relative_url }}">3편 RDB와 AOF</a>에서 봐요</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">복제: 복사 책상이 따라 적어요</h2>

<section class="slide">
<h3>복사 책상이 대표를 따라 적는 게 복제예요</h3>
<svg class="dg" viewBox="0 0 400 246" role="img" aria-label="학생 앱이 대표 책상에 대출을 쓰면 대표가 다른 서버의 복사 책상에 보내요. 두 책상에 해님과 달님 대출 기록이 같아요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="238" rx="12"/>
<use href="#rd-app" x="18" y="10" width="60" height="52"/>
<text class="chip" x="48" y="82">학생 앱</text>
<text class="chip" x="149" y="36">대출 쓰기</text>
<path class="line" d="M86,45 L103,97" marker-end="url(#rep-arrow)"/>
<use href="#rd-card" x="50" y="104" width="132" height="66"/>
<text class="chip" x="116" y="134">해님　대출 중</text>
<text class="chip" x="116" y="158">달님　대출 중</text>
<use href="#rd-card" x="247" y="104" width="132" height="66"/>
<text class="chip" x="313" y="134">해님　대출 중</text>
<text class="chip" x="313" y="158">달님　대출 중</text>
<use href="#rd-desk" x="43" y="170" width="146" height="45"/>
<use href="#rd-desk" x="240" y="170" width="146" height="45"/>
<text class="chip" x="313" y="235">복사 책상 · 레플리카</text>
<text class="chip" x="116" y="235">대표 책상 · 마스터</text>
<path class="line" d="M185,135 L243,135" marker-end="url(#rep-arrow)"/>
<text class="chip" x="214" y="123">복제</text>
<text class="chip" x="313" y="84">다른 서버</text>
</g>
</svg>
<ol class="steps">
<li>개발자가 따를 대표를 정해 줘요 (replicaof)</li>
<li>복사 책상은 기본 설정에서 앱의 쓰기를 안 받아요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/replication/">Redis 공식 문서: 복제</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>처음엔 통째로 받고 그 뒤엔 바뀐 일만 받아요</h3>
<svg class="dg" viewBox="0 0 400 336" role="img" aria-label="대표는 처음에 해님과 달님 두 줄을 보내요. 그동안 해님 책이 반납되면 뒤이어 반납 한 줄을 보내요. 그다음부터는 바뀐 일만 보내요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="328" rx="12"/>
<use href="#rd-desk" x="28" y="12" width="112" height="35"/>
<text class="big" x="84" y="67">대표 책상</text>
<use href="#rd-desk" x="260" y="12" width="112" height="35"/>
<text class="big" x="316" y="67">복사 책상</text>
<use href="#rd-card" x="18" y="83" width="132" height="66"/>
<text class="chip" x="84" y="113">해님　대출 중</text>
<text class="chip" x="84" y="137">달님　대출 중</text>
<use href="#rd-card" x="250" y="83" width="132" height="66"/>
<text class="chip" x="316" y="113">해님　대출 중</text>
<text class="chip" x="316" y="137">달님　대출 중</text>
<text class="chip" x="200" y="102">① 전체 복사</text>
<path class="line" d="M155,116 L245,116" marker-end="url(#rep-arrow)"/>
<text class="chip" x="200" y="140">두 줄</text>
<text class="chip" x="200" y="183">② 복사하는 동안 해님 책이 돌아왔어요</text>
<rect class="highlight" x="13" y="199" width="142" height="34" rx="12"/>
<text class="chip" x="84" y="222">해님　반납 완료</text>
<path class="line" d="M161,217 L239,217" marker-end="url(#rep-arrow)"/>
<text class="chip" x="200" y="202">한 줄</text>
<rect class="highlight" x="245" y="199" width="142" height="34" rx="12"/>
<text class="chip" x="316" y="222">해님　반납 완료</text>
<text class="chip" x="200" y="274">③ 그 뒤에도 대표가 바뀐 일만 보내요</text>
<rect class="surface" x="13" y="284" width="142" height="34" rx="12"/>
<text class="chip" x="84" y="307">달님　반납 완료</text>
<path class="line" d="M161,301 L239,301" marker-end="url(#rep-arrow)"/>
<rect class="surface" x="245" y="284" width="142" height="34" rx="12"/>
<text class="chip" x="316" y="307">달님　반납 완료</text>
</g>
</svg>
<ol class="steps">
<li>대표는 처음 복사할 때 바뀐 일도 이어 보내요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/replication/#how-redis-replication-works">Redis 공식 문서: 복제가 동작하는 방법</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 복사 책상과 잠깐 끊기면 처음부터 다시 받나요?</summary>
<p>A. 다시 이어지면 놓친 부분만 받을 수 있어요. 대표는 최근에 바뀐 일을 정해진 크기의 공간(복제 백로그)에만 보관해서, 오래 끊겨 놓친 부분이 밀려났으면 다시 전체를 보내요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">틈: 복사는 한발 늦을 수 있어요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>대표 책상은 복사를 기다리지 않고 답해요</h3>
<svg class="dg" viewBox="0 0 400 346" role="img" aria-label="앱이 해님 책을 반납하면 대표가 적었다고 답해요. 직후에 대표가 고장 나서 복사 책상에 전달하지 못해요. 대표에는 반납 완료, 복사 책상에는 대출 중으로 남아요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="338" rx="12"/>
<use href="#rd-app" x="14" y="10" width="60" height="52"/>
<text class="big" x="44" y="83">학생 앱</text>
<use href="#rd-desk" x="157" y="36" width="86" height="27"/>
<text class="big" x="200" y="83">대표</text>
<use href="#rd-desk" x="311" y="36" width="86" height="27"/>
<text class="big" x="354" y="83">복사 책상</text>
<path class="line dash" d="M44,97 L44,264"/>
<path class="line dash" d="M200,97 L200,264"/>
<path class="line dash" d="M354,97 L354,264"/>
<text class="chip" x="122" y="120">① 해님 책 반납</text>
<path class="line" d="M48,135 L195,135" marker-end="url(#rep-arrow)"/>
<text class="chip" x="122" y="167">② 적었어요</text>
<path class="line" d="M196,182 L49,182" marker-end="url(#rep-arrow)"/>
<use href="#rd-stop" x="187" y="200" width="26" height="26"/>
<text class="chip" x="283" y="210">③ 대표 고장</text>
<text class="chip" x="277" y="234">④ 반납 전달 실패</text>
<path class="line" d="M204,255 L296,255"/>
<use href="#rd-stop" x="296" y="242" width="26" height="26"/>
<use href="#rd-book" x="27" y="273" width="44" height="57"/>
<rect class="highlight" x="116" y="284" width="134" height="34" rx="12"/>
<text class="chip" x="183" y="307">대표　반납 완료</text>
<rect class="surface" x="257" y="284" width="128" height="34" rx="12"/>
<text class="chip" x="321" y="307">복사　대출 중</text>
</g>
</svg>
<ol class="steps">
<li>학생은 답을 받았지만 복사 책상은 반납을 몰라요</li>
<li>대표가 복사를 안 기다려서예요 (비동기 복제)</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/wait/">Redis 공식 문서: WAIT</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 복사가 끝났는지 확인하고 답받을 수는 없나요?</summary>
<p>A. 앱이 <code>WAIT</code> 명령을 보내면 정한 수의 복사 책상이 받았다고 알릴 때까지 기다릴 수 있어요. 그래도 장애 전환 때 확인받은 기록이 사라질 가능성은 남아요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>복사 책상에서 읽으면 옛값이 보일 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 354" role="img" aria-label="두 책상 모두 해님 책이 대출 중이에요. 대표가 반납을 적은 직후 앱이 복사 책상을 읽으면 대출 중으로 보여요. 소식이 도착하면 두 곳 모두 반납 완료예요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="346" rx="12"/>
<use href="#rd-desk" x="30" y="14" width="108" height="33"/>
<text class="big" x="84" y="67">대표 책상</text>
<use href="#rd-desk" x="262" y="14" width="108" height="33"/>
<text class="big" x="316" y="67">복사 책상</text>
<text class="big" x="200" y="40">해님 책</text>
<rect class="surface" x="18" y="88" width="132" height="34" rx="12"/>
<text class="chip" x="84" y="111">대출 중</text>
<text class="chip" x="200" y="111">처음</text>
<rect class="surface" x="250" y="88" width="132" height="34" rx="12"/>
<text class="chip" x="316" y="111">대출 중</text>
<rect class="highlight" x="18" y="143" width="132" height="34" rx="12"/>
<text class="chip" x="84" y="166">반납 완료</text>
<text class="chip" x="200" y="166">반납 직후</text>
<rect class="surface" x="250" y="143" width="132" height="34" rx="12"/>
<text class="chip" x="316" y="166">대출 중</text>
<rect class="highlight" x="18" y="294" width="132" height="34" rx="12"/>
<text class="chip" x="84" y="317">반납 완료</text>
<text class="chip" x="200" y="317">복사 후</text>
<rect class="highlight" x="250" y="294" width="132" height="34" rx="12"/>
<text class="chip" x="316" y="317">반납 완료</text>
<use href="#rd-app" x="54" y="202" width="60" height="52"/>
<text class="chip" x="84" y="275">학생 앱</text>
<text class="chip" x="200" y="206">대출 중인가요?</text>
<path class="line" d="M121,221 L311,221" marker-end="url(#rep-arrow)"/>
<path class="line" d="M311,251 L121,251" marker-end="url(#rep-arrow)"/>
<text class="chip" x="212" y="273">아직 대출 중이에요</text>
<path class="line dash" d="M316,183 L316,287"/>
</g>
</svg>
<ol class="steps">
<li>이번엔 대표가 멈추지 않고 복사만 늦어져요</li>
<li>앱은 복사 책상에서도 읽어 대표 일을 덜어요</li>
<li>방금 쓴 값이 꼭 필요하면 대표에서 읽어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/replication/">Redis 공식 문서: 복제</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">장애 전환(failover): 지킴이가 대표를 바꿔요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>지킴이가 복사 책상을 새 대표로 바꿔요</h3>
<svg class="dg" viewBox="0 0 400 332" role="img" aria-label="대표 A가 멈추면 지킴이가 B를 새 대표로 정하고 C에 새 대표를 알려요. 이후 B가 C에 바뀐 일을 보내요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="324" rx="12"/>
<use href="#rd-desk" x="14" y="16" width="100" height="31"/>
<text class="big" x="64" y="67">대표 A</text>
<use href="#rd-desk" x="150" y="16" width="100" height="31"/>
<text class="big" x="200" y="67">복사 B</text>
<use href="#rd-desk" x="286" y="16" width="100" height="31"/>
<text class="big" x="336" y="67">복사 C</text>
<use href="#rd-stop" x="83" y="6" width="26" height="26"/>
<text class="chip" x="64" y="97">① A 멈춤</text>
<use href="#rd-server" x="176" y="94" width="48" height="48"/>
<text class="chip" x="92" y="146">지킴이 (Sentinel)</text>
<path class="line" d="M176,112 L111,79" marker-end="url(#rep-arrow)"/>
<text class="chip" x="151" y="76">감시</text>
<path class="line" d="M200,150 L200,216" marker-end="url(#rep-arrow)"/>
<text class="chip" x="110" y="195">② B를 대표로 지정</text>
<path class="line" d="M226,134 L333,216" marker-end="url(#rep-arrow)"/>
<text class="chip" x="316" y="114">③ C에 새 대표</text>
<text class="chip" x="329" y="136">B를 알려요</text>
<use href="#rd-desk" x="14" y="222" width="100" height="31"/>
<text class="big" x="64" y="273">옛 대표 A</text>
<use href="#rd-desk" x="150" y="222" width="100" height="31"/>
<text class="big" x="200" y="273">새 대표 B</text>
<use href="#rd-desk" x="286" y="222" width="100" height="31"/>
<text class="big" x="336" y="273">복사 C</text>
<text class="chip" x="268" y="300">④ B가 바뀐 일을 C에 보내요</text>
<path class="line" d="M200,311 L336,311" marker-end="url(#rep-arrow)"/>
</g>
</svg>
<ol class="steps">
<li>복제만 켜면 새 대표가 저절로 안 생겨요</li>
<li>지킴이(Sentinel)는 Redis에 들어 있어요</li>
<li>운영자가 별도 프로세스로 실행해요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#replica-selection-and-priority">Redis 공식 문서: 새 대표 고르기</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 복사 책상이 여러 대면 누구를 새 대표로 정하나요?</summary>
<p>A. 대표와 오래 끊겼던 책상은 후보에서 빼요. 남은 후보는 운영자가 설정한 우선순위(<code>replica-priority</code>, 작을수록 먼저이고 0은 제외)로 고르고, 같으면 대표의 기록을 더 많이 받아 적은 쪽을 골라요.</p>
</details>
</aside>
</div>

<div class="slide-with-question">
<section class="slide">
<h3>지킴이 여럿이 확인해야 대표를 바꿔요</h3>
<svg class="dg" viewBox="0 0 400 368" role="img" aria-label="지킴이 5대 중 2대가 대표 A를 보지 못하면 장애로 판단하도록 정한 예시예요. 교체를 맡을 지킴이 하나가 5대 중 과반인 3대의 허락을 받아야 해요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="208" rx="12"/>
<text class="big" x="200" y="27">장애 판단　5대 중 2대</text>
<use href="#rd-server" x="29" y="43" width="48" height="48"/>
<use href="#rd-server" x="103" y="43" width="48" height="48"/>
<use href="#rd-server" x="177" y="43" width="48" height="48"/>
<use href="#rd-server" x="251" y="43" width="48" height="48"/>
<use href="#rd-server" x="325" y="43" width="48" height="48"/>
<path class="line dash" d="M53,95 V148 M127,95 V148"/>
<use href="#rd-stop" x="42" y="106" width="22" height="22"/>
<use href="#rd-stop" x="116" y="106" width="22" height="22"/>
<use href="#rd-desk" x="30" y="144" width="120" height="37"/>
<text class="big" x="256" y="128">대표 A 응답 없음</text>
<text class="chip" x="256" y="157">두 지킴이가 확인해요</text>
<text class="chip" x="200" y="195">운영자가 정한 장애 판단 기준(quorum)은 2대예요</text>
<rect class="line" x="4" y="220" width="392" height="144" rx="12"/>
<text class="big" x="200" y="243">교체 허락　5대 중 3대</text>
<use href="#rd-server" x="29" y="259" width="48" height="48"/>
<use href="#rd-ok" x="59.5" y="289" width="23" height="23"/>
<use href="#rd-server" x="103" y="259" width="48" height="48"/>
<use href="#rd-ok" x="133.5" y="289" width="23" height="23"/>
<use href="#rd-server" x="177" y="259" width="48" height="48"/>
<use href="#rd-ok" x="207.5" y="289" width="23" height="23"/>
<use href="#rd-server" x="251" y="259" width="48" height="48"/>
<use href="#rd-server" x="325" y="259" width="48" height="48"/>
<text class="chip" x="200" y="345">과반이 같은 지킴이에게 교체를 맡겨요</text>
<path class="rule" d="M12,216 L388,216"/>
</g>
</svg>
<ol class="steps">
<li>지킴이 여럿이 확인해 오판을 줄여요 (예시)</li>
<li>대표를 바꾸려면 지킴이 절반 넘게 허락해야 해요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#quorum">Redis 공식 문서: quorum</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#fundamental-things-to-know-about-sentinel-before-deploying">Redis 공식 문서: 배치 전에 알 것</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 지킴이도 고장 나면 어떡하나요?</summary>
<p>A. 그래서 지킴이는 3대 이상 두고, 함께 고장 나지 않도록 서로 다른 서버에 나눠 둬요. 다만 과반이 남아 있지 않으면 대표를 바꾸지 못해요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>앱은 지킴이에게 새 대표 주소를 물어요</h3>
<svg class="dg" viewBox="0 0 400 310" role="img" aria-label="앱이 지킴이에게 대표 주소를 물어요. 지킴이가 B 주소를 알려 주면 앱은 B에 직접 써요. A는 옛 대표이고 C는 복사 책상이에요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="302" rx="12"/>
<use href="#rd-app" x="34" y="12" width="60" height="52"/>
<text class="big" x="64" y="85">학생 앱</text>
<use href="#rd-server" x="312" y="14" width="48" height="48"/>
<text class="big" x="336" y="85">지킴이</text>
<path class="line dash" d="M64,94 L64,194"/>
<path class="line dash" d="M336,94 L336,194"/>
<text class="chip" x="200" y="112">① 지금 대표 주소는요?</text>
<path class="line" d="M68,127 L332,127" marker-end="url(#rep-arrow)"/>
<text class="chip" x="200" y="160">② 새 대표는 B예요</text>
<path class="line" d="M332,175 L68,175" marker-end="url(#rep-arrow)"/>
<text class="chip" x="239" y="206">③ 앱이 B에 직접 써요</text>
<path class="line" d="M64,194 L200,237" marker-end="url(#rep-arrow)"/>
<use href="#rd-desk" x="14" y="243" width="100" height="31"/>
<text class="big" x="64" y="294">옛 대표 A</text>
<use href="#rd-desk" x="150" y="243" width="100" height="31"/>
<text class="big" x="200" y="294">새 대표 B</text>
<use href="#rd-desk" x="286" y="243" width="100" height="31"/>
<text class="big" x="336" y="294">복사 C</text>
</g>
</svg>
<ol class="steps">
<li>앱은 Sentinel을 아는 접속 코드를 써요 (라이브러리)</li>
<li>앱은 연결할 때와 연결이 끊겼을 때 지킴이에게 물어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#sentinel-clients-implementation">Redis 공식 문서: Sentinel 클라이언트</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>다시 이어지면 옛 대표의 새 기록은 지워져요</h3>
<svg class="dg" viewBox="0 0 400 734" role="img" aria-label="앱과 지킴이, A와 지킴이, A와 B 사이가 끊겨요. 지킴이가 B를 새 대표로 세우고 B가 C에 복제해요. 앱이 A에만 적은 별님 대출은 다시 연결돼 A가 B를 따라 적을 때 지워져요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="306" rx="12"/>
<text class="big" x="200" y="28">연결이 끊기기 전</text>
<use href="#rd-app" x="34" y="45" width="60" height="52"/>
<text class="chip" x="64" y="118">학생 앱</text>
<use href="#rd-server" x="176" y="46" width="48" height="48"/>
<text class="chip" x="200" y="118">지킴이</text>
<text class="chip" x="132" y="56">주소 문의</text>
<path class="line" d="M99,72 L169,72" marker-end="url(#rep-arrow)"/>
<path class="line" d="M36,128 L36,190" marker-end="url(#rep-arrow)"/>
<text class="chip" x="77" y="147">읽기·쓰기</text>
<path class="line" d="M175,96 L82,191" marker-end="url(#rep-arrow)"/>
<text class="chip" x="120" y="111">감시</text>
<path class="line" d="M200,125 L200,190" marker-end="url(#rep-arrow)"/>
<text class="chip" x="251" y="149">감시</text>
<use href="#rd-desk" x="22" y="196" width="84" height="26"/>
<text class="big" x="64" y="242">대표 A</text>
<use href="#rd-desk" x="158" y="196" width="84" height="26"/>
<text class="big" x="200" y="242">복사 B</text>
<use href="#rd-desk" x="294" y="196" width="84" height="26"/>
<text class="big" x="336" y="242">복사 C</text>
<path class="line" d="M108,207 L155,207" marker-end="url(#rep-arrow)"/>
<text class="chip" x="135" y="190">복제</text>
<path class="line" d="M64,258 V270 H336 V258" marker-end="url(#rep-arrow)"/>
<text class="chip" x="200" y="291">A가 C에도 복제해요</text>
<rect class="line" x="4" y="318" width="392" height="250" rx="12"/>
<text class="big" x="200" y="342">연결이 끊긴 뒤</text>
<use href="#rd-app" x="34" y="359" width="60" height="52"/>
<text class="chip" x="64" y="432">학생 앱</text>
<use href="#rd-server" x="176" y="360" width="48" height="48"/>
<text class="chip" x="200" y="432">지킴이</text>
<text class="chip" x="132" y="363">주소 문의</text>
<path class="line" d="M99,386 L169,386"/>
<use href="#rd-stop" x="120" y="373" width="26" height="26"/>
<path class="line" d="M36,442 L36,504" marker-end="url(#rep-arrow)"/>
<text class="chip" x="77" y="461">별님 대출</text>
<path class="line" d="M175,410 L82,505"/>
<use href="#rd-stop" x="122" y="438" width="26" height="26"/>
<text class="chip" x="120" y="425">감시</text>
<path class="line" d="M200,439 L200,504" marker-end="url(#rep-arrow)"/>
<text class="chip" x="251" y="463">대표 지정</text>
<use href="#rd-desk" x="22" y="510" width="84" height="26"/>
<text class="big" x="64" y="556">옛 대표 A</text>
<use href="#rd-desk" x="158" y="510" width="84" height="26"/>
<text class="big" x="200" y="556">새 대표 B</text>
<use href="#rd-desk" x="294" y="510" width="84" height="26"/>
<text class="big" x="336" y="556">복사 C</text>
<path class="line" d="M108,521 L155,521"/>
<use href="#rd-stop" x="118" y="508" width="26" height="26"/>
<text class="chip" x="135" y="496">복제</text>
<path class="line" d="M245,521 L291,521" marker-end="url(#rep-arrow)"/>
<text class="chip" x="268" y="504">복제</text>
<rect class="line" x="4" y="576" width="392" height="154" rx="12"/>
<path class="rule" d="M12,314 L388,314"/>
<path class="rule" d="M12,572 L388,572"/>
<text class="big" x="200" y="600">별님 책 대출 기록</text>
<rect class="highlight" x="15" y="612" width="138" height="34" rx="12"/>
<text class="chip" x="84" y="635">A　대출 중</text>
<text class="chip" x="200" y="634">단절 중</text>
<rect class="surface" x="247" y="612" width="138" height="34" rx="12"/>
<text class="chip" x="316" y="635">B　기록 없음</text>
<rect class="surface" x="15" y="657" width="138" height="34" rx="12"/>
<text class="chip" x="84" y="680">A　기록 지움</text>
<text class="chip" x="200" y="663">재연결</text>
<path class="line" d="M245,685 L155,685" marker-end="url(#rep-arrow)"/>
<rect class="surface" x="247" y="657" width="138" height="34" rx="12"/>
<text class="chip" x="316" y="680">B　기록 없음</text>
<text class="chip" x="200" y="716">A가 B를 따라 적으면서 별님 기록이 사라져요</text>
</g>
</svg>
<ol class="steps">
<li>옛 대표 A와 지킴이 사이의 통신이 끊겨요</li>
<li>A와 B 사이의 복제도 끊기지만 A는 계속 써요</li>
<li>지킴이가 B를 새 대표로 세워요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#consistency-under-partitions">Redis 공식 문서: 연결이 갈릴 때의 일관성</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 옛 대표의 기록을 새 대표에 합치면 안 되나요?</summary>
<p>A. Redis 복제는 두 책상의 기록을 합치지 않아요. 복사 책상이 된 옛 대표는 새 대표의 데이터를 받아 똑같이 맞추기 때문에 혼자 받은 기록은 남지 않아요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 복제가 지키는 것을 구분해요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>복제만으로는 지운 기록을 못 되찾아요</h3>
<svg class="dg" viewBox="0 0 400 264" role="img" aria-label="고장에 대비할 때는 복제와 Sentinel을 함께 쓰고 옛값도 괜찮은 읽기는 복사 책상에 나눠요. 지운 기록은 백업에서 되찾고 잃으면 안 되는 원본은 서고인 DB에 둬요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="192" height="256" rx="12"/>
<rect class="line" x="204" y="4" width="192" height="256" rx="12"/>
<text class="big" x="100" y="30">복제가 도와요</text>
<text class="big" x="300" y="30">복제로 부족해요</text>
<use href="#rd-desk" x="17" y="58" width="70" height="22"/>
<use href="#rd-stop" x="64" y="45" width="26" height="26"/>
<use href="#rd-desk" x="112" y="58" width="70" height="22"/>
<use href="#rd-ok" x="160.5" y="45" width="23" height="23"/>
<text class="chip" x="100" y="110">고장 나도 계속 쓰기</text>
<text class="chip" x="100" y="131">복제 + Sentinel</text>
<use href="#rd-drawer" x="250" y="43" width="100" height="50"/>
<text class="chip" x="300" y="110">지운 기록 되찾기</text>
<text class="chip" x="300" y="131">백업에서 복구</text>
<use href="#rd-app" x="70" y="149" width="60" height="52"/>
<path class="line" d="M67,161 L39,171" marker-end="url(#rep-arrow)"/>
<path class="line" d="M133,161 L161,171" marker-end="url(#rep-arrow)"/>
<use href="#rd-desk" x="12" y="174" width="50" height="16"/>
<use href="#rd-desk" x="138" y="174" width="50" height="16"/>
<text class="chip" x="100" y="224">옛값도 괜찮은 읽기</text>
<text class="chip" x="100" y="246">복사 책상에 분산</text>
<use href="#rd-shelf" x="260" y="141" width="80" height="69"/>
<text class="chip" x="300" y="224">잃으면 안 되는 원본</text>
<text class="chip" x="300" y="246">서고(DB)에 보관</text>
<path class="rule" d="M200,12 L200,256"/>
</g>
</svg>
<ol class="steps">
<li>대표에서 지운 값은 복사 책상에서도 지워져요</li>
</ol>
<p class="more">백업은 <a href="{{ '/2026/11/25/redis-persistence/' | relative_url }}">3편</a>에서 봐요 · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/replication/">Redis 공식 문서: 복제</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 데이터가 책상 한 대에 다 안 담기면 복제를 늘리면 되나요?</summary>
<p>A. 복사 책상은 같은 데이터를 한 벌 더 가지므로 담을 수 있는 양은 늘지 않아요. 데이터를 여러 대에 나눠 담을 때는 <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/scaling#redis-cluster-101">Redis Cluster</a>를 써요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>대표가 꺼졌다 빈 채로 켜지면 복사 책상도 비어요</h3>
<svg class="dg" viewBox="0 0 400 406" role="img" aria-label="디스크 저장이 꺼진 대표가 멈추고 지킴이가 알아채기 전에 재시작 도구가 빈 대표를 켜요. 복사 책상이 대표와 맞추면서 해님 책 대출 기록을 지워요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="398" rx="12"/>
<text class="big" x="200" y="28">해님 책 · 대표의 디스크 저장 끔 (RDB·AOF)</text>
<use href="#rd-desk" x="35" y="53" width="120" height="37"/>
<text class="big" x="95" y="110">대표 책상</text>
<use href="#rd-desk" x="245" y="53" width="120" height="37"/>
<text class="big" x="305" y="110">복사 책상</text>
<text class="chip" x="200" y="142">① 복사 책상이 대표를 따라 적어요</text>
<rect class="surface" x="21" y="151" width="148" height="34" rx="12"/>
<text class="chip" x="95" y="174">대출 중</text>
<rect class="surface" x="231" y="151" width="148" height="34" rx="12"/>
<text class="chip" x="305" y="174">대출 중</text>
<path class="line" d="M176,168 L224,168" marker-end="url(#rep-arrow)"/>
<text class="chip" x="200" y="212">② 대표의 Redis가 꺼져요</text>
<rect class="highlight" x="21" y="221" width="148" height="34" rx="12"/>
<text class="chip" x="95" y="244">꺼짐</text>
<rect class="surface" x="231" y="221" width="148" height="34" rx="12"/>
<text class="chip" x="305" y="244">대출 중</text>
<use href="#rd-stop" x="187" y="225" width="26" height="26"/>
<text class="chip" x="200" y="282">③ 지킴이가 알기 전에 재시작 도구가 대표를 켜요</text>
<rect class="highlight" x="21" y="291" width="148" height="34" rx="12"/>
<text class="chip" x="95" y="314">빈 채로 켜짐</text>
<rect class="surface" x="231" y="291" width="148" height="34" rx="12"/>
<text class="chip" x="305" y="314">대출 중</text>
<text class="chip" x="200" y="352">④ 복사 책상이 빈 대표와 기록을 맞춰요</text>
<rect class="highlight" x="21" y="361" width="148" height="34" rx="12"/>
<text class="chip" x="95" y="384">비어 있음</text>
<rect class="highlight" x="231" y="361" width="148" height="34" rx="12"/>
<text class="chip" x="305" y="384">대출 기록 지움</text>
<path class="line" d="M176,378 L224,378" marker-end="url(#rep-arrow)"/>
</g>
</svg>
<ol class="steps">
<li>디스크 기록을 끈 대표는 다시 켜지면 값이 없어요</li>
<li>빠른 재시작에 지킴이가 고장을 놓칠 수 있어요</li>
<li>운영자는 디스크 기록을 켜거나 자동 재시작을 꺼요</li>
</ol>
<p class="more">디스크 기록은 <a href="{{ '/2026/11/25/redis-persistence/' | relative_url }}">3편</a>에서 봐요 · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/replication/#safety-of-replication-when-master-has-persistence-turned-off">Redis 공식 문서: 저장을 끈 마스터의 위험</a></p>
</section>

<section class="slide">
<h3>복사가 끊기면 대표가 쓰기를 막게 할 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 540" role="img" aria-label="복사 책상 응답이 10초 넘게 없을 때 앱이 별님 대출을 요청해요. 기본값 0이면 A가 저장하고 성공을 알려요. 복사 책상 1대와 지연 10초를 정한 예시에서는 A가 저장을 거절해 앱에 오류가 와요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="262" rx="12"/>
<text class="big" x="200" y="26">기본 설정</text>
<text class="chip" x="200" y="52">min-replicas-to-write 0</text>
<use href="#rd-app" x="19" y="104" width="60" height="52"/>
<text class="big" x="49" y="178">학생 앱</text>
<use href="#rd-desk" x="168" y="129" width="92" height="29"/>
<text class="big" x="214" y="178">대표 A</text>
<use href="#rd-desk" x="297" y="129" width="92" height="29"/>
<text class="big" x="343" y="178">복사 B</text>
<text class="chip" x="140" y="112">별님 대출</text>
<path class="line" d="M86,123 L164,123" marker-end="url(#rep-arrow)"/>
<text class="chip" x="308" y="105">10초 넘게 무응답</text>
<path class="line" d="M298,143 L262,143"/>
<use href="#rd-stop" x="266" y="130" width="26" height="26"/>
<path class="line" d="M166,149 L87,149" marker-end="url(#rep-arrow)"/>
<rect class="surface" x="13" y="194" width="124" height="34" rx="12"/>
<text class="chip" x="75" y="217">앱　성공</text>
<rect class="highlight" x="168" y="194" width="208" height="34" rx="12"/>
<text class="chip" x="272" y="217">A　별님 대출 저장</text>
<text class="chip" x="200" y="252">새 대표가 생기면 이 기록을 잃을 수 있어요</text>
<rect class="line" x="4" y="274" width="392" height="262" rx="12"/>
<text class="big" x="200" y="296">복사 책상 1대와 10초로 설정 (예시)</text>
<text class="chip" x="200" y="322">min-replicas-to-write 1</text>
<text class="chip" x="200" y="344">min-replicas-max-lag 10</text>
<use href="#rd-app" x="19" y="374" width="60" height="52"/>
<text class="big" x="49" y="448">학생 앱</text>
<use href="#rd-desk" x="168" y="399" width="92" height="29"/>
<text class="big" x="214" y="448">대표 A</text>
<use href="#rd-desk" x="297" y="399" width="92" height="29"/>
<text class="big" x="343" y="448">복사 B</text>
<text class="chip" x="140" y="382">별님 대출</text>
<path class="line" d="M86,393 L164,393" marker-end="url(#rep-arrow)"/>
<text class="chip" x="308" y="375">10초 넘게 무응답</text>
<path class="line" d="M298,413 L262,413"/>
<use href="#rd-stop" x="266" y="400" width="26" height="26"/>
<path class="line" d="M166,419 L87,419" marker-end="url(#rep-arrow)"/>
<rect class="highlight" x="13" y="464" width="124" height="34" rx="12"/>
<text class="chip" x="75" y="487">앱　오류</text>
<rect class="surface" x="168" y="464" width="208" height="34" rx="12"/>
<text class="chip" x="272" y="487">A　별님 대출 거절</text>
<text class="chip" x="200" y="522">대표 A에 새 기록이 없어요</text>
<path class="rule" d="M12,270 L388,270"/>
</g>
</svg>
<ol class="steps">
<li>설정해도 거절 전에 받은 기록은 사라질 수 있어요</li>
<li>설정하면 복사 책상 고장에도 쓰기가 막힐 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#consistency-under-partitions">Redis 공식 문서: 연결이 갈릴 때의 일관성</a> · <a href="https://raw.githubusercontent.com/redis/redis/8.0/redis.conf">Redis 8.0 redis.conf</a></p>
</section>
</div>
