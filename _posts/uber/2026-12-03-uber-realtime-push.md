---
layout: post
title: "Uber는 운행 제안을 기사에게 어떻게 바로 알릴까?"
description: "그림으로 보는 Uber 실시간 푸시: 계속 묻기(polling)가 왜 문제였는지, RAMEN이 SSE 연결과 번호·heartbeat·재연결로 운행 제안을 어떻게 전하는지, 2022년 gRPC로 왜 바꿨는지, 연결이 많을 때 뭘 조심하는지 설명합니다."
date: 2026-12-03 22:55:00 +0900
series: uber
episode: 4
summary: "Uber는 앱이 계속 묻는 대신 연결을 열어 두고 서버가 먼저 보내는 RAMEN을 만들었어요. 번호를 붙여 빠진 소식을 다시 보내고, 2022년에는 gRPC로 바꿔 도착 확인을 바로 받게 했어요."
youtube: tfhYE8KwDbw
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-check=circle-check. -->
<symbol id="i-car" viewBox="0 0 24 24"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><path d="M6 6h.01M6 18h.01"/></symbol>
<symbol id="i-smartphone" viewBox="0 0 24 24"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></symbol>
<symbol id="i-send" viewBox="0 0 24 24"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></symbol>
<symbol id="i-database" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">요구: 새 소식은 바로 닿아야 해요</h2>

<section class="slide">
<h3>배차가 짝을 정하면 앱에 알려야 해요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="배차 서버가 짝을 정한 뒤 기사 앱에는 운행 제안을 보내고 승객 앱에는 배차 소식을 보낸다. 중간 단계는 생략했다">
<defs><marker id="rp1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="228" rx="12"/>
<circle class="kafka" cx="200" cy="66" r="32"/><use class="ic" href="#i-server" x="179" y="45" width="42" height="42"/><text class="big" x="200" y="118">배차</text>
<path class="line" d="M164,84 L90,152" marker-end="url(#rp1)"/><text class="chip" x="82" y="108">운행 제안</text>
<path class="line" d="M236,84 L310,152" marker-end="url(#rp1)"/><text class="chip" x="322" y="108">배차 소식</text>
<circle class="box" cx="66" cy="172" r="24"/><use class="ic" href="#i-car" x="50" y="156" width="32" height="32"/><text class="chip" x="66" y="214">기사 앱</text>
<circle class="box" cx="334" cy="172" r="24"/><use class="ic" href="#i-user-round" x="318" y="156" width="32" height="32"/><text class="chip" x="334" y="214">승객 앱</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M164,84 L90,152"/></circle>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M236,84 L310,152"/></circle>
<text class="small" x="200" y="196">중간 단계 생략</text>
</svg>
<ol class="steps">
<li>운행 제안은 이 승객을 태울지 묻는 일이에요</li>
<li>앱은 서버에서 생긴 일을 스스로 알 수 없어요</li>
</ol>
<p class="more">누구를 보낼지 정하는 법은 <a href="{{ '/2026/12/03/uber-dispatch-matching/' | relative_url }}">3편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>운행 제안은 빨리 빠짐없이 닿아야 해요</h3>
<svg class="dg" viewBox="0 0 400 312" role="img" aria-label="어려운 조건 세 가지. 첫째, 운행 제안은 30초 동안만 유효하다. 둘째, 휴대폰 연결은 끊길 수 있다. 셋째, 동시에 열린 연결이 150만 개를 넘는다">
<rect class="line" x="6" y="6" width="388" height="300" rx="12"/>
<circle class="bad" cx="66" cy="56" r="28"/><use class="ic" href="#i-clock" x="48" y="38" width="36" height="36"/>
<text class="big" x="248" y="44">30초</text>
<text class="chip" x="248" y="74">제안이 유효한 시간</text>
<path class="line" d="M6,106 L394,106"/>
<circle class="box" cx="66" cy="156" r="28"/><use class="ic" href="#i-smartphone" x="48" y="138" width="36" height="36"/>
<text class="big" x="248" y="144">끊김</text>
<text class="chip" x="248" y="174">휴대폰 연결은 끊겨요</text>
<path class="line" d="M6,206 L394,206"/>
<circle class="box" cx="66" cy="256" r="28"/><use class="ic" href="#i-server" x="48" y="238" width="36" height="36"/>
<text class="big" x="248" y="244">150만+</text>
<text class="chip" x="248" y="274">동시에 열린 연결</text>
</svg>
<ol class="steps">
<li>제안이 늦게 닿으면 기사가 답할 시간이 줄어요</li>
<li>연결이 끊긴 사이의 소식도 챙겨야 해요</li>
<li>많은 앱의 연결을 한꺼번에 버텨야 해요</li>
</ol>
<p class="more">30초는 2022년 글, 150만은 2020년 글의 값이에요 · 참고: <a href="https://www.uber.com/blog/ubers-next-gen-push-platform-on-grpc/">Uber: Next Gen Push Platform on gRPC (2022)</a> · <a href="https://www.uber.com/blog/real-time-push-platform/">Uber: Real-Time Push Platform (2020)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">설계: 묻지 말고 서버가 보내요</h2>

