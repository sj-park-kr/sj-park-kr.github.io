---
layout: post
title: "서버 두 대가 같은 일을 두 번 하면? 팻말로 보는 Redis 분산 락"
description: "Redis 분산 락이 무엇이고 왜 필요한지, SET NX PX로 락을 잡는 방법, 만료 시간과 안전하게 해제하는 방법, 장애 전환과 늦게 온 작업의 한계, 언제 쓰고 무엇을 조심하는지를 그림으로 설명합니다."
date: 2026-11-30 23:00:00 +0900
series: redis
episode: 7
summary: "분산 락은 공용 책상(Redis)에 두는 '사용 중' 팻말이에요. 같은 일을 맡으려는 앱들이 팻말을 먼저 놓은 한 곳만 일하기로 약속해요."
youtube: mwa6IV7naFM
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-desk=lamp-desk, i-stack=library-big, i-outage=zap-off -->
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-desk" viewBox="0 0 24 24"><path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/><path d="m14.207 4.793-3.414 3.414"/><path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/></symbol>
<symbol id="i-stack" viewBox="0 0 24 24"><rect width="8" height="18" x="3" y="3" rx="1"/><path d="M7 3v18"/><path d="M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z"/></symbol>
<symbol id="i-lock" viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></symbol>
<symbol id="i-mail" viewBox="0 0 24 24"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/></symbol>
<symbol id="i-outage" viewBox="0 0 24 24"><path d="M10.513 4.856 13.12 2.17a.5.5 0 0 1 .86.46l-1.377 4.317"/><path d="M15.656 10H20a1 1 0 0 1 .78 1.63l-1.72 1.773"/><path d="M16.273 16.273 10.88 21.83a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14H4a1 1 0 0 1-.78-1.63l4.507-4.643"/><path d="m2 2 20 20"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 같은 일을 두 서버가 해요</h2>

<section class="slide">
<h3>두 서버가 같은 일을 하면 메일이 두 번 가요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="같은 코드를 돌리는 앱 서버인 앱 A와 앱 B가 밤 12시에 각자 정산 메일 보내기를 시작한다. 두 앱이 모두 같은 사용자에게 메일을 보내 사용자는 같은 정산 메일을 두 통 받는다. 시각은 설명용 예시다">
<defs><marker id="dl1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="282" rx="12"/>
<path class="line" d="M92,94 L166,174" marker-end="url(#dl1)"/>
<path class="line" d="M308,94 L234,174" marker-end="url(#dl1)"/>
<text class="chip" x="108" y="144" style="text-anchor:end">정산 메일</text>
<text class="chip" x="292" y="144" style="text-anchor:start">정산 메일</text>
<circle class="box" cx="72" cy="68" r="30"/><use class="ic" href="#i-user" x="52" y="48" width="40" height="40"/>
<circle class="box" cx="328" cy="68" r="30"/><use class="ic" href="#i-user" x="308" y="48" width="40" height="40"/>
<text class="big" x="144" y="60">앱 A</text><text class="big" x="256" y="60">앱 B</text>
<text class="small" x="200" y="28">밤 12시에 둘 다 시작해요</text>
<circle class="bad" cx="200" cy="208" r="34"/><use class="ic" href="#i-mail" x="178" y="186" width="44" height="44"/>
<text class="big" x="200" y="262">같은 메일 2통</text>
</svg>
<ol class="steps">
<li>두 서버에는 밤 12시에 자동 실행할 코드가 있어요</li>
<li>서로 모르면 같은 사용자에게 둘 다 보내요</li>
</ol>
<p class="more">서버를 여러 대 두는 이유는 <a href="{{ '/2026/11/23/load-balancer/' | relative_url }}">네트워크 7편 로드 밸런서</a>에서 봐요</p>
</section>

