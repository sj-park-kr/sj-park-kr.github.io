---
layout: post
title: "드롭박스는 파일 이름과 내용을 어디에 따로 둘까? 퍼즐 보관소로 이해하는 Dropbox 메타데이터"
description: "드롭박스(Dropbox)는 파일 이름·폴더와 실제 내용을 어떻게 나눠 저장할까? 메타데이터와 블록(조각) 보관소, Block Index, 업로드 순서, 이름 바꾸기와 이전 버전 복원을 그림으로 설명합니다."
date: 2026-12-16 08:20:00 +0900
series: dropbox
episode: 2
summary: "Dropbox는 파일 이름과 조각 순서를 장부에 적고 조각은 보관소에 둬요. 파일 이름만 바꾸면 동영상을 다시 올릴 필요가 없어요."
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
<symbol id="dp-smartphone" viewBox="0 0 24 24"><rect class="dp-deep" x="5" y="1" width="14" height="22" rx="3"/><rect class="dp-sky" x="6.5" y="3" width="11" height="17" rx="2"/><rect class="dp-deep" x="10" y="3" width="4" height="1" rx="2"/><path class="dp-sea" d="M10 8l5 3-5 3Z"/></symbol>
<symbol id="dp-clipboard-list" viewBox="0 0 24 24"><rect class="dp-wood" x="3" y="3" width="18" height="20" rx="3"/><rect class="dp-gold" x="3" y="2" width="18" height="19" rx="3"/><rect class="dp-paper" x="5" y="4" width="14" height="16" rx="2"/><rect class="dp-sea" x="8" y="1" width="8" height="5" rx="2"/><circle class="dp-sea" cx="8" cy="9" r="1"/><rect class="dp-blue" x="10" y="8" width="7" height="2" rx="1"/><circle class="dp-sea" cx="8" cy="13" r="1"/><rect class="dp-blue" x="10" y="12" width="7" height="2" rx="1"/><circle class="dp-sea" cx="8" cy="17" r="1"/><rect class="dp-blue" x="10" y="16" width="7" height="2" rx="1"/></symbol>
<symbol id="dp-server" viewBox="0 0 24 24"><rect class="dp-deep" x="2" y="4" width="20" height="18" rx="3"/><rect class="dp-blue" x="2" y="2" width="20" height="8" rx="2"/><rect class="dp-deep" x="5" y="5" width="8" height="2" rx="2"/><circle class="dp-mint" cx="18" cy="6" r="1.5"/><rect class="dp-blue" x="2" y="12" width="20" height="8" rx="2"/><rect class="dp-deep" x="5" y="15" width="8" height="2" rx="2"/><circle class="dp-mint" cx="18" cy="16" r="1.5"/></symbol>
<symbol id="dp-warehouse" viewBox="0 0 24 24"><rect class="dp-wood" x="2" y="9" width="20" height="14" rx="2"/><rect class="dp-gold" x="2" y="7" width="20" height="14" rx="2"/><rect class="dp-deep" x="5" y="10" width="14" height="12" rx="1"/><rect class="dp-blue" x="6" y="15" width="6" height="7" rx="1"/><rect class="dp-mint" x="13" y="15" width="5" height="7" rx="1"/><rect class="dp-gold" x="9" y="11" width="6" height="4" rx="1"/><path class="dp-sea" d="M0 8 12 1l12 7v3L12 5 0 11Z"/><path class="dp-mint" d="M0 8 12 1l12 7v1L12 3 0 9Z"/></symbol>
<symbol id="dp-user-round" viewBox="0 0 24 24"><rect class="dp-blue" x="3" y="14" width="18" height="9" rx="4"/><circle class="dp-deep" cx="12" cy="9" r="9"/><circle class="dp-skin" cx="12" cy="10" r="7"/><path class="dp-deep" d="M5 10Q5 1 12 2t7 7l-4-4Q12 9 5 10Z"/><circle class="dp-deep" cx="9" cy="11" r="0.9"/><circle class="dp-deep" cx="15" cy="11" r="0.9"/><path class="dp-wood" d="M10 14h4q-2 3-4 0"/></symbol>
<symbol id="dp-tag" viewBox="0 0 24 24"><path class="dp-wood" d="M2 4h11l10 10-9 9L2 12Z"/><path class="dp-gold" d="M2 2h11l10 10-9 9L2 10Z"/><circle class="dp-deep" cx="7" cy="7" r="2"/><path class="dp-paper" d="M10 13l5-5 2 2-5 5Z"/></symbol>
<symbol id="dp-calendar" viewBox="0 0 24 24"><rect class="dp-deep" x="1" y="4" width="22" height="19" rx="3"/><rect class="dp-paper" x="1" y="3" width="22" height="18" rx="3"/><rect class="dp-blue" x="1" y="3" width="22" height="6" rx="2"/><rect class="dp-deep" x="6" y="1" width="2" height="5" rx="2"/><rect class="dp-deep" x="16" y="1" width="2" height="5" rx="2"/><rect class="dp-sea" x="5" y="12" width="3" height="5" rx="1"/><rect class="dp-sea" x="10" y="12" width="3" height="5" rx="1"/><rect class="dp-sea" x="15" y="12" width="3" height="5" rx="1"/></symbol>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></symbol>
<symbol id="i-type" viewBox="0 0 24 24"><path d="M12 4v16"/><path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2"/><path d="M9 20h6"/></symbol>
<symbol id="i-database" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 이름과 내용은 따로 바뀌어요</h2>

<section class="slide">
<h3>큰 동영상도 이름은 몇 글자예요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="여행.mov 파일을 둘로 나눠 본 그림. 왼쪽의 이름은 글자 몇 개뿐이라 작고 오른쪽의 내용은 12MB를 차지하는 큰 덩어리다. 크기는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<circle class="me" cx="70" cy="98" r="22"/><use class="ic" href="#i-type" x="57" y="85" width="26" height="26"/>
<text class="big" x="70" y="146">이름</text>
<text class="chip" x="70" y="174">여행.mov</text>
<rect class="kafka" x="142" y="24" width="236" height="172" rx="12"/>
<use class="dp-toy" href="#dp-puzzle" x="228" y="42" width="64" height="64"/>
<text class="big" x="260" y="136">내용</text>
<text class="chip" x="260" y="168">12MB (예시)</text>
</svg>
<ol class="steps">
<li>12MB짜리 동영상을 찍었어요 (예시)</li>
<li>여행.mov라는 이름으로 Dropbox에 올렸어요</li>
</ol>
</section>

<section class="slide">
<h3>이름을 바꿔도 동영상은 그대로예요</h3>
<svg class="dg" viewBox="0 0 400 212" role="img" aria-label="여행.mov를 제주.mov로 이름만 바꾼다. 바꾸기 전과 후의 동영상은 똑같이 12MB다. 이 동영상을 다시 올려야 할까? 크기는 예시다.">
<rect class="line" x="6" y="6" width="190" height="166" rx="12"/>
<text class="label center" x="101" y="28">이름을 바꾸기 전</text>
<rect class="box" x="34" y="46" width="134" height="30" rx="6"/><text class="chip" x="101" y="61">여행.mov</text>
<circle class="kafka" cx="101" cy="112" r="24"/><use class="dp-toy" href="#dp-puzzle" x="81.5" y="92.5" width="39" height="39"/>
<text class="chip" x="101" y="154">12MB</text>
<rect class="line" x="204" y="6" width="190" height="166" rx="12"/>
<text class="label center" x="299" y="28">이름을 바꾼 뒤</text>
<rect class="new" x="232" y="46" width="134" height="30" rx="6"/><text class="chip" x="299" y="61">제주.mov</text>
<circle class="kafka" cx="299" cy="112" r="24"/><use class="dp-toy" href="#dp-puzzle" x="279.5" y="92.5" width="39" height="39"/>
<text class="chip" x="299" y="154">12MB</text>
<path class="rule" d="M200,12 L200,166"/>
<path class="rule" d="M12,175 L388,175"/>
<rect class="line" x="6" y="178" width="388" height="28" rx="12"/>
<text class="label center" x="200" y="192">12MB를 다시 올려야 할까요?</text>
</svg>
<ol class="steps">
<li>여행.mov를 제주.mov로 바꿨어요</li>
<li>앱은 동영상을 다시 올리지 않아요</li>
<li>Dropbox가 이름과 내용을 따로 보관하거든요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">나누기: 순서표와 조각을 따로 둬요</h2>

