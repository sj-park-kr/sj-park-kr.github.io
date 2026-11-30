---
layout: post
title: "Discord는 100만 명이 모인 곳의 글을 어떻게 전할까?"
description: "그림으로 보는 Discord 실시간 메시지 전달 아키텍처: 팬아웃이 왜 어려운지, 길드 프로세스, Manifold 묶음 전송, 압축, passive 연결, 릴레이와 챙길 일을 설명합니다."
date: 2026-11-30 00:10:00 +0900
series: discord
episode: 2
summary: "Discord는 모임마다 반장을 두고 접속한 사람에게 새 글을 전해요. 사람이 많아지면 반장의 일을 묶고 줄이고 나눠요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-message-square" viewBox="0 0 24 24"><path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/></symbol>
<symbol id="i-clipboard-list" viewBox="0 0 24 24"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></symbol>
<symbol id="i-hourglass" viewBox="0 0 24 24"><path d="M5 22h14M5 2h14M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/></symbol>
<symbol id="i-plug" viewBox="0 0 24 24"><path d="M12 22v-5M15 8V2M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1zM9 8V2"/></symbol>
<symbol id="i-split" viewBox="0 0 24 24"><path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"/><path d="m15 9 6-6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">요구: 새 글을 바로 전해요</h2>

<section class="slide">
<h3>새 글은 볼 수 있는 접속자에게 가요</h3>
<svg class="dg" viewBox="0 0 400 280" role="img" aria-label="새 글이 그 글을 볼 수 있는 접속자 1, 접속자 2, 접속자 3과 그 밖의 여러 접속자에게 전달된다. 볼 권한이 없는 사람에게 가는 길은 중간에 막혀 전달되지 않는다">
<defs><marker id="dc1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="268" rx="12"/>
<path class="line" d="M108,94 L272,42" marker-end="url(#dc1)"/>
<path class="line" d="M110,104 L272,92" marker-end="url(#dc1)"/>
<path class="line" d="M108,114 L272,142" marker-end="url(#dc1)"/>
<circle class="kafka" cx="72" cy="104" r="34"/><use class="ic" href="#i-message-square" x="52" y="84" width="40" height="40"/>
<text class="big" x="72" y="162">새 글</text>
<circle class="box" cx="298" cy="40" r="20"/><use class="ic" href="#i-user-round" x="285" y="27" width="26" height="26"/>
<text class="chip" x="356" y="40">접속자 1</text>
<circle class="box" cx="298" cy="90" r="20"/><use class="ic" href="#i-user-round" x="285" y="77" width="26" height="26"/>
<text class="chip" x="356" y="90">접속자 2</text>
<circle class="box" cx="298" cy="142" r="20"/><use class="ic" href="#i-user-round" x="285" y="129" width="26" height="26"/>
<text class="chip" x="356" y="142">접속자 3</text>
<text class="big" x="298" y="188">⋮</text>
<path class="line" d="M96,130 L176,218"/>
<text class="alert" x="188" y="230">✕</text>
<circle class="bad" cx="298" cy="232" r="20"/><use class="ic" href="#i-user-round" x="285" y="219" width="26" height="26"/>
<text class="chip" x="356" y="232">권한 없음</text>
</svg>
<ol class="steps">
<li>Discord의 모임을 서버(길드)라고 불러요</li>
<li>컴퓨터와 헷갈리지 않게 모임이라 할게요</li>
<li>그 글을 볼 권한이 있어야 받을 수 있어요</li>
</ol>
</section>

