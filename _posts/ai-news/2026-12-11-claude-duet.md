---
layout: post
title: "클로드 듀엣(Claude Duet)은 뭘까? 시키기 전에 일하는 AI 비서"
description: "클로드 듀엣(Claude Duet)은 뭘까? 한국에서 쓸 수 있는지, 무료인지, 아침 브리핑·보내기 전 승인·사용 한도·조심할 점을 공식 화면으로 정리합니다."
date: 2026-12-11 22:20:00 +0900
series: ai-news
episode: 2
summary: "Anthropic의 클로드 듀엣(Claude Duet)은 말하기 전에 메일과 일정을 살피고 일을 챙기는 AI 비서예요. 공식 화면으로 구경해요."
youtube: atyyYvv4QOM
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></symbol>
<symbol id="i-mail" viewBox="0 0 24 24"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/></symbol>
<symbol id="i-cloud" viewBox="0 0 24 24"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></symbol>
<symbol id="i-message-square-text" viewBox="0 0 24 24"><path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/><path d="M7 11h10"/><path d="M7 15h6"/><path d="M7 7h8"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></symbol>
<symbol id="i-list-checks" viewBox="0 0 24 24"><path d="M13 5h8"/><path d="M13 12h8"/><path d="M13 19h8"/><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/></symbol>
<symbol id="i-ban" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M4.929 4.929 19.07 19.071"/></symbol>
<symbol id="i-wallet" viewBox="0 0 24 24"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></symbol>
<symbol id="i-credit-card" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></symbol>
<symbol id="i-map-pin" viewBox="0 0 24 24"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></symbol>
<symbol id="i-hourglass" viewBox="0 0 24 24"><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/></symbol>
<symbol id="i-chart-line" viewBox="0 0 24 24"><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m19 9-5 5-4-4-3 3"/></symbol>
<symbol id="i-database" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/></symbol>
<symbol id="i-hand" viewBox="0 0 24 24"><path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 말을 걸어야만 움직여요</h2>

<section class="slide">
<h3>보통 AI는 내가 물어야 답해요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="위는 보통 AI 채팅으로, 내가 먼저 물어야 AI가 답한다. 아래는 먼저 일하는 AI로, 내가 묻기 전에 AI가 아침에 오늘 할 일을 알려 준다">
<defs><marker id="cd1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="124" rx="12"/>
<rect class="line" x="6" y="140" width="388" height="124" rx="12"/>
<text class="label center" x="200" y="26">보통 AI 채팅</text>
<circle class="me" cx="60" cy="70" r="26"/><use class="ic" href="#i-user-round" x="43" y="53" width="34" height="34"/>
<circle class="box" cx="340" cy="70" r="26"/><use class="ic" href="#i-bot" x="323" y="53" width="34" height="34"/>
<path class="line" d="M94,60 L306,60" marker-end="url(#cd1)"/><text class="chip" x="200" y="46">① 내가 물어요</text>
<path class="line" d="M306,86 L94,86" marker-end="url(#cd1)"/><text class="chip" x="200" y="102">② AI가 답해요</text>
<text class="chip" x="60" y="114">나</text><text class="chip" x="340" y="114">AI</text>
<text class="label center" x="200" y="160">먼저 일하는 AI</text>
<circle class="me" cx="60" cy="204" r="26"/><use class="ic" href="#i-user-round" x="43" y="187" width="34" height="34"/>
<circle class="kafka" cx="340" cy="204" r="26"/><use class="ic" href="#i-bot" x="323" y="187" width="34" height="34"/>
<path class="line" d="M306,204 L94,204" marker-end="url(#cd1)"/><text class="chip" x="200" y="188">아침에 할 일을 알려요</text>
<text class="chip" x="60" y="248">나</text><text class="chip" x="340" y="248">AI</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M306,204 L94,204"/></circle>
<path class="rule" d="M12,135 L388,135"/>
</svg>
<ol class="steps">
<li>챙길 일을 내가 기억해야 부탁할 수 있어요</li>
<li>깜빡하면 AI도 아무것도 하지 않아요</li>
</ol>
</section>

