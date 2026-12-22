---
layout: post
design: night
product_ui: true
title: "Redis 값이 한 대에 안 담기면? 번호 서랍으로 보는 Redis Cluster"
description: "Redis Cluster가 왜 필요하고 복제와 뭐가 다른지, 해시 슬롯 16384개로 키를 나누는 방법, MOVED 길 안내, 해시 태그와 CROSSSLOT 오류, 장애 전환, 인기 키처럼 조심할 점을 그림으로 설명합니다."
date: 2026-11-29 20:50:00 +0900
series: redis
episode: 5
summary: "Redis Cluster는 번호 서랍을 책상 여럿이 나눠 맡는 방식이에요. 키 이름으로 서랍 번호를 계산하고 앱은 그 서랍을 맡은 책상을 찾아가요."
youtube: HRZq0v-rDGQ
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
{% include redis-art.html %}
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 책상 한 대에는 끝이 있어요</h2>

<section class="slide">
<h3>값이 계속 늘면 책상 한 대에 다 못 담아요</h3>
<svg class="dg" viewBox="0 0 400 205" role="img" aria-label="앱이 새 값 4를 보내지만 책상에 값 1, 2, 3이 차 있어 빈칸이 없어요. 용량은 예시예요.">
<defs><marker id="cl1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="197" rx="12"/>
<use href="#rd-app" x="28" y="59" width="72" height="62"/>
<text class="big" x="64" y="153">앱</text>
<rect class="selected" x="147" y="56" width="36" height="32" rx="5"/>
<text class="big white" x="165" y="72">4</text>
<text class="big" x="165" y="32">새 값</text>
<path class="line" d="M108,105 L222,105" marker-end="url(#cl1)"/>
<use href="#rd-stop" x="228" y="89" width="32" height="32"/>
<use href="#rd-drawer" x="262" y="59" width="120" height="60"/>
<rect class="highlight" x="276" y="69" width="28" height="26" rx="5"/>
<text class="big" x="290" y="82">1</text>
<rect class="highlight" x="308" y="69" width="28" height="26" rx="5"/>
<text class="big" x="322" y="82">2</text>
<rect class="highlight" x="340" y="69" width="28" height="26" rx="5"/>
<text class="big" x="354" y="82">3</text>
<use href="#rd-desk" x="262" y="119" width="120" height="37"/>
<text class="big" x="322" y="177">빈칸 없음</text>
</g>
</svg>
<ol class="steps">
<li>Redis는 값을 서버의 메모리에 담아요</li>
<li>서버 한 대의 메모리에는 한계가 있어요 (예시)</li>
</ol>
<p class="more">책상이 찼을 때 값을 치우는 규칙은 <a href="{{ '/2026/11/16/why-cache/' | relative_url }}">1편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>복사 책상을 늘려도 담는 양은 그대로예요</h3>
<svg class="dg" viewBox="0 0 400 352" role="img" aria-label="복제하면 세 책상 모두 값 1, 2, 3으로 가득 차요. 나눠 담으면 새 값 4도 A에 들어가고 빈칸이 다섯 개 남아요. 용량은 예시예요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="168" rx="12"/>
<text class="label center" x="200" y="23">복제 · 새 값 4를 넣을 곳이 없어요</text>
<use href="#rd-drawer" x="10" y="45" width="120" height="60"/>
<rect class="highlight" x="24" y="55" width="28" height="26" rx="5"/>
<text class="big" x="38" y="68">1</text>
<rect class="highlight" x="56" y="55" width="28" height="26" rx="5"/>
<text class="big" x="70" y="68">2</text>
<rect class="highlight" x="88" y="55" width="28" height="26" rx="5"/>
<text class="big" x="102" y="68">3</text>
<use href="#rd-desk" x="10" y="105" width="120" height="37"/>
<text class="big" x="70" y="157">대표</text>
<use href="#rd-drawer" x="140" y="45" width="120" height="60"/>
<rect class="highlight" x="154" y="55" width="28" height="26" rx="5"/>
<text class="big" x="168" y="68">1</text>
<rect class="highlight" x="186" y="55" width="28" height="26" rx="5"/>
<text class="big" x="200" y="68">2</text>
<rect class="highlight" x="218" y="55" width="28" height="26" rx="5"/>
<text class="big" x="232" y="68">3</text>
<use href="#rd-desk" x="140" y="105" width="120" height="37"/>
<text class="big" x="200" y="157">복사 1</text>
<use href="#rd-drawer" x="270" y="45" width="120" height="60"/>
<rect class="highlight" x="284" y="55" width="28" height="26" rx="5"/>
<text class="big" x="298" y="68">1</text>
<rect class="highlight" x="316" y="55" width="28" height="26" rx="5"/>
<text class="big" x="330" y="68">2</text>
<rect class="highlight" x="348" y="55" width="28" height="26" rx="5"/>
<text class="big" x="362" y="68">3</text>
<use href="#rd-desk" x="270" y="105" width="120" height="37"/>
<text class="big" x="330" y="157">복사 2</text>
<rect class="line" x="4" y="180" width="392" height="168" rx="12"/>
<text class="label center" x="200" y="199">나눠 담기 · 새 값 4도 저장</text>
<use href="#rd-drawer" x="10" y="221" width="120" height="60"/>
<rect class="highlight" x="24" y="231" width="28" height="26" rx="5"/>
<text class="big" x="38" y="244">1</text>
<rect class="selected" x="56" y="231" width="28" height="26" rx="5"/>
<text class="big white" x="70" y="244">4</text>
<rect class="line dash" x="89" y="232" width="26" height="24" rx="5"/>
<use href="#rd-desk" x="10" y="281" width="120" height="37"/>
<text class="big" x="70" y="333">대표 A</text>
<use href="#rd-drawer" x="140" y="221" width="120" height="60"/>
<rect class="highlight" x="154" y="231" width="28" height="26" rx="5"/>
<text class="big" x="168" y="244">2</text>
<rect class="line dash" x="187" y="232" width="26" height="24" rx="5"/>
<rect class="line dash" x="219" y="232" width="26" height="24" rx="5"/>
<use href="#rd-desk" x="140" y="281" width="120" height="37"/>
<text class="big" x="200" y="333">대표 B</text>
<use href="#rd-drawer" x="270" y="221" width="120" height="60"/>
<rect class="highlight" x="284" y="231" width="28" height="26" rx="5"/>
<text class="big" x="298" y="244">3</text>
<rect class="line dash" x="317" y="232" width="26" height="24" rx="5"/>
<rect class="line dash" x="349" y="232" width="26" height="24" rx="5"/>
<use href="#rd-desk" x="270" y="281" width="120" height="37"/>
<text class="big" x="330" y="333">대표 C</text>
<path class="rule" d="M12,176 L388,176"/>
</g>
</svg>
<ol class="steps">
<li>복사(레플리카)는 대표(마스터)와 값이 같아요</li>
<li>값을 나눠 담으면 빈칸이 생겨요 (샤딩 예시)</li>
<li>두 방법은 함께 쓸 수 있어요</li>
</ol>
<p class="more">복제는 <a href="{{ '/2026/11/29/redis-replication/' | relative_url }}">4편 복제와 Sentinel</a>에서 봐요</p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">서랍: 번호로 나눠 맡아요</h2>

