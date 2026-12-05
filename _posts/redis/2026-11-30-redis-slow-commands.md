---
layout: post
title: "느린 명령 하나에 왜 다 같이 기다릴까? 공용 책상으로 보는 Redis 큰 키와 SCAN"
description: "Redis에서 느린 명령 하나 때문에 다른 요청까지 늦어지는 이유, 명령 실행과 I/O 스레드의 차이, 큰 키, KEYS와 SCAN의 차이, SLOWLOG로 느린 명령을 찾는 법, DEL과 UNLINK를 그림으로 설명합니다."
date: 2026-11-30 23:30:00 +0900
series: redis
episode: 8
summary: "공용 책상(Redis)은 명령을 하나씩 실행해요. 한 앱이 아주 큰 일을 시키면 그 일이 끝날 때까지 다른 앱의 짧은 명령도 차례를 기다려요."
youtube: JLy_OMdk9S0
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-desk=lamp-desk, i-trash=trash-2 -->
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-desk" viewBox="0 0 24 24"><path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/><path d="m14.207 4.793-3.414 3.414"/><path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/></symbol>
<symbol id="i-cpu" viewBox="0 0 24 24"><path d="M12 20v2"/><path d="M12 2v2"/><path d="M17 20v2"/><path d="M17 2v2"/><path d="M2 12h2"/><path d="M2 17h2"/><path d="M2 7h2"/><path d="M20 12h2"/><path d="M20 17h2"/><path d="M20 7h2"/><path d="M7 20v2"/><path d="M7 2v2"/><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1"/></symbol>
<symbol id="i-trash" viewBox="0 0 24 24"><path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 짧은 요청도 같이 늦어져요</h2>

<section class="slide">
<h3>큰 값을 읽는 동안 짧은 요청도 기다려요</h3>
<svg class="dg" viewBox="0 0 400 556" role="img" aria-label="앱 A와 앱 B가 칸이 100만 개인 카드(해시)를 보관한 공용 책상(Redis)을 함께 쓰는 순서 그림. 1 앱 A가 Redis에 카드 전부를 읽는 HGETALL을 보낸다. 2 Redis가 앱 A의 명령을 오래 실행한다. 3 실행이 끝나기 전에 앱 B가 메모 하나를 읽는 GET을 보낸다. 4 Redis가 앱 A에게 답한다. 5 그다음에 Redis가 앱 B의 GET을 실행한다. 6 Redis가 앱 B에게 답한다. 개수는 설명용 예시다">
<defs><marker id="sl1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="548" rx="12"/>
<path class="line dash" d="M48,128 L48,538"/>
<path class="line dash" d="M200,128 L200,538"/>
<path class="line dash" d="M352,128 L352,538"/>
<circle class="box" cx="48" cy="40" r="22"/><use class="ic" href="#i-user" x="33" y="25" width="30" height="30"/>
<circle class="kafka" cx="200" cy="40" r="22"/><use class="ic" href="#i-desk" x="185" y="25" width="30" height="30"/>
<circle class="box" cx="352" cy="40" r="22"/><use class="ic" href="#i-user" x="337" y="25" width="30" height="30"/>
<text class="big" x="48" y="80">앱 A</text><text class="big" x="200" y="80">공용 책상</text><text class="big" x="352" y="80">앱 B</text>
<text class="small" x="200" y="98">(Redis)</text>
<text class="chip" x="200" y="118">칸 100만 개 카드(해시) (예시)</text>
<text class="chip" x="124" y="146">① 앱 A가 Redis에</text><text class="chip" x="124" y="164">카드 전부를 요청해요</text>
<path class="line" d="M52,180 L196,180" marker-end="url(#sl1)"/>
<text class="small" x="124" y="198">HGETALL: 전부 읽기</text>
<rect class="bad blink" x="188" y="186" width="24" height="204" rx="6"/>
<text class="chip" x="118" y="240">② Redis가</text><text class="chip" x="118" y="258">A의 명령을</text><text class="chip" x="118" y="276">오래 실행해요</text>
<text class="chip" x="278" y="258">③ A의 명령을</text><text class="chip" x="278" y="276">실행하는 도중에</text><text class="chip" x="278" y="294">B가 GET을 보내요</text>
<path class="line" d="M348,312 L216,312" marker-end="url(#sl1)"/>
<text class="small" x="278" y="330">GET: 하나 읽기</text>
<text class="chip" x="114" y="360">④ Redis가</text><text class="chip" x="114" y="378">A에게 답해요</text>
<path class="line" d="M196,398 L52,398" marker-end="url(#sl1)"/>
<rect class="box" x="96" y="412" width="208" height="46" rx="6"/>
<text class="chip" x="200" y="427">⑤ 그다음에 Redis가</text><text class="chip" x="200" y="445">B의 GET을 실행해요</text>
<text class="chip" x="276" y="482">⑥ Redis가</text><text class="chip" x="276" y="500">앱 B에게 답해요</text>
<path class="line" d="M204,516 L348,516" marker-end="url(#sl1)"/>
</svg>
<ol class="steps">
<li>GET은 원래 아주 짧게 끝나는 명령이에요</li>
<li>그동안 앱 B를 쓰는 사람도 기다려요</li>
</ol>
<p class="more">긴 리스트에서 같은 일이 생기는 모습은 <a href="{{ '/2026/11/16/data-types/' | relative_url }}">2편 자료형</a> · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/latency/#latency-generated-by-slow-commands">Redis 공식 문서: 느린 명령과 지연 시간</a> · <a href="https://redis.io/docs/latest/commands/hgetall/">HGETALL</a></p>
</section>