<section class="slide">
<h3>앱 안의 잠금은 옆 서버를 못 막아요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="좌우 비교 그림. 앱 A와 앱 B가 각각 자기 메모리 안에 잠금을 하나씩 가진다. 두 잠금은 이어져 있지 않아 앱 A와 앱 B가 모두 자기 잠금을 얻고 일을 시작한다">
<rect class="line" x="6" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="101" y="32">앱 A 메모리</text>
<circle class="kafka" cx="101" cy="96" r="34"/><use class="ic" href="#i-lock" x="79" y="74" width="44" height="44"/>
<text class="big" x="101" y="158">A의 잠금</text><text class="chip" x="101" y="188">A는 일을 시작해요</text>
<rect class="line" x="204" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="299" y="32">앱 B 메모리</text>
<circle class="kafka" cx="299" cy="96" r="34"/><use class="ic" href="#i-lock" x="277" y="74" width="44" height="44"/>
<text class="big" x="299" y="158">B의 잠금</text><text class="chip" x="299" y="188">B도 일을 시작해요</text>
</svg>
<ol class="steps">
<li>잠금은 한 번에 하나만 일하게 하는 장치예요</li>
<li>언어의 기본 잠금은 보통 한 프로그램 안만 막아요</li>
<li>두 서버가 함께 볼 수 있는 표시가 필요해요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">팻말: 공용 책상에 맡았다고 표시해요</h2>

<section class="slide">
<h3>분산 락은 공용 책상의 사용 중 팻말이에요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="앱 A가 공용 책상 Redis에 사용 중 팻말을 먼저 놓고 일을 한다. 뒤에 온 앱 B는 팻말이 이미 있어 놓지 못하고 일을 하지 않는다">
<defs><marker id="dl3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="292" rx="12"/>
<path class="line" d="M96,130 L150,130" marker-end="url(#dl3)"/>
<path class="line" d="M304,130 L278,130"/>
<path class="line" d="M256,122 L272,138 M272,122 L256,138"/>
<text class="chip" x="108" y="62">① A의 팻말 놓기</text>
<text class="chip" x="296" y="62">② B의 팻말 놓기</text>
<circle class="new" cx="62" cy="130" r="30"/><use class="ic" href="#i-user" x="42" y="110" width="40" height="40"/>
<circle class="box" cx="338" cy="130" r="30"/><use class="ic" href="#i-user" x="318" y="110" width="40" height="40"/>
<circle class="kafka" cx="200" cy="130" r="46"/><use class="ic" href="#i-desk" x="172" y="102" width="56" height="56"/>
<text class="big" x="62" y="188">앱 A</text><text class="chip" x="62" y="214">일을 해요</text>
<text class="big" x="338" y="188">앱 B</text><text class="chip" x="338" y="214">일을 안 해요</text>
<rect class="new" x="138" y="196" width="124" height="38" rx="8"/><use class="ic" href="#i-lock" x="148" y="204" width="22" height="22"/><text class="chip" x="214" y="215">A가 맡음</text>
<text class="big" x="200" y="262">공용 책상</text><text class="small" x="200" y="282">Redis</text>
</svg>
<ol class="steps">
<li>여러 서버가 함께 보는 잠금이 분산 락이에요</li>
<li>팻말(락)은 이름표(키) 하나에 담은 값이에요</li>
<li>못 놓은 앱이 할 일은 개발자가 코드로 정해요</li>
</ol>
</section>

