---
layout: post
title: "설정과 비밀번호는 어디에 둘까? 항구 안내문으로 이해하는 쿠버네티스 ConfigMap과 Secret"
description: "그림으로 보는 쿠버네티스 ConfigMap과 Secret: 설정을 이미지에 넣을 때의 문제, 상자 밖 설정 안내문(ConfigMap), 환경 변수와 파일로 건네기, 비밀번호를 담는 Secret, base64는 암호화가 아닌 이유, etcd 저장 암호화, 값을 고쳤을 때 반영 시점과 rollout restart, 조심할 점을 동화책처럼 설명합니다."
date: 2026-12-03 23:10:00 +0900
series: kubernetes
episode: 4
summary: "ConfigMap은 상자 밖에 두는 설정 안내문이고 Secret은 비밀번호를 따로 담는 봉투예요. 상자는 그대로 두고 항구마다 다른 값을 건네요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. 이름 대응: i-tower=tower-control, i-clip=clipboard-list, i-file=file-text, i-key=key-round, i-git=git-branch, i-log=scroll-text. -->
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-container" viewBox="0 0 24 24"><path d="M22 7.7c0-.6-.4-1.2-.8-1.5l-6.3-3.9a1.72 1.72 0 0 0-1.7 0l-10.3 6c-.5.2-.9.8-.9 1.4v6.6c0 .5.4 1.2.8 1.5l6.3 3.9a1.72 1.72 0 0 0 1.7 0l10.3-6c.5-.3.9-1 .9-1.5Z"/><path d="M10 21.9V14L2.1 9.1"/><path d="m10 14 11.9-6.9"/><path d="M14 19.8v-8.1"/><path d="M18 17.5V9.4"/></symbol>
<symbol id="i-tower" viewBox="0 0 24 24"><path d="M18.2 12.27 20 6H4l1.8 6.27a1 1 0 0 0 .95.73h10.5a1 1 0 0 0 .96-.73Z"/><path d="M8 13v9"/><path d="M16 22v-9"/><path d="m9 6 1 7"/><path d="m15 6-1 7"/><path d="M12 6V2"/><path d="M13 2h-2"/></symbol>
<symbol id="i-clip" viewBox="0 0 24 24"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></symbol>
<symbol id="i-file" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
<symbol id="i-key" viewBox="0 0 24 24"><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/></symbol>
<symbol id="i-lock" viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></symbol>
<symbol id="i-database" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/></symbol>
<symbol id="i-git" viewBox="0 0 24 24"><path d="M15 6a9 9 0 0 0-9 9V3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/></symbol>
<symbol id="i-log" viewBox="0 0 24 24"><path d="M15 12h-5"/><path d="M15 8h-5"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 설정을 상자에 넣으면 곤란해요</h2>

<section class="slide">
<h3>설정을 넣으면 항구마다 새로 포장해요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="같은 주문 앱인데 시험 항구에 보낼 상자 원본에는 DB 주소 test-db를 넣고 진짜 항구에 보낼 상자 원본에는 real-db를 넣어서 원본 두 개를 따로 포장했다. 주소는 설명용 예시다.">
<rect class="line" x="10" y="10" width="185" height="230" rx="12"/>
<rect class="line" x="205" y="10" width="185" height="230" rx="12"/>
<text class="label center" x="102" y="36">시험 항구</text>
<text class="label center" x="298" y="36">진짜 항구</text>
<circle class="box" cx="102" cy="100" r="40"/><use class="ic" href="#i-container" x="78" y="76" width="48" height="48"/>
<circle class="box" cx="298" cy="100" r="40"/><use class="ic" href="#i-container" x="274" y="76" width="48" height="48"/>
<text class="big" x="102" y="164">원본 A</text>
<text class="big" x="298" y="164">원본 B</text>
<text class="mono chip" x="102" y="194">DB_HOST=test-db</text>
<text class="mono chip" x="298" y="194">DB_HOST=real-db</text>
<text class="small" x="102" y="220">원본 안에 넣음</text>
<text class="small" x="298" y="220">다시 포장함</text>
</svg>
<ol class="steps">
<li>상자 원본(이미지)은 만든 뒤에 속을 못 고쳐요</li>
<li>DB 주소가 다르면 원본을 새로 만들어요 (예시)</li>
<li>진짜 항구에는 시험 안 한 원본이 실려요</li>
</ol>
</section>

