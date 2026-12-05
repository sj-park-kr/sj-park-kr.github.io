---
layout: post
title: "Redis는 재시작 뒤 어디까지 기억할까? 도서관 책상으로 보는 RDB와 AOF"
description: "도서관 대출 기록으로 Redis의 두 가지 디스크 저장 방식인 RDB와 AOF를 비교하고 정전 뒤 복구되는 시점과 별도 백업이 필요한 이유를 설명합니다."
date: 2026-11-25 00:00:00 +0900
series: redis
episode: 3
summary: "RDB는 책상 사진처럼 한 시점의 값을 남겨요. AOF는 대출 일지처럼 바뀐 일을 이어 적고 디스크에 남은 데까지 되살려요."
youtube: WZJ6GvxWUyE
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-desk=lamp-desk, i-book=book-open, i-stack=library-big, i-outage=zap-off, i-disk=hard-drive -->
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-stack" viewBox="0 0 24 24"><rect width="8" height="18" x="3" y="3" rx="1"/><path d="M7 3v18"/><path d="M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z"/></symbol>
<symbol id="i-desk" viewBox="0 0 24 24"><path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/><path d="m14.207 4.793-3.414 3.414"/><path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/></symbol>
<symbol id="i-book" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-camera" viewBox="0 0 24 24"><path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/></symbol>
<symbol id="i-outage" viewBox="0 0 24 24"><path d="M10.513 4.856 13.12 2.17a.5.5 0 0 1 .86.46l-1.377 4.317"/><path d="M15.656 10H20a1 1 0 0 1 .78 1.63l-1.72 1.773"/><path d="M16.273 16.273 10.88 21.83a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14H4a1 1 0 0 1-.78-1.63l4.507-4.643"/><path d="m2 2 20 20"/></symbol>
<symbol id="i-disk" viewBox="0 0 24 24"><path d="M10 16h.01"/><path d="M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><path d="M21.946 12.013H2.054"/><path d="M6 16h.01"/></symbol>
<symbol id="i-copy" viewBox="0 0 24 24"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">정전: 책상 위 대출 기록이 사라져요</h2>

<section class="slide">
<h3>책상에만 적은 대출 기록은 정전 때 사라져요</h3>
<svg class="dg" viewBox="0 0 400 195" role="img" aria-label="왼쪽 정전 전 공용 책상에는 해님 책이 대출 중이라는 기록이 있고 그 기록은 책상에만 있어요. 가운데에서 정전이 나고 오른쪽에서 다시 켠 책상은 비어 있어 대출 기록이 없어요.">
<defs><marker id="p1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="8" y="7" width="150" height="180" rx="12"/>
<text class="label center" x="83" y="32">정전 전</text>
<circle class="box" cx="83" cy="86" r="34"/><use class="ic" href="#i-desk" x="61" y="64" width="44" height="44"/>
<text class="big" x="83" y="147">해님 책 대출 중</text><text class="small" x="83" y="172">책상에만 적음</text>
<circle class="bad" cx="200" cy="24" r="16"/><use class="ic" href="#i-outage" x="190" y="14" width="20" height="20"/>
<text class="chip" x="200" y="54">정전</text>
<text class="chip" x="200" y="74">다시 켜요</text>
<path class="line" d="M166,92 L234,92" marker-end="url(#p1)"/>
<rect class="line" x="242" y="7" width="150" height="180" rx="12"/>
<text class="label center" x="317" y="32">다시 켠 뒤</text>
<circle class="bad" cx="317" cy="86" r="34"/><use class="ic" href="#i-desk" x="295" y="64" width="44" height="44"/>
<text class="big" x="317" y="147">빈 책상</text><text class="small" x="317" y="172">대출 기록 없음</text>
</svg>
<ol class="steps">
<li>공용 책상(Redis)은 값을 메모리에 둬요</li>
<li>학생(앱)이 적은 대출 기록도 책상 위의 값이에요</li>
<li>전기가 나가면 메모리의 값은 지워져요</li>
</ol>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>원본이 없는 값은 서고에서 못 채워요</h3>
<svg class="dg" viewBox="0 0 400 292" role="img" aria-label="다시 켠 빈 책상을 채울 원본이 있는지 두 값을 같은 모양으로 비교한 그림. 왼쪽 책 소개는 서고(DB)에서 빈 책상으로 화살표가 이어져 값을 다시 채워요. 오른쪽 대출 기록은 서고(DB)에서 출발한 선이 중간의 X에서 끊겨 빈 책상으로 가져올 값이 없어요.">
<defs><marker id="p2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="8" y="7" width="186" height="278" rx="12"/>
<text class="label center" x="101" y="32">책 소개</text>
<circle class="box" cx="66" cy="76" r="26"/><use class="ic" href="#i-stack" x="48" y="58" width="36" height="36"/>
<text class="chip" x="134" y="76">서고(DB)</text>
<path class="line" d="M66,106 L66,166" marker-end="url(#p2)"/>
<text class="chip" x="124" y="136">다시 채워요</text>
<circle class="box" cx="66" cy="196" r="26"/><use class="ic" href="#i-desk" x="48" y="178" width="36" height="36"/>
<text class="chip" x="134" y="196">빈 책상</text>
<text class="big" x="101" y="258">원본 있음</text>
<rect class="line" x="206" y="7" width="186" height="278" rx="12"/>
<text class="label center" x="299" y="32">대출 기록</text>
<circle class="bad" cx="264" cy="76" r="26"/><use class="ic" href="#i-stack" x="246" y="58" width="36" height="36"/>
<text class="chip" x="332" y="76">서고(DB)</text>
<path class="line dash" d="M264,106 L264,122"/>
<circle class="bad" cx="264" cy="138" r="11"/><text class="chip" x="264" y="138">✕</text>
<text class="alert" x="329" y="138">가져올 값 없음</text>
<circle class="box" cx="264" cy="196" r="26"/><use class="ic" href="#i-desk" x="246" y="178" width="36" height="36"/>
<text class="chip" x="332" y="196">빈 책상</text>
<text class="big" x="299" y="258">원본 없음</text>
</svg>
<ol class="steps">
<li>원본이 있는 값은 잃어도 다시 채워요</li>
<li>이 예시의 대출 기록은 책상에만 있었어요</li>
</ol>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 대출 기록처럼 중요한 건 DB에 둬야 하지 않나요?</summary>
<p>A. 맞아요. 늘 정확해야 하는 원본은 DB에 두는 쪽이 맞아요(<a href="{{ '/2026/11/16/why-cache/' | relative_url }}">1편</a>). 이 글의 대출 기록은 <a href="{{ '/2026/11/16/data-types/' | relative_url }}">2편</a>의 책상에서만 센 방문 수처럼 Redis에만 둔 값이 다시 켠 뒤 어떻게 되는지 보여 주는 예시예요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">책상 사진(RDB): 한 시점의 값을 남겨요</h2>

