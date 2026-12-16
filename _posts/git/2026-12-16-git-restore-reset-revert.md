---
layout: post
title: "깃(Git) 커밋 취소와 되돌리기는 어떻게 할까? 사진 앨범으로 이해하는 reset과 revert"
description: "git add 취소, 커밋 취소, push 취소는 어떻게 할까? restore·reset(soft·mixed·hard)·revert의 차이, 강제 푸시가 위험한 이유, reset hard 뒤 reflog로 복구하는 방법과 한계를 그림으로 설명합니다."
date: 2026-12-16 21:04:00 +0900
series: git
episode: 5
summary: "깃(Git)은 실수가 어디까지 갔는지에 따라 되돌려요. 커밋 전이면 restore, push 전 커밋이면 reset, 이미 push했다면 revert를 먼저 떠올려요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-check=circle-check, i-x=circle-x. -->
<symbol id="i-folder" viewBox="0 0 24 24"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></symbol>
<symbol id="i-book-image" viewBox="0 0 24 24"><path d="m20 13.7-2.1-2.1a2 2 0 0 0-2.8 0L9.7 17"/><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/><circle cx="10" cy="8" r="2"/></symbol>
<symbol id="i-file-text" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-cloud" viewBox="0 0 24 24"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></symbol>
<symbol id="i-laptop" viewBox="0 0 24 24"><path d="M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z"/><path d="M20.054 15.987H3.946"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">지도: 어디까지 갔는지 먼저 봐요</h2>

<section class="slide">
<h3>되돌리는 법은 어디까지 갔는지에 달려요</h3>
<svg class="dg" viewBox="0 0 400 336" role="img" aria-label="실수한 수정이 갈 수 있는 네 곳. 작업 폴더에만 있으면 restore, add로 무대에 올렸으면 restore --staged, commit으로 내 앨범에 넣었으면 reset, push로 GitHub까지 갔으면 revert를 쓴다. restore는 파일을 되돌리고 reset은 이름표를 옮기고 revert는 취소하는 사진을 더한다">
<defs><marker id="gr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="box" cx="46" cy="40" r="26"/><use class="ic" href="#i-folder" x="30" y="24" width="32" height="32"/>
<text class="chip" x="140" y="40">작업 폴더</text>
<rect class="box" x="200" y="10" width="190" height="60" rx="8"/><text class="chip mono" x="295" y="28">restore</text><text class="small" x="295" y="54">파일을 되돌려요</text>
<path class="line" d="M46,70 L46,98" marker-end="url(#gr1)"/><text class="chip mono" x="90" y="84">add</text>
<rect class="kafka" x="20" y="102" width="52" height="52" rx="8"/><use class="ic" href="#i-file-text" x="30" y="112" width="32" height="32"/>
<text class="chip" x="140" y="128">무대</text>
<rect class="box" x="200" y="98" width="190" height="60" rx="8"/><text class="chip mono" x="295" y="116">restore --staged</text><text class="small" x="295" y="142">무대에서 내려요</text>
<path class="line" d="M46,158 L46,186" marker-end="url(#gr1)"/><text class="chip mono" x="90" y="172">commit</text>
<circle class="new" cx="46" cy="216" r="26"/><use class="ic" href="#i-book-image" x="30" y="200" width="32" height="32"/>
<text class="chip" x="140" y="216">내 앨범</text>
<rect class="box" x="200" y="186" width="190" height="60" rx="8"/><text class="chip mono" x="295" y="204">reset</text><text class="small" x="295" y="230">이름표를 옮겨요</text>
<path class="line" d="M46,246 L46,274" marker-end="url(#gr1)"/><text class="chip mono" x="90" y="260">push</text>
<circle class="box" cx="46" cy="304" r="26"/><use class="ic" href="#i-cloud" x="30" y="288" width="32" height="32"/>
<text class="chip" x="140" y="304">GitHub</text>
<rect class="box" x="200" y="274" width="190" height="60" rx="8"/><text class="chip mono" x="295" y="292">revert</text><text class="small" x="295" y="318">취소하는 사진을 더해요</text>
</svg>
<ol class="steps">
<li>실수는 add·commit·push 때마다 멀리 가요</li>
<li>GitHub까지 가면 다른 사람도 받을 수 있어요</li>
</ol>
<p class="more">무대와 앨범은 <a href="{{ '/2026/12/16/why-git/' | relative_url }}">1편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>git status가 지금 어디인지 알려 줘요</h3>
<svg class="dg" viewBox="0 0 400 344" role="img" aria-label="git status 문구와 쓸 명령. 작업 폴더에만 있으면 Changes not staged for commit이 보이고 restore를 쓴다. 무대에 올렸으면 Changes to be committed가 보이고 restore --staged를 쓴다. 커밋하고 push 안 했으면 ahead of origin/main by 1 commit이 보이고 reset을 쓴다. push까지 했으면 up to date with origin/main이 보이고 revert를 쓴다. 장 수는 설명용 예시다">
<circle class="box" cx="44" cy="30" r="22"/><use class="ic" href="#i-folder" x="30" y="16" width="28" height="28"/>
<text class="chip" x="44" y="70">작업 폴더</text>
<text class="chip mono" x="244" y="30">Changes not staged for commit</text>
<text class="chip" x="138" y="63">add 안 함</text><rect class="box" x="214" y="48" width="170" height="30" rx="6"/><text class="chip mono" x="299" y="63">restore</text>
<path class="rule" d="M12,86 L388,86"/>
<rect class="kafka" x="22" y="94" width="44" height="44" rx="8"/><use class="ic" href="#i-file-text" x="30" y="102" width="28" height="28"/>
<text class="chip" x="44" y="156">무대</text>
<text class="chip mono" x="244" y="116">Changes to be committed</text>
<text class="chip" x="138" y="149">add만 함</text><rect class="box" x="214" y="134" width="170" height="30" rx="6"/><text class="chip mono" x="299" y="149">restore --staged</text>
<path class="rule" d="M12,172 L388,172"/>
<circle class="new" cx="44" cy="202" r="22"/><use class="ic" href="#i-book-image" x="30" y="188" width="28" height="28"/>
<text class="chip" x="44" y="242">내 앨범</text>
<text class="chip mono" x="244" y="202">ahead of 'origin/main' by 1 commit</text>
<text class="chip" x="138" y="235">push 안 함</text><rect class="box" x="214" y="220" width="170" height="30" rx="6"/><text class="chip mono" x="299" y="235">reset</text>
<path class="rule" d="M12,258 L388,258"/>
<circle class="box" cx="44" cy="288" r="22"/><use class="ic" href="#i-cloud" x="30" y="274" width="28" height="28"/>
<text class="chip" x="44" y="328">GitHub</text>
<text class="chip mono" x="244" y="288">up to date with 'origin/main'</text>
<text class="chip" x="138" y="321">push함</text><rect class="box" x="214" y="306" width="170" height="30" rx="6"/><text class="chip mono" x="299" y="321">revert</text>
</svg>
<ol class="steps">
<li>ahead는 안 올린 커밋이 있다는 뜻이에요</li>
<li>up to date는 GitHub와 같다는 뜻이에요</li>
<li>수정이 남았으면 그 줄도 함께 나와요</li>
</ol>
<p class="more">GitHub 갈래(브랜치)와 연결해 둔 갈래에서 마지막으로 주고받은 때 기준이에요 · <a href="https://git-scm.com/docs/git-status">Git 문서: git status</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">커밋 전: restore로 버리거나 내려요</h2>

