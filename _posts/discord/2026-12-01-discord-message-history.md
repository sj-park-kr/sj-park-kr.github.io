---
layout: post
title: "Discord는 위로 스크롤하면 예전 채팅을 어떻게 불러올까?"
description: "Discord가 채널과 기간별로 메시지를 저장하는 방법과 이전 대화를 이어 읽는 기준, 같은 공지에 몰린 조회를 한 번으로 합치는 조건을 그림으로 설명합니다."
date: 2026-12-01 00:00:00 +0900
series: discord
episode: 3
summary: "지난 대화는 화면 맨 위 글보다 오래된 글부터 이어 봐요. Discord가 2023년에 공개한 구조에서는 같은 공지를 동시에 찾으면 보관소에서 한 번만 읽어요."
youtube: USswas6NUbw
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-message-square" viewBox="0 0 24 24"><path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">채팅창: 화면 위로 지난 대화를 이어 봐요</h2>

<section class="slide">
<h3>늦게 온 민지에게는 약속 시간만 보여요</h3>
<svg class="dg" viewBox="0 0 400 254" role="img" aria-label="민지가 오늘 연 약속 채널. 어제 수아가 몇 시냐고 묻고 준호가 세 시라고 답한 글만 보인다. 장소가 궁금한 민지는 위로 스크롤한다.">
<rect class="line" x="22" y="8" width="356" height="234" rx="9"/>
<text class="label" x="34" y="27"># 약속</text>
<text class="small" style="text-anchor:end" x="366" y="27">민지의 화면</text>
<path class="line" d="M23,43 L377,43"/>
<circle class="box" cx="45" cy="108" r="12"/>
<use class="ic" href="#i-user-round" x="37" y="100" width="16" height="16"/>
<text class="label" x="67" y="100">수아</text>
<text class="small" x="105" y="100" style="text-anchor:start">어제</text>
<text x="67" y="123" style="text-anchor:start">몇 시에?</text>
<circle class="kafka" cx="45" cy="170" r="12"/>
<use class="ic" href="#i-user-round" x="37" y="162" width="16" height="16"/>
<text class="label" x="67" y="162">준호</text>
<text class="small" x="105" y="162" style="text-anchor:start">어제</text>
<text x="67" y="185" style="text-anchor:start">세 시에!</text>
<rect class="box" x="30" y="207" width="340" height="27" rx="6"/>
<text class="small" x="40" y="221" style="text-anchor:start">#약속에 메시지 보내기</text>
<rect class="kafka" x="32" y="52" width="336" height="31" rx="6"/>
<text class="small" x="73" y="68">민지의 생각</text>
<text class="chip" x="164" y="68">“어디서 만나지?”</text>
<text class="chip" x="304" y="68">↑ 위로 스크롤</text>
</svg>
<ol class="steps">
<li>오늘 채팅을 연 민지는 세 시에 만난다는 걸 알았어요</li>
<li>민지는 장소를 찾으려고 채팅을 위로 스크롤해요</li>
</ol>
</section>