<section class="slide">
<h3>RDB는 책상 전체를 사진 한 장에 담아요</h3>
<svg class="dg" viewBox="0 0 400 214" role="img" aria-label="해님 책은 대출 중이고 달님 책은 반납 완료인 순간의 책상과 그 상태를 담아 디스크에 둔 사진 파일이 나란히 있어요. RDB는 Redis Database의 줄임말이에요.">
<rect class="line" x="8" y="7" width="186" height="180" rx="12"/>
<text class="label center" x="101" y="32">책상</text>
<circle class="box" cx="101" cy="86" r="34"/><use class="ic" href="#i-desk" x="79" y="64" width="44" height="44"/>
<text class="big" x="101" y="147">해님 책 · 대출 중</text><text class="small" x="101" y="172">달님 책 · 반납 완료</text>
<rect class="line" x="206" y="7" width="186" height="180" rx="12"/>
<text class="label center" x="299" y="32">디스크의 사진 파일</text>
<circle class="kafka" cx="299" cy="86" r="34"/><use class="ic" href="#i-camera" x="277" y="64" width="44" height="44"/>
<circle class="box" cx="350" cy="106" r="17"/><use class="ic" href="#i-disk" x="339" y="95" width="22" height="22"/>
<text class="big" x="299" y="147">해님 책 · 대출 중</text><text class="small" x="299" y="172">달님 책 · 반납 완료</text>
<text class="small" x="299" y="206">RDB = Redis Database</text>
</svg>
<ol class="steps">
<li>Redis는 값을 디스크에도 저장해요 (영속성)</li>
<li>디스크의 사진 파일은 Redis를 꺼도 남아요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/#snapshotting">Redis 공식 문서: 영속성 · 스냅샷</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>Redis는 정한 조건이 차면 사진을 찍어요</h3>
<svg class="dg" viewBox="0 0 400 230" role="img" aria-label="Redis가 마지막 사진부터 시간과 바뀐 횟수를 재다가 조건이 차면 책상을 찍어 책상 사진(RDB)을 만들어요. 1시간이 지났고 그동안 값이 1번 이상 바뀌었거나, 5분이 지났고 값이 100번 이상 바뀌었거나, 1분이 지났고 값이 1만 번 이상 바뀌었으면 책상 사진(RDB)을 찍어요. 한 칸 안의 두 조건은 모두 맞아야 하고 세 칸 중 한 칸만 맞아도 찍어요. Redis 8.0 설정 파일의 기본 조건이에요.">
<defs><marker id="p3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="box" cx="60" cy="38" r="28"/><use class="ic" href="#i-desk" x="42" y="20" width="36" height="36"/>
<text class="chip" x="60" y="80">책상</text>
<path class="line" d="M60,96 L60,124" marker-end="url(#p3)"/><text class="chip" x="108" y="98">Redis가</text><text class="chip" x="108" y="114">찍어요</text>
<circle class="kafka" cx="60" cy="156" r="28"/><use class="ic" href="#i-camera" x="42" y="138" width="36" height="36"/>
<text class="big" x="60" y="200">책상 사진</text><text class="small" x="60" y="217">RDB</text>
<rect class="line" x="150" y="10" width="244" height="180" rx="12"/>
<text class="label center" x="272" y="34">마지막 사진부터 재요</text>
<rect class="box" x="158" y="52" width="228" height="34" rx="8"/><text class="chip" x="272" y="69">1시간 지남 + 값 1번 이상 바뀜</text>
<rect class="box" x="158" y="98" width="228" height="34" rx="8"/><text class="chip" x="272" y="115">5분 지남 + 값 100번 이상 바뀜</text>
<rect class="box" x="158" y="144" width="228" height="34" rx="8"/><text class="chip" x="272" y="161">1분 지남 + 값 1만 번 이상 바뀜</text>
<text class="small" x="272" y="206">Redis 8.0 기본 조건</text>
</svg>
<ol class="steps">
<li>설정(save) 한 칸의 두 조건은 다 맞아야 해요</li>
<li>세 칸 중 한 칸만 맞아도 사진을 찍어요</li>
<li>조건은 개발자나 서비스 제공자가 바꿀 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/#snapshotting">Redis 공식 문서: 영속성 · 스냅샷</a> · <a href="https://raw.githubusercontent.com/redis/redis/8.0/redis.conf">Redis 8.0 redis.conf</a> · <a href="https://raw.githubusercontent.com/redis/redis/8.0/src/server.c">Redis 8.0 server.c</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 사진을 찍는 동안에도 앱의 요청을 받나요?</summary>
<p>A. 네, 받아요. Redis는 자기를 복제한 자식 프로세스를 만들고(fork) 사진 쓰기는 자식에게 맡긴 채 계속 요청을 처리해요. 다만 데이터가 아주 크면 자식을 만드는 순간 몇 밀리초에서 1초쯤 응답이 멈출 수 있어요.</p>
<p>참고: <a href="https://redis.io/docs/latest/commands/bgsave/">Redis 공식 문서: BGSAVE</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/#rdb-disadvantages">Redis 공식 문서: 영속성 · RDB의 단점</a></p>
</details>
</aside>
</div>

