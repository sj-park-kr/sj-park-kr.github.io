---
layout: post
title: "Discord는 수많은 예전 채팅에서 낱말을 어떻게 찾을까?"
description: "그림으로 보는 Discord 메시지 검색: 검색 색인(역색인)이 뭔지, 왜 필요한지, 새 글이 왜 조금 늦게 검색되는지, 모임과 1:1 대화를 어떻게 나눠 담는지, 언제 쓰고 무엇을 조심하는지 설명합니다."
date: 2026-12-02 21:00:00 +0900
series: discord
episode: 4
summary: "검색은 책 뒤의 찾아보기처럼 낱말 옆에 글 번호를 미리 적어 둬요. 번호를 먼저 찾고 그 번호의 글을 보관소에서 가져와요."
youtube: efNO5nSdSUE
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-message-square" viewBox="0 0 24 24"><path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></symbol>
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-pencil" viewBox="0 0 24 24"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/></symbol>
<symbol id="i-layers" viewBox="0 0 24 24"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/></symbol>
<symbol id="i-database" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">요구: 예전 글을 낱말로 찾아요</h2>

<section class="slide">
<h3>스크롤로는 오래전 글을 찾기 힘들어요</h3>
<svg class="dg" viewBox="0 0 400 280" role="img" aria-label="약속 채널을 아래에서 위로 거슬러 올라가는 그림. 맨 아래는 민지가 지금 보는 오늘의 글이다. 그 위에는 그동안 쌓인 아주 많은 글이 있고, 맨 위에 몇 달 전 준호가 쓴 정문에서 만나가 있다. 민지는 계속 위로 스크롤해야 그 글에 닿는다.">
<defs><marker id="ds1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="268" rx="12"/>
<rect class="kafka" x="110" y="22" width="266" height="50" rx="9"/>
<use class="ic" href="#i-message-square" x="122" y="34" width="26" height="26"/>
<text class="chip" x="258" y="38">몇 달 전 · 준호</text>
<text class="chip" x="258" y="57">“정문에서 만나”</text>
<rect class="box" x="110" y="92" width="266" height="92" rx="9"/>
<text class="big" x="243" y="112">⋮</text>
<text class="chip" x="243" y="140">그동안 쌓인 아주 많은 글</text>
<text class="big" x="243" y="165">⋮</text>
<rect class="box" x="110" y="204" width="266" height="54" rx="9"/>
<use class="ic" href="#i-message-square" x="122" y="218" width="26" height="26"/>
<text class="chip" x="258" y="231">오늘 · 민지의 화면</text>
<path class="line" d="M84,232 L84,47" marker-end="url(#ds1)"/>
<circle class="box" cx="44" cy="231" r="22"/><use class="ic" href="#i-user-round" x="30" y="217" width="28" height="28"/>
<text class="chip" x="44" y="264">민지</text>
<text class="chip" x="46" y="130">위로</text>
<text class="chip" x="46" y="149">스크롤</text>
</svg>
<ol class="steps">
<li>몇 달 뒤 민지는 옛 약속 장소가 궁금해요</li>
<li>언제 쓴 글인지 모르면 화면을 계속 올려요</li>
</ol>
<p class="more">지난 글을 이어 불러오는 방법은 <a href="{{ '/2026/12/01/discord-message-history/' | relative_url }}">3편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>글을 하나씩 읽어 찾으면 오래 걸려요</h3>
<svg class="dg" viewBox="0 0 400 276" role="img" aria-label="민지가 정문을 검색한다. 검색할 때마다 보관소의 글을 처음부터 하나씩 읽으며 정문이 있는지 확인하는 방식이다. 1번 글에는 없고, 2번 글에도 없고, 그 뒤 아주 많은 글을 지나서야 정문에서 만나 글을 찾는다. 글 번호는 설명용 예시다.">
<defs><marker id="ds2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="264" rx="12"/>
<circle class="box" cx="55" cy="108" r="26"/><use class="ic" href="#i-user-round" x="39" y="92" width="32" height="32"/>
<text class="big" x="55" y="152">민지</text>
<use class="ic" href="#i-search" x="43" y="170" width="24" height="24"/>
<text class="chip" x="55" y="212">“정문”</text>
<path class="line" d="M88,108 L156,108" marker-end="url(#ds2)"/>
<text class="chip" x="122" y="90">검색</text>
<rect class="line" x="160" y="20" width="222" height="236" rx="9"/>
<use class="ic" href="#i-database" x="196" y="30" width="22" height="22"/>
<text class="chip" x="288" y="41">보관소가 차례로 읽기</text>
<rect class="box" x="172" y="62" width="198" height="34" rx="7"/>
<text class="chip" x="271" y="79">1번 글 · 정문 없음</text>
<rect class="box" x="172" y="104" width="198" height="34" rx="7"/>
<text class="chip" x="271" y="121">2번 글 · 정문 없음</text>
<text class="big" x="271" y="160">⋮</text>
<text class="chip" x="271" y="186">아주 많은 글</text>
<rect class="kafka blink" x="172" y="204" width="198" height="38" rx="7"/>
<text class="chip" x="271" y="223">한참 뒤 · “정문에서 만나”</text>
</svg>
<ol class="steps">
<li>이러면 검색 때마다 보관소(DB)를 또 읽어요</li>
<li>글이 쌓일수록 읽을 양도 늘어요 (번호는 예시)</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">찾아보기: 낱말마다 글 번호를 적어요</h2>

