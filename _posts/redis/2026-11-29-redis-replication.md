---
layout: post
title: "Redis 서버가 멈추면 어떻게 될까? 복사 책상으로 보는 복제와 Sentinel"
description: "Redis 복제(replica)가 왜 필요하고 어떻게 동작하는지, 비동기 복제라 생기는 데이터 손실과 옛값 읽기, Sentinel 장애 전환(failover) 순서와 복제를 백업으로 믿으면 안 되는 이유를 그림으로 설명합니다."
date: 2026-11-29 15:00:00 +0900
series: redis
episode: 4
summary: "복제는 복사 책상이 대표 책상의 기록을 따라 적는 일이에요. 대표 책상이 멈추면 지킴이(Sentinel)들이 복사 책상 하나를 새 대표로 세워요."
youtube: Y2uOIBp-7qs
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
<svg class="dg" viewBox="0 0 400 195" role="img" aria-label="학생(앱)이 한 대뿐인 공용 책상(Redis)에 대출 기록을 묻거나 적어 달라고 하지만 책상이 멈춰서 답을 받지 못하는 그림">
<defs><marker id="r1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<text class="chip" x="200" y="62">빌려 갔나요? 적어 주세요</text>
<path class="line dash" d="M116,86 L280,86" marker-end="url(#r1)"/>
<circle class="box" cx="70" cy="86" r="36"/><use class="ic" href="#i-user" x="46" y="62" width="48" height="48"/>
<text class="big" x="70" y="146">학생</text><text class="small" x="70" y="168">앱</text>
<circle class="bad blink" cx="326" cy="86" r="40"/><use class="ic" href="#i-outage" x="302" y="62" width="48" height="48"/>
<text class="big" x="326" y="146">공용 책상</text><text class="small" x="326" y="168">Redis</text>
<text class="alert" x="200" y="112">답이 없어요</text>
</svg>
<ol class="steps">
<li>책상(Redis 서버)이 멈추면 값을 못 읽어요</li>
<li>새 기록도 책상에 적을 수 없어요</li>
</ol>
</section>

<section class="slide">
<h3>한 대가 멈추면 디스크 기록이 있어도 기다려요</h3>
<svg class="dg" viewBox="0 0 400 350" role="img" aria-label="위아래 비교 그림. 위는 책상이 한 대라 멈추면 책상을 다시 켜고 디스크 기록을 읽는 동안 답을 못 해요. 아래는 복사 책상이 있는 경우예요. 복사 책상은 Redis 서버를 한 대 더 두고 원래 책상을 따라 적게 한 것이에요. 원래 책상이 멈추면 감시 도구인 지킴이가 복사 책상으로 바꿔요. 막대 길이는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="136" rx="12"/>
<text class="label center" x="200" y="28">한 대 + 디스크 기록</text>
<text class="chip" x="48" y="80">책상</text>
<rect class="kafka" x="90" y="64" width="70" height="32" rx="6"/><text class="chip" x="125" y="80">답함</text>
<rect class="bad" x="160" y="64" width="170" height="32" rx="6"/><text class="chip" x="245" y="80">답을 못 해요</text>
<rect class="kafka" x="330" y="64" width="52" height="32" rx="6"/><text class="chip" x="356" y="80">답함</text>
<text class="alert" x="230" y="118">책상을 켜고 디스크 기록을 읽는 동안이에요</text>
<rect class="line" x="6" y="154" width="388" height="190" rx="12"/>
<text class="label center" x="200" y="176">복사 책상이 있을 때</text>
<text class="chip" x="48" y="220">원래 책상</text>
<rect class="kafka" x="90" y="204" width="70" height="32" rx="6"/><text class="chip" x="125" y="220">답함</text>
<rect class="bad" x="160" y="204" width="54" height="32" rx="6"/><text class="chip" x="187" y="220">멈춤</text><rect class="line dash" x="214" y="204" width="168" height="32" rx="6"/><text class="chip" x="298" y="220">멈춘 채로 있어요</text>
<text class="chip" x="48" y="264">복사 책상</text>
<rect class="new" x="90" y="248" width="70" height="32" rx="6"/><text class="chip" x="125" y="264">따라 적기</text>
<rect class="box" x="160" y="248" width="54" height="32" rx="6"/><text class="chip" x="187" y="264">바꾸기</text>
<rect class="kafka" x="214" y="248" width="168" height="32" rx="6"/><text class="chip" x="298" y="264">대신 답해요</text>
<text class="chip" x="200" y="304">복사 책상은 Redis 서버를 한 대 더 두고 따라 적게 해요</text>
<text class="chip" x="200" y="326">원래 책상이 멈추면 감시 도구(지킴이)가 복사 책상으로 바꿔요</text>
</svg>
<ol class="steps">
<li>디스크 기록은 책상이 켜질 때 값을 되살려요</li>
<li>복사 책상이 있으면 멈추는 시간이 줄어요 (예시)</li>
</ol>
<p class="more">디스크에 남기는 방법은 <a href="{{ '/2026/11/25/redis-persistence/' | relative_url }}">3편 RDB와 AOF</a>에서 봐요</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">복제: 복사 책상이 따라 적어요</h2>

