---
layout: post
title: "Redis 서버가 멈추면 어떻게 될까? 복사 책상으로 보는 복제와 Sentinel"
description: "Redis 복제(replica)가 왜 필요하고 어떻게 동작하는지, 비동기 복제라 생기는 데이터 손실과 옛값 읽기, Sentinel 장애 전환(failover) 순서와 복제를 백업으로 믿으면 안 되는 이유를 그림으로 설명합니다."
date: 2026-11-29 15:00:00 +0900
series: redis
episode: 4
summary: "복제는 복사 책상이 대표 책상의 기록을 따라 적는 일이에요. 대표 책상이 멈추면 지킴이(Sentinel)들이 복사 책상 하나를 새 대표로 세워요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-desk=lamp-desk, i-stack=library-big, i-trash=trash-2, i-outage=zap-off -->
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-desk" viewBox="0 0 24 24"><path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/><path d="m14.207 4.793-3.414 3.414"/><path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/></symbol>
<symbol id="i-stack" viewBox="0 0 24 24"><rect width="8" height="18" x="3" y="3" rx="1"/><path d="M7 3v18"/><path d="M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z"/></symbol>
<symbol id="i-trash" viewBox="0 0 24 24"><path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></symbol>
<symbol id="i-outage" viewBox="0 0 24 24"><path d="M10.513 4.856 13.12 2.17a.5.5 0 0 1 .86.46l-1.377 4.317"/><path d="M15.656 10H20a1 1 0 0 1 .78 1.63l-1.72 1.773"/><path d="M16.273 16.273 10.88 21.83a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14H4a1 1 0 0 1-.78-1.63l4.507-4.643"/><path d="m2 2 20 20"/></symbol>
<symbol id="i-eye" viewBox="0 0 24 24"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 책상이 한 대면 같이 멈춰요</h2>

<section class="slide">
<h3>책상이 한 대면 멈춘 동안 답을 못 해요</h3>
<svg class="dg" viewBox="0 0 400 195" role="img" aria-label="학생(앱)이 한 대뿐인 공용 책상(Redis)에 대출 기록을 묻지만 책상이 멈춰서 답을 받지 못하는 그림">
<defs><marker id="r1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<text class="chip" x="200" y="62">해님 책 빌려 갔나요?</text>
<path class="line dash" d="M116,86 L280,86" marker-end="url(#r1)"/>
<circle class="box" cx="70" cy="86" r="36"/><use class="ic" href="#i-user" x="46" y="62" width="48" height="48"/>
<text class="big" x="70" y="146">학생</text><text class="small" x="70" y="168">앱</text>
<circle class="bad blink" cx="326" cy="86" r="40"/><use class="ic" href="#i-outage" x="302" y="62" width="48" height="48"/>
<text class="big" x="326" y="146">공용 책상</text><text class="small" x="326" y="168">Redis</text>
<text class="alert" x="200" y="112">답이 없어요</text>
</svg>
<ol class="steps">
<li>책상(Redis 서버)이 멈추면 값을 못 읽어요</li>
<li>새 기록도 Redis에 적을 수 없어요</li>
</ol>
</section>

<section class="slide">
<h3>디스크 기록만으로는 켜질 때까지 기다려요</h3>
<svg class="dg" viewBox="0 0 400 306" role="img" aria-label="위아래 비교 그림. 위는 책상이 한 대라 멈춘 뒤 다시 켜지고 디스크 기록을 읽어 올 때까지 답을 못 해요. 아래는 같은 기록을 따라 적던 복사 책상이 있으면 대표를 바꾸는 동안만 멈추고 복사 책상이 이어서 답해요. 막대 길이는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="136" rx="12"/>
<text class="label center" x="200" y="28">한 대 + 디스크 기록</text>
<text class="chip" x="48" y="80">책상</text>
<rect class="kafka" x="90" y="64" width="70" height="32" rx="6"/><text class="chip" x="125" y="80">답함</text>
<rect class="bad" x="160" y="64" width="170" height="32" rx="6"/><text class="chip" x="245" y="80">켜고 읽어 오는 중</text>
<rect class="kafka" x="330" y="64" width="52" height="32" rx="6"/><text class="chip" x="356" y="80">답함</text>
<text class="alert" x="245" y="118">이 동안 답을 못 해요</text>
<rect class="line" x="6" y="154" width="388" height="146" rx="12"/>
<text class="label center" x="200" y="176">복사 책상이 있을 때</text>
<text class="chip" x="48" y="220">원래 책상</text>
<rect class="kafka" x="90" y="204" width="70" height="32" rx="6"/><text class="chip" x="125" y="220">답함</text>
<rect class="bad" x="160" y="204" width="222" height="32" rx="6"/><text class="chip" x="271" y="220">멈춤</text>
<text class="chip" x="48" y="264">복사 책상</text>
<rect class="new" x="90" y="248" width="70" height="32" rx="6"/><text class="chip" x="125" y="264">따라 적기</text>
<rect class="box" x="160" y="248" width="54" height="32" rx="6"/><text class="chip" x="187" y="264">교체</text>
<rect class="kafka" x="214" y="248" width="168" height="32" rx="6"/><text class="chip" x="298" y="264">이어받아 답함</text>
</svg>
<ol class="steps">
<li>디스크 기록은 값을 되찾게 도와줘요</li>
<li>복사 책상은 대표가 된 뒤 이어받아요 (길이는 예시)</li>
</ol>
<p class="more">디스크에 남기는 방법은 <a href="{{ '/2026/11/25/redis-persistence/' | relative_url }}">3편 RDB와 AOF</a>에서 봐요</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">복제: 복사 책상이 따라 적어요</h2>