<section class="slide">
<h3>한때 요청의 80%가 계속 묻기였어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="기사 앱이 서버 입구에 새 제안이 있는지 반복해서 묻는다. 한때 서버 입구가 받은 요청 중 80%가 이런 계속 묻기였고 앱 배터리가 닳고 앱이 느려졌다">
<defs><marker id="rp2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<circle class="box" cx="60" cy="66" r="26"/><use class="ic" href="#i-car" x="44" y="50" width="33" height="33"/><text class="chip" x="60" y="108">기사 앱</text>
<circle class="bad" cx="340" cy="66" r="26"/><use class="ic" href="#i-server" x="324" y="50" width="33" height="33"/><text class="chip" x="340" y="108">서버 입구</text>
<path class="line" d="M92,48 L308,48" marker-end="url(#rp2)"/>
<path class="line" d="M92,66 L308,66" marker-end="url(#rp2)"/>
<path class="line" d="M92,84 L308,84" marker-end="url(#rp2)"/>
<text class="chip" x="200" y="108">새 제안 있어요? 반복</text>
<text class="label center" x="200" y="144">한때 서버 입구가 받은 요청</text>
<rect class="bad" x="30" y="162" width="272" height="40" rx="6"/><text class="chip" x="166" y="182">계속 묻기 80%</text>
<rect class="box" x="302" y="162" width="68" height="40" rx="6"/><text class="chip" x="336" y="182">나머지</text>
<text class="alert" x="200" y="236">앱 배터리가 닳고 앱이 느려져요</text>
<circle class="packet" r="5"><animateMotion dur="1.2s" repeatCount="indefinite" path="M92,66 L308,66"/></circle>
</svg>
<ol class="steps">
<li>이렇게 계속 묻는 방식을 polling이라고 해요</li>
<li>서버 입구(API gateway)는 요청을 처음 받아요</li>
<li>잦은 요청은 통신망도 붐비게 했어요</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/blog/real-time-push-platform/">Uber: Real-Time Push Platform (2020)</a></p>
</section>

