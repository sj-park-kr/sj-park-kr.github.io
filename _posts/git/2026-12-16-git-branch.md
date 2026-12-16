---
layout: post
title: "깃(Git) 브랜치는 왜 필요할까? 사진 앨범으로 이해하는 만들기·전환·삭제"
description: "깃(Git) 브랜치(branch)란 뭘까? 폴더 복사와 뭐가 다른지, 브랜치 만들기(git branch)와 전환(git switch·checkout), HEAD, 커밋 안 한 변경과 stash, 브랜치 삭제 방법을 그림으로 설명합니다."
date: 2026-12-16 21:01:00 +0900
series: git
episode: 2
summary: "깃(Git) 브랜치(갈래)는 사진 한 장을 가리키는 이름표예요. 이름표를 하나 더 붙이고 옮겨 타서 찍으면 main은 그대로 둔 채 실험할 수 있어요."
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
<symbol id="i-key-round" viewBox="0 0 24 24"><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/></symbol>
<symbol id="i-database" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 실험이 되던 앱에 섞여요</h2>

<section class="slide">
<h3>한 줄로 찍으면 실험까지 함께 나가요</h3>
<svg class="dg" viewBox="0 0 400 248" role="img" aria-label="잘 켜지던 사진 뒤에 실험 사진 1과 덜 만든 실험 사진 2를 찍고 그 뒤에 급한 수정 사진을 찍은 그림. 급한 수정 사진을 사용자에게 내보내면 그 사진에는 앞의 실험까지 담겨 있다">
<defs><marker id="gb1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="236" rx="12"/>
<circle class="me" cx="347" cy="36" r="18"/><use class="ic" href="#i-user-round" x="336" y="25" width="22" height="22"/>
<text class="chip" x="248" y="36">사용자에게 내보내요</text>
<path class="line" d="M347,82 L347,58" marker-end="url(#gb1)"/>
<rect class="box" x="10" y="86" width="86" height="64" rx="7"/>
<text class="chip mono" x="53" y="108">7b2d4f0</text>
<text class="chip" x="53" y="130">잘 켜져요</text>
<path class="line" d="M106,118 L99,118" marker-end="url(#gb1)"/>
<rect class="bad" x="108" y="86" width="86" height="64" rx="7"/>
<text class="chip" x="151" y="118">실험 1</text>
<path class="line" d="M204,118 L197,118" marker-end="url(#gb1)"/>
<rect class="bad blink" x="206" y="86" width="86" height="64" rx="7"/>
<text class="chip" x="249" y="108">실험 2</text>
<text class="chip" x="249" y="130">덜 됐어요</text>
<path class="line" d="M302,118 L295,118" marker-end="url(#gb1)"/>
<rect class="new" x="304" y="86" width="86" height="64" rx="7"/>
<text class="chip" x="347" y="118">급한 수정</text>
<rect class="line dash" x="102" y="78" width="294" height="80" rx="8"/>
<text class="chip" x="249" y="178">이 사진에 실험까지 담겨요</text>
<text class="alert" x="200" y="214">급한 수정만 따로 못 내보내요</text>
</svg>
<ol class="steps">
<li>나(민지)가 실험을 바로 뒤에 찍어요</li>
<li>급한 수정도 그 실험 뒤에 찍게 돼요</li>
<li>그걸 내보내면 덜 만든 실험도 나가요</li>
</ol>
</section>

<section class="slide">
<h3>폴더를 복사하면 원본 수정을 손으로 옮겨요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="원본 폴더를 통째로 복사해 실험 폴더를 만든 뒤 원본에서는 오타를 고치고 실험에서는 색을 바꾼다. 원본의 오타 수정은 민지가 실험 폴더로 손으로 옮겨야 하는 그림">
<defs><marker id="gb2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="258" rx="12"/>
<circle class="box" cx="72" cy="70" r="34"/><use class="ic" href="#i-folder" x="51" y="49" width="42" height="42"/>
<circle class="new" cx="328" cy="70" r="34"/><use class="ic" href="#i-folder" x="307" y="49" width="42" height="42"/>
<path class="line" d="M112,70 L288,70" marker-end="url(#gb2)"/>
<text class="chip" x="200" y="52">① 통째로 복사</text>
<text class="big" x="72" y="128">원본 폴더</text><text class="big" x="328" y="128">실험 폴더</text>
<text class="chip" x="72" y="158">② 오타를 고침</text><text class="chip" x="328" y="158">③ 색을 바꿈</text>
<circle class="me" cx="200" cy="162" r="24"/><use class="ic" href="#i-user-round" x="185" y="147" width="30" height="30"/>
<path class="line dash" d="M72,178 L72,214 L328,214 L328,178" marker-end="url(#gb2)"/>
<text class="chip" x="200" y="236">④ 민지가 오타 수정을 옮겨요</text>
</svg>
<ol class="steps">
<li>원본에서 고친 것은 실험 폴더에 없어요</li>
<li>바뀐 파일과 줄을 민지가 찾아야 해요</li>
<li>실험이 늘면 폴더도 함께 늘어요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">갈래: 사진을 가리키는 이름표예요</h2>

<section class="slide">
<h3>갈래(브랜치)는 사진에 붙인 이름표예요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="사진 a1f9c3e 처음 화면 다음에 사진 7b2d4f0 로그인 버튼 추가가 있고 새 사진이 앞 사진을 가리킨다. main 이름표가 7b2d4f0 사진을 가리키는 그림">
<defs><marker id="gb3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="208" rx="12"/>
<rect class="box" x="30" y="128" width="130" height="66" rx="8"/><text class="chip mono" x="95" y="150">a1f9c3e</text><text class="chip" x="95" y="174">처음 화면</text>
<path class="line" d="M236,161 L166,161" marker-end="url(#gb3)"/>
<rect class="box" x="240" y="128" width="130" height="66" rx="8"/><text class="chip mono" x="305" y="150">7b2d4f0</text><text class="chip" x="305" y="174">로그인 버튼 추가</text>
<rect class="kafka" x="255" y="34" width="100" height="36" rx="8"/><text class="chip mono" x="305" y="52">main</text>
<path class="line" d="M305,72 L305,124" marker-end="url(#gb3)"/>
<text class="chip" x="180" y="52">이름표(갈래)</text>
<text class="chip" x="95" y="110">앞 사진</text>
</svg>
<ol class="steps">
<li>main은 따로 안 만들어도 있던 첫 갈래예요</li>
<li>main 갈래는 7b2d4f0 사진을 가리켜요</li>
<li>main에서 찍으면 이름표가 새 사진에 가요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell">Pro Git: 브랜치란 무엇인가</a></p>
</section>

