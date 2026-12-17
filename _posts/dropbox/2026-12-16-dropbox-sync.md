---
layout: post
title: "드롭박스 파일 동기화는 다른 기기에서 바뀐 걸 어떻게 알까? 퍼즐 보관소로 이해하기"
description: "드롭박스(Dropbox) 파일 동기화는 어떻게 동작할까? 롱 폴링(long polling) 알림, 바뀐 목록만 받기, 없는 조각만 내려받기, 두 기기에서 같은 파일을 고치면 생기는 충돌 사본(conflicted copy)을 그림으로 설명합니다."
date: 2026-12-16 08:30:00 +0900
series: dropbox
episode: 3
summary: "Dropbox 앱은 변경 알림을 받으면 순서표에서 어떤 파일이 바뀌었는지 확인하고 없는 조각만 내려받아요. 두 기기가 같은 파일을 따로 고치면 두 파일을 모두 남겨요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 퍼즐 보관소 미니어처는 직접 그림 -->
<linearGradient id="dp-blue" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-gold" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-sea" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-steel" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-sky" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-box" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-new" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-bad" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-kafka" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<linearGradient id="dp-me" x2="0" y2="1"><stop/><stop offset="1"/></linearGradient>
<symbol id="dp-puzzle" viewBox="0 0 24 24"><g transform="translate(0 1.6)"><path class="dp-wood" d="M4 6Q2 6 2 8v3c6-3 6 7 0 4v4q0 2 2 2h5c-3-6 7-6 4 0h4q2 0 2-2v-4c6 3 6-7 0-4V8q0-2-2-2h-4c3-6-7-6-4 0Z"/></g><path class="dp-gold" d="M4 6Q2 6 2 8v3c6-3 6 7 0 4v4q0 2 2 2h5c-3-6 7-6 4 0h4q2 0 2-2v-4c6 3 6-7 0-4V8q0-2-2-2h-4c3-6-7-6-4 0Z"/><path class="dp-shine" d="M3 9V8q0-1 2-1h4v1H5q-1 0-1 1Z"/></symbol>
<symbol id="dp-laptop" viewBox="0 0 24 24"><rect class="dp-deep" x="2" y="3" width="20" height="15" rx="2"/><rect class="dp-sky" x="3.4" y="4.4" width="17.2" height="12" rx="2"/><circle class="dp-gold" cx="16" cy="8" r="2"/><path class="dp-sea" d="M4 16v-3l5-5 6 6 2-2 3 3v1Z"/><rect class="dp-deep" x="0.5" y="19" width="23" height="3" rx="1.5"/><path class="dp-steel" d="M2 17h20l2 3H0Z"/><rect class="dp-paper" x="9" y="18" width="6" height="1" rx="0.5"/></symbol>
<symbol id="dp-monitor" viewBox="0 0 24 24"><rect class="dp-deep" x="10" y="16" width="4" height="5" rx="2"/><rect class="dp-steel" x="5" y="20" width="14" height="2" rx="2"/><rect class="dp-deep" x="2" y="3" width="20" height="15" rx="2"/><rect class="dp-sky" x="3.4" y="4.4" width="17.2" height="12" rx="2"/><circle class="dp-gold" cx="16" cy="8" r="2"/><path class="dp-sea" d="M4 16v-3l5-5 6 6 2-2 3 3v1Z"/></symbol>
<symbol id="dp-clipboard-list" viewBox="0 0 24 24"><rect class="dp-wood" x="3" y="3" width="18" height="20" rx="3"/><rect class="dp-gold" x="3" y="2" width="18" height="19" rx="3"/><rect class="dp-paper" x="5" y="4" width="14" height="16" rx="2"/><rect class="dp-sea" x="8" y="1" width="8" height="5" rx="2"/><circle class="dp-sea" cx="8" cy="9" r="1"/><rect class="dp-blue" x="10" y="8" width="7" height="2" rx="1"/><circle class="dp-sea" cx="8" cy="13" r="1"/><rect class="dp-blue" x="10" y="12" width="7" height="2" rx="1"/><circle class="dp-sea" cx="8" cy="17" r="1"/><rect class="dp-blue" x="10" y="16" width="7" height="2" rx="1"/></symbol>
<symbol id="dp-server" viewBox="0 0 24 24"><rect class="dp-deep" x="2" y="4" width="20" height="18" rx="3"/><rect class="dp-blue" x="2" y="2" width="20" height="8" rx="2"/><rect class="dp-deep" x="5" y="5" width="8" height="2" rx="2"/><circle class="dp-mint" cx="18" cy="6" r="1.5"/><rect class="dp-blue" x="2" y="12" width="20" height="8" rx="2"/><rect class="dp-deep" x="5" y="15" width="8" height="2" rx="2"/><circle class="dp-mint" cx="18" cy="16" r="1.5"/></symbol>
<symbol id="dp-warehouse" viewBox="0 0 24 24"><rect class="dp-wood" x="2" y="9" width="20" height="14" rx="2"/><rect class="dp-gold" x="2" y="7" width="20" height="14" rx="2"/><rect class="dp-deep" x="5" y="10" width="14" height="12" rx="1"/><rect class="dp-blue" x="6" y="15" width="6" height="7" rx="1"/><rect class="dp-mint" x="13" y="15" width="5" height="7" rx="1"/><rect class="dp-gold" x="9" y="11" width="6" height="4" rx="1"/><path class="dp-sea" d="M0 8 12 1l12 7v3L12 5 0 11Z"/><path class="dp-mint" d="M0 8 12 1l12 7v1L12 3 0 9Z"/></symbol>
<symbol id="dp-user-round" viewBox="0 0 24 24"><rect class="dp-blue" x="3" y="14" width="18" height="9" rx="4"/><circle class="dp-deep" cx="12" cy="9" r="9"/><circle class="dp-skin" cx="12" cy="10" r="7"/><path class="dp-deep" d="M5 10Q5 1 12 2t7 7l-4-4Q12 9 5 10Z"/><circle class="dp-deep" cx="9" cy="11" r="0.9"/><circle class="dp-deep" cx="15" cy="11" r="0.9"/><path class="dp-wood" d="M10 14h4q-2 3-4 0"/></symbol>
<symbol id="dp-tag" viewBox="0 0 24 24"><path class="dp-wood" d="M2 4h11l10 10-9 9L2 12Z"/><path class="dp-gold" d="M2 2h11l10 10-9 9L2 10Z"/><circle class="dp-deep" cx="7" cy="7" r="2"/><path class="dp-paper" d="M10 13l5-5 2 2-5 5Z"/></symbol>
<symbol id="dp-bell" viewBox="0 0 24 24"><circle class="dp-wood" cx="12" cy="20" r="3"/><circle class="dp-sea" cx="12" cy="4" r="3"/><path class="dp-gold" d="M2 19q3-4 3-8a7 7 0 0 1 14 0q0 4 3 8Z"/><rect class="dp-wood" x="2" y="18" width="20" height="2" rx="2"/></symbol>
<symbol id="dp-clock" viewBox="0 0 24 24"><circle class="dp-deep" cx="12" cy="13" r="11"/><circle class="dp-gold" cx="12" cy="11.5" r="11"/><circle class="dp-paper" cx="12" cy="11.5" r="8.5"/><path class="dp-deep" d="M11 5h2v6h5v2h-7Z"/></symbol>
<symbol id="dp-door-closed" viewBox="0 0 24 24"><rect class="dp-wood" x="3" y="1" width="18" height="22" rx="2"/><rect class="dp-gold" x="5" y="3" width="14" height="20" rx="2"/><rect class="dp-wood" x="7" y="5" width="10" height="8" rx="2"/><circle class="dp-deep" cx="16" cy="16" r="1.5"/></symbol>
<symbol id="dp-check" viewBox="0 0 24 24"><circle class="dp-deep" cx="12" cy="13" r="11"/><circle class="dp-sea" cx="12" cy="11" r="11"/><path class="dp-paper" d="M4 11l2-2 4 4 8-8 2 2-10 11Z"/></symbol>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">할 일: 다른 컴퓨터도 같은 파일이어야 해요</h2>

