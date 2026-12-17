---
layout: post
title: "Uber는 운행과 기사 상태를 어떻게 맞출까?"
description: "그림으로 보는 Uber 아키텍처: 운행(Trip)과 기사(Supply) 상태가 함께 바뀌어야 하는 이유, 옛 구조의 담당·Saga와 어긋남, Spanner transaction으로 한 번에 바꾸는 새 구조, 충돌 재시도와 대가를 2021년 Uber 글 기준으로 설명합니다."
date: 2026-12-03 23:00:00 +0900
series: uber
episode: 5
summary: "Uber는 2021년 글에서 운행 기록과 기사 상태를 따로 차례로 바꾸던 구조를, Spanner transaction 하나로 함께 바꾸는 구조로 새로 만들었다고 밝혔어요."
youtube: np8D11H_h24
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-x=circle-x. -->
<symbol id="i-car" viewBox="0 0 24 24"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-database" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"/></symbol>
<symbol id="i-file-text" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2zM14 2v5a1 1 0 0 0 1 1h5M10 9H8M16 13H8M16 17H8"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM15 9l-6 6M9 9l6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">요구: 두 기록이 함께 맞아야 해요</h2>

<section class="slide">
<h3>서버는 운행과 기사 상태를 따로 적어요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="두 기록의 그림. 왼쪽은 승객의 운행 기록(Trip)이고 오른쪽은 기사의 지금 상태 기록(Supply)이다">
<rect class="line" x="6" y="6" width="190" height="208" rx="12"/>
<circle class="kafka" cx="101" cy="72" r="40"/><use class="ic" href="#i-file-text" x="76" y="47" width="50" height="50"/>
<text class="big" x="101" y="140">운행 기록</text><text class="small" x="101" y="164">Trip</text><text class="chip" x="101" y="192">태우고 내려 주는 일</text>
<rect class="line" x="204" y="6" width="190" height="208" rx="12"/>
<circle class="kafka" cx="299" cy="72" r="40"/><use class="ic" href="#i-car" x="274" y="47" width="50" height="50"/>
<text class="big" x="299" y="140">기사 상태</text><text class="small" x="299" y="164">Supply</text><text class="chip" x="299" y="192">근무 중인 기사</text>
</svg>
<ol class="steps">
<li>운행 기록은 운행 한 건의 진행을 담아요</li>
<li>기사 상태는 들를 곳(경유지)을 담아요</li>
</ol>
<p class="more">배차가 짝을 정하는 법은 <a href="{{ '/2026/12/03/uber-dispatch-matching/' | relative_url }}">3편</a>에서 봐요 · 참고: <a href="https://www.uber.com/blog/fulfillment-platform-rearchitecture/">Uber: Fulfillment 재설계 (2021)</a></p>
</section>

<section class="slide">
<h3>기사가 수락하면 두 기록이 함께 바뀌어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="기사 앱이 운행 제안을 수락해 서버에 보낸다. 서버는 운행 기록과 기사 상태 기록을 둘 다 바꾼다">
<defs><marker id="ts1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<circle class="box" cx="56" cy="130" r="28"/><use class="ic" href="#i-car" x="38" y="112" width="36" height="36"/><text class="big" x="56" y="182">기사 앱</text>
<path class="line" d="M88,130 L160,130" marker-end="url(#ts1)"/><text class="chip" x="124" y="112">① 수락</text>
<circle class="kafka" cx="196" cy="130" r="30"/><use class="ic" href="#i-server" x="177" y="111" width="38" height="38"/><text class="big" x="196" y="184">서버</text>
<path class="line" d="M226,114 L308,70" marker-end="url(#ts1)"/><text class="chip" x="224" y="68">② 운행에 적음</text>
<path class="line" d="M226,146 L308,192" marker-end="url(#ts1)"/><text class="chip" x="262" y="238">③ 기사에 적음</text>
<circle class="new" cx="340" cy="60" r="26"/><use class="ic" href="#i-file-text" x="324" y="44" width="32" height="32"/><text class="chip" x="340" y="106">운행 기록</text>
<circle class="new" cx="340" cy="196" r="26"/><use class="ic" href="#i-car" x="324" y="180" width="32" height="32"/><text class="chip" x="340" y="242">기사 상태</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M88,130 L160,130 M226,114 L308,70"/></circle>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M88,130 L160,130 M226,146 L308,192"/></circle>
</svg>
<ol class="steps">
<li>기사 앱은 운행 제안(호출)을 수락해요</li>
<li>서버는 운행 기록에 맡은 기사를 적어요</li>
<li>기사 상태에는 그 운행의 경유지를 더해요</li>
</ol>
<p class="more">기사가 거절하는 경우는 <a href="{{ '/2026/12/03/uber-dispatch-matching/' | relative_url }}">3편</a>에서 봐요 · 참고: <a href="https://www.uber.com/blog/fulfillment-platform-rearchitecture/">Uber: Fulfillment 재설계 (2021)</a></p>
</section>

