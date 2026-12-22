---
layout: post
design: night
product_ui: true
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
{% include redis-art.html %}
<marker id="ps-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker>
<symbol id="ps-bubble" viewBox="0 0 110 42" preserveAspectRatio="none">
<path class="rd-red" d="M14 0H96Q110 0 110 14V22Q110 36 96 36H25L12 42V36Q0 35 0 22V14Q0 0 14 0Z"/>
</symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 소식이 옆 서버에 못 가요</h2>

<section class="slide">
<h3>서버끼리 전할 길이 없으면 채팅이 안 가요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="민지는 방1에 1번 안녕을 보냈어요. 앱 A에서 앱 B로 전할 길이 없어 준호 화면은 비어 있어요. 이름과 번호는 예시예요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="282" rx="12"/>
<text class="big" x="86" y="30">민지 · 방1</text>
<text class="big" x="314" y="30">준호 · 방1</text>
<use href="#ps-bubble" x="31" y="58" width="110" height="42"/>
<text class="big white" x="86" y="76">1번 안녕</text>
<rect class="line dash" x="259" y="58" width="110" height="36" rx="12"/>
<text class="chip" x="314" y="76">새 채팅 없음</text>
<path class="line" d="M86,106 L86,174" marker-end="url(#ps-arrow)"/>
<path class="line" d="M314,106 L314,174"/>
<text class="chip" x="126" y="140">웹소켓</text>
<text class="chip" x="274" y="140">웹소켓</text>
<use href="#rd-server" x="56" y="180" width="60" height="60"/>
<text class="big" x="86" y="257">앱 A</text>
<use href="#rd-server" x="284" y="180" width="60" height="60"/>
<text class="big" x="314" y="257">앱 B</text>
<path class="line dash" d="M122,209 L188,209"/>
<use href="#rd-stop" x="186" y="195" width="28" height="28"/>
<text class="chip" x="200" y="183">1번</text>
<text class="alert" x="200" y="239">전달 실패</text>
</g>
</svg>
<ol class="steps">
<li>각 채팅 화면은 서버 한 대와 웹소켓으로 연결돼요</li>
<li>앱 A에는 준호에게 가는 연결이 없어요</li>
</ol>
<p class="more">화면과 서버를 잇는 웹소켓은 <a href="{{ '/2026/11/23/websocket/' | relative_url }}">네트워크 6편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>서버끼리 직접 알리면 관리할 선이 늘어요</h3>
<svg class="dg" viewBox="0 0 400 380" role="img" aria-label="서버 두 대를 직접 이으면 선이 하나예요. 네 대를 모두 이으면 여섯 개예요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="372" rx="12"/>
<text class="big" x="200" y="26">서버 2대 · 연결 1개</text>
<use href="#rd-server" x="58" y="45" width="44" height="44"/>
<text class="big" x="80" y="106">앱 A</text>
<use href="#rd-server" x="298" y="45" width="44" height="44"/>
<text class="big" x="320" y="106">앱 B</text>
<path class="line" d="M106,67 L294,67"/>
<path class="rule" d="M12,135 L388,135"/>
<text class="big" x="200" y="163">서버 4대 · 연결 6개</text>
<use href="#rd-server" x="58" y="184" width="44" height="44"/>
<text class="big" x="80" y="245">앱 A</text>
<use href="#rd-server" x="58" y="297" width="44" height="44"/>
<text class="big" x="80" y="358">앱 C</text>
<use href="#rd-server" x="298" y="184" width="44" height="44"/>
<text class="big" x="320" y="245">앱 B</text>
<use href="#rd-server" x="298" y="297" width="44" height="44"/>
<text class="big" x="320" y="358">앱 D</text>
<path class="line" d="M106,206 L294,206 M106,319 L294,319 M80,260 L80,294 M320,260 L320,294 M106,217 L294,308 M106,308 L294,217"/>
</g>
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
<svg class="dg" viewBox="0 0 400 285" role="img" aria-label="앱 A가 방1에 발행한 1번 안녕을 Redis가 방1 구독자인 앱 B와 C에 보내요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="277" rx="12"/>
<use href="#rd-server" x="22" y="95" width="46" height="46"/>
<text class="big" x="45" y="158">앱 A</text>
<text class="chip" x="102" y="100">방1 발행</text>
<path class="line" d="M72,119 L132,119" marker-end="url(#ps-arrow)"/>
<use href="#ps-bubble" x="138" y="88" width="100" height="42"/>
<text class="big white" x="188" y="106">1번 안녕</text>
<use href="#rd-desk" x="136" y="130" width="104" height="32"/>
<text class="big" x="188" y="183">Redis</text>
<text class="chip" x="188" y="207">공용 책상</text>
<text class="big" x="325" y="30">앱 B</text>
<text class="chip" x="325" y="54">방1만 구독</text>
<path class="line" d="M240,105 L265,87" marker-end="url(#ps-arrow)"/>
<use href="#ps-bubble" x="270" y="70" width="110" height="42"/>
<text class="big white" x="325" y="88">1번 안녕</text>
<path class="line" d="M239,145 L265,175" marker-end="url(#ps-arrow)"/>
<use href="#ps-bubble" x="270" y="166" width="110" height="42"/>
<text class="big white" x="325" y="184">1번 안녕</text>
<text class="big" x="325" y="228">앱 C</text>
<text class="chip" x="325" y="253">방1·방2 구독</text>
</g>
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
<svg class="dg" viewBox="0 0 400 285" role="img" aria-label="앱 A가 방2에 발행한 1번 출발을 방1과 방2를 구독한 앱 C만 받아요. 앱 B는 방1만 구독해요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="277" rx="12"/>
<use href="#rd-server" x="22" y="95" width="46" height="46"/>
<text class="big" x="45" y="158">앱 A</text>
<text class="chip" x="102" y="100">방2 발행</text>
<path class="line" d="M72,119 L132,119" marker-end="url(#ps-arrow)"/>
<use href="#ps-bubble" x="138" y="88" width="100" height="42"/>
<text class="big white" x="188" y="106">1번 출발!</text>
<use href="#rd-desk" x="136" y="130" width="104" height="32"/>
<text class="big" x="188" y="183">Redis</text>
<text class="chip" x="188" y="207">공용 책상</text>
<text class="big" x="325" y="30">앱 B</text>
<text class="chip" x="325" y="54">방1만 구독</text>
<rect class="line dash" x="270" y="70" width="110" height="36" rx="12"/>
<text class="chip" x="325" y="88">수신 없음</text>
<path class="line" d="M239,145 L265,175" marker-end="url(#ps-arrow)"/>
<use href="#ps-bubble" x="270" y="166" width="110" height="42"/>
<text class="big white" x="325" y="184">1번 출발!</text>
<text class="big" x="325" y="228">앱 C</text>
<text class="chip" x="325" y="253">방1·방2 구독</text>
</g>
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
<svg class="dg" viewBox="0 0 400 446" role="img" aria-label="민지가 방1에 보낸 1번 안녕이 웹소켓으로 앱 A에 가요. 앱 A가 발행하면 Redis가 구독 중인 앱 B에 보내고 앱 B가 웹소켓으로 준호에게 전해요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="438" rx="12"/>
<use href="#ps-bubble" x="22" y="24" width="110" height="42"/>
<text class="big white" x="77" y="42">1번 안녕</text>
<text class="big" x="196" y="42">민지 · 방1</text>
<use href="#rd-server" x="57" y="116" width="40" height="40"/>
<text class="big" x="182" y="136">앱 A</text>
<use href="#rd-desk" x="29" y="207" width="96" height="29"/>
<text class="big" x="190" y="220">Redis</text>
<use href="#rd-server" x="57" y="286" width="40" height="40"/>
<text class="big" x="182" y="306">앱 B</text>
<text class="chip" x="296" y="306">방1 구독 중</text>
<use href="#ps-bubble" x="22" y="381" width="110" height="42"/>
<text class="big white" x="77" y="399">1번 안녕</text>
<text class="big" x="196" y="399">준호 · 방1</text>
<path class="line" d="M77,70 L77,111" marker-end="url(#ps-arrow)"/>
<text class="chip" x="235" y="90">① 민지가 보내요 · 웹소켓</text>
<path class="line" d="M77,161 L77,202" marker-end="url(#ps-arrow)"/>
<text class="chip" x="235" y="182">② 앱 A가 방1에 발행해요 · Pub/Sub</text>
<path class="line" d="M77,240 L77,281" marker-end="url(#ps-arrow)"/>
<text class="chip" x="235" y="260">③ Redis가 전해요 · Pub/Sub</text>
<path class="line" d="M77,331 L77,372" marker-end="url(#ps-arrow)"/>
<text class="chip" x="235" y="352">④ 앱 B가 화면에 보내요 · 웹소켓</text>
<circle class="packet" r="5"><animateMotion dur="4s" repeatCount="indefinite" path="M77,70 L77,111 M77,161 L77,202 M77,240 L77,281 M77,331 L77,372"/></circle>
</g>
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
<svg class="dg" viewBox="0 0 400 339" role="img" aria-label="방1의 1번 안녕은 준호에게 도착했어요. 앱 B가 끊긴 동안 2번 어디야?는 사라져요. 다시 구독하면 새로 온 3번 나 왔어만 받아요. 번호는 예시예요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="331" rx="12"/>
<text class="big" x="74" y="30">Redis · 민지 발행</text>
<text class="big" x="326" y="30">앱 B · 준호 수신</text>
<use href="#ps-bubble" x="16" y="68" width="116" height="42"/>
<text class="big white" x="74" y="86">1번 안녕</text>
<text class="chip" x="200" y="70">앱 B 구독 중</text>
<path class="line" d="M138,93 L262,93" marker-end="url(#ps-arrow)"/>
<use href="#ps-bubble" x="268" y="68" width="116" height="42"/>
<text class="big white" x="326" y="86">1번 안녕</text>
<use href="#ps-bubble" x="16" y="164" width="116" height="42"/>
<text class="big white" x="74" y="182">2번 어디야?</text>
<text class="chip" x="200" y="166">구독 연결 끊김</text>
<path class="line dash" d="M138,189 L188,189"/>
<use href="#rd-stop" x="187" y="176" width="26" height="26"/>
<rect class="line dash" x="268" y="164" width="116" height="36" rx="12"/>
<text class="chip" x="326" y="182">2번 누락</text>
<use href="#ps-bubble" x="16" y="260" width="116" height="42"/>
<text class="big white" x="74" y="278">3번 나 왔어</text>
<text class="chip" x="200" y="262">앱 B 재구독</text>
<path class="line" d="M138,285 L262,285" marker-end="url(#ps-arrow)"/>
<use href="#ps-bubble" x="268" y="260" width="116" height="42"/>
<text class="big white" x="326" y="278">3번 나 왔어</text>
<path class="rule" d="M12,134 L388,134"/>
<path class="rule" d="M12,230 L388,230"/>
<text class="chip" x="200" y="319">Redis에 2번은 남지 않아요</text>
</g>
</svg>
<ol class="steps">
<li>끊긴 동안의 소식은 다시 구독해도 안 와요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/pubsub/#delivery-semantics">Redis 공식 문서: 전달 보장(at-most-once)</a></p>
</section>

