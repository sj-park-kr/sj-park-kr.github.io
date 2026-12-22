---
layout: post
design: night
product_ui: true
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
{% include redis-art.html %}
<marker id="persist" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">정전: 책상 위 대출 기록이 사라져요</h2>

<section class="slide">
<h3>책상에만 적은 대출 기록은 정전 때 사라져요</h3>
<svg class="dg" viewBox="0 0 400 195" role="img" aria-label="정전 전에는 책상 위 해님 책 대출표에 대출 중이라고 적혀 있어요. 정전 뒤 다시 켠 책상에는 대출표가 없어요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="190" height="187" rx="12"/>
<text class="label center" x="100" y="25">정전 전</text>
<rect class="line" x="205" y="4" width="190" height="187" rx="12"/>
<text class="label center" x="300" y="25">다시 켠 뒤</text>
<path class="rule" d="M200,12 L200,185"/>
<use href="#rd-desk" x="28" y="118" width="144" height="44"/>
<use href="#rd-card" x="32" y="46" width="136" height="72"/>
<use href="#rd-book" x="37" y="58" width="45" height="58"/>
<text class="small" x="123" y="73">대출표</text>
<text class="big" x="123" y="98">대출 중</text>
<use href="#rd-desk" x="228" y="118" width="144" height="44"/>
<rect class="line dash" x="234" y="49" width="132" height="65" rx="6"/>
<text class="small" x="300" y="82">기록 없음</text>
<text class="chip" x="100" y="179">책상에만 적은 대출 기록</text>
<text class="alert" x="300" y="179">빈 책상</text>
</g>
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
<svg class="dg" viewBox="0 0 400 325" role="img" aria-label="서고(DB)에 있는 해님 책 소개는 다시 책상에 채울 수 있어요. 대출 기록은 서고에 원본이 없어 책상이 비어 있어요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="190" height="317" rx="12"/>
<text class="label center" x="100" y="25">책 소개</text>
<rect class="line" x="205" y="4" width="190" height="317" rx="12"/>
<text class="label center" x="300" y="25">대출 기록</text>
<path class="rule" d="M200,12 L200,315"/>
<use href="#rd-shelf" x="46" y="44" width="108" height="93"/>
<text class="chip" x="100" y="155">서고에 원본 있음</text>
<use href="#rd-drawer" x="240" y="65" width="120" height="60"/>
<text class="chip" x="300" y="88">대출표 없음</text>
<text class="chip" x="300" y="155">서고에 원본 없음</text>
<path class="line" d="M100,171 L100,199" marker-end="url(#persist)"/>
<use href="#rd-stop" x="284" y="169" width="32" height="32"/>
<use href="#rd-book" x="72" y="204" width="56" height="72"/>
<use href="#rd-desk" x="28" y="276" width="144" height="44"/>
<use href="#rd-desk" x="228" y="276" width="144" height="44"/>
<rect class="line dash" x="234" y="207" width="132" height="65" rx="6"/>
<text class="small" x="300" y="240">기록 없음</text>
</g>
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
<svg class="dg" viewBox="0 0 400 205" role="img" aria-label="해님 책은 대출 중이고 달님 책은 반납 완료인 순간의 책상과 그 상태를 담아 디스크에 둔 사진 파일이 나란히 있어요. RDB는 Redis Database의 줄임말이에요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="190" height="197" rx="12"/>
<text class="label center" x="100" y="25">책상 · 메모리</text>
<rect class="line" x="205" y="4" width="190" height="197" rx="12"/>
<text class="label center" x="300" y="25">사진 파일 · 디스크</text>
<path class="rule" d="M200,12 L200,166"/>
<use href="#rd-card" x="28" y="46" width="144" height="72"/>
<text class="big" x="100" y="74">해님 · 대출 중</text>
<text class="chip" x="100" y="99">달님 · 반납 완료</text>
<use href="#rd-desk" x="28" y="118" width="144" height="44"/>
<use href="#rd-photo" x="220" y="46" width="160" height="116"/>
<text class="big" x="300" y="69">해님 · 대출 중</text>
<text class="chip" x="300" y="93">달님 · 반납 완료</text>
<text class="chip rd-ink" x="300" y="147">RDB 사진</text>
<text class="small" x="200" y="183">RDB = Redis Database</text>
</g>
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
<svg class="dg" viewBox="0 0 400 247" role="img" aria-label="Redis가 마지막 사진부터 시간과 바뀐 횟수를 재다가 조건이 차면 책상을 찍어 책상 사진(RDB)을 만들어요. 1시간이 지났고 그동안 값이 1번 이상 바뀌었거나, 5분이 지났고 값이 100번 이상 바뀌었거나, 1분이 지났고 값이 1만 번 이상 바뀌었으면 책상 사진(RDB)을 찍어요. 한 칸 안의 두 조건은 모두 맞아야 하고 세 칸 중 한 칸만 맞아도 찍어요. Redis 8.0 설정 파일의 기본 조건이에요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="239" rx="12"/>
<text class="label center" x="200" y="24">마지막 사진 이후 · Redis 8.0 기본 조건</text>
<text class="small" x="90" y="63">지난 시간</text>
<text class="small" x="285" y="63">값이 바뀐 횟수</text>
<rect class="highlight" x="26" y="82" width="348" height="33" rx="6"/>
<text class="big" x="90" y="99">1시간</text>
<text class="chip" x="183" y="99">+</text>
<text class="big" x="285" y="99">1번 이상</text>
<rect class="highlight" x="26" y="121" width="348" height="33" rx="6"/>
<text class="big" x="90" y="138">5분</text>
<text class="chip" x="183" y="138">+</text>
<text class="big" x="285" y="138">100번 이상</text>
<rect class="highlight" x="26" y="160" width="348" height="33" rx="6"/>
<text class="big" x="90" y="177">1분</text>
<text class="chip" x="183" y="177">+</text>
<text class="big" x="285" y="177">1만 번 이상</text>
<text class="big" x="200" y="221">어느 한 줄의 두 조건을 채우면 촬영</text>
</g>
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
<svg class="dg" viewBox="0 0 400 524" role="img" aria-label="해님 책이 대출 중일 때 Redis가 사진을 찍어요. 반납 뒤 책상은 반납 완료지만 사진에는 대출 중으로 남아요. 새 사진을 찍기 전에 정전이 나면 책상 기록이 사라져요. 다시 켠 Redis가 사진을 읽으면 대출 중으로 돌아가요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="166" rx="12"/>
<text class="label center" x="200" y="24">사진을 찍은 순간</text>
<use href="#rd-desk" x="11" y="114" width="144" height="44"/>
<use href="#rd-card" x="15" y="42" width="136" height="72"/>
<use href="#rd-book" x="20" y="54" width="45" height="58"/>
<text class="small" x="106" y="69">대출표</text>
<text class="big" x="106" y="94">대출 중</text>
<use href="#rd-photo" x="229" y="42" width="160" height="116"/>
<text class="big" x="309" y="77">해님 · 대출 중</text>
<text class="chip rd-ink" x="309" y="143">RDB 사진</text>
<text class="chip" x="192" y="86">저장</text>
<path class="line" d="M163,103 L221,103" marker-end="url(#persist)"/>
<path class="rule" d="M12,173 L388,173"/>
<rect class="line" x="5" y="177" width="390" height="166" rx="12"/>
<text class="label center" x="200" y="197">반납 뒤 · 새 사진 전에 정전</text>
<use href="#rd-desk" x="11" y="287" width="144" height="44"/>
<use href="#rd-card" x="15" y="215" width="136" height="72"/>
<use href="#rd-book" x="20" y="227" width="45" height="58"/>
<text class="small" x="106" y="242">대출표</text>
<text class="big" x="106" y="267">반납 완료</text>
<use href="#rd-photo" x="229" y="215" width="160" height="116"/>
<text class="big" x="309" y="250">해님 · 대출 중</text>
<text class="chip rd-ink" x="309" y="316">RDB 사진</text>
<text class="chip" x="192" y="247">사진은</text>
<text class="chip" x="192" y="270">그대로</text>
<path class="rule" d="M12,346 L388,346"/>
<rect class="line" x="5" y="350" width="390" height="166" rx="12"/>
<text class="label center" x="200" y="370">재시작 뒤 · 사진에서 복구</text>
<use href="#rd-desk" x="11" y="460" width="144" height="44"/>
<use href="#rd-card" x="15" y="388" width="136" height="72"/>
<use href="#rd-book" x="20" y="400" width="45" height="58"/>
<text class="small" x="106" y="415">대출표</text>
<text class="big" x="106" y="440">대출 중</text>
<use href="#rd-photo" x="229" y="388" width="160" height="116"/>
<text class="big" x="309" y="423">해님 · 대출 중</text>
<text class="chip rd-ink" x="309" y="489">RDB 사진</text>
<text class="chip" x="192" y="432">읽기</text>
<path class="line" d="M221,449 L163,449" marker-end="url(#persist)"/>
</g>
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
<svg class="dg" viewBox="0 0 400 385" role="img" aria-label="위아래 두 칸에서 책상(Redis)과 디스크의 AOF 일지 파일을 같은 자리에 둔 그림. 위는 켜져 있는 동안이에요. Redis가 해님 책의 대출과 반납처럼 값을 바꾼 명령을 일지에 순서대로 덧붙여요. 아래는 다시 켠 뒤예요. Redis가 디스크의 일지에 적힌 대출, 반납을 순서대로 다시 처리해 책상의 해님 책은 반납 완료가 돼요. AOF는 Append Only File의 줄임말이고 기본은 꺼짐이에요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="166" rx="12"/>
<text class="label center" x="200" y="24">저장 · 바꾼 명령을 디스크 일지에 덧붙여요</text>
<use href="#rd-desk" x="11" y="114" width="144" height="44"/>
<use href="#rd-card" x="15" y="42" width="136" height="72"/>
<use href="#rd-book" x="20" y="54" width="45" height="58"/>
<text class="small" x="106" y="69">대출표</text>
<text class="big" x="106" y="94">반납 완료</text>
<use href="#rd-log" x="243" y="42" width="144" height="116"/>
<text class="big" x="321" y="64">해님 · 일지</text>
<text class="chip" x="321" y="98">1   대출</text>
<text class="chip" x="321" y="130">2   반납</text>
<text class="chip" x="198.5" y="87">기록</text>
<path class="line" d="M163,104 L234,104" marker-end="url(#persist)"/>
<rect class="line" x="5" y="178" width="390" height="196" rx="12"/>
<text class="label center" x="200" y="198">재시작 · 일지 순서대로 다시 처리해요</text>
<use href="#rd-desk" x="11" y="288" width="144" height="44"/>
<use href="#rd-card" x="15" y="216" width="136" height="72"/>
<use href="#rd-book" x="20" y="228" width="45" height="58"/>
<text class="small" x="106" y="243">대출표</text>
<text class="big" x="106" y="268">반납 완료</text>
<use href="#rd-log" x="243" y="216" width="144" height="116"/>
<text class="big" x="321" y="238">해님 · 일지</text>
<text class="chip" x="321" y="272">1   대출</text>
<text class="chip" x="321" y="304">2   반납</text>
<text class="chip" x="198.5" y="261">읽기</text>
<path class="line" d="M234,278 L163,278" marker-end="url(#persist)"/>
<path class="rule" d="M12,174 L388,174"/>
<text class="small" x="200" y="362">AOF = Append Only File · 기본은 꺼짐</text>
</g>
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
<svg class="dg" viewBox="0 0 400 445" role="img" aria-label="앱이 해님 책 반납을 요청하고 답을 받자마자 정전이 난 예시예요. 기본값 everysec는 1초마다 디스크에 기록해요(fsync). 다음 기록 전에 정전이 나서 반납이 사라지면 대출 중으로 돌아가요. always는 매번 디스크에 남긴 뒤 답해 느리지만 반납까지 복구돼요. no는 기록 시점을 운영체제에 맡겨요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="190" height="437" rx="12"/>
<text class="label center" x="100" y="25">1초마다 · everysec</text>
<rect class="line" x="205" y="4" width="190" height="437" rx="12"/>
<text class="label center" x="300" y="25">매번 · always</text>
<path class="rule" d="M200,12 L200,408"/>
<text class="small" x="100" y="53">기본 · 확정 대기 안 함</text>
<text class="chip" x="100" y="90">앱의 반납 요청</text>
<text class="chip" x="100" y="121">기록 확정 전 응답</text>
<rect class="highlight" x="17" y="144" width="166" height="38" rx="6"/>
<text class="alert" x="100" y="163">응답 직후 정전</text>
<text class="small" x="100" y="208">디스크에 남은 일지</text>
<use href="#rd-log" x="28" y="226" width="144" height="116"/>
<text class="big" x="106" y="248">해님 · 일지</text>
<text class="chip" x="106" y="282">1   대출</text>
<text class="chip" x="106" y="314">—</text>
<text class="big" x="100" y="370">복구 후 대출 중</text>
<text class="chip" x="100" y="399">최근 1초쯤 손실 가능</text>
<text class="small" x="300" y="53">기록을 기다려 느려요</text>
<text class="chip" x="300" y="90">앱의 반납 요청</text>
<text class="big" x="300" y="121">기록 확정 후 응답</text>
<rect class="highlight" x="217" y="144" width="166" height="38" rx="6"/>
<text class="alert" x="300" y="163">응답 직후 정전</text>
<text class="small" x="300" y="208">디스크에 남은 일지</text>
<use href="#rd-log" x="228" y="226" width="144" height="116"/>
<text class="big" x="306" y="248">해님 · 일지</text>
<text class="chip" x="306" y="282">1   대출</text>
<text class="chip" x="306" y="314">2   반납</text>
<text class="big" x="300" y="370">복구 후 반납 완료</text>
<text class="chip" x="300" y="399">반납까지 남음</text>
<text class="small" x="200" y="424">no는 기록 시점을 운영체제에 맡겨요</text>
</g>
</svg>
<ol class="steps">
<li>기본은 Redis가 디스크를 안 기다리고 답해요</li>
<li>반납을 디스크에 남기기 전엔 정전에 약해요</li>
<li>디스크 기록 확정(fsync) 시점을 정해요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/#how-durable-is-the-append-only-file">Redis 공식 문서: 영속성 · AOF의 내구성</a> · <a href="https://raw.githubusercontent.com/redis/redis/8.0/src/aof.c">Redis 8.0 aof.c</a> · <a href="https://raw.githubusercontent.com/redis/redis/8.0/src/server.c">Redis 8.0 server.c</a></p>
</section>