<section class="slide">
<h3>메타데이터와 내용은 맡는 곳이 달라요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="왼쪽 순서표 담당인 메타데이터 서버는 폴더와 이름 여행.mov, 조각 순서 1번 2번 3번을 적어 둔다. 오른쪽 조각 보관소는 퍼즐 조각 1번, 2번, 3번의 내용을 보관한다">
<rect class="line" x="6" y="6" width="190" height="238" rx="12"/>
<circle class="kafka" cx="101" cy="46" r="28"/><use class="dp-toy" href="#dp-clipboard-list" x="78" y="23" width="46" height="46"/>
<text class="big" x="101" y="92">순서표 담당</text><text class="small" x="101" y="114">메타데이터 서버</text>
<rect class="box" x="24" y="132" width="154" height="30" rx="6"/><text class="chip" x="101" y="147">/휴가/여행.mov</text>
<rect class="box" x="24" y="170" width="154" height="30" rx="6"/><text class="chip" x="101" y="185">조각 1 → 2 → 3</text>
<text class="small" x="101" y="224">이름과 순서</text>
<rect class="line" x="204" y="6" width="190" height="238" rx="12"/>
<rect class="box" x="271" y="18" width="56" height="56" rx="14"/><use class="dp-toy" href="#dp-warehouse" x="276" y="23" width="46" height="46"/>
<text class="big" x="299" y="92">조각 보관소</text><text class="small" x="299" y="114">Magic Pocket</text>
<rect class="box" x="229" y="138" width="40" height="40" rx="10"/><use class="dp-toy" href="#dp-puzzle" x="232.5" y="141.5" width="33" height="33"/>
<rect class="box" x="279" y="138" width="40" height="40" rx="10"/><use class="dp-toy" href="#dp-puzzle" x="282.5" y="141.5" width="33" height="33"/>
<rect class="box" x="329" y="138" width="40" height="40" rx="10"/><use class="dp-toy" href="#dp-puzzle" x="332.5" y="141.5" width="33" height="33"/>
<text class="chip" x="249" y="192">1번</text><text class="chip" x="299" y="192">2번</text><text class="chip" x="349" y="192">3번</text>
<text class="small" x="299" y="224">조각 내용</text>
<path class="rule" d="M200,12 L200,242"/>
</svg>
<ol class="steps">
<li>순서표 담당은 이름과 조각 순서를 적어요</li>
<li>조각 보관소(Magic Pocket)는 내용만 맡아요</li>
<li>이름·폴더·순서 같은 설명이 메타데이터예요</li>
</ol>
<p class="more">조각 자르기는 <a href="{{ '/2026/12/16/dropbox-blocks/' | relative_url }}">1편</a>에서 봐요 · 조각 일부는 아마존 클라우드(AWS)에 두기도 해요 · 참고: <a href="https://assets.dropbox.com/www/en-us/business/solutions/solutions/dfb_security_whitepaper.pdf">Dropbox 보안 백서</a></p>
</section>

<section class="slide">
<h3>장부 한 줄에 이름과 순서표를 적어요</h3>
<svg class="dg" viewBox="0 0 400 226" role="img" aria-label="순서표 장부의 한 줄. 줄 번호 101, 이름 여행.mov, 순서표는 1번 7f3a, 2번 c91e, 3번 04bd다. 조각 이름표 세 칸을 묶은 것이 순서표이고 줄 전체를 묶은 것이 파일의 한 버전이다. 번호와 이름표는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="214" rx="12"/>
<circle class="kafka" cx="40" cy="36" r="20"/><use class="dp-toy" href="#dp-clipboard-list" x="23.5" y="19.5" width="33" height="33"/>
<text class="label" x="70" y="36">순서표 장부</text>
<text class="chip" x="42" y="76">줄 번호</text><text class="chip" x="122" y="76">이름</text><text class="chip" x="209" y="76">1번</text><text class="chip" x="279" y="76">2번</text><text class="chip" x="349" y="76">3번</text>
<rect class="box" x="16" y="94" width="52" height="34" rx="6"/><text class="chip" x="42" y="111">101</text>
<rect class="box" x="74" y="94" width="96" height="34" rx="6"/><text class="chip" x="122" y="111">여행.mov</text>
<rect class="kafka" x="178" y="94" width="62" height="34" rx="6"/><text class="chip" x="209" y="111">7f3a</text>
<rect class="kafka" x="248" y="94" width="62" height="34" rx="6"/><text class="chip" x="279" y="111">c91e</text>
<rect class="kafka" x="318" y="94" width="62" height="34" rx="6"/><text class="chip" x="349" y="111">04bd</text>
<path class="line" d="M178,134 L178,142 L380,142 L380,134"/>
<text class="chip" x="279" y="158">순서표</text>
<path class="line" d="M16,174 L16,182 L380,182 L380,174"/>
<text class="chip" x="198" y="202">한 줄 = 파일의 한 버전</text>
</svg>
<ol class="steps">
<li>조각 이름표(해시)를 순서대로 적은 게 순서표예요</li>
<li>버전은 그때의 파일 모습 하나예요</li>
<li>줄 번호가 클수록 나중에 적은 모습이에요</li>
</ol>
<p class="more">번호와 이름표는 예시예요 · 2014년 글은 이 장부를 Server File Journal이라 불렀어요 · 참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Streaming File Synchronization (2014)</a></p>
</section>

<section class="slide">
<h3>조각 보관소는 파일 이름을 몰라요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="조각 보관소 안의 칸 세 개에 퍼즐 조각이 하나씩 있고 칸에는 이름표 7f3a, c91e, 04bd만 붙어 있다. 파일 이름이나 주인은 적혀 있지 않다">
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<rect class="box" x="174" y="16" width="52" height="52" rx="13"/><use class="dp-toy" href="#dp-warehouse" x="178.5" y="20.5" width="43" height="43"/>
<text class="big" x="200" y="86">조각 보관소</text>
<rect class="box" x="22" y="106" width="112" height="100" rx="8"/><use class="dp-toy" href="#dp-puzzle" x="58" y="116" width="40" height="40"/><use class="dp-toy" href="#dp-tag" x="42" y="171" width="20" height="20"/><text class="chip" x="88" y="182">7f3a</text>
<rect class="box" x="144" y="106" width="112" height="100" rx="8"/><use class="dp-toy" href="#dp-puzzle" x="180" y="116" width="40" height="40"/><use class="dp-toy" href="#dp-tag" x="164" y="171" width="20" height="20"/><text class="chip" x="210" y="182">c91e</text>
<rect class="box" x="266" y="106" width="112" height="100" rx="8"/><use class="dp-toy" href="#dp-puzzle" x="302" y="116" width="40" height="40"/><use class="dp-toy" href="#dp-tag" x="286" y="171" width="20" height="20"/><text class="chip" x="332" y="182">04bd</text>
<text class="small" x="200" y="228">파일 이름과 주인은 적지 않아요</text>
</svg>
<ol class="steps">
<li>앱은 조각의 내용으로 이름표를 만들어요</li>
<li>보관소는 이 이름표로 조각을 구별해요</li>
</ol>
<p class="more">실제 이름표는 SHA-256 값이라 훨씬 길어요 · 참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Streaming File Synchronization (2014)</a> · <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket (2016)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">자리표: 이름표로 조각을 찾아요</h2>

