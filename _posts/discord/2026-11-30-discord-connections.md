---
layout: post
title: "Discord는 그 많은 연결을 어떻게 버틸까?"
description: "그림으로 보는 Discord 아키텍처: 폴링과 WebSocket의 차이, 접속마다 두는 세션 프로세스, 여러 컴퓨터에 나누는 방법, consistent hashing, 조회가 몰린 장애와 챙길 일을 설명합니다."
date: 2026-11-30 00:00:00 +0900
series: discord
episode: 1
summary: "Discord는 접속마다 가벼운 담당을 하나씩 두고 여러 컴퓨터에 나눠요. 위치는 계산으로 찾고 한곳에 몰리는 조회는 수를 제한해 막아요."
youtube: aNLHx3oJK9s
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-message-square" viewBox="0 0 24 24"><path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/></symbol>
<symbol id="i-clipboard-list" viewBox="0 0 24 24"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></symbol>
<symbol id="i-plug" viewBox="0 0 24 24"><path d="M12 22v-5M15 8V2M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1zM9 8V2"/></symbol>
<symbol id="i-heart-pulse" viewBox="0 0 24 24"><path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/><path d="M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">요구: 새 글을 먼저 보내야 해요</h2>

<section class="slide">
<h3>새 글은 Discord가 먼저 보내야 해요</h3>
<svg class="dg" viewBox="0 0 400 222" role="img" aria-label="Discord에 새 글이 생기면 Discord가 접속자 1, 접속자 2, 접속자 3과 그 밖의 여러 접속자의 앱에 보내야 하는 그림">
<defs><marker id="cn1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="210" rx="12"/>
<path class="line" d="M108,94 L272,42" marker-end="url(#cn1)"/>
<path class="line" d="M110,104 L272,92" marker-end="url(#cn1)"/>
<path class="line" d="M108,114 L272,142" marker-end="url(#cn1)"/>
<circle class="kafka" cx="72" cy="104" r="34"/><use class="ic" href="#i-server" x="52" y="84" width="40" height="40"/>
<text class="big" x="72" y="162">Discord</text>
<text class="small" x="72" y="186">새 글 생김</text>
<circle class="box" cx="298" cy="40" r="20"/><use class="ic" href="#i-user-round" x="285" y="27" width="26" height="26"/><text class="chip" x="356" y="40">접속자 1</text>
<circle class="box" cx="298" cy="90" r="20"/><use class="ic" href="#i-user-round" x="285" y="77" width="26" height="26"/><text class="chip" x="356" y="90">접속자 2</text>
<circle class="box" cx="298" cy="142" r="20"/><use class="ic" href="#i-user-round" x="285" y="129" width="26" height="26"/><text class="chip" x="356" y="142">접속자 3</text>
<text class="big" x="298" y="190">⋮</text>
</svg>
<ol class="steps">
<li>모임 이름인 서버(길드)는 컴퓨터가 아니에요</li>
<li>누가 모임에 쓴 새 글이 Discord에 와요</li>
<li>앱이 가만히 있어도 새 글이 보여야 해요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users">Discord: Elixir 확장 (2017)</a></p>
</section>

<section class="slide">
<h3>2020년 동시 접속은 1200만 명을 넘었어요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="2020년 규모를 나타내는 숫자 두 개. 왼쪽은 동시에 접속한 사람 1200만 명 이상, 오른쪽은 1초마다 앱에 보내는 소식 2600만 건 이상이다">
<rect class="line" x="6" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="101" y="32">동시에</text>
<circle class="box" cx="101" cy="90" r="34"/><use class="ic" href="#i-user-round" x="79" y="68" width="44" height="44"/>
<text class="big" x="101" y="154">1,200만 명+</text>
<text class="small" x="101" y="188">2020년 동시 접속</text>
<rect class="line" x="204" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="299" y="32">1초마다</text>
<circle class="kafka" cx="299" cy="90" r="34"/><use class="ic" href="#i-message-square" x="277" y="68" width="44" height="44"/>
<text class="big" x="299" y="154">2,600만 건+</text>
<text class="small" x="299" y="188">앱에 보내는 소식</text>
</svg>
<ol class="steps">
<li>접속한 사람마다 연결을 맡아 줘야 해요</li>
<li>글 말고도 여러 소식을 앱에 보내요</li>
</ol>
<p class="more">참고: <a href="https://elixir-lang.org/blog/2020/10/08/real-time-communication-at-scale-with-elixir-at-discord/">Elixir 공식 블로그: Discord 사례 (2020)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">연결: 열어 두고 담당을 둬요</h2>