<section class="slide">
<h3>찾아보기는 낱말 옆에 글 번호를 적어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="왼쪽에는 글 세 개가 있다. 65번 어디서 볼까, 72번 정문에서 만나, 90번 정문 앞이야. 오른쪽 찾아보기에는 낱말과 글 번호가 적혀 있다. 어디는 65번, 만나는 72번, 정문은 72번과 90번이다. 글과 번호는 설명용 예시이고 낱말은 일부만 그렸다.">
<defs><marker id="ds3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="166" height="258" rx="12"/>
<use class="ic" href="#i-message-square" x="48" y="18" width="24" height="24"/>
<text class="big" x="102" y="30">글</text>
<rect class="box" x="16" y="58" width="146" height="52" rx="8"/>
<text class="chip" x="89" y="75">65번</text>
<text class="chip" x="89" y="94">어디서 볼까?</text>
<rect class="box" x="16" y="126" width="146" height="52" rx="8"/>
<text class="chip" x="89" y="143">72번</text>
<text class="chip" x="89" y="162">정문에서 만나</text>
<rect class="box" x="16" y="194" width="146" height="52" rx="8"/>
<text class="chip" x="89" y="211">90번</text>
<text class="chip" x="89" y="230">정문 앞이야</text>
<path class="line" d="M174,152 L216,152" marker-end="url(#ds3)"/>
<text class="chip" x="196" y="134">적기</text>
<rect class="line" x="220" y="6" width="174" height="258" rx="12"/>
<use class="ic" href="#i-book-open" x="238" y="18" width="24" height="24"/>
<text class="big" x="320" y="30">찾아보기</text>
<text class="small" x="307" y="50">역색인</text>
<rect class="box" x="230" y="64" width="154" height="40" rx="8"/>
<text class="chip" x="307" y="84">어디 → 65</text>
<rect class="box" x="230" y="132" width="154" height="40" rx="8"/>
<text class="chip" x="307" y="152">만나 → 72</text>
<rect class="kafka" x="230" y="200" width="154" height="40" rx="8"/>
<text class="chip" x="307" y="220">정문 → 72, 90</text>
<text class="small" x="307" y="253">⋮</text>
</svg>
<ol class="steps">
<li>책 뒤 찾아보기처럼 검색 전에 만들어 둬요</li>
<li>“정문”을 찾으면 글 번호(메시지 ID)가 나와요 (예시)</li>
<li>낱말로 번호를 찾는 이 색인이 역색인이에요</li>
</ol>
<p class="more">참고: <a href="https://www.elastic.co/docs/solutions/search/full-text/how-full-text-works">Elastic 문서 · 전문 검색의 동작</a></p>
</section>