<section class="slide">
<h3>클로드 듀엣은 먼저 일하는 AI 비서예요</h3>
<div class="post-video"><iframe src="https://www.youtube-nocookie.com/embed/EGV79NQS7O0" title="Claude 공식 영상: Claude Duet: Work has a new rhythm" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>
<ol class="steps">
<li>클로드 회사(Anthropic)의 Claude Duet이에요</li>
<li>로그인하고 메일 같은 서비스를 연결해 써요</li>
<li>아이폰·안드로이드·Mac·웹에서 써요</li>
</ol>
<p class="more">2026-12-11 확인 · 영상: <a href="https://youtu.be/EGV79NQS7O0">Claude 공식 채널</a> · 웹은 <a href="https://claude.ai/duet">claude.ai/duet</a>, Mac 앱은 Apple silicon·macOS 26.5 이상 · <a href="https://support.claude.com/en/articles/17631495-get-started-with-claude-duet">공식 도움말</a></p>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>시키기를 기다리지 않고 일을 챙기는 AI를 목표로 한 앱이에요. 클로드를 만드는 Anthropic이 2026년 10월에 먼저 써 보는 시험판(research preview)으로 내놓았어요. 처음에는 스타트업, 창업자, 작은 가게가 썼어요.</p>
<p>2026년 12월 10일에 시험판 딱지를 떼면서 대기 명단 없이 쓸 수 있게 됐어요. 연결할 수 있는 도구는 15,000개가 넘는다고 해요.</p>
<p>참고: <a href="https://claude.com/changelog/claude-duet-out-of-research-preview">변경 기록</a> · <a href="https://claude.com/resources/articles/claude-duet-waitlist-lifted">발표 글(영어)</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">하는 일: 말하기 전에 챙겨요</h2>

<section class="slide">
<h3>아침마다 오늘 할 일을 정리해 줘요</h3>
<a class="demo" href="https://assets.claude.com/fc85f6bedfcf8916dc82ae0ec0863577381db6bc.png"><img src="https://assets.claude.com/fc85f6bedfcf8916dc82ae0ec0863577381db6bc.png" alt="클로드 듀엣의 아침 브리핑 공식 화면. 면접 3건이 예약됐고 초대장이 준비됐다는 줄과, 시카고 지점의 위생 허가증은 양식을 채워 두었고 승인이 필요하다는 줄이 있다" width="3840" height="2160" loading="lazy"></a>
<ol class="steps">
<li>면접 3건 예약처럼 끝낸 일을 알려요 (예시)</li>
<li>위생 허가처럼 내 승인이 필요한 일도 알려요</li>
<li>이 아침 정리(브리핑)에 회의 준비도 담아요</li>
</ol>
<p class="more">화면: <a href="https://claude.com/changelog/claude-duet-out-of-research-preview">Claude 변경 기록</a> (그림을 누르면 크게 보여요)</p>
</section>

<section class="slide">
<h3>낮에도 몇 시간마다 메일을 살펴봐요</h3>
<a class="demo" href="https://claude.com/static/duet/r1a-hero-plate.png"><img src="https://claude.com/static/duet/r1a-hero-plate.png" alt="클로드 듀엣의 공식 화면. 목요일 아침 7시 30분에 오늘 필요한 세 가지를 알려 주고, 오후 2시 10분에 대행사가 화요일부터 답이 없다는 메시지를 다시 보낸다" width="1400" height="1340" loading="lazy"></a>
<ol class="steps">
<li>오후 2시에 답 없는 거래처를 챙겼어요 (예시)</li>
<li>이 중간 확인으로 연결한 서비스를 다시 봐요</li>
<li>방금 온 급한 일은 듀엣이 늦게 알 수 있어요</li>
</ol>
<p class="more">2026-12-11 확인 · 화면: <a href="https://claude.com/product/claude-duet">Claude Duet 제품 페이지</a> (그림을 누르면 크게 보여요)</p>
</section>