<section class="slide">
<h3>계속 묻지 말고 연결을 열어 둬요</h3>
<svg class="dg" viewBox="0 0 400 404" role="img" aria-label="같은 시간 축에서 두 방식을 비교한 그림. 왼쪽에서 오른쪽으로 시간이 흐르고 두 칸 모두 같은 시점에 Discord에 새 글이 생긴다. 위 계속 묻기(폴링)는 앱이 있느냐고 네 번 묻고 Discord가 매번 답한다. 세 번은 없다고 답하고, 새 글은 생긴 뒤 네 번째 질문의 답으로야 앱에 온다. 아래 연결 열어 두기(WebSocket)는 앱이 연결을 한 번 열고, 새 글이 생기자마자 Discord가 앱에 보낸다. 계속 묻기는 비교를 위한 설계다">
<defs><marker id="dc4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="192" rx="12"/>
<text class="label center" x="200" y="26">계속 묻기 (폴링)</text>
<text class="chip" x="44" y="68">Discord</text><text class="chip" x="44" y="138">앱</text><path class="line dash" d="M82,68 L384,68"/><path class="line dash" d="M82,138 L384,138"/>
<text class="chip" x="110" y="160">있어?</text><path class="line" d="M92,136 L104,72" marker-end="url(#dc4)"/><path class="line" d="M114,70 L126,134" marker-end="url(#dc4)"/>
<text class="chip" x="186" y="160">있어?</text><path class="line" d="M168,136 L180,72" marker-end="url(#dc4)"/><path class="line" d="M190,70 L202,134" marker-end="url(#dc4)"/>
<text class="chip" x="262" y="160">있어?</text><path class="line" d="M244,136 L256,72" marker-end="url(#dc4)"/><path class="line" d="M266,70 L278,134" marker-end="url(#dc4)"/>
<text class="chip" x="338" y="160">있어?</text><path class="line" d="M320,136 L332,72" marker-end="url(#dc4)"/><path class="line" d="M342,70 L354,134" marker-end="url(#dc4)"/>
<circle class="kafka" cx="300" cy="68" r="7"/>
<text class="alert" x="110" y="48">없어요</text><text class="alert" x="186" y="48">없어요</text><text class="alert" x="262" y="48">없어요</text><text class="chip" x="338" y="48">새 글</text>
<text class="small" x="200" y="184">비교용 설계 · 이 예는 4번째에 받아요</text>
<rect class="line" x="6" y="206" width="388" height="192" rx="12"/>
<text class="label center" x="200" y="226">연결 열어 두기 (WebSocket)</text>
<text class="chip" x="44" y="268">Discord</text><text class="chip" x="44" y="338">앱</text><path class="line dash" d="M82,268 L384,268"/><path class="line dash" d="M82,338 L384,338"/>
<text class="chip" x="112" y="360">연결 열기</text><path class="line" d="M92,336 L104,272" marker-end="url(#dc4)"/>
<rect class="new" x="108" y="290" width="276" height="26" rx="6"/><text class="chip" x="204" y="303">열린 연결이 이어져요</text>
<circle class="kafka" cx="300" cy="268" r="7"/>
<path class="line" d="M302,276 L314,334" marker-end="url(#dc4)"/>
<text class="chip" x="314" y="360">새 글</text>
<text class="small" x="200" y="384">노란 점: Discord에 새 글이 생긴 때</text>
</svg>
<ol class="steps">
<li>100만 명이 2초마다 물으면 초당 50만 번 (예시)</li>
<li>새 글이 없어도 질문과 답은 계속 오가요</li>
<li>연결을 열어 두면 Discord가 먼저 보내요</li>
</ol>
<p class="more">참고: <a href="https://docs.discord.com/developers/events/gateway">Discord Gateway 문서(개발자용)</a></p>
</section>