<section class="slide">
<h3>낱말을 어떻게 자르는지가 검색을 바꿔요</h3>
<svg class="dg" viewBox="0 0 400 320" role="img" aria-label="정문에서 만나라는 같은 글을 두 방식으로 잘라 비교한다. 위는 띄어쓰기로만 잘라 정문에서와 만나가 적힌다. 정문을 검색하면 같은 낱말이 없어 찾지 못한다. 아래는 한국어를 아는 분석기가 정문, 에서, 만나로 자른다. 정문이 따로 잘려 있어 정문을 검색하면 72번 글을 찾는다. 자른 결과는 설명용 예시다.">
<rect class="line" x="6" y="6" width="388" height="150" rx="12"/>
<text class="label center" x="200" y="29">띄어쓰기로만 자르면</text>
<text class="chip" x="200" y="55">72번 · “정문에서 만나”</text>
<rect class="box" x="82" y="72" width="112" height="30" rx="7"/>
<text class="chip" x="138" y="87">정문에서</text>
<rect class="box" x="206" y="72" width="112" height="30" rx="7"/>
<text class="chip" x="262" y="87">만나</text>
<use class="ic" href="#i-search" x="64" y="118" width="22" height="22"/>
<text class="alert" x="217" y="130">“정문” 검색 → 못 찾아요</text>
<rect class="line" x="6" y="164" width="388" height="150" rx="12"/>
<text class="label center" x="200" y="187">한국어를 아는 분석기로 자르면</text>
<text class="chip" x="200" y="213">72번 · “정문에서 만나”</text>
<rect class="kafka" x="70" y="230" width="82" height="30" rx="7"/>
<text class="chip" x="111" y="245">정문</text>
<rect class="box" x="160" y="230" width="82" height="30" rx="7"/>
<text class="chip" x="201" y="245">에서</text>
<rect class="box" x="250" y="230" width="82" height="30" rx="7"/>
<text class="chip" x="291" y="245">만나</text>
<use class="ic" href="#i-search" x="64" y="276" width="22" height="22"/>
<text class="chip" x="217" y="288">“정문” 검색 → 72번 찾음</text>
</svg>
<ol class="steps">
<li>분석기는 적기 전에 글을 낱말로 잘라요</li>
<li>검색은 적어 둔 낱말과 같은 것을 찾아요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://www.elastic.co/docs/manage-data/data-store/text-analysis">Elastic · 텍스트 분석</a> · <a href="https://www.elastic.co/docs/reference/elasticsearch/plugins/analysis-nori">Elastic · 한국어 분석기</a></p>
</section>

<section class="slide">
<h3>번호를 먼저 찾고 글은 보관소에서 읽어요</h3>
<svg class="dg" viewBox="0 0 400 420" role="img" aria-label="검색 한 번의 순서. 1 민지 앱이 API 서버에 정문을 검색한다. 2 API 서버가 찾아보기에 정문이 있는 글을 묻는다. 3 찾아보기가 72번과 90번이라고 답한다. 4 API 서버가 보관소에 72번과 90번 글을 청한다. 5 보관소가 두 글을 API 서버에 돌려준다. 6 API 서버가 민지 앱에 검색 결과를 보낸다. 번호는 설명용 예시다.">
<defs><marker id="ds4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="4" y="4" width="392" height="412" rx="12"/>
<use class="ic" href="#i-user-round" x="33" y="14" width="24" height="24"/>
<text class="chip" x="45" y="52">민지 앱</text>
<path class="line" d="M45,66 L45,404" stroke-dasharray="3 6"/>
<use class="ic" href="#i-server" x="133" y="14" width="24" height="24"/>
<text class="chip" x="145" y="52">API 서버</text>
<path class="line" d="M145,66 L145,404" stroke-dasharray="3 6"/>
<use class="ic" href="#i-book-open" x="243" y="14" width="24" height="24"/>
<text class="chip" x="255" y="52">찾아보기</text>
<path class="line" d="M255,66 L255,404" stroke-dasharray="3 6"/>
<use class="ic" href="#i-database" x="338" y="14" width="24" height="24"/>
<text class="chip" x="350" y="52">보관소</text>
<path class="line" d="M350,66 L350,404" stroke-dasharray="3 6"/>
<rect class="box" x="26" y="76" width="190" height="21" rx="8"/>
<text class="chip" x="121" y="87">① 민지가 “정문”을 찾아요</text>
<path class="line" d="M45,108 L145,108" marker-end="url(#ds4)"/>
<rect class="box" x="122" y="132" width="206" height="21" rx="8"/>
<text class="chip" x="225" y="143">② API 서버가 글 번호를 물어요</text>
<path class="line" d="M145,164 L255,164" marker-end="url(#ds4)"/>
<rect class="box" x="108" y="188" width="236" height="21" rx="8"/>
<text class="chip" x="226" y="199">③ 찾아보기가 72·90번을 답해요</text>
<path class="line" d="M255,220 L145,220" marker-end="url(#ds4)"/>
<rect class="box" x="150" y="244" width="212" height="21" rx="8"/>
<text class="chip" x="256" y="255">④ API 서버가 두 글을 청해요</text>
<path class="line" d="M145,276 L350,276" marker-end="url(#ds4)"/>
<rect class="box" x="150" y="300" width="212" height="21" rx="8"/>
<text class="chip" x="256" y="311">⑤ 보관소가 두 글을 돌려줘요</text>
<path class="line" d="M350,332 L145,332" marker-end="url(#ds4)"/>
<rect class="box" x="20" y="356" width="214" height="21" rx="8"/>
<text class="chip" x="127" y="367">⑥ API 서버가 결과를 보내요</text>
<path class="line" d="M145,388 L45,388" marker-end="url(#ds4)"/>
</svg>
<ol class="steps">
<li>API 서버가 앱의 검색을 받아요</li>
<li>찾아보기는 검색 도구 Elasticsearch가 맡아요</li>
<li>2017년엔 글 내용을 보관소에서 읽었어요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-indexes-billions-of-messages">Discord 기술팀 · 수십억 메시지 색인 (2017)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">적기: 새 글은 모았다가 적어요</h2>