<section class="slide">
<h3>꺼낼 칸이 많을수록 책상의 일이 커져요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="좌우 비교 그림. 같은 카드(해시)에 칸(필드)이 100만 개 있다. 왼쪽 HGET은 여러 칸 가운데 한 칸만 꺼내고 오른쪽 HGETALL은 모든 칸을 꺼낸다. 칸 수는 설명용 예시다">
<rect class="line" x="6" y="6" width="190" height="258" rx="12"/>
<text class="label center" x="101" y="32">칸(필드) 하나 읽기</text>
<text class="chip" x="101" y="62">카드(해시)</text>
<rect class="box" x="24" y="82" width="34" height="22" rx="4"/><rect class="box" x="64" y="82" width="34" height="22" rx="4"/><rect class="box" x="104" y="82" width="34" height="22" rx="4"/><rect class="box" x="144" y="82" width="34" height="22" rx="4"/><rect class="box" x="24" y="110" width="34" height="22" rx="4"/><rect class="kafka" x="64" y="110" width="34" height="22" rx="4"/><rect class="box" x="104" y="110" width="34" height="22" rx="4"/><rect class="box" x="144" y="110" width="34" height="22" rx="4"/><rect class="box" x="24" y="138" width="34" height="22" rx="4"/><rect class="box" x="64" y="138" width="34" height="22" rx="4"/><rect class="box" x="104" y="138" width="34" height="22" rx="4"/><rect class="box" x="144" y="138" width="34" height="22" rx="4"/>
<text class="chip" x="101" y="176">⋮</text>
<text class="big" x="101" y="206">1칸 꺼냄</text>
<text class="small mono" x="101" y="230">HGET</text>
<text class="small" x="101" y="252">100만 칸 중 (예시)</text>
<rect class="line" x="204" y="6" width="190" height="258" rx="12"/>
<text class="label center" x="299" y="32">칸 전부 읽기</text>
<text class="chip" x="299" y="62">카드(해시)</text>
<rect class="bad" x="222" y="82" width="34" height="22" rx="4"/><rect class="bad" x="262" y="82" width="34" height="22" rx="4"/><rect class="bad" x="302" y="82" width="34" height="22" rx="4"/><rect class="bad" x="342" y="82" width="34" height="22" rx="4"/><rect class="bad" x="222" y="110" width="34" height="22" rx="4"/><rect class="bad" x="262" y="110" width="34" height="22" rx="4"/><rect class="bad" x="302" y="110" width="34" height="22" rx="4"/><rect class="bad" x="342" y="110" width="34" height="22" rx="4"/><rect class="bad" x="222" y="138" width="34" height="22" rx="4"/><rect class="bad" x="262" y="138" width="34" height="22" rx="4"/><rect class="bad" x="302" y="138" width="34" height="22" rx="4"/><rect class="bad" x="342" y="138" width="34" height="22" rx="4"/>
<text class="chip" x="299" y="176">⋮</text>
<text class="big" x="299" y="206">모두 꺼냄</text>
<text class="small mono" x="299" y="230">HGETALL</text>
<text class="small" x="299" y="252">100만 칸 전부 (예시)</text>
</svg>
<ol class="steps">
<li>HGETALL의 일은 카드의 칸 수만큼 늘어요</li>
<li>HGET은 앱이 고른 칸 하나만 읽어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/hgetall/">HGETALL</a> · <a href="https://redis.io/docs/latest/commands/hget/">HGET</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">실행: 명령은 한 번에 하나씩 해요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>책상은 명령을 한 줄로 하나씩 실행해요</h3>
<svg class="dg" viewBox="0 0 400 418" role="img" aria-label="앱 A는 HGETALL, 앱 B는 GET, 앱 C는 INCR 명령을 공용 책상(Redis)에 보낸다. 책상 안에서 명령 실행을 맡은 중심 스레드인 주 스레드가 A의 명령, B의 명령, C의 명령을 하나씩 차례로 실행한다. 스레드는 프로그램 안에서 일하는 흐름이다. 순서는 설명용 예시다">
<defs><marker id="sl3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="410" rx="12"/>
<rect class="line" x="14" y="160" width="372" height="244" rx="12"/>
<circle class="box" cx="70" cy="42" r="24"/><use class="ic" href="#i-user" x="54" y="26" width="32" height="32"/>
<circle class="box" cx="200" cy="42" r="24"/><use class="ic" href="#i-user" x="184" y="26" width="32" height="32"/>
<circle class="box" cx="330" cy="42" r="24"/><use class="ic" href="#i-user" x="314" y="26" width="32" height="32"/>
<text class="chip" x="70" y="84">앱 A</text><text class="chip" x="200" y="84">앱 B</text><text class="chip" x="330" y="84">앱 C</text>
<path class="line" d="M70,96 L172,196" marker-end="url(#sl3)"/>
<path class="line" d="M200,96 L200,182" marker-end="url(#sl3)"/>
<path class="line" d="M330,96 L228,196" marker-end="url(#sl3)"/>
<text class="chip" x="56" y="128">A의</text><text class="chip" x="56" y="146">HGETALL</text><text class="chip" x="238" y="134">B의 GET</text><text class="chip" x="344" y="134">C의 INCR</text>
<circle class="kafka" cx="200" cy="214" r="28"/><use class="ic" href="#i-cpu" x="181" y="195" width="38" height="38"/>
<text class="big" x="200" y="262">주 스레드</text>
<text class="small" x="200" y="282">명령 실행을 맡은 중심 스레드</text>
<text class="small" x="200" y="302">스레드: 프로그램 안에서 일하는 흐름</text>
<rect class="kafka" x="28" y="320" width="96" height="36" rx="8"/>
<text class="chip" x="76" y="338">① A 실행</text>
<path class="line" d="M128,338 L148,338" marker-end="url(#sl3)"/>
<rect class="box" x="152" y="320" width="96" height="36" rx="8"/>
<text class="chip" x="200" y="338">② B 실행</text>
<path class="line" d="M252,338 L272,338" marker-end="url(#sl3)"/>
<rect class="box" x="276" y="320" width="96" height="36" rx="8"/>
<text class="chip" x="324" y="338">③ C 실행</text>
<text class="label center" x="200" y="384">공용 책상(Redis)</text>
</svg>
<ol class="steps">
<li>앞 명령이 길면 뒤의 앱은 그만큼 기다려요</li>
</ol>
<p class="more">한 명령 중간에 다른 명령이 못 끼는 이야기는 <a href="{{ '/2026/11/16/data-types/' | relative_url }}">2편 자료형</a> · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/latency/#single-threaded-nature-of-redis">Redis의 스레드 구조</a> · <a href="https://redis.io/docs/latest/develop/ai/search-and-query/administration/configuration/">Search 설정(search-workers)</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 모든 명령이 늘 한 줄로 실행되나요?</summary>
<p>A. 이 글의 GET, HGETALL 같은 데이터 명령은 한 줄로 실행돼요. 다만 검색 기능(Redis Search)은 search-workers 설정(기본 0)을 올리면 검색 일을 다른 스레드에 맡겨요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>I/O 스레드는 요청 읽기와 답 보내기를 도와요</h3>
<svg class="dg" viewBox="0 0 400 440" role="img" aria-label="개념 그림. I/O 스레드를 켜지 않은 지금은 공용 책상(Redis)의 주 스레드가 세 가지를 모두 한다. 1 앱이 보낸 요청 읽기, 이것은 I/O다. 2 명령 실행, 이것은 I/O가 아니다. 3 앱에 답 보내기, 이것은 I/O다. I/O는 네트워크로 주고받는 일이다. I/O 스레드를 켜면 1번과 3번을 나눠 맡는 스레드가 더 생긴다">
<defs><marker id="sl4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="432" rx="12"/>
<rect class="line" x="100" y="16" width="288" height="300" rx="12"/>
<text class="label center" x="244" y="40">I/O 스레드를 켜지 않은 지금</text>
<text class="chip" x="244" y="62">Redis의 주 스레드가 셋 다 해요</text>
<rect class="new" x="150" y="80" width="226" height="54" rx="8"/>
<text class="chip" x="263" y="97">① 요청 읽기</text><text class="big" x="263" y="119">I/O</text>
<rect class="kafka" x="150" y="164" width="226" height="54" rx="8"/>
<text class="chip" x="263" y="181">② 명령 실행</text><text class="big" x="263" y="203">I/O 아님</text>
<rect class="new" x="150" y="248" width="226" height="54" rx="8"/>
<text class="chip" x="263" y="265">③ 답 보내기</text><text class="big" x="263" y="287">I/O</text>
<path class="line" d="M263,138 L263,160" marker-end="url(#sl4)"/>
<path class="line" d="M263,222 L263,244" marker-end="url(#sl4)"/>
<circle class="box" cx="46" cy="190" r="26"/><use class="ic" href="#i-user" x="29" y="173" width="34" height="34"/>
<text class="big" x="46" y="238">앱</text>
<path class="line" d="M58,162 L146,108" marker-end="url(#sl4)"/>
<text class="chip" x="68" y="124">요청</text>
<path class="line" d="M146,274 L60,218" marker-end="url(#sl4)"/>
<text class="chip" x="74" y="264">답</text>
<rect class="line dash" x="20" y="330" width="360" height="94" rx="10"/>
<text class="big" x="200" y="354">I/O: 네트워크로 주고받는 일</text>
<text class="chip" x="200" y="380">I/O 스레드를 켜면 ①과 ③을</text><text class="chip" x="200" y="402">나눠 맡는 스레드가 더 생겨요</text>
</svg>
<ol class="steps">
<li>셋 중 답을 내보내는 일은 특히 느린 편이에요</li>
</ol>
<p class="more">참고: <a href="https://github.com/redis/redis/blob/8.0/redis.conf">Redis 8.0 redis.conf</a> · <a href="https://redis.io/blog/redis-8-0-m03-is-out-even-more-performance-new-features/">Redis 블로그: 8.0의 I/O 스레드(출시 전 단계 소개)</a></p>
</section>

