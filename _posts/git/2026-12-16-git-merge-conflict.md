---
layout: post
title: "깃(Git) merge 충돌은 왜 날까, 어떻게 풀까? 사진 앨범으로 이해하는 브랜치 합치기"
description: "깃(Git) merge 충돌(머지·병합 충돌)은 왜 날까요? 브랜치 합치기, fast-forward와 merge commit, 충돌 표시 HEAD 읽는 법, 해결과 취소(abort), AI에게 맡길 때 조심할 점을 그림으로 설명합니다."
date: 2026-12-16 21:02:00 +0900
series: git
episode: 3
summary: "합치기(merge)는 다른 갈래(브랜치)의 작업을 지금 갈래로 가져오는 일이에요. 두 갈래가 같은 곳을 다르게 고치면 Git이 멈추고 사람에게 물어요. 이게 merge 충돌(머지 충돌)이에요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-check=circle-check, i-x=circle-x. -->
<symbol id="i-camera" viewBox="0 0 24 24"><path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/></symbol>
<symbol id="i-file-text" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">합치기: 초록 실험을 main에 남겨요</h2>

<section class="slide">
<h3>이번에는 초록 실험을 남기기로 했어요</h3>
<svg class="dg" viewBox="0 0 400 256" role="img" aria-label="사진 7b2d4f0은 버튼 색 회색이고 여기서 두 갈래로 갈라졌다. 위의 new-color 갈래에는 초록으로 바꾼 사진 c83e5a1이, 아래의 main 갈래에는 파랑으로 바꾼 사진 d4419b7이 있다. 새 사진이 앞 사진을 가리킨다">
<defs><marker id="mg1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="2" width="392" height="252" rx="12"/>
<rect class="kafka" x="256" y="12" width="100" height="30" rx="7"/><text class="chip mono" x="306" y="27">new-color</text>
<path class="line" d="M306,44 L306,53" marker-end="url(#mg1)"/>
<rect class="box" x="252" y="56" width="108" height="66" rx="8"/><text class="chip mono" x="306" y="78">c83e5a1</text><text class="chip" x="306" y="102">버튼 색 초록</text>
<rect class="box" x="40" y="96" width="108" height="66" rx="8"/><text class="chip mono" x="94" y="118">7b2d4f0</text><text class="chip" x="94" y="142">버튼 색 회색</text>
<text class="chip" x="94" y="80">갈라진 곳</text>
<rect class="box" x="252" y="136" width="108" height="66" rx="8"/><text class="chip mono" x="306" y="158">d4419b7</text><text class="chip" x="306" y="182">버튼 색 파랑</text>
<path class="line" d="M248,92 L152,118" marker-end="url(#mg1)"/>
<path class="line" d="M248,166 L152,142" marker-end="url(#mg1)"/>
<rect class="kafka" x="256" y="214" width="100" height="30" rx="7"/><text class="chip mono" x="306" y="229">main</text>
<path class="line" d="M306,212 L306,205" marker-end="url(#mg1)"/>
</svg>
<ol class="steps">
<li>민지는 초록 실험을 남기기로 했어요</li>
<li>앨범에는 main의 파랑 사진도 생겼어요</li>
<li>초록을 main으로 합쳐요 (merge)</li>
</ol>
<p class="more">갈래(브랜치)와 이 두 사진은 <a href="{{ '/2026/12/16/git-branch/' | relative_url }}">2편</a>에서 만들었어요</p>
</section>

<section class="slide">
<h3>main으로 옮긴 뒤 new-color를 합쳐요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="1 new-color 갈래에 있던 지금 여기 표시(HEAD)를 main 갈래로 옮긴다. 2 그다음 git merge new-color를 입력한다">
<defs><marker id="mg2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="2" width="392" height="266" rx="12"/>
<rect class="kafka" x="250" y="30" width="100" height="30" rx="7"/><text class="chip mono" x="300" y="45">new-color</text>
<rect class="kafka" x="50" y="30" width="100" height="30" rx="7"/><text class="chip mono" x="100" y="45">main</text>
<text class="chip" x="300" y="16">가져올 갈래</text>
<text class="chip" x="100" y="16">받을 갈래</text>
<rect class="line dash" x="250" y="100" width="100" height="30" rx="7"/><text class="chip mono" x="300" y="115">HEAD</text>
<text class="chip" x="300" y="152">옮기기 전</text>
<path class="line" d="M300,98 L300,63" marker-end="url(#mg2)"/>
<rect class="me" x="50" y="100" width="100" height="30" rx="7"/><text class="chip mono" x="100" y="115">HEAD</text>
<text class="chip" x="100" y="152">옮긴 뒤</text>
<path class="line" d="M100,98 L100,63" marker-end="url(#mg2)"/>
<path class="line dash" d="M246,115 L154,115" marker-end="url(#mg2)"/>
<text class="chip" x="200" y="96">① 옮겨요</text>
<text class="chip" x="200" y="188">② 옮긴 다음 이렇게 입력해요</text>
<rect class="box" x="90" y="204" width="220" height="44" rx="8"/><text class="chip mono" x="200" y="226">git merge new-color</text>
</svg>
<ol class="steps">
<li>지금 여기 표시(HEAD)를 main으로 옮겨요</li>
<li>옮기는 명령은 git switch main이에요</li>
<li>바뀌는 건 main이고 new-color는 그대로예요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-merge">Git 문서: git merge</a></p>
</section>

