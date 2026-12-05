---
layout: post
title: "Discord는 100만 명이 모인 곳의 글을 어떻게 전할까?"
description: "그림으로 보는 Discord 실시간 메시지 전달 아키텍처: 팬아웃이 왜 어려운지, 길드 프로세스, Manifold 묶음 전송, 압축, 덜 보내기(passive), 릴레이와 챙길 일을 설명합니다."
date: 2026-11-30 00:10:00 +0900
series: discord
episode: 2
summary: "Discord는 모임마다 반장을 두고 접속한 사람에게 새 글을 전해요. 사람이 많아지면 반장의 일을 묶고 줄이고 나눠요."
youtube: ov8B-EGi7Os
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
<symbol id="i-shield" viewBox="0 0 24 24"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1zM9 12l2 2 4-4"/></symbol>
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
<svg class="dg" viewBox="0 0 400 310" role="img" aria-label="1 새 글이 Discord 안의 모임 반장에게 알려진다. 2 반장이 자기 명단에 있는 담당 1, 2, 3에게 새 글을 보낸다. 3 담당 1은 사용자 1의 앱에, 담당 2는 사용자 2의 앱에, 담당 3은 사용자 3의 앱에 전한다. 반장과 담당은 Discord 안에 있고 앱은 밖에 있다. 담당과 앱은 그린 것보다 더 많다">
<defs><marker id="dc6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="298" rx="12"/>
<rect class="line dash" x="70" y="18" width="214" height="276" rx="12"/>
<text class="chip" x="124" y="40">Discord</text>
<circle class="box" cx="36" cy="132" r="20"/><use class="ic" href="#i-message-square" x="23" y="119" width="26" height="26"/>
<text class="chip" x="38" y="172">① 글</text>
<path class="line" d="M58,132 L94,132" marker-end="url(#dc6)"/>
<circle class="kafka" cx="128" cy="132" r="32"/><use class="ic" href="#i-clipboard-list" x="108" y="112" width="40" height="40"/>
<text class="big" x="128" y="184">반장</text><text class="small" x="128" y="204">길드 프로세스</text>
<rect class="line dash" x="76" y="220" width="112" height="46" rx="8"/>
<text class="chip" x="132" y="234">반장의 명단</text>
<text class="small" x="132" y="254">담당 1·2·3 …</text>
<text class="chip" x="205" y="40">② 보내요</text>
<text class="chip" x="333" y="40">③ 전해요</text>
<path class="line" d="M164,116 L218,76" marker-end="url(#dc6)"/>
<circle class="new" cx="240" cy="76" r="20"/><use class="ic" href="#i-plug" x="227" y="63" width="26" height="26"/>
<text class="chip" x="240" y="108">담당 1</text>
<path class="line" d="M262,76 L328,76" marker-end="url(#dc6)"/>
<circle class="box" cx="350" cy="76" r="20"/><use class="ic" href="#i-user-round" x="337" y="63" width="26" height="26"/>
<text class="chip" x="350" y="108">사용자 1</text>
<path class="line" d="M164,132 L218,148" marker-end="url(#dc6)"/>
<circle class="new" cx="240" cy="148" r="20"/><use class="ic" href="#i-plug" x="227" y="135" width="26" height="26"/>
<text class="chip" x="240" y="180">담당 2</text>
<path class="line" d="M262,148 L328,148" marker-end="url(#dc6)"/>
<circle class="box" cx="350" cy="148" r="20"/><use class="ic" href="#i-user-round" x="337" y="135" width="26" height="26"/>
<text class="chip" x="350" y="180">사용자 2</text>
<path class="line" d="M164,148 L218,220" marker-end="url(#dc6)"/>
<circle class="new" cx="240" cy="220" r="20"/><use class="ic" href="#i-plug" x="227" y="207" width="26" height="26"/>
<text class="chip" x="240" y="252">담당 3</text>
<path class="line" d="M262,220 L328,220" marker-end="url(#dc6)"/>
<circle class="box" cx="350" cy="220" r="20"/><use class="ic" href="#i-user-round" x="337" y="207" width="26" height="26"/>
<text class="chip" x="350" y="252">사용자 3</text>
<text class="big" x="240" y="278">⋮</text><text class="big" x="350" y="278">⋮</text>
</svg>
<ol class="steps">
<li>모임 하나에 반장(길드 프로세스)이 하나예요</li>
<li>담당(세션 프로세스)은 사용자 접속을 맡아요</li>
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
<h3>반장은 분배기에게 묶어 보내요</h3>
<svg class="dg" viewBox="0 0 400 440" role="img" aria-label="사용자 1부터 6까지의 담당에게 새 글을 보내는 두 방식을 비교한 그림. 두 방식 모두 받을 사람의 권한은 반장이 확인한다. 위 하나씩 보내기는 반장이 담당마다 따로 모두 6번 보낸다. 아래 분배기 방식은 반장이 분배기 프로세스 A와 B에게 새 글과 받을 담당 목록을 모두 2번 보내고, 분배기 A는 사용자 1, 2, 3의 담당에게, 분배기 B는 사용자 4, 5, 6의 담당에게 나눠 보낸다. 분배기는 컴퓨터마다 있으며 숫자는 설명용 예시다">
<defs><marker id="dc8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="200" rx="12"/>
<text class="label center" x="200" y="24">하나씩: 반장이 6번 보내요</text>
<circle class="kafka" cx="44" cy="118" r="24"/><use class="ic" href="#i-clipboard-list" x="28" y="102" width="32" height="32"/>
<text class="chip" x="44" y="160">반장</text>
<path class="line" d="M70,106 L266,51" marker-end="url(#dc8)"/>
<path class="line" d="M70,111 L266,78" marker-end="url(#dc8)"/>
<path class="line" d="M70,116 L266,105" marker-end="url(#dc8)"/>
<path class="line" d="M70,121 L266,132" marker-end="url(#dc8)"/>
<path class="line" d="M70,126 L266,159" marker-end="url(#dc8)"/>
<path class="line" d="M70,131 L266,186" marker-end="url(#dc8)"/>
<rect class="new" x="270" y="40" width="112" height="22" rx="5"/><text class="chip" x="326" y="51">사용자 1 담당</text>
<rect class="new" x="270" y="67" width="112" height="22" rx="5"/><text class="chip" x="326" y="78">사용자 2 담당</text>
<rect class="new" x="270" y="94" width="112" height="22" rx="5"/><text class="chip" x="326" y="105">사용자 3 담당</text>
<rect class="new" x="270" y="121" width="112" height="22" rx="5"/><text class="chip" x="326" y="132">사용자 4 담당</text>
<rect class="new" x="270" y="148" width="112" height="22" rx="5"/><text class="chip" x="326" y="159">사용자 5 담당</text>
<rect class="new" x="270" y="175" width="112" height="22" rx="5"/><text class="chip" x="326" y="186">사용자 6 담당</text>
<rect class="line" x="6" y="216" width="388" height="218" rx="12"/>
<text class="label center" x="200" y="234">분배기: 반장이 2번 보내요</text>
<circle class="kafka" cx="44" cy="333" r="24"/><use class="ic" href="#i-clipboard-list" x="28" y="317" width="32" height="32"/>
<text class="chip" x="44" y="375">반장</text>
<path class="line" d="M68,320 L142,292" marker-end="url(#dc8)"/>
<path class="line" d="M68,346 L142,374" marker-end="url(#dc8)"/>
<text class="chip" x="88" y="281">글+목록</text>
<text class="chip" x="88" y="390">글+목록</text>
<circle class="box" cx="166" cy="288" r="22"/><use class="ic" href="#i-split" x="152" y="274" width="28" height="28"/>
<text class="chip" x="166" y="322">분배기 A</text>
<circle class="box" cx="166" cy="378" r="22"/><use class="ic" href="#i-split" x="152" y="364" width="28" height="28"/>
<text class="chip" x="166" y="412">분배기 B</text>
<path class="line" d="M190,280 L266,261" marker-end="url(#dc8)"/>
<path class="line" d="M190,288 L266,288" marker-end="url(#dc8)"/>
<path class="line" d="M190,296 L266,315" marker-end="url(#dc8)"/>
<path class="line" d="M190,370 L266,351" marker-end="url(#dc8)"/>
<path class="line" d="M190,378 L266,378" marker-end="url(#dc8)"/>
<path class="line" d="M190,386 L266,405" marker-end="url(#dc8)"/>
<rect class="new" x="270" y="250" width="112" height="22" rx="5"/><text class="chip" x="326" y="261">사용자 1 담당</text>
<rect class="new" x="270" y="277" width="112" height="22" rx="5"/><text class="chip" x="326" y="288">사용자 2 담당</text>
<rect class="new" x="270" y="304" width="112" height="22" rx="5"/><text class="chip" x="326" y="315">사용자 3 담당</text>
<rect class="new" x="270" y="340" width="112" height="22" rx="5"/><text class="chip" x="326" y="351">사용자 4 담당</text>
<rect class="new" x="270" y="367" width="112" height="22" rx="5"/><text class="chip" x="326" y="378">사용자 5 담당</text>
<rect class="new" x="270" y="394" width="112" height="22" rx="5"/><text class="chip" x="326" y="405">사용자 6 담당</text>
<rect class="kafka" x="6" y="66" width="76" height="22" rx="5"/><text class="chip" x="44" y="77">권한 확인</text>
<rect class="kafka" x="6" y="246" width="76" height="22" rx="5"/><text class="chip" x="44" y="257">권한 확인</text>
</svg>
<ol class="steps">
<li>분배기는 대신 나눠 보내는 프로세스예요</li>
<li>컴퓨터마다 있어서 2대면 2번이에요 (예시)</li>
<li>누가 받을지는 여전히 반장이 확인해요</li>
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
<li>CPU를 쓰고 앞 내용을 기억할 메모리도 써요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-reduced-websocket-traffic-by-40-percent">Discord: WebSocket 트래픽 40% 줄이기 (2024)</a></p>
</section>