<section class="slide">
<h3>I/O 스레드를 켜도 명령 실행은 한 줄이에요</h3>
<svg class="dg" viewBox="0 0 400 386" role="img" aria-label="운영자가 I/O 스레드를 켠 Redis 8.0 그림. 1 I/O 스레드 (가)는 앱 A의 요청을, I/O 스레드 (나)는 앱 B의 요청을 읽어 주 스레드에 명령을 넘긴다. 2 주 스레드 하나가 A의 명령을 먼저, B의 명령을 다음에 실행하고 답을 만든다. 3 각 I/O 스레드가 만든 답을 받아 앱에 보낸다. 앱과 스레드의 짝과 실행 순서는 설명용 예시다">
<defs><marker id="sl5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="378" rx="12"/>
<text class="label center" x="200" y="28">운영자가 I/O 스레드를 켠 Redis 8.0</text>
<text class="chip" x="200" y="56">① I/O 스레드가 앱의 요청을 읽어요</text>
<text class="chip" x="200" y="78">② 주 스레드가 명령을 하나씩 실행해요</text>
<text class="chip" x="200" y="100">③ I/O 스레드가 앱에 답을 보내요</text>
<circle class="box" cx="40" cy="180" r="22"/><use class="ic" href="#i-user" x="25" y="165" width="30" height="30"/>
<text class="chip" x="40" y="218">앱 A</text>
<path class="line" d="M66,170 L138,170" marker-end="url(#sl5)"/>
<text class="chip" x="102" y="155">① 요청</text>
<path class="line" d="M138,192 L66,192" marker-end="url(#sl5)"/>
<text class="chip" x="102" y="209">③ 답</text>
<rect class="new" x="144" y="154" width="104" height="54" rx="8"/>
<text class="chip" x="196" y="172">I/O 스레드</text><text class="chip" x="196" y="192">(가)</text>
<circle class="box" cx="40" cy="300" r="22"/><use class="ic" href="#i-user" x="25" y="285" width="30" height="30"/>
<text class="chip" x="40" y="338">앱 B</text>
<path class="line" d="M66,290 L138,290" marker-end="url(#sl5)"/>
<text class="chip" x="102" y="275">① 요청</text>
<path class="line" d="M138,312 L66,312" marker-end="url(#sl5)"/>
<text class="chip" x="102" y="329">③ 답</text>
<rect class="new" x="144" y="274" width="104" height="54" rx="8"/>
<text class="chip" x="196" y="292">I/O 스레드</text><text class="chip" x="196" y="312">(나)</text>
<path class="line" d="M252,166 L316,184" marker-end="url(#sl5)"/>
<text class="chip" x="284" y="154">명령</text>
<path class="line" d="M316,206 L252,192" marker-end="url(#sl5)"/>
<text class="chip" x="280" y="217">답</text>
<path class="line" d="M252,314 L316,296" marker-end="url(#sl5)"/>
<text class="chip" x="284" y="328">명령</text>
<path class="line" d="M316,274 L252,288" marker-end="url(#sl5)"/>
<text class="chip" x="280" y="263">답</text>
<rect class="kafka" x="320" y="148" width="68" height="184" rx="10"/>
<circle class="box" cx="354" cy="180" r="20"/><use class="ic" href="#i-cpu" x="340" y="166" width="28" height="28"/>
<text class="chip" x="354" y="218">주</text><text class="chip" x="354" y="236">스레드</text>
<text class="chip" x="354" y="268">② 실행</text>
<text class="chip" x="354" y="292">A 먼저</text><text class="chip" x="354" y="310">B 다음</text>
<text class="small" x="200" y="364">앱과 스레드의 짝, 실행 순서는 예시예요</text>
</svg>
<ol class="steps">
<li>설정 io-threads의 기본 1은 주 스레드만 써요</li>
<li>설정 파일은 느리고 CPU(계산 부품)도 바쁠 때 켜라고 해요</li>
<li>긴 명령 하나의 실행은 나눠지지 않아요</li>
</ol>
<p class="more">참고: <a href="https://github.com/redis/redis/blob/8.0/redis.conf">Redis 8.0 redis.conf</a> · <a href="https://redis.io/blog/redis-8-0-m03-is-out-even-more-performance-new-features/">Redis 블로그: 8.0의 I/O 스레드(출시 전 단계 소개)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">SCAN: 이름표는 나눠서 훑어요</h2>