<section class="slide">
<h3>비밀번호를 상자에 넣으면 함께 퍼져요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="개발자가 비밀번호를 넣은 상자 원본을 상자 창고에 올리고 다른 사람이 창고에서 그 원본을 받아 간다. 원본 안의 비밀번호도 함께 전해진다.">
<defs><marker id="cm2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="200" rx="12"/>
<path class="line" d="M98,100 L162,100" marker-end="url(#cm2)"/>
<path class="line" d="M238,100 L302,100" marker-end="url(#cm2)"/>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M98,100 L162,100 L238,100 L302,100"/></circle>
<circle class="box" cx="66" cy="100" r="30"/><use class="ic" href="#i-user" x="48" y="82" width="36" height="36"/>
<circle class="box" cx="200" cy="100" r="36"/><use class="ic" href="#i-container" x="178" y="78" width="44" height="44"/>
<circle class="box" cx="334" cy="100" r="30"/><use class="ic" href="#i-user" x="316" y="82" width="36" height="36"/>
<circle class="bad" cx="232" cy="58" r="16"/><use class="ic" href="#i-key" x="222" y="48" width="20" height="20"/>
<text class="alert" x="282" y="40">안에 비밀번호</text>
<text class="chip" x="130" y="82">올림</text>
<text class="chip" x="270" y="82">받음</text>
<text class="big" x="66" y="160">개발자</text>
<text class="big" x="200" y="160">상자 창고</text>
<text class="small" x="200" y="182">이미지 저장소</text>
<text class="big" x="334" y="160">받은 누구나</text>
</svg>
<ol class="steps">
<li>원본을 받은 사람은 속의 비밀번호를 볼 수 있어요</li>
<li>비밀번호를 바꾸려면 원본도 다시 만들어야 해요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">안내문: 설정은 상자 밖에 둬요</h2>

<section class="slide">
<h3>ConfigMap은 상자 밖 설정 안내문이에요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="두 카드에 같은 원본으로 만든 상자가 하나씩 있다. 시험 항구에서는 DB 주소 test-db가 적힌 안내문 ConfigMap이 상자에 값을 건네고 진짜 항구에서는 real-db가 적힌 안내문이 값을 건넨다. 주소는 설명용 예시다.">
<defs><marker id="cm3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="185" height="280" rx="12"/>
<rect class="line" x="205" y="10" width="185" height="280" rx="12"/>
<text class="label center" x="102" y="36">시험 항구</text>
<text class="label center" x="298" y="36">진짜 항구</text>
<path class="line" d="M102,134 L102,102" marker-end="url(#cm3)"/>
<path class="line" d="M298,134 L298,102" marker-end="url(#cm3)"/>
<circle class="box" cx="102" cy="70" r="28"/><use class="ic" href="#i-container" x="85" y="53" width="34" height="34"/>
<circle class="box" cx="298" cy="70" r="28"/><use class="ic" href="#i-container" x="281" y="53" width="34" height="34"/>
<text class="chip" x="112" y="120" style="text-anchor:start">값 건넴</text>
<text class="chip" x="308" y="120" style="text-anchor:start">값 건넴</text>
<circle class="new" cx="102" cy="166" r="28"/><use class="ic" href="#i-file" x="85" y="149" width="34" height="34"/>
<circle class="new" cx="298" cy="166" r="28"/><use class="ic" href="#i-file" x="281" y="149" width="34" height="34"/>
<text class="big" x="102" y="218">안내문</text>
<text class="big" x="298" y="218">안내문</text>
<text class="small" x="102" y="240">ConfigMap</text>
<text class="small" x="298" y="240">ConfigMap</text>
<text class="mono chip" x="102" y="268">DB_HOST=test-db</text>
<text class="mono chip" x="298" y="268">DB_HOST=real-db</text>
</svg>
<ol class="steps">
<li>안내문(ConfigMap)은 이름과 값을 짝지어 적어요</li>
<li>상자 원본은 하나고 안내문만 항구마다 달라요 (예시)</li>
</ol>
<p class="more">안내문 하나는 1MiB까지예요 · 참고: <a href="https://kubernetes.io/docs/concepts/configuration/configmap/">ConfigMap</a></p>
</section>

