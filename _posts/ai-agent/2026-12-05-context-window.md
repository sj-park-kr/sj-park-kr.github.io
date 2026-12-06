---
layout: post
title: "context window란? 책상으로 이해하는 모델의 앞 대화 읽기"
description: "그림으로 보는 context window: 모델은 앞에서 한 말을 어떻게 아는지, 왜 지난 대화를 매번 다시 보내는지, 토큰 한도와 입력·답의 관계, 한도를 넘기면 어떻게 되는지, 긴 대화에서 무엇을 조심하는지를 동화책처럼 설명합니다."
date: 2026-12-05 11:15:00 +0900
series: ai-agent
episode: 3
summary: "context window는 조수(LLM)가 답할 때 보는 책상이에요. 조수는 앞 대화를 스스로 떠올리는 게 아니라 책상에 다시 올라온 글을 읽어요."
youtube: J3iYMtLvFjc
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. -->
<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-terminal" viewBox="0 0 24 24"><path d="M12 19h8"/><path d="m4 17 6-6-6-6"/></symbol>
<symbol id="i-file-text" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
<symbol id="i-brain" viewBox="0 0 24 24"><path d="M12 18V5"/><path d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4"/><path d="M17.598 6.5A3 3 0 1 0 12 5a3 3 0 1 0-5.598 1.5"/><path d="M17.997 5.125a4 4 0 0 1 2.526 5.77"/><path d="M18 18a4 4 0 0 0 2-7.464"/><path d="M19.967 17.483A4 4 0 1 1 12 18a4 4 0 1 1-7.967-.517"/><path d="M6 18a4 4 0 0 1-2-7.464"/><path d="M6.003 5.125a4 4 0 0 0-2.526 5.77"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 앞 대화가 저절로 안 이어져요</h2>

<section class="slide">
<h3>새 질문만 보내면 조수는 앞말을 몰라요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="위 첫 번째 요청에서는 내가 내 이름은 민지야라는 말을 조수의 책상에 올려 보내고 조수가 반가워요라고 답한다. 아래 두 번째 요청에서는 내가 내 이름이 뭐야라고 새로 묻는데 앞에 한 말은 같이 가지 않아 그 자리가 비어 있고 조수가 이름을 모른다고 답한다">
<defs><marker id="cw1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="140" rx="12"/>
<text class="label center" x="200" y="26">첫 번째 요청</text>
<circle class="box" cx="38" cy="82" r="22"/><use class="ic" href="#i-user-round" x="24" y="68" width="28" height="28"/><text class="big" x="38" y="122">나</text>
<path class="line" d="M62,82 L96,82" marker-end="url(#cw1)"/><text class="chip" x="76" y="48">보내요</text>
<rect class="line" x="100" y="40" width="176" height="96" rx="10"/><text class="small" x="188" y="56">책상</text>
<rect class="kafka" x="110" y="68" width="156" height="28" rx="6"/><text class="chip" x="188" y="82">내 이름은 민지야</text>
<path class="line" d="M278,82 L308,82" marker-end="url(#cw1)"/>
<circle class="kafka" cx="340" cy="68" r="26"/><use class="ic" href="#i-bot" x="323" y="51" width="34" height="34"/>
<text class="big" x="340" y="110">조수</text><text class="chip" x="334" y="132">답: 반가워요</text>
<rect class="line" x="6" y="154" width="388" height="140" rx="12"/>
<text class="label center" x="200" y="174">두 번째 요청</text>
<circle class="box" cx="38" cy="230" r="22"/><use class="ic" href="#i-user-round" x="24" y="216" width="28" height="28"/><text class="big" x="38" y="270">나</text>
<path class="line" d="M61,237 L107,260" marker-end="url(#cw1)"/><text class="chip" x="76" y="196">보내요</text>
<rect class="line" x="100" y="188" width="176" height="96" rx="10"/><text class="small" x="188" y="204">책상</text>
<rect class="line dash" x="110" y="214" width="156" height="28" rx="6"/><text class="small" x="188" y="228">앞말은 같이 안 가요</text>
<rect class="kafka" x="110" y="248" width="156" height="28" rx="6"/><text class="chip" x="188" y="262">내 이름이 뭐야?</text>
<path class="line" d="M278,230 L308,230" marker-end="url(#cw1)"/>
<circle class="bad" cx="340" cy="216" r="26"/><use class="ic" href="#i-bot" x="323" y="199" width="34" height="34"/>
<text class="big" x="340" y="258">조수</text><text class="alert" x="334" y="280">답: 몰라요</text>
</svg>
<ol class="steps">
<li>API는 조수(LLM)에게 요청을 보내는 창구예요</li>
<li>API는 보통 앞 요청을 기억하지 않아요</li>
<li>앞말을 빼고 보내면 조수는 알 수 없어요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/build-with-claude/working-with-messages">Anthropic: Working with messages</a> · <a href="https://developers.openai.com/api/docs/guides/conversation-state">OpenAI: Conversation state</a></p>
</section>