<section class="slide">
<h3>이름표를 따라간 사진 줄도 갈래라 불러요</h3>
<svg class="dg" viewBox="0 0 400 210" role="img" aria-label="main 이름표가 7b2d4f0 사진을 가리키고 7b2d4f0은 앞 사진 a1f9c3e를 가리킨다. 이름표에서 따라갈 수 있는 두 사진을 점선으로 묶어 main 갈래의 사진이라고 표시한 그림">
<defs><marker id="gb21" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="198" rx="12"/>
<rect class="kafka" x="150" y="24" width="100" height="34" rx="7"/>
<text class="chip mono" x="200" y="41">main</text>
<path class="line" d="M252,41 L305,41 L305,86" marker-end="url(#gb21)"/>
<rect class="line dash" x="22" y="82" width="356" height="86" rx="8"/>
<rect class="box" x="36" y="94" width="130" height="62" rx="7"/>
<text class="chip mono" x="101" y="114">a1f9c3e</text>
<text class="chip" x="101" y="138">처음 화면</text>
<path class="line" d="M236,125 L170,125" marker-end="url(#gb21)"/>
<rect class="box" x="240" y="94" width="130" height="62" rx="7"/>
<text class="chip mono" x="305" y="114">7b2d4f0</text>
<text class="chip" x="305" y="138">로그인 버튼 추가</text>
<text class="chip" x="200" y="188">main 갈래의 사진</text>
</svg>
<ol class="steps">
<li>이름표는 사진 한 장만 가리켜요</li>
<li>앞 사진을 따라가면 한 줄이 나와요</li>
<li>"갈래에 쌓인다"는 이 줄이 늘어난다는 뜻</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell">Pro Git: 브랜치란 무엇인가</a></p>
</section>

<section class="slide">
<h3>브랜치 만들기는 이름표 하나 더 붙이기예요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="git branch new-color를 실행하면 7b2d4f0 사진에 main 이름표와 새 new-color 이름표가 함께 붙는 그림">
<defs><marker id="gb4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="248" rx="12"/>
<rect class="box" x="30" y="97" width="130" height="66" rx="8"/><text class="chip mono" x="95" y="119">a1f9c3e</text><text class="chip" x="95" y="143">처음 화면</text>
<path class="line" d="M236,130 L166,130" marker-end="url(#gb4)"/>
<rect class="box" x="240" y="97" width="130" height="66" rx="8"/><text class="chip mono" x="305" y="119">7b2d4f0</text><text class="chip" x="305" y="143">로그인 버튼 추가</text>
<rect class="kafka" x="255" y="24" width="100" height="34" rx="8"/><text class="chip mono" x="305" y="41">main</text>
<path class="line" d="M305,60 L305,93" marker-end="url(#gb4)"/>
<rect class="new" x="250" y="200" width="110" height="34" rx="8"/><text class="chip mono" x="305" y="217">new-color</text>
<path class="line" d="M305,196 L305,167" marker-end="url(#gb4)"/>
<text class="chip" x="120" y="200">민지가 실행해요</text>
<text class="chip mono" x="120" y="222">git branch new-color</text>
</svg>
<ol class="steps">
<li>new-color는 버튼 색 실험용 갈래예요</li>
<li>두 이름표가 같은 사진을 가리켜요</li>
<li>만들기만 해서 민지는 아직 main에 있어요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-branch">Git 문서: git branch</a></p>
</section>

<section class="slide">
<h3>갈래를 만들어도 폴더는 하나예요</h3>
<svg class="dg" viewBox="0 0 400 326" role="img" aria-label="위에서는 폴더 복사로 원본 폴더와 실험 폴더에 파일 세 개씩 모두 두 벌이 생긴다. 아래에서는 갈래를 써서 작업 폴더 하나에 파일 세 개가 있고 앨범의 사진 7b2d4f0 한 장에 main과 new-color 이름표 두 개가 붙어 있다">
<rect class="line" x="4" y="6" width="392" height="150" rx="12"/>
<text class="label center" x="200" y="28">폴더 복사</text>
<circle class="box" cx="48" cy="90" r="26"/><use class="ic" href="#i-folder" x="32" y="74" width="32" height="32"/><text class="chip" x="48" y="134">원본</text>
<rect class="box" x="84" y="48" width="96" height="28" rx="5"/><text class="chip" x="132" y="62">화면.js</text>
<rect class="box" x="84" y="84" width="96" height="28" rx="5"/><text class="chip" x="132" y="98">로그인.js</text>
<rect class="box" x="84" y="120" width="96" height="28" rx="5"/><text class="chip" x="132" y="134">설정.js</text>
<circle class="box" cx="248" cy="90" r="26"/><use class="ic" href="#i-folder" x="232" y="74" width="32" height="32"/><text class="chip" x="248" y="134">실험</text>
<rect class="new" x="284" y="48" width="96" height="28" rx="5"/><text class="chip" x="332" y="62">화면.js</text>
<rect class="new" x="284" y="84" width="96" height="28" rx="5"/><text class="chip" x="332" y="98">로그인.js</text>
<rect class="new" x="284" y="120" width="96" height="28" rx="5"/><text class="chip" x="332" y="134">설정.js</text>
<path class="rule" d="M12,166 L388,166"/>
<rect class="line" x="4" y="176" width="392" height="144" rx="12"/>
<text class="label center" x="200" y="196">갈래</text>
<circle class="box" cx="48" cy="254" r="26"/><use class="ic" href="#i-folder" x="32" y="238" width="32" height="32"/><text class="chip" x="48" y="298">폴더</text>
<rect class="box" x="84" y="212" width="96" height="28" rx="5"/><text class="chip" x="132" y="226">화면.js</text>
<rect class="box" x="84" y="248" width="96" height="28" rx="5"/><text class="chip" x="132" y="262">로그인.js</text>
<rect class="box" x="84" y="284" width="96" height="28" rx="5"/><text class="chip" x="132" y="298">설정.js</text>
<text class="chip" x="300" y="208">앨범</text>
<defs><marker id="gb18" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="kafka" x="214" y="226" width="86" height="30" rx="7"/>
<text class="chip mono" x="257" y="241">main</text>
<rect class="kafka" x="214" y="272" width="86" height="30" rx="7"/>
<text class="chip mono" x="257" y="287">new-color</text>
<rect class="box" x="322" y="234" width="66" height="60" rx="7"/>
<text class="chip mono" x="355" y="264">7b2d4f0</text>
<path class="line" d="M302,241 L319,252" marker-end="url(#gb18)"/>
<path class="line" d="M302,287 L319,276" marker-end="url(#gb18)"/>
<path class="line" d="M212,241 L184,241" marker-end="url(#gb18)"/>
<text class="chip" x="198" y="224">꺼냄</text>
</svg>
<ol class="steps">
<li>갈래를 만들면 이름표만 하나 늘어요</li>
<li>폴더에는 한 번에 한 갈래만 꺼내요</li>
<li>꺼내는 건 이름표 붙은 사진의 파일이에요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">옮겨 타기: 지금 갈래를 바꿔요</h2>