<section class="slide">
<h3>노트북에서 고친 파일은 집 컴퓨터에도 와야 해요</h3>
<svg class="dg" viewBox="0 0 400 236" role="img" aria-label="노트북에서 제주.mov의 2번 조각을 고쳐 올렸고 Dropbox의 순서표 장부에는 104번 줄이 생겼다. 노트북의 조각 이름표는 7f3a, e5a2, 04bd다. 집 컴퓨터는 아직 103번 줄 때의 7f3a, c91e, 04bd를 가지고 있다. 번호와 이름표는 설명용 예시다">
<defs><marker id="ds1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="224" rx="12"/>
<rect class="box" x="42" y="30" width="56" height="56" rx="14"/><use class="dp-toy" href="#dp-laptop" x="47" y="35" width="46" height="46"/>
<rect class="box" x="172" y="30" width="56" height="56" rx="14"/><use class="dp-toy" href="#dp-clipboard-list" x="177" y="35" width="46" height="46"/>
<rect class="box" x="302" y="30" width="56" height="56" rx="14"/><use class="dp-toy" href="#dp-monitor" x="307" y="35" width="46" height="46"/>
<text class="big" x="70" y="106">노트북</text>
<text class="big" x="200" y="106">Dropbox</text>
<text class="big" x="330" y="106">집 컴퓨터</text>
<path class="line" d="M102,58 L166,58" marker-end="url(#ds1)"/>
<text class="chip" x="134" y="42">올렸어요</text>
<path class="line dash" d="M234,58 L298,58"/>
<text class="chip" x="266" y="42">아직</text>
<rect class="box" x="14" y="130" width="36" height="26" rx="5"/><text class="chip" x="32" y="143">7f3a</text><rect class="new" x="52" y="130" width="36" height="26" rx="5"/><text class="chip" x="70" y="143">e5a2</text><rect class="box" x="90" y="130" width="36" height="26" rx="5"/><text class="chip" x="108" y="143">04bd</text>
<rect class="new" x="152" y="130" width="96" height="26" rx="5"/>
<text class="chip" x="200" y="143">104번 줄</text>
<rect class="box" x="274" y="130" width="36" height="26" rx="5"/><text class="chip" x="292" y="143">7f3a</text><rect class="bad" x="312" y="130" width="36" height="26" rx="5"/><text class="chip" x="330" y="143">c91e</text><rect class="box" x="350" y="130" width="36" height="26" rx="5"/><text class="chip" x="368" y="143">04bd</text>
<text class="small" x="70" y="178">수정 후</text>
<text class="small" x="200" y="178">장부에 적힘</text>
<text class="alert" x="330" y="178">수정 전</text>
<text class="small" x="200" y="210">제주.mov의 1·2·3번 조각 (예시)</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M102,58 L166,58"/></circle>
</svg>
<ol class="steps">
<li>두 곳의 파일을 똑같게 맞추면 동기화예요</li>
<li>노트북에서 제주.mov 2번 조각을 고쳤어요</li>
<li>집 컴퓨터엔 103번 줄에 적힌 파일이 있어요</li>
</ol>
<p class="more">제주.mov는 <a href="{{ '/2026/12/16/dropbox-metadata/' | relative_url }}">2편</a>에서 여행.mov의 이름을 바꾼 파일이에요 · 칸의 글자는 조각 이름표(해시)예요 · <a href="https://help.dropbox.com/sync/access-files-offline">폰 앱은 기본으로 파일을 저장해 두지 않아요</a> 그래서 컴퓨터를 예로 들었어요</p>
</section>

<section class="slide">
<h3>언제 바뀔지 모르고 인터넷도 끊겨요</h3>
<svg class="dg" viewBox="0 0 400 306" role="img" aria-label="어려운 점 세 가지. 첫째, 파일이 아침, 낮, 밤 언제 바뀔지 모른다. 둘째, 제주.mov의 조각 세 개 중 2번 e5a2 하나만 달라서 12MB 중 4MB만 다르다. 셋째, 노트북과 Dropbox 사이의 인터넷이 끊길 수 있다. 시각과 크기는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="90" rx="12"/>
<rect class="box" x="22" y="27" width="48" height="48" rx="12"/><use class="dp-toy" href="#dp-clock" x="26.5" y="31.5" width="39" height="39"/>
<text class="chip" x="140" y="38">아침?</text>
<text class="chip" x="230" y="38">낮?</text>
<text class="chip" x="320" y="38">밤?</text>
<text class="small" x="230" y="72">언제 고칠지 몰라요</text>
<path class="rule" d="M12,102 L388,102"/>
<rect class="line" x="6" y="108" width="388" height="90" rx="12"/>
<rect class="box" x="22" y="129" width="48" height="48" rx="12"/><use class="dp-toy" href="#dp-puzzle" x="26.5" y="133.5" width="39" height="39"/>
<rect class="box" x="174" y="126" width="36" height="26" rx="5"/><text class="chip" x="192" y="139">7f3a</text><rect class="new" x="212" y="126" width="36" height="26" rx="5"/><text class="chip" x="230" y="139">e5a2</text><rect class="box" x="250" y="126" width="36" height="26" rx="5"/><text class="chip" x="268" y="139">04bd</text>
<text class="small" x="230" y="178">12MB 중 4MB만 달라요</text>
<path class="rule" d="M12,204 L388,204"/>
<rect class="line" x="6" y="210" width="388" height="90" rx="12"/>
<rect class="box" x="22" y="225" width="48" height="48" rx="12"/><use class="dp-toy" href="#dp-laptop" x="26.5" y="229.5" width="39" height="39"/>
<path class="line" d="M76,249 L188,249"/>
<circle class="bad" cx="210" cy="249" r="18"/><use class="ic" href="#i-x" x="198" y="237" width="24" height="24"/>
<path class="line" d="M232,249 L318,249"/>
<rect class="box" x="326" y="225" width="48" height="48" rx="12"/><use class="dp-toy" href="#dp-clipboard-list" x="330.5" y="229.5" width="39" height="39"/>
<text class="chip" x="46" y="286">노트북</text>
<text class="small" x="210" y="286">인터넷이 끊겨요</text>
<text class="chip" x="350" y="286">Dropbox</text>
</svg>
<ol class="steps">
<li>집 컴퓨터는 고쳤다는 소식을 받아야 해요</li>
<li>달라진 조각만 받으면 덜 오가요</li>
<li>끊긴 사이엔 두 곳이 따로 바뀔 수 있어요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">알림: 기다리다가 새 줄만 받아요</h2>