<section class="slide">
<h3>복사 책상은 대표 책상을 따라 적어요</h3>
<svg class="dg" viewBox="0 0 400 215" role="img" aria-label="학생(앱)이 대표 책상(마스터)에 기록을 쓰고 대표 책상이 바뀐 일을 다른 서버에 있는 복사 책상(레플리카)에 보내는 그림">
<defs><marker id="r2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line" d="M82,86 L160,86" marker-end="url(#r2)"/>
<path class="line" d="M244,86 L302,86" marker-end="url(#r2)"/>
<text class="chip" x="121" y="68">써요</text><text class="chip" x="273" y="68">바뀐 일</text>
<circle class="box" cx="48" cy="86" r="30"/><use class="ic" href="#i-user" x="28" y="66" width="40" height="40"/>
<text class="big" x="48" y="150">학생</text><text class="small" x="48" y="172">앱</text>
<circle class="kafka" cx="202" cy="86" r="40"/><use class="ic" href="#i-desk" x="178" y="62" width="48" height="48"/>
<text class="big" x="202" y="150">대표 책상</text><text class="small" x="202" y="172">마스터</text>
<circle class="new" cx="344" cy="86" r="40"/><use class="ic" href="#i-desk" x="320" y="62" width="48" height="48"/>
<text class="big" x="344" y="150">복사 책상</text><text class="small" x="344" y="172">레플리카</text>
<text class="small" x="273" y="200">보통 다른 컴퓨터(서버)에 둬요</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M244,86 L302,86"/></circle>
</svg>
<ol class="steps">
<li>개발자가 어느 책상을 따라 할지 정해요 (replicaof)</li>
<li>앱은 복사 책상에서 기본으로 읽기만 해요</li>
<li>이렇게 따라 적는 일이 복제예요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/replication/">Redis 공식 문서: 복제</a></p>
</section>

<section class="slide">
<h3>처음엔 통째로 받고 그 뒤엔 바뀐 일만 받아요</h3>
<svg class="dg" viewBox="0 0 400 296" role="img" aria-label="대표 책상에서 복사 책상으로 가는 순서. 1 처음 연결하면 대표가 지금 가진 값을 전부 보내요. 2 전부 보낼 준비를 하고 보내는 동안 바뀐 일은 모아 두었다가 이어서 보내요. 3 그 뒤로는 바뀔 때마다 바뀐 일만 보내요">
<defs><marker id="r3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line dash" d="M60,86 L60,284"/>
<path class="line dash" d="M340,86 L340,284"/>
<circle class="kafka" cx="60" cy="34" r="24"/><use class="ic" href="#i-desk" x="44" y="18" width="32" height="32"/>
<circle class="new" cx="340" cy="34" r="24"/><use class="ic" href="#i-desk" x="324" y="18" width="32" height="32"/>
<text class="big" x="60" y="74">대표</text><text class="big" x="340" y="74">복사</text>
<path class="line" d="M64,126 L334,126" marker-end="url(#r3)"/><text class="chip" x="200" y="110">① 지금 값 전부</text>
<path class="line" d="M64,192 L334,192" marker-end="url(#r3)"/><text class="chip" x="200" y="176">② 그사이 바뀐 일</text>
<path class="line" d="M64,258 L334,258" marker-end="url(#r3)"/><text class="chip" x="200" y="242">③ 그 뒤 바뀔 때마다</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M64,258 L334,258"/></circle>
</svg>
<ol class="steps">
<li>처음엔 대표가 지금 가진 값을 전부 보내요</li>
<li>잠깐 끊겼다 이어지면 놓친 부분만 보낼 수 있어요</li>
<li>놓친 기록이 대표에 없으면 다시 전체를 보내요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/replication/#how-redis-replication-works">Redis 공식 문서: 복제가 동작하는 방법</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">틈: 복사는 한발 늦을 수 있어요</h2>