<section class="slide">
<h3>조각은 커다란 통에 섞여 담겨요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="조각 보관소의 통 1, 통 2, 통 3에 여러 파일의 조각이 섞여 담겨 있다. 색칠한 여행.mov 조각 가운데 7f3a는 통 1, 04bd는 통 2, c91e는 통 3에 있다. 통 배치는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="248" rx="12"/>
<circle class="kafka" cx="128" cy="28" r="9"/><text class="chip" x="214" y="28">색 원은 여행.mov 조각</text>
<rect class="box" x="18" y="50" width="114" height="174" rx="8"/><text class="big" x="75" y="70">통 1</text>
<rect class="box" x="143" y="50" width="114" height="174" rx="8"/><text class="big" x="200" y="70">통 2</text>
<rect class="box" x="268" y="50" width="114" height="174" rx="8"/><text class="big" x="325" y="70">통 3</text>
<circle class="kafka" cx="47" cy="108" r="18"/><use class="dp-toy" href="#dp-puzzle" x="32" y="93" width="30" height="30"/><text class="small" x="47" y="138">7f3a</text>
<rect class="box" x="85" y="90" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="88" y="93" width="30" height="30"/><text class="small" x="103" y="138">a90b</text>
<rect class="box" x="29" y="156" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="32" y="159" width="30" height="30"/><text class="small" x="47" y="204">51cd</text>
<rect class="box" x="85" y="156" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="88" y="159" width="30" height="30"/><text class="small" x="103" y="204">e274</text>
<rect class="box" x="154" y="90" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="157" y="93" width="30" height="30"/><text class="small" x="172" y="138">02fa</text>
<rect class="box" x="210" y="90" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="213" y="93" width="30" height="30"/><text class="small" x="228" y="138">c6b8</text>
<circle class="kafka" cx="172" cy="174" r="18"/><use class="dp-toy" href="#dp-puzzle" x="157" y="159" width="30" height="30"/><text class="small" x="172" y="204">04bd</text>
<rect class="box" x="210" y="156" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="213" y="159" width="30" height="30"/><text class="small" x="228" y="204">9e13</text>
<rect class="box" x="279" y="90" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="282" y="93" width="30" height="30"/><text class="small" x="297" y="138">4d77</text>
<circle class="kafka" cx="353" cy="108" r="18"/><use class="dp-toy" href="#dp-puzzle" x="338" y="93" width="30" height="30"/><text class="small" x="353" y="138">c91e</text>
<rect class="box" x="279" y="156" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="282" y="159" width="30" height="30"/><text class="small" x="297" y="204">b308</text>
<rect class="box" x="335" y="156" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="338" y="159" width="30" height="30"/><text class="small" x="353" y="204">6ac1</text>
<text class="big" x="200" y="240">⋮</text>
</svg>
<ol class="steps">
<li>통(bucket)은 조각을 모아 담는 1GB 묶음이에요</li>
<li>비슷한 때 올라온 조각을 함께 담아요</li>
<li>그래서 한 통에 여러 파일의 조각이 섞여요</li>
</ol>
<p class="more">통에 모아 담는 까닭은 <a href="{{ '/2026/12/16/dropbox-erasure-coding/' | relative_url }}">5편</a>에서 봐요 · 통 배치는 예시예요 · 참고: <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket (2016)</a></p>
</section>

<section class="slide">
<h3>자리표를 보면 조각이 든 통을 알아요</h3>
<svg class="dg" viewBox="0 0 400 244" role="img" aria-label="여행.mov 순서표에서 두 번째 이름표 c91e를 읽는다. 보관소는 자리표에서 c91e를 찾아 통 3에서 그 조각을 꺼낸다. 이름표와 통 번호는 예시다.">
<defs><marker id="db10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="232" rx="12"/>
<text class="label center" x="200" y="28">여행.mov 순서표</text>
<rect class="box" x="30" y="46" width="104" height="30" rx="6"/><text class="chip" x="82" y="61">1번 7f3a</text>
<rect class="kafka" x="148" y="46" width="104" height="30" rx="6"/><text class="chip" x="200" y="61">2번 c91e</text>
<rect class="box" x="266" y="46" width="104" height="30" rx="6"/><text class="chip" x="318" y="61">3번 04bd</text>
<path class="line" d="M200,80 L152,124" marker-end="url(#db10)"/>
<text class="chip" x="252" y="103">c91e 찾기</text>
<rect class="box" x="26" y="128" width="154" height="92" rx="8"/>
<text class="label center" x="103" y="150">보관소의 자리표</text>
<rect class="kafka" x="38" y="170" width="130" height="32" rx="6"/><text class="chip" x="103" y="186">c91e → 통 3</text>
<text class="chip" x="226" y="166">꺼내기</text>
<path class="line" d="M184,186 L268,186" marker-end="url(#db10)"/>
<rect class="box" x="272" y="128" width="102" height="92" rx="8"/>
<text class="label center" x="323" y="150">통 3</text>
<circle class="kafka" cx="301" cy="186" r="18"/><use class="dp-toy" href="#dp-puzzle" x="286" y="171" width="30" height="30"/>
<text class="chip" x="346" y="186">c91e</text>
</svg>
<ol class="steps">
<li>순서표의 두 번째 이름표는 c91e예요 (예시)</li>
<li>보관소는 자리표(Block Index)에서 c91e를 찾아요</li>
<li>보관소는 통 3에서 두 번째 조각을 꺼내요</li>
</ol>
<p class="more">자리표에는 통이 속한 저장 묶음(cell)과 손상 확인 값(checksum)도 적어요 · 참고: <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket (2016)</a></p>
</section>

<section class="slide">
<h3>조각을 다른 통에 옮기면 자리표만 바꿔요</h3>
<svg class="dg" viewBox="0 0 400 224" role="img" aria-label="보관소가 조각 c91e를 통 3에서 통 2로 옮긴 예시다. 자리표의 통 번호만 3에서 2로 바뀌고 여행.mov 순서표의 두 번째 이름표는 여전히 c91e다.">
<rect class="line" x="6" y="6" width="388" height="102" rx="12"/>
<use class="dp-toy" href="#dp-warehouse" x="18" y="14" width="24" height="24"/><text class="label center" x="200" y="26">조각을 옮기기 전</text>
<text class="chip" x="106" y="52">여행.mov 순서표</text><text class="chip" x="296" y="52">자리표</text>
<rect class="box" x="18" y="66" width="176" height="30" rx="6"/><text class="chip" x="106" y="81">7f3a · c91e · 04bd</text>
<rect class="box" x="210" y="66" width="172" height="30" rx="6"/><text class="chip" x="296" y="81">c91e → 통 3</text>
<rect class="line" x="6" y="116" width="388" height="102" rx="12"/>
<use class="dp-toy" href="#dp-warehouse" x="18" y="124" width="24" height="24"/><text class="label center" x="200" y="136">조각을 옮긴 뒤</text>
<text class="chip" x="106" y="162">여행.mov 순서표</text><text class="chip" x="296" y="162">자리표</text>
<rect class="box" x="18" y="176" width="176" height="30" rx="6"/><text class="chip" x="106" y="191">7f3a · c91e · 04bd</text>
<rect class="new" x="210" y="176" width="172" height="30" rx="6"/><text class="chip" x="296" y="191">c91e → 통 2</text>
<path class="rule" d="M12,112 L388,112"/>
</svg>
<ol class="steps">
<li>보관소가 c91e를 통 2로 옮겼어요 (예시)</li>
<li>자리표에서 c91e의 통 번호를 2로 고쳐요</li>
<li>여전히 두 번째 조각이니 순서표는 그대로예요</li>
</ol>
<p class="more">참고: <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket (2016)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">올리기: 조각부터 넣고 순서표를 적어요</h2>