<section class="slide">
<h3>클러스터는 책상 여럿이 값을 나눠 맡아요</h3>
<svg class="dg" viewBox="0 0 400 226" role="img" aria-label="대표 A, B, C가 서랍 16384개를 나눠 맡아요. 예시에서 A는 0~5500번, B는 5501~11000번, C는 11001~16383번이에요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="218" rx="12"/>
<text class="label center" x="200" y="24">서랍 16,384개 · 담당 범위 예시</text>
<rect class="rd-blue" x="9" y="51" width="122" height="14" rx="5"/>
<text class="chip" x="70" y="90">0~5500</text>
<use href="#rd-drawer" x="10" y="110" width="120" height="60"/>
<text class="big" x="70" y="133">759번</text>
<text class="big" x="70" y="200">대표 A</text>
<rect class="rd-red" x="139" y="51" width="122" height="14" rx="5"/>
<text class="chip" x="200" y="90">5501~11000</text>
<use href="#rd-drawer" x="140" y="110" width="120" height="60"/>
<text class="big" x="200" y="133">8885번</text>
<text class="big" x="200" y="200">대표 B</text>
<rect class="rd-green" x="269" y="51" width="122" height="14" rx="5"/>
<text class="chip" x="330" y="90">11001~16383</text>
<use href="#rd-drawer" x="270" y="110" width="120" height="60"/>
<text class="big" x="330" y="133">12948번</text>
<text class="big" x="330" y="200">대표 C</text>
</g>
</svg>
<ol class="steps">
<li>이렇게 나눠 담는 기능이 Redis Cluster예요</li>
<li>이름표(키)마다 서랍(해시 슬롯)이 정해져요</li>
<li>값을 쓰는 요청도 담당 대표가 받아요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/">Redis 공식 문서: Cluster로 확장</a> · <a href="https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/">Redis Cluster 명세</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>키 이름을 계산하면 서랍 번호가 나와요</h3>
<svg class="dg" viewBox="0 0 400 282" role="img" aria-label="키 이름의 CRC16 값을 16384로 나눈 나머지가 서랍 번호예요. book:3은 41653을 나눈 나머지가 8885라서 B가 맡아요. 담당은 예시예요.">
<defs><marker id="cl4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="274" rx="12"/>
<text class="label center" x="200" y="24">CRC16 값을 16,384로 나눈 나머지</text>
<rect class="highlight" x="139" y="48" width="122" height="222" rx="5"/>
<text class="big" x="70" y="70">book:1</text>
<text class="chip" x="70" y="104">33527</text>
<path class="line" d="M70,122 L70,151" marker-end="url(#cl4)"/>
<use href="#rd-drawer" x="10" y="162" width="120" height="60"/>
<text class="big" x="70" y="185">759번</text>
<text class="big" x="70" y="248">대표 A</text>
<text class="big" x="200" y="70">book:3</text>
<text class="chip" x="200" y="104">41653</text>
<path class="line" d="M200,122 L200,151" marker-end="url(#cl4)"/>
<use href="#rd-drawer" x="140" y="162" width="120" height="60"/>
<text class="big" x="200" y="185">8885번</text>
<text class="big" x="200" y="248">대표 B</text>
<text class="big" x="330" y="70">book:2</text>
<text class="chip" x="330" y="104">45716</text>
<path class="line" d="M330,122 L330,151" marker-end="url(#cl4)"/>
<use href="#rd-drawer" x="270" y="162" width="120" height="60"/>
<text class="big" x="330" y="185">12948번</text>
<text class="big" x="330" y="248">대표 C</text>
</g>
</svg>
<ol class="steps">
<li>앱은 요청 전에 키로 서랍 번호를 구해요</li>
<li>CRC16은 이름을 숫자로 바꾸는 계산이에요</li>
<li>그 번호의 서랍을 가진 책상에 저장해요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/#key-distribution-model">Redis Cluster 명세: 키를 나누는 방법</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 서랍 없이 키를 책상에 바로 나눠 주면 안 되나요?</summary>
<p>A. 책상 수로 바로 나누면 책상을 늘릴 때 많은 키의 담당이 바뀔 수 있어요. 서랍을 두면 키의 번호는 그대로 두고 어느 서랍을 누가 맡는지만 바꾸면 돼요.</p>
</details>
</aside>
</div>

