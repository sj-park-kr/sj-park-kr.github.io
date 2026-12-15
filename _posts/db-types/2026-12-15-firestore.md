---
layout: post
title: "Firestore(파이어스토어)란? 가게 장부로 이해하는 Firebase(파이어베이스) 문서 DB"
description: "Firestore(파이어스토어)란 무엇이고 언제 쓸까요? 파이어베이스(Firebase)와의 관계, 컬렉션과 문서, 실시간 리스너와 오프라인 지원, 보안 규칙, 색인과 쿼리 한계, 읽기·쓰기 요금, MongoDB·DynamoDB와의 차이를 그림으로 이해해요."
date: 2026-12-15 21:00:00 +0900
series: db-types
episode: 18
summary: "Firestore(파이어스토어)는 Google이 서버를 돌봐 주는 문서 장부예요. 손님 앱이 규칙을 거쳐 직접 읽고 바뀐 글을 바로 받지만, 색인에 맞춰 묻고 읽은 문서 수만큼 요금을 내요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-server" viewBox="0 0 24 24"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-smartphone" viewBox="0 0 24 24"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></symbol>
<symbol id="i-hard-drive" viewBox="0 0 24 24"><path d="M10 16h.01"/><path d="M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><path d="M21.946 12.013H2.054"/><path d="M6 16h.01"/></symbol>
<symbol id="i-wifi-off" viewBox="0 0 24 24"><path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/></symbol>
<symbol id="i-shield-check" viewBox="0 0 24 24"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></symbol>
<symbol id="i-file-text" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
<symbol id="i-coins" viewBox="0 0 24 24"><path d="M13.744 17.736a6 6 0 1 1-7.48-7.48"/><path d="M15 6h1v4"/><path d="m6.134 14.768.866-.5 2 3.464"/><circle cx="16" cy="8" r="6"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></symbol>
<symbol id="i-lock-keyhole" viewBox="0 0 24 24"><circle cx="12" cy="16" r="1"/><rect x="3" y="10" width="18" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 서버를 세우고 계속 물어야 해요</h2>

<section class="slide">
<h3>새 글을 보려면 화면이 계속 물어야 해요</h3>
<svg class="dg" viewBox="0 0 400 304" role="img" aria-label="손님 앱이 점원인 서버 앱에게 세 번 새 글이 있는지 묻는다. 처음 두 번은 없어요라는 답을 받고 세 번째에 있어요라는 답을 받는다. 대부분의 요청이 빈손으로 돌아온다">
<defs><marker id="fs1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="292" rx="12"/>
<circle class="me" cx="56" cy="44" r="24"/><use class="ic" href="#i-smartphone" x="40" y="28" width="32" height="32"/><text class="chip" x="56" y="88">손님 앱</text>
<circle class="box" cx="344" cy="44" r="24"/><use class="ic" href="#i-server" x="328" y="28" width="32" height="32"/><text class="chip" x="344" y="88">점원(앱)</text>
<path class="line dash" d="M56,100 L56,290"/><path class="line dash" d="M344,100 L344,290"/>
<path class="line" d="M60,126 L340,126" marker-end="url(#fs1)"/><text class="chip" x="200" y="115">새 글 있어?</text>
<path class="line" d="M340,160 L60,160" marker-end="url(#fs1)"/><text class="chip" x="200" y="149">없어요</text>
<path class="line" d="M60,190 L340,190" marker-end="url(#fs1)"/><text class="chip" x="200" y="179">새 글 있어?</text>
<path class="line" d="M340,224 L60,224" marker-end="url(#fs1)"/><text class="chip" x="200" y="213">없어요</text>
<path class="line" d="M60,254 L340,254" marker-end="url(#fs1)"/><text class="chip" x="200" y="243">새 글 있어?</text>
<path class="line" d="M340,288 L60,288" marker-end="url(#fs1)"/><text class="chip" x="200" y="277">있어요</text>
</svg>
<ol class="steps">
<li>손님 앱이 몇 초마다 점원에게 새 글을 물어요</li>
<li>대부분의 답은 "없어요"예요</li>
<li>짧게 물으면 요청이 늘고 길게 물으면 늦어요</li>
</ol>
</section>

