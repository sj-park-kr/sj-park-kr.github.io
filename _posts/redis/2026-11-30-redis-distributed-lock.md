---
layout: post
design: night
product_ui: true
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
{% include redis-art.html %}
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 같은 일을 두 서버가 해요</h2>

<section class="slide">
<h3>두 서버가 같은 일을 하면 메일이 두 번 가요</h3>
<svg class="dg" viewBox="0 0 400 346" role="img" aria-label="밤 12시에 앱 A와 앱 B가 각자 같은 사람에게 메일을 보내요. 한 사람의 받은메일함에 11월 정산이 두 줄 떠요. 시각과 월은 예시예요.">
<defs><marker id="dl1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="338" rx="12"/>
<text class="label center" x="200" y="24">밤 12시 · 정산 메일 발송</text>
<use href="#rd-app" x="72" y="44" width="72" height="62"/>
<text class="big" x="108" y="124">앱 A</text>
<use href="#rd-app" x="256" y="44" width="72" height="62"/>
<text class="big" x="292" y="124">앱 B</text>
<path class="line" d="M108,144 L108,180" marker-end="url(#dl1)"/>
<path class="line" d="M292,144 L292,180" marker-end="url(#dl1)"/>
<text class="chip" x="145" y="161">1통</text>
<text class="chip" x="255" y="161">1통</text>
<rect class="surface" x="26" y="186" width="348" height="145" rx="12"/>
<text class="big" x="200" y="210">받은메일함 · 2통</text>
<use href="#rd-envelope" x="48" y="232" width="34" height="24"/>
<text class="big" x="179" y="244">11월 정산</text>
<text class="small" x="327" y="244">00:00</text>
<use href="#rd-envelope" x="48" y="284" width="34" height="24"/>
<text class="big" x="179" y="296">11월 정산</text>
<text class="small" x="327" y="296">00:00</text>
<path class="rule" d="M42,270 L358,270"/>
</g>
</svg>
<ol class="steps">
<li>두 서버에는 밤 12시에 자동 실행할 코드가 있어요</li>
<li>서로 모르면 같은 사용자에게 둘 다 보내요</li>
</ol>
<p class="more">서버를 여러 대 두는 이유는 <a href="{{ '/2026/11/23/load-balancer/' | relative_url }}">네트워크 7편 로드 밸런서</a>에서 봐요</p>
</section>

<section class="slide">
<h3>앱 안의 잠금은 옆 서버를 못 막아요</h3>
<svg class="dg" viewBox="0 0 400 238" role="img" aria-label="서버마다 자기 메모리 안에서 따로 잠가요. 앱 A와 앱 B가 각각 잠금을 얻고 같은 메일을 보내요.">
<g class="product-art">
<rect class="line" x="7" y="5" width="188" height="228" rx="12"/>
<text class="label center" x="101" y="28">앱 A 메모리</text>
<rect class="surface" x="28" y="52" width="146" height="99" rx="7"/>
<use href="#rd-padlock" x="82" y="63" width="38" height="44"/>
<text class="big" x="101" y="128">A의 잠금</text>
<use href="#rd-envelope" x="84" y="165" width="34" height="24"/>
<text class="chip" x="101" y="211">11월 정산 발송</text>
<rect class="line" x="205" y="5" width="188" height="228" rx="12"/>
<text class="label center" x="299" y="28">앱 B 메모리</text>
<rect class="surface" x="226" y="52" width="146" height="99" rx="7"/>
<use href="#rd-padlock" x="280" y="63" width="38" height="44"/>
<text class="big" x="299" y="128">B의 잠금</text>
<use href="#rd-envelope" x="282" y="165" width="34" height="24"/>
<text class="chip" x="299" y="211">11월 정산 발송</text>
<path class="rule" d="M200,12 L200,230"/>
</g>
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
<svg class="dg" viewBox="0 0 400 246" role="img" aria-label="앱 A가 11월 정산 팻말을 먼저 놓아 발송해요. 앱 B의 요청도 공용 책상에 닿지만 Redis가 거절해요. 팻말 값은 예시예요.">
<defs><marker id="dl3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="238" rx="12"/>
<text class="label center" x="200" y="26">11월 정산 · 팻말 한 자리</text>
<use href="#rd-app" x="14" y="84" width="72" height="62"/>
<text class="big" x="50" y="164">앱 A</text>
<use href="#rd-app" x="314" y="84" width="72" height="62"/>
<text class="big" x="350" y="164">앱 B</text>
<use href="#rd-desk" x="128" y="128" width="144" height="44"/>
<use href="#rd-card" x="138" y="64" width="124" height="64"/>
<text class="big" x="200" y="88">A 사용 중</text>
<text class="chip mono" x="200" y="113">x7k2</text>
<text class="chip" x="80" y="58">먼저 놓기</text>
<text class="chip" x="320" y="58">뒤에 놓기</text>
<path class="line" d="M88,112 L136,112" marker-end="url(#dl3)"/>
<path class="line" d="M312,112 L264,112" marker-end="url(#dl3)"/>
<use href="#rd-stop" x="277" y="100" width="24" height="24"/>
<text class="big" x="200" y="195">공용 책상</text>
<text class="small" x="200" y="219">Redis</text>
<use href="#rd-envelope" x="33" y="181" width="34" height="24"/>
<text class="chip" x="50" y="224">발송</text>
<text class="chip" x="350" y="195">발송 안 함</text>
</g>
</svg>
<ol class="steps">
<li>여러 서버가 함께 보는 잠금이 분산 락이에요</li>
<li>팻말(락)은 이름표(키) 하나에 담은 값이에요</li>
<li>못 놓은 앱이 할 일은 개발자가 코드로 정해요</li>
</ol>
</section>

