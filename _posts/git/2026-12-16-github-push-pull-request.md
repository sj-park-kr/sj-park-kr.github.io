---
layout: post
title: "깃허브(GitHub) push, pull, pull request 차이는? 사진 앨범으로 이해하는 협업"
description: "깃허브(GitHub) 협업에서 push(푸시), pull(풀), pull request(풀 리퀘스트·PR)는 뭐가 다를까? clone·fetch, push 거절(rejected), 코드 리뷰와 merge, 강제 푸시 주의점을 그림으로 설명합니다."
date: 2026-12-16 21:03:00 +0900
series: git
episode: 4
summary: "함께 일할 때 오가는 것은 파일이 아니라 사진(커밋)이에요. push로 올리고 pull로 받고, pull request로 main에 합쳐 달라고 부탁해요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-check=circle-check, i-x=circle-x. -->
<symbol id="i-folder" viewBox="0 0 24 24"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></symbol>
<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-cloud" viewBox="0 0 24 24"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></symbol>
<symbol id="i-laptop" viewBox="0 0 24 24"><path d="M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z"/><path d="M20.054 15.987H3.946"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></symbol>
<symbol id="i-git-pull-request" viewBox="0 0 24 24"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><path d="M6 9v12"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 사진이 각자 컴퓨터에만 있어요</h2>

<section class="slide">
<h3>내가 찍은 사진은 준호에게 안 보여요</h3>
<svg class="dg" viewBox="0 0 400 210" role="img" aria-label="민지의 컴퓨터에는 새 사진이 있지만 준호의 컴퓨터에는 그 사진이 없다. 두 컴퓨터는 저절로 이어지지 않는다">
<circle class="me" cx="70" cy="76" r="34"/><use class="ic" href="#i-laptop" x="49" y="55" width="42" height="42"/>
<text class="big" x="70" y="136">나(민지)</text>
<circle class="box" cx="330" cy="76" r="34"/><use class="ic" href="#i-laptop" x="309" y="55" width="42" height="42"/>
<text class="big" x="330" y="136">준호</text>
<path class="line dash" d="M108,76 L182,76"/>
<path class="line dash" d="M218,76 L292,76"/>
<circle class="bad" cx="200" cy="76" r="16"/><use class="ic" href="#i-x" x="189" y="65" width="22" height="22"/>
<text class="chip" x="200" y="42">저절로 안 가요</text>
<rect class="new" x="20" y="156" width="100" height="44" rx="6"/><text class="chip" x="70" y="178">새 사진</text>
<rect class="line dash" x="280" y="156" width="100" height="44" rx="6"/><text class="chip" x="330" y="178">사진 없음</text>
</svg>
<ol class="steps">
<li>나(민지)의 새 커밋은 내 앨범에만 담겨요</li>
<li>함께 앱을 만드는 준호는 못 봐요</li>
</ol>
<p class="more">앨범은 <a href="{{ '/2026/12/16/git-merge-conflict/' | relative_url }}">3편</a>에서 초록을 합친 e90f1c2에서 이어져요</p>
</section>

<section class="slide">
<h3>파일을 보내 덮으면 준호 수정이 사라져요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="민지는 화면.js의 버튼 색을 주황으로 고쳤고 준호는 같은 화면.js의 로그인 문구를 고쳤다. 민지가 메신저로 파일을 보내 준호가 덮어쓰면 준호의 로그인 문구 수정이 사라진다">
<defs><marker id="gp1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<text class="chip" x="80" y="18">민지의 화면.js</text>
<rect class="new" x="20" y="34" width="120" height="54" rx="6"/><text class="chip" x="80" y="61">버튼 색 주황</text>
<text class="chip" x="320" y="18">준호의 화면.js</text>
<rect class="box" x="260" y="34" width="120" height="54" rx="6"/><text class="chip" x="320" y="61">로그인 문구 고침</text>
<path class="line" d="M144,61 L254,61" marker-end="url(#gp1)"/>
<text class="chip" x="199" y="44">메신저로 보냄</text>
<path class="line" d="M320,92 L320,146" marker-end="url(#gp1)"/>
<text class="chip" x="268" y="120">덮어써요</text>
<rect class="bad blink" x="260" y="150" width="120" height="44" rx="6"/><text class="chip" x="320" y="172">버튼 색 주황</text>
<text class="alert" x="300" y="214">준호의 문구 고침은 사라짐</text>
</svg>
<ol class="steps">
<li>파일을 통째로 덮으면 상대 수정이 지워져요</li>
<li>누가 무엇을 고쳤는지도 남지 않아요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">사본: 인터넷 앨범에서 만나요</h2>

<section class="slide">
<h3>두 사람은 GitHub 앨범을 사이에 둬요</h3>
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="민지의 컴퓨터와 준호의 컴퓨터 사이에 GitHub의 앨범 사본이 있다. 두 사람 모두 사진을 GitHub에 올리고 GitHub에서 받는다">
<defs><marker id="gp2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="me" cx="56" cy="90" r="32"/><use class="ic" href="#i-laptop" x="36" y="70" width="40" height="40"/>
<circle class="box" cx="200" cy="90" r="32"/><use class="ic" href="#i-cloud" x="180" y="70" width="40" height="40"/>
<circle class="box" cx="344" cy="90" r="32"/><use class="ic" href="#i-laptop" x="324" y="70" width="40" height="40"/>
<path class="line" d="M92,80 L164,80" marker-end="url(#gp2)"/><text class="chip" x="128" y="62">올려요</text>
<path class="line" d="M164,102 L92,102" marker-end="url(#gp2)"/><text class="chip" x="128" y="122">받아요</text>
<path class="line" d="M308,80 L236,80" marker-end="url(#gp2)"/><text class="chip" x="272" y="62">올려요</text>
<path class="line" d="M236,102 L308,102" marker-end="url(#gp2)"/><text class="chip" x="272" y="122">받아요</text>
<text class="big" x="56" y="156">민지</text><text class="small" x="56" y="180">민지 앨범</text>
<text class="big" x="200" y="156">GitHub</text><text class="small" x="200" y="180">앨범 사본</text>
<text class="big" x="344" y="156">준호</text><text class="small" x="344" y="180">준호 앨범</text>
</svg>
<ol class="steps">
<li>깃허브의 이 저장소를 원격 저장소라고 해요</li>
<li>준호가 올리려면 저장소 쓰기 권한이 필요해요</li>
</ol>
<p class="more">권한이 없을 때 쓰는 방법: <a href="https://docs.github.com/en/pull-requests/reference/forks">GitHub Docs: fork</a></p>
</section>

