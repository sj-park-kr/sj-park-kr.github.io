---
layout: post
title: "Discord는 보이스 채널의 소리와 화면을 어떻게 전할까?"
description: "그림으로 보는 Discord 음성·영상 통화: 왜 UDP로 보내는지, 직접 연결(P2P)·MCU·SFU가 뭐가 다른지, 시그널링은 어떻게 하는지, 화면 공유와 종단 간 암호화(DAVE), 챙길 일을 설명합니다."
date: 2026-12-02 22:30:00 +0900
series: discord
episode: 5
summary: "Discord 보이스 채널에서 앱은 소리를 중계 서버에 올리고 서버가 나눠 줘요. 2026년 3월부터 Stage 채널이 아니면 서버도 소리와 화면 내용을 열 수 없어요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-plug" viewBox="0 0 24 24"><path d="M12 22v-5M15 8V2M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1zM9 8V2"/></symbol>
<symbol id="i-mic" viewBox="0 0 24 24"><path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/></symbol>
<symbol id="i-monitor" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/></symbol>
<symbol id="i-lock" viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">요구: 모두에게 바로 보내요</h2>

<section class="slide">
<h3>보이스 채널은 모두에게 보내기가 까다로워요</h3>
<svg class="dg" viewBox="0 0 400 432" role="img" aria-label="모임 안의 보이스 채널에서 민지의 소리와 영상 데이터가 듣고 보는 사람인 준호, 수아, 지우에게 가야 한다. 어떤 길로 가는지는 아직 그리지 않았다. 어려움은 네 가지다. 받을 사람이 많고, 카메라와 화면 공유 영상은 크고, 가는 길에서 내용을 엿보면 안 되고, 먼 곳의 참여자는 오가는 시간이 길다">
<rect class="line" x="6" y="6" width="388" height="204" rx="12"/>
<rect class="line dash" x="18" y="16" width="364" height="184" rx="10"/>
<text class="chip" x="200" y="34">모임 (서버·길드)</text>
<rect class="line" x="32" y="48" width="336" height="142" rx="10"/>
<text class="chip" x="200" y="62">보이스 채널</text>
<defs><marker id="vc1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="kafka" cx="76" cy="118" r="24"/><use class="ic" href="#i-user-round" x="61" y="103" width="31" height="31"/>
<text class="chip" x="76" y="158">민지</text>
<path class="line" d="M102,118 L206,118" marker-end="url(#vc1)"/>
<text class="chip" x="154" y="102">소리·영상</text>
<text class="chip" x="154" y="136">데이터</text>
<rect class="line" x="210" y="74" width="148" height="106" rx="10"/>
<circle class="box" cx="236" cy="108" r="18"/><use class="ic" href="#i-user-round" x="225" y="97" width="23" height="23"/>
<text class="chip" x="236" y="140">준호</text>
<circle class="box" cx="284" cy="108" r="18"/><use class="ic" href="#i-user-round" x="273" y="97" width="23" height="23"/>
<text class="chip" x="284" y="140">수아</text>
<circle class="box" cx="332" cy="108" r="18"/><use class="ic" href="#i-user-round" x="321" y="97" width="23" height="23"/>
<text class="chip" x="332" y="140">지우</text>
<text class="chip" x="284" y="164">듣고 보는 사람</text>
<rect class="line" x="6" y="218" width="190" height="100" rx="12"/>
<circle class="box" cx="101" cy="248" r="20"/><use class="ic" href="#i-mic" x="88" y="235" width="26" height="26"/>
<text class="chip" x="101" y="284">받을 사람이 많아요</text>
<text class="small" x="101" y="304">한 사람 말을 여럿이</text>
<rect class="line" x="204" y="218" width="190" height="100" rx="12"/>
<circle class="box" cx="299" cy="248" r="20"/><use class="ic" href="#i-monitor" x="286" y="235" width="26" height="26"/>
<text class="chip" x="299" y="284">영상은 커요</text>
<text class="small" x="299" y="304">카메라·화면 공유</text>
<rect class="line" x="6" y="326" width="190" height="100" rx="12"/>
<circle class="box" cx="101" cy="356" r="20"/><use class="ic" href="#i-lock" x="88" y="343" width="26" height="26"/>
<text class="chip" x="101" y="392">엿보면 안 돼요</text>
<text class="small" x="101" y="412">가는 길의 내용</text>
<rect class="line" x="204" y="326" width="190" height="100" rx="12"/>
<circle class="box" cx="299" cy="356" r="20"/><use class="ic" href="#i-user-round" x="286" y="343" width="26" height="26"/>
<text class="chip" x="299" y="392">먼 곳에도 있어요</text>
<text class="small" x="299" y="412">오가는 시간</text>
</svg>
<ol class="steps">
<li>보이스 채널(음성 채널)은 모임 안에서 통화하는 곳이에요</li>
<li>권한 있는 사람은 카메라나 화면 공유를 켜요</li>
<li>영상은 소리보다 계산과 데이터가 훨씬 많이 들어요 (2018)</li>
</ol>
<p class="more">모임은 <a href="{{ '/2026/11/30/discord-connections/' | relative_url }}">1편</a>에서 봐요 · 참고: <a href="https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc">Discord: 음성 (2018)</a> · <a href="https://support.discord.com/hc/en-us/articles/360041721052-Video-Calls">Discord 도움말: 영상 통화</a></p>
</section>