<section class="slide">
<h3>확인과 놓기를 나누면 둘 다 일할 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 442" role="img" aria-label="앱 A와 B가 차례로 같은 키를 읽고 둘 다 빈칸을 확인해요. A가 x7k2를 놓은 뒤 B가 p9d4로 덮어써요. 두 앱 모두 발송을 시작해요. 값은 예시예요.">
<defs><marker id="dl4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="434" rx="12"/>
<text class="label center" x="200" y="25">팻말 칸 · lock:mail</text>
<text class="big" x="42" y="65">앱 A</text>
<text class="big" x="200" y="65">Redis</text>
<text class="big" x="358" y="65">앱 B</text>
<path class="line dash" d="M42,86 V388 M200,86 V388 M358,86 V388"/>
<text class="chip" x="121" y="104">A가 팻말을 찾아요</text>
<path class="line" d="M42,123 L200,123" marker-end="url(#dl4)"/>
<path class="line" d="M200,145 L42,145" marker-end="url(#dl4)"/>
<text class="chip" x="121" y="162">빈칸</text>
<text class="chip" x="279" y="177">B도 팻말을 찾아요</text>
<path class="line" d="M358,196 L200,196" marker-end="url(#dl4)"/>
<path class="line" d="M200,218 L358,218" marker-end="url(#dl4)"/>
<text class="chip" x="279" y="235">빈칸</text>
<text class="chip" x="94" y="260">A가 놓아요</text>
<path class="line" d="M42,279 L145,279" marker-end="url(#dl4)"/>
<rect class="surface" x="147" y="252" width="106" height="46" rx="7"/>
<text class="big" x="200" y="275">A · x7k2</text>
<text class="chip" x="304" y="327">B가 덮어써요</text>
<path class="line" d="M358,347 L255,347" marker-end="url(#dl4)"/>
<rect class="surface" x="147" y="324" width="106" height="46" rx="7"/>
<text class="big" x="200" y="347">B · p9d4</text>
<text class="alert" x="200" y="412">A와 B가 모두 발송을 시작해요</text>
</g>
</svg>
<ol class="steps">
<li>묻고 놓는 사이에 다른 앱이 끼어들 수 있어요</li>
<li>조건 없이 저장하면 남의 팻말도 덮어써요</li>
</ol>
</section>