<section class="slide">
<h3>브랜치 전환은 HEAD를 옮기는 일이에요</h3>
<svg class="dg" viewBox="0 0 400 292" role="img" aria-label="위는 switch 전으로 HEAD가 main 이름표를 가리키고 아래는 git switch new-color 뒤로 HEAD가 new-color 이름표를 가리킨다. 두 이름표는 모두 7b2d4f0 사진을 가리킨다">
<defs><marker id="gb6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="134" rx="12"/>
<text class="label center" x="200" y="26">옮기기 전</text>
<rect class="me" x="16" y="44" width="72" height="32" rx="7"/><text class="chip mono" x="52" y="60">HEAD</text>
<text class="chip" x="52" y="96">지금 여기</text>
<path class="line" d="M92,60 L126,60" marker-end="url(#gb6)"/>
<rect class="kafka" x="130" y="44" width="104" height="32" rx="7"/><text class="chip mono" x="182" y="60">main</text>
<rect class="kafka" x="130" y="94" width="104" height="32" rx="7"/><text class="chip mono" x="182" y="110">new-color</text>
<path class="line" d="M238,60 L274,76" marker-end="url(#gb6)"/>
<path class="line" d="M238,110 L274,94" marker-end="url(#gb6)"/>
<rect class="box" x="278" y="54" width="106" height="62" rx="8"/><text class="chip mono" x="331" y="85">7b2d4f0</text>
<path class="rule" d="M12,148 L388,148"/>
<rect class="line" x="4" y="156" width="392" height="130" rx="12"/>
<text class="label center" x="200" y="176">git switch new-color 뒤</text>
<rect class="kafka" x="130" y="192" width="104" height="32" rx="7"/><text class="chip mono" x="182" y="208">main</text>
<rect class="me" x="16" y="242" width="72" height="32" rx="7"/><text class="chip mono" x="52" y="258">HEAD</text>
<text class="chip" x="52" y="224">지금 여기</text>
<path class="line" d="M92,258 L126,258" marker-end="url(#gb6)"/>
<rect class="kafka" x="130" y="242" width="104" height="32" rx="7"/><text class="chip mono" x="182" y="258">new-color</text>
<path class="line" d="M238,208 L274,224" marker-end="url(#gb6)"/>
<path class="line" d="M238,258 L274,242" marker-end="url(#gb6)"/>
<rect class="box" x="278" y="202" width="106" height="62" rx="8"/><text class="chip mono" x="331" y="233">7b2d4f0</text>
</svg>
<ol class="steps">
<li>지금 여기 표시(HEAD)는 지금 갈래를 가리켜요</li>
<li>민지가 git switch(옮기기)를 실행해요</li>
<li>이제 찍는 사진은 new-color 줄에 붙어요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-switch">Git 문서: git switch</a></p>
</section>

<section class="slide">
<h3>없는 갈래는 -c로 만들며 옮겨요</h3>
<svg class="dg" viewBox="0 0 400 244" role="img" aria-label="위는 git branch new-color로 만들고 git switch new-color로 옮기는 두 단계이고 아래는 git switch -c new-color 한 번으로 만들면서 옮기는 비교 그림">
<defs><marker id="gb22" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="116" rx="12"/>
<text class="label center" x="200" y="28">두 번에 나눠서</text>
<rect class="box" x="14" y="46" width="170" height="60" rx="7"/>
<text class="chip mono" x="99" y="66">git branch new-color</text>
<text class="chip" x="99" y="90">① 만들어요</text>
<path class="line" d="M188,76 L212,76" marker-end="url(#gb22)"/>
<rect class="box" x="216" y="46" width="170" height="60" rx="7"/>
<text class="chip mono" x="301" y="66">git switch new-color</text>
<text class="chip" x="301" y="90">② 옮겨요</text>
<path class="rule" d="M12,130 L388,130"/>
<rect class="line" x="4" y="138" width="392" height="100" rx="12"/>
<text class="label center" x="200" y="160">한 번에</text>
<rect class="new" x="60" y="176" width="280" height="52" rx="7"/>
<text class="chip mono" x="200" y="193">git switch -c new-color</text>
<text class="chip" x="200" y="215">만들고 바로 옮겨요</text>
</svg>
<ol class="steps">
<li>아직 없는 갈래는 -c를 붙여요</li>
<li>git checkout -b도 같은 일을 해요</li>
<li>이미 있는 갈래는 -c 없이 옮겨요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-switch">Git 문서: git switch</a> · <a href="https://git-scm.com/docs/git-checkout">Git 문서: git checkout</a></p>
</section>