<section class="slide">
<h3>같은 기록을 동시에 바꾸려 할 때가 있어요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="순서 그림. 1 배차가 기사 상태를 읽어 근무 중임을 본다. 2 그 뒤 기사 앱이 기사 상태에 퇴근을 저장한다. 3 배차가 앞서 읽은 값을 믿고 기사 상태에 새 운행을 연결한다. 결과로 퇴근한 기사에게 운행이 붙는다. 순서는 설명용 예시다">
<defs><marker id="ts2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="278" rx="12"/>
<circle class="box" cx="60" cy="46" r="20"/><use class="ic" href="#i-car" x="47" y="33" width="26" height="26"/><text class="chip" x="60" y="82">기사 앱</text>
<circle class="kafka" cx="200" cy="46" r="20"/><use class="ic" href="#i-file-text" x="187" y="33" width="26" height="26"/><text class="chip" x="200" y="82">기사 상태</text>
<circle class="box" cx="340" cy="46" r="20"/><use class="ic" href="#i-server" x="327" y="33" width="26" height="26"/><text class="chip" x="340" y="82">배차</text>
<path class="line dash" d="M60,98 L60,238"/>
<path class="line dash" d="M200,98 L200,238"/>
<path class="line dash" d="M340,98 L340,238"/>
<text class="chip" x="270" y="116">① 근무 중 읽음</text>
<path class="line" d="M340,132 L200,132" marker-end="url(#ts2)"/>
<text class="chip" x="130" y="164">② 퇴근 저장</text>
<path class="line" d="M60,178 L200,178" marker-end="url(#ts2)"/>
<text class="chip" x="270" y="210">③ 새 운행 연결</text>
<path class="line" d="M340,224 L200,224" marker-end="url(#ts2)"/>
<text class="alert" x="200" y="264">퇴근한 기사에게 운행이 붙음</text>
<circle class="packet" r="5"><animateMotion dur="3.6s" repeatCount="indefinite" path="M340,132 L200,132 M60,178 L200,178 M340,224 L200,224"/></circle>
</svg>
<ol class="steps">
<li>배차는 퇴근 전에 읽은 옛 값을 믿어요</li>
<li>읽고 연결하는 사이에 퇴근이 끼었어요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/blog/fulfillment-platform-rearchitecture/">Uber: Fulfillment 재설계 (2021)</a></p>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>Uber는 요청을 받아 운행이나 배달로 끝내는 시스템을 Fulfillment Platform이라고 불러요. 2021년 글 두 편에서 이 시스템을 처음부터 다시 만든 과정을 소개했어요.</p>
<p>글에 따르면 옛 구조는 기록이 늘 맞는 것(일관성)보다 계속 응답하는 것(가용성)을 앞세웠어요. 새 설계는 여러 기록이 함께 맞는 것을 요구 조건으로 삼았어요.</p>
<p>참고: <a href="https://www.uber.com/blog/fulfillment-platform-rearchitecture/">Uber: Fulfillment 재설계 (2021-07)</a> · <a href="https://www.uber.com/en-US/blog/building-ubers-fulfillment-platform/">Uber: Spanner로 만들기 (2021-09)</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">설계: 2021년 전에는 기록마다 담당을 뒀어요</h2>