<section class="slide">
<h3>민지는 먼저 내 앨범을 GitHub에 연결해요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="1 민지가 GitHub 웹에서 빈 저장소를 만든다. 2 GitHub의 저장소 주소를 받아 내 앨범에 origin으로 적는다. 3 git push -u origin main으로 사진을 처음 올린다">
<defs><marker id="gp21" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="me" cx="60" cy="26" r="20"/><use class="ic" href="#i-laptop" x="47" y="13" width="26" height="26"/>
<circle class="box" cx="340" cy="26" r="20"/><use class="ic" href="#i-cloud" x="327" y="13" width="26" height="26"/>
<text class="chip" x="60" y="62">민지</text><text class="chip" x="340" y="62">GitHub</text>
<path class="line dash" d="M60,76 L60,232"/>
<path class="line dash" d="M340,76 L340,232"/>
<text class="chip" x="200" y="88">① 빈 저장소를 만들어요</text>
<path class="line" d="M62,106 L336,106" marker-end="url(#gp21)"/>
<text class="chip mono" x="200" y="140">② git remote add origin 주소</text>
<path class="line" d="M338,158 L64,158" marker-end="url(#gp21)"/>
<text class="chip mono" x="200" y="192">③ git push -u origin main</text>
<path class="line" d="M62,210 L336,210" marker-end="url(#gp21)"/>
</svg>
<ol class="steps">
<li>빈 저장소는 GitHub 웹에서 만들어요</li>
<li>origin은 그 저장소 주소에 붙인 별명이에요</li>
<li>-u를 붙이면 다음부터 git push만 쳐요</li>
</ol>
<p class="more">빈 저장소에는 파일을 미리 넣지 않아요 · <a href="https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github">GitHub Docs: 내 코드를 GitHub에 올리기</a></p>
</section>

<section class="slide">
<h3>준호는 clone으로 앨범을 통째로 받아요</h3>
<svg class="dg" viewBox="0 0 400 256" role="img" aria-label="GitHub 앨범에 있는 지난 사진들과 e90f1c2 초록 합침 사진이 clone으로 준호의 컴퓨터에 모두 복사되고, 가장 새 사진의 파일이 작업 폴더에 펼쳐진다">
<defs><marker id="gp3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<text class="chip" x="135" y="18">GitHub 앨범</text>
<rect class="box" x="20" y="34" width="100" height="54" rx="6"/><text class="chip" x="70" y="61">지난 사진들</text>
<rect class="box" x="150" y="34" width="100" height="54" rx="6"/><text class="chip mono" x="200" y="51">e90f1c2</text><text class="chip" x="200" y="73">초록 합침</text>
<path class="line" d="M146,61 L124,61" marker-end="url(#gp3)"/>
<path class="line" d="M135,96 L135,158" marker-end="url(#gp3)"/>
<text class="chip mono" x="196" y="126">git clone 주소</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M135,96 L135,158"/></circle>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M254,193 L304,193"/></circle>
<rect class="new" x="20" y="166" width="100" height="54" rx="6"/><text class="chip" x="70" y="193">지난 사진들</text>
<rect class="new" x="150" y="166" width="100" height="54" rx="6"/><text class="chip mono" x="200" y="183">e90f1c2</text><text class="chip" x="200" y="205">초록 합침</text>
<path class="line" d="M146,193 L124,193" marker-end="url(#gp3)"/>
<path class="line" d="M254,193 L304,193" marker-end="url(#gp3)"/>
<text class="chip" x="280" y="174">펼쳐요</text>
<circle class="box" cx="342" cy="193" r="32"/><use class="ic" href="#i-folder" x="322" y="173" width="40" height="40"/>
<text class="chip" x="342" y="242">작업 폴더</text>
<text class="chip" x="135" y="242">준호 앨범</text>
</svg>
<ol class="steps">
<li>clone(복제)하면 지난 사진까지 통째로 와요</li>
<li>기본 갈래(보통 main)의 파일이 펼쳐져요</li>
<li>받아 온 곳은 origin이라는 이름으로 남아요</li>
</ol>
<p class="more">주소는 GitHub 저장소의 Code 버튼에서 복사해요 · 움직이는 점이 없는 화살표는 앞 사진을 가리켜요 · <a href="https://git-scm.com/docs/git-clone">Git 문서: git clone</a></p>
</section>

<section class="slide">
<h3>안 올린 것은 clone해도 안 따라와요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="민지 컴퓨터의 네 가지 중 push한 사진만 GitHub를 거쳐 준호 컴퓨터에 도착한다. 커밋만 한 사진, 커밋 안 한 수정, 커밋하지 않은 .env 비밀번호 파일은 도착하지 않는다">
<defs><marker id="gp4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<text class="chip" x="91" y="18">민지 컴퓨터</text>
<text class="chip" x="309" y="18">준호 컴퓨터</text>
<rect class="new" x="16" y="36" width="150" height="44" rx="6"/><text class="chip" x="91" y="58">push한 사진</text>
<rect class="box" x="16" y="92" width="150" height="44" rx="6"/><text class="chip" x="91" y="114">커밋만 한 사진</text>
<rect class="box" x="16" y="148" width="150" height="44" rx="6"/><text class="chip" x="91" y="170">커밋 안 한 수정</text>
<rect class="bad" x="16" y="204" width="150" height="44" rx="6"/><text class="chip" x="91" y="226">.env 비밀번호</text>
<path class="line" d="M170,58 L228,58" marker-end="url(#gp4)"/>
<path class="line dash" d="M170,114 L188,114"/>
<circle class="bad" cx="200" cy="114" r="11"/><use class="ic" href="#i-x" x="192" y="106" width="16" height="16"/>
<path class="line dash" d="M170,170 L188,170"/>
<circle class="bad" cx="200" cy="170" r="11"/><use class="ic" href="#i-x" x="192" y="162" width="16" height="16"/>
<path class="line dash" d="M170,226 L188,226"/>
<circle class="bad" cx="200" cy="226" r="11"/><use class="ic" href="#i-x" x="192" y="218" width="16" height="16"/>
<rect class="new" x="234" y="36" width="150" height="44" rx="6"/><text class="chip" x="309" y="58">도착해요</text>
<rect class="line dash" x="234" y="92" width="150" height="44" rx="6"/><text class="chip" x="309" y="114">없어요</text>
<rect class="line dash" x="234" y="148" width="150" height="44" rx="6"/><text class="chip" x="309" y="170">없어요</text>
<rect class="line dash" x="234" y="204" width="150" height="44" rx="6"/><text class="chip" x="309" y="226">없어요</text>
</svg>
<ol class="steps">
<li>clone은 GitHub에 있는 것만 받아요</li>
<li>.env는 앱이 읽는 비밀 값을 적는 파일이에요</li>
<li>없으면 준호 컴퓨터에선 앱이 안 켜질 수 있어요</li>
</ol>
<p class="more">꼭 필요한 비밀 값은 저장소 말고 안전한 방법으로 따로 건네요 · <a href="{{ '/2026/12/16/why-git/' | relative_url }}">1편: .gitignore와 비밀번호</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">올리기: push는 새 사진을 보내요</h2>

