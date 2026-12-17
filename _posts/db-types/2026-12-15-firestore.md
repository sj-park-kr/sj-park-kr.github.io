---
layout: post
title: "Firestore(파이어스토어)란? 가게 장부로 이해하는 Firebase 문서 DB"
description: "Firestore(파이어스토어)란 무엇이고 언제 쓸까요? 파이어베이스(Firebase)와의 관계, 보안 규칙, 실시간 리스너, 읽기·쓰기 요금, MongoDB·DynamoDB 차이를 그림으로 이해해요."
date: 2026-12-15 21:00:00 +0900
series: db-types
episode: 18
summary: "Firestore(파이어스토어)는 Google이 서버를 돌봐 주는 문서 장부예요. 손님 앱이 자기 주문을 지켜보면 상태가 바뀔 때마다 새 내용을 받아요. 앱이 읽은 문서 수도 요금에 들어가요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-server" viewBox="0 0 24 24"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-smartphone" viewBox="0 0 24 24"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></symbol>
<symbol id="i-monitor" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/></symbol>
<symbol id="i-hard-drive" viewBox="0 0 24 24"><path d="M10 16h.01"/><path d="M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><path d="M21.946 12.013H2.054"/><path d="M6 16h.01"/></symbol>
<symbol id="i-wifi-off" viewBox="0 0 24 24"><path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/></symbol>
<symbol id="i-shield-check" viewBox="0 0 24 24"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></symbol>
<symbol id="i-file-text" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
<symbol id="i-coins" viewBox="0 0 24 24"><path d="M13.744 17.736a6 6 0 1 1-7.48-7.48"/><path d="M15 6h1v4"/><path d="m6.134 14.768.866-.5 2 3.464"/><circle cx="16" cy="8" r="6"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></symbol>
<symbol id="i-lock-keyhole" viewBox="0 0 24 24"><circle cx="12" cy="16" r="1"/><rect x="3" y="10" width="18" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/></symbol>
<symbol id="i-log-in" viewBox="0 0 24 24"><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/></symbol>
<symbol id="i-database" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/></symbol>
<symbol id="i-key-round" viewBox="0 0 24 24"><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 서버를 세우고 계속 물어야 해요</h2>

<section class="slide">
<h3>주문 상태를 보려면 앱이 계속 물어야 해요</h3>
<svg class="dg" viewBox="0 0 400 318" role="img" aria-label="손님 앱이 점원인 서버 앱에게 내 주문 상태가 바뀌었는지 세 번 묻는다. 처음 두 번은 그대로예요라는 답을 받고 세 번째에야 바뀌었어요라는 답을 받는다. 바뀐 것이 없어도 요청은 매번 간다">
<defs><marker id="fs1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="306" rx="12"/>
<circle class="me" cx="56" cy="44" r="24"/><use class="ic" href="#i-smartphone" x="40" y="28" width="32" height="32"/><text class="chip" x="56" y="88">손님 앱</text>
<circle class="box" cx="344" cy="44" r="24"/><use class="ic" href="#i-server" x="328" y="28" width="32" height="32"/><text class="chip" x="344" y="88">점원</text><text class="small" x="344" y="104">서버 앱</text>
<path class="line dash" d="M56,100 L56,304"/><path class="line dash" d="M344,116 L344,304"/>
<path class="line" d="M60,140 L340,140" marker-end="url(#fs1)"/><text class="chip" x="200" y="129">① 내 주문 상태가 바뀌었어?</text>
<path class="line" d="M340,174 L60,174" marker-end="url(#fs1)"/><text class="chip" x="200" y="163">그대로예요</text>
<path class="line" d="M60,204 L340,204" marker-end="url(#fs1)"/><text class="chip" x="200" y="193">② 바뀌었어? (한 번 더)</text>
<path class="line" d="M340,238 L60,238" marker-end="url(#fs1)"/><text class="chip" x="200" y="227">그대로예요</text>
<path class="line" d="M60,268 L340,268" marker-end="url(#fs1)"/><text class="chip" x="200" y="257">③ 바뀌었어? (또 한 번)</text>
<path class="line" d="M340,302 L60,302" marker-end="url(#fs1)"/><text class="chip" x="200" y="291">바뀌었어요 (이제야 알아요)</text>
</svg>
<ol class="steps">
<li>손님 앱이 몇 초마다 점원에게 주문 상태를 물어요</li>
<li>바뀐 게 없어도 물을 때마다 요청이 가요</li>
<li>점원은 손님 앱 뒤에서 일하는 서버 앱이에요</li>
</ol>
</section>