<div class="slide-with-question">
<section class="slide">
<h3>운영자가 서랍을 옮겨야 새 책상이 맡아요</h3>
<svg class="dg" viewBox="0 0 400 400" role="img" aria-label="운영자가 book:3을 담은 8885번 서랍 하나를 B에서 새 대표 D로 옮겨요. 번호는 그대로예요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="192" rx="12"/>
<text class="label center" x="200" y="23">새 책상 D를 들인 직후</text>
<text class="big" x="100" y="54">book:3</text>
<use href="#rd-drawer" x="40" y="72" width="120" height="60"/>
<text class="big" x="100" y="95">8885번</text>
<text class="small" x="300" y="100">맡은 서랍 없음</text>
<use href="#rd-desk" x="28" y="132" width="144" height="44"/>
<use href="#rd-desk" x="228" y="132" width="144" height="44"/>
<text class="big" x="100" y="186">대표 B</text>
<text class="big" x="300" y="186">대표 D</text>
<rect class="line" x="4" y="204" width="392" height="192" rx="12"/>
<text class="label center" x="200" y="223">운영자가 옮긴 뒤</text>
<text class="big" x="300" y="254">book:3</text>
<use href="#rd-drawer" x="240" y="272" width="120" height="60"/>
<text class="big" x="300" y="295">8885번</text>
<text class="small" x="100" y="300">8885번 없음</text>
<use href="#rd-desk" x="28" y="332" width="144" height="44"/>
<use href="#rd-desk" x="228" y="332" width="144" height="44"/>
<text class="big" x="100" y="386">대표 B</text>
<text class="big" x="300" y="386">대표 D</text>
<path class="rule" d="M12,200 L388,200"/>
</g>
</svg>
<ol class="steps">
<li>책상을 넣기만 하면 서랍은 안 옮겨져요</li>
<li>운영자는 Redis의 도구 redis-cli로 옮겨요</li>
<li>옮겨도 book:3의 서랍 번호는 8885번이에요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/#reshard-the-cluster">Redis 공식 문서: 서랍 다시 나누기(resharding)</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 서랍을 옮기는 동안에는 서비스를 멈춰야 하나요?</summary>
<p>A. 공식 문서는 멈추지 않고 옮길 수 있다고 설명해요. 이때 앱의 라이브러리는 ASK라는 임시 길 안내도 처리해야 해요. 여러 키를 함께 다루는 명령은 옮기는 동안 잠시 오류(TRYAGAIN)가 날 수 있어요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">길 찾기: 값이 있는 책상을 찾아가요</h2>

