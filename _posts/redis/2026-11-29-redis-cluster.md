---
layout: post
title: "Redis 값이 한 대에 안 담기면? 번호 서랍으로 보는 Redis Cluster"
description: "Redis Cluster가 왜 필요하고 복제와 뭐가 다른지, 해시 슬롯 16384개로 키를 나누는 방법, MOVED 길 안내, 해시 태그와 CROSSSLOT 오류, 장애 전환, 인기 키처럼 조심할 점을 그림으로 설명합니다."
date: 2026-11-29 20:50:00 +0900
series: redis
episode: 5
summary: "Redis Cluster는 번호 서랍을 책상 여럿이 나눠 맡는 방식이에요. 키 이름으로 서랍 번호를 계산하고 앱은 그 서랍을 맡은 책상을 찾아가요."
youtube: HRZq0v-rDGQ
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-desk=lamp-desk, i-stack=library-big, i-outage=zap-off -->
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-desk" viewBox="0 0 24 24"><path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/><path d="m14.207 4.793-3.414 3.414"/><path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/></symbol>
<symbol id="i-stack" viewBox="0 0 24 24"><rect width="8" height="18" x="3" y="3" rx="1"/><path d="M7 3v18"/><path d="M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z"/></symbol>
<symbol id="i-outage" viewBox="0 0 24 24"><path d="M10.513 4.856 13.12 2.17a.5.5 0 0 1 .86.46l-1.377 4.317"/><path d="M15.656 10H20a1 1 0 0 1 .78 1.63l-1.72 1.773"/><path d="M16.273 16.273 10.88 21.83a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14H4a1 1 0 0 1-.78-1.63l4.507-4.643"/><path d="m2 2 20 20"/></symbol>
<symbol id="i-eye" viewBox="0 0 24 24"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 책상 한 대에는 끝이 있어요</h2>

<section class="slide">
<h3>값이 계속 늘면 책상 한 대에 다 못 담아요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="공용 책상(Redis) 한 대의 메모리가 가득 찼는데 학생(앱)이 새 값을 더 담아 달라고 하는 그림">
<defs><marker id="c1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line dash" d="M112,92 L240,92" marker-end="url(#c1)"/>
<text class="chip" x="176" y="72">새 값도 담아 줘</text>
<circle class="box" cx="70" cy="92" r="36"/><use class="ic" href="#i-user" x="46" y="68" width="48" height="48"/>
<text class="big" x="70" y="152">학생</text>
<text class="small" x="70" y="174">앱</text>
<circle class="bad blink" cx="300" cy="92" r="44"/><use class="ic" href="#i-desk" x="274" y="66" width="52" height="52"/>
<text class="big" x="300" y="160">공용 책상</text>
<text class="small" x="300" y="182">Redis</text>
<text class="alert" x="300" y="212">메모리가 가득 찼어요</text>
</svg>
<ol class="steps">
<li>Redis는 값을 서버의 메모리에 담아요</li>
<li>서버 한 대의 메모리에는 한계가 있어요</li>
</ol>
<p class="more">책상이 찼을 때 값을 치우는 규칙은 <a href="{{ '/2026/11/16/why-cache/' | relative_url }}">1편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>복사 책상을 늘려도 담는 양은 그대로예요</h3>
<svg class="dg" viewBox="0 0 400 370" role="img" aria-label="위아래 비교 그림. 위의 복제는 대표 책상과 복사 책상 두 대가 모두 같은 값 1부터 9까지를 가져서 담는 양이 한 대만큼이에요. 아래의 나눠 담기는 책상 세 대가 값 1부터 3, 4부터 6, 7부터 9를 나눠 가져서 더 많이 담을 수 있어요. 값 번호는 설명용 예시다">
<rect class="line" x="4" y="4" width="392" height="162" rx="12"/><text class="label center" x="200" y="26">복제: 같은 값을 한 벌 더</text>
<circle class="kafka" cx="70" cy="60" r="24"/><use class="ic" href="#i-desk" x="54" y="44" width="32" height="32"/><rect class="box" x="32" y="94" width="76" height="30" rx="8"/><text class="chip" x="70" y="109">값 1~9</text>
<circle class="new" cx="200" cy="60" r="24"/><use class="ic" href="#i-desk" x="184" y="44" width="32" height="32"/><rect class="box" x="162" y="94" width="76" height="30" rx="8"/><text class="chip" x="200" y="109">값 1~9</text>
<circle class="new" cx="330" cy="60" r="24"/><use class="ic" href="#i-desk" x="314" y="44" width="32" height="32"/><rect class="box" x="292" y="94" width="76" height="30" rx="8"/><text class="chip" x="330" y="109">값 1~9</text>
<text class="chip" x="70" y="144">대표</text>
<text class="chip" x="200" y="144">복사</text>
<text class="chip" x="330" y="144">복사</text>
<rect class="line" x="4" y="178" width="392" height="162" rx="12"/><text class="label center" x="200" y="200">나눠 담기: 서로 다른 값</text>
<circle class="kafka" cx="70" cy="234" r="24"/><use class="ic" href="#i-desk" x="54" y="218" width="32" height="32"/><rect class="box" x="32" y="268" width="76" height="30" rx="8"/><text class="chip" x="70" y="283">값 1~3</text>
<circle class="kafka" cx="200" cy="234" r="24"/><use class="ic" href="#i-desk" x="184" y="218" width="32" height="32"/><rect class="box" x="162" y="268" width="76" height="30" rx="8"/><text class="chip" x="200" y="283">값 4~6</text>
<circle class="kafka" cx="330" cy="234" r="24"/><use class="ic" href="#i-desk" x="314" y="218" width="32" height="32"/><rect class="box" x="292" y="268" width="76" height="30" rx="8"/><text class="chip" x="330" y="283">값 7~9</text>
<text class="chip" x="70" y="318">대표 A</text>
<text class="chip" x="200" y="318">대표 B</text>
<text class="chip" x="330" y="318">대표 C</text>
<text class="small" x="200" y="356">값 번호는 예시예요</text>
</svg>
<ol class="steps">
<li>복사(레플리카)는 대표(마스터)와 값이 같아요</li>
<li>양을 늘리려면 값을 나눠 담아야 해요 (샤딩)</li>
<li>두 방법은 함께 쓸 수 있어요</li>
</ol>
<p class="more">복제는 <a href="{{ '/2026/11/29/redis-replication/' | relative_url }}">4편 복제와 Sentinel</a>에서 봐요</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">서랍: 번호로 나눠 맡아요</h2>