<section class="slide">
<h3>push는 GitHub에 새 사진을 더해요</h3>
<svg class="dg" viewBox="0 0 400 254" role="img" aria-label="민지 앨범의 main 이름표는 새 사진 5f07b2c 제목 바꿈에 있다. push하면 GitHub에 그 사진이 더해지고 GitHub의 main 이름표가 전에 있던 e90f1c2에서 5f07b2c로 옮겨 간다">
<defs><marker id="gp5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="kafka" x="262" y="2" width="56" height="22" rx="5"/><text class="chip mono" x="290" y="13">main</text>
<path class="line" d="M290,24 L290,36" marker-end="url(#gp5)"/>
<text class="chip" x="46" y="63">민지 앨범</text>
<rect class="box" x="96" y="38" width="108" height="50" rx="6"/><text class="chip mono" x="150" y="53">e90f1c2</text><text class="chip" x="150" y="73">초록 합침</text>
<rect class="new" x="236" y="38" width="108" height="50" rx="6"/><text class="chip mono" x="290" y="53">5f07b2c</text><text class="chip" x="290" y="73">제목 바꿈</text>
<path class="line" d="M232,63 L208,63" marker-end="url(#gp5)"/>
<path class="line" d="M290,94 L290,146" marker-end="url(#gp5)"/>
<text class="chip mono" x="326" y="120">push</text>
<text class="chip" x="46" y="177">GitHub</text>
<rect class="box" x="96" y="152" width="108" height="50" rx="6"/><text class="chip mono" x="150" y="167">e90f1c2</text><text class="chip" x="150" y="187">초록 합침</text>
<rect class="new" x="236" y="152" width="108" height="50" rx="6"/><text class="chip mono" x="290" y="167">5f07b2c</text><text class="chip" x="290" y="187">제목 바꿈</text>
<path class="line" d="M232,177 L208,177" marker-end="url(#gp5)"/>
<rect class="line dash" x="102" y="222" width="96" height="24" rx="5"/><text class="chip mono" x="150" y="234">main (전)</text>
<path class="line" d="M202,234 L258,234" marker-end="url(#gp5)"/>
<text class="chip" x="230" y="216">옮겨 감</text>
<path class="line" d="M290,220 L290,204" marker-end="url(#gp5)"/>
<rect class="kafka" x="262" y="222" width="56" height="24" rx="5"/><text class="chip mono" x="290" y="234">main</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M290,94 L290,146"/></circle>
</svg>
<ol class="steps">
<li>민지가 새로 찍은 사진 5f07b2c를 보내요</li>
<li>git push(푸시)는 지금 갈래만 올려요</li>
<li>GitHub의 main도 5f07b2c로 옮겨 가요</li>
</ol>
<p class="more">올리려는 갈래가 main일 때의 그림이에요 · <a href="https://git-scm.com/docs/git-push">Git 문서: git push</a></p>
</section>

<section class="slide">
<h3>준호가 먼저 올렸으면 push가 거절돼요</h3>
<svg class="dg" viewBox="0 0 400 272" role="img" aria-label="1 준호가 새 사진 3c9a1e8 도움말 추가를 GitHub의 main에 push한다. 2 민지가 push를 시작하면 민지의 Git이 GitHub의 main이 어느 사진인지 묻는다. 3 GitHub가 3c9a1e8이라고 답한다. 4 민지의 앨범에 없는 사진이므로 민지의 Git이 아무것도 보내지 않고 push를 거절한다">
<defs><marker id="gp6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="me" cx="60" cy="26" r="20"/><use class="ic" href="#i-laptop" x="47" y="13" width="26" height="26"/>
<circle class="box" cx="200" cy="26" r="20"/><use class="ic" href="#i-cloud" x="187" y="13" width="26" height="26"/>
<circle class="box" cx="340" cy="26" r="20"/><use class="ic" href="#i-laptop" x="327" y="13" width="26" height="26"/>
<text class="chip" x="60" y="62">민지</text><text class="chip" x="200" y="62">GitHub</text><text class="chip" x="340" y="62">준호</text>
<path class="line dash" d="M60,76 L60,214"/>
<path class="line dash" d="M200,76 L200,214"/>
<path class="line dash" d="M340,76 L340,214"/>
<text class="chip" x="270" y="88">① 도움말 3c9a1e8</text>
<path class="line" d="M338,106 L204,106" marker-end="url(#gp6)"/>
<text class="chip" x="130" y="135">② main은 몇 번이야?</text>
<path class="line" d="M62,150 L196,150" marker-end="url(#gp6)"/>
<text class="chip" x="130" y="179">③ 3c9a1e8이에요</text>
<path class="line" d="M198,194 L64,194" marker-end="url(#gp6)"/>
<rect class="bad blink" x="10" y="222" width="250" height="42" rx="8"/><text class="chip" x="135" y="243">④ 민지의 Git이 push를 거절해요</text>
</svg>
<ol class="steps">
<li>같은 main에 준호가 먼저 올린 경우예요</li>
<li>민지 앨범에 없는 번호라 민지의 Git이 멈춰요</li>
<li>받아서 민지 main에 합친 뒤 다시 올려요</li>
</ol>
<p class="more">화면에는 rejected(거절됨)라고 나와요 · <a href="https://docs.github.com/en/get-started/using-git/pushing-commits-to-a-remote-repository">GitHub Docs: 커밋 올리기</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">받기: 받아서 합치고 다시 올려요</h2>