<section class="slide">
<h3>합치기 전에는 하던 일을 커밋해요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="위: 화면.js를 고치고 커밋하지 않은 채, 그 파일을 바꾸는 갈래를 합치려 하면 Git이 합치기를 시작하지 않는다. 아래: 수정을 먼저 커밋하면 합치기를 시작한다">
<rect class="line" x="6" y="6" width="388" height="112" rx="12"/>
<text class="label center" x="200" y="26">커밋 안 하고 합치기</text>
<circle class="box" cx="66" cy="66" r="24"/><use class="ic" href="#i-file-text" x="50" y="50" width="32" height="32"/>
<text class="chip" x="66" y="104">화면.js 고치는 중</text>
<path class="line dash" d="M96,66 L196,66"/>
<text class="chip" x="145" y="48">merge</text>
<circle class="bad" cx="220" cy="66" r="20"/><use class="ic" href="#i-x" x="207" y="53" width="26" height="26"/>
<text class="alert" x="322" y="66">시작하지 않아요</text>
<path class="rule" d="M12,125 L388,125"/>
<rect class="line" x="6" y="132" width="388" height="112" rx="12"/>
<text class="label center" x="200" y="152">먼저 커밋하고 합치기</text>
<circle class="new" cx="66" cy="192" r="24"/><use class="ic" href="#i-camera" x="50" y="176" width="32" height="32"/>
<text class="chip" x="66" y="230">수정을 커밋함</text>
<path class="line" d="M96,192 L196,192"/>
<text class="chip" x="145" y="174">merge</text>
<circle class="new" cx="220" cy="192" r="20"/><use class="ic" href="#i-check" x="207" y="179" width="26" height="26"/>
<text class="chip" x="322" y="192">합치기를 시작해요</text>
</svg>
<ol class="steps">
<li>고치던 수정을 덮을 수 있으면 시작 안 해요</li>
<li>add만 해 둔 수정 때문에 막히기도 해요</li>
<li>모두 커밋해 두고 시작하면 돼요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-merge#_pre_merge_checks">Git 문서: 합치기 전 확인</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">자동: Git이 알아서 합치는 경우</h2>

<section class="slide">
<h3>main이 그대로였다면 이름표만 옮겨요</h3>
<svg class="dg" viewBox="0 0 400 326" role="img" aria-label="main에 파랑 사진 d4419b7이 없었다고 가정한 경우. 합치기 전에는 main이 7b2d4f0을, new-color가 c83e5a1을 가리킨다. 합친 뒤에는 새 사진을 찍지 않고 main 이름표만 c83e5a1로 옮겨 두 이름표가 같은 사진을 가리킨다">
<defs><marker id="mg3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="150" rx="12"/>
<text class="label center" x="200" y="26">만약 main에 파랑 사진이 없었다면</text>
<rect class="kafka" x="64" y="40" width="60" height="26" rx="7"/><text class="chip mono" x="94" y="53">main</text>
<rect class="kafka" x="258" y="40" width="96" height="26" rx="7"/><text class="chip mono" x="306" y="53">new-color</text>
<path class="line" d="M94,68 L94,77" marker-end="url(#mg3)"/>
<path class="line" d="M306,68 L306,77" marker-end="url(#mg3)"/>
<rect class="box" x="40" y="80" width="108" height="56" rx="8"/><text class="chip mono" x="94" y="99">7b2d4f0</text><text class="chip" x="94" y="120">회색</text>
<rect class="box" x="252" y="80" width="108" height="56" rx="8"/><text class="chip mono" x="306" y="99">c83e5a1</text><text class="chip" x="306" y="120">초록</text>
<path class="line" d="M248,108 L152,108" marker-end="url(#mg3)"/>
<path class="rule" d="M12,162 L388,162"/>
<rect class="line" x="4" y="168" width="392" height="152" rx="12"/>
<text class="label center" x="120" y="188">합친 뒤</text>
<rect class="kafka" x="220" y="202" width="60" height="26" rx="7"/><text class="chip mono" x="250" y="215">main</text>
<rect class="kafka" x="290" y="202" width="96" height="26" rx="7"/><text class="chip mono" x="338" y="215">new-color</text>
<path class="line" d="M250,230 L286,240" marker-end="url(#mg3)"/>
<path class="line" d="M338,230 L322,240" marker-end="url(#mg3)"/>
<path class="line dash" d="M94,215 L214,215" marker-end="url(#mg3)"/>
<text class="chip" x="150" y="234">main 이름표만 이동</text>
<rect class="box" x="40" y="244" width="108" height="56" rx="8"/><text class="chip mono" x="94" y="263">7b2d4f0</text><text class="chip" x="94" y="284">회색</text>
<rect class="box" x="252" y="244" width="108" height="56" rx="8"/><text class="chip mono" x="306" y="263">c83e5a1</text><text class="chip" x="306" y="284">초록</text>
<path class="line" d="M248,272 L152,272" marker-end="url(#mg3)"/>
</svg>
<ol class="steps">
<li>main에 새 사진이 없는 경우예요</li>
<li>새 사진 없이 main 이름표만 앞으로 가요</li>
<li>이걸 빨리 감기(fast-forward)라고 해요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-merge#_fast_forward_merge">Git 문서: 빨리 감기</a></p>
</section>