<section class="slide">
<h3>장부에 닿으려면 점원 서버를 따로 세워요</h3>
<svg class="dg" viewBox="0 0 400 262" role="img" aria-label="손님 앱이 점원인 서버 앱에 요청하고 점원이 장부지기에게 전달하면 장부지기가 장부에 적는다. 점원 서버가 로그인 확인, 권한 검사, 장부에 전달하는 일을 직접 맡고 그 서버도 우리 팀이 돌본다">
<defs><marker id="fs2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="250" rx="12"/>
<circle class="me" cx="46" cy="62" r="24"/><use class="ic" href="#i-smartphone" x="30" y="46" width="32" height="32"/><text class="chip" x="46" y="106">손님 앱</text>
<circle class="box" cx="156" cy="62" r="24"/><use class="ic" href="#i-server" x="140" y="46" width="32" height="32"/><text class="chip" x="156" y="106">점원(앱)</text>
<circle class="kafka" cx="262" cy="62" r="24"/><use class="ic" href="#i-user-round" x="246" y="46" width="32" height="32"/><text class="chip" x="262" y="106">장부지기</text>
<circle class="new" cx="352" cy="62" r="22"/><use class="ic" href="#i-book-open" x="336" y="46" width="32" height="32"/><text class="chip" x="352" y="106">장부</text>
<path class="line" d="M72,62 L130,62" marker-end="url(#fs2)"/><text class="chip" x="101" y="50">요청</text>
<path class="line" d="M182,62 L236,62" marker-end="url(#fs2)"/><text class="chip" x="209" y="50">전달</text>
<path class="line" d="M288,62 L328,62" marker-end="url(#fs2)"/><text class="chip" x="308" y="50">적기</text>
<rect class="line dash" x="14" y="130" width="372" height="82" rx="10"/>
<text class="chip" x="200" y="148">점원 서버가 직접 하는 일</text>
<rect class="bad" x="24" y="160" width="104" height="40" rx="8"/><text class="chip" x="76" y="185">로그인 확인</text>
<rect class="bad" x="148" y="160" width="104" height="40" rx="8"/><text class="chip" x="200" y="185">권한 검사</text>
<rect class="bad" x="272" y="160" width="104" height="40" rx="8"/><text class="chip" x="324" y="185">장부에 전달</text>
<text class="chip" x="200" y="238">서버도 우리 팀이 돌봐요</text>
</svg>
<ol class="steps">
<li>손님 앱은 보통 점원 서버를 거쳐 장부에 닿아요</li>
<li>점원 서버가 로그인과 권한을 직접 확인해요</li>
<li>서버를 만들고 늘리고 고치는 일도 우리 몫이에요</li>
</ol>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>Firebase는 2014년 10월에 Google에 합류했어요. Cloud Firestore는 2019년 1월 31일에 정식 출시됐어요.</p>
<p>Google은 Firestore를 서버리스 NoSQL 문서 DB이자 Cloud Datastore의 다음 세대라고 소개했어요. 같은 장부를 Firebase와 Google Cloud 양쪽에서 써요.</p>
<p>참고(2026-12-15 확인): <a href="https://firebase.googleblog.com/2014/10/firebase-is-joining-google.html">Firebase is Joining Google!</a> · <a href="https://developers.googleblog.com/en/nosql-for-the-serverless-age-announcing-cloud-firestore-general-availability-and-updates/">Cloud Firestore 정식 출시 발표</a> · <a href="https://firebase.google.com/docs/firestore">Firestore 소개</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정체: Firebase 안의 문서 장부예요</h2>

<section class="slide">
<h3>Firestore는 Firebase 안의 문서 장부예요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="위 칸은 앱을 만드는 도구 묶음 Firebase다. 안에 로그인 서비스 Authentication, 문서 장부 Firestore, 다른 장부 Realtime Database가 들어 있다. 아래 칸은 Google Cloud이고 안에 위와 같은 장부 Firestore가 있다">
<rect class="line" x="6" y="6" width="388" height="318" rx="12"/>
<rect class="line dash" x="14" y="16" width="372" height="170" rx="10"/>
<text class="chip" x="200" y="38">Firebase (앱 만드는 도구 묶음)</text>
<circle class="box" cx="80" cy="86" r="26"/><use class="ic" href="#i-user-round" x="64" y="70" width="32" height="32"/><text class="chip" x="80" y="138">로그인</text><text class="small" x="80" y="156">Authentication</text>
<circle class="kafka" cx="200" cy="86" r="26"/><use class="ic" href="#i-book-open" x="184" y="70" width="32" height="32"/><text class="chip" x="200" y="138">문서 장부</text>
<image href="{{ '/assets/images/db/firestore.png' | relative_url }}" x="150" y="143" width="24" height="24" preserveAspectRatio="xMidYMid meet"/><text class="small" x="212" y="160">Firestore</text>
<circle class="box" cx="320" cy="86" r="26"/><use class="ic" href="#i-book-open" x="304" y="70" width="32" height="32"/><text class="chip" x="320" y="138">다른 장부</text><text class="small" x="320" y="156">Realtime</text><text class="small" x="320" y="173">Database</text>
<rect class="line dash" x="14" y="200" width="372" height="114" rx="10"/>
<text class="chip" x="200" y="222">Google Cloud</text>
<circle class="kafka" cx="80" cy="266" r="26"/><use class="ic" href="#i-book-open" x="64" y="250" width="32" height="32"/>
<image href="{{ '/assets/images/db/firestore.png' | relative_url }}" x="130" y="252" width="28" height="28" preserveAspectRatio="xMidYMid meet"/><text class="chip" x="206" y="272">Firestore</text>
<text class="small" x="200" y="304">위와 같은 장부예요</text>
</svg>
<ol class="steps">
<li>Firebase는 앱을 만들 때 쓰는 도구 묶음이에요</li>
<li>그 안의 문서 장부(문서 DB)가 Firestore예요</li>
<li>Google Cloud에서도 같은 Firestore를 써요</li>
</ol>
<p class="more">Realtime Database는 데이터를 JSON 트리 한 덩어리로 담는 다른 장부예요 · 참고: <a href="https://firebase.google.com/docs/database/rtdb-vs-firestore">Realtime Database와 Firestore 비교</a> · <a href="https://firebase.google.com/docs/firestore">Firestore 소개</a></p>
</section>