<section class="slide">
<h3>접속하면 전담 담당이 생겨요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="접속자의 앱 1, 2, 3이 각각 계속 열린 연결 하나로 Discord 안의 자기 담당 1, 2, 3과 이어진 그림. 앱과 담당은 그린 것보다 더 많다">
<rect class="line" x="6" y="6" width="388" height="278" rx="12"/>
<rect class="line dash" x="250" y="22" width="134" height="248" rx="12"/>
<text class="label center" x="317" y="42">Discord</text>
<text class="chip" x="163" y="42">열린 연결</text>
<circle class="box" cx="44" cy="70" r="22"/><use class="ic" href="#i-user-round" x="30" y="56" width="28" height="28"/>
<text class="chip" x="100" y="54">앱 1</text>
<path class="line" d="M68,70 L292,70"/>
<circle class="new" cx="316" cy="70" r="22"/><use class="ic" href="#i-plug" x="302" y="56" width="28" height="28"/>
<text class="chip" x="363" y="70">담당 1</text>
<circle class="box" cx="44" cy="126" r="22"/><use class="ic" href="#i-user-round" x="30" y="112" width="28" height="28"/>
<text class="chip" x="100" y="110">앱 2</text>
<path class="line" d="M68,126 L292,126"/>
<circle class="new" cx="316" cy="126" r="22"/><use class="ic" href="#i-plug" x="302" y="112" width="28" height="28"/>
<text class="chip" x="363" y="126">담당 2</text>
<circle class="box" cx="44" cy="182" r="22"/><use class="ic" href="#i-user-round" x="30" y="168" width="28" height="28"/>
<text class="chip" x="100" y="166">앱 3</text>
<path class="line" d="M68,182 L292,182"/>
<circle class="new" cx="316" cy="182" r="22"/><use class="ic" href="#i-plug" x="302" y="168" width="28" height="28"/>
<text class="chip" x="363" y="182">담당 3</text>
<text class="big" x="44" y="238">⋮</text>
<text class="big" x="316" y="238">⋮</text>
</svg>
<ol class="steps">
<li>새 글을 보내려면 연결을 맡을 곳이 필요해요</li>
<li>Discord는 접속마다 담당(세션 프로세스)을 둬요</li>
<li>담당은 맡은 연결로 새 글을 앱에 보내요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users">Discord: Elixir 확장 (2017)</a> · <a href="https://docs.discord.com/developers/events/gateway">Gateway 문서(개발자용)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">규모: 가볍게 만들고 나눠요</h2>