<section class="slide">
<h3>집 컴퓨터는 한 번 묻고 답을 기다려요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="위아래 비교 그림. 두 경우 모두 노트북은 같은 때에 파일을 고친다. 위의 계속 묻기는 단순한 가정으로, 집 컴퓨터가 서버에 바뀌었어? 하고 세 번 묻는다. 고치기 전 두 번은 아니라는 답을 듣고 고친 뒤 세 번째에야 응이라는 답을 듣는다. 아래의 한 번 묻고 기다리기 (롱 폴링)는 집 컴퓨터가 알림 서버에 바뀌었냐고 한 번 묻고 기다리다가, 노트북이 고친 파일을 올리면 서버가 연결을 닫아 변경을 알린다. 횟수는 설명용 예시다">
<defs><marker id="ds3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="154" rx="12"/>
<use class="dp-toy" href="#dp-monitor" x="18" y="12" width="24" height="24"/><text class="label center" x="200" y="24">계속 묻기 (단순한 가정)</text>
<text class="chip" x="44" y="64">집 컴퓨터</text>
<text class="chip" x="44" y="104">서버</text>
<path class="line dash" d="M82,64 L384,64"/>
<path class="line dash" d="M82,104 L384,104"/>
<path class="line" d="M125,66 L125,102" marker-end="url(#ds3)"/><text class="chip" x="125" y="48">바뀌었어?</text><path class="line" d="M210,66 L210,102" marker-end="url(#ds3)"/><text class="chip" x="210" y="48">바뀌었어?</text><path class="line" d="M350,66 L350,102" marker-end="url(#ds3)"/><text class="chip" x="350" y="48">바뀌었어?</text>
<path class="line" d="M143,102 L143,66" marker-end="url(#ds3)"/>
<path class="line" d="M228,102 L228,66" marker-end="url(#ds3)"/>
<path class="line" d="M368,102 L368,66" marker-end="url(#ds3)"/>
<text class="alert" x="143" y="120">아니</text>
<text class="alert" x="228" y="120">아니</text>
<text class="chip" x="368" y="120">응</text>
<path class="mark" d="M280,120 l-7,11 h14 z"/>
<text class="chip" x="280" y="144">노트북이 올림</text>
<path class="rule" d="M12,166 L388,166"/>
<rect class="line" x="6" y="172" width="388" height="152" rx="12"/>
<use class="dp-toy" href="#dp-monitor" x="18" y="178" width="24" height="24"/><text class="label center" x="200" y="190">한 번 묻고 기다리기 (롱 폴링)</text>
<text class="chip" x="44" y="230">집 컴퓨터</text>
<text class="chip" x="44" y="270">알림 서버</text>
<path class="line dash" d="M82,230 L384,230"/>
<path class="line dash" d="M82,270 L384,270"/>
<path class="line" d="M125,232 L125,268" marker-end="url(#ds3)"/>
<text class="chip" x="125" y="214">바뀌었어?</text>
<rect class="new" x="140" y="258" width="158" height="24" rx="6"/>
<text class="chip" x="219" y="270">서버가 답을 미뤄요</text>
<path class="line" d="M330,268 L330,232" marker-end="url(#ds3)"/>
<text class="chip" x="330" y="214">바뀌었어요</text>
<path class="mark" d="M280,286 l-7,11 h14 z"/>
<text class="chip" x="280" y="310">노트북이 올림</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M330,268 L330,232"/></circle>
</svg>
<ol class="steps">
<li>집 컴퓨터가 “바뀐 파일이 있나요?” 하고 물어요</li>
<li>변경이 없으면 알림 서버가 답을 미뤄요</li>
<li>기다리는 동안 파일이 바뀌면 그때 답해요</li>
</ol>
<p class="more">참고: <a href="https://www.dropbox.com/business/trust/security/architecture">Dropbox 알림 서비스와 롱 폴링(long polling)</a> · <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Streaming File Synchronization (2014)</a> · <a href="https://assets.dropbox.com/www/en-us/business/solutions/solutions/dfb_security_whitepaper.pdf">Dropbox 보안 백서</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>알림을 받은 앱은 변경 내역을 따로 물어요</h3>
<svg class="dg" viewBox="0 0 400 400" role="img" aria-label="순서 그림. 1 집 컴퓨터가 알림 서버에 바뀐 파일이 있는지 묻고 기다린다. 2 노트북이 순서표 담당에게 104번 줄을 적는다. 3 바뀐 사실이 알림 서버에 전해진다. 이 구간은 공개 자료가 없어 점선으로 그린 가정이다. 4 알림 서버이 집 컴퓨터와의 연결을 닫는다. 5 집 컴퓨터가 순서표 담당에게 103번 다음 줄을 요청한다. 6 순서표 담당이 104번 줄을 준다. 7 집 컴퓨터가 알림 서버에 다시 묻는다">
<defs><marker id="ds4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="388" rx="12"/>
<rect class="box" x="28" y="12" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-laptop" x="32" y="16" width="36" height="36"/>
<rect class="box" x="138" y="12" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-clipboard-list" x="142" y="16" width="36" height="36"/>
<circle class="kafka" cx="260" cy="34" r="22"/><use class="dp-toy" href="#dp-bell" x="242" y="16" width="36" height="36"/>
<rect class="box" x="328" y="12" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-monitor" x="332" y="16" width="36" height="36"/>
<text class="chip" x="50" y="72">노트북</text>
<text class="chip" x="160" y="72">순서표 담당</text>
<text class="chip" x="260" y="72">알림 서버</text>
<text class="chip" x="350" y="72">집 컴퓨터</text>
<path class="line dash" d="M50,86 L50,388"/><path class="line dash" d="M160,86 L160,388"/><path class="line dash" d="M260,86 L260,388"/><path class="line dash" d="M350,86 L350,388"/>
<path class="line" d="M350,112 L266,112" marker-end="url(#ds4)"/>
<text class="chip" x="305" y="99">① 바뀌었어?</text>
<path class="line" d="M50,156 L154,156" marker-end="url(#ds4)"/>
<text class="chip" x="105" y="143">② 104번 줄</text>
<path class="line dash" d="M160,200 L254,200" marker-end="url(#ds4)"/>
<text class="chip" x="210" y="187">③ 바뀌었어요</text>
<path class="line" d="M260,244 L344,244" marker-end="url(#ds4)"/>
<text class="chip" x="305" y="231">④ 변경 알림</text>
<path class="line" d="M350,288 L166,288" marker-end="url(#ds4)"/>
<text class="chip" x="210" y="275">⑤ 103번 다음?</text>
<path class="line" d="M160,332 L344,332" marker-end="url(#ds4)"/>
<text class="chip" x="210" y="319">⑥ 104번 줄</text>
<path class="line" d="M350,376 L266,376" marker-end="url(#ds4)"/>
<text class="chip" x="305" y="363">⑦ 다시 묻기</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M260,244 L344,244"/></circle>
</svg>
<ol class="steps">
<li>알림 서버는 연결을 닫아 변경을 알려요</li>
<li>연결이 끊긴 이유가 인터넷 문제일 수도 있어요</li>
<li>앱은 순서표 담당에게 새 줄이 있는지 물어요</li>
</ol>
<p class="more">점선 ③이 전해지는 방법은 공개 자료에 없어 이렇게 할 수 있다고 그렸어요 · 참고: <a href="https://assets.dropbox.com/www/en-us/business/solutions/solutions/dfb_security_whitepaper.pdf">Dropbox 보안 백서</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 인터넷이 끊겨도 연결이 닫히지 않나요?</summary>
<p>A. 맞아요. 연결이 끊겼다는 사실만으로는 파일이 바뀌었는지 알 수 없어요. 인터넷이 돌아오면 앱은 마지막으로 받은 103번 줄 다음에 새 줄이 있는지 확인할 수 있어요.</p>
</details>
<details class="author-question">
<summary>초보 독자 Q. 순서표 담당이 바로 알려 주면 안 돼요?</summary>
<p>A. 백서는 알림 서비스를 따로 둔다고만 하고 까닭은 적지 않았어요. 오래 열린 연결을 붙잡는 일과 장부를 읽고 쓰는 일은 성격이 달라 나눠 맡길 수 있어요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>앱은 마지막으로 받은 줄 번호를 기억해요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="2편에서 본 순서표 장부. 101번 줄 여행.mov는 7f3a, c91e, 04bd다. 102번 줄은 여행.mov를 지웠다는 줄이다. 103번 줄 제주.mov는 7f3a, c91e, 04bd다. 집 컴퓨터가 마지막으로 받은 줄은 103번이다. 그 아래 새 104번 줄 제주.mov는 7f3a, e5a2, 04bd다. 번호와 이름표는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="278" rx="12"/>
<rect class="box" x="110" y="16" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-clipboard-list" x="113" y="19" width="30" height="30"/>
<text class="chip" x="212" y="34">순서표 장부</text>
<text class="small" x="48" y="68">줄 번호</text>
<text class="small" x="130" y="68">파일</text>
<text class="small" x="294" y="68">조각 이름표</text>
<rect class="box" x="16" y="80" width="368" height="36" rx="6"/><text class="chip" x="48" y="98">101</text><text class="chip" x="130" y="98">여행.mov</text><rect class="box" x="238" y="85" width="36" height="26" rx="5"/><text class="chip" x="256" y="98">7f3a</text><rect class="box" x="276" y="85" width="36" height="26" rx="5"/><text class="chip" x="294" y="98">c91e</text><rect class="box" x="314" y="85" width="36" height="26" rx="5"/><text class="chip" x="332" y="98">04bd</text>
<rect class="box" x="16" y="120" width="368" height="36" rx="6"/><text class="chip" x="48" y="138">102</text><text class="chip" x="130" y="138">여행.mov</text><text class="alert" x="294" y="138">지웠어요</text>
<rect class="box" x="16" y="160" width="368" height="36" rx="6"/><text class="chip" x="48" y="178">103</text><text class="chip" x="130" y="178">제주.mov</text><rect class="box" x="238" y="165" width="36" height="26" rx="5"/><text class="chip" x="256" y="178">7f3a</text><rect class="box" x="276" y="165" width="36" height="26" rx="5"/><text class="chip" x="294" y="178">c91e</text><rect class="box" x="314" y="165" width="36" height="26" rx="5"/><text class="chip" x="332" y="178">04bd</text>
<path class="line dash" d="M16,214 L104,214"/>
<text class="chip" x="200" y="214">집 컴퓨터는 103번까지</text>
<path class="line dash" d="M296,214 L384,214"/>
<rect class="new" x="16" y="232" width="368" height="36" rx="6"/><text class="chip" x="48" y="250">104</text><text class="chip" x="130" y="250">제주.mov</text><rect class="box" x="238" y="237" width="36" height="26" rx="5"/><text class="chip" x="256" y="250">7f3a</text><rect class="new" x="276" y="237" width="36" height="26" rx="5"/><text class="chip" x="294" y="250">e5a2</text><rect class="box" x="314" y="237" width="36" height="26" rx="5"/><text class="chip" x="332" y="250">04bd</text>
</svg>
<ol class="steps">
<li>앱은 103번까지 받았다고 표시해요 (예시)</li>
<li>이 표시를 커서(cursor)라고 해요</li>
<li>앱을 다시 켜도 104번 줄부터 이어 받아요</li>
</ol>
<p class="more">실제 이름은 Server File Journal이고 번호는 폴더 묶음(네임스페이스)마다 따로 세요 · 2014년 글의 방식이고 2020년에 동기화 앱을 새로 만들어 지금은 세부가 다를 수 있어요 · 장부는 <a href="{{ '/2026/12/16/dropbox-metadata/' | relative_url }}">2편</a> · 참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Streaming File Synchronization (2014)</a> · <a href="https://dropbox.tech/infrastructure/rewriting-the-heart-of-our-sync-engine">Rewriting the heart of our sync engine (2020)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">조각: 없는 것만 받아요</h2>

