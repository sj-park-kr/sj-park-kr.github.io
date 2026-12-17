---
layout: post
title: "드롭박스는 큰 파일을 조금 고치면 전부 다시 올릴까? 퍼즐 조각으로 이해하는 블록 동기화"
description: "드롭박스(Dropbox)는 큰 파일을 조금 고치면 전부 다시 올릴까? 바뀐 조각만 올리는 블록 동기화를 4MB 블록, SHA-256 해시, 파일 중간 끼워 넣기, 압축·rsync 그림으로 설명합니다."
date: 2026-12-16 08:10:00 +0900
series: dropbox
episode: 1
summary: "Dropbox 앱은 파일을 퍼즐 조각처럼 4MB씩 잘라 이름표를 붙여요. 이름표를 비교해 보관소에 없는 조각만 올려요."
youtube: pyhkh0JjGqA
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
<symbol id="dp-tag" viewBox="0 0 24 24"><path class="dp-wood" d="M2 4h11l10 10-9 9L2 12Z"/><path class="dp-gold" d="M2 2h11l10 10-9 9L2 10Z"/><circle class="dp-deep" cx="7" cy="7" r="2"/><path class="dp-paper" d="M10 13l5-5 2 2-5 5Z"/></symbol>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 조금 고쳤는데 다 올려요</h2>

<section class="slide">
<h3>통째로 올리면 안 고친 곳도 또 가요</h3>
<svg class="dg" viewBox="0 0 400 210" role="img" aria-label="비교용 가정 그림. 12MB 파일 여행.mov에서 파일 크기는 그대로 두고 가운데 4MB만 덮어썼는데 노트북이 파일 전체를 서버로 다시 올린다. 안 고친 앞 4MB와 뒤 4MB도 함께 간다. 크기는 설명용 예시다">
<defs><marker id="db1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="198" rx="12"/>
<text class="label center" x="200" y="34">통째로 올린다면 (비교용 가정)</text>
<text class="chip" x="200" y="62">여행.mov 12MB (예시)</text>
<rect class="box" x="20" y="82" width="60" height="60" rx="15"/><use class="dp-toy" href="#dp-laptop" x="25.5" y="87.5" width="49" height="49"/>
<text class="big" x="50" y="164">노트북</text>
<rect class="box" x="320" y="82" width="60" height="60" rx="15"/><use class="dp-toy" href="#dp-server" x="325.5" y="87.5" width="49" height="49"/>
<text class="big" x="350" y="164">서버</text>
<text class="chip" x="200" y="94">12MB를 전부 올려요</text>
<path class="line" d="M86,112 L312,112" marker-end="url(#db1)"/>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M86,112 L312,112"/></circle>
<rect class="bad" x="88" y="132" width="72" height="56" rx="6"/><text class="chip" x="124" y="150">4MB</text><text class="chip" x="124" y="172">안 고침</text>
<rect class="new" x="164" y="132" width="72" height="56" rx="6"/><text class="chip" x="200" y="150">4MB</text><text class="chip" x="200" y="172">고침</text>
<rect class="bad" x="240" y="132" width="72" height="56" rx="6"/><text class="chip" x="276" y="150">4MB</text><text class="chip" x="276" y="172">안 고침</text>
</svg>
<ol class="steps">
<li>파일 가운데 4MB만 덮어썼다고 해 봐요</li>
<li>서버(파일을 맡는 컴퓨터)에는 이전 파일이 있어요</li>
<li>그런데 안 고친 8MB까지 또 올려요 (예시)</li>
</ol>
</section>