<section class="slide">
<h3>RDB와 AOF는 남기는 것과 잃는 범위가 달라요</h3>
<svg class="dg" viewBox="0 0 400 293" role="img" aria-label="RDB와 AOF를 같은 두 기준으로 나란히 비교한 그림. 왼쪽 RDB는 한 시점의 값 전체를 남겨요. 정상 종료 없이 멈추면 마지막 사진 뒤의 변경을 잃어요. 오른쪽 AOF는 값을 바꾼 명령을 순서대로 남겨요. appendfsync의 기본값인 everysec에서는 정전 때 최근 1초쯤의 변경을 잃을 수 있어요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="190" height="285" rx="12"/>
<text class="label center" x="100" y="25">RDB 사진</text>
<rect class="line" x="205" y="4" width="190" height="285" rx="12"/>
<text class="label center" x="300" y="25">AOF 일지</text>
<path class="rule" d="M200,12 L200,283"/>
<use href="#rd-photo" x="20" y="48" width="160" height="116"/>
<text class="big" x="100" y="83">해님 · 대출 중</text>
<text class="chip rd-ink" x="100" y="149">RDB 사진</text>
<use href="#rd-log" x="228" y="48" width="144" height="116"/>
<text class="big" x="306" y="70">해님 · 일지</text>
<text class="chip" x="306" y="104">1   대출</text>
<text class="chip" x="306" y="136">2   반납</text>
<text class="big" x="100" y="188">한 시점의 값 전체</text>
<text class="big" x="300" y="188">값을 바꾼 명령 순서</text>
<text class="small" x="100" y="226">정전 때 잃을 수 있는 값</text>
<text class="small" x="300" y="226">정전 때 잃을 수 있는 값</text>
<text class="alert" x="100" y="259">사진 뒤의 변경</text>
<text class="alert" x="300" y="259">최근 1초쯤 · everysec</text>
</g>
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
<svg class="dg" viewBox="0 0 400 239" role="img" aria-label="디스크 저장을 언제 켜고 언제 꺼도 되는지 나눈 판단 카드. 왼쪽 RDB나 AOF 저장을 켜는 경우는 서고(DB)에 원본이 없는데 다시 켠 뒤에도 필요한 값이에요. 예는 책상에만 둔 대출 기록이에요. 오른쪽 저장을 꺼도 되는 경우는 서고(DB)에서 다시 채울 수 있는 캐시로만 쓸 때예요. 예는 책 소개예요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="190" height="231" rx="12"/>
<text class="label center" x="100" y="25">RDB나 AOF를 켜요</text>
<rect class="line" x="205" y="4" width="190" height="231" rx="12"/>
<text class="label center" x="300" y="25">꺼도 돼요</text>
<path class="rule" d="M200,12 L200,229"/>
<use href="#rd-desk" x="28" y="119" width="144" height="44"/>
<use href="#rd-card" x="32" y="47" width="136" height="72"/>
<use href="#rd-book" x="37" y="59" width="45" height="58"/>
<text class="small" x="123" y="74">대출표</text>
<text class="big" x="123" y="99">대출 중</text>
<use href="#rd-shelf" x="233" y="47" width="134" height="116"/>
<text class="big" x="100" y="188">대출 기록</text>
<text class="big" x="300" y="188">책 소개 캐시</text>
<text class="chip" x="100" y="215">원본 없고 복구 필요</text>
<text class="chip" x="300" y="215">서고에서 다시 채움</text>
</g>
</svg>
<ol class="steps">
<li>못 채우는 값은 개발자가 저장 설정을 켜요</li>
<li>켜도 최근에 바뀐 값은 잃을 수 있어요</li>
<li>조금도 못 잃는 값은 DB에 둬요</li>
</ol>
<p class="more">서버를 한 대 더 두고 따라 적게 할 때(복제) 저장을 꺼도 되는지는 <a href="{{ '/2026/11/29/redis-replication/' | relative_url }}">4편</a>에서 봐요 · 캐시는 <a href="{{ '/2026/11/16/why-cache/' | relative_url }}">1편</a> · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/">Redis 공식 문서: 영속성</a></p>
</section>