<section class="slide">
<h3>묶음을 띄울 때 갑판장이 안내문을 건네요</h3>
<svg class="dg" viewBox="0 0 400 420" role="img" aria-label="위에서 아래로 세 단계다. 첫째 개발자가 관제실에 안내문을 등록한다. 둘째 배의 갑판장이 계획표에 적힌 이름의 안내문을 관제실에서 가져간다. 셋째 갑판장이 상자를 띄우면서 안내문의 값을 건넨다.">
<defs><marker id="cm4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="400" rx="12"/>
<path class="line" d="M70,86 L70,130" marker-end="url(#cm4)"/>
<path class="line" d="M70,190 L70,234" marker-end="url(#cm4)"/>
<path class="line" d="M70,294 L70,338" marker-end="url(#cm4)"/>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M70,86 L70,130 L70,190 L70,234 L70,294 L70,338"/></circle>
<circle class="box" cx="70" cy="56" r="26"/><use class="ic" href="#i-user" x="54" y="40" width="32" height="32"/>
<circle class="kafka" cx="70" cy="160" r="26"/><use class="ic" href="#i-tower" x="54" y="144" width="32" height="32"/>
<circle class="box" cx="70" cy="264" r="26"/><use class="ic" href="#i-user" x="54" y="248" width="32" height="32"/>
<circle class="new" cx="70" cy="368" r="26"/><use class="ic" href="#i-container" x="54" y="352" width="32" height="32"/>
<text class="big" x="110" y="56" style="text-anchor:start">개발자</text>
<text class="chip" x="110" y="108" style="text-anchor:start">① 개발자가 안내문을 등록해요</text>
<text class="big" x="110" y="154" style="text-anchor:start">관제실</text>
<circle class="new" cx="344" cy="160" r="24"/><use class="ic" href="#i-file" x="329" y="145" width="30" height="30"/>
<text class="chip" x="344" y="200">안내문</text>
<text class="small" x="110" y="176" style="text-anchor:start">컨트롤 플레인</text>
<text class="chip" x="110" y="212" style="text-anchor:start">② 갑판장이 안내문을 가져가요</text>
<text class="big" x="110" y="258" style="text-anchor:start">갑판장</text>
<text class="small" x="110" y="280" style="text-anchor:start">kubelet 프로그램</text>
<text class="chip" x="110" y="316" style="text-anchor:start">③ 갑판장이 상자에 값을 건네요</text>
<text class="big" x="110" y="368" style="text-anchor:start">상자</text>
</svg>
<ol class="steps">
<li>계획표(Deployment)에는 안내문 이름을 적어요</li>
<li>갑판장(kubelet)은 그 이름의 안내문을 챙겨요</li>
<li>적힌 안내문이 없으면 상자를 시작하지 못해요</li>
</ol>
<p class="more">없어도 된다고(optional) 적으면 예외 · 참고: <a href="https://kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/#restrictions">ConfigMap 사용 조건</a></p>
</section>