<section class="slide">
<h3>소리는 UDP로 보내 빠진 조각을 안 기다려요</h3>
<svg class="dg" viewBox="0 0 400 478" role="img" aria-label="보내는 앱이 소리 조각 1, 2, 3을 보내고 2번이 길에서 사라진 같은 상황을 두 보내는 방식으로 비교한 그림. 시간은 왼쪽에서 오른쪽으로 흐른다. 위 TCP 방식은 받는 쪽이 2번이 없다고 알리고 보내는 앱이 2번을 다시 보내며, 받는 앱은 2번이 올 때까지 기다렸다가 2번과 3번을 튼다. 아래 UDP 방식은 받는 앱이 1번을 틀고 2번 소리 없이 비워 둔 뒤 3번을 바로 튼다. 시간은 설명용 예시다">
<defs><marker id="vc2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="230" rx="12"/>
<text class="label center" x="200" y="28">TCP 방식: 빠지면 다시 보내요</text>
<text class="chip" x="46" y="72">보내는 앱</text>
<text class="chip" x="46" y="156">받는 앱</text>
<path class="line dash" d="M90,72 L386,72"/>
<path class="line dash" d="M90,156 L386,156"/>
<text class="chip" x="104" y="54">1</text>
<path class="line" d="M104,76 L122,152" marker-end="url(#vc2)"/>
<text class="chip" x="150" y="54">2</text>
<path class="line" d="M150,76 L159,110"/>
<text class="alert" x="163" y="122">✕</text>
<text class="chip" x="194" y="54">3</text>
<path class="line" d="M194,76 L212,152" marker-end="url(#vc2)"/>
<text class="chip" x="118" y="182">1 틀기</text>
<text class="chip" x="252" y="54">2 없대요</text>
<path class="line" d="M232,152 L262,76" marker-end="url(#vc2)"/>
<text class="chip" x="318" y="54">2 다시</text>
<path class="line" d="M304,76 L322,152" marker-end="url(#vc2)"/>
<rect class="bad blink" x="168" y="169" width="136" height="26" rx="6"/>
<text class="chip" x="236" y="182">2를 기다려요</text>
<text class="chip" x="348" y="182">2·3 틀기</text>
<text class="small" x="200" y="218">시간 → · 먼저 온 3도 늦게 틀어요</text>
<rect class="line" x="6" y="242" width="388" height="230" rx="12"/>
<text class="label center" x="200" y="264">UDP 방식: Discord 음성이 써요</text>
<text class="chip" x="46" y="308">보내는 앱</text>
<text class="chip" x="46" y="392">받는 앱</text>
<path class="line dash" d="M90,308 L386,308"/>
<path class="line dash" d="M90,392 L386,392"/>
<text class="chip" x="104" y="290">1</text>
<path class="line" d="M104,312 L122,388" marker-end="url(#vc2)"/>
<text class="chip" x="150" y="290">2</text>
<path class="line" d="M150,312 L159,346"/>
<text class="alert" x="163" y="358">✕</text>
<text class="chip" x="194" y="290">3</text>
<path class="line" d="M194,312 L212,388" marker-end="url(#vc2)"/>
<text class="chip" x="118" y="418">1 틀기</text>
<rect class="line dash" x="146" y="405" width="52" height="26" rx="6"/>
<text class="chip" x="172" y="418">빈칸</text>
<text class="chip" x="240" y="418">3 틀기</text>
<text class="small" x="200" y="454">시간 → · 빈칸은 2번 소리가 없는 때</text>
</svg>
<ol class="steps">
<li>TCP와 UDP는 데이터를 보내는 두 방식이에요</li>
<li>TCP는 못 받은 소리 조각(패킷)을 다시 보내요</li>
<li>UDP는 도착이나 순서를 약속하지 않아요</li>
</ol>
<p class="more">참고: <a href="https://www.rfc-editor.org/rfc/rfc9293.html">TCP 명세 RFC 9293</a> · <a href="https://www.rfc-editor.org/rfc/rfc3550.html">RTP 명세 RFC 3550</a> · <a href="https://docs.discord.com/developers/topics/voice-connections">음성 연결 문서(개발자용)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">중계: 서버가 대신 나눠 줘요</h2>

<section class="slide">
<h3>중계 서버를 두면 민지는 한 번만 올려요</h3>
<svg class="dg" viewBox="0 0 400 420" role="img" aria-label="민지의 소리를 준호, 수아, 지우에게 보내는 두 방식을 비교한 그림. 위 직접 연결은 민지 앱이 세 사람에게 따로 세 번 올린다. 아래 중계 서버 방식은 민지 앱이 중계 서버에 한 번 올리고 서버가 세 사람에게 보낸다. 민지가 보내는 소리만 그렸고 인원은 설명용 예시다">
<defs><marker id="vc3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="200" rx="12"/>
<text class="label center" x="200" y="28">직접 연결 (P2P): 세 번 올려요</text>
<circle class="box" cx="52" cy="114" r="26"/><use class="ic" href="#i-user-round" x="36" y="98" width="33" height="33"/>
<text class="chip" x="52" y="158">민지 앱</text>
<path class="line" d="M80,102 L276,64" marker-end="url(#vc3)"/>
<path class="line" d="M80,114 L276,116" marker-end="url(#vc3)"/>
<path class="line" d="M80,126 L276,168" marker-end="url(#vc3)"/>
<text class="chip" x="176" y="68">소리</text>
<text class="chip" x="176" y="102">소리</text>
<text class="chip" x="176" y="133">소리</text>
<rect class="line" x="6" y="214" width="388" height="200" rx="12"/>
<text class="label center" x="200" y="236">중계 서버 (SFU): 한 번 올려요</text>
<circle class="box" cx="52" cy="322" r="26"/><use class="ic" href="#i-user-round" x="36" y="306" width="33" height="33"/>
<text class="chip" x="52" y="366">민지 앱</text>
<path class="line" d="M80,322 L146,322" marker-end="url(#vc3)"/>
<text class="chip" x="113" y="304">소리</text>
<circle class="kafka" cx="176" cy="322" r="28"/><use class="ic" href="#i-server" x="158" y="304" width="36" height="36"/>
<text class="chip" x="176" y="368">중계 서버</text>
<path class="line" d="M206,310 L276,272" marker-end="url(#vc3)"/>
<path class="line" d="M206,322 L276,324" marker-end="url(#vc3)"/>
<path class="line" d="M206,334 L276,376" marker-end="url(#vc3)"/>
<text class="chip" x="228" y="274">소리</text>
<text class="chip" x="250" y="309">소리</text>
<text class="chip" x="226" y="370">소리</text>
<circle class="box" cx="298" cy="62" r="20"/><use class="ic" href="#i-user-round" x="285" y="49" width="26" height="26"/>
<text class="chip" x="352" y="62">준호</text>
<circle class="box" cx="298" cy="116" r="20"/><use class="ic" href="#i-user-round" x="285" y="103" width="26" height="26"/>
<text class="chip" x="352" y="116">수아</text>
<circle class="box" cx="298" cy="170" r="20"/><use class="ic" href="#i-user-round" x="285" y="157" width="26" height="26"/>
<text class="chip" x="352" y="170">지우</text>
<circle class="box" cx="298" cy="270" r="20"/><use class="ic" href="#i-user-round" x="285" y="257" width="26" height="26"/>
<text class="chip" x="352" y="270">준호</text>
<circle class="box" cx="298" cy="324" r="20"/><use class="ic" href="#i-user-round" x="285" y="311" width="26" height="26"/>
<text class="chip" x="352" y="324">수아</text>
<circle class="box" cx="298" cy="378" r="20"/><use class="ic" href="#i-user-round" x="285" y="365" width="26" height="26"/>
<text class="chip" x="352" y="378">지우</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M80,322 L146,322"/></circle>
</svg>
<ol class="steps">
<li>직접 연결은 앱끼리 바로 보내는 방식이에요</li>
<li>직접 보내면 듣는 사람만큼 올려요 (예시)</li>
<li>중계 서버는 모임(서버·길드)과 달리 컴퓨터예요</li>
</ol>
<p class="more">참고: <a href="https://www.rfc-editor.org/rfc/rfc7667.html">RTP 구성 명세 RFC 7667</a> · <a href="https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc">Discord: 음성 (2018)</a></p>
</section>