<section class="slide">
<h3>B가 새 담당 D의 주소를 알려줘요</h3>
<svg class="dg" viewBox="0 0 400 335" role="img" aria-label="앱이 B에 book:3을 요청하면 B는 MOVED로 8885번의 새 담당 D의 주소를 알려 줘요. 앱이 D에 다시 요청해 해님을 받아요.">
<defs><marker id="cl6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="327" rx="12"/>
<use href="#rd-app" x="13" y="14" width="60" height="52"/>
<use href="#rd-desk" x="205" y="32" width="96" height="29"/>
<use href="#rd-desk" x="308" y="32" width="88" height="27"/>
<text class="big" x="43" y="84">앱</text>
<text class="big" x="253" y="84">대표 B</text>
<text class="big" x="352" y="84">대표 D</text>
<path class="line dash" d="M43,103 L43,317"/>
<path class="line dash" d="M253,103 L253,317"/>
<path class="line dash" d="M352,103 L352,317"/>
<text class="big" x="148" y="123">① GET book:3</text>
<path class="line" d="M43,140 L253,140" marker-end="url(#cl6)"/>
<text class="chip" x="148" y="177">② MOVED 8885 D의 주소</text>
<path class="line" d="M253,194 L43,194" marker-end="url(#cl6)"/>
<text class="big" x="148" y="231">③ GET book:3</text>
<path class="line" d="M43,248 L352,248" marker-end="url(#cl6)"/>
<text class="big" x="148" y="285">④ 해님</text>
<path class="line" d="M352,302 L43,302" marker-end="url(#cl6)"/>
</g>
</svg>
<ol class="steps">
<li>앱은 예전 담당 B에 book:3을 요청해요</li>
<li>B는 요청을 D에게 대신 전해 주지 않아요</li>
<li>MOVED 답에는 서랍 번호와 D의 주소가 있어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/#moved-redirection">Redis Cluster 명세: MOVED</a></p>
</section>