<section class="slide">
<h3>손님 앱과 장부 사이에 서버를 따로 둬요</h3>
<svg class="dg" viewBox="0 0 400 268" role="img" aria-label="손님 앱이 점원인 서버 앱에 요청하고 점원이 장부지기 DBMS에게 전달하면 장부지기가 장부에 적는다. 장부 열쇠는 점원이 가진다. 점원과 장부지기와 장부는 우리 팀이 돌보는 서버에 있다. 점원 서버 앱에는 로그인 확인, 권한 검사, 장부에 전달하는 일을 우리 팀이 짜 넣는다">
<defs><marker id="fs2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="256" rx="12"/>
<rect class="line dash" x="120" y="16" width="270" height="164" rx="10"/>
<text class="chip" x="255" y="34">우리 팀이 돌보는 서버</text>
<circle class="me" cx="40" cy="76" r="24"/><use class="ic" href="#i-smartphone" x="24" y="60" width="32" height="32"/><text class="chip" x="40" y="120">손님 앱</text>
<circle class="box" cx="160" cy="76" r="24"/><use class="ic" href="#i-server" x="144" y="60" width="32" height="32"/><text class="chip" x="160" y="120">점원</text><text class="small" x="160" y="136">서버 앱</text>
<circle class="box" cx="160" cy="158" r="13"/><use class="ic" href="#i-key-round" x="150" y="148" width="20" height="20"/><text class="chip" x="196" y="163">열쇠</text>
<circle class="kafka" cx="264" cy="76" r="24"/><use class="ic" href="#i-user-round" x="248" y="60" width="32" height="32"/><text class="chip" x="264" y="120">장부지기</text><text class="small" x="264" y="136">DBMS</text>
<circle class="new" cx="352" cy="76" r="22"/><use class="ic" href="#i-book-open" x="336" y="60" width="32" height="32"/><text class="chip" x="352" y="120">장부</text>
<path class="line" d="M68,76 L134,76" marker-end="url(#fs2)"/><text class="chip" x="101" y="64">요청</text>
<path class="line" d="M188,76 L238,76" marker-end="url(#fs2)"/><text class="chip" x="213" y="64">전달</text>
<path class="line" d="M292,76 L328,76" marker-end="url(#fs2)"/><text class="chip" x="310" y="64">적기</text>
<text class="chip" x="200" y="204">점원 서버 앱에 우리 팀이 짜 넣는 일</text>
<rect class="bad" x="24" y="216" width="104" height="38" rx="8"/><text class="chip" x="76" y="240">로그인 확인</text>
<rect class="bad" x="148" y="216" width="104" height="38" rx="8"/><text class="chip" x="200" y="240">권한 검사</text>
<rect class="bad" x="272" y="216" width="104" height="38" rx="8"/><text class="chip" x="324" y="240">장부에 전달</text>
</svg>
<ol class="steps">
<li>손님 앱에 DB 접속 정보를 넣으면 사용자가 볼 수 있어요</li>
<li>그래서 우리 팀이 서버 앱을 만들어 장부에 대신 접속해요</li>
<li>장부를 읽고 쓰는 프로그램(DBMS)이 장부지기예요</li>
</ol>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>Firebase는 2014년 10월에 Google에 합류했어요. Cloud Firestore는 2019년 1월 31일에 정식 출시됐어요.</p>
<p>Google은 Firestore를 서버를 직접 돌보지 않아도 되는 문서 DB로 소개했어요. 먼저 있던 Google의 장부 서비스(Cloud Datastore)를 이은 새 세대예요.</p>
<p>참고(2026-12-15 확인): <a href="https://firebase.googleblog.com/2014/10/firebase-is-joining-google.html">Firebase is Joining Google!</a> · <a href="https://developers.googleblog.com/en/nosql-for-the-serverless-age-announcing-cloud-firestore-general-availability-and-updates/">Cloud Firestore 정식 출시 발표</a> · <a href="https://firebase.google.com/docs/firestore">Firestore 소개</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">장부: Google이 돌보는 문서 장부예요</h2>

<section class="slide">
<h3>Firestore는 Firebase 속 문서 장부예요</h3>
<svg class="dg" viewBox="0 0 400 222" role="img" aria-label="앱을 만드는 도구 모음 Firebase 안에 세 가지가 있다. 로그인 도구 Authentication, Google이 서버를 돌봐 주는 문서 장부의 장부지기 Firestore, 옛 방식의 다른 장부 Realtime Database다">
<rect class="line" x="6" y="6" width="388" height="210" rx="12"/>
<rect class="line dash" x="14" y="16" width="372" height="192" rx="10"/>
<text class="chip" x="200" y="38">Firebase (앱 만드는 도구 모음)</text>
<circle class="box" cx="80" cy="104" r="26"/><use class="ic" href="#i-log-in" x="64" y="88" width="32" height="32"/><text class="chip" x="80" y="156">로그인 도구</text><text class="small" x="80" y="174">Authentication</text>
<text class="chip" x="200" y="68">Google이 서버를 돌봐요</text>
<circle class="kafka" cx="200" cy="104" r="26"/><use class="ic" href="#i-user-round" x="184" y="88" width="32" height="32"/><text class="chip" x="200" y="156">장부지기</text>
<image href="{{ '/assets/images/db/firestore.png' | relative_url }}" x="150" y="162" width="24" height="24" preserveAspectRatio="xMidYMid meet"/><text class="small" x="214" y="179">Firestore</text>
<circle class="box" cx="320" cy="104" r="26"/><use class="ic" href="#i-database" x="304" y="88" width="32" height="32"/><text class="chip" x="320" y="156">옛 방식 장부</text><text class="small" x="320" y="174">Realtime</text><text class="small" x="320" y="190">Database</text>
</svg>
<ol class="steps">
<li>Firebase 도구 모음 중 하나가 Firestore예요</li>
<li>Realtime Database는 먼저 나온 다른 DB예요</li>
<li>이 글은 에디션(요금·기능 등급) 중 Standard 기준이에요</li>
</ol>
<p class="more">Google Cloud 콘솔에서도 같은 Firestore를 써요 · 에디션은 Standard와 Enterprise(MongoDB 호환 API·글자 검색 등)가 있어요 · 참고(2026-12-15 확인): <a href="https://firebase.google.com/docs/database/rtdb-vs-firestore">Realtime Database와 Firestore 비교</a> · <a href="https://docs.cloud.google.com/firestore/docs/editions">에디션 비교</a></p>
</section>

