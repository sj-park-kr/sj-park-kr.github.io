---
layout: post
title: "Redis 메모리가 차면 어떤 키가 사라질까? 도서관 책상으로 보는 퇴출 정책"
description: "캐시의 메모리 한도(maxmemory)를 넘으면 Redis가 어떤 키를 퇴출하는지, 만료와 퇴출의 차이, LRU와 LFU의 선택 기준, 지울 후보가 없을 때의 동작을 그림으로 설명합니다."
date: 2026-12-01 23:20:00 +0900
series: redis
episode: 11
summary: "새 책을 펼칠 자리가 모자라면 어떤 책을 치울까요? Redis는 메모리 한도를 넘으면 정해 둔 규칙에 따라 키를 지우거나 새 데이터를 담는 요청을 거절해요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). i-book=book-open, i-desk=lamp-desk, i-stack=library-big, i-x=circle-x, i-check=circle-check. 라이선스: assets/icons/LICENSE-lucide.txt -->
<symbol id="i-stack" viewBox="0 0 24 24"><rect width="8" height="18" x="3" y="3" rx="1"/><path d="M7 3v18"/><path d="M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z"/></symbol>
<symbol id="i-desk" viewBox="0 0 24 24"><path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/><path d="m14.207 4.793-3.414 3.414"/><path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/></symbol>
<symbol id="i-book" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-hourglass" viewBox="0 0 24 24"><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM9 12l2 2 4-4"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM15 9l-6 6M9 9l6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">자리: 기한이 남은 책으로도 책상이 꽉 차요</h2>

<section class="slide">
<h3>기한이 남은 책도 자리를 차지해요</h3>
<svg class="dg" viewBox="0 0 400 205" role="img" aria-label="책상 위에 지도책과 새 도감이 펼쳐져 있다. 두 책 모두 내일까지 보관하고 싶은데 책상에 별자리책을 펼 자리가 없다.">
<rect class="line" x="5" y="5" width="252" height="185" rx="12"/><text class="label center" x="131" y="30">책상 위</text><circle class="box" cx="69" cy="79" r="23"/><use class="ic" href="#i-book" x="54.05" y="64.05" width="29.900000000000002" height="29.900000000000002"/><text class="chip" x="69" y="118">지도책</text><circle class="box" cx="191" cy="79" r="23"/><use class="ic" href="#i-book" x="176.05" y="64.05" width="29.900000000000002" height="29.900000000000002"/><text class="chip" x="191" y="118">새 도감</text><text class="small" x="131" y="162">보관 기한은 둘 다 내일까지</text><rect class="line" x="265" y="5" width="130" height="185" rx="12"/><text class="label center" x="330" y="30">새로 온 책</text><circle class="new" cx="330" cy="79" r="23"/><use class="ic" href="#i-book" x="315.05" y="64.05" width="29.900000000000002" height="29.900000000000002"/><text class="chip" x="330" y="118">별자리책</text><text class="alert" x="330" y="162">빈자리 없음</text>
</svg>
<ol class="steps">
<li>앱은 자주 찾는 책의 복사본을 책상(Redis)에 둬요</li>
<li>기한 안에 복사본이 몰리면 메모리가 모자라요</li>
</ol>
</section>