<section class="slide">
<h3>위로 스크롤하니 약속 장소가 보여요</h3>
<svg class="dg" viewBox="0 0 400 295" role="img" aria-label="민지의 약속 채널을 나란히 비교한다. 스크롤 전에는 몇 시에, 세 시에라는 대화만 보였다. 위로 스크롤하자 그 위에 그제 준호가 쓴 정문에서 만나가 보인다.">
<rect class="line" x="3" y="28" width="193" height="256" rx="9"/>
<text class="label" x="15" y="47"># 약속</text>
<text class="small" style="text-anchor:end" x="184" y="47">스크롤 전</text>
<line class="line" x1="4" y1="63" x2="195" y2="63"/>
<circle class="box" cx="26" cy="153" r="12"/>
<use class="ic" href="#i-user-round" x="18" y="145" width="16" height="16"/>
<text class="label" x="48" y="145">수아</text>
<text class="small" x="86" y="145" style="text-anchor:start">어제</text>
<text class="chip" x="48" y="168" style="text-anchor:start">몇 시에?</text>
<circle class="kafka" cx="26" cy="209" r="12"/>
<use class="ic" href="#i-user-round" x="18" y="201" width="16" height="16"/>
<text class="label" x="48" y="201">준호</text>
<text class="small" x="86" y="201" style="text-anchor:start">어제</text>
<text class="chip" x="48" y="224" style="text-anchor:start">세 시에!</text>
<rect class="box" x="11" y="249" width="177" height="27" rx="6"/>
<text class="small" x="21" y="263" style="text-anchor:start">#약속에 메시지 보내기</text>
<rect class="line" x="204" y="28" width="193" height="256" rx="9"/>
<text class="label" x="216" y="47"># 약속</text>
<text class="small" style="text-anchor:end" x="385" y="47">위로 스크롤한 뒤</text>
<line class="line" x1="205" y1="63" x2="396" y2="63"/>
<rect class="kafka" x="210" y="70" width="181" height="56" rx="6" opacity=".55"/>
<circle class="kafka" cx="227" cy="98" r="12"/>
<use class="ic" href="#i-user-round" x="219" y="90" width="16" height="16"/>
<text class="label" x="249" y="90">준호</text>
<text class="small" x="287" y="90" style="text-anchor:start">그제</text>
<text class="chip" x="249" y="113" style="text-anchor:start">정문에서 만나</text>
<circle class="box" cx="227" cy="153" r="12"/>
<use class="ic" href="#i-user-round" x="219" y="145" width="16" height="16"/>
<text class="label" x="249" y="145">수아</text>
<text class="small" x="287" y="145" style="text-anchor:start">어제</text>
<text class="chip" x="249" y="168" style="text-anchor:start">몇 시에?</text>
<circle class="kafka" cx="227" cy="209" r="12"/>
<use class="ic" href="#i-user-round" x="219" y="201" width="16" height="16"/>
<text class="label" x="249" y="201">준호</text>
<text class="small" x="287" y="201" style="text-anchor:start">어제</text>
<text class="chip" x="249" y="224" style="text-anchor:start">세 시에!</text>
<rect class="box" x="212" y="249" width="177" height="27" rx="6"/>
<text class="small" x="222" y="263" style="text-anchor:start">#약속에 메시지 보내기</text>
</svg>
<ol class="steps">
<li>준호는 그제 채팅에 약속 장소를 남겼어요</li>
<li>민지는 위에 이어진 글에서 약속 장소인 정문을 찾았어요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">보관: 채널과 기간으로 글을 나눠요</h2>

<section class="slide">
<h3>한 칸이 계속 커지지 않게 기간별로 나눠요</h3>
<svg class="dg" viewBox="0 0 400 344" role="img" aria-label="큰 테두리는 DB의 메시지 표, 그 안의 칸은 파티션이다. 위 그림에서는 #약속 글 세 개가 모두 한 파티션에 쌓인다. 아래 그림에서는 같은 표 안에서 기간별로 나눈다. 11월 20일부터 29일까지의 파티션에는 ‘정문에서 만나’가, 11월 30일부터 12월 9일까지의 파티션에는 ‘몇 시에?’와 ‘세 시에!’가 담긴다. 날짜는 예시다.">
<rect class="line" x="5" y="5" width="390" height="140" rx="12"/>
<text class="label center" x="200" y="28">메시지 DB의 표 · #약속을 한 칸에 담으면</text>
<rect class="box" x="18" y="40" width="364" height="92" rx="7"/>
<text class="label center" x="200" y="64">파티션 1 · 모든 날짜</text>
<text class="chip" x="80" y="91">11/29</text>
<text class="chip" x="197" y="91">11/30</text>
<text class="chip" x="314" y="91">11/30</text>
<text class="chip" x="80" y="115">정문에서 만나</text>
<text class="chip" x="197" y="115">몇 시에?</text>
<text class="chip" x="314" y="115">세 시에!</text>
<rect class="line" x="5" y="158" width="390" height="177" rx="12"/>
<text class="label center" x="200" y="181">메시지 DB의 표 · #약속을 기간별로 나누면</text>
<rect class="box" x="18" y="193" width="124" height="128" rx="7"/>
<rect class="kafka" x="150" y="193" width="232" height="128" rx="7"/>
<text class="label center" x="80" y="217">파티션 1</text>
<text class="label center" x="266" y="217">파티션 2</text>
<text class="small" x="80" y="241">11/20~11/29</text>
<text class="small" x="266" y="241">11/30~12/09</text>
<text class="chip" x="80" y="272">11/29</text>
<text class="chip" x="197" y="272">11/30</text>
<text class="chip" x="314" y="272">11/30</text>
<text class="chip" x="80" y="300">정문에서 만나</text>
<text class="chip" x="197" y="300">몇 시에?</text>
<text class="chip" x="314" y="300">세 시에!</text>
</svg>
<ol class="steps">
<li>한 메시지 표 안의 보관 칸이 파티션이에요</li>
<li>Discord는 채널과 작성일로 칸을 정해요 (예시)</li>
<li>새 기간의 글은 앞 칸의 크기를 늘리지 않아요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-stores-billions-of-messages">Discord 기술팀 · 기간으로 나눈 이유 (2017)</a> · <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord 기술팀 · 메시지 저장과 조회 (2023)</a></p>
</section>