<section class="slide">
<h3>클러스터는 책상 여럿이 값을 나눠 맡아요</h3>
<svg class="dg" viewBox="0 0 400 342" role="img" aria-label="Redis Cluster는 0번부터 16383번까지의 서랍 16384개를 대표 책상들이 나눠 맡아요. 예시에서 대표 A는 0번부터 5500번, 대표 B는 5501번부터 11000번, 대표 C는 11001번부터 16383번 서랍을 맡아요">
<text class="big" x="200" y="28">서랍 0번 ~ 16383번</text>
<text class="small" x="200" y="52">해시 슬롯 16384개</text>
<text class="chip" x="200" y="90">아래 대표들이 나눠 맡아요</text>
<circle class="kafka" cx="70" cy="160" r="36"/><use class="ic" href="#i-desk" x="47" y="137" width="46" height="46"/>
<circle class="kafka" cx="200" cy="160" r="36"/><use class="ic" href="#i-desk" x="177" y="137" width="46" height="46"/>
<circle class="kafka" cx="330" cy="160" r="36"/><use class="ic" href="#i-desk" x="307" y="137" width="46" height="46"/>
<text class="big" x="70" y="220">대표 A</text>
<text class="big" x="200" y="220">대표 B</text>
<text class="big" x="330" y="220">대표 C</text>
<rect class="box" x="12" y="244" width="116" height="34" rx="8"/><text class="chip" x="70" y="261">0~5500번</text>
<rect class="box" x="142" y="244" width="116" height="34" rx="8"/><text class="chip" x="200" y="261">5501~11000번</text>
<rect class="box" x="272" y="244" width="116" height="34" rx="8"/><text class="chip" x="330" y="261">11001~16383번</text>
<text class="small" x="200" y="304">세 대로 나눈 범위는 예시예요</text>
<text class="small" x="200" y="326">Redis 3.0부터 있는 기능이에요</text>
</svg>
<ol class="steps">
<li>이렇게 나눠 담는 기능이 Redis Cluster예요</li>
<li>이름표(키)마다 서랍(해시 슬롯)이 정해져요</li>
<li>값을 쓰는 요청도 담당 대표가 받아요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/">Redis 공식 문서: Cluster로 확장</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/">Redis Cluster 명세</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>키 이름을 계산하면 서랍 번호가 나와요</h3>
<svg class="dg" viewBox="0 0 400 280" role="img" aria-label="키 이름을 CRC16으로 계산한 값을 16384로 나눈 나머지가 서랍 번호예요. book:1은 759번 서랍이라 대표 A, book:2는 12948번 서랍이라 대표 C, book:3은 8885번 서랍이라 대표 B가 맡아요. 책상이 맡는 범위는 설명용 예시다">
<defs><marker id="c4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<text class="chip" x="60" y="24">이름표(키)</text>
<text class="chip" x="200" y="24">서랍 번호</text>
<text class="chip" x="344" y="24">서랍 담당 책상</text>
<text class="small" x="200" y="52">CRC16(키 이름)을 16384로 나눈 나머지</text>
<rect class="box" x="8" y="74" width="104" height="44" rx="8"/><text class="mono" x="60" y="100" text-anchor="middle">book:1</text>
<path class="line" d="M116,96 L142,96" marker-end="url(#c4)"/>
<rect class="new" x="146" y="74" width="94" height="44" rx="8"/><text class="chip" x="193" y="96">759번</text>
<path class="line" d="M244,96 L260,96" marker-end="url(#c4)"/>
<circle class="kafka" cx="284" cy="96" r="20"/><use class="ic" href="#i-desk" x="270" y="82" width="28" height="28"/>
<text class="chip" x="354" y="87">대표 A</text>
<text class="small" x="354" y="107">0~5500</text>
<rect class="box" x="8" y="144" width="104" height="44" rx="8"/><text class="mono" x="60" y="170" text-anchor="middle">book:2</text>
<path class="line" d="M116,166 L142,166" marker-end="url(#c4)"/>
<rect class="new" x="146" y="144" width="94" height="44" rx="8"/><text class="chip" x="193" y="166">12948번</text>
<path class="line" d="M244,166 L260,166" marker-end="url(#c4)"/>
<circle class="kafka" cx="284" cy="166" r="20"/><use class="ic" href="#i-desk" x="270" y="152" width="28" height="28"/>
<text class="chip" x="354" y="157">대표 C</text>
<text class="small" x="354" y="177">11001~16383</text>
<rect class="box" x="8" y="214" width="104" height="44" rx="8"/><text class="mono" x="60" y="240" text-anchor="middle">book:3</text>
<path class="line" d="M116,236 L142,236" marker-end="url(#c4)"/>
<rect class="new" x="146" y="214" width="94" height="44" rx="8"/><text class="chip" x="193" y="236">8885번</text>
<path class="line" d="M244,236 L260,236" marker-end="url(#c4)"/>
<circle class="kafka" cx="284" cy="236" r="20"/><use class="ic" href="#i-desk" x="270" y="222" width="28" height="28"/>
<text class="chip" x="354" y="227">대표 B</text>
<text class="small" x="354" y="247">5501~11000</text>
</svg>
<ol class="steps">
<li>같은 키 이름은 늘 같은 번호가 나와요</li>
<li>CRC16은 이름을 숫자로 바꾸는 계산이에요</li>
<li>그 번호의 서랍을 가진 책상에 저장해요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/#key-distribution-model">Redis Cluster 명세: 키를 나누는 방법</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 서랍 없이 키를 책상에 바로 나눠 주면 안 되나요?</summary>
<p>A. 책상 수로 바로 나누면 책상을 늘릴 때 많은 키의 담당이 바뀔 수 있어요. 서랍을 두면 키의 번호는 그대로 두고 어느 서랍을 누가 맡는지만 바꾸면 돼요.</p>
</details>
</aside>
</div>