<section class="slide">
<h3>한도를 넘으면 복사본을 치워 자리를 내요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="같은 크기의 책 두 권을 놓는 책상 예시. 퇴출 전에는 지도책과 새 도감이 있고 퇴출 뒤에는 새 도감이 빠져 별자리책을 보관할 수 있다.">
<rect class="line" x="5" y="5" width="390" height="125" rx="12"/><text class="label center" x="200" y="28">자리 정리 전</text><circle class="box" cx="102.5" cy="67" r="23"/><use class="ic" href="#i-book" x="87.55" y="52.05" width="29.900000000000002" height="29.900000000000002"/><text class="chip" x="102.5" y="108">지도책</text>
<circle class="bad" cx="297.5" cy="67" r="23"/><use class="ic" href="#i-book" x="282.55" y="52.05" width="29.900000000000002" height="29.900000000000002"/><text class="chip" x="297.5" y="108">새 도감</text><rect class="line" x="5" y="138" width="390" height="125" rx="12"/><text class="label center" x="200" y="161">새 도감을 치운 뒤</text><circle class="box" cx="102.5" cy="200" r="23"/><use class="ic" href="#i-book" x="87.55" y="185.05" width="29.900000000000002" height="29.900000000000002"/><text class="chip" x="102.5" y="241">지도책</text>
<circle class="new" cx="297.5" cy="200" r="23"/><use class="ic" href="#i-book" x="282.55" y="185.05" width="29.900000000000002" height="29.900000000000002"/><text class="chip" x="297.5" y="241">별자리책</text>
</svg>
<ol class="steps">
<li>책상 한도(maxmemory)는 메모리 크기로 정해요</li>
<li>한도를 넘으면 Redis는 정한 규칙에 따라 키를 지워요</li>
<li>이렇게 자리를 내는 일을 퇴출(eviction)이라 해요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/reference/eviction/">Redis 공식 문서 · 메모리 한도와 키 퇴출</a></p>
</section>

</div>

<div class="slide-group">
<h2 class="slide-group-title">기준: 같은 책도 지우는 이유가 달라요</h2>

<section class="slide">
<h3>만료는 기한을 보고 퇴출은 자리를 봐요</h3>
<svg class="dg" viewBox="0 0 400 190" role="img" aria-label="같은 지도책이 왼쪽에서는 보관 기한이 끝나 만료되고 오른쪽에서는 기한이 남았지만 메모리 한도를 넘어 퇴출 대상으로 선택된다.">
<rect class="line" x="5" y="5" width="192" height="178" rx="12"/><text class="label center" x="101" y="29">만료</text><circle class="box" cx="101" cy="76" r="29"/><use class="ic" href="#i-hourglass" x="82.15" y="57.15" width="37.7" height="37.7"/><text class="big" x="101" y="129">지도책 기한 끝</text><text class="small" x="101" y="157">빈자리 있어도 사라짐</text>
<rect class="line" x="203" y="5" width="192" height="178" rx="12"/><text class="label center" x="299" y="29">퇴출</text><circle class="kafka" cx="299" cy="76" r="29"/><use class="ic" href="#i-desk" x="280.15" y="57.15" width="37.7" height="37.7"/><text class="big" x="299" y="129">책상 한도 초과</text><text class="small" x="299" y="157">기한 남은 지도책도 후보</text>
</svg>
<ol class="steps">
<li>보관 기한(TTL)이 끝난 키는 읽을 수 없어요</li>
<li>퇴출 규칙에 뽑힌 키는 기한 전에도 사라져요</li>
</ol>
</section>

<section class="slide">
<h3>마지막으로 본 때와 본 횟수는 달라요</h3>
<svg class="dg" viewBox="0 0 400 315" role="img" aria-label="지도책은 여러 번 봤지만 마지막으로 본 때는 어제다. 새 도감은 방금 처음 봤다. 둘이 후보라면 LRU는 지도책을, LFU는 새 도감을 치울 가능성이 크다. 횟수와 시간은 예시다.">
<rect class="line" x="5" y="5" width="390" height="132" rx="12"/><text class="label center" x="200" y="29">같은 두 권의 이용 기록</text><circle class="box" cx="105" cy="65" r="23"/><use class="ic" href="#i-book" x="90.05" y="50.05" width="29.900000000000002" height="29.900000000000002"/><text class="chip" x="105" y="104">지도책</text><circle class="box" cx="295" cy="65" r="23"/><use class="ic" href="#i-book" x="280.05" y="50.05" width="29.900000000000002" height="29.900000000000002"/><text class="chip" x="295" y="104">새 도감</text><text class="small" x="105" y="123">어제까지 여러 번</text><text class="small" x="295" y="123">방금 처음</text><rect class="line" x="5" y="145" width="191" height="162" rx="12"/><rect class="line" x="204" y="145" width="191" height="162" rx="12"/><text class="label center" x="100" y="170">최근성 (LRU)</text><text class="label center" x="300" y="170">빈도 (LFU)</text><circle class="bad" cx="100" cy="210" r="23"/><use class="ic" href="#i-book" x="85.05" y="195.05" width="29.900000000000002" height="29.900000000000002"/><text class="chip" x="100" y="249">지도책</text><circle class="bad" cx="300" cy="210" r="23"/><use class="ic" href="#i-book" x="285.05" y="195.05" width="29.900000000000002" height="29.900000000000002"/><text class="chip" x="300" y="249">새 도감</text><text class="small" x="100" y="281">본 지 오래됨</text><text class="small" x="300" y="281">드물게 봄</text>
</svg>
<ol class="steps">
<li>최근성(LRU)은 손이 오래 안 간 책을 골라요</li>
<li>빈도(LFU)는 드물게 찾는 책을 골라요</li>
<li>Redis는 일부 후보를 살펴 대략 골라요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/reference/eviction/#approximated-lru-algorithm">Redis 공식 문서 · LRU와 LFU의 근사 방식</a></p>
</section>