<section class="slide">
<h3>둘 다 켜면 일지로 복구하고 사진은 백업에 써요</h3>
<svg class="dg" viewBox="0 0 400 648" role="img" aria-label="RDB만 켜면 마지막 사진 뒤의 반납을 잃어요. RDB와 AOF를 함께 켜면 재시작할 때 Redis는 AOF만 읽고 일지에 남은 반납까지 복구해요. 공식 문서는 AOF만 켜는 방식을 권하지 않아요. RDB는 백업과 AOF 버그에 대비할 수 있고 큰 데이터에서는 AOF보다 시작이 빨라요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="168" rx="12"/>
<text class="label center" x="200" y="24">RDB만 켠 경우 · 사진 뒤의 변경은 포기</text>
<use href="#rd-desk" x="13" y="116" width="144" height="44"/>
<use href="#rd-card" x="17" y="44" width="136" height="72"/>
<use href="#rd-book" x="22" y="56" width="45" height="58"/>
<text class="small" x="108" y="71">대출표</text>
<text class="big" x="108" y="96">대출 중</text>
<use href="#rd-photo" x="233" y="44" width="160" height="116"/>
<text class="big" x="313" y="79">해님 · 대출 중</text>
<text class="chip rd-ink" x="313" y="145">RDB 사진</text>
<text class="chip" x="195" y="90">읽기</text>
<path class="line" d="M225,107 L165,107" marker-end="url(#persist)"/>
<path class="rule" d="M12,176 L388,176"/>
<rect class="line" x="5" y="180" width="390" height="460" rx="12"/>
<text class="label center" x="200" y="200">둘 다 켠 경우 · 재시작 때 AOF만 읽어요</text>
<use href="#rd-photo" x="5" y="223" width="160" height="116"/>
<text class="big" x="85" y="258">해님 · 대출 중</text>
<text class="chip rd-ink" x="85" y="324">RDB 사진</text>
<use href="#rd-log" x="241" y="223" width="144" height="116"/>
<text class="big" x="319" y="245">해님 · 일지</text>
<text class="chip" x="319" y="279">1   대출</text>
<text class="chip" x="319" y="311">2   반납</text>
<use href="#rd-desk" x="241" y="464" width="144" height="44"/>
<use href="#rd-card" x="245" y="392" width="136" height="72"/>
<use href="#rd-book" x="250" y="404" width="45" height="58"/>
<text class="small" x="336" y="419">대출표</text>
<text class="big" x="336" y="444">반납 완료</text>
<path class="line" d="M313,347 L313,384" marker-end="url(#persist)"/>
<text class="chip" x="260" y="366">읽기</text>
<text class="chip" x="85" y="365">백업용 사진 보관</text>
<text class="chip" x="85" y="439">일지에서 복구</text>
<text class="big" x="85" y="467">반납까지 반영</text>
<text class="alert" x="200" y="542">AOF만 켜는 방식은 공식 문서에서 권하지 않아요</text>
<text class="big" x="200" y="573">RDB 사진을 함께 두는 이유</text>
<text class="chip" x="200" y="599">백업과 AOF 버그에 대비</text>
<text class="chip" x="200" y="622">큰 데이터는 AOF보다 RDB로 더 빨리 시작</text>
</g>
</svg>
<ol class="steps">
<li>둘 다 켠 Redis는 다시 켤 때 AOF를 읽어요</li>
<li>RDB 파일보다 AOF가 더 빠짐없어서예요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/#ok-so-what-should-i-use">Redis 공식 문서: 영속성 · 무엇을 써야 할까</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/#rdb-advantages">RDB의 장점</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/#interactions-between-aof-and-rdb-persistence">AOF와 RDB를 함께 쓸 때</a></p>
</section>