<section class="slide">
<h3>복사 책상이 대표를 따라 적는 게 복제예요</h3>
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
<text class="small" x="260" y="200">복사 책상은 보통 다른 서버에 둬요</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M244,86 L302,86"/></circle>
</svg>
<ol class="steps">
<li>개발자가 따를 대표를 정해 줘요 (replicaof)</li>
<li>복사 책상은 기본 설정에서 앱의 쓰기를 안 받아요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/replication/">Redis 공식 문서: 복제</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>처음엔 통째로 받고 그 뒤엔 바뀐 일만 받아요</h3>
<svg class="dg" viewBox="0 0 400 296" role="img" aria-label="대표 책상에서 복사 책상으로 가는 순서. 1 처음 연결하면 대표가 지금 가진 값을 전부 보내요. 2 전부 보내는 동안 바뀐 일도 이어서 보내요. 3 그 뒤로는 바뀔 때마다 바뀐 일만 보내요">
<defs><marker id="r3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line dash" d="M60,86 L60,284"/>
<path class="line dash" d="M340,86 L340,284"/>
<circle class="kafka" cx="60" cy="34" r="24"/><use class="ic" href="#i-desk" x="44" y="18" width="32" height="32"/>
<circle class="new" cx="340" cy="34" r="24"/><use class="ic" href="#i-desk" x="324" y="18" width="32" height="32"/>
<text class="big" x="60" y="74">대표</text><text class="big" x="340" y="74">복사 책상</text>
<path class="line" d="M64,126 L334,126" marker-end="url(#r3)"/><text class="chip" x="200" y="110">① 대표가 지금 값을 전부 보내요</text>
<path class="line" d="M64,192 L334,192" marker-end="url(#r3)"/><text class="chip" x="200" y="176">② 대표가 전부 보내는 동안 바뀐 일도 보내요</text>
<path class="line" d="M64,258 L334,258" marker-end="url(#r3)"/><text class="chip" x="200" y="242">③ 그 뒤엔 바뀔 때마다 대표가 보내요</text>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M64,258 L334,258"/></circle>
</svg>
<ol class="steps">
<li>복사 책상이 대표에 연결하면 이 순서로 시작해요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/replication/#how-redis-replication-works">Redis 공식 문서: 복제가 동작하는 방법</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 복사 책상과 잠깐 끊기면 처음부터 다시 받나요?</summary>
<p>A. 다시 이어지면 놓친 부분만 받을 수 있어요. 대표는 최근에 바뀐 일을 정해진 크기의 공간(복제 백로그)에만 보관해서, 오래 끊겨 놓친 부분이 밀려났으면 다시 전체를 보내요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">틈: 복사는 한발 늦을 수 있어요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>대표 책상은 복사를 기다리지 않고 답해요</h3>
<svg class="dg" viewBox="0 0 400 368" role="img" aria-label="1 학생이 대표 책상에 해님 책을 반납하겠다고 말해요. 2 대표 책상은 적었다고 답해요. 3 그 직후 대표 책상이 고장 나요. 4 그래서 대표 책상에서 복사 책상으로 가던 반납됐다는 소식이 중간에 끊겨요. 해님 책 기록은 멈춘 대표에는 반납 완료, 복사 책상에는 대출 중이에요">
<defs><marker id="r4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line dash" d="M60,86 L60,96 M60,112 L60,140 M60,156 L60,196 M60,212 L60,288"/>
<path class="line dash" d="M200,86 L200,96 M200,112 L200,140 M200,156 L200,224"/>
<path class="line dash" d="M200,254 L200,288"/>
<path class="line dash" d="M340,86 L340,224"/>
<path class="line dash" d="M340,254 L340,288"/>
<circle class="box" cx="60" cy="34" r="24"/><use class="ic" href="#i-user" x="44" y="18" width="32" height="32"/>
<circle class="kafka" cx="200" cy="34" r="24"/><use class="ic" href="#i-desk" x="184" y="18" width="32" height="32"/>
<circle class="new" cx="340" cy="34" r="24"/><use class="ic" href="#i-desk" x="324" y="18" width="32" height="32"/>
<text class="big" x="60" y="74">학생</text><text class="big" x="200" y="74">대표</text><text class="big" x="340" y="74">복사 책상</text>
<path class="line" d="M64,120 L194,120" marker-end="url(#r4)"/><text class="chip" x="130" y="104">① 학생이 해님 책을 반납해요</text>
<path class="line" d="M196,164 L66,164" marker-end="url(#r4)"/><text class="chip" x="130" y="148">② 대표가 “적었어”라고 답해요</text>
<circle class="bad blink" cx="200" cy="204" r="18"/><use class="ic" href="#i-outage" x="188" y="192" width="24" height="24"/>
<text class="alert" x="124" y="204">③ 대표가 고장 나요</text>
<text class="chip" x="272" y="239">④ 대표는 반납 소식을 못 보내요</text>
<path class="line dash" d="M204,268 L266,268"/>
<circle class="bad" cx="282" cy="268" r="13"/><text class="chip" x="282" y="268">✕</text>
<text class="chip" x="200" y="308">멈춘 대표</text><text class="chip" x="334" y="308">복사 책상</text>
<rect class="kafka" x="146" y="322" width="108" height="38" rx="8"/><text class="chip" x="200" y="341">반납 완료</text>
<rect class="bad" x="280" y="322" width="108" height="38" rx="8"/><text class="chip" x="334" y="341">대출 중</text>
<text class="small" x="70" y="341">해님 책 기록</text>
</svg>
<ol class="steps">
<li>학생은 답을 받았지만 복사 책상은 반납을 몰라요</li>
<li>대표가 복사를 안 기다려서예요 (비동기 복제)</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/commands/wait/">Redis 공식 문서: WAIT</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 복사가 끝났는지 확인하고 답받을 수는 없나요?</summary>
<p>A. 앱이 <code>WAIT</code> 명령을 보내면 정한 수의 복사 책상이 받았다고 알릴 때까지 기다릴 수 있어요. 그래도 장애 전환 때 확인받은 기록이 사라질 가능성은 남아요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>복사 책상에서 읽으면 옛값이 보일 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 408" role="img" aria-label="해님 책 기록을 시점마다 대표 책상과 복사 책상으로 나눠 보여 주는 그림. 1 처음에는 둘 다 대출 중이에요. 2 대표 책상이 반납을 받은 직후에는 대표는 반납 완료인데 복사 책상은 아직 대출 중이에요. 3 이때 앱이 복사 책상을 읽으면 대출 중이라는 옛값을 받아요. 4 복사가 도착하면 둘 다 반납 완료예요">
<circle class="kafka" cx="110" cy="26" r="18"/><use class="ic" href="#i-desk" x="98" y="14" width="24" height="24"/>
<circle class="new" cx="290" cy="26" r="18"/><use class="ic" href="#i-desk" x="278" y="14" width="24" height="24"/>
<text class="big" x="110" y="62">대표 책상</text><text class="big" x="290" y="62">복사 책상</text>
<text class="small" x="200" y="86">해님 책 기록</text>
<text class="chip" x="200" y="112">① 처음엔 두 책상의 기록이 같아요</text>
<rect class="box" x="30" y="124" width="160" height="38" rx="8"/><text class="chip" x="110" y="143">대출 중</text>
<rect class="box" x="210" y="124" width="160" height="38" rx="8"/><text class="chip" x="290" y="143">대출 중</text>
<text class="chip" x="200" y="188">② 대표 책상만 반납을 적은 직후예요</text>
<rect class="kafka" x="30" y="200" width="160" height="38" rx="8"/><text class="chip" x="110" y="219">반납 완료</text>
<rect class="bad" x="210" y="200" width="160" height="38" rx="8"/><text class="chip" x="290" y="219">대출 중</text>
<defs><marker id="r9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<text class="chip" x="200" y="264">③ 이때 앱이 복사 책상을 읽으면 옛값이 와요</text>
<circle class="box" cx="60" cy="300" r="18"/><use class="ic" href="#i-user" x="48" y="288" width="24" height="24"/><text class="chip" x="108" y="300">앱</text>
<path class="line" d="M206,300 L128,300" marker-end="url(#r9)"/><text class="chip" x="168" y="288">대출 중</text>
<circle class="new" cx="230" cy="300" r="18"/><use class="ic" href="#i-desk" x="218" y="288" width="24" height="24"/><text class="chip" x="292" y="300">복사 책상</text>
<text class="chip" x="200" y="348">④ 복사 책상에도 반납 소식이 도착해요</text>
<rect class="kafka" x="30" y="362" width="160" height="38" rx="8"/><text class="chip" x="110" y="381">반납 완료</text>
<rect class="kafka" x="210" y="362" width="160" height="38" rx="8"/><text class="chip" x="290" y="381">반납 완료</text>
</svg>
<ol class="steps">
<li>앱은 복사 책상에서도 읽어 대표 일을 덜어요</li>
<li>방금 쓴 값이 꼭 필요하면 대표에서 읽어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/replication/">Redis 공식 문서: 복제</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">장애 전환(failover): 지킴이가 대표를 바꿔요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>지킴이가 복사 책상을 새 대표로 바꿔요</h3>
<svg class="dg" viewBox="0 0 400 356" role="img" aria-label="지킴이(Sentinel)가 대표를 바꾸는 순서. 1 옛 대표가 멈춰요. 2 지킴이가 복사 책상 하나를 새 대표로 정해요. 3 지킴이가 남은 복사 책상에 새 대표를 알려요. 4 새 대표가 남은 복사 책상에 바뀐 일을 보내요">
<defs><marker id="r5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<circle class="box" cx="200" cy="40" r="28"/><use class="ic" href="#i-eye" x="182" y="22" width="36" height="36"/>
<text class="big" x="278" y="30">지킴이</text><text class="small" x="278" y="52">Sentinel</text>
<path class="line dash" d="M174,56 L88,116" marker-end="url(#r5)"/>
<path class="line" d="M200,72 L200,112" marker-end="url(#r5)"/>
<path class="line" d="M226,56 L312,116" marker-end="url(#r5)"/>
<text class="chip" x="96" y="72">감시</text><text class="chip" x="162" y="98">대표 지정</text><text class="chip" x="318" y="74">새 대표 알림</text>
<circle class="bad" cx="64" cy="152" r="32"/><use class="ic" href="#i-outage" x="44" y="132" width="40" height="40"/>
<text class="big" x="64" y="204">옛 대표</text><text class="small" x="64" y="226">멈춤</text>
<circle class="kafka" cx="200" cy="152" r="36"/><use class="ic" href="#i-desk" x="178" y="130" width="44" height="44"/>
<text class="big" x="200" y="208">새 대표</text><text class="small" x="200" y="230">원래 복사 책상</text>
<path class="line" d="M240,152 L296,152" marker-end="url(#r5)"/><text class="chip" x="269" y="136">바뀐 일</text>
<circle class="packet" r="5"><animateMotion dur="1.6s" repeatCount="indefinite" path="M240,152 L296,152"/></circle>
<circle class="new" cx="334" cy="152" r="32"/><use class="ic" href="#i-desk" x="314" y="132" width="40" height="40"/>
<text class="big" x="334" y="204">복사 책상</text><text class="small" x="334" y="226">남은 한 대</text>
<text class="chip" x="200" y="262">① 옛 대표가 멈춰요</text>
<text class="chip" x="200" y="288">② 지킴이가 복사 책상 하나를 새 대표로 정해요</text>
<text class="chip" x="200" y="314">③ 지킴이가 남은 복사 책상에 새 대표를 알려요</text>
<text class="chip" x="200" y="340">④ 새 대표가 그 책상에 바뀐 일을 보내요</text>
</svg>
<ol class="steps">
<li>복제만 켜면 새 대표가 저절로 안 생겨요</li>
<li>Sentinel은 Redis에 포함된 기능이고 별도 프로세스로 실행해요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#replica-selection-and-priority">Redis 공식 문서: 새 대표 고르기</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 복사 책상이 여러 대면 누구를 새 대표로 정하나요?</summary>
<p>A. 대표와 오래 끊겼던 책상은 후보에서 빼요. 남은 후보는 운영자가 설정한 우선순위(<code>replica-priority</code>, 작을수록 먼저이고 0은 제외)로 고르고, 같으면 대표의 기록을 더 많이 받아 적은 쪽을 골라요.</p>
</details>
</aside>
</div>