<section class="slide">
<h3>Dropbox 앱은 바뀐 곳을 직접 찾아야 해요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="편집 앱에서 여행.mov의 가운데만 고쳐 저장했다. Dropbox 앱은 여행.mov가 바뀐 건 알지만 편집 내역을 받지 않아 어느 부분이 바뀌었는지는 모르는 상황이다">
<rect class="line" x="6" y="6" width="388" height="108" rx="12"/>
<use class="dp-toy" href="#dp-laptop" x="18" y="18" width="24" height="24"/><text class="label center" x="200" y="30">편집 앱에서 여행.mov를 저장할 때</text>
<rect class="box" x="32" y="50" width="112" height="42"/><path class="dp-perforation" d="M36 54h104M36 88h104"/><text class="chip" x="88" y="71">그대로</text>
<rect class="new" x="144" y="50" width="112" height="42"/><path class="dp-perforation" d="M148 54h104M148 88h104"/><text class="chip" x="200" y="71">고친 부분</text>
<rect class="box" x="256" y="50" width="112" height="42"/><path class="dp-perforation" d="M260 54h104M260 88h104"/><text class="chip" x="312" y="71">그대로</text>
<rect class="line" x="6" y="126" width="388" height="108" rx="12"/>
<use class="dp-toy" href="#dp-laptop" x="18" y="138" width="24" height="24"/><text class="label center" x="200" y="150">Dropbox 앱이 저장된 파일을 볼 때</text>
<rect class="box" x="32" y="170" width="336" height="42"/><path class="dp-perforation" d="M36 174h328M36 208h328"/><text class="chip" x="200" y="191">여행.mov가 바뀌었어요</text>
<path class="rule" d="M12,120 L388,120"/>
</svg>
<ol class="steps">
<li>영상을 고치고 저장한 건 편집 앱이에요</li>
<li>Dropbox 앱은 편집 내역을 받지 못해요</li>
<li>고친 곳만 보내려면 그 위치부터 찾아야 해요</li>
</ol>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>이전 파일을 받는 데만 12MB가 들어요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="단순한 가정의 순서 그림. 바뀐 곳을 찾으려고 노트북이 서버에 있는 이전 파일 12MB를 먼저 내려받은 다음 새 파일과 비교한다. 받는 데에만 12MB가 오간다. 크기는 설명용 예시다">
<defs><marker id="db2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="248" rx="12"/>
<rect class="box" x="26" y="36" width="60" height="60" rx="15"/><use class="dp-toy" href="#dp-laptop" x="31.5" y="41.5" width="49" height="49"/>
<text class="big" x="56" y="116">노트북</text><text class="small" x="56" y="138">새 파일</text>
<rect class="box" x="314" y="36" width="60" height="60" rx="15"/><use class="dp-toy" href="#dp-server" x="319.5" y="41.5" width="49" height="49"/>
<text class="big" x="344" y="116">서버</text><text class="small" x="344" y="138">이전 파일</text>
<text class="label center" x="200" y="26">바뀐 곳 찾기 (단순한 가정)</text>
<text class="chip" x="200" y="50">① 이전 파일 12MB를 받아요</text>
<path class="line" d="M308,66 L92,66" marker-end="url(#db2)"/>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M308,66 L92,66"/></circle>
<text class="chip" x="120" y="174">② 두 파일을 비교해요</text>
<rect class="box" x="52" y="190" width="62" height="36" rx="6"/><text class="chip" x="83" y="208">새 파일</text>
<rect class="box" x="128" y="190" width="62" height="36" rx="6"/><text class="chip" x="159" y="208">이전 파일</text>
<text class="alert" x="296" y="208">받는 데만 12MB</text>
</svg>
<ol class="steps">
<li>편집 앱이 이전 파일을 덮어썼다고 해 봐요</li>
<li>이전 파일은 서버에만 남아 있어요 (예시)</li>
<li>비교하려고 내려받아도 통째로 올릴 때만큼 데이터를 써요</li>
</ol>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 노트북에 이전 파일을 남겨 두면 안 돼?</summary>
<p>A. 남겨 두면 바로 비교할 수 있지만 저장 공간이 파일 크기만큼 더 들어요. 뒤에 나오는 이름표를 쓰면 이전 파일 없이도 어느 조각이 새것인지 알 수 있어요.</p>
</details>
</aside>
</div>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>드루 휴스턴(Drew Houston)은 여러 컴퓨터에서 일하며 USB 메모리에 파일을 담아 다녔어요. 뉴욕에 가는 버스에서 USB 메모리를 두고 온 걸 알았고, 다시는 이런 일을 겪기 싫어 그 버스에서 코드를 짜기 시작했어요.</p>
<p>친구 소개로 만난 아라시 페르도시(Arash Ferdowsi)와 함께했어요. 회사는 2007년 5월 Evenflow라는 이름으로 세웠고 2008년에 Dropbox 서비스를 열었어요. 회사 이름은 2009년에 Dropbox로 바꿨어요.</p>
<p>참고: <a href="https://sequoiacap.com/podcast/crucible-moments-dropbox">Sequoia: 창업자 인터뷰</a> · <a href="https://investors.dropbox.com/node/6241/html">Dropbox 상장 신청서 (S-1, 2018)</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">퍼즐 보관소: 잘라서 맡겨요</h2>