<section class="slide">
<h3>대표 책상은 복사를 기다리지 않고 답해요</h3>
<svg class="dg" viewBox="0 0 400 368" role="img" aria-label="1 학생이 대표 책상에 해님 책을 반납하겠다고 말해요. 2 대표 책상은 적었다고 답해요. 3 그 직후 대표 책상이 고장 나요. 4 그래서 대표 책상에서 복사 책상으로 가던 반납됐다는 소식이 중간에 끊겨요. 해님 책 기록은 멈춘 대표에는 반납 완료, 새 대표가 될 복사 책상에는 대출 중이에요">
<defs><marker id="r4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line dash" d="M60,86 L60,288"/>
<path class="line dash" d="M200,86 L200,224"/>
<path class="line dash" d="M200,254 L200,288"/>
<path class="line dash" d="M340,86 L340,224"/>
<path class="line dash" d="M340,254 L340,288"/>
<circle class="box" cx="60" cy="34" r="24"/><use class="ic" href="#i-user" x="44" y="18" width="32" height="32"/>
<circle class="kafka" cx="200" cy="34" r="24"/><use class="ic" href="#i-desk" x="184" y="18" width="32" height="32"/>
<circle class="new" cx="340" cy="34" r="24"/><use class="ic" href="#i-desk" x="324" y="18" width="32" height="32"/>
<text class="big" x="60" y="74">학생</text><text class="big" x="200" y="74">대표</text><text class="big" x="340" y="74">복사</text>
<path class="line" d="M64,120 L194,120" marker-end="url(#r4)"/><text class="chip" x="130" y="104">① 해님 책 반납할게</text>
<path class="line" d="M196,164 L66,164" marker-end="url(#r4)"/><text class="chip" x="130" y="148">② 적었어</text>
<circle class="bad blink" cx="200" cy="204" r="18"/><use class="ic" href="#i-outage" x="188" y="192" width="24" height="24"/>
<text class="alert" x="128" y="204">③ 대표 고장!</text>
<text class="chip" x="272" y="239">④ "반납됐어" 소식이 못 감</text>
<path class="line dash" d="M204,268 L266,268"/>
<circle class="bad" cx="282" cy="268" r="13"/><text class="chip" x="282" y="268">✕</text>
<text class="chip" x="200" y="308">멈춘 대표</text><text class="chip" x="322" y="308">새 대표가 될 복사 책상</text>
<rect class="kafka" x="146" y="322" width="108" height="38" rx="8"/><text class="chip" x="200" y="341">반납 완료</text>
<rect class="bad" x="280" y="322" width="108" height="38" rx="8"/><text class="chip" x="334" y="341">대출 중</text>
<text class="small" x="70" y="341">해님 책 기록</text>
</svg>
<ol class="steps">
<li>학생은 답을 받았지만 복사 책상은 반납을 몰라요</li>
<li>복사를 안 기다리는 비동기 복제라서 그래요</li>
<li>복사를 확인해도 손실은 남을 수 있어요 (WAIT)</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/wait/">Redis 공식 문서: WAIT</a></p>
</section>

<section class="slide">
<h3>복사 책상에서 읽으면 옛값이 보일 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 252" role="img" aria-label="해님 책 기록을 시점마다 대표 책상과 복사 책상으로 나눠 보여 주는 그림. 1 처음에는 둘 다 대출 중이에요. 2 대표 책상이 반납을 받은 직후에는 대표는 반납 완료인데 복사 책상은 아직 대출 중이에요. 3 복사가 도착하면 둘 다 반납 완료예요">
<circle class="kafka" cx="173" cy="26" r="18"/><use class="ic" href="#i-desk" x="161" y="14" width="24" height="24"/>
<circle class="new" cx="331" cy="26" r="18"/><use class="ic" href="#i-desk" x="319" y="14" width="24" height="24"/>
<text class="small" x="54" y="62">해님 책 기록</text>
<text class="big" x="173" y="62">대표 책상</text><text class="big" x="331" y="62">복사 책상</text>
<text class="chip" x="54" y="108">① 처음</text>
<rect class="box" x="110" y="88" width="126" height="40" rx="8"/><text class="chip" x="173" y="108">대출 중</text>
<rect class="box" x="268" y="88" width="126" height="40" rx="8"/><text class="chip" x="331" y="108">대출 중</text>
<text class="chip" x="54" y="166">② 반납 직후</text>
<rect class="kafka" x="110" y="146" width="126" height="40" rx="8"/><text class="chip" x="173" y="166">반납 완료</text>
<rect class="bad" x="268" y="146" width="126" height="40" rx="8"/><text class="chip" x="331" y="166">대출 중</text>
<text class="chip" x="54" y="224">③ 복사 도착</text>
<rect class="kafka" x="110" y="204" width="126" height="40" rx="8"/><text class="chip" x="173" y="224">반납 완료</text>
<rect class="kafka" x="268" y="204" width="126" height="40" rx="8"/><text class="chip" x="331" y="224">반납 완료</text>
</svg>
<ol class="steps">
<li>앱이 복사 책상에서 읽으면 대표의 부담이 줄어요</li>
<li>방금 쓴 값이 꼭 필요하면 대표에서 읽어요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">장애 전환(failover): 지킴이가 대표를 바꿔요</h2>