<section class="slide">
<h3>fetch는 받아만 두고 파일은 안 바꿔요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="거절당한 민지가 fetch를 하면 GitHub의 3c9a1e8 도움말 추가 사진이 민지 앨범에 들어오고 origin/main 이름표가 가리킨다. 민지의 main 이름표는 5f07b2c에 그대로이고 작업 폴더 파일도 그대로다">
<defs><marker id="gp8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<text class="chip" x="62" y="20">민지 앨범</text>
<rect class="box" x="14" y="94" width="96" height="50" rx="6"/><text class="chip mono" x="62" y="109">e90f1c2</text><text class="chip" x="62" y="129">초록 합침</text>
<rect class="box" x="160" y="44" width="110" height="50" rx="6"/><text class="chip mono" x="215" y="59">5f07b2c</text><text class="chip" x="215" y="79">제목 바꿈</text>
<rect class="new" x="160" y="146" width="110" height="50" rx="6"/><text class="chip mono" x="215" y="161">3c9a1e8</text><text class="chip" x="215" y="181">도움말 추가</text>
<path class="line" d="M156,72 L114,104" marker-end="url(#gp8)"/>
<path class="line" d="M156,170 L114,136" marker-end="url(#gp8)"/>
<rect class="kafka" x="304" y="57" width="56" height="24" rx="5"/><text class="chip mono" x="332" y="69">main</text>
<path class="line" d="M302,69 L274,69" marker-end="url(#gp8)"/>
<rect class="kafka" x="298" y="159" width="98" height="24" rx="5"/><text class="chip mono" x="347" y="171">origin/main</text>
<path class="line" d="M296,171 L274,171" marker-end="url(#gp8)"/>
<circle class="box" cx="215" cy="260" r="26"/><use class="ic" href="#i-cloud" x="198" y="243" width="34" height="34"/>
<text class="chip" x="274" y="260">GitHub</text>
<path class="line" d="M215,230 L215,202" marker-end="url(#gp8)"/>
<text class="chip mono" x="250" y="218">fetch</text>
<circle class="box" cx="62" cy="230" r="26"/><use class="ic" href="#i-folder" x="45" y="213" width="34" height="34"/>
<text class="chip" x="62" y="276">파일 그대로</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M215,230 L215,202"/></circle>
</svg>
<ol class="steps">
<li>fetch(가져오기)는 새 사진을 받아만 둬요</li>
<li>새 사진은 origin/main(마지막 통신 때의 GitHub main)이 가리켜요</li>
<li>합치기 전에 무엇이 왔는지 살필 때 써요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/book/en/v2/Git-Branching-Remote-Branches">Pro Git: 원격 추적 브랜치</a></p>
</section>

<section class="slide">
<h3>방법을 안 정했으면 pull이 멈춰요</h3>
<svg class="dg" viewBox="0 0 400 212" role="img" aria-label="둘 다 새 사진이 있을 때 git pull을 치면 어떻게 합칠지 정해 달라며 멈춘다. 합치기를 고르려면 git pull --no-rebase로 다시 친다">
<defs><marker id="gp10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="box" x="80" y="6" width="240" height="38" rx="8"/><text class="chip mono" x="200" y="25">git pull</text>
<path class="line" d="M200,46 L200,70" marker-end="url(#gp10)"/>
<rect class="bad" x="50" y="74" width="300" height="56" rx="8"/><text class="chip" x="200" y="92">Git이 멈춰요</text><text class="chip" x="200" y="114">어떻게 합칠지 정해 주세요</text>
<path class="line" d="M200,132 L200,162" marker-end="url(#gp10)"/>
<text class="chip" x="248" y="147">다시 쳐요</text>
<rect class="new" x="80" y="166" width="240" height="40" rx="8"/><text class="chip mono" x="200" y="186">git pull --no-rebase</text>
</svg>
<ol class="steps">
<li>민지 main과 GitHub main이 갈라진 때예요</li>
<li>Git은 합칠 방법을 정해 달라고 해요</li>
<li>--no-rebase는 3편처럼 합치라는 뜻이에요</li>
</ol>
<p class="more">민지의 새 사진이 없으면 git pull만으로 받아져요 · 방법을 미리 설정해 두면 그대로 해요 · <a href="https://git-scm.com/docs/git-pull">Git 문서: git pull</a></p>
</section>

<section class="slide">
<h3>--no-rebase면 pull이 합치기까지 해요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="위 카드의 fetch 뒤에는 5f07b2c와 3c9a1e8이 따로 있고 main은 5f07b2c에 있다. 아래 카드의 git pull --no-rebase 뒤에는 두 사진을 가리키는 합친 사진 8a6d2f4가 생기고 main 이름표가 그리로 옮겨 간다. origin/main 이름표는 3c9a1e8에 남는다">
<defs><marker id="gp9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="138" rx="12"/>
<text class="label center" x="200" y="26">fetch만 하면</text>
<rect class="box" x="14" y="66" width="76" height="34" rx="5"/><text class="chip mono" x="52" y="83">e90f1c2</text>
<rect class="box" x="124" y="40" width="80" height="34" rx="5"/><text class="chip mono" x="164" y="57">5f07b2c</text>
<rect class="box" x="124" y="100" width="80" height="34" rx="5"/><text class="chip mono" x="164" y="117">3c9a1e8</text>
<path class="line" d="M120,57 L94,74" marker-end="url(#gp9)"/>
<path class="line" d="M120,117 L94,94" marker-end="url(#gp9)"/>
<rect class="kafka" x="238" y="45" width="56" height="24" rx="5"/><text class="chip mono" x="266" y="57">main</text>
<path class="line" d="M236,57 L208,57" marker-end="url(#gp9)"/>
<rect class="kafka" x="238" y="105" width="100" height="24" rx="5"/><text class="chip mono" x="288" y="117">origin/main</text>
<path class="line" d="M236,117 L208,117" marker-end="url(#gp9)"/>
<path class="rule" d="M12,152 L388,152"/>
<rect class="line" x="6" y="158" width="388" height="156" rx="12"/>
<text class="label center" x="200" y="178">pull --no-rebase까지 하면</text>
<rect class="box" x="14" y="228" width="76" height="34" rx="5"/><text class="chip mono" x="52" y="245">e90f1c2</text>
<rect class="box" x="124" y="194" width="80" height="34" rx="5"/><text class="chip mono" x="164" y="211">5f07b2c</text>
<rect class="box" x="124" y="264" width="80" height="34" rx="5"/><text class="chip mono" x="164" y="281">3c9a1e8</text>
<path class="line" d="M120,211 L94,236" marker-end="url(#gp9)"/>
<path class="line" d="M120,281 L94,256" marker-end="url(#gp9)"/>
<rect class="new blink" x="232" y="228" width="80" height="34" rx="5"/><text class="chip mono" x="272" y="245">8a6d2f4</text>
<path class="line" d="M228,238 L208,214" marker-end="url(#gp9)"/>
<path class="line" d="M228,252 L208,278" marker-end="url(#gp9)"/>
<rect class="kafka" x="338" y="233" width="52" height="24" rx="5"/><text class="chip mono" x="364" y="245">main</text>
<path class="line" d="M336,245 L316,245" marker-end="url(#gp9)"/>
<text class="chip" x="272" y="214">합친 사진</text>
<rect class="kafka" x="238" y="272" width="100" height="24" rx="5"/><text class="chip mono" x="288" y="284">origin/main</text>
<path class="line" d="M236,284 L208,284" marker-end="url(#gp9)"/>
</svg>
<ol class="steps">
<li>pull(끌어오기)은 fetch에 합치기를 더해요</li>
<li>준호의 수정이 작업 폴더에도 들어와요</li>
<li>커밋 안 한 수정과 겹치면 pull은 멈춰요</li>
</ol>
<p class="more"><a href="{{ '/2026/12/16/git-merge-conflict/' | relative_url }}">3편: 합치기와 충돌</a> · <a href="https://git-scm.com/docs/git-merge#_pre_merge_checks">Git 문서: 합치기 전 검사</a></p>
</section>