<section class="slide">
<h3>무대에는 늘 파일 모습이 들어 있어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="마지막 사진, 무대, 작업 폴더의 버튼 색. 커밋 직후에는 셋 다 파랑이다. 파일을 고치면 작업 폴더만 빨강이 된다. add하면 무대도 빨강이 된다. 색 값은 설명용 예시다">
<text class="chip" x="62" y="18">마지막 사진</text><text class="chip" x="200" y="18">무대</text><text class="chip" x="338" y="18">작업 폴더</text>
<text class="chip" x="200" y="50">커밋 직후</text>
<rect class="box" x="18" y="66" width="88" height="40" rx="8"/><text class="chip" x="62" y="86">파랑</text>
<rect class="box" x="156" y="66" width="88" height="40" rx="8"/><text class="chip" x="200" y="86">파랑</text>
<rect class="box" x="294" y="66" width="88" height="40" rx="8"/><text class="chip" x="338" y="86">파랑</text>
<text class="chip" x="200" y="126">파일을 고치면</text>
<rect class="box" x="18" y="142" width="88" height="40" rx="8"/><text class="chip" x="62" y="162">파랑</text>
<rect class="box" x="156" y="142" width="88" height="40" rx="8"/><text class="chip" x="200" y="162">파랑</text>
<rect class="bad" x="294" y="142" width="88" height="40" rx="8"/><text class="chip" x="338" y="162">빨강</text>
<text class="chip" x="200" y="202">add하면</text>
<rect class="box" x="18" y="218" width="88" height="40" rx="8"/><text class="chip" x="62" y="238">파랑</text>
<rect class="bad" x="156" y="218" width="88" height="40" rx="8"/><text class="chip" x="200" y="238">빨강</text>
<rect class="bad" x="294" y="218" width="88" height="40" rx="8"/><text class="chip" x="338" y="238">빨강</text>
</svg>
<ol class="steps">
<li>마지막 사진은 지금 갈래의 마지막 커밋이에요</li>
<li>커밋 직후의 무대는 그 사진과 같아요</li>
<li>add는 무대의 파일을 새 모습으로 바꿔요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/book/en/v2/Git-Tools-Reset-Demystified">Pro Git: 세 곳의 파일 모습</a></p>
</section>