<div class="slide-with-question">
<section class="slide">
<h3>사진 뒤에 받은 반납은 정전 때 사라져요</h3>
<svg class="dg" viewBox="0 0 400 574" role="img" aria-label="해님 책 기록을 책상 기록(Redis 메모리)과 사진 속 기록(디스크의 파일) 두 칸으로 보여 줘요. 1 Redis가 대출 중인 책상을 사진에 담아 책상과 사진 모두 대출 중이에요. 2 Redis가 반납을 책상 기록에만 적어 책상은 반납 완료가 되고 사진은 대출 중 그대로예요. 3 새 사진을 찍기 전에 정전이 나 책상 기록이 지워져요. 4 전기가 돌아와 Redis가 다시 시작해요. 5 Redis가 사진을 읽어 사진 값을 책상으로 가져와요. 그래서 반납했는데 대출 중으로 돌아가요.">
<defs><marker id="p4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line dash" d="M76,90 L76,142 M76,174 L76,240 M76,272 L76,338 M76,370 L76,500"/>
<path class="line dash" d="M332,90 L332,142 M332,174 L332,500"/>
<circle class="box" cx="76" cy="20" r="18"/><use class="ic" href="#i-desk" x="64" y="8" width="24" height="24"/>
<circle class="kafka" cx="332" cy="20" r="18"/><use class="ic" href="#i-camera" x="320" y="8" width="24" height="24"/>
<text class="big" x="76" y="54">책상 기록</text><text class="big" x="332" y="54">사진 속 기록</text>
<text class="small" x="76" y="74">Redis 메모리</text><text class="small" x="332" y="74">디스크의 파일</text>
<text class="chip" x="204" y="106">① Redis가 대출 중인</text><text class="chip" x="204" y="124">책상을 사진에 담아요</text>
<rect class="box" x="8" y="142" width="136" height="32" rx="8"/><text class="chip" x="76" y="158">대출 중</text>
<rect class="box" x="272" y="142" width="120" height="32" rx="8"/><text class="chip" x="332" y="158">대출 중</text>
<text class="chip" x="204" y="204">② Redis가 반납을</text><text class="chip" x="204" y="222">책상에만 적어요</text>
<rect class="new" x="8" y="240" width="136" height="32" rx="8"/><text class="chip" x="76" y="256">반납 완료</text>
<text class="chip" x="204" y="302">③ 새 사진 전에</text><text class="chip" x="204" y="320">정전이 나 지워져요</text>
<rect class="line dash" x="8" y="338" width="136" height="32" rx="8"/><text class="small" x="76" y="354">기록 없음</text>
<text class="small" x="366" y="311">그대로</text>
<text class="chip" x="204" y="400">④ 전기가 돌아와</text><text class="chip" x="204" y="418">Redis가 다시 시작해요</text>
<text class="chip" x="204" y="454">⑤ Redis가</text><text class="chip" x="204" y="472">사진을 읽어요</text>
<rect class="bad" x="8" y="500" width="136" height="32" rx="8"/><text class="chip" x="76" y="516">대출 중</text>
<rect class="box" x="272" y="500" width="120" height="32" rx="8"/><text class="chip" x="332" y="516">대출 중</text>
<path class="line" d="M270,516 L148,516" marker-end="url(#p4)"/>
<text class="chip" x="208" y="500">사진 값</text>
<text class="alert" x="200" y="556">반납했는데 대출 중으로 돌아가요</text>
</svg>
<ol class="steps">
<li>사진은 나중에 바뀐 값을 안 따라가요</li>
<li>다시 켠 Redis는 반납한 사실을 몰라요</li>
</ol>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 정상적으로 껐다 켜도 사라지나요?</summary>
<p>A. 사진 조건(save)이 설정돼 있으면 Redis는 종료 신호(SIGINT·SIGTERM)를 받았을 때 기본으로 끄기 직전에 사진을 한 번 찍어요. 그래서 이렇게 정상 종료하면 다시 켰을 때 끄기 직전 상태로 돌아와요. 사진 조건이 없거나 종료 옵션에 nosave를 정해 두면 찍지 않아요.</p>
<p>참고: <a href="https://raw.githubusercontent.com/redis/redis/8.0/redis.conf">Redis 8.0 redis.conf · shutdown-on-sigterm</a></p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">대출 일지(AOF): 바뀐 일을 이어 적어요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>AOF는 대출과 반납을 순서대로 적어요</h3>
<svg class="dg" viewBox="0 0 400 356" role="img" aria-label="위아래 두 칸에서 책상(Redis)과 디스크의 AOF 일지 파일을 같은 자리에 둔 그림. 위는 켜져 있는 동안이에요. Redis가 해님 책의 대출과 반납처럼 값을 바꾼 명령을 일지에 순서대로 덧붙여요. 아래는 다시 켠 뒤예요. Redis가 디스크의 일지에 적힌 대출, 반납을 순서대로 다시 처리해 책상의 해님 책은 반납 완료가 돼요. AOF는 Append Only File의 줄임말이고 기본은 꺼짐이에요.">
<defs><marker id="p7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="154" rx="12"/>
<text class="label center" x="200" y="28">켜져 있는 동안</text>
<path class="line" d="M92,76 L300,76" marker-end="url(#p7)"/><text class="chip" x="196" y="60">바꾼 명령을 덧붙여요</text>
<circle class="box" cx="60" cy="76" r="28"/><use class="ic" href="#i-desk" x="42" y="58" width="36" height="36"/>
<circle class="kafka" cx="332" cy="76" r="28"/><use class="ic" href="#i-book" x="314" y="58" width="36" height="36"/>
<circle class="box" cx="370" cy="96" r="14"/><use class="ic" href="#i-disk" x="361" y="87" width="18" height="18"/>
<text class="chip" x="60" y="124">책상</text><text class="chip" x="332" y="124">AOF 일지</text><text class="small" x="332" y="144">디스크의 파일</text>
<text class="chip" x="196" y="104">해님 책: 대출 → 반납</text>
<rect class="line" x="6" y="172" width="388" height="154" rx="12"/>
<text class="label center" x="200" y="194">다시 켠 뒤</text>
<path class="line" d="M300,242 L94,242" marker-end="url(#p7)"/><text class="chip" x="196" y="226">일지대로 다시 처리해요</text>
<circle class="new" cx="60" cy="242" r="28"/><use class="ic" href="#i-desk" x="42" y="224" width="36" height="36"/>
<circle class="kafka" cx="332" cy="242" r="28"/><use class="ic" href="#i-book" x="314" y="224" width="36" height="36"/>
<circle class="box" cx="370" cy="262" r="14"/><use class="ic" href="#i-disk" x="361" y="253" width="18" height="18"/>
<text class="chip" x="60" y="288">책상</text><text class="chip" x="332" y="290">AOF 일지</text><text class="small" x="332" y="310">디스크의 파일</text>
<text class="chip" x="196" y="270">대출 → 반납 순서로</text>
<text class="big" x="60" y="308">반납 완료</text>
<text class="small" x="200" y="346">AOF = Append Only File · 기본은 꺼짐</text>
</svg>
<ol class="steps">
<li>AOF는 개발자가 appendonly 설정에서 켜요</li>
<li>일지에는 바뀐 일이 순서대로 남아요</li>
<li>디스크의 일지에 적힌 데까지 되살아나요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/#append-only-file">Redis 공식 문서: 영속성 · AOF</a> · <a href="https://raw.githubusercontent.com/redis/redis/8.0/redis.conf">Redis 8.0 redis.conf</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 일지가 계속 쌓이면 파일이 너무 커지지 않나요?</summary>
<p>A. 커지면 Redis가 일지를 다시 써서 줄여요. 지금 상태를 담은 새 일지를 뒤에서 만들고 다 되면 옛 일지와 바꿔요(AOF 다시 쓰기). Redis 8.0 기본 설정에서는 일지가 64MB 이상이고 지난번 다시 쓴 뒤보다 두 배가 되면 자동으로 해요.</p>
<p>참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/#log-rewriting">Redis 공식 문서: 영속성 · 일지 다시 쓰기</a> · <a href="https://raw.githubusercontent.com/redis/redis/8.0/redis.conf">Redis 8.0 redis.conf · auto-aof-rewrite</a></p>
</details>
</aside>
</div>