<section class="slide">
<h3>앱을 닫아도 일은 계속돼요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="왼쪽의 나는 앱을 닫은 상태다. 오른쪽의 클라우드 컴퓨터에서는 클로드 듀엣이 계속 일하고, 일이 끝나면 나에게 확인해 달라고 알린다">
<defs><marker id="cd3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<circle class="me" cx="80" cy="100" r="34"/><use class="ic" href="#i-user-round" x="58" y="78" width="44" height="44"/>
<circle class="kafka" cx="310" cy="100" r="44"/><use class="ic" href="#i-cloud" x="283" y="73" width="54" height="54"/>
<path class="line" d="M260,100 L120,100" marker-end="url(#cd3)"/>
<text class="chip" x="190" y="84">끝나면 알림</text>
<circle class="box" cx="348" cy="68" r="18"/><use class="ic" href="#i-bot" x="336" y="56" width="24" height="24"/>
<text class="big" x="80" y="160">나</text><text class="small" x="80" y="186">앱을 닫음</text>
<text class="big" x="310" y="170">클라우드 컴퓨터</text><text class="small" x="310" y="196">계속 일해요</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M260,100 L120,100"/></circle>
</svg>
<ol class="steps">
<li>듀엣은 인터넷 속 전용 컴퓨터에서 일해요</li>
<li>그 컴퓨터로 웹사이트를 열어 일하기도 해요</li>
</ol>
<p class="more">2026-12-11 확인 · 참고: <a href="https://support.claude.com/en/articles/17631495-get-started-with-claude-duet">공식 도움말</a></p>
</section>

<section class="slide">
<h3>부탁은 평소 말투로 하면 돼요</h3>
<svg class="dg" viewBox="0 0 400 232" role="img" aria-label="부탁 예시 세 가지. 안 읽어도 되는 메일은 치워 줘. Stripe에서 못 받은 청구서를 확인하고 독촉 메일 초안을 써 줘. 금요일 3시마다 이번 주에 내가 한 약속을 정리해 줘">
<rect class="line" x="6" y="6" width="388" height="220" rx="12"/>
<circle class="box" cx="50" cy="48" r="26"/><use class="ic" href="#i-mail" x="33" y="31" width="34" height="34"/>
<circle class="box" cx="50" cy="116" r="26"/><use class="ic" href="#i-wallet" x="33" y="99" width="34" height="34"/>
<circle class="box" cx="50" cy="184" r="26"/><use class="ic" href="#i-clock" x="33" y="167" width="34" height="34"/>
<text class="label center" x="236" y="48">“안 읽어도 되는 메일은 치워 줘”</text>
<text class="label center" x="236" y="106">“Stripe에서 못 받은 돈 확인하고</text>
<text class="label center" x="236" y="128">독촉 메일 초안 써 줘”</text>
<text class="label center" x="236" y="174">“금요일 3시마다 이번 주에</text>
<text class="label center" x="236" y="196">내가 한 약속 정리해 줘”</text>
</svg>
<ol class="steps">
<li>메일처럼 한 번 하고 끝나는 일을 맡겨요</li>
<li>Stripe(결제 서비스)처럼 연결한 곳도 봐요</li>
<li>시간을 정해 맡기면 반복 일(루틴)이 돼요</li>
</ol>
<p class="more">공식 영어 예시를 우리말로 옮겼어요: <a href="https://support.claude.com/en/articles/17631495-get-started-with-claude-duet">공식 도움말 원문</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">안전: 중요한 일은 물어봐요</h2>

<section class="slide">
<h3>메일은 보내기 전에 보여 주고 물어요</h3>
<a class="demo" href="https://assets.claude.com/2ea9a7ae6dfe5a96c7e3e0fb759df5a0703704b1.png"><img src="https://assets.claude.com/2ea9a7ae6dfe5a96c7e3e0fb759df5a0703704b1.png" alt="클로드 듀엣의 공식 화면 두 개. 왼쪽은 검토 대기, 입력 필요, 작업 중으로 나뉜 할 일 목록이다. 오른쪽은 받는 사람, 제목, 본문, 첨부가 보이는 메일 초안과 Not now, Send 버튼이다" width="3840" height="2160" loading="lazy"></a>
<ol class="steps">
<li>맡긴 일은 할 일 목록(Tasks)에 모여요</li>
<li>메일은 받는 사람과 본문을 먼저 보여 줘요</li>
<li>이 메일은 내가 <code>Send</code>를 눌러야 나가요</li>
</ol>
<p class="more">2026-12-11 확인 · 화면: <a href="https://claude.com/resources/articles/claude-duet-safety-privacy-and-security">Claude Duet 안전·개인정보 글</a> (그림을 누르면 크게 보여요)</p>
</section>