<section class="slide">
<h3>앱은 서랍 지도를 외워 바로 찾아가요</h3>
<svg class="dg" viewBox="0 0 400 292" role="img" aria-label="앱이 지도에서 8885번의 담당만 B에서 D로 고쳐요. 이웃 서랍은 여전히 B예요. 다음 book:3 요청은 곧바로 D에 보내요.">
<defs><marker id="cl7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="284" rx="12"/>
<text class="big" x="76" y="26">서랍 번호</text>
<text class="big" x="200" y="26">이전 지도</text>
<text class="big" x="324" y="26">수정한 지도</text>
<rect class="highlight" x="14" y="88" width="372" height="40" rx="5"/>
<text class="big" x="76" y="65">8884번</text>
<text class="big" x="200" y="65">B</text>
<text class="big" x="324" y="65">B</text>
<text class="big" x="76" y="108">8885번</text>
<text class="big" x="200" y="108">B</text>
<text class="big" x="324" y="108">D</text>
<text class="big" x="76" y="151">8886번</text>
<text class="big" x="200" y="151">B</text>
<text class="big" x="324" y="151">B</text>
<path class="rule" d="M12,179 L388,179"/>
<use href="#rd-app" x="29" y="194" width="66" height="57"/>
<text class="big" x="62" y="272">앱</text>
<text class="big" x="190" y="213">GET book:3</text>
<path class="line" d="M108,237 L253,237" marker-end="url(#cl7)"/>
<circle class="packet" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="M108,237 L253,237"/></circle>
<use href="#rd-drawer" x="268" y="194" width="120" height="60"/>
<text class="big" x="328" y="217">8885번</text>
<text class="big" x="328" y="272">대표 D</text>
</g>
</svg>
<ol class="steps">
<li>지도는 앱의 클러스터용 라이브러리가 외워요</li>
<li>담당이 바뀌면 MOVED를 받고 지도를 고쳐요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/#moved-redirection">Redis Cluster 명세: 길 안내</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>{ } 속 글자가 같으면 같은 서랍에 가요</h3>
<svg class="dg" viewBox="0 0 400 406" role="img" aria-label="book:3:title과 book:3:loan의 서랍은 1574번과 15866번이라 MGET은 CROSSSLOT 오류가 나요. {book:3}을 붙이면 둘 다 8885번에 있어 제목 해님과 대출 중 상태를 함께 읽어요.">
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="195" rx="12"/>
<text class="label center" x="200" y="24">해시 태그 없이 MGET</text>
<text class="big" x="100" y="58">book:3:title</text>
<use href="#rd-drawer" x="40" y="82" width="120" height="60"/>
<text class="big" x="100" y="105">1574번</text>
<text class="big" x="300" y="58">book:3:loan</text>
<use href="#rd-drawer" x="240" y="82" width="120" height="60"/>
<text class="big" x="300" y="105">15866번</text>
<text class="alert" x="200" y="174">CROSSSLOT 오류</text>
<rect class="line" x="4" y="207" width="392" height="195" rx="12"/>
<text class="label center" x="200" y="227">같은 해시 태그로 MGET</text>
<text class="big" x="100" y="261">{book:3}:title</text>
<text class="big" x="100" y="377">해님</text>
<text class="big" x="300" y="261">{book:3}:loan</text>
<text class="big" x="300" y="377">대출 중</text>
<use href="#rd-drawer" x="140" y="285" width="120" height="60"/>
<text class="big" x="200" y="308">8885번</text>
<use href="#rd-ok" x="184" y="359" width="32" height="32"/>
<path class="rule" d="M12,203 L388,203"/>
</g>
</svg>
<ol class="steps">
<li>MGET은 여러 값을 한 번에 읽는 명령이에요</li>
<li>{ } 안 글자만으로 번호를 내요 (해시 태그)</li>
<li>한 명령의 여러 키는 서랍이 같아야 해요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/#hash-tags">Redis Cluster 명세: 해시 태그</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 하나씩 두 번 읽으면 안 되나요?</summary>
<p>A. 돼요. 키 하나짜리 명령은 서랍이 달라도 각 담당 책상이 처리해요. 서랍을 맞추는 건 MGET이나 트랜잭션처럼 여러 키를 한 번에 다뤄야 할 때예요.</p>
</details>
<details class="author-question">
<summary>초보 독자 Q. 모든 키에 같은 { }를 붙이면 편하지 않나요?</summary>
<p>A. 그러면 모든 키가 한 서랍에 들어가 한 대표에게 몰려요. 같은 사용자의 값처럼 꼭 함께 다룰 키끼리만 { } 안의 글자를 맞춰요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">고장: 복사 책상이 이어받아요</h2>

