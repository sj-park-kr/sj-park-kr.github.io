---
layout: post
title: "느린 명령 하나에 왜 다 같이 기다릴까? 공용 책상으로 보는 Redis 큰 키와 SCAN"
description: "Redis에서 느린 명령 하나 때문에 다른 요청까지 늦어지는 이유, 명령 실행과 I/O 스레드의 차이, 큰 키, KEYS와 SCAN의 차이, SLOWLOG로 느린 명령을 찾는 법, DEL과 UNLINK를 그림으로 설명합니다."
date: 2026-11-30 23:30:00 +0900
series: redis
episode: 8
summary: "공용 책상(Redis)은 명령을 하나씩 실행해요. 한 앱이 아주 큰 일을 시키면 그 일이 끝날 때까지 다른 앱의 짧은 명령도 차례를 기다려요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-desk=lamp-desk, i-card=id-card, i-trash=trash-2 -->
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-desk" viewBox="0 0 24 24"><path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/><path d="m14.207 4.793-3.414 3.414"/><path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/></symbol>
<symbol id="i-card" viewBox="0 0 24 24"><path d="M16 10h2"/><path d="M16 14h2"/><path d="M6.17 15a3 3 0 0 1 5.66 0"/><circle cx="9" cy="11" r="2"/><rect x="2" y="5" width="20" height="14" rx="2"/></symbol>
<symbol id="i-cpu" viewBox="0 0 24 24"><path d="M12 20v2"/><path d="M12 2v2"/><path d="M17 20v2"/><path d="M17 2v2"/><path d="M2 12h2"/><path d="M2 17h2"/><path d="M2 7h2"/><path d="M20 12h2"/><path d="M20 17h2"/><path d="M20 7h2"/><path d="M7 20v2"/><path d="M7 2v2"/><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1"/></symbol>
<symbol id="i-trash" viewBox="0 0 24 24"><path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 짧은 요청도 같이 늦어져요</h2>

<section class="slide">
<h3>큰 값을 읽는 동안 짧은 요청도 기다려요</h3>
<svg class="dg" viewBox="0 0 400 520" role="img" aria-label="앱 A와 앱 B가 공용 책상 Redis를 함께 쓰는 순서 그림. 1 앱 A가 칸이 100만 개인 해시를 전부 달라고 HGETALL을 보낸다. 2 Redis가 앱 A의 명령을 오래 실행한다. 3 그 사이 앱 B가 짧은 읽기 명령 GET을 보낸다. 4 Redis는 앱 A의 명령 실행을 마친 뒤에야 앱 B의 GET을 실행한다. 5 앱 B가 늦게 답을 받는다. 개수는 설명용 예시다">
<defs><marker id="sl1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="512" rx="12"/>
<path class="line dash" d="M48,92 L48,470"/>
<path class="line dash" d="M200,92 L200,470"/>
<path class="line dash" d="M352,92 L352,470"/>
<circle class="box" cx="48" cy="40" r="22"/><use class="ic" href="#i-user" x="33" y="25" width="30" height="30"/>
<circle class="kafka" cx="200" cy="40" r="22"/><use class="ic" href="#i-desk" x="185" y="25" width="30" height="30"/>
<circle class="box" cx="352" cy="40" r="22"/><use class="ic" href="#i-user" x="337" y="25" width="30" height="30"/>
<text class="big" x="48" y="80">앱 A</text><text class="big" x="200" y="80">Redis</text><text class="big" x="352" y="80">앱 B</text>
<text class="chip" x="124" y="116">① A: 전부 줘요</text>
<path class="line" d="M52,132 L196,132" marker-end="url(#sl1)"/>
<text class="small mono" x="124" y="152">HGETALL</text>
<rect class="bad blink" x="96" y="172" width="208" height="40" rx="6"/><text class="chip" x="200" y="192">② A의 명령을 오래 실행해요</text>
<text class="chip" x="276" y="250">③ B: 하나만 줘요</text>
<path class="line" d="M348,268 L204,268" marker-end="url(#sl1)"/>
<text class="small mono" x="276" y="288">GET</text>
<rect class="box" x="96" y="312" width="208" height="46" rx="6"/><text class="chip" x="200" y="327">④ A 실행이 끝난 뒤에</text><text class="chip" x="200" y="345">B의 GET을 실행해요</text>
<text class="chip" x="276" y="404">⑤ B가 늦게 받아요</text>
<path class="line" d="M204,422 L348,422" marker-end="url(#sl1)"/>
<text class="alert" x="200" y="496">B의 일은 짧은데 답은 늦어요 (예시)</text>
</svg>
<ol class="steps">
<li>GET은 원래 아주 짧게 끝나는 명령이에요</li>
<li>B는 A의 명령 실행이 끝나야 차례가 와요</li>
</ol>
<p class="more">긴 리스트에서 같은 일이 생기는 모습은 <a href="{{ '/2026/11/16/data-types/' | relative_url }}">2편 자료형</a>에서 봤어요 · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/latency/#latency-generated-by-slow-commands">Redis 공식 문서: 느린 명령과 지연 시간</a></p>
</section>