<section class="slide">
<h3>답이 1이어도 처리됐다는 뜻은 아니에요</h3>
<svg class="dg" viewBox="0 0 400 360" role="img" aria-label="앱 A가 방1에 1번 안녕을 발행해요. 구독자가 없으면 Redis는 0을 답해요. 앱 B에 보내면 1을 답하지만 앱 B가 처리에 실패할 수 있어요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="352" rx="12"/>
<text class="big" x="200" y="26">방1 구독자 없음</text>
<use href="#rd-server" x="26" y="72" width="42" height="42"/>
<text class="big" x="47" y="131">앱 A</text>
<use href="#rd-desk" x="155" y="94" width="90" height="28"/>
<text class="big" x="200" y="139">Redis</text>
<text class="chip" x="112" y="63">1번 발행</text>
<path class="line" d="M73,82 L151,82" marker-end="url(#ps-arrow)"/>
<path class="line" d="M151,108 L73,108" marker-end="url(#ps-arrow)"/>
<text class="big" x="112" y="134">응답 0</text>
<text class="chip" x="317" y="98">전달할 곳 없음</text>
<text class="big" x="200" y="202">방1 구독자 · 앱 B</text>
<use href="#rd-server" x="26" y="248" width="42" height="42"/>
<text class="big" x="47" y="307">앱 A</text>
<use href="#rd-desk" x="155" y="270" width="90" height="28"/>
<text class="big" x="200" y="315">Redis</text>
<text class="chip" x="112" y="239">1번 발행</text>
<path class="line" d="M73,258 L151,258" marker-end="url(#ps-arrow)"/>
<path class="line" d="M151,284 L73,284" marker-end="url(#ps-arrow)"/>
<text class="big" x="112" y="310">응답 1</text>
<path class="line" d="M249,270 L328,270" marker-end="url(#ps-arrow)"/>
<text class="chip" x="288" y="251">1번 전달</text>
<use href="#rd-server" x="332" y="248" width="42" height="42"/>
<text class="big" x="353" y="307">앱 B</text>
<text class="alert" x="321" y="338">앱 B 처리 실패</text>
<path class="rule" d="M12,176 L388,176"/>
</g>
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
<svg class="dg" viewBox="0 0 400 329" role="img" aria-label="앱 B가 돌아와 방1의 1번 다음 기록을 찾아요. Pub/Sub에는 기록이 없고 Streams에는 1번부터 3번까지 남아 있어 2번과 3번을 읽을 수 있어요. 번호는 예시예요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="321" rx="12"/>
<text class="big" x="200" y="27">Pub/Sub · 방1</text>
<rect class="line dash" x="17" y="50" width="366" height="38" rx="12"/>
<text class="chip" x="200" y="69">Redis에 남은 기록 없음</text>
<text class="chip" x="200" y="117">돌아온 앱 B는 2번을 못 받아요</text>
<path class="rule" d="M12,142 L388,142"/>
<text class="big" x="200" y="172">Streams · 방1 키에 남은 기록</text>
<rect class="surface" x="17" y="191" width="118" height="38" rx="12"/>
<text class="chip" x="76" y="210">1번 안녕</text>
<rect class="highlight" x="141" y="191" width="118" height="38" rx="12"/>
<text class="chip" x="200" y="210">2번 어디야?</text>
<rect class="surface" x="265" y="191" width="118" height="38" rx="12"/>
<text class="chip" x="324" y="210">3번 나 왔어</text>
<text class="chip" x="200" y="257">앱 B가 1번 다음을 요청해요</text>
<use href="#ps-bubble" x="76" y="275" width="118" height="42"/>
<text class="big white" x="135" y="293">2번 어디야?</text>
<use href="#ps-bubble" x="206" y="275" width="118" height="42"/>
<text class="big white" x="265" y="293">3번 나 왔어</text>
</g>
</svg>
<ol class="steps">
<li>Streams는 기록을 쌓는 Redis 자료형이에요</li>
<li>보관 개수를 제한하면 옛 기록이 지워져요</li>
</ol>
<p class="more">남은 기록이 서버 고장에도 살아남는지는 <a href="{{ '/2026/11/25/redis-persistence/' | relative_url }}">3편 저장</a>과 <a href="{{ '/2026/11/29/redis-replication/' | relative_url }}">4편 복제</a>에 달려요 · 별도 시스템에 소식을 남기는 방법은 <a href="{{ '/2026/11/15/why-kafka/' | relative_url }}">Kafka 1편</a> · 참고: <a href="https://redis.io/docs/latest/develop/data-types/streams/">Redis 공식 문서: Streams</a></p>
</section>

