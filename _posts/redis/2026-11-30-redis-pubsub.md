---
layout: post
title: "서버가 두 대면 채팅이 왜 안 갈까? 안내 방송으로 보는 Redis Pub/Sub"
description: "Redis Pub/Sub이 무엇이고 왜 필요한지, 웹소켓 채팅 서버 여러 대를 잇는 흐름, 메시지가 저장되지 않아 사라지는 경우, Redis Streams와 다른 점, 언제 쓰고 무엇을 조심하는지를 그림으로 설명합니다."
date: 2026-11-30 21:00:00 +0900
series: redis
episode: 6
summary: "Pub/Sub은 공용 책상(Redis)의 안내 방송이에요. 지금 듣겠다고 신청해 둔 연결에 소식을 바로 보내지만 보관하지는 않아요."
youtube: iOCYm_ey7GQ
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-desk=lamp-desk, i-stack=library-big, i-phone=smartphone, i-outage=zap-off -->
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-desk" viewBox="0 0 24 24"><path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/><path d="m14.207 4.793-3.414 3.414"/><path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/></symbol>
<symbol id="i-stack" viewBox="0 0 24 24"><rect width="8" height="18" x="3" y="3" rx="1"/><path d="M7 3v18"/><path d="M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z"/></symbol>
<symbol id="i-phone" viewBox="0 0 24 24"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></symbol>
<symbol id="i-outage" viewBox="0 0 24 24"><path d="M10.513 4.856 13.12 2.17a.5.5 0 0 1 .86.46l-1.377 4.317"/><path d="M15.656 10H20a1 1 0 0 1 .78 1.63l-1.72 1.773"/><path d="M16.273 16.273 10.88 21.83a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14H4a1 1 0 0 1-.78-1.63l4.507-4.643"/><path d="m2 2 20 20"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 소식이 옆 서버에 못 가요</h2>