<section class="slide">
<h3>건네는 방법은 주로 환경 변수나 파일이에요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="같은 안내문을 상자에 건네는 두 방법을 위아래로 비교한다. 위는 상자 안 앱이 시작할 때 DB_HOST=test-db라는 환경 변수를 받는다. 아래는 상자 안 폴더 /config에 DB_HOST라는 파일이 생기고 파일 속 글자가 test-db다. 이름과 값은 설명용 예시다.">
<defs><marker id="cm5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="144" rx="12"/>
<rect class="line" x="10" y="166" width="380" height="144" rx="12"/>
<text class="label center" x="200" y="32">환경 변수</text>
<text class="label center" x="200" y="188">파일</text>
<rect class="box" x="160" y="46" width="216" height="96" rx="10"/>
<rect class="box" x="160" y="202" width="216" height="96" rx="10"/>
<path class="line" d="M92,94 L158,94" marker-end="url(#cm5)"/>
<path class="line" d="M92,250 L158,250" marker-end="url(#cm5)"/>
<circle class="new" cx="60" cy="94" r="28"/><use class="ic" href="#i-file" x="43" y="77" width="34" height="34"/>
<circle class="new" cx="60" cy="250" r="28"/><use class="ic" href="#i-file" x="43" y="233" width="34" height="34"/>
<text class="chip" x="60" y="136">안내문</text>
<text class="chip" x="60" y="292">안내문</text>
<text class="chip" x="268" y="66">상자</text>
<text class="chip" x="268" y="222">상자</text>
<text class="mono chip" x="268" y="100">DB_HOST=test-db</text>
<text class="small" x="268" y="124">시작할 때 받은 값</text>
<rect class="new" x="172" y="236" width="192" height="54" rx="8"/>
<text class="mono small" x="268" y="252">/config/DB_HOST</text>
<text class="mono small" x="268" y="274">test-db</text>
</svg>
<ol class="steps">
<li>환경 변수는 앱이 시작할 때 받는 이름과 값이에요</li>
<li>파일은 상자 안 폴더에 생겨 앱이 열어 읽어요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">비밀 봉투: 비밀번호는 따로 담아요</h2>

<section class="slide">
<h3>비밀번호는 Secret에 따로 담아요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="왼쪽 안내문 ConfigMap에는 DB 주소를 적는다. 오른쪽 비밀 봉투 Secret에는 DB 비밀번호를 담고 읽는 권한을 따로 좁힌다. 둘 다 같은 주문 앱 상자에 값을 건넨다.">
<defs><marker id="cm6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="278" rx="12"/>
<rect class="line" x="18" y="18" width="174" height="166" rx="12"/>
<rect class="line" x="208" y="18" width="174" height="166" rx="12"/>
<text class="label center" x="105" y="42">ConfigMap</text>
<text class="label center" x="295" y="42">Secret</text>
<circle class="new" cx="105" cy="90" r="30"/><use class="ic" href="#i-file" x="87" y="72" width="36" height="36"/>
<circle class="kafka" cx="295" cy="90" r="30"/><use class="ic" href="#i-key" x="277" y="72" width="36" height="36"/>
<circle class="box" cx="352" cy="70" r="16"/><use class="ic" href="#i-lock" x="342" y="60" width="20" height="20"/>
<text class="big" x="105" y="140">안내문</text>
<text class="big" x="295" y="140">비밀 봉투</text>
<text class="small" x="105" y="164">DB 주소</text>
<text class="small" x="295" y="164">DB 비밀번호</text>
<path class="line" d="M112,186 L172,226" marker-end="url(#cm6)"/>
<path class="line" d="M288,186 L228,226" marker-end="url(#cm6)"/>
<circle class="box" cx="200" cy="238" r="28"/><use class="ic" href="#i-container" x="183" y="221" width="34" height="34"/>
<text class="chip" x="276" y="252">주문 앱</text>
<text class="chip" x="96" y="226">값 건넴</text>
<text class="chip" x="304" y="210">값 건넴</text>
</svg>
<ol class="steps">
<li>숨겨야 하는 값은 비밀 봉투(Secret)에 담아요</li>
<li>관리자는 Secret을 읽는 사람을 따로 좁혀요</li>
<li>봉투를 나눠도 저절로 잠기지는 않아요</li>
</ol>
<p class="more">건네는 방법은 안내문과 같아요 · 참고: <a href="https://kubernetes.io/docs/concepts/configuration/secret/">Secret</a></p>
</section>