<section class="slide">
<h3>Dropbox는 파일을 맡는 퍼즐 보관소예요</h3>
<svg class="dg" viewBox="0 0 400 372" role="img" aria-label="전체 지도. Dropbox라는 퍼즐 보관소 테두리 안에 순서표 담당인 메타데이터 서버와 조각 보관소인 Magic Pocket이 있다. 노트북의 Dropbox 앱은 순서표를 순서표 담당에게 보내고 조각은 조각 보관소 쪽에 맡긴다. 집 컴퓨터의 Dropbox 앱은 순서표 담당에게서 순서표를 받고 조각 보관소에서 조각을 받는다">
<defs><marker id="db3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="360" rx="12"/>
<rect class="line" x="112" y="20" width="176" height="332" rx="12"/>
<text class="label center" x="200" y="44">퍼즐 보관소</text><text class="small" x="200" y="64">Dropbox 전체</text>
<circle class="kafka" cx="200" cy="108" r="30"/><use class="dp-toy" href="#dp-clipboard-list" x="175.5" y="83.5" width="49" height="49"/>
<text class="big" x="200" y="156">순서표 담당</text><text class="small" x="200" y="176">메타데이터 서버</text>
<circle class="kafka" cx="200" cy="262" r="34"/><use class="dp-toy" href="#dp-warehouse" x="172" y="234" width="56" height="56"/>
<text class="big" x="200" y="316">조각 보관소</text><text class="small" x="200" y="338">Magic Pocket</text>
<rect class="box" x="24" y="156" width="56" height="56" rx="14"/><use class="dp-toy" href="#dp-laptop" x="29" y="161" width="46" height="46"/>
<text class="big" x="54" y="232">노트북</text><text class="small" x="54" y="252">Dropbox 앱</text>
<rect class="box" x="320" y="156" width="56" height="56" rx="14"/><use class="dp-toy" href="#dp-monitor" x="325" y="161" width="46" height="46"/>
<text class="big" x="346" y="232">집 컴퓨터</text><text class="small" x="346" y="252">Dropbox 앱</text>
<path class="line" d="M74,162 L166,116" marker-end="url(#db3)"/><text class="chip" x="78" y="128">순서표</text>
<path class="line" d="M80,196 L164,250" marker-end="url(#db3)"/><text class="chip" x="136" y="212">조각</text>
<path class="line" d="M234,116 L326,162" marker-end="url(#db3)"/><text class="chip" x="322" y="128">순서표</text>
<path class="line" d="M236,250 L320,196" marker-end="url(#db3)"/><text class="chip" x="264" y="212">조각</text>
</svg>
<ol class="steps">
<li>앱은 파일(퍼즐 그림)을 조각내 맡겨요</li>
<li>순서표는 조각을 맞추는 순서를 적은 목록이에요</li>
<li>집 컴퓨터는 순서표대로 조각을 맞춰요</li>
</ol>
<p class="more">Magic Pocket은 Dropbox가 만든 저장 시스템이에요 · <a href="{{ '/2026/12/16/dropbox-metadata/' | relative_url }}">2편 순서표</a> · <a href="{{ '/2026/12/16/dropbox-sync/' | relative_url }}">3편 동기화</a> · <a href="{{ '/2026/12/16/dropbox-zones/' | relative_url }}">4편 한 곳이 멈춰도</a> · <a href="{{ '/2026/12/16/dropbox-erasure-coding/' | relative_url }}">5편 조각 지키기</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>앱은 파일을 앞에서부터 4MB씩 잘라요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="12MB 파일 여행.mov를 앞에서부터 0에서 4MB, 4에서 8MB, 8에서 12MB로 나눠 조각 1, 조각 2, 조각 3을 만드는 그림. 파일 크기는 설명용 예시다">
<defs><marker id="db4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="248" rx="12"/>
<text class="label center" x="200" y="32">여행.mov 12MB (예시)</text>
<rect class="box" x="32" y="48" width="112" height="36"/><text class="chip" x="88" y="66">0~4MB</text>
<rect class="box" x="144" y="48" width="112" height="36"/><text class="chip" x="200" y="66">4~8MB</text>
<rect class="box" x="256" y="48" width="112" height="36"/><text class="chip" x="312" y="66">8~12MB</text>
<path class="line" d="M88,90 L88,126" marker-end="url(#db4)"/>
<path class="line" d="M200,90 L200,126" marker-end="url(#db4)"/>
<path class="line" d="M312,90 L312,126" marker-end="url(#db4)"/>
<circle class="kafka" cx="88" cy="162" r="30"/><use class="dp-toy" href="#dp-puzzle" x="63.5" y="137.5" width="49" height="49"/>
<circle class="kafka" cx="200" cy="162" r="30"/><use class="dp-toy" href="#dp-puzzle" x="175.5" y="137.5" width="49" height="49"/>
<circle class="kafka" cx="312" cy="162" r="30"/><use class="dp-toy" href="#dp-puzzle" x="287.5" y="137.5" width="49" height="49"/>
<text class="big" x="88" y="212">조각 1</text><text class="small" x="88" y="234">4MB</text>
<text class="big" x="200" y="212">조각 2</text><text class="small" x="200" y="234">4MB</text>
<text class="big" x="312" y="212">조각 3</text><text class="small" x="312" y="234">4MB</text>
</svg>
<ol class="steps">
<li>조각(블록) 하나는 4MB까지예요</li>
<li>마지막 조각은 4MB보다 작을 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Dropbox: Streaming File Synchronization (2014)</a> · <a href="https://www.dropbox.com/developers/reference/content-hash">Dropbox API: content hash</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 왜 4MB야? 더 작게 자르면 더 아끼지 않아?</summary>
<p>A. 작게 자르면 다시 올리는 양은 줄 수 있지만 이름표가 늘어요. 12MB를 4MB로 자르면 이름표가 3개이고 1MB로 자르면 12개예요(예시). Dropbox가 4MB로 정한 이유는 이 글이 참고한 공개 글에서 찾지 못했어요.</p>
</details>
</aside>
</div>