<section class="slide">
<h3>대화 중에는 조수가 새로 배우지 않아요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="책상에 올라온 이름은 민지야라는 말을 조수가 학습 때 배운 것에 옮겨 적으려는 선이 중간에서 끊기고, 배운 것은 그대로 남는 그림">
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<rect class="line" x="18" y="36" width="150" height="130" rx="10"/><text class="label center" x="93" y="58">책상</text>
<rect class="kafka" x="28" y="82" width="130" height="32" rx="6"/><text class="chip" x="93" y="98">이름은 민지야</text>
<path class="line dash" d="M170,98 L234,98"/>
<text class="alert" x="246" y="99">✕</text>
<text class="small" x="220" y="80">안 옮겨져요</text>
<circle class="box" cx="324" cy="80" r="38"/><use class="ic" href="#i-brain" x="300" y="56" width="48" height="48"/>
<text class="big" x="324" y="142">조수의 지식</text><text class="small" x="324" y="164">학습 때 정해져요</text>
<text class="alert" x="200" y="192">대화가 배운 것을 바꾸지 않아요</text>
</svg>
<ol class="steps">
<li>방금 한 말은 책상에 올라온 글이에요</li>
<li>조수가 배운 것은 모델을 만들 때 정해져요</li>
</ol>
<p class="more">모델이 글을 만드는 법은 <a href="{{ '/2026/12/05/how-llm-writes/' | relative_url }}">2편 LLM</a>에서 봐요 · 참고: <a href="https://platform.claude.com/docs/en/about-claude/glossary">Anthropic 용어집: Context window</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">책상: 읽을 글을 한자리에 올려요</h2>

<section class="slide">
<h3>context window는 조수의 책상이에요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="조수의 책상(context window)에 미리 적은 지시문, 지난 대화, 도구 결과, 새 질문이 올라오고 조수가 지금 쓰는 답도 같은 책상에 놓이는 그림">
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<rect class="line" x="18" y="18" width="258" height="264" rx="12"/>
<text class="label center" x="147" y="40">책상 (context window)</text>
<rect class="box" x="38" y="58" width="218" height="36" rx="8"/><text class="chip" x="147" y="76">지시문 (system prompt)</text>
<rect class="box" x="38" y="102" width="218" height="36" rx="8"/><text class="chip" x="147" y="120">지난 대화</text>
<rect class="box" x="38" y="146" width="218" height="36" rx="8"/><text class="chip" x="147" y="164">도구 결과</text>
<rect class="kafka" x="38" y="190" width="218" height="36" rx="8"/><text class="chip" x="147" y="208">새 질문</text>
<rect class="new blink" x="38" y="234" width="218" height="36" rx="8"/><text class="chip" x="147" y="252">지금 쓰는 답</text>
<circle class="kafka" cx="336" cy="126" r="34"/><use class="ic" href="#i-bot" x="315" y="105" width="42" height="42"/>
<text class="big" x="336" y="184">조수</text><text class="small" x="336" y="206">LLM</text>
</svg>
<ol class="steps">
<li>책상은 조수가 답할 때 참고하는 글이에요</li>
<li>앱 개발자가 미리 적는 지시문도 올라가요</li>
<li>조수가 쓰는 답도 책상 자리를 차지해요</li>
</ol>
<p class="more">도구 결과가 생기는 과정은 <a href="{{ '/2026/12/05/tool-calling/' | relative_url }}">4편 tool calling</a>에서 봐요 · 참고: <a href="https://platform.claude.com/docs/en/build-with-claude/context-windows">Anthropic: Context windows</a></p>
</section>