<section class="slide">
<h3>서버가 두 대면 채팅이 옆 서버에 못 가요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="민지의 화면은 채팅 서버인 앱 A에, 준호의 화면은 다른 채팅 서버인 앱 B에 웹소켓으로 연결돼 있다. 민지가 보낸 안녕은 앱 A까지 가지만 앱 A에서 앱 B로 가는 길이 없어 중간에서 끊기고 준호는 받지 못한다. 이름은 설명용 예시다">
<defs><marker id="ps1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="282" rx="12"/>
<path class="line" d="M80,98 L80,172" marker-end="url(#ps1)"/>
<text class="chip" x="92" y="136" style="text-anchor:start">“안녕”</text>
<path class="line" d="M320,98 L320,176"/>
<text class="chip" x="308" y="136" style="text-anchor:end">웹소켓 연결</text>
<path class="line dash" d="M112,208 L184,208"/>
<path class="line" d="M192,200 L208,216 M208,200 L192,216"/>
<circle class="box" cx="80" cy="50" r="24"/><use class="ic" href="#i-phone" x="64" y="34" width="32" height="32"/>
<circle class="box" cx="320" cy="50" r="24"/><use class="ic" href="#i-phone" x="304" y="34" width="32" height="32"/>
<text class="chip" x="80" y="86">민지 화면</text><text class="chip" x="320" y="86">준호 화면</text>
<circle class="box" cx="80" cy="208" r="30"/><use class="ic" href="#i-user" x="60" y="188" width="40" height="40"/>
<circle class="box" cx="320" cy="208" r="30"/><use class="ic" href="#i-user" x="300" y="188" width="40" height="40"/>
<text class="big" x="80" y="256">앱 A</text><text class="small" x="80" y="274">채팅 서버</text>
<text class="big" x="320" y="256">앱 B</text><text class="small" x="320" y="274">채팅 서버</text>
<text class="alert" x="200" y="182">못 넘어가요</text>
</svg>
<ol class="steps">
<li>웹소켓 연결은 서버 한 대와 이어져요</li>
<li>앱 A에는 준호에게 가는 연결이 없어요</li>
</ol>
<p class="more">화면과 서버를 잇는 웹소켓은 <a href="{{ '/2026/11/23/websocket/' | relative_url }}">네트워크 6편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>서버끼리 직접 알리면 관리할 선이 늘어요</h3>
<svg class="dg" viewBox="0 0 400 380" role="img" aria-label="위아래 비교 그림. 위는 채팅 서버가 두 대라 서버끼리 잇는 선이 하나다. 아래는 서버가 네 대라 모든 서버를 서로 이으면 선이 여섯 개가 된다">
<rect class="line" x="4" y="4" width="392" height="128" rx="12"/>
<text class="label center" x="200" y="28">서버 2대: 선 1개</text>
<path class="line" d="M108,80 L292,80"/>
<circle class="box" cx="80" cy="80" r="24"/><use class="ic" href="#i-user" x="64" y="64" width="32" height="32"/>
<circle class="box" cx="320" cy="80" r="24"/><use class="ic" href="#i-user" x="304" y="64" width="32" height="32"/>
<text class="chip" x="80" y="118">앱 A</text><text class="chip" x="320" y="118">앱 B</text>
<rect class="line" x="4" y="142" width="392" height="234" rx="12"/>
<text class="label center" x="200" y="166">서버 4대: 선 6개</text>
<path class="line" d="M108,206 L292,206"/>
<path class="line" d="M108,314 L292,314"/>
<path class="line" d="M80,234 L80,286"/>
<path class="line" d="M320,234 L320,286"/>
<path class="line" d="M102,224 L298,296"/>
<path class="line" d="M298,224 L102,296"/>
<circle class="box" cx="80" cy="206" r="24"/><use class="ic" href="#i-user" x="64" y="190" width="32" height="32"/>
<circle class="box" cx="320" cy="206" r="24"/><use class="ic" href="#i-user" x="304" y="190" width="32" height="32"/>
<circle class="new" cx="80" cy="314" r="24"/><use class="ic" href="#i-user" x="64" y="298" width="32" height="32"/>
<circle class="new" cx="320" cy="314" r="24"/><use class="ic" href="#i-user" x="304" y="298" width="32" height="32"/>
<text class="chip" x="40" y="206">앱 A</text><text class="chip" x="360" y="206">앱 B</text>
<text class="chip" x="80" y="356">앱 C</text><text class="chip" x="320" y="356">앱 D</text>
</svg>
<ol class="steps">
<li>앱은 다른 앱의 주소를 모두 알아야 해요</li>
<li>서버가 늘면 앱마다 주소 목록을 고쳐요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">안내 방송: 책상이 대신 전해요</h2>

<section class="slide">
<h3>Pub/Sub은 책상의 안내 방송이에요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="알리는 쪽인 앱 A가 공용 책상 Redis의 방1 채널에 안녕을 보내면, 방1을 구독해 둔 앱 B와 앱 C에 Redis가 같은 안녕을 보낸다. 채널 이름은 설명용 예시다">
<defs><marker id="ps3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="292" rx="12"/>
<path class="line" d="M92,140 L154,140" marker-end="url(#ps3)"/>
<text class="chip" x="123" y="122">“안녕”</text>
<path class="line" d="M240,118 L308,76" marker-end="url(#ps3)"/>
<path class="line" d="M240,162 L308,206" marker-end="url(#ps3)"/>
<text class="chip" x="290" y="140">같은 “안녕”</text>
<circle class="box" cx="58" cy="140" r="30"/><use class="ic" href="#i-user" x="38" y="120" width="40" height="40"/>
<text class="big" x="58" y="196">앱 A</text><text class="small" x="58" y="216">발행</text>
<circle class="kafka" cx="200" cy="140" r="44"/><use class="ic" href="#i-desk" x="174" y="114" width="52" height="52"/>
<text class="big" x="200" y="210">공용 책상</text><text class="small" x="200" y="230">Redis</text><text class="chip" x="200" y="256">방1 채널</text>
<circle class="new" cx="338" cy="58" r="30"/><use class="ic" href="#i-user" x="318" y="38" width="40" height="40"/>
<text class="big" x="338" y="106">앱 B</text><text class="small" x="338" y="124">구독</text>
<circle class="new" cx="338" cy="224" r="30"/><use class="ic" href="#i-user" x="318" y="204" width="40" height="40"/>
<text class="big" x="338" y="270">앱 C</text><text class="small" x="338" y="288">구독</text>
</svg>
<ol class="steps">
<li>듣는 앱은 방송 이름(채널)을 구독해요 (SUBSCRIBE)</li>
<li>알리는 앱은 채널에 발행해요 (PUBLISH)</li>
<li>알리는 앱은 누가 듣는지 몰라도 돼요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/pubsub/">Redis 공식 문서: Pub/Sub</a></p>
</section>