<section class="slide">
<h3>꺼낼 칸이 많을수록 책상의 일이 커져요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="좌우 비교 그림. 같은 칸 100만 개짜리 해시 카드에서 왼쪽 HGET은 칸 하나만 꺼내고 오른쪽 HGETALL은 칸 100만 개를 모두 꺼낸다. 개수는 설명용 예시다">
<rect class="line" x="6" y="6" width="190" height="228" rx="12"/>
<text class="label center" x="101" y="32">칸 하나 읽기</text>
<circle class="kafka" cx="101" cy="90" r="32"/><use class="ic" href="#i-card" x="80" y="69" width="42" height="42"/>
<text class="big" x="101" y="150">1칸 꺼냄</text>
<text class="small mono" x="101" y="178">HGET</text>
<text class="small" x="101" y="212">100만 칸 카드 (예시)</text>
<rect class="line" x="204" y="6" width="190" height="228" rx="12"/>
<text class="label center" x="299" y="32">칸 전부 읽기</text>
<circle class="bad" cx="299" cy="90" r="32"/><use class="ic" href="#i-card" x="278" y="69" width="42" height="42"/>
<text class="big" x="299" y="150">100만 칸 꺼냄</text>
<text class="small mono" x="299" y="178">HGETALL</text>
<text class="small" x="299" y="212">100만 칸 카드 (예시)</text>
</svg>
<ol class="steps">
<li>HGETALL의 일은 해시의 칸 수만큼 늘어요</li>
<li>원소가 아주 많거나 값이 큰 키가 큰 키예요</li>
<li>해시는 칸 하나하나가 원소예요</li>
</ol>
<p class="more">공식 문서는 명령마다 일이 얼마나 늘어나는지(시간 복잡도)를 적어 둬요 · 참고: <a href="https://redis.io/docs/latest/commands/hgetall/">HGETALL</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/latency/#latency-generated-by-slow-commands">느린 명령</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">실행: 명령은 한 번에 하나씩 해요</h2>