<section class="slide">
<h3>연결을 열어 두면 생기자마자 보내요</h3>
<svg class="dg" viewBox="0 0 400 354" role="img" aria-label="같은 시간 축 비교. 위 카드의 계속 묻기는 앱이 여러 번 묻는데 제안이 생기기 전에는 서버가 없다고 답하고, 생긴 뒤 다음에 물을 때에야 전달된다. 아래 카드의 서버가 보내기는 연결을 열어 두었다가 제안이 생기자마자 서버가 앱에 보낸다. 횟수와 시점은 설명용 예시다">
<defs><marker id="rp3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="166" rx="12"/>
<text class="label center" x="200" y="26">계속 묻기</text>
<text class="chip" x="42" y="66">앱</text>
<path class="line dash" d="M72,66 L380,66"/>
<text class="chip" x="42" y="128">서버</text>
<path class="line dash" d="M72,128 L380,128"/>
<path class="line" d="M82,68 L98,124" marker-end="url(#rp3)"/>
<path class="line" d="M100,124 L116,70" marker-end="url(#rp3)"/>
<path class="line" d="M138,68 L154,124" marker-end="url(#rp3)"/>
<path class="line" d="M156,124 L172,70" marker-end="url(#rp3)"/>
<path class="line" d="M194,68 L210,124" marker-end="url(#rp3)"/>
<path class="line" d="M212,124 L228,70" marker-end="url(#rp3)"/>
<path class="line" d="M310,68 L326,124" marker-end="url(#rp3)"/>
<path class="line" d="M328,124 L344,70" marker-end="url(#rp3)"/>
<path class="mark" d="M236,140 l7,12 h-14 z"/>
<text class="small" x="108" y="152">서버: 없어요</text>
<text class="chip" x="236" y="163">제안 생김</text>
<text class="alert" x="340" y="152">다음에 전달</text>
<rect class="line" x="6" y="182" width="388" height="166" rx="12"/>
<text class="label center" x="200" y="202">서버가 보내기</text>
<text class="chip" x="42" y="242">앱</text>
<text class="chip" x="42" y="304">서버</text>
<rect class="new" x="82" y="246" width="298" height="54" rx="6"/>
<text class="small" x="150" y="273">앱이 먼저 연 연결</text>
<path class="line dash" d="M72,242 L380,242"/>
<path class="line dash" d="M72,304 L380,304"/>
<path class="line" d="M236,300 L254,246" marker-end="url(#rp3)"/>
<path class="mark" d="M236,316 l7,12 h-14 z"/>
<text class="chip" x="236" y="339">제안 생김</text>
<text class="chip" x="322" y="273">바로 전달</text>
<circle class="packet" r="5"><animateMotion dur="2s" repeatCount="indefinite" path="M236,300 L254,246"/></circle>
</svg>
<ol class="steps">
<li>위는 앱이 다시 물어야 제안을 받아요 (예시)</li>
<li>서버가 먼저 보내는 방식을 push라고 해요</li>
<li>Uber는 이 푸시 시스템을 RAMEN이라 불러요</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/blog/real-time-push-platform/">Uber: Real-Time Push Platform (2020)</a></p>
</section>

<section class="slide">
<h3>언제 무엇을 보낼지 나눠 정해요</h3>
<svg class="dg" viewBox="0 0 400 420" role="img" aria-label="위에서 아래로 이어지는 그림. 1 승객의 차 호출 같은 일이 Fireball에 알려진다. 2 Fireball이 지금 보낼지 정하고 API gateway에 요청한다. 3 API gateway가 보낼 내용을 만들어 RAMEN 서버에 넘긴다. 4 RAMEN 서버가 열어 둔 연결로 기사 앱에 전한다">
<defs><marker id="rp4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="408" rx="12"/>
<circle class="box" cx="66" cy="48" r="24"/><use class="ic" href="#i-user-round" x="51" y="33" width="31" height="31"/>
<text class="big" x="244" y="40">승객의 차 호출</text>
<text class="chip" x="244" y="64">보낼 계기가 생겨요</text>
<circle class="box" cx="66" cy="130" r="24"/><use class="ic" href="#i-clock" x="51" y="115" width="31" height="31"/>
<text class="big" x="244" y="122">Fireball</text>
<text class="chip" x="244" y="146">언제 보낼지 정해요</text>
<circle class="box" cx="66" cy="212" r="24"/><use class="ic" href="#i-server" x="51" y="197" width="31" height="31"/>
<text class="big" x="244" y="204">API gateway</text>
<text class="chip" x="244" y="228">무엇을 보낼지 만들어요</text>
<circle class="kafka" cx="66" cy="294" r="24"/><use class="ic" href="#i-send" x="51" y="279" width="31" height="31"/>
<text class="big" x="244" y="286">RAMEN 서버</text>
<text class="chip" x="244" y="310">연결을 쥐고 전해요</text>
<circle class="box" cx="66" cy="376" r="24"/><use class="ic" href="#i-car" x="51" y="361" width="31" height="31"/>
<text class="big" x="244" y="368">기사 앱</text>
<text class="chip" x="244" y="392">운행 제안을 받아요</text>
<path class="line" d="M66,76 L66,102" marker-end="url(#rp4)"/>
<text class="small" x="170" y="90">이 일을 Fireball이 봄</text>
<path class="line" d="M66,158 L66,184" marker-end="url(#rp4)"/>
<text class="small" x="170" y="172">내용을 만들라고 요청</text>
<path class="line" d="M66,240 L66,266" marker-end="url(#rp4)"/>
<text class="small" x="170" y="254">만든 내용을 RAMEN에</text>
<path class="line" d="M66,322 L66,348" marker-end="url(#rp4)"/>
<text class="small" x="170" y="336">열어 둔 연결로 전달</text>
<circle class="packet" r="5"><animateMotion dur="3.2s" repeatCount="indefinite" path="M66,76 L66,102 M66,158 L66,184 M66,240 L66,266 M66,322 L66,348"/></circle>
</svg>
<ol class="steps">
<li>Fireball은 보낼 때를 정하는 작은 서비스예요</li>
<li>API gateway는 보낼 제안 내용도 만들어요</li>
</ol>
<p class="more">배차와 Fireball 사이의 단계는 생략했어요 · 참고: <a href="https://www.uber.com/blog/real-time-push-platform/">Uber: Real-Time Push Platform (2020)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">전달: 끊겨도 빠뜨리지 않아요</h2>