<section class="slide">
<h3>지금은 main 이름표만 옮길 수 없어요</h3>
<svg class="dg" viewBox="0 0 400 256" role="img" aria-label="지금 main은 파랑 사진 d4419b7을, new-color는 초록 사진 c83e5a1을 가리킨다. main 이름표를 초록 사진으로 옮기기만 하면 파랑 사진이 main에서 빠진다">
<defs><marker id="mg4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="2" width="392" height="252" rx="12"/>
<rect class="kafka" x="204" y="12" width="100" height="30" rx="7"/><text class="chip mono" x="254" y="27">new-color</text>
<path class="line" d="M254,44 L254,53" marker-end="url(#mg4)"/>
<rect class="box" x="200" y="56" width="108" height="66" rx="8"/><text class="chip mono" x="254" y="78">c83e5a1</text><text class="chip" x="254" y="102">버튼 색 초록</text>
<rect class="box" x="20" y="96" width="108" height="66" rx="8"/><text class="chip mono" x="74" y="118">7b2d4f0</text><text class="chip" x="74" y="142">버튼 색 회색</text>
<rect class="bad" x="200" y="136" width="108" height="66" rx="8"/><text class="chip mono" x="254" y="158">d4419b7</text><text class="chip" x="254" y="182">버튼 색 파랑</text>
<path class="line" d="M196,92 L132,118" marker-end="url(#mg4)"/>
<path class="line" d="M196,166 L132,142" marker-end="url(#mg4)"/>
<rect class="kafka" x="204" y="214" width="100" height="30" rx="7"/><text class="chip mono" x="254" y="229">main</text>
<path class="line" d="M254,212 L254,205" marker-end="url(#mg4)"/>
<path class="line dash" d="M308,229 C392,220 392,100 313,90" marker-end="url(#mg4)"/>
<circle class="bad" cx="367" cy="160" r="16"/><use class="ic" href="#i-x" x="356" y="149" width="22" height="22"/>
<text class="alert" x="80" y="208">이름표만 옮기면</text>
<text class="alert" x="80" y="230">파랑이 빠져요</text>
</svg>
<ol class="steps">
<li>두 작업을 모두 담은 새 사진이 필요해요</li>
<li>입력하는 명령은 같고 Git이 알아서 갈라요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-merge#_true_merge">Git 문서: 합친 사진 만들기</a></p>
</section>

<section class="slide">
<h3>Git은 갈라지기 전 사진까지 셋을 비교해요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="만약 main이 버튼 색 대신 제목을 바꿨다면, 세 사진 속 화면.js를 비교한다. 갈라지기 전 7b2d4f0은 제목 우리 가게, 글자 크기 보통, 버튼 색 회색이다. main의 5a3c9d2는 제목만 민지 가게로, new-color의 c83e5a1은 버튼 색만 초록으로 바뀌었다">
<text class="alert" x="200" y="14">만약 main이 파랑 대신 제목을 바꿨다면</text>
<rect class="line" x="6" y="32" width="124" height="208" rx="12"/>
<rect class="line" x="138" y="32" width="124" height="208" rx="12"/>
<rect class="line" x="270" y="32" width="124" height="208" rx="12"/>
<path class="rule" d="M134,38 L134,238"/>
<path class="rule" d="M266,38 L266,238"/>
<text class="label center" x="68" y="54">갈라지기 전</text><text class="chip mono" x="68" y="78">7b2d4f0</text>
<text class="label center" x="200" y="54">main</text><text class="chip mono" x="200" y="78">5a3c9d2</text>
<text class="label center" x="332" y="54">new-color</text><text class="chip mono" x="332" y="78">c83e5a1</text>
<rect class="box" x="12" y="96" width="112" height="36" rx="5"/><text class="chip" x="68" y="114">제목 = 우리 가게</text>
<rect class="box" x="12" y="144" width="112" height="36" rx="5"/><text class="chip" x="68" y="162">글자 크기 = 보통</text>
<rect class="box" x="12" y="192" width="112" height="36" rx="5"/><text class="chip" x="68" y="210">버튼 색 = 회색</text>
<rect class="new" x="144" y="96" width="112" height="36" rx="5"/><text class="chip" x="200" y="114">제목 = 민지 가게</text>
<rect class="box" x="144" y="144" width="112" height="36" rx="5"/><text class="chip" x="200" y="162">글자 크기 = 보통</text>
<rect class="box" x="144" y="192" width="112" height="36" rx="5"/><text class="chip" x="200" y="210">버튼 색 = 회색</text>
<rect class="box" x="276" y="96" width="112" height="36" rx="5"/><text class="chip" x="332" y="114">제목 = 우리 가게</text>
<rect class="box" x="276" y="144" width="112" height="36" rx="5"/><text class="chip" x="332" y="162">글자 크기 = 보통</text>
<rect class="kafka" x="276" y="192" width="112" height="36" rx="5"/><text class="chip" x="332" y="210">버튼 색 = 초록</text>
</svg>
<ol class="steps">
<li>Git은 갈라지기 전 화면.js를 기준으로 삼아요</li>
<li>기준과 다른 줄은 그 갈래가 고친 줄로 봐요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging">Pro Git: 브랜치와 합치기의 기초</a></p>
</section>

<section class="slide">
<h3>Git은 한쪽만 고친 줄을 그대로 담아요</h3>
<svg class="dg" viewBox="0 0 400 218" role="img" aria-label="합친 결과 화면.js는 제목은 main에서 고친 민지 가게, 글자 크기는 아무도 안 고친 보통, 버튼 색은 new-color에서 고친 초록이 된다">
<rect class="line" x="4" y="2" width="392" height="214" rx="12"/>
<text class="label center" x="200" y="24">합친 화면.js</text>
<rect class="new" x="40" y="42" width="200" height="42" rx="6"/><text class="chip" x="140" y="63">제목 = 민지 가게</text>
<text class="chip" x="320" y="63">main에서</text>
<rect class="box" x="40" y="96" width="200" height="42" rx="6"/><text class="chip" x="140" y="117">글자 크기 = 보통</text>
<text class="chip" x="320" y="117">아무도 안 고침</text>
<rect class="kafka" x="40" y="150" width="200" height="42" rx="6"/><text class="chip" x="140" y="171">버튼 색 = 초록</text>
<text class="chip" x="320" y="171">new-color에서</text>
</svg>
<ol class="steps">
<li>Git은 main의 제목과 new-color의 색을 모아요</li>
<li>아무도 안 고친 줄은 원래대로 둬요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-merge#_how_conflicts_are_presented">Git 문서: 합쳐지는 줄과 충돌하는 줄</a></p>
</section>