<section class="slide">
<h3>구독한 채널의 소식만 받아요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="앱 B는 방1 채널만, 앱 C는 방1과 방2 채널을 구독해 뒀다. 앱 A가 Redis의 방2 채널에 보낸 소식은 앱 C에게만 가고 앱 B에게는 가지 않는다. 채널 이름은 설명용 예시다">
<defs><marker id="ps4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="312" rx="12"/>
<path class="line" d="M200,78 L200,118" marker-end="url(#ps4)"/>
<text class="chip" x="212" y="98" style="text-anchor:start">방2에 보내요</text>
<path class="line" d="M236,188 L306,224" marker-end="url(#ps4)"/>
<text class="chip" x="326" y="188">방2 소식</text>
<circle class="box" cx="200" cy="46" r="28"/><use class="ic" href="#i-user" x="182" y="28" width="36" height="36"/>
<text class="big" x="262" y="46">앱 A</text>
<circle class="kafka" cx="200" cy="164" r="40"/><use class="ic" href="#i-desk" x="176" y="140" width="48" height="48"/>
<text class="big" x="200" y="228">Redis</text>
<circle class="box" cx="68" cy="236" r="26"/><use class="ic" href="#i-user" x="52" y="220" width="32" height="32"/>
<text class="big" x="68" y="278">앱 B</text><text class="chip" x="68" y="300">방1만 구독</text>
<text class="small" x="68" y="194">안 받아요</text>
<circle class="new" cx="332" cy="236" r="26"/><use class="ic" href="#i-user" x="316" y="220" width="32" height="32"/>
<text class="big" x="332" y="278">앱 C</text><text class="chip" x="326" y="300">방1·방2 구독</text>
</svg>
<ol class="steps">
<li>채널은 소식을 나누는 방송 이름이에요</li>
<li>채널에 보낸 소식은 키에 저장되지 않아요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/pubsub/#database--scoping">Redis 공식 문서: Pub/Sub과 키 공간</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>웹소켓과 Pub/Sub은 맡는 길이 달라요</h3>
<svg class="dg" viewBox="0 0 400 480" role="img" aria-label="앱 B가 방1 채널을 미리 구독해 둔 상태의 순서 그림. 1 민지 화면이 앱 A에 안녕을 보낸다. 이 구간은 웹소켓이다. 2 앱 A가 Redis의 방1 채널에 안녕을 보낸다. 3 Redis가 방1을 구독한 앱 B에 안녕을 보낸다. 2와 3은 Pub/Sub 구간이다. 4 앱 B가 준호 화면에 안녕을 보낸다. 이 구간은 웹소켓이다">
<defs><marker id="ps5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="472" rx="12"/>
<path class="line" d="M60,74 L60,126" marker-end="url(#ps5)"/>
<path class="line" d="M60,182 L60,228" marker-end="url(#ps5)"/>
<path class="line" d="M60,292 L60,338" marker-end="url(#ps5)"/>
<path class="line" d="M60,394 L60,414" marker-end="url(#ps5)"/>
<circle class="box" cx="60" cy="46" r="26"/><use class="ic" href="#i-phone" x="44" y="30" width="32" height="32"/>
<circle class="box" cx="60" cy="154" r="26"/><use class="ic" href="#i-user" x="44" y="138" width="32" height="32"/>
<circle class="kafka" cx="60" cy="260" r="30"/><use class="ic" href="#i-desk" x="40" y="240" width="40" height="40"/>
<circle class="new" cx="60" cy="366" r="26"/><use class="ic" href="#i-user" x="44" y="350" width="32" height="32"/>
<circle class="box" cx="60" cy="442" r="24"/><use class="ic" href="#i-phone" x="44" y="426" width="32" height="32"/>
<text class="big" x="104" y="46" style="text-anchor:start">민지 화면</text>
<text class="chip" x="104" y="102" style="text-anchor:start">① 민지 화면이 앱 A에 보내요 (웹소켓)</text>
<text class="big" x="104" y="154" style="text-anchor:start">앱 A</text>
<text class="chip" x="104" y="206" style="text-anchor:start">② 앱 A가 방1에 발행해요 (Pub/Sub)</text>
<text class="big" x="104" y="260" style="text-anchor:start">Redis</text>
<text class="chip" x="104" y="316" style="text-anchor:start">③ Redis가 앱 B에 보내요 (Pub/Sub)</text>
<text class="big" x="104" y="356" style="text-anchor:start">앱 B</text><text class="small" x="104" y="378" style="text-anchor:start">방1을 미리 구독해 뒀어요</text>
<text class="chip" x="104" y="410" style="text-anchor:start">④ 앱 B가 준호 화면에 보내요 (웹소켓)</text>
<text class="big" x="104" y="450" style="text-anchor:start">준호 화면</text>
<circle class="packet" r="5"><animateMotion dur="3.2s" repeatCount="indefinite" path="M60,74 L60,414"/></circle>
</svg>
<ol class="steps">
<li>Pub/Sub은 서버 사이를 이어 줘요</li>
<li>화면에 보내는 일은 앱이 웹소켓으로 해요</li>
</ol>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 준호가 답장하려면 앱 A도 구독해야 하나요?</summary>
<p>A. 네, 답장을 받으려면 앱 A도 방1을 구독해요. 그러면 앱 A는 자기가 발행한 소식도 받으니 보낸 화면에 어떻게 보여 줄지는 앱이 정해요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">놓침: 방송은 다시 틀지 않아요</h2>