<section class="slide">
<h3>신호가 7초 끊기면 앱이 다시 연결해요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="위 카드는 연결이 살아 있을 때로 서버가 4초마다 작은 신호를 앱에 보낸다. 아래 카드는 연결이 끊겼을 때로 서버의 신호가 앱에 닿지 않고, 7초 동안 조용하면 앱이 서버에 다시 연결한다">
<defs><marker id="rp5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="122" rx="12"/>
<text class="label center" x="200" y="26">연결이 살아 있을 때</text>
<circle class="kafka" cx="60" cy="72" r="22"/><use class="ic" href="#i-send" x="46" y="58" width="28" height="28"/><text class="chip" x="60" y="112">서버</text>
<circle class="box" cx="340" cy="72" r="22"/><use class="ic" href="#i-smartphone" x="326" y="58" width="28" height="28"/><text class="chip" x="340" y="112">앱</text>
<path class="line" d="M90,72 L308,72" marker-end="url(#rp5)"/>
<text class="chip" x="200" y="54">4초마다 작은 신호</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M90,72 L308,72"/></circle>
<rect class="line" x="6" y="138" width="388" height="176" rx="12"/>
<text class="label center" x="200" y="158">연결이 끊겼을 때</text>
<circle class="bad" cx="60" cy="226" r="22"/><use class="ic" href="#i-send" x="46" y="212" width="28" height="28"/><text class="chip" x="60" y="266">서버</text>
<circle class="box" cx="340" cy="226" r="22"/><use class="ic" href="#i-smartphone" x="326" y="212" width="28" height="28"/><text class="chip" x="340" y="266">앱</text>
<path class="line" d="M90,208 L196,208"/>
<text class="alert" x="212" y="209">✕</text>
<text class="chip" x="150" y="190">① 신호 안 닿음</text>
<text class="alert" x="270" y="190">② 7초 조용</text>
<path class="line" d="M308,240 L92,240" marker-end="url(#rp5)"/>
<text class="chip" x="200" y="258">③ 앱이 다시 연결</text>
<text class="small" x="200" y="294">신호도 소식도 없으면 끊겼다고 봐요</text>
</svg>
<ol class="steps">
<li>RAMEN의 첫 연결 방식은 SSE였어요</li>
<li>SSE는 서버에서 앱 쪽으로만 계속 보내요</li>
<li>서버의 작은 신호를 heartbeat라고 불러요</li>
</ol>
<p class="more">4초와 7초는 2020년 글의 값이에요 · 참고: <a href="https://www.uber.com/blog/real-time-push-platform/">Uber: Real-Time Push Platform (2020)</a></p>
</section>