<section class="slide">
<h3>add 전의 수정은 restore로 버려요</h3>
<svg class="dg" viewBox="0 0 400 248" role="img" aria-label="지금 마지막 사진과 무대는 버튼 색이 파랑인데 작업 폴더만 빨강이다. git restore 화면.js를 하면 무대의 파랑이 작업 폴더를 덮어 셋 다 파랑이 된다. 색 값은 설명용 예시다">
<defs><marker id="gr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<text class="chip" x="62" y="18">마지막 사진</text><text class="chip" x="200" y="18">무대</text><text class="chip" x="338" y="18">작업 폴더</text>
<text class="chip" x="200" y="52">지금</text>
<rect class="box" x="18" y="68" width="88" height="44" rx="8"/><text class="chip" x="62" y="90">파랑</text>
<rect class="box" x="156" y="68" width="88" height="44" rx="8"/><text class="chip" x="200" y="90">파랑</text>
<rect class="bad" x="294" y="68" width="88" height="44" rx="8"/><text class="chip" x="338" y="90">빨강</text>
<text class="chip mono" x="200" y="132">git restore 화면.js</text>
<rect class="box" x="18" y="166" width="88" height="44" rx="8"/><text class="chip" x="62" y="188">파랑</text>
<rect class="box" x="156" y="166" width="88" height="44" rx="8"/><text class="chip" x="200" y="188">파랑</text>
<rect class="new" x="294" y="166" width="88" height="44" rx="8"/><text class="chip" x="338" y="188">파랑</text>
<path class="line" d="M248,196 L290,196" marker-end="url(#gr2)"/>
<text class="chip" x="269" y="180">덮어요</text>
<text class="chip" x="200" y="154">뒤</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M248,196 L290,196"/></circle>
</svg>
<ol class="steps">
<li>restore는 무대의 모습을 폴더에 덮어요</li>
<li>버린 수정은 Git에서 되찾기 어려워요</li>
<li>새로 만든 파일은 restore가 지우지 않아요</li>
</ol>
<p class="more"><a href="{{ '/2026/12/16/why-git/' | relative_url }}">1편</a>처럼 사진 번호를 주면 옛 사진에서 꺼내요 · <a href="https://git-scm.com/docs/git-restore">Git 문서: git restore</a></p>
</section>

<section class="slide">
<h3>add 취소는 --staged로 무대에서 내려요</h3>
<svg class="dg" viewBox="0 0 400 248" role="img" aria-label="지금 마지막 사진은 파랑이고 무대와 작업 폴더는 빨강이다. git restore --staged 화면.js를 하면 사진의 파랑이 무대를 덮어 무대는 파랑이 되고 작업 폴더의 빨강은 그대로 남는다. 색 값은 설명용 예시다">
<defs><marker id="gr3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<text class="chip" x="62" y="18">마지막 사진</text><text class="chip" x="200" y="18">무대</text><text class="chip" x="338" y="18">작업 폴더</text>
<text class="chip" x="200" y="52">지금</text>
<rect class="box" x="18" y="68" width="88" height="44" rx="8"/><text class="chip" x="62" y="90">파랑</text>
<rect class="bad" x="156" y="68" width="88" height="44" rx="8"/><text class="chip" x="200" y="90">빨강</text>
<rect class="bad" x="294" y="68" width="88" height="44" rx="8"/><text class="chip" x="338" y="90">빨강</text>
<text class="chip mono" x="200" y="132">git restore --staged 화면.js</text>
<rect class="box" x="18" y="166" width="88" height="44" rx="8"/><text class="chip" x="62" y="188">파랑</text>
<rect class="new" x="156" y="166" width="88" height="44" rx="8"/><text class="chip" x="200" y="188">파랑</text>
<rect class="bad" x="294" y="166" width="88" height="44" rx="8"/><text class="chip" x="338" y="188">빨강</text>
<path class="line" d="M110,196 L152,196" marker-end="url(#gr3)"/>
<text class="chip" x="131" y="180">덮어요</text>
<text class="chip" x="200" y="154">뒤</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M110,196 L152,196"/></circle>
</svg>
<ol class="steps">
<li>작업 폴더의 수정은 그대로 남아요</li>
<li>--staged를 빼면 무대도 빨강이라 안 바뀌어요</li>
<li>수정도 버리려면 내린 뒤 restore해요</li>
</ol>
<p class="more">restore는 Git 2.23부터 있어요 · <a href="https://git-scm.com/book/en/v2/Git-Basics-Undoing-Things">Pro Git: 되돌리기</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">커밋 되돌리기: push 전에는 reset을 써요</h2>