<section class="slide">
<h3>책상은 명령을 한 줄로 하나씩 실행해요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="앱 A, 앱 B, 앱 C가 각각 연결로 Redis에 명령을 보낸다. Redis 안의 주 스레드는 A의 명령, B의 명령, C의 명령을 한 줄로 세워 하나씩 실행한다. 순서는 설명용 예시다">
<defs><marker id="sl3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="322" rx="12"/>
<circle class="box" cx="70" cy="42" r="24"/><use class="ic" href="#i-user" x="54" y="26" width="32" height="32"/>
<circle class="box" cx="200" cy="42" r="24"/><use class="ic" href="#i-user" x="184" y="26" width="32" height="32"/>
<circle class="box" cx="330" cy="42" r="24"/><use class="ic" href="#i-user" x="314" y="26" width="32" height="32"/>
<text class="chip" x="70" y="84">앱 A</text><text class="chip" x="200" y="84">앱 B</text><text class="chip" x="330" y="84">앱 C</text>
<path class="line" d="M70,98 L166,162" marker-end="url(#sl3)"/>
<path class="line" d="M200,98 L200,150" marker-end="url(#sl3)"/>
<path class="line" d="M330,98 L234,162" marker-end="url(#sl3)"/>
<circle class="kafka" cx="200" cy="184" r="30"/><use class="ic" href="#i-cpu" x="180" y="164" width="40" height="40"/>
<text class="big" x="200" y="236">Redis 주 스레드</text>
<rect class="kafka" x="28" y="256" width="96" height="36" rx="8"/><text class="chip" x="76" y="274">① A 실행</text>
<path class="line" d="M128,274 L148,274" marker-end="url(#sl3)"/>
<rect class="box" x="152" y="256" width="96" height="36" rx="8"/><text class="chip" x="200" y="274">② B 실행</text>
<path class="line" d="M252,274 L272,274" marker-end="url(#sl3)"/>
<rect class="box" x="276" y="256" width="96" height="36" rx="8"/><text class="chip" x="324" y="274">③ C 실행</text>
<text class="small" x="200" y="312">앞 명령이 끝나야 다음을 실행해요</text>
</svg>
<ol class="steps">
<li>스레드는 프로그램 안에서 일하는 흐름이에요</li>
<li>연결이 여럿이어도 명령 실행은 주 스레드가 해요</li>
</ol>
<p class="more">INCR 중간에 다른 명령이 못 끼는 이야기는 <a href="{{ '/2026/11/16/data-types/' | relative_url }}">2편 자료형</a>에서 봐요 · 검색 기능(Redis Search)은 설정(search-workers · 기본 0)으로 작업 스레드를 더 둘 수 있어 이 글에서는 빼요 · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/latency/#single-threaded-nature-of-redis">Redis의 스레드 구조</a> · <a href="https://redis.io/docs/latest/develop/ai/search-and-query/administration/configuration/">Search 설정</a></p>
</section>

<section class="slide">
<h3>I/O 스레드를 켜도 명령 실행은 한 줄이에요</h3>
<svg class="dg" viewBox="0 0 400 430" role="img" aria-label="Redis 8.0에서 I/O 스레드를 켠 모습. 1 여러 I/O 스레드가 앱의 요청을 읽고 해석한다. 2 주 스레드 하나가 명령을 실행하고 답을 만든다. 3 I/O 스레드들이 답을 앱에 보낸다">
<defs><marker id="sl4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="422" rx="12"/>
<text class="label center" x="200" y="28">① 앱의 요청 읽고 해석하기</text>
<rect class="box" x="30" y="46" width="150" height="40" rx="8"/><text class="chip" x="105" y="66">I/O 스레드 1</text>
<rect class="box" x="220" y="46" width="150" height="40" rx="8"/><text class="chip" x="295" y="66">I/O 스레드 2</text>
<path class="line" d="M105,90 L176,164" marker-end="url(#sl4)"/>
<path class="line" d="M295,90 L224,164" marker-end="url(#sl4)"/>
<text class="chip" x="74" y="132">읽은 명령</text><text class="chip" x="326" y="132">읽은 명령</text>
<circle class="kafka" cx="200" cy="188" r="30"/><use class="ic" href="#i-cpu" x="180" y="168" width="40" height="40"/>
<text class="big" x="200" y="240">주 스레드 하나</text>
<text class="chip" x="200" y="266">② 명령 실행하고 답 만들기</text>
<path class="line" d="M170,280 L105,344" marker-end="url(#sl4)"/>
<path class="line" d="M230,280 L295,344" marker-end="url(#sl4)"/>
<text class="chip" x="80" y="302">만든 답</text><text class="chip" x="320" y="302">만든 답</text>
<rect class="box" x="30" y="348" width="150" height="40" rx="8"/><text class="chip" x="105" y="368">I/O 스레드 1</text>
<rect class="box" x="220" y="348" width="150" height="40" rx="8"/><text class="chip" x="295" y="368">I/O 스레드 2</text>
<text class="label center" x="200" y="408">③ 답을 앱에 보내기</text>
</svg>
<ol class="steps">
<li>운영자가 설정해야 켜져요 (io-threads · 기본 1)</li>
<li>I/O는 네트워크로 주고받는 일이에요</li>
<li>켜도 긴 명령의 실행은 나눠지지 않아요</li>
</ol>
<p class="more">일부 느린 디스크 작업과 뒤에서 하는 메모리 비우기도 다른 스레드가 맡아요 · 참고: <a href="https://redis.io/blog/redis-8-0-m03-is-out-even-more-performance-new-features/">Redis 블로그: 8.0의 I/O 스레드(출시 전 단계 소개)</a> · <a href="https://github.com/redis/redis/blob/8.0/redis.conf">Redis 8.0 redis.conf</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/latency/#single-threaded-nature-of-redis">스레드 구조</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">SCAN: 이름표는 나눠서 훑어요</h2>