<section class="slide">
<h3>base64는 잠금이 아니라 다른 표기예요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="비밀번호 1234를 base64로 적으면 MTIzNA== 이 되고 이 글자를 본 사람은 열쇠 없이 다시 1234로 되돌릴 수 있다. 비밀번호는 설명용 예시다.">
<defs><marker id="cm7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="200" rx="12"/>
<path class="line" d="M108,76 L290,76" marker-end="url(#cm7)"/>
<path class="line" d="M290,130 L108,130" marker-end="url(#cm7)"/>
<circle class="box" cx="72" cy="104" r="32"/><use class="ic" href="#i-file" x="52" y="84" width="40" height="40"/>
<circle class="bad" cx="326" cy="104" r="32"/><use class="ic" href="#i-file" x="306" y="84" width="40" height="40"/>
<text class="mono chip" x="72" y="160">1234</text>
<text class="mono chip" x="326" y="160">MTIzNA==</text>
<text class="chip" x="198" y="58">base64로 적기</text>
<text class="chip" x="198" y="150">누구나 되돌리기</text>
<text class="alert" x="200" y="192">암호 없이 되돌려요</text>
</svg>
<ol class="steps">
<li>개발자는 Secret의 값 칸(data)에 이렇게 적어요</li>
<li>base64는 글자를 다른 글자로 바꾸는 규칙이에요</li>
<li>규칙을 아는 누구나 되돌려요 (값은 예시)</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/concepts/security/secrets-good-practices/#avoid-sharing-secret-manifests">Secret 파일을 공유하지 않기</a></p>
</section>

<section class="slide">
<h3>Secret은 기본으로 안 잠근 채 적혀요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="위 카드는 기본 상태로 관제실이 Secret을 장부에 암호화하지 않고 적는다. 아래 카드는 저장 암호화를 켠 상태로 관제실이 Secret을 잠가서 장부에 적는다.">
<defs><marker id="cm8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="110" rx="12"/>
<rect class="line" x="10" y="132" width="380" height="110" rx="12"/>
<text class="label" x="26" y="34">기본</text>
<text class="label" x="26" y="156">저장 암호화를 켬</text>
<path class="line" d="M132,76 L256,76" marker-end="url(#cm8)"/>
<path class="line" d="M132,198 L256,198" marker-end="url(#cm8)"/>
<circle class="box" cx="104" cy="76" r="26"/><use class="ic" href="#i-tower" x="88" y="60" width="32" height="32"/>
<circle class="bad blink" cx="288" cy="76" r="26"/><use class="ic" href="#i-database" x="272" y="60" width="32" height="32"/>
<circle class="box" cx="104" cy="198" r="26"/><use class="ic" href="#i-tower" x="88" y="182" width="32" height="32"/>
<circle class="new" cx="288" cy="198" r="26"/><use class="ic" href="#i-database" x="272" y="182" width="32" height="32"/>
<circle class="kafka" cx="194" cy="76" r="16"/><use class="ic" href="#i-key" x="184" y="66" width="20" height="20"/>
<circle class="new" cx="194" cy="198" r="16"/><use class="ic" href="#i-lock" x="184" y="188" width="20" height="20"/>
<text class="chip" x="352" y="76">장부</text>
<text class="chip" x="352" y="198">장부</text>
<text class="chip" x="48" y="76">관제실</text>
<text class="chip" x="48" y="198">관제실</text>
<text class="alert" x="194" y="108">그대로 적음</text>
<text class="small" x="194" y="230">잠가서 적음</text>
</svg>
<ol class="steps">
<li>기본이면 장부(etcd)를 본 사람이 비밀번호를 읽어요</li>
<li>클러스터 관리자가 저장 암호화를 켜 줘야 해요</li>
<li>켜기 전 Secret은 다시 저장해야 잠겨요</li>
</ol>
<p class="more">참고: <a href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/">저장 데이터 암호화</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">바꾸기: 고친 값은 언제 전해져요?</h2>