<section class="slide">
<h3>새 글은 대기줄에 모았다가 적어요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="새 글은 보관소에 저장한다. 찾아보기에 적을 글은 따로 대기줄에 넣는다. 정리 일꾼이 대기줄에서 91번, 92번, 93번 글을 한 묶음으로 꺼내 찾아보기에 한 번에 적는다. 번호와 개수는 설명용 예시다.">
<defs><marker id="ds5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="278" rx="12"/>
<rect class="box" x="16" y="20" width="104" height="52" rx="9"/>
<use class="ic" href="#i-message-square" x="28" y="34" width="24" height="24"/>
<text class="chip" x="83" y="46">새 글</text>
<rect class="box" x="276" y="20" width="108" height="52" rx="9"/>
<use class="ic" href="#i-database" x="286" y="34" width="24" height="24"/>
<text class="chip" x="345" y="46">보관소</text>
<path class="line" d="M122,46 L274,46" marker-end="url(#ds5)"/>
<text class="chip" x="198" y="30">글 저장</text>
<path class="line" d="M68,74 L68,108" marker-end="url(#ds5)"/>
<text class="chip" x="130" y="91">적을 글</text>
<rect class="box" x="16" y="110" width="104" height="162" rx="9"/>
<use class="ic" href="#i-layers" x="56" y="120" width="24" height="24"/>
<text class="chip" x="68" y="164">대기줄</text>
<text class="chip" x="68" y="198">91번 글</text>
<text class="chip" x="68" y="222">92번 글</text>
<text class="chip" x="68" y="246">93번 글</text>
<circle class="box" cx="200" cy="190" r="28"/><use class="ic" href="#i-pencil" x="183" y="173" width="34" height="34"/>
<text class="big" x="200" y="240">일꾼</text>
<text class="small" x="200" y="260">색인 워커</text>
<rect class="kafka" x="284" y="144" width="100" height="94" rx="9"/>
<use class="ic" href="#i-book-open" x="319" y="158" width="30" height="30"/>
<text class="chip" x="334" y="210">찾아보기</text>
<path class="line" d="M122,190 L168,190" marker-end="url(#ds5)"/>
<path class="line" d="M232,190 L282,190" marker-end="url(#ds5)"/>
<text class="chip" x="145" y="172">3개</text>
<text class="chip" x="255" y="172">한 번에</text>
<circle class="packet" r="5"><animateMotion dur="2s" repeatCount="indefinite" path="M122,190 L168,190 L232,190 L282,190"/></circle>
</svg>
<ol class="steps">
<li>Discord는 적을 글을 대기줄(메시지 큐)에 넣어요</li>
<li>글마다 적기는 벅차서 일꾼이 모아 적어요</li>
<li>그래서 방금 쓴 글은 늦게 검색될 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-indexes-billions-of-messages">Discord 기술팀 · 수십억 메시지 색인 (2017)</a></p>
</section>