<section class="slide">
<h3>Discord 중계 서버는 합치지 않고 전달해요</h3>
<svg class="dg" viewBox="0 0 400 580" role="img" aria-label="맨 위는 앱이 마이크 소리를 압축해 작게 만드는 그림. 아래 두 카드는 민지, 준호, 수아의 압축한 소리를 지우 앱에 보내는 두 중계 서버를 비교한다. 합치는 서버는 압축을 풀어 합친 뒤 다시 압축해 하나를 보낸다. Discord의 전달하는 서버는 압축을 풀지 않고 세 소리를 각각 보낸다">
<defs><marker id="vc4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="98" rx="12"/>
<text class="label center" x="200" y="28">앱은 소리를 압축해 보내요</text>
<circle class="box" cx="50" cy="62" r="18"/><use class="ic" href="#i-mic" x="39" y="51" width="23" height="23"/>
<text class="chip" x="50" y="90">마이크</text>
<path class="line" d="M72,62 L132,62" marker-end="url(#vc4)"/>
<rect class="box" x="136" y="46" width="128" height="32" rx="6"/>
<text class="chip" x="200" y="62">앱이 압축해요</text>
<path class="line" d="M268,62 L318,62" marker-end="url(#vc4)"/>
<rect class="kafka" x="322" y="46" width="60" height="32" rx="6"/>
<text class="chip" x="352" y="62">작아짐</text>
<rect class="line" x="6" y="112" width="388" height="226" rx="12"/>
<text class="label center" x="200" y="134">합치는 중계 서버 (MCU)</text>
<text class="chip" x="140" y="160">압축한 소리</text>
<text class="chip" x="44" y="196">민지</text>
<circle class="box" cx="100" cy="196" r="18"/><use class="ic" href="#i-mic" x="89" y="185" width="23" height="23"/>
<text class="chip" x="44" y="246">준호</text>
<circle class="box" cx="100" cy="246" r="18"/><use class="ic" href="#i-mic" x="89" y="235" width="23" height="23"/>
<text class="chip" x="44" y="296">수아</text>
<circle class="box" cx="100" cy="296" r="18"/><use class="ic" href="#i-mic" x="89" y="285" width="23" height="23"/>
<path class="line" d="M120,198 L192,236" marker-end="url(#vc4)"/>
<path class="line" d="M120,246 L190,246" marker-end="url(#vc4)"/>
<path class="line" d="M120,294 L192,256" marker-end="url(#vc4)"/>
<circle class="kafka" cx="220" cy="246" r="26"/><use class="ic" href="#i-server" x="204" y="230" width="33" height="33"/>
<circle class="box" cx="350" cy="246" r="24"/><use class="ic" href="#i-user-round" x="335" y="231" width="31" height="31"/>
<text class="chip" x="350" y="290">지우 앱</text>
<text class="chip" x="220" y="292">압축 풀고 합쳐</text>
<text class="chip" x="220" y="316">다시 압축해요</text>
<path class="line" d="M248,246 L322,246" marker-end="url(#vc4)"/>
<text class="chip" x="284" y="228">합친 1개</text>
<rect class="line" x="6" y="346" width="388" height="226" rx="12"/>
<text class="label center" x="200" y="368">전달하는 중계 서버 (SFU): Discord</text>
<text class="chip" x="140" y="394">압축한 소리</text>
<text class="chip" x="44" y="430">민지</text>
<circle class="box" cx="100" cy="430" r="18"/><use class="ic" href="#i-mic" x="89" y="419" width="23" height="23"/>
<text class="chip" x="44" y="480">준호</text>
<circle class="box" cx="100" cy="480" r="18"/><use class="ic" href="#i-mic" x="89" y="469" width="23" height="23"/>
<text class="chip" x="44" y="530">수아</text>
<circle class="box" cx="100" cy="530" r="18"/><use class="ic" href="#i-mic" x="89" y="519" width="23" height="23"/>
<path class="line" d="M120,432 L192,470" marker-end="url(#vc4)"/>
<path class="line" d="M120,480 L190,480" marker-end="url(#vc4)"/>
<path class="line" d="M120,528 L192,490" marker-end="url(#vc4)"/>
<circle class="kafka" cx="220" cy="480" r="26"/><use class="ic" href="#i-server" x="204" y="464" width="33" height="33"/>
<circle class="box" cx="350" cy="480" r="24"/><use class="ic" href="#i-user-round" x="335" y="465" width="31" height="31"/>
<text class="chip" x="350" y="524">지우 앱</text>
<text class="chip" x="220" y="526">안 풀고 전달해요</text>
<path class="line" d="M245,466 L324,466" marker-end="url(#vc4)"/>
<path class="line" d="M248,480 L322,480" marker-end="url(#vc4)"/>
<path class="line" d="M245,494 L324,494" marker-end="url(#vc4)"/>
<text class="chip" x="284" y="448">따로 3개</text>
</svg>
<ol class="steps">
<li>합치면 서버 일이 늘고 소리가 늦어져요</li>
<li>안 합치면 지우 앱이 여러 소리를 풀어 틀어요</li>
</ol>
<p class="more">참고: <a href="https://docs.discord.com/developers/topics/voice-connections">음성 연결 문서(개발자용)</a> · <a href="https://www.rfc-editor.org/rfc/rfc7667.html">RTP 구성 명세 RFC 7667</a> · <a href="https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc">Discord: 음성 (2018)</a> · <a href="https://discord.com/blog/discord-patch-notes-february-4-2026">패치 노트 (2026년 2월: Rust 전환)</a></p>
</section>