<div class="slide-with-question">
<section class="slide">
<h3>지킴이 여럿이 확인해야 대표를 바꿔요</h3>
<svg class="dg" viewBox="0 0 400 306" role="img" aria-label="지킴이가 5대이고 quorum을 2로 정한 예시. 위 1단계는 운영자가 정한 수만큼, 예시에서는 2대가 대표가 안 보인다고 하면 장애로 판단해요. 아래 2단계는 전체 5대의 과반인 3대가 한 지킴이에게 교체를 허락하면 그 지킴이가 장애 전환을 시작해요">
<rect class="line" x="6" y="6" width="388" height="142" rx="12"/>
<text class="label center" x="200" y="28">1단계: 대표가 멈췄다고 판단 (예시)</text>
<circle class="bad" cx="56" cy="66" r="24"/><use class="ic" href="#i-eye" x="40" y="50" width="32" height="32"/><text class="chip" x="56" y="104">대표가</text><text class="chip" x="56" y="120">안 보여</text>
<circle class="bad" cx="128" cy="66" r="24"/><use class="ic" href="#i-eye" x="112" y="50" width="32" height="32"/><text class="chip" x="128" y="104">대표가</text><text class="chip" x="128" y="120">안 보여</text>
<circle class="box" cx="200" cy="66" r="24"/><use class="ic" href="#i-eye" x="184" y="50" width="32" height="32"/>
<circle class="box" cx="272" cy="66" r="24"/><use class="ic" href="#i-eye" x="256" y="50" width="32" height="32"/>
<circle class="box" cx="344" cy="66" r="24"/><use class="ic" href="#i-eye" x="328" y="50" width="32" height="32"/>
<text class="small" x="200" y="139">정한 수(quorum 예시 2대)가 동의하면 대표 고장이에요</text>
<rect class="line" x="6" y="158" width="388" height="142" rx="12"/>
<text class="label center" x="200" y="180">2단계: 대표를 바꿀 허락 (예시)</text>
<circle class="kafka" cx="56" cy="228" r="24"/><use class="ic" href="#i-eye" x="40" y="212" width="32" height="32"/><text class="chip" x="56" y="268">허락</text>
<circle class="kafka" cx="128" cy="228" r="24"/><use class="ic" href="#i-eye" x="112" y="212" width="32" height="32"/><text class="chip" x="128" y="268">허락</text>
<circle class="kafka" cx="200" cy="228" r="24"/><use class="ic" href="#i-eye" x="184" y="212" width="32" height="32"/><text class="chip" x="200" y="268">허락</text>
<circle class="box" cx="272" cy="228" r="24"/><use class="ic" href="#i-eye" x="256" y="212" width="32" height="32"/>
<circle class="box" cx="344" cy="228" r="24"/><use class="ic" href="#i-eye" x="328" y="212" width="32" height="32"/>
<text class="small" x="200" y="288">3대가 한 지킴이를 허락하면 그 지킴이가 바꿔요</text>
</svg>
<ol class="steps">
<li>지킴이 한 대의 착각에 속지 않으려고 여럿이 확인해요</li>
</ol>
<ol class="steps">
<li>대표를 바꾸려면 지킴이 절반 넘게 허락해야 해요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#quorum">Redis 공식 문서: quorum</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#fundamental-things-to-know-about-sentinel-before-deploying">Redis 공식 문서: 배치 전에 알 것</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 지킴이도 고장 나면 어떡하나요?</summary>
<p>A. 그래서 지킴이는 3대 이상 두고, 함께 고장 나지 않도록 서로 다른 서버에 나눠 둬요. 다만 과반이 남아 있지 않으면 대표를 바꾸지 못해요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>앱은 지킴이에게 새 대표 주소를 물어요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="1 학생(앱)이 지킴이에게 지금 대표가 어디인지 물어요. 2 지킴이가 새 대표의 주소를 알려줘요. 3 학생은 그 주소의 새 대표에게 직접 기록을 써요">
<defs><marker id="r6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line dash" d="M60,86 L60,104 M60,124 L60,164 M60,184 L60,234 M60,254 L60,280"/>
<path class="line dash" d="M200,86 L200,104 M200,124 L200,164 M200,184 L200,224"/>
<path class="line dash" d="M340,86 L340,280"/>
<circle class="box" cx="60" cy="34" r="24"/><use class="ic" href="#i-user" x="44" y="18" width="32" height="32"/>
<circle class="box" cx="200" cy="34" r="24"/><use class="ic" href="#i-eye" x="184" y="18" width="32" height="32"/>
<circle class="kafka" cx="340" cy="34" r="24"/><use class="ic" href="#i-desk" x="324" y="18" width="32" height="32"/>
<text class="big" x="60" y="74">학생(앱)</text><text class="big" x="200" y="74">지킴이</text><text class="big" x="340" y="74">새 대표</text>
<path class="line" d="M64,130 L194,130" marker-end="url(#r6)"/><text class="chip" x="130" y="114">① 앱이 대표 주소를 물어요</text>
<path class="line" d="M196,190 L66,190" marker-end="url(#r6)"/><text class="chip" x="130" y="174">② 지킴이가 주소를 알려줘요</text>
<path class="line" d="M64,260 L334,260" marker-end="url(#r6)"/><text class="chip" x="200" y="244">③ 앱이 새 대표에 직접 써요</text>
</svg>
<ol class="steps">
<li>앱은 Sentinel을 아는 접속 코드를 써요 (라이브러리)</li>
<li>앱은 연결할 때와 연결이 끊겼을 때 지킴이에게 물어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#sentinel-clients-implementation">Redis 공식 문서: Sentinel 클라이언트</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>다시 이어지면 옛 대표의 새 기록은 지워져요</h3>
<svg class="dg" viewBox="0 0 400 660" role="img" aria-label="위아래 두 칸에서 앱 A, 지킴이, 대표, 복사 책상을 같은 자리에 놓고 연결선을 비교한 그림. 끊기기 전에는 앱 A가 지킴이에게 대표 주소를 묻고 대표에 직접 읽고 쓰며, 지킴이는 대표와 복사 책상을 감시하고 대표는 복사 책상에 복제해요. 끊긴 뒤에는 앱 A와 옛 대표가 한편, 지킴이와 복사 책상이 반대편이에요. 앱 A와 지킴이, 지킴이와 옛 대표, 옛 대표와 복사 책상 사이 선이 끊기고 지킴이는 복사 책상을 새 대표로 올려요. 앱 A와 옛 대표 사이 선은 남아 계속 써요. 별님 책 기록은 끊긴 동안 옛 대표에는 대출 중, 새 대표에는 없고, 다시 연결되면 지킴이가 옛 대표를 새 대표의 복사 책상으로 바꾸고, 새 대표에 없는 그 기록은 지워져요">
<defs><marker id="r7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="224" rx="12"/>
<text class="label center" x="200" y="20">끊기기 전</text>
<path class="line" d="M104,62 L296,62" marker-end="url(#r7)"/><text class="chip" x="200" y="49">주소 묻기</text>
<path class="line" d="M80,86 L80,146" marker-end="url(#r7)"/><text class="chip" x="118" y="108">읽고 씀</text>
<path class="line" d="M320,86 L320,146" marker-end="url(#r7)"/><text class="chip" x="344" y="116">감시</text>
<path class="line dash" d="M298,74 L103,160" marker-end="url(#r7)"/><text class="chip" x="240" y="126">감시</text>
<path class="line" d="M104,170 L296,170" marker-end="url(#r7)"/><text class="chip" x="200" y="186">복제</text>
<circle class="box" cx="80" cy="62" r="22"/><use class="ic" href="#i-user" x="65" y="47" width="30" height="30"/><text class="chip" x="32" y="62">앱 A</text>
<circle class="box" cx="320" cy="62" r="22"/><use class="ic" href="#i-eye" x="305" y="47" width="30" height="30"/><text class="chip" x="368" y="62">지킴이</text>
<circle class="kafka" cx="80" cy="170" r="22"/><use class="ic" href="#i-desk" x="65" y="155" width="30" height="30"/><text class="chip" x="80" y="208">대표</text>
<circle class="new" cx="320" cy="170" r="22"/><use class="ic" href="#i-desk" x="305" y="155" width="30" height="30"/><text class="chip" x="320" y="208">복사 책상</text>
<rect class="line" x="4" y="244" width="392" height="224" rx="12"/>
<text class="label center" x="200" y="260">① 가운데 통신이 끊겨요</text>
<path class="line dash" d="M104,302 L183,302"/><path class="line dash" d="M217,302 L296,302"/>
<path class="line dash" d="M298,314 L219,349"/><path class="line dash" d="M181,366 L103,400"/>
<path class="line dash" d="M104,410 L183,410"/><path class="line dash" d="M217,410 L296,410"/>
<circle class="bad" cx="200" cy="302" r="11"/><text class="chip" x="200" y="302">✕</text>
<circle class="bad" cx="200" cy="360" r="11"/><text class="chip" x="200" y="360">✕</text>
<circle class="bad" cx="200" cy="410" r="11"/><text class="chip" x="200" y="410">✕</text>
<path class="line" d="M80,326 L80,386" marker-end="url(#r7)"/><text class="alert" x="132" y="340">③ 앱 A가 별님</text><text class="alert" x="132" y="358">책 대출을 적어요</text>
<path class="line" d="M320,326 L320,386" marker-end="url(#r7)"/><text class="chip" x="358" y="330">② 지킴이가</text><text class="chip" x="358" y="348">대표 지정</text>
<circle class="box" cx="80" cy="302" r="22"/><use class="ic" href="#i-user" x="65" y="287" width="30" height="30"/><text class="chip" x="32" y="302">앱 A</text>
<circle class="box" cx="320" cy="302" r="22"/><use class="ic" href="#i-eye" x="305" y="287" width="30" height="30"/><text class="chip" x="368" y="302">지킴이</text>
<circle class="box" cx="80" cy="410" r="22"/><use class="ic" href="#i-desk" x="65" y="395" width="30" height="30"/><text class="chip" x="80" y="448">옛 대표</text>
<circle class="kafka" cx="320" cy="410" r="22"/><use class="ic" href="#i-desk" x="305" y="395" width="30" height="30"/><text class="chip" x="320" y="448">새 대표</text>
<text class="chip" x="200" y="492">③에서 쓴 별님 책 대출은 옛 대표에만 있어요</text>
<rect class="new" x="30" y="508" width="160" height="38" rx="8"/><text class="chip" x="110" y="527">옛 대표: 대출 중</text>
<rect class="box" x="210" y="508" width="160" height="38" rx="8"/><text class="chip" x="290" y="527">새 대표: 기록 없음</text>
<text class="chip" x="200" y="576">④ 이어지면 지킴이가 옛 대표를 복사 책상으로 바꿔요</text>
<text class="chip" x="200" y="596">새 대표에 없는 별님 책 대출 기록은 지워져요</text>
<rect class="bad" x="30" y="612" width="160" height="38" rx="8"/><text class="chip" x="110" y="631">옛 대표: 대출 기록 지움</text>
<rect class="box" x="210" y="612" width="160" height="38" rx="8"/><text class="chip" x="290" y="631">새 대표: 기록 없음</text>
</svg>
<ol class="steps">
<li>옛 대표는 멈춘 게 아니라 지킴이와 통신만 끊겼어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#consistency-under-partitions">Redis 공식 문서: 연결이 갈릴 때의 일관성</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 옛 대표의 기록을 새 대표에 합치면 안 되나요?</summary>
<p>A. Redis 복제는 두 책상의 기록을 합치지 않아요. 복사 책상이 된 옛 대표는 새 대표의 데이터를 받아 똑같이 맞추기 때문에 혼자 받은 기록은 남지 않아요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 복제가 지키는 것을 구분해요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>이럴 때 써요, 복제로는 부족할 때도 있어요</h3>
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="왼쪽 카드는 복제를 쓰는 경우예요. 서버 한 대가 고장 나도 이어서 써야 하면 복제에 Sentinel을 더하고, 옛값이 괜찮은 읽기는 복사 책상에 나눠요. 오른쪽 카드는 복제만으로 부족한 경우예요. 지운 값을 되찾으려면 백업이 필요하고 잃으면 안 되는 원본은 서고(DB)에 둬요">
<rect class="line" x="6" y="6" width="190" height="188" rx="12"/>
<text class="label center" x="101" y="30">이럴 때 써요</text>
<circle class="kafka" cx="34" cy="82" r="17"/><use class="ic" href="#i-outage" x="22" y="70" width="24" height="24"/><text class="chip" x="122" y="72">고장에도 이어서</text><text class="chip" x="122" y="92">복제+Sentinel</text>
<circle class="kafka" cx="34" cy="150" r="17"/><use class="ic" href="#i-desk" x="22" y="138" width="24" height="24"/><text class="chip" x="122" y="140">옛값도 괜찮은</text><text class="chip" x="122" y="160">읽기 나누기</text>
<rect class="line" x="204" y="6" width="190" height="188" rx="12"/>
<text class="label center" x="299" y="30">복제로는 부족해요</text>
<circle class="box" cx="232" cy="82" r="17"/><use class="ic" href="#i-trash" x="220" y="70" width="24" height="24"/><text class="chip" x="320" y="72">지운 값 찾기는</text><text class="chip" x="320" y="92">백업 필요</text>
<circle class="box" cx="232" cy="150" r="17"/><use class="ic" href="#i-stack" x="220" y="138" width="24" height="24"/><text class="chip" x="320" y="140">못 잃는 원본은</text><text class="chip" x="320" y="160">서고(DB)에</text>
</svg>
<ol class="steps">
<li>대표에서 지운 값은 복사 책상에서도 지워져요</li>
</ol>
<p class="more">백업은 <a href="{{ '/2026/11/25/redis-persistence/' | relative_url }}">3편</a>에서 봐요 · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/replication/">Redis 공식 문서: 복제</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 데이터가 책상 한 대에 다 안 담기면 복제를 늘리면 되나요?</summary>
<p>A. 복사 책상은 같은 데이터를 한 벌 더 가지므로 담을 수 있는 양은 늘지 않아요. 데이터를 여러 대에 나눠 담을 때는 <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/scaling#redis-cluster-101">Redis Cluster</a>를 써요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>대표가 꺼졌다 빈 채로 켜지면 복사 책상도 비어요</h3>
<svg class="dg" viewBox="0 0 400 392" role="img" aria-label="디스크 저장을 끈 대표 책상의 해님 책 기록을 순서대로 보여 주는 그림. 1 평소에는 복사 책상이 대표를 따라 해서 둘 다 대출 중이에요. 2 대표의 Redis가 갑자기 꺼지고 복사 책상은 대출 중이에요. 3 지킴이가 알기 전에 재시작 도구가 대표의 Redis를 바로 다시 켜는데 저장해 둔 것이 없어 비어 있어요. 4 복사 책상이 다시 켜진 대표와 똑같이 맞추려고 자기 대출 기록을 지워요">
<text class="big" x="110" y="22">대표 책상</text><text class="big" x="290" y="22">복사 책상</text>
<text class="small" x="200" y="46">해님 책 기록 · 대표는 디스크 기록(RDB·AOF) 끔</text>
<text class="chip" x="200" y="78">① 평소: 복사 책상이 대표를 따라 해요</text>
<rect class="box" x="30" y="92" width="160" height="38" rx="8"/><text class="chip" x="110" y="111">대출 중</text>
<rect class="box" x="210" y="92" width="160" height="38" rx="8"/><text class="chip" x="290" y="111">대출 중</text>
<text class="chip" x="200" y="158">② 대표의 Redis가 갑자기 꺼져요</text>
<rect class="line dash" x="30" y="172" width="160" height="38" rx="8"/><text class="small" x="110" y="191">꺼짐</text>
<rect class="box" x="210" y="172" width="160" height="38" rx="8"/><text class="chip" x="290" y="191">대출 중</text>
<text class="chip" x="200" y="238">③ 지킴이가 알기 전에 재시작 도구가 Redis를 켜요</text>
<rect class="bad" x="30" y="252" width="160" height="38" rx="8"/><text class="chip" x="110" y="271">빈 채로 켜짐</text>
<rect class="box" x="210" y="252" width="160" height="38" rx="8"/><text class="chip" x="290" y="271">대출 중</text>
<text class="chip" x="200" y="318">④ 복사 책상이 빈 대표와 똑같이 맞춰요</text>
<rect class="line dash" x="30" y="332" width="160" height="38" rx="8"/><text class="small" x="110" y="351">비어 있음</text>
<rect class="bad" x="210" y="332" width="160" height="38" rx="8"/><text class="chip" x="290" y="351">대출 기록 지움</text>
</svg>
<ol class="steps">
<li>디스크 기록을 끈 대표는 다시 켜지면 값이 없어요</li>
<li>재시작 도구가 대표를 빨리 켜면 지킴이는 고장을 모를 수 있어요</li>
<li>운영자는 디스크 기록을 켜거나 자동 재시작을 꺼요</li>
</ol>
<p class="more">디스크 기록은 <a href="{{ '/2026/11/25/redis-persistence/' | relative_url }}">3편</a>에서 봐요 · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/replication/#safety-of-replication-when-master-has-persistence-turned-off">Redis 공식 문서: 저장을 끈 마스터의 위험</a></p>
</section>