<section class="slide">
<h3>SET NX는 확인과 놓기를 한 번에 해요</h3>
<svg class="dg" viewBox="0 0 400 410" role="img" aria-label="앱 A가 비어 있는 lock:mail에 x7k2를 저장하고 OK를 받아요. 앱 B도 SET NX로 p9d4를 보내지만 Redis는 x7k2를 유지하고 nil을 돌려줘요. 값과 시간은 예시예요.">
<defs><marker id="dl5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="197" rx="12"/>
<text class="label center" x="200" y="24">먼저 온 A · 빈칸에 저장</text>
<text class="chip mono" x="200" y="54">SET lock:mail x7k2 NX PX 30000</text>
<use href="#rd-app" x="25" y="91" width="72" height="62"/>
<text class="big" x="61" y="171">앱 A</text>
<use href="#rd-desk" x="235" y="142" width="144" height="44"/>
<use href="#rd-card" x="245" y="78" width="124" height="64"/>
<text class="big" x="307" y="102">A 사용 중</text>
<text class="chip mono" x="307" y="127">x7k2</text>
<text class="chip" x="168" y="94">x7k2 놓기</text>
<path class="line" d="M105,115 L239,115" marker-end="url(#dl5)"/>
<use href="#rd-ok" x="158" y="103" width="24" height="24"/>
<path class="line" d="M239,148 L105,148" marker-end="url(#dl5)"/>
<text class="chip" x="170" y="171">OK · 성공</text>
<rect class="line" x="5" y="209" width="390" height="197" rx="12"/>
<text class="label center" x="200" y="229">뒤에 온 B · A의 값 유지</text>
<text class="chip mono" x="200" y="259">SET lock:mail p9d4 NX PX 30000</text>
<use href="#rd-app" x="25" y="296" width="72" height="62"/>
<text class="big" x="61" y="376">앱 B</text>
<use href="#rd-desk" x="235" y="347" width="144" height="44"/>
<use href="#rd-card" x="245" y="283" width="124" height="64"/>
<text class="big" x="307" y="307">A 사용 중</text>
<text class="chip mono" x="307" y="332">x7k2</text>
<text class="chip" x="168" y="299">p9d4 놓기</text>
<path class="line" d="M105,320 L239,320" marker-end="url(#dl5)"/>
<use href="#rd-stop" x="158" y="308" width="24" height="24"/>
<path class="line" d="M239,353 L105,353" marker-end="url(#dl5)"/>
<text class="chip" x="170" y="376">nil · 거절</text>
<path class="rule" d="M12,205 L388,205"/>
</g>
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
<svg class="dg" viewBox="0 0 400 398" role="img" aria-label="앱 A가 멈춘 뒤 30초가 지났어요. 기한이 없으면 A의 팻말이 남아 B가 거절돼요. 기한이 30초면 Redis가 A의 팻말을 지워 B가 새 팻말을 놓아요. 시간은 예시예요.">
<defs><marker id="dl6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="191" rx="12"/>
<text class="label center" x="200" y="23">A가 멈춘 뒤 · 기한 없음</text>
<use href="#rd-app" x="24" y="65" width="72" height="62"/>
<text class="big" x="60" y="145">앱 B</text>
<use href="#rd-desk" x="232" y="110" width="144" height="44"/>
<use href="#rd-card" x="242" y="46" width="124" height="64"/>
<text class="big" x="304" y="70">A 사용 중</text>
<text class="chip mono" x="304" y="95">x7k2</text>
<text class="chip" x="164" y="81">p9d4 놓기</text>
<path class="line" d="M104,106 L237,106" marker-end="url(#dl6)"/>
<use href="#rd-stop" x="157" y="94" width="24" height="24"/>
<text class="big" x="200" y="174">A의 팻말이 남아서 B는 실패해요</text>
<rect class="line" x="5" y="203" width="390" height="191" rx="12"/>
<text class="label center" x="200" y="222">A가 멈춘 뒤 · 기한 30초 경과</text>
<use href="#rd-app" x="24" y="264" width="72" height="62"/>
<text class="big" x="60" y="344">앱 B</text>
<use href="#rd-desk" x="232" y="309" width="144" height="44"/>
<use href="#rd-card" x="242" y="245" width="124" height="64"/>
<text class="big" x="304" y="269">B 사용 중</text>
<text class="chip mono" x="304" y="294">p9d4</text>
<text class="chip" x="164" y="280">p9d4 놓기</text>
<path class="line" d="M104,305 L237,305" marker-end="url(#dl6)"/>
<use href="#rd-ok" x="157" y="293" width="24" height="24"/>
<text class="big" x="200" y="373">A의 팻말이 사라져 B가 맡아요</text>
<path class="rule" d="M12,199 L388,199"/>
</g>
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
<svg class="dg" viewBox="0 0 400 292" role="img" aria-label="30초에 A의 팻말이 만료되고 B가 새 팻말을 놓아요. A는 기한이 지난 줄 모르고 계속 일해요. 두 작업이 겹쳐요. 시간은 예시예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="284" rx="12"/>
<use href="#rd-clock" x="23" y="15" width="38" height="38"/>
<text class="big" x="91" y="35">시작</text>
<text class="big" x="248" y="35">30초 · A 만료</text>
<rect class="highlight" x="250" y="163" width="80" height="21"/>
<text class="chip" x="42" y="87">팻말</text>
<rect class="surface" x="82" y="67" width="155" height="40" rx="7"/>
<text class="big" x="159" y="87">A · x7k2</text>
<rect class="surface" x="250" y="67" width="131" height="40" rx="7"/>
<text class="big" x="316" y="87">B · p9d4</text>
<text class="chip" x="42" y="144">앱 A</text>
<rect class="rd-steel" x="82" y="125" width="248" height="38" rx="7"/>
<text class="chip white" x="158" y="144">계속 작업 중</text>
<text class="chip" x="42" y="203">앱 B</text>
<rect class="rd-red" x="250" y="184" width="131" height="38" rx="7"/>
<text class="chip white" x="316" y="203">작업 시작</text>
<path class="line dash" d="M245,53 V235"/>
<path class="line" d="M248,232 V239 H330 V232"/>
<text class="big" x="289" y="262">두 작업이 겹쳐요</text>
</g>
</svg>
<ol class="steps">
<li>기한은 일하는 시간보다 넉넉히 잡아요</li>
<li>넉넉히 잡아도 일이 더 길어질 수 있어요</li>
</ol>
<p class="more">일이 끝나기 전에 기한을 늘리는 방법(연장)도 있어요 · 참고: <a href="https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/">Redis 공식 문서: 분산 락(유효 시간과 연장)</a></p>
</section>