<section class="slide">
<h3>앱은 보관소에 없는 조각만 올려요</h3>
<svg class="dg" viewBox="0 0 400 296" role="img" aria-label="순서 그림. 보관소에 세 조각이 모두 없는 예시다. 1 Dropbox 앱이 조각 3개를 접수 서버에 보낸다. 2 접수 서버가 조각 보관소에 넣는다. 3 보관소가 자리표에 자리를 적는다. 4 보관소가 접수 서버에 다 넣었다고 답한다. 5 접수 서버가 앱에 저장됐다고 답한다">
<defs><marker id="db3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="284" rx="12"/>
<circle class="me" cx="56" cy="36" r="24"/><use class="dp-toy" href="#dp-laptop" x="36.5" y="16.5" width="39" height="39"/>
<rect class="box" x="172" y="12" width="48" height="48" rx="12"/><use class="dp-toy" href="#dp-server" x="176.5" y="16.5" width="39" height="39"/>
<rect class="box" x="312" y="12" width="48" height="48" rx="12"/><use class="dp-toy" href="#dp-warehouse" x="316.5" y="16.5" width="39" height="39"/>
<text class="big" x="56" y="76">앱</text><text class="big" x="196" y="76">접수 서버</text><text class="big" x="336" y="76">조각 보관소</text>
<path class="line dash" d="M56,92 L56,282"/>
<path class="line dash" d="M196,92 L196,282"/>
<path class="line dash" d="M336,92 L336,282"/>
<text class="chip" x="126" y="112">① 없는 조각 3개</text>
<path class="line" d="M60,126 L190,126" marker-end="url(#db3)"/>
<text class="chip" x="266" y="150">② 넣어요</text>
<path class="line" d="M200,164 L330,164" marker-end="url(#db3)"/>
<rect class="box" x="278" y="178" width="114" height="28" rx="6"/><text class="chip" x="335" y="192">③ 자리표에 적어요</text>
<text class="chip" x="266" y="222">④ 넣었어요</text>
<path class="line" d="M332,236 L202,236" marker-end="url(#db3)"/>
<text class="chip" x="126" y="260">⑤ 저장됐어요</text>
<path class="line" d="M192,274 L62,274" marker-end="url(#db3)"/>
<circle class="packet" r="5"><animateMotion dur="4s" repeatCount="indefinite" path="M60,126 L196,126 L196,164 L336,164 L336,236 L196,236 L196,274 L60,274"/></circle>
</svg>
<ol class="steps">
<li>이번엔 세 조각이 다 없어서 전부 올려요 (예시)</li>
<li>접수 서버(Block Server)가 조각을 받아요</li>
<li>조각 보관소는 디스크에 다 쓰고 답해요</li>
</ol>
<p class="more">올리기 전에 필요한 조각을 먼저 묻는 순서는 <a href="{{ '/2026/12/16/dropbox-blocks/' | relative_url }}">1편</a>에서 봤어요 · 순서표 담당은 조각이 있는지와 사용 권한을 확인해요 · 접수 서버는 조각을 암호화(남이 못 읽게 바꾸기)해요 · 다른 지역으로 보내는 일은 <a href="{{ '/2026/12/16/dropbox-zones/' | relative_url }}">4편</a> · 참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Streaming File Synchronization (2014)</a> · <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket (2016)</a> · <a href="https://assets.dropbox.com/www/en-us/business/solutions/solutions/dfb_security_whitepaper.pdf">Dropbox 보안 백서</a></p>
</section>

<section class="slide">
<h3>다 넣은 뒤에 장부에 적어요</h3>
<svg class="dg" viewBox="0 0 400 252" role="img" aria-label="순서 그림. 6 Dropbox 앱이 순서표 담당에게 이름표 7f3a, c91e, 04bd의 순서표를 적어 달라고 한다. 7 순서표 담당이 장부에 새 줄을 적는다. 8 순서표 담당이 앱에 완료를 알린다. 이름표 값은 설명용 예시다">
<defs><marker id="db4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="240" rx="12"/>
<circle class="me" cx="70" cy="36" r="24"/><use class="dp-toy" href="#dp-laptop" x="50.5" y="16.5" width="39" height="39"/>
<circle class="kafka" cx="320" cy="36" r="24"/><use class="dp-toy" href="#dp-clipboard-list" x="300.5" y="16.5" width="39" height="39"/>
<text class="big" x="70" y="76">앱</text><text class="big" x="320" y="76">순서표 담당</text>
<path class="line dash" d="M70,92 L70,238"/>
<path class="line dash" d="M320,92 L320,238"/>
<text class="chip" x="195" y="108">⑥ 순서표를 적어 주세요</text>
<text class="chip" x="195" y="126">7f3a·c91e·04bd</text>
<path class="line" d="M74,142 L314,142" marker-end="url(#db4)"/>
<rect class="kafka" x="256" y="158" width="128" height="28" rx="6"/><text class="chip" x="320" y="172">⑦ 새 줄 적어요</text>
<text class="chip" x="195" y="208">⑧ 끝났어요</text>
<path class="line" d="M316,222 L76,222" marker-end="url(#db4)"/>
<circle class="packet" r="5"><animateMotion dur="3s" repeatCount="indefinite" path="M74,142 L320,142 L320,222 L76,222"/></circle>
</svg>
<ol class="steps">
<li>담당은 조각이 다 있을 때 줄을 적어요</li>
<li>다른 기기는 새 줄을 보고 파일을 찾아요</li>
</ol>
<p class="more">참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Streaming File Synchronization (2014)</a></p>
</section>

<section class="slide">
<h3>순서표부터 적으면 없는 조각을 가리켜요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="조각 1번과 2번만 올라간 채 인터넷이 끊긴 상황의 비교. 위 가정에서는 순서표에 1, 2, 3번이 이미 적혀 있어 집 컴퓨터가 3번을 찾지 못해 파일을 못 맞춘다. 아래 조각부터 넣는 방식에서는 장부에 새 줄이 없어 집 컴퓨터에는 반쪽짜리 새 파일이 보이지 않는다">
<rect class="line" x="6" y="6" width="388" height="154" rx="12"/>
<text class="big" x="200" y="28">순서표부터 적으면 (가정)</text>
<circle class="kafka" cx="62" cy="80" r="24"/><use class="dp-toy" href="#dp-clipboard-list" x="42.5" y="60.5" width="39" height="39"/><text class="chip" x="62" y="122">1·2·3 적힘</text>
<rect class="box" x="134" y="62" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="137" y="65" width="30" height="30"/><text class="chip" x="152" y="112">1번</text>
<rect class="box" x="182" y="62" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="185" y="65" width="30" height="30"/><text class="chip" x="200" y="112">2번</text>
<circle class="bad" cx="248" cy="80" r="18"/><use class="ic" href="#i-x" x="237" y="69" width="22" height="22"/><text class="alert" x="248" y="112">3번 없음</text>
<circle class="bad" cx="338" cy="80" r="24"/><use class="dp-toy" href="#dp-monitor" x="318.5" y="60.5" width="39" height="39"/><text class="alert" x="338" y="122">못 맞춰요</text>
<text class="small" x="200" y="144">3번을 올리기 전에 끊겼어요</text>
<rect class="line" x="6" y="170" width="388" height="154" rx="12"/>
<text class="big" x="200" y="192">조각부터 넣으면</text>
<rect class="box" x="38" y="220" width="48" height="48" rx="12"/><use class="dp-toy" href="#dp-clipboard-list" x="42.5" y="224.5" width="39" height="39"/><text class="chip" x="62" y="286">장부에 새 줄 없음</text>
<rect class="box" x="134" y="226" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="137" y="229" width="30" height="30"/><text class="chip" x="152" y="276">1번</text>
<rect class="box" x="182" y="226" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="185" y="229" width="30" height="30"/><text class="chip" x="200" y="276">2번</text>
<circle class="line dash" cx="248" cy="244" r="18"/><text class="chip" x="248" y="276">아직</text>
<rect class="box" x="314" y="220" width="48" height="48" rx="12"/><use class="dp-toy" href="#dp-monitor" x="318.5" y="224.5" width="39" height="39"/><text class="chip" x="338" y="286">새 파일 안 보여요</text>
<path class="rule" d="M12,165 L388,165"/>
</svg>
<ol class="steps">
<li>순서표부터 적으면 3번을 못 찾아요</li>
<li>줄이 없으면 집 컴퓨터는 새 파일을 몰라요</li>
<li>노트북이 다시 연결되면 3번을 마저 올려요</li>
</ol>
<p class="more">큰 파일은 장부에 적히기 전부터 올라온 조각을 다른 컴퓨터가 미리 받아 두기도 해요 (streaming sync) · 참고: <a href="https://assets.dropbox.com/www/en-us/business/solutions/solutions/dfb_security_whitepaper.pdf">Dropbox 보안 백서</a> · <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Streaming File Synchronization (2014)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">순서표: 새 줄만 붙여요</h2>