<section class="slide">
<h3>허락해도 하지 않는 일이 있어요</h3>
<svg class="dg" viewBox="0 0 400 170" role="img" aria-label="승인해도 하지 않는 일 세 가지. 주식 같은 증권 거래, 계좌 사이 돈 옮기기, 남의 계정에 들어가기다">
<rect class="line" x="6" y="6" width="388" height="158" rx="12"/>
<circle class="bad" cx="70" cy="68" r="38"/><use class="ic" href="#i-chart-line" x="46" y="44" width="48" height="48"/>
<circle class="bad" cx="200" cy="68" r="38"/><use class="ic" href="#i-wallet" x="176" y="44" width="48" height="48"/>
<circle class="bad" cx="330" cy="68" r="38"/><use class="ic" href="#i-user-round" x="306" y="44" width="48" height="48"/>
<circle class="box" cx="100" cy="40" r="14"/><use class="ic" href="#i-ban" x="91" y="31" width="18" height="18"/>
<circle class="box" cx="230" cy="40" r="14"/><use class="ic" href="#i-ban" x="221" y="31" width="18" height="18"/>
<circle class="box" cx="360" cy="40" r="14"/><use class="ic" href="#i-ban" x="351" y="31" width="18" height="18"/>
<text class="big" x="70" y="134">증권 거래</text><text class="big" x="200" y="134">계좌 간 이동</text><text class="big" x="330" y="134">남의 계정</text>
</svg>
<ol class="steps">
<li>주식 거래와 계좌끼리 돈 옮기기는 안 해요</li>
<li>남의 계정에 들어가는 일도 안 해요</li>
<li>결제는 하지만 살 때마다 나에게 물어요</li>
</ol>
<p class="more">2026-12-11 확인 · 결제는 루틴에서도 먼저 물어요 · 참고: <a href="https://claude.com/resources/articles/claude-duet-safety-privacy-and-security">Claude Duet 안전·개인정보 글</a></p>
</section>

<section class="slide">
<h3>연결을 끊어도 읽은 내용은 남아요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="메일 연결을 끊으면 클로드 듀엣은 새 메일을 읽지 못한다. 하지만 이미 읽은 내용은 대화, 할 일, 기억에 남아 있다">
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<circle class="box" cx="70" cy="96" r="30"/><use class="ic" href="#i-mail" x="50" y="76" width="40" height="40"/>
<circle class="kafka" cx="260" cy="96" r="40"/><use class="ic" href="#i-bot" x="235" y="71" width="50" height="50"/>
<path class="line dash" d="M104,96 L148,96"/>
<text class="alert" x="160" y="101">✕</text><text class="chip" x="160" y="74">연결 끊음</text>
<circle class="new" cx="350" cy="96" r="24"/><use class="ic" href="#i-database" x="334" y="80" width="32" height="32"/>
<path class="line" d="M300,96 L326,96"/>
<text class="big" x="70" y="156">메일</text><text class="small" x="70" y="182">새로 못 읽어요</text>
<text class="big" x="260" y="156">듀엣</text>
<text class="big" x="350" y="156">기억</text><text class="small" x="320" y="182">읽은 건 남아요</text>
</svg>
<ol class="steps">
<li>듀엣이 외운 내용은 설정에서 초기화해요</li>
<li>대화까지 없애려면 듀엣 데이터를 삭제해요</li>
<li>클로드 채팅에서 쌓인 기억은 따로 남아요</li>
</ol>
<p class="more">2026-12-11 확인 · 삭제는 설정에서 듀엣을 끈 뒤 <code>Delete data</code> · <a href="https://support.claude.com/en/articles/17631495-get-started-with-claude-duet">공식 도움말</a> · <a href="https://claude.com/resources/articles/claude-duet-safety-privacy-and-security">Claude Duet 안전·개인정보 글</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 누가 쓰고 뭘 조심해요?</h2>