<section class="slide">
<h3>많은 사람에게 바로 보내야 해서 어려워요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="어려운 조건 두 가지를 나란히 둔 그림. 왼쪽은 바로이고 이 글이 설명을 위해 정한 1초 안이라는 목표다. 오른쪽은 많이이고 한 모임의 동시 접속 100만 명 이상이다">
<rect class="line" x="6" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="101" y="32">바로</text>
<circle class="box" cx="101" cy="90" r="34"/><use class="ic" href="#i-hourglass" x="79" y="68" width="44" height="44"/>
<text class="big" x="101" y="154">1초 안</text>
<text class="small" x="101" y="188">설명용 목표</text>
<rect class="line" x="204" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="299" y="32">많이</text>
<circle class="kafka" cx="299" cy="90" r="34"/><use class="ic" href="#i-user-round" x="277" y="68" width="44" height="44"/>
<text class="big" x="299" y="154">100만 명+</text>
<text class="small" x="299" y="188">한 모임 동시 접속</text>
</svg>
<ol class="steps">
<li>새 글이 늦게 보이면 대화가 끊겨요</li>
<li>2023년 Midjourney 모임은 100만 명+ 접속</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/maxjourney-pushing-discords-limits-with-a-million-plus-online-users-in-a-single-server">Discord: Maxjourney (2023)</a></p>
</section>

<section class="slide">
<h3>사람이 10배면 전달은 100배가 돼요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="접속자가 모두 한 번씩 말할 때 글이 전달되는 횟수 막대 그림. 1천 명이면 100만 번, 1만 명이면 1억 번, 10만 명이면 100억 번이다. 막대 길이는 실제 비율이 아니다">
<rect class="line" x="6" y="6" width="388" height="218" rx="12"/>
<text class="label center" x="200" y="30">모두 한 번씩 말할 때의 전달</text>
<text class="chip" x="62" y="75">1천 명</text><rect class="box" x="110" y="60" width="50" height="30" rx="5"/><text class="chip" x="215" y="75">100만 번</text>
<text class="chip" x="62" y="125">1만 명</text><rect class="box" x="110" y="110" width="110" height="30" rx="5"/><text class="chip" x="262" y="125">1억 번</text>
<text class="chip" x="62" y="175">10만 명</text><rect class="box" x="110" y="160" width="190" height="30" rx="5"/><text class="chip" x="345" y="175">100억 번</text>
<text class="small" x="200" y="210">막대 길이는 실제 비율이 아니에요</text>
</svg>
<ol class="steps">
<li>1천 명이 한 번씩 말하고 다 받으면 100만 번</li>
<li>말하는 수와 받는 수가 함께 늘어요</li>
<li>글 하나를 여럿에게 보내는 일이 팬아웃이에요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/maxjourney-pushing-discords-limits-with-a-million-plus-online-users-in-a-single-server">Discord: Maxjourney (2023)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">반장: 모임마다 하나를 둬요</h2>