<section class="slide">
<h3>옛 담당은 변경을 하나씩 처리했어요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="한 기록을 맡은 담당 앞에 변경 1, 변경 2, 변경 3이 줄을 서고 담당이 도착한 순서대로 하나씩 기록을 바꾼다">
<defs><marker id="ts3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<rect class="box" x="20" y="80" width="54" height="40" rx="8"/><text class="chip" x="47" y="100">변경 3</text>
<rect class="box" x="82" y="80" width="54" height="40" rx="8"/><text class="chip" x="109" y="100">변경 2</text>
<rect class="kafka" x="144" y="80" width="54" height="40" rx="8"/><text class="chip" x="171" y="100">변경 1</text>
<path class="line" d="M202,100 L230,100" marker-end="url(#ts3)"/>
<circle class="kafka" cx="260" cy="100" r="26"/><use class="ic" href="#i-server" x="243" y="83" width="34" height="34"/><text class="big" x="260" y="150">담당</text>
<path class="line" d="M290,100 L322,100" marker-end="url(#ts3)"/>
<circle class="box" cx="354" cy="100" r="26"/><use class="ic" href="#i-file-text" x="338" y="84" width="32" height="32"/><text class="chip" x="354" y="146">기록 하나</text>
<text class="chip" x="109" y="150">도착한 순서</text><text class="chip" x="206" y="62">하나씩</text><text class="chip" x="312" y="62">바꿈</text>
</svg>
<ol class="steps">
<li>여기 담당은 기록 하나를 맡은 프로그램이에요</li>
<li>같은 기록의 변경은 한 담당에게 모였어요</li>
<li>차례대로 처리해 서로 섞이지 않았어요</li>
</ol>
<p class="more">담당은 <a href="{{ '/2026/12/02/uber-location-ingest/' | relative_url }}">1편</a>의 Ringpop으로 정했어요 · 참고: <a href="https://www.uber.com/blog/fulfillment-platform-rearchitecture/">Uber: Fulfillment 재설계 (2021)</a></p>
</section>

<section class="slide">
<h3>조정자는 두 기록을 차례로 바꿨어요</h3>
<svg class="dg" viewBox="0 0 400 390" role="img" aria-label="순서 그림. 1 조정자가 운행 담당에게 바꿔도 되는지 묻는다. 2 운행 담당이 된다고 답한다. 3 조정자가 기사 상태 담당에게 묻는다. 4 기사 상태 담당이 된다고 답한다. 5 조정자가 운행 담당에게 확정을 보낸다. 6 조정자가 기사 상태 담당에게 확정을 보낸다. 묻는 순서는 설명용 예시다">
<defs><marker id="ts4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="378" rx="12"/>
<circle class="kafka" cx="60" cy="46" r="20"/><use class="ic" href="#i-server" x="47" y="33" width="26" height="26"/><text class="chip" x="60" y="82">조정자</text>
<circle class="box" cx="210" cy="46" r="20"/><use class="ic" href="#i-file-text" x="197" y="33" width="26" height="26"/><text class="chip" x="210" y="82">운행 담당</text>
<circle class="box" cx="340" cy="46" r="20"/><use class="ic" href="#i-car" x="327" y="33" width="26" height="26"/><text class="chip" x="340" y="82">상태 담당</text>
<path class="line dash" d="M60,98 L60,374"/>
<path class="line dash" d="M210,98 L210,374"/>
<path class="line dash" d="M340,98 L340,374"/>
<text class="chip" x="135" y="120">① 바꿔도 돼?</text>
<path class="line" d="M60,134 L210,134" marker-end="url(#ts4)"/>
<text class="chip" x="135" y="166">② 돼요</text>
<path class="line" d="M210,180 L60,180" marker-end="url(#ts4)"/>
<text class="chip" x="275" y="212">③ 바꿔도 돼?</text>
<path class="line" d="M60,226 L340,226" marker-end="url(#ts4)"/>
<text class="chip" x="275" y="258">④ 돼요</text>
<path class="line" d="M340,272 L60,272" marker-end="url(#ts4)"/>
<text class="chip" x="135" y="304">⑤ 확정해</text>
<path class="line" d="M60,318 L210,318" marker-end="url(#ts4)"/>
<text class="chip" x="275" y="350">⑥ 확정해</text>
<path class="line" d="M60,364 L340,364" marker-end="url(#ts4)"/>
<circle class="packet" r="5"><animateMotion dur="6s" repeatCount="indefinite" path="M60,134 L210,134 M210,180 L60,180 M60,226 L340,226 M340,272 L60,272 M60,318 L210,318 M60,364 L340,364"/></circle>
</svg>
<ol class="steps">
<li>둘 다 된다고 해야 확정(반영)을 시켜요</li>
<li>하나라도 못 하면 취소 작업을 해요</li>
<li>이렇게 맞추는 방식이 Saga예요</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/blog/fulfillment-platform-rearchitecture/">Uber: Fulfillment 재설계 (2021)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">병목: 두 기록이 어긋날 수 있었어요</h2>