<section class="slide">
<h3>복사가 끊기면 대표가 쓰기를 막게 할 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 440" role="img" aria-label="복사 책상과 통신이 끊긴 대표에 앱 A가 쓰는 상황을 위아래로 비교한 그림. 위는 min-replicas-to-write가 기본값 0인 경우예요. 1 대표와 복사 책상의 통신이 끊겨요. 2 앱 A가 써요. 3 대표는 적었다고 답하고, 새 대표가 생기면 이 기록은 사라질 수 있어요. 아래는 min-replicas-to-write 1, min-replicas-max-lag 10으로 설정한 예시예요. 1 복사 책상의 응답이 10초 넘게 없어요. 2 앱 A가 써요. 3 대표가 쓰기를 거절해 앱 A는 오류를 받아요">
<defs><marker id="r8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="212" rx="12"/>
<text class="label center" x="200" y="24">운영자가 설정 안 함 (기본)</text>
<text class="mono" x="200" y="46" text-anchor="middle">min-replicas-to-write 0</text>
<text class="chip" x="200" y="72">① 대표와 복사 책상의 통신이 끊겨요</text>
<path class="line" d="M84,104 L174,104" marker-end="url(#r8)"/><text class="chip" x="129" y="90">② 앱 A가 써요</text>
<path class="line dash" d="M224,104 L258,104"/><path class="line dash" d="M282,104 L316,104"/>
<circle class="bad" cx="270" cy="104" r="11"/><text class="chip" x="270" y="104">✕</text>
<circle class="box" cx="60" cy="104" r="22"/><use class="ic" href="#i-user" x="45" y="89" width="30" height="30"/><text class="chip" x="60" y="142">앱 A</text>
<circle class="kafka" cx="200" cy="104" r="22"/><use class="ic" href="#i-desk" x="185" y="89" width="30" height="30"/><text class="chip" x="200" y="142">대표</text>
<circle class="new" cx="340" cy="104" r="22"/><use class="ic" href="#i-desk" x="325" y="89" width="30" height="30"/><text class="chip" x="340" y="142">복사 책상</text>
<text class="chip" x="200" y="176">③ 대표는 “적었어”라고 답해요</text>
<text class="alert" x="200" y="200">새 대표가 생기면 이 기록은 사라질 수 있어요</text>
<rect class="line" x="4" y="224" width="392" height="212" rx="12"/>
<text class="label center" x="200" y="244">운영자가 설정함 (1대와 10초는 예시)</text>
<text class="mono" x="200" y="262" text-anchor="middle">min-replicas-to-write 1</text>
<text class="mono" x="200" y="278" text-anchor="middle">min-replicas-max-lag 10</text>
<text class="chip" x="200" y="296">① 복사 책상의 응답이 10초 넘게 없어요</text>
<path class="line" d="M84,324 L174,324" marker-end="url(#r8)"/><text class="chip" x="129" y="310">② 앱 A가 써요</text>
<path class="line dash" d="M224,324 L258,324"/><path class="line dash" d="M282,324 L316,324"/>
<circle class="bad" cx="270" cy="324" r="11"/><text class="chip" x="270" y="324">✕</text>
<circle class="box" cx="60" cy="324" r="22"/><use class="ic" href="#i-user" x="45" y="309" width="30" height="30"/><text class="chip" x="60" y="362">앱 A</text>
<circle class="kafka" cx="200" cy="324" r="22"/><use class="ic" href="#i-desk" x="185" y="309" width="30" height="30"/><text class="chip" x="200" y="362">대표</text>
<circle class="new" cx="340" cy="324" r="22"/><use class="ic" href="#i-desk" x="325" y="309" width="30" height="30"/><text class="chip" x="340" y="362">복사 책상</text>
<text class="chip" x="200" y="396">③ 대표가 쓰기를 거절해요</text>
<text class="chip" x="200" y="420">앱 A는 오류를 받아요</text>
</svg>
<ol class="steps">
<li>설정해도 거절 전에 받은 기록은 사라질 수 있어요</li>
<li>설정하면 복사 책상 고장에도 쓰기가 막힐 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#consistency-under-partitions">Redis 공식 문서: 연결이 갈릴 때의 일관성</a> · <a href="https://raw.githubusercontent.com/redis/redis/8.0/redis.conf">Redis 8.0 redis.conf</a></p>
</section>
</div>

</div>