<section class="slide">
<h3>SCAN은 호출 사이에 다른 명령이 실행돼요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="위아래 시간 비교 그림. 앱 A가 키 이름을 찾고 앱 B의 GET이 도중에 도착한다. 위는 KEYS 한 번이 모든 키를 훑는 동안 B의 GET이 기다렸다가 맨 뒤에 실행된다. 아래는 SCAN을 여러 번 나눠 불러 첫 SCAN 뒤에 B의 GET이 실행되고 그다음 SCAN들이 이어진다. 길이는 설명용 예시다">
<defs><marker id="sl5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="156" rx="12"/>
<text class="label center" x="200" y="28">A가 KEYS를 한 번 보내요</text>
<text class="chip" x="108" y="58">↓ 앱 B의 GET 도착</text>
<rect class="bad" x="20" y="74" width="266" height="40" rx="6"/><text class="chip" x="153" y="94">A: 모든 키를 훑어요</text>
<rect class="box" x="294" y="74" width="86" height="40" rx="6"/><text class="chip" x="337" y="94">B 실행</text>
<path class="line" d="M20,138 L336,138" marker-end="url(#sl5)"/><text class="small" x="362" y="138">시간</text>
<rect class="line" x="4" y="170" width="392" height="156" rx="12"/>
<text class="label center" x="200" y="194">A가 SCAN을 나눠 보내요</text>
<text class="chip" x="108" y="224">↓ 앱 B의 GET 도착</text>
<rect class="kafka" x="20" y="240" width="84" height="40" rx="6"/><text class="chip" x="62" y="260">A: SCAN</text>
<rect class="box" x="112" y="240" width="84" height="40" rx="6"/><text class="chip" x="154" y="260">B 실행</text>
<rect class="kafka" x="204" y="240" width="84" height="40" rx="6"/><text class="chip" x="246" y="260">A: SCAN</text>
<rect class="kafka" x="296" y="240" width="84" height="40" rx="6"/><text class="chip" x="338" y="260">A: SCAN</text>
<path class="line" d="M20,304 L336,304" marker-end="url(#sl5)"/><text class="small" x="362" y="304">시간</text>
</svg>
<ol class="steps">
<li>KEYS는 DB의 키가 많을수록 오래 걸려요</li>
<li>앱의 평소 코드는 KEYS 대신 SCAN을 써요</li>
<li>다 훑는 전체 일은 SCAN도 키 수만큼 늘어요</li>
</ol>
<p class="more">KEYS와 SCAN은 키 이름을 찾는 명령이에요 · 공식 문서는 KEYS를 디버깅 같은 특별한 작업용으로 안내해요 · 참고: <a href="https://redis.io/docs/latest/commands/keys/">KEYS</a> · <a href="https://redis.io/docs/latest/commands/scan/">SCAN</a></p>
</section>