<section class="slide">
<h3>확정 중간에는 두 기록이 서로 달랐어요</h3>
<svg class="dg" viewBox="0 0 400 296" role="img" aria-label="위 카드는 바꾸기 전으로 운행 기록은 기사 없음, 기사 상태는 운행 없음이다. 아래 카드는 확정 중간으로 운행 기록은 기사 1이 맡았는데 기사 상태는 아직 운행 없음이다. 상태 이름은 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="124" rx="12"/>
<text class="label center" x="200" y="26">바꾸기 전</text>
<use class="ic" href="#i-file-text" x="24" y="58" width="40" height="40"/><rect class="box" x="72" y="58" width="112" height="40" rx="8"/><text class="chip" x="128" y="78">기사 없음</text>
<use class="ic" href="#i-car" x="212" y="58" width="40" height="40"/><rect class="box" x="260" y="58" width="120" height="40" rx="8"/><text class="chip" x="320" y="78">운행 없음</text>
<text class="chip" x="104" y="114">운행 기록</text><text class="chip" x="296" y="114">기사 상태</text>
<rect class="line" x="6" y="140" width="388" height="150" rx="12"/>
<text class="label center" x="200" y="160">운행만 확정한 때</text>
<use class="ic" href="#i-file-text" x="24" y="192" width="40" height="40"/><rect class="kafka" x="72" y="192" width="112" height="40" rx="8"/><text class="chip" x="128" y="212">기사 1 맡음</text>
<use class="ic" href="#i-car" x="212" y="192" width="40" height="40"/><rect class="bad blink" x="260" y="192" width="120" height="40" rx="8"/><text class="chip" x="320" y="212">운행 없음</text>
<text class="chip" x="104" y="248">운행 기록</text><text class="chip" x="296" y="248">기사 상태</text>
<text class="alert" x="200" y="274">두 기록의 말이 달라요</text>
</svg>
<ol class="steps">
<li>운행은 바뀌고 기사 상태는 아직이에요 (예시)</li>
<li>Saga가 중간에 실패해 어긋난 채 남기도 했어요</li>
<li>그럴 땐 사람이 직접 손봐야 할 때가 많았어요</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/blog/fulfillment-platform-rearchitecture/">Uber: Fulfillment 재설계 (2021)</a> · <a href="https://www.uber.com/en-US/blog/building-ubers-fulfillment-platform/">Uber: Spanner로 만들기 (2021)</a></p>
</section>

<section class="slide">
<h3>담당이 둘이면 변경이 덮일 수 있었어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="배포나 지역 전환 중에 담당 A와 담당 B가 같은 기록을 각자 맡았다고 여긴다. 담당 A가 먼저 퇴근을 저장하고 담당 B가 나중에 새 운행을 저장하면 저장소에는 새 운행만 남는다. 저장 내용은 설명용 예시다">
<defs><marker id="ts5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<circle class="box" cx="70" cy="60" r="28"/><use class="ic" href="#i-server" x="52" y="42" width="36" height="36"/><text class="big" x="70" y="112">담당 A</text>
<circle class="box" cx="330" cy="60" r="28"/><use class="ic" href="#i-server" x="312" y="42" width="36" height="36"/><text class="big" x="330" y="112">담당 B</text>
<text class="alert" x="200" y="42">둘 다 내 담당</text>
<path class="line" d="M94,86 L170,168" marker-end="url(#ts5)"/><text class="chip" x="86" y="146">① 퇴근 저장</text>
<path class="line" d="M306,86 L230,168" marker-end="url(#ts5)"/><text class="chip" x="316" y="146">② 새 운행 저장</text>
<circle class="bad" cx="200" cy="192" r="28"/><use class="ic" href="#i-database" x="182" y="174" width="36" height="36"/><text class="big" x="200" y="242">새 운행만</text>
</svg>
<ol class="steps">
<li>새 버전을 올리는 중에는 담당이 겹치기도 했어요</li>
<li>데이터베이스 Cassandra는 나중 쓰기를 남겨요</li>
<li>A가 적은 퇴근은 사라져요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/blog/fulfillment-platform-rearchitecture/">Uber: Fulfillment 재설계 (2021)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">해결: 두 변경을 한 묶음으로 해요</h2>