<section class="slide">
<h3>새 사진을 찍으면 지금 갈래만 움직여요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="new-color에서 버튼 색 초록 사진 c83e5a1을 찍자 new-color 이름표와 HEAD는 새 사진으로 가고 main 이름표는 7b2d4f0에 그대로 있는 그림">
<defs><marker id="gb7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="238" rx="12"/>
<rect class="box" x="12" y="126" width="108" height="66" rx="8"/><text class="chip mono" x="66" y="148">a1f9c3e</text><text class="chip" x="66" y="172">처음 화면</text>
<path class="line" d="M144,159 L124,159" marker-end="url(#gb7)"/>
<rect class="box" x="146" y="126" width="108" height="66" rx="8"/><text class="chip mono" x="200" y="148">7b2d4f0</text><text class="chip" x="200" y="172">로그인 버튼 추가</text>
<path class="line" d="M278,159 L258,159" marker-end="url(#gb7)"/>
<rect class="new" x="280" y="126" width="108" height="66" rx="8"/><text class="chip mono" x="334" y="148">c83e5a1</text><text class="chip" x="334" y="172">버튼 색 초록</text>
<rect class="kafka" x="150" y="72" width="100" height="32" rx="7"/><text class="chip mono" x="200" y="88">main</text>
<path class="line" d="M200,106 L200,122" marker-end="url(#gb7)"/>
<rect class="me" x="290" y="18" width="88" height="30" rx="7"/><text class="chip mono" x="334" y="33">HEAD</text>
<path class="line" d="M334,50 L334,68" marker-end="url(#gb7)"/>
<rect class="kafka" x="284" y="72" width="100" height="32" rx="7"/><text class="chip mono" x="334" y="88">new-color</text>
<path class="line" d="M334,106 L334,122" marker-end="url(#gb7)"/>
<text class="chip" x="200" y="222">main은 제자리</text>
</svg>
<ol class="steps">
<li>new-color에서 초록으로 바꿔 커밋해요</li>
<li>new-color 이름표만 새 사진으로 가요</li>
<li>main은 되던 7b2d4f0에 그대로 있어요</li>
</ol>
</section>

<section class="slide">
<h3>브랜치를 바꾸면 폴더의 파일도 바뀌어요</h3>
<svg class="dg" viewBox="0 0 400 264" role="img" aria-label="위에서 민지가 main으로 옮기면 사진 7b2d4f0에서 꺼낸 작업 폴더의 화면.js가 버튼 색 = 회색이고 아래에서 new-color로 옮기면 사진 c83e5a1에서 꺼낸 같은 파일이 버튼 색 = 초록이 되는 그림">
<defs><marker id="gb8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="120" rx="12"/>
<text class="label center" x="200" y="26">민지가 main으로 옮기면</text>
<rect class="kafka" x="14" y="50" width="96" height="34" rx="7"/>
<text class="chip mono" x="62" y="67">main</text>
<text class="chip mono" x="62" y="102">7b2d4f0</text>
<path class="line" d="M114,67 L170,67" marker-end="url(#gb8)"/>
<text class="chip" x="142" y="50">꺼내요</text>
<circle class="box" cx="202" cy="67" r="26"/><use class="ic" href="#i-folder" x="186" y="51" width="32" height="32"/>
<text class="chip" x="202" y="110">작업 폴더</text>
<rect class="box" x="242" y="36" width="146" height="64" rx="8"/>
<text class="chip" x="315" y="57">화면.js</text>
<text class="chip" x="315" y="80">버튼 색 = 회색</text>
<path class="rule" d="M12,132 L388,132"/>
<rect class="line" x="4" y="138" width="392" height="120" rx="12"/>
<text class="label center" x="200" y="158">민지가 new-color로 옮기면</text>
<rect class="kafka" x="14" y="182" width="96" height="34" rx="7"/>
<text class="chip mono" x="62" y="199">new-color</text>
<text class="chip mono" x="62" y="234">c83e5a1</text>
<path class="line" d="M114,199 L170,199" marker-end="url(#gb8)"/>
<text class="chip" x="142" y="182">꺼내요</text>
<circle class="box" cx="202" cy="199" r="26"/><use class="ic" href="#i-folder" x="186" y="183" width="32" height="32"/>
<text class="chip" x="202" y="242">작업 폴더</text>
<rect class="new" x="242" y="168" width="146" height="64" rx="8"/>
<text class="chip" x="315" y="189">화면.js</text>
<text class="chip" x="315" y="212">버튼 색 = 초록</text>
</svg>
<ol class="steps">
<li>민지가 main으로 옮기면 회색이 돼요</li>
<li>초록은 new-color 사진에 남아 있어요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell">Pro Git: 브랜치를 옮기면 작업 폴더가 바뀜</a></p>
</section>

<section class="slide">
<h3>Git에 안 담은 것은 갈래를 안 따라가요</h3>
<svg class="dg" viewBox="0 0 400 286" role="img" aria-label="main의 화면.js는 버튼 색 = 파랑이고 new-color의 화면.js는 버튼 색 = 초록이다. Git에 담지 않은 .env 파일과 폴더 밖 데이터베이스는 갈래마다 따로 있지 않고 두 갈래가 하나를 함께 쓴다">
<defs><marker id="gb20" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="184" height="110" rx="12"/>
<text class="label center" x="96" y="28">main</text>
<rect class="box" x="20" y="46" width="156" height="56" rx="8"/>
<text class="chip" x="96" y="64">화면.js</text>
<text class="chip" x="96" y="86">버튼 색 = 파랑</text>
<path class="rule" d="M200,12 L200,116"/>
<path class="rule" d="M12,134 L388,134"/>
<rect class="line" x="210" y="6" width="184" height="110" rx="12"/>
<text class="label center" x="300" y="28">new-color</text>
<rect class="new" x="224" y="46" width="156" height="56" rx="8"/>
<text class="chip" x="300" y="64">화면.js</text>
<text class="chip" x="300" y="86">버튼 색 = 초록</text>
<path class="line" d="M98,118 L160,148" marker-end="url(#gb20)"/>
<path class="line" d="M302,118 L240,148" marker-end="url(#gb20)"/>
<rect class="line" x="20" y="152" width="360" height="126" rx="12"/>
<text class="chip" x="200" y="170">두 갈래가 함께 쓰는 하나</text>
<circle class="box" cx="110" cy="212" r="24"/><use class="ic" href="#i-key-round" x="95" y="197" width="30" height="30"/>
<text class="chip" x="110" y="248">.env</text>
<text class="chip" x="110" y="266">사진에 안 담음</text>
<circle class="box" cx="290" cy="212" r="24"/><use class="ic" href="#i-database" x="275" y="197" width="30" height="30"/>
<text class="chip" x="290" y="248">데이터베이스(DB)</text>
<text class="chip" x="290" y="266">폴더 밖</text>
</svg>
<ol class="steps">
<li>폴더의 .env 하나를 두 갈래가 같이 써요</li>
<li>실험 앱이 DB에 쓴 값도 그대로 남아요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/gitignore">Git 문서: gitignore</a></p>
</section>