<div class="slide-with-question">
<section class="slide">
<h3>조각마다 내용으로 만든 이름표를 붙여요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="조각 내용으로 이름표를 만드는 세 줄 비교 그림. 내용이 abc인 조각의 이름표는 ba78이고 내용이 똑같이 abc인 다른 조각의 이름표도 ba78이다. 내용이 abd로 한 글자 다른 조각의 이름표는 a52d로 전혀 다르다. 내용은 설명용으로 아주 짧게 줄였고 이름표는 SHA-256 결과의 앞 네 자리만 적은 짧은 예시다">
<defs><marker id="db5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="278" rx="12"/>
<text class="label center" x="84" y="32">조각 내용</text>
<text class="label center" x="308" y="32">이름표 (줄인 예시)</text>
<rect class="box" x="40" y="54" width="88" height="40" rx="6"/><text class="chip mono" x="84" y="74">abc</text>
<rect class="box" x="40" y="114" width="88" height="40" rx="6"/><text class="chip mono" x="84" y="134">abc</text>
<rect class="new" x="40" y="212" width="88" height="40" rx="6"/><text class="chip mono" x="84" y="232">abd</text>
<text class="chip" x="180" y="56">SHA-256</text>
<path class="line" d="M134,74 L232,74" marker-end="url(#db5)"/>
<path class="line" d="M134,134 L232,134" marker-end="url(#db5)"/>
<path class="line" d="M134,232 L232,232" marker-end="url(#db5)"/>
<rect class="box" x="238" y="56" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-tag" x="241" y="59" width="30" height="30"/><text class="chip mono" x="330" y="74">ba78</text>
<rect class="box" x="238" y="116" width="36" height="36" rx="9"/><use class="dp-toy" href="#dp-tag" x="241" y="119" width="30" height="30"/><text class="chip mono" x="330" y="134">ba78</text>
<circle class="new" cx="256" cy="232" r="18"/><use class="dp-toy" href="#dp-tag" x="241" y="217" width="30" height="30"/><text class="chip mono" x="330" y="232">a52d</text>
<text class="small" x="200" y="174">내용이 같으면 이름표도 같아요</text>
<text class="alert" x="200" y="268">한 글자만 달라도 확 달라요</text>
</svg>
<ol class="steps">
<li>앱은 조각마다 같은 계산법(SHA-256)을 써요</li>
<li>조각의 내용으로 구한 값이 이름표(해시)예요</li>
<li>그래서 이름표만 비교해도 바뀐 조각을 찾아요</li>
</ol>
<p class="more">그림에는 해시 앞 4자리만 적었어요 (예시) · 참고: <a href="https://dropbox.tech/infrastructure/inside-the-magic-pocket">Dropbox: Inside the Magic Pocket (2016)</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 내용이 다른데 이름표가 같을 수는 없어?</summary>
<p>A. 이론으로는 있을 수 있어요. 하지만 SHA-256은 실제 값이 64자리(16진수)라 지금까지 같은 값이 나온 다른 내용 두 개가 알려진 적이 없어요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>이름표를 차례로 적으면 순서표예요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="여행.mov의 순서표에 1번 7f3a, 2번 c91e, 3번 04bd가 차례로 적혀 있고, 이 순서대로 이름표 7f3a인 조각 1, c91e인 조각 2, 04bd인 조각 3을 이으면 원래 파일 여행.mov가 되는 그림. 이름표 값은 짧게 줄인 설명용 예시다">
<defs><marker id="db6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<circle class="kafka" cx="70" cy="50" r="26"/><use class="dp-toy" href="#dp-clipboard-list" x="48.5" y="28.5" width="43" height="43"/>
<text class="big" x="70" y="96">순서표</text><text class="small" x="70" y="118">줄인 예시</text>
<rect class="box" x="150" y="24" width="224" height="30" rx="6"/><text class="chip" x="262" y="39">1번 이름표 7f3a</text>
<rect class="box" x="150" y="60" width="224" height="30" rx="6"/><text class="chip" x="262" y="75">2번 이름표 c91e</text>
<rect class="box" x="150" y="96" width="224" height="30" rx="6"/><text class="chip" x="262" y="111">3번 이름표 04bd</text>
<path class="line" d="M200,132 L200,170" marker-end="url(#db6)"/><text class="chip" x="276" y="150">이 순서로 이어요</text>
<rect class="kafka" x="56" y="174" width="96" height="50"/><use class="dp-toy" href="#dp-puzzle" x="62" y="188" width="22" height="22"/><text class="chip" x="116" y="190">조각 1</text><text class="chip mono" x="116" y="211">7f3a</text>
<rect class="kafka" x="152" y="174" width="96" height="50"/><use class="dp-toy" href="#dp-puzzle" x="158" y="188" width="22" height="22"/><text class="chip" x="212" y="190">조각 2</text><text class="chip mono" x="212" y="211">c91e</text>
<rect class="kafka" x="248" y="174" width="96" height="50"/><use class="dp-toy" href="#dp-puzzle" x="254" y="188" width="22" height="22"/><text class="chip" x="308" y="190">조각 3</text><text class="chip mono" x="308" y="211">04bd</text>
<text class="big" x="200" y="244">여행.mov</text>
</svg>
<ol class="steps">
<li>앱은 이름표를 차례로 적어요 (블록 목록)</li>
<li>조각을 이 순서로 이으면 원래 파일이 돼요</li>
</ol>
<p class="more">순서표를 어디에 두는지는 <a href="{{ '/2026/12/16/dropbox-metadata/' | relative_url }}">2편</a>에서 봐요</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">바뀐 조각: 이름표가 다른 것만 올려요</h2>