<section class="slide">
<h3>새 구조는 두 기록을 한 번에 바꿔요</h3>
<svg class="dg" viewBox="0 0 400 280" role="img" aria-label="두 방식 비교. 위의 옛 구조 Saga는 운행 기록을 바꾸고 따로 기사 상태를 바꾼다. 아래의 새 구조는 transaction이라는 한 묶음 안에서 운행 기록과 기사 상태를 함께 바꿔 둘 다 되거나 둘 다 안 된다">
<defs><marker id="ts6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="128" rx="12"/>
<text class="label center" x="200" y="26">옛 구조: Saga</text>
<rect class="box" x="40" y="56" width="130" height="44" rx="8"/><use class="ic" href="#i-file-text" x="48" y="66" width="24" height="24"/><text class="chip" x="120" y="78">운행 바꿈</text>
<path class="line" d="M176,78 L224,78" marker-end="url(#ts6)"/>
<rect class="box" x="230" y="56" width="130" height="44" rx="8"/><use class="ic" href="#i-car" x="238" y="66" width="24" height="24"/><text class="chip" x="310" y="78">기사 바꿈</text>
<text class="alert" x="200" y="118">사이에 어긋날 틈</text>
<rect class="line" x="6" y="144" width="388" height="130" rx="12"/>
<text class="label center" x="200" y="164">새 구조: 한 묶음</text>
<rect class="new" x="24" y="182" width="352" height="68" rx="10"/>
<rect class="kafka" x="40" y="194" width="130" height="44" rx="8"/><use class="ic" href="#i-file-text" x="48" y="204" width="24" height="24"/><text class="chip" x="120" y="216">운행 바꿈</text>
<rect class="kafka" x="230" y="194" width="130" height="44" rx="8"/><use class="ic" href="#i-car" x="238" y="204" width="24" height="24"/><text class="chip" x="310" y="216">기사 바꿈</text>
<text class="small" x="200" y="262">둘 다 되거나 둘 다 안 됨</text>
</svg>
<ol class="steps">
<li>두 변경을 함께 확정하는 묶음이 transaction이에요</li>
<li>저장소는 Google의 데이터베이스 Spanner예요</li>
<li>둘이 부딪히면 Spanner가 한쪽을 멈춰요</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/blog/fulfillment-platform-rearchitecture/">Uber: Fulfillment 재설계 (2021)</a> · <a href="https://www.uber.com/en-US/blog/building-ubers-fulfillment-platform/">Uber: Spanner로 만들기 (2021)</a></p>
</section>