<section class="slide">
<h3>컬렉션 안에 문서를 담고 문서에 칸을 적어요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="주문 컬렉션 안에 7번 주문 문서와 8번 주문 문서가 있다. 7번 문서에는 손님 칸 안에 이름 민지가 있고 포장 칸이 선물이다. 7번 문서 안에는 상품 줄이라는 하위 컬렉션이 있고 우산 문서와 장갑 문서가 들어 있다. 8번 문서는 칸이 다르다. 값은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="318" rx="12"/>
<rect class="line dash" x="16" y="16" width="368" height="298" rx="10"/>
<text class="chip" x="200" y="38">주문 컬렉션</text>
<rect class="new" x="30" y="52" width="214" height="250" rx="8"/>
<use class="ic" href="#i-file-text" x="56" y="62" width="18" height="18"/><text class="chip" x="148" y="76">7번 주문 문서</text>
<text class="chip" x="137" y="106">손님: { 이름: 민지 }</text>
<text class="chip" x="137" y="130">포장: 선물</text>
<rect class="line dash" x="44" y="146" width="186" height="146" rx="8"/>
<text class="chip" x="137" y="166">상품 줄 (하위 컬렉션)</text>
<rect class="box" x="58" y="180" width="158" height="38" rx="6"/><text class="chip" x="137" y="204">우산 문서</text>
<rect class="box" x="58" y="234" width="158" height="38" rx="6"/><text class="chip" x="137" y="258">장갑 문서</text>
<rect class="box" x="260" y="52" width="112" height="110" rx="8"/>
<text class="chip" x="316" y="76">8번 주문 문서</text>
<text class="small" x="316" y="106">손님: { 이름: 지아 }</text>
<text class="small" x="316" y="128">메모: 문 앞</text>
<text class="chip" x="316" y="200">⋮</text>
</svg>
<ol class="steps">
<li>문서 하나에 칸 이름과 값을 적어요</li>
<li>문서 안에 하위 컬렉션을 두면 계층이 돼요</li>
<li>문서 하나는 1MiB까지예요 (Standard)</li>
</ol>
<p class="more">문서마다 칸이 달라도 돼요 · 하위 컬렉션은 100단계까지 · 문서를 지워도 하위 컬렉션은 안 지워져요 · 참고: <a href="https://firebase.google.com/docs/firestore/data-model">데이터 모델</a> · <a href="https://firebase.google.com/docs/firestore/quotas">한도</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">손님 앱: 직접 닿고 바로 알아요</h2>