<section class="slide">
<h3>다시 이을 때 받은 번호를 알려요</h3>
<svg class="dg" viewBox="0 0 400 340" role="img" aria-label="순서 그림. 1 RAMEN 서버가 1번과 2번 소식을 보내 앱이 받는다. 2 서버가 보낸 3번 소식은 연결이 끊겨 앱에 닿지 않는다. 3 앱이 다시 연결하며 2번까지 받았다고 알린다. 4 서버가 3번 소식을 다시 보낸다. 번호는 설명용 예시다">
<defs><marker id="rp6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="328" rx="12"/>
<circle class="kafka" cx="80" cy="46" r="20"/><use class="ic" href="#i-send" x="67" y="33" width="26" height="26"/><text class="chip" x="80" y="82">RAMEN 서버</text>
<circle class="box" cx="320" cy="46" r="20"/><use class="ic" href="#i-smartphone" x="307" y="33" width="26" height="26"/><text class="chip" x="320" y="82">앱</text>
<path class="line dash" d="M80,98 L80,322"/>
<path class="line dash" d="M320,98 L320,322"/>
<text class="chip" x="200" y="114">① 서버가 1번·2번 보냄</text>
<path class="line" d="M80,132 L320,132" marker-end="url(#rp6)"/>
<text class="chip" x="200" y="169">② 3번은 끊겨서 못 닿음</text>
<path class="line" d="M80,187 L236,187"/>
<text class="alert" x="252" y="188">✕</text>
<text class="chip" x="200" y="221">③ 앱: 2번까지 받고 재연결</text>
<path class="line" d="M320,239 L80,239" marker-end="url(#rp6)"/>
<text class="chip" x="200" y="279">④ 서버가 3번 다시 보냄</text>
<path class="line" d="M80,297 L320,297" marker-end="url(#rp6)"/>
<circle class="packet" r="5"><animateMotion dur="3.2s" repeatCount="indefinite" path="M80,132 L320,132 M320,239 L80,239 L80,297 L320,297"/></circle>
</svg>
<ol class="steps">
<li>서버는 소식마다 순서 번호(seq)를 붙여요</li>
<li>다시 보내다 보면 같은 소식이 또 올 수 있어요</li>
<li>이 약속을 한 번 이상 전달(at-least-once)이라 해요</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/blog/real-time-push-platform/">Uber: Real-Time Push Platform (2020)</a></p>
</section>

<section class="slide">
<h3>다시 보내기는 유효 시간까지만 해요</h3>
<svg class="dg" viewBox="0 0 400 262" role="img" aria-label="같은 시간 축 그림. 1 유효 시간 안에 RAMEN 서버가 보낸 소식이 기사 앱에 닿지 않는다. 2 유효 시간 안이라 서버가 다시 보낸다. 3 앱의 확인이 끝내 없어도 만료 뒤에는 서버가 보내지 않는다">
<defs><marker id="rp7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="250" rx="12"/>
<rect class="new" x="66" y="28" width="220" height="38" rx="6"/><text class="chip" x="176" y="47">유효 시간 안</text>
<rect class="box" x="294" y="28" width="88" height="38" rx="6"/><text class="chip" x="338" y="47">만료 뒤</text>
<text class="chip" x="36" y="96">서버</text><path class="line dash" d="M66,96 L382,96"/>
<text class="chip" x="36" y="190">앱</text><path class="line dash" d="M66,190 L382,190"/>
<path class="line" d="M96,98 L116,148"/><text class="alert" x="122" y="162">✕</text>
<path class="line" d="M206,98 L240,186" marker-end="url(#rp7)"/>
<text class="alert" x="338" y="144">✕</text>
<text class="chip" x="108" y="218">① 못 닿음</text><text class="chip" x="228" y="218">② 다시 보냄</text><text class="alert" x="338" y="218">③ 안 보냄</text>
<text class="small" x="200" y="242">시간은 왼쪽에서 오른쪽으로 흘러요</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M206,98 L240,186"/></circle>
</svg>
<ol class="steps">
<li>확인이 없으면 보관해 둔 내용을 다시 보내요</li>
<li>소식마다 유효 시간(TTL)이 정해져 있어요</li>
<li>TTL은 소식에 따라 몇 초부터 30분까지예요</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/blog/real-time-push-platform/">Uber: Real-Time Push Platform (2020)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">개선: 확인은 빠르게 서버는 여러 대로</h2>