<section class="slide">
<h3>이름만 바꾸면 조각은 안 올려요</h3>
<svg class="dg" viewBox="0 0 400 310" role="img" aria-label="순서 그림. 1 내가 노트북의 Dropbox 앱에서 여행.mov의 이름을 제주.mov로 바꾼다. 2 앱이 순서표 담당에게 여행.mov는 지웠다고 알린다. 3 앱이 제주.mov의 이름표 7f3a, c91e, 04bd를 적어 달라고 한다. 4 담당은 셋 다 이미 있는 조각임을 확인한다. 5 담당이 앱에 적었다고 답한다. 조각은 오가지 않는다">
<defs><marker id="db5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="298" rx="12"/>
<circle class="me" cx="46" cy="36" r="22"/><use class="dp-toy" href="#dp-user-round" x="28" y="18" width="36" height="36"/>
<rect class="box" x="138" y="14" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-laptop" x="142" y="18" width="36" height="36"/>
<circle class="kafka" cx="320" cy="36" r="22"/><use class="dp-toy" href="#dp-clipboard-list" x="302" y="18" width="36" height="36"/>
<text class="big" x="46" y="76">나</text><text class="big" x="160" y="76">Dropbox 앱</text><text class="big" x="320" y="76">순서표 담당</text>
<path class="line dash" d="M46,92 L46,296"/>
<path class="line dash" d="M160,92 L160,296"/>
<path class="line dash" d="M320,92 L320,296"/>
<text class="chip" x="103" y="112">① 이름 바꿔요</text>
<path class="line" d="M50,126 L154,126" marker-end="url(#db5)"/>
<text class="chip" x="240" y="142">② 여행.mov는 지웠어요</text>
<path class="line" d="M164,156 L314,156" marker-end="url(#db5)"/>
<text class="chip" x="240" y="176">③ 제주.mov를 적어 주세요</text>
<text class="chip" x="240" y="194">7f3a·c91e·04bd</text>
<path class="line" d="M164,208 L314,208" marker-end="url(#db5)"/>
<rect class="box" x="256" y="224" width="128" height="28" rx="6"/><text class="chip" x="320" y="238">④ 셋 다 있네요</text>
<text class="chip" x="240" y="270">⑤ 적었어요</text>
<path class="line" d="M316,284 L166,284" marker-end="url(#db5)"/>
<circle class="packet" r="5"><animateMotion dur="4s" repeatCount="indefinite" path="M50,126 L160,126 L160,156 L320,156 L320,208 L320,284 L166,284"/></circle>
</svg>
<ol class="steps">
<li>앱이 내 컴퓨터에서 바뀐 이름을 알아채요</li>
<li>세 조각이 다 있어서 다시 올릴 게 없어요</li>
</ol>
<p class="more">옛 동기화 앱은 이름 바꾸기를 지움과 더함으로 적었어요(2020년 글) · 지금 컴퓨터 앱은 옮기기를 한 번에 처리해요 · 순서는 2014년 방식에 이어 그렸어요 · 참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Streaming File Synchronization (2014)</a> · <a href="https://dropbox.tech/infrastructure/rewriting-the-heart-of-our-sync-engine">Rewriting the heart of our sync engine (2020)</a></p>
</section>

<section class="slide">
<h3>장부에 줄만 붙고 조각은 그대로예요</h3>
<svg class="dg" viewBox="0 0 400 310" role="img" aria-label="순서표 장부에 101번 줄 여행.mov와 조각 7f3a, c91e, 04bd가 있다. 이름을 바꾸면 102번 줄에 여행.mov를 지웠다고 적고 103번 줄에 제주.mov와 같은 조각 이름표 세 개를 적는다. 조각 보관소의 조각 세 개는 그대로다. 번호는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="298" rx="12"/>
<circle class="kafka" cx="40" cy="36" r="20"/><use class="dp-toy" href="#dp-clipboard-list" x="23.5" y="19.5" width="33" height="33"/><text class="label" x="70" y="36">순서표 장부</text>
<rect class="box" x="16" y="66" width="368" height="34" rx="6"/><text class="chip" x="200" y="83">101 · 여행.mov · 7f3a c91e 04bd</text>
<rect class="bad" x="16" y="108" width="368" height="34" rx="6"/><text class="chip" x="200" y="125">102 · 여행.mov · 지웠어요</text>
<rect class="new" x="16" y="150" width="368" height="34" rx="6"/><text class="chip" x="200" y="167">103 · 제주.mov · 7f3a c91e 04bd</text>
<rect class="box" x="30" y="216" width="52" height="52" rx="13"/><use class="dp-toy" href="#dp-warehouse" x="34.5" y="220.5" width="43" height="43"/><text class="chip" x="56" y="284">보관소</text>
<rect class="box" x="120" y="222" width="40" height="40" rx="10"/><use class="dp-toy" href="#dp-puzzle" x="123.5" y="225.5" width="33" height="33"/><text class="chip" x="140" y="284">7f3a</text>
<rect class="box" x="180" y="222" width="40" height="40" rx="10"/><use class="dp-toy" href="#dp-puzzle" x="183.5" y="225.5" width="33" height="33"/><text class="chip" x="200" y="284">c91e</text>
<rect class="box" x="240" y="222" width="40" height="40" rx="10"/><use class="dp-toy" href="#dp-puzzle" x="243.5" y="225.5" width="33" height="33"/><text class="chip" x="260" y="284">04bd</text>
<text class="big" x="338" y="242">그대로</text>
</svg>
<ol class="steps">
<li>102번 줄은 여행.mov를 지웠다는 기록이에요</li>
<li>103번 줄은 새 이름에 같은 이름표를 적어요</li>
<li>조각 보관소는 아무것도 안 옮겨요</li>
</ol>
</section>