<section class="slide">
<h3>Redis가 답해도 디스크에는 아직 없을 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 750" role="img" aria-label="앱과 Redis와 디스크의 AOF 일지를 두고 두 방식을 위아래로 비교한 그림. 위 1초마다(everysec)는 appendfsync의 기본값으로 Redis가 1초마다 일지를 디스크에 남겨요(fsync). 1 앱이 Redis에 반납을 적어 달라고 요청하고 2 Redis가 디스크에 남기기를 기다리지 않고 앱에 답해요. 3 정전이 나요. 4 Redis가 다음 차례의 남기기(fsync)를 못 해 반납이 디스크의 일지에 남지 못해요. 그래서 답한 반납도 최근 1초쯤은 사라질 수 있어요. 아래 매번(always)은 아주 느려요. 1 앱이 반납을 요청하고 2 Redis가 먼저 반납을 디스크의 일지에 남긴 뒤 3 앱에 답해요. 셋째 값 no는 디스크에 남기는 때를 운영체제에 맡겨요.">
<defs><marker id="p6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="box" cx="52" cy="24" r="22"/><use class="ic" href="#i-user" x="38" y="10" width="28" height="28"/>
<circle class="kafka" cx="200" cy="24" r="22"/><use class="ic" href="#i-desk" x="186" y="10" width="28" height="28"/>
<circle class="kafka" cx="348" cy="24" r="22"/><use class="ic" href="#i-book" x="334" y="10" width="28" height="28"/>
<circle class="box" cx="380" cy="36" r="13"/><use class="ic" href="#i-disk" x="372" y="28" width="16" height="16"/>
<text class="big" x="52" y="66">앱</text><text class="big" x="200" y="66">Redis</text><text class="big" x="348" y="66">AOF 일지</text>
<text class="small" x="348" y="84">디스크의 파일</text>
<rect class="line" x="8" y="102" width="384" height="346" rx="12"/>
<text class="label center" x="200" y="124">1초마다 (everysec) · 설정 기본값</text>
<path class="line dash" d="M52,144 L52,406 M200,144 L200,406 M348,144 L348,406"/>
<text class="chip" x="126" y="160">① 앱이 반납을</text><text class="chip" x="126" y="178">요청해요</text>
<path class="line" d="M56,194 L196,194" marker-end="url(#p6)"/>
<text class="chip" x="126" y="230">② Redis가</text><text class="chip" x="126" y="248">앱에 답해요</text>
<path class="line" d="M196,264 L56,264" marker-end="url(#p6)"/>
<text class="chip" x="126" y="300">③ 정전이 나요</text>
<text class="chip" x="274" y="336">④ Redis가 1초마다</text><text class="chip" x="274" y="354">하던 남기기(fsync)를</text><text class="chip" x="274" y="372">못 해요</text>
<path class="line dash" d="M204,396 L262,396"/>
<circle class="bad" cx="274" cy="396" r="11"/><text class="chip" x="274" y="396">✕</text>
<text class="alert" x="200" y="428">답한 반납도 최근 1초쯤은 사라질 수 있어요</text>
<rect class="line" x="8" y="462" width="384" height="252" rx="12"/>
<text class="label center" x="200" y="484">매번 (always) · 아주 느려요</text>
<path class="line dash" d="M52,504 L52,706 M200,504 L200,706 M348,504 L348,706"/>
<text class="chip" x="126" y="520">① 앱이 반납을</text><text class="chip" x="126" y="538">요청해요</text>
<path class="line" d="M56,554 L196,554" marker-end="url(#p6)"/>
<text class="chip" x="274" y="590">② Redis가 일지를</text><text class="chip" x="274" y="608">디스크에 남겨요</text>
<path class="line" d="M204,624 L344,624" marker-end="url(#p6)"/>
<text class="chip" x="126" y="660">③ Redis가</text><text class="chip" x="126" y="678">앱에 답해요</text>
<path class="line" d="M196,694 L56,694" marker-end="url(#p6)"/>
<text class="small" x="200" y="736">셋째 값 no는 남기는 때를 운영체제에 맡겨요</text>
</svg>
<ol class="steps">
<li>기본은 Redis가 디스크를 안 기다리고 답해요</li>
<li>반납을 디스크에 남기기 전엔 정전에 약해요</li>
<li>남길 때는 설정(appendfsync)으로 골라요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/#how-durable-is-the-append-only-file">Redis 공식 문서: 영속성 · AOF의 내구성</a> · <a href="https://raw.githubusercontent.com/redis/redis/8.0/src/aof.c">Redis 8.0 aof.c</a> · <a href="https://raw.githubusercontent.com/redis/redis/8.0/src/server.c">Redis 8.0 server.c</a></p>
</section>