<section class="slide">
<h3>gRPC로 바꾸니 받았다는 확인이 바로 와요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="위 카드의 SSE는 서버가 제안을 보내는 연결과 앱이 30초마다 확인을 보내는 별도 요청이 따로 있어 서버는 도착 여부를 최대 30초 모른다. 아래 카드의 gRPC는 연결 하나에서 서버의 제안과 앱의 확인이 양쪽으로 오가고 확인이 바로 온다">
<defs><marker id="rp8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="156" rx="12"/>
<text class="label center" x="200" y="26">SSE (처음)</text>
<circle class="box" cx="56" cy="90" r="22"/><use class="ic" href="#i-send" x="42" y="76" width="28" height="28"/><text class="chip" x="56" y="130">서버</text>
<circle class="box" cx="344" cy="90" r="22"/><use class="ic" href="#i-car" x="330" y="76" width="28" height="28"/><text class="chip" x="344" y="130">기사 앱</text>
<path class="line" d="M84,76 L314,76" marker-end="url(#rp8)"/>
<text class="chip" x="200" y="60">① 제안 (열어 둔 연결)</text>
<path class="line dash" d="M316,108 L86,108" marker-end="url(#rp8)"/>
<text class="chip" x="200" y="126">② 30초마다 따로 확인</text>
<text class="alert" x="200" y="148">도착 여부를 최대 30초 몰라요</text>
<rect class="line" x="6" y="172" width="388" height="152" rx="12"/>
<text class="label center" x="200" y="192">gRPC (2022)</text>
<circle class="kafka" cx="56" cy="256" r="22"/><use class="ic" href="#i-send" x="42" y="242" width="28" height="28"/><text class="chip" x="56" y="296">서버</text>
<circle class="kafka" cx="344" cy="256" r="22"/><use class="ic" href="#i-car" x="330" y="242" width="28" height="28"/><text class="chip" x="344" y="296">기사 앱</text>
<rect class="new" x="84" y="226" width="232" height="60" rx="10"/>
<path class="line" d="M90,242 L310,242" marker-end="url(#rp8)"/>
<path class="line" d="M310,270 L90,270" marker-end="url(#rp8)"/>
<text class="chip" x="200" y="214">① 제안</text>
<text class="chip" x="200" y="256">연결 하나로 양방향</text>
<text class="chip" x="200" y="306">② 확인 바로</text>
<circle class="packet" r="5"><animateMotion dur="2s" repeatCount="indefinite" path="M90,242 L310,242 L310,270 L90,270"/></circle>
</svg>
<ol class="steps">
<li>30초짜리 제안에 30초 늦은 확인은 너무 느려요</li>
<li>gRPC는 연결 하나로 양쪽이 계속 보내요</li>
<li>전달 성공률도 최소 1~2% 올랐대요</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/blog/ubers-next-gen-push-platform-on-grpc/">Uber: Next Gen Push Platform on gRPC (2022)</a></p>
</section>