<section class="slide">
<h3>앱은 이름표를 견줘 없는 조각을 골라요</h3>
<svg class="dg" viewBox="0 0 400 238" role="img" aria-label="위 줄은 104번 순서표 줄의 조각 이름표 7f3a, e5a2, 04bd이고 아래 줄은 집 컴퓨터에 이미 있는 조각의 이름표 7f3a, c91e, 04bd다. 1번과 3번은 같아서 다시 받지 않고, 2번의 e5a2는 집 컴퓨터에 없어서 받아야 한다">
<rect class="line" x="6" y="6" width="388" height="226" rx="12"/>
<text class="small" x="154" y="24">1번</text>
<text class="small" x="234" y="24">2번</text>
<text class="small" x="314" y="24">3번</text>
<rect class="box" x="36" y="36" width="40" height="40" rx="10"/><use class="dp-toy" href="#dp-clipboard-list" x="39.5" y="39.5" width="33" height="33"/>
<text class="chip" x="56" y="92">104번 줄</text>
<rect class="box" x="36" y="157" width="40" height="40" rx="10"/><use class="dp-toy" href="#dp-monitor" x="39.5" y="160.5" width="33" height="33"/>
<text class="chip" x="56" y="213">집 컴퓨터</text>
<rect class="box" x="126" y="41" width="56" height="30" rx="5"/><text class="chip" x="154" y="56">7f3a</text><rect class="kafka" x="206" y="41" width="56" height="30" rx="5"/><text class="chip" x="234" y="56">e5a2</text><rect class="box" x="286" y="41" width="56" height="30" rx="5"/><text class="chip" x="314" y="56">04bd</text>
<circle class="new" cx="154" cy="108" r="16"/><use class="dp-toy" href="#dp-check" x="141" y="95" width="26" height="26"/>
<text class="small" x="154" y="140">있어요</text>
<circle class="bad blink" cx="234" cy="108" r="16"/><use class="ic" href="#i-x" x="224" y="98" width="20" height="20"/>
<text class="alert" x="234" y="140">없어요</text>
<circle class="new" cx="314" cy="108" r="16"/><use class="dp-toy" href="#dp-check" x="301" y="95" width="26" height="26"/>
<text class="small" x="314" y="140">있어요</text>
<rect class="box" x="126" y="162" width="56" height="30" rx="5"/><text class="chip" x="154" y="177">7f3a</text><rect class="box" x="206" y="162" width="56" height="30" rx="5"/><text class="chip" x="234" y="177">c91e</text><rect class="box" x="286" y="162" width="56" height="30" rx="5"/><text class="chip" x="314" y="177">04bd</text>
<text class="small" x="234" y="213">컴퓨터에 있는 조각</text>
</svg>
<ol class="steps">
<li>이름표(해시)는 내용이 같으면 같아요</li>
<li>집 컴퓨터는 e5a2 조각만 받으면 돼요</li>
</ol>
<p class="more">다른 파일이나 지운 파일 보관 칸에 같은 조각이 남아 있으면 그걸 다시 써요 · 이름표는 <a href="{{ '/2026/12/16/dropbox-blocks/' | relative_url }}">1편</a> · 참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Streaming File Synchronization (2014)</a></p>
</section>

<section class="slide">
<h3>받은 조각을 순서표대로 맞추면 끝이에요</h3>
<svg class="dg" viewBox="0 0 400 390" role="img" aria-label="순서 그림. 1 집 컴퓨터가 접수 서버에 e5a2 조각을 달라고 한다. 2 접수 서버가 받을 권한이 있는지 확인한다. 3 접수 서버가 조각 보관소에 e5a2 조각을 달라고 한다. 4 조각 보관소가 접수 서버에 조각을 준다. 5 접수 서버가 집 컴퓨터에 조각을 준다. 6 집 컴퓨터가 7f3a, e5a2, 04bd 순서로 조각을 맞춘다">
<defs><marker id="ds8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="378" rx="12"/>
<rect class="box" x="38" y="12" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-monitor" x="42" y="16" width="36" height="36"/>
<rect class="box" x="178" y="12" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-server" x="182" y="16" width="36" height="36"/>
<circle class="kafka" cx="340" cy="34" r="22"/><use class="dp-toy" href="#dp-warehouse" x="322" y="16" width="36" height="36"/>
<text class="chip" x="60" y="72">집 컴퓨터</text>
<text class="chip" x="200" y="72">접수 서버</text>
<text class="chip" x="340" y="72">조각 보관소</text>
<path class="line dash" d="M60,86 L60,322"/><path class="line dash" d="M200,86 L200,322"/><path class="line dash" d="M340,86 L340,322"/>
<path class="line" d="M60,120 L194,120" marker-end="url(#ds8)"/>
<text class="chip" x="130" y="106">① e5a2 주세요</text>
<rect class="box" x="146" y="134" width="108" height="28" rx="6"/>
<text class="chip" x="200" y="148">② 권한 확인</text>
<path class="line" d="M200,194 L334,194" marker-end="url(#ds8)"/>
<text class="chip" x="270" y="180">③ e5a2 주세요</text>
<path class="line" d="M340,238 L206,238" marker-end="url(#ds8)"/>
<text class="chip" x="270" y="224">④ e5a2 조각</text>
<path class="line" d="M200,282 L66,282" marker-end="url(#ds8)"/>
<text class="chip" x="130" y="268">⑤ e5a2 조각</text>
<rect class="box" x="28" y="336" width="36" height="28" rx="5"/><text class="chip" x="46" y="350">7f3a</text><rect class="new" x="66" y="336" width="36" height="28" rx="5"/><text class="chip" x="84" y="350">e5a2</text><rect class="box" x="104" y="336" width="36" height="28" rx="5"/><text class="chip" x="122" y="350">04bd</text>
<text class="chip" x="270" y="350">⑥ 순서대로 맞춰요</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M200,282 L66,282"/></circle>
</svg>
<ol class="steps">
<li>조각은 파일 이름 말고 이름표로 달라고 해요</li>
<li>접수 서버는 받아도 되는 사람인지 봐요</li>
<li>두 컴퓨터의 제주.mov가 같아져요</li>
</ol>
<p class="more">접수 서버의 실제 이름은 Block Server이고 받아도 되는지를 권한이라 해요 · 조각 보관소는 Magic Pocket이에요 · 참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Streaming File Synchronization (2014)</a> · <a href="https://assets.dropbox.com/www/en-us/business/solutions/solutions/dfb_security_whitepaper.pdf">Dropbox 보안 백서</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">충돌: 둘 다 고친 걸 알아채요</h2>

<section class="slide">
<h3>노트북이 끊긴 사이 두 컴퓨터가 따로 고쳤어요</h3>
<svg class="dg" viewBox="0 0 400 334" role="img" aria-label="두 컴퓨터는 104번 줄의 7f3a, e5a2, 04bd에서 시작한다. 집 컴퓨터는 1번을 고쳐 3d70, e5a2, 04bd가 되었고 순서표 장부에 105번 줄로 올라갔다. 인터넷이 끊긴 노트북은 3번을 고쳐 7f3a, e5a2, 9a62가 되었지만 올리지 못한다. 번호와 이름표는 설명용 예시다">
<defs><marker id="ds9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="322" rx="12"/>
<text class="small" x="200" y="24">둘 다 104번 줄에서 시작</text>
<text class="small" x="162" y="46">1번</text><text class="small" x="200" y="46">2번</text><text class="small" x="238" y="46">3번</text>
<rect class="box" x="144" y="56" width="36" height="26" rx="5"/><text class="chip" x="162" y="69">7f3a</text><rect class="box" x="182" y="56" width="36" height="26" rx="5"/><text class="chip" x="200" y="69">e5a2</text><rect class="box" x="220" y="56" width="36" height="26" rx="5"/><text class="chip" x="238" y="69">04bd</text>
<path class="rule" d="M200,90 L200,222"/>
<rect class="box" x="78" y="90" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-monitor" x="82" y="94" width="36" height="36"/>
<text class="big" x="100" y="148">집 컴퓨터</text>
<rect class="box" x="278" y="90" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-laptop" x="282" y="94" width="36" height="36"/>
<text class="big" x="300" y="148">노트북</text>
<rect class="new" x="44" y="164" width="36" height="26" rx="5"/><text class="chip" x="62" y="177">3d70</text><rect class="box" x="82" y="164" width="36" height="26" rx="5"/><text class="chip" x="100" y="177">e5a2</text><rect class="box" x="120" y="164" width="36" height="26" rx="5"/><text class="chip" x="138" y="177">04bd</text>
<rect class="box" x="244" y="164" width="36" height="26" rx="5"/><text class="chip" x="262" y="177">7f3a</text><rect class="box" x="282" y="164" width="36" height="26" rx="5"/><text class="chip" x="300" y="177">e5a2</text><rect class="new" x="320" y="164" width="36" height="26" rx="5"/><text class="chip" x="338" y="177">9a62</text>
<text class="small" x="100" y="208">1번을 먼저 고침</text>
<text class="small" x="300" y="208">3번을 나중에 고침</text>
<path class="line" d="M100,222 L174,270" marker-end="url(#ds9)"/>
<text class="chip" x="78" y="258">105번 줄 적어요</text>
<path class="line dash" d="M300,222 L254,248"/>
<circle class="bad" cx="244" cy="254" r="14"/><use class="ic" href="#i-x" x="235" y="245" width="18" height="18"/>
<text class="alert" x="322" y="256">끊겼어요</text>
<rect class="box" x="178" y="258" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-clipboard-list" x="182" y="262" width="36" height="36"/>
<text class="chip" x="200" y="316">순서표 담당</text>
</svg>
<ol class="steps">
<li>집 컴퓨터는 새 순서표를 105번 줄에 올려요</li>
<li>인터넷이 끊긴 노트북은 파일을 못 올려요</li>
<li>노트북은 105번 줄도 아직 못 받아요</li>
</ol>
<p class="more">새 조각 3d70을 먼저 보관소에 넣는 과정은 <a href="{{ '/2026/12/16/dropbox-metadata/' | relative_url }}">2편</a>에서 볼 수 있어요</p>
</section>