<section class="slide">
<h3>RDB와 AOF는 남기는 것과 잃는 범위가 달라요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="RDB와 AOF를 같은 두 기준으로 나란히 비교한 그림. 왼쪽 RDB는 한 시점의 값 전체를 남겨요. 정상 종료 없이 멈추면 마지막 사진 뒤의 변경을 잃어요. 오른쪽 AOF는 값을 바꾼 명령을 순서대로 남겨요. appendfsync의 기본값인 everysec에서는 정전 때 최근 1초쯤의 변경을 잃을 수 있어요.">
<rect class="line" x="8" y="7" width="186" height="256" rx="12"/>
<text class="label center" x="101" y="32">RDB 사진</text>
<circle class="kafka" cx="101" cy="76" r="28"/><use class="ic" href="#i-camera" x="83" y="58" width="36" height="36"/>
<text class="small" x="101" y="127">남기는 것</text>
<rect class="box" x="18" y="142" width="166" height="34" rx="8"/><text class="chip" x="101" y="159">한 시점의 값 전체</text>
<text class="small" x="101" y="195">정전 때 잃는 것</text>
<rect class="bad" x="18" y="210" width="166" height="34" rx="8"/><text class="chip" x="101" y="227">마지막 사진 뒤의 변경</text>
<rect class="line" x="206" y="7" width="186" height="256" rx="12"/>
<text class="label center" x="299" y="32">AOF 일지</text>
<circle class="kafka" cx="299" cy="76" r="28"/><use class="ic" href="#i-book" x="281" y="58" width="36" height="36"/>
<text class="small" x="299" y="127">남기는 것</text>
<rect class="box" x="216" y="142" width="166" height="34" rx="8"/><text class="chip" x="299" y="159">바꾼 명령을 순서대로</text>
<text class="small" x="299" y="195">정전 때 잃는 것</text>
<rect class="bad" x="216" y="210" width="166" height="34" rx="8"/><text class="chip" x="299" y="227">1초쯤 (everysec)</text>
</svg>
<ol class="steps">
<li>RDB는 마지막 사진 뒤의 변경을 잃어요</li>
<li>everysec는 appendfsync 기본값이에요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/#rdb-disadvantages">Redis 공식 문서: 영속성 · RDB의 단점</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/#aof-advantages">Redis 공식 문서: 영속성 · AOF의 장점</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 못 채우는 값은 저장해서 지켜요</h2>