<section class="slide">
<h3>main에서 고치면 급한 수정만 나가요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="1 민지가 git switch main으로 옮기고 2 버튼 색 파랑을 커밋해 d4419b7을 만든다. 사진 줄은 7b2d4f0에서 갈라져 위에는 new-color의 초록 c83e5a1, 아래에는 main의 파랑 d4419b7이 있다. 3 d4419b7만 사용자에게 내보내면 실험 c83e5a1은 들어가지 않는다">
<defs><marker id="gb9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="288" rx="12"/>
<text class="chip" x="100" y="30">① git switch main</text>
<text class="chip" x="100" y="56">② 파랑을 커밋해요</text>
<rect class="box" x="12" y="112" width="108" height="66" rx="7"/>
<text class="chip mono" x="66" y="134">a1f9c3e</text>
<text class="chip" x="66" y="158">처음 화면</text>
<path class="line" d="M144,145 L124,145" marker-end="url(#gb9)"/>
<rect class="box" x="146" y="112" width="108" height="66" rx="7"/>
<text class="chip mono" x="200" y="134">7b2d4f0</text>
<text class="chip" x="200" y="158">로그인 버튼 추가</text>
<rect class="box" x="280" y="62" width="108" height="66" rx="7"/>
<text class="chip mono" x="334" y="84">c83e5a1</text>
<text class="chip" x="334" y="108">버튼 색 초록</text>
<rect class="new" x="280" y="164" width="108" height="66" rx="7"/>
<text class="chip mono" x="334" y="186">d4419b7</text>
<text class="chip" x="334" y="210">버튼 색 파랑</text>
<path class="line" d="M276,95 L258,128" marker-end="url(#gb9)"/>
<path class="line" d="M276,197 L258,164" marker-end="url(#gb9)"/>
<rect class="kafka" x="284" y="18" width="100" height="30" rx="7"/>
<text class="chip mono" x="334" y="33">new-color</text>
<path class="line" d="M334,50 L334,58" marker-end="url(#gb9)"/>
<rect class="kafka" x="284" y="250" width="100" height="30" rx="7"/>
<text class="chip mono" x="334" y="265">main</text>
<path class="line" d="M334,248 L334,234" marker-end="url(#gb9)"/>
<rect class="me" x="164" y="250" width="72" height="30" rx="7"/>
<text class="chip mono" x="200" y="265">HEAD</text>
<path class="line" d="M240,265 L280,265" marker-end="url(#gb9)"/>
<circle class="me" cx="62" cy="238" r="22"/><use class="ic" href="#i-user-round" x="49" y="225" width="27" height="27"/>
<text class="chip" x="62" y="276">사용자</text>
<path class="line" d="M276,218 L90,238" marker-end="url(#gb9)"/>
<text class="chip" x="150" y="206">③ 이것만 내보내요</text>
</svg>
<ol class="steps">
<li>d4419b7의 앞 사진에는 실험이 없어요</li>
<li>그래서 급한 수정만 내보낼 수 있어요</li>
<li>두 줄은 7b2d4f0까지를 함께 써요</li>
</ol>
<p class="more">갈라진 두 줄을 합치는 방법은 <a href="{{ '/2026/12/16/git-merge-conflict/' | relative_url }}">3편 브랜치 합치기(merge)와 충돌</a>에서 봐요</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">수정 중: 커밋 안 한 것을 조심해요</h2>

<section class="slide">
<h3>두 갈래의 파일이 같으면 수정이 따라와요</h3>
<svg class="dg" viewBox="0 0 400 244" role="img" aria-label="main 사진의 로그인.js와 new-color 사진의 로그인.js는 내용이 같다. 로그인.js를 고치고 커밋하지 않은 채 git switch new-color를 하면 작업 폴더의 고친 내용이 그대로 남은 채 옮겨 간다">
<defs><marker id="gb11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="232" rx="12"/>
<rect class="box" x="14" y="28" width="160" height="58" rx="7"/>
<text class="chip" x="94" y="46">main 사진</text>
<text class="chip" x="94" y="70">로그인.js </text>
<text class="big" x="200" y="57">=</text>
<rect class="box" x="226" y="28" width="160" height="58" rx="7"/>
<text class="chip" x="306" y="46">new-color 사진</text>
<text class="chip" x="306" y="70">로그인.js </text>
<path class="line" d="M200,92 L200,146" marker-end="url(#gb11)"/>
<text class="chip mono" x="300" y="120">git switch new-color</text>
<rect class="bad" x="70" y="150" width="260" height="72" rx="8"/>
<text class="chip" x="200" y="170">작업 폴더의 로그인.js</text>
<text class="chip" x="200" y="192">고친 내용 · 커밋 전</text>
<text class="chip" x="200" y="212">그대로 남아요</text>
</svg>
<ol class="steps">
<li>두 갈래의 커밋된 로그인.js가 같아요</li>
<li>HEAD만 옮겨 가고 고친 파일은 남아요</li>
<li>여기서 커밋하면 new-color에 담겨요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-switch">Git 문서: git switch</a></p>
</section>