<section class="slide">
<h3>reset으로 커밋을 취소하면 이름표가 뒤로 가요</h3>
<svg class="dg" viewBox="0 0 400 384" role="img" aria-label="reset 전에는 지금 여기 표시 HEAD가 main 이름표를 가리키고 main 이름표는 버튼 색을 빨강으로 잘못 커밋한 사진 f3b8a90에 붙어 있다. 그 사진은 파랑 사진 d4419b7을 가리킨다. git reset HEAD~1을 하면 main 이름표와 HEAD가 d4419b7로 옮겨 가고 f3b8a90은 갈래에서 빠진 채 앨범에 남는다. 작업 폴더의 파일은 아직 빨강이다. f3b8a90은 설명용 예시 번호다">
<defs><marker id="gr4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<text class="chip" x="44" y="119">전</text>
<text class="chip" x="220" y="20">지금 여기 표시</text>
<rect class="me" x="280" y="6" width="70" height="28" rx="6"/><text class="chip mono" x="315" y="20">HEAD</text>
<path class="line" d="M315,36 L315,60" marker-end="url(#gr4)"/>
<rect class="kafka" x="280" y="62" width="70" height="28" rx="6"/><text class="chip mono" x="315" y="76">main</text>
<rect class="box" x="90" y="96" width="110" height="46" rx="6"/><text class="chip mono" x="145" y="111">d4419b7</text><text class="chip" x="145" y="131">파랑</text>
<path class="line" d="M256,119 L204,119" marker-end="url(#gr4)"/>
<rect class="bad" x="260" y="96" width="110" height="46" rx="6"/><text class="chip mono" x="315" y="111">f3b8a90</text><text class="chip" x="315" y="131">빨강</text>
<text class="alert" x="315" y="160">잘못 커밋함</text>
<path class="rule" d="M12,178 L388,178"/>
<text class="chip mono" x="200" y="196">git reset HEAD~1</text>
<text class="chip" x="44" y="327">뒤</text>
<text class="chip" x="250" y="228">지금 여기 표시</text>
<rect class="me" x="110" y="214" width="70" height="28" rx="6"/><text class="chip mono" x="145" y="228">HEAD</text>
<path class="line" d="M145,244 L145,268" marker-end="url(#gr4)"/>
<rect class="kafka" x="110" y="270" width="70" height="28" rx="6"/><text class="chip mono" x="145" y="284">main</text>
<rect class="box" x="90" y="304" width="110" height="46" rx="6"/><text class="chip mono" x="145" y="319">d4419b7</text><text class="chip" x="145" y="339">파랑</text>
<path class="line" d="M256,327 L204,327" marker-end="url(#gr4)"/>
<rect class="line dash" x="260" y="304" width="110" height="46" rx="6"/><text class="chip mono" x="315" y="319">f3b8a90</text><text class="chip" x="315" y="339">빨강</text>
<text class="alert" x="315" y="370">갈래에서 빠짐</text>
<text class="small" x="140" y="370">폴더 파일은 아직 빨강</text>
</svg>
<ol class="steps">
<li>f3b8a90은 빨강을 잘못 커밋한 사진이에요 (예시)</li>
<li>HEAD~1은 지금 여기의 한 장 전 사진이에요</li>
<li>밀려난 사진이 바로 지워지진 않아요</li>
</ol>
<p class="more">갈래 이름표와 HEAD는 <a href="{{ '/2026/12/16/git-branch/' | relative_url }}">2편</a>에서 봐요 · <a href="https://git-scm.com/docs/git-reset">Git 문서: git reset</a></p>
</section>

<section class="slide">
<h3>reset은 옵션마다 되돌리는 깊이가 달라요</h3>
<svg class="dg" viewBox="0 0 400 238" role="img" aria-label="reset 전에는 마지막 사진, 무대, 작업 폴더가 모두 빨강이다. 파랑 사진으로 reset할 때 --soft는 마지막 사진만 파랑이 되고 무대와 작업 폴더는 빨강이다. --mixed는 마지막 사진과 무대가 파랑이고 작업 폴더는 빨강이다. --hard는 셋 다 파랑이다. 색 값은 설명용 예시다">
<text class="chip mono" x="200" y="16">git reset 옵션 HEAD~1</text>
<text class="chip" x="122" y="50">지금</text><text class="chip mono" x="200" y="50">--soft</text><text class="chip mono" x="278" y="50">--mixed</text><text class="chip mono" x="356" y="50">--hard</text>
<text class="chip" x="46" y="96">마지막 사진</text><text class="chip" x="46" y="150">무대</text><text class="chip" x="46" y="204">작업 폴더</text>
<path class="line dash" d="M161,36 L161,230"/>
<rect class="bad" x="90" y="76" width="64" height="40" rx="6"/><text class="chip" x="122" y="96">빨강</text>
<rect class="bad" x="90" y="130" width="64" height="40" rx="6"/><text class="chip" x="122" y="150">빨강</text>
<rect class="bad" x="90" y="184" width="64" height="40" rx="6"/><text class="chip" x="122" y="204">빨강</text>
<rect class="box" x="168" y="76" width="64" height="40" rx="6"/><text class="chip" x="200" y="96">파랑</text>
<rect class="bad" x="168" y="130" width="64" height="40" rx="6"/><text class="chip" x="200" y="150">빨강</text>
<rect class="bad" x="168" y="184" width="64" height="40" rx="6"/><text class="chip" x="200" y="204">빨강</text>
<rect class="box" x="246" y="76" width="64" height="40" rx="6"/><text class="chip" x="278" y="96">파랑</text>
<rect class="box" x="246" y="130" width="64" height="40" rx="6"/><text class="chip" x="278" y="150">파랑</text>
<rect class="bad" x="246" y="184" width="64" height="40" rx="6"/><text class="chip" x="278" y="204">빨강</text>
<rect class="box" x="324" y="76" width="64" height="40" rx="6"/><text class="chip" x="356" y="96">파랑</text>
<rect class="box" x="324" y="130" width="64" height="40" rx="6"/><text class="chip" x="356" y="150">파랑</text>
<rect class="box" x="324" y="184" width="64" height="40" rx="6"/><text class="chip" x="356" y="204">파랑</text>
</svg>
<ol class="steps">
<li>메모를 다시 쓰려고 커밋만 풀 땐 --soft</li>
<li>두 일을 나눠 찍을 땐 --mixed (기본값)</li>
<li>수정까지 다 버릴 때만 --hard를 써요</li>
</ol>
<p class="more">마지막 메모만 고칠 땐 git commit --amend도 돼요(push 전에) · <a href="https://git-scm.com/book/en/v2/Git-Tools-Reset-Demystified">Pro Git: reset 파헤치기</a></p>
</section>

