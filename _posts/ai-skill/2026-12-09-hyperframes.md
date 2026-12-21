---
layout: post
title: "HyperFrames(하이퍼프레임)란? AI가 HTML로 영상을 만드는 스킬"
description: "하이퍼프레임(HyperFrames) 스킬이란 무엇일까? AI 에이전트가 HTML로 영상을 만드는 원리, 영상 생성 AI와의 차이, 언제 쓰고 무엇을 조심하는지를 그림으로 설명합니다."
date: 2026-12-09 00:30:00 +0900
series: ai-skill
episode: 1
summary: "HyperFrames(하이퍼프레임) 스킬은 조수(AI)에게 건네는 영상 설명서예요. 조수가 설명서대로 웹 페이지(HTML)를 쓰면 HyperFrames 프로그램이 한 장씩 찍어 영상 파일로 만들어요."
youtube: UhtCNIOQ1Jw
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-check=circle-check, i-x=circle-x. -->
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></symbol>
<symbol id="i-file-text" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
<symbol id="i-file-code" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 12.5 8 15l2 2.5"/><path d="m14 12.5 2 2.5-2 2.5"/></symbol>
<symbol id="i-file-video" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M15.033 13.44a.647.647 0 0 1 0 1.12l-4.065 2.352a.645.645 0 0 1-.968-.56v-4.704a.645.645 0 0 1 .967-.56z"/></symbol>
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-cpu" viewBox="0 0 24 24"><path d="M12 20v2"/><path d="M12 2v2"/><path d="M17 20v2"/><path d="M17 2v2"/><path d="M2 12h2"/><path d="M2 17h2"/><path d="M2 7h2"/><path d="M20 12h2"/><path d="M20 17h2"/><path d="M20 7h2"/><path d="M7 20v2"/><path d="M7 2v2"/><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1"/></symbol>
<symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></symbol>
<symbol id="i-camera" viewBox="0 0 24 24"><path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/></symbol>
<symbol id="i-eye" viewBox="0 0 24 24"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></symbol>
<symbol id="i-key-round" viewBox="0 0 24 24"><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5"/></symbol>
<symbol id="i-film" viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M3 7.5h4"/><path d="M3 12h18"/><path d="M3 16.5h4"/><path d="M17 3v18"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 직접 짜면 일이 늘어요</h2>

<section class="slide">
<h3>조수는 변환 프로그램을 직접 짜기도 해요</h3>
<svg class="dg" viewBox="0 0 400 210" role="img" aria-label="조수(AI 에이전트)가 웹 페이지(HTML)와 그것을 영상으로 바꾸는 프로그램을 둘 다 직접 짜고, 그 프로그램이 영상 파일(MP4)을 만드는 그림">
<defs><marker id="hf1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="198" rx="12"/>
<path class="line" d="M92,92 L166,56" marker-end="url(#hf1)"/><text class="chip" x="116" y="56">짜요</text>
<path class="line" d="M92,108 L166,144" marker-end="url(#hf1)"/><text class="chip" x="116" y="144">짜요</text>
<path class="line" d="M222,54 L306,92" marker-end="url(#hf1)"/>
<path class="line" d="M222,146 L306,108" marker-end="url(#hf1)"/>
<circle class="box" cx="58" cy="100" r="32"/><use class="ic" href="#i-bot" x="36" y="78" width="44" height="44"/>
<circle class="box" cx="196" cy="48" r="26"/><use class="ic" href="#i-file-code" x="178" y="30" width="36" height="36"/>
<circle class="bad" cx="196" cy="152" r="26"/><use class="ic" href="#i-cpu" x="178" y="134" width="36" height="36"/>
<circle class="new" cx="340" cy="100" r="32"/><use class="ic" href="#i-file-video" x="318" y="78" width="44" height="44"/>
<text class="big" x="58" y="156">조수</text><text class="chip" x="196" y="90">웹 페이지</text><text class="chip" x="196" y="192">변환 프로그램</text><text class="big" x="340" y="156">영상</text>
</svg>
<ol class="steps">
<li>조수(AI 에이전트)가 웹 페이지(HTML)를 써요</li>
<li>영상으로 바꾸는 프로그램도 짤 수 있어요</li>
<li>이 블로그 쇼츠도 처음엔 이렇게 만들었어요</li>
</ol>
</section>