<section class="slide">
<h3>모임마다 반장이 접속 담당을 알아요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="1 새 글이 모임의 반장에게 알려진다. 2 반장이 자기 명단에 있는 접속 담당 1, 2, 3과 그 밖의 여러 담당에게 각각 새 글을 보낸다">
<defs><marker id="dc6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="248" rx="12"/>
<circle class="box" cx="46" cy="105" r="24"/><use class="ic" href="#i-message-square" x="30" y="89" width="32" height="32"/>
<text class="chip" x="46" y="148">① 글 도착</text>
<path class="line" d="M74,105 L128,105" marker-end="url(#dc6)"/>
<circle class="kafka" cx="170" cy="105" r="38"/><use class="ic" href="#i-clipboard-list" x="146" y="81" width="48" height="48"/>
<text class="big" x="170" y="164">반장</text><text class="small" x="170" y="184">길드 프로세스</text>
<rect class="line dash" x="100" y="198" width="140" height="46" rx="8"/>
<text class="chip" x="170" y="212">반장의 명단</text><text class="small" x="170" y="232">담당 1 · 2 · 3 …</text>
<text class="chip" x="258" y="36">② 보내요</text>
<path class="line" d="M210,90 L292,54" marker-end="url(#dc6)"/>
<path class="line" d="M212,105 L292,105" marker-end="url(#dc6)"/>
<path class="line" d="M210,120 L292,160" marker-end="url(#dc6)"/>
<circle class="new" cx="316" cy="48" r="20"/><use class="ic" href="#i-plug" x="303" y="35" width="26" height="26"/><text class="chip" x="366" y="48">담당 1</text>
<circle class="new" cx="316" cy="105" r="20"/><use class="ic" href="#i-plug" x="303" y="92" width="26" height="26"/><text class="chip" x="366" y="105">담당 2</text>
<circle class="new" cx="316" cy="166" r="20"/><use class="ic" href="#i-plug" x="303" y="153" width="26" height="26"/><text class="chip" x="366" y="166">담당 3</text>
<text class="big" x="316" y="214">⋮</text>
</svg>
<ol class="steps">
<li>모임 하나에 반장(길드 프로세스)이 하나예요</li>
<li>담당(세션 프로세스)은 접속 하나를 맡아요</li>
<li>반장은 볼 수 있는 사람의 담당에게 보내요</li>
</ol>
<p class="more">담당이 생기는 과정은 <a href="{{ '/2026/11/30/discord-connections/' | relative_url }}">1편</a>에서 봐요 · 참고: <a href="https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users">Discord: Elixir 확장 (2017)</a> · <a href="https://discord.com/blog/maxjourney-pushing-discords-limits-with-a-million-plus-online-users-in-a-single-server">Maxjourney (2023)</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>반장이 하나씩 보내면 늦어져요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="반장이 담당에게 1번째, 2번째, 3번째 순서로 하나씩 보내 3만 번째까지 줄이 이어지는 그림. 보내는 호출 한 번에 30에서 70마이크로초씩 3만 번이면 0.9에서 2.1초라는 계산 예시다">
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<circle class="kafka" cx="52" cy="54" r="26"/><use class="ic" href="#i-clipboard-list" x="36" y="38" width="32" height="32"/>
<text class="chip" x="52" y="98">반장</text>
<text class="label center" x="232" y="54">담당에게 하나씩 보내요</text>
<rect class="new" x="24" y="116" width="62" height="40" rx="6"/><text class="chip" x="55" y="136">1번째</text>
<rect class="new" x="94" y="116" width="62" height="40" rx="6"/><text class="chip" x="125" y="136">2번째</text>
<rect class="new" x="164" y="116" width="62" height="40" rx="6"/><text class="chip" x="195" y="136">3번째</text>
<text class="big" x="256" y="136">…</text>
<rect class="bad" x="286" y="116" width="90" height="40" rx="6"/><text class="chip" x="331" y="136">3만 번째</text>
<text class="big" x="200" y="194">3만 × 30~70μs = 0.9~2.1초</text>
<text class="small" x="200" y="224">한 번 30~70μs · 곱셈은 예시 계산</text>
</svg>
<ol class="steps">
<li>μs는 100만분의 1초예요</li>
<li>동시 접속 3만 명인 모임도 있었어요</li>
<li>실제로 전달에 2.1초까지도 걸렸대요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users">Discord: Elixir 확장 (2017년 측정)</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 모임마다 반장을 여럿 두면 안 되나요?</summary>
<p>A. 음성 대화방에 누가 있는지 확인하는 것처럼 모임 전체를 알아야 하는 일이 있어요. 그래서 Discord는 반장은 하나로 두고 전달하는 일을 도우미에게 나눠요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>같은 컴퓨터로 갈 글은 묶어 보내요</h3>
<svg class="dg" viewBox="0 0 400 380" role="img" aria-label="컴퓨터 A에 담당 1, 2, 3이, 컴퓨터 B에 담당 4, 5, 6이 있을 때의 비교 그림. 위 하나씩 보내기는 반장이 담당마다 따로 새 글을 모두 6번 보낸다. 아래 묶어 보내기는 반장이 컴퓨터마다 새 글과 받을 담당 목록을 한 번씩 모두 2번 보내고 각 컴퓨터의 분배기가 담당에게 나눠 준다. 숫자는 설명용 예시다">
<defs><marker id="dc8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="180" rx="12"/>
<text class="label center" x="200" y="26">하나씩: 반장이 6번 보내요</text>
<circle class="kafka" cx="42" cy="108" r="24"/><use class="ic" href="#i-clipboard-list" x="26" y="92" width="32" height="32"/>
<text class="chip" x="42" y="150">반장</text>
<rect class="line dash" x="228" y="40" width="156" height="66" rx="8"/>
<text class="chip" x="352" y="62">컴퓨터</text>
<text class="chip" x="352" y="82">A</text>
<rect class="line dash" x="228" y="112" width="156" height="66" rx="8"/>
<text class="chip" x="352" y="134">컴퓨터</text>
<text class="chip" x="352" y="154">B</text>
<path class="line" d="M70,96 L244,53" marker-end="url(#dc8)"/><path class="line" d="M70,100 L244,74" marker-end="url(#dc8)"/><path class="line" d="M70,104 L244,95" marker-end="url(#dc8)"/><path class="line" d="M70,112 L244,125" marker-end="url(#dc8)"/><path class="line" d="M70,116 L244,146" marker-end="url(#dc8)"/><path class="line" d="M70,120 L244,167" marker-end="url(#dc8)"/>
<rect class="new" x="248" y="44" width="68" height="18" rx="4"/><text class="chip" x="282" y="53">담당 1</text><rect class="new" x="248" y="65" width="68" height="18" rx="4"/><text class="chip" x="282" y="74">담당 2</text><rect class="new" x="248" y="86" width="68" height="18" rx="4"/><text class="chip" x="282" y="95">담당 3</text><rect class="new" x="248" y="116" width="68" height="18" rx="4"/><text class="chip" x="282" y="125">담당 4</text><rect class="new" x="248" y="137" width="68" height="18" rx="4"/><text class="chip" x="282" y="146">담당 5</text><rect class="new" x="248" y="158" width="68" height="18" rx="4"/><text class="chip" x="282" y="167">담당 6</text>
<rect class="line" x="6" y="196" width="388" height="178" rx="12"/>
<text class="label center" x="200" y="216">묶어서: 반장이 2번 보내요</text>
<circle class="kafka" cx="42" cy="296" r="24"/><use class="ic" href="#i-clipboard-list" x="26" y="280" width="32" height="32"/>
<text class="chip" x="42" y="338">반장</text>
<rect class="line dash" x="140" y="230" width="244" height="66" rx="8"/>
<text class="chip" x="352" y="252">컴퓨터</text>
<text class="chip" x="352" y="272">A</text>
<rect class="line dash" x="140" y="302" width="244" height="66" rx="8"/>
<text class="chip" x="352" y="324">컴퓨터</text>
<text class="chip" x="352" y="344">B</text>
<path class="line" d="M70,286 L148,266" marker-end="url(#dc8)"/><path class="line" d="M70,306 L148,332" marker-end="url(#dc8)"/>
<text class="chip" x="98" y="250">글+목록</text>
<text class="chip" x="98" y="348">글+목록</text>
<rect class="box" x="152" y="249" width="54" height="28" rx="6"/><text class="chip" x="179" y="263">분배기</text>
<rect class="box" x="152" y="321" width="54" height="28" rx="6"/><text class="chip" x="179" y="335">분배기</text>
<path class="line" d="M208,257 L244,243" marker-end="url(#dc8)"/><path class="line" d="M208,263 L244,264" marker-end="url(#dc8)"/><path class="line" d="M208,269 L244,285" marker-end="url(#dc8)"/><path class="line" d="M208,329 L244,315" marker-end="url(#dc8)"/><path class="line" d="M208,335 L244,336" marker-end="url(#dc8)"/><path class="line" d="M208,341 L244,357" marker-end="url(#dc8)"/>
<rect class="new" x="248" y="234" width="68" height="18" rx="4"/><text class="chip" x="282" y="243">담당 1</text><rect class="new" x="248" y="255" width="68" height="18" rx="4"/><text class="chip" x="282" y="264">담당 2</text><rect class="new" x="248" y="276" width="68" height="18" rx="4"/><text class="chip" x="282" y="285">담당 3</text><rect class="new" x="248" y="306" width="68" height="18" rx="4"/><text class="chip" x="282" y="315">담당 4</text><rect class="new" x="248" y="327" width="68" height="18" rx="4"/><text class="chip" x="282" y="336">담당 5</text><rect class="new" x="248" y="348" width="68" height="18" rx="4"/><text class="chip" x="282" y="357">담당 6</text>
</svg>
<ol class="steps">
<li>글+목록은 새 글과 받을 담당 목록이에요</li>
<li>컴퓨터가 2대면 2번만 보내요 (예시)</li>
<li>받은 쪽 분배기가 담당에게 나눠 줘요</li>
</ol>
<p class="more">참고: Discord가 공개한 도구 <a href="https://github.com/discord/manifold">Manifold</a></p>
</section>