<section class="slide">
<h3>환경 변수 값은 새로 띄워야 바뀌어요</h3>
<svg class="dg" viewBox="0 0 400 340" role="img" aria-label="안내문의 값을 고친 뒤를 비교한다. 위 카드에서 환경 변수로 받던 옛 상자에는 새 값이 가지 않아 옛 값을 쓰고 새로 띄운 상자만 새 값을 받는다. 아래 카드에서 파일로 받던 상자는 같은 상자인데 잠시 뒤 파일 내용이 옛 값에서 새 값으로 바뀐다.">
<defs><marker id="cm9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="200" rx="12"/>
<rect class="line" x="10" y="220" width="380" height="110" rx="12"/>
<text class="label" x="26" y="34">환경 변수</text>
<text class="label" x="26" y="244">파일</text>
<path class="line dash" d="M90,100 L180,78"/>
<text class="alert" x="190" y="76">✕</text>
<path class="line" d="M90,122 L270,156" marker-end="url(#cm9)"/>
<circle class="new" cx="60" cy="110" r="28"/><use class="ic" href="#i-file" x="43" y="93" width="34" height="34"/>
<circle class="box" cx="300" cy="70" r="26"/><use class="ic" href="#i-container" x="284" y="54" width="32" height="32"/>
<circle class="new" cx="300" cy="160" r="26"/><use class="ic" href="#i-container" x="284" y="144" width="32" height="32"/>
<text class="chip" x="60" y="156">고친 안내문</text>
<text class="chip" x="170" y="56">안 감</text>
<text class="chip" x="170" y="166">시작 때 받음</text>
<text class="chip" x="300" y="112">옛 상자: 옛 값</text>
<text class="chip" x="300" y="196">새 상자: 새 값</text>
<path class="line" d="M90,278 L270,278" marker-end="url(#cm9)"/>
<circle class="new" cx="60" cy="278" r="26"/><use class="ic" href="#i-file" x="44" y="262" width="32" height="32"/>
<circle class="box" cx="300" cy="278" r="26"/><use class="ic" href="#i-container" x="284" y="262" width="32" height="32"/>
<text class="chip" x="180" y="262">잠시 뒤 반영</text>
<text class="chip" x="200" y="314">같은 상자: 파일이 옛 값 → 새 값</text>
</svg>
<ol class="steps">
<li>환경 변수는 상자가 시작할 때 한 번 받아요</li>
<li>파일로 받은 값은 잠시 뒤에 바뀌어요</li>
<li>앱도 파일을 다시 읽어야 새 값을 써요</li>
</ol>
<p class="more">파일 하나만 따로 연결(subPath)하면 안 바뀜 · 참고: <a href="https://kubernetes.io/docs/concepts/configuration/configmap/#mounted-configmaps-are-updated-automatically">ConfigMap 자동 갱신</a></p>
</section>

<section class="slide">
<h3>안내문 내용만 고치면 교대가 안 일어나요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="위 카드는 안내문 order-config의 내용만 고친 경우로 계획표가 그대로여서 상자도 그대로다. 아래 카드는 새 안내문 order-config-v2를 만들고 계획표가 가리키는 안내문 이름을 바꾼 경우로 교대가 시작돼 새 상자가 뜬다. 이름은 설명용 예시다.">
<defs><marker id="cm10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="380" height="144" rx="12"/>
<rect class="line" x="10" y="166" width="380" height="144" rx="12"/>
<text class="label center" x="200" y="32">내용만 고침</text>
<text class="label center" x="200" y="188">새 안내문을 가리킴</text>
<path class="line" d="M168,84 L104,84" marker-end="url(#cm10)"/>
<path class="line dash" d="M232,84 L268,84"/>
<text class="alert" x="278" y="84">✕</text>
<path class="line" d="M168,240 L104,240" marker-end="url(#cm10)"/>
<path class="line" d="M232,240 L292,240" marker-end="url(#cm10)"/>
<circle class="new" cx="72" cy="84" r="28"/><use class="ic" href="#i-file" x="55" y="67" width="34" height="34"/>
<circle class="box" cx="200" cy="84" r="28"/><use class="ic" href="#i-clip" x="183" y="67" width="34" height="34"/>
<circle class="box" cx="324" cy="84" r="28"/><use class="ic" href="#i-container" x="307" y="67" width="34" height="34"/>
<circle class="new" cx="72" cy="240" r="28"/><use class="ic" href="#i-file" x="55" y="223" width="34" height="34"/>
<circle class="kafka" cx="200" cy="240" r="28"/><use class="ic" href="#i-clip" x="183" y="223" width="34" height="34"/>
<circle class="new" cx="324" cy="240" r="28"/><use class="ic" href="#i-container" x="307" y="223" width="34" height="34"/>
<text class="mono small" x="80" y="128">order-config</text>
<text class="chip" x="200" y="128">계획표 그대로</text>
<text class="alert" x="324" y="128">교대 없음</text>
<text class="mono small" x="80" y="284">order-config-v2</text>
<text class="chip" x="200" y="284">계획표 고침</text>
<text class="chip" x="324" y="284">새 상자</text>
<text class="chip" x="136" y="66">가리킴</text>
<text class="chip" x="136" y="222">가리킴</text>
<text class="chip" x="262" y="222">교대</text>
</svg>
<ol class="steps">
<li>교대는 계획표의 묶음 설계가 바뀌면 시작돼요</li>
<li>개발자가 새 안내문을 만들고 계획표를 고쳐요 (예시)</li>
<li>또는 개발자가 교대를 직접 시켜요 (rollout restart)</li>
</ol>
<p class="more">교대는 <a href="{{ '/2026/11/26/deployment-rolling-update/' | relative_url }}">3편</a> · 참고: <a href="https://kubernetes.io/docs/tutorials/configuration/updating-configuration-via-a-configmap/">설정 갱신</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 어디에 두고 무엇을 조심해요?</h2>