<section class="slide">
<h3>--hard는 커밋 안 한 수정까지 지워요</h3>
<svg class="dg" viewBox="0 0 400 252" role="img" aria-label="git reset --hard를 하면 커밋 안 한 파일 수정과 add만 한 새 파일이 지워진다. add 안 한 새 파일은 남는다">
<defs><marker id="gr5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<text class="chip mono" x="200" y="18">git reset --hard</text>
<rect class="box" x="12" y="40" width="200" height="52" rx="8"/><text class="chip" x="112" y="66">커밋 안 한 파일 수정</text>
<path class="line" d="M218,66 L256,66" marker-end="url(#gr5)"/>
<circle class="bad" cx="284" cy="66" r="20"/><use class="ic" href="#i-x" x="271" y="53" width="26" height="26"/>
<text class="chip" x="350" y="66">지워져요</text>
<rect class="box" x="12" y="114" width="200" height="52" rx="8"/><text class="chip" x="112" y="140">add만 한 새 파일</text>
<path class="line" d="M218,140 L256,140" marker-end="url(#gr5)"/>
<circle class="bad" cx="284" cy="140" r="20"/><use class="ic" href="#i-x" x="271" y="127" width="26" height="26"/>
<text class="chip" x="350" y="140">지워져요</text>
<rect class="box" x="12" y="188" width="200" height="52" rx="8"/><text class="chip" x="112" y="214">add 안 한 새 파일</text>
<path class="line" d="M218,214 L256,214" marker-end="url(#gr5)"/>
<circle class="new" cx="284" cy="214" r="20"/><use class="ic" href="#i-check" x="271" y="201" width="26" height="26"/>
<text class="chip" x="350" y="214">남아요</text>
</svg>
<ol class="steps">
<li>AI 수정이든 내 수정이든 함께 지워져요</li>
<li>지워진 수정은 Git에서 되찾기 어려워요</li>
<li>치기 전에 git status로 남길 것을 봐요</li>
</ol>
<p class="more">옮겨 갈 사진에 같은 이름의 파일이 있으면 새 파일도 덮여요 · <a href="https://git-scm.com/docs/git-reset">Git 문서: git reset</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">push 뒤: revert로 새 사진을 더해요</h2>

<section class="slide">
<h3>push한 사진을 reset하면 push가 거절돼요</h3>
<svg class="dg" viewBox="0 0 400 262" role="img" aria-label="내 앨범에서는 reset으로 main이 d4419b7에 있다. GitHub의 main에는 아직 f3b8a90까지 있다. 이 상태에서 push하면 GitHub 쪽 사진이 빠지게 되므로 거절된다">
<defs><marker id="gr6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="me" cx="44" cy="54" r="24"/><use class="ic" href="#i-laptop" x="29" y="39" width="30" height="30"/><text class="chip" x="44" y="96">내 앨범</text>
<rect class="box" x="110" y="31" width="110" height="46" rx="6"/><text class="chip mono" x="165" y="46">d4419b7</text><text class="chip mono" x="165" y="66">main</text>
<text class="small" x="320" y="54">갈래에서 빠짐</text>
<path class="line dash" d="M165,82 L165,180" marker-end="url(#gr6)"/>
<circle class="bad blink" cx="165" cy="130" r="18"/><use class="ic" href="#i-x" x="153" y="118" width="24" height="24"/>
<text class="alert" x="250" y="130">push 거절</text>
<circle class="box" cx="44" cy="208" r="24"/><use class="ic" href="#i-cloud" x="29" y="193" width="30" height="30"/><text class="chip" x="44" y="250">GitHub</text>
<rect class="box" x="110" y="185" width="110" height="46" rx="6"/><text class="chip mono" x="165" y="208">d4419b7</text>
<path class="line" d="M266,208 L224,208" marker-end="url(#gr6)"/>
<rect class="bad" x="270" y="185" width="110" height="46" rx="6"/><text class="chip mono" x="325" y="200">f3b8a90</text><text class="chip mono" x="325" y="220">main</text>
</svg>
<ol class="steps">
<li>GitHub의 f3b8a90이 빠지게 돼서 거절돼요 (예시)</li>
<li>받아 오면(pull) f3b8a90이 도로 들어와요</li>
<li>받아 온 뒤 revert로 취소하면 돼요</li>
</ol>
<p class="more">push 거절과 pull은 <a href="{{ '/2026/12/16/github-push-pull-request/' | relative_url }}">4편</a>에서 봐요 · <a href="https://docs.github.com/en/get-started/using-git/dealing-with-non-fast-forward-errors">GitHub Docs: non-fast-forward 오류</a></p>
</section>