<section class="slide">
<h3>Streams의 컨슈머 그룹은 처리 확인을 받아요</h3>
<svg class="dg" viewBox="0 0 400 344" role="img" aria-label="앱이 요청한 2번을 Redis가 확인 대기 목록에 올리고 건네요. 처리한 앱이 XACK로 확인하면 대기 목록에서만 2번이 빠져요. Streams의 원본 1번, 2번, 3번은 모두 남아요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="336" rx="12"/>
<text class="big" x="200" y="26">앱 B가 요청한 2번을 Redis가 건네요</text>
<text class="chip" x="200" y="55">Streams · 방1 원본</text>
<rect class="surface" x="17" y="69" width="118" height="38" rx="12"/>
<text class="chip" x="76" y="88">1번 안녕</text>
<rect class="highlight" x="141" y="69" width="118" height="38" rx="12"/>
<text class="chip" x="200" y="88">2번 어디야?</text>
<rect class="surface" x="265" y="69" width="118" height="38" rx="12"/>
<text class="chip" x="324" y="88">3번 나 왔어</text>
<text class="chip" x="117" y="137">그룹의 확인 대기 목록</text>
<use href="#ps-bubble" x="215" y="119" width="118" height="42"/>
<text class="big white" x="274" y="137">2번 어디야?</text>
<text class="big" x="200" y="198">앱 B가 2번 처리 후 확인해요 (XACK)</text>
<text class="chip" x="200" y="227">Streams · 방1 원본</text>
<rect class="surface" x="17" y="241" width="118" height="38" rx="12"/>
<text class="chip" x="76" y="260">1번 안녕</text>
<rect class="highlight" x="141" y="241" width="118" height="38" rx="12"/>
<text class="chip" x="200" y="260">2번 어디야?</text>
<rect class="surface" x="265" y="241" width="118" height="38" rx="12"/>
<text class="chip" x="324" y="260">3번 나 왔어</text>
<text class="chip" x="117" y="309">그룹의 확인 대기 목록</text>
<rect class="line dash" x="215" y="291" width="118" height="36" rx="12"/>
<text class="chip" x="274" y="309">비었어요</text>
<use href="#rd-ok" x="344" y="297" width="24" height="24"/>
<path class="rule" d="M12,172 L388,172"/>
</g>
</svg>
<ol class="steps">
<li>묶인 앱들(컨슈머 그룹)은 새 일을 나눠 받아요</li>
<li>다시 읽어도 처리 확인(XACK) 전까지 남아요</li>
<li>이미 처리했던 일이면 두 번 하게 돼요</li>
</ol>
<p class="more">두 번 처리되는 문제는 <a href="{{ '/2026/11/15/delivery-semantics/' | relative_url }}">Kafka 7편 전달 보장</a>과 같은 고민이에요 · 참고: <a href="https://redis.io/docs/latest/develop/data-types/streams/#consumer-groups">Redis 공식 문서: 컨슈머 그룹</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="방1의 2번 어디야?를 접속 중인 준호에게 바로 전할 때는 Pub/Sub을 써요. 준호가 나중에 돌아와도 받아야 하거나 결제처럼 한 앱만 처리해야 한다면 방송만으로 부족해요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="292" rx="12"/>
<text class="big" x="200" y="26">민지 · 방1</text>
<use href="#ps-bubble" x="141" y="47" width="118" height="42"/>
<text class="big white" x="200" y="65">2번 어디야?</text>
<path class="rule" d="M12,103 L388,103"/>
<path class="rule" d="M200,112 L200,290"/>
<text class="big" x="100" y="133">준호 접속 중</text>
<text class="big" x="300" y="133">준호 재접속</text>
<use href="#ps-bubble" x="41" y="159" width="118" height="42"/>
<text class="big white" x="100" y="177">2번 어디야?</text>
<rect class="line dash" x="241" y="159" width="118" height="36" rx="12"/>
<text class="chip" x="300" y="177">2번 누락</text>
<text class="chip" x="100" y="227">옆 서버로 바로 전송</text>
<text class="chip" x="300" y="227">지난 채팅 복구 불가</text>
<text class="chip" x="100" y="263">실시간 알림에 적합</text>
<text class="chip" x="300" y="263">별도 저장 필요</text>
</g>
</svg>
<ol class="steps">
<li>같은 채널을 구독하면 모두 같은 걸 받아요</li>
<li>그래서 일 하나를 한 앱에만 맡기지 못해요</li>
<li>나중에도 받아야 하면 방송만으론 안 돼요</li>
</ol>
</section>