<section class="slide">
<h3>서고에서 못 채우는 값은 저장을 켜요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="디스크 저장을 언제 켜고 언제 꺼도 되는지 나눈 판단 카드. 왼쪽 RDB나 AOF 저장을 켜는 경우는 서고(DB)에 원본이 없는데 다시 켠 뒤에도 필요한 값이에요. 예는 책상에만 둔 대출 기록이에요. 오른쪽 저장을 꺼도 되는 경우는 서고(DB)에서 다시 채울 수 있는 캐시로만 쓸 때예요. 예는 책 소개예요.">
<rect class="line" x="8" y="7" width="186" height="206" rx="12"/>
<text class="label center" x="101" y="32">RDB나 AOF를 켜요</text>
<circle class="kafka" cx="101" cy="82" r="32"/><use class="ic" href="#i-disk" x="81" y="62" width="40" height="40"/>
<text class="big" x="101" y="140">원본 없는 값</text>
<text class="small" x="101" y="166">다시 켠 뒤에도 필요</text>
<text class="chip" x="101" y="192">예: 대출 기록</text>
<rect class="line" x="206" y="7" width="186" height="206" rx="12"/>
<text class="label center" x="299" y="32">꺼도 돼요</text>
<circle class="box" cx="299" cy="82" r="32"/><use class="ic" href="#i-stack" x="279" y="62" width="40" height="40"/>
<text class="big" x="299" y="140">캐시로만</text>
<text class="small" x="299" y="166">서고에서 다시 채움</text>
<text class="chip" x="299" y="192">예: 책 소개</text>
</svg>
<ol class="steps">
<li>못 채우는 값은 개발자가 저장 설정을 켜요</li>
<li>켜도 최근에 바뀐 값은 잃을 수 있어요</li>
<li>조금도 못 잃는 값은 DB에 둬요</li>
</ol>
<p class="more">서버를 한 대 더 두고 따라 적게 할 때(복제) 저장을 꺼도 되는지는 <a href="{{ '/2026/11/29/redis-replication/' | relative_url }}">4편</a>에서 봐요 · 캐시는 <a href="{{ '/2026/11/16/why-cache/' | relative_url }}">1편</a> · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/">Redis 공식 문서: 영속성</a></p>
</section>