<section class="slide">
<h3>SCAN 사이사이에 다른 명령이 낄 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 390" role="img" aria-label="위아래 시간 비교 그림. 앱 A가 이름표를 찾는 도중에 앱 B의 GET이 도착한다. 위의 KEYS는 이름표를 한 번에 찾는 명령이라 모든 이름표를 훑은 뒤에야 B의 GET이 실행된다. 아래의 SCAN은 이름표를 나눠 찾는 명령이다. 세 번에 나눠 보내 첫 SCAN 뒤에 B의 GET이 실행되고 남은 SCAN이 이어진다. 위의 A 막대 길이와 아래 A 막대 세 개를 합친 길이는 같다. 길이와 횟수는 설명용 예시다">
<defs><marker id="sl6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="176" rx="12"/>
<text class="label center" x="200" y="28">A가 KEYS로 이름표를 찾아요</text>
<text class="small" x="200" y="50">KEYS: 이름표를 한 번에 찾는 명령</text>
<text class="chip" x="108" y="78">↓ 앱 B의 GET 도착</text>
<rect class="bad" x="20" y="94" width="264" height="40" rx="6"/>
<text class="chip" x="152" y="114">A: 모든 이름표를 훑어요</text>
<rect class="box" x="292" y="94" width="84" height="40" rx="6"/>
<text class="chip" x="334" y="114">B 실행</text>
<path class="line" d="M20,158 L336,158" marker-end="url(#sl6)"/>
<text class="small" x="362" y="158">시간</text>
<rect class="line" x="4" y="190" width="392" height="196" rx="12"/>
<text class="label center" x="200" y="214">A가 SCAN으로 이름표를 찾아요</text>
<text class="small" x="200" y="236">SCAN: 이름표를 나눠 찾는 명령</text>
<text class="chip" x="108" y="264">↓ 앱 B의 GET 도착</text>
<rect class="kafka" x="20" y="280" width="88" height="40" rx="6"/>
<text class="chip" x="64" y="300">A: SCAN</text>
<rect class="box" x="116" y="280" width="84" height="40" rx="6"/>
<text class="chip" x="158" y="300">B 실행</text>
<rect class="kafka" x="208" y="280" width="88" height="40" rx="6"/>
<text class="chip" x="252" y="300">A: SCAN</text>
<rect class="kafka" x="300" y="280" width="88" height="40" rx="6"/>
<text class="chip" x="344" y="300">A: SCAN</text>
<path class="line" d="M20,340 L336,340" marker-end="url(#sl6)"/>
<text class="small" x="362" y="340">시간</text>
<text class="chip" x="200" y="366">A의 막대를 합친 길이는 위와 같아요</text>
</svg>
<ol class="steps">
<li>앱의 평소 코드는 KEYS 대신 SCAN을 써요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/keys/">KEYS</a> · <a href="https://redis.io/docs/latest/commands/scan/">SCAN</a></p>
</section>