<section class="slide">
<h3>확인과 놓기를 나누면 둘 다 일할 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 540" role="img" aria-label="팻말이 있는지 먼저 읽고 나중에 놓을 때의 순서 그림. 1 앱 A가 Redis에 팻말이 있는지 묻고 없다는 답을 받는다. 2 앱 B도 묻고 없다는 답을 받는다. 3 앱 A가 조건 없이 팻말을 놓는다. 4 앱 B도 조건 없이 놓아 A의 팻말을 덮어쓴다. 앱 A와 앱 B가 모두 일을 시작한다">
<defs><marker id="dl4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="532" rx="12"/>
<path class="line dash" d="M48,92 L48,486"/>
<path class="line dash" d="M200,92 L200,486"/>
<path class="line dash" d="M352,92 L352,486"/>
<circle class="box" cx="48" cy="40" r="22"/><use class="ic" href="#i-user" x="33" y="25" width="30" height="30"/>
<circle class="kafka" cx="200" cy="40" r="22"/><use class="ic" href="#i-desk" x="185" y="25" width="30" height="30"/>
<circle class="box" cx="352" cy="40" r="22"/><use class="ic" href="#i-user" x="337" y="25" width="30" height="30"/>
<text class="big" x="48" y="80">앱 A</text><text class="big" x="200" y="80">Redis</text><text class="big" x="352" y="80">앱 B</text>
<text class="chip" x="124" y="118">① 팻말 있어?</text>
<path class="line" d="M52,134 L196,134" marker-end="url(#dl4)"/>
<text class="small" x="124" y="160">답: 없어요</text>
<path class="line" d="M196,176 L52,176" marker-end="url(#dl4)"/>
<text class="chip" x="276" y="214">② 팻말 있어?</text>
<path class="line" d="M348,230 L204,230" marker-end="url(#dl4)"/>
<text class="small" x="276" y="256">답: 없어요</text>
<path class="line" d="M204,272 L348,272" marker-end="url(#dl4)"/>
<text class="chip" x="124" y="316">③ A의 팻말 놓기</text>
<path class="line" d="M52,332 L196,332" marker-end="url(#dl4)"/>
<text class="chip" x="276" y="390">④ B의 팻말 놓기</text><text class="small" x="276" y="412">A의 것을 덮어써요</text>
<path class="line" d="M348,430 L204,430" marker-end="url(#dl4)"/>
<text class="alert" x="200" y="514">A와 B가 모두 일을 시작해요</text>
</svg>
<ol class="steps">
<li>묻고 놓는 사이에 다른 앱이 끼어들 수 있어요</li>
<li>조건 없이 저장하면 남의 팻말도 덮어써요</li>
</ol>
</section>

<section class="slide">
<h3>SET NX는 확인과 놓기를 한 번에 해요</h3>
<svg class="dg" viewBox="0 0 400 390" role="img" aria-label="위아래 비교 그림. 둘 다 SET lock:mail 값 NX PX 30000 명령을 보낸다. 위는 먼저 온 앱 A다. 키가 없어서 Redis가 A의 값을 저장하고 OK라고 답한다. 아래는 뒤에 온 앱 B다. 키가 이미 있어서 Redis가 저장하지 않고 nil이라고 답한다. 키 이름과 값은 설명용 예시다">
<defs><marker id="dl5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="182" rx="12"/>
<text class="label center" x="200" y="26">먼저 온 앱 A: 키가 없어요</text>
<text class="small mono" x="200" y="54">SET lock:mail x7k2 NX PX 30000</text>
<path class="line" d="M94,102 L276,102" marker-end="url(#dl5)"/><text class="chip" x="185" y="86">① 놓기 요청</text>
<path class="line" d="M276,132 L94,132" marker-end="url(#dl5)"/><text class="chip" x="185" y="150">② 답: OK</text>
<circle class="new" cx="60" cy="116" r="26"/><use class="ic" href="#i-user" x="44" y="100" width="32" height="32"/>
<circle class="kafka" cx="320" cy="116" r="30"/><use class="ic" href="#i-desk" x="300" y="96" width="40" height="40"/>
<text class="chip" x="60" y="164">앱 A</text><text class="chip" x="316" y="166">x7k2 저장</text>
<rect class="line" x="4" y="198" width="392" height="188" rx="12"/>
<text class="label center" x="200" y="220">뒤에 온 앱 B: 키가 있어요</text>
<text class="small mono" x="200" y="248">SET lock:mail p9d4 NX PX 30000</text>
<path class="line" d="M94,298 L276,298" marker-end="url(#dl5)"/><text class="chip" x="185" y="282">① 놓기 요청</text>
<path class="line" d="M276,328 L94,328" marker-end="url(#dl5)"/><text class="chip" x="185" y="346">② 답: nil(실패)</text>
<circle class="box" cx="60" cy="312" r="26"/><use class="ic" href="#i-user" x="44" y="296" width="32" height="32"/>
<circle class="kafka" cx="320" cy="312" r="30"/><use class="ic" href="#i-desk" x="300" y="292" width="40" height="40"/>
<text class="chip" x="60" y="360">앱 B</text><text class="chip" x="316" y="364">x7k2 그대로</text>
</svg>
<ol class="steps">
<li>NX는 이름표(키)가 없을 때만 저장해요</li>
<li>PX 30000은 30000밀리초(30초) 뒤 지워요 (예시)</li>
<li>누구 팻말인지 알도록 매번 새 무작위 값을 넣어요</li>
</ol>
<p class="more">한 명령으로 값을 안전하게 바꾸는 이야기는 <a href="{{ '/2026/11/16/data-types/' | relative_url }}">2편 자료형</a>에서 봐요 · 참고: <a href="https://redis.io/docs/latest/commands/set/">Redis 공식 문서: SET</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">만료와 해제: 팻말은 때가 되면 치워요</h2>