<section class="slide">
<h3>연결이 끊긴 동안의 소식은 다시 안 와요</h3>
<svg class="dg" viewBox="0 0 400 470" role="img" aria-label="방1을 구독한 앱 B와 Redis의 순서 그림. 1 앱 A가 발행한 소식 1을 Redis가 앱 B에 전한다. 2 앱 B의 연결이 끊긴다. 3 앱 A가 발행한 소식 2는 앱 B에 가지 못하고 Redis에 보관되지도 않는다. 4 앱 B가 다시 연결한다. 5 앱 B가 방1을 다시 구독한다. 6 Redis는 앱 A가 새로 발행한 소식 3만 전한다. 소식 번호는 설명용 예시다">
<defs><marker id="ps6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="462" rx="12"/>
<path class="line dash" d="M50,96 L50,452"/>
<path class="line dash" d="M350,96 L350,452"/>
<circle class="kafka" cx="50" cy="42" r="24"/><use class="ic" href="#i-desk" x="34" y="26" width="32" height="32"/>
<circle class="box" cx="350" cy="42" r="24"/><use class="ic" href="#i-user" x="334" y="26" width="32" height="32"/>
<text class="big" x="50" y="82">Redis</text><text class="big" x="350" y="82">앱 B</text>
<path class="line" d="M54,132 L344,132" marker-end="url(#ps6)"/><text class="chip" x="200" y="116">① 앱 A의 소식 1을 Redis가 전해요</text>
<rect class="bad" x="90" y="160" width="220" height="32" rx="6"/><text class="chip" x="200" y="176">② 앱 B의 연결이 끊겨요</text>
<text class="chip" x="200" y="222">③ 앱 A의 소식 2는 못 가요</text>
<path class="line dash" d="M54,240 L270,240"/>
<path class="line" d="M278,232 L294,248 M294,232 L278,248"/>
<text class="alert" x="200" y="262">Redis는 소식 2를 남기지 않아요</text>
<rect class="box" x="90" y="288" width="220" height="32" rx="6"/><text class="chip" x="200" y="304">④ 앱 B가 다시 연결해요</text>
<path class="line" d="M346,372 L56,372" marker-end="url(#ps6)"/><text class="chip" x="200" y="356">⑤ 앱 B가 방1을 다시 구독해요</text>
<path class="line" d="M54,432 L344,432" marker-end="url(#ps6)"/><text class="chip" x="200" y="416">⑥ Redis는 새 소식 3만 전해요</text>
</svg>
<ol class="steps">
<li>끊긴 동안의 소식은 다시 구독해도 안 와요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/pubsub/#delivery-semantics">Redis 공식 문서: 전달 보장(at-most-once)</a></p>
</section>