<section class="slide">
<h3>민지 앱은 갈 중계 서버부터 안내받아요</h3>
<svg class="dg" viewBox="0 0 400 492" role="img" aria-label="위 그림에서 민지 앱은 어느 중계 서버인지 몰라 소리를 보내지 못한다. 아래 통화 전 준비 순서 그림에서 담당과 중계 서버는 모두 Discord 쪽이다. 1 민지 앱이 담당에게 보이스 채널에 입장한다고 알리고, 2 담당이 앱에 접속 주소와 입장표를 전하고, 3 앱이 중계 서버에 입장표를 내고, 4 중계 서버가 앱에 소리 보낼 주소를 알린다. 중간 단계 일부는 줄였다">
<defs><marker id="vc5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="100" rx="12"/>
<text class="label center" x="200" y="28">민지 앱은 주소를 몰라 못 보내요</text>
<circle class="box" cx="48" cy="62" r="20"/><use class="ic" href="#i-user-round" x="35" y="49" width="26" height="26"/>
<text class="chip" x="48" y="94">민지 앱</text>
<path class="line" d="M74,66 L220,66"/>
<text class="chip" x="146" y="50">소리</text>
<text class="alert" x="232" y="66">✕</text>
<circle class="kafka" cx="340" cy="62" r="20"/><use class="ic" href="#i-server" x="327" y="49" width="26" height="26"/>
<text class="chip" x="340" y="94">어느 서버?</text>
<rect class="line" x="6" y="114" width="388" height="372" rx="12"/>
<text class="label center" x="200" y="136">통화 전 준비 (시그널링)</text>
<rect class="line dash" x="150" y="150" width="238" height="84" rx="10"/>
<text class="chip" x="280" y="164">Discord</text>
<circle class="box" cx="40" cy="190" r="18"/><use class="ic" href="#i-user-round" x="29" y="179" width="23" height="23"/>
<text class="chip" x="40" y="220">민지 앱</text>
<circle class="box" cx="200" cy="190" r="18"/><use class="ic" href="#i-plug" x="189" y="179" width="23" height="23"/>
<text class="chip" x="200" y="220">담당</text>
<circle class="kafka" cx="352" cy="190" r="18"/><use class="ic" href="#i-server" x="341" y="179" width="23" height="23"/>
<text class="chip" x="342" y="220">중계 서버</text>
<path class="line dash" d="M40,238 L40,480"/>
<path class="line dash" d="M200,238 L200,480"/>
<path class="line dash" d="M360,238 L360,480"/>
<text class="chip" x="120" y="256">① 앱이 담당에게</text>
<text class="chip" x="120" y="273">입장한다고 알려요</text>
<path class="line" d="M40,288 L200,288" marker-end="url(#vc5)"/>
<text class="chip" x="120" y="316">② 담당이 앱에</text>
<text class="chip" x="120" y="333">접속 주소·입장표</text>
<path class="line" d="M200,348 L40,348" marker-end="url(#vc5)"/>
<text class="chip" x="120" y="376">③ 앱이 서버에</text>
<text class="chip" x="120" y="393">입장표를 내요</text>
<path class="line" d="M40,408 L360,408" marker-end="url(#vc5)"/>
<text class="chip" x="280" y="436">④ 서버가 앱에</text>
<text class="chip" x="280" y="453">소리 보낼 주소</text>
<path class="line" d="M360,468 L40,468" marker-end="url(#vc5)"/>
</svg>
<ol class="steps">
<li>담당은 Discord에서 내 앱 접속을 맡아요 (1편)</li>
<li>입장표(토큰)로 서버가 접속을 확인해요</li>
<li>처음 받은 건 접속 주소 나중은 소리 주소예요</li>
</ol>
<p class="more">접속 담당은 <a href="{{ '/2026/11/30/discord-connections/' | relative_url }}">1편</a>에서 봐요 · 참고: <a href="https://docs.discord.com/developers/topics/voice-connections">음성 연결 문서(개발자용)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">병목: 사람과 화면과 거리</h2>

<section class="slide">
<h3>조용한 앱이 안 보내면 서버가 덜 보내요</h3>
<svg class="dg" viewBox="0 0 400 510" role="img" aria-label="네 사람이 있는 보이스 채널에서 중계 서버가 내보내는 소리 수를 비교한 그림. 위는 네 앱이 모두 소리를 보내서 민지, 준호, 수아, 지우 앱이 각각 다른 세 사람의 소리 3개를 받아 서버가 모두 12개를 내보낸다. 아래는 민지 앱만 보내고 나머지는 조용해서 준호, 수아, 지우 앱이 1개씩 받고 민지 앱은 0개라 서버가 3개를 내보낸다. 인원은 설명용 예시다">
<defs><marker id="vc6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="226" rx="12"/>
<text class="label center" x="200" y="28">모두 보내면 서버는 12개를 보내요</text>
<text class="chip" x="92" y="54">보내기</text>
<text class="chip" x="194" y="54">중계 서버</text>
<text class="chip" x="292" y="54">받기</text>
<text class="chip" x="44" y="82">민지</text>
<circle class="box" cx="92" cy="82" r="14"/><use class="ic" href="#i-mic" x="83" y="73" width="18" height="18"/>
<circle class="box" cx="292" cy="82" r="14"/><use class="ic" href="#i-user-round" x="283" y="73" width="18" height="18"/>
<text class="chip" x="354" y="82">민지 3개</text>
<path class="line" d="M108,84 L168,130" marker-end="url(#vc6)"/>
<path class="line" d="M220,130 L276,84" marker-end="url(#vc6)"/>
<text class="chip" x="44" y="122">준호</text>
<circle class="box" cx="92" cy="122" r="14"/><use class="ic" href="#i-mic" x="83" y="113" width="18" height="18"/>
<circle class="box" cx="292" cy="122" r="14"/><use class="ic" href="#i-user-round" x="283" y="113" width="18" height="18"/>
<text class="chip" x="354" y="122">준호 3개</text>
<path class="line" d="M108,123 L166,138" marker-end="url(#vc6)"/>
<path class="line" d="M222,138 L276,123" marker-end="url(#vc6)"/>
<text class="chip" x="44" y="162">수아</text>
<circle class="box" cx="92" cy="162" r="14"/><use class="ic" href="#i-mic" x="83" y="153" width="18" height="18"/>
<circle class="box" cx="292" cy="162" r="14"/><use class="ic" href="#i-user-round" x="283" y="153" width="18" height="18"/>
<text class="chip" x="354" y="162">수아 3개</text>
<path class="line" d="M108,161 L166,146" marker-end="url(#vc6)"/>
<path class="line" d="M222,146 L276,161" marker-end="url(#vc6)"/>
<text class="chip" x="44" y="202">지우</text>
<circle class="box" cx="92" cy="202" r="14"/><use class="ic" href="#i-mic" x="83" y="193" width="18" height="18"/>
<circle class="box" cx="292" cy="202" r="14"/><use class="ic" href="#i-user-round" x="283" y="193" width="18" height="18"/>
<text class="chip" x="354" y="202">지우 3개</text>
<path class="line" d="M108,200 L168,154" marker-end="url(#vc6)"/>
<path class="line" d="M220,154 L276,200" marker-end="url(#vc6)"/>
<circle class="kafka" cx="194" cy="142" r="24"/><use class="ic" href="#i-server" x="179" y="127" width="31" height="31"/>
<rect class="line" x="6" y="240" width="388" height="252" rx="12"/>
<text class="label center" x="200" y="262">민지만 말하면 서버는 3개를 보내요</text>
<text class="chip" x="92" y="288">보내기</text>
<text class="chip" x="194" y="288">중계 서버</text>
<text class="chip" x="292" y="288">받기</text>
<text class="chip" x="44" y="316">민지</text>
<circle class="box" cx="92" cy="316" r="14"/><use class="ic" href="#i-mic" x="83" y="307" width="18" height="18"/>
<circle class="box" cx="292" cy="316" r="14"/><use class="ic" href="#i-user-round" x="283" y="307" width="18" height="18"/>
<text class="chip" x="354" y="316">민지 0개</text>
<path class="line" d="M108,318 L168,364" marker-end="url(#vc6)"/>
<path class="line dash" d="M220,364 L276,318"/>
<text class="chip" x="44" y="356">준호</text>
<circle class="box" cx="92" cy="356" r="14"/><use class="ic" href="#i-user-round" x="83" y="347" width="18" height="18"/>
<circle class="box" cx="292" cy="356" r="14"/><use class="ic" href="#i-user-round" x="283" y="347" width="18" height="18"/>
<text class="chip" x="354" y="356">준호 1개</text>
<path class="line dash" d="M108,357 L166,372"/>
<path class="line" d="M222,372 L276,357" marker-end="url(#vc6)"/>
<text class="chip" x="44" y="396">수아</text>
<circle class="box" cx="92" cy="396" r="14"/><use class="ic" href="#i-user-round" x="83" y="387" width="18" height="18"/>
<circle class="box" cx="292" cy="396" r="14"/><use class="ic" href="#i-user-round" x="283" y="387" width="18" height="18"/>
<text class="chip" x="354" y="396">수아 1개</text>
<path class="line dash" d="M108,395 L166,380"/>
<path class="line" d="M222,380 L276,395" marker-end="url(#vc6)"/>
<text class="chip" x="44" y="436">지우</text>
<circle class="box" cx="92" cy="436" r="14"/><use class="ic" href="#i-user-round" x="83" y="427" width="18" height="18"/>
<circle class="box" cx="292" cy="436" r="14"/><use class="ic" href="#i-user-round" x="283" y="427" width="18" height="18"/>
<text class="chip" x="354" y="436">지우 1개</text>
<path class="line dash" d="M108,434 L168,388"/>
<path class="line" d="M220,388 L276,434" marker-end="url(#vc6)"/>
<circle class="kafka" cx="194" cy="376" r="24"/><use class="ic" href="#i-server" x="179" y="361" width="31" height="31"/>
<text class="small" x="200" y="474">점선: 안 보냄 · 개수: 받는 소리</text>
</svg>
<ol class="steps">
<li>10명이 다 보내면 10명 × 9개 = 90개예요 (예시)</li>
<li>2018년 PC·휴대폰에 설치한 앱은 조용하면 안 보내요</li>
<li>그만큼 오가는 데이터와 계산을 아껴요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc">Discord: 음성 (2018)</a></p>
</section>