<section class="slide">
<h3>직접 짜면 고치고 돌보는 일도 생겨요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="왼쪽 직접 짜기는 찍는 프로그램, 화면 검사, 미리보기 편집을 모두 직접 만들어야 한다. 오른쪽 HyperFrames는 세 가지가 모두 들어 있다">
<rect class="line" x="6" y="6" width="190" height="208" rx="12"/>
<rect class="line" x="204" y="6" width="190" height="208" rx="12"/>
<text class="label center" x="101" y="32">직접 짜기</text><text class="label center" x="299" y="32">HyperFrames</text>
<rect class="bad" x="20" y="52" width="162" height="34" rx="8"/><text class="chip" x="101" y="69">찍기: 직접 만듦</text>
<rect class="bad" x="20" y="98" width="162" height="34" rx="8"/><text class="chip" x="101" y="115">검사: 직접 만듦</text>
<rect class="bad" x="20" y="144" width="162" height="34" rx="8"/><text class="chip" x="101" y="161">미리보기: 직접 만듦</text>
<rect class="kafka" x="218" y="52" width="162" height="34" rx="8"/><text class="chip" x="299" y="69">찍기: 들어 있음</text>
<rect class="kafka" x="218" y="98" width="162" height="34" rx="8"/><text class="chip" x="299" y="115">검사: 들어 있음</text>
<rect class="kafka" x="218" y="144" width="162" height="34" rx="8"/><text class="chip" x="299" y="161">미리보기: 들어 있음</text>
<text class="small" x="101" y="198">고장도 내가 고쳐요</text><text class="small" x="299" y="198">가져다 써요</text>
<path class="rule" d="M200,12 L200,212"/>
</svg>
<ol class="steps">
<li>한 장씩 찍어 붙이는 원리는 둘이 같아요</li>
<li>HyperFrames는 만들어 둔 도구를 빌려 써요</li>
<li>대본과 장면은 어느 쪽이든 새로 만들어요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정체: 설명서와 변환 프로그램</h2>

<section class="slide">
<h3>HyperFrames는 HTML을 영상으로 바꿔요</h3>
<svg class="dg" viewBox="0 0 400 210" role="img" aria-label="웹 페이지 파일(HTML)이 HyperFrames 프로그램으로 들어가고 영상 파일(MP4)이 나오는 그림. 프로그램은 내 컴퓨터에서 실행한다">
<defs><marker id="hf3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="198" rx="12"/>
<path class="line" d="M96,92 L148,92" marker-end="url(#hf3)"/>
<path class="line" d="M252,92 L304,92" marker-end="url(#hf3)"/>
<circle class="box" cx="62" cy="92" r="32"/><use class="ic" href="#i-file-code" x="40" y="70" width="44" height="44"/>
<circle class="kafka" cx="200" cy="92" r="48"/><use class="ic" href="#i-cpu" x="172" y="64" width="56" height="56"/>
<circle class="new" cx="338" cy="92" r="32"/><use class="ic" href="#i-file-video" x="316" y="70" width="44" height="44"/>
<text class="big" x="62" y="164">HTML</text><text class="big" x="200" y="164">HyperFrames</text><text class="small" x="200" y="186">내 컴퓨터에서 실행</text><text class="big" x="338" y="164">MP4</text>
<circle class="packet" r="5"><animateMotion dur="2s" repeatCount="indefinite" path="M96,92 L304,92"/></circle>
</svg>
<ol class="steps">
<li>AI 영상 회사 HeyGen이 공개한 오픈 소스예요</li>
<li>내 컴퓨터에서 만들면 계정 없이 무료예요</li>
<li>실행기(Node.js)와 영상 도구(FFmpeg)가 필요해요</li>
</ol>
<p class="more">참고: <a href="https://github.com/heygen-com/hyperframes">HyperFrames 저장소</a> (2026-12-09 기준 Node.js 22.19 이상, Apache 2.0)</p>
</section>