<section class="slide">
<h3>담당은 가벼워서 많이 둘 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="실행 프로그램 하나 안에 접속 담당 1, 2, 3과 그 밖의 많은 담당이 함께 있는 그림. 2017년 글 기준으로 실행 프로그램인 Erlang VM 하나가 최대 50만 담당을 둘 수 있었다">
<rect class="line" x="6" y="6" width="388" height="228" rx="12"/>
<rect class="line dash" x="26" y="22" width="348" height="130" rx="12"/>
<text class="label center" x="200" y="46">실행 프로그램 하나</text>
<circle class="new" cx="76" cy="94" r="24"/><use class="ic" href="#i-plug" x="61" y="79" width="30" height="30"/><text class="chip" x="76" y="136">담당 1</text>
<circle class="new" cx="156" cy="94" r="24"/><use class="ic" href="#i-plug" x="141" y="79" width="30" height="30"/><text class="chip" x="156" y="136">담당 2</text>
<circle class="new" cx="236" cy="94" r="24"/><use class="ic" href="#i-plug" x="221" y="79" width="30" height="30"/><text class="chip" x="236" y="136">담당 3</text>
<text class="big" x="320" y="94">⋮</text>
<text class="big" x="200" y="182">최대 50만 담당</text>
<text class="small" x="200" y="212">2017년에 공개한 상한</text>
</svg>
<ol class="steps">
<li>담당은 프로세스라는 작은 작업 단위예요</li>
<li>Elixir 언어의 프로세스는 아주 가벼워요</li>
<li>담당은 실행 프로그램에서 돌아요 (Erlang VM)</li>
</ol>
<p class="more">참고: <a href="https://elixir.hexdocs.pm/processes.html">Elixir 문서: Processes</a> · <a href="https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users">Discord: Elixir 확장 (2017)</a></p>
</section>

<section class="slide">
<h3>모임마다 반장이 하나씩 있어요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="담당 1이 자기가 맡은 접속자가 속한 모임 A의 반장과 모임 B의 반장에게 각각 연결하는 그림. 새 글이 생기면 반장이 연결된 담당에게 전달한다">
<defs><marker id="cn5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<circle class="new" cx="62" cy="118" r="32"/><use class="ic" href="#i-plug" x="42" y="98" width="40" height="40"/>
<text class="chip" x="62" y="166">담당 1</text>
<text class="chip" x="184" y="54">① 담당이 연결해요</text>
<text class="chip" x="222" y="122">② 반장이 새 글 전달</text>
<path class="line" d="M96,106 L282,66" marker-end="url(#cn5)"/>
<path class="line" d="M284,82 L102,122" marker-end="url(#cn5)"/>
<path class="line" d="M96,130 L282,176" marker-end="url(#cn5)"/>
<circle class="kafka" cx="318" cy="62" r="30"/><use class="ic" href="#i-clipboard-list" x="299" y="43" width="38" height="38"/>
<text class="chip" x="318" y="108">모임 A 반장</text>
<circle class="kafka" cx="318" cy="178" r="30"/><use class="ic" href="#i-clipboard-list" x="299" y="159" width="38" height="38"/>
<text class="chip" x="318" y="224">모임 B 반장</text>
</svg>
<ol class="steps">
<li>반장(길드 프로세스)은 모임 하나를 맡아요</li>
<li>접속자가 속한 모임마다 담당이 연결해요</li>
<li>반장은 새 글을 연결된 담당에게 보내요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users">Discord: Elixir 확장 (2017)</a></p>
</section>