<section class="slide">
<h3>지킴이가 복사 책상을 새 대표로 올려요</h3>
<svg class="dg" viewBox="0 0 400 252" role="img" aria-label="지킴이(Sentinel)가 책상들을 지켜보다가 멈춘 대표 책상 대신 복사 책상 하나를 새 대표로 올리는 그림. 새 대표는 남은 복사 책상에 바뀐 일을 보내고 그 책상은 이제 새 대표를 따라 적어요">
<defs><marker id="r5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="box" cx="200" cy="40" r="28"/><use class="ic" href="#i-eye" x="182" y="22" width="36" height="36"/>
<text class="big" x="278" y="30">지킴이</text><text class="small" x="278" y="52">Sentinel</text>
<path class="line dash" d="M174,56 L88,116" marker-end="url(#r5)"/>
<path class="line" d="M200,72 L200,112" marker-end="url(#r5)"/>
<path class="line dash" d="M226,56 L312,116" marker-end="url(#r5)"/>
<text class="chip" x="96" y="72">지켜봐요</text><text class="chip" x="165" y="98">올려요</text><text class="chip" x="310" y="74">지켜봐요</text>
<circle class="bad" cx="64" cy="152" r="32"/><use class="ic" href="#i-outage" x="44" y="132" width="40" height="40"/>
<text class="big" x="64" y="204">옛 대표</text><text class="small" x="64" y="226">멈춤</text>
<circle class="kafka" cx="200" cy="152" r="36"/><use class="ic" href="#i-desk" x="178" y="130" width="44" height="44"/>
<text class="big" x="200" y="208">새 대표</text><text class="small" x="200" y="230">원래 복사 책상</text>
<path class="line" d="M240,152 L296,152" marker-end="url(#r5)"/><text class="chip" x="269" y="136">바뀐 일</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M240,152 L296,152"/></circle>
<circle class="new" cx="334" cy="152" r="32"/><use class="ic" href="#i-desk" x="314" y="132" width="40" height="40"/>
<text class="big" x="334" y="204">복사 책상</text><text class="small" x="326" y="226">이제 새 대표를 따라요</text>
</svg>
<ol class="steps">
<li>복제만 켜면 새 대표가 저절로 안 생겨요</li>
<li>지킴이는 Redis에 있고 따로 켜는 감시 기능이에요</li>
<li>정한 순위가 같으면 많이 받아 적은 쪽을 골라요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#replica-selection-and-priority">Redis 공식 문서: 새 대표 고르기</a></p>
</section>