<section class="slide">
<h3>SCAN은 커서 0이 돌아올 때까지 보내요</h3>
<svg class="dg" viewBox="0 0 400 420" role="img" aria-label="앱과 공용 책상(Redis)의 순서 그림. 커서는 다음에 이어 찾을 때 넣는 번호다. 1 앱이 시작 커서 0을 넣어 SCAN 0을 보낸다. 2 Redis가 다음 커서 1과 이름표 몇 개를 답한다. 3 앱이 받은 커서를 넣어 SCAN 1을 보낸다. 4 Redis가 훑기가 끝났다는 커서 0과 남은 이름표를 답한다. 커서 1은 설명용 예시다">
<defs><marker id="sl7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="412" rx="12"/>
<path class="line dash" d="M70,96 L70,396"/>
<path class="line dash" d="M330,96 L330,396"/>
<circle class="box" cx="70" cy="42" r="24"/><use class="ic" href="#i-user" x="54" y="26" width="32" height="32"/>
<circle class="kafka" cx="330" cy="42" r="24"/><use class="ic" href="#i-desk" x="314" y="26" width="32" height="32"/>
<text class="big" x="70" y="84">앱</text><text class="big" x="330" y="84">Redis</text>
<text class="small" x="200" y="112">커서: 다음에 이어 찾을 때 넣는 번호</text>
<text class="chip" x="200" y="140">① 앱이 시작 커서 0을 보내요</text>
<path class="line" d="M74,158 L326,158" marker-end="url(#sl7)"/>
<text class="small mono" x="200" y="176">SCAN 0</text>
<text class="chip" x="200" y="202">② Redis가 다음 커서 1 (예시)</text><text class="chip" x="200" y="220">그리고 이름표들을 답해요</text>
<path class="line" d="M326,236 L74,236" marker-end="url(#sl7)"/>
<text class="chip" x="200" y="270">③ 앱이 받은 1을 보내요</text>
<path class="line" d="M74,288 L326,288" marker-end="url(#sl7)"/>
<text class="small mono" x="200" y="306">SCAN 1</text>
<text class="chip" x="200" y="334">④ Redis가 끝 표시인 커서 0과</text><text class="chip" x="200" y="352">남은 이름표들을 답해요</text>
<path class="line" d="M326,368 L74,368" marker-end="url(#sl7)"/>
</svg>
<ol class="steps">
<li>앱은 받은 커서를 고치지 않고 그대로 넣어요</li>
<li>빈 목록을 받아도 앱은 커서 0까지 이어 보내요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/scan/">Redis 공식 문서: SCAN</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>SCAN은 같은 이름표를 또 줄 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 620" role="img" aria-label="시간 순서 그림. 서랍은 Redis가 이름표를 나눠 담는 곳인 내부 표의 자리이고, 커서는 이 예시에서 다음에 열 서랍 번호다. 처음에 서랍 0에는 book:1과 book:2, 서랍 1에는 book:3이 있다. 1 앱이 SCAN 0을 보내면 Redis가 서랍 0을 열고, 앱은 book:1, book:2와 커서 1을 받는다. 2 다음 SCAN 전에 서랍 수가 줄어 서랍 1이 없어지고 book:3이 서랍 0으로 옮겨진다. 3 앱이 SCAN 1을 보내면 Redis는 아직 안 준 book:3이 옮겨진 서랍 0을 다시 연다. 앱은 book:1, book:2, book:3과 끝 표시인 커서 0을 받는다. book:1과 book:2는 두 번 받는다. 서랍 배치와 커서는 설명용 예시다">
<defs><marker id="sl14" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="612" rx="12"/>
<text class="small" x="200" y="22">서랍: Redis가 이름표를 나눠 담는 곳(내부 표)</text>
<text class="small" x="200" y="42">커서: 이 예시에서는 다음에 열 서랍 번호</text>
<rect class="line" x="14" y="56" width="372" height="180" rx="10"/>
<text class="label center" x="200" y="76">① 첫 번째: SCAN 0</text>
<text class="chip" x="121" y="102">서랍 0: 열어요</text>
<rect class="kafka" x="36" y="116" width="170" height="46" rx="8"/>
<rect class="bad" x="42" y="123" width="76" height="32" rx="8"/>
<text class="big" x="80" y="139">book:1</text>
<rect class="bad" x="124" y="123" width="76" height="32" rx="8"/>
<text class="big" x="162" y="139">book:2</text>
<text class="chip" x="306" y="102">서랍 1</text>
<rect class="kafka" x="262" y="116" width="88" height="46" rx="8"/>
<rect class="box" x="268" y="123" width="76" height="32" rx="8"/>
<text class="big" x="306" y="139">book:3</text>
<path class="line" d="M121,164 L121,184" marker-end="url(#sl14)"/>
<text class="chip" x="200" y="200">앱이 받은 답: book:1, book:2</text>
<text class="chip" x="200" y="220">커서 1 (다음은 서랍 1)</text>
<path class="line" d="M200,238 L200,254" marker-end="url(#sl14)"/>
<rect class="line" x="14" y="258" width="372" height="126" rx="10"/>
<text class="label center" x="200" y="278">② 다음 SCAN을 보내기 전</text>
<text class="chip" x="200" y="302">서랍이 줄어 book:3이 서랍 0으로 가요</text>
<text class="chip" x="200" y="322">서랍 0</text>
<rect class="kafka" x="72" y="332" width="256" height="46" rx="8"/>
<rect class="box" x="78" y="339" width="76" height="32" rx="8"/>
<text class="big" x="116" y="355">book:1</text>
<rect class="box" x="162" y="339" width="76" height="32" rx="8"/>
<text class="big" x="200" y="355">book:2</text>
<rect class="new" x="246" y="339" width="76" height="32" rx="8"/>
<text class="big" x="284" y="355">book:3</text>
<path class="line" d="M200,386 L200,402" marker-end="url(#sl14)"/>
<rect class="line" x="14" y="406" width="372" height="176" rx="10"/>
<text class="label center" x="200" y="426">③ 두 번째: SCAN 1</text>
<text class="chip" x="200" y="452">아직 안 준 book:3이 서랍 0에 있어요</text>
<text class="chip" x="200" y="472">그래서 서랍 0을 다시 열어요</text>
<text class="chip" x="200" y="504">앱이 받은 답</text>
<rect class="bad" x="78" y="518" width="76" height="32" rx="8"/>
<text class="big" x="116" y="534">book:1</text>
<rect class="bad" x="162" y="518" width="76" height="32" rx="8"/>
<text class="big" x="200" y="534">book:2</text>
<rect class="box" x="246" y="518" width="76" height="32" rx="8"/>
<text class="big" x="284" y="534">book:3</text>
<text class="chip" x="200" y="566">커서 0 (끝)</text>
<text class="chip" x="200" y="600">book:1과 book:2는 두 번 받아요 (예시)</text>
</svg>
<ol class="steps">
<li>빠뜨리지 않으려고 서랍째 다시 읽어요</li>
<li>Redis는 이미 준 이름표를 적어 두지 않아요</li>
<li>앱은 두 번 처리해도 괜찮게 짜요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/scan/#scan-guarantees">Redis 공식 문서: SCAN의 보장</a> · <a href="https://github.com/redis/redis/blob/8.0/src/dict.c">Redis 8.0 dict.c의 dictScan 설명</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. SCAN이 이름표를 빠뜨릴 수도 있나요?</summary>
<p>A. 커서 0이 돌아올 때까지 끝까지 보내면, 시작부터 끝까지 계속 있던 이름표는 적어도 한 번 받아요. 훑는 도중에 새로 생기거나 지워진 이름표는 받을 수도 있고 못 받을 수도 있어요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">찾기: 원인 명령과 큰 키를 찾아요</h2>