<section class="slide">
<h3>컬렉션에 주문을 문서 한 장씩 담아요</h3>
<svg class="dg" viewBox="0 0 400 402" role="img" aria-label="들여쓰기로 계층을 보여 준다. 주문 컬렉션 안에 7번 주문 문서와 8번 주문 문서가 있다. 7번 문서에는 주인 민지, 포장 선물 칸이 있고 배송 칸 안에 동네 송파 칸이 있다. 7번 문서 안에는 상품 줄이라는 하위 컬렉션이 있고 우산 문서와 장갑 문서가 들어 있다. 8번 문서에는 주인 지아와 메모 문 앞 칸이 있어 7번과 칸이 다르다. 값은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="390" rx="12"/>
<rect class="line dash" x="14" y="14" width="372" height="374" rx="10"/>
<text class="chip" x="200" y="34">주문 컬렉션 (문서를 담는 묶음)</text>
<rect class="new" x="26" y="46" width="348" height="216" rx="8"/>
<use class="ic" href="#i-file-text" x="38" y="55" width="18" height="18"/><text class="chip" x="62" y="69" style="text-anchor:start">7번 주문 문서</text>
<text class="chip" x="62" y="96" style="text-anchor:start">주인: 민지</text><text class="small" x="170" y="96" style="text-anchor:start">← 칸(필드) 이름: 값</text>
<text class="chip" x="62" y="118" style="text-anchor:start">포장: 선물</text>
<text class="chip" x="62" y="140" style="text-anchor:start">배송: { 동네: 송파 }</text><text class="small" x="230" y="140" style="text-anchor:start">← 칸 묶음</text>
<rect class="line dash" x="50" y="156" width="312" height="96" rx="8"/>
<text class="chip" x="62" y="176" style="text-anchor:start">상품 줄 (하위 컬렉션)</text>
<rect class="box" x="74" y="186" width="140" height="26" rx="6"/><text class="chip" x="144" y="204">우산 문서</text>
<rect class="box" x="74" y="218" width="140" height="26" rx="6"/><text class="chip" x="144" y="236">장갑 문서</text>
<rect class="box" x="26" y="274" width="348" height="68" rx="8"/>
<use class="ic" href="#i-file-text" x="38" y="283" width="18" height="18"/><text class="chip" x="62" y="297" style="text-anchor:start">8번 주문 문서</text>
<text class="small" x="62" y="318" style="text-anchor:start">주인: 지아</text><text class="small" x="62" y="334" style="text-anchor:start">메모: 문 앞</text><text class="small" x="170" y="326" style="text-anchor:start">← 7번과 칸이 달라도 돼요</text>
<text class="chip" x="200" y="370">⋮</text>
</svg>
<ol class="steps">
<li>한 문서에 칸(필드) 이름과 값을 적어요</li>
<li>문서마다 칸이 달라도 돼요</li>
<li>문서 안에 하위 컬렉션을 두면 계층이 돼요</li>
</ol>
<p class="more">주문 문서만 지워도 하위 컬렉션의 문서들은 그대로 남아요 · 문서 하나는 1MiB까지(Standard) · 참고: <a href="https://firebase.google.com/docs/firestore/data-model">데이터 모델</a> · <a href="https://firebase.google.com/docs/firestore/quotas">한도</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">손님 앱: 내 주문을 읽고 상태가 바뀌면 알려 줘요</h2>