</div>

<div class="slide-group">
<h2 class="slide-group-title">줄이기: 덜 보내고 일을 나눠요</h2>

<section class="slide">
<h3>보내는 데이터는 압축해서 줄여요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="2024년 새 글 데이터 시험에서 원래 크기를 100으로 둘 때 압축 뒤 크기를 비교한 막대 그림. zlib은 압축률 약 6이라 약 17이고 zstd는 압축률이 거의 10이라 약 10이다. 압축률은 원래 크기를 압축 뒤 크기로 나눈 값이다">
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<text class="label center" x="200" y="30">앱에 보낼 새 글 시험 (2024)</text>
<text class="chip" x="60" y="70">압축 전</text>
<rect class="box" x="108" y="56" width="190" height="28" rx="5"/>
<text class="chip" x="338" y="70">100</text>
<text class="chip" x="60" y="118">zlib</text>
<rect class="box" x="108" y="104" width="33" height="28" rx="5"/>
<text class="chip" x="181" y="118">약 17</text>
<text class="chip" x="60" y="166">zstd</text>
<rect class="kafka" x="108" y="152" width="19" height="28" rx="5"/>
<text class="chip" x="167" y="166">약 10</text>
<text class="small" x="200" y="200">압축률 6과 거의 10으로 계산했어요</text>
</svg>
<ol class="steps">
<li>앱에 보내는 양을 줄이려고 압축해요</li>
<li>압축 방법을 2024년에 zlib에서 zstd로 바꿨어요</li>
<li>대신 압축하는 데 컴퓨터 메모리가 들어요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-reduced-websocket-traffic-by-40-percent">Discord: WebSocket 트래픽 40% 줄이기 (2024)</a></p>
</section>