<section class="slide">
<h3>Discord는 컴퓨터 수백 대를 함께 써요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="담당을 맡는 컴퓨터 1, 2와 반장을 맡는 컴퓨터 1, 2, 그리고 그 밖의 컴퓨터가 함께 일하는 그림. 2020년 공개 값으로 채팅 쪽 Elixir 컴퓨터는 400에서 500대였다">
<rect class="line" x="6" y="6" width="388" height="278" rx="12"/>
<rect class="line dash" x="26" y="22" width="150" height="74" rx="12"/>
<circle class="new" cx="101" cy="50" r="18"/><use class="ic" href="#i-plug" x="89" y="38" width="24" height="24"/>
<text class="chip" x="101" y="82">담당 컴퓨터 1</text>
<rect class="line dash" x="196" y="22" width="150" height="74" rx="12"/>
<circle class="new" cx="271" cy="50" r="18"/><use class="ic" href="#i-plug" x="259" y="38" width="24" height="24"/>
<text class="chip" x="271" y="82">담당 컴퓨터 2</text>
<text class="big" x="370" y="60">⋮</text>
<rect class="line dash" x="26" y="108" width="150" height="74" rx="12"/>
<circle class="kafka" cx="101" cy="136" r="18"/><use class="ic" href="#i-clipboard-list" x="89" y="124" width="24" height="24"/>
<text class="chip" x="101" y="168">반장 컴퓨터 1</text>
<rect class="line dash" x="196" y="108" width="150" height="74" rx="12"/>
<circle class="kafka" cx="271" cy="136" r="18"/><use class="ic" href="#i-clipboard-list" x="259" y="124" width="24" height="24"/>
<text class="chip" x="271" y="168">반장 컴퓨터 2</text>
<text class="big" x="370" y="146">⋮</text>
<text class="big" x="200" y="224">400~500대</text>
<text class="small" x="200" y="256">2020년 채팅 쪽 Elixir 컴퓨터</text>
</svg>
<ol class="steps">
<li>2017년 구조는 담당과 반장 컴퓨터가 따로예요</li>
<li>함께 일하도록 묶은 컴퓨터들이 클러스터예요</li>
<li>담당과 반장이 각각 몇 대인지는 몰라요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users">Discord: Elixir 확장 (2017)</a> · <a href="https://elixir-lang.org/blog/2020/10/08/real-time-communication-at-scale-with-elixir-at-discord/">Elixir 공식 블로그: Discord 사례 (2020)</a></p>
</section>

<section class="slide">
<h3>연결하려면 반장이 있는 곳부터 찾아요</h3>
<svg class="dg" viewBox="0 0 400 518" role="img" aria-label="위 그림: 담당이 모임 A 반장에게 새 글을 받게 해 달라고 바로 말하려 하지만 반장의 주소를 몰라 보내지 못한다. 아래 순서 그림: 담당이 주소부터 찾는다. 1 담당이 계산하니 컴퓨터 B가 나온다. 2 담당이 컴퓨터 B의 안내소에 반장 위치를 묻는다. 3 안내소가 담당에게 위치를 알려 준다. 4 담당이 모임 A 반장에게 연결한다. 컴퓨터 이름은 설명용 예시다">
<defs><marker id="cn7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="118" rx="12"/>
<text class="label center" x="200" y="28">바로 말하고 싶지만</text>
<circle class="new" cx="56" cy="68" r="20"/><use class="ic" href="#i-plug" x="43" y="55" width="26" height="26"/><text class="chip" x="56" y="104">담당</text>
<circle class="kafka" cx="344" cy="68" r="20"/><use class="ic" href="#i-clipboard-list" x="331" y="55" width="26" height="26"/><text class="chip" x="344" y="104">A 반장</text>
<text class="chip" x="146" y="52">새 글 받게 해 줘요</text>
<path class="line" d="M80,68 L228,68"/>
<text class="alert" x="240" y="68">✕</text>
<text class="alert" x="200" y="104">주소를 몰라 못 보내요</text>
<rect class="line" x="6" y="132" width="388" height="380" rx="12"/>
<text class="label center" x="200" y="148">그래서 주소부터 찾아요</text>
<rect class="line dash" x="214" y="164" width="172" height="102" rx="12"/>
<text class="chip" x="300" y="180">컴퓨터 B</text>
<circle class="new" cx="56" cy="214" r="20"/><use class="ic" href="#i-plug" x="43" y="201" width="26" height="26"/>
<text class="chip" x="56" y="250">담당</text>
<circle class="box" cx="250" cy="214" r="20"/><use class="ic" href="#i-message-square" x="237" y="201" width="26" height="26"/>
<text class="chip" x="250" y="250">안내소</text>
<circle class="kafka" cx="344" cy="214" r="20"/><use class="ic" href="#i-clipboard-list" x="331" y="201" width="26" height="26"/>
<text class="chip" x="344" y="250">A 반장</text>
<path class="line dash" d="M56,272 L56,492"/>
<path class="line dash" d="M250,272 L250,492"/>
<path class="line dash" d="M344,272 L344,492"/>
<text class="chip" x="152" y="292">① 계산하니 컴퓨터 B</text>
<path class="line" d="M56,306 L84,306 L84,330 L56,330" marker-end="url(#cn7)"/>
<text class="chip" x="152" y="362">② 반장 어디 있어요?</text>
<path class="line" d="M56,378 L250,378" marker-end="url(#cn7)"/>
<text class="chip" x="152" y="410">③ 여기 있어요</text>
<path class="line" d="M250,426 L56,426" marker-end="url(#cn7)"/>
<text class="chip" x="152" y="460">④ 새 글 받게 연결해요</text>
<path class="line" d="M56,476 L344,476" marker-end="url(#cn7)"/>
</svg>
<ol class="steps">
<li>주소를 모르면 반장에게 말을 못 걸어요</li>
<li>계산으로는 컴퓨터까지만 알아요 (consistent hashing)</li>
<li>그 안 어디인지는 안내소에 물어요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users">Discord: Elixir 확장 (2017)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">사고: 한곳에 몰리면 멈춰요</h2>