<section class="slide">
<h3>화면 공유는 느린 시청자에게 맞춰요</h3>
<svg class="dg" viewBox="0 0 400 500" role="img" aria-label="민지가 화면을 공유하고 수아는 느린 연결, 준호는 빠른 연결로 본다. 위는 큰 화면을 그대로 보내 수아의 화면이 멈추는 경우다. 아래 순서 그림은 1 수아 앱이 받는 상태를 중계 서버에 보고하고, 2 서버가 민지 앱에 영상에 쓸 수 있는 통신량을 알리고, 3 민지 앱이 화면 데이터를 줄여 보내고, 4 서버가 수아 앱과 준호 앱에 같은 작은 화면을 동시에 보낸다">
<defs><marker id="vc7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="120" rx="12"/>
<text class="label center" x="200" y="28">크게 보내면 수아 화면이 멈춰요</text>
<circle class="box" cx="50" cy="72" r="20"/><use class="ic" href="#i-monitor" x="37" y="59" width="26" height="26"/>
<text class="chip" x="50" y="108">민지 앱</text>
<path class="line" d="M76,72 L172,72" marker-end="url(#vc7)"/>
<text class="chip" x="124" y="54">큰 화면</text>
<circle class="kafka" cx="200" cy="72" r="22"/><use class="ic" href="#i-server" x="186" y="58" width="28" height="28"/>
<text class="chip" x="200" y="110">중계 서버</text>
<path class="line" d="M228,72 L322,72" marker-end="url(#vc7)"/>
<text class="chip" x="274" y="54">큰 화면</text>
<circle class="bad blink" cx="350" cy="72" r="20"/><use class="ic" href="#i-user-round" x="337" y="59" width="26" height="26"/>
<text class="alert" x="344" y="108">수아: 멈춤</text>
<rect class="line" x="6" y="134" width="388" height="360" rx="12"/>
<circle class="box" cx="40" cy="162" r="18"/><use class="ic" href="#i-monitor" x="29" y="151" width="23" height="23"/>
<text class="chip" x="40" y="192">민지 앱</text>
<path class="line dash" d="M40,208 L40,486"/>
<circle class="kafka" cx="150" cy="162" r="18"/><use class="ic" href="#i-server" x="139" y="151" width="23" height="23"/>
<text class="chip" x="150" y="192">중계 서버</text>
<path class="line dash" d="M150,208 L150,486"/>
<circle class="box" cx="260" cy="162" r="18"/><use class="ic" href="#i-user-round" x="249" y="151" width="23" height="23"/>
<text class="chip" x="260" y="192">수아 앱</text>
<path class="line dash" d="M260,208 L260,486"/>
<circle class="box" cx="360" cy="162" r="18"/><use class="ic" href="#i-user-round" x="349" y="151" width="23" height="23"/>
<text class="chip" x="360" y="192">준호 앱</text>
<path class="line dash" d="M360,208 L360,486"/>
<text class="chip" x="205" y="222">① 수아 앱이</text>
<text class="chip" x="205" y="239">받는 상태 보고</text>
<path class="line" d="M260,255 L150,255" marker-end="url(#vc7)"/>
<text class="chip" x="95" y="288">② 서버가 쓸</text>
<text class="chip" x="95" y="305">통신량을 알림</text>
<path class="line" d="M150,321 L40,321" marker-end="url(#vc7)"/>
<text class="chip" x="95" y="354">③ 민지 앱이</text>
<text class="chip" x="95" y="371">화면 줄여 보냄</text>
<path class="line" d="M40,387 L150,387" marker-end="url(#vc7)"/>
<text class="chip" x="205" y="420">④ 서버가 둘에게</text>
<text class="chip" x="205" y="437">동시에 보냄</text>
<path class="line" d="M150,453 L260,453" marker-end="url(#vc7)"/>
<path class="line" d="M150,470 L360,470" marker-end="url(#vc7)"/>
</svg>
<ol class="steps">
<li>서버는 수아 앱의 상태 보고(RTCP)를 받아요</li>
<li>알려 주는 건 영상에 쓸 수 있는 통신량이에요 (2018)</li>
<li>모두 볼 수 있게 느린 연결에 맞춰요 (2024)</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc">Discord: 음성 (2018)</a> · <a href="https://discord.com/blog/how-it-all-goes-live-an-overview-of-discords-streaming-technology">Discord: Go Live (2024)</a></p>
</section>