<section class="slide">
<h3>답이 1이어도 처리됐다는 뜻은 아니에요</h3>
<svg class="dg" viewBox="0 0 400 340" role="img" aria-label="위아래 비교 그림. 위는 구독한 앱이 없을 때다. 1 앱 A가 Redis에 발행하면 2 Redis는 0이라고 답하고 그 소식은 아무에게도 가지 않는다. 아래는 앱 B가 구독한 때다. 1 앱 A가 발행하면 2 Redis가 앱 B에 소식을 보내고 3 앱 A에 1이라고 답한다. 4 앱 B가 처리에 실패해도 앱 A는 알 수 없다">
<defs><marker id="ps7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="144" rx="12"/>
<text class="label center" x="200" y="26">구독한 앱이 없을 때</text>
<path class="line" d="M86,72 L174,72" marker-end="url(#ps7)"/><text class="chip" x="130" y="56">① 발행</text>
<path class="line" d="M174,92 L86,92" marker-end="url(#ps7)"/><text class="chip" x="130" y="110">② 답: 0</text>
<circle class="box" cx="56" cy="82" r="24"/><use class="ic" href="#i-user" x="40" y="66" width="32" height="32"/>
<circle class="kafka" cx="204" cy="82" r="24"/><use class="ic" href="#i-desk" x="188" y="66" width="32" height="32"/>
<text class="chip" x="56" y="128">앱 A</text><text class="chip" x="204" y="128">Redis</text>
<text class="small" x="318" y="82">보낼 곳이 없어요</text>
<rect class="line" x="4" y="158" width="392" height="178" rx="12"/>
<text class="label center" x="200" y="180">앱 B가 구독했을 때</text>
<path class="line" d="M86,230 L174,230" marker-end="url(#ps7)"/><text class="chip" x="130" y="214">① 발행</text>
<path class="line" d="M232,238 L312,238" marker-end="url(#ps7)"/><text class="chip" x="272" y="220">② 소식</text>
<path class="line" d="M174,250 L86,250" marker-end="url(#ps7)"/><text class="chip" x="130" y="268">③ 답: 1</text>
<circle class="box" cx="56" cy="240" r="24"/><use class="ic" href="#i-user" x="40" y="224" width="32" height="32"/>
<circle class="kafka" cx="204" cy="240" r="24"/><use class="ic" href="#i-desk" x="188" y="224" width="32" height="32"/>
<circle class="bad" cx="342" cy="240" r="24"/><use class="ic" href="#i-outage" x="326" y="224" width="32" height="32"/>
<text class="chip" x="56" y="294">앱 A</text><text class="chip" x="204" y="294">Redis</text><text class="chip" x="342" y="294">앱 B</text>
<text class="alert" x="300" y="320">④ 앱 B가 처리에 실패해요</text>
</svg>
<ol class="steps">
<li>답 숫자는 Redis가 소식을 보낸 연결 수예요</li>
<li>앱 B가 처리에 실패해도 재전송은 없어요</li>
<li>앱 A는 앱 B의 처리 결과를 몰라요</li>
</ol>
<p class="more">Redis 여러 대(Cluster)라면 발행을 받은 서버에 붙은 연결만 세요 · 참고: <a href="https://redis.io/docs/latest/commands/publish/">Redis 공식 문서: PUBLISH</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">비교: 남겨야 하면 Streams를 봐요</h2>