<section class="slide">
<h3>보안 규칙으로 자기 주문만 읽게 할 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 468" role="img" aria-label="세 장면 비교. 위는 로그인한 민지의 손님 앱이 자기 주문을 읽겠다고 요청하면 장부지기가 보안 규칙을 실행해 문서의 주인 칸이 로그인한 민지인지 확인하고 통과시켜 민지의 주문을 읽는다. 가운데는 같은 요청이 지아의 주문이면 주인 칸이 지아라 규칙이 거절한다. 아래는 민지의 주문과 지아의 주문을 한꺼번에 물으면 지아의 주문이 섞여 있어 규칙이 질문 전체를 거절한다. 이름은 설명용 예시다">
<defs><marker id="fs5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="148" rx="12"/>
<text class="label center" x="200" y="30">내 주문을 읽으려 하면</text>
<circle class="me" cx="40" cy="86" r="22"/><use class="ic" href="#i-smartphone" x="26" y="72" width="28" height="28"/><text class="chip" x="40" y="128">민지 앱</text><text class="small" x="40" y="144">로그인함</text>
<circle class="box" cx="136" cy="86" r="22"/><use class="ic" href="#i-shield-check" x="122" y="72" width="28" height="28"/><text class="chip" x="136" y="128">보안 규칙</text><text class="small" x="136" y="144">장부지기가 실행</text>
<circle class="kafka" cx="236" cy="86" r="22"/><use class="ic" href="#i-user-round" x="222" y="72" width="28" height="28"/><text class="chip" x="236" y="128">장부지기</text>
<path class="line" d="M64,86 L110,86" marker-end="url(#fs5)"/><text class="chip" x="87" y="74">요청</text>
<path class="line" d="M160,86 L210,86" marker-end="url(#fs5)"/><text class="chip" x="185" y="74">통과</text>
<path class="line" d="M260,86 L294,86" marker-end="url(#fs5)"/><text class="chip" x="277" y="74">읽기</text>
<rect class="new" x="298" y="54" width="92" height="64" rx="8"/><text class="chip" x="344" y="82">민지의 주문</text><text class="small" x="344" y="102">주인: 민지</text>
<rect class="line" x="6" y="160" width="388" height="148" rx="12"/>
<text class="label center" x="200" y="184">남의 주문을 읽으려 하면</text>
<circle class="me" cx="40" cy="240" r="22"/><use class="ic" href="#i-smartphone" x="26" y="226" width="28" height="28"/><text class="chip" x="40" y="282">민지 앱</text><text class="small" x="40" y="298">로그인함</text>
<circle class="box" cx="136" cy="240" r="22"/><use class="ic" href="#i-shield-check" x="122" y="226" width="28" height="28"/><text class="chip" x="136" y="282">보안 규칙</text><text class="small" x="136" y="298">장부지기가 실행</text>
<circle class="kafka" cx="236" cy="240" r="22"/><use class="ic" href="#i-user-round" x="222" y="226" width="28" height="28"/><text class="chip" x="236" y="282">장부지기</text>
<path class="line" d="M64,240 L110,240" marker-end="url(#fs5)"/><text class="chip" x="87" y="228">요청</text>
<path class="line" d="M160,240 L172,240 M198,240 L210,240"/><circle class="bad" cx="185" cy="240" r="11"/><text class="alert" x="185" y="245">✕</text><text class="alert" x="185" y="268">거절</text>
<rect class="box" x="298" y="208" width="92" height="64" rx="8"/><text class="chip" x="344" y="236">지아의 주문</text><text class="small" x="344" y="256">주인: 지아</text>
<rect class="line" x="6" y="314" width="388" height="148" rx="12"/>
<text class="label center" x="200" y="338">내 주문과 남의 주문을 한꺼번에 물으면</text>
<circle class="me" cx="40" cy="394" r="22"/><use class="ic" href="#i-smartphone" x="26" y="380" width="28" height="28"/><text class="chip" x="40" y="436">민지 앱</text><text class="small" x="40" y="452">로그인함</text>
<circle class="box" cx="136" cy="394" r="22"/><use class="ic" href="#i-shield-check" x="122" y="380" width="28" height="28"/><text class="chip" x="136" y="436">보안 규칙</text><text class="small" x="136" y="452">장부지기가 실행</text>
<circle class="kafka" cx="236" cy="394" r="22"/><use class="ic" href="#i-user-round" x="222" y="380" width="28" height="28"/><text class="chip" x="236" y="436">장부지기</text>
<path class="line" d="M64,394 L110,394" marker-end="url(#fs5)"/><text class="chip" x="87" y="382">요청</text>
<path class="line" d="M160,394 L172,394 M198,394 L210,394"/><circle class="bad" cx="185" cy="394" r="11"/><text class="alert" x="185" y="399">✕</text><text class="alert" x="185" y="422">전부 거절</text>
<rect class="new" x="298" y="350" width="92" height="40" rx="8"/><text class="chip" x="344" y="375">민지의 주문</text>
<rect class="box" x="298" y="398" width="92" height="40" rx="8"/><text class="chip" x="344" y="423">지아의 주문</text>
<path class="rule" d="M12,157 L388,157"/><path class="rule" d="M12,311 L388,311"/>
</svg>
<ol class="steps">
<li>손님은 자기 계정으로 로그인해요</li>
<li>우리 팀은 자기 주문만 읽도록 보안 규칙을 정해요</li>
<li>요청마다 로그인한 손님과 주문 주인이 같은지 확인해요</li>
</ol>
<p class="more">로그인은 Firebase Authentication이 맡아요 · 규칙은 필터가 아니라서 "내 주문만 달라"고 물어야 허락돼요 · 서버용 라이브러리는 규칙을 거치지 않고 서버 권한으로 접근해요 · 참고: <a href="https://firebase.google.com/docs/firestore/security/get-started">보안 규칙 시작하기</a> · <a href="https://firebase.google.com/docs/firestore/security/rules-query">규칙과 쿼리</a></p>
</section>