<section class="slide">
<h3>사진 뒤 바뀐 값도 남기려면 둘 다 켜요</h3>
<svg class="dg" viewBox="0 0 400 352" role="img" aria-label="같은 RDB와 AOF 아이콘으로 선택을 비교한 그림. 위 왼쪽 RDB만은 RDB만 켜고 AOF는 꺼서 마지막 사진 뒤 바뀐 값은 잃어도 될 때 써요. 위 오른쪽 둘 다 켜기는 RDB와 AOF를 모두 켜서 사진 뒤 바뀐 값을 일지에 남은 데까지 되살려요. 아래는 AOF만 켜는 선택으로 공식 문서가 권하지 않아요. 가끔 찍은 RDB 사진이 있으면 백업에 좋고, 큰 데이터는 RDB 파일로 켤 때가 AOF보다 빠르고, AOF에 버그가 있을 때도 대비할 수 있기 때문이에요.">
<rect class="line" x="8" y="7" width="186" height="196" rx="12"/>
<text class="label center" x="101" y="32">RDB만</text>
<circle class="kafka" cx="66" cy="86" r="26"/><use class="ic" href="#i-camera" x="48" y="68" width="36" height="36"/>
<circle class="line dash" cx="136" cy="86" r="26"/><use class="ic" href="#i-book" x="118" y="68" width="36" height="36"/>
<text class="chip" x="66" y="128">RDB</text><text class="chip" x="136" y="128">AOF 끔</text>
<text class="chip" x="101" y="160">사진 뒤 바뀐 값:</text><text class="chip" x="101" y="182">잃어도 됨</text>
<rect class="line" x="206" y="7" width="186" height="196" rx="12"/>
<text class="label center" x="299" y="32">둘 다 켜기</text>
<circle class="kafka" cx="264" cy="86" r="26"/><use class="ic" href="#i-camera" x="246" y="68" width="36" height="36"/>
<circle class="kafka" cx="334" cy="86" r="26"/><use class="ic" href="#i-book" x="316" y="68" width="36" height="36"/>
<text class="chip" x="264" y="128">RDB</text><text class="chip" x="334" y="128">AOF</text>
<text class="chip" x="299" y="160">사진 뒤 바뀐 값:</text><text class="chip" x="299" y="182">일지에 남은 데까지</text>
<rect class="line" x="8" y="215" width="384" height="130" rx="12"/>
<text class="alert" x="200" y="238">AOF만 켜기는 공식 문서가 권하지 않아요</text>
<text class="chip" x="200" y="262">가끔 찍은 RDB 사진이 좋은 이유</text>
<rect class="box" x="16" y="278" width="76" height="36" rx="8"/><text class="chip" x="54" y="296">백업</text>
<rect class="box" x="100" y="278" width="170" height="36" rx="8"/><text class="chip" x="185" y="296">RDB로 켜면 더 빠름</text>
<rect class="box" x="278" y="278" width="106" height="36" rx="8"/><text class="chip" x="331" y="296">AOF 버그 대비</text>
<text class="small" x="185" y="332">큰 데이터 · AOF와 비교</text>
</svg>
<ol class="steps">
<li>둘 다 켠 Redis는 다시 켤 때 AOF를 읽어요</li>
<li>RDB 파일보다 AOF가 더 빠짐없어서예요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/#ok-so-what-should-i-use">Redis 공식 문서: 영속성 · 무엇을 써야 할까</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/#rdb-advantages">RDB의 장점</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/#interactions-between-aof-and-rdb-persistence">AOF와 RDB를 함께 쓸 때</a></p>
</section>