<section class="slide">
<h3>대표가 멈추면 그 복사 책상이 이어받아요</h3>
<svg class="dg" viewBox="0 0 400 444" role="img" aria-label="대표 세 대인 예시로 돌아가요. B가 멈추면 book:3에 응답이 없어요. A와 C가 고장을 확인하고 B의 복사본이 요청한 승격을 허락해요. 새 대표가 같은 요청에 해님을 답해요.">
<defs><marker id="cl9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="214" rx="12"/>
<text class="label center" x="200" y="24">D를 추가하기 전 예시 · B가 멈췄어요</text>
<use href="#rd-app" x="29" y="68" width="64" height="55"/>
<text class="big" x="61" y="149">앱</text>
<text class="big" x="188" y="67">GET book:3</text>
<path class="line" d="M104,85 L257,85" marker-end="url(#cl9)"/>
<use href="#rd-drawer" x="266" y="54" width="120" height="60"/>
<text class="big" x="326" y="77">8885번</text>
<use href="#rd-desk" x="266" y="114" width="120" height="37"/>
<text class="big" x="326" y="170">대표 B</text>
<use href="#rd-stop" x="171" y="104" width="32" height="32"/>
<text class="alert" x="187" y="155">응답 없음</text>
<text class="chip" x="200" y="199">B의 복사 책상이 A와 C에 승격을 요청해요</text>
<rect class="line" x="4" y="226" width="392" height="214" rx="12"/>
<text class="label center" x="200" y="246">A와 C가 승격을 허락한 뒤</text>
<use href="#rd-app" x="29" y="290" width="64" height="55"/>
<text class="big" x="61" y="371">앱</text>
<text class="big" x="188" y="289">GET book:3</text>
<path class="line" d="M104,307 L257,307" marker-end="url(#cl9)"/>
<use href="#rd-drawer" x="266" y="276" width="120" height="60"/>
<text class="big" x="326" y="299">8885번</text>
<use href="#rd-desk" x="266" y="336" width="120" height="37"/>
<text class="big" x="326" y="392">새 대표</text>
<path class="line" d="M258,345 L104,345" marker-end="url(#cl9)"/>
<text class="big" x="187" y="368">해님</text>
<text class="chip" x="200" y="421">B의 복사 책상이 8885번을 맡아요</text>
<path class="rule" d="M12,222 L388,222"/>
</g>
</svg>
<ol class="steps">
<li>클러스터는 지킴이(Sentinel) 없이 바꿔요</li>
<li>A와 C가 B의 고장을 확인해요</li>
<li>새 대표는 대표 과반의 허락이 필요해요</li>
</ol>
<p class="more">복사가 늦어 값을 잃을 수 있는 틈은 <a href="{{ '/2026/11/29/redis-replication/' | relative_url }}">4편</a>에서 봐요 · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/#replica-election-and-promotion">Redis Cluster 명세: 새 대표 뽑기</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>기본 설정에선 담당 없는 서랍 하나로도 멈춰요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="B와 복사 책상이 모두 멈춰 5501~11000번을 맡을 곳이 없어요. 기본 설정에서는 앱이 A와 C에 요청해도 오류를 받아요.">
<defs><marker id="cl10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="292" rx="12"/>
<text class="label center" x="200" y="23">5501~11000번 · 담당 없음</text>
<use href="#rd-desk" x="40" y="54" width="120" height="37"/>
<use href="#rd-stop" x="84" y="40" width="32" height="32"/>
<text class="big" x="100" y="109">대표 B</text>
<use href="#rd-desk" x="240" y="54" width="120" height="37"/>
<use href="#rd-stop" x="284" y="40" width="32" height="32"/>
<text class="big" x="300" y="109">B의 복사 책상</text>
<path class="rule" d="M12,134 L388,134"/>
<text class="label center" x="200" y="159">기본 설정에서 다른 서랍을 찾으면</text>
<use href="#rd-app" x="172" y="196" width="56" height="48"/>
<text class="big" x="200" y="270">앱</text>
<use href="#rd-desk" x="8" y="206" width="84" height="26"/>
<use href="#rd-desk" x="308" y="206" width="84" height="26"/>
<text class="big" x="50" y="270">대표 A</text>
<text class="big" x="350" y="270">대표 C</text>
<text class="chip" x="130" y="192">book:1</text>
<text class="chip" x="270" y="192">book:2</text>
<path class="line" d="M166,209 L98,209" marker-end="url(#cl10)"/>
<path class="line" d="M234,209 L302,209" marker-end="url(#cl10)"/>
<path class="line" d="M98,233 L166,233" marker-end="url(#cl10)"/>
<path class="line" d="M302,233 L234,233" marker-end="url(#cl10)"/>
<text class="alert" x="130" y="258">오류</text>
<text class="alert" x="270" y="258">오류</text>
</g>
</svg>
<ol class="steps">
<li>기본 설정에서는 A와 C도 오류로 답해요</li>
<li>B의 복사 책상이 살았으면 이어받을 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/#redis-cluster-configuration-parameters">Redis 공식 문서: Cluster 설정</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. A와 C의 서랍은 멀쩡한데 왜 전부 멈추나요?</summary>
<p>A. 기본 설정(cluster-require-full-coverage yes)은 담당이 없는 서랍이 생기면 클러스터 전체를 장애로 봐요. 이 설정을 no로 바꾸면 담당이 남은 서랍의 요청은 계속 처리할 수 있어요. 담당이 없는 서랍의 값은 여전히 쓸 수 없어요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 나눠 담기 전에 확인해요</h2>