<section class="slide">
<h3>새로 적은 글은 갱신해야 검색에 나와요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="2017년 Discord의 순서. 1 일꾼이 95번 글 정문 뒤야를 찾아보기에 적지만 아직 검색에는 보이지 않는다. 2 민지가 정문을 검색한다. 3 새로 적은 글이 있으므로 찾아보기를 먼저 갱신한다. 4 민지는 95번까지 포함한 결과를 받는다. 번호와 글은 설명용 예시다.">
<defs><marker id="ds9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<rect class="new" x="40" y="20" width="320" height="48" rx="9"/>
<text class="chip" x="200" y="35">① 일꾼이 95번 “정문 뒤야”를 적어요</text>
<text class="small" x="200" y="55">아직 검색에는 안 보여요</text>
<path class="line" d="M200,70 L200,92" marker-end="url(#ds9)"/>
<rect class="box" x="40" y="94" width="320" height="48" rx="9"/>
<use class="ic" href="#i-search" x="52" y="106" width="24" height="24"/>
<text class="chip" x="212" y="118">② 민지가 “정문”을 검색해요</text>
<path class="line" d="M200,144 L200,166" marker-end="url(#ds9)"/>
<rect class="kafka blink" x="40" y="168" width="320" height="48" rx="9"/>
<use class="ic" href="#i-book-open" x="52" y="180" width="24" height="24"/>
<text class="chip" x="212" y="192">③ 검색을 받고 먼저 갱신해요</text>
<path class="line" d="M200,218 L200,240" marker-end="url(#ds9)"/>
<rect class="box" x="40" y="242" width="320" height="40" rx="9"/>
<text class="chip" x="200" y="262">④ 결과: 72번 · 90번 · 95번</text>
</svg>
<ol class="steps">
<li>2017년엔 평소 1시간마다 갱신(refresh)했어요</li>
<li>자주 갱신하면 일이 많아 간격을 길게 뒀어요</li>
<li>그 전에도 새 글이 있는 곳을 검색하면 갱신해요</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-indexes-billions-of-messages">Discord 기술팀 (2017)</a> · <a href="https://www.elastic.co/docs/manage-data/data-store/near-real-time-search">Elastic · 거의 실시간 검색</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">나누기: 함께 찾는 글을 모아 담아요</h2>