<section class="slide">
<h3>두 갈래의 파일이 다르면 Git이 멈춰요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="main 사진의 화면.js는 파랑이고 new-color 사진의 화면.js는 초록으로 다르다. 작업 폴더의 화면.js를 빨강으로 고치고 커밋하지 않은 채 git switch new-color를 하면 Git이 아무것도 바꾸지 않고 멈추며 overwritten by checkout이라는 오류를 낸다">
<defs><marker id="gb12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="258" rx="12"/>
<rect class="box" x="14" y="28" width="160" height="58" rx="7"/>
<text class="chip" x="94" y="46">main 사진</text>
<text class="chip" x="94" y="70">화면.js 파랑</text>
<text class="big" x="200" y="57">≠</text>
<rect class="box" x="226" y="28" width="160" height="58" rx="7"/>
<text class="chip" x="306" y="46">new-color 사진</text>
<text class="chip" x="306" y="70">화면.js 초록</text>
<path class="line" d="M200,92 L200,108"/>
<circle class="bad" cx="200" cy="126" r="16"/><use class="ic" href="#i-x" x="190" y="116" width="20" height="20"/>
<text class="chip mono" x="300" y="120">git switch new-color</text>
<rect class="bad" x="70" y="150" width="260" height="72" rx="8"/>
<text class="chip" x="200" y="170">작업 폴더의 화면.js</text>
<text class="chip" x="200" y="192">빨강 · 커밋 전</text>
<text class="chip" x="200" y="212">그대로 남아요</text>
<text class="alert" x="200" y="240">덮어쓰게 된다는 오류가 나요</text>
<text class="chip mono" x="200" y="256">overwritten by checkout</text>
</svg>
<ol class="steps">
<li>초록을 꺼내면 빨강이 사라지게 돼요</li>
<li>그래서 Git은 아무것도 안 바꾸고 멈춰요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-switch">Git 문서: git switch</a></p>
</section>

<section class="slide">
<h3>무시한 파일은 경고 없이 덮여요</h3>
<svg class="dg" viewBox="0 0 400 232" role="img" aria-label="작업 폴더에는 .gitignore에 적어 사진에 담지 않은 내 .env가 있다. 옮겨 갈 다른 갈래의 사진에는 .env가 담겨 있다. 그 갈래로 옮기면 Git이 경고 없이 내 .env를 그 사진의 .env로 덮는다">
<defs><marker id="gb23" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="220" rx="12"/>
<text class="chip" x="90" y="32">내 작업 폴더</text>
<text class="chip" x="310" y="32">옮길 갈래의 사진</text>
<rect class="bad" x="20" y="48" width="140" height="116" rx="8"/>
<circle class="box" cx="90" cy="90" r="22"/><use class="ic" href="#i-key-round" x="77" y="77" width="27" height="27"/>
<text class="chip" x="90" y="128">내 .env</text>
<text class="chip" x="90" y="150">사진에 안 담음</text>
<rect class="box" x="240" y="48" width="140" height="116" rx="8"/>
<circle class="box" cx="310" cy="90" r="22"/><use class="ic" href="#i-key-round" x="297" y="77" width="27" height="27"/>
<text class="chip" x="310" y="128">다른 .env</text>
<text class="chip" x="310" y="150">사진에 담김</text>
<path class="line" d="M236,106 L164,106" marker-end="url(#gb23)"/>
<text class="chip" x="200" y="88">덮어요</text>
<text class="alert" x="200" y="196">묻지도 않고 바뀌어요</text>
</svg>
<ol class="steps">
<li>.gitignore에 적은 파일이 무시한 파일이에요</li>
<li>다른 갈래가 .env를 담았을 때 생겨요</li>
<li>옮기면 내 .env에 적은 내용이 사라져요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-checkout">Git 문서: git checkout</a></p>
</section>

<section class="slide">
<h3>Git이 멈추면 커밋하거나 잠시 치워 둬요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="위 방법은 빨강 수정을 main에 커밋한 뒤 옮긴다. 아래 방법은 빨강 수정을 stash로 치워 둔 뒤 옮긴다">
<defs><marker id="gb13" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="116" rx="12"/>
<text class="label center" x="200" y="28">남길 수정이면 커밋</text>
<rect class="bad" x="16" y="50" width="92" height="52" rx="7"/>
<text class="chip" x="62" y="76">빨강</text>
<path class="line" d="M112,76 L146,76" marker-end="url(#gb13)"/>
<rect class="new" x="150" y="50" width="100" height="52" rx="7"/>
<text class="chip" x="200" y="68">main에</text>
<text class="chip" x="200" y="88">커밋</text>
<path class="line" d="M254,76 L288,76" marker-end="url(#gb13)"/>
<rect class="box" x="292" y="50" width="92" height="52" rx="7"/>
<text class="chip" x="338" y="76">옮겨요</text>
<path class="rule" d="M12,130 L388,130"/>
<rect class="line" x="4" y="138" width="392" height="116" rx="12"/>
<text class="label center" x="200" y="160">덜 끝난 수정이면 stash</text>
<rect class="bad" x="16" y="182" width="92" height="52" rx="7"/>
<text class="chip" x="62" y="208">빨강</text>
<path class="line" d="M112,208 L146,208" marker-end="url(#gb13)"/>
<rect class="kafka" x="150" y="182" width="100" height="52" rx="7"/>
<text class="chip" x="200" y="200">stash로</text>
<text class="chip" x="200" y="220">치워 둠</text>
<path class="line" d="M254,208 L288,208" marker-end="url(#gb13)"/>
<rect class="box" x="292" y="182" width="92" height="52" rx="7"/>
<text class="chip" x="338" y="208">옮겨요</text>
</svg>
<ol class="steps">
<li>main에 남길 수정이면 커밋하고 옮겨요</li>
<li>덜 끝난 수정이면 치워 두고 옮겨요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-stash">Git 문서: git stash</a></p>
</section>