<section class="slide">
<h3>Pub/Sub과 달리 Streams는 기록을 남겨요</h3>
<svg class="dg" viewBox="0 0 400 390" role="img" aria-label="위아래 비교 그림. 둘 다 소식 2가 올 때 앱 B가 끊겨 있었다. 위 Pub/Sub은 Redis에 남은 소식이 없어 돌아온 앱 B가 소식 2를 받지 못한다. 아래 Streams는 Redis의 키에 소식 1, 2, 3이 번호순으로 남아 있다. 돌아온 앱 B가 1번 다음을 달라고 요청하면 Redis가 소식 2와 3을 준다. 번호는 설명용 예시다">
<defs><marker id="ps8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="150" rx="12"/>
<text class="label center" x="200" y="28">Pub/Sub: 흘려보내요</text>
<rect class="line dash" x="30" y="52" width="210" height="46" rx="8"/><text class="small" x="135" y="75">Redis에 남은 소식이 없어요</text>
<circle class="bad" cx="336" cy="75" r="24"/><use class="ic" href="#i-user" x="320" y="59" width="32" height="32"/>
<text class="chip" x="336" y="116">돌아온 앱 B</text>
<text class="alert" x="200" y="138">앱 B는 소식 2를 못 받아요</text>
<rect class="line" x="4" y="164" width="392" height="222" rx="12"/>
<text class="label center" x="200" y="188">Streams: Redis 키에 남아요</text>
<rect class="line" x="20" y="206" width="206" height="90" rx="10"/>
<rect class="new" x="30" y="220" width="56" height="42" rx="8"/><text class="chip" x="58" y="241">소식 1</text>
<rect class="new" x="95" y="220" width="56" height="42" rx="8"/><text class="chip" x="123" y="241">소식 2</text>
<rect class="new" x="160" y="220" width="56" height="42" rx="8"/><text class="chip" x="188" y="241">소식 3</text>
<text class="small" x="123" y="280">Redis · 앱 A가 적어요</text>
<path class="line" d="M306,230 L232,230" marker-end="url(#ps8)"/><text class="chip" x="270" y="214">요청</text>
<path class="line" d="M232,258 L306,258" marker-end="url(#ps8)"/><text class="chip" x="270" y="278">소식 2·3</text>
<circle class="box" cx="336" cy="244" r="24"/><use class="ic" href="#i-user" x="320" y="228" width="32" height="32"/>
<text class="chip" x="336" y="306">돌아온 앱 B</text>
<text class="chip" x="200" y="338">① 앱 B가 1번 다음을 달라고 해요</text>
<text class="chip" x="200" y="364">② Redis가 소식 2와 3을 줘요</text>
</svg>
<ol class="steps">
<li>Streams는 기록을 쌓는 Redis 자료형이에요</li>
<li>보관 개수를 제한하면 옛 기록이 지워져요</li>
</ol>
<p class="more">남은 기록이 서버 고장에도 살아남는지는 <a href="{{ '/2026/11/25/redis-persistence/' | relative_url }}">3편 저장</a>과 <a href="{{ '/2026/11/29/redis-replication/' | relative_url }}">4편 복제</a>에 달려요 · 별도 시스템에 소식을 남기는 방법은 <a href="{{ '/2026/11/15/why-kafka/' | relative_url }}">Kafka 1편</a> · 참고: <a href="https://redis.io/docs/latest/develop/data-types/streams/">Redis 공식 문서: Streams</a></p>
</section>