<section class="slide">
<h3>가까운 서버가 모두에게 빠르진 않아요</h3>
<svg class="dg" viewBox="0 0 400 608" role="img" aria-label="아이슬란드에 있는 A와 독일에 있는 B, C, D가 같은 보이스 채널에서 말하는 예를 2025년 2월 아이슬란드 서버 시험의 전과 후로 비교한 그림. 새 서버 전에는 채널이 네덜란드의 로테르담 서버를 써서 B의 소리가 독일에서 가까운 곳을 거쳐 A, C, D에게 간다. 새 서버 후에 A가 연 채널이 아이슬란드의 레이캬비크 서버로 정해지면 B의 소리가 아이슬란드까지 갔다가 A, C, D에게 간다. 로테르담 서버는 없어지지 않았지만 이 채널은 쓰지 않는다. 아래 공개 수치는 새 서버를 만든 뒤 아이슬란드끼리는 핑이 9퍼센트 줄었고, 아이슬란드 서버를 쓴 여러 지역 채널의 아이슬란드 밖 사람은 핑이 2.7배가 됐다는 것이다">
<defs><marker id="vc8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="214" rx="12"/>
<text class="label center" x="200" y="28">새 서버 전: 로테르담을 써요</text>
<text class="chip" x="44" y="56">아이슬란드</text>
<text class="chip" x="348" y="56">독일</text>
<circle class="box" cx="44" cy="116" r="18"/><use class="ic" href="#i-user-round" x="33" y="105" width="23" height="23"/>
<text class="chip" x="44" y="148">A</text>
<circle class="bad" cx="348" cy="84" r="18"/><use class="ic" href="#i-user-round" x="337" y="73" width="23" height="23"/>
<text class="chip" x="382" y="84">B</text>
<circle class="bad" cx="348" cy="124" r="18"/><use class="ic" href="#i-user-round" x="337" y="113" width="23" height="23"/>
<text class="chip" x="382" y="124">C</text>
<circle class="bad" cx="348" cy="164" r="18"/><use class="ic" href="#i-user-round" x="337" y="153" width="23" height="23"/>
<text class="chip" x="382" y="164">D</text>
<circle class="kafka" cx="256" cy="124" r="22"/><use class="ic" href="#i-server" x="242" y="110" width="28" height="28"/>
<text class="chip" x="256" y="184">로테르담(네덜란드)</text>
<text class="chip" x="262" y="66">① B가 말해요</text>
<text class="chip" x="130" y="96">② 서버가 나눠 줘요</text>
<path class="line" d="M328,86 L277,113" marker-end="url(#vc8)"/>
<path class="line" d="M232,122 L66,117" marker-end="url(#vc8)"/>
<path class="line" d="M280,124 L326,124" marker-end="url(#vc8)"/>
<path class="line" d="M276,134 L328,159" marker-end="url(#vc8)"/>
<text class="chip" x="200" y="206">B 소리가 독일 가까이로 가요</text>
<rect class="line" x="6" y="228" width="388" height="270" rx="12"/>
<text class="label center" x="200" y="250">새 서버 후: A가 같은 채널을 열면</text>
<text class="chip" x="44" y="278">아이슬란드</text>
<text class="chip" x="348" y="278">독일</text>
<circle class="box" cx="44" cy="338" r="18"/><use class="ic" href="#i-user-round" x="33" y="327" width="23" height="23"/>
<text class="chip" x="44" y="370">A</text>
<circle class="bad" cx="348" cy="306" r="18"/><use class="ic" href="#i-user-round" x="337" y="295" width="23" height="23"/>
<text class="chip" x="382" y="306">B</text>
<circle class="bad" cx="348" cy="346" r="18"/><use class="ic" href="#i-user-round" x="337" y="335" width="23" height="23"/>
<text class="chip" x="382" y="346">C</text>
<circle class="bad" cx="348" cy="386" r="18"/><use class="ic" href="#i-user-round" x="337" y="375" width="23" height="23"/>
<text class="chip" x="382" y="386">D</text>
<circle class="kafka" cx="130" cy="346" r="22"/><use class="ic" href="#i-server" x="116" y="332" width="28" height="28"/>
<text class="chip" x="130" y="406">레이캬비크(아이슬란드)</text>
<text class="chip" x="250" y="296">① B가 말해요</text>
<text class="chip" x="100" y="306">② 서버가 나눠 줘요</text>
<path class="line" d="M328,306 L153,340" marker-end="url(#vc8)"/>
<path class="line" d="M108,345 L66,340" marker-end="url(#vc8)"/>
<path class="line" d="M154,346 L326,346" marker-end="url(#vc8)"/>
<path class="line" d="M152,355 L328,383" marker-end="url(#vc8)"/>
<circle class="line dash" cx="224" cy="434" r="18"/><use class="ic" href="#i-server" x="213" y="423" width="23" height="23"/>
<text class="chip" x="316" y="434">로테르담: 안 써요</text>
<text class="alert" x="200" y="476">B 소리가 아이슬란드를 다녀와요</text>
<rect class="line" x="6" y="506" width="388" height="96" rx="12"/>
<text class="label center" x="200" y="528">새 서버를 만든 뒤 핑 변화</text>
<text class="chip" x="200" y="554">아이슬란드끼리: 핑 9% 감소</text>
<text class="alert" x="200" y="580">이런 채널의 아이슬란드 밖 사람: 핑 2.7배</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M328,86 L277,113 M280,124 L326,124"/></circle>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M328,306 L153,340 M154,346 L326,346"/></circle>
</svg>
<ol class="steps">
<li>핑은 데이터가 갔다 오는 데 걸리는 시간이에요</li>
<li>보이스 채널 하나는 중계 서버 하나가 맡아요 (2026)</li>
<li>그래서 참여자 위치를 보고 서버를 골라야 해요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-we-moved-discord-voice-to-the-edge">Discord: 음성을 Cloudflare 망으로 옮기기 (2026)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">지키기: 엿보기와 서버 고장</h2>