<section class="slide">
<h3>유료 요금제면 추가 요금이 없어요</h3>
<svg class="dg" viewBox="0 0 400 196" role="img" aria-label="Pro, Max, Ultra, Team 요금제는 추가 요금 없이 쓸 수 있고 한국에서 결제해도 된다. 무료 요금제와 영국, 스위스, 유럽경제지역 결제는 쓸 수 없다">
<rect class="line" x="6" y="6" width="190" height="184" rx="12"/>
<rect class="line" x="204" y="6" width="190" height="184" rx="12"/>
<circle class="kafka" cx="101" cy="42" r="24"/><use class="ic" href="#i-credit-card" x="85" y="26" width="32" height="32"/>
<text class="label center" x="101" y="88">써요</text>
<rect class="box" x="20" y="104" width="162" height="28" rx="8"/><text class="chip" x="101" y="118">Pro·Max·Ultra·Team</text>
<rect class="box" x="20" y="142" width="162" height="28" rx="8"/><text class="chip" x="101" y="156">한국에서 결제</text>
<circle class="bad" cx="299" cy="42" r="24"/><use class="ic" href="#i-map-pin" x="283" y="26" width="32" height="32"/>
<text class="label center" x="299" y="88">아직 못 써요</text>
<rect class="box" x="218" y="104" width="162" height="28" rx="8"/><text class="chip" x="299" y="118">무료(Free)</text>
<rect class="box" x="218" y="142" width="162" height="28" rx="8"/><text class="chip" x="299" y="156">영국·스위스·EEA 결제</text>
<path class="rule" d="M200,12 L200,188"/>
</svg>
<ol class="steps">
<li>나라는 요금을 결제하는 곳으로 따져요</li>
<li>EEA는 유럽경제지역이에요</li>
<li>Team은 관리자가 안 정하면 12월 17일에 켜져요</li>
</ol>
<p class="more">2026-12-11 확인 · Team은 관리자가 먼저 켜거나 끌 수 있고 일부 조직 설정은 자동 켜짐에서 빠져요 · <a href="https://support.claude.com/en/articles/17631495-get-started-with-claude-duet">공식 도움말</a></p>
</section>

<section class="slide">
<h3>사용 한도는 클로드와 같이 써요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="클로드 채팅과 클로드 듀엣이 내 요금제의 사용 한도 한 통을 함께 쓰는 모습이다">
<defs><marker id="cd4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<path class="line" d="M96,62 L164,94" marker-end="url(#cd4)"/>
<path class="line" d="M304,62 L236,94" marker-end="url(#cd4)"/>
<circle class="box" cx="66" cy="54" r="30"/><use class="ic" href="#i-message-square-text" x="46" y="34" width="40" height="40"/>
<circle class="box" cx="334" cy="54" r="30"/><use class="ic" href="#i-bot" x="314" y="34" width="40" height="40"/>
<circle class="kafka" cx="200" cy="116" r="40"/><use class="ic" href="#i-hourglass" x="175" y="91" width="50" height="50"/>
<text class="chip" x="66" y="102">클로드 채팅</text><text class="chip" x="334" y="102">클로드 듀엣</text>
<text class="big" x="200" y="184">내 사용 한도</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M304,62 L236,94"/></circle>
</svg>
<ol class="steps">
<li>한도는 5시간짜리와 일주일짜리가 있어요</li>
<li>브리핑과 중간 확인은 일주일 것만 써요</li>
<li>한도가 차면 브리핑과 확인은 멈춰요</li>
</ol>
<p class="more">2026-12-11 확인 · 설정에서 브리핑과 확인을 끌 수 있어요 · <a href="https://support.claude.com/en/articles/17631495-get-started-with-claude-duet">공식 도움말</a></p>
</section>

<section class="slide">
<h3>맡기기 전에 세 가지를 확인해요</h3>
<svg class="dg" viewBox="0 0 400 170" role="img" aria-label="확인할 것 세 가지. 연결한 서비스, 반복 일인 루틴, 결과물 검토다">
<rect class="line" x="6" y="6" width="388" height="158" rx="12"/>
<circle class="box" cx="70" cy="68" r="38"/><use class="ic" href="#i-mail" x="46" y="44" width="48" height="48"/>
<circle class="box" cx="200" cy="68" r="38"/><use class="ic" href="#i-hand" x="176" y="44" width="48" height="48"/>
<circle class="box" cx="330" cy="68" r="38"/><use class="ic" href="#i-list-checks" x="306" y="44" width="48" height="48"/>
<text class="big" x="70" y="134">연결</text><text class="big" x="200" y="134">반복 일</text><text class="big" x="330" y="134">결과</text>
</svg>
<ol class="steps">
<li>꼭 필요한 서비스만 연결해요</li>
<li>맡겨 둔 루틴은 안 묻고 진행하기도 해요</li>
<li>메일 뜻이나 급한 정도를 잘못 읽기도 해요</li>
</ol>
<p class="more">2026-12-11 확인 · 중요한 동작은 자동 검사(auto mode)가 따로 확인해요 · <a href="https://claude.com/resources/articles/claude-duet-safety-privacy-and-security">안전·개인정보 글</a> · <a href="https://support.claude.com/en/articles/17631495-get-started-with-claude-duet">공식 도움말</a></p>
</section>
</div>

</div>