<section class="slide">
<h3>보통 모임의 글은 같은 찾아보기에 담아요</h3>
<svg class="dg" viewBox="0 0 400 336" role="img" aria-label="민지가 약속과 숙제 톡방이 있는 우리 모임에서 정문을 검색하는 두 방식을 비교한다. 두 방식 모두 민지 앱의 검색을 API 서버가 받는다. 위는 그 모임의 글이 찾아보기 A, B, C에 흩어져 있어 API 서버가 세 곳에 모두 묻는다. 아래는 그 모임의 글이 찾아보기 B에 모여 있어 API 서버가 한 곳에만 묻는다.">
<defs><marker id="ds6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="158" rx="12"/>
<text class="label center" x="200" y="28">여러 곳에 흩어 담으면</text>
<rect class="box" x="14" y="42" width="92" height="114" rx="9"/>
<use class="ic" href="#i-user-round" x="50" y="48" width="20" height="20"/>
<text class="chip" x="60" y="80">민지 앱</text>
<text class="chip" x="60" y="102">우리 모임</text>
<text class="small" x="60" y="124"># 약속</text>
<text class="small" x="60" y="144"># 숙제</text>
<path class="line" d="M108,96 L152,96" marker-end="url(#ds6)"/>
<text class="chip" x="130" y="64">“정문?”</text>
<circle class="box" cx="176" cy="96" r="22"/><use class="ic" href="#i-server" x="163" y="83" width="26" height="26"/>
<text class="chip" x="176" y="136">API 서버</text>
<rect class="kafka" x="276" y="40" width="110" height="30" rx="7"/>
<text class="chip" x="331" y="55">찾아보기 A</text>
<rect class="kafka" x="276" y="81" width="110" height="30" rx="7"/>
<text class="chip" x="331" y="96">찾아보기 B</text>
<rect class="kafka" x="276" y="122" width="110" height="30" rx="7"/>
<text class="chip" x="331" y="137">찾아보기 C</text>
<path class="line" d="M200,90 L274,55" marker-end="url(#ds6)"/>
<path class="line" d="M200,96 L274,96" marker-end="url(#ds6)"/>
<path class="line" d="M200,102 L274,137" marker-end="url(#ds6)"/>
<rect class="line" x="6" y="172" width="388" height="158" rx="12"/>
<text class="label center" x="200" y="194">모임별로 모아 담으면</text>
<rect class="box" x="14" y="208" width="92" height="114" rx="9"/>
<use class="ic" href="#i-user-round" x="50" y="214" width="20" height="20"/>
<text class="chip" x="60" y="246">민지 앱</text>
<text class="chip" x="60" y="268">우리 모임</text>
<text class="small" x="60" y="290"># 약속</text>
<text class="small" x="60" y="310"># 숙제</text>
<path class="line" d="M108,262 L152,262" marker-end="url(#ds6)"/>
<text class="chip" x="130" y="230">“정문?”</text>
<circle class="box" cx="176" cy="262" r="22"/><use class="ic" href="#i-server" x="163" y="249" width="26" height="26"/>
<text class="chip" x="176" y="302">API 서버</text>
<rect class="box" x="276" y="206" width="110" height="30" rx="7"/>
<text class="chip" x="331" y="221">찾아보기 A</text>
<rect class="kafka" x="276" y="247" width="110" height="30" rx="7"/>
<text class="chip" x="331" y="262">찾아보기 B</text>
<rect class="box" x="276" y="288" width="110" height="30" rx="7"/>
<text class="chip" x="331" y="303">찾아보기 C</text>
<path class="line" d="M200,262 L274,262" marker-end="url(#ds6)"/>
</svg>
<ol class="steps">
<li>글이 아주 많아 찾아보기를 여러 개 둬요</li>
<li>Discord는 모임 번호로 담을 곳을 정해요</li>
<li>아주 큰 모임은 여러 조각(shard)에 나눠요 (2025)</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-indexes-billions-of-messages">Discord (2017)</a> · <a href="https://discord.com/blog/how-discord-indexes-trillions-of-messages">Discord (2025)</a></p>
</section>