<section class="slide">
<h3>놓치면 안 되는 채팅은 먼저 저장해요</h3>
<svg class="dg" viewBox="0 0 400 412" role="img" aria-label="설계 예시예요. 앱 A가 방1의 2번 어디야?를 먼저 DB에 저장한 뒤 발행해요. 앱 B가 접속 중이면 Redis로 받고 재접속하면 다시 구독한 뒤 DB에서 1번 이후를 읽어요. 준호 화면에는 같은 번호가 한 번만 떠요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="404" rx="12"/>
<text class="big" x="200" y="27">앱 A가 방1의 2번을 먼저 저장해요</text>
<use href="#rd-shelf" x="24" y="52" width="110" height="95"/>
<text class="chip" x="79" y="167">서고 · DB</text>
<use href="#ps-bubble" x="141" y="59" width="118" height="42"/>
<text class="big white" x="200" y="77">2번 어디야?</text>
<text class="big" x="200" y="114">앱 A</text>
<path class="line" d="M175,114 L138,117" marker-end="url(#ps-arrow)"/>
<text class="chip" x="165" y="139">① 저장</text>
<use href="#rd-desk" x="265" y="110" width="112" height="34"/>
<text class="chip" x="321" y="167">Redis</text>
<text class="chip" x="234" y="139">② 발행</text>
<path class="line" d="M225,114 L262,117" marker-end="url(#ps-arrow)"/>
<path class="rule" d="M12,188 L388,188"/>
<path class="rule" d="M200,198 L200,400"/>
<text class="big" x="100" y="219">앱 B 접속 중</text>
<text class="chip" x="100" y="253">방1 구독 중</text>
<text class="chip" x="100" y="278">Redis에서 즉시 수신</text>
<path class="line" d="M100,292 L100,317" marker-end="url(#ps-arrow)"/>
<use href="#ps-bubble" x="41" y="326" width="118" height="42"/>
<text class="big white" x="100" y="344">2번 어디야?</text>
<text class="chip" x="100" y="388">준호 · 방1</text>
<text class="big" x="300" y="219">앱 B 재접속</text>
<text class="chip" x="300" y="253">방1 다시 구독</text>
<text class="chip" x="300" y="278">DB에서 1번 이후 조회</text>
<path class="line" d="M300,292 L300,317" marker-end="url(#ps-arrow)"/>
<use href="#ps-bubble" x="241" y="326" width="118" height="42"/>
<text class="big white" x="300" y="344">2번 어디야?</text>
<text class="chip" x="300" y="388">준호 · 방1</text>
</g>
</svg>
<ol class="steps">
<li>채팅마다 번호를 붙여 DB에 저장해요 (설계 예)</li>
<li>앱 B는 마지막으로 받은 번호 뒤를 요청해요</li>
<li>같은 번호를 또 받으면 한 번만 보여 줘요</li>
</ol>
</section>