<section class="slide">
<h3>보관 기한이 없으면 팻말이 계속 남아요</h3>
<svg class="dg" viewBox="0 0 400 340" role="img" aria-label="위아래 비교 그림. 둘 다 앱 A가 팻말을 놓은 뒤 멈춰서 스스로 치우지 못한다. 위는 보관 기한이 없어 팻말이 계속 남고 앱 B는 계속 거절된다. 아래는 보관 기한이 30초라서 Redis가 30초 뒤 팻말을 지우고 앱 B가 새 팻말을 놓는다">
<rect class="line" x="4" y="4" width="392" height="160" rx="12"/>
<text class="label center" x="200" y="28">보관 기한이 없을 때</text>
<circle class="bad" cx="60" cy="82" r="26"/><use class="ic" href="#i-outage" x="44" y="66" width="32" height="32"/>
<rect class="bad" x="138" y="62" width="124" height="40" rx="8"/><text class="chip" x="200" y="82">A가 맡음</text>
<circle class="box" cx="340" cy="82" r="26"/><use class="ic" href="#i-user" x="324" y="66" width="32" height="32"/>
<text class="chip" x="60" y="128">앱 A 멈춤</text><text class="chip" x="200" y="128">Redis에 남아요</text><text class="chip" x="340" y="128">앱 B</text>
<text class="alert" x="200" y="148">Redis가 B의 놓기를 계속 거절해요</text>
<rect class="line" x="4" y="176" width="392" height="160" rx="12"/>
<text class="label center" x="200" y="200">보관 기한이 30초일 때</text>
<circle class="bad" cx="60" cy="254" r="26"/><use class="ic" href="#i-outage" x="44" y="238" width="32" height="32"/>
<rect class="line dash" x="138" y="234" width="124" height="40" rx="8"/><text class="chip" x="200" y="254">팻말 없음</text>
<circle class="new" cx="340" cy="254" r="26"/><use class="ic" href="#i-user" x="324" y="238" width="32" height="32"/>
<text class="chip" x="60" y="300">앱 A 멈춤</text><text class="chip" x="200" y="300">Redis가 지워요</text><text class="chip" x="340" y="300">앱 B</text>
<text class="small" x="200" y="320">지운 뒤에는 B가 팻말을 놓을 수 있어요</text>
</svg>
<ol class="steps">
<li>팻말을 치워야 할 앱이 먼저 죽을 수 있어요</li>
<li>앞의 PX로 정한 시간이 보관 기한이에요</li>
<li>보관 기한(TTL)이 있으면 Redis가 대신 치워요</li>
</ol>
<p class="more">보관 기한은 <a href="{{ '/2026/11/16/why-cache/' | relative_url }}">1편 캐시</a>에서도 봤어요 · 참고: <a href="https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/">Redis 공식 문서: 분산 락</a></p>
</section>