<section class="slide">
<h3>합친 사진은 앞 사진 두 장을 가리켜요</h3>
<svg class="dg" viewBox="0 0 400 298" role="img" aria-label="합친 사진 f2b7c4a가 main의 5a3c9d2와 new-color의 c83e5a1 두 장을 가리킨다. main 이름표와 지금 여기 표시는 합친 사진으로 옮겨 가고 new-color 이름표는 c83e5a1에 남는다. 번호 5a3c9d2와 f2b7c4a는 설명용 예시다">
<defs><marker id="mg5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="6" width="392" height="286" rx="12"/>
<rect class="kafka" x="150" y="18" width="100" height="30" rx="7"/><text class="chip mono" x="200" y="33">new-color</text>
<path class="line" d="M200,50 L200,59" marker-end="url(#mg5)"/>
<rect class="box" x="146" y="62" width="108" height="66" rx="8"/><text class="chip mono" x="200" y="84">c83e5a1</text><text class="chip" x="200" y="108">버튼 색 초록</text>
<rect class="box" x="12" y="114" width="108" height="66" rx="8"/><text class="chip mono" x="66" y="136">7b2d4f0</text><text class="chip" x="66" y="160">로그인 버튼 추가</text>
<rect class="box" x="146" y="166" width="108" height="66" rx="8"/><text class="chip mono" x="200" y="188">5a3c9d2</text><text class="chip" x="200" y="212">제목 바꾸기</text>
<rect class="new" x="280" y="114" width="108" height="66" rx="8"/><text class="chip mono" x="334" y="136">f2b7c4a</text><text class="chip" x="334" y="160">합친 사진</text>
<text class="chip" x="304" y="100">앞 사진</text><text class="chip" x="304" y="194">앞 사진</text>
<path class="line" d="M278,130 L258,110" marker-end="url(#mg5)"/>
<path class="line" d="M278,164 L258,186" marker-end="url(#mg5)"/>
<path class="line" d="M142,98 L122,122" marker-end="url(#mg5)"/>
<path class="line" d="M142,196 L122,170" marker-end="url(#mg5)"/>
<rect class="kafka" x="284" y="202" width="100" height="30" rx="7"/><text class="chip mono" x="334" y="217">main</text>
<path class="line" d="M334,200 L334,184" marker-end="url(#mg5)"/>
<rect class="me" x="284" y="254" width="100" height="30" rx="7"/><text class="chip mono" x="334" y="269">HEAD</text>
<path class="line" d="M334,252 L334,236" marker-end="url(#mg5)"/>
</svg>
<ol class="steps">
<li>Git이 합친 사진(merge commit)을 자동으로 찍어요</li>
<li>main 이름표만 새 사진으로 옮겨 가요</li>
<li>메모 창이 뜨면 git commit 쪽처럼 닫아요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-merge#_true_merge">Git 문서: 합친 사진 만들기</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">충돌: 같은 곳을 다르게 고쳤어요</h2>

<section class="slide">
<h3>같은 줄을 다르게 고치면 Git이 멈춰요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="화면.js의 버튼 색 줄만 비교한다. 갈라지기 전 7b2d4f0은 회색, main의 d4419b7은 파랑, new-color의 c83e5a1은 초록이다. 두 갈래가 같은 줄을 다르게 바꿔 합친 결과는 정할 수 없어 물음표다">
<rect class="line" x="6" y="6" width="124" height="128" rx="12"/>
<text class="label center" x="68" y="28">갈라지기 전</text><text class="chip mono" x="68" y="52">7b2d4f0</text>
<rect class="box" x="12" y="72" width="112" height="44" rx="5"/><text class="chip" x="68" y="94">버튼 색 = 회색</text>
<rect class="line" x="138" y="6" width="124" height="128" rx="12"/>
<text class="label center" x="200" y="28">main</text><text class="chip mono" x="200" y="52">d4419b7</text>
<rect class="new" x="144" y="72" width="112" height="44" rx="5"/><text class="chip" x="200" y="94">버튼 색 = 파랑</text>
<rect class="line" x="270" y="6" width="124" height="128" rx="12"/>
<text class="label center" x="332" y="28">new-color</text><text class="chip mono" x="332" y="52">c83e5a1</text>
<rect class="kafka" x="276" y="72" width="112" height="44" rx="5"/><text class="chip" x="332" y="94">버튼 색 = 초록</text>
<path class="rule" d="M134,12 L134,130"/>
<path class="rule" d="M266,12 L266,130"/>
<rect class="bad blink" x="110" y="164" width="180" height="44" rx="8"/><text class="chip" x="200" y="186">버튼 색 = ?</text>
<text class="chip" x="200" y="148">화면.js의 같은 줄</text>
</svg>
<ol class="steps">
<li>Git은 파랑과 초록 중에 고를 수 없어요</li>
<li>나중에 커밋한 쪽을 고르지도 않아요</li>
<li>이렇게 멈춘 상태가 충돌(conflict)이에요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-merge#_how_conflicts_are_presented">Git 문서: 충돌</a></p>
</section>