<section class="slide">
<h3>새로 물으면 지난 대화도 다시 보내요</h3>
<svg class="dg" viewBox="0 0 400 520" role="img" aria-label="나, 심부름꾼, 조수의 순서 그림. 첫 번째로 물을 때는 1 내가 심부름꾼에게 말하고 2 심부름꾼이 내 이름은 민지야 한 줄만 조수에게 보내고 3 조수가 반가워요라고 답하고 4 심부름꾼이 나에게 전한다. 두 번째로 물을 때는 1 내가 새로 묻고 2 심부름꾼이 적어 둔 말, 적어 둔 답, 새 질문 세 줄을 함께 조수에게 보내고 3 조수가 민지예요라고 답하고 4 심부름꾼이 나에게 전한다">
<defs><marker id="cw4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="508" rx="12"/>
<path class="line dash" d="M44,92 L44,504"/>
<path class="line dash" d="M140,92 L140,504"/>
<path class="line dash" d="M356,92 L356,504"/>
<circle class="box" cx="44" cy="40" r="24"/><use class="ic" href="#i-user-round" x="28" y="24" width="32" height="32"/>
<circle class="new" cx="140" cy="40" r="24"/><use class="ic" href="#i-terminal" x="124" y="24" width="32" height="32"/>
<circle class="kafka" cx="356" cy="40" r="24"/><use class="ic" href="#i-bot" x="340" y="24" width="32" height="32"/>
<text class="big" x="44" y="80">나</text><text class="big" x="140" y="80">심부름꾼</text><text class="big" x="356" y="80">조수</text>
<text class="label center" x="248" y="108">첫 번째로 물을 때</text>
<path class="line" d="M48,142 L134,142" marker-end="url(#cw4)"/><text class="chip" x="91" y="130">① 말해요</text>
<path class="line" d="M144,170 L350,170" marker-end="url(#cw4)"/><text class="chip" x="247" y="158">② 한 줄만 보내요</text>
<rect class="kafka" x="150" y="178" width="196" height="22" rx="6"/><text class="chip" x="248" y="189">새 말: 내 이름은 민지야</text>
<path class="line" d="M352,232 L146,232" marker-end="url(#cw4)"/><text class="chip" x="249" y="220">③ 답: 반가워요</text>
<path class="line" d="M136,260 L50,260" marker-end="url(#cw4)"/><text class="chip" x="93" y="248">④ 전해요</text>
<text class="label center" x="248" y="292">두 번째로 물을 때</text>
<path class="line" d="M48,326 L134,326" marker-end="url(#cw4)"/><text class="chip" x="91" y="314">① 물어요</text>
<path class="line" d="M144,354 L350,354" marker-end="url(#cw4)"/><text class="chip" x="247" y="342">② 세 줄을 보내요</text>
<rect class="box" x="150" y="362" width="196" height="22" rx="6"/><text class="chip" x="248" y="373">적어 둔 말: 내 이름은 민지야</text>
<rect class="box" x="150" y="388" width="196" height="22" rx="6"/><text class="chip" x="248" y="399">적어 둔 답: 반가워요</text>
<rect class="kafka" x="150" y="414" width="196" height="22" rx="6"/><text class="chip" x="248" y="425">새 질문: 내 이름이 뭐야?</text>
<path class="line" d="M352,468 L146,468" marker-end="url(#cw4)"/><text class="chip" x="249" y="456">③ 답: 민지예요</text>
<path class="line" d="M136,496 L50,496" marker-end="url(#cw4)"/><text class="chip" x="93" y="484">④ 전해요</text>
<circle class="packet" r="5"><animateMotion dur="8s" repeatCount="indefinite" path="M48,142 L134,142 M144,170 L350,170 M352,232 L146,232 M136,260 L50,260 M48,326 L134,326 M144,354 L350,354 M352,468 L146,468 M136,496 L50,496"/></circle>
</svg>
<ol class="steps">
<li>심부름꾼(앱)은 지난 대화를 저장해 둬요</li>
<li>새 질문과 함께 조수에게 다시 보내요</li>
<li>채팅에서는 채팅 앱이 이 심부름꾼이에요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/build-with-claude/working-with-messages">Anthropic: 여러 차례 대화</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">넓이: 책상에는 한계가 있어요</h2>