<section class="slide">
<h3>앱은 마지막 동기화 기록을 남겨요</h3>
<svg class="dg" viewBox="0 0 400 268" role="img" aria-label="끊기기 전 노트북의 제주.mov 조각 7f3a, e5a2, 04bd와 순서표 장부 104번 줄의 조각 7f3a, e5a2, 04bd가 똑같다. 노트북의 Dropbox 앱은 104번 줄의 조각 이름표를 마지막 동기화 기록으로 남긴다. 번호와 이름표는 설명용 예시다">
<defs><marker id="ds10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="256" rx="12"/>
<rect class="box" x="58" y="14" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-laptop" x="62" y="18" width="36" height="36"/>
<rect class="box" x="298" y="14" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-clipboard-list" x="302" y="18" width="36" height="36"/>
<text class="chip" x="80" y="74">노트북 파일</text>
<text class="chip" x="320" y="74">장부 104번 줄</text>
<rect class="box" x="24" y="90" width="36" height="26" rx="5"/><text class="chip" x="42" y="103">7f3a</text><rect class="box" x="62" y="90" width="36" height="26" rx="5"/><text class="chip" x="80" y="103">e5a2</text><rect class="box" x="100" y="90" width="36" height="26" rx="5"/><text class="chip" x="118" y="103">04bd</text>
<text class="big" x="200" y="103">=</text>
<rect class="box" x="264" y="90" width="36" height="26" rx="5"/><text class="chip" x="282" y="103">7f3a</text><rect class="box" x="302" y="90" width="36" height="26" rx="5"/><text class="chip" x="320" y="103">e5a2</text><rect class="box" x="340" y="90" width="36" height="26" rx="5"/><text class="chip" x="358" y="103">04bd</text>
<path class="line" d="M80,122 L140,172" marker-end="url(#ds10)"/>
<path class="line" d="M320,122 L260,172" marker-end="url(#ds10)"/>
<text class="chip" x="200" y="140">동기화 완료</text>
<rect class="new" x="100" y="174" width="200" height="78" rx="10"/>
<text class="chip" x="200" y="194">마지막 동기화 기록</text>
<rect class="box" x="144" y="212" width="36" height="26" rx="5"/><text class="chip" x="162" y="225">7f3a</text><rect class="box" x="182" y="212" width="36" height="26" rx="5"/><text class="chip" x="200" y="225">e5a2</text><rect class="box" x="220" y="212" width="36" height="26" rx="5"/><text class="chip" x="238" y="225">04bd</text>
</svg>
<ol class="steps">
<li>두 컴퓨터는 104번 줄까지 동기화를 마쳤어요</li>
<li>노트북 앱은 그때의 조각 이름표를 기록해요</li>
<li>이 기록이 어느 쪽이 바뀌었는지 가리는 기준이에요</li>
</ol>
<p class="more">2020년에 새로 만든 동기화 앱은 이 기록을 Synced Tree라 불러요 · 2014년의 줄 번호와 시기가 다른 자료를 이어 그렸어요 · 참고: <a href="https://dropbox.tech/infrastructure/-testing-our-new-sync-engine">Testing sync at Dropbox (2020)</a></p>
</section>

<section class="slide">
<h3>한쪽만 고쳤다면 다른 쪽에 복사해요</h3>
<svg class="dg" viewBox="0 0 400 264" role="img" aria-label="위아래 비교 그림. 위는 Dropbox 장부만 바뀌고 노트북은 그대로라서 화살표가 장부에서 노트북으로 가고 노트북이 받는다. 아래는 노트북만 바뀌고 장부는 그대로라서 화살표가 노트북에서 장부로 가고 노트북이 올린다">
<defs><marker id="ds11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="122" rx="12"/>
<text class="label center" x="200" y="24">집 컴퓨터만 고쳤다면</text>
<circle class="new" cx="80" cy="64" r="24"/><use class="dp-toy" href="#dp-clipboard-list" x="60.5" y="44.5" width="39" height="39"/>
<rect class="box" x="296" y="40" width="48" height="48" rx="12"/><use class="dp-toy" href="#dp-laptop" x="300.5" y="44.5" width="39" height="39"/>
<path class="line" d="M110,64 L290,64" marker-end="url(#ds11)"/>
<text class="chip" x="200" y="48">노트북이 받아요</text>
<text class="small" x="80" y="108">Dropbox: 바뀜</text>
<text class="small" x="320" y="108">노트북: 그대로</text>
<path class="rule" d="M12,134 L388,134"/>
<rect class="line" x="6" y="140" width="388" height="118" rx="12"/>
<text class="label center" x="200" y="158">노트북만 고쳤다면</text>
<rect class="box" x="56" y="172" width="48" height="48" rx="12"/><use class="dp-toy" href="#dp-clipboard-list" x="60.5" y="176.5" width="39" height="39"/>
<circle class="new" cx="320" cy="196" r="24"/><use class="dp-toy" href="#dp-laptop" x="300.5" y="176.5" width="39" height="39"/>
<path class="line" d="M290,196 L110,196" marker-end="url(#ds11)"/>
<text class="chip" x="200" y="180">노트북이 올려요</text>
<text class="small" x="80" y="240">Dropbox: 그대로</text>
<text class="small" x="320" y="240">노트북: 바뀜</text>
</svg>
<ol class="steps">
<li>앱은 마지막 동기화 기록과 현재 파일을 비교해요</li>
<li>Dropbox만 바뀌었으면 노트북이 내려받아요</li>
<li>노트북만 바뀌었으면 노트북이 올려요</li>
</ol>
<p class="more">참고: <a href="https://dropbox.tech/infrastructure/-testing-our-new-sync-engine">Testing sync at Dropbox (2020)</a></p>
</section>

<section class="slide">
<h3>양쪽에서 같은 파일을 다르게 고치면 충돌해요</h3>
<svg class="dg" viewBox="0 0 400 248" role="img" aria-label="1 다시 이어진 노트북에 순서표 담당이 105번 줄을 준다. 2 앱이 세 줄을 견준다. 마지막 동기화 기록은 7f3a, e5a2, 04bd, 105번 줄은 3d70, e5a2, 04bd로 1번이 바뀌었고, 노트북은 7f3a, e5a2, 9a62로 3번이 바뀌었다. 두 쪽이 다 바뀌어 충돌이다">
<defs><marker id="ds12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="236" rx="12"/>
<rect class="box" x="58" y="18" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-clipboard-list" x="62" y="22" width="36" height="36"/>
<rect class="box" x="298" y="18" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-laptop" x="302" y="22" width="36" height="36"/>
<path class="line" d="M108,40 L292,40" marker-end="url(#ds12)"/>
<text class="chip" x="200" y="24">① Dropbox의 105번 줄</text>
<text class="small" x="200" y="58">② 앱이 세 줄을 비교해요</text>
<text class="small" x="126" y="88">1번</text><text class="small" x="164" y="88">2번</text><text class="small" x="202" y="88">3번</text>
<text class="chip" x="60" y="113">동기화 기록</text><rect class="box" x="108" y="100" width="36" height="26" rx="5"/><text class="chip" x="126" y="113">7f3a</text><rect class="box" x="146" y="100" width="36" height="26" rx="5"/><text class="chip" x="164" y="113">e5a2</text><rect class="box" x="184" y="100" width="36" height="26" rx="5"/><text class="chip" x="202" y="113">04bd</text>
<text class="chip" x="60" y="147">Dropbox</text><rect class="new" x="108" y="134" width="36" height="26" rx="5"/><text class="chip" x="126" y="147">3d70</text><rect class="box" x="146" y="134" width="36" height="26" rx="5"/><text class="chip" x="164" y="147">e5a2</text><rect class="box" x="184" y="134" width="36" height="26" rx="5"/><text class="chip" x="202" y="147">04bd</text>
<text class="chip" x="60" y="181">현재 노트북</text><rect class="box" x="108" y="168" width="36" height="26" rx="5"/><text class="chip" x="126" y="181">7f3a</text><rect class="box" x="146" y="168" width="36" height="26" rx="5"/><text class="chip" x="164" y="181">e5a2</text><rect class="new" x="184" y="168" width="36" height="26" rx="5"/><text class="chip" x="202" y="181">9a62</text>
<rect class="bad" x="264" y="112" width="116" height="68" rx="8"/>
<text class="chip" x="322" y="134">둘 다 바뀜</text>
<text class="chip" x="322" y="158">= 충돌</text>
<text class="small" x="200" y="220">제주.mov의 조각 (예시)</text>
</svg>
<ol class="steps">
<li>노트북 앱은 마지막 동기화 기록과 양쪽을 비교해요</li>
<li>Dropbox에서 받은 105번 줄은 1번이 달라요</li>
<li>노트북은 같은 파일의 3번이 달라요</li>
</ol>
<p class="more">충돌을 가리는 코드까지 공개된 것은 아니고 앱이 마지막 동기화 기록과 현재 노트북·Dropbox의 파일을 비교한다는 2020년 구조로 설명했어요 · 참고: <a href="https://dropbox.tech/infrastructure/-testing-our-new-sync-engine">Testing sync at Dropbox (2020)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">해결: 섞지 않고 둘 다 남겨요</h2>