<section class="slide">
<h3>SCAN은 커서가 0이 될 때까지 불러요</h3>
<svg class="dg" viewBox="0 0 400 420" role="img" aria-label="앱과 Redis의 순서 그림. 1 앱이 SCAN 0을 보낸다. 2 Redis가 다음 커서 17과 이름표 몇 개를 답한다. 3 앱이 받은 커서로 SCAN 17을 보낸다. 4 Redis가 커서 0과 남은 이름표를 답해 훑기가 끝난다. 커서 값은 설명용 예시다">
<defs><marker id="sl6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="412" rx="12"/>
<path class="line dash" d="M70,96 L70,374"/>
<path class="line dash" d="M330,96 L330,374"/>
<circle class="box" cx="70" cy="42" r="24"/><use class="ic" href="#i-user" x="54" y="26" width="32" height="32"/>
<circle class="kafka" cx="330" cy="42" r="24"/><use class="ic" href="#i-desk" x="314" y="26" width="32" height="32"/>
<text class="big" x="70" y="84">앱</text><text class="big" x="330" y="84">Redis</text>
<text class="chip" x="200" y="122">① 앱: SCAN 0</text>
<path class="line" d="M74,138 L326,138" marker-end="url(#sl6)"/>
<text class="chip" x="200" y="188">② 답: 커서 17과 이름표들</text>
<path class="line" d="M326,204 L74,204" marker-end="url(#sl6)"/>
<text class="chip" x="200" y="254">③ 앱: SCAN 17</text>
<path class="line" d="M74,270 L326,270" marker-end="url(#sl6)"/>
<text class="chip" x="200" y="320">④ 답: 커서 0과 이름표들</text>
<path class="line" d="M326,336 L74,336" marker-end="url(#sl6)"/>
<text class="chip" x="200" y="396">커서 0을 받으면 끝이에요 (예시)</text>
</svg>
<ol class="steps">
<li>커서는 다음 호출에 넣을 이어보기 번호예요</li>
<li>빈 목록이 와도 커서가 0이 아니면 계속해요</li>
<li>COUNT는 한 번의 일 크기 힌트예요 (기본 10)</li>
</ol>
<p class="more">COUNT를 크게 주면 한 번에 하는 일도 커져요 · 이름 패턴(MATCH)은 꺼낸 뒤에 걸러서 빈 답이 자주 올 수 있어요 · 참고: <a href="https://redis.io/docs/latest/commands/scan/">Redis 공식 문서: SCAN</a></p>
</section>

<section class="slide">
<h3>SCAN은 같은 이름표를 또 줄 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="SCAN으로 처음부터 끝까지 한 바퀴 훑을 때의 세 가지 경우. 처음부터 끝까지 있던 이름표는 적어도 한 번은 나온다. 같은 이름표가 두 번 이상 나올 수 있다. 훑는 내내 있지는 않았던 이름표, 예를 들어 도중에 생기거나 지워진 이름표는 나올 수도 안 나올 수도 있다">
<rect class="line" x="4" y="4" width="392" height="242" rx="12"/>
<text class="label center" x="200" y="30">한 바퀴 훑는 동안</text>
<rect class="new" x="20" y="52" width="360" height="50" rx="8"/><text class="chip" x="200" y="68">내내 있던 이름표</text><text class="chip" x="200" y="88">적어도 한 번은 나와요</text>
<rect class="bad" x="20" y="114" width="360" height="50" rx="8"/><text class="chip" x="200" y="130">이미 나온 이름표</text><text class="chip" x="200" y="150">또 나올 수 있어요</text>
<rect class="box" x="20" y="176" width="360" height="50" rx="8"/><text class="chip" x="200" y="192">도중에 생기거나 지워진 이름표</text><text class="chip" x="200" y="212">나올지 알 수 없어요</text>
</svg>
<ol class="steps">
<li>앱은 두 번 받아도 괜찮게 코드를 짜요</li>
<li>SCAN 결과는 한순간의 전체 목록이 아니에요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/scan/">Redis 공식 문서: SCAN의 보장</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">찾기: 원인 명령과 큰 키를 찾아요</h2>