<section class="slide">
<h3>늦게 그냥 지우면 남의 팻말이 사라져요</h3>
<svg class="dg" viewBox="0 0 400 390" role="img" aria-label="A의 팻말 x7k2가 만료된 뒤 B가 p9d4를 놓았어요. 늦게 끝낸 A가 그냥 지우면 B의 팻말도 지워져요. x7k2일 때만 지우면 B의 팻말은 남아요. 값은 예시예요.">
<defs><marker id="dl8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="187" rx="12"/>
<text class="label center" x="200" y="24">B가 p9d4로 작업 중 · 조건 없이 삭제</text>
<use href="#rd-app" x="26" y="58" width="72" height="62"/>
<text class="big" x="62" y="138">늦은 앱 A</text>
<use href="#rd-desk" x="233" y="111" width="144" height="44"/>
<rect class="line dash" x="243" y="47" width="124" height="61" rx="7"/>
<text class="chip" x="305" y="78">팻말 없음</text>
<text class="chip" x="172" y="76">그냥 지워</text>
<path class="line" d="M106,100 L239,100" marker-end="url(#dl8)"/>
<text class="small mono" x="172" y="127">DEL</text>
<text class="alert" x="200" y="171">B의 팻말도 사라져요</text>
<rect class="line" x="5" y="199" width="390" height="187" rx="12"/>
<text class="label center" x="200" y="219">B가 p9d4로 작업 중 · A의 값일 때만 삭제</text>
<use href="#rd-app" x="26" y="253" width="72" height="62"/>
<text class="big" x="62" y="333">늦은 앱 A</text>
<use href="#rd-desk" x="233" y="306" width="144" height="44"/>
<use href="#rd-card" x="243" y="242" width="124" height="64"/>
<text class="big" x="305" y="266">B 사용 중</text>
<text class="chip mono" x="305" y="291">p9d4</text>
<text class="chip" x="172" y="271">x7k2면 지워</text>
<path class="line" d="M106,295 L239,295" marker-end="url(#dl8)"/>
<text class="small mono" x="172" y="322">DELEX</text>
<text class="big" x="200" y="366">값이 달라 B의 팻말은 남아요</text>
<path class="rule" d="M12,195 L388,195"/>
</g>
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
<svg class="dg" viewBox="0 0 400 533" role="img" aria-label="대표가 앱 A에 OK를 보낸 뒤 x7k2를 복사하기 전에 멈춰요. 지킴이가 빈 복사 책상을 새 대표로 세워요. 앱 B는 새 대표에 p9d4를 놓고 OK를 받아요. 두 앱 모두 맡았다고 생각해요.">
<defs><marker id="dl9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="170" rx="12"/>
<text class="label center" x="200" y="24">대표 1이 앱 A에 먼저 OK를 보내요</text>
<use href="#rd-app" x="22" y="56" width="72" height="62"/>
<text class="big" x="58" y="136">앱 A</text>
<use href="#rd-desk" x="233" y="109" width="144" height="44"/>
<use href="#rd-card" x="243" y="45" width="124" height="64"/>
<text class="big" x="305" y="69">A 사용 중</text>
<text class="chip mono" x="305" y="94">x7k2</text>
<text class="chip" x="169" y="62">x7k2 놓기</text>
<path class="line" d="M101,82 L239,82" marker-end="url(#dl9)"/>
<path class="line" d="M239,112 L101,112" marker-end="url(#dl9)"/>
<text class="chip" x="169" y="133">OK</text>
<rect class="line" x="5" y="182" width="390" height="157" rx="12"/>
<text class="label center" x="200" y="202">대표 1이 복사본 2에 보내기 전에 멈춰요</text>
<use href="#rd-desk" x="18" y="287" width="144" height="44"/>
<use href="#rd-card" x="28" y="223" width="124" height="64"/>
<text class="big" x="90" y="247">A 사용 중</text>
<text class="chip mono" x="90" y="272">x7k2</text>
<use href="#rd-desk" x="238" y="287" width="144" height="44"/>
<rect class="line dash" x="248" y="223" width="124" height="61" rx="7"/>
<text class="chip" x="310" y="254">2 · 팻말 없음</text>
<path class="line" d="M155,270 L195,270"/>
<use href="#rd-stop" x="188" y="258" width="24" height="24"/>
<text class="chip" x="200" y="243">복사</text>
<text class="chip" x="200" y="310">실패</text>
<rect class="line" x="5" y="347" width="390" height="182" rx="12"/>
<text class="label center" x="200" y="369">지킴이(Sentinel)가 복사본 2를 대표로 세워요</text>
<use href="#rd-app" x="22" y="399" width="72" height="62"/>
<text class="big" x="58" y="479">앱 B</text>
<use href="#rd-desk" x="233" y="451" width="144" height="44"/>
<use href="#rd-card" x="243" y="387" width="124" height="64"/>
<text class="big" x="305" y="411">B 사용 중</text>
<text class="chip mono" x="305" y="436">p9d4</text>
<text class="chip" x="169" y="406">p9d4 놓기</text>
<path class="line" d="M101,426 L239,426" marker-end="url(#dl9)"/>
<path class="line" d="M239,456 L101,456" marker-end="url(#dl9)"/>
<text class="chip" x="169" y="477">OK</text>
<text class="alert" x="200" y="511">A와 B 모두 자기가 맡았다고 알아요</text>
<path class="rule" d="M12,178 L388,178"/>
<path class="rule" d="M12,343 L388,343"/>
</g>
</svg>
<ol class="steps">
<li>대표는 기본적으로 복사를 안 기다리고 OK해요</li>
</ol>
<p class="more">지킴이(Sentinel)와 장애 전환은 <a href="{{ '/2026/11/29/redis-replication/' | relative_url }}">4편 복제와 Sentinel</a>에서 봐요 · 참고: <a href="https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/">Redis 공식 문서: 분산 락</a></p>
</section>