<section class="slide">
<h3>장부를 지켜보는 앱은 바뀐 문서를 바로 받아요</h3>
<svg class="dg" viewBox="0 0 400 384" role="img" aria-label="손님 A 앱, 장부지기, 손님 B 앱 순서의 순서 그림이다. 1 손님 A 앱이 지켜보겠다고 한다. 2 장부지기가 지금 주문 전부를 준다. 그 뒤로 손님 A 앱은 더 묻지 않는다. 3 손님 B 앱이 주문 3번 상태를 접수에서 완료로 고친다. 4 장부지기가 바뀐 주문 3번만 손님 A 앱에게 먼저 알린다">
<defs><marker id="fs6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="372" rx="12"/>
<circle class="me" cx="52" cy="40" r="22"/><use class="ic" href="#i-smartphone" x="38" y="26" width="28" height="28"/><text class="chip" x="52" y="80">손님 A 앱</text>
<circle class="kafka" cx="200" cy="40" r="22"/><use class="ic" href="#i-user-round" x="186" y="26" width="28" height="28"/><text class="chip" x="200" y="80">장부지기</text>
<circle class="me" cx="348" cy="40" r="22"/><use class="ic" href="#i-smartphone" x="334" y="26" width="28" height="28"/><text class="chip" x="348" y="80">손님 B 앱</text>
<path class="line dash" d="M52,92 L52,370"/><path class="line dash" d="M200,92 L200,370"/><path class="line dash" d="M348,92 L348,370"/>
<path class="line" d="M56,140 L196,140" marker-end="url(#fs6)"/><text class="chip" x="126" y="116">① 손님 A 앱이</text><text class="chip" x="126" y="129">지켜보겠다고 해요</text>
<path class="line" d="M196,212 L56,212" marker-end="url(#fs6)"/><text class="chip" x="126" y="188">② 장부지기가</text><text class="chip" x="126" y="201">지금 주문 전부를 줘요</text>
<text class="small" x="126" y="246">이제 묻지 않아요</text>
<path class="line" d="M344,290 L204,290" marker-end="url(#fs6)"/><text class="chip" x="274" y="266">③ 손님 B 앱이</text><text class="chip" x="274" y="279">주문 3을 고쳐요</text><text class="small" x="274" y="306">3번: 접수→완료</text>
<path class="line" d="M196,352 L56,352" marker-end="url(#fs6)"/><text class="chip" x="126" y="328">④ 장부지기가 먼저</text><text class="chip" x="126" y="341">바뀐 문서만 알려요</text><text class="small" x="126" y="368">3번: 접수→완료</text>
</svg>
<ol class="steps">
<li>리스너를 등록한 앱은 처음엔 주문 목록 전체를 받아요</li>
<li>문서가 바뀌면 장부지기가 먼저 알려 줘요</li>
<li>그래서 앱은 계속 물을 필요가 없어요</li>
</ol>
<p class="more">지켜보기는 앱이 끊을 때까지 이어져요 · 참고: <a href="https://firebase.google.com/docs/firestore/query-data/listen">Firestore: 실시간 업데이트 가져오기</a></p>
</section>

<section class="slide">
<h3>인터넷이 끊겨도 앱은 기기에 저장한 문서를 보여 줘요</h3>
<svg class="dg" viewBox="0 0 400 418" role="img" aria-label="위아래 비교. 위는 인터넷이 끊긴 동안이다. 손님 앱 안에 화면과 사본이 있다. 1 앱이 문서를 사본에 적고 2 앱이 사본을 읽어 화면에 보여 준다. 손님 앱의 사본과 장부지기 Firestore 사이는 인터넷이 끊겨 연결되지 않는다. 아래는 인터넷이 돌아온 뒤다. 3 앱이 사본에 쌓인 문서를 자동으로 장부지기에게 보낸다">
<defs><marker id="fs7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="230" rx="12"/>
<text class="label center" x="200" y="28">인터넷이 끊긴 동안</text>
<rect class="line dash" x="12" y="38" width="232" height="188" rx="10"/>
<text class="chip" x="22" y="56" style="text-anchor:start">손님 앱 (기기 안)</text>
<circle class="me" cx="52" cy="124" r="22"/><use class="ic" href="#i-monitor" x="38" y="110" width="28" height="28"/><text class="chip" x="52" y="190">화면</text>
<circle class="box" cx="190" cy="124" r="22"/><use class="ic" href="#i-hard-drive" x="176" y="110" width="28" height="28"/><text class="chip" x="190" y="190">사본</text>
<circle class="kafka" cx="356" cy="124" r="22"/><use class="ic" href="#i-user-round" x="342" y="110" width="28" height="28"/><text class="chip" x="356" y="190">장부지기</text><text class="small" x="356" y="206">Firestore</text>
<path class="line" d="M78,112 L164,112" marker-end="url(#fs7)"/><text class="chip" x="121" y="82">① 앱이 문서를</text><text class="chip" x="121" y="95">사본에 적어요</text>
<path class="line" d="M164,136 L78,136" marker-end="url(#fs7)"/><text class="chip" x="121" y="158">② 앱이 사본을 읽어</text><text class="chip" x="121" y="171">화면에 보여요</text>
<path class="line" d="M216,124 L280,124 M312,124 L332,124"/><circle class="bad" cx="296" cy="124" r="15"/><use class="ic" href="#i-wifi-off" x="284" y="112" width="24" height="24"/><text class="alert" x="296" y="158">인터넷 끊김</text>
<rect class="line" x="6" y="246" width="388" height="166" rx="12"/>
<text class="label center" x="200" y="268">인터넷이 돌아온 뒤</text>
<rect class="line dash" x="12" y="278" width="232" height="124" rx="10"/>
<text class="chip" x="22" y="296" style="text-anchor:start">손님 앱 (기기 안)</text>
<circle class="me" cx="52" cy="354" r="22"/><use class="ic" href="#i-monitor" x="38" y="340" width="28" height="28"/><text class="chip" x="52" y="392">화면</text>
<circle class="box" cx="190" cy="354" r="22"/><use class="ic" href="#i-hard-drive" x="176" y="340" width="28" height="28"/><text class="chip" x="190" y="392">사본</text>
<circle class="kafka" cx="356" cy="354" r="22"/><use class="ic" href="#i-user-round" x="342" y="340" width="28" height="28"/><text class="chip" x="356" y="392">장부지기</text>
<path class="line" d="M216,354 L330,354" marker-end="url(#fs7)"/><text class="chip" x="300" y="306">③ 앱이 사본에</text><text class="chip" x="300" y="319">쌓인 문서를</text><text class="chip" x="300" y="332">자동으로 보내요</text>
<path class="rule" d="M12,241 L388,241"/>
</svg>
<ol class="steps">
<li>끊긴 동안 쓴 문서는 앱 안의 사본에 쌓여요</li>
<li>다시 연결되면 앱이 바뀐 내용을 Firestore에 보내요</li>
<li>Android·Apple은 기본 켜짐, 웹은 개발자가 켜요</li>
</ol>
<p class="more">사본 크기는 기본 100MB 기준이에요 · 같은 문서를 두 곳에서 고치면 마지막에 기록한 값이 남아요 (2026-12-15 확인) · 참고: <a href="https://firebase.google.com/docs/firestore/manage-data/enable-offline">오프라인 데이터 사용</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">대가: 색인에 맞추고 읽은 만큼 내요</h2>