<section class="slide">
<h3>한 조각을 고치면 그 이름표만 바뀌어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="위아래 비교 그림. 고치기 전 조각 1, 2, 3의 이름표는 7f3a, c91e, 04bd다. 파일 길이는 그대로 두고 2번 조각만 덮어쓰면 조각 2의 이름표만 e5a2로 바뀌고 조각 1의 7f3a와 조각 3의 04bd는 그대로다. 이름표 값은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="122" rx="12"/>
<text class="label center" x="200" y="28">고치기 전 (이름표는 예시)</text>
<rect class="box" x="30" y="46" width="108" height="64" rx="8"/><use class="dp-toy" href="#dp-puzzle" x="36" y="53" width="19" height="19"/><text class="chip" x="84" y="66">1번</text><text class="chip mono" x="84" y="90">7f3a</text>
<rect class="box" x="146" y="46" width="108" height="64" rx="8"/><use class="dp-toy" href="#dp-puzzle" x="152" y="53" width="19" height="19"/><text class="chip" x="200" y="66">2번</text><text class="chip mono" x="200" y="90">c91e</text>
<rect class="box" x="262" y="46" width="108" height="64" rx="8"/><use class="dp-toy" href="#dp-puzzle" x="268" y="53" width="19" height="19"/><text class="chip" x="316" y="66">3번</text><text class="chip mono" x="316" y="90">04bd</text>
<rect class="line" x="6" y="138" width="388" height="126" rx="12"/>
<text class="label center" x="200" y="160">2번 조각을 고친 뒤</text>
<rect class="box" x="30" y="178" width="108" height="64" rx="8"/><use class="dp-toy" href="#dp-puzzle" x="36" y="185" width="19" height="19"/><text class="chip" x="84" y="198">1번</text><text class="chip mono" x="84" y="222">7f3a</text>
<rect class="new blink" x="146" y="178" width="108" height="64" rx="8"/><text class="chip" x="200" y="198">2번(새)</text><text class="chip mono" x="200" y="222">e5a2</text>
<rect class="box" x="262" y="178" width="108" height="64" rx="8"/><use class="dp-toy" href="#dp-puzzle" x="268" y="185" width="19" height="19"/><text class="chip" x="316" y="198">3번</text><text class="chip mono" x="316" y="222">04bd</text>
<path class="rule" d="M12,133 L388,133"/>
</svg>
<ol class="steps">
<li>2번 조각만 같은 길이로 덮어썼어요 (예시)</li>
<li>안 고친 1번과 3번은 이름표가 그대로예요</li>
<li>앱은 이전 파일을 내려받을 필요가 없어요</li>
</ol>
</section>

<section class="slide">
<h3>순서표 담당은 없는 조각을 알려 줘요</h3>
<svg class="dg" viewBox="0 0 400 326" role="img" aria-label="순서 그림. 1 Dropbox 앱이 순서표 담당에게 이름표 7f3a, e5a2, 04bd 세 개를 적어 달라고 한다. 2 순서표 담당이 보관소에 e5a2 조각이 없음을 확인한다. 3 순서표 담당이 앱에 e5a2 조각을 보내라고 답하고 아직 적지 않는다. 이름표 값은 설명용 예시다">
<defs><marker id="db8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="314" rx="12"/>
<rect class="box" x="44" y="18" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-laptop" x="48" y="22" width="36" height="36"/>
<circle class="kafka" cx="306" cy="40" r="22"/><use class="dp-toy" href="#dp-clipboard-list" x="288" y="22" width="36" height="36"/>
<text class="chip" x="66" y="76">Dropbox 앱</text><text class="chip" x="306" y="76">순서표 담당</text>
<path class="line dash" d="M66,90 L66,310"/>
<path class="line dash" d="M306,90 L306,310"/>
<text class="chip" x="186" y="108">① 이 순서표를 저장해 주세요</text>
<path class="line" d="M66,124 L306,124" marker-end="url(#db8)"/>
<text class="chip mono" x="186" y="144">7f3a e5a2 04bd</text>
<rect class="new" x="234" y="162" width="144" height="52" rx="6"/><text class="chip" x="306" y="178">② 없는 조각</text><text class="chip mono" x="306" y="200">e5a2</text>
<text class="chip" x="186" y="244">③ e5a2를 보내세요</text>
<path class="line" d="M306,260 L66,260" marker-end="url(#db8)"/>
<text class="alert" x="186" y="292">아직 안 적어요</text>
<circle class="packet" r="5"><animateMotion dur="3s" repeatCount="indefinite" path="M66,124 L306,124 L306,260 L66,260"/></circle>
</svg>
<ol class="steps">
<li>앱은 파일 대신 이름표를 먼저 보내요</li>
<li>순서표 담당은 보관소에 없는 조각을 알려 줘요</li>
<li>조각이 다 있어야 파일을 다시 만들 수 있어요</li>
</ol>
<p class="more">Dropbox가 2014년에 공개한 순서라 지금은 다를 수 있어요 · 참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Dropbox: Streaming File Synchronization (2014)</a></p>
</section>
<section class="slide">
<h3>앱은 그 조각을 올리고 다시 부탁해요</h3>
<svg class="dg" viewBox="0 0 400 360" role="img" aria-label="이어지는 순서 그림. 4 Dropbox 앱이 e5a2 조각을 접수 서버에 보낸다. 5 접수 서버가 조각 보관소에 넣는다. 6 다 넣었다는 답이 앱에 온다. 7 앱이 순서표 담당에게 이제 적어 달라고 한다. 8 순서표 담당이 순서표 장부에 새 줄을 적는다. 이름표 값은 설명용 예시다">
<defs><marker id="db9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="348" rx="12"/>
<rect class="box" x="28" y="18" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-laptop" x="32" y="22" width="36" height="36"/>
<rect class="box" x="128" y="18" width="44" height="44" rx="11"/><use class="dp-toy" href="#dp-server" x="132" y="22" width="36" height="36"/>
<circle class="kafka" cx="250" cy="40" r="22"/><use class="dp-toy" href="#dp-warehouse" x="232" y="22" width="36" height="36"/>
<circle class="kafka" cx="346" cy="40" r="22"/><use class="dp-toy" href="#dp-clipboard-list" x="328" y="22" width="36" height="36"/>
<text class="chip" x="50" y="76">Dropbox 앱</text><text class="chip" x="150" y="76">접수 서버</text><text class="chip" x="250" y="76">조각 보관소</text><text class="chip" x="346" y="76">순서표 담당</text>
<path class="line dash" d="M50,90 L50,342"/>
<path class="line dash" d="M150,90 L150,342"/>
<path class="line dash" d="M250,90 L250,342"/>
<path class="line dash" d="M346,90 L346,342"/>
<text class="chip" x="100" y="108">④ e5a2</text>
<path class="line" d="M50,124 L150,124" marker-end="url(#db9)"/>
<text class="chip" x="200" y="152">⑤ 넣어요</text>
<path class="line" d="M150,168 L250,168" marker-end="url(#db9)"/>
<text class="chip" x="200" y="200">⑥ 넣었어요</text>
<path class="line" d="M250,214 L50,214" marker-end="url(#db9)"/>
<text class="chip" x="100" y="244">⑦ 적어요</text>
<path class="line" d="M50,260 L346,260" marker-end="url(#db9)"/>
<rect class="new" x="306" y="282" width="80" height="44" rx="6"/><text class="chip" x="346" y="304">⑧ 새 줄</text>
<circle class="packet" r="5"><animateMotion dur="4s" repeatCount="indefinite" path="M50,124 L150,124 L150,168 L250,168 L250,214 L50,214 L50,260 L346,260"/></circle>
</svg>
<ol class="steps">
<li>접수 서버(Block Server)가 조각을 받아 넣어요</li>
<li>담당은 순서표 장부에 새 줄을 적어요</li>
<li>장부는 순서표를 차례로 쌓아 두는 곳이에요</li>
</ol>
<p class="more">자세한 순서는 <a href="{{ '/2026/12/16/dropbox-metadata/' | relative_url }}">2편</a>에서 봐요 · 참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Dropbox: Streaming File Synchronization (2014)</a></p>
</section>