<section class="slide">
<h3>1:1 글은 사람별로 두 곳에 적어요</h3>
<svg class="dg" viewBox="0 0 400 390" role="img" aria-label="민지가 모든 1대1 대화에서 정문을 검색하는 두 방식을 비교한다. 위는 대화방 기준으로 담아 민지와 준호의 방은 찾아보기 A, 민지와 수아의 방은 B, 민지와 하늘의 방은 C에 있어 API 서버가 세 곳에 모두 묻는다. 아래는 사람 기준으로 담아 민지의 대화인 세 방의 글이 모두 찾아보기 A에 있어 API 서버가 A에만 묻는다. 민지와 준호의 방 글은 준호의 대화를 담는 찾아보기 B에도 적는다. 방과 찾아보기 이름은 설명용 예시다.">
<defs><marker id="ds7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="170" rx="12"/>
<text class="label center" x="200" y="28">대화방 기준으로 한 번 적으면</text>
<circle class="box" cx="44" cy="106" r="22"/><use class="ic" href="#i-user-round" x="31" y="93" width="26" height="26"/>
<text class="chip" x="44" y="144">민지 앱</text>
<path class="line" d="M68,106 L112,106" marker-end="url(#ds7)"/>
<text class="chip" x="90" y="74">“정문?”</text>
<circle class="box" cx="136" cy="106" r="22"/><use class="ic" href="#i-server" x="123" y="93" width="26" height="26"/>
<text class="chip" x="136" y="144">API 서버</text>
<rect class="kafka" x="232" y="50" width="154" height="30" rx="7"/>
<text class="chip" x="309" y="65">A · 민지–준호 방</text>
<rect class="kafka" x="232" y="91" width="154" height="30" rx="7"/>
<text class="chip" x="309" y="106">B · 민지–수아 방</text>
<rect class="kafka" x="232" y="132" width="154" height="30" rx="7"/>
<text class="chip" x="309" y="147">C · 민지–하늘 방</text>
<path class="line" d="M160,100 L230,65" marker-end="url(#ds7)"/>
<path class="line" d="M160,106 L230,106" marker-end="url(#ds7)"/>
<path class="line" d="M160,112 L230,147" marker-end="url(#ds7)"/>
<rect class="line" x="6" y="184" width="388" height="200" rx="12"/>
<text class="label center" x="200" y="206">사람 기준으로 두 곳에 적으면</text>
<circle class="box" cx="44" cy="262" r="22"/><use class="ic" href="#i-user-round" x="31" y="249" width="26" height="26"/>
<text class="chip" x="44" y="300">민지 앱</text>
<path class="line" d="M68,262 L112,262" marker-end="url(#ds7)"/>
<text class="chip" x="90" y="230">“정문?”</text>
<circle class="box" cx="136" cy="262" r="22"/><use class="ic" href="#i-server" x="123" y="249" width="26" height="26"/>
<text class="chip" x="136" y="300">API 서버</text>
<rect class="kafka" x="232" y="220" width="154" height="84" rx="9"/>
<text class="chip" x="309" y="238">A · 민지의 대화</text>
<text class="chip" x="309" y="264">민지–준호 방 글</text>
<text class="small" x="309" y="288">민지–수아·하늘 방 글</text>
<rect class="box" x="232" y="314" width="154" height="60" rx="9"/>
<text class="chip" x="309" y="332">B · 준호의 대화</text>
<text class="chip" x="309" y="358">민지–준호 방 글</text>
<path class="line" d="M160,262 L230,262" marker-end="url(#ds7)"/>
<text class="small" x="116" y="344">민지–준호 방은 두 곳에</text>
</svg>
<ol class="steps">
<li>방별로 담으면 모든 방을 뒤져야 해요 (예시)</li>
<li>사람별로 담으면 민지는 A만 찾으면 돼요</li>
<li>대신 저장 공간을 두 배 써요 (2025)</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-indexes-trillions-of-messages">Discord 기술팀 · 수조 메시지 색인 (2025)</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="왼쪽 카드는 찾아보기를 쓰는 때다. 쌓인 글이 아주 많고, 글 속 낱말로 찾고, 어느 글인지 모를 때다. 오른쪽 카드는 굳이 필요 없는 때다. 채널과 글 번호를 이미 알 때, 화면 위 지난 글을 이어 볼 때, 글이 몇 개뿐일 때다.">
<rect class="line" x="6" y="6" width="190" height="228" rx="12"/>
<text class="label center" x="101" y="30">찾아보기를 써요</text>
<circle class="kafka" cx="101" cy="78" r="26"/><use class="ic" href="#i-search" x="85" y="62" width="32" height="32"/>
<text class="chip" x="101" y="134">쌓인 글이 아주 많음</text>
<text class="chip" x="101" y="168">글 속 낱말로 찾음</text>
<text class="chip" x="101" y="202">어느 글인지 모름</text>
<rect class="line" x="204" y="6" width="190" height="228" rx="12"/>
<text class="label center" x="299" y="30">굳이 안 써요</text>
<circle class="box" cx="299" cy="78" r="26"/><use class="ic" href="#i-message-square" x="283" y="62" width="32" height="32"/>
<text class="chip" x="299" y="134">채널·글 번호를 앎</text>
<text class="chip" x="299" y="168">바로 앞 글을 이어 봄</text>
<text class="chip" x="299" y="202">글이 몇 개뿐임</text>
</svg>
<ol class="steps">
<li>채널과 글 번호를 알면 보관소에서 바로 읽어요</li>
<li>찾아보기를 두면 저장 공간과 일이 더 들어요</li>
</ol>
</section>