<section class="slide">
<h3>느린 명령 기록은 실행 시간만 재요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="두 명령의 시간 비교 그림. 앱 A의 HGETALL은 실행이 200밀리초라 느린 명령 기록인 SLOWLOG에 남는다. 앱 B의 GET은 190밀리초를 기다렸지만 실행은 1밀리초도 안 걸려 기록에 남지 않는다. 기록은 실행 구간만 잰다. 시간은 설명용 예시다">
<rect class="line" x="4" y="4" width="392" height="150" rx="12"/>
<text class="label center" x="200" y="28">A의 HGETALL</text>
<rect class="bad" x="20" y="48" width="270" height="40" rx="6"/><text class="chip" x="155" y="68">실행 200ms</text>
<rect class="line dash" x="298" y="48" width="82" height="40" rx="6"/><text class="small" x="339" y="68">답 전송</text>
<text class="chip" x="200" y="114">기록에 남아요</text>
<text class="small" x="200" y="136">실행 시간이 기준을 넘었어요</text>
<rect class="line" x="4" y="164" width="392" height="152" rx="12"/>
<text class="label center" x="200" y="188">B의 GET</text>
<rect class="line dash" x="20" y="208" width="270" height="40" rx="6"/><text class="chip" x="155" y="228">차례 기다림 190ms</text>
<rect class="new" x="298" y="208" width="82" height="40" rx="6"/><text class="chip" x="339" y="228">실행</text>
<text class="chip" x="200" y="274">기록에 안 남아요</text>
<text class="small" x="200" y="298">실행은 1ms 미만이에요 (예시)</text>
</svg>
<ol class="steps">
<li>느린 명령 기록의 이름은 SLOWLOG예요</li>
<li>기본은 실행이 10ms를 넘은 명령을 남겨요</li>
<li>운영자는 SLOWLOG GET으로 꺼내 봐요</li>
</ol>
<p class="more">기준 설정 slowlog-log-slower-than은 마이크로초 단위라 8.0 설정 파일 값이 10000이에요 · 기록은 128개까지 남겨요 (slowlog-max-len) · 참고: <a href="https://redis.io/docs/latest/commands/slowlog-get/">SLOWLOG GET</a> · <a href="https://github.com/redis/redis/blob/8.0/redis.conf">Redis 8.0 redis.conf</a></p>
</section>

<section class="slide">
<h3>큰 키는 원소 수와 메모리로 찾아요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="좌우 비교 그림. 둘 다 redis-cli 도구로 키를 나눠 훑는다. 왼쪽 --bigkeys 옵션은 원소가 많은 키를 찾는다. 오른쪽 --memkeys 옵션은 메모리를 많이 차지하는 키를 찾는다">
<rect class="line" x="6" y="6" width="190" height="228" rx="12"/>
<text class="label center" x="101" y="32">원소 수 기준</text>
<circle class="box" cx="101" cy="94" r="32"/><use class="ic" href="#i-search" x="80" y="73" width="42" height="42"/>
<text class="big" x="101" y="158">많이 담긴 키</text>
<text class="small mono" x="101" y="190">--bigkeys</text>
<text class="small" x="101" y="214">redis-cli 옵션</text>
<rect class="line" x="204" y="6" width="190" height="228" rx="12"/>
<text class="label center" x="299" y="32">메모리 기준</text>
<circle class="box" cx="299" cy="94" r="32"/><use class="ic" href="#i-search" x="278" y="73" width="42" height="42"/>
<text class="big" x="299" y="158">자리 큰 키</text>
<text class="small mono" x="299" y="190">--memkeys</text>
<text class="small" x="299" y="214">redis-cli 옵션</text>
</svg>
<ol class="steps">
<li>redis-cli는 Redis의 명령줄 도구예요</li>
<li>두 방법 모두 SCAN으로 키를 나눠 훑어요</li>
<li>키 하나의 메모리는 MEMORY USAGE로 봐요</li>
</ol>
<p class="more">MEMORY USAGE는 원소가 여럿인 값은 기본으로 5개를 골라 재서 크기를 추정해요 · -i 옵션은 훑는 사이에 쉬어 서버 부담을 줄여요 · 참고: <a href="https://redis.io/docs/latest/develop/tools/cli/#scan-for-big-keys-and-memory-usage">redis-cli: 큰 키 찾기</a> · <a href="https://redis.io/docs/latest/commands/memory-usage/">MEMORY USAGE</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 지우기도 읽기도 크기를 살펴요</h2>