<section class="slide">
<h3>연결이 많으면 서버가 나눠 맡아요</h3>
<svg class="dg" viewBox="0 0 400 348" role="img" aria-label="API gateway가 보낼 것을 RAMEN의 앞 서버 StreamgateFE에 주면 앞 서버가 사용자 2의 연결을 맡은 연결 서버 2로 넘긴다. 연결 서버 1, 2, 3은 각각 사용자 1, 2, 3의 앱과 연결이 열려 있고 서버와 사용자는 더 많다">
<defs><marker id="rp9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="336" rx="12"/>
<circle class="box" cx="56" cy="50" r="22"/><use class="ic" href="#i-server" x="42" y="36" width="28" height="28"/><text class="chip" x="56" y="90">API gateway</text>
<path class="line" d="M82,50 L142,50" marker-end="url(#rp9)"/>
<text class="small" x="112" y="30">보낼 것</text>
<circle class="box" cx="170" cy="50" r="22"/><use class="ic" href="#i-server" x="156" y="36" width="28" height="28"/>
<text class="chip" x="290" y="40">앞 서버</text>
<text class="small" x="290" y="62">StreamgateFE</text>
<path class="line" d="M170,76 L170,138" marker-end="url(#rp9)"/>
<text class="small" x="252" y="108">사용자 2 담당에게</text>
<circle class="box" cx="60" cy="166" r="22"/><use class="ic" href="#i-send" x="46" y="152" width="28" height="28"/><text class="chip" x="60" y="206">연결 서버 1</text>
<circle class="kafka" cx="170" cy="166" r="22"/><use class="ic" href="#i-send" x="156" y="152" width="28" height="28"/><text class="chip" x="170" y="206">연결 서버 2</text>
<circle class="box" cx="280" cy="166" r="22"/><use class="ic" href="#i-send" x="266" y="152" width="28" height="28"/><text class="chip" x="280" y="206">연결 서버 3</text>
<text class="big" x="360" y="166">⋯</text>
<path class="line" d="M60,220 L60,260"/>
<path class="line" d="M170,220 L170,260" marker-end="url(#rp9)"/>
<path class="line" d="M280,220 L280,260"/>
<text class="small" x="114" y="240">열린 연결</text>
<circle class="box" cx="60" cy="284" r="20"/><use class="ic" href="#i-smartphone" x="47" y="271" width="26" height="26"/><text class="chip" x="60" y="322">사용자 1</text>
<circle class="kafka" cx="170" cy="284" r="20"/><use class="ic" href="#i-smartphone" x="157" y="271" width="26" height="26"/><text class="chip" x="170" y="322">사용자 2</text>
<circle class="box" cx="280" cy="284" r="20"/><use class="ic" href="#i-smartphone" x="267" y="271" width="26" height="26"/><text class="chip" x="280" y="322">사용자 3</text>
<text class="big" x="360" y="284">⋯</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M82,50 L142,50 M170,76 L170,138 M170,220 L170,260"/></circle>
</svg>
<ol class="steps">
<li>RAMEN은 앞 서버와 연결 서버(Streamgate)로 나눠요</li>
<li>앞 서버는 사용자 ID로 담당 서버를 골라요</li>
<li>서버가 늘거나 꺼지면 관리 도구가 다시 나눠 맡겨요</li>
</ol>
<p class="more">사용자 ID 기준은 2022년 글에 나와요 · 참고: <a href="https://www.uber.com/blog/real-time-push-platform/">Uber: Real-Time Push Platform (2020)</a> · <a href="https://www.uber.com/blog/ubers-next-gen-push-platform-on-grpc/">Uber: Next Gen Push Platform on gRPC (2022)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정리: 전체 흐름과 대가</h2>