<section class="slide">
<h3>한 대에 담기 힘들 때 나눠요</h3>
<svg class="dg" viewBox="0 0 400 262" role="img" aria-label="메모리가 가득 차거나 쓰기가 벅차면 클러스터로 나눠요. 한 대에 여유가 있고 고장만 대비한다면 복제와 Sentinel을 쓸 수 있어요.">
<g class="product-art">
<rect class="line" x="6" y="4" width="188" height="254" rx="12"/>
<text class="label center" x="100" y="29">나눠 담기</text>
<text class="chip" x="100" y="58">대표 3대</text>
<rect class="highlight" x="24" y="76" width="36" height="35" rx="4"/>
<text class="big" x="42" y="94">1</text>
<use href="#rd-desk" x="15" y="111" width="54" height="17"/>
<rect class="highlight" x="82" y="76" width="36" height="35" rx="4"/>
<text class="big" x="100" y="94">2</text>
<use href="#rd-desk" x="73" y="111" width="54" height="17"/>
<rect class="highlight" x="140" y="76" width="36" height="35" rx="4"/>
<text class="big" x="158" y="94">3</text>
<use href="#rd-desk" x="131" y="111" width="54" height="17"/>
<text class="chip" x="100" y="177">용량이나 쓰기 한계</text>
<text class="small" x="100" y="208">여러 대표에 분산</text>
<text class="big" x="100" y="237">Redis Cluster</text>
<rect class="line" x="206" y="4" width="188" height="254" rx="12"/>
<text class="label center" x="300" y="29">한 대로 충분</text>
<text class="chip" x="300" y="58">대표와 복사본</text>
<rect class="highlight" x="219" y="76" width="76" height="35" rx="4"/>
<text class="big" x="257" y="94">1  2  3</text>
<use href="#rd-desk" x="217" y="111" width="80" height="25"/>
<rect class="highlight" x="305" y="76" width="76" height="35" rx="4"/>
<text class="big" x="343" y="94">1  2  3</text>
<use href="#rd-desk" x="303" y="111" width="80" height="25"/>
<text class="chip" x="300" y="177">용량과 쓰기에 여유</text>
<text class="small" x="300" y="208">고장만 대비할 때</text>
<text class="big" x="300" y="237">복제와 Sentinel</text>
<path class="rule" d="M200,12 L200,254"/>
</g>
</svg>
<ol class="steps">
<li>공식 문서는 대표를 3대 이상 두라고 해요</li>
<li>여러 키 명령은 서랍도 맞춰야 해요</li>
</ol>
<p class="more">복제와 Sentinel은 <a href="{{ '/2026/11/29/redis-replication/' | relative_url }}">4편</a>에서 봐요 · 참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/">Redis 공식 문서: Cluster로 확장</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>인기 있는 키 하나는 나눠지지 않아요</h3>
<svg class="dg" viewBox="0 0 400 432" role="img" aria-label="서로 다른 키 세 건은 A, B, C에 한 건씩 가요. book:2만 세 번 찾으면 C가 세 건을 모두 받아요.">
<defs><marker id="cl12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g class="product-art">
<rect class="line" x="4" y="4" width="392" height="208" rx="12"/>
<text class="label center" x="200" y="23">서로 다른 키로 요청 3건</text>
<text class="big" x="70" y="57">book:1</text>
<path class="line" d="M70,74 L70,132" marker-end="url(#cl12)"/>
<use href="#rd-desk" x="16" y="142" width="108" height="33"/>
<text class="big" x="70" y="196">대표 A · 1건</text>
<text class="big" x="200" y="57">book:3</text>
<path class="line" d="M200,74 L200,132" marker-end="url(#cl12)"/>
<use href="#rd-desk" x="146" y="142" width="108" height="33"/>
<text class="big" x="200" y="196">대표 B · 1건</text>
<text class="big" x="330" y="57">book:2</text>
<path class="line" d="M330,74 L330,132" marker-end="url(#cl12)"/>
<use href="#rd-desk" x="276" y="142" width="108" height="33"/>
<text class="big" x="330" y="196">대표 C · 1건</text>
<rect class="line" x="4" y="220" width="392" height="208" rx="12"/>
<text class="label center" x="200" y="239">같은 키로 요청 3건</text>
<text class="big" x="70" y="273">book:2</text>
<path class="line" d="M70,290 L294,348" marker-end="url(#cl12)"/>
<use href="#rd-desk" x="16" y="358" width="108" height="33"/>
<text class="big" x="70" y="412">대표 A · 0건</text>
<text class="big" x="200" y="273">book:2</text>
<path class="line" d="M200,290 L312,348" marker-end="url(#cl12)"/>
<use href="#rd-desk" x="146" y="358" width="108" height="33"/>
<text class="big" x="200" y="412">대표 B · 0건</text>
<text class="big" x="330" y="273">book:2</text>
<path class="line" d="M330,290 L330,348" marker-end="url(#cl12)"/>
<use href="#rd-desk" x="276" y="358" width="108" height="33"/>
<text class="big" x="330" y="412">대표 C · 3건</text>
<path class="rule" d="M12,216 L388,216"/>
</g>
</svg>
<ol class="steps">
<li>키 하나는 서랍 하나에만 들어가요</li>
<li>책상을 늘려도 이 키의 쓰기는 안 나뉘어요</li>
</ol>
<p class="more">참고: <a href="https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/#key-distribution-model">Redis Cluster 명세: 한 서랍은 한 대표가 맡아요</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 인기 키는 어떻게 하나요?</summary>
<p>A. 읽기만 몰리고 조금 옛값이어도 괜찮으면 복사 책상에서도 읽게 할 수 있어요. 클러스터에서는 앱의 연결이 READONLY 명령을 먼저 보내야 해요. 이 방법으로 쓰기는 나뉘지 않아요.</p>
</details>
</aside>
</div>
</div>

</div>