<section class="slide">
<h3>바로 붙은 줄을 고쳐도 멈출 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 310" role="img" aria-label="위: main은 첫째 줄 제목을, new-color는 셋째 줄 버튼 색을 고쳐 사이에 안 고친 줄이 있으면 자동으로 합쳐진다. 아래: main은 둘째 줄 글자 크기를, new-color는 바로 아래 셋째 줄 버튼 색을 고쳐 붙어 있으면 충돌이 난다">
<rect class="line" x="6" y="6" width="388" height="142" rx="12"/>
<text class="label center" x="200" y="26">사이에 안 고친 줄이 있음</text>
<rect class="new" x="112" y="40" width="160" height="28" rx="4"/><text class="chip" x="192" y="54">제목</text><text class="chip" x="60" y="54">main 고침</text>
<rect class="box" x="112" y="74" width="160" height="28" rx="4"/><text class="chip" x="192" y="88">글자 크기</text>
<rect class="kafka" x="112" y="108" width="160" height="28" rx="4"/><text class="chip" x="192" y="122">버튼 색</text><text class="chip" x="60" y="122">new-color 고침</text>
<circle class="new" cx="336" cy="76" r="22"/><use class="ic" href="#i-check" x="322" y="62" width="28" height="28"/>
<text class="chip" x="336" y="116">자동 합침</text>
<path class="rule" d="M12,155 L388,155"/>
<rect class="line" x="6" y="162" width="388" height="142" rx="12"/>
<text class="label center" x="200" y="182">바로 붙은 두 줄</text>
<rect class="box" x="112" y="196" width="160" height="28" rx="4"/><text class="chip" x="192" y="210">제목</text>
<rect class="new" x="112" y="230" width="160" height="28" rx="4"/><text class="chip" x="192" y="244">글자 크기</text><text class="chip" x="60" y="244">main 고침</text>
<rect class="kafka" x="112" y="264" width="160" height="28" rx="4"/><text class="chip" x="192" y="278">버튼 색</text><text class="chip" x="60" y="278">new-color 고침</text>
<circle class="bad" cx="336" cy="232" r="22"/><use class="ic" href="#i-x" x="322" y="218" width="28" height="28"/>
<text class="alert" x="336" y="272">충돌</text>
</svg>
<ol class="steps">
<li>다른 줄이라고 늘 자동은 아니에요</li>
<li>Git은 붙은 두 줄을 같은 곳으로 봐요</li>
</ol>
<p class="more">참고: Git 2.55에서 직접 확인한 동작</p>
</section>

<section class="slide">
<h3>터미널에 CONFLICT가 뜨면 충돌이에요</h3>
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="git merge new-color를 입력하자 터미널에 세 줄이 뜬다. Auto-merging 화면.js, CONFLICT (content): Merge conflict in 화면.js, Automatic merge failed; fix conflicts and then commit the result.">
<rect class="line" x="4" y="2" width="392" height="196" rx="12"/>
<text class="label center" x="200" y="28">터미널</text>
<rect class="box" x="14" y="46" width="372" height="136" rx="8"/>
<text class="chip mono" x="200" y="70">$ git merge new-color</text>
<text class="chip mono" x="200" y="100">Auto-merging 화면.js</text>
<text class="alert mono" x="200" y="128">CONFLICT (content): Merge conflict in 화면.js</text>
<text class="chip mono" x="200" y="156">Automatic merge failed; fix conflicts ...</text>
</svg>
<ol class="steps">
<li>CONFLICT 줄 끝에 충돌 난 파일 이름이 있어요</li>
<li>Git이 그 파일에 충돌 표시를 적어 둬요</li>
<li>합친 사진은 아직 안 찍혔어요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging">Pro Git: 충돌의 기초</a></p>
</section>

<section class="slide">
<h3>git status로 충돌 난 파일을 찾아요</h3>
<svg class="dg" viewBox="0 0 400 190" role="img" aria-label="git status를 입력하면 Unmerged paths 아래에 both modified: 화면.js가 나온다. 양쪽에서 고쳐 아직 풀지 않은 파일이라는 뜻이다">
<rect class="line" x="4" y="2" width="392" height="186" rx="12"/>
<text class="label center" x="200" y="28">터미널</text>
<rect class="box" x="14" y="46" width="372" height="100" rx="8"/>
<text class="chip mono" x="200" y="70">$ git status</text>
<text class="chip mono" x="200" y="98">Unmerged paths:</text>
<text class="alert mono" x="200" y="124">both modified:   화면.js</text>
<text class="chip" x="200" y="168">양쪽에서 고쳤고 아직 안 푼 파일</text>
</svg>
<ol class="steps">
<li>파일이 여러 개면 여기에 모두 나와요</li>
<li>한글 파일 이름은 숫자로 바뀌어 보이기도 해요</li>
<li>두 갈래에 커밋한 내용은 그대로예요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-config#Documentation/git-config.txt-corequotePath">Git 문서: core.quotePath</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">해결: 고치고 저장하고 커밋해요</h2>

<section class="slide">
<h3>파일을 열면 두 쪽 내용이 보여요</h3>
<svg class="dg" viewBox="0 0 400 248" role="img" aria-label="화면.js에 적힌 충돌 표시. 왼쪽 화살표 일곱 개와 HEAD 아래의 버튼 색 = 파랑은 지금 갈래 main의 내용이고, 등호 일곱 개가 가운데를 나누며, 그 아래 버튼 색 = 초록과 오른쪽 화살표 일곱 개, new-color는 가져오는 갈래의 내용이다">
<rect class="line" x="4" y="2" width="392" height="244" rx="12"/>
<rect class="box" x="16" y="12" width="250" height="216" rx="8"/>
<text class="chip mono" x="141" y="38">&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</text>
<rect class="new" x="46" y="60" width="190" height="40" rx="5"/><text class="chip" x="141" y="80">버튼 색 = 파랑</text>
<text class="chip mono" x="141" y="122">=======</text>
<rect class="kafka" x="46" y="144" width="190" height="40" rx="5"/><text class="chip" x="141" y="164">버튼 색 = 초록</text>
<text class="chip mono" x="141" y="208">&gt;&gt;&gt;&gt;&gt;&gt;&gt; new-color</text>
<text class="chip" x="334" y="72">받는 쪽</text><text class="small" x="334" y="92">main</text>
<text class="chip" x="334" y="156">가져오는 갈래</text><text class="small" x="334" y="176">new-color</text>
</svg>
<ol class="steps">
<li>화면.js를 편집기로 열면 이렇게 적혀 있어요</li>
<li>=======의 위는 main 쪽 내용이에요</li>
<li>아래는 new-color 쪽 내용이에요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-merge#_how_conflicts_are_presented">Git 문서: 충돌 표시</a></p>
</section>