<section class="slide">
<h3>지킴이 여럿이 확인해야 대표를 바꿔요</h3>
<svg class="dg" viewBox="0 0 400 306" role="img" aria-label="지킴이가 5대이고 quorum을 2로 정한 예시. 위 1단계는 2대가 대표가 안 보인다고 하면 장애로 판단해요. 아래 2단계는 교체를 맡을 지킴이 한 대가 전체 5대의 과반인 3대에게 허락을 받아야 장애 전환을 시작해요">
<rect class="line" x="6" y="6" width="388" height="142" rx="12"/>
<text class="label center" x="200" y="28">1단계: 멈췄다고 판단 (예시)</text>
<circle class="bad" cx="56" cy="76" r="24"/><use class="ic" href="#i-eye" x="40" y="60" width="32" height="32"/><text class="chip" x="56" y="116">안 보여</text>
<circle class="bad" cx="128" cy="76" r="24"/><use class="ic" href="#i-eye" x="112" y="60" width="32" height="32"/><text class="chip" x="128" y="116">안 보여</text>
<circle class="box" cx="200" cy="76" r="24"/><use class="ic" href="#i-eye" x="184" y="60" width="32" height="32"/>
<circle class="box" cx="272" cy="76" r="24"/><use class="ic" href="#i-eye" x="256" y="60" width="32" height="32"/>
<circle class="box" cx="344" cy="76" r="24"/><use class="ic" href="#i-eye" x="328" y="60" width="32" height="32"/>
<text class="small" x="200" y="136">2대가 동의하면 장애로 봐요</text>
<rect class="line" x="6" y="158" width="388" height="142" rx="12"/>
<text class="label center" x="200" y="180">2단계: 교체 허락</text>
<circle class="kafka" cx="56" cy="228" r="24"/><use class="ic" href="#i-eye" x="40" y="212" width="32" height="32"/><text class="chip" x="56" y="268">허락</text>
<circle class="kafka" cx="128" cy="228" r="24"/><use class="ic" href="#i-eye" x="112" y="212" width="32" height="32"/><text class="chip" x="128" y="268">허락</text>
<circle class="kafka" cx="200" cy="228" r="24"/><use class="ic" href="#i-eye" x="184" y="212" width="32" height="32"/><text class="chip" x="200" y="268">허락</text>
<circle class="box" cx="272" cy="228" r="24"/><use class="ic" href="#i-eye" x="256" y="212" width="32" height="32"/>
<circle class="box" cx="344" cy="228" r="24"/><use class="ic" href="#i-eye" x="328" y="212" width="32" height="32"/>
<text class="small" x="200" y="288">한 대가 과반의 허락을 받아야 해요</text>
</svg>
<ol class="steps">
<li>장애로 보는 데 필요한 수가 quorum이에요</li>
<li>교체에는 적어도 과반(5대 중 3대)이 필요해요</li>
<li>함께 고장 나지 않을 곳에 3대 이상 둬요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#quorum">Redis 공식 문서: quorum</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#fundamental-things-to-know-about-sentinel-before-deploying">Redis 공식 문서: 배치 전에 알 것</a></p>
</section>

<section class="slide">
<h3>앱은 지킴이에게 새 대표 주소를 물어요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="1 학생(앱)이 지킴이에게 지금 대표가 어디인지 물어요. 2 지킴이가 새 대표의 주소를 알려줘요. 3 학생은 그 주소의 새 대표에게 직접 기록을 써요">
<defs><marker id="r6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line" d="M78,138 L170,66" marker-end="url(#r6)"/>
<path class="line" d="M186,86 L96,156" marker-end="url(#r6)"/>
<path class="line" d="M90,182 L296,182" marker-end="url(#r6)"/>
<text class="chip" x="86" y="86">① 대표 어디?</text><text class="chip" x="170" y="126">② 주소</text><text class="chip" x="194" y="166">③ 직접 써요</text>
<circle class="box" cx="206" cy="48" r="30"/><use class="ic" href="#i-eye" x="186" y="28" width="40" height="40"/>
<text class="big" x="282" y="48">지킴이</text>
<circle class="box" cx="54" cy="182" r="32"/><use class="ic" href="#i-user" x="34" y="162" width="40" height="40"/>
<text class="big" x="54" y="236">학생</text>
<circle class="kafka" cx="340" cy="182" r="36"/><use class="ic" href="#i-desk" x="318" y="160" width="44" height="44"/>
<text class="big" x="340" y="236">새 대표</text>
</svg>
<ol class="steps">
<li>앱은 Sentinel을 지원하는 라이브러리를 써요</li>
<li>앱은 지킴이를 거치지 않고 값을 주고받아요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#sentinel-clients-implementation">Redis 공식 문서: Sentinel 클라이언트</a></p>
</section>