</div>

<div class="slide-group">
<h2 class="slide-group-title">후보: 어떤 책까지 치울지 정해요</h2>

<section class="slide">
<h3>기한표가 붙은 책만 후보로 삼을 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 272" role="img" aria-label="모든 키에서 고르는 allkeys-lru에서는 기한 없는 지도책과 기한 있는 새 도감 모두 후보이다. volatile-lru에서는 같은 두 권 중 기한 있는 새 도감만 후보다.">
<rect class="line" x="5" y="5" width="390" height="125" rx="12"/><text class="label center" x="200" y="28">모든 키에서 골라요 (allkeys-lru)</text><circle class="kafka" cx="102.5" cy="67" r="23"/><use class="ic" href="#i-book" x="87.55" y="52.05" width="29.900000000000002" height="29.900000000000002"/><text class="chip" x="102.5" y="108">지도책 · 후보</text>
<circle class="kafka" cx="297.5" cy="67" r="23"/><use class="ic" href="#i-book" x="282.55" y="52.05" width="29.900000000000002" height="29.900000000000002"/><text class="chip" x="297.5" y="108">새 도감 · 후보</text><rect class="line" x="5" y="138" width="390" height="125" rx="12"/><text class="label center" x="200" y="161">기한 있는 키에서 골라요 (volatile-lru)</text><circle class="box" cx="102.5" cy="200" r="23"/><use class="ic" href="#i-book" x="87.55" y="185.05" width="29.900000000000002" height="29.900000000000002"/><text class="chip" x="102.5" y="241">지도책 · 기한 없음</text>
<circle class="kafka" cx="297.5" cy="200" r="23"/><use class="ic" href="#i-book" x="282.55" y="185.05" width="29.900000000000002" height="29.900000000000002"/><text class="chip" x="297.5" y="241">새 도감 · 기한 있음 · 후보</text>
</svg>
<ol class="steps">
<li>allkeys-lru는 기한표가 없는 책도 치울 수 있어요</li>
<li>기한표로 후보를 좁힌 뒤 오래 안 본 책을 골라요</li>
</ol>
</section>

<section class="slide">
<h3>지울 후보가 없으면 새 책을 못 올려요</h3>
<svg class="dg" viewBox="0 0 400 190" role="img" aria-label="메모리 한도를 넘고 기한 있는 키만 지우도록 설정했지만 모든 책에 기한이 없다. 기존 지도책 읽기는 성공하고 새 별자리책 저장은 오류를 받는다.">
<rect class="line" x="5" y="5" width="192" height="178" rx="12"/><text class="label center" x="101" y="29">지도책 읽기</text><circle class="new" cx="101" cy="76" r="29"/><use class="ic" href="#i-check" x="82.15" y="57.15" width="37.7" height="37.7"/><text class="big" x="101" y="129">기존 값 반환</text><text class="small" x="101" y="157">책상에 그대로 있음</text>
<rect class="line" x="203" y="5" width="192" height="178" rx="12"/><text class="label center" x="299" y="29">별자리책 저장</text><circle class="bad" cx="299" cy="76" r="29"/><use class="ic" href="#i-x" x="280.15" y="57.15" width="37.7" height="37.7"/><text class="big" x="299" y="129">쓰기 오류</text><text class="small" x="299" y="157">치울 후보 없음</text>
</svg>
<ol class="steps">
<li>기한 있는 키만 치우는데 모두 기한이 없다고 해 봐요</li>
<li>한도를 넘으면 새 값을 담는 명령은 오류가 나요</li>
<li>아예 치우지 않는 규칙(noeviction)도 이때처럼 동작해요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/develop/reference/eviction/#eviction-policies">Redis 공식 문서 · 퇴출 정책별 동작</a></p>
</section>