<section class="slide">
<h3>한 장면이 여러 조각에 걸칠 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 204" role="img" aria-label="12MB 동영상에서 바닷가 장면은 3MB부터 9MB까지 이어진다고 가정한다. 4MB와 8MB에서 파일을 자르면 이 장면의 시작은 1번 조각에, 가운데는 2번 조각에, 끝은 3번 조각에 들어간다. 크기와 장면은 예시다.">
<rect class="line" x="6" y="6" width="388" height="192" rx="12"/>
<use class="dp-toy" href="#dp-laptop" x="18" y="14" width="24" height="24"/><text class="label center" x="200" y="26">제주.mov의 장면</text>
<rect class="box" x="32" y="44" width="84" height="38" rx="6"/>
<rect class="new" x="116" y="44" width="168" height="38" rx="6"/>
<rect class="box" x="284" y="44" width="84" height="38" rx="6"/>
<text class="chip" x="74" y="63">공항</text>
<text class="chip" x="200" y="63">바닷가</text>
<text class="chip" x="326" y="63">숙소</text>
<path class="line dash" d="M144,38 V110 M256,38 V110"/>
<rect class="box" x="32" y="110" width="112" height="40" rx="6"/>
<rect class="box" x="144" y="110" width="112" height="40" rx="6"/>
<rect class="box" x="256" y="110" width="112" height="40" rx="6"/>
<text class="chip" x="88" y="130">1번 조각</text>
<text class="chip" x="200" y="130">2번 조각</text>
<text class="chip" x="312" y="130">3번 조각</text>
<text class="small" x="32" y="172">0</text>
<text class="small" x="144" y="172">4MB</text>
<text class="small" x="256" y="172">8MB</text>
<text class="small" x="368" y="172">12MB</text>
</svg>
<ol class="steps">
<li>Dropbox는 파일을 4MB씩 잘라요</li>
<li>바닷가 장면은 3MB부터 9MB까지예요 (예시)</li>
<li>한 장면이 1번부터 3번까지 걸쳐 있어요</li>
</ol>
<p class="more">조각을 나누는 기준은 <a href="{{ '/2026/12/16/dropbox-blocks/' | relative_url }}">1편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>다른 조각을 고쳐도 자동으로 합치지 않아요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="집 컴퓨터의 조각 3d70, e5a2, 04bd와 노트북의 조각 7f3a, e5a2, 9a62에서 고친 조각만 골라 섞으면 3d70, e5a2, 9a62가 된다. 바닷가 장면의 앞부분과 끝부분이 서로 다른 편집본에서 온다. 이름표는 설명용 예시다">
<defs><marker id="ds14" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<text class="small" x="182" y="26">1번</text><text class="small" x="220" y="26">2번</text><text class="small" x="258" y="26">3번</text>
<use class="dp-toy" href="#dp-monitor" x="16" y="39" width="28" height="28"/><use class="dp-toy" href="#dp-laptop" x="16" y="79" width="28" height="28"/><text class="chip" x="82" y="53">집 컴퓨터</text>
<rect class="new" x="164" y="40" width="36" height="26" rx="5"/><text class="chip" x="182" y="53">3d70</text><rect class="box" x="202" y="40" width="36" height="26" rx="5"/><text class="chip" x="220" y="53">e5a2</text><rect class="box" x="240" y="40" width="36" height="26" rx="5"/><text class="chip" x="258" y="53">04bd</text>
<text class="chip" x="82" y="93">노트북</text>
<rect class="box" x="164" y="80" width="36" height="26" rx="5"/><text class="chip" x="182" y="93">7f3a</text><rect class="box" x="202" y="80" width="36" height="26" rx="5"/><text class="chip" x="220" y="93">e5a2</text><rect class="new" x="240" y="80" width="36" height="26" rx="5"/><text class="chip" x="258" y="93">9a62</text>
<path class="line dash" d="M220,112 L220,160" marker-end="url(#ds14)"/>
<text class="chip" x="290" y="136">섞는다면?</text>
<text class="chip" x="82" y="183">섞은 파일</text>
<rect class="bad" x="156" y="164" width="128" height="38" rx="8"/>
<rect class="box" x="164" y="170" width="36" height="26" rx="5"/><text class="chip" x="182" y="183">3d70</text><rect class="box" x="202" y="170" width="36" height="26" rx="5"/><text class="chip" x="220" y="183">e5a2</text><rect class="box" x="240" y="170" width="36" height="26" rx="5"/><text class="chip" x="258" y="183">9a62</text>
<circle class="bad" cx="328" cy="183" r="18"/><use class="ic" href="#i-x" x="316" y="171" width="24" height="24"/>
<text class="alert" x="200" y="236">한 장면에 두 편집본이 섞여요</text>
</svg>
<ol class="steps">
<li>집에선 바닷가 장면의 앞부분을 고쳤어요</li>
<li>노트북에선 같은 장면의 끝부분을 고쳤어요</li>
<li>두 조각을 섞으면 장면이 어색해질 수 있어요</li>
</ol>
<p class="more">Dropbox는 두 수정을 합치지 않는다고 안내해요 · 바닷가 장면은 조각을 섞을 때 생길 수 있는 문제를 보여 주는 예시예요 · 참고: <a href="https://learn.dropbox.com/self-guided-learning/help-desk-course/common-team-member-challenges">Dropbox Learn: 충돌 사본</a></p>
</section>

<section class="slide">
<h3>노트북에서 고친 파일은 새 이름으로 올라가요</h3>
<svg class="dg" viewBox="0 0 400 352" role="img" aria-label="앞 페이지에 이어지는 순서 그림. 3 노트북 앱이 내 파일에 새 이름을 붙인다. 누가 붙이는지는 공개 자료가 없어 점선으로 그린 가정이다. 4 노트북이 접수 서버에 9a62 조각을 보낸다. 5 노트북이 순서표 담당에게 새 이름의 106번 줄을 적는다. 6 접수 서버가 노트북에 3d70 조각을 준다. 7 노트북에 집 컴퓨터에서 고친 제주.mov가 저장된다">
<defs><marker id="ds15" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="340" rx="12"/>
<rect class="box" x="54" y="12" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-laptop" x="58" y="16" width="36" height="36"/>
<rect class="box" x="190" y="12" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-server" x="194" y="16" width="36" height="36"/>
<rect class="box" x="318" y="12" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-clipboard-list" x="322" y="16" width="36" height="36"/>
<text class="chip" x="76" y="72">노트북</text>
<text class="chip" x="212" y="72">접수 서버</text>
<text class="chip" x="340" y="72">순서표 담당</text>
<path class="line dash" d="M76,86 L76,340"/><path class="line dash" d="M212,86 L212,340"/><path class="line dash" d="M340,86 L340,340"/>
<rect class="new" x="10" y="94" width="132" height="28" rx="6"/>
<text class="chip" x="76" y="108">③ 내 것에 새 이름</text>
<path class="line" d="M76,164 L206,164" marker-end="url(#ds15)"/>
<text class="chip" x="144" y="151">④ 9a62 조각</text>
<path class="line" d="M76,208 L334,208" marker-end="url(#ds15)"/>
<text class="chip" x="144" y="195">⑤ 106번 줄 적어요</text>
<path class="line" d="M212,252 L82,252" marker-end="url(#ds15)"/>
<text class="chip" x="144" y="239">⑥ 3d70 조각</text>
<rect class="new" x="12" y="282" width="128" height="44" rx="8"/>
<text class="chip" x="76" y="296">⑦ 제주.mov</text>
<text class="chip" x="76" y="314">105번 줄</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M76,208 L334,208"/></circle>
</svg>
<ol class="steps">
<li>내가 고친 파일은 106번 줄에 따로 남아요</li>
<li>집에서 고친 파일은 제주.mov로 남아요</li>
<li>집 컴퓨터도 알림을 받고 106번 줄을 받아요</li>
</ol>
<p class="more">Dropbox가 충돌 사본을 만든다는 것까지가 도움말의 설명이에요 · 앱과 서버 중 누가 이름을 붙이는지는 공개 자료에서 못 찾아 앱으로 그렸어요 · 조각부터 넣는 순서는 <a href="{{ '/2026/12/16/dropbox-metadata/' | relative_url }}">2편</a> · 참고: <a href="https://help.dropbox.com/organize/conflicted-copy">Dropbox 도움말: 충돌 사본</a></p>
</section>