<section class="slide">
<h3>손님 앱이 장부에 직접 닿고 규칙이 문을 지켜요</h3>
<svg class="dg" viewBox="0 0 400 362" role="img" aria-label="위아래 비교. 위는 로그인한 민지의 앱이 자기 주문을 읽겠다고 요청하면 보안 규칙이 주문 주인인지 확인하고 통과시켜 민지의 주문을 읽는다. 아래는 같은 민지의 앱이 지아의 주문을 읽겠다고 요청하면 보안 규칙이 주인이 아니라 거절하고 지아의 주문에 닿지 못한다. 이름은 설명용 예시다">
<defs><marker id="fs5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="170" rx="12"/>
<text class="label center" x="200" y="28">내 주문을 읽으려 하면</text>
<circle class="me" cx="48" cy="92" r="24"/><use class="ic" href="#i-smartphone" x="32" y="76" width="32" height="32"/><text class="chip" x="48" y="140">민지 앱</text><text class="small" x="48" y="158">로그인함</text>
<circle class="kafka" cx="176" cy="92" r="26"/><use class="ic" href="#i-shield-check" x="160" y="76" width="32" height="32"/><text class="chip" x="176" y="140">보안 규칙</text><text class="small" x="176" y="158">주문 주인만</text>
<rect class="new" x="282" y="64" width="102" height="56" rx="8"/><use class="ic" href="#i-file-text" x="300" y="72" width="18" height="18"/><text class="chip" x="333" y="108">민지의 주문</text>
<path class="line" d="M74,92 L146,92" marker-end="url(#fs5)"/><text class="chip" x="110" y="80">읽기 요청</text>
<path class="line" d="M206,92 L278,92" marker-end="url(#fs5)"/><text class="chip" x="242" y="80">통과</text>
<rect class="line" x="6" y="186" width="388" height="170" rx="12"/>
<text class="label center" x="200" y="208">남의 주문을 읽으려 하면</text>
<circle class="me" cx="48" cy="272" r="24"/><use class="ic" href="#i-smartphone" x="32" y="256" width="32" height="32"/><text class="chip" x="48" y="320">민지 앱</text><text class="small" x="48" y="338">로그인함</text>
<circle class="kafka" cx="176" cy="272" r="26"/><use class="ic" href="#i-shield-check" x="160" y="256" width="32" height="32"/><text class="chip" x="176" y="320">보안 규칙</text><text class="small" x="176" y="338">주문 주인만</text>
<rect class="box" x="282" y="244" width="102" height="56" rx="8"/><use class="ic" href="#i-file-text" x="300" y="252" width="18" height="18"/><text class="chip" x="333" y="288">지아의 주문</text>
<path class="line" d="M74,272 L146,272" marker-end="url(#fs5)"/><text class="chip" x="110" y="260">읽기 요청</text>
<path class="line" d="M206,272 L230,272 M252,272 L278,272"/><circle class="bad" cx="241" cy="272" r="11"/><text class="alert" x="241" y="277">✕</text><text class="alert" x="241" y="298">거절</text>
<path class="rule" d="M12,181 L388,181"/>
</svg>
<ol class="steps">
<li>서버는 Google이 돌봐서 점원 서버 없이도 써요</li>
<li>규칙은 Firebase 로그인 정보를 보고 허락해요</li>
<li>손님 앱의 요청마다 규칙을 거쳐요</li>
</ol>
<p class="more">서버용 라이브러리는 규칙을 거치지 않고 서버 권한으로 접근해요 · 규칙을 모두 열어 두면 누구나 장부를 덮어써요 · 참고: <a href="https://firebase.google.com/docs/firestore/security/get-started">보안 규칙 시작하기</a></p>
</section>

<section class="slide">
<h3>장부가 바뀌면 지켜보던 화면이 바로 알아요</h3>
<svg class="dg" viewBox="0 0 400 310" role="img" aria-label="손님 A, 장부지기, 손님 B 순서의 순서 그림이다. 1 손님 A가 지켜볼게요라고 알린다. 2 장부지기가 지금 글 전부를 손님 A에게 준다. 3 손님 B가 새 글을 적는다. 4 장부지기가 바뀐 글만 손님 A에게 보낸다">
<defs><marker id="fs6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="298" rx="12"/>
<circle class="me" cx="56" cy="40" r="22"/><use class="ic" href="#i-smartphone" x="42" y="26" width="28" height="28"/><text class="chip" x="56" y="80">손님 A</text>
<circle class="kafka" cx="200" cy="40" r="22"/><use class="ic" href="#i-user-round" x="186" y="26" width="28" height="28"/><text class="chip" x="200" y="80">장부지기</text>
<circle class="me" cx="344" cy="40" r="22"/><use class="ic" href="#i-smartphone" x="330" y="26" width="28" height="28"/><text class="chip" x="344" y="80">손님 B</text>
<path class="line dash" d="M56,92 L56,296"/><path class="line dash" d="M200,92 L200,296"/><path class="line dash" d="M344,92 L344,296"/>
<path class="line" d="M60,122 L196,122" marker-end="url(#fs6)"/><text class="chip" x="128" y="112">① 지켜볼게요</text>
<path class="line" d="M196,168 L60,168" marker-end="url(#fs6)"/><text class="chip" x="128" y="158">② 지금 글 전부</text>
<path class="line" d="M340,214 L204,214" marker-end="url(#fs6)"/><text class="chip" x="272" y="204">③ 새 글 적기</text>
<path class="line" d="M196,264 L60,264" marker-end="url(#fs6)"/><text class="chip" x="128" y="254">④ 바뀐 글만</text>
</svg>
<ol class="steps">
<li>앱이 지켜보기(리스너)를 걸면 바뀔 때 알려 줘요</li>
<li>처음엔 현재 내용 전부, 그다음은 바뀐 것만 와요</li>
<li>그만 볼 때는 앱이 지켜보기를 끊어요</li>
</ol>
<p class="more">참고: <a href="https://firebase.google.com/docs/firestore/query-data/listen">Firestore: 실시간 업데이트 가져오기</a></p>
</section>

