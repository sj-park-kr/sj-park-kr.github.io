---
layout: post
title: "LLM은 어떻게 문장을 만들까? 조수로 이해하는 언어 모델"
description: "그림으로 보는 LLM: 토큰이 무엇인지, 다음 토큰을 확률로 골라 문장을 이어 쓰는 방법, 같은 질문에 답이 달라지는 이유, 어떻게 배우고 왜 그럴듯한 틀린 말(환각)을 하는지, 무엇을 조심하는지를 동화책처럼 설명합니다."
date: 2026-12-05 11:10:00 +0900
series: ai-agent
episode: 2
summary: "LLM이라는 조수는 답을 찾아 꺼내지 않아요. 앞의 글을 보고 다음 조각(토큰)을 하나씩 골라 이어 쓰기 때문에 매끄럽지만 틀릴 수도 있어요."
youtube: mn7Y8a9OG30
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-check=circle-check, i-x=circle-x. -->
<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-book-open" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></symbol>
<symbol id="i-dices" viewBox="0 0 24 24"><rect width="12" height="12" x="2" y="10" rx="2" ry="2"/><path d="m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"/><path d="M6 18h.01"/><path d="M10 14h.01"/><path d="M15 6h.01"/><path d="M18 9h.01"/></symbol>
<symbol id="i-calendar" viewBox="0 0 24 24"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 답을 미리 다 적을 수 없어요</h2>

<section class="slide">
<h3>답을 미리 모아 두면 새 질문에 막혀요</h3>
<svg class="dg" viewBox="0 0 400 260" role="img" aria-label="내가 비 오는 날 뭐 하지라고 묻지만 사람이 미리 적은 답 목록에는 인사말, 영업시간, 환불 방법만 있고 비 오는 날 답은 없는 그림">
<defs><marker id="lw1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="248" rx="12"/>
<path class="line" d="M96,120 L202,120" marker-end="url(#lw1)"/><text class="chip" x="149" y="104">비 오는 날엔?</text>
<circle class="box" cx="60" cy="120" r="34"/><use class="ic" href="#i-user-round" x="39" y="99" width="42" height="42"/>
<text class="big" x="60" y="178">나</text>
<rect class="line" x="204" y="20" width="176" height="220" rx="12"/>
<text class="label center" x="292" y="44">미리 적은 답</text>
<rect class="box" x="218" y="64" width="148" height="34" rx="8"/><text class="chip" x="292" y="81">인사말</text>
<rect class="box" x="218" y="106" width="148" height="34" rx="8"/><text class="chip" x="292" y="123">영업시간</text>
<rect class="box" x="218" y="148" width="148" height="34" rx="8"/><text class="chip" x="292" y="165">환불 방법</text>
<rect class="bad blink" x="218" y="194" width="148" height="34" rx="8"/><text class="chip" x="292" y="211">비 오는 날: 없음</text>
</svg>
<ol class="steps">
<li>사람이 질문과 답을 짝지어 적어 둬요</li>
<li>목록에 없는 질문엔 프로그램이 답을 못 해요</li>
</ol>
</section>