<section class="slide">
<h3>안 눌러 본 모임 소식은 다 보내지 않아요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="반장이 모임을 눌러 본 사람의 담당에게는 모든 소식을 보내고, 아직 눌러 보지 않은 사람의 담당에게는 모임에서 생기는 메시지 대부분을 빼고 일부만 보내는 그림">
<defs><marker id="dc9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<circle class="kafka" cx="64" cy="124" r="36"/><use class="ic" href="#i-clipboard-list" x="42" y="102" width="44" height="44"/>
<text class="big" x="64" y="182">반장</text>
<path class="line" d="M102,110 L272,68" marker-end="url(#dc9)"/>
<text class="chip" x="162" y="66">모두 보내요</text>
<path class="line dash" d="M102,138 L272,180" marker-end="url(#dc9)"/>
<text class="chip" x="160" y="194">일부만 보내요</text>
<circle class="new" cx="312" cy="64" r="30"/><use class="ic" href="#i-plug" x="292" y="44" width="40" height="40"/>
<text class="chip" x="312" y="112">눌러 본 사람 담당</text>
<circle class="box" cx="312" cy="180" r="30"/><use class="ic" href="#i-plug" x="292" y="160" width="40" height="40"/>
<text class="chip" x="312" y="228">안 눌러 본 사람 담당</text>
</svg>
<ol class="steps">
<li>열어 보기 전의 연결을 passive라고 해요</li>
<li>모임을 열면 일반 상태로 바뀌어 받아요</li>
<li>2023년 큰 모임은 약 90%가 passive였어요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/maxjourney-pushing-discords-limits-with-a-million-plus-online-users-in-a-single-server">Discord: Maxjourney (2023)</a> · <a href="https://discord.com/blog/how-discord-reduced-websocket-traffic-by-40-percent">WebSocket 트래픽 (2024)</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>더 커지면 도우미가 전달을 나눠 맡아요</h3>
<svg class="dg" viewBox="0 0 400 310" role="img" aria-label="반장이 새 글을 도우미 1, 도우미 2와 그 밖의 도우미에게 보내면 각 도우미가 볼 권한을 확인한 뒤 자기가 맡은 접속 담당들에게 새 글을 보내는 그림. 도우미 하나는 접속 담당을 최대 15000개 맡는다">
<defs><marker id="dc10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="298" rx="12"/>
<circle class="kafka" cx="52" cy="120" r="30"/><use class="ic" href="#i-clipboard-list" x="32" y="100" width="40" height="40"/>
<text class="big" x="52" y="172">반장</text>
<path class="line" d="M84,108 L170,70" marker-end="url(#dc10)"/>
<path class="line" d="M84,132 L170,176" marker-end="url(#dc10)"/>
<text class="chip" x="104" y="62">새 글</text>
<circle class="box" cx="200" cy="62" r="28"/><use class="ic" href="#i-split" x="182" y="44" width="36" height="36"/>
<circle class="box" cx="200" cy="184" r="28"/><use class="ic" href="#i-split" x="182" y="166" width="36" height="36"/>
<text class="chip" x="200" y="108">도우미 1</text><text class="chip" x="200" y="230">도우미 2</text><text class="big" x="200" y="256">⋮</text>
<text class="chip" x="262" y="36">확인 후</text>
<path class="line" d="M230,62 L294,62" marker-end="url(#dc10)"/>
<path class="line" d="M230,184 L294,184" marker-end="url(#dc10)"/>
<circle class="new" cx="316" cy="62" r="18"/><use class="ic" href="#i-plug" x="304" y="50" width="24" height="24"/><circle class="new" cx="362" cy="62" r="18"/><use class="ic" href="#i-plug" x="350" y="50" width="24" height="24"/><text class="chip" x="339" y="104">담당 1 · 2 …</text>
<circle class="new" cx="316" cy="184" r="18"/><use class="ic" href="#i-plug" x="304" y="172" width="24" height="24"/><circle class="new" cx="362" cy="184" r="18"/><use class="ic" href="#i-plug" x="350" y="172" width="24" height="24"/><text class="chip" x="339" y="226">담당 3 · 4 …</text>
<text class="chip" x="200" y="286">도우미마다 담당 최대 15,000개</text>
</svg>
<ol class="steps">
<li>passive로 감당할 모임 크기가 약 3배예요</li>
<li>더 커지는 모임엔 도우미(릴레이)를 뒀어요</li>
<li>도우미가 반장 대신 권한을 확인하고 보내요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/maxjourney-pushing-discords-limits-with-a-million-plus-online-users-in-a-single-server">Discord: Maxjourney (2023)</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 분배기와 도우미는 같은 건가요?</summary>
<p>A. 달라요. 분배기가 있는 도구(Manifold)는 컴퓨터 사이에 보내는 횟수를 줄여요. 도우미(릴레이)는 반장 대신 권한을 확인하고 담당에게 보내는 프로그램이에요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정리: 전체 흐름과 챙길 일</h2>