<section class="slide">
<h3>남길 줄만 두고 파일을 저장해요</h3>
<svg class="dg" viewBox="0 0 400 298" role="img" aria-label="위: 표시 세 줄과 파랑, 초록 두 줄이 섞인 다섯 줄. 아래: 민지가 초록을 골라 고친 뒤에는 버튼 색 = 초록 한 줄만 남는다">
<defs><marker id="mg6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="2" width="392" height="294" rx="12"/>
<rect class="box" x="90" y="8" width="220" height="164" rx="8"/>
<text class="alert mono" x="200" y="30">&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</text>
<text class="chip" x="200" y="60">버튼 색 = 파랑</text>
<text class="alert mono" x="200" y="90">=======</text>
<text class="chip" x="200" y="120">버튼 색 = 초록</text>
<text class="alert mono" x="200" y="150">&gt;&gt;&gt;&gt;&gt;&gt;&gt; new-color</text>
<path class="line" d="M200,178 L200,228" marker-end="url(#mg6)"/>
<text class="chip" x="274" y="204">고치고 저장해요</text>
<rect class="new" x="90" y="234" width="220" height="44" rx="8"/><text class="chip" x="200" y="256">버튼 색 = 초록</text>
</svg>
<ol class="steps">
<li>민지는 초록 줄만 남겨요</li>
<li>표시 세 줄과 파랑 줄은 지워요</li>
<li>편집기에서 파일을 저장해요</li>
</ol>
</section>

<section class="slide">
<h3>git add로 다 풀었다고 알려요</h3>
<svg class="dg" viewBox="0 0 400 190" role="img" aria-label="저장한 화면.js를 git add 화면.js로 무대에 올린다">
<defs><marker id="mg7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="2" width="392" height="186" rx="12"/>
<circle class="box" cx="70" cy="80" r="34"/><use class="ic" href="#i-file-text" x="49" y="59" width="42" height="42"/>
<text class="chip" x="70" y="138">저장한 화면.js</text>
<path class="line" d="M110,80 L274,80" marker-end="url(#mg7)"/>
<text class="chip mono" x="192" y="58">git add 화면.js</text>
<rect class="kafka" x="280" y="46" width="100" height="68" rx="8"/><text class="chip" x="330" y="80">무대</text>
<text class="chip" x="200" y="166">아직 사진은 안 찍혔어요</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M110,80 L274,80"/></circle>
</svg>
<ol class="steps">
<li>add는 Git에게 이 파일은 풀었다고 알려요</li>
<li>파일이 여러 개면 모두 add해요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-merge#_how_to_resolve_conflicts">Git 문서: 충돌 해결</a></p>
</section>

<section class="slide">
<h3>git commit을 하면 메모 창이 열려요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="git commit을 입력하면 편집기 창이 열리고 Merge branch new-color라는 메모가 미리 적혀 있다. 그대로 저장하고 닫는다. VS Code는 Ctrl+S 뒤 탭을 닫고, Vim은 :wq를 치고 Enter를 누른다">
<defs><marker id="mg8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="2" width="392" height="266" rx="12"/>
<rect class="box" x="90" y="12" width="220" height="38" rx="8"/><text class="chip mono" x="200" y="31">git commit</text>
<path class="line" d="M200,52 L200,70" marker-end="url(#mg8)"/>
<rect class="box" x="40" y="74" width="320" height="100" rx="8"/>
<text class="chip" x="200" y="96">메모를 쓰는 편집기 창</text>
<text class="chip mono" x="200" y="126">Merge branch 'new-color'</text>
<text class="small" x="200" y="154"># 로 시작하는 줄은 메모에서 빠져요</text>
<path class="line" d="M130,178 L104,200" marker-end="url(#mg8)"/>
<path class="line" d="M270,178 L296,200" marker-end="url(#mg8)"/>
<rect class="new" x="14" y="204" width="180" height="52" rx="8"/><text class="chip" x="104" y="220">VS Code</text><text class="chip" x="104" y="242">Ctrl+S 뒤 탭 닫기</text>
<rect class="new" x="206" y="204" width="180" height="52" rx="8"/><text class="chip" x="296" y="220">Vim</text><text class="chip mono" x="296" y="242">:wq 치고 Enter</text>
</svg>
<ol class="steps">
<li>메모는 미리 적혀 있어 그대로 써도 돼요</li>
<li>쓰는 편집기에 맞게 저장하고 닫아요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-var#Documentation/git-var.txt-GITEDITOR">Git 문서: 어떤 편집기가 열리나</a></p>
</section>