<section class="slide">
<h3>stash는 커밋 없이 수정을 맡아 둬요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="1 main의 작업 폴더에 있는 빨강 수정을 git stash로 앨범 안 보관 칸에 맡긴다. 2 깨끗해진 폴더로 new-color에 다녀온다. 3 main에 돌아와 git stash pop으로 빨강 수정을 폴더에 다시 꺼낸다">
<defs><marker id="gb19" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="258" rx="12"/>
<text class="chip" x="78" y="28">작업 폴더</text>
<text class="chip" x="326" y="28">앨범(.git) 안</text>
<rect class="bad" x="16" y="48" width="124" height="50" rx="7"/>
<text class="chip" x="78" y="73">빨강 수정 중</text>
<path class="line" d="M144,73 L262,73" marker-end="url(#gb19)"/>
<text class="chip mono" x="203" y="56">① git stash</text>
<rect class="kafka" x="266" y="48" width="120" height="200" rx="8"/>
<text class="chip" x="326" y="136">맡긴</text>
<text class="chip" x="326" y="160">빨강 수정</text>
<rect class="new" x="16" y="120" width="124" height="56" rx="7"/>
<text class="chip" x="78" y="138">② 다른 갈래에</text>
<text class="chip" x="78" y="160">다녀와요</text>
<rect class="bad" x="16" y="198" width="124" height="50" rx="7"/>
<text class="chip" x="78" y="223">빨강 수정 중</text>
<path class="line" d="M262,223 L144,223" marker-end="url(#gb19)"/>
<text class="chip mono" x="203" y="206">③ git stash pop</text>
</svg>
<ol class="steps">
<li>맡기면 폴더가 깨끗해져 옮길 수 있어요</li>
<li>main에 돌아와 pop(꺼내기)해요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-stash">Git 문서: git stash</a></p>
</section>

<section class="slide">
<h3>-f를 붙이면 커밋 안 한 수정을 버려요</h3>
<svg class="dg" viewBox="0 0 400 278" role="img" aria-label="1 Git이 옮기기를 멈춘 뒤 2 AI가 git switch -f new-color를 실행하면 작업 폴더에서 커밋하지 않은 화면.js의 빨강 수정과 로그인.js 수정이 모두 버려지는 그림">
<defs><marker id="gb14" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="266" rx="12"/>
<text class="chip" x="200" y="28">① Git이 옮기기를 멈춰요</text>
<circle class="box" cx="72" cy="80" r="28"/><use class="ic" href="#i-bot" x="55" y="63" width="34" height="34"/>
<text class="chip" x="122" y="80">AI</text>
<path class="line" d="M72,112 L72,150" marker-end="url(#gb14)"/>
<text class="chip mono" x="220" y="130">② git switch -f new-color</text>
<rect class="line dash" x="16" y="154" width="368" height="108" rx="8"/>
<text class="chip" x="200" y="172">작업 폴더의 커밋 안 한 수정</text>
<rect class="bad blink" x="30" y="188" width="164" height="62" rx="8"/>
<text class="chip" x="112" y="208">화면.js 빨강</text>
<text class="chip" x="112" y="232">버려져요</text>
<rect class="bad blink" x="206" y="188" width="164" height="62" rx="8"/>
<text class="chip" x="288" y="208">로그인.js 수정</text>
<text class="chip" x="288" y="232">버려져요</text>
</svg>
<ol class="steps">
<li>-f는 멈추지 말고 버리라는 뜻이에요</li>
<li>커밋한 적 없는 수정은 되찾기 어려워요</li>
<li>AI보다 먼저 git status로 확인해요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-switch">Git 문서: git switch</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 만들고 버리고 확인해요</h2>

<section class="slide">
<h3>push도 합치기도 안 했으면 -d는 거절해요</h3>
<svg class="dg" viewBox="0 0 400 302" role="img" aria-label="아직 push하지도 main에 합치지도 않은 new-color를 지우는 비교. 합치기는 갈래의 작업을 main에 가져오는 것이다. 왼쪽 git branch -d는 거절해서 new-color 이름표가 사진 c83e5a1에 그대로 남고 오른쪽 git branch -D는 이름표가 점선으로 사라지고 사진만 남는다">
<defs><marker id="gb16" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="290" rx="12"/>
<text class="chip" x="200" y="26">new-color: push도 합치기도 전</text>
<text class="small" x="200" y="48">합치기 = main에 가져오기</text>
<path class="rule" d="M12,62 L388,62"/>
<text class="label center" x="99" y="82">git branch -d</text>
<rect class="kafka" x="44" y="100" width="110" height="34" rx="7"/>
<text class="chip mono" x="99" y="117">new-color</text>
<path class="line" d="M99,138 L99,174" marker-end="url(#gb16)"/>
<rect class="box" x="47" y="178" width="104" height="56" rx="7"/>
<text class="chip mono" x="99" y="206">c83e5a1</text>
<text class="chip" x="99" y="268">이름표가 남아요</text>
<path class="rule" d="M200,70 L200,294"/>
<text class="label center" x="301" y="82">git branch -D</text>
<rect class="line dash" x="246" y="100" width="110" height="34" rx="7"/>
<text class="small mono" x="301" y="117">new-color</text>
<rect class="box" x="249" y="178" width="104" height="56" rx="7"/>
<text class="chip mono" x="301" y="206">c83e5a1</text>
<text class="alert" x="301" y="268">이름표가 사라져요</text>
</svg>
<ol class="steps">
<li>-d는 합쳤거나 push한 갈래만 지워요</li>
<li>그래야 사진이 다른 곳에도 남거든요</li>
<li>-D는 안 따지고 지우니 먼저 확인해요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-branch">Git 문서: git branch</a></p>
</section>