<section class="slide">
<h3>두 파일을 비교해서 직접 합쳐요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="왼쪽은 제주.mov라는 이름의 105번 줄 파일로 집 컴퓨터가 고친 3d70, e5a2, 04bd다. 오른쪽은 제주 (나의 conflicted copy).mov라는 한 개의 새 이름을 가진 106번 줄 파일로 노트북이 고친 7f3a, e5a2, 9a62다. 이름과 번호와 이름표는 설명용 예시다">
<rect class="line" x="6" y="6" width="190" height="228" rx="12"/><rect class="box" x="73" y="16" width="56" height="56" rx="14"/><use class="dp-toy" href="#dp-puzzle" x="78" y="21" width="46" height="46"/><rect class="new" x="45" y="84" width="36" height="26" rx="5"/><text class="chip" x="63" y="97">3d70</text><rect class="box" x="83" y="84" width="36" height="26" rx="5"/><text class="chip" x="101" y="97">e5a2</text><rect class="box" x="121" y="84" width="36" height="26" rx="5"/><text class="chip" x="139" y="97">04bd</text><rect class="box" x="19" y="124" width="164" height="48" rx="8"/><text class="chip" x="101" y="148">제주.mov</text><text class="small" x="101" y="196">장부 105번 줄</text><text class="small" x="101" y="216">집 컴퓨터가 고친 것</text>
<path class="rule" d="M200,12 L200,232"/>
<rect class="line" x="204" y="6" width="190" height="228" rx="12"/><circle class="kafka" cx="299" cy="44" r="28"/><use class="dp-toy" href="#dp-puzzle" x="276" y="21" width="46" height="46"/><rect class="box" x="243" y="84" width="36" height="26" rx="5"/><text class="chip" x="261" y="97">7f3a</text><rect class="box" x="281" y="84" width="36" height="26" rx="5"/><text class="chip" x="299" y="97">e5a2</text><rect class="new" x="319" y="84" width="36" height="26" rx="5"/><text class="chip" x="337" y="97">9a62</text><rect class="kafka" x="217" y="124" width="164" height="48" rx="8"/><text class="chip" x="299" y="139">제주 (나의</text><text class="chip" x="299" y="158">conflicted copy).mov</text><text class="small" x="299" y="196">장부 106번 줄</text><text class="small" x="299" y="216">노트북이 고친 것</text>
</svg>
<ol class="steps">
<li>conflicted copy는 충돌 사본이라는 뜻이에요</li>
<li>마지막에 저장한 쪽이 새 이름을 받아요</li>
<li>두 파일을 열어 견주고 내가 합쳐요</li>
</ol>
<p class="more">실제 이름에는 고친 사람 이름과 저장 날짜가 들어가요 · 도움말은 여러 사람의 경우로 설명해요 · 이 예시는 저장도 올리기도 집 컴퓨터가 먼저예요 · 동영상은 편집 프로그램에서 직접 합쳐요 · 참고: <a href="https://help.dropbox.com/organize/conflicted-copy">Dropbox 도움말: 충돌 사본</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">예방: 고치는 습관으로 충돌을 줄여요</h2>

<section class="slide">
<h3>열어 둔 앱의 자동 저장도 수정이에요</h3>
<svg class="dg" viewBox="0 0 400 336" role="img" aria-label="순서 그림. 1 집 컴퓨터의 편집 앱에 제주.mov를 열어 둔 채 자리를 비운다. 2 노트북에서 제주.mov를 고친다. 3 집 컴퓨터의 편집 앱이 내가 누르지 않아도 자동 저장한다. 4 두 곳에서 따로 고친 것이 되어 충돌할 수 있다">
<rect class="line" x="6" y="6" width="388" height="324" rx="12"/>
<rect class="box" x="82" y="12" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-laptop" x="86" y="16" width="36" height="36"/>
<rect class="box" x="274" y="12" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-monitor" x="278" y="16" width="36" height="36"/>
<text class="chip" x="104" y="72">노트북</text>
<text class="chip" x="296" y="72">집 컴퓨터</text>
<path class="line dash" d="M104,86 L104,262"/><path class="line dash" d="M296,86 L296,262"/>
<rect class="box" x="228" y="96" width="136" height="28" rx="6"/>
<text class="chip" x="296" y="110">① 편집 앱을 열어 둠</text>
<rect class="new" x="40" y="144" width="128" height="28" rx="6"/>
<text class="chip" x="104" y="158">② 내가 고쳐요</text>
<rect class="new" x="228" y="192" width="136" height="28" rx="6"/>
<text class="chip" x="296" y="206">③ 앱이 혼자 저장</text>
<rect class="bad" x="70" y="276" width="260" height="36" rx="8"/>
<text class="chip" x="200" y="294">④ 두 곳이 따로 바뀌면 충돌</text>
</svg>
<ol class="steps">
<li>편집 앱은 Dropbox 앱과 다른 앱이에요</li>
<li>자동 저장은 안 눌러도 저장하는 기능이에요</li>
<li>자리를 비워도 수정이 생길 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://help.dropbox.com/organize/conflicted-copy">Dropbox 도움말: 충돌 사본</a></p>
</section>

<section class="slide">
<h3>초록 체크를 보고 고치고 다 쓰면 닫아요</h3>
<svg class="dg" viewBox="0 0 400 196" role="img" aria-label="왼쪽은 고치기 전에 파일의 초록 체크 표시를 확인한다. 오른쪽은 다 쓴 파일을 닫는다">
<rect class="line" x="6" y="6" width="190" height="184" rx="12"/>
<circle class="new" cx="101" cy="62" r="36"/><use class="dp-toy" href="#dp-check" x="71.5" y="32.5" width="59" height="59"/>
<text class="big" x="101" y="126">초록 체크</text>
<text class="small" x="101" y="154">고치기 전에 봐요</text>
<path class="rule" d="M200,12 L200,188"/>
<rect class="line" x="204" y="6" width="190" height="184" rx="12"/>
<circle class="new" cx="299" cy="62" r="36"/><use class="dp-toy" href="#dp-door-closed" x="269.5" y="32.5" width="59" height="59"/>
<text class="big" x="299" y="126">닫기</text>
<text class="small" x="299" y="154">다 쓰면 닫아요</text>
</svg>
<ol class="steps">
<li>초록 체크는 동기화가 끝났다는 표시예요</li>
<li>인터넷을 연결해 새 파일을 받고 고쳐요</li>
<li>닫은 파일은 앱이 혼자 저장하지 못해요</li>
</ol>
<p class="more">참고: <a href="https://help.dropbox.com/sync/sync-icons">Dropbox 도움말: 동기화 아이콘</a> · <a href="https://help.dropbox.com/organize/conflicted-copy">충돌 사본</a></p>
</section>

<section class="slide">
<h3>함께 고칠 땐 파일에 맞는 방법을 골라요</h3>
<svg class="dg" viewBox="0 0 400 210" role="img" aria-label="여럿이 고칠 때의 두 방법. 왼쪽 문서는 실시간 공동 편집 도구에서 함께 연다. 오른쪽 제주.mov처럼 함께 편집할 수 없는 동영상은 Dropbox 폴더 밖으로 잠시 옮겨 혼자 고치고 다시 넣는다">
<rect class="line" x="6" y="6" width="190" height="198" rx="12"/>
<circle class="me" cx="101" cy="62" r="36"/><use class="dp-toy" href="#dp-user-round" x="71.5" y="32.5" width="59" height="59"/>
<text class="big" x="101" y="126">문서</text>
<text class="small" x="101" y="154">동시에 같이 고치기</text>
<path class="rule" d="M200,12 L200,202"/>
<rect class="line" x="204" y="6" width="190" height="198" rx="12"/>
<rect class="box" x="263" y="26" width="72" height="72" rx="18"/><use class="dp-toy" href="#dp-puzzle" x="269.5" y="32.5" width="59" height="59"/>
<text class="big" x="299" y="126">동영상</text>
<text class="small" x="299" y="154">폴더 밖에서 고치고</text>
<text class="small" x="299" y="176">다시 넣기</text>
</svg>
<ol class="steps">
<li>문서는 함께 고치는 도구(Dropbox Paper)로</li>
<li>제주.mov는 그렇게 함께 고치지 못해요</li>
<li>폴더 밖에 둔 동안은 남이 못 건드려요</li>
</ol>
<p class="more">함께 고치는 도구는 여럿이 동시에 열고 서로의 수정이 바로 보여요(실시간 편집) · 옮겨 둔 동안에는 다른 기기의 Dropbox에서도 그 파일이 안 보여요 · 참고: <a href="https://help.dropbox.com/organize/conflicted-copy">Dropbox 도움말: 충돌 사본</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">복습: 노트북에서만 고쳐 충돌이 없었던 104번 줄</h2>