<div class="slide-with-question">
<section class="slide">
<h3>운영자가 서랍을 옮겨야 새 책상이 맡아요</h3>
<svg class="dg" viewBox="0 0 400 386" role="img" aria-label="위아래 비교 그림. 옮기기 전에는 키 book:3이 든 8885번 서랍을 대표 B가 맡고 새로 넣은 대표 D는 맡은 서랍이 없어요. 운영자가 옮긴 뒤에는 8885번 서랍과 book:3을 대표 D가 맡고 서랍 번호는 그대로예요. 서랍 하나만 옮기는 설명용 예시다">
<rect class="line" x="4" y="4" width="392" height="164" rx="12"/><text class="label center" x="200" y="26">옮기기 전</text>
<circle class="kafka" cx="50" cy="58" r="22"/><use class="ic" href="#i-desk" x="35" y="43" width="30" height="30"/>
<text class="chip" x="50" y="96">대표 A</text>
<rect class="box" x="6" y="112" width="88" height="46" rx="8"/>
<text class="chip" x="50" y="126">A의 서랍</text>
<text class="chip" x="50" y="144">그대로</text>
<circle class="kafka" cx="150" cy="58" r="22"/><use class="ic" href="#i-desk" x="135" y="43" width="30" height="30"/>
<text class="chip" x="150" y="96">대표 B</text>
<rect class="new" x="106" y="112" width="88" height="46" rx="8"/>
<text class="chip" x="150" y="126">8885번</text>
<text class="chip" x="150" y="144">book:3</text>
<circle class="kafka" cx="250" cy="58" r="22"/><use class="ic" href="#i-desk" x="235" y="43" width="30" height="30"/>
<text class="chip" x="250" y="96">대표 C</text>
<rect class="box" x="206" y="112" width="88" height="46" rx="8"/>
<text class="chip" x="250" y="126">C의 서랍</text>
<text class="chip" x="250" y="144">그대로</text>
<circle class="new" cx="350" cy="58" r="22"/><use class="ic" href="#i-desk" x="335" y="43" width="30" height="30"/>
<text class="chip" x="350" y="96">대표 D</text>
<rect class="line dash" x="306" y="112" width="88" height="46" rx="8"/>
<text class="chip" x="350" y="126">서랍</text>
<text class="chip" x="350" y="144">없음</text>
<rect class="line" x="4" y="180" width="392" height="200" rx="12"/><text class="label center" x="200" y="202">운영자가 옮긴 뒤</text>
<circle class="kafka" cx="50" cy="234" r="22"/><use class="ic" href="#i-desk" x="35" y="219" width="30" height="30"/>
<text class="chip" x="50" y="272">대표 A</text>
<rect class="box" x="6" y="288" width="88" height="46" rx="8"/>
<text class="chip" x="50" y="302">A의 서랍</text>
<text class="chip" x="50" y="320">그대로</text>
<circle class="kafka" cx="150" cy="234" r="22"/><use class="ic" href="#i-desk" x="135" y="219" width="30" height="30"/>
<text class="chip" x="150" y="272">대표 B</text>
<rect class="line dash" x="106" y="288" width="88" height="46" rx="8"/>
<text class="chip" x="150" y="302">8885번</text>
<text class="chip" x="150" y="320">D로 감</text>
<circle class="kafka" cx="250" cy="234" r="22"/><use class="ic" href="#i-desk" x="235" y="219" width="30" height="30"/>
<text class="chip" x="250" y="272">대표 C</text>
<rect class="box" x="206" y="288" width="88" height="46" rx="8"/>
<text class="chip" x="250" y="302">C의 서랍</text>
<text class="chip" x="250" y="320">그대로</text>
<circle class="kafka" cx="350" cy="234" r="22"/><use class="ic" href="#i-desk" x="335" y="219" width="30" height="30"/>
<text class="chip" x="350" y="272">대표 D</text>
<rect class="new" x="306" y="288" width="88" height="46" rx="8"/>
<text class="chip" x="350" y="302">8885번</text>
<text class="chip" x="350" y="320">book:3</text>
<defs><marker id="c5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line" d="M150,336 L150,346 L350,346 L350,338" marker-end="url(#c5)"/>
<text class="small" x="200" y="364">B의 서랍 하나만 옮긴 예시예요</text>
</svg>
<ol class="steps">
<li>책상을 넣기만 하면 서랍은 안 옮겨져요</li>
<li>운영자는 Redis의 도구 redis-cli로 옮겨요</li>
<li>옮겨도 book:3의 서랍 번호는 8885번이에요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/#reshard-the-cluster">Redis 공식 문서: 서랍 다시 나누기(resharding)</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 서랍을 옮기는 동안에는 서비스를 멈춰야 하나요?</summary>
<p>A. 공식 문서는 멈추지 않고 옮길 수 있다고 설명해요. 이때 앱의 라이브러리는 ASK라는 임시 길 안내도 처리해야 해요. 여러 키를 함께 다루는 명령은 옮기는 동안 잠시 오류(TRYAGAIN)가 날 수 있어요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">길 찾기: 값이 있는 책상을 찾아가요</h2>