<section class="slide">
<h3>인터넷이 끊겨도 앱은 기기 속 사본으로 움직여요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="앱 화면, 기기 속 사본, Firestore 순서의 순서 그림이다. 인터넷이 끊긴 동안 1 앱이 글을 적으면 기기 속 사본에 저장되고 2 화면에 바로 뜬다. 3 연결이 돌아온 뒤 기기 속 사본이 밀린 글을 Firestore로 보낸다">
<defs><marker id="fs7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<circle class="me" cx="52" cy="40" r="22"/><use class="ic" href="#i-smartphone" x="38" y="26" width="28" height="28"/><text class="chip" x="52" y="80">앱 화면</text>
<circle class="box" cx="204" cy="40" r="22"/><use class="ic" href="#i-hard-drive" x="190" y="26" width="28" height="28"/><text class="chip" x="204" y="80">기기 속 사본</text>
<circle class="kafka" cx="348" cy="40" r="22"/><use class="ic" href="#i-user-round" x="334" y="26" width="28" height="28"/><text class="chip" x="348" y="80">Firestore</text>
<path class="line dash" d="M52,92 L52,286"/><path class="line dash" d="M204,92 L204,286"/><path class="line dash" d="M348,92 L348,286"/>
<path class="line" d="M56,122 L200,122" marker-end="url(#fs7)"/><text class="chip" x="128" y="112">① 앱이 글을 적어요</text>
<path class="line" d="M200,166 L56,166" marker-end="url(#fs7)"/><text class="chip" x="128" y="156">② 화면에 바로 떠요</text>
<circle class="bad" cx="276" cy="140" r="16"/><use class="ic" href="#i-wifi-off" x="264" y="128" width="24" height="24"/><text class="alert" x="276" y="176">인터넷 끊김</text>
<path class="line" d="M208,238 L344,238" marker-end="url(#fs7)"/><text class="chip" x="276" y="228">③ 밀린 글을 보내요</text><text class="small" x="276" y="258">연결이 돌아온 뒤</text>
</svg>
<ol class="steps">
<li>앱이 받은 문서를 기기 속 사본에 둬요</li>
<li>끊긴 동안 쓴 글도 사본에 쌓았다 보내요</li>
<li>같은 문서를 고쳤으면 마지막 쓰기가 이겨요</li>
</ol>
<p class="more">Android·Apple 앱은 기본으로 켜져 있고 웹은 기본이 꺼져 있어요 · 사본 크기 기본 기준은 100MB예요 (2026-12-15 확인) · 참고: <a href="https://firebase.google.com/docs/firestore/manage-data/enable-offline">오프라인 데이터 사용</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">질문과 요금: 색인에 맞추고 문서 수로 내요</h2>

<section class="slide">
<h3>색인이 없는 질문은 오류로 돌아와요</h3>
<svg class="dg" viewBox="0 0 400 324" role="img" aria-label="위아래 비교. 위는 칸 하나로 묻기다. 동네가 송파인 주문 찾기 질문에 칸마다 자동으로 있는 색인이 바로 답한다. 아래는 칸을 합쳐 묻기다. 송파 주문을 시각순으로 묻는 질문에는 합친 색인이 없어서 답하지 못하고 오류가 나며 오류 글에 색인 만들기 링크가 있다. 질문은 설명용 예시다">
<defs><marker id="fs8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="142" rx="12"/>
<text class="label center" x="200" y="28">칸 하나로 묻기</text>
<rect class="box" x="14" y="44" width="112" height="64" rx="8"/><text class="chip" x="70" y="70">동네가 송파인</text><text class="chip" x="70" y="92">주문 찾기</text>
<path class="line" d="M130,76 L160,76" marker-end="url(#fs8)"/><text class="chip" x="145" y="66">묻기</text>
<rect class="new" x="164" y="44" width="88" height="64" rx="8"/><text class="chip" x="208" y="70">색인</text><text class="small" x="208" y="92">칸마다 자동</text>
<path class="line" d="M256,76 L286,76" marker-end="url(#fs8)"/><text class="chip" x="271" y="66">찾기</text>
<rect class="kafka" x="290" y="44" width="96" height="64" rx="8"/><text class="chip" x="338" y="81">바로 답해요</text>
<rect class="line" x="6" y="158" width="388" height="160" rx="12"/>
<text class="label center" x="200" y="180">칸을 합쳐 묻기</text>
<rect class="box" x="14" y="196" width="112" height="64" rx="8"/><text class="chip" x="70" y="222">송파 주문을</text><text class="chip" x="70" y="244">시각순으로</text>
<path class="line" d="M130,228 L160,228" marker-end="url(#fs8)"/><text class="chip" x="145" y="218">묻기</text>
<rect class="bad" x="164" y="196" width="88" height="64" rx="8"/><text class="chip" x="208" y="222">합친 색인</text><text class="small" x="208" y="244">없음</text>
<path class="line" d="M256,228 L262,228 M280,228 L286,228"/><circle class="bad" cx="271" cy="228" r="10"/><text class="alert" x="271" y="233">✕</text>
<rect class="box" x="290" y="196" width="96" height="64" rx="8"/><text class="alert" x="338" y="233">오류가 나요</text>
<text class="small" x="200" y="296">오류 글에 색인 만들기 링크가 있어요</text>
<path class="rule" d="M12,153 L388,153"/>
</svg>
<ol class="steps">
<li>칸마다 색인(인덱스)이 자동으로 생겨요</li>
<li>칸을 합친 질문은 합친 색인을 직접 만들어요</li>
<li>질문은 기본으로 컬렉션 한 곳만 읽어요</li>
</ol>
<p class="more">이 글은 Standard 에디션 기준이에요 · Enterprise 에디션은 색인 없이도 질문해요 · 참고: <a href="https://firebase.google.com/docs/firestore/query-data/index-overview">색인 개요</a> · <a href="https://firebase.google.com/docs/firestore/query-data/queries">질문 한도(OR 30개까지 등)</a> · <a href="https://docs.cloud.google.com/firestore/docs/editions">에디션 비교</a></p>
</section>