<section class="slide">
<h3>UNLINK는 큰 목록 치우기를 뒤로 넘겨요</h3>
<svg class="dg" viewBox="0 0 400 390" role="img" aria-label="위아래 시간 비교 그림. 원소가 아주 많은 리스트 키를 앱 A가 지운다. 위의 DEL은 주 스레드가 원소를 모두 치운 뒤에야 앱 B의 GET을 실행한다. 아래의 UNLINK는 주 스레드가 이름표만 떼고 곧 B의 GET을 실행하며 메모리 비우기는 다른 스레드가 따로 한다. 길이는 설명용 예시다">
<rect class="line" x="4" y="4" width="392" height="148" rx="12"/>
<text class="label center" x="200" y="28">A가 DEL로 지울 때</text>
<text class="small" x="200" y="52">주 스레드가 하는 일</text>
<rect class="bad" x="20" y="68" width="266" height="40" rx="6"/><text class="chip" x="153" y="88">원소를 모두 치워요</text>
<rect class="box" x="294" y="68" width="86" height="40" rx="6"/><text class="chip" x="337" y="88">B 실행</text>
<text class="alert" x="200" y="132">다 치워야 B 차례가 와요</text>
<rect class="line" x="4" y="162" width="392" height="224" rx="12"/>
<text class="label center" x="200" y="186">A가 UNLINK로 지울 때</text>
<text class="small" x="200" y="210">주 스레드가 하는 일</text>
<rect class="kafka" x="20" y="226" width="110" height="40" rx="6"/><text class="chip" x="75" y="246">이름표 떼기</text>
<rect class="box" x="138" y="226" width="86" height="40" rx="6"/><text class="chip" x="181" y="246">B 실행</text>
<text class="small" x="259" y="296">다른 스레드가 하는 일</text>
<rect class="new" x="138" y="312" width="242" height="40" rx="6"/><text class="chip" x="259" y="332">메모리를 비워요</text>
<text class="chip" x="200" y="372">B는 청소 끝을 기다리지 않아요</text>
</svg>
<ol class="steps">
<li>리스트를 DEL하면 원소가 많을수록 오래 걸려요</li>
<li>UNLINK한 키는 앱이 바로 못 찾아요</li>
<li>메모리는 뒤에서 비워서 늦게 돌아와요</li>
</ol>
<p class="more">문자열 키 하나의 DEL은 일이 O(1)이에요 · Redis 8.0 코드는 치울 일이 적은 값이면 UNLINK도 바로 비워요 · 참고: <a href="https://redis.io/docs/latest/commands/del/">DEL</a> · <a href="https://redis.io/docs/latest/commands/unlink/">UNLINK</a> · <a href="https://github.com/redis/redis/blob/8.0/src/lazyfree.c">Redis 8.0 lazyfree.c</a></p>
</section>

<section class="slide">
<h3>Redis가 알아서 지울 땐 설정을 따로 봐요</h3>
<svg class="dg" viewBox="0 0 400 280" role="img" aria-label="앱이 지우라고 하지 않아도 Redis가 키를 지우는 두 경우와 각각의 설정. 기한이 끝난 키를 지울 때는 lazyfree-lazy-expire 설정을, 메모리가 모자라 퇴출할 때는 lazyfree-lazy-eviction 설정을 본다. 둘 다 Redis 8.0 설정 파일에서는 no라서 DEL처럼 바로 치우고 yes로 바꾸면 UNLINK처럼 뒤에서 비운다">
<rect class="line" x="6" y="6" width="190" height="184" rx="12"/>
<text class="label center" x="101" y="32">기한이 끝난 키</text>
<circle class="box" cx="101" cy="90" r="32"/><use class="ic" href="#i-trash" x="80" y="69" width="42" height="42"/>
<text class="small mono" x="101" y="148">lazyfree-lazy-expire</text>
<text class="chip" x="101" y="172">8.0 설정 파일: no</text>
<rect class="line" x="204" y="6" width="190" height="184" rx="12"/>
<text class="label center" x="299" y="32">퇴출하는 키</text>
<circle class="box" cx="299" cy="90" r="32"/><use class="ic" href="#i-trash" x="278" y="69" width="42" height="42"/>
<text class="small mono" x="299" y="148">lazyfree-lazy-eviction</text>
<text class="chip" x="299" y="172">8.0 설정 파일: no</text>
<rect class="bad" x="6" y="202" width="190" height="72" rx="10"/><text class="big" x="101" y="226">no일 때</text><text class="chip" x="101" y="254">DEL처럼 바로 치워요</text>
<rect class="new" x="204" y="202" width="190" height="72" rx="10"/><text class="big" x="299" y="226">yes일 때</text><text class="chip" x="299" y="254">UNLINK처럼 치워요</text>
</svg>
<ol class="steps">
<li>앱이 UNLINK를 써도 이 두 삭제는 안 바뀌어요</li>
<li>운영자는 필요한 설정을 yes로 바꿔요</li>
</ol>
<p class="more">값을 덮어쓸 때처럼 명령 때문에 옛 값을 지우는 설정(lazyfree-lazy-server-del)도 따로 있어요 · 기한과 퇴출은 <a href="{{ '/2026/11/16/why-cache/' | relative_url }}">1편 캐시</a>에서 봐요 · 참고: <a href="https://github.com/redis/redis/blob/8.0/redis.conf">Redis 8.0 redis.conf</a></p>
</section>