<section class="slide">
<h3>책상 넓이는 토큰 수로 정해져 있어요</h3>
<svg class="dg" viewBox="0 0 400 200" role="img" aria-label="책상 넓이를 열 칸으로 나타낸 그림. 보낸 글이 일곱 칸, 답이 쓸 자리가 두 칸, 남은 자리가 한 칸이다. 칸 수는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="188" rx="12"/>
<text class="label center" x="200" y="30">책상 넓이를 10칸으로 (예시)</text>
<rect class="box" x="31" y="58" width="30" height="56" rx="4"/><rect class="box" x="65" y="58" width="30" height="56" rx="4"/><rect class="box" x="99" y="58" width="30" height="56" rx="4"/><rect class="box" x="133" y="58" width="30" height="56" rx="4"/><rect class="box" x="167" y="58" width="30" height="56" rx="4"/><rect class="box" x="201" y="58" width="30" height="56" rx="4"/><rect class="box" x="235" y="58" width="30" height="56" rx="4"/>
<rect class="new" x="269" y="58" width="30" height="56" rx="4"/><rect class="new" x="303" y="58" width="30" height="56" rx="4"/>
<rect class="line dash" x="337" y="58" width="30" height="56" rx="4"/>
<path class="line" d="M31,126 L265,126"/><text class="chip" x="148" y="146">보낸 글 7칸</text>
<path class="line" d="M269,132 L333,132"/><text class="chip" x="301" y="150">답 2칸</text>
<text class="small" x="360" y="146">남음</text>
<text class="small" x="200" y="176">한 칸은 토큰 여러 개예요</text>
</svg>
<ol class="steps">
<li>토큰은 모델이 글을 나눠 세는 조각이에요</li>
<li>보낸 글이 길면 답을 쓸 자리가 줄어요</li>
<li>책상의 최대 토큰 수는 모델마다 달라요</li>
</ol>
<p class="more">토큰으로 문장을 만드는 법은 <a href="{{ '/2026/12/05/how-llm-writes/' | relative_url }}">2편</a>에서 봐요 · 참고: <a href="https://platform.claude.com/docs/en/about-claude/glossary">Anthropic 용어집: Tokens</a> · <a href="https://platform.claude.com/docs/en/build-with-claude/context-windows">모델별 context window</a></p>
</section>

<section class="slide">
<h3>대화가 길어지면 매번 보내는 글도 늘어요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="요청마다 보내는 글을 같은 기준선에서 비교한 그림. 첫 번째 요청은 질문 1만, 두 번째 요청은 질문 1, 답 1, 질문 2를, 세 번째 요청은 질문 1, 답 1, 질문 2, 답 2, 질문 3을 보낸다. 회색은 다시 보낸 글이고 노란색은 새 질문이다">
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<text class="chip" x="58" y="46">1번째 요청</text><text class="chip" x="58" y="96">2번째 요청</text><text class="chip" x="58" y="146">3번째 요청</text>
<rect class="kafka" x="112" y="30" width="50" height="32" rx="5"/><text class="chip" x="137" y="46">질문1</text>
<rect class="box" x="112" y="80" width="50" height="32" rx="5"/><text class="chip" x="137" y="96">질문1</text>
<rect class="box" x="166" y="80" width="50" height="32" rx="5"/><text class="chip" x="191" y="96">답1</text>
<rect class="kafka" x="220" y="80" width="50" height="32" rx="5"/><text class="chip" x="245" y="96">질문2</text>
<rect class="box" x="112" y="130" width="50" height="32" rx="5"/><text class="chip" x="137" y="146">질문1</text>
<rect class="box" x="166" y="130" width="50" height="32" rx="5"/><text class="chip" x="191" y="146">답1</text>
<rect class="box" x="220" y="130" width="50" height="32" rx="5"/><text class="chip" x="245" y="146">질문2</text>
<rect class="box" x="274" y="130" width="50" height="32" rx="5"/><text class="chip" x="299" y="146">답2</text>
<rect class="kafka" x="328" y="130" width="50" height="32" rx="5"/><text class="chip" x="353" y="146">질문3</text>
<text class="small" x="200" y="192">노란 칸만 이번에 새로 쓴 질문이에요</text>
</svg>
<ol class="steps">
<li>지난 질문과 답이 다음 요청에 또 실려요</li>
<li>보내는 토큰이 늘면 요금도 늘어요</li>
</ol>
<p class="more">일을 되풀이하는 에이전트는 <a href="{{ '/2026/12/05/agent-loop/' | relative_url }}">5편 agent loop</a>에서 봐요 · 참고: <a href="https://platform.claude.com/docs/en/build-with-claude/context-windows">Anthropic: Context windows</a></p>
</section>