<section class="slide">
<h3>2017년엔 위치 조회가 몰려 장애가 났어요</h3>
<svg class="dg" viewBox="0 0 400 380" role="img" aria-label="담당과 안내소 사이의 순서 그림. 1 담당이 반장 위치를 묻는다. 2 답이 늦어 담당의 요청이 시간 초과된다. 3 그 요청은 안내소 대기 줄에 남는다. 4 담당이 잠시 뒤 또 묻는다. 5 기다리는 담당에게 다른 메시지가 쌓인다. 6 담당 쪽 메모리가 바닥난다">
<defs><marker id="cn8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="368" rx="12"/>
<circle class="new" cx="60" cy="42" r="20"/><use class="ic" href="#i-plug" x="47" y="29" width="26" height="26"/>
<text class="chip" x="60" y="76">담당 약 500만</text>
<circle class="bad" cx="340" cy="42" r="20"/><use class="ic" href="#i-message-square" x="327" y="29" width="26" height="26"/>
<text class="chip" x="340" y="76">안내소</text>
<path class="line dash" d="M60,92 L60,358"/>
<path class="line dash" d="M340,92 L340,358"/>
<text class="chip" x="200" y="108">① 담당이 위치를 물어요</text>
<path class="line" d="M60,124 L340,124" marker-end="url(#cn8)"/>
<text class="alert" x="200" y="158">② 담당의 요청이 시간 초과</text>
<text class="alert" x="200" y="194">③ 요청은 안내소 줄에 남아요</text>
<rect class="bad" x="316" y="182" width="48" height="8" rx="2"/><rect class="bad" x="316" y="194" width="48" height="8" rx="2"/><rect class="bad" x="316" y="206" width="48" height="8" rx="2"/>
<text class="chip" x="200" y="232">④ 담당이 또 물어요</text>
<path class="line" d="M60,248 L340,248" marker-end="url(#cn8)"/>
<text class="alert" x="200" y="290">⑤ 담당에 다른 소식이 쌓여요</text>
<rect class="bad" x="36" y="280" width="48" height="8" rx="2"/><rect class="bad" x="36" y="292" width="48" height="8" rx="2"/><rect class="bad" x="36" y="304" width="48" height="8" rx="2"/>
<text class="alert" x="200" y="332">⑥ 담당 쪽 메모리가 바닥나요</text>
</svg>
<ol class="steps">
<li>안내소(guild registry)는 반장을 알려 줘요</li>
<li>반장 컴퓨터마다 하나씩 10곳이었어요</li>
<li>담당 약 500만 개가 몰려 장애가 번졌어요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users">Discord: Elixir 확장 (2017)</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>동시에 묻는 수를 제한해 막았어요</h3>
<svg class="dg" viewBox="0 0 400 350" role="img" aria-label="비교 그림. 위 제한 없음은 담당의 조회 네 개가 모두 안내소에 닿아 몰린다. 아래 제한 있음은 담당이 보내기 전에 처리 중인 수를 확인해, 두 개는 안내소에 보내고 넘친 두 개는 보내지 않고 포기한다. 두 개라는 수는 설명용 예시다">
<defs><marker id="cn9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="156" rx="12"/>
<text class="label center" x="200" y="26">제한 없음</text>
<circle class="new" cx="64" cy="52" r="13"/><use class="ic" href="#i-plug" x="55" y="43" width="18" height="18"/><circle class="new" cx="64" cy="78" r="13"/><use class="ic" href="#i-plug" x="55" y="69" width="18" height="18"/><circle class="new" cx="64" cy="104" r="13"/><use class="ic" href="#i-plug" x="55" y="95" width="18" height="18"/><circle class="new" cx="64" cy="130" r="13"/><use class="ic" href="#i-plug" x="55" y="121" width="18" height="18"/>
<path class="line" d="M88,52 L284,52" marker-end="url(#cn9)"/>
<path class="line" d="M88,78 L284,78" marker-end="url(#cn9)"/>
<path class="line" d="M88,104 L284,104" marker-end="url(#cn9)"/>
<path class="line" d="M88,130 L284,130" marker-end="url(#cn9)"/>
<circle class="bad" cx="336" cy="91" r="38"/><use class="ic" href="#i-message-square" x="314" y="69" width="44" height="44"/>
<text class="chip" x="336" y="148">안내소</text>
<rect class="line" x="6" y="172" width="388" height="172" rx="12"/>
<text class="label center" x="200" y="192">담당이 먼저 수를 확인해요</text>
<circle class="new" cx="64" cy="220" r="13"/><use class="ic" href="#i-plug" x="55" y="211" width="18" height="18"/><circle class="new" cx="64" cy="246" r="13"/><use class="ic" href="#i-plug" x="55" y="237" width="18" height="18"/><circle class="new" cx="64" cy="272" r="13"/><use class="ic" href="#i-plug" x="55" y="263" width="18" height="18"/><circle class="new" cx="64" cy="298" r="13"/><use class="ic" href="#i-plug" x="55" y="289" width="18" height="18"/>
<path class="line" d="M88,220 L284,220" marker-end="url(#cn9)"/>
<path class="line" d="M88,246 L284,246" marker-end="url(#cn9)"/>
<path class="line" d="M88,272 L148,272"/>
<text class="alert" x="160" y="272">✕</text>
<path class="line" d="M88,298 L148,298"/>
<text class="alert" x="160" y="298">✕</text>
<text class="alert" x="252" y="285">보내지 않고 포기</text>
<circle class="box" cx="336" cy="233" r="32"/><use class="ic" href="#i-message-square" x="317" y="214" width="38" height="38"/>
<text class="chip" x="336" y="278">안내소</text>
<text class="small" x="200" y="326">두 개라는 제한은 설명용 예시예요</text>
</svg>
<ol class="steps">
<li>담당은 먼저 처리 중인 조회 수를 확인해요</li>
<li>너무 많으면 보내지 않고 일찍 포기해요</li>
<li>이렇게 수를 막는 도구가 Semaphore예요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users">Discord: Elixir 확장 (2017)</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 정말 효과가 있었나요?</summary>
<p>A. Discord는 나중에 접속 상태를 알리는 서비스(presence)가 고장 났을 때도 담당을 돌리는 서비스는 흔들리지 않았다고 했어요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정리: 흐름과 챙길 일</h2>