<section class="slide">
<h3>큰 모임의 새 글은 이 길로 가요</h3>
<svg class="dg" viewBox="0 0 400 360" role="img" aria-label="1 반장이 새 글을 안다. 2 반장이 도우미 1에게 보낸다. 3 도우미 1이 볼 권한을 확인한다. 4 도우미 1이 담당 1에게 보낸다. 5 담당 1이 열린 연결로 앱에 보낸다. 도우미와 담당은 여럿이며 한 갈래만 그렸다">
<defs><marker id="dc11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="348" rx="12"/>
<circle class="kafka" cx="62" cy="52" r="24"/><use class="ic" href="#i-clipboard-list" x="47" y="37" width="30" height="30"/>
<text class="chip" x="122" y="52">반장</text>
<text class="chip" x="272" y="52">① 반장이 새 글을 알아요</text>
<path class="line" d="M62,78 L62,112" marker-end="url(#dc11)"/>
<text class="chip" x="272" y="95">② 반장이 도우미에게 보내요</text>
<circle class="box" cx="62" cy="140" r="24"/><use class="ic" href="#i-split" x="47" y="125" width="30" height="30"/>
<text class="chip" x="122" y="140">도우미 1</text>
<text class="chip" x="272" y="140">③ 도우미가 권한을 확인해요</text>
<path class="line" d="M62,166 L62,200" marker-end="url(#dc11)"/>
<text class="chip" x="272" y="183">④ 도우미가 담당에게 보내요</text>
<circle class="new" cx="62" cy="228" r="24"/><use class="ic" href="#i-plug" x="47" y="213" width="30" height="30"/>
<text class="chip" x="122" y="228">담당 1</text>
<path class="line" d="M62,254 L62,288" marker-end="url(#dc11)"/>
<text class="chip" x="272" y="271">⑤ 담당이 앱에 보내요</text>
<circle class="box" cx="62" cy="316" r="24"/><use class="ic" href="#i-user-round" x="47" y="301" width="30" height="30"/>
<text class="chip" x="122" y="316">앱 1</text>
</svg>
<ol class="steps">
<li>2023년에 공개한 큰 모임의 도우미 구조예요</li>
<li>도우미와 담당은 여럿이라 한 갈래만 그렸어요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/maxjourney-pushing-discords-limits-with-a-million-plus-online-users-in-a-single-server">Discord: Maxjourney (2023)</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>나눠도 챙겨야 할 일은 남아요</h3>
<svg class="dg" viewBox="0 0 400 190" role="img" aria-label="챙길 일 세 가지 그림. 도우미마다 둔 전체 멤버 목록은 메모리를 차지했고, passive 연결에도 일부 소식은 보내야 하며, 반장에게는 모임 전체를 확인하는 일이 남는다">
<rect class="line" x="6" y="6" width="388" height="178" rx="12"/>
<circle class="bad" cx="70" cy="66" r="36"/><use class="ic" href="#i-split" x="46" y="42" width="48" height="48"/>
<text class="big" x="70" y="130">도우미</text>
<text class="chip" x="70" y="156">메모리 차지</text>
<circle class="box" cx="200" cy="66" r="36"/><use class="ic" href="#i-plug" x="176" y="42" width="48" height="48"/>
<text class="big" x="200" y="130">passive</text>
<text class="chip" x="200" y="156">일부는 전달</text>
<circle class="kafka" cx="330" cy="66" r="36"/><use class="ic" href="#i-clipboard-list" x="306" y="42" width="48" height="48"/>
<text class="big" x="330" y="130">반장</text>
<text class="chip" x="330" y="156">전체 확인</text>
</svg>
<ol class="steps">
<li>도우미엔 전체 대신 필요한 멤버만 뒀어요</li>
<li>passive에도 일부 소식은 따로 보내야 해요</li>
<li>음성 참여자 확인 같은 일은 반장이 해요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/maxjourney-pushing-discords-limits-with-a-million-plus-online-users-in-a-single-server">Maxjourney (2023)</a> · <a href="https://discord.com/blog/how-discord-reduced-websocket-traffic-by-40-percent">WebSocket 트래픽 (2024)</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 그래서 100만 명 모임도 1초를 지키나요?</summary>
<p>A. 알 수 없어요. 1초는 이 글이 설명하려고 정한 목표예요. 참고한 Discord 글에서는 지금의 전달 시간을 확인하지 못했어요.</p>
</details>
</aside>
</div>
</div>

</div>