<section class="slide">
<h3>맨 위 글보다 오래된 글을 한 번에 불러와요</h3>
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="예시에서 #약속 채널 맨 위에 보이는 ‘몇 시에?’의 메시지 ID는 80이다. 앱이 80번보다 오래된 글 두 개를 한 번 요청하면 72번과 65번이 함께 온다. 화면에는 위에서부터 65번, 72번, 기존 80번이 보인다.">
<rect class="line" x="5" y="8" width="190" height="183" rx="9"/>
<text class="label center" x="100" y="37">#약속 채널의 맨 위 글</text>
<rect class="kafka" x="14" y="51" width="172" height="32" rx="9"/>
<use class="ic" href="#i-message-square" x="22" y="56" width="22" height="22"/>
<text class="chip" x="112" y="67">몇 시에? · 메시지 ID 80</text>
<text class="small" x="100" y="106">위로 스크롤하면 앱이 한 번 요청</text>
<text class="chip" x="100" y="123">#약속에서 80번보다 오래된 글</text>
<text class="chip" x="100" y="138">최근 글부터 최대 2개</text>
<rect class="box" x="14" y="148" width="172" height="28" rx="7"/>
<text class="chip" x="100" y="162">함께 받은 글 · 72번, 65번</text>
<rect class="line" x="205" y="8" width="190" height="183" rx="9"/>
<text class="label center" x="300" y="37">받은 뒤 #약속 화면 위쪽</text>
<rect class="box" x="214" y="51" width="172" height="32" rx="9"/>
<use class="ic" href="#i-message-square" x="222" y="56" width="22" height="22"/>
<text class="chip" x="312" y="67">65 · 어디서 볼까?</text>
<rect class="box" x="214" y="93" width="172" height="32" rx="9"/>
<use class="ic" href="#i-message-square" x="222" y="98" width="22" height="22"/>
<text class="chip" x="312" y="109">72 · 정문에서 만나</text>
<rect class="kafka" x="214" y="135" width="172" height="32" rx="9"/>
<use class="ic" href="#i-message-square" x="222" y="140" width="22" height="22"/>
<text class="chip" x="312" y="151">80 · 몇 시에?</text>
</svg>
<ol class="steps">
<li>메시지 ID는 같은 채널에서도 1씩 늘지 않아요</li>
<li>#약속의 80번 바로 전 글은 72번이에요 (예시)</li>
<li>더 위로 올리면 앱은 65번보다 오래된 글을 청해요</li>
</ol>
<p class="more">참고: <a href="https://docs.discord.com/developers/resources/message#get-channel-messages">Discord 개발자 문서 · 공개 조회 기능으로 그린 스크롤 예시</a> · <a href="https://docs.discord.com/developers/reference#snowflakes">메시지 ID의 구조</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">쏠림: 여러 사람이 한 공지를 열어요</h2>

<section class="slide">
<h3>모두 같은 공지를 열면 한 칸이 바빠져요</h3>
<svg class="dg" viewBox="0 0 400 210" role="img" aria-label="세 사람이 보낸 장소 공지 읽기 요청이 보관소의 약속 채널 같은 기간 칸에 모인다.">
<defs><marker id="hist5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="5" y="5" width="390" height="200" rx="9"/>
<rect class="line" x="237" y="19" width="141" height="166" rx="9"/>
<text class="label center" x="307" y="40">보관소</text>
<rect class="bad" x="249" y="76" width="118" height="92" rx="9"/>
<text class="chip" x="308" y="96">#약속 · 앞 기간</text>
<use class="ic" href="#i-message-square" x="296" y="112" width="24" height="24"/>
<text class="chip" x="308" y="150">장소 공지</text>
<rect class="box" x="17" y="36" width="83" height="32" rx="9"/>
<use class="ic" href="#i-user-round" x="22" y="43" width="18" height="18"/>
<text class="chip" x="67" y="52">민지</text>
<rect class="box" x="17" y="92" width="83" height="32" rx="9"/>
<use class="ic" href="#i-user-round" x="22" y="99" width="18" height="18"/>
<text class="chip" x="67" y="108">준호</text>
<rect class="box" x="17" y="148" width="83" height="32" rx="9"/>
<use class="ic" href="#i-user-round" x="22" y="155" width="18" height="18"/>
<text class="chip" x="67" y="164">수아</text>
<path class="line" d="M100,52 L248,96" marker-end="url(#hist5)"/>
<path class="line" d="M100,108 L248,120" marker-end="url(#hist5)"/>
<path class="line" d="M100,164 L248,146" marker-end="url(#hist5)"/>
<text class="chip" x="156" y="46">공지 조회</text>
<text class="chip" x="160" y="100">공지 조회</text>
<text class="chip" x="164" y="178">공지 조회</text>
</svg>
<ol class="steps">
<li>전체 알림을 받은 사람들이 한꺼번에 공지를 열어요</li>
<li>그 글을 담은 칸에 읽기 요청이 몰려요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord 기술팀 · 메시지 저장과 조회 (2023)</a></p>
</section>