<section class="slide">
<h3>접속 하나는 이 순서로 이어져요</h3>
<svg class="dg" viewBox="0 0 400 370" role="img" aria-label="앱, 담당, 반장 사이의 순서 그림. 1 앱이 연결을 연다. 2 담당이 반장의 위치를 찾는다. 3 담당이 반장에게 연결한다. 4 반장이 새 글을 담당에게 보낸다. 5 담당이 앱에 보낸다">
<defs><marker id="cn11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="358" rx="12"/>
<circle class="box" cx="56" cy="42" r="20"/><use class="ic" href="#i-user-round" x="43" y="29" width="26" height="26"/>
<text class="chip" x="56" y="76">앱</text>
<circle class="new" cx="200" cy="42" r="20"/><use class="ic" href="#i-plug" x="187" y="29" width="26" height="26"/>
<text class="chip" x="200" y="76">담당</text>
<circle class="kafka" cx="344" cy="42" r="20"/><use class="ic" href="#i-clipboard-list" x="331" y="29" width="26" height="26"/>
<text class="chip" x="344" y="76">반장</text>
<path class="line dash" d="M56,92 L56,346"/>
<path class="line dash" d="M200,92 L200,346"/>
<path class="line dash" d="M344,92 L344,346"/>
<text class="chip" x="128" y="112">① 앱이 연결해요</text>
<path class="line" d="M56,128 L200,128" marker-end="url(#cn11)"/>
<text class="chip" x="112" y="162">② 담당이 찾아요</text>
<path class="line" d="M200,150 L174,150 L174,174 L200,174" marker-end="url(#cn11)"/>
<text class="chip" x="272" y="206">③ 담당이 연결해요</text>
<path class="line" d="M200,222 L344,222" marker-end="url(#cn11)"/>
<text class="chip" x="272" y="260">④ 반장이 새 글 전달</text>
<path class="line" d="M344,276 L200,276" marker-end="url(#cn11)"/>
<text class="chip" x="128" y="314">⑤ 담당이 앱에 전달</text>
<path class="line" d="M200,330 L56,330" marker-end="url(#cn11)"/>
</svg>
<ol class="steps">
<li>담당은 접속 하나를 맡아요</li>
<li>반장은 모임 하나를 맡아요</li>
<li>반장 위치는 계산과 안내소로 찾아요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users">Discord: Elixir 확장 (2017)</a></p>
</section>