<section class="slide">
<h3>합친 8a6d2f4까지 올리면 이번엔 받아 줘요</h3>
<svg class="dg" viewBox="0 0 400 264" role="img" aria-label="민지가 git push를 하면 5f07b2c와 합친 사진 8a6d2f4가 GitHub에 올라간다. GitHub에 이미 있던 준호의 3c9a1e8을 8a6d2f4가 앞 사진으로 가리키므로 GitHub가 받고 main 이름표가 8a6d2f4로 옮겨 간다">
<defs><marker id="gp11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="me" cx="200" cy="30" r="26"/><use class="ic" href="#i-laptop" x="183" y="13" width="34" height="34"/>
<text class="chip" x="256" y="30">민지</text>
<path class="line" d="M200,60 L200,126" marker-end="url(#gp11)"/>
<text class="chip mono" x="244" y="88">git push</text>
<text class="chip" x="52" y="134">GitHub</text>
<text class="chip" x="316" y="140">새로 간 두 장</text>
<rect class="box" x="14" y="180" width="76" height="34" rx="5"/><text class="chip mono" x="52" y="197">e90f1c2</text>
<rect class="new" x="124" y="146" width="80" height="34" rx="5"/><text class="chip mono" x="164" y="163">5f07b2c</text>
<rect class="box" x="124" y="216" width="80" height="34" rx="5"/><text class="chip mono" x="164" y="233">3c9a1e8</text>
<rect class="new" x="232" y="180" width="80" height="34" rx="5"/><text class="chip mono" x="272" y="197">8a6d2f4</text>
<path class="line" d="M120,163 L94,188" marker-end="url(#gp11)"/>
<path class="line" d="M120,233 L94,208" marker-end="url(#gp11)"/>
<path class="line" d="M228,190 L208,166" marker-end="url(#gp11)"/>
<path class="line" d="M228,204 L208,230" marker-end="url(#gp11)"/>
<path class="line" d="M336,197 L316,197" marker-end="url(#gp11)"/>
<rect class="kafka" x="338" y="185" width="52" height="24" rx="5"/><text class="chip mono" x="364" y="197">main</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M200,60 L200,126"/></circle>
</svg>
<ol class="steps">
<li>pull로 만든 8a6d2f4를 git push로 올려요</li>
<li>준호 사진이 그 앞에 있어 이번엔 받아 줘요</li>
<li>GitHub의 main은 이제 8a6d2f4예요</li>
</ol>
</section>

<section class="slide">
<h3>강제로 올리면 준호의 사진이 빠져요</h3>
<svg class="dg" viewBox="0 0 400 296" role="img" aria-label="위 카드는 push가 거절된 때의 GitHub로 main 이름표가 준호의 사진 3c9a1e8에 있다. 아래 카드는 민지가 강제로 push한 뒤로 main 이름표가 민지의 사진 5f07b2c로 옮겨 가고 준호의 3c9a1e8은 main에서 빠진다">
<defs><marker id="gp7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="112" rx="12"/>
<text class="label center" x="200" y="28">거절된 때의 GitHub</text>
<rect class="box" x="30" y="50" width="90" height="44" rx="6"/><text class="chip mono" x="75" y="72">e90f1c2</text>
<rect class="new" x="170" y="50" width="100" height="44" rx="6"/><text class="chip" x="220" y="72">준호 3c9a1e8</text>
<path class="line" d="M166,72 L124,72" marker-end="url(#gp7)"/>
<rect class="kafka" x="308" y="60" width="56" height="24" rx="5"/><text class="chip mono" x="336" y="72">main</text>
<path class="line" d="M306,72 L274,72" marker-end="url(#gp7)"/>
<path class="rule" d="M12,124 L388,124"/>
<rect class="line" x="6" y="130" width="388" height="160" rx="12"/>
<text class="label center" x="200" y="152">강제로 올린 뒤</text>
<rect class="box" x="30" y="170" width="90" height="44" rx="6"/><text class="chip mono" x="75" y="192">e90f1c2</text>
<rect class="new" x="170" y="170" width="100" height="44" rx="6"/><text class="chip" x="220" y="192">민지 5f07b2c</text>
<path class="line" d="M166,192 L124,192" marker-end="url(#gp7)"/>
<rect class="kafka" x="308" y="180" width="56" height="24" rx="5"/><text class="chip mono" x="336" y="192">main</text>
<path class="line" d="M306,192 L274,192" marker-end="url(#gp7)"/>
<rect class="bad blink" x="170" y="232" width="100" height="44" rx="6"/><text class="chip" x="220" y="254">준호 3c9a1e8</text>
<path class="line" d="M166,248 L100,219" marker-end="url(#gp7)"/>
<text class="alert" x="332" y="254">main에서 빠짐</text>
</svg>
<ol class="steps">
<li>GitHub의 main에서 준호의 사진이 빠져요</li>
<li>git push --force는 거절 검사를 꺼요</li>
<li>거절되면 이 대신 받아서 합쳐 올려요</li>
</ol>
<p class="more">준호 컴퓨터에 있는 사진은 지워지지 않아요 · <a href="https://git-scm.com/docs/git-push">Git 문서: git push</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">부탁: pull request(PR)로 검토를 받아요</h2>

<section class="slide">
<h3>새 갈래를 올려도 main은 그대로예요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="민지가 new-color 갈래에서 찍은 b6f41d8 버튼 색 주황 사진을 push하면 GitHub에 new-color 이름표가 생긴다. GitHub의 main 이름표는 8a6d2f4에 그대로 있다">
<defs><marker id="gp12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<text class="chip" x="200" y="18">GitHub</text>
<rect class="box" x="50" y="36" width="110" height="52" rx="6"/><text class="chip mono" x="105" y="52">8a6d2f4</text><text class="chip" x="105" y="72">합친 사진</text>
<rect class="new" x="232" y="36" width="116" height="52" rx="6"/><text class="chip mono" x="290" y="52">b6f41d8</text><text class="chip" x="290" y="72">버튼 색 주황</text>
<path class="line" d="M228,62 L164,62" marker-end="url(#gp12)"/>
<rect class="kafka" x="77" y="112" width="56" height="24" rx="5"/><text class="chip mono" x="105" y="124">main</text>
<path class="line" d="M105,110 L105,92" marker-end="url(#gp12)"/>
<rect class="kafka" x="246" y="112" width="88" height="24" rx="5"/><text class="chip mono" x="290" y="124">new-color</text>
<path class="line" d="M290,110 L290,92" marker-end="url(#gp12)"/>
<path class="line" d="M290,170 L290,140" marker-end="url(#gp12)"/>
<text class="chip mono" x="180" y="156">push -u origin new-color</text>
<circle class="me" cx="290" cy="202" r="28"/><use class="ic" href="#i-laptop" x="272" y="184" width="36" height="36"/>
<text class="chip" x="290" y="248">민지</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M290,170 L290,140"/></circle>
</svg>
<ol class="steps">
<li>민지는 new-color를 새로 만들어 색을 바꿨어요</li>
<li>올린 갈래는 main과 따로 놓여요</li>
<li>처음 올릴 땐 갈래 이름까지 적어요</li>
</ol>
<p class="more">갈래는 <a href="{{ '/2026/12/16/git-branch/' | relative_url }}">2편: 갈래(브랜치)</a>에서 봐요</p>
</section>