<section class="slide">
<h3>접속 안 한 사람에겐 글을 대부분 안 보내요</h3>
<svg class="dg" viewBox="0 0 400 296" role="img" aria-label="반장이 새 소식을 보내는 두 갈래를 비교한 그림. 두 사람 모두 모임 멤버이고 앱은 켜져 있다. 이 모임에 접속한 사람에게는 담당 1을 거쳐 모두 보낸다. 이 모임에 접속하지 않은 사람에게는 담당 2를 거쳐 메시지 대부분을 보내지 않고 채널, 멤버, 음성 참여자 목록 소식은 보낸다. 여기서 접속은 그 모임에 들어와 보는 것이다">
<defs><marker id="dc9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="284" rx="12"/>
<circle class="kafka" cx="52" cy="128" r="30"/><use class="ic" href="#i-clipboard-list" x="32" y="108" width="40" height="40"/>
<text class="big" x="52" y="180">반장</text>
<path class="line" d="M82,114 L186,70" marker-end="url(#dc9)"/>
<text class="chip" x="118" y="62">글까지 모두</text>
<circle class="new" cx="212" cy="70" r="24"/><use class="ic" href="#i-plug" x="196" y="54" width="32" height="32"/>
<text class="chip" x="212" y="108">담당 1</text>
<path class="line" d="M238,70 L306,70" marker-end="url(#dc9)"/>
<circle class="new" cx="332" cy="70" r="24"/><use class="ic" href="#i-user-round" x="316" y="54" width="32" height="32"/>
<text class="chip" x="332" y="108">접속한 사람</text>
<path class="line dash" d="M82,142 L186,190" marker-end="url(#dc9)"/>
<text class="chip" x="118" y="204">목록 소식만</text>
<circle class="box" cx="212" cy="190" r="24"/><use class="ic" href="#i-plug" x="196" y="174" width="32" height="32"/>
<text class="chip" x="212" y="228">담당 2</text>
<path class="line dash" d="M238,190 L306,190" marker-end="url(#dc9)"/>
<circle class="box" cx="332" cy="190" r="24"/><use class="ic" href="#i-user-round" x="316" y="174" width="32" height="32"/>
<text class="chip" x="332" y="228">접속 안 한 사람</text>
<text class="small" x="200" y="248">둘 다 모임 멤버이고 앱은 켜져 있어요</text>
<text class="small" x="200" y="272">목록: 채널·멤버·음성 참여자</text>
</svg>
<ol class="steps">
<li>여기서 접속은 모임에 들어와 보는 거예요</li>
<li>접속 전 상태를 passive라고 불러요</li>
<li>모임에 접속하면 모든 소식을 받아요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/maxjourney-pushing-discords-limits-with-a-million-plus-online-users-in-a-single-server">Discord: Maxjourney (2023)</a> · <a href="https://discord.com/blog/how-discord-reduced-websocket-traffic-by-40-percent">WebSocket 트래픽 (2024)</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>도우미는 받을 사람 확인까지 맡아요</h3>
<svg class="dg" viewBox="0 0 400 458" role="img" aria-label="담당 3은 이 글을 볼 권한이 없는 같은 상황에서 분배기 방식과 도우미 방식을 비교한 그림. 위 분배기 방식은 반장이 권한을 확인해 담당 1과 2만 담은 목록과 글을 분배기에 보내고, 분배기는 목록대로 배달만 한다. 아래 도우미 방식은 반장이 글을 도우미에게 넘기고, 도우미가 권한을 확인해 담당 1과 2에게만 보내며 담당 3으로 가는 길은 도우미에서 막힌다. 도우미는 여럿이며 하나만 그렸다">
<defs><marker id="dc10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="218" rx="12"/>
<text class="label center" x="200" y="26">도우미가 없는 길</text>
<circle class="kafka" cx="52" cy="112" r="26"/><use class="ic" href="#i-clipboard-list" x="35" y="95" width="34" height="34"/>
<text class="chip" x="52" y="154">반장</text>
<path class="line" d="M80,112 L170,112" marker-end="url(#dc10)"/>
<circle class="box" cx="200" cy="112" r="26"/><use class="ic" href="#i-split" x="183" y="95" width="34" height="34"/>
<text class="chip" x="200" y="154">분배기</text>
<path class="line" d="M228,102 L294,60" marker-end="url(#dc10)"/>
<path class="line" d="M228,112 L294,112" marker-end="url(#dc10)"/>
<rect class="new" x="298" y="48" width="86" height="24" rx="5"/><text class="chip" x="341" y="60">담당 1</text>
<rect class="new" x="298" y="100" width="86" height="24" rx="5"/><text class="chip" x="341" y="112">담당 2</text>
<rect class="box" x="298" y="152" width="86" height="24" rx="5"/><text class="chip" x="341" y="164">담당 3</text>
<text class="alert" x="341" y="192">권한 없음</text>
<rect class="kafka" x="14" y="168" width="76" height="22" rx="5"/><text class="chip" x="52" y="179">권한 확인</text>
<text class="chip" x="126" y="76">글+1·2</text>
<text class="chip" x="200" y="180">배달만 해요</text>
<rect class="line" x="6" y="232" width="388" height="218" rx="12"/>
<text class="label center" x="200" y="252">큰 모임: 도우미를 더한 길</text>
<circle class="kafka" cx="52" cy="338" r="26"/><use class="ic" href="#i-clipboard-list" x="35" y="321" width="34" height="34"/>
<text class="chip" x="52" y="380">반장</text>
<path class="line" d="M80,338 L170,338" marker-end="url(#dc10)"/>
<circle class="box" cx="200" cy="338" r="26"/><use class="ic" href="#i-shield" x="183" y="321" width="34" height="34"/>
<text class="chip" x="200" y="380">도우미 1</text>
<path class="line" d="M228,328 L294,286" marker-end="url(#dc10)"/>
<path class="line" d="M228,338 L294,338" marker-end="url(#dc10)"/>
<rect class="new" x="298" y="274" width="86" height="24" rx="5"/><text class="chip" x="341" y="286">담당 1</text>
<rect class="new" x="298" y="326" width="86" height="24" rx="5"/><text class="chip" x="341" y="338">담당 2</text>
<rect class="box" x="298" y="378" width="86" height="24" rx="5"/><text class="chip" x="341" y="390">담당 3</text>
<text class="alert" x="341" y="418">권한 없음</text>
<rect class="kafka" x="162" y="394" width="76" height="22" rx="5"/><text class="chip" x="200" y="405">권한 확인</text>
<text class="chip" x="126" y="302">글</text>
<path class="line" d="M226,350 L262,374"/><text class="alert" x="272" y="381">✕</text>
</svg>
<ol class="steps">
<li>큰 모임을 위해 도우미(릴레이)를 더했어요</li>
<li>분배기는 묶어 보내는 방법이라 역할이 달라요</li>
<li>하나가 담당을 최대 15,000개 맡아요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/maxjourney-pushing-discords-limits-with-a-million-plus-online-users-in-a-single-server">Discord: Maxjourney (2023)</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 언제부터 도우미를 쓰나요?</summary>
<p>A. 2023년 글은 큰 모임을 위해 만들었다고 했지만 몇 명부터 쓰는지는 적지 않았어요. 지금도 같은 구조인지는 확인하지 못했어요.</p>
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
<circle class="box" cx="62" cy="140" r="24"/><use class="ic" href="#i-shield" x="47" y="125" width="30" height="30"/>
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
<svg class="dg" viewBox="0 0 400 346" role="img" aria-label="나눠도 남는 일 세 가지를 한 칸씩 그린 그림. 첫째, 도우미가 갖던 전체 멤버 목록을 필요한 멤버만 담도록 고쳤다. 둘째, 모임에 접속 안 한 사람에게도 목록 소식은 따로 보낸다. 셋째, 음성 대화에 누가 있는지 확인하는 일은 반장이 한다">
<defs><marker id="dc12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="104" rx="12"/>
<text class="label center" x="200" y="26">도우미의 멤버 목록</text>
<circle class="box" cx="48" cy="62" r="24"/><use class="ic" href="#i-shield" x="32" y="46" width="32" height="32"/>
<text class="chip" x="48" y="98">도우미</text>
<rect class="bad" x="90" y="46" width="100" height="32" rx="6"/><text class="chip" x="140" y="62">전체 멤버</text>
<path class="line" d="M196,62 L250,62" marker-end="url(#dc12)"/>
<text class="chip" x="222" y="44">고침</text>
<rect class="new" x="256" y="46" width="126" height="32" rx="6"/><text class="chip" x="319" y="62">필요한 멤버만</text>
<rect class="line" x="6" y="121" width="388" height="104" rx="12"/>
<text class="label center" x="200" y="141">접속 안 한 사람</text>
<circle class="kafka" cx="48" cy="177" r="24"/><use class="ic" href="#i-clipboard-list" x="32" y="161" width="32" height="32"/>
<text class="chip" x="48" y="213">반장</text>
<path class="line" d="M80,177 L312,177" marker-end="url(#dc12)"/>
<text class="chip" x="196" y="160">목록 소식은 보내요</text>
<circle class="box" cx="344" cy="177" r="24"/><use class="ic" href="#i-user-round" x="328" y="161" width="32" height="32"/>
<text class="chip" x="344" y="213">접속 안 한 사람</text>
<rect class="line" x="6" y="236" width="388" height="104" rx="12"/>
<text class="label center" x="200" y="256">음성 대화</text>
<rect class="box" x="20" y="276" width="168" height="32" rx="6"/><text class="chip" x="104" y="292">음성에 누가 있지?</text>
<path class="line" d="M194,292 L306,292" marker-end="url(#dc12)"/>
<text class="chip" x="250" y="275">확인할 일</text>
<circle class="kafka" cx="344" cy="292" r="24"/><use class="ic" href="#i-clipboard-list" x="328" y="276" width="32" height="32"/>
<text class="chip" x="344" y="328">반장</text>
</svg>
<ol class="steps">
<li>전체 목록은 메모리를 많이 써서 고쳤어요</li>
<li>접속 전이어도 목록 소식은 보내야 해요</li>
<li>모임 전체를 봐야 하는 일은 반장 몫이에요</li>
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