<section class="slide">
<h3>고치면 옛 줄은 두고 새 줄을 붙여요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="위아래 비교 그림. 위의 비교용 가정은 103번 줄의 c91e를 e5a2로 고쳐 써서 고치기 전 순서가 사라진다. 아래는 103번 줄을 그대로 두고 조각이 7f3a, e5a2, 04bd인 104번 줄을 붙여 두 모습이 모두 남는다. 번호와 이름표는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="112" rx="12"/>
<use class="dp-toy" href="#dp-clipboard-list" x="18" y="16" width="24" height="24"/><text class="label center" x="200" y="28">옛 줄을 고쳐 쓰면 (비교용 가정)</text>
<rect class="box" x="16" y="48" width="52" height="34" rx="6"/><text class="chip" x="42" y="65">103</text><rect class="box" x="74" y="48" width="96" height="34" rx="6"/><text class="chip" x="122" y="65">제주.mov</text><rect class="box" x="178" y="48" width="62" height="34" rx="6"/><text class="chip" x="209" y="65">7f3a</text><rect class="bad" x="248" y="48" width="62" height="34" rx="6"/><text class="chip" x="279" y="65">e5a2</text><rect class="box" x="318" y="48" width="62" height="34" rx="6"/><text class="chip" x="349" y="65">04bd</text>
<text class="alert" x="200" y="102">c91e였던 모습이 사라져요</text>
<rect class="line" x="6" y="130" width="388" height="154" rx="12"/>
<use class="dp-toy" href="#dp-clipboard-list" x="18" y="140" width="24" height="24"/><text class="label center" x="200" y="152">새 줄을 붙이면</text>
<rect class="box" x="16" y="170" width="52" height="34" rx="6"/><text class="chip" x="42" y="187">103</text><rect class="box" x="74" y="170" width="96" height="34" rx="6"/><text class="chip" x="122" y="187">제주.mov</text><rect class="box" x="178" y="170" width="62" height="34" rx="6"/><text class="chip" x="209" y="187">7f3a</text><rect class="box" x="248" y="170" width="62" height="34" rx="6"/><text class="chip" x="279" y="187">c91e</text><rect class="box" x="318" y="170" width="62" height="34" rx="6"/><text class="chip" x="349" y="187">04bd</text>
<rect class="box" x="16" y="212" width="52" height="34" rx="6"/><text class="chip" x="42" y="229">104</text><rect class="box" x="74" y="212" width="96" height="34" rx="6"/><text class="chip" x="122" y="229">제주.mov</text><rect class="box" x="178" y="212" width="62" height="34" rx="6"/><text class="chip" x="209" y="229">7f3a</text><rect class="new" x="248" y="212" width="62" height="34" rx="6"/><text class="chip" x="279" y="229">e5a2</text><rect class="box" x="318" y="212" width="62" height="34" rx="6"/><text class="chip" x="349" y="229">04bd</text>
<text class="small" x="200" y="266">두 모습이 다 남아요</text>
<path class="rule" d="M12,124 L388,124"/>
</svg>
<ol class="steps">
<li>파일 크기는 그대로 두고 2번 부분을 고쳤어요</li>
<li>두 번째 이름표가 c91e에서 e5a2로 바뀌어요</li>
<li>옛 줄이 남아야 예전 모습을 알 수 있어요</li>
</ol>
<p class="more">중간에 끼워 넣으면 뒤 조각도 바뀔 수 있어요 (<a href="{{ '/2026/12/16/dropbox-blocks/' | relative_url }}">1편</a>) · 다른 컴퓨터가 새 줄만 받는 법은 <a href="{{ '/2026/12/16/dropbox-sync/' | relative_url }}">3편</a> · 참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Streaming File Synchronization (2014)</a></p>
</section>

<section class="slide">
<h3>두 버전은 같은 조각을 함께 써요</h3>
<svg class="dg" viewBox="0 0 400 310" role="img" aria-label="두 버전을 남기는 방법의 비교. 위 가정은 12MB 파일 통째 사본 두 벌이라 24MB다. 아래 조각 방식은 7f3a, c91e, e5a2, 04bd 네 조각이라 16MB다. 7f3a와 04bd는 103번 줄과 104번 줄이 함께 쓴다. 크기는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="134" rx="12"/>
<text class="big" x="200" y="28">통째 사본 두 벌 (가정)</text>
<rect class="box" x="30" y="54" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="33" y="57" width="30" height="30"/>
<rect class="box" x="70" y="54" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="73" y="57" width="30" height="30"/>
<rect class="box" x="110" y="54" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="113" y="57" width="30" height="30"/>
<rect class="box" x="254" y="54" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="257" y="57" width="30" height="30"/>
<rect class="box" x="294" y="54" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="297" y="57" width="30" height="30"/>
<rect class="box" x="334" y="54" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="337" y="57" width="30" height="30"/>
<text class="chip" x="88" y="106">103번 줄 12MB</text><text class="chip" x="312" y="106">104번 줄 12MB</text>
<text class="alert" x="200" y="126">모두 24MB (예시)</text>
<rect class="line" x="6" y="150" width="388" height="154" rx="12"/>
<text class="big" x="200" y="172">조각으로 남기면</text>
<rect class="box" x="42" y="194" width="40" height="40" rx="10"/><use class="dp-toy" href="#dp-puzzle" x="45.5" y="197.5" width="33" height="33"/><text class="chip" x="62" y="248">7f3a</text><text class="small" x="62" y="268">둘 다</text>
<rect class="box" x="134" y="194" width="40" height="40" rx="10"/><use class="dp-toy" href="#dp-puzzle" x="137.5" y="197.5" width="33" height="33"/><text class="chip" x="154" y="248">c91e</text><text class="small" x="154" y="268">103번만</text>
<circle class="new" cx="246" cy="214" r="20"/><use class="dp-toy" href="#dp-puzzle" x="229.5" y="197.5" width="33" height="33"/><text class="chip" x="246" y="248">e5a2</text><text class="small" x="246" y="268">104번만</text>
<rect class="box" x="318" y="194" width="40" height="40" rx="10"/><use class="dp-toy" href="#dp-puzzle" x="321.5" y="197.5" width="33" height="33"/><text class="chip" x="338" y="248">04bd</text><text class="small" x="338" y="268">둘 다</text>
<text class="chip" x="200" y="292">모두 16MB (예시)</text>
<path class="rule" d="M12,145 L388,145"/>
</svg>
<ol class="steps">
<li>고쳐도 옛 조각 c91e에는 덮어쓰지 않아요</li>
<li>고친 내용은 새 조각 e5a2로 따로 넣어요</li>
<li>안 고친 1번과 3번은 두 줄이 같이 써요</li>
</ol>
<p class="more">크기는 예시이고 안전을 위한 사본은 뺐어요 (<a href="{{ '/2026/12/16/dropbox-erasure-coding/' | relative_url }}">5편</a>) · 참고: <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket (2016)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">이전 버전 복원: 옛 줄로 되돌려요</h2>