<section class="slide">
<h3>pull request(PR)는 합쳐 달라는 부탁이에요</h3>
<svg class="dg" viewBox="0 0 400 264" role="img" aria-label="민지가 GitHub에 new-color를 main에 합쳐 달라는 pull request를 만든다. 그 안에는 바뀐 줄 버튼 색 초록에서 주황과 설명, 대화가 담기고 검토할 사람은 준호다">
<defs><marker id="gp13" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="me" cx="44" cy="120" r="28"/><use class="ic" href="#i-user-round" x="26" y="102" width="36" height="36"/><text class="big" x="44" y="174">민지</text>
<path class="line" d="M76,120 L128,120" marker-end="url(#gp13)"/>
<text class="chip" x="102" y="102">부탁</text>
<rect class="box" x="134" y="8" width="258" height="248" rx="10"/>
<circle class="kafka" cx="162" cy="36" r="18"/><use class="ic" href="#i-git-pull-request" x="150" y="24" width="24" height="24"/>
<text class="chip mono" x="274" y="36">main ← new-color</text>
<text class="chip" x="263" y="72">바뀐 줄</text>
<rect class="bad" x="150" y="86" width="226" height="32" rx="5"/><text class="chip" x="263" y="102">− 버튼 색 = 초록</text>
<rect class="new" x="150" y="124" width="226" height="32" rx="5"/><text class="chip" x="263" y="140">+ 버튼 색 = 주황</text>
<text class="chip" x="263" y="180">설명과 대화</text>
<rect class="line dash" x="150" y="192" width="226" height="30" rx="5"/><text class="chip" x="263" y="207">버튼이 눈에 띄게 색을 바꿨어요</text>
<text class="chip" x="263" y="240">검토할 사람 · 준호</text>
</svg>
<ol class="steps">
<li>풀 리퀘스트는 Git이 아닌 GitHub 기능이에요</li>
<li>민지가 준호에게 합쳐 달라고 부탁해요</li>
<li>만들기만 해서는 main이 안 바뀌어요</li>
</ol>
<p class="more">GitHub 웹에서 만들어요 · <a href="https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/creating-a-pull-request">GitHub Docs: pull request 만들기</a></p>
</section>

<section class="slide">
<h3>pull request는 가져가 달라는 말이에요</h3>
<svg class="dg" viewBox="0 0 400 214" role="img" aria-label="왼쪽 pull은 민지가 GitHub의 커밋을 가져오는 것이고 오른쪽 pull request는 민지의 new-color 커밋을 main이 가져가 달라고 부탁하는 것이다">
<defs><marker id="gp14" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="188" height="202" rx="12"/>
<text class="label center" x="100" y="28">pull</text>
<circle class="box" cx="66" cy="68" r="24"/><use class="ic" href="#i-cloud" x="50" y="52" width="32" height="32"/><text class="chip" x="124" y="68">GitHub</text>
<path class="line" d="M66,96 L66,128" marker-end="url(#gp14)"/>
<circle class="me" cx="66" cy="158" r="24"/><use class="ic" href="#i-laptop" x="50" y="142" width="32" height="32"/><text class="chip" x="124" y="158">민지</text>
<text class="chip" x="120" y="112">커밋</text>
<text class="chip" x="100" y="196">민지가 가져와요</text>
<path class="rule" d="M200,12 L200,206"/>
<rect class="line" x="206" y="6" width="188" height="202" rx="12"/>
<text class="label center" x="300" y="28">pull request</text>
<rect class="new" x="222" y="46" width="96" height="44" rx="6"/><text class="chip mono" x="270" y="68">new-color</text>
<path class="line" d="M270,94 L270,132" marker-end="url(#gp14)"/>
<rect class="box" x="222" y="136" width="96" height="44" rx="6"/><text class="chip mono" x="270" y="158">main</text>
<text class="chip" x="328" y="112">커밋</text>
<text class="chip" x="300" y="196">가져가 달라고 부탁</text>
</svg>
<ol class="steps">
<li>pull은 민지가 커밋을 가져오는 일이에요</li>
<li>PR은 민지 커밋을 가져가 달라는 부탁이에요</li>
</ol>
<p class="more">이름의 pull은 <a href="https://git-scm.com/docs/git-request-pull">Git 문서: git request-pull</a>의 가져가 달라는 뜻과 같아요</p>
</section>

<section class="slide">
<h3>준호는 셋 중 하나를 골라 답해요</h3>
<svg class="dg" viewBox="0 0 400 210" role="img" aria-label="검토하는 준호는 의견(Comment), 승인(Approve), 수정 요청(Request changes) 셋 중 하나를 골라 검토를 남긴다">
<defs><marker id="gp15" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="box" cx="56" cy="110" r="32"/><use class="ic" href="#i-user-round" x="36" y="90" width="40" height="40"/><text class="big" x="56" y="168">준호</text>
<text class="chip" x="62" y="40">셋 중 하나</text>
<path class="line" d="M94,96 L164,44" marker-end="url(#gp15)"/>
<path class="line" d="M94,110 L164,110" marker-end="url(#gp15)"/>
<path class="line" d="M94,124 L164,174" marker-end="url(#gp15)"/>
<rect class="box" x="170" y="14" width="220" height="56" rx="8"/><text class="chip" x="280" y="32">의견만 남겨요</text><text class="chip mono" x="280" y="54">Comment</text>
<rect class="new" x="170" y="82" width="220" height="56" rx="8"/><text class="chip" x="280" y="100">합쳐도 좋아요</text><text class="chip mono" x="280" y="122">Approve</text>
<rect class="bad" x="170" y="150" width="220" height="56" rx="8"/><text class="chip" x="280" y="168">고치고 합쳐 주세요</text><text class="chip mono" x="280" y="190">Request changes</text>
</svg>
<ol class="steps">
<li>저장소를 읽을 수 있으면 검토를 남길 수 있어요</li>
<li>바뀐 줄 하나를 골라 말을 달 수도 있어요</li>
<li>승인이 꼭 필요한지는 저장소 설정에 달렸어요</li>
</ol>
<p class="more">참고: <a href="https://docs.github.com/en/pull-requests/reference/pull-request-reviews">GitHub Docs: pull request 검토</a></p>
</section>