<section class="slide">
<h3>12MB 중 다시 올릴 조각은 4MB예요</h3>
<svg class="dg" viewBox="0 0 400 276" role="img" aria-label="고친 뒤의 조각 셋 가운데 2번(새) e5a2만 조각 보관소로 내려가고 1번 7f3a와 3번 04bd는 보내지 않는다. 선택한 조각의 크기는 4MB이고 통째로 올리면 12MB다. 크기는 설명용 예시다">
<defs><marker id="db10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="264" rx="12"/>
<text class="label center" x="200" y="28">고친 뒤의 조각 (예시)</text>
<rect class="box" x="30" y="46" width="108" height="64" rx="8"/><use class="dp-toy" href="#dp-puzzle" x="36" y="53" width="19" height="19"/><text class="chip" x="84" y="66">1번</text><text class="chip mono" x="84" y="90">7f3a</text>
<rect class="new" x="146" y="46" width="108" height="64" rx="8"/><use class="dp-toy" href="#dp-puzzle" x="152" y="53" width="19" height="19"/><text class="chip" x="200" y="66">2번(새)</text><text class="chip mono" x="200" y="90">e5a2</text>
<rect class="box" x="262" y="46" width="108" height="64" rx="8"/><use class="dp-toy" href="#dp-puzzle" x="268" y="53" width="19" height="19"/><text class="chip" x="316" y="66">3번</text><text class="chip mono" x="316" y="90">04bd</text>
<text class="small" x="84" y="136">안 보냄</text><text class="small" x="316" y="136">안 보냄</text>
<path class="line" d="M200,116 L200,166" marker-end="url(#db10)"/>
<g class="dp-send"><use class="dp-toy" href="#dp-puzzle" x="190" y="130" width="20" height="20"/></g>
<text class="big" x="240" y="142">4MB</text>
<circle class="kafka" cx="200" cy="198" r="28"/><use class="dp-toy" href="#dp-warehouse" x="177" y="175" width="46" height="46"/>
<text class="chip" x="200" y="240">조각 보관소</text>
<text class="alert" x="90" y="240">통째면 12MB</text>
</svg>
<ol class="steps">
<li>서버는 1번과 3번 조각을 그대로 써요 (예시)</li>
<li>이렇게 조각별로 파일을 맞춰요 (블록 동기화)</li>
</ol>
<p class="more">순서표도 오가지만 조각보다 훨씬 작아요 · 참고: <a href="https://www.dropbox.com/business/trust/security/architecture">Dropbox 보안 구조: 바뀐 블록만 동기화</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 어떻게 고치면 많이 올려요?</h2>