<section class="slide">
<h3>합친 사진 e90f1c2가 생기면 끝이에요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="합친 사진 e90f1c2가 main의 d4419b7과 new-color의 c83e5a1 두 장을 앞 사진으로 가리킨다. 화면.js의 버튼 색은 초록이고 main 이름표와 지금 여기 표시는 e90f1c2로 옮겨 간다">
<defs><marker id="mg9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="2" width="392" height="296" rx="12"/>
<rect class="kafka" x="150" y="12" width="100" height="30" rx="7"/><text class="chip mono" x="200" y="27">new-color</text>
<path class="line" d="M200,44 L200,53" marker-end="url(#mg9)"/>
<rect class="box" x="146" y="56" width="108" height="66" rx="8"/><text class="chip mono" x="200" y="78">c83e5a1</text><text class="chip" x="200" y="102">버튼 색 초록</text>
<rect class="box" x="146" y="166" width="108" height="66" rx="8"/><text class="chip mono" x="200" y="188">d4419b7</text><text class="chip" x="200" y="212">버튼 색 파랑</text>
<rect class="new" x="280" y="111" width="108" height="66" rx="8"/><text class="chip mono" x="334" y="133">e90f1c2</text><text class="chip" x="334" y="157">합친 사진</text>
<text class="chip" x="304" y="96">앞 사진</text><text class="chip" x="304" y="196">앞 사진</text>
<path class="line" d="M278,130 L258,110" marker-end="url(#mg9)"/>
<path class="line" d="M278,160 L258,180" marker-end="url(#mg9)"/>
<text class="chip" x="72" y="132">합친 화면.js는</text>
<text class="chip" x="72" y="158">버튼 색 = 초록</text>
<rect class="kafka" x="284" y="204" width="100" height="30" rx="7"/><text class="chip mono" x="334" y="219">main</text>
<path class="line" d="M334,202 L334,181" marker-end="url(#mg9)"/>
<rect class="me" x="284" y="256" width="100" height="30" rx="7"/><text class="chip mono" x="334" y="271">HEAD</text>
<path class="line" d="M334,254 L334,236" marker-end="url(#mg9)"/>
</svg>
<ol class="steps">
<li>앨범의 두 사진 작업이 main에 모였어요</li>
<li>new-color 이름표는 이제 지워도 돼요</li>
<li>지울 때는 git branch -d new-color예요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-branch">Git 문서: git branch</a></p>
</section>

<section class="slide">
<h3>모르겠으면 합치기를 그만둘 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 278" role="img" aria-label="위: 충돌로 멈춘 화면.js에는 표시가 적혀 있다. git merge --abort를 하면 아래처럼 main의 화면.js는 버튼 색 파랑인 합치기 전 모습으로 돌아가고 new-color의 초록 사진도 그대로 남는다">
<defs><marker id="mg10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="2" width="392" height="274" rx="12"/>
<text class="label center" x="200" y="22">합친 사진을 커밋하기 전</text>
<rect class="bad" x="100" y="38" width="200" height="44" rx="8"/><text class="chip" x="200" y="60">화면.js에 충돌 표시</text>
<path class="line" d="M200,88 L200,142" marker-end="url(#mg10)"/>
<text class="chip mono" x="256" y="116">그만두기</text>
<text class="label center" x="200" y="166">합치기 전으로</text>
<rect class="box" x="14" y="182" width="180" height="70" rx="8"/><text class="chip" x="104" y="206">main · d4419b7</text><text class="chip" x="104" y="232">버튼 색 = 파랑</text>
<rect class="kafka" x="206" y="182" width="180" height="70" rx="8"/><text class="chip" x="296" y="206">new-color · c83e5a1</text><text class="chip" x="296" y="232">버튼 색 = 초록</text>
</svg>
<ol class="steps">
<li>커밋 전이면 git merge --abort로 그만둬요</li>
<li>충돌을 풀며 고치던 내용은 버려져요</li>
<li>다른 파일의 커밋 안 한 수정은 못 살릴 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-merge#Documentation/git-merge.txt---abort">Git 문서: merge --abort</a> · 이미 커밋했다면 <a href="{{ '/2026/12/16/git-restore-reset-revert/' | relative_url }}">5편 되돌리기</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: AI에게 맡길 때 조심해요</h2>

<section class="slide">
<h3>AI에게는 남길 결과를 말해 줘요</h3>
<svg class="dg" viewBox="0 0 400 234" role="img" aria-label="나(민지)가 AI에게 버튼은 초록으로 해 달라고, 새로 고른 색이라는 이유와 애매하면 먼저 물어보라는 말을 함께 전한다">
<defs><marker id="mg11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="2" width="392" height="230" rx="12"/>
<rect class="box" x="90" y="14" width="220" height="100" rx="10"/>
<text class="chip" x="200" y="38">“버튼은 초록으로 해 줘”</text>
<text class="chip" x="200" y="64">“내가 실험해서 고른 색이야”</text>
<text class="chip" x="200" y="90">“애매하면 먼저 물어봐”</text>
<circle class="me" cx="56" cy="150" r="30"/><use class="ic" href="#i-user-round" x="37" y="131" width="38" height="38"/>
<text class="big" x="56" y="202">나(민지)</text>
<path class="line" d="M92,150 L304,150" marker-end="url(#mg11)"/>
<circle class="kafka" cx="342" cy="150" r="32"/><use class="ic" href="#i-bot" x="322" y="130" width="40" height="40"/>
<text class="big" x="342" y="202">AI</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M92,150 L304,150"/></circle>
</svg>
<ol class="steps">
<li>메모를 봐도 남길 쪽은 민지가 정해요</li>
<li>남길 결과와 이유를 함께 말해요</li>
<li>애매하면 물어보라는 말도 함께 해요</li>
</ol>
</section>