<section class="slide">
<h3>요금은 읽고 쓴 문서 수로 세어요</h3>
<svg class="dg" viewBox="0 0 400 372" role="img" aria-label="위아래 비교. 위는 손님 앱이 질문 한 번을 보내면 장부지기가 문서 20건을 주고 읽기 20번으로 센다. 아래는 장부지기가 새 글 1건을 지켜보는 화면 1, 2, 3에 각각 보내서 읽기 3번으로 센다. 숫자는 설명용 예시다">
<defs><marker id="fs9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="170" rx="12"/>
<text class="label center" x="200" y="28">질문 한 번에 문서 20건</text>
<circle class="me" cx="44" cy="100" r="22"/><use class="ic" href="#i-smartphone" x="30" y="86" width="28" height="28"/><text class="chip" x="44" y="146">손님 앱</text>
<circle class="kafka" cx="158" cy="100" r="24"/><use class="ic" href="#i-user-round" x="142" y="84" width="32" height="32"/><text class="chip" x="158" y="146">장부지기</text>
<path class="line" d="M68,100 L130,100" marker-end="url(#fs9)"/><text class="chip" x="99" y="90">질문 1번</text>
<path class="line" d="M184,100 L286,100" marker-end="url(#fs9)"/><text class="chip" x="236" y="90">문서 20건</text>
<rect class="new" x="292" y="62" width="94" height="76" rx="8"/><use class="ic" href="#i-coins" x="326" y="68" width="26" height="26"/><text class="chip" x="339" y="116">읽기 20번</text><text class="small" x="339" y="131">예시</text>
<rect class="line" x="6" y="186" width="388" height="180" rx="12"/>
<text class="label center" x="200" y="208">화면 3개가 지켜볼 때 새 글 1건</text>
<text class="chip" x="50" y="252">새 글 1건</text>
<circle class="kafka" cx="50" cy="286" r="24"/><use class="ic" href="#i-user-round" x="34" y="270" width="32" height="32"/><text class="chip" x="50" y="332">장부지기</text>
<path class="line" d="M74,278 L172,246" marker-end="url(#fs9)"/>
<path class="line" d="M76,286 L172,286" marker-end="url(#fs9)"/>
<path class="line" d="M74,294 L172,326" marker-end="url(#fs9)"/>
<circle class="me" cx="190" cy="244" r="16"/><use class="ic" href="#i-smartphone" x="180" y="234" width="20" height="20"/><text class="chip" x="240" y="249">화면 1</text>
<circle class="me" cx="190" cy="286" r="16"/><use class="ic" href="#i-smartphone" x="180" y="276" width="20" height="20"/><text class="chip" x="240" y="291">화면 2</text>
<circle class="me" cx="190" cy="328" r="16"/><use class="ic" href="#i-smartphone" x="180" y="318" width="20" height="20"/><text class="chip" x="240" y="333">화면 3</text>
<rect class="new" x="296" y="240" width="90" height="92" rx="8"/><use class="ic" href="#i-coins" x="328" y="248" width="26" height="26"/><text class="chip" x="341" y="298">읽기 3번</text><text class="small" x="341" y="318">예시</text>
<path class="rule" d="M12,181 L388,181"/>
</svg>
<ol class="steps">
<li>한 번에 20건을 받으면 읽기 20번이에요 (예시)</li>
<li>지켜보는 화면마다 바뀐 글 1건에 읽기 1번이에요</li>
<li>결과가 0건이어도 질문마다 읽기 1번은 내요</li>
</ol>
<p class="more">하루 무료 한도는 읽기 5만·쓰기 2만·삭제 2만이고 저장 1GiB, 나가는 데이터 월 10GiB예요(프로젝트당 무료 데이터베이스 1개) · count() 같은 집계는 색인 항목 1,000개마다 읽기 1번이에요 · Enterprise 에디션은 문서 수가 아니라 읽고 쓴 바이트로 세요 · 단가는 Google Cloud 가격표를 봐요 (2026-12-15 확인) · 참고: <a href="https://firebase.google.com/docs/firestore/pricing">Firestore 요금</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>세 장부는 닿는 길과 찾는 법이 달라요</h3>
<svg class="dg" viewBox="0 0 400 404" role="img" aria-label="MongoDB, DynamoDB, Firestore 세 장부를 네 가지로 비교한다. 누가 닿는지는 MongoDB와 DynamoDB는 점원 서버, Firestore는 규칙을 거친 손님 앱이다. 찾는 법은 MongoDB는 아무 칸이나 묻되 색인이 없으면 다 읽고, DynamoDB는 키로 바로 찾고 모르면 Scan, Firestore는 색인 있는 질문만 답하고 없으면 오류다. 서버와 요금은 MongoDB는 직접 설치하면 내가 돌보고, DynamoDB는 AWS가 돌보며 요청만큼 내고, Firestore는 Google이 돌보며 문서 수만큼 낸다. 한 건 크기는 MongoDB 문서 16MiB, DynamoDB 항목 400KB, Firestore 문서 1MiB다">
<rect class="line" x="6" y="6" width="388" height="392" rx="12"/>
<text class="label center" x="72" y="28">MongoDB</text><text class="label center" x="200" y="28">DynamoDB</text><text class="label center" x="328" y="28">Firestore</text>
<text class="label" x="14" y="50">누가 장부에 닿아요</text>
<rect class="box" x="12" y="58" width="120" height="56" rx="8"/><text class="chip" x="72" y="82">점원 서버가</text><text class="small" x="72" y="102">물어요</text>
<rect class="box" x="140" y="58" width="120" height="56" rx="8"/><text class="chip" x="200" y="82">점원 서버가</text><text class="small" x="200" y="102">물어요</text>
<rect class="kafka" x="268" y="58" width="120" height="56" rx="8"/><text class="chip" x="328" y="82">손님 앱이</text><text class="small" x="328" y="102">규칙 거쳐 직접</text>
<text class="label" x="14" y="142">어떻게 찾아요</text>
<rect class="box" x="12" y="150" width="120" height="56" rx="8"/><text class="chip" x="72" y="174">아무 칸이나</text><text class="small" x="72" y="194">없으면 다 읽어요</text>
<rect class="box" x="140" y="150" width="120" height="56" rx="8"/><text class="chip" x="200" y="174">키로 바로 찾기</text><text class="small" x="200" y="194">모르면 Scan</text>
<rect class="kafka" x="268" y="150" width="120" height="56" rx="8"/><text class="chip" x="328" y="174">색인 있는 질문</text><text class="small" x="328" y="194">없으면 오류</text>
<text class="label" x="14" y="234">서버와 요금</text>
<rect class="box" x="12" y="242" width="120" height="56" rx="8"/><text class="chip" x="72" y="266">직접 설치하면</text><text class="small" x="72" y="286">내가 돌봐요</text>
<rect class="box" x="140" y="242" width="120" height="56" rx="8"/><text class="chip" x="200" y="266">AWS가 돌봐요</text><text class="small" x="200" y="286">요청만큼 내요</text>
<rect class="kafka" x="268" y="242" width="120" height="56" rx="8"/><text class="chip" x="328" y="266">Google이 돌봐요</text><text class="small" x="328" y="286">문서 수만큼 내요</text>
<text class="label" x="14" y="326">한 건 크기</text>
<rect class="box" x="12" y="334" width="120" height="56" rx="8"/><text class="chip" x="72" y="358">문서 16MiB</text><text class="small" x="72" y="378">한 건 최대</text>
<rect class="box" x="140" y="334" width="120" height="56" rx="8"/><text class="chip" x="200" y="358">항목 400KB</text><text class="small" x="200" y="378">한 건 최대</text>
<rect class="kafka" x="268" y="334" width="120" height="56" rx="8"/><text class="chip" x="328" y="358">문서 1MiB</text><text class="small" x="328" y="378">Standard 기준</text>
</svg>
<ol class="steps">
<li>Firestore는 손님 앱이 규칙을 거쳐 직접 닿아요</li>
<li>Firestore는 색인에 맞춰 질문을 짜요</li>
<li>한 건 크기 한도는 MongoDB가 가장 커요</li>
</ol>
<p class="more">MongoDB는 <a href="{{ '/2026/12/14/mongodb/' | relative_url }}">7편</a> · DynamoDB는 <a href="{{ '/2026/12/14/dynamodb/' | relative_url }}">13편</a>에서 봐요 · 참고: <a href="https://firebase.google.com/docs/firestore/quotas">Firestore 한도</a></p>
</section>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="Firestore를 쓸 때는 화면이 바로 바뀌는 앱, 서버 없이 앱을 만들 때, 인터넷이 끊겨도 쓰는 폰 앱이다. 안 쓸 때는 여러 표를 이어 묻는 일은 PostgreSQL, 글자로 검색하는 일은 Elasticsearch, 큰 목록을 자주 읽는 일은 읽은 문서마다 요금이 붙어 비싸다">
<rect class="line" x="6" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="101" y="36">써요</text>
<rect class="line" x="204" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="299" y="36">안 써요</text>
<rect class="kafka" x="18" y="56" width="166" height="50" rx="8"/><text class="chip" x="101" y="86">바로 바뀌는 화면</text>
<rect class="box" x="216" y="56" width="166" height="50" rx="8"/><text class="chip" x="299" y="72">표 이어 묻기</text><text class="small" x="299" y="93">PostgreSQL</text>
<rect class="kafka" x="18" y="118" width="166" height="50" rx="8"/><text class="chip" x="101" y="148">서버 없이 앱 만들기</text>
<rect class="box" x="216" y="118" width="166" height="50" rx="8"/><text class="chip" x="299" y="134">글자로 검색</text><text class="small" x="299" y="155">Elasticsearch</text>
<rect class="kafka" x="18" y="180" width="166" height="50" rx="8"/><text class="chip" x="101" y="210">끊겨도 쓰는 폰 앱</text>
<rect class="box" x="216" y="180" width="166" height="50" rx="8"/><text class="chip" x="299" y="196">큰 목록 자주 읽기</text><text class="small" x="299" y="217">읽기마다 요금</text>
<path class="rule" d="M200,12 L200,238"/>
</svg>
<ol class="steps">
<li>손님 앱이 바로 보고 서버를 안 돌볼 때 써요</li>
<li>표를 이어 묻거나 글자로 찾으면 다른 장부예요</li>
</ol>
<p class="more">표 장부는 <a href="{{ '/2026/12/13/postgresql/' | relative_url }}">2편 PostgreSQL</a> · 글자 검색은 <a href="{{ '/2026/12/14/elasticsearch/' | relative_url }}">9편 Elasticsearch</a> · Enterprise 에디션은 글자 검색과 MongoDB 호환 API가 있어요 (2026-12-15 확인) · 참고: <a href="https://firebase.google.com/docs/firestore/solutions/search">글자 검색</a> · <a href="https://docs.cloud.google.com/firestore/docs/editions">에디션 비교</a></p>
</section>