<section class="slide">
<h3>2026년 3월부턴 서버도 내용을 못 열어요</h3>
<svg class="dg" viewBox="0 0 400 408" role="img" aria-label="잠그는 구간을 비교한 그림. 위 예전 방식은 민지 앱과 서버 사이, 서버와 준호 앱 사이를 따로 잠가 중계 서버에서 내용을 볼 수 있다. 아래 DAVE는 민지 앱부터 준호 앱까지 한 번에 이어지는 잠금을 더해 중계 서버는 내용을 보지 못한다. 여는 열쇠는 Discord도 모른다">
<defs><marker id="vc9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="184" rx="12"/>
<text class="label center" x="200" y="28">전에는: 서버까지만 잠가요</text>
<text class="chip" x="52" y="58">민지 앱</text>
<circle class="box" cx="52" cy="94" r="24"/><use class="ic" href="#i-user-round" x="37" y="79" width="31" height="31"/>
<text class="chip" x="200" y="54">중계 서버</text>
<circle class="kafka" cx="200" cy="94" r="24"/><use class="ic" href="#i-server" x="185" y="79" width="31" height="31"/>
<text class="chip" x="348" y="58">준호 앱</text>
<circle class="box" cx="348" cy="94" r="24"/><use class="ic" href="#i-user-round" x="333" y="79" width="31" height="31"/>
<path class="line" d="M80,94 L170,94" marker-end="url(#vc9)"/>
<path class="line" d="M228,94 L318,94" marker-end="url(#vc9)"/>
<text class="chip" x="124" y="80">소리</text>
<text class="chip" x="274" y="80">소리</text>
<path class="line" d="M52,126 L52,138 L188,138 L188,126"/>
<path class="line" d="M212,126 L212,138 L348,138 L348,126"/>
<text class="chip" x="120" y="154">앱–서버 잠금</text>
<text class="chip" x="280" y="154">앱–서버 잠금</text>
<text class="alert" x="200" y="176">서버가 내용을 볼 수 있어요</text>
<rect class="line" x="6" y="198" width="388" height="204" rx="12"/>
<text class="label center" x="200" y="220">DAVE: 앱끼리도 잠가요</text>
<text class="chip" x="52" y="250">민지 앱</text>
<circle class="box" cx="52" cy="286" r="24"/><use class="ic" href="#i-user-round" x="37" y="271" width="31" height="31"/>
<text class="chip" x="200" y="246">중계 서버</text>
<circle class="kafka" cx="200" cy="286" r="24"/><use class="ic" href="#i-server" x="185" y="271" width="31" height="31"/>
<text class="chip" x="348" y="250">준호 앱</text>
<circle class="box" cx="348" cy="286" r="24"/><use class="ic" href="#i-user-round" x="333" y="271" width="31" height="31"/>
<path class="line" d="M80,286 L170,286" marker-end="url(#vc9)"/>
<path class="line" d="M228,286 L318,286" marker-end="url(#vc9)"/>
<text class="chip" x="124" y="272">소리</text>
<text class="chip" x="274" y="272">소리</text>
<path class="line" d="M52,318 L52,334 L348,334 L348,318"/>
<text class="chip" x="200" y="350">앱–앱 잠금 (종단 간)</text>
<text class="chip" x="200" y="370">서버는 내용을 못 봐요</text>
<text class="small" x="200" y="390">여는 열쇠는 Discord도 몰라요</text>
</svg>
<ol class="steps">
<li>아래 방식도 서버까지의 잠금은 함께 써요</li>
<li>DAVE는 이 앱끼리 잠그는 방식의 이름이에요</li>
<li>Stage 채널(청중에게 발표하는 방)은 예외예요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/meet-dave-e2ee-for-audio-video">Discord: DAVE 소개 (2024)</a> · <a href="https://discord.com/blog/every-voice-and-video-call-on-discord-is-now-end-to-end-encrypted">모든 통화 암호화 (2026)</a></p>
</section>

<section class="slide">
<h3>서버가 꺼지면 앱은 새 서버로 옮겨요</h3>
<svg class="dg" viewBox="0 0 400 596" role="img" aria-label="중계 서버가 꺼지기 전과 뒤를 비교한 그림. 꺼지기 전에는 민지 앱이 중계 서버 1에 소리를 보내고 담당과도 연결돼 있다. 꺼진 뒤에는 서버 1로 가는 선이 끊기고, 1 앱이 끊김을 알아채고, 2 담당에게 알리고, 3 담당이 새 서버를 안내하고, 4 앱이 새 서버 2에 연결한다. 2018년 글의 순서이며 단계 일부는 줄였다">
<defs><marker id="vc10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="284" rx="12"/>
<text class="label center" x="200" y="28">꺼지기 전</text>
<text class="chip" x="40" y="122">민지 앱</text>
<circle class="box" cx="52" cy="156" r="22"/><use class="ic" href="#i-user-round" x="38" y="142" width="28" height="28"/>
<circle class="kafka" cx="322" cy="72" r="20"/><use class="ic" href="#i-server" x="309" y="59" width="26" height="26"/>
<text class="chip" x="322" y="104">서버 1</text>
<circle class="box" cx="322" cy="156" r="20"/><use class="ic" href="#i-plug" x="309" y="143" width="26" height="26"/>
<text class="chip" x="322" y="188">담당</text>
<circle class="box" cx="322" cy="242" r="20"/><use class="ic" href="#i-server" x="309" y="229" width="26" height="26"/>
<text class="chip" x="322" y="274">서버 2</text>
<path class="line" d="M74,144 L298,78" marker-end="url(#vc10)"/>
<text class="chip" x="180" y="94">소리</text>
<path class="line" d="M78,156 L298,156"/>
<text class="chip" x="190" y="142">열린 연결</text>
<rect class="line" x="6" y="298" width="388" height="284" rx="12"/>
<text class="label center" x="200" y="320">꺼진 뒤</text>
<text class="chip" x="40" y="414">민지 앱</text>
<circle class="box" cx="52" cy="448" r="22"/><use class="ic" href="#i-user-round" x="38" y="434" width="28" height="28"/>
<circle class="bad blink" cx="322" cy="364" r="20"/><use class="ic" href="#i-server" x="309" y="351" width="26" height="26"/>
<text class="chip" x="322" y="396">서버 1 꺼짐</text>
<circle class="box" cx="322" cy="448" r="20"/><use class="ic" href="#i-plug" x="309" y="435" width="26" height="26"/>
<text class="chip" x="322" y="480">담당</text>
<circle class="new" cx="322" cy="534" r="20"/><use class="ic" href="#i-server" x="309" y="521" width="26" height="26"/>
<text class="chip" x="322" y="566">새 서버 2</text>
<path class="line" d="M74,436 L175,406"/>
<text class="alert" x="186" y="403">✕</text>
<path class="line" d="M197,400 L298,370"/>
<text class="chip" x="140" y="364">① 앱이 끊김을 알아요</text>
<path class="line" d="M78,442 L298,442" marker-end="url(#vc10)"/>
<text class="chip" x="226" y="427">② 앱이 담당에 알려요</text>
<path class="line" d="M298,462 L78,462" marker-end="url(#vc10)"/>
<text class="chip" x="190" y="476">③ 담당이 새 서버 안내</text>
<path class="line" d="M56,472 L298,536" marker-end="url(#vc10)"/>
<text class="chip" x="130" y="530">④ 앱이 새로 연결</text>
</svg>
<ol class="steps">
<li>Discord가 새 서버를 고르고 담당이 알려요 (2018)</li>
<li>새 서버에 붙기 전엔 소리가 갈 곳이 없어요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc">Discord: 음성 (2018)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정리: 전체 흐름과 판단</h2>