<section class="slide">
<h3>검색에 필요한 색인이 없으면 오류가 나요</h3>
<svg class="dg" viewBox="0 0 400 324" role="img" aria-label="위아래 비교. 위는 칸 하나로 묻기다. 포장이 선물인 주문 찾기 질문에 칸마다 자동으로 생기는 색인이 바로 답한다. 아래는 칸을 합쳐 묻기다. 선물 포장 주문을 주인 이름순으로 묻는 질문에는 합친 색인이 없어서 답하지 못하고 오류가 나며 오류 메시지에 색인 만들기 링크가 있다. 질문은 설명용 예시다">
<defs><marker id="fs8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="142" rx="12"/>
<text class="label center" x="200" y="28">칸 하나로 묻기</text>
<rect class="box" x="14" y="44" width="112" height="64" rx="8"/><text class="chip" x="70" y="70">포장이 선물인</text><text class="chip" x="70" y="92">주문 찾기</text>
<path class="line" d="M130,76 L160,76" marker-end="url(#fs8)"/><text class="chip" x="145" y="66">묻기</text>
<rect class="new" x="164" y="44" width="88" height="64" rx="8"/><text class="chip" x="208" y="70">색인</text><text class="small" x="208" y="92">칸마다 자동</text>
<path class="line" d="M256,76 L286,76" marker-end="url(#fs8)"/><text class="chip" x="271" y="66">찾기</text>
<rect class="kafka" x="290" y="44" width="96" height="64" rx="8"/><text class="chip" x="338" y="81">바로 답해요</text>
<rect class="line" x="6" y="158" width="388" height="160" rx="12"/>
<text class="label center" x="200" y="180">칸을 합쳐 묻기</text>
<rect class="box" x="14" y="196" width="112" height="64" rx="8"/><text class="chip" x="70" y="222">선물 포장 주문을</text><text class="chip" x="70" y="244">주인 이름순으로</text>
<path class="line" d="M130,228 L160,228" marker-end="url(#fs8)"/><text class="chip" x="145" y="218">묻기</text>
<rect class="bad" x="164" y="196" width="88" height="64" rx="8"/><text class="chip" x="208" y="222">합친 색인</text><text class="small" x="208" y="244">없음</text>
<path class="line" d="M256,228 L262,228 M280,228 L286,228"/><circle class="bad" cx="271" cy="228" r="10"/><text class="alert" x="271" y="233">✕</text>
<rect class="box" x="290" y="196" width="96" height="64" rx="8"/><text class="alert" x="338" y="233">오류가 나요</text>
<text class="small" x="200" y="296">오류 메시지에 색인 만들기 링크가 있어요</text>
<path class="rule" d="M12,153 L388,153"/>
</svg>
<ol class="steps">
<li>색인(인덱스)은 칸 값으로 문서를 찾는 찾기표예요</li>
<li>조건에 따라 여러 칸을 묶은 색인이 필요해요</li>
<li>오류 메시지의 링크에서 필요한 색인을 만들 수 있어요</li>
</ol>
<p class="more">모든 질문에 색인을 쓰기 때문에 질문 속도가 문서 전체 수가 아니라 결과 수에 달려요 · 찾기표의 원리는 <a href="{{ '/2026/12/11/database-index/' | relative_url }}">데이터베이스 인덱스 편</a> · Enterprise 에디션은 색인 없이도 질문해요 · OR 조건을 펼쳐 만든 조합은 최대 30개까지예요 · 참고: <a href="https://firebase.google.com/docs/firestore/query-data/index-overview">색인 개요</a> · <a href="https://firebase.google.com/docs/firestore/query-data/queries">질문 한도</a></p>
</section>