<section class="slide">
<h3>Streams의 컨슈머 그룹은 처리 확인을 받아요</h3>
<svg class="dg" viewBox="0 0 400 470" role="img" aria-label="컨슈머 그룹으로 읽는 일하는 앱과 Redis의 순서 그림. 1 앱이 Redis에 새 일을 요청한다. 2 Redis가 건넬 기록을 대기 목록에 올린다. 3 Redis가 앱에 기록을 준다. 4 앱이 일을 처리한다. 5 앱이 Redis에 처리 확인을 보낸다. 6 Redis가 대기 목록에서 뺀다. Streams의 기록은 지워지지 않는다">
<defs><marker id="ps9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="462" rx="12"/>
<path class="line dash" d="M50,96 L50,452"/>
<path class="line dash" d="M350,96 L350,452"/>
<circle class="kafka" cx="50" cy="42" r="24"/><use class="ic" href="#i-desk" x="34" y="26" width="32" height="32"/>
<circle class="box" cx="350" cy="42" r="24"/><use class="ic" href="#i-user" x="334" y="26" width="32" height="32"/>
<text class="big" x="50" y="82">Redis</text><text class="big" x="350" y="82">일하는 앱</text>
<path class="line" d="M346,132 L56,132" marker-end="url(#ps9)"/><text class="chip" x="200" y="116">① 앱이 새 일을 달라고 해요</text>
<rect class="new" x="80" y="156" width="240" height="32" rx="6"/><text class="chip" x="200" y="172">② Redis가 대기 목록에 올려요</text>
<path class="line" d="M54,236 L344,236" marker-end="url(#ps9)"/><text class="chip" x="200" y="220">③ Redis가 앱에 기록을 줘요</text>
<rect class="box" x="80" y="260" width="240" height="32" rx="6"/><text class="chip" x="200" y="276">④ 앱이 일을 처리해요</text>
<path class="line" d="M346,344 L56,344" marker-end="url(#ps9)"/><text class="chip" x="200" y="328">⑤ 앱이 확인을 보내요 (XACK)</text>
<rect class="new" x="80" y="368" width="240" height="32" rx="6"/><text class="chip" x="200" y="384">⑥ Redis가 대기 목록에서 빼요</text>
<text class="small" x="200" y="428">Streams의 기록은 그대로예요</text>
</svg>
<ol class="steps">
<li>묶인 앱들(컨슈머 그룹)은 새 일을 나눠 받아요</li>
<li>확인 안 한 일은 앱이 다시 가져올 때까지 남아요</li>
<li>이미 처리했던 일이면 두 번 하게 돼요</li>
</ol>
<p class="more">두 번 처리되는 문제는 <a href="{{ '/2026/11/15/delivery-semantics/' | relative_url }}">Kafka 7편 전달 보장</a>과 같은 고민이에요 · 참고: <a href="https://redis.io/docs/latest/develop/data-types/streams/#consumer-groups">Redis 공식 문서: 컨슈머 그룹</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="왼쪽 이럴 때 써요 카드에는 접속 중인 화면에 알림, 채팅을 옆 서버에 전달, 놓쳐도 괜찮은 소식이 있고 오른쪽 이럴 땐 안 써요 카드에는 결제나 주문 처리, 나중에 켜도 받아야 함, 한 앱만 일해야 함이 있다">
<rect class="line" x="6" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="101" y="40">이럴 때 써요</text>
<rect class="kafka" x="20" y="66" width="162" height="34" rx="8"/><text class="chip" x="101" y="83">지금 화면에 알려요</text>
<rect class="kafka" x="20" y="112" width="162" height="34" rx="8"/><text class="chip" x="101" y="129">옆 서버로 넘겨요</text>
<rect class="kafka" x="20" y="158" width="162" height="34" rx="8"/><text class="chip" x="101" y="175">놓쳐도 괜찮아요</text>
<rect class="line" x="204" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="299" y="40">이럴 땐 안 써요</text>
<rect class="bad" x="218" y="66" width="162" height="34" rx="8"/><text class="chip" x="299" y="83">결제를 처리해요</text>
<rect class="bad" x="218" y="112" width="162" height="34" rx="8"/><text class="chip" x="299" y="129">나중에도 받아야 해요</text>
<rect class="bad" x="218" y="158" width="162" height="34" rx="8"/><text class="chip" x="299" y="175">한 앱만 일해야 해요</text>
</svg>
<ol class="steps">
<li>같은 채널을 구독하면 모두 같은 걸 받아요</li>
<li>그래서 일 하나를 한 앱에만 맡기지 못해요</li>
<li>나중에도 받아야 하면 방송만으론 안 돼요</li>
</ol>
</section>