<section class="slide">
<h3>같은 채널의 조회는 같은 담당에게 가요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="민지와 준호가 각각 약속 채널의 공지를 접수 창구에 청한다. 창구는 채널 번호가 같아 두 요청을 같은 조회 담당에게 보내고 담당이 보관소에 읽기를 청한다.">
<defs><marker id="hist6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="5" y="5" width="390" height="210" rx="9"/>
<rect class="box" x="13" y="20" width="58" height="62" rx="9"/>
<use class="ic" href="#i-user-round" x="30" y="26" width="24" height="24"/>
<text class="chip" x="42" y="64">민지 앱</text>
<rect class="box" x="13" y="138" width="58" height="62" rx="9"/>
<use class="ic" href="#i-user-round" x="30" y="144" width="24" height="24"/>
<text class="chip" x="42" y="182">준호 앱</text>
<rect class="box" x="103" y="78" width="68" height="62" rx="9"/>
<use class="ic" href="#i-message-square" x="125" y="84" width="24" height="24"/>
<text class="chip" x="137" y="122">접수 창구</text>
<rect class="kafka" x="219" y="78" width="69" height="62" rx="9"/>
<use class="ic" href="#i-server" x="241.5" y="84" width="24" height="24"/>
<text class="chip" x="253.5" y="122">조회 담당</text>
<rect class="box" x="329" y="78" width="58" height="62" rx="9"/>
<use class="ic" href="#i-server" x="346" y="84" width="24" height="24"/>
<text class="chip" x="358" y="122">보관소</text>
<path class="line" d="M71,49 L103,92" marker-end="url(#hist6)"/>
<path class="line" d="M71,169 L103,126" marker-end="url(#hist6)"/>
<path class="line" d="M171,109 L218,109" marker-end="url(#hist6)"/>
<path class="line" d="M288,109 L328,109" marker-end="url(#hist6)"/>
<text class="chip" x="97" y="44">#약속</text>
<text class="chip" x="97" y="177">#약속</text>
<text class="chip" x="194" y="64">같은 채널 번호</text>
<text class="chip" x="311" y="64">읽기 요청</text>
</svg>
<ol class="steps">
<li>접수 창구(API)가 앱의 요청을 받아요</li>
<li>채널 번호가 같으면 창구가 같은 조회 담당(데이터 서비스)에게 보내요</li>
<li>조회 담당은 보관소에서 지난 글을 불러와요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord 기술팀 · 메시지 저장과 조회 (2023)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">겹친 조회: 한 번 읽고 함께 받아요</h2>