<section class="slide">
<h3>일이 기한보다 길면 함께 일할 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 470" role="img" aria-label="순서 그림. 1 앱 A가 보관 기한 30초인 팻말을 놓고 일을 시작한다. 2 앱 A의 일이 30초를 넘긴다. 3 Redis가 팻말을 지운다. 앱 A는 이 사실을 모른다. 4 앱 B가 새 팻말을 놓는다. 5 앱 A와 앱 B가 동시에 같은 일을 한다. 시간은 설명용 예시다">
<defs><marker id="dl7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="462" rx="12"/>
<path class="line dash" d="M48,92 L48,408"/>
<path class="line dash" d="M200,92 L200,408"/>
<path class="line dash" d="M352,92 L352,408"/>
<circle class="box" cx="48" cy="40" r="22"/><use class="ic" href="#i-user" x="33" y="25" width="30" height="30"/>
<circle class="kafka" cx="200" cy="40" r="22"/><use class="ic" href="#i-desk" x="185" y="25" width="30" height="30"/>
<circle class="box" cx="352" cy="40" r="22"/><use class="ic" href="#i-user" x="337" y="25" width="30" height="30"/>
<text class="big" x="48" y="80">앱 A</text><text class="big" x="200" y="80">Redis</text><text class="big" x="352" y="80">앱 B</text>
<text class="chip" x="124" y="116">① A의 팻말 놓기</text>
<path class="line" d="M52,132 L196,132" marker-end="url(#dl7)"/>
<rect class="bad" x="24" y="164" width="190" height="40" rx="6"/><text class="chip" x="119" y="184">② A의 일이 길어져요</text>
<rect class="new" x="96" y="226" width="208" height="40" rx="6"/><text class="chip" x="200" y="246">③ 30초에 팻말이 지워져요</text>
<text class="chip" x="276" y="298">④ B의 팻말 놓기</text>
<path class="line" d="M348,314 L204,314" marker-end="url(#dl7)"/>
<rect class="bad blink" x="24" y="344" width="352" height="40" rx="6"/><text class="chip" x="200" y="364">⑤ A와 B가 동시에 일해요</text>
<text class="alert" x="200" y="438">A는 팻말이 사라진 걸 몰라요</text>
</svg>
<ol class="steps">
<li>기한은 일하는 시간보다 넉넉히 잡아요</li>
<li>넉넉히 잡아도 일이 더 길어질 수 있어요</li>
</ol>
<p class="more">일이 끝나기 전에 기한을 늘리는 방법(연장)도 있어요 · 참고: <a href="https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/">Redis 공식 문서: 분산 락(유효 시간과 연장)</a></p>
</section>

<section class="slide">
<h3>늦게 그냥 지우면 남의 팻말이 사라져요</h3>
<svg class="dg" viewBox="0 0 400 454" role="img" aria-label="위아래 비교 그림. 앱 A가 넣었던 값 x7k2의 팻말은 기한이 지나 사라졌고 지금 Redis에는 앱 B가 넣은 값 p9d4의 팻말이 있다. 일을 늦게 마친 앱 A가 팻말을 해제한다. 위는 그냥 지우라고 해서 B의 팻말이 사라진다. 아래는 값이 x7k2일 때만 지우라고 해서 B의 팻말이 남는다. 값은 설명용 예시다">
<defs><marker id="dl8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="box" x="4" y="4" width="392" height="52" rx="10"/><text class="chip" x="200" y="21">A의 팻말(x7k2)은 기한이 지나 사라졌고</text><text class="chip" x="200" y="41">지금은 B의 팻말(p9d4)이 있어요</text>
<rect class="line" x="4" y="66" width="392" height="184" rx="12"/>
<text class="label center" x="200" y="90">그냥 지워요 (DEL)</text>
<path class="line" d="M94,162 L220,162" marker-end="url(#dl8)"/><text class="chip" x="156" y="144">“지워”</text>
<circle class="box" cx="60" cy="162" r="26"/><use class="ic" href="#i-user" x="44" y="146" width="32" height="32"/>
<rect class="line" x="232" y="110" width="150" height="100" rx="10"/><text class="small" x="307" y="128">Redis</text>
<rect class="bad" x="244" y="146" width="126" height="48" rx="8"/><text class="chip" x="307" y="170">B의 팻말 삭제</text>
<text class="chip" x="60" y="210">늦은 앱 A</text>
<text class="alert" x="200" y="234">B가 일하는데 팻말이 없어져요</text>
<rect class="line" x="4" y="266" width="392" height="184" rx="12"/>
<text class="label center" x="200" y="290">A의 값 x7k2일 때만 지워요</text>
<path class="line" d="M94,362 L220,362" marker-end="url(#dl8)"/><text class="chip" x="156" y="344">“x7k2면 지워”</text>
<circle class="box" cx="60" cy="362" r="26"/><use class="ic" href="#i-user" x="44" y="346" width="32" height="32"/>
<rect class="line" x="232" y="310" width="150" height="100" rx="10"/><text class="small" x="307" y="328">Redis</text>
<rect class="new" x="244" y="346" width="126" height="48" rx="8"/><text class="chip" x="307" y="370">B의 값 p9d4</text>
<text class="chip" x="60" y="410">늦은 앱 A</text>
<text class="small" x="200" y="434">값이 달라서 Redis가 남겨 둬요</text>
</svg>
<ol class="steps">
<li>앱은 “내 값일 때만 지워”라고 요청해야 해요</li>
<li>Redis는 확인과 삭제를 한 번에 이어서 해요</li>
<li>Redis 8.4부터는 DELEX 명령으로 할 수 있어요</li>
</ol>
<p class="more"><code>DELEX lock:mail IFEQ x7k2</code> · 8.4 전에는 <a href="{{ '/2026/11/30/redis-transaction-lua-pipeline/' | relative_url }}">Lua 스크립트</a>(Redis 안에서 도는 짧은 코드)를 써요 · 참고: <a href="https://redis.io/docs/latest/commands/delex/">DELEX</a> · <a href="https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/">분산 락</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">한계: 팻말만으론 못 막을 때가 있어요</h2>