<section class="slide">
<h3>느리게 받는 앱은 연결이 끊길 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="앱 A가 빠르게 발행해도 앱 B가 느리게 받으면 Redis에서 앱 B 연결로 보낼 데이터가 쌓여요. Redis 8.0 기본값으로 32MB에 도달하거나 8MB를 넘긴 채 60초가 지나면 연결을 끊어요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="322" rx="12"/>
<text class="big" x="200" y="27">Redis · 앱 B 연결의 전송 대기 공간</text>
<use href="#rd-server" x="20" y="85" width="46" height="46"/>
<text class="big" x="43" y="148">앱 A</text>
<use href="#rd-server" x="334" y="85" width="46" height="46"/>
<text class="big" x="357" y="148">앱 B</text>
<text class="chip" x="94" y="80">발행</text>
<path class="line" d="M70,106 L117,106" marker-end="url(#ps-arrow)"/>
<rect class="surface" x="120" y="83" width="160" height="46" rx="12"/>
<rect class="selected" x="126" y="90" width="25" height="32" rx="12"/>
<rect class="selected" x="157" y="90" width="25" height="32" rx="12"/>
<rect class="selected" x="188" y="90" width="25" height="32" rx="12"/>
<rect class="selected" x="219" y="90" width="25" height="32" rx="12"/>
<rect class="selected" x="250" y="90" width="25" height="32" rx="12"/>
<path class="line" d="M284,106 L330,106" marker-end="url(#ps-arrow)"/>
<text class="chip" x="308" y="80">전송</text>
<text class="chip" x="43" y="177">빠름</text>
<text class="chip" x="357" y="177">느림</text>
<use href="#rd-desk" x="120" y="130" width="160" height="49"/>
<path class="rule" d="M12,198 L388,198"/>
<text class="chip" x="200" y="222">Redis 8.0 기본값</text>
<text class="big" x="200" y="253">32MB 도달 또는 8MB 초과 상태로 60초</text>
<use href="#rd-stop" x="90" y="276" width="28" height="28"/>
<text class="big" x="218" y="291">앱 B 연결을 끊어요</text>
</g>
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