<section class="slide">
<h3>고쳐서 push하면 같은 PR에 담겨요</h3>
<svg class="dg" viewBox="0 0 400 248" role="img" aria-label="1 준호가 열려 있는 PR에 버튼 글씨가 안 보인다고 의견을 남긴다. 2 민지가 고쳐서 GitHub의 new-color에 push한다. 3 새 사진 4e2b9d1 글자 흰색이 b6f41d8과 함께 같은 PR에 담긴다">
<defs><marker id="gp16" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="box" cx="40" cy="40" r="24"/><use class="ic" href="#i-user-round" x="24" y="24" width="32" height="32"/><text class="chip" x="40" y="80">준호</text>
<text class="chip" x="60" y="104">글씨가 안 보여요</text>
<path class="line" d="M68,40 L116,40" marker-end="url(#gp16)"/>
<text class="chip" x="92" y="22">① 의견</text>
<rect class="box" x="120" y="8" width="272" height="104" rx="10"/>
<text class="chip" x="256" y="28">열려 있는 PR</text>
<rect class="box" x="134" y="48" width="118" height="50" rx="6"/><text class="chip mono" x="193" y="63">b6f41d8</text><text class="chip" x="193" y="83">색 주황</text>
<rect class="new blink" x="260" y="48" width="118" height="50" rx="6"/><text class="chip mono" x="319" y="63">4e2b9d1</text><text class="chip" x="319" y="83">글자 흰색</text>
<circle class="me" cx="56" cy="188" r="28"/><use class="ic" href="#i-laptop" x="38" y="170" width="36" height="36"/><text class="chip" x="56" y="232">민지</text>
<path class="line" d="M88,188 L196,188" marker-end="url(#gp16)"/>
<text class="chip" x="142" y="170">② 고쳐서 push</text>
<rect class="new" x="200" y="164" width="130" height="50" rx="6"/><text class="chip" x="265" y="179">GitHub의</text><text class="chip mono" x="265" y="199">new-color</text>
<path class="line" d="M265,160 L265,116" marker-end="url(#gp16)"/>
<text class="chip" x="326" y="138">③ PR에 담김</text>
</svg>
<ol class="steps">
<li>PR이 열려 있으면 새로 만들지 않아요</li>
<li>민지가 버튼 글씨를 흰색으로 고쳤어요</li>
<li>new-color에 올린 커밋이 PR에 붙어요</li>
</ol>
<p class="more">다시 확인한 준호가 승인해요 · <a href="https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/creating-a-pull-request">GitHub Docs: PR에 커밋 더하기</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">합치기: main이 바뀌는 순간이에요</h2>

<section class="slide">
<h3>합치면 GitHub의 main이 바뀌어요</h3>
<svg class="dg" viewBox="0 0 400 296" role="img" aria-label="민지가 GitHub의 Merge pull request 버튼을 누르면 옛 main 8a6d2f4와 new-color의 4e2b9d1 흰 글자를 함께 가리키는 합친 사진 1d7a9c4가 생기고 main 이름표가 그 사진으로 옮겨 간다">
<defs><marker id="gp17" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="me" cx="56" cy="32" r="22"/><use class="ic" href="#i-user-round" x="41" y="17" width="30" height="30"/>
<text class="chip" x="56" y="68">민지</text>
<path class="line" d="M82,32 L196,32" marker-end="url(#gp17)"/>
<text class="chip" x="138" y="16">눌러요</text>
<rect class="kafka" x="200" y="12" width="190" height="40" rx="8"/><text class="chip mono" x="295" y="32">Merge pull request</text>
<path class="line" d="M342,54 L342,70" marker-end="url(#gp17)"/>
<rect class="kafka" x="314" y="74" width="56" height="24" rx="5"/><text class="chip mono" x="342" y="86">main</text>
<path class="line" d="M342,100 L342,118" marker-end="url(#gp17)"/>
<text class="chip" x="50" y="108">옛 main</text>
<rect class="box" x="10" y="122" width="80" height="44" rx="5"/><text class="chip mono" x="50" y="144">8a6d2f4</text>
<rect class="new blink" x="302" y="122" width="80" height="44" rx="5"/><text class="chip mono" x="342" y="144">1d7a9c4</text>
<path class="line" d="M298,144 L94,144" marker-end="url(#gp17)"/>
<text class="chip" x="196" y="126">합친 사진</text>
<rect class="box" x="112" y="208" width="80" height="44" rx="5"/><text class="chip mono" x="152" y="222">b6f41d8</text><text class="chip" x="152" y="240">주황</text>
<rect class="box" x="218" y="208" width="80" height="44" rx="5"/><text class="chip mono" x="258" y="222">4e2b9d1</text><text class="chip" x="258" y="240">흰 글자</text>
<path class="line" d="M214,230 L196,230" marker-end="url(#gp17)"/>
<path class="line" d="M118,204 L66,170" marker-end="url(#gp17)"/>
<path class="line" d="M336,170 L294,204" marker-end="url(#gp17)"/>
<path class="line" d="M258,268 L258,256" marker-end="url(#gp17)"/>
<rect class="kafka" x="214" y="270" width="88" height="24" rx="5"/><text class="chip mono" x="258" y="282">new-color</text>
</svg>
<ol class="steps">
<li>민지가 GitHub의 Merge 버튼을 눌러요</li>
<li>합친 사진(merge commit)이 생겨요</li>
<li>저장소 쓰기 권한이 있어야 누를 수 있어요</li>
</ol>
<p class="more">충돌이 있으면 먼저 풀어야 해요 · 합치는 방식은 더 있어요: <a href="https://docs.github.com/en/pull-requests/reference/pull-request-merges">GitHub Docs: pull request 합치기</a></p>
</section>