<section class="slide">
<h3>옛 줄대로 맞추면 예전 파일이 돼요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="순서 그림. 1 내가 103번 줄을 고른다. 2 보관소의 조각 가운데 그 줄의 7f3a, c91e, 04bd만 쓴다. e5a2는 쓰지 않는다. 3 조각을 순서대로 맞추면 고치기 전 제주.mov가 된다">
<defs><marker id="db7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="278" rx="12"/>
<circle class="me" cx="46" cy="40" r="22"/><use class="dp-toy" href="#dp-user-round" x="28" y="22" width="36" height="36"/>
<text class="chip" x="46" y="76">나</text>
<text class="chip" x="122" y="22">① 골라요</text>
<path class="line" d="M72,40 L170,40" marker-end="url(#db7)"/>
<rect class="kafka" x="174" y="22" width="208" height="36" rx="8"/><text class="chip" x="278" y="40">103번 줄 · 제주.mov</text>
<path class="line" d="M230,62 L170,94" marker-end="url(#db7)"/>
<rect class="box" x="48" y="100" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-puzzle" x="52" y="104" width="36" height="36"/><text class="chip" x="70" y="158">7f3a</text>
<rect class="box" x="118" y="100" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-puzzle" x="122" y="104" width="36" height="36"/><text class="chip" x="140" y="158">c91e</text>
<rect class="box" x="188" y="100" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-puzzle" x="192" y="104" width="36" height="36"/><text class="chip" x="210" y="158">04bd</text>
<circle class="line dash" cx="326" cy="122" r="22"/><text class="chip" x="326" y="158">e5a2는 안 써요</text>
<text class="chip" x="140" y="180">② 세 조각만 써요</text>
<path class="line" d="M140,192 L140,226" marker-end="url(#db7)"/>
<rect class="new" x="60" y="230" width="280" height="38" rx="8"/><text class="chip" x="200" y="249">③ 고치기 전 제주.mov 완성</text>
</svg>
<ol class="steps">
<li>Dropbox 웹에서 복원할 버전을 골라요</li>
<li>옛 조각이 남아 있어 다시 맞출 수 있어요</li>
</ol>
<p class="more">복원할 때 서버 안의 동작은 공개 자료에 없어 순서표 구조로 설명한 그림이에요</p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>예전 버전은 정해진 기간만 남아요</h3>
<svg class="dg" viewBox="0 0 400 210" role="img" aria-label="버전 기록 기본 보관 기간은 Basic, Plus, Family 요금제에서 30일, Professional, Essentials, Business, Standard 요금제에서 180일, Business Plus, Advanced, Enterprise 요금제에서 365일이다.">
<rect class="line" x="6" y="6" width="388" height="198" rx="12"/>
<use class="dp-toy" href="#dp-calendar" x="28" y="14" width="24" height="24"/><text class="chip" x="200" y="28">Basic, Plus, Family</text>
<rect class="box" x="28" y="42" width="22" height="20" rx="4"/><text class="big" x="90" y="52">30일</text>
<text class="chip" x="200" y="90">Professional, Essentials, Business, Standard</text>
<rect class="box" x="28" y="104" width="131" height="20" rx="4"/><text class="big" x="200" y="114">180일</text>
<text class="chip" x="200" y="152">Business Plus, Advanced, Enterprise</text>
<rect class="box" x="28" y="166" width="266" height="20" rx="4"/><text class="big" x="340" y="176">365일</text>
</svg>
<ol class="steps">
<li>되돌릴 수 있는 기간은 요금제마다 달라요</li>
<li>일부 요금제는 추가 옵션으로 늘려요</li>
</ol>
<p class="more">2026년 12월 18일 확인 · 요금제별 기간: <a href="https://help.dropbox.com/delete-restore/version-history-overview">버전 기록</a> · <a href="https://help.dropbox.com/delete-restore/extended-version-history">추가 옵션</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 기간이 지나면 옛 조각도 지워지나요?</summary>
<p>A. 남은 줄이 가리키는 조각은 있어야 파일을 맞출 수 있어요. 예를 들어 7f3a는 새 줄도 써요. 기간 뒤에 조각을 언제 어떻게 지우는지는 공개 자료에서 못 찾았어요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>영구 삭제한 파일은 못 되살려요</h3>
<svg class="dg" viewBox="0 0 400 236" role="img" aria-label="좌우 비교 그림. 왼쪽은 그냥 지운 파일로 보관 기간 안에 되살리면 다시 보인다. 오른쪽은 영구 삭제한 파일로 되살릴 수 없다">
<defs><marker id="db11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="190" height="224" rx="12"/>
<text class="big" x="101" y="30">그냥 지우면</text>
<circle class="line dash" cx="101" cy="74" r="24"/><use class="dp-toy" href="#dp-puzzle" x="81.5" y="54.5" width="39" height="39"/>
<text class="chip" x="101" y="116">기간 안에 되살리기</text>
<path class="line" d="M101,128 L101,152" marker-end="url(#db11)"/>
<circle class="new" cx="101" cy="178" r="24"/><use class="dp-toy" href="#dp-puzzle" x="81.5" y="158.5" width="39" height="39"/>
<text class="chip" x="101" y="214">다시 보여요</text>
<rect class="line" x="204" y="6" width="190" height="224" rx="12"/>
<text class="big" x="299" y="30">영구 삭제하면</text>
<circle class="bad" cx="299" cy="126" r="30"/><use class="ic" href="#i-x" x="279" y="106" width="40" height="40"/>
<text class="alert" x="299" y="178">되살릴 수 없어요</text>
<path class="rule" d="M200,12 L200,228"/>
</svg>
<ol class="steps">
<li>그냥 지운 파일은 기간 안에 되살려요</li>
<li>영구 삭제는 지운 파일 목록에서도 없애요</li>
</ol>
<p class="more">참고: <a href="https://help.dropbox.com/delete-restore/deleted-files">지운 파일</a> · <a href="https://help.dropbox.com/delete-restore/version-history-overview">버전 기록</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정리: 전체 흐름과 대가</h2>

<section class="slide">
<h3>폰에서 파일을 열면 앱이 순서표를 받아요</h3>
<svg class="dg" viewBox="0 0 400 232" role="img" aria-label="조각이 하나도 없는 폰이 제주.mov를 처음 여는 순서 그림. 1 폰이 순서표 담당에게 제주.mov의 순서를 묻는다. 2 담당이 순서 7f3a, e5a2, 04bd를 알려 준다">
<defs><marker id="db8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="220" rx="12"/>
<circle class="me" cx="70" cy="36" r="24"/><use class="dp-toy" href="#dp-smartphone" x="50.5" y="16.5" width="39" height="39"/>
<circle class="kafka" cx="320" cy="36" r="24"/><use class="dp-toy" href="#dp-clipboard-list" x="300.5" y="16.5" width="39" height="39"/>
<text class="big" x="70" y="76">폰</text><text class="big" x="320" y="76">순서표 담당</text>
<path class="line dash" d="M70,92 L70,218"/>
<path class="line dash" d="M320,92 L320,218"/>
<text class="chip" x="195" y="112">① 제주.mov 순서는?</text>
<path class="line" d="M74,126 L314,126" marker-end="url(#db8)"/>
<text class="chip" x="195" y="158">② 이 순서예요</text>
<text class="chip" x="195" y="176">7f3a·e5a2·04bd</text>
<path class="line" d="M316,190 L76,190" marker-end="url(#db8)"/>
<circle class="packet" r="5"><animateMotion dur="3s" repeatCount="indefinite" path="M74,126 L320,126 L320,190 L76,190"/></circle>
</svg>
<ol class="steps">
<li>이 폰에는 아직 조각이 하나도 없어요</li>
<li>담당은 104번 줄의 순서표를 보내요 (예시)</li>
</ol>
<p class="more">폰이 바뀐 걸 아는 방법은 <a href="{{ '/2026/12/16/dropbox-sync/' | relative_url }}">3편</a>에서 봐요 · 참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Streaming File Synchronization (2014)</a></p>
</section>