<section class="slide">
<h3>큰 일은 필요한 만큼 나눠서 시켜요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="한 번에 큰 일을 시키는 명령을 바꾸는 짝 그림. 모든 키 이름 찾기는 KEYS 대신 SCAN, 해시의 몇 칸 읽기는 HGETALL 대신 HMGET, 해시의 모든 칸 읽기는 HGETALL 대신 HSCAN, 원소가 많은 키 지우기는 DEL 대신 UNLINK">
<defs><marker id="sl12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="262" rx="12"/>
<text class="label" x="18" y="40">키 이름 찾기</text><rect class="bad" x="150" y="25" width="92" height="30" rx="8"/><text class="chip" x="196" y="40">KEYS</text><path class="line" d="M248,40 L278,40" marker-end="url(#sl12)"/><rect class="kafka" x="284" y="25" width="98" height="30" rx="8"/><text class="chip" x="333" y="40">SCAN</text>
<text class="label" x="18" y="102">몇 칸 읽기</text><rect class="bad" x="150" y="87" width="92" height="30" rx="8"/><text class="chip" x="196" y="102">HGETALL</text><path class="line" d="M248,102 L278,102" marker-end="url(#sl12)"/><rect class="kafka" x="284" y="87" width="98" height="30" rx="8"/><text class="chip" x="333" y="102">HMGET</text>
<text class="label" x="18" y="164">모든 칸 읽기</text><rect class="bad" x="150" y="149" width="92" height="30" rx="8"/><text class="chip" x="196" y="164">HGETALL</text><path class="line" d="M248,164 L278,164" marker-end="url(#sl12)"/><rect class="kafka" x="284" y="149" width="98" height="30" rx="8"/><text class="chip" x="333" y="164">HSCAN</text>
<text class="label" x="18" y="226">큰 목록 지우기</text><rect class="bad" x="150" y="211" width="92" height="30" rx="8"/><text class="chip" x="196" y="226">DEL</text><path class="line" d="M248,226 L278,226" marker-end="url(#sl12)"/><rect class="kafka" x="284" y="211" width="98" height="30" rx="8"/><text class="chip" x="333" y="226">UNLINK</text>
</svg>
<ol class="steps">
<li>HMGET은 앱이 고른 칸만 한 번에 읽어요</li>
<li>HSCAN도 같은 칸을 또 줄 수 있어요</li>
<li>읽는 도중에 생긴 칸은 빠질 수도 있어요</li>
</ol>
<p class="more">공식 문서는 느린 명령을 복제본에서 돌리는 방법도 안내해요 · 복제본의 옛값은 <a href="{{ '/2026/11/29/redis-replication/' | relative_url }}">4편 복제</a>에서 봐요 · 참고: <a href="https://redis.io/docs/latest/commands/hmget/">HMGET</a> · <a href="https://redis.io/docs/latest/commands/scan/">SCAN과 HSCAN의 보장</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/latency/#latency-generated-by-slow-commands">느린 명령</a></p>
</section>
</div>

</div>