<section class="slide">
<h3>제안은 앱에 가고 확인이 돌아와요</h3>
<svg class="dg" viewBox="0 0 400 410" role="img" aria-label="순서 그림. 1 Fireball이 API gateway에 보내라고 요청한다. 2 API gateway가 운행 제안 내용을 RAMEN 서버에 넘긴다. 3 RAMEN 서버가 다시 보낼 수 있게 내용을 저장한다. 4 RAMEN 서버가 기사 앱에 제안을 보낸다. 5 기사 앱이 받았다는 확인을 RAMEN 서버에 보낸다">
<defs><marker id="rp10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="398" rx="12"/>
<circle class="box" cx="50" cy="42" r="20"/><use class="ic" href="#i-clock" x="37" y="29" width="26" height="26"/><text class="chip" x="50" y="76">Fireball</text>
<circle class="box" cx="150" cy="42" r="20"/><use class="ic" href="#i-server" x="137" y="29" width="26" height="26"/><text class="chip" x="150" y="76">API gateway</text>
<circle class="kafka" cx="250" cy="42" r="20"/><use class="ic" href="#i-send" x="237" y="29" width="26" height="26"/><text class="chip" x="250" y="76">RAMEN 서버</text>
<circle class="box" cx="350" cy="42" r="20"/><use class="ic" href="#i-car" x="337" y="29" width="26" height="26"/><text class="chip" x="350" y="76">기사 앱</text>
<path class="line dash" d="M50,92 L50,392"/>
<path class="line dash" d="M150,92 L150,392"/>
<path class="line dash" d="M250,92 L250,392"/>
<path class="line dash" d="M350,92 L350,392"/>
<text class="chip" x="100" y="108">① Fireball이</text>
<text class="chip" x="100" y="126">요청해요</text>
<path class="line" d="M50,142 L150,142" marker-end="url(#rp10)"/>
<text class="chip" x="200" y="166">② 제안 내용</text>
<text class="chip" x="200" y="184">넘겨요</text>
<path class="line" d="M150,200 L250,200" marker-end="url(#rp10)"/>
<rect class="new" x="166" y="216" width="168" height="30" rx="6"/><text class="chip" x="250" y="231">③ RAMEN이 저장해요</text>
<text class="chip" x="300" y="266">④ 제안을</text>
<text class="chip" x="300" y="284">앱에 보냄</text>
<path class="line" d="M250,300 L350,300" marker-end="url(#rp10)"/>
<text class="chip" x="300" y="334">⑤ 앱이</text>
<text class="chip" x="300" y="352">받았대요</text>
<path class="line" d="M350,370 L250,370" marker-end="url(#rp10)"/>
<circle class="packet" r="5"><animateMotion dur="3.6s" repeatCount="indefinite" path="M50,142 L150,142 L150,200 L250,200 L250,300 L350,300 L350,370 L250,370"/></circle>
</svg>
<ol class="steps">
<li>확인이 없으면 RAMEN이 유효 시간 안에 또 보내요</li>
<li>받았다는 확인과 기사의 수락은 다른 일이에요</li>
</ol>
<p class="more">공개 글을 이어 그려 앞 서버 단계는 생략했어요 · 수락 뒤 운행 상태는 <a href="{{ '/2026/12/03/uber-trip-state/' | relative_url }}">5편</a>에서 다뤄요 · 참고: <a href="https://www.uber.com/blog/real-time-push-platform/">Uber: Real-Time Push Platform (2020)</a> · <a href="https://www.uber.com/blog/ubers-next-gen-push-platform-on-grpc/">Uber: Next Gen Push Platform on gRPC (2022)</a></p>
</section>

<section class="slide">
<h3>연결을 열어 두면 챙길 일이 생겨요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="챙길 일 세 가지. 첫째, 서버는 앱마다 열린 연결을 쥐고 있어야 한다. 둘째, 앱은 연결이 끊긴 것을 알아채고 다시 이어야 한다. 셋째, 같은 3번 소식이 두 번 오면 앱이 한 번만 처리해야 한다">
<rect class="line" x="6" y="6" width="388" height="96" rx="12"/>
<circle class="box" cx="60" cy="54" r="26"/><use class="ic" href="#i-server" x="44" y="38" width="33" height="33"/>
<text class="big" x="240" y="40">열린 연결</text>
<text class="chip" x="240" y="72">서버가 앱마다 쥐고 있어요</text>
<rect class="line" x="6" y="112" width="388" height="96" rx="12"/>
<circle class="bad" cx="60" cy="160" r="26"/><use class="ic" href="#i-smartphone" x="44" y="144" width="33" height="33"/>
<text class="big" x="240" y="146">끊긴 연결</text>
<text class="chip" x="240" y="178">앱이 알아채고 다시 이어요</text>
<rect class="line" x="6" y="218" width="388" height="96" rx="12"/>
<circle class="box" cx="44" cy="266" r="18"/><use class="ic" href="#i-send" x="33" y="255" width="23" height="23"/><text class="chip" x="44" y="298">3번</text>
<circle class="bad" cx="96" cy="266" r="18"/><use class="ic" href="#i-send" x="85" y="255" width="23" height="23"/><text class="chip" x="96" y="298">또 3번</text>
<text class="big" x="250" y="252">겹친 소식</text>
<text class="chip" x="250" y="284">앱이 한 번만 처리해요</text>
</svg>
<ol class="steps">
<li>앱이 늘면 연결 서버도 더 필요해요</li>
<li>재연결 코드와 받은 번호 기억이 필요해요</li>
<li>중복 거르기는 흔히 권하는 설계 방법이에요</li>
</ol>
<p class="more">앱을 껐거나 다른 앱을 볼 때의 알림 방식은 두 Uber 글에 없어요</p>
</section>
</div>

</div>