<section class="slide">
<h3>A에게 잘못 물으면 C로 가라고 알려줘요</h3>
<svg class="dg" viewBox="0 0 400 350" role="img" aria-label="book:2는 대표 C에 있는 예시예요. 1 학생(앱)이 대표 A에게 book:2를 달라고 해요. 2 대표 A는 값을 대신 가져오지 않고 대표 C에게 가라고 MOVED라는 답을 해요. 3 앱이 대표 C에게 다시 물어요. 4 대표 C가 값을 답해요">
<defs><marker id="c6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line dash" d="M60,94 L60,340"/>
<circle class="box" cx="60" cy="34" r="24"/><use class="ic" href="#i-user" x="44" y="18" width="32" height="32"/>
<text class="big" x="60" y="74">학생(앱)</text>
<path class="line dash" d="M200,94 L200,340"/>
<circle class="kafka" cx="200" cy="34" r="24"/><use class="ic" href="#i-desk" x="184" y="18" width="32" height="32"/>
<text class="big" x="200" y="74">대표 A</text>
<path class="line dash" d="M340,94 L340,340"/>
<circle class="kafka" cx="340" cy="34" r="24"/><use class="ic" href="#i-desk" x="324" y="18" width="32" height="32"/>
<text class="big" x="340" y="74">대표 C</text>
<path class="line" d="M64,130 L194,130" marker-end="url(#c6)"/>
<text class="chip" x="130" y="114">① book:2 주세요</text>
<path class="line" d="M196,192 L66,192" marker-end="url(#c6)"/>
<text class="chip" x="130" y="158">② A: “C에게</text>
<text class="chip" x="130" y="176">물어봐” (MOVED)</text>
<path class="line" d="M64,254 L334,254" marker-end="url(#c6)"/>
<text class="chip" x="270" y="222">③ 앱이 C에게</text>
<text class="chip" x="270" y="240">다시 물어요</text>
<path class="line" d="M336,314 L66,314" marker-end="url(#c6)"/>
<text class="chip" x="270" y="282">④ C가 값을</text>
<text class="chip" x="270" y="300">답해요</text>
</svg>
<ol class="steps">
<li>book:2는 C에 있어요 (예시)</li>
<li>A는 요청을 C에게 대신 전해 주지 않아요</li>
<li>MOVED 답에는 서랍 번호와 C의 주소가 있어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/#moved-redirection">Redis Cluster 명세: MOVED</a></p>
</section>