<section class="slide">
<h3>실험이 별로면 -D로 브랜치를 삭제해요</h3>
<svg class="dg" viewBox="0 0 400 244" role="img" aria-label="main으로 옮긴 상태에서 git branch -D new-color를 실행하는 전후 비교. 지우기 전에는 new-color가 c83e5a1을, main이 d4419b7을 가리킨다. 지운 뒤에는 new-color 이름표만 없어지고 c83e5a1은 가리키는 이름표 없이 남으며 main과 HEAD는 그대로다">
<defs><marker id="gb15" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="190" height="200" rx="12"/>
<text class="label center" x="99" y="28">지우기 전</text>
<rect class="kafka" x="11" y="46" width="82" height="30" rx="7"/>
<text class="chip mono" x="52" y="61">new-color</text>
<path class="line" d="M52,78 L52,94" marker-end="url(#gb15)"/>
<rect class="box" x="11" y="98" width="82" height="52" rx="7"/>
<text class="chip mono" x="52" y="114">c83e5a1</text>
<text class="chip" x="52" y="136">버튼 색 초록</text>
<rect class="kafka" x="101" y="46" width="82" height="30" rx="7"/>
<text class="chip mono" x="142" y="61">main</text>
<path class="line" d="M142,78 L142,94" marker-end="url(#gb15)"/>
<rect class="box" x="101" y="98" width="82" height="52" rx="7"/>
<text class="chip mono" x="142" y="114">d4419b7</text>
<text class="chip" x="142" y="136">버튼 색 파랑</text>
<rect class="me" x="106" y="172" width="72" height="26" rx="7"/>
<text class="chip mono" x="142" y="185">HEAD</text>
<path class="rule" d="M200,12 L200,200"/>
<rect class="line" x="206" y="6" width="190" height="200" rx="12"/>
<text class="label center" x="301" y="28">지운 뒤</text>
<rect class="line dash" x="213" y="46" width="82" height="30" rx="7"/>
<text class="chip" x="254" y="61">지웠어요</text>
<rect class="line dash" x="213" y="98" width="82" height="52" rx="7"/>
<text class="chip mono" x="254" y="114">c83e5a1</text>
<text class="chip" x="254" y="136">버튼 색 초록</text>
<rect class="kafka" x="303" y="46" width="82" height="30" rx="7"/>
<text class="chip mono" x="344" y="61">main</text>
<path class="line" d="M344,78 L344,94" marker-end="url(#gb15)"/>
<rect class="box" x="303" y="98" width="82" height="52" rx="7"/>
<text class="chip mono" x="344" y="114">d4419b7</text>
<text class="chip" x="344" y="136">버튼 색 파랑</text>
<rect class="me" x="308" y="172" width="72" height="26" rx="7"/>
<text class="chip mono" x="344" y="185">HEAD</text>
<text class="chip mono" x="200" y="228">git branch -D new-color</text>
</svg>
<ol class="steps">
<li>지금 일하는 갈래는 못 지워 main에서 해요</li>
<li>초록 사진이 바로 지워지진 않아요</li>
<li>지운 직후엔 나온 번호로 다시 붙여요</li>
</ol>
<p class="more">번호에 갈래를 붙여 되찾는 방법은 <a href="{{ '/2026/12/16/git-restore-reset-revert/' | relative_url }}">5편 커밋 되돌리기(reset·revert)</a>에서 봐요</p>
</section>

<section class="slide">
<h3>버릴 수도 있는 일이면 갈래를 만들어요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="갈래를 만드는 때는 AI에게 큰 수정을 맡길 때, 버릴 수도 있는 실험, main도 따로 고칠 일이 있을 때이고 지금 갈래에 바로 찍는 때는 오타 하나나 바로 남길 작은 수정이다">
<rect class="line" x="4" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="99" y="30">갈래를 만들어요</text>
<rect class="new" x="18" y="54" width="162" height="48" rx="7"/><text class="chip" x="99" y="78">AI에게 큰 수정</text>
<rect class="new" x="18" y="114" width="162" height="48" rx="7"/><text class="chip" x="99" y="138">버릴지 모를 실험</text>
<rect class="new" x="18" y="174" width="162" height="48" rx="7"/><text class="chip" x="99" y="198">main도 고쳐야 할 때</text>
<path class="rule" d="M200,12 L200,242"/>
<rect class="line" x="206" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="301" y="30">지금 갈래에 바로</text>
<rect class="box" x="220" y="54" width="162" height="48" rx="7"/><text class="chip" x="301" y="78">오타 하나</text>
<rect class="box" x="220" y="114" width="162" height="48" rx="7"/><text class="chip" x="301" y="138">바로 남길 작은 수정</text>
</svg>
<ol class="steps">
<li>갈래는 이름표 하나라 가벼워요</li>
<li>팀에서 정한 갈래 규칙이 있으면 따라요</li>
</ol>
<p class="more">이미 main에 찍은 실험을 되돌리는 방법은 <a href="{{ '/2026/12/16/git-restore-reset-revert/' | relative_url }}">5편 커밋 되돌리기(reset·revert)</a>에서 봐요</p>
</section>

<section class="slide">
<h3>맡기기 전에 민지가 지금 갈래를 확인해요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="1 민지가 git status를 실행해 첫 줄 On branch new-color를 확인하고 2 AI에게 수정을 부탁하는 순서 그림">
<defs><marker id="gb17" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="228" rx="12"/>
<text class="chip" x="200" y="28">① git status로 확인해요</text>
<rect class="box" x="90" y="46" width="220" height="48" rx="8"/><text class="chip mono" x="200" y="70">On branch new-color</text>
<circle class="me" cx="70" cy="160" r="30"/><use class="ic" href="#i-user-round" x="51" y="141" width="38" height="38"/><text class="big" x="70" y="212">민지</text>
<path class="line" d="M106,160 L292,160" marker-end="url(#gb17)"/>
<text class="chip" x="200" y="140">② 고쳐 달라고 해요</text>
<circle class="box" cx="330" cy="160" r="30"/><use class="ic" href="#i-bot" x="311" y="141" width="38" height="38"/><text class="big" x="330" y="212">AI</text>
</svg>
<ol class="steps">
<li>git status(상태 보기) 첫 줄에 갈래가 나와요</li>
<li>AI는 지금 갈래의 파일을 고치게 돼요</li>
<li>일하는 중에 옮기면 그 파일이 바뀌어요</li>
</ol>
<p class="more">실험이 마음에 들면 <a href="{{ '/2026/12/16/git-merge-conflict/' | relative_url }}">3편 브랜치 합치기(merge)</a>에서 main에 합쳐요 · <a href="https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository">Pro Git: git status로 확인하기</a></p>
</section>
</div>

</div>