<section class="slide">
<h3>연결을 열어 두면 챙길 일이 생겨요</h3>
<svg class="dg" viewBox="0 0 400 190" role="img" aria-label="챙길 일 세 가지 그림. 앱은 살아 있다는 신호를 보내고, 끊기면 이어받기로 놓친 소식을 받고, 이어받기가 안 되면 새로 접속한다">
<rect class="line" x="6" y="6" width="388" height="178" rx="12"/>
<circle class="box" cx="70" cy="66" r="36"/><use class="ic" href="#i-heart-pulse" x="46" y="42" width="48" height="48"/>
<text class="big" x="70" y="130">신호</text>
<text class="chip" x="70" y="156">앱이 보내요</text>
<circle class="kafka" cx="200" cy="66" r="36"/><use class="ic" href="#i-plug" x="176" y="42" width="48" height="48"/>
<text class="big" x="200" y="130">이어받기</text>
<text class="chip" x="200" y="156">끊겼을 때</text>
<circle class="bad" cx="330" cy="66" r="36"/><use class="ic" href="#i-user-round" x="306" y="42" width="48" height="48"/>
<text class="big" x="330" y="130">새 접속</text>
<text class="chip" x="330" y="156">못 이어받을 때</text>
</svg>
<ol class="steps">
<li>앱은 간격마다 살아 있다고 Discord에 알려요</li>
<li>끊기면 이어받기(Resume)로 놓친 걸 받아요</li>
<li>이어받기가 안 되면 새로 접속해야 해요</li>
</ol>
<p class="more">연결 뒤 글이 100만 명 모임에 퍼지는 길은 <a href="{{ '/2026/11/30/discord-realtime-delivery/' | relative_url }}">2편</a>에서 봐요 · 참고: <a href="https://docs.discord.com/developers/events/gateway">Gateway 문서(개발자용)</a></p>
</section>
</div>

</div>