<section class="slide">
<h3>읽고 쓴 문서 수에 따라 요금이 달라요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="손님 앱이 장부지기에게 맡긴 일마다 세는 횟수를 보여 주는 영수증이다. 문서 20건 가져오기는 읽기 20번, 문서 1건 적기는 쓰기 1번, 지켜보는 손님 앱 3개가 바뀐 문서 1건씩 받으면 읽기 3번, 지켜보기를 처음 걸어 문서 20건을 받으면 읽기 20번이다. 숫자는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<text class="label center" x="200" y="28">예시: 손님 앱이 장부지기에게 맡긴 일</text>
<rect class="box" x="14" y="44" width="236" height="52" rx="8"/><use class="ic" href="#i-smartphone" x="24" y="59" width="22" height="22"/><text class="chip" x="148" y="75">문서 20건 가져오기</text>
<rect class="new" x="262" y="44" width="124" height="52" rx="8"/><use class="ic" href="#i-coins" x="270" y="59" width="22" height="22"/><text class="chip" x="340" y="75">읽기 20번</text>
<rect class="box" x="14" y="106" width="236" height="52" rx="8"/><use class="ic" href="#i-smartphone" x="24" y="121" width="22" height="22"/><text class="chip" x="148" y="137">문서 1건 적기</text>
<rect class="new" x="262" y="106" width="124" height="52" rx="8"/><use class="ic" href="#i-coins" x="270" y="121" width="22" height="22"/><text class="chip" x="340" y="137">쓰기 1번</text>
<rect class="box" x="14" y="168" width="236" height="52" rx="8"/><use class="ic" href="#i-smartphone" x="24" y="183" width="22" height="22"/><text class="chip" x="148" y="190">지켜보는 손님 앱 3개가</text><text class="chip" x="148" y="208">바뀐 문서 1건씩 받기</text>
<rect class="new" x="262" y="168" width="124" height="52" rx="8"/><use class="ic" href="#i-coins" x="270" y="183" width="22" height="22"/><text class="chip" x="340" y="199">읽기 3번</text>
<rect class="box" x="14" y="230" width="236" height="52" rx="8"/><use class="ic" href="#i-smartphone" x="24" y="245" width="22" height="22"/><text class="chip" x="148" y="252">지켜보기를 처음 걸어</text><text class="chip" x="148" y="270">문서 20건 받기</text>
<rect class="new" x="262" y="230" width="124" height="52" rx="8"/><use class="ic" href="#i-coins" x="270" y="245" width="22" height="22"/><text class="chip" x="340" y="261">읽기 20번</text>
</svg>
<ol class="steps">
<li>문서를 읽거나 쓰거나 지울 때마다 한 건씩 계산해요</li>
<li>앱 세 개가 바뀐 주문을 한 건씩 받으면 읽기 세 번이에요</li>
<li>처음에는 조건에 맞는 문서 전체를 읽어요</li>
</ol>
<p class="more">하루 무료 한도는 읽기 5만·쓰기 2만·삭제 2만이에요 · 질문은 결과가 0건이어도 읽기 1번이에요 · 단가는 Google Cloud 가격표를 봐요 · Enterprise 에디션은 문서 수 대신 읽고 쓴 용량으로 세요 (2026-12-15 확인) · 참고: <a href="https://firebase.google.com/docs/firestore/pricing">Firestore 요금</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: Firestore는 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>세 DB는 앱이 접속하고 주문을 찾는 방식이 달라요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="MongoDB, DynamoDB, Firestore 세 장부를 두 가지로 비교한다. 닿는 길은 MongoDB와 DynamoDB는 점원 서버 앱을 거치고 Firestore는 손님 앱이 규칙을 거쳐 직접 닿는다. 찾는 법은 MongoDB는 아무 칸이나 묻고 색인이 없으면 전부 훑고, DynamoDB는 키라는 이름표로 한 번에 찾고 모르면 Scan으로 전부 훑고, Firestore는 색인 있는 질문만 답하고 없으면 오류다">
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<text class="label center" x="72" y="28">MongoDB</text><text class="label center" x="200" y="28">DynamoDB</text><text class="label center" x="328" y="28">Firestore</text>
<text class="label" x="14" y="52">장부에 닿는 길</text>
<rect class="box" x="12" y="60" width="120" height="80" rx="8"/><text class="chip" x="72" y="96">점원 서버 앱을</text><text class="chip" x="72" y="116">거쳐요</text>
<rect class="box" x="140" y="60" width="120" height="80" rx="8"/><text class="chip" x="200" y="96">점원 서버 앱을</text><text class="chip" x="200" y="116">거쳐요</text>
<rect class="kafka" x="268" y="60" width="120" height="80" rx="8"/><text class="chip" x="328" y="96">손님 앱이</text><text class="chip" x="328" y="116">규칙 거쳐 직접</text>
<text class="label" x="14" y="162">찾는 법</text>
<rect class="box" x="12" y="170" width="120" height="86" rx="8"/><text class="chip" x="72" y="196">아무 칸이나</text><text class="chip" x="72" y="216">색인 없으면</text><text class="chip" x="72" y="236">전부 훑어요</text>
<rect class="box" x="140" y="170" width="120" height="86" rx="8"/><text class="chip" x="200" y="196">키(이름표)로</text><text class="chip" x="200" y="216">한 번에 찾고</text><text class="chip" x="200" y="236">모르면 Scan</text>
<rect class="kafka" x="268" y="170" width="120" height="86" rx="8"/><text class="chip" x="328" y="196">색인 있는</text><text class="chip" x="328" y="216">질문만 답해요</text><text class="chip" x="328" y="236">없으면 오류</text>
</svg>
<ol class="steps">
<li>앞의 두 예시에서는 서버 앱이 대신 주문을 찾아요</li>
<li>키는 문서의 이름표, Scan은 전부 훑기예요</li>
<li>Firestore는 점원 없이 손님 앱이 직접 물어요</li>
</ol>
<p class="more">MongoDB는 <a href="{{ '/2026/12/14/mongodb/' | relative_url }}">7편</a> · DynamoDB는 <a href="{{ '/2026/12/14/dynamodb/' | relative_url }}">13편</a>에서 봐요 · 참고: <a href="https://firebase.google.com/docs/firestore/query-data/index-overview">Firestore 색인 개요</a></p>
</section>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="Firestore를 쓸 때는 바로 바뀌는 앱, 서버 없이 앱을 만들 때, 인터넷이 끊겨도 쓰는 폰 앱이다. 안 쓸 때는 문서 이어 붙이기인 조인은 PostgreSQL, 글자로 검색하는 일은 Standard 에디션에 없어서 Elasticsearch, 큰 목록을 자주 읽는 일은 읽은 문서마다 요금이 붙어 비싸다">
<rect class="line" x="6" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="101" y="36">써요</text>
<rect class="line" x="204" y="6" width="190" height="238" rx="12"/>
<text class="label center" x="299" y="36">안 써요</text>
<rect class="kafka" x="18" y="56" width="166" height="50" rx="8"/><text class="chip" x="101" y="86">바로 바뀌는 앱</text>
<rect class="box" x="216" y="56" width="166" height="50" rx="8"/><text class="chip" x="299" y="72">문서 이어 붙이기</text><text class="small" x="299" y="93">조인은 PostgreSQL</text>
<rect class="kafka" x="18" y="118" width="166" height="50" rx="8"/><text class="chip" x="101" y="148">서버 없이 앱 만들기</text>
<rect class="box" x="216" y="118" width="166" height="50" rx="8"/><text class="chip" x="299" y="134">글자로 검색</text><text class="small" x="299" y="155">Standard엔 없어요</text>
<rect class="kafka" x="18" y="180" width="166" height="50" rx="8"/><text class="chip" x="101" y="210">끊겨도 쓰는 폰 앱</text>
<rect class="box" x="216" y="180" width="166" height="50" rx="8"/><text class="chip" x="299" y="196">큰 목록 자주 읽기</text><text class="small" x="299" y="217">읽기마다 요금</text>
<path class="rule" d="M200,12 L200,238"/>
</svg>
<ol class="steps">
<li>서버 운영 없이 주문 상태가 바뀌는 대로 보여 줄 때 써요</li>
<li>한 번에 컬렉션 하나나 이름이 같은 컬렉션들을 조회해요</li>
<li>그래서 문서를 이어 붙여 묻기(조인)는 못 해요</li>
</ol>
<p class="more">조인은 표 DB(관계형 DB)인 <a href="{{ '/2026/12/13/postgresql/' | relative_url }}">2편 PostgreSQL</a> · 글자 검색은 <a href="{{ '/2026/12/14/elasticsearch/' | relative_url }}">9편 Elasticsearch</a> · Enterprise 에디션에는 글자 검색과 MongoDB 호환 API가 있어요 (2026-12-15 확인) · 참고: <a href="https://firebase.google.com/docs/firestore/query-data/get-data">질문과 컬렉션 그룹</a> · <a href="https://firebase.google.com/docs/firestore/solutions/search">글자 검색</a></p>
</section>