<section class="slide">
<h3>스킬은 AI에게 건네는 설명서예요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="조수는 처음에는 설명서(SKILL.md)의 이름과 소개만 보고, 부탁이 소개와 맞으면 설명서 전체를 읽는 그림">
<defs><marker id="hf4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<path class="line" d="M122,80 L268,80" marker-end="url(#hf4)"/><text class="chip" x="196" y="64">① 이름·소개만</text>
<path class="line" d="M122,120 L268,120" marker-end="url(#hf4)"/><text class="chip" x="196" y="140">② 맞으면 전체</text>
<circle class="box" cx="76" cy="100" r="44"/><use class="ic" href="#i-book-open" x="48" y="72" width="56" height="56"/>
<circle class="box" cx="314" cy="100" r="44"/><use class="ic" href="#i-bot" x="288" y="74" width="52" height="52"/>
<text class="big" x="76" y="170">설명서</text><text class="small" x="76" y="192">SKILL.md</text><text class="big" x="314" y="170">조수</text><text class="small" x="314" y="192">AI 에이전트</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M122,120 L268,120"/></circle>
</svg>
<ol class="steps">
<li>스킬은 설명서(SKILL.md)가 든 폴더예요</li>
<li>조수(예: Claude Code)는 이름과 소개부터 봐요</li>
<li>부탁이 소개와 맞으면 전체를 읽어요</li>
</ol>
<p class="more">설치는 <a href="https://hyperframes.heygen.com/quickstart">HyperFrames 공식 시작 안내</a> · 참고: <a href="https://agentskills.io">Agent Skills 형식</a> · 다른 스킬은 <a href="{{ '/2026/12/10/graphify/' | relative_url }}">3편 Graphify</a>에서 봐요</p>
</section>

<section class="slide">
<h3>스킬은 설명서이고 변환은 프로그램이 해요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="왼쪽 HyperFrames 스킬은 조수가 읽는 글이고 HTML 쓰는 규칙을 알려 준다. 오른쪽 HyperFrames 프로그램은 컴퓨터가 실행하고 HTML을 영상 파일로 바꾼다">
<rect class="line" x="6" y="6" width="190" height="218" rx="12"/>
<rect class="line" x="204" y="6" width="190" height="218" rx="12"/>
<text class="label center" x="101" y="34">스킬</text><text class="label center" x="299" y="34">프로그램</text>
<circle class="box" cx="101" cy="94" r="34"/><use class="ic" href="#i-book-open" x="79" y="72" width="44" height="44"/>
<circle class="kafka" cx="299" cy="94" r="34"/><use class="ic" href="#i-cpu" x="277" y="72" width="44" height="44"/>
<text class="chip" x="101" y="154">조수가 읽어요</text><text class="chip" x="299" y="154">컴퓨터가 돌려요</text>
<text class="small" x="101" y="188">HTML 쓰는 법</text><text class="small" x="299" y="188">HTML을 영상으로</text>
<path class="rule" d="M200,12 L200,222"/>
</svg>
<ol class="steps">
<li>스킬만 있으면 영상 파일은 안 나와요</li>
<li>조수가 컴퓨터에서 프로그램을 실행시켜요</li>
<li>둘 다 설치하면 나는 말로 부탁만 해요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">원리: 한 장씩 찍어 이어요</h2>

<section class="slide">
<h3>화면마다 나올 시각을 HTML에 적어요</h3>
<svg class="dg" viewBox="0 0 400 210" role="img" aria-label="시간 축 위에 제목은 0초에 시작해 2초 동안, 그림은 2초에 시작해 2초 동안, 마무리는 4초에 시작해 2초 동안 나오도록 놓인 그림. 시간은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="198" rx="12"/>
<text class="chip" x="48" y="46">제목</text><text class="chip" x="48" y="88">그림</text><text class="chip" x="48" y="130">마무리</text>
<rect class="box" x="90" y="32" width="96" height="28" rx="6"/><text class="chip" x="138" y="46">2초 동안</text>
<rect class="box" x="186" y="74" width="96" height="28" rx="6"/><text class="chip" x="234" y="88">2초 동안</text>
<rect class="box" x="282" y="116" width="96" height="28" rx="6"/><text class="chip" x="330" y="130">2초 동안</text>
<path class="line" d="M90,166 L378,166"/>
<text class="small" x="90" y="186">0초</text><text class="small" x="186" y="186">2초</text><text class="small" x="282" y="186">4초</text><text class="small" x="370" y="186">6초</text>
</svg>
<ol class="steps">
<li>조수가 화면마다 시작 시각(data-start)을 적어요</li>
<li>보이는 길이(data-duration)도 적어요</li>
<li>그림 속 2초·6초는 설명용이에요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://hyperframes.heygen.com/reference/html-schema">HyperFrames HTML 규칙</a></p>
</section>

<section class="slide">
<h3>프로그램이 한 순간씩 찍어 이어 붙여요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="1 프로그램이 브라우저 화면을 정한 시각에 멈춘다. 2 그 화면을 사진으로 찍는다. 시각을 조금씩 옮기며 1과 2를 되풀이한다. 3 마지막에 FFmpeg가 사진들을 이어 영상 파일로 만든다">
<defs><marker id="hf7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<path class="line" d="M100,74 L162,74" marker-end="url(#hf7)"/>
<path class="line" d="M238,74 L300,74" marker-end="url(#hf7)"/>
<circle class="box" cx="66" cy="74" r="32"/><use class="ic" href="#i-globe" x="44" y="52" width="44" height="44"/>
<circle class="kafka" cx="200" cy="74" r="32"/><use class="ic" href="#i-camera" x="178" y="52" width="44" height="44"/>
<circle class="new" cx="334" cy="74" r="32"/><use class="ic" href="#i-file-video" x="312" y="52" width="44" height="44"/>
<text class="chip" x="66" y="132">① 화면을 멈춰요</text><text class="chip" x="200" y="132">② 사진을 찍어요</text><text class="chip" x="334" y="132">③ 이어 붙여요</text>
<text class="small" x="66" y="150">브라우저</text><text class="small" x="334" y="150">FFmpeg</text><text class="chip" x="269" y="58">다 찍고</text>
<path class="line" d="M200,148 L200,182 L66,182 L66,164" marker-end="url(#hf7)"/><text class="small" x="133" y="200">다음 순간으로 반복</text>
<text class="small" x="200" y="224">초당 30장이면 6초에 180장 (예시)</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M100,74 L162,74"/></circle>
</svg>
<ol class="steps">
<li>프로그램이 눈에 안 보이는 브라우저를 켜요</li>
<li>다 찍으면 영상 도구(FFmpeg)가 이어 붙여요</li>
</ol>
<p class="more">참고: <a href="https://hyperframes.heygen.com/concepts/determinism">HyperFrames: 같은 영상이 나오는 원리</a></p>
</section>

<section class="slide">
<h3>느린 컴퓨터에서도 사진이 안 빠져요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="위 화면 녹화는 컴퓨터가 느리면 2번과 5번 사진을 놓친다. 아래 HyperFrames는 오래 걸려도 1번부터 6번까지 모두 찍는다. 번호는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="104" rx="12"/>
<rect class="line" x="6" y="120" width="388" height="104" rx="12"/>
<text class="label center" x="200" y="30">화면 녹화</text>
<rect class="box" x="34" y="48" width="44" height="34" rx="6"/><text class="chip" x="56" y="65">1</text>
<rect class="line dash" x="92" y="48" width="44" height="34" rx="6"/><text class="alert" x="114" y="65">✕</text>
<rect class="box" x="150" y="48" width="44" height="34" rx="6"/><text class="chip" x="172" y="65">3</text>
<rect class="box" x="208" y="48" width="44" height="34" rx="6"/><text class="chip" x="230" y="65">4</text>
<rect class="line dash" x="266" y="48" width="44" height="34" rx="6"/><text class="alert" x="288" y="65">✕</text>
<rect class="box" x="324" y="48" width="44" height="34" rx="6"/><text class="chip" x="346" y="65">6</text>
<text class="alert" x="200" y="98">바쁘면 사진을 놓쳐요</text>
<text class="label center" x="200" y="144">HyperFrames</text>
<rect class="kafka" x="34" y="162" width="44" height="34" rx="6"/><text class="chip" x="56" y="179">1</text>
<rect class="kafka" x="92" y="162" width="44" height="34" rx="6"/><text class="chip" x="114" y="179">2</text>
<rect class="kafka" x="150" y="162" width="44" height="34" rx="6"/><text class="chip" x="172" y="179">3</text>
<rect class="kafka" x="208" y="162" width="44" height="34" rx="6"/><text class="chip" x="230" y="179">4</text>
<rect class="kafka" x="266" y="162" width="44" height="34" rx="6"/><text class="chip" x="288" y="179">5</text>
<rect class="kafka" x="324" y="162" width="44" height="34" rx="6"/><text class="chip" x="346" y="179">6</text>
<text class="small" x="200" y="212">오래 걸려도 다 찍어요</text>
<path class="rule" d="M12,115 L388,115"/>
</svg>
<ol class="steps">
<li>녹화는 재생되는 화면을 그때그때 담아요</li>
<li>HyperFrames는 한 장을 찍고 다음으로 가요</li>
<li>상자 번호는 사진 순서예요 (예시)</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>영상 생성 AI와는 만드는 법이 달라요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="왼쪽 영상 생성 AI는 부탁을 받은 모델이 영상을 바로 만든다. 오른쪽 HyperFrames는 조수가 HTML 파일을 쓰고 프로그램이 영상으로 바꾼다">
<defs><marker id="hf9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="190" height="308" rx="12"/>
<rect class="line" x="204" y="6" width="190" height="308" rx="12"/>
<text class="label center" x="101" y="30">영상 생성 AI</text><text class="label center" x="299" y="30">HyperFrames</text>
<path class="line" d="M101,84 L101,236" marker-end="url(#hf9)"/>
<path class="line" d="M299,84 L299,108" marker-end="url(#hf9)"/>
<path class="line" d="M299,150 L299,172" marker-end="url(#hf9)"/>
<path class="line" d="M299,214 L299,236" marker-end="url(#hf9)"/>
<circle class="box" cx="101" cy="64" r="20"/><use class="ic" href="#i-film" x="89" y="52" width="24" height="24"/>
<circle class="box" cx="299" cy="64" r="20"/><use class="ic" href="#i-bot" x="287" y="52" width="24" height="24"/>
<circle class="box" cx="299" cy="129" r="20"/><use class="ic" href="#i-file-code" x="287" y="117" width="24" height="24"/>
<circle class="kafka" cx="299" cy="193" r="20"/><use class="ic" href="#i-cpu" x="287" y="181" width="24" height="24"/>
<circle class="new" cx="101" cy="262" r="24"/><use class="ic" href="#i-file-video" x="85" y="246" width="32" height="32"/>
<circle class="new" cx="299" cy="262" r="24"/><use class="ic" href="#i-file-video" x="283" y="246" width="32" height="32"/>
<text class="chip" x="52" y="64">모델</text><text class="chip" x="55" y="160">바로 만듦</text>
<text class="chip" x="352" y="64">조수</text><text class="chip" x="352" y="129">HTML</text><text class="chip" x="355" y="193">프로그램</text>
<text class="small" x="101" y="302">고치면 새로 생성</text><text class="small" x="299" y="302">고친 곳만 바뀜</text>
<path class="rule" d="M200,12 L200,312"/>
</svg>
<ol class="steps">
<li>영상 생성 AI는 장면을 새로 지어내요</li>
<li>HTML은 틀린 글자가 있는 줄만 고치면 돼요</li>
<li>같은 컴퓨터면 몇 번 만들어도 똑같아요</li>
</ol>
<p class="more">참고: <a href="https://hyperframes.heygen.com/concepts/determinism">컴퓨터가 다르면 글꼴·브라우저 차이로 픽셀이 어긋날 수 있어요</a></p>
</section>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="왼쪽 이럴 때 써요 카드에는 개념 설명 영상, 숫자와 차트 영상, 제목과 자막 넣기가 있고 오른쪽 이럴 땐 안 써요 카드에는 실사 장면 새로 만들기, 앱 조작 보여 주기, 설치할 수 없는 컴퓨터가 있는 그림">
<rect class="line" x="6" y="6" width="190" height="238" rx="12"/>
<circle class="kafka" cx="101" cy="40" r="20"/><use class="ic" href="#i-check" x="89" y="28" width="24" height="24"/>
<text class="label center" x="101" y="80">이럴 때 써요</text>
<rect class="box" x="20" y="102" width="162" height="34" rx="8"/><text class="chip" x="101" y="119">개념 설명 영상</text>
<rect class="box" x="20" y="146" width="162" height="34" rx="8"/><text class="chip" x="101" y="163">숫자·차트 영상</text>
<rect class="box" x="20" y="190" width="162" height="34" rx="8"/><text class="chip" x="101" y="207">제목·자막 넣기</text>
<rect class="line" x="204" y="6" width="190" height="238" rx="12"/>
<circle class="bad" cx="299" cy="40" r="20"/><use class="ic" href="#i-x" x="287" y="28" width="24" height="24"/>
<text class="label center" x="299" y="80">이럴 땐 안 써요</text>
<rect class="box" x="218" y="102" width="162" height="34" rx="8"/><text class="chip" x="299" y="119">실사 장면 만들기</text>
<rect class="box" x="218" y="146" width="162" height="34" rx="8"/><text class="chip" x="299" y="163">앱 조작 보여 주기</text>
<rect class="box" x="218" y="190" width="162" height="34" rx="8"/><text class="chip" x="299" y="207">설치를 못 할 때</text>
<path class="rule" d="M200,12 L200,242"/>
</svg>
<ol class="steps">
<li>글자와 도형이 움직이는 영상에 잘 맞아요</li>
<li>앱 조작은 화면 녹화가 더 간단해요</li>
</ol>
</section>

<section class="slide">
<h3>쓸 때는 세 가지를 조심해요</h3>
<svg class="dg" viewBox="0 0 400 180" role="img" aria-label="조심할 점 세 가지 그림. 결과는 눈으로 확인하기, 일부 기능은 계정이 필요함, 남의 스킬은 설치 전에 읽기">
<rect class="line" x="6" y="6" width="388" height="168" rx="12"/>
<circle class="box" cx="70" cy="68" r="38"/><use class="ic" href="#i-eye" x="46" y="44" width="48" height="48"/>
<circle class="bad" cx="200" cy="68" r="38"/><use class="ic" href="#i-key-round" x="176" y="44" width="48" height="48"/>
<circle class="box" cx="330" cy="68" r="38"/><use class="ic" href="#i-file-text" x="306" y="44" width="48" height="48"/>
<text class="big" x="70" y="132">눈으로 확인</text><text class="big" x="200" y="132">계정</text><text class="big" x="330" y="132">남의 스킬</text>
<text class="small" x="70" y="156">겹침·잘림</text><text class="small" x="200" y="156">일부 기능</text><text class="small" x="330" y="156">설치 전에 읽기</text>
</svg>
<ol class="steps">
<li>조수가 만든 화면은 내가 직접 확인해요</li>
<li>HeyGen의 음성·서버 변환은 계정이 필요해요</li>
<li>남의 스킬은 이상한 지시가 없는지 먼저 읽어요</li>
</ol>
<p class="more"><a href="{{ '/2026/12/06/prompt-injection/' | relative_url }}">AI를 속이는 글 (AI 에이전트 9편)</a> · <a href="https://hyperframes.heygen.com/faq">요금과 사용 정보 수집 끄기 (FAQ)</a></p>
</section>
</div>

</div>