<section class="slide">
<h3>강제로 지운 실수가 다시 살아날 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 262" role="img" aria-label="1 준호가 받아 둔 앨범에는 d4419b7과 f3b8a90이 있다. 2 민지가 push --force로 올린 GitHub에는 d4419b7만 있고 f3b8a90은 빠졌다. 3 준호가 f3b8a90 다음에 찍은 새 사진 8a2c5f1을 올리면 GitHub에 f3b8a90도 함께 돌아온다. 번호는 설명용 예시다">
<defs><marker id="gr7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<text class="label center" x="200" y="18">① 준호가 받아 둔 앨범</text>
<rect class="box" x="16" y="34" width="96" height="40" rx="6"/><text class="chip mono" x="64" y="54">d4419b7</text>
<path class="line" d="M148,54 L116,54" marker-end="url(#gr7)"/>
<rect class="bad" x="152" y="34" width="96" height="40" rx="6"/><text class="chip mono" x="200" y="54">f3b8a90</text>
<path class="rule" d="M12,88 L388,88"/>
<text class="label center" x="200" y="106">② 민지가 --force로 올린 GitHub</text>
<rect class="box" x="16" y="122" width="96" height="40" rx="6"/><text class="chip mono" x="64" y="142">d4419b7</text>
<text class="alert" x="200" y="142">f3b8a90 빠짐</text>
<path class="rule" d="M12,176 L388,176"/>
<text class="label center" x="200" y="194">③ 준호가 새 사진을 올린 GitHub</text>
<rect class="box" x="16" y="210" width="96" height="40" rx="6"/><text class="chip mono" x="64" y="230">d4419b7</text>
<path class="line" d="M148,230 L116,230" marker-end="url(#gr7)"/>
<rect class="bad blink" x="152" y="210" width="96" height="40" rx="6"/><text class="chip mono" x="200" y="230">f3b8a90</text>
<path class="line" d="M284,230 L252,230" marker-end="url(#gr7)"/>
<rect class="new" x="288" y="210" width="96" height="40" rx="6"/><text class="chip mono" x="336" y="230">8a2c5f1</text>
</svg>
<ol class="steps">
<li>거절되자 민지는 push --force로 덮어 올려요</li>
<li>준호의 새 사진은 f3b8a90을 가리켜요 (예시)</li>
<li>그래서 올릴 때 f3b8a90도 함께 따라가요</li>
</ol>
<p class="more">강제 푸시(<code>push --force</code>)로 남의 사진이 빠지는 건 <a href="{{ '/2026/12/16/github-push-pull-request/' | relative_url }}">4편 '강제로 올리면 준호의 사진이 빠져요'</a> · <a href="https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches">GitHub Docs: 강제 push를 막는 보호된 갈래</a></p>
</section>

<section class="slide">
<h3>push한 커밋은 revert로 취소해요</h3>
<svg class="dg" viewBox="0 0 400 346" role="img" aria-label="위는 reset으로 main 이름표를 파랑 사진 d4419b7로 뒤로 옮겨 빨강 사진 f3b8a90이 갈래에서 빠지는 그림. 아래는 revert로 f3b8a90을 취소한 파랑 사진 9c4e7b2를 더하고 main이 그리로 간 뒤 git push로 GitHub에 올리는 그림. 9c4e7b2는 설명용 예시 번호다">
<defs><marker id="gr8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<text class="label center" x="200" y="18">reset: 이름표가 뒤로</text>
<rect class="kafka" x="30" y="36" width="70" height="28" rx="6"/><text class="chip mono" x="65" y="50">main</text>
<rect class="box" x="20" y="72" width="90" height="46" rx="6"/><text class="chip mono" x="65" y="87">d4419b7</text><text class="chip" x="65" y="107">파랑</text>
<path class="line dash" d="M146,95 L114,95" marker-end="url(#gr8)"/>
<rect class="line dash" x="150" y="72" width="90" height="46" rx="6"/><text class="chip mono" x="195" y="87">f3b8a90</text><text class="chip" x="195" y="107">빨강</text>
<text class="alert" x="320" y="95">사진이 빠져요</text>
<path class="rule" d="M12,136 L388,136"/>
<text class="label center" x="200" y="158">revert: 새 사진을 더해요</text>
<rect class="kafka" x="290" y="176" width="70" height="28" rx="6"/><text class="chip mono" x="325" y="190">main</text>
<rect class="box" x="20" y="212" width="90" height="46" rx="6"/><text class="chip mono" x="65" y="227">d4419b7</text><text class="chip" x="65" y="247">파랑</text>
<path class="line" d="M146,235 L114,235" marker-end="url(#gr8)"/>
<rect class="bad" x="150" y="212" width="90" height="46" rx="6"/><text class="chip mono" x="195" y="227">f3b8a90</text><text class="chip" x="195" y="247">빨강</text>
<path class="line" d="M276,235 L244,235" marker-end="url(#gr8)"/>
<rect class="new" x="280" y="212" width="90" height="46" rx="6"/><text class="chip mono" x="325" y="227">9c4e7b2</text><text class="chip" x="325" y="247">파랑</text>
<path class="line" d="M325,262 L325,296" marker-end="url(#gr8)"/>
<text class="chip mono" x="270" y="280">git push</text>
<circle class="box" cx="325" cy="320" r="22"/><use class="ic" href="#i-cloud" x="311" y="306" width="28" height="28"/>
<text class="chip" x="266" y="320">GitHub</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M325,262 L325,296"/></circle>
</svg>
<ol class="steps">
<li>revert는 취소하는 새 사진을 찍어요</li>
<li>보통의 push로 올려야 GitHub도 바뀌어요</li>
<li>고치던 파일이 남으면 revert가 멈출 수 있어요</li>
</ol>
<p class="more">합친 사진(merge commit)을 취소할 땐 -m 옵션이 더 필요해요 · <a href="https://git-scm.com/docs/git-revert">Git 문서: git revert</a></p>
</section>