<section class="slide">
<h3>느린 명령 기록(SLOWLOG)은 실행만 재요</h3>
<svg class="dg" viewBox="0 0 400 396" role="img" aria-label="두 명령의 시간 비교 그림. ms는 1000분의 1초다. 앱 A의 HGETALL은 실행이 200ms라 느린 명령 기록(SLOWLOG)에 남는다. 기록이 재는 시간은 실행 구간뿐이고 답 보내는 시간은 넣지 않는다. 앱 B의 GET은 A가 실행되는 도중에 도착해 150ms를 기다렸지만 실행은 1ms 미만이라 남지 않는다. B를 늦춘 원인은 기록에 남은 앞의 A다. 시간은 설명용 예시다">
<rect class="line" x="4" y="4" width="392" height="188" rx="12"/>
<text class="label center" x="200" y="28">A의 HGETALL: 기록에 남아요</text>
<text class="chip" x="155" y="56">기록이 재는 시간</text>
<path class="line" d="M20,80 L20,70 L290,70 L290,80"/>
<rect class="bad" x="20" y="88" width="270" height="40" rx="6"/>
<text class="chip" x="155" y="108">실행 200ms (예시)</text>
<rect class="line dash" x="298" y="88" width="84" height="40" rx="6"/>
<text class="chip" x="340" y="108">답 전송</text>
<text class="chip" x="200" y="150">답 보내는 시간은 기록에 안 넣어요</text>
<text class="small" x="200" y="174">ms: 1000분의 1초</text>
<rect class="line" x="4" y="200" width="392" height="192" rx="12"/>
<text class="label center" x="200" y="224">B의 GET: 기록에 안 남아요</text>
<text class="chip" x="88" y="254">B 도착</text>
<path class="line" d="M88,266 L88,280"/>
<rect class="line dash" x="88" y="280" width="202" height="40" rx="6"/>
<text class="chip" x="189" y="300">A 때문에 대기 150ms</text>
<rect class="new" x="298" y="280" width="84" height="40" rx="6"/>
<text class="chip" x="340" y="300">실행</text>
<text class="chip" x="200" y="344">B의 실행은 1ms 미만이에요 (예시)</text>
<text class="alert" x="200" y="372">B를 늦춘 건 기록에 남은 앞의 A예요</text>
</svg>
<ol class="steps">
<li>운영자는 B보다 앞서 오래 실행한 명령을 찾아요</li>
<li>기본은 실행 10ms를 넘으면 남겨요 (slowlog-log-slower-than)</li>
<li>운영자가 redis-cli(명령 도구)에서 SLOWLOG GET을 쳐요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/slowlog-get/">SLOWLOG GET</a> · <a href="https://github.com/redis/redis/blob/8.0/redis.conf">Redis 8.0 redis.conf</a></p>
</section>

<section class="slide">
<h3>큰 키는 개수·길이와 메모리로 찾아요</h3>
<svg class="dg" viewBox="0 0 400 384" role="img" aria-label="좌우 비교 그림. 왼쪽은 많거나 긴 키다. 카드 이름표 안에 원소인 작은 칸이 아주 많고, 메모(문자열) 이름표 안의 글이 길다. 운영자는 redis-cli --bigkeys로 원소 수나 길이를 잰다. 오른쪽은 메모리 큰 키다. 이름표 안에 큰 덩어리가 있고 redis-cli --memkeys로 차지한 메모리를 잰다. 운영자는 명령을 치는 창인 터미널에서 실행하며 둘 다 SCAN으로 나눠 훑는다">
<rect class="line" x="6" y="6" width="190" height="296" rx="12"/>
<text class="label center" x="101" y="30">많거나 긴 키</text>
<rect class="line" x="16" y="46" width="170" height="118" rx="8"/>
<text class="chip" x="101" y="63">카드 이름표</text>
<rect class="box" x="34" y="78" width="20" height="14" rx="3"/><rect class="box" x="62" y="78" width="20" height="14" rx="3"/><rect class="box" x="90" y="78" width="20" height="14" rx="3"/><rect class="box" x="118" y="78" width="20" height="14" rx="3"/><rect class="box" x="146" y="78" width="20" height="14" rx="3"/><rect class="box" x="34" y="98" width="20" height="14" rx="3"/><rect class="box" x="62" y="98" width="20" height="14" rx="3"/><rect class="box" x="90" y="98" width="20" height="14" rx="3"/><rect class="box" x="118" y="98" width="20" height="14" rx="3"/><rect class="box" x="146" y="98" width="20" height="14" rx="3"/><rect class="box" x="34" y="118" width="20" height="14" rx="3"/><rect class="box" x="62" y="118" width="20" height="14" rx="3"/><rect class="box" x="90" y="118" width="20" height="14" rx="3"/><rect class="box" x="118" y="118" width="20" height="14" rx="3"/><rect class="box" x="146" y="118" width="20" height="14" rx="3"/>
<text class="small" x="101" y="150">원소: 안에 담긴 칸 하나</text>
<rect class="line" x="16" y="174" width="170" height="58" rx="8"/>
<text class="chip" x="101" y="192">메모(문자열) 이름표</text>
<rect class="box" x="28" y="207" width="146" height="14" rx="3"/>
<text class="chip" x="101" y="254">원소 수나 길이로 재요</text>
<text class="small mono" x="101" y="282">redis-cli --bigkeys</text>
<rect class="line" x="204" y="6" width="190" height="296" rx="12"/>
<text class="label center" x="299" y="30">메모리 큰 키</text>
<rect class="line" x="214" y="46" width="170" height="186" rx="8"/>
<text class="chip" x="299" y="63">이름표</text>
<rect class="bad" x="228" y="80" width="66" height="140" rx="6"/><rect class="bad" x="304" y="80" width="66" height="140" rx="6"/>
<text class="chip" x="299" y="254">차지한 메모리로 재요</text>
<text class="small mono" x="299" y="282">redis-cli --memkeys</text>
<rect class="box" x="6" y="312" width="388" height="66" rx="8"/>
<text class="chip" x="200" y="334">터미널(명령을 치는 창)에서 실행해요</text>
<text class="chip" x="200" y="358">둘 다 SCAN으로 나눠 훑어요</text>
</svg>
<ol class="steps">
<li>이름표에 담긴 값이 크거나 원소가 아주 많으면 큰 키예요</li>
<li>운영자는 느려질 때 두 명령으로 큰 키를 찾아요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/tools/cli/#scan-for-big-keys-and-memory-usage">redis-cli: 큰 키 찾기</a> · <a href="https://github.com/redis/redis/blob/8.0/src/redis-cli.c">Redis 8.0 redis-cli.c(문자열은 STRLEN)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">대처: 다른 앱의 기다림을 줄여요</h2>