<section class="slide">
<h3>찾아보기는 원본과 어긋날 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 316" role="img" aria-label="보관소의 원본과 찾아보기가 어긋나는 세 경우. 새 글과 수정할 일은 대기줄과 일꾼을 거쳐 찾아보기에 적힌다. 늦음: 일꾼이 95번을 대기줄에서 아직 꺼내지 않아 찾아보기에 없다. 빠짐: 대기줄이 96번을 놓쳐 일꾼이 받지 못한다. 옛 내용: 보관소의 72번은 후문으로 고쳤지만 대기줄이 수정할 일을 놓쳐 찾아보기는 정문 그대로다. 번호와 글은 설명용 예시다.">
<defs><marker id="ds10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="96" rx="12"/>
<text class="label" x="20" y="28">늦음</text>
<use class="ic" href="#i-database" x="38" y="44" width="24" height="24"/>
<text class="chip" x="50" y="84">95번 있음</text>
<use class="ic" href="#i-layers" x="130" y="44" width="24" height="24"/>
<text class="chip" x="142" y="84">대기줄</text>
<path class="line dash" d="M164,56 L228,56" marker-end="url(#ds10)"/>
<text class="chip" x="196" y="36">아직 대기</text>
<use class="ic" href="#i-pencil" x="238" y="44" width="24" height="24"/>
<text class="chip" x="250" y="84">일꾼</text>
<path class="line" d="M272,56 L322,56" marker-end="url(#ds10)"/>
<text class="chip" x="297" y="36">적기</text>
<use class="ic" href="#i-book-open" x="333" y="44" width="24" height="24"/>
<text class="chip" x="345" y="84">95번 아직</text>
<rect class="line" x="6" y="110" width="388" height="96" rx="12"/>
<text class="label" x="20" y="132">빠짐</text>
<use class="ic" href="#i-database" x="38" y="148" width="24" height="24"/>
<text class="chip" x="50" y="188">96번 있음</text>
<use class="ic" href="#i-layers" x="130" y="148" width="24" height="24"/>
<text class="chip" x="142" y="188">대기줄</text>
<path class="line" d="M164,160 L196,160"/>
<text class="alert" x="212" y="160">✕</text>
<text class="chip" x="196" y="140">96번 놓침</text>
<use class="ic" href="#i-pencil" x="238" y="148" width="24" height="24"/>
<text class="chip" x="250" y="188">일꾼</text>
<path class="line" d="M272,160 L322,160" marker-end="url(#ds10)"/>
<text class="chip" x="297" y="140">적기</text>
<use class="ic" href="#i-book-open" x="333" y="148" width="24" height="24"/>
<text class="chip" x="345" y="188">96번 없음</text>
<rect class="line" x="6" y="214" width="388" height="96" rx="12"/>
<text class="label" x="20" y="236">옛 내용</text>
<use class="ic" href="#i-database" x="38" y="252" width="24" height="24"/>
<text class="chip" x="50" y="292">72번 “후문”</text>
<use class="ic" href="#i-layers" x="130" y="252" width="24" height="24"/>
<text class="chip" x="142" y="292">대기줄</text>
<path class="line" d="M164,264 L196,264"/>
<text class="alert" x="212" y="264">✕</text>
<text class="chip" x="196" y="244">수정 놓침</text>
<use class="ic" href="#i-pencil" x="238" y="252" width="24" height="24"/>
<text class="chip" x="250" y="292">일꾼</text>
<path class="line" d="M272,264 L322,264" marker-end="url(#ds10)"/>
<text class="chip" x="297" y="244">적기</text>
<use class="ic" href="#i-book-open" x="333" y="252" width="24" height="24"/>
<text class="chip" x="345" y="292">72번 “정문”</text>
</svg>
<ol class="steps">
<li>대기줄과 일꾼을 거치는 사이 둘이 어긋나요</li>
<li>밀리면 글을 놓치던 대기줄은 바꿨어요 (2025)</li>
<li>수정할 일을 놓치면 옛 낱말로 찾아져요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://discord.com/blog/how-discord-indexes-trillions-of-messages">Discord 기술팀 · 수조 메시지 색인 (2025)</a></p>
</section>
</div>

</div>