<section class="slide">
<h3>접수 서버가 확인하고 조각을 내줘요</h3>
<svg class="dg" viewBox="0 0 400 372" role="img" aria-label="순서 그림. 3 폰이 접수 서버에 세 조각을 달라고 한다. 4 접수 서버가 받을 권한이 있는지 확인한다. 5 접수 서버가 조각 보관소에 조각을 달라고 한다. 6 보관소가 자리표로 통을 찾는다. 7 보관소가 조각을 접수 서버에 보낸다. 8 접수 서버가 폰에 보낸다. 9 폰이 순서대로 맞춘다">
<defs><marker id="db9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="360" rx="12"/>
<circle class="me" cx="56" cy="36" r="24"/><use class="dp-toy" href="#dp-smartphone" x="36.5" y="16.5" width="39" height="39"/>
<rect class="box" x="172" y="12" width="48" height="48" rx="12"/><use class="dp-toy" href="#dp-server" x="176.5" y="16.5" width="39" height="39"/>
<rect class="box" x="312" y="12" width="48" height="48" rx="12"/><use class="dp-toy" href="#dp-warehouse" x="316.5" y="16.5" width="39" height="39"/>
<text class="big" x="56" y="76">폰</text><text class="big" x="196" y="76">접수 서버</text><text class="big" x="336" y="76">조각 보관소</text>
<path class="line dash" d="M56,92 L56,358"/>
<path class="line dash" d="M196,92 L196,358"/>
<path class="line dash" d="M336,92 L336,358"/>
<text class="chip" x="126" y="112">③ 세 조각 주세요</text>
<path class="line" d="M60,126 L190,126" marker-end="url(#db9)"/>
<rect class="box" x="146" y="140" width="100" height="28" rx="6"/><text class="chip" x="196" y="154">④ 권한 확인</text>
<text class="chip" x="266" y="186">⑤ 조각 주세요</text>
<path class="line" d="M200,200 L330,200" marker-end="url(#db9)"/>
<rect class="box" x="280" y="214" width="112" height="28" rx="6"/><text class="chip" x="336" y="228">⑥ 통을 찾아요</text>
<text class="chip" x="266" y="258">⑦ 세 조각</text>
<path class="line" d="M332,272 L202,272" marker-end="url(#db9)"/>
<text class="chip" x="126" y="296">⑧ 세 조각</text>
<path class="line" d="M192,310 L62,310" marker-end="url(#db9)"/>
<rect class="new" x="10" y="326" width="132" height="28" rx="6"/><text class="chip" x="76" y="340">⑨ 순서대로 맞춰요</text>
<circle class="packet" r="5"><animateMotion dur="4s" repeatCount="indefinite" path="M60,126 L196,126 L196,200 L336,200 L336,272 L196,272 L196,310 L62,310"/></circle>
</svg>
<ol class="steps">
<li>접수 서버는 내가 받아도 되는지 봐요 (권한)</li>
<li>조각 보관소는 자리표를 보고 조각을 꺼내요</li>
</ol>
<p class="more">받는 순서는 컴퓨터용 앱 자료를 따랐어요 · 참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Streaming File Synchronization (2014)</a> · <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Inside the Magic Pocket (2016)</a></p>
</section>

<section class="slide">
<h3>순서표나 조각을 잃으면 못 맞춰요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="왼쪽은 순서표를 잃은 경우로 조각은 있지만 어느 파일의 몇 번째인지 모른다. 오른쪽은 조각을 잃은 경우로 순서표에 이름표는 있지만 꺼낼 내용이 없다">
<rect class="line" x="6" y="6" width="190" height="208" rx="12"/>
<text class="big" x="101" y="30">순서표를 잃으면</text>
<circle class="bad" cx="101" cy="76" r="24"/><use class="ic" href="#i-x" x="85" y="60" width="32" height="32"/><text class="alert" x="101" y="114">순서표 없음</text>
<rect class="box" x="35" y="132" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="38" y="135" width="30" height="30"/>
<rect class="box" x="83" y="132" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="86" y="135" width="30" height="30"/>
<rect class="box" x="131" y="132" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-puzzle" x="134" y="135" width="30" height="30"/>
<text class="chip" x="101" y="194">무슨 파일인지 몰라요</text>
<rect class="line" x="204" y="6" width="190" height="208" rx="12"/>
<text class="big" x="299" y="30">조각을 잃으면</text>
<circle class="kafka" cx="299" cy="76" r="24"/><use class="dp-toy" href="#dp-clipboard-list" x="279.5" y="56.5" width="39" height="39"/><text class="chip" x="299" y="114">순서표는 있음</text>
<circle class="bad" cx="251" cy="150" r="18"/><use class="ic" href="#i-x" x="240" y="139" width="22" height="22"/>
<circle class="bad" cx="299" cy="150" r="18"/><use class="ic" href="#i-x" x="288" y="139" width="22" height="22"/>
<circle class="bad" cx="347" cy="150" r="18"/><use class="ic" href="#i-x" x="336" y="139" width="22" height="22"/>
<text class="chip" x="299" y="194">맞출 내용이 없어요</text>
<path class="rule" d="M200,12 L200,212"/>
</svg>
<ol class="steps">
<li>둘로 나눈 대가로 지킬 것도 둘이에요</li>
<li>하나만 남아서는 파일을 못 만들어요</li>
</ol>
</section>

<section class="slide">
<h3>그래서 둘 다 여러 벌을 둬요</h3>
<svg class="dg" viewBox="0 0 400 244" role="img" aria-label="왼쪽은 순서표 장부를 묶음 1과 묶음 2로 나눠 담고 묶음마다 여러 벌을 둔 모습이다. 오른쪽은 조각을 서부 보관소와 중부 보관소에 모두 둔 모습이다. 묶음 수와 벌 수, 지역 이름은 설명용 예시다">
<rect class="line" x="6" y="6" width="190" height="232" rx="12"/>
<text class="big" x="101" y="30">순서표 장부</text>
<text class="chip" x="56" y="62">묶음 1</text><text class="chip" x="146" y="62">묶음 2</text>
<circle class="kafka" cx="56" cy="98" r="18"/><use class="dp-toy" href="#dp-clipboard-list" x="41" y="83" width="30" height="30"/><circle class="kafka" cx="146" cy="98" r="18"/><use class="dp-toy" href="#dp-clipboard-list" x="131" y="83" width="30" height="30"/>
<circle class="kafka" cx="56" cy="146" r="18"/><use class="dp-toy" href="#dp-clipboard-list" x="41" y="131" width="30" height="30"/><circle class="kafka" cx="146" cy="146" r="18"/><use class="dp-toy" href="#dp-clipboard-list" x="131" y="131" width="30" height="30"/>
<text class="small" x="101" y="190">⋮</text>
<text class="chip" x="101" y="218">나눠 담고 여러 벌</text>
<rect class="line" x="204" y="6" width="190" height="232" rx="12"/>
<text class="big" x="299" y="30">조각</text>
<text class="chip" x="254" y="62">서부</text><text class="chip" x="344" y="62">중부</text>
<rect class="box" x="236" y="80" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-warehouse" x="239" y="83" width="30" height="30"/><rect class="box" x="326" y="80" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-warehouse" x="329" y="83" width="30" height="30"/>
<circle class="new" cx="254" cy="146" r="18"/><use class="dp-toy" href="#dp-puzzle" x="239" y="131" width="30" height="30"/><circle class="new" cx="344" cy="146" r="18"/><use class="dp-toy" href="#dp-puzzle" x="329" y="131" width="30" height="30"/>
<text class="chip" x="299" y="218">지역 두 곳 이상</text>
<path class="rule" d="M200,12 L200,236"/>
</svg>
<ol class="steps">
<li>여러 벌 두는 일을 복제라고 해요</li>
<li>조각은 멀리 떨어진 지역 보관소에도 둬요</li>
</ol>
<p class="more">지역 복제는 <a href="{{ '/2026/12/16/dropbox-zones/' | relative_url }}">4편</a>에서, 사본을 적게 두는 방법은 <a href="{{ '/2026/12/16/dropbox-erasure-coding/' | relative_url }}">5편</a>에서 봐요 · 참고: <a href="https://assets.dropbox.com/www/en-us/business/solutions/solutions/dfb_security_whitepaper.pdf">Dropbox 보안 백서</a></p>
</section>
</div>

</div>