<section class="slide">
<h3>같은 글을 읽는 동안 들어온 요청은 함께 기다려요</h3>
<svg class="dg" viewBox="0 0 400 375" role="img" aria-label="민지 앱이 요청하면 담당이 보관소에 공지를 청한다. 응답 전에 같은 공지를 청한 준호의 앱은 기다린다. 공지가 돌아오면 담당이 두 앱에 각각 보낸다.">
<defs><marker id="hist7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="5" y="5" width="390" height="365" rx="9"/>
<use class="ic" href="#i-user-round" x="33" y="17" width="24" height="24"/>
<text class="chip" x="45" y="54">민지 앱</text>
<path class="line" d="M45,69 L45,352" stroke-dasharray="3 6"/>
<use class="ic" href="#i-user-round" x="107" y="17" width="24" height="24"/>
<text class="chip" x="119" y="54">준호 앱</text>
<path class="line" d="M119,69 L119,352" stroke-dasharray="3 6"/>
<use class="ic" href="#i-server" x="218" y="17" width="24" height="24"/>
<text class="chip" x="230" y="54">조회 담당</text>
<path class="line" d="M230,69 L230,352" stroke-dasharray="3 6"/>
<use class="ic" href="#i-server" x="338" y="17" width="24" height="24"/>
<text class="chip" x="350" y="54">보관소</text>
<path class="line" d="M350,69 L350,352" stroke-dasharray="3 6"/>
<path class="line" d="M45,104 L230,104" marker-end="url(#hist7)"/>
<rect class="box" x="60.5" y="78" width="155" height="21" rx="9"/>
<text class="chip" x="138" y="89">① 민지가 공지를 청해요</text>
<path class="line" d="M230,149 L350,149" marker-end="url(#hist7)"/>
<rect class="box" x="217.5" y="123" width="141" height="21" rx="9"/>
<text class="chip" x="288" y="134">② 읽어 달라고 요청</text>
<path class="line" d="M119,194 L230,194" marker-end="url(#hist7)"/>
<rect class="box" x="95.5" y="168" width="155" height="21" rx="9"/>
<text class="chip" x="173" y="179">③ 준호도 같은 글 요청</text>
<path class="line" d="M350,239 L230,239" marker-end="url(#hist7)"/>
<rect class="box" x="230.5" y="213" width="113" height="21" rx="9"/>
<text class="chip" x="287" y="224">④ 공지 도착</text>
<path class="line" d="M230,284 L45,284" marker-end="url(#hist7)"/>
<rect class="box" x="80" y="258" width="148" height="21" rx="9"/>
<text class="chip" x="154" y="269">⑤ 민지에게 공지 전달</text>
<path class="line" d="M230,329 L119,329" marker-end="url(#hist7)"/>
<rect class="box" x="108" y="303" width="134" height="21" rx="9"/>
<text class="chip" x="175" y="314">⑥ 준호에게도 전달</text>
</svg>
<ol class="steps">
<li>점선을 따라 아래로 내려갈수록 시간이 흘러요</li>
<li>준호의 앱은 먼저 시작한 읽기가 끝나길 기다려요</li>
<li>두 요청이 겹친 동안 보관소는 공지를 한 번만 읽어요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord 기술팀 · 메시지 저장과 조회 (2023)</a></p>
</section>

<section class="slide">
<h3>같은 채널에서도 서로 다른 글은 따로 읽어요</h3>
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="같은 채널에서 두 사람이 동시에 장소 공지를 청하면 한 번 읽는다. 한 명이 시간 공지를 청하면 서로 다른 두 글을 각각 읽는다. 횟수는 예시다.">
<rect class="line" x="5" y="8" width="190" height="183" rx="9"/>
<text class="label center" x="100" y="37">같은 글을 동시에</text>
<rect class="box" x="14" y="51" width="172" height="32" rx="9"/>
<use class="ic" href="#i-user-round" x="22" y="56" width="22" height="22"/>
<text class="chip" x="112" y="67">민지 · 장소 공지</text>
<rect class="box" x="14" y="93" width="172" height="32" rx="9"/>
<use class="ic" href="#i-user-round" x="22" y="98" width="22" height="22"/>
<text class="chip" x="112" y="109">준호 · 장소 공지</text>
<rect class="kafka" x="14" y="135" width="172" height="32" rx="9"/>
<use class="ic" href="#i-message-square" x="24" y="140" width="22" height="22"/>
<text class="chip" x="116" y="151">보관소 읽기 1번</text>
<rect class="line" x="205" y="8" width="190" height="183" rx="9"/>
<text class="label center" x="300" y="37">다른 글을 동시에</text>
<rect class="box" x="214" y="51" width="172" height="32" rx="9"/>
<use class="ic" href="#i-user-round" x="222" y="56" width="22" height="22"/>
<text class="chip" x="312" y="67">민지 · 장소 공지</text>
<rect class="box" x="214" y="93" width="172" height="32" rx="9"/>
<use class="ic" href="#i-user-round" x="222" y="98" width="22" height="22"/>
<text class="chip" x="312" y="109">준호 · 시간 공지</text>
<rect class="box" x="214" y="135" width="172" height="32" rx="9"/>
<use class="ic" href="#i-message-square" x="220" y="140" width="22" height="22"/>
<use class="ic" href="#i-message-square" x="244" y="140" width="22" height="22"/>
<text class="chip" x="327" y="151">보관소 읽기 2번</text>
</svg>
<ol class="steps">
<li>한 번에 공지 한 건씩 읽는 경우예요 (예시)</li>
<li>찾는 글이 다르면 같은 담당도 각각 읽어야 해요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord 기술팀 · 메시지 저장과 조회 (2023)</a></p>
</section>
</div>

</div>