<div class="slide-with-question">
<section class="slide">
<h3>중간에 끼워 넣으면 뒤 조각이 밀려요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="위아래 비교 그림. 끼워 넣기 전에는 1MB씩의 내용 1부터 12가 조각 1, 2, 3에 네 개씩 들어 있다. 5 뒤에 새 1MB를 끼우면 조각 1은 1, 2, 3, 4로 그대로지만 조각 2는 5, 새, 6, 7이 되고 조각 3은 8, 9, 10, 11이 되며 12가 혼자 조각 4가 된다. 조각 2, 3, 4는 새것이다. 크기는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="126" rx="12"/>
<use class="dp-toy" href="#dp-puzzle" x="18" y="16" width="24" height="24"/><text class="label center" x="200" y="28">끼워 넣기 전 (숫자는 1MB 내용)</text>
<text class="chip" x="59" y="60">조각 1</text>
<rect class="box" x="17" y="76" width="84" height="34" rx="6"/>
<text class="chip" x="59" y="93">1 2 3 4</text>
<text class="chip" x="151" y="60">조각 2</text>
<rect class="box" x="109" y="76" width="84" height="34" rx="6"/>
<text class="chip" x="151" y="93">5 6 7 8</text>
<text class="chip" x="243" y="60">조각 3</text>
<rect class="box" x="201" y="76" width="84" height="34" rx="6"/>
<text class="chip" x="243" y="93">9 10 11 12</text>
<rect class="line" x="6" y="142" width="388" height="142" rx="12"/>
<use class="dp-toy" href="#dp-puzzle" x="18" y="152" width="24" height="24"/><text class="label center" x="200" y="164">5 뒤에 1MB를 끼운 뒤</text>
<text class="chip" x="59" y="196">조각 1</text>
<rect class="box" x="17" y="212" width="84" height="34" rx="6"/>
<text class="chip" x="59" y="229">1 2 3 4</text>
<text class="small" x="59" y="266">그대로</text>
<text class="chip" x="151" y="196">조각 2</text>
<rect class="new" x="109" y="212" width="84" height="34" rx="6"/>
<rect class="kafka" x="131" y="217" width="24" height="24" rx="4"/>
<text class="chip" x="121" y="229">5</text>
<text class="chip" x="143" y="229">새</text>
<text class="chip" x="165" y="229">6</text>
<text class="chip" x="181" y="229">7</text>
<text class="small" x="151" y="266">새것</text>
<text class="chip" x="243" y="196">조각 3</text>
<rect class="new" x="201" y="212" width="84" height="34" rx="6"/>
<text class="chip" x="243" y="229">8 9 10 11</text>
<text class="small" x="243" y="266">새것</text>
<text class="chip" x="339" y="196">조각 4</text>
<rect class="new" x="309" y="212" width="60" height="34" rx="6"/>
<text class="chip" x="339" y="229">12</text>
<text class="small" x="339" y="266">새것</text>
<path class="rule" d="M12,137 L388,137"/>
</svg>
<ol class="steps">
<li>1MB를 끼우면 뒤 내용이 밀려요 (예시)</li>
<li>앱은 여전히 앞에서부터 4MB마다 잘라요</li>
<li>조각 2·3·4는 보관소에 없는 새 조각이에요</li>
</ol>
<p class="more">밀림은 4MB씩 자르는 방식에서 따져 본 설명이에요 · 참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Dropbox: Streaming File Synchronization (2014)</a> · <a href="https://dropbox.tech/infrastructure/-broccoli--syncing-faster-by-syncing-less">Dropbox: Broccoli와 블록 동기화 (2020)</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 끼운 자리에 맞춰 다시 자르면 안 돼?</summary>
<p>A. 내용을 보고 자르는 자리를 옮기는 방법도 있어요. Dropbox의 2020년 글은 조각을 정해진 위치에서 자른(aligned) 4MB 이하 덩어리라고 설명해요. 이 방식을 고른 이유는 이 글이 참고한 공개 글에서 찾지 못했어요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>새 조각도 일부만 보낼 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 282" role="img" aria-label="앞 그림에서 새로 올릴 조각 중 2번만 확대한 rsync 원리 예시다. 서버에는 5, 6, 7, 8이 있다. 앱은 5를 복사하라는 지시와 새 내용과 6, 7을 복사하라는 지시를 보내 서버가 5, 새, 6, 7을 만들게 한다">
<rect class="line" x="6" y="6" width="388" height="270" rx="12"/>
<use class="dp-toy" href="#dp-puzzle" x="18" y="16" width="24" height="24"/><text class="label center" x="200" y="28">2번 조각 확대 (rsync 원리 예시)</text>
<text class="chip" x="82" y="72">서버의 2번 조각</text>
<rect class="box" x="158" y="52" width="48" height="40" rx="6"/><text class="chip" x="182" y="72">5</text>
<rect class="box" x="212" y="52" width="48" height="40" rx="6"/><text class="chip" x="236" y="72">6</text>
<rect class="box" x="266" y="52" width="48" height="40" rx="6"/><text class="chip" x="290" y="72">7</text>
<rect class="box" x="320" y="52" width="48" height="40" rx="6"/><text class="chip" x="344" y="72">8</text>
<text class="chip" x="82" y="130">새 2번 조각</text>
<rect class="box" x="158" y="110" width="48" height="40" rx="6"/><text class="chip" x="182" y="130">5</text>
<rect class="kafka" x="212" y="110" width="48" height="40" rx="6"/><text class="chip" x="236" y="130">새</text>
<rect class="box" x="266" y="110" width="48" height="40" rx="6"/><text class="chip" x="290" y="130">6</text>
<rect class="box" x="320" y="110" width="48" height="40" rx="6"/><text class="chip" x="344" y="130">7</text>
<path class="rule" d="M20,170 L380,170"/>
<use class="dp-toy" href="#dp-puzzle" x="18" y="180" width="24" height="24"/><text class="label center" x="200" y="192">앱이 서버에 보내는 것</text>
<rect class="box" x="26" y="212" width="108" height="42" rx="6"/><text class="chip" x="80" y="233">5 복사 지시</text>
<rect class="kafka" x="140" y="212" width="92" height="42" rx="6"/><text class="chip" x="186" y="233">새 내용</text>
<rect class="box" x="238" y="212" width="136" height="42" rx="6"/><text class="chip" x="306" y="233">6과 7 복사 지시</text>
</svg>
<ol class="steps">
<li>이름표로 고른 새 조각은 2·3·4번이에요 (예시)</li>
<li>서버는 2번 조각에서 5·6·7을 복사할 수 있어요</li>
<li>앱은 복사 지시와 새 내용만 보내요 (rsync)</li>
</ol>
<p class="more">Dropbox는 2014년에 압축과 rsync로 전송량을 줄였다고 밝혔어요. 그림은 원리 예시예요 · 참고: <a href="https://dropbox.tech/infrastructure/streaming-file-synchronization">Dropbox: Streaming File Synchronization (2014)</a> · <a href="https://rsync.samba.org/tech_report/node2.html">rsync 알고리즘 설명</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>저장 방식에 따라 새 조각 수가 달라져요</h3>
<svg class="dg" viewBox="0 0 400 274" role="img" aria-label="12MB 파일을 네 가지로 저장할 때 새로 올리는 조각 수를 비교한 그림. 가운데 덮어쓰기는 1개, 끝에 덧붙이기는 1개, 중간에 끼워 넣기는 3개다. 영상 다시 내보내기는 모든 조각의 내용이 달라진 경우 전부다. 조각 수는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="262" rx="12"/>
<use class="dp-toy" href="#dp-puzzle" x="18" y="18" width="24" height="24"/><text class="label center" x="200" y="30">12MB 파일을 이렇게 저장하면 (예시)</text>
<text class="chip" x="90" y="69">가운데 덮어쓰기</text>
<rect class="box" x="178" y="52" width="32" height="34" rx="6"/>
<rect class="new" x="216" y="52" width="32" height="34" rx="6"/>
<rect class="box" x="254" y="52" width="32" height="34" rx="6"/>
<text class="chip" x="362" y="69">1개</text>
<text class="chip" x="90" y="115">끝에 덧붙이기</text>
<rect class="box" x="178" y="98" width="32" height="34" rx="6"/>
<rect class="box" x="216" y="98" width="32" height="34" rx="6"/>
<rect class="box" x="254" y="98" width="32" height="34" rx="6"/>
<rect class="new" x="292" y="98" width="32" height="34" rx="6"/>
<text class="chip" x="362" y="115">1개</text>
<text class="chip" x="90" y="161">중간에 끼워 넣기</text>
<rect class="box" x="178" y="144" width="32" height="34" rx="6"/>
<rect class="new" x="216" y="144" width="32" height="34" rx="6"/>
<rect class="new" x="254" y="144" width="32" height="34" rx="6"/>
<rect class="new" x="292" y="144" width="32" height="34" rx="6"/>
<text class="chip" x="362" y="161">3개</text>
<text class="chip" x="90" y="207">영상 다시 내보내기</text>
<rect class="new" x="178" y="190" width="32" height="34" rx="6"/>
<rect class="new" x="216" y="190" width="32" height="34" rx="6"/>
<rect class="new" x="254" y="190" width="32" height="34" rx="6"/>
<text class="chip" x="362" y="207">전부</text>
<text class="small" x="200" y="248">초록 칸은 새로 올리는 조각</text>
</svg>
<ol class="steps">
<li>중간에 끼워 넣으면 뒤 조각까지 새것이 돼요</li>
<li>영상 전체가 바뀌면 모든 조각을 다시 올려요</li>
</ol>
<p class="more">영상 내보내기는 편집한 영상을 새 파일로 뽑는 일이에요 · 컴퓨터에 설치한 Dropbox 앱 이야기예요 · 참고: <a href="https://www.dropbox.com/business/trust/security/architecture">Dropbox 보안 구조: Block Servers</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 여행.mov 같은 영상은 정말 4MB만 올라가?</summary>
<p>A. 저장하는 앱에 따라 달라요. 앞에서는 길이를 그대로 두고 가운데만 덮어썼다고 정한 예시예요. 편집 앱이 영상을 다시 내보내면 한 장면만 고쳐도 파일 전체가 달라질 수 있어요.</p>
</details>
</aside>
</div>
</div>

</div>