<section class="slide">
<h3>앱은 서랍 지도를 외워 바로 찾아가요</h3>
<svg class="dg" viewBox="0 0 400 342" role="img" aria-label="학생(앱)은 서랍 번호 범위마다 어느 대표 책상이 맡는지 적은 지도를 가지고 있어요. 지도에는 0부터 5500번은 A, 5501부터 11000번은 B, 11001부터 16383번은 C라고 적혀 있고 앱은 book:2 요청을 대표 C에게 바로 보내요. 범위는 설명용 예시다">
<defs><marker id="c7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="box" cx="58" cy="58" r="32"/><use class="ic" href="#i-user" x="37" y="37" width="42" height="42"/>
<text class="big" x="58" y="114">학생</text>
<text class="small" x="58" y="136">앱</text>
<rect class="new" x="128" y="12" width="260" height="130" rx="12"/>
<text class="label center" x="258" y="34">앱이 외운 서랍 지도</text>
<text class="chip" x="258" y="64">0~5500번은 A</text>
<text class="chip" x="258" y="90">5501~11000번은 B</text>
<text class="chip" x="258" y="116">11001~16383번은 C</text>
<path class="line" d="M58,150 L58,250 L292,250" marker-end="url(#c7)"/>
<text class="chip" x="176" y="186">book:2는 12948번</text>
<text class="chip" x="176" y="206">지도에서 C를 찾음</text>
<text class="chip" x="180" y="232">book:2를 C에게 바로</text>
<text class="small" x="200" y="330">서랍 범위는 예시예요</text>
<circle class="kafka" cx="330" cy="250" r="34"/><use class="ic" href="#i-desk" x="308" y="228" width="44" height="44"/>
<text class="big" x="330" y="308">대표 C</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M58,150 L58,250 L292,250"/></circle>
</svg>
<ol class="steps">
<li>지도는 앱의 클러스터용 라이브러리가 외워요</li>
<li>담당이 바뀌면 MOVED를 받고 지도를 고쳐요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/#moved-redirection">Redis Cluster 명세: 길 안내</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>{ } 속 글자가 같으면 같은 서랍에 가요</h3>
<svg class="dg" viewBox="0 0 400 392" role="img" aria-label="위아래 비교 그림. 위에서 키 user:7:name은 15737번 서랍이라 대표 C, user:7:cart는 5538번 서랍이라 대표 B에 있어서 두 값을 한 번에 읽는 MGET은 CROSSSLOT 오류가 나요. 아래에서 키 이름을 {user:7}:name과 {user:7}:cart로 지으면 중괄호 안의 user:7만 계산해 둘 다 2780번 서랍이라 대표 A에서 한 번에 읽어요. 책상이 맡는 범위는 설명용 예시다">
<rect class="line" x="4" y="4" width="392" height="172" rx="12"/><text class="label center" x="200" y="26">{ } 없음: 서랍이 달라요</text>
<rect class="box" x="16" y="38" width="170" height="34" rx="8"/><text class="mono" x="101" y="59" text-anchor="middle">user:7:name</text>
<rect class="box" x="214" y="38" width="170" height="34" rx="8"/><text class="mono" x="299" y="59" text-anchor="middle">user:7:cart</text>
<text class="chip" x="101" y="94">15737번 서랍 · C</text>
<text class="chip" x="299" y="94">5538번 서랍 · B</text>
<text class="mono" x="200" y="126" text-anchor="middle">MGET user:7:name user:7:cart</text>
<text class="alert" x="200" y="154">서랍이 달라 오류예요 (CROSSSLOT)</text>
<rect class="line" x="4" y="190" width="392" height="178" rx="12"/><text class="label center" x="200" y="212">{ } 맞춤: 서랍이 같아요</text>
<rect class="new" x="16" y="224" width="170" height="34" rx="8"/><text class="mono" x="101" y="245" text-anchor="middle">{user:7}:name</text>
<rect class="new" x="214" y="224" width="170" height="34" rx="8"/><text class="mono" x="299" y="245" text-anchor="middle">{user:7}:cart</text>
<text class="chip" x="101" y="280">2780번 서랍 · A</text>
<text class="chip" x="299" y="280">2780번 서랍 · A</text>
<text class="mono" x="200" y="314" text-anchor="middle">MGET {user:7}:name {user:7}:cart</text>
<text class="chip" x="200" y="344">두 값을 한 번에 받아요</text>
<text class="small" x="200" y="384">A·B·C의 서랍 범위는 예시예요</text>
</svg>
<ol class="steps">
<li>MGET은 여러 값을 한 번에 읽는 명령이에요</li>
<li>{ } 안 글자만으로 번호를 내요 (해시 태그)</li>
<li>한 명령의 여러 키는 서랍이 같아야 해요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/#hash-tags">Redis Cluster 명세: 해시 태그</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 하나씩 두 번 읽으면 안 되나요?</summary>
<p>A. 돼요. 키 하나짜리 명령은 서랍이 달라도 각 담당 책상이 처리해요. 서랍을 맞추는 건 MGET이나 트랜잭션처럼 여러 키를 한 번에 다뤄야 할 때예요.</p>
</details>
<details class="author-question">
<summary>초보 독자 Q. 모든 키에 같은 { }를 붙이면 편하지 않나요?</summary>
<p>A. 그러면 모든 키가 한 서랍에 들어가 한 대표에게 몰려요. 같은 사용자의 값처럼 꼭 함께 다룰 키끼리만 { } 안의 글자를 맞춰요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">고장: 복사 책상이 이어받아요</h2>