<section class="slide">
<h3>두 변경이 부딪히면 한쪽은 다시 해요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="퇴근 처리 서버의 퇴근 저장과 배차의 새 운행 저장이 Spanner에 있는 같은 기사 상태를 바꾸려 한다. 퇴근 저장은 완료되고 새 운행 transaction은 Spanner가 중단시켜 배차가 처음부터 다시 한다. 어느 쪽이 중단되는지는 설명용 예시다">
<defs><marker id="ts7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<circle class="kafka" cx="70" cy="60" r="28"/><use class="ic" href="#i-server" x="52" y="42" width="36" height="36"/><text class="big" x="70" y="112">퇴근</text>
<circle class="box" cx="330" cy="60" r="28"/><use class="ic" href="#i-server" x="312" y="42" width="36" height="36"/><text class="big" x="330" y="112">배차</text>
<path class="line" d="M94,86 L170,168" marker-end="url(#ts7)"/><text class="chip" x="86" y="146">퇴근 저장: 완료</text>
<path class="line" d="M306,86 L230,168" marker-end="url(#ts7)"/><circle class="bad" cx="268" cy="127" r="11"/><use class="ic" href="#i-x" x="259" y="118" width="18" height="18"/><text class="chip" x="334" y="152">새 운행: 중단</text>
<circle class="box" cx="200" cy="192" r="28"/><use class="ic" href="#i-database" x="182" y="174" width="36" height="36"/><text class="big" x="200" y="242">기사 상태</text>
<text class="alert" x="330" y="198">배차는 처음부터</text><text class="alert" x="330" y="218">다시 해요</text>
</svg>
<ol class="steps">
<li>같은 기록을 함께 바꾸면 Spanner가 알아채요</li>
<li>한쪽 transaction을 중단시켜요(abort)</li>
<li>다시 할 때는 퇴근한 새 값을 읽어요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/blog/fulfillment-platform-rearchitecture/">Uber: Fulfillment 재설계 (2021)</a> · <a href="https://www.uber.com/en-US/blog/building-ubers-fulfillment-platform/">Uber: Spanner로 만들기 (2021)</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>읽기까지 묶어 겹침을 막게 설계할 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 308" role="img" aria-label="설계 예시 비교. 기사가 운행을 하나만 받는다고 가정한다. 위의 읽기와 저장을 따로 하면 배차 1과 배차 2가 모두 빈 기사로 보고 연결해 겹친다. 아래의 한 transaction으로 묶으면 배차 1은 연결되고 배차 2는 막힌다">
<defs><marker id="ts8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="144" rx="12"/>
<text class="label center" x="200" y="26">읽기와 저장을 따로</text>
<circle class="kafka" cx="60" cy="80" r="22"/><use class="ic" href="#i-server" x="46" y="66" width="28" height="28"/><text class="chip" x="60" y="118">배차 1</text>
<circle class="box" cx="200" cy="80" r="26"/><use class="ic" href="#i-car" x="183" y="63" width="34" height="34"/><text class="chip" x="200" y="120">빈 기사</text>
<circle class="box" cx="340" cy="80" r="22"/><use class="ic" href="#i-server" x="326" y="66" width="28" height="28"/><text class="chip" x="340" y="118">배차 2</text>
<path class="line" d="M86,80 L170,80" marker-end="url(#ts8)"/><text class="chip" x="128" y="60">읽고 연결</text>
<path class="line" d="M314,80 L230,80" marker-end="url(#ts8)"/><text class="chip" x="272" y="60">읽고 연결</text>
<text class="alert" x="200" y="138">둘 다 붙어 겹침</text>
<rect class="line" x="6" y="158" width="388" height="144" rx="12"/>
<text class="label center" x="200" y="178">한 transaction으로</text>
<circle class="kafka" cx="60" cy="232" r="22"/><use class="ic" href="#i-server" x="46" y="218" width="28" height="28"/><text class="chip" x="60" y="270">배차 1</text>
<circle class="box" cx="200" cy="232" r="26"/><use class="ic" href="#i-car" x="183" y="215" width="34" height="34"/><text class="chip" x="200" y="272">빈 기사</text>
<circle class="bad" cx="340" cy="232" r="22"/><use class="ic" href="#i-server" x="326" y="218" width="28" height="28"/><text class="chip" x="340" y="270">배차 2</text>
<path class="line" d="M86,232 L170,232" marker-end="url(#ts8)"/><text class="chip" x="128" y="212">읽고 연결</text>
<path class="line" d="M314,232 L230,232" marker-end="url(#ts8)"/><circle class="bad" cx="272" cy="232" r="11"/><use class="ic" href="#i-x" x="263" y="223" width="18" height="18"/><text class="chip" x="272" y="208">막힘</text>
<text class="small" x="200" y="290">배차 1의 운행만 연결</text>
</svg>
<ol class="steps">
<li>기사는 운행을 하나만 받는다고 가정해요</li>
<li>늦은 배차는 다시 읽고 앞 운행을 알게 돼요</li>
<li>Uber 글에 없는 설계 제안이에요</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/blog/fulfillment-platform-rearchitecture/">Uber: Fulfillment 재설계 (2021)</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. Uber 기사는 정말 한 번에 한 운행만 받나요?</summary>
<p>A. 꼭 그렇지는 않아요. Uber의 기사 상태는 여러 운행의 경유지를 담을 수 있어서, 이 페이지는 이해를 돕는 가정이에요.</p>
</details>
</aside>
</div>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정리: 전체 흐름과 대가</h2>