<section class="slide">
<h3>DB가 번호를 비교하면 늦은 저장을 막아요</h3>
<svg class="dg" viewBox="0 0 400 384" role="img" aria-label="락 장치에서 33을 받은 A가 멈춰요. 기한이 지난 뒤 34를 받은 B가 먼저 저장해요. DB는 마지막 번호 34보다 작은 33으로 A가 저장하려 하자 거절해요. 번호는 예시예요.">
<defs><marker id="dl10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="376" rx="12"/>
<rect class="surface" x="20" y="18" width="360" height="73" rx="7"/>
<text class="big" x="200" y="40">A가 락과 33을 받고 멈춰요</text>
<text class="chip" x="200" y="69">기한이 지나 B가 락과 34를 받아요</text>
<use href="#rd-app" x="23" y="110" width="72" height="62"/>
<text class="big" x="59" y="190">앱 B</text>
<use href="#rd-app" x="23" y="237" width="72" height="62"/>
<text class="big" x="59" y="317">깨어난 A</text>
<use href="#rd-shelf" x="253" y="129" width="126" height="109"/>
<text class="big" x="316" y="263">서고 · DB</text>
<text class="chip" x="316" y="289">마지막 번호 34</text>
<text class="chip" x="173" y="128">먼저 34로 저장</text>
<path class="line" d="M101,151 L248,151" marker-end="url(#dl10)"/>
<use href="#rd-ok" x="162" y="139" width="24" height="24"/>
<path class="line" d="M101,268 L248,221" marker-end="url(#dl10)"/>
<use href="#rd-stop" x="165" y="232" width="24" height="24"/>
<text class="chip" x="176" y="287">늦게 33으로 저장</text>
<text class="big" x="200" y="353">33은 34보다 작아서 DB가 거절해요</text>
</g>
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
<svg class="dg" viewBox="0 0 400 319" role="img" aria-label="같은 통계를 두 번 계산해도 합계는 같아요. 반면 재고를 두 번 빼면 수량이 달라져요. 캐시 채우기처럼 낭비를 줄이는 데 락을 쓰고 출금처럼 되돌리기 어려운 일은 DB에서도 막아요. 숫자는 예시예요.">
<g class="product-art">
<rect class="line" x="7" y="5" width="188" height="309" rx="12"/>
<text class="label center" x="101" y="27">통계 계산</text>
<use href="#rd-card" x="26" y="49" width="150" height="78"/>
<text class="chip" x="101" y="77">첫 번째</text>
<text class="big" x="101" y="105">2 + 3 = 5건</text>
<use href="#rd-card" x="26" y="141" width="150" height="78"/>
<text class="chip" x="101" y="169">두 번째</text>
<text class="big" x="101" y="197">2 + 3 = 5건</text>
<text class="big" x="101" y="247">결과는 같아요</text>
<text class="chip" x="101" y="278">캐시를 채울 때도</text>
<text class="chip" x="101" y="300">락으로 낭비를 줄여요</text>
<rect class="line" x="205" y="5" width="188" height="309" rx="12"/>
<text class="label center" x="299" y="27">재고 차감</text>
<use href="#rd-card" x="224" y="49" width="150" height="78"/>
<text class="chip" x="299" y="77">첫 번째</text>
<text class="big" x="299" y="105">5 − 1 = 4개</text>
<use href="#rd-card" x="224" y="141" width="150" height="78"/>
<text class="chip" x="299" y="169">두 번째</text>
<text class="big" x="299" y="197">4 − 1 = 3개</text>
<text class="big" x="299" y="247">한 개 더 빠져요</text>
<text class="chip" x="299" y="278">출금처럼 되돌리기</text>
<text class="chip" x="299" y="300">어려운 일은 주의</text>
<path class="rule" d="M200,12 L200,311"/>
</g>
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
<svg class="dg" viewBox="0 0 400 421" role="img" aria-label="앱 A와 앱 B가 11월 정산을 저장하려 해요. DB가 뒤에 온 B의 요청을 거절해 정산 기록은 한 줄이에요. DB 밖에서 메일을 보내면 같은 메일이 두 통 갈 수도 있어요.">
<defs><marker id="dl12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="209" rx="12"/>
<text class="label center" x="200" y="24">A가 락을 풀고 B가 같은 일을 다시 시작해요</text>
<use href="#rd-app" x="23" y="48" width="60" height="52"/>
<text class="chip" x="53" y="115">앱 A</text>
<use href="#rd-app" x="23" y="136" width="60" height="52"/>
<text class="chip" x="53" y="201">앱 B</text>
<rect class="surface" x="237" y="65" width="149" height="108" rx="7"/>
<text class="chip" x="311" y="91">정산 기록 1건</text>
<path class="rule" d="M249,112 H374"/>
<text class="big" x="311" y="141">11월 정산</text>
<text class="chip" x="156" y="58">11월 정산</text>
<path class="line" d="M91,80 L235,80" marker-end="url(#dl12)"/>
<use href="#rd-ok" x="147" y="68" width="24" height="24"/>
<text class="chip" x="156" y="142">11월 정산</text>
<path class="line" d="M91,164 L235,164" marker-end="url(#dl12)"/>
<use href="#rd-stop" x="147" y="152" width="24" height="24"/>
<text class="alert" x="159" y="190">중복 거절</text>
<rect class="line" x="5" y="221" width="390" height="196" rx="12"/>
<text class="label center" x="200" y="243">DB 밖 · 메일은 두 번 갈 수도 있어요</text>
<rect class="surface" x="26" y="261" width="348" height="145" rx="12"/>
<text class="big" x="200" y="285">받은메일함 · 2통</text>
<use href="#rd-envelope" x="48" y="307" width="34" height="24"/>
<text class="big" x="179" y="319">11월 정산</text>
<text class="small" x="327" y="319">00:00</text>
<use href="#rd-envelope" x="48" y="359" width="34" height="24"/>
<text class="big" x="179" y="371">11월 정산</text>
<text class="small" x="327" y="371">00:00</text>
<path class="rule" d="M42,345 L358,345"/>
<path class="rule" d="M12,217 L388,217"/>
</g>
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