<section class="slide">
<h3>민지 컴퓨터의 main은 저절로 안 바뀌어요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="위 카드는 합친 직후로 GitHub의 main은 1d7a9c4인데 민지의 main은 8a6d2f4다. 아래 카드는 main으로 옮겨 타 pull한 뒤로 민지의 main도 1d7a9c4가 된다">
<defs><marker id="gp18" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="98" rx="12"/>
<text class="label center" x="200" y="26">GitHub에서 합친 직후</text>
<rect class="new" x="24" y="42" width="148" height="50" rx="6"/><text class="chip" x="98" y="57">GitHub의 main</text><text class="chip mono" x="98" y="77">1d7a9c4</text>
<rect class="bad" x="228" y="42" width="148" height="50" rx="6"/><text class="chip" x="302" y="57">민지의 main</text><text class="chip mono" x="302" y="77">8a6d2f4</text>
<path class="rule" d="M12,110 L388,110"/>
<rect class="line" x="6" y="116" width="388" height="98" rx="12"/>
<text class="label center" x="200" y="136">main에서 pull한 뒤</text>
<rect class="new" x="24" y="152" width="148" height="50" rx="6"/><text class="chip" x="98" y="167">GitHub의 main</text><text class="chip mono" x="98" y="187">1d7a9c4</text>
<rect class="new" x="228" y="152" width="148" height="50" rx="6"/><text class="chip" x="302" y="167">민지의 main</text><text class="chip mono" x="302" y="187">1d7a9c4</text>
<path class="line" d="M176,177 L222,177" marker-end="url(#gp18)"/>
<text class="chip mono" x="200" y="164">pull</text>
</svg>
<ol class="steps">
<li>GitHub에서 합쳐도 민지 앨범은 그대로예요</li>
<li>main으로 옮겨 타고 pull해야 따라와요</li>
<li>준호의 컴퓨터도 pull해야 바뀌어요</li>
</ol>
<p class="more">git switch main 다음 git pull · GitHub 갈래를 지워도 민지의 갈래는 남아요 · <a href="https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/merging-a-pull-request">GitHub Docs: pull request 합친 뒤</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 올리고 무엇을 확인해요?</h2>

<section class="slide">
<h3>일은 최신 main에서 새 갈래로 시작해요</h3>
<svg class="dg" viewBox="0 0 400 346" role="img" aria-label="1 main에서 pull한다. 2 새 갈래를 만든다. 3 고치고 커밋한다. 4 갈래를 push한다. 5 PR로 검토를 받는다. 6 합치면 GitHub의 main이 앞으로 간다">
<defs><marker id="gp19" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="box" x="80" y="6" width="240" height="38" rx="8"/><text class="chip" x="200" y="25">① main에서 pull해요</text>
<path class="line" d="M200,46 L200,66" marker-end="url(#gp19)"/>
<rect class="box" x="80" y="68" width="240" height="38" rx="8"/><text class="chip" x="200" y="87">② 새 갈래를 만들어요</text>
<path class="line" d="M200,108 L200,128" marker-end="url(#gp19)"/>
<rect class="box" x="80" y="130" width="240" height="38" rx="8"/><text class="chip" x="200" y="149">③ 고치고 커밋해요</text>
<path class="line" d="M200,170 L200,190" marker-end="url(#gp19)"/>
<rect class="box" x="80" y="192" width="240" height="38" rx="8"/><text class="chip" x="200" y="211">④ 그 갈래를 push해요</text>
<path class="line" d="M200,232 L200,252" marker-end="url(#gp19)"/>
<rect class="box" x="80" y="254" width="240" height="32" rx="8"/><text class="chip" x="200" y="270">⑤ PR로 검토를 받아요</text>
<path class="line" d="M200,288 L200,306" marker-end="url(#gp19)"/>
<rect class="new" x="60" y="308" width="280" height="32" rx="8"/><text class="chip" x="200" y="324">⑥ 합치면 GitHub main이 앞으로 가요</text>
</svg>
<ol class="steps">
<li>옛 main에서 시작하면 충돌이 늘 수 있어요</li>
<li>합친 뒤에는 ①부터 다시 시작해요</li>
</ol>
</section>

<section class="slide">
<h3>혼자면 바로 push하고 함께면 PR을 써요</h3>
<svg class="dg" viewBox="0 0 400 204" role="img" aria-label="바로 push가 어울리는 때는 혼자 쓰는 저장소, 검토할 사람이 없을 때, 작은 메모 수정이다. PR이 어울리는 때는 함께 쓰는 저장소, 합치기 전에 확인받고 싶을 때, 앱 동작을 바꿀 때다">
<rect class="line" x="6" y="6" width="188" height="192" rx="12"/>
<text class="label center" x="100" y="30">main에 바로 push</text>
<text class="chip" x="100" y="76">혼자 쓰는 저장소</text>
<text class="chip" x="100" y="118">검토할 사람이 없음</text>
<text class="chip" x="100" y="160">작은 글 고치기</text>
<path class="rule" d="M200,12 L200,196"/>
<rect class="line" x="206" y="6" width="188" height="192" rx="12"/>
<text class="label center" x="300" y="30">PR</text>
<text class="chip" x="300" y="76">함께 쓰는 저장소</text>
<text class="chip" x="300" y="118">합치기 전 확인 필요</text>
<text class="chip" x="300" y="160">앱 동작을 바꿈</text>
</svg>
<ol class="steps">
<li>PR이면 main에 넣기 전에 사람이 살펴요</li>
<li>AI가 고친 것을 혼자 살필 때도 써요</li>
</ol>
<p class="more">main에 바로 push하지 못하게 막는 설정도 있어요 · <a href="https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches">GitHub Docs: 보호된 브랜치</a></p>
</section>

<section class="slide">
<h3>AI가 올리기 전에 세 가지를 물어봐요</h3>
<svg class="dg" viewBox="0 0 400 210" role="img" aria-label="민지가 AI 코딩 도우미에게 올리기를 맡기며 물어볼 세 가지는 어느 갈래에 올리는지, 강제 옵션을 쓰지 않는지, 비밀 파일이 사진에 없는지다">
<defs><marker id="gp20" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="me" cx="52" cy="104" r="32"/><use class="ic" href="#i-user-round" x="32" y="84" width="40" height="40"/><text class="big" x="52" y="162">민지</text>
<circle class="kafka" cx="52" cy="34" r="18"/><use class="ic" href="#i-bot" x="40" y="22" width="24" height="24"/><text class="chip" x="100" y="28">AI에게</text>
<path class="line" d="M88,90 L146,42" marker-end="url(#gp20)"/>
<path class="line" d="M88,104 L146,104" marker-end="url(#gp20)"/>
<path class="line" d="M88,118 L146,168" marker-end="url(#gp20)"/>
<rect class="box" x="152" y="14" width="238" height="56" rx="8"/><text class="chip" x="271" y="42">① 어느 갈래에 올려?</text>
<rect class="box" x="152" y="76" width="238" height="56" rx="8"/><text class="chip" x="271" y="104">② --force 안 쓰지?</text>
<rect class="box" x="152" y="138" width="238" height="56" rx="8"/><text class="chip" x="271" y="166">③ 비밀 파일 안 담았지?</text>
</svg>
<ol class="steps">
<li>지금 갈래는 git status 첫 줄에 나와요</li>
<li>거절되면 강제 말고 받아서 합치게 해요</li>
<li>비밀 값이 올라갔다면 그 값부터 바꿔요</li>
</ol>
<p class="more">잘못 올린 것은 <a href="{{ '/2026/12/16/git-restore-reset-revert/' | relative_url }}">5편: 되돌리기</a> · 비밀번호는 <a href="{{ '/2026/12/16/why-git/' | relative_url }}">1편</a>에서 봐요</p>
</section>
</div>

</div>