<section class="slide">
<h3>revert는 그 사진이 바꾼 것만 되돌려요</h3>
<svg class="dg" viewBox="0 0 400 184" role="img" aria-label="앞 장과 다른 경우다. d4419b7은 색 파랑에 작은 글자, f3b8a90은 색을 빨강으로 바꾼 실수, 2a6d1c4는 글자를 크게 키운 사진이다. 여기서 f3b8a90을 revert한 4e8b1d7는 색만 파랑으로 돌아가고 큰 글자는 그대로다. 값과 번호는 설명용 예시다">
<defs><marker id="gr9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<text class="chip" x="44" y="20">원래</text><text class="alert" x="148" y="20">실수</text><text class="chip" x="252" y="20">글자 키움</text><text class="chip" x="356" y="20">실수 취소</text>
<rect class="box" x="6" y="40" width="76" height="126" rx="6"/><text class="chip mono" x="44" y="60">d4419b7</text><text class="chip" x="44" y="102">파랑</text><text class="chip" x="44" y="140">작게</text>
<path class="line" d="M108,103 L86,103" marker-end="url(#gr9)"/>
<rect class="bad" x="110" y="40" width="76" height="126" rx="6"/><text class="chip mono" x="148" y="60">f3b8a90</text><text class="chip" x="148" y="102">빨강</text><text class="chip" x="148" y="140">작게</text>
<path class="line" d="M212,103 L190,103" marker-end="url(#gr9)"/>
<rect class="box" x="214" y="40" width="76" height="126" rx="6"/><text class="chip mono" x="252" y="60">2a6d1c4</text><text class="chip" x="252" y="102">빨강</text><text class="chip" x="252" y="140">크게</text>
<path class="line" d="M316,103 L294,103" marker-end="url(#gr9)"/>
<rect class="new" x="318" y="40" width="76" height="126" rx="6"/><text class="chip mono" x="356" y="60">4e8b1d7</text><text class="chip" x="356" y="102">파랑</text><text class="chip" x="356" y="140">크게</text>
</svg>
<ol class="steps">
<li>이번엔 실수 뒤에 글자 키운 사진이 있어요</li>
<li>f3b8a90을 취소해도 큰 글자는 남아요 (예시)</li>
<li>같은 줄이나 바로 붙은 줄을 또 고쳤으면 충돌할 수 있어요</li>
</ol>
<p class="more">충돌은 <a href="{{ '/2026/12/16/git-merge-conflict/' | relative_url }}">3편</a> · 비밀번호는 revert해도 옛 사진에 남아요 (<a href="{{ '/2026/12/16/why-git/' | relative_url }}">1편</a>)</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">커밋 복구: reflog에서 번호를 찾아요</h2>

<section class="slide">
<h3>밀려난 사진의 번호는 reflog에 남아요</h3>
<svg class="dg" viewBox="0 0 400 196" role="img" aria-label="git reflog 결과. 첫 줄 d4419b7 HEAD@{0}: reset: moving to HEAD~1은 방금 reset해서 온 곳이고, 둘째 줄 f3b8a90 HEAD@{1}: commit: 버튼 색 빨강은 그전에 찍은 사진이다. 번호는 설명용 예시다">
<text class="chip mono" x="200" y="18">git reflog</text>
<rect class="box" x="10" y="40" width="380" height="68" rx="8"/>
<text class="chip mono" x="200" y="62">d4419b7 HEAD@{0}: reset: moving to HEAD~1</text>
<text class="small" x="200" y="88">방금 reset해서 온 곳</text>
<rect class="kafka" x="10" y="120" width="380" height="68" rx="8"/>
<text class="chip mono" x="200" y="142">f3b8a90 HEAD@{1}: commit: 버튼 색 빨강</text>
<text class="chip" x="200" y="168">밀려난 사진</text>
</svg>
<ol class="steps">
<li>HEAD가 지나간 기록(reflog)이 따로 남아요</li>
<li>HEAD@{1}은 HEAD가 한 번 전에 있던 곳이에요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/book/en/v2/Git-Internals-Maintenance-and-Data-Recovery">Pro Git: 데이터 복구</a></p>
</section>

<section class="slide">
<h3>찾은 번호에 갈래를 붙이면 복구돼요</h3>
<svg class="dg" viewBox="0 0 400 176" role="img" aria-label="main 이름표는 d4419b7에 둔 채, git branch rescue f3b8a90으로 밀려난 사진 f3b8a90에 rescue라는 새 갈래 이름표를 붙이는 그림">
<defs><marker id="gr10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="kafka" x="80" y="20" width="70" height="30" rx="6"/><text class="chip mono" x="115" y="35">main</text>
<rect class="new blink" x="250" y="20" width="70" height="30" rx="6"/><text class="chip mono" x="285" y="35">rescue</text>
<rect class="box" x="60" y="60" width="110" height="46" rx="6"/><text class="chip mono" x="115" y="83">d4419b7</text>
<path class="line" d="M226,83 L174,83" marker-end="url(#gr10)"/>
<rect class="box" x="230" y="60" width="110" height="46" rx="6"/><text class="chip mono" x="285" y="83">f3b8a90</text>
<text class="chip mono" x="200" y="146">git branch rescue f3b8a90</text>
</svg>
<ol class="steps">
<li>main을 안 옮기니 지금 것을 잃지 않아요</li>
<li>다시 넣을 땐 main에 서서 rescue를 합쳐요</li>
<li>고친 파일이 남았으면 merge 전에 커밋해요</li>
</ol>
<p class="more">합치기는 <a href="{{ '/2026/12/16/git-merge-conflict/' | relative_url }}">3편</a>에서 봐요 · <a href="https://git-scm.com/book/en/v2/Git-Internals-Maintenance-and-Data-Recovery">Pro Git: 데이터 복구</a></p>
</section>