<section class="slide">
<h3>UNLINK는 메모리 비우기를 뒤로 넘겨요</h3>
<svg class="dg" viewBox="0 0 400 948" role="img" aria-label="위아래 두 칸의 시간 순서 그림. 위 DEL 칸은 1 앱 A가 1번부터 10번을 지워 달라고 한다. 2 Redis가 A의 작업으로 1번부터 10번을 다 지운다. 3 그 작업 중에 앱 B가 12번을 달라고 한다. 4 Redis는 A의 작업 중이라 B에게 답하지 못한다. 5 A의 작업이 끝난 뒤에야 B에게 답한다. 아래 UNLINK 칸은 지우는 일을 뒤로 넘기는 명령이다. 1 A가 UNLINK로 1번부터 10번을 지워 달라고 한다. 2 Redis가 지운 것으로 처리해 A의 작업을 금방 끝낸다. 3 B가 12번을 달라고 한다. 4 Redis가 B에게 바로 답한다. 오래 걸리는 지우기는 다른 스레드가 뒤에서 한다. 번호는 쉽게 보인 예시이며 실제 차이는 지울 것이 아주 많을 때 난다">
<defs><marker id="sl15" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="446" rx="12"/>
<text class="label center" x="200" y="28">A가 DEL로 지워 달라고 해요</text>
<path class="line dash" d="M48,122 L48,436"/>
<path class="line dash" d="M200,122 L200,436"/>
<path class="line dash" d="M352,122 L352,436"/>
<circle class="box" cx="48" cy="68" r="22"/><use class="ic" href="#i-user" x="33" y="53" width="30" height="30"/>
<circle class="kafka" cx="200" cy="68" r="22"/><use class="ic" href="#i-cpu" x="185" y="53" width="30" height="30"/>
<circle class="box" cx="352" cy="68" r="22"/><use class="ic" href="#i-user" x="337" y="53" width="30" height="30"/>
<text class="big" x="48" y="108">앱 A</text><text class="big" x="200" y="108">Redis</text><text class="big" x="352" y="108">앱 B</text>
<text class="chip" x="124" y="142">① A: 1번부터 10번을</text><text class="chip" x="124" y="160">지워 달라고 해요</text>
<path class="line" d="M52,174 L196,174" marker-end="url(#sl15)"/>
<text class="small mono" x="124" y="192">DEL</text>
<rect class="bad" x="96" y="200" width="208" height="48" rx="8"/><text class="chip" x="200" y="215">② Redis가 A 작업 중</text><text class="chip" x="200" y="233">1~10번을 다 지워요</text>
<text class="chip" x="276" y="272">③ B: 12번을</text><text class="chip" x="276" y="290">달라고 해요</text>
<path class="line" d="M348,304 L204,304" marker-end="url(#sl15)"/>
<text class="small mono" x="276" y="322">GET</text>
<rect class="bad" x="96" y="330" width="208" height="48" rx="8"/><text class="chip" x="200" y="345">④ A 작업 중이라</text><text class="chip" x="200" y="363">B에게 답을 못 해요</text>
<text class="chip" x="276" y="400">⑤ A 작업이 끝난</text><text class="chip" x="276" y="418">뒤에야 답해요</text>
<path class="line" d="M204,432 L348,432" marker-end="url(#sl15)"/>
<rect class="line" x="4" y="460" width="392" height="484" rx="12"/>
<text class="label center" x="200" y="484">A가 UNLINK로 지워 달라고 해요</text>
<text class="small" x="200" y="504">UNLINK: 지우는 일을 뒤로 넘기는 명령</text>
<path class="line dash" d="M48,596 L48,842"/>
<path class="line dash" d="M200,596 L200,842"/>
<path class="line dash" d="M352,596 L352,842"/>
<circle class="box" cx="48" cy="542" r="22"/><use class="ic" href="#i-user" x="33" y="527" width="30" height="30"/>
<circle class="kafka" cx="200" cy="542" r="22"/><use class="ic" href="#i-cpu" x="185" y="527" width="30" height="30"/>
<circle class="box" cx="352" cy="542" r="22"/><use class="ic" href="#i-user" x="337" y="527" width="30" height="30"/>
<text class="big" x="48" y="582">앱 A</text><text class="big" x="200" y="582">Redis</text><text class="big" x="352" y="582">앱 B</text>
<text class="chip" x="124" y="616">① A: 1번부터 10번을</text><text class="chip" x="124" y="634">지워 달라고 해요</text>
<path class="line" d="M52,648 L196,648" marker-end="url(#sl15)"/>
<text class="small mono" x="124" y="666">UNLINK</text>
<rect class="kafka" x="96" y="674" width="208" height="48" rx="8"/><text class="chip" x="200" y="689">② A 작업이 금방 끝나요</text><text class="chip" x="200" y="707">1~10번은 지운 걸로 해요</text>
<text class="chip" x="276" y="746">③ B: 12번을</text><text class="chip" x="276" y="764">달라고 해요</text>
<path class="line" d="M348,778 L204,778" marker-end="url(#sl15)"/>
<text class="small mono" x="276" y="796">GET</text>
<text class="chip" x="276" y="810">④ Redis가</text><text class="chip" x="276" y="828">바로 답해요</text>
<path class="line" d="M204,842 L348,842" marker-end="url(#sl15)"/>
<rect class="new" x="40" y="858" width="320" height="48" rx="8"/>
<text class="chip" x="200" y="873">오래 걸리는 지우기는 뒤에서 해요</text><text class="chip" x="200" y="891">다른 스레드가 맡아요</text>
<text class="small" x="200" y="928">번호는 예시. 지울 것이 아주 많을 때 차이 나요</text>
</svg>
<ol class="steps">
<li>지울 것이 많을수록 DEL은 오래 걸려요</li>
<li>UNLINK하면 1~10번은 곧바로 못 읽어요</li>
<li>메모리는 뒤에서 비워 늦게 돌아와요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/del/">DEL</a> · <a href="https://redis.io/docs/latest/commands/unlink/">UNLINK</a></p>
</section>