<section class="slide">
<h3>LLM은 답을 새로 이어 쓰는 조수예요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="내가 비 오는 날 뭐 하지라고 물으면 조수인 LLM이 집에서, 책을, 읽어요 같은 말 조각을 차례로 새로 써 내려가는 그림. 조각 나눔은 설명용 예시다">
<defs><marker id="lw2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<path class="line" d="M96,76 L276,76" marker-end="url(#lw2)"/><text class="chip" x="186" y="60">비 오는 날엔?</text>
<circle class="box" cx="60" cy="76" r="32"/><use class="ic" href="#i-user-round" x="40" y="56" width="40" height="40"/>
<text class="big" x="60" y="130">나</text>
<circle class="kafka" cx="322" cy="76" r="42"/><use class="ic" href="#i-bot" x="296" y="50" width="52" height="52"/>
<text class="big" x="322" y="140">조수</text><text class="small" x="322" y="162">LLM</text>
<path class="line" d="M284,150 L232,194" marker-end="url(#lw2)"/><text class="chip" x="210" y="164">새로 써요</text>
<rect class="new" x="24" y="200" width="84" height="38" rx="8"/><text class="chip" x="66" y="219">집에서</text>
<rect class="new" x="116" y="200" width="72" height="38" rx="8"/><text class="chip" x="152" y="219">책을</text>
<rect class="new" x="196" y="200" width="84" height="38" rx="8"/><text class="chip" x="238" y="219">읽어요</text>
<rect class="line dash" x="288" y="200" width="88" height="38" rx="8"/><text class="chip" x="332" y="219">…</text>
</svg>
<ol class="steps">
<li>조수는 많은 글로 배운 언어 모델(LLM)이에요</li>
<li>답 목록 없이 처음 보는 질문에도 글을 써요</li>
</ol>
<p class="more">조수와 챗봇, 에이전트의 관계는 <a href="{{ '/2026/12/04/why-ai-agent/' | relative_url }}">1편</a>에서 봐요 · 참고: <a href="https://platform.claude.com/docs/en/about-claude/glossary">Anthropic 용어집: LLM</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">조각: 다음에 올 것을 골라요</h2>

<section class="slide">
<h3>조수는 글을 토큰이라는 조각으로 다뤄요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="오늘은 비빔밥이에요라는 글을 오늘, 은, 비빔, 밥, 이에요 다섯 토큰으로 나누는 그림. 나눈 모양은 설명용 예시다">
<defs><marker id="lw3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<rect class="box" x="72" y="26" width="256" height="44" rx="8"/><text class="chip" x="200" y="48">오늘은 비빔밥이에요</text>
<path class="line" d="M200,76 L200,126" marker-end="url(#lw3)"/><text class="chip" x="214" y="102" style="text-anchor:start">잘라요</text>
<rect class="new" x="22" y="134" width="66" height="40" rx="8"/><text class="chip" x="55" y="154">오늘</text>
<rect class="new" x="95" y="134" width="66" height="40" rx="8"/><text class="chip" x="128" y="154">은</text>
<rect class="new" x="168" y="134" width="66" height="40" rx="8"/><text class="chip" x="201" y="154">비빔</text>
<rect class="new" x="241" y="134" width="66" height="40" rx="8"/><text class="chip" x="274" y="154">밥</text>
<rect class="new" x="314" y="134" width="66" height="40" rx="8"/><text class="chip" x="347" y="154">이에요</text>
<text class="small" x="200" y="196">토큰 다섯 개 (나눈 모양은 예시)</text>
</svg>
<ol class="steps">
<li>비빔밥처럼 한 낱말도 나뉠 수 있어요 (예시)</li>
<li>어디서 자를지는 모델마다 달라요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/about-claude/glossary">Anthropic 용어집: Tokens</a></p>
</section>

<section class="slide">
<h3>조수는 다음 토큰마다 가능성을 매겨요</h3>
<svg class="dg" viewBox="0 0 400 280" role="img" aria-label="앞의 글 오늘 점심은을 보고 조수가 다음에 올 후보로 김밥 40퍼센트, 비빔밥 30퍼센트, 라면 20퍼센트, 그 밖 10퍼센트를 매기는 막대 그림. 숫자는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="268" rx="12"/>
<rect class="box" x="24" y="22" width="352" height="42" rx="8"/><text class="chip" x="200" y="43">앞의 글: 오늘 점심은 ▢</text>
<circle class="kafka" cx="54" cy="148" r="30"/><use class="ic" href="#i-bot" x="35" y="129" width="38" height="38"/>
<text class="big" x="54" y="202">조수</text>
<text class="chip" x="158" y="101" style="text-anchor:end">김밥</text><rect class="kafka" x="170" y="88" width="160" height="26" rx="5"/><text class="chip" x="360" y="101">40%</text>
<text class="chip" x="158" y="141" style="text-anchor:end">비빔밥</text><rect class="box" x="170" y="128" width="120" height="26" rx="5"/><text class="chip" x="320" y="141">30%</text>
<text class="chip" x="158" y="181" style="text-anchor:end">라면</text><rect class="box" x="170" y="168" width="80" height="26" rx="5"/><text class="chip" x="280" y="181">20%</text>
<text class="chip" x="158" y="221" style="text-anchor:end">그 밖</text><rect class="box" x="170" y="208" width="40" height="26" rx="5"/><text class="chip" x="240" y="221">10%</text>
<text class="small" x="200" y="256">후보와 숫자는 예시</text>
</svg>
<ol class="steps">
<li>조수는 앞의 글을 보고 다음 토큰을 가늠해요</li>
<li>토큰마다 매긴 가능성이 확률이에요 (예시)</li>
</ol>
<p class="more">앞의 글이 놓이는 책상(context window)은 <a href="{{ '/2026/12/05/context-window/' | relative_url }}">3편</a>에서 봐요 · 참고: <a href="https://huggingface.co/learn/agents-course/unit1/what-are-llms">Hugging Face: What are LLMs?</a></p>
</section>

<section class="slide">
<h3>뽑기가 섞이면 같은 질문에도 답이 달라요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="같은 글 오늘 점심은 다음의 토큰을 세 번 따로 고르는 비교 그림. 위 카드처럼 늘 확률 1등만 고르면 세 번 모두 김밥이고, 아래 카드처럼 확률대로 뽑으면 김밥, 라면, 비빔밥처럼 달라진다. 결과는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="318" rx="12"/>
<text class="chip" x="200" y="28">세 번 모두 같은 글: 오늘 점심은 ▢</text>
<rect class="line" x="16" y="48" width="368" height="128" rx="12"/>
<text class="label center" x="200" y="70">늘 1등만 골라요</text>
<text class="small" x="80" y="104">시도 1</text><text class="small" x="200" y="104">시도 2</text><text class="small" x="320" y="104">시도 3</text>
<rect class="kafka" x="35" y="120" width="90" height="40" rx="8"/><text class="chip" x="80" y="140">김밥</text>
<rect class="kafka" x="155" y="120" width="90" height="40" rx="8"/><text class="chip" x="200" y="140">김밥</text>
<rect class="kafka" x="275" y="120" width="90" height="40" rx="8"/><text class="chip" x="320" y="140">김밥</text>
<rect class="line" x="16" y="186" width="368" height="128" rx="12"/>
<circle class="box" cx="104" cy="208" r="15"/><use class="ic" href="#i-dices" x="94" y="198" width="20" height="20"/>
<text class="label center" x="214" y="208">확률대로 뽑아요</text>
<text class="small" x="80" y="242">시도 1</text><text class="small" x="200" y="242">시도 2</text><text class="small" x="320" y="242">시도 3</text>
<rect class="kafka" x="35" y="258" width="90" height="40" rx="8"/><text class="chip" x="80" y="278">김밥</text>
<rect class="box" x="155" y="258" width="90" height="40" rx="8"/><text class="chip" x="200" y="278">라면</text>
<rect class="box" x="275" y="258" width="90" height="40" rx="8"/><text class="chip" x="320" y="278">비빔밥</text>
</svg>
<ol class="steps">
<li>섞어 뽑는 정도는 설정값이 정해요 (temperature)</li>
<li>temperature가 높으면 더 다양한 글이 나와요</li>
<li>0으로 둬도 답이 늘 같다는 보장은 없어요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/about-claude/glossary">Anthropic 용어집: Temperature</a> · <a href="https://huggingface.co/blog/how-to-generate">Hugging Face: 글 생성에서 토큰 고르기</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">이어 쓰기: 한 토큰씩 문장이 돼요</h2>

<section class="slide">
<h3>고른 토큰을 붙이고 다음 토큰을 또 골라요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="1 조수가 오늘 점심은 다음에 김밥을 골라 붙이고 2 늘어난 글 오늘 점심은 김밥 다음에 을을 골라 붙이고 3 오늘 점심은 김밥을 다음에 먹어를 골라 붙이는 순서 그림. 조각 나눔은 설명용 예시다">
<defs><marker id="lw4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="278" rx="12"/>
<text class="chip" x="22" y="30" style="text-anchor:start">① 조수가 앞의 글 보고 '김밥' 선택</text>
<rect class="box" x="20" y="44" width="250" height="38" rx="8"/><text class="chip" x="145" y="63">오늘 점심은</text>
<rect class="new" x="278" y="44" width="100" height="38" rx="8"/><text class="chip" x="328" y="63">김밥</text>
<path class="line" d="M304,84 L260,128" marker-end="url(#lw4)"/><text class="chip" x="340" y="106">글에 붙임</text>
<text class="chip" x="22" y="118" style="text-anchor:start">② 조수가 늘어난 글 보고 '을' 선택</text>
<rect class="box" x="20" y="132" width="250" height="38" rx="8"/><text class="chip" x="145" y="151">오늘 점심은 김밥</text>
<rect class="new" x="278" y="132" width="100" height="38" rx="8"/><text class="chip" x="328" y="151">을</text>
<path class="line" d="M304,172 L260,216" marker-end="url(#lw4)"/><text class="chip" x="340" y="194">글에 붙임</text>
<text class="chip" x="22" y="206" style="text-anchor:start">③ 조수가 늘어난 글 보고 '먹어' 선택</text>
<rect class="box" x="20" y="220" width="250" height="38" rx="8"/><text class="chip" x="145" y="239">오늘 점심은 김밥을</text>
<rect class="new blink" x="278" y="220" width="100" height="38" rx="8"/><text class="chip" x="328" y="239">먹어</text>
</svg>
<ol class="steps">
<li>방금 쓴 토큰도 다음 선택의 재료가 돼요</li>
<li>이렇게 되풀이해 문장이 길어져요 (조각은 예시)</li>
</ol>
<p class="more">참고: <a href="https://huggingface.co/learn/agents-course/unit1/what-are-llms">Hugging Face: 다음 토큰 예측</a></p>
</section>

<section class="slide">
<h3>끝 표시나 길이 한도에서 글이 멈춰요</h3>
<svg class="dg" viewBox="0 0 400 262" role="img" aria-label="위 카드에서는 조수가 김밥, 을, 먹어, 요를 쓴 뒤 끝 표시를 골라 답을 마친다. 아래 카드에서는 답의 길이 한도가 토큰 세 개라서 김밥, 을, 먹어까지만 쓰고 문장이 잘린다. 조각 나눔과 한도 숫자는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="120" rx="12"/>
<text class="label center" x="200" y="30">끝 표시를 골랐어요</text>
<rect class="box" x="18" y="54" width="70" height="40" rx="8"/><text class="chip" x="53" y="74">김밥</text>
<rect class="box" x="94" y="54" width="46" height="40" rx="8"/><text class="chip" x="117" y="74">을</text>
<rect class="box" x="146" y="54" width="56" height="40" rx="8"/><text class="chip" x="174" y="74">먹어</text>
<rect class="box" x="214" y="54" width="62" height="40" rx="8"/><text class="chip" x="245" y="74">요</text>
<rect class="new" x="282" y="54" width="100" height="40" rx="8"/><text class="chip" x="332" y="74">끝 표시</text>
<text class="small" x="200" y="112">문장을 마치고 멈춰요</text>
<rect class="line" x="6" y="136" width="388" height="120" rx="12"/>
<text class="label center" x="200" y="160">답 한도가 토큰 3개예요</text>
<rect class="box" x="18" y="184" width="70" height="40" rx="8"/><text class="chip" x="53" y="204">김밥</text>
<rect class="box" x="94" y="184" width="46" height="40" rx="8"/><text class="chip" x="117" y="204">을</text>
<rect class="box" x="146" y="184" width="56" height="40" rx="8"/><text class="chip" x="174" y="204">먹어</text>
<path class="line dash" d="M208,176 L208,232"/>
<rect class="bad" x="214" y="184" width="168" height="40" rx="8"/><text class="chip" x="298" y="204">여기서 잘렸어요</text>
<text class="small" x="200" y="242">한도 숫자는 예시</text>
</svg>
<ol class="steps">
<li>끝 표시(EOS)도 조수가 고르는 특별한 토큰이에요</li>
<li>한도에 닿으면 문장 중간에서 끊길 수 있어요</li>
<li>너무 길지 않게 개발자가 한도를 둬요 (max_tokens)</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons">Anthropic: 답이 멈춘 이유(stop reason)</a> · <a href="https://huggingface.co/learn/agents-course/unit1/what-are-llms">Hugging Face: EOS 토큰</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">학습: 많은 글로 이어 쓰기를 배워요</h2>

<section class="slide">
<h3>조수는 먼저 다음 말 맞히기로 배워요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="1 학습 프로그램이 학습 글 중 해는 동쪽에서까지만 조수에게 주고 2 조수가 다음 말을 진다라고 맞혀 보고 3 학습 프로그램이 원래 글의 다음 말 뜬다와 비교한 뒤 4 뜬다가 더 잘 나오게 모델 속 숫자를 고치는 순서 그림. 문장은 설명용 예시다">
<defs><marker id="lw5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<path class="line dash" d="M70,92 L70,282"/>
<path class="line dash" d="M330,92 L330,282"/>
<circle class="box" cx="70" cy="40" r="24"/><use class="ic" href="#i-book-open" x="54" y="24" width="32" height="32"/>
<circle class="kafka" cx="330" cy="40" r="24"/><use class="ic" href="#i-bot" x="314" y="24" width="32" height="32"/>
<text class="big" x="70" y="80">학습 프로그램</text><text class="big" x="330" y="80">조수</text>
<path class="line" d="M74,128 L324,128" marker-end="url(#lw5)"/><text class="chip" x="200" y="114">① "해는 동쪽에서 ▢"</text>
<path class="line" d="M326,176 L76,176" marker-end="url(#lw5)"/><text class="chip" x="200" y="162">② "진다"라고 맞혀 봐요</text>
<rect class="new" x="82" y="194" width="210" height="36" rx="8"/><text class="chip" x="187" y="212">③ 원문 "뜬다"와 비교해요</text>
<path class="line" d="M74,270 L324,270" marker-end="url(#lw5)"/><text class="chip" x="200" y="254">④ 모델 속 숫자를 고쳐요</text>
</svg>
<ol class="steps">
<li>아주 많은 글로 다음 토큰 맞히기를 되풀이해요</li>
<li>프로그램이 모델 속 숫자(파라미터)를 고쳐요</li>
<li>이 첫 학습이 사전 학습(pretraining)이에요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/about-claude/glossary">Anthropic 용어집: Pretraining</a></p>
</section>

<section class="slide">
<h3>더 배워서 시킨 일에 답하는 조수가 돼요</h3>
<svg class="dg" viewBox="0 0 400 420" role="img" aria-label="조수가 두 번에 걸쳐 배우는 그림. 위 카드의 처음 배움인 사전 학습에서 조수는 아주 많은 글을 배워 글을 이어 쓸 줄 알게 된다. 아래 카드의 더 배움에서 조수는 좋은 답의 본보기와 사람이 고른 답을 배워 시킨 일에 맞춰 답한다. 예시 대화에서 내가 회의에 10분 늦는다고 문자 써 줘라고 시키면 조수가 죄송해요, 10분 늦을 것 같아요라고 답한다. 대화는 설명용 예시다">
<defs><marker id="lw6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="126" rx="12"/>
<text class="label center" x="200" y="28">① 처음 배움 (사전 학습)</text>
<rect class="box" x="22" y="52" width="150" height="36" rx="8"/><text class="chip" x="97" y="70">아주 많은 글</text>
<path class="line" d="M174,70 L252,70" marker-end="url(#lw6)"/><text class="chip" x="212" y="56">배워요</text>
<circle class="box" cx="282" cy="70" r="26"/><use class="ic" href="#i-bot" x="266" y="54" width="32" height="32"/>
<text class="chip" x="282" y="114">글을 이어 쓸 줄 알아요</text>
<rect class="line" x="6" y="140" width="388" height="274" rx="12"/>
<text class="label center" x="200" y="162">② 더 배움</text>
<rect class="line dash" x="16" y="170" width="162" height="90" rx="10"/>
<rect class="box" x="22" y="176" width="150" height="36" rx="8"/><text class="chip" x="97" y="194">좋은 답의 본보기</text>
<rect class="box" x="22" y="218" width="150" height="36" rx="8"/><text class="chip" x="97" y="236">사람이 고른 답</text>
<path class="line" d="M180,215 L252,215" marker-end="url(#lw6)"/><text class="chip" x="215" y="201">배워요</text>
<circle class="kafka" cx="282" cy="215" r="26"/><use class="ic" href="#i-bot" x="266" y="199" width="32" height="32"/>
<text class="chip" x="282" y="258">시킨 일에 맞춰 답해요</text>
<text class="chip" x="200" y="282">예시 대화</text>
<circle class="box" cx="42" cy="314" r="16"/><use class="ic" href="#i-user-round" x="31" y="303" width="22" height="22"/>
<text class="chip" x="42" y="344">나</text>
<rect class="box" x="68" y="297" width="250" height="34" rx="8"/><text class="chip" x="193" y="314">회의에 10분 늦는다고 문자 써 줘</text>
<circle class="kafka" cx="358" cy="368" r="16"/><use class="ic" href="#i-bot" x="347" y="357" width="22" height="22"/>
<text class="chip" x="358" y="398">조수</text>
<rect class="new" x="82" y="351" width="250" height="34" rx="8"/><text class="chip" x="207" y="368">죄송해요, 10분 늦을 것 같아요.</text>
</svg>
<ol class="steps">
<li>AI 회사가 본보기로 더 가르쳐요 (fine-tuning)</li>
<li>사람이 더 낫다고 한 답을 닮아 가요 (RLHF)</li>
<li>우리가 쓰는 Claude도 더 배운 조수예요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/about-claude/glossary">Anthropic 용어집: Fine-tuning, RLHF</a></p>
</section>

<section class="slide">
<h3>조수는 근거가 없어도 이어 써서 환각이 생겨요</h3>
<svg class="dg" viewBox="0 0 400 456" role="img" aria-label="조수가 생일을 이어 쓰는 두 경우를 위아래로 비교한 그림. 위에서 내가 가수 카리나 생일은이라고 물으면, 배운 글에 카리나 생일은 4월 11일이 여러 번 나와 다음 말 후보 중 4월 11일이 크게 앞서고, 조수가 4월 11일이에요라고 이어 써서 맞는다. 아래에서 내가 김 대리 생일은이라고 물으면, 배운 글에 김 대리 생일이 없는데도 후보 중 4월 1일이 가장 크고, 조수가 4월 1일이에요라고 이어 쓰지만 실제 생일은 9월 2일이라 틀린다. 배운 글, 김 대리와 그 생일, 후보와 막대 길이는 설명용 예시다">
<defs><marker id="lw7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="218" rx="12"/>
<text class="label center" x="200" y="28">내 질문: 가수 카리나 생일은?</text>
<text class="chip" x="98" y="56">배운 글</text><text class="chip" x="286" y="56">다음 말 후보 (예시)</text>
<rect class="box" x="18" y="70" width="160" height="22" rx="5"/><text class="chip" x="98" y="81">카리나 생일은 4월 11일</text>
<rect class="box" x="18" y="94" width="160" height="22" rx="5"/><text class="chip" x="98" y="105">카리나 생일은 4월 11일</text>
<rect class="box" x="18" y="118" width="160" height="22" rx="5"/><text class="chip" x="98" y="129">카리나 생일은 4월 11일</text>
<text class="chip" x="98" y="151">⋮</text>
<text class="chip" x="262" y="81" style="text-anchor:end">4월 11일</text><rect class="kafka" x="270" y="70" width="110" height="22" rx="5"/>
<text class="chip" x="262" y="109" style="text-anchor:end">5월 11일</text><rect class="box" x="270" y="98" width="14" height="22" rx="5"/>
<text class="chip" x="262" y="137" style="text-anchor:end">4월 12일</text><rect class="box" x="270" y="126" width="10" height="22" rx="5"/>
<circle class="kafka" cx="40" cy="178" r="18"/><use class="ic" href="#i-bot" x="27" y="165" width="26" height="26"/>
<path class="line" d="M60,178 L150,178" marker-end="url(#lw7)"/><text class="chip" x="105" y="164">이어 써요</text>
<rect class="new" x="154" y="162" width="228" height="32" rx="8"/><text class="chip" x="268" y="178">4월 11일이에요</text>
<text class="small" x="200" y="210">단서가 많은 날짜를 골라 맞아요</text>
<rect class="line" x="6" y="232" width="388" height="218" rx="12"/>
<text class="label center" x="200" y="254">내 질문: 김 대리 생일은?</text>
<text class="chip" x="98" y="282">배운 글</text><text class="chip" x="286" y="282">다음 말 후보 (예시)</text>
<rect class="line dash" x="18" y="296" width="160" height="74" rx="8"/><text class="alert" x="98" y="333">김 대리 생일: 없음</text>
<text class="chip" x="262" y="307" style="text-anchor:end">4월 1일</text><rect class="bad" x="270" y="296" width="80" height="22" rx="5"/>
<text class="chip" x="262" y="335" style="text-anchor:end">7월 12일</text><rect class="box" x="270" y="324" width="22" height="22" rx="5"/>
<text class="chip" x="262" y="363" style="text-anchor:end">10월 1일</text><rect class="box" x="270" y="352" width="18" height="22" rx="5"/>
<circle class="kafka" cx="40" cy="404" r="18"/><use class="ic" href="#i-bot" x="27" y="391" width="26" height="26"/>
<path class="line" d="M60,404 L150,404" marker-end="url(#lw7)"/><text class="chip" x="105" y="390">이어 써요</text>
<rect class="bad blink" x="154" y="388" width="126" height="32" rx="8"/><text class="chip" x="217" y="404">4월 1일이에요</text><text class="chip" x="336" y="404">실제 9월 2일</text>
<text class="alert" x="200" y="436">후보 중 가장 커도 근거는 없어요</text>
</svg>
<ol class="steps">
<li>처음 배운 글엔 맞다·틀리다 표시가 없어요</li>
<li>채점이 "모른다"보다 찍기에 유리하기도 해요</li>
<li>그럴듯하지만 틀린 답이 환각(hallucination)이에요</li>
</ol>
<p class="more">참고: <a href="https://openai.com/index/why-language-models-hallucinate/">OpenAI: 언어 모델은 왜 환각을 일으킬까</a> · <a href="https://en.wikipedia.org/wiki/Karina_(South_Korean_singer)">Wikipedia: Karina</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 무엇을 맡기고 무엇을 확인해요?</h2>

<section class="slide">
<h3>초안은 맡기고 정확한 값은 확인해요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="왼쪽 맡기기 좋아요 카드에는 글 초안 쓰기, 말투 바꾸기, 아이디어 늘리기가 있고 오른쪽 꼭 확인해요 카드에는 날짜와 숫자, 인용과 출처, 긴 계산 결과가 있는 그림">
<rect class="line" x="6" y="6" width="190" height="238" rx="12"/>
<circle class="kafka" cx="101" cy="40" r="20"/><use class="ic" href="#i-check" x="89" y="28" width="24" height="24"/>
<text class="label center" x="101" y="80">맡기기 좋아요</text>
<rect class="box" x="14" y="102" width="174" height="34" rx="8"/><text class="chip" x="101" y="119">글 초안 쓰기</text>
<rect class="box" x="14" y="146" width="174" height="34" rx="8"/><text class="chip" x="101" y="163">말투 바꾸기</text>
<rect class="box" x="14" y="190" width="174" height="34" rx="8"/><text class="chip" x="101" y="207">아이디어 늘리기</text>
<rect class="line" x="204" y="6" width="190" height="238" rx="12"/>
<circle class="bad" cx="299" cy="40" r="20"/><use class="ic" href="#i-x" x="287" y="28" width="24" height="24"/>
<text class="label center" x="299" y="80">꼭 확인해요</text>
<rect class="box" x="212" y="102" width="174" height="34" rx="8"/><text class="chip" x="299" y="119">날짜와 숫자</text>
<rect class="box" x="212" y="146" width="174" height="34" rx="8"/><text class="chip" x="299" y="163">인용과 출처</text>
<rect class="box" x="212" y="190" width="174" height="34" rx="8"/><text class="chip" x="299" y="207">긴 계산 결과</text>
</svg>
<ol class="steps">
<li>답이 여러 가지여도 되는 일이 잘 맞아요</li>
<li>정답이 하나인 값은 내가 원문과 대조해요</li>
</ol>
<p class="more">계산이나 검색을 프로그램에 맡기는 방법은 <a href="{{ '/2026/12/05/tool-calling/' | relative_url }}">4편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>조수에게 맡길 때는 세 가지를 조심해요</h3>
<svg class="dg" viewBox="0 0 400 188" role="img" aria-label="조심할 점 세 가지와 대책 그림. 환각은 내가 원문을 확인하고, 최근 일은 내가 자료를 붙이고, 매번 다른 답은 내가 내용을 확인한다">
<rect class="line" x="6" y="6" width="388" height="176" rx="12"/>
<circle class="bad blink" cx="70" cy="62" r="38"/><use class="ic" href="#i-x" x="46" y="38" width="48" height="48"/>
<text class="big" x="70" y="124">환각</text><text class="small" x="70" y="148">대책</text><text class="chip" x="70" y="168">원문과 대조</text>
<circle class="box" cx="200" cy="62" r="38"/><use class="ic" href="#i-calendar" x="176" y="38" width="48" height="48"/>
<text class="big" x="200" y="124">최근 일</text><text class="small" x="200" y="148">대책</text><text class="chip" x="200" y="168">자료 붙이기</text>
<circle class="box" cx="330" cy="62" r="38"/><use class="ic" href="#i-dices" x="306" y="38" width="48" height="48"/>
<text class="big" x="330" y="124">다른 답</text><text class="small" x="330" y="148">대책</text><text class="chip" x="330" y="168">내용 확인</text>
</svg>
<ol class="steps">
<li>내가 조수에게 모르면 모른다 하라고 써요</li>
<li>배울 자료를 모은 뒤의 일은 모를 수 있어요</li>
<li>표현이 매번 달라도 내용이 맞는지 봐요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations">Anthropic: 환각 줄이기</a> · <a href="https://platform.claude.com/docs/en/about-claude/models/overview">Anthropic: 모델별 학습 자료 기준 시점</a></p>
</section>
</div>

</div>