<section class="slide">
<h3>대표 책상이 바뀌면 팻말이 사라질 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 560" role="img" aria-label="위아래 두 칸 그림. 위는 대표가 멈추기 전이다. 1 앱 A가 대표 책상에 팻말을 놓는다. 2 대표 책상이 OK라고 답한다. 3 팻말이 복사 책상에 전해지기 전에 대표 책상이 멈춘다. 아래는 장애 전환 뒤다. 4 지킴이(Sentinel)가 팻말이 없는 복사 책상을 새 대표로 세운다. 5 앱 B가 새 대표에 팻말을 놓는다. 6 새 대표가 OK라고 답한다. 앱 A와 앱 B가 모두 팻말을 잡았다고 안다">
<defs><marker id="dl10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="266" rx="12"/>
<text class="label center" x="200" y="26">대표가 멈추기 전</text>
<text class="chip" x="124" y="62">① 팻말 놓기</text>
<path class="line" d="M86,78 L168,78" marker-end="url(#dl10)"/>
<path class="line" d="M168,98 L86,98" marker-end="url(#dl10)"/>
<text class="chip" x="124" y="116">② OK</text>
<circle class="new" cx="56" cy="88" r="26"/><use class="ic" href="#i-user" x="40" y="72" width="32" height="32"/>
<circle class="kafka" cx="200" cy="88" r="28"/><use class="ic" href="#i-desk" x="181" y="69" width="38" height="38"/>
<text class="chip" x="56" y="134">앱 A</text><text class="chip" x="296" y="78">대표 책상</text><text class="small" x="296" y="100">팻말 있음</text>
<path class="line dash" d="M200,120 L200,148"/>
<path class="line" d="M192,152 L208,168 M208,152 L192,168"/>
<text class="alert" x="104" y="162">③ 팻말 복사 전에 멈춰요</text>
<path class="line" d="M324,192 L224,106"/>
<text class="small" x="330" y="146">평소 연결</text>
<circle class="new" cx="200" cy="210" r="28"/><use class="ic" href="#i-desk" x="181" y="191" width="38" height="38"/>
<circle class="box" cx="344" cy="210" r="26"/><use class="ic" href="#i-user" x="328" y="194" width="32" height="32"/>
<text class="chip" x="108" y="202">복사 책상</text><text class="small" x="108" y="224">팻말 없음</text><text class="chip" x="344" y="252">앱 B</text>
<rect class="line" x="4" y="282" width="392" height="274" rx="12"/>
<text class="label center" x="200" y="306">장애 전환 뒤</text>
<circle class="new" cx="56" cy="358" r="26"/><use class="ic" href="#i-user" x="40" y="342" width="32" height="32"/>
<circle class="bad" cx="200" cy="358" r="28"/><use class="ic" href="#i-outage" x="181" y="339" width="38" height="38"/>
<text class="chip" x="56" y="404">앱 A</text><text class="chip" x="296" y="358">멈춘 옛 대표</text>
<path class="line" d="M86,358 L168,358"/>
<path class="line" d="M119,350 L135,366 M135,350 L119,366"/>
<text class="small" x="127" y="384">끊긴 연결</text>
<text class="chip" x="200" y="414">④ 지킴이가 새 대표를 세워요</text>
<text class="chip" x="108" y="460">새 대표</text><text class="small" x="108" y="482">팻말 없음</text>
<circle class="kafka" cx="200" cy="470" r="28"/><use class="ic" href="#i-desk" x="181" y="451" width="38" height="38"/>
<circle class="new" cx="344" cy="470" r="26"/><use class="ic" href="#i-user" x="328" y="454" width="32" height="32"/>
<text class="chip" x="274" y="442">⑤ 팻말 놓기</text>
<path class="line" d="M314,460 L232,460" marker-end="url(#dl10)"/>
<path class="line" d="M232,480 L314,480" marker-end="url(#dl10)"/>
<text class="chip" x="274" y="502">⑥ OK</text>
<text class="alert" x="200" y="534">A와 B 모두 자기가 맡았다고 알아요</text>
</svg>
<ol class="steps">
<li>대표는 기본적으로 복사를 안 기다리고 OK해요</li>
</ol>
<p class="more">지킴이(Sentinel)와 장애 전환은 <a href="{{ '/2026/11/29/redis-replication/' | relative_url }}">4편 복제와 Sentinel</a>에서 봐요 · 참고: <a href="https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/">Redis 공식 문서: 분산 락</a></p>
</section>