<section class="slide">
<h3>기한·퇴출 삭제도 설정하면 뒤에서 비워요</h3>
<svg class="dg" viewBox="0 0 400 400" role="img" aria-label="앱이 지우라고 하지 않아도 Redis가 이름표를 지우는 두 때를 나란히 둔 그림. 하나는 기한(TTL)으로 정한 시간이 지난 만료이고 설정은 lazyfree-lazy-expire다. 다른 하나는 메모리가 모자라 Redis가 지우는 퇴출이고 설정은 lazyfree-lazy-eviction이다. 둘 다 Redis 8.0 설정 파일에서는 no다. 두 설정 모두 no면 DEL처럼 바로 비워 지우는 동안 다음 명령이 기다리고, yes면 UNLINK처럼 메모리를 뒤에서 비운다">
<rect class="line" x="4" y="4" width="392" height="392" rx="12"/>
<text class="label center" x="200" y="28">Redis가 알아서 지우는 두 때</text>
<rect class="line" x="14" y="44" width="182" height="198" rx="12"/>
<text class="big" x="105" y="70">기한(TTL) 만료</text>
<text class="chip" x="105" y="94">정한 시간이 지남</text>
<circle class="box" cx="105" cy="138" r="26"/><use class="ic" href="#i-trash" x="88" y="121" width="34" height="34"/>
<text class="small mono" x="105" y="192">lazyfree-lazy-expire</text>
<text class="chip" x="105" y="220">8.0 설정 파일: no</text>
<rect class="line" x="204" y="44" width="182" height="198" rx="12"/>
<text class="big" x="295" y="70">퇴출</text>
<text class="chip" x="295" y="94">메모리가 모자람</text>
<circle class="box" cx="295" cy="138" r="26"/><use class="ic" href="#i-trash" x="278" y="121" width="34" height="34"/>
<text class="small mono" x="295" y="192">lazyfree-lazy-eviction</text>
<text class="chip" x="295" y="220">8.0 설정 파일: no</text>
<text class="label center" x="200" y="266">두 설정 모두 이렇게 동작해요</text>
<rect class="bad" x="14" y="282" width="372" height="48" rx="10"/>
<text class="chip" x="200" y="306">no면 DEL처럼 바로 비워요</text>
<rect class="new" x="14" y="338" width="372" height="48" rx="10"/>
<text class="chip" x="200" y="362">yes면 뒤에서 비워요</text>
</svg>
<ol class="steps">
<li>앱이 UNLINK를 써도 만료·퇴출 삭제는 그대로예요</li>
<li>큰 키 만료로 느리면 운영자가 만료 설정을 yes로 해요</li>
<li>큰 키 퇴출로 느리면 운영자가 퇴출 설정을 yes로 해요</li>
</ol>
<p class="more">기한과 퇴출은 <a href="{{ '/2026/11/16/why-cache/' | relative_url }}">1편 캐시</a> · 참고: <a href="https://github.com/redis/redis/blob/8.0/redis.conf">Redis 8.0 redis.conf</a></p>
</section>

<section class="slide">
<h3>다른 앱이 덜 기다리는 명령으로 바꿔요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="왼쪽 명령 대신 오른쪽 명령을 쓰는 짝 그림. 이름표 찾기는 KEYS 대신 SCAN, 카드에서 필요한 몇 칸 읽기는 HGETALL 대신 HMGET, 카드 전체를 나눠 읽기는 HGETALL 대신 HSCAN, 큰 키 지우기는 DEL 대신 UNLINK">
<defs><marker id="sl12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="262" rx="12"/>
<text class="label" x="14" y="50">이름표 찾기</text><rect class="bad" x="142" y="35" width="86" height="30" rx="8"/><text class="chip" x="185" y="50">KEYS</text><path class="line" d="M234,50 L292,50" marker-end="url(#sl12)"/><text class="chip" x="262" y="36">대신</text><rect class="kafka" x="298" y="35" width="88" height="30" rx="8"/><text class="chip" x="342" y="50">SCAN</text>
<text class="label" x="14" y="112">필요한 몇 칸 읽기</text><rect class="bad" x="142" y="97" width="86" height="30" rx="8"/><text class="chip" x="185" y="112">HGETALL</text><path class="line" d="M234,112 L292,112" marker-end="url(#sl12)"/><text class="chip" x="262" y="98">대신</text><rect class="kafka" x="298" y="97" width="88" height="30" rx="8"/><text class="chip" x="342" y="112">HMGET</text>
<text class="label" x="14" y="174">전체를 나눠 읽기</text><rect class="bad" x="142" y="159" width="86" height="30" rx="8"/><text class="chip" x="185" y="174">HGETALL</text><path class="line" d="M234,174 L292,174" marker-end="url(#sl12)"/><text class="chip" x="262" y="160">대신</text><rect class="kafka" x="298" y="159" width="88" height="30" rx="8"/><text class="chip" x="342" y="174">HSCAN</text>
<text class="label" x="14" y="236">큰 키 지우기</text><rect class="bad" x="142" y="221" width="86" height="30" rx="8"/><text class="chip" x="185" y="236">DEL</text><path class="line" d="M234,236 L292,236" marker-end="url(#sl12)"/><text class="chip" x="262" y="222">대신</text><rect class="kafka" x="298" y="221" width="88" height="30" rx="8"/><text class="chip" x="342" y="236">UNLINK</text>
</svg>
<ol class="steps">
<li>HMGET은 앱이 고른 칸만 한 번에 읽어요</li>
<li>HSCAN 답에는 같은 칸이 또 올 수 있어요</li>
<li>도중에 생긴 칸은 HSCAN에서 빠질 수도 있어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/hmget/">HMGET</a> · <a href="https://redis.io/docs/latest/commands/scan/">SCAN과 HSCAN의 보장</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/latency/#latency-generated-by-slow-commands">느린 명령</a></p>
</section>
</div>

</div>