<section class="slide">
<h3>책상이 넘치면 거절되거나 답이 끊겨요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="한도가 열 칸인 책상 두 경우를 비교한 그림. 위에서는 보낸 글만 열두 칸이라 요청이 거절된다. 아래에서는 보낸 글 여덟 칸 뒤에 답을 쓰다가 열 칸이 차서 답이 중간에 끊긴다. 칸 수는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="140" rx="12"/>
<text class="label center" x="200" y="26">보낸 글부터 넘쳐요</text>
<rect class="box" x="26" y="50" width="26" height="36" rx="3"/><rect class="box" x="54" y="50" width="26" height="36" rx="3"/><rect class="box" x="82" y="50" width="26" height="36" rx="3"/><rect class="box" x="110" y="50" width="26" height="36" rx="3"/><rect class="box" x="138" y="50" width="26" height="36" rx="3"/><rect class="box" x="166" y="50" width="26" height="36" rx="3"/><rect class="box" x="194" y="50" width="26" height="36" rx="3"/><rect class="box" x="222" y="50" width="26" height="36" rx="3"/><rect class="box" x="250" y="50" width="26" height="36" rx="3"/><rect class="box" x="278" y="50" width="26" height="36" rx="3"/>
<rect class="bad" x="310" y="50" width="26" height="36" rx="3"/><rect class="bad" x="338" y="50" width="26" height="36" rx="3"/>
<path class="line dash" d="M307,42 L307,98"/><text class="small" x="150" y="104">보낸 글 12칸</text><text class="small" x="307" y="110">한도 10칸</text>
<text class="alert" x="200" y="132">요청이 거절돼요</text>
<rect class="line" x="6" y="154" width="388" height="140" rx="12"/>
<text class="label center" x="200" y="174">답을 쓰다가 가득 차요</text>
<rect class="box" x="26" y="198" width="26" height="36" rx="3"/><rect class="box" x="54" y="198" width="26" height="36" rx="3"/><rect class="box" x="82" y="198" width="26" height="36" rx="3"/><rect class="box" x="110" y="198" width="26" height="36" rx="3"/><rect class="box" x="138" y="198" width="26" height="36" rx="3"/><rect class="box" x="166" y="198" width="26" height="36" rx="3"/><rect class="box" x="194" y="198" width="26" height="36" rx="3"/><rect class="box" x="222" y="198" width="26" height="36" rx="3"/>
<rect class="new" x="250" y="198" width="26" height="36" rx="3"/><rect class="new" x="278" y="198" width="26" height="36" rx="3"/>
<path class="line dash" d="M307,190 L307,246"/><text class="small" x="136" y="258">보낸 글 8칸</text><text class="small" x="264" y="190">답</text><text class="small" x="307" y="258">한도 10칸</text>
<text class="alert" x="323" y="217">✕</text>
<text class="alert" x="200" y="280">답이 중간에 멈춰요</text>
</svg>
<ol class="steps">
<li>보낸 글만으로 넘치면 API가 오류를 내요</li>
<li>답을 쓰다 차면 답이 거기서 멈춰요</li>
<li>Claude 4.5 이후 API 기준이에요 (칸은 예시)</li>
</ol>
<p class="more">따로 정한 답 길이 한도는 <a href="{{ '/2026/12/05/how-llm-writes/' | relative_url }}">2편</a>에서 봐요 · 참고: <a href="https://platform.claude.com/docs/en/build-with-claude/context-windows">Anthropic: Context window overflow</a></p>
</section>