<section class="slide">
<h3>보이스 채널의 소리는 이 길로 가요</h3>
<svg class="dg" viewBox="0 0 400 390" role="img" aria-label="1 담당이 민지 앱에 중계 서버를 안내한다. 2 민지가 말하면 앱이 소리를 잠근다. 3 앱이 중계 서버에 UDP로 올린다. 4 중계 서버가 속을 열지 않고 준호 앱과 수아 앱에 보낸다. 5 두 앱이 풀어서 튼다. 준비 단계 일부는 줄였다">
<defs><marker id="vc11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="378" rx="12"/>
<circle class="box" cx="48" cy="60" r="22"/><use class="ic" href="#i-plug" x="34" y="46" width="28" height="28"/>
<text class="chip" x="48" y="98">담당</text>
<path class="line" d="M72,60 L170,60" marker-end="url(#vc11)"/>
<text class="chip" x="121" y="42">① 서버 안내</text>
<circle class="box" cx="200" cy="60" r="28"/><use class="ic" href="#i-user-round" x="182" y="42" width="36" height="36"/>
<text class="chip" x="290" y="36">민지 앱</text>
<text class="chip" x="300" y="60">② 앱이 소리를</text>
<text class="chip" x="300" y="78">잠가요</text>
<path class="line" d="M200,90 L200,160" marker-end="url(#vc11)"/>
<text class="chip" x="284" y="126">③ 앱이 UDP로 보내요</text>
<circle class="kafka" cx="200" cy="192" r="28"/><use class="ic" href="#i-server" x="182" y="174" width="36" height="36"/>
<text class="chip" x="100" y="192">중계 서버</text>
<text class="chip" x="310" y="184">④ 서버가 내용을</text>
<text class="chip" x="310" y="202">안 열고 보내요</text>
<path class="line" d="M180,216 L116,286" marker-end="url(#vc11)"/>
<path class="line" d="M220,216 L284,286" marker-end="url(#vc11)"/>
<circle class="box" cx="100" cy="310" r="26"/><use class="ic" href="#i-user-round" x="84" y="294" width="33" height="33"/>
<text class="chip" x="100" y="352">준호 앱</text>
<circle class="box" cx="300" cy="310" r="26"/><use class="ic" href="#i-user-round" x="284" y="294" width="33" height="33"/>
<text class="chip" x="300" y="352">수아 앱</text>
<text class="chip" x="200" y="370">⑤ 두 앱이 풀어서 틀어요</text>
<circle class="packet" r="5"><animateMotion dur="2s" repeatCount="indefinite" path="M200,90 L200,162 M180,216 L116,286"/></circle>
<circle class="packet" r="5"><animateMotion dur="2s" repeatCount="indefinite" path="M200,90 L200,162 M220,216 L284,286"/></circle>
</svg>
<ol class="steps">
<li>준비는 담당과 하고 소리는 중계 서버로 가요</li>
</ol>
<p class="more">참고: <a href="https://docs.discord.com/developers/topics/voice-connections">음성 연결 문서(개발자용)</a> · <a href="https://discord.com/blog/meet-dave-e2ee-for-audio-video">Discord: DAVE 소개 (2024)</a></p>
</section>

<section class="slide">
<h3>직접 연결과 합치기도 맞는 때가 있어요</h3>
<svg class="dg" viewBox="0 0 400 358" role="img" aria-label="세 방식이 맞는 때와 대가. 직접 연결은 둘뿐이라 한 번만 보낼 때 맞지만 상대가 내 IP 주소를 알게 된다. 합치는 중계 서버는 받는 앱이 소리 하나만 풀어야 할 때 맞지만 서버가 압축을 풀고 합쳐 다시 압축한다. Discord의 전달하는 중계 서버는 여럿인데 서버에서 합치지 않을 때 맞지만 받는 앱이 소리를 따로 푼다">
<rect class="line" x="6" y="6" width="388" height="110" rx="12"/>
<text class="label center" x="200" y="28">직접 연결</text>
<circle class="box" cx="42" cy="72" r="20"/><use class="ic" href="#i-user-round" x="29" y="59" width="26" height="26"/>
<text class="chip" x="228" y="62">맞을 때: 둘뿐이라 한 번만 보낼 때</text>
<text class="alert" x="228" y="92">대가: 상대가 내 IP를 알게 돼요</text>
<rect class="line" x="6" y="124" width="388" height="110" rx="12"/>
<text class="label center" x="200" y="146">합치는 중계 서버</text>
<circle class="kafka" cx="42" cy="190" r="20"/><use class="ic" href="#i-server" x="29" y="177" width="26" height="26"/>
<text class="chip" x="228" y="180">맞을 때: 받는 앱이 하나만 풀어야 할 때</text>
<text class="alert" x="228" y="210">대가: 서버가 풀고 합쳐 다시 압축해요</text>
<rect class="line" x="6" y="242" width="388" height="110" rx="12"/>
<text class="label center" x="200" y="264">전달하는 중계 서버: Discord</text>
<circle class="kafka" cx="42" cy="308" r="20"/><use class="ic" href="#i-server" x="29" y="295" width="26" height="26"/>
<text class="chip" x="228" y="298">맞을 때: 여럿인데 서버에서 안 합칠 때</text>
<text class="alert" x="228" y="328">대가: 받는 앱이 소리를 따로 풀어요</text>
</svg>
<ol class="steps">
<li>IP 주소는 인터넷에서 내 위치를 가리키는 번호예요</li>
<li>IP가 알려지면 접속 폭주 공격(DDoS)을 받을 수 있어요</li>
<li>Discord는 서버를 거쳐 IP를 감춰요 (2018)</li>
</ol>
<p class="more">참고: <a href="https://www.rfc-editor.org/rfc/rfc7667.html">RTP 구성 명세 RFC 7667</a> · <a href="https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc">Discord: 음성 (2018)</a></p>
</section>
</div>

</div>