<section class="slide">
<h3>돌아온 옛 대표는 혼자 받은 기록을 버려요</h3>
<svg class="dg" viewBox="0 0 400 660" role="img" aria-label="위아래 두 칸에서 앱 A, 지킴이, 대표, 복사 책상을 같은 자리에 놓고 연결선을 비교한 그림. 끊기기 전에는 앱 A가 지킴이에게 대표 주소를 묻고 대표에 직접 읽고 쓰며, 지킴이는 대표와 복사 책상을 감시하고 대표는 복사 책상에 복제해요. 끊긴 뒤에는 앱 A와 옛 대표가 한편, 지킴이와 복사 책상이 반대편이에요. 앱 A와 지킴이, 지킴이와 옛 대표, 옛 대표와 복사 책상 사이 선이 끊기고 지킴이는 복사 책상을 새 대표로 올려요. 앱 A와 옛 대표 사이 선은 남아 계속 써요. 별님 책 기록은 끊긴 동안 옛 대표에는 대출 중, 새 대표에는 없고, 다시 연결되면 옛 대표가 새 대표에 맞추며 지워요">
<defs><marker id="r7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="224" rx="12"/>
<text class="label center" x="200" y="20">끊기기 전</text>
<path class="line" d="M104,62 L296,62"/><text class="chip" x="200" y="49">주소 묻기</text>
<path class="line" d="M80,86 L80,146" marker-end="url(#r7)"/><text class="chip" x="118" y="108">읽고 씀</text>
<path class="line" d="M320,86 L320,146" marker-end="url(#r7)"/><text class="chip" x="344" y="116">감시</text>
<path class="line dash" d="M298,74 L103,160" marker-end="url(#r7)"/><text class="chip" x="240" y="126">감시</text>
<path class="line" d="M104,170 L296,170" marker-end="url(#r7)"/><text class="chip" x="200" y="186">복제</text>
<circle class="box" cx="80" cy="62" r="22"/><use class="ic" href="#i-user" x="65" y="47" width="30" height="30"/><text class="chip" x="32" y="62">앱 A</text>
<circle class="box" cx="320" cy="62" r="22"/><use class="ic" href="#i-eye" x="305" y="47" width="30" height="30"/><text class="chip" x="368" y="62">지킴이</text>
<circle class="kafka" cx="80" cy="170" r="22"/><use class="ic" href="#i-desk" x="65" y="155" width="30" height="30"/><text class="chip" x="80" y="208">대표</text>
<circle class="new" cx="320" cy="170" r="22"/><use class="ic" href="#i-desk" x="305" y="155" width="30" height="30"/><text class="chip" x="320" y="208">복사 책상</text>
<rect class="line" x="4" y="244" width="392" height="224" rx="12"/>
<text class="label center" x="200" y="260">① 통신이 끊겨 대표를 바꿔요</text>
<path class="line dash" d="M200,274 L200,458"/>
<path class="line dash" d="M104,302 L183,302"/><path class="line dash" d="M217,302 L296,302"/>
<path class="line dash" d="M298,314 L219,349"/><path class="line dash" d="M181,366 L103,400"/>
<path class="line dash" d="M104,410 L183,410"/><path class="line dash" d="M217,410 L296,410"/>
<circle class="bad" cx="200" cy="302" r="11"/><text class="chip" x="200" y="302">✕</text>
<circle class="bad" cx="200" cy="360" r="11"/><text class="chip" x="200" y="360">✕</text>
<circle class="bad" cx="200" cy="410" r="11"/><text class="chip" x="200" y="410">✕</text>
<path class="line" d="M80,326 L80,386" marker-end="url(#r7)"/><text class="alert" x="134" y="332">② 바뀐 줄</text><text class="alert" x="134" y="350">모르고 써요</text>
<path class="line" d="M320,326 L320,386" marker-end="url(#r7)"/><text class="chip" x="356" y="347">새 대표로</text><text class="chip" x="356" y="365">올려요</text>
<circle class="box" cx="80" cy="302" r="22"/><use class="ic" href="#i-user" x="65" y="287" width="30" height="30"/><text class="chip" x="32" y="302">앱 A</text>
<circle class="box" cx="320" cy="302" r="22"/><use class="ic" href="#i-eye" x="305" y="287" width="30" height="30"/><text class="chip" x="368" y="302">지킴이</text>
<circle class="box" cx="80" cy="410" r="22"/><use class="ic" href="#i-desk" x="65" y="395" width="30" height="30"/><text class="chip" x="80" y="448">옛 대표</text>
<circle class="kafka" cx="320" cy="410" r="22"/><use class="ic" href="#i-desk" x="305" y="395" width="30" height="30"/><text class="chip" x="320" y="448">새 대표</text>
<text class="chip" x="200" y="492">② 앱 A가 옛 대표에 별님 책 대출을 적어요</text>
<rect class="new" x="30" y="508" width="160" height="38" rx="8"/><text class="chip" x="110" y="527">옛 대표: 대출 중</text>
<rect class="box" x="210" y="508" width="160" height="38" rx="8"/><text class="chip" x="290" y="527">새 대표: 기록 없음</text>
<text class="chip" x="200" y="576">③ 다시 연결되면 옛 대표는 새 대표를 따라 해요</text>
<text class="chip" x="200" y="596">새 대표에 없는 별님 책 대출 기록은 지워져요</text>
<rect class="bad" x="30" y="612" width="160" height="38" rx="8"/><text class="chip" x="110" y="631">옛 대표: 대출 기록 지움</text>
<rect class="box" x="210" y="612" width="160" height="38" rx="8"/><text class="chip" x="290" y="631">새 대표: 기록 없음</text>
</svg>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#consistency-under-partitions">Redis 공식 문서: 연결이 갈릴 때의 일관성</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 복제가 지키는 것을 구분해요</h2>