<section class="slide">
<h3>한 갈래의 파일로 덮으면 수정이 빠져요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="만약 main이 제목도 민지 가게로 바꿨다면. 위: AI가 new-color 사진의 화면.js를 통째로 가져다 덮으면 제목이 우리 가게로 돌아간다. 아래: 충돌한 색 줄만 고치면 민지 가게와 초록이 모두 남는다">
<text class="alert" x="200" y="14">만약 main이 제목도 바꿨다면</text>
<rect class="line" x="6" y="30" width="388" height="128" rx="12"/>
<text class="label center" x="200" y="52">new-color의 파일로 통째로 덮음</text>
<rect class="bad blink" x="20" y="70" width="170" height="40" rx="6"/><text class="chip" x="105" y="90">제목 = 우리 가게</text>
<rect class="kafka" x="210" y="70" width="170" height="40" rx="6"/><text class="chip" x="295" y="90">버튼 색 = 초록</text>
<text class="alert" x="200" y="136">main에서 바꾼 제목이 사라졌어요</text>
<path class="rule" d="M12,164 L388,164"/>
<rect class="line" x="6" y="170" width="388" height="124" rx="12"/>
<text class="label center" x="200" y="192">충돌한 색 줄만 고침</text>
<rect class="new" x="20" y="210" width="170" height="40" rx="6"/><text class="chip" x="105" y="230">제목 = 민지 가게</text>
<rect class="kafka" x="210" y="210" width="170" height="40" rx="6"/><text class="chip" x="295" y="230">버튼 색 = 초록</text>
<text class="chip" x="200" y="274">두 수정이 모두 남아요</text>
</svg>
<ol class="steps">
<li>AI가 이렇게 파일째 덮을 수도 있어요</li>
<li>민지는 합친 파일을 열어 제목을 읽어 봐요</li>
<li>main에서 바꾼 것이 남았는지 확인해요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-restore">Git 문서: git restore</a></p>
</section>

<section class="slide">
<h3>표시가 남아 있어도 add가 돼요</h3>
<svg class="dg" viewBox="0 0 400 262" role="img" aria-label="충돌 표시가 남은 화면.js를 그대로 add하고 commit해도 사진이 찍힌다. add하기 전에 git diff --check를 입력하면 표시가 남은 줄 번호를 알려 준다. 줄 번호는 설명용 예시다">
<defs><marker id="mg12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="2" width="392" height="258" rx="12"/>
<circle class="bad" cx="56" cy="52" r="30"/><use class="ic" href="#i-file-text" x="37" y="33" width="38" height="38"/>
<text class="chip" x="56" y="102">표시가 남음</text>
<path class="line" d="M92,52 L302,52" marker-end="url(#mg12)"/>
<text class="chip mono" x="196" y="32">add · commit</text>
<circle class="bad" cx="342" cy="52" r="30"/><use class="ic" href="#i-camera" x="323" y="33" width="38" height="38"/>
<text class="alert" x="342" y="102">그대로 찍혀요</text>
<path class="line" d="M56,118 L56,148" marker-end="url(#mg12)"/>
<text class="chip" x="150" y="134">add 전에 검사</text>
<rect class="new" x="14" y="154" width="372" height="96" rx="8"/>
<text class="chip mono" x="200" y="176">git diff --check</text>
<text class="alert mono" x="200" y="204">화면.js:3: leftover conflict marker</text>
<text class="chip" x="200" y="232">3번째 줄에 표시가 남았다는 뜻</text>
</svg>
<ol class="steps">
<li>Git은 add한 파일을 다 푼 것으로 봐요</li>
<li>add 전에 검사하면 남은 줄을 알려 줘요</li>
</ol>
<p class="more">참고: <a href="https://git-scm.com/docs/git-diff#Documentation/git-diff.txt---check">Git 문서: git diff --check</a></p>
</section>

<section class="slide">
<h3>충돌이 없어도 앱은 켜 봐야 해요</h3>
<svg class="dg" viewBox="0 0 400 258" role="img" aria-label="main에서는 버튼의 글자 색을 초록으로 바꾸고 new-color에서는 버튼 색을 초록으로 바꿨다. 서로 떨어진 줄이라 충돌 없이 합쳐지지만 초록 버튼에 초록 글자가 되어 글자가 안 보인다. 설명용 예시다">
<defs><marker id="mg13" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="2" width="392" height="254" rx="12"/>
<rect class="box" x="14" y="12" width="170" height="70" rx="8"/><text class="chip" x="99" y="36">main</text><text class="chip" x="99" y="62">글자 색 = 초록</text>
<rect class="kafka" x="216" y="12" width="170" height="70" rx="8"/><text class="chip" x="301" y="36">new-color</text><text class="chip" x="301" y="62">버튼 색 = 초록</text>
<path class="line" d="M99,86 L164,138" marker-end="url(#mg13)"/>
<path class="line" d="M301,86 L236,138" marker-end="url(#mg13)"/>
<text class="chip" x="200" y="100">떨어진 줄</text><text class="chip" x="200" y="122">자동 합침</text>
<rect class="bad blink" x="100" y="144" width="200" height="60" rx="8"/><text class="chip" x="200" y="174">초록 버튼에 초록 글자</text>
<text class="alert" x="200" y="232">글자가 안 보여요</text>
</svg>
<ol class="steps">
<li>main이 글자 색을 바꾼 다른 예예요</li>
<li>Git은 줄을 비교할 뿐 뜻은 몰라요</li>
<li>합치거나 AI가 푼 뒤에는 앱을 켜 봐요</li>
</ol>
<p class="more">GitHub에서 함께 합치는 일은 <a href="{{ '/2026/12/16/github-push-pull-request/' | relative_url }}">4편</a>에서 봐요</p>
</section>
</div>

</div>