<section class="slide">
<h3>실수로 지운 기록은 다른 곳에 둔 사본에서 찾아요</h3>
<svg class="dg" viewBox="0 0 400 516" role="img" aria-label="위아래 두 칸으로 저장과 백업을 비교한 그림. 위는 해님 책의 대출 기록을 실수로 지운 뒤의 저장 파일이에요. Redis는 AOF 일지에 삭제를 적고, RDB 사진을 새로 찍으면 지운 결과가 담겨요. 삭제가 반영된 파일에는 대출 기록이 없어요. 아래는 지우기 전에 해 둔 백업이에요. 1 개발자가 예약한 작업이 RDB 파일을 날짜별로 복사해요. 2 하루 1번 이상 그 사본을 Redis 컴퓨터 밖의 다른 컴퓨터로 옮겨요. 11월 24일에 만든 사본으로 해님 책 대출 중 기록을 복구해요. 날짜는 예시예요. 사본을 같은 컴퓨터에만 두면 그 컴퓨터가 고장 날 때 함께 잃어요. 하루 1번 이상 밖으로 옮기는 것은 Redis 공식 문서의 권장이에요.">
<g class="product-art">
<rect class="line" x="5" y="4" width="390" height="193" rx="12"/>
<text class="label center" x="200" y="24">해님 대출표를 실수로 지운 뒤</text>
<use href="#rd-log" x="28" y="45" width="144" height="116"/>
<text class="big" x="106" y="67">해님 · 일지</text>
<text class="chip" x="106" y="101">1   대출</text>
<text class="alert" x="106" y="133">2   삭제</text>
<use href="#rd-photo" x="220" y="45" width="160" height="116"/>
<text class="small" x="300" y="81">기록 없음</text>
<text class="chip rd-ink" x="300" y="146">RDB 사진</text>
<text class="chip" x="100" y="180">AOF에 삭제 기록</text>
<text class="chip" x="300" y="180">새 RDB에 삭제 반영</text>
<path class="rule" d="M12,201 L388,201"/>
<rect class="line" x="5" y="205" width="390" height="307" rx="12"/>
<text class="label center" x="200" y="225">삭제 전 사본에서 복구 · 날짜는 예시</text>
<use href="#rd-desk" x="11" y="333" width="144" height="44"/>
<use href="#rd-card" x="15" y="261" width="136" height="72"/>
<use href="#rd-book" x="20" y="273" width="45" height="58"/>
<text class="small" x="106" y="288">대출표</text>
<text class="big" x="106" y="313">대출 중</text>
<rect class="rd-steel" x="220" y="249" width="174" height="130" rx="8"/>
<use href="#rd-photo" x="227" y="256" width="160" height="116"/>
<text class="big" x="307" y="291">해님 · 대출 중</text>
<text class="chip rd-ink" x="307" y="357">11월 24일 사본</text>
<path class="rd-steel" d="M300 379H314V387H347V392H267V387H300Z"/>
<text class="chip" x="187" y="301">복구</text>
<path class="line" d="M211,318 L163,318" marker-end="url(#persist)"/>
<text class="big" x="83" y="401">Redis 책상</text>
<text class="big" x="307" y="410">다른 컴퓨터</text>
<text class="chip" x="200" y="437">예약 작업으로 RDB를 날짜별로 복사</text>
<text class="chip" x="200" y="464">하루 1번 이상 다른 컴퓨터에 보관 · 공식 권장</text>
<text class="alert" x="200" y="492">같은 컴퓨터에만 두면 고장 때 함께 잃어요</text>
</g>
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