<section class="slide">
<h3>보여도 되는 값만 안내문에 담아요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="왼쪽 ConfigMap 카드에는 DB 주소, 로그 레벨, 설정 파일이 있고 오른쪽 Secret 카드에는 비밀번호, 접속 토큰, 인증서 개인 키가 있다.">
<rect class="line" x="10" y="10" width="185" height="230" rx="12"/>
<rect class="line" x="205" y="10" width="185" height="230" rx="12"/>
<text class="label center" x="102" y="36">ConfigMap</text>
<text class="label center" x="298" y="36">Secret</text>
<circle class="new" cx="102" cy="92" r="32"/><use class="ic" href="#i-file" x="82" y="72" width="40" height="40"/>
<circle class="kafka" cx="298" cy="92" r="32"/><use class="ic" href="#i-key" x="278" y="72" width="40" height="40"/>
<text class="chip" x="102" y="152">DB 주소</text>
<text class="chip" x="102" y="184">로그 레벨</text>
<text class="chip" x="102" y="216">설정 파일</text>
<text class="chip" x="298" y="152">비밀번호</text>
<text class="chip" x="298" y="184">접속 토큰</text>
<text class="chip" x="298" y="216">인증서 개인 키</text>
</svg>
</section>

<section class="slide">
<h3>쓸 때는 세 가지를 조심해요</h3>
<svg class="dg" viewBox="0 0 400 190" role="img" aria-label="조심할 점 세 가지. Secret 파일은 코드 저장소에 올리지 않고, 묶음을 만들 권한은 꼭 필요한 사람에게만 주고, 앱 로그에는 비밀번호를 남기지 않는다.">
<rect class="line" x="6" y="6" width="124" height="178" rx="12"/>
<rect class="line" x="138" y="6" width="124" height="178" rx="12"/>
<rect class="line" x="270" y="6" width="124" height="178" rx="12"/>
<circle class="bad" cx="68" cy="64" r="30"/><use class="ic" href="#i-git" x="50" y="46" width="36" height="36"/>
<circle class="bad" cx="200" cy="64" r="30"/><use class="ic" href="#i-user" x="182" y="46" width="36" height="36"/>
<circle class="bad" cx="332" cy="64" r="30"/><use class="ic" href="#i-log" x="314" y="46" width="36" height="36"/>
<text class="big" x="68" y="122">코드 저장소</text>
<text class="big" x="200" y="122">묶음 만들기</text>
<text class="big" x="332" y="122">앱 로그</text>
<text class="chip" x="68" y="152">Secret 빼기</text>
<text class="chip" x="200" y="152">필요한 사람만</text>
<text class="chip" x="332" y="152">비밀번호 빼기</text>
</svg>
<ol class="steps">
<li>Secret 파일을 코드 저장소(Git)에 올리지 않아요</li>
<li>묶음을 만드는 사람은 Secret을 붙여 볼 수 있어요</li>
<li>앱이 받은 비밀번호를 로그에 남기지 않게 해요</li>
</ol>
<p class="more">같은 구역(namespace) 안의 Secret이에요 · 참고: <a href="https://kubernetes.io/docs/concepts/security/secrets-good-practices/">Secret 안전하게 쓰기</a></p>
</section>
</div>

</div>