<section class="slide">
<h3>실수로 지운 기록은 다른 곳에 둔 사본에서 찾아요</h3>
<svg class="dg" viewBox="0 0 400 366" role="img" aria-label="위아래 두 칸으로 저장과 백업을 비교한 그림. 위는 해님 책의 대출 기록을 실수로 지운 뒤의 저장 파일이에요. Redis는 AOF 일지에 삭제를 적고, RDB 사진을 새로 찍으면 지운 결과가 담겨요. 삭제가 반영된 파일에는 대출 기록이 없어요. 아래는 지우기 전에 해 둔 백업이에요. 1 개발자가 예약한 작업이 RDB 파일을 날짜별로 복사해요. 2 하루 1번 이상 그 사본을 Redis 컴퓨터 밖의 다른 컴퓨터로 옮겨요. 지우기 전에 만든 사본에는 해님 책이 대출 중이라고 남아 있어요. 사본을 같은 컴퓨터에만 두면 그 컴퓨터가 고장 날 때 함께 잃어요. 하루 1번 이상 밖으로 옮기는 것은 Redis 공식 문서의 권장이에요.">
<defs><marker id="p8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="8" y="7" width="384" height="136" rx="12"/>
<text class="label center" x="200" y="30">저장: 실수로 지운 뒤</text>
<circle class="bad" cx="76" cy="70" r="24"/><use class="ic" href="#i-book" x="60" y="54" width="32" height="32"/>
<circle class="bad" cx="214" cy="70" r="24"/><use class="ic" href="#i-camera" x="198" y="54" width="32" height="32"/>
<text class="chip" x="76" y="108">AOF 일지</text><text class="small" x="76" y="128">Redis가 삭제를 적음</text>
<text class="chip" x="214" y="108">RDB 사진</text><text class="small" x="214" y="128">새로 찍으면 삭제 반영</text>
<text class="big" x="340" y="76">기록 없음</text>
<rect class="line" x="8" y="153" width="384" height="206" rx="12"/>
<text class="label center" x="200" y="176">백업: 지우기 전에 만든 사본</text>
<circle class="kafka" cx="56" cy="214" r="24"/><use class="ic" href="#i-camera" x="40" y="198" width="32" height="32"/>
<circle class="new" cx="200" cy="214" r="24"/><use class="ic" href="#i-copy" x="184" y="198" width="32" height="32"/>
<circle class="new" cx="340" cy="214" r="24"/><use class="ic" href="#i-copy" x="324" y="198" width="32" height="32"/>
<path class="line" d="M84,214 L172,214" marker-end="url(#p8)"/><text class="chip" x="128" y="197">① 복사</text>
<path class="line" d="M228,214 L312,214" marker-end="url(#p8)"/><text class="chip" x="270" y="197">② 옮김</text>
<text class="chip" x="56" y="252">RDB 파일</text><text class="chip" x="200" y="252">날짜별 사본</text><text class="chip" x="340" y="252">다른 컴퓨터</text>
<text class="chip" x="200" y="278">① 개발자가 예약한 작업이 날짜별로 복사해요</text>
<text class="chip" x="200" y="299">② 하루 1번 이상 사본을 밖으로 옮겨요 (공식 권장)</text>
<text class="alert" x="200" y="320">같은 컴퓨터에만 두면 고장 때 함께 잃어요</text>
<text class="big" x="200" y="343">사본의 해님 책: 대출 중</text>
</svg>
<ol class="steps">
<li>실수로 지우면 그 삭제도 저장돼요</li>
<li>저장은 삭제도 따라가고 백업은 옛 값을 남겨요</li>
<li>백업으로 되살리면 복사 뒤 바뀐 값은 빠져요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/#backing-up-redis-data">Redis 공식 문서: 영속성 · 백업</a></p>
</section>
</div>
</div>