</div>

<div class="slide-group">
<h2 class="slide-group-title">선택: 치운 뒤 어디서 다시 읽을지 봐요</h2>

<section class="slide">
<h3>원본이 있으면 복사본을 다시 만들 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="퇴출된 새 도감을 다시 요청받은 앱이 서가의 원본에서 내용을 읽어 책상에 새 복사본을 놓는다.">
<rect class="line" x="5" y="5" width="390" height="186" rx="12"/><circle class="box" cx="74" cy="80" r="30"/><use class="ic" href="#i-stack" x="54.5" y="60.5" width="39" height="39"/><circle class="kafka" cx="324" cy="80" r="30"/><use class="ic" href="#i-desk" x="304.5" y="60.5" width="39" height="39"/><text class="big" x="74" y="139">서가 원본</text><text class="big" x="324" y="139">책상 복사본</text><defs><marker id="ev-copy" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line" d="M111,80 L284,80" marker-end="url(#ev-copy)"/>
<circle class="packet" r="5"><animateMotion dur="2s" repeatCount="indefinite" path="M111,80 L284,80"/></circle><text class="chip" x="196" y="57">앱이 새 도감을 복사해요</text>
</svg>
<ol class="steps">
<li>다시 요청받은 앱은 책상에 없으면 서가(DB)를 찾아요</li>
<li>인기 책이 자꾸 밀려나면 원본을 읽는 일이 늘어요</li>
</ol>
<p class="more">캐시를 다시 채우는 흐름은 <a href="{{ '/2026/11/16/why-cache/' | relative_url }}">1편 캐시</a>에서 봐요</p>
</section>

<section class="slide">
<h3>유일한 대출 기록은 퇴출 대상에서 빼요</h3>
<svg class="dg" viewBox="0 0 400 190" role="img" aria-label="책 소개는 서가에 원본이 있는 복사본이라 캐시 책상에서 치울 수 있다. 대출 기록은 여기만 있다고 가정하고 퇴출하지 않는 별도 Redis에 보관한다.">
<rect class="line" x="5" y="5" width="192" height="178" rx="12"/><text class="label center" x="101" y="29">캐시용 Redis</text><circle class="kafka" cx="101" cy="76" r="29"/><use class="ic" href="#i-book" x="82.15" y="57.15" width="37.7" height="37.7"/><text class="big" x="101" y="129">책 소개 복사본</text><text class="small" x="101" y="157">원본에서 다시 읽음</text>
<rect class="line" x="203" y="5" width="192" height="178" rx="12"/><text class="label center" x="299" y="29">기록용 Redis</text><circle class="box" cx="299" cy="76" r="29"/><use class="ic" href="#i-desk" x="280.15" y="57.15" width="37.7" height="37.7"/><text class="big" x="299" y="129">유일한 대출 기록</text><text class="small" x="299" y="157">퇴출하지 않도록 설정</text>
</svg>
<ol class="steps">
<li>다른 곳에 없는 기록을 치우면 복구할 원본이 없어요</li>
<li>캐시와 기록은 용도별로 Redis를 나눌 수 있어요</li>
<li>기록용 책상도 새 쓰기를 받을 공간이 필요해요</li>
</ol>
<p class="more">서버 재시작에 대비해 기록을 남기는 법은 <a href="{{ '/2026/11/25/redis-persistence/' | relative_url }}">3편 저장</a>에서 봐요</p>
</section>

</div>
</div>