<section class="slide">
<h3>이럴 때 써요, 복제론 부족할 때도 있어요</h3>
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="왼쪽 카드는 복제를 쓰는 경우예요. 서버 한 대가 고장 나도 이어서 써야 하면 복제에 Sentinel을 더하고, 옛값이 괜찮은 읽기는 복사 책상에 나눠요. 오른쪽 카드는 복제만으로 부족한 경우예요. 지운 값을 되찾으려면 백업이 필요하고 잃으면 안 되는 원본은 서고(DB)에 둬요">
<rect class="line" x="6" y="6" width="190" height="188" rx="12"/>
<text class="label center" x="101" y="30">이럴 때 써요</text>
<circle class="kafka" cx="34" cy="82" r="17"/><use class="ic" href="#i-outage" x="22" y="70" width="24" height="24"/><text class="chip" x="122" y="72">한 대 고장에도</text><text class="chip" x="122" y="92">이어서 써야 함</text>
<circle class="kafka" cx="34" cy="150" r="17"/><use class="ic" href="#i-desk" x="22" y="138" width="24" height="24"/><text class="chip" x="122" y="140">옛값도 괜찮은</text><text class="chip" x="122" y="160">읽기 나누기</text>
<rect class="line" x="204" y="6" width="190" height="188" rx="12"/>
<text class="label center" x="299" y="30">복제로는 부족해요</text>
<circle class="box" cx="232" cy="82" r="17"/><use class="ic" href="#i-trash" x="220" y="70" width="24" height="24"/><text class="chip" x="320" y="72">지운 값 찾기는</text><text class="chip" x="320" y="92">백업 필요</text>
<circle class="box" cx="232" cy="150" r="17"/><use class="ic" href="#i-stack" x="220" y="138" width="24" height="24"/><text class="chip" x="320" y="140">못 잃는 원본은</text><text class="chip" x="320" y="160">서고(DB)에</text>
</svg>
<ol class="steps">
<li>삭제도 복사되니 백업은 따로 해요</li>
<li>한 대에 다 못 담으면 Redis Cluster를 봐요</li>
</ol>
<p class="more">백업은 <a href="{{ '/2026/11/25/redis-persistence/' | relative_url }}">3편</a>에서 봐요 · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/scaling#redis-cluster-101">Redis 공식 문서: Redis Cluster</a></p>
</section>

<section class="slide">
<h3>대표가 꺼졌다 빈 채로 켜지면 복사도 비워져요</h3>
<svg class="dg" viewBox="0 0 400 392" role="img" aria-label="디스크 저장을 끈 대표 책상의 해님 책 기록을 순서대로 보여 주는 그림. 1 평소에는 복사 책상이 대표를 따라 해서 둘 다 대출 중이에요. 2 대표의 Redis가 갑자기 꺼지고 복사 책상은 대출 중이에요. 3 지킴이가 알기 전에 서버가 대표를 바로 다시 켜는데 저장해 둔 것이 없어 비어 있어요. 4 복사 책상이 다시 켜진 대표와 똑같이 맞추려고 자기 대출 기록을 지워요">
<text class="big" x="110" y="22">대표 책상</text><text class="big" x="290" y="22">복사 책상</text>
<text class="small" x="200" y="46">해님 책 기록 · 대표는 디스크 저장 끔</text>
<text class="chip" x="200" y="78">① 평소: 복사 책상이 대표를 따라 해요</text>
<rect class="box" x="30" y="92" width="160" height="38" rx="8"/><text class="chip" x="110" y="111">대출 중</text>
<rect class="box" x="210" y="92" width="160" height="38" rx="8"/><text class="chip" x="290" y="111">대출 중</text>
<text class="chip" x="200" y="158">② 대표의 Redis가 갑자기 꺼져요</text>
<rect class="line dash" x="30" y="172" width="160" height="38" rx="8"/><text class="small" x="110" y="191">꺼짐</text>
<rect class="box" x="210" y="172" width="160" height="38" rx="8"/><text class="chip" x="290" y="191">대출 중</text>
<text class="chip" x="200" y="238">③ 지킴이가 알기 전에 서버가 바로 다시 켜요</text>
<rect class="bad" x="30" y="252" width="160" height="38" rx="8"/><text class="chip" x="110" y="271">빈 채로 켜짐</text>
<rect class="box" x="210" y="252" width="160" height="38" rx="8"/><text class="chip" x="290" y="271">대출 중</text>
<text class="chip" x="200" y="318">④ 복사 책상이 빈 대표와 똑같이 맞춰요</text>
<rect class="line dash" x="30" y="332" width="160" height="38" rx="8"/><text class="small" x="110" y="351">비어 있음</text>
<rect class="bad" x="210" y="332" width="160" height="38" rx="8"/><text class="chip" x="290" y="351">대출 기록 지움</text>
</svg>
<ol class="steps">
<li>저장을 끈 대표는 다시 켜지면 값이 없어요</li>
<li>빨리 켜지면 지킴이가 대표를 안 바꿀 수 있어요</li>
<li>저장을 끄면 대표를 자동으로 다시 켜지 않게 해요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/replication/#safety-of-replication-when-master-has-persistence-turned-off">Redis 공식 문서: 저장을 끈 마스터의 위험</a></p>
</section>