<section class="slide">
<h3>노트북이 올리면 장부에 104번 줄이 생겨요</h3>
<svg class="dg" viewBox="0 0 400 376" role="img" aria-label="올리는 흐름. 1 노트북이 순서표 담당에게 순서표를 적어 달라고 한다. 2 순서표 담당이 e5a2 조각이 없으니 보내라고 한다. 3 노트북이 접수 서버에 e5a2 조각을 보낸다. 4 접수 서버가 조각 보관소에 넣는다. 5 노트북이 순서표를 다시 적어 달라고 한다. 6 순서표 담당이 104번 줄을 적는다. 번호는 설명용 예시다">
<defs><marker id="ds16" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="364" rx="12"/>
<rect class="box" x="30" y="12" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-laptop" x="34" y="16" width="36" height="36"/>
<rect class="box" x="128" y="12" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-server" x="132" y="16" width="36" height="36"/>
<circle class="kafka" cx="250" cy="34" r="22"/><use class="dp-toy" href="#dp-warehouse" x="232" y="16" width="36" height="36"/>
<rect class="box" x="322" y="12" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-clipboard-list" x="326" y="16" width="36" height="36"/>
<text class="chip" x="52" y="72">노트북</text>
<text class="chip" x="150" y="72">접수 서버</text>
<text class="chip" x="250" y="72">조각 보관소</text>
<text class="chip" x="344" y="72">순서표 담당</text>
<path class="line dash" d="M52,86 L52,364"/><path class="line dash" d="M150,86 L150,364"/><path class="line dash" d="M250,86 L250,364"/><path class="line dash" d="M344,86 L344,364"/>
<path class="line" d="M52,112 L338,112" marker-end="url(#ds16)"/>
<text class="chip" x="101" y="99">① 적어 줘요</text>
<path class="line" d="M344,156 L58,156" marker-end="url(#ds16)"/>
<text class="chip" x="101" y="143">② e5a2 없어요</text>
<path class="line" d="M52,200 L144,200" marker-end="url(#ds16)"/>
<text class="chip" x="101" y="187">③ e5a2 조각</text>
<path class="line" d="M150,244 L244,244" marker-end="url(#ds16)"/>
<text class="chip" x="200" y="231">④ 넣어요</text>
<path class="line" d="M52,288 L338,288" marker-end="url(#ds16)"/>
<text class="chip" x="101" y="275">⑤ 다시 요청</text>
<rect class="new" x="304" y="312" width="80" height="28" rx="6"/>
<text class="chip" x="344" y="326">⑥ 104번</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M52,200 L144,200"/></circle>
</svg>
<ol class="steps">
<li>순서표 담당이 없는 조각을 먼저 알려 줘요</li>
<li>노트북은 e5a2 조각 하나만 보내요</li>
<li>조각이 도착한 뒤에 104번 줄이 생겨요</li>
</ol>
<p class="more">올리기는 <a href="{{ '/2026/12/16/dropbox-metadata/' | relative_url }}">2편</a> · 참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Streaming File Synchronization (2014)</a></p>
</section>

<section class="slide">
<h3>집 컴퓨터는 알림을 받고 e5a2만 받아요</h3>
<svg class="dg" viewBox="0 0 400 420" role="img" aria-label="받는 흐름. 7 바뀐 사실이 순서표 담당 쪽에서 알림 서버에 전해진다. 이 구간은 가정이라 점선이다. 8 알림 서버이 집 컴퓨터와의 연결을 닫는다. 9 집 컴퓨터가 103번 다음을 묻는다. 10 순서표 담당이 104번 줄을 준다. 11 집 컴퓨터가 접수 서버에 e5a2를 달라고 한다. 12 접수 서버가 e5a2 조각을 준다. 13 집 컴퓨터가 조각을 맞춘다">
<defs><marker id="ds13" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="408" rx="12"/>
<rect class="box" x="30" y="12" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-clipboard-list" x="34" y="16" width="36" height="36"/>
<circle class="kafka" cx="150" cy="34" r="22"/><use class="dp-toy" href="#dp-bell" x="132" y="16" width="36" height="36"/>
<rect class="box" x="228" y="12" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-monitor" x="232" y="16" width="36" height="36"/>
<rect class="box" x="322" y="12" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-server" x="326" y="16" width="36" height="36"/>
<text class="chip" x="52" y="72">순서표 담당</text>
<text class="chip" x="150" y="72">알림 서버</text>
<text class="chip" x="250" y="72">집 컴퓨터</text>
<text class="chip" x="344" y="72">접수 서버</text>
<path class="line dash" d="M52,86 L52,408"/><path class="line dash" d="M150,86 L150,408"/><path class="line dash" d="M250,86 L250,408"/><path class="line dash" d="M344,86 L344,408"/>
<path class="line dash" d="M52,112 L144,112" marker-end="url(#ds13)"/>
<text class="chip" x="101" y="99">⑦ 바뀜</text>
<path class="line" d="M150,156 L244,156" marker-end="url(#ds13)"/>
<text class="chip" x="200" y="143">⑧ 변경 알림</text>
<path class="line" d="M250,200 L58,200" marker-end="url(#ds13)"/>
<text class="chip" x="200" y="187">⑨ 103 다음?</text>
<path class="line" d="M52,244 L244,244" marker-end="url(#ds13)"/>
<text class="chip" x="101" y="231">⑩ 104번 줄</text>
<path class="line" d="M250,288 L338,288" marker-end="url(#ds13)"/>
<text class="chip" x="297" y="275">⑪ e5a2 줘</text>
<path class="line" d="M344,332 L256,332" marker-end="url(#ds13)"/>
<text class="chip" x="297" y="319">⑫ e5a2</text>
<rect class="new" x="212" y="358" width="76" height="28" rx="6"/>
<text class="chip" x="250" y="372">⑬ 맞춤</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M344,332 L256,332"/></circle>
</svg>
<ol class="steps">
<li>알림 서버가 연결을 닫아 변경을 알려요</li>
<li>무엇이 바뀌었는지는 104번 줄에 있어요</li>
<li>집 컴퓨터는 e5a2 조각만 내려받아요</li>
</ol>
<p class="more">접수 서버가 조각 보관소에서 꺼내는 단계는 줄였어요 · 점선 ⑦은 공개 자료에 없어 가정으로 그렸어요</p>
</section>

<section class="slide">
<h3>편해진 만큼 누군가는 일을 더 해요</h3>
<svg class="dg" viewBox="0 0 400 324" role="img" aria-label="해결 세 가지의 대가. 첫째, 알림 서버는 기다리는 컴퓨터 세 대의 연결을 모두 붙잡는다. 둘째, Dropbox 앱은 조각마다 이름표를 계산한다. 셋째, 두 파일이 남으면 내가 열어서 견준다. 컴퓨터 수는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="100" rx="12"/>
<circle class="kafka" cx="58" cy="56" r="24"/><use class="dp-toy" href="#dp-bell" x="38.5" y="36.5" width="39" height="39"/>
<path class="line" d="M84,50 L228,34"/>
<path class="line" d="M84,56 L228,56"/>
<path class="line" d="M84,62 L228,80"/>
<rect class="box" x="232" y="12" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-monitor" x="235" y="15" width="30" height="30"/>
<rect class="box" x="236" y="43" width="28" height="28" rx="7"/><use class="dp-toy" href="#dp-monitor" x="238.5" y="45.5" width="23" height="23"/>
<rect class="box" x="232" y="66" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-monitor" x="235" y="69" width="30" height="30"/>
<text class="small" x="332" y="56">연결 유지</text>
<path class="rule" d="M12,110 L388,110"/>
<rect class="line" x="6" y="114" width="388" height="96" rx="12"/>
<rect class="box" x="34" y="138" width="48" height="48" rx="12"/><use class="dp-toy" href="#dp-laptop" x="38.5" y="142.5" width="39" height="39"/>
<rect class="box" x="128" y="140" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-puzzle" x="132" y="144" width="36" height="36"/>
<path class="line" d="M180,162 L222,162"/>
<circle class="new" cx="250" cy="162" r="22"/><use class="dp-toy" href="#dp-tag" x="232" y="144" width="36" height="36"/>
<text class="small" x="332" y="162">이름표 계산</text>
<path class="rule" d="M12,214 L388,214"/>
<rect class="line" x="6" y="218" width="388" height="100" rx="12"/>
<circle class="me" cx="58" cy="268" r="24"/><use class="dp-toy" href="#dp-user-round" x="38.5" y="248.5" width="39" height="39"/>
<rect class="box" x="128" y="246" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-puzzle" x="132" y="250" width="36" height="36"/>
<circle class="kafka" cx="250" cy="268" r="22"/><use class="dp-toy" href="#dp-puzzle" x="232" y="250" width="36" height="36"/>
<text class="big" x="200" y="268">↔</text>
<text class="small" x="332" y="268">열어서 견주기</text>
</svg>
<ol class="steps">
<li>알림 서버는 기기마다 연결을 유지해요</li>
<li>Dropbox 앱은 이름표를 계산해야 해요</li>
<li>두 파일이 남으면 내가 확인해야 해요</li>
</ol>
</section>
</div>

</div>