<section class="slide">
<h3>책상이 차면 옛 대화를 빼는 앱도 있어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="왼쪽 책상에는 1 이름은 민지, 2 여행 날짜, 3 예산, 4 맛집 말이 올라 있다. 오른쪽은 새 질문 5가 오자 가장 오래된 1 이름 말을 빼고 2, 3, 4, 5만 남긴 책상이다">
<rect class="line" x="6" y="6" width="190" height="258" rx="12"/>
<text class="label center" x="101" y="28">책상이 꽉 찼어요</text>
<rect class="bad" x="18" y="46" width="166" height="34" rx="7"/><text class="chip" x="101" y="63">① 이름은 민지</text>
<rect class="box" x="18" y="88" width="166" height="34" rx="7"/><text class="chip" x="101" y="105">② 여행 날짜</text>
<rect class="box" x="18" y="130" width="166" height="34" rx="7"/><text class="chip" x="101" y="147">③ 예산</text>
<rect class="box" x="18" y="172" width="166" height="34" rx="7"/><text class="chip" x="101" y="189">④ 맛집</text>
<rect class="line" x="204" y="6" width="190" height="258" rx="12"/>
<text class="label center" x="299" y="28">새 질문이 왔어요</text>
<rect class="box" x="216" y="46" width="166" height="34" rx="7"/><text class="chip" x="299" y="63">② 여행 날짜</text>
<rect class="box" x="216" y="88" width="166" height="34" rx="7"/><text class="chip" x="299" y="105">③ 예산</text>
<rect class="box" x="216" y="130" width="166" height="34" rx="7"/><text class="chip" x="299" y="147">④ 맛집</text>
<rect class="kafka" x="216" y="172" width="166" height="34" rx="7"/><text class="chip" x="299" y="189">⑤ 새 질문</text>
<rect class="line dash" x="216" y="220" width="166" height="32" rx="7"/><text class="alert" x="299" y="236">책상 밖: ① 이름</text>
</svg>
<ol class="steps">
<li>어떤 채팅 앱은 처음 말부터 빼요</li>
<li>빠진 말은 조수가 읽지 못해요</li>
</ol>
<p class="more">요약해 줄이는 방법은 8편에서 다뤄요 · 참고: <a href="https://platform.claude.com/docs/en/build-with-claude/context-windows">Anthropic: claude.ai의 first in, first out 각주</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 책상에는 필요한 글을 올려요</h2>