<section class="slide">
<h3>reflog는 내 컴퓨터에 한동안만 남아요</h3>
<svg class="dg" viewBox="0 0 400 252" role="img" aria-label="reflog로 찾을 수 있는 것과 없는 것. 얼마 전에 커밋한 사진은 번호를 찾을 수 있다. 커밋한 적 없는 수정은 번호가 없다. 갈래에서 빠진 사진의 적힌 지 30일 넘은 기록은 지워질 수 있다">
<rect class="box" x="12" y="20" width="220" height="56" rx="8"/><text class="chip" x="122" y="48">얼마 전에 커밋한 사진</text>
<circle class="new" cx="260" cy="48" r="18"/><use class="ic" href="#i-check" x="248" y="36" width="24" height="24"/>
<text class="chip" x="338" y="48">찾아요</text>
<rect class="box" x="12" y="98" width="220" height="56" rx="8"/><text class="chip" x="122" y="126">커밋한 적 없는 수정</text>
<circle class="bad" cx="260" cy="126" r="18"/><use class="ic" href="#i-x" x="248" y="114" width="24" height="24"/>
<text class="chip" x="338" y="126">번호 없음</text>
<rect class="box" x="12" y="176" width="220" height="56" rx="8"/><text class="chip" x="122" y="194">갈래에서 빠진 사진의</text><text class="chip" x="122" y="216">적힌 지 30일 넘은 기록</text>
<circle class="bad" cx="260" cy="204" r="18"/><use class="ic" href="#i-x" x="248" y="192" width="24" height="24"/>
<text class="chip" x="338" y="204">지워질 수 있음</text>
</svg>
<ol class="steps">
<li>GitHub에 push해도 reflog는 안 올라가요</li>
<li>30일은 기본값이고 설정으로 바뀌어요</li>
</ol>
<p class="more">갈래에서 안 빠진 기록은 기본 90일이에요 · <a href="https://git-scm.com/docs/git-reflog">Git 문서: git reflog</a> · <a href="https://git-scm.com/docs/git-gc">git gc</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">조심: AI에게 되돌리기를 맡길 때</h2>

<section class="slide">
<h3>되돌리기 전에 커밋하고 갈래를 남겨요</h3>
<svg class="dg" viewBox="0 0 400 206" role="img" aria-label="1 남길 수정을 커밋하고 2 git branch backup으로 지금 사진에 backup 갈래를 붙인 뒤 3 AI가 되돌리게 하는 순서 그림">
<defs><marker id="gr11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="new" x="96" y="8" width="208" height="44" rx="8"/><text class="chip" x="200" y="30">① 남길 수정을 커밋해요</text>
<path class="line" d="M200,56 L200,78" marker-end="url(#gr11)"/>
<rect class="kafka" x="96" y="82" width="208" height="44" rx="8"/><text class="chip mono" x="200" y="104">② git branch backup</text>
<path class="line" d="M200,130 L200,152" marker-end="url(#gr11)"/>
<rect class="box" x="96" y="156" width="208" height="44" rx="8"/><text class="chip" x="200" y="178">③ 그다음 AI가 되돌려요</text>
</svg>
<ol class="steps">
<li>AI에게 ①과 ②를 먼저 해 달라고 해요</li>
<li>backup 갈래가 있으면 번호를 안 찾아도 돼요</li>
</ol>
</section>

<section class="slide">
<h3>부탁할 때는 push했는지도 말해요</h3>
<svg class="dg" viewBox="0 0 400 252" role="img" aria-label="위는 민지가 AI에게 방금 거 되돌려 줘라고만 말해 방법을 정하기 어려운 그림. 아래는 push까지 했고 기록은 남기고 취소해 달라고 말해 revert로 정해지는 그림">
<defs><marker id="gr12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="me" cx="34" cy="58" r="24"/><use class="ic" href="#i-user-round" x="19" y="43" width="30" height="30"/><text class="chip" x="34" y="100">민지</text>
<rect class="box" x="72" y="24" width="236" height="68" rx="8"/><text class="chip" x="190" y="58">방금 거 되돌려 줘</text>
<path class="line" d="M312,58 L336,58" marker-end="url(#gr12)"/>
<circle class="kafka" cx="366" cy="58" r="24"/><use class="ic" href="#i-bot" x="351" y="43" width="30" height="30"/>
<text class="alert" x="190" y="114">어디까지 갔지?</text>
<path class="rule" d="M12,132 L388,132"/>
<circle class="me" cx="34" cy="180" r="24"/><use class="ic" href="#i-user-round" x="19" y="165" width="30" height="30"/><text class="chip" x="34" y="222">민지</text>
<rect class="new" x="72" y="146" width="236" height="68" rx="8"/><text class="chip" x="190" y="168">push까지 했어</text><text class="chip" x="190" y="194">기록은 남기고 취소해 줘</text>
<path class="line" d="M312,180 L336,180" marker-end="url(#gr12)"/>
<circle class="kafka" cx="366" cy="180" r="24"/><use class="ic" href="#i-bot" x="351" y="165" width="30" height="30"/>
<text class="chip mono" x="190" y="238">revert</text>
</svg>
<ol class="steps">
<li>push 여부에 따라 안전한 방법이 달라요</li>
<li>남길 것과 버릴 것도 함께 말해요</li>
</ol>
</section>
</div>

</div>