<section class="slide">
<h3>Firestore를 쓸 땐 세 가지를 챙겨요</h3>
<svg class="dg" viewBox="0 0 400 208" role="img" aria-label="챙길 점 세 가지. 규칙을 모두 열면 누구나 문서를 덮어쓴다. 읽기 요금은 지켜보는 앱이 늘어나면 읽기가 쌓인다. 색인은 합친 질문에 색인이 없으면 오류가 난다">
<rect class="line" x="6" y="6" width="124" height="196" rx="12"/>
<rect class="line" x="138" y="6" width="124" height="196" rx="12"/>
<rect class="line" x="270" y="6" width="124" height="196" rx="12"/>
<circle class="bad" cx="68" cy="52" r="30"/><use class="ic" href="#i-lock-keyhole" x="48" y="32" width="40" height="40"/>
<text class="big" x="68" y="116">규칙</text><text class="chip" x="68" y="142">규칙을 모두 열면</text><text class="chip" x="68" y="160">누구나 문서를</text><text class="chip" x="68" y="178">덮어써요</text>
<circle class="box" cx="200" cy="52" r="30"/><use class="ic" href="#i-coins" x="180" y="32" width="40" height="40"/>
<text class="big" x="200" y="116">읽기 요금</text><text class="chip" x="200" y="142">지켜보는 앱이</text><text class="chip" x="200" y="160">늘어나면</text><text class="chip" x="200" y="178">읽기가 쌓여요</text>
<circle class="box" cx="332" cy="52" r="30"/><use class="ic" href="#i-search" x="312" y="32" width="40" height="40"/>
<text class="big" x="332" y="116">색인</text><text class="chip" x="332" y="142">합친 질문에</text><text class="chip" x="332" y="160">색인이 없으면</text><text class="chip" x="332" y="178">오류가 나요</text>
<path class="rule" d="M134,12 L134,196"/><path class="rule" d="M266,12 L266,196"/>
</svg>
<ol class="steps">
<li>규칙을 모두 열어 두면 누구나 문서를 덮어써요</li>
<li>지켜보는 손님 앱이 늘수록 읽기 요금이 늘어요</li>
<li>여러 칸을 함께 검색할 땐 필요한 색인을 미리 만들어요</li>
</ol>
<p class="more">참고: <a href="https://firebase.google.com/docs/firestore/security/get-started">보안 규칙 시작하기</a> · <a href="https://firebase.google.com/docs/firestore/pricing">요금</a> · <a href="https://firebase.google.com/docs/firestore/query-data/index-overview">색인 개요</a></p>
</section>
</div>

</div>