<section class="slide">
<h3>놓치면 안 되는 채팅은 먼저 저장해요</h3>
<svg class="dg" viewBox="0 0 400 440" role="img" aria-label="순서 그림. 1 앱 A가 채팅을 원본 보관소인 DB 서고에 먼저 저장한다. 2 저장한 뒤 앱 A가 Redis에 발행한다. 3 앱 B가 접속 중이면 Redis가 바로 전한다. 4 앱 B가 끊겼다가 돌아오면 다시 구독한 뒤 Redis가 아니라 DB에 빠진 채팅을 요청한다. 5 DB가 빠진 채팅을 앱 B에 준다">
<defs><marker id="ps11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="432" rx="12"/>
<path class="line" d="M70,126 L70,236" marker-end="url(#ps11)"/>
<text class="chip" x="82" y="180" style="text-anchor:start">① 앱 A가 저장해요</text>
<path class="line" d="M104,90 L294,90" marker-end="url(#ps11)"/>
<text class="chip" x="200" y="72">② 앱 A가 발행해요</text>
<path class="line" d="M330,126 L330,236" marker-end="url(#ps11)"/>
<text class="chip" x="318" y="180" style="text-anchor:end">③ Redis가 전해요</text>
<path class="line dash" d="M294,258 L108,258" marker-end="url(#ps11)"/><text class="chip" x="200" y="242">④ 다시 구독 후 요청</text>
<path class="line" d="M108,284 L294,284" marker-end="url(#ps11)"/><text class="chip" x="200" y="304">⑤ 빠진 채팅</text>
<text class="big" x="70" y="34">앱 A</text>
<circle class="box" cx="70" cy="90" r="24"/><use class="ic" href="#i-user" x="54" y="74" width="32" height="32"/>
<text class="big" x="330" y="34">Redis</text>
<circle class="kafka" cx="330" cy="90" r="24"/><use class="ic" href="#i-desk" x="314" y="74" width="32" height="32"/>
<circle class="new" cx="70" cy="270" r="30"/><use class="ic" href="#i-stack" x="50" y="250" width="40" height="40"/>
<text class="big" x="70" y="324">서고</text><text class="small" x="70" y="346">DB (원본)</text>
<circle class="box" cx="330" cy="270" r="30"/><use class="ic" href="#i-user" x="310" y="250" width="40" height="40"/>
<text class="big" x="330" y="324">앱 B</text>
<text class="chip" x="200" y="378">③은 앱 B가 접속 중일 때예요</text>
<text class="chip" x="200" y="408">④⑤는 앱 B가 끊겼다 돌아왔을 때예요</text>
</svg>
<ol class="steps">
<li>채팅마다 번호를 붙여 DB에 저장해요 (설계 예)</li>
<li>앱 B는 마지막으로 받은 번호 뒤를 요청해요</li>
<li>같은 번호를 또 받으면 한 번만 보여 줘요</li>
</ol>
</section>

<section class="slide">
<h3>느리게 받는 앱은 연결이 끊길 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="앱 A는 소식을 빠르게 발행하는데 앱 B는 천천히 받는다. 아직 못 보낸 소식이 Redis의 앱 B 연결 몫 메모리에 쌓이고, 정한 한도를 넘으면 Redis가 앱 B의 연결을 끊는다">
<defs><marker id="ps12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="212" rx="12"/>
<path class="line" d="M78,86 L122,86" marker-end="url(#ps12)"/>
<text class="chip" x="100" y="64">빠르게</text>
<rect class="bad blink" x="130" y="56" width="150" height="60" rx="8"/><text class="chip" x="205" y="76">못 보낸 소식이</text><text class="chip" x="205" y="98">계속 쌓여요</text>
<path class="line" d="M284,86 L322,86" marker-end="url(#ps12)"/>
<text class="chip" x="304" y="42">천천히</text>
<circle class="box" cx="48" cy="86" r="24"/><use class="ic" href="#i-user" x="32" y="70" width="32" height="32"/>
<circle class="bad" cx="354" cy="86" r="28"/><use class="ic" href="#i-user" x="336" y="68" width="36" height="36"/>
<text class="big" x="48" y="140">앱 A</text><text class="big" x="354" y="140">앱 B</text>
<text class="small" x="205" y="140">Redis가 못 보낸 칸</text>
<text class="alert" x="200" y="196">한도를 넘으면 Redis가 앱 B의 연결을 끊어요</text>
</svg>
<ol class="steps">
<li>못 보낸 소식은 Redis 메모리를 차지해요</li>
<li>못 보낸 양이 32MB가 되면 바로 끊어요</li>
<li>8MB를 넘긴 채 60초가 가도 끊어요</li>
</ol>
<p class="more">위 숫자는 Redis 8.0 기본값이고 설정으로 바꿔요 (client-output-buffer-limit pubsub) · 참고: <a href="https://redis.io/docs/latest/develop/reference/clients/#output-buffer-limits">Redis 공식 문서: 출력 버퍼 한도</a> · <a href="https://raw.githubusercontent.com/redis/redis/8.0/redis.conf">Redis 8.0 redis.conf</a></p>
</section>
</div>

</div>