<section class="slide">
<h3>DB가 번호를 비교하면 늦은 저장을 막아요</h3>
<svg class="dg" viewBox="0 0 400 480" role="img" aria-label="순서 그림. 1 번호를 발급하는 락 장치가 앱 A에게 락과 번호 33을 주고 앱 A는 오래 멈춘다. 2 락의 기한이 지난 뒤 락 장치가 앱 B에게 락과 번호 34를 준다. 3 앱 B가 번호 34를 붙여 서고인 DB에 저장하고 DB는 마지막 번호 34를 기억한다. 4 깨어난 앱 A가 번호 33을 붙여 저장하려 하지만 DB가 34보다 작아 거절한다. 번호는 설명용 예시다">
<defs><marker id="dl11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="472" rx="12"/>
<rect class="bad" x="20" y="24" width="360" height="40" rx="6"/><text class="chip" x="200" y="44">① A가 락과 33을 받고 한참 얼어요</text>
<rect class="new" x="20" y="76" width="360" height="40" rx="6"/><text class="chip" x="200" y="96">② 락 기한 뒤 B가 락과 34를 받아요</text>
<text class="chip" x="158" y="150">③ B가 34로 저장</text>
<path class="line" d="M90,176 L274,220" marker-end="url(#dl11)"/>
<circle class="new" cx="60" cy="170" r="26"/><use class="ic" href="#i-user" x="44" y="154" width="32" height="32"/>
<text class="chip" x="60" y="216">앱 B</text>
<circle class="box" cx="320" cy="230" r="42"/><use class="ic" href="#i-stack" x="292" y="202" width="56" height="56"/>
<text class="big" x="320" y="298">서고</text><text class="small" x="320" y="320">DB (원본)</text><text class="chip" x="320" y="346">마지막 번호 34</text>
<text class="chip" x="190" y="380">④ A가 33으로 저장</text>
<path class="line" d="M90,350 L278,250" marker-end="url(#dl11)"/>
<path class="line" d="M176,292 L192,308 M192,292 L176,308"/>
<circle class="bad" cx="60" cy="356" r="26"/><use class="ic" href="#i-user" x="44" y="340" width="32" height="32"/>
<text class="chip" x="60" y="402">깨어난 앱 A</text>
<text class="alert" x="200" y="442">DB는 34보다 작은 33을 거절해요</text>
</svg>
<ol class="steps">
<li>락과 함께 주는 커지는 번호가 펜싱 토큰이에요</li>
<li>SET NX는 번호를 안 줘서 따로 설계해야 해요</li>
<li>개발자는 DB가 비교와 저장을 한 번에 하게 짜요</li>
</ol>
<p class="more">번호를 내주는 장치는 이 글의 SET NX 락에는 없어요 · 참고: <a href="https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html">Martin Kleppmann: 분산 락을 다루는 법(영문)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>겹쳐도 낭비로 끝나는 일에 써요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="좌우 비교 그림. 왼쪽 Redis 락이 잘 맞는 일은 같은 계산을 두 번 안 하기, 캐시 채우기, 통계 미리 만들기다. 오른쪽 락만 믿으면 안 되는 일은 돈 빼기, 재고 줄이기, 두 번 하면 되돌릴 수 없는 일이다">
<rect class="line" x="6" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="101" y="40">락이 잘 맞아요</text>
<rect class="kafka" x="20" y="66" width="162" height="34" rx="8"/><text class="chip" x="101" y="83">무거운 계산</text>
<rect class="kafka" x="20" y="112" width="162" height="34" rx="8"/><text class="chip" x="101" y="129">캐시 채우기</text>
<rect class="kafka" x="20" y="158" width="162" height="34" rx="8"/><text class="chip" x="101" y="175">통계 미리 만들기</text>
<rect class="line" x="204" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="299" y="40">락만 믿으면 위험</text>
<rect class="bad" x="218" y="66" width="162" height="34" rx="8"/><text class="chip" x="299" y="83">돈 빼기</text>
<rect class="bad" x="218" y="112" width="162" height="34" rx="8"/><text class="chip" x="299" y="129">재고 줄이기</text>
<rect class="bad" x="218" y="158" width="162" height="34" rx="8"/><text class="chip" x="299" y="175">되돌릴 수 없는 일</text>
</svg>
<ol class="steps">
<li>계산을 두 번 하는 낭비는 락으로 줄여요</li>
<li>돈과 재고는 DB에서도 틀리지 않게 막아요</li>
</ol>
<p class="more">참고: <a href="https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html">Martin Kleppmann: 효율용 락과 정확성용 락(영문)</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>두 번 하면 안 되는 일은 DB에서도 막아요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="DB에 중복을 허용하지 않는 칸을 두는 설계 예. 앱 A가 11월 정산이라는 이름을 먼저 기록하면 DB가 받아들인다. 뒤이어 앱 B가 같은 이름을 기록하려 하면 DB가 중복이라 거절한다">
<defs><marker id="dl13" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="292" rx="12"/>
<path class="line" d="M94,76 L258,130" marker-end="url(#dl13)"/>
<path class="line" d="M94,224 L258,170" marker-end="url(#dl13)"/>
<text class="chip" x="206" y="78">① A: “11월 정산”</text>
<text class="chip" x="206" y="230">② B: “11월 정산”</text>
<circle class="new" cx="60" cy="68" r="28"/><use class="ic" href="#i-user" x="42" y="50" width="36" height="36"/>
<circle class="box" cx="60" cy="232" r="28"/><use class="ic" href="#i-user" x="42" y="214" width="36" height="36"/>
<text class="big" x="60" y="118">앱 A</text><text class="big" x="60" y="190">앱 B</text>
<circle class="box" cx="310" cy="150" r="42"/><use class="ic" href="#i-stack" x="282" y="122" width="56" height="56"/>
<text class="big" x="310" y="218">서고</text><text class="small" x="310" y="240">DB (원본)</text>
<text class="small" x="310" y="50">DB가 A는 받아요</text>
<text class="alert" x="298" y="274">DB가 B는 거절</text>
</svg>
<ol class="steps">
<li>개발자가 같은 작업명은 한 번만 저장되게 정해요</li>
<li>정산 결과와 작업명은 함께 저장하거나 취소해요</li>
<li>메일은 DB 밖이라 이것만으론 다 못 막아요</li>
</ol>
<p class="more">한 번만 저장하는 규칙이 유일 제약이고 함께 저장하거나 취소하는 묶음이 트랜잭션이에요 · 같은 고민은 <a href="{{ '/2026/11/15/delivery-semantics/' | relative_url }}">Kafka 7편 전달 보장</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 그럼 처음의 메일 두 통은 어떻게 막나요?</summary>
<p>A. 락은 두 앱이 동시에 보내는 일을 줄여요. A가 끝내고 팻말을 지운 뒤 B가 늦게 오면 B도 락을 잡으니 이미 보냈는지 DB 기록을 확인해야 해요. 메일을 보낸 직후 기록 전에 앱이 멈추면 또 보낼 수 있어서, 락과 DB 기록만으로 딱 한 번을 보장하진 못해요.</p>
</details>
</aside>
</div>
</div>

</div>