<section class="slide">
<h3>설정하면 끊긴 대표의 쓰기를 거절해요</h3>
<svg class="dg" viewBox="0 0 400 392" role="img" aria-label="복사 책상과 통신이 끊긴 옛 대표에 앱 A가 쓰는 상황을 위아래로 비교한 그림. 위는 설정을 끈 기본 상태라 옛 대표가 계속 적었다고 답하고 그 기록은 나중에 사라질 수 있어요. 아래는 설정을 켠 예시로, 복사 책상 1대의 응답이 10초 넘게 없으면 옛 대표가 쓰기를 거절하고 앱 A는 오류를 받아요">
<defs><marker id="r8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="188" rx="12"/>
<text class="label center" x="200" y="22">설정 끔 (기본)</text>
<path class="line" d="M84,78 L174,78" marker-end="url(#r8)"/><text class="chip" x="129" y="64">① 써요</text>
<path class="line dash" d="M224,78 L258,78"/><path class="line dash" d="M282,78 L316,78"/>
<circle class="bad" cx="270" cy="78" r="11"/><text class="chip" x="270" y="78">✕</text><text class="chip" x="270" y="53">통신 끊김</text>
<circle class="box" cx="60" cy="78" r="22"/><use class="ic" href="#i-user" x="45" y="63" width="30" height="30"/><text class="chip" x="60" y="116">앱 A</text>
<circle class="box" cx="200" cy="78" r="22"/><use class="ic" href="#i-desk" x="185" y="63" width="30" height="30"/><text class="chip" x="200" y="116">옛 대표</text>
<circle class="new" cx="340" cy="78" r="22"/><use class="ic" href="#i-desk" x="325" y="63" width="30" height="30"/><text class="chip" x="340" y="116">복사 책상</text>
<text class="chip" x="200" y="146">② 옛 대표는 계속 “적었어”라고 답해요</text>
<text class="alert" x="200" y="170">이 기록은 나중에 사라질 수 있어요</text>
<rect class="line" x="4" y="200" width="392" height="188" rx="12"/>
<text class="label center" x="200" y="218">설정 켬 (1대 · 10초는 예시)</text>
<path class="line" d="M84,274 L174,274" marker-end="url(#r8)"/><text class="chip" x="129" y="260">① 써요</text>
<path class="line dash" d="M224,274 L258,274"/><path class="line dash" d="M282,274 L316,274"/>
<circle class="bad" cx="270" cy="274" r="11"/><text class="chip" x="270" y="274">✕</text><text class="chip" x="270" y="249">통신 끊김</text>
<circle class="box" cx="60" cy="274" r="22"/><use class="ic" href="#i-user" x="45" y="259" width="30" height="30"/><text class="chip" x="60" y="312">앱 A</text>
<circle class="box" cx="200" cy="274" r="22"/><use class="ic" href="#i-desk" x="185" y="259" width="30" height="30"/><text class="chip" x="200" y="312">옛 대표</text>
<circle class="new" cx="340" cy="274" r="22"/><use class="ic" href="#i-desk" x="325" y="259" width="30" height="30"/><text class="chip" x="340" y="312">복사 책상</text>
<text class="chip" x="200" y="342">② 복사 책상 응답이 10초 넘게 없으면</text>
<text class="chip" x="200" y="366">옛 대표가 거절해 앱 A는 오류를 받아요</text>
</svg>
<ol class="steps">
<li>켜도 거절하기 전에 받은 기록은 사라질 수 있어요</li>
<li>복사 책상이 고장만 나도 쓰기가 막힐 수 있어요</li>
</ol>
<p class="more">설정 예시: min-replicas-to-write 1 · min-replicas-max-lag 10 · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#consistency-under-partitions">Redis 공식 문서: 연결이 갈릴 때의 일관성</a> · <a href="https://raw.githubusercontent.com/redis/redis/8.0/redis.conf">Redis 8.0 redis.conf</a></p>
</section>
</div>

</div>