<section class="slide">
<h3>서버는 수락을 받아 두 기록을 함께 저장해요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="전체 흐름의 순서 그림. 1 기사 앱이 서버에 수락을 보낸다. 2 서버가 Spanner에서 운행 기록과 기사 상태를 읽는다. 3 서버가 두 기록의 변경을 한 transaction으로 저장한다. 4 Spanner가 저장됐다고 서버에 답한다">
<defs><marker id="ts9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<circle class="box" cx="60" cy="46" r="20"/><use class="ic" href="#i-car" x="47" y="33" width="26" height="26"/><text class="chip" x="60" y="82">기사 앱</text>
<circle class="kafka" cx="180" cy="46" r="20"/><use class="ic" href="#i-server" x="167" y="33" width="26" height="26"/><text class="chip" x="180" y="82">서버</text>
<circle class="box" cx="340" cy="46" r="20"/><use class="ic" href="#i-database" x="327" y="33" width="26" height="26"/><text class="chip" x="340" y="82">Spanner</text>
<path class="line dash" d="M60,98 L60,284"/>
<path class="line dash" d="M180,98 L180,284"/>
<path class="line dash" d="M340,98 L340,284"/>
<text class="chip" x="120" y="120">① 수락</text>
<path class="line" d="M60,134 L180,134" marker-end="url(#ts9)"/>
<text class="chip" x="260" y="166">② 두 기록 읽기</text>
<path class="line" d="M180,180 L340,180" marker-end="url(#ts9)"/>
<text class="chip" x="260" y="212">③ 한 번에 저장</text>
<path class="line" d="M180,226 L340,226" marker-end="url(#ts9)"/>
<text class="chip" x="260" y="258">④ 저장됐어요</text>
<path class="line" d="M340,272 L180,272" marker-end="url(#ts9)"/>
<circle class="packet" r="5"><animateMotion dur="4s" repeatCount="indefinite" path="M60,134 L180,134 M180,180 L340,180 M180,226 L340,226 M340,272 L180,272"/></circle>
</svg>
<ol class="steps">
<li>서버는 읽기와 저장을 한 transaction에 넣어요</li>
<li>저장이 끝나면 두 기록이 함께 바뀌어 있어요</li>
</ol>
<p class="more">앱에 상태를 바로 전하는 법은 <a href="{{ '/2026/12/03/uber-realtime-push/' | relative_url }}">4편</a>에서 봐요 · 참고: <a href="https://www.uber.com/blog/fulfillment-platform-rearchitecture/">Uber: Fulfillment 재설계 (2021)</a></p>
</section>

<section class="slide">
<h3>두 기록이 맞는 대신 대가가 있어요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="대가 세 가지를 위에서 아래로 그린 그림. 첫째, 여러 지역에 두면 쓰기가 더 느려진다. 둘째, 부딪히면 transaction 전체를 다시 한다. 셋째, Uber 밖 저장소라서 저장할 때마다 Uber 서버에서 Google Cloud의 Spanner까지 네트워크를 오간다">
<rect class="line" x="6" y="6" width="388" height="96" rx="12"/>
<circle class="bad" cx="60" cy="54" r="26"/><use class="ic" href="#i-clock" x="43" y="37" width="34" height="34"/>
<text class="big" x="240" y="40">느린 쓰기</text><text class="chip" x="240" y="72">여러 지역에 두는 비용</text>
<rect class="line" x="6" y="112" width="388" height="96" rx="12"/>
<circle class="bad" cx="60" cy="160" r="26"/><use class="ic" href="#i-x" x="43" y="143" width="34" height="34"/>
<text class="big" x="240" y="146">전체 재시도</text><text class="chip" x="240" y="178">부딪히면 처음부터</text>
<rect class="line" x="6" y="218" width="388" height="96" rx="12"/>
<circle class="bad" cx="60" cy="266" r="26"/><use class="ic" href="#i-database" x="43" y="249" width="34" height="34"/>
<text class="big" x="240" y="252">Uber 밖 저장소</text><text class="chip" x="240" y="284">Google Cloud까지 오감</text>
</svg>
<ol class="steps">
<li>장애에 견디려 여러 지역에 두면 저장이 느려져요</li>
<li>한 기록에 변경이 몰리면 여러 번 다시 해요</li>
<li>저장 때마다 Google Cloud까지 다녀와요</li>
</ol>
<p class="more">참고: <a href="https://www.uber.com/en-US/blog/building-ubers-fulfillment-platform/">Uber: Spanner로 만들기 (2021)</a></p>
</section>
</div>

</div>