<section class="slide">
<h3>Firestore를 쓸 땐 세 가지를 챙겨요</h3>
<svg class="dg" viewBox="0 0 400 196" role="img" aria-label="챙길 점 세 가지. 보안 규칙을 열어 두면 누구나 장부에 쓸 수 있다. 읽기 횟수는 큰 목록을 지켜보면 비싸진다. 색인은 칸을 합친 질문이면 직접 만들어야 한다">
<rect class="line" x="6" y="6" width="124" height="184" rx="12"/>
<rect class="line" x="138" y="6" width="124" height="184" rx="12"/>
<rect class="line" x="270" y="6" width="124" height="184" rx="12"/>
<circle class="bad" cx="68" cy="62" r="32"/><use class="ic" href="#i-lock-keyhole" x="48" y="42" width="40" height="40"/>
<text class="big" x="68" y="126">보안 규칙</text><text class="chip" x="68" y="158">열어 두면 누구나</text>
<circle class="box" cx="200" cy="62" r="32"/><use class="ic" href="#i-coins" x="180" y="42" width="40" height="40"/>
<text class="big" x="200" y="126">읽기 횟수</text><text class="chip" x="200" y="158">큰 목록은 비싸요</text>
<circle class="box" cx="332" cy="62" r="32"/><use class="ic" href="#i-search" x="312" y="42" width="40" height="40"/>
<text class="big" x="332" y="126">색인</text><text class="chip" x="332" y="158">합친 질문은 직접</text>
<path class="rule" d="M134,12 L134,184"/><path class="rule" d="M266,12 L266,184"/>
</svg>
<ol class="steps">
<li>규칙에 안 맞는 질문은 통째로 실패해요</li>
<li>큰 목록을 지켜보면 화면마다 읽기가 쌓여요</li>
<li>합친 질문은 색인을 만들어야 답해요</li>
</ol>
<p class="more">규칙은 필터가 아니라서 질문에 규칙의 조건을 넣어야 해요 · 연속된 문서 ID에 쓰기가 몰리면 느려져 자동 ID가 안전해요 · 참고: <a href="https://firebase.google.com/docs/firestore/security/rules-query">규칙과 쿼리</a> · <a href="https://firebase.google.com/docs/firestore/best-practices">모범 사례</a></p>
</section>
</div>

</div>