<section class="slide">
<h3>대표가 멈추면 그 복사 책상이 이어받아요</h3>
<svg class="dg" viewBox="0 0 400 606" role="img" aria-label="위아래 비교 그림. 멈추기 전에는 대표 A, B, C가 각자 자기 복사 책상에 복제해요. 대표 B가 멈춘 뒤의 순서는 1 대표 B가 멈춰요. 2 A와 C가 B의 고장을 확인해요. 3 B의 복사 책상이 A와 C에게 새 대표가 돼도 되는지 물어요. 4 A와 C가 허락해요. 5 B의 복사 책상이 새 대표가 되어 B가 맡던 서랍을 맡아요">
<defs><marker id="c9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="200" rx="12"/><text class="label center" x="200" y="26">멈추기 전</text>
<circle class="kafka" cx="70" cy="56" r="22"/><use class="ic" href="#i-desk" x="55" y="41" width="30" height="30"/>
<text class="chip" x="70" y="92">대표 A</text>
<path class="line" d="M70,104 L70,138" marker-end="url(#c9)"/>
<text class="chip" x="96" y="121">복제</text>
<circle class="new" cx="70" cy="160" r="18"/><use class="ic" href="#i-desk" x="58" y="148" width="24" height="24"/>
<text class="chip" x="70" y="192">A의 복사</text>
<circle class="kafka" cx="200" cy="56" r="22"/><use class="ic" href="#i-desk" x="185" y="41" width="30" height="30"/>
<text class="chip" x="200" y="92">대표 B</text>
<path class="line" d="M200,104 L200,138" marker-end="url(#c9)"/>
<text class="chip" x="226" y="121">복제</text>
<circle class="new" cx="200" cy="160" r="18"/><use class="ic" href="#i-desk" x="188" y="148" width="24" height="24"/>
<text class="chip" x="200" y="192">B의 복사</text>
<circle class="kafka" cx="330" cy="56" r="22"/><use class="ic" href="#i-desk" x="315" y="41" width="30" height="30"/>
<text class="chip" x="330" y="92">대표 C</text>
<path class="line" d="M330,104 L330,138" marker-end="url(#c9)"/>
<text class="chip" x="356" y="121">복제</text>
<circle class="new" cx="330" cy="160" r="18"/><use class="ic" href="#i-desk" x="318" y="148" width="24" height="24"/>
<text class="chip" x="330" y="192">C의 복사</text>
<rect class="line" x="4" y="214" width="392" height="384" rx="12"/><text class="label center" x="200" y="236">대표 B가 멈춘 뒤</text>
<circle class="bad blink" cx="60" cy="266" r="16"/><use class="ic" href="#i-outage" x="49" y="255" width="22" height="22"/>
<text class="alert" x="200" y="262">① 대표 B가 멈춰요</text>
<text class="chip" x="200" y="286">② A와 C가 B의 고장을 확인해요</text>
<circle class="kafka" cx="50" cy="328" r="22"/><use class="ic" href="#i-desk" x="35" y="313" width="30" height="30"/>
<text class="chip" x="50" y="364">대표 A</text>
<circle class="new" cx="200" cy="328" r="22"/><use class="ic" href="#i-desk" x="185" y="313" width="30" height="30"/>
<text class="chip" x="200" y="364">B의 복사</text>
<circle class="kafka" cx="350" cy="328" r="22"/><use class="ic" href="#i-desk" x="335" y="313" width="30" height="30"/>
<text class="chip" x="350" y="364">대표 C</text>
<path class="line dash" d="M50,378 L50,482"/>
<path class="line dash" d="M200,376 L200,482"/>
<path class="line dash" d="M350,378 L350,482"/>
<text class="chip" x="125" y="382">③ B의 복사:</text>
<text class="chip" x="125" y="400">새 대표 해도 돼?</text>
<path class="line" d="M200,412 L56,412" marker-end="url(#c9)"/>
<path class="line" d="M200,412 L344,412" marker-end="url(#c9)"/>
<text class="chip" x="275" y="440">④ A와 C:</text>
<text class="chip" x="275" y="458">그래, 허락해</text>
<path class="line" d="M54,474 L200,474" marker-end="url(#c9)"/>
<path class="line" d="M346,474 L200,474" marker-end="url(#c9)"/>
<circle class="kafka" cx="200" cy="508" r="26"/><use class="ic" href="#i-desk" x="183" y="491" width="34" height="34"/>
<text class="chip" x="200" y="550">⑤ B의 복사 책상이 새 대표가 돼요</text>
<text class="chip" x="200" y="574">B의 서랍도 이어서 맡아요</text>
</svg>
<ol class="steps">
<li>클러스터는 지킴이(Sentinel) 없이 바꿔요</li>
<li>새 대표는 대표 과반의 허락이 필요해요</li>
</ol>
<p class="more">복사가 늦어 값을 잃을 수 있는 틈은 <a href="{{ '/2026/11/29/redis-replication/' | relative_url }}">4편</a>에서 봐요 · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/#replica-election-and-promotion">Redis Cluster 명세: 새 대표 뽑기</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>서랍을 맡을 책상이 없으면 다 멈춰요</h3>
<svg class="dg" viewBox="0 0 400 322" role="img" aria-label="대표 B와 B의 복사 책상이 둘 다 멈춰 5501번부터 11000번 서랍을 맡을 책상이 없는 그림. 기본 설정에서는 학생(앱)이 정상인 대표 A와 C에게 보낸 요청에도 오류가 돌아와요. 서랍 범위는 설명용 예시다">
<defs><marker id="c10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="box" cx="200" cy="44" r="26"/><use class="ic" href="#i-user" x="183" y="27" width="34" height="34"/>
<text class="chip" x="262" y="44">학생(앱)</text>
<path class="line" d="M172,58 L90,128" marker-end="url(#c10)"/>
<path class="line" d="M228,58 L310,128" marker-end="url(#c10)"/>
<text class="chip" x="78" y="80">A 담당 요청</text>
<text class="chip" x="322" y="80">C 담당 요청</text>
<circle class="box" cx="70" cy="164" r="32"/><use class="ic" href="#i-desk" x="50" y="144" width="40" height="40"/>
<text class="chip" x="70" y="214">대표 A</text>
<text class="chip" x="70" y="236">오류 응답</text>
<circle class="box" cx="330" cy="164" r="32"/><use class="ic" href="#i-desk" x="310" y="144" width="40" height="40"/>
<text class="chip" x="330" y="214">대표 C</text>
<text class="chip" x="330" y="236">오류 응답</text>
<circle class="bad blink" cx="200" cy="128" r="24"/><use class="ic" href="#i-outage" x="184" y="112" width="32" height="32"/>
<text class="chip" x="200" y="164">대표 B 멈춤</text>
<circle class="bad" cx="200" cy="206" r="24"/><use class="ic" href="#i-outage" x="184" y="190" width="32" height="32"/>
<text class="chip" x="200" y="242">B의 복사 멈춤</text>
<text class="alert" x="200" y="280">5501~11000번 서랍을 맡을 곳이 없어요</text>
<text class="small" x="200" y="308">서랍 범위는 예시예요</text>
</svg>
<ol class="steps">
<li>기본 설정에서는 A와 C도 오류로 답해요</li>
<li>B의 복사 책상이 살았으면 이어받을 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/#redis-cluster-configuration-parameters">Redis 공식 문서: Cluster 설정</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. A와 C의 서랍은 멀쩡한데 왜 전부 멈추나요?</summary>
<p>A. 기본 설정(cluster-require-full-coverage yes)은 담당이 없는 서랍이 생기면 클러스터 전체를 장애로 봐요. 이 설정을 no로 바꾸면 담당이 남은 서랍의 요청은 계속 처리할 수 있어요. 담당이 없는 서랍의 값은 여전히 쓸 수 없어요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 나눠 담기 전에 확인해요</h2>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="왼쪽 카드는 클러스터를 쓰는 경우예요. 값이 서버 한 대의 메모리에 다 안 담기거나 쓰기가 대표 한 대에 벅찰 때예요. 오른쪽 카드는 안 써도 되는 경우예요. 값과 쓰기를 한 대가 넉넉히 감당하거나 고장 대비만 필요할 때예요">
<rect class="line" x="6" y="4" width="190" height="222" rx="12"/><text class="label center" x="101" y="26">이럴 때 써요</text>
<rect class="line" x="204" y="4" width="190" height="222" rx="12"/><text class="label center" x="299" y="26">이럴 땐 안 써요</text>
<circle class="kafka" cx="101" cy="60" r="20"/><use class="ic" href="#i-stack" x="87" y="46" width="28" height="28"/>
<text class="chip" x="101" y="96">값이 한 대에</text>
<text class="chip" x="101" y="114">다 안 담겨요</text>
<circle class="kafka" cx="101" cy="158" r="20"/><use class="ic" href="#i-user" x="87" y="144" width="28" height="28"/>
<text class="chip" x="101" y="194">쓰기가 대표</text>
<text class="chip" x="101" y="212">한 대에 벅차요</text>
<circle class="box" cx="299" cy="60" r="20"/><use class="ic" href="#i-desk" x="285" y="46" width="28" height="28"/>
<text class="chip" x="299" y="96">한 대로</text>
<text class="chip" x="299" y="114">넉넉해요</text>
<circle class="box" cx="299" cy="158" r="20"/><use class="ic" href="#i-eye" x="285" y="144" width="28" height="28"/>
<text class="chip" x="299" y="194">고장 대비만</text>
<text class="chip" x="299" y="212">필요해요</text>
</svg>
<ol class="steps">
<li>공식 문서는 대표를 3대 이상 두라고 해요</li>
<li>여러 키 명령은 서랍도 맞춰야 해요</li>
</ol>
<p class="more">복제와 Sentinel은 <a href="{{ '/2026/11/29/redis-replication/' | relative_url }}">4편</a>에서 봐요 · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/">Redis 공식 문서: Cluster로 확장</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>인기 있는 키 하나는 나눠지지 않아요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="학생(앱) 여럿이 모두 키 book:2를 찾아서 그 키의 서랍을 맡은 대표 C에게만 요청이 몰리고 대표 A와 B는 한가한 그림">
<defs><marker id="c12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="box" cx="32" cy="50" r="22"/><use class="ic" href="#i-user" x="17" y="35" width="30" height="30"/>
<text class="chip" x="32" y="84">앱</text>
<path class="line" d="M58,50 L168,106" marker-end="url(#c12)"/>
<circle class="box" cx="32" cy="120" r="22"/><use class="ic" href="#i-user" x="17" y="105" width="30" height="30"/>
<text class="chip" x="32" y="154">앱</text>
<path class="line" d="M58,120 L168,120" marker-end="url(#c12)"/>
<circle class="box" cx="32" cy="190" r="22"/><use class="ic" href="#i-user" x="17" y="175" width="30" height="30"/>
<text class="chip" x="32" y="224">앱</text>
<path class="line" d="M58,190 L168,134" marker-end="url(#c12)"/>
<text class="chip" x="108" y="52">book:2</text>
<text class="chip" x="104" y="103">book:2</text>
<text class="chip" x="108" y="190">book:2</text>
<circle class="box" cx="210" cy="40" r="22"/><use class="ic" href="#i-desk" x="195" y="25" width="30" height="30"/>
<text class="chip" x="320" y="40">대표 A는 한가해요</text>
<circle class="box" cx="210" cy="200" r="22"/><use class="ic" href="#i-desk" x="195" y="185" width="30" height="30"/>
<text class="chip" x="320" y="200">대표 B는 한가해요</text>
<circle class="bad blink" cx="210" cy="120" r="36"/><use class="ic" href="#i-desk" x="187" y="97" width="46" height="46"/>
<text class="big" x="300" y="106">대표 C</text>
<text class="alert" x="318" y="134">요청이 몰려요</text>
</svg>
<ol class="steps">
<li>키 하나는 서랍 하나에만 들어가요</li>
<li>책상을 늘려도 이 키의 쓰기는 안 나뉘어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/#key-distribution-model">Redis Cluster 명세: 한 서랍은 한 대표가 맡아요</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 인기 키는 어떻게 하나요?</summary>
<p>A. 읽기만 몰리고 조금 옛값이어도 괜찮으면 복사 책상에서도 읽게 할 수 있어요. 클러스터에서는 앱의 연결이 READONLY 명령을 먼저 보내야 해요. 이 방법으로 쓰기는 나뉘지 않아요.</p>
</details>
</aside>
</div>
</div>

</div>