<section class="slide">
<h3>글이 쌓이면 조수가 조건을 놓칠 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="왼쪽 책상에는 지난 대화, 예산 30만 원이라는 조건, 새 질문 세 장만 있어 조건이 잘 보이고, 오른쪽 책상에는 긴 기록이 가득 쌓여 같은 조건이 그 사이에 묻혀 있는 비교 그림">
<rect class="line" x="6" y="6" width="190" height="258" rx="12"/>
<text class="label center" x="101" y="28">글이 적은 책상</text>
<rect class="box" x="18" y="50" width="166" height="26" rx="6"/><text class="chip" x="101" y="63">지난 대화</text>
<rect class="kafka" x="18" y="82" width="166" height="26" rx="6"/><text class="chip" x="101" y="95">예산 30만 원</text>
<rect class="box" x="18" y="114" width="166" height="26" rx="6"/><text class="chip" x="101" y="127">새 질문</text>
<text class="small" x="101" y="240">조건이 잘 보여요</text>
<rect class="line" x="204" y="6" width="190" height="258" rx="12"/>
<text class="label center" x="299" y="28">글이 쌓인 책상</text>
<rect class="box" x="216" y="46" width="166" height="20" rx="4"/><text class="small" x="299" y="56">긴 기록</text><rect class="box" x="216" y="70" width="166" height="20" rx="4"/><text class="small" x="299" y="80">긴 기록</text><rect class="box" x="216" y="94" width="166" height="20" rx="4"/><text class="small" x="299" y="104">긴 기록</text>
<rect class="kafka" x="216" y="118" width="166" height="20" rx="4"/><text class="chip" x="299" y="128">예산 30만 원</text>
<rect class="box" x="216" y="142" width="166" height="20" rx="4"/><text class="small" x="299" y="152">긴 기록</text><rect class="box" x="216" y="166" width="166" height="20" rx="4"/><text class="small" x="299" y="176">긴 기록</text><rect class="box" x="216" y="190" width="166" height="20" rx="4"/><text class="small" x="299" y="200">새 질문</text>
<text class="alert" x="299" y="240">묻히기 쉬워요</text>
</svg>
<ol class="steps">
<li>책상이 안 넘쳐도 글이 많으면 문제예요</li>
<li>토큰이 늘면 조수의 정확도가 떨어질 수 있어요</li>
<li>이런 현상을 context rot이라고 불러요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/build-with-claude/context-windows">Anthropic: Context windows</a> · <a href="https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents">Effective context engineering</a></p>
</section>

<section class="slide">
<h3>책상을 차릴 때는 세 가지를 챙겨요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="세 가지 습관 그림. 첫째, 1000줄 기록 파일에서 오류가 적힌 10줄만 골라 책상에 올린다. 줄 수는 설명용 예시다. 둘째, 옛 조건을 새 질문에 30만 원 안이라고 다시 적는다. 셋째, 새 대화의 빈 책상에는 내가 필요한 내용만 알려 준다">
<defs><marker id="cw11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="102" rx="12"/>
<text class="label center" x="200" y="26">① 필요한 부분만</text>
<circle class="box" cx="56" cy="62" r="22"/><use class="ic" href="#i-file-text" x="41" y="47" width="30" height="30"/><text class="chip" x="56" y="96">기록 1000줄</text>
<path class="line" d="M84,62 L204,62" marker-end="url(#cw11)"/><text class="chip" x="144" y="48">골라 올려요</text>
<rect class="kafka" x="210" y="46" width="170" height="32" rx="7"/><text class="chip" x="295" y="62">오류 적힌 10줄</text>
<rect class="line" x="6" y="114" width="388" height="102" rx="12"/>
<text class="label center" x="200" y="134">② 중요한 조건은 다시</text>
<rect class="box" x="20" y="162" width="104" height="32" rx="7"/><text class="chip" x="72" y="178">옛 조건</text>
<path class="line" d="M128,178 L204,178" marker-end="url(#cw11)"/><text class="chip" x="166" y="160">다시 적어요</text>
<rect class="kafka" x="210" y="162" width="170" height="32" rx="7"/><text class="chip" x="295" y="178">새 질문: 30만 원 안</text>
<rect class="line" x="6" y="222" width="388" height="102" rx="12"/>
<text class="label center" x="200" y="242">③ 새 대화에는 다시 알려요</text>
<circle class="box" cx="52" cy="286" r="26"/><use class="ic" href="#i-user-round" x="34" y="268" width="36" height="36"/>
<path class="line" d="M84,286 L204,286" marker-end="url(#cw11)"/><text class="chip" x="144" y="270">내가 알려요</text>
<rect class="new" x="210" y="270" width="170" height="32" rx="7"/><text class="chip" x="295" y="286">필요한 내용만</text>
</svg>
<ol class="steps">
<li>긴 파일은 필요한 줄만 골라요 (예시)</li>
<li>꼭 지킬 조건은 새 질문에 다시 적어요</li>
<li>새 대화를 열면 필요한 내용은 다시 알려요</li>
</ol>
<p class="more">대화를 넘어 기억하는 기능(memory)은 8편에서 다뤄요 · 참고: <a href="https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents">Anthropic: Effective context engineering</a></p>
</section>
</div>

</div>
