---
layout: post
title: "tool calling은 왜 필요할까? 조수의 부탁으로 이해하는 도구 호출"
description: "그림으로 보는 tool calling(function calling): 글만 만드는 LLM이 어떻게 파일을 읽고 API를 부르는지, 도구 설명서와 부탁과 결과가 어떻게 오가는지, client tool과 server tool의 차이, 언제 쓰고 무엇을 조심하는지를 동화책처럼 설명합니다."
date: 2026-12-05 11:20:00 +0900
series: ai-agent
episode: 4
summary: "tool calling은 조수(LLM)가 정해진 칸에 부탁을 쓰는 방식이에요. 파일을 열고 API를 부르는 실행은 심부름꾼 프로그램이 하고 결과를 조수의 책상에 올려 줘요."
youtube: GXHyvWsdH9c
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-check=circle-check, i-x=circle-x. -->
<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-terminal" viewBox="0 0 24 24"><path d="M12 19h8"/><path d="m4 17 6-6-6-6"/></symbol>
<symbol id="i-file-text" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><path d="M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 6h.01M6 18h.01"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></symbol>
<symbol id="i-shield-alert" viewBox="0 0 24 24"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M12 8v4"/><path d="M12 16h.01"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM9 12l2 2 4-4"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM15 9l-6 6M9 9l6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 조수는 글만 써요</h2>

<section class="slide">
<h3>조수는 글만 써서 파일을 못 열어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="조수(LLM)가 login.js 파일을 열려고 해도 닿지 못하고 날씨 서버를 부르려고 해도 닿지 못한다. 두 연결선은 중간의 X에서 끊긴다">
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<path class="line" d="M114,116 L204,80"/>
<circle class="bad" cx="214" cy="76" r="14"/><use class="ic" href="#i-x" x="204" y="66" width="20" height="20"/>
<path class="line" d="M114,152 L204,188"/>
<circle class="bad" cx="214" cy="192" r="14"/><use class="ic" href="#i-x" x="204" y="182" width="20" height="20"/>
<text class="chip" x="152" y="76">파일 열기</text><text class="chip" x="152" y="196">서버 부르기</text>
<circle class="kafka" cx="76" cy="134" r="40"/><use class="ic" href="#i-bot" x="52" y="110" width="48" height="48"/>
<text class="big" x="76" y="196">조수</text><text class="small" x="76" y="216">LLM</text>
<circle class="box" cx="318" cy="60" r="28"/><use class="ic" href="#i-file-text" x="300" y="42" width="36" height="36"/>
<text class="chip" x="318" y="104">login.js</text>
<circle class="box" cx="318" cy="204" r="28"/><use class="ic" href="#i-server" x="300" y="186" width="36" height="36"/>
<text class="chip" x="318" y="248">날씨 서버</text>
</svg>
<ol class="steps">
<li>조수(LLM)는 글을 받아 글을 만들어요</li>
<li>파일을 여는 일은 프로그램이 해야 해요</li>
</ol>
<p class="more">글을 만드는 방법은 <a href="{{ '/2026/12/05/how-llm-writes/' | relative_url }}">2편 LLM</a>에서 봐요 · AI 에이전트가 무엇인지는 <a href="{{ '/2026/12/04/why-ai-agent/' | relative_url }}">1편</a>에서 봐요</p>
</section>

<section class="slide">
<h3>아무렇게나 쓴 부탁은 실행하기 어려워요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="위 카드에서는 조수가 login.js 쪽을 한번 봐 주세요라고 자유롭게 쓴 부탁을 심부름꾼에게 전하지만 심부름꾼 프로그램은 어떤 일을 할지 고를 수 없다. 아래 카드에서는 조수가 도구는 read_file, 파일(path)은 login.js라고 칸에 맞춰 쓴 부탁을 전해 심부름꾼이 그대로 실행한다">
<defs><marker id="tc2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="140" rx="12"/>
<text class="label center" x="200" y="26">자유롭게 쓴 부탁</text>
<circle class="kafka" cx="42" cy="82" r="24"/><use class="ic" href="#i-bot" x="26" y="66" width="32" height="32"/>
<rect class="box" x="108" y="52" width="180" height="60" rx="8"/><text class="chip" x="198" y="72">login.js 쪽을</text><text class="chip" x="198" y="94">한번 봐 주세요</text>
<path class="line" d="M68,82 L104,82" marker-end="url(#tc2)"/><text class="small" x="86" y="70">부탁</text>
<path class="line" d="M290,82 L326,82" marker-end="url(#tc2)"/><text class="small" x="308" y="70">전달</text>
<circle class="bad" cx="354" cy="82" r="24"/><use class="ic" href="#i-terminal" x="338" y="66" width="32" height="32"/>
<text class="small" x="42" y="124">조수</text><text class="small" x="354" y="124">심부름꾼</text>
<text class="alert" x="198" y="134">할 일을 못 골라요</text>
<rect class="line" x="6" y="154" width="388" height="140" rx="12"/>
<text class="label center" x="200" y="174">칸에 맞춰 쓴 부탁</text>
<circle class="kafka" cx="42" cy="230" r="24"/><use class="ic" href="#i-bot" x="26" y="214" width="32" height="32"/>
<rect class="new" x="108" y="200" width="180" height="60" rx="8"/><text class="chip" x="198" y="220">도구: read_file</text><text class="chip" x="198" y="242">파일(path): login.js</text>
<path class="line" d="M68,230 L104,230" marker-end="url(#tc2)"/><text class="small" x="86" y="218">부탁</text>
<path class="line" d="M290,230 L326,230" marker-end="url(#tc2)"/><text class="small" x="308" y="218">전달</text>
<circle class="new" cx="354" cy="230" r="24"/><use class="ic" href="#i-terminal" x="338" y="214" width="32" height="32"/>
<text class="small" x="42" y="272">조수</text><text class="small" x="354" y="272">심부름꾼</text>
<text class="small" x="198" y="282">그대로 실행해요</text>
</svg>
<ol class="steps">
<li>심부름꾼(에이전트 프로그램)은 뜻을 짐작 못 해요</li>
<li>그래서 조수가 도구 이름과 값을 칸에 써요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">부탁: 정해진 칸에 써요</h2>

<section class="slide">
<h3>tool calling은 칸에 맞춰 부탁해요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="조수가 도구 이름 read_file과 파일(path) login.js를 담은 부탁을 만들어 심부름꾼 프로그램에게 보내고 심부름꾼이 내 컴퓨터의 login.js를 연다">
<defs><marker id="tc3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<rect class="new" x="96" y="20" width="208" height="76" rx="10"/>
<text class="label center" x="200" y="40">부탁 (tool call)</text>
<text class="chip" x="200" y="62">도구 이름: read_file</text><text class="chip" x="200" y="82">파일(path): login.js</text>
<path class="line" d="M94,160 L162,160" marker-end="url(#tc3)"/><text class="chip" x="128" y="146">부탁</text>
<path class="line" d="M238,160 L306,160" marker-end="url(#tc3)"/><text class="chip" x="272" y="146">열기</text>
<circle class="kafka" cx="60" cy="160" r="32"/><use class="ic" href="#i-bot" x="40" y="140" width="40" height="40"/>
<circle class="new" cx="200" cy="160" r="36"/><use class="ic" href="#i-terminal" x="178" y="138" width="44" height="44"/>
<circle class="box" cx="340" cy="160" r="32"/><use class="ic" href="#i-file-text" x="320" y="140" width="40" height="40"/>
<text class="big" x="60" y="218">조수</text><text class="big" x="200" y="218">심부름꾼</text><text class="big" x="340" y="218">login.js</text>
<text class="small" x="200" y="246">tool calling = function calling</text>
<circle class="packet" r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M94,160 L162,160 M238,160 L306,160"/></circle>
</svg>
<ol class="steps">
<li>도구는 개발자가 심부름꾼에 넣어 둔 기능이에요</li>
<li>조수가 이름과 값을 쓰면 심부름꾼이 실행해요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works">Anthropic: How tool use works</a> · <a href="https://developers.openai.com/api/docs/guides/function-calling">OpenAI: Function calling</a></p>
</section>

<section class="slide">
<h3>쓸 수 있는 도구는 설명서로 알려 줘요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="심부름꾼이 도구 설명서를 조수의 책상에 올리고 조수가 그 설명서를 읽는다. 설명서에는 이름 read_file, 설명 파일 내용을 읽어요, 값의 형식 path는 글자라는 세 칸이 있다">
<defs><marker id="tc4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<rect class="line dash" x="16" y="16" width="368" height="178" rx="12"/>
<text class="label center" x="200" y="38">조수의 책상: 도구 설명서</text>
<rect class="box" x="34" y="54" width="332" height="36" rx="8"/><text class="chip" x="200" y="72">이름(name): read_file</text>
<rect class="box" x="34" y="100" width="332" height="36" rx="8"/><text class="chip" x="200" y="118">설명(description): 파일 내용을 읽어요</text>
<rect class="box" x="34" y="146" width="332" height="36" rx="8"/><text class="chip" x="200" y="164">값의 형식(input_schema): path는 글자</text>
<path class="line" d="M80,196 L80,232" marker-end="url(#tc4)"/><text class="chip" x="92" y="214" style="text-anchor:start">읽어요</text>
<path class="line" d="M252,234 L252,198" marker-end="url(#tc4)"/><text class="chip" x="264" y="216" style="text-anchor:start">설명서를 올려요</text>
<circle class="kafka" cx="80" cy="258" r="22"/><use class="ic" href="#i-bot" x="66" y="244" width="28" height="28"/>
<text class="chip" x="112" y="258" style="text-anchor:start">조수</text>
<circle class="new" cx="252" cy="258" r="22"/><use class="ic" href="#i-terminal" x="238" y="244" width="28" height="28"/>
<text class="chip" x="284" y="258" style="text-anchor:start">심부름꾼</text>
</svg>
<ol class="steps">
<li>심부름꾼은 조수를 부를 때 설명서를 보내요</li>
<li>조수는 설명을 읽고 쓸 도구를 골라요</li>
</ol>
<p class="more">설명서(도구 정의)가 올라가는 책상은 <a href="{{ '/2026/12/05/context-window/' | relative_url }}">3편 context window</a>에서 봐요 · 참고: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools">Anthropic: Define tools</a></p>
</section>

<section class="slide">
<h3>도구를 쓸지도 보통 조수가 골라요</h3>
<svg class="dg" viewBox="0 0 400 504" role="img" aria-label="두 카드 모두 내가 심부름꾼에게 말하고 심부름꾼이 내 말과 도구 설명서를 조수에게 보낸다. 위 카드에서는 내가 안녕이라고 하면 조수가 안녕하세요라는 글을 돌려주고 심부름꾼이 나에게 보여 준다. 아래 카드에서는 내가 login.js를 봐 달라고 하면 조수가 read_file 부탁을 돌려주고 심부름꾼이 대신 실행한다">
<defs><marker id="tc5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="242" rx="12"/>
<text class="label center" x="200" y="26">글로만 답할 때</text>
<path class="line dash" d="M60,104 L60,240"/>
<path class="line dash" d="M200,104 L200,240"/>
<path class="line dash" d="M340,104 L340,240"/>
<circle class="box" cx="60" cy="60" r="20"/><use class="ic" href="#i-user-round" x="46" y="46" width="28" height="28"/><text class="chip" x="60" y="92">나</text>
<circle class="new" cx="200" cy="60" r="20"/><use class="ic" href="#i-terminal" x="186" y="46" width="28" height="28"/><text class="chip" x="200" y="92">심부름꾼</text>
<circle class="kafka" cx="340" cy="60" r="20"/><use class="ic" href="#i-bot" x="326" y="46" width="28" height="28"/><text class="chip" x="340" y="92">조수</text>
<path class="line" d="M64,130 L194,130" marker-end="url(#tc5)"/><text class="chip" x="129" y="118">① 안녕</text>
<path class="line" d="M204,164 L334,164" marker-end="url(#tc5)"/><text class="chip" x="269" y="152">② 안녕+설명서</text>
<path class="line" d="M336,198 L206,198" marker-end="url(#tc5)"/><text class="chip" x="271" y="186">③ 글로 답해요</text>
<path class="line" d="M196,232 L66,232" marker-end="url(#tc5)"/><text class="chip" x="131" y="220">④ 답을 보여 줘요</text>
<rect class="line" x="6" y="256" width="388" height="242" rx="12"/>
<text class="label center" x="200" y="276">도구를 부탁할 때</text>
<path class="line dash" d="M60,354 L60,490"/>
<path class="line dash" d="M200,354 L200,490"/>
<path class="line dash" d="M340,354 L340,490"/>
<circle class="box" cx="60" cy="310" r="20"/><use class="ic" href="#i-user-round" x="46" y="296" width="28" height="28"/><text class="chip" x="60" y="342">나</text>
<circle class="new" cx="200" cy="310" r="20"/><use class="ic" href="#i-terminal" x="186" y="296" width="28" height="28"/><text class="chip" x="200" y="342">심부름꾼</text>
<circle class="kafka" cx="340" cy="310" r="20"/><use class="ic" href="#i-bot" x="326" y="296" width="28" height="28"/><text class="chip" x="340" y="342">조수</text>
<path class="line" d="M64,380 L194,380" marker-end="url(#tc5)"/><text class="chip" x="129" y="368">① login.js 봐 줘</text>
<path class="line" d="M204,414 L334,414" marker-end="url(#tc5)"/><text class="chip" x="269" y="402">② 질문+설명서</text>
<path class="line" d="M336,448 L206,448" marker-end="url(#tc5)"/><text class="chip" x="271" y="436">③ 부탁: read_file</text>
<rect class="new" x="130" y="469" width="140" height="26" rx="5"/><text class="chip" x="200" y="482">④ 대신 실행해요</text>
</svg>
<ol class="steps">
<li>조수는 필요 없으면 글로만 답해요</li>
<li>필요하면 도구 부탁을 만들어요</li>
<li>개발자는 도구 사용을 막을 수도 있어요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools">Anthropic: Define tools</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">왕복: 부탁이 가고 결과가 와요</h2>

<section class="slide">
<h3>조수는 부탁을 쓰고 답을 멈춰요</h3>
<svg class="dg" viewBox="0 0 400 372" role="img" aria-label="1 심부름꾼이 내 질문과 도구 설명서를 조수에게 보내고 2 조수가 login.js를 읽어 달라는 부탁을 써서 보낸 뒤 답을 멈추고 3 심부름꾼이 login.js를 열고 4 파일 내용이 심부름꾼에게 오고 5 심부름꾼이 그 결과를 조수에게 다시 보내고 6 조수가 결과를 읽고 답을 쓰는 순서 그림">
<defs><marker id="tc6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="360" rx="12"/>
<path class="line dash" d="M60,92 L60,354"/>
<path class="line dash" d="M200,92 L200,354"/>
<path class="line dash" d="M340,92 L340,354"/>
<circle class="kafka" cx="60" cy="40" r="24"/><use class="ic" href="#i-bot" x="44" y="24" width="32" height="32"/>
<circle class="new" cx="200" cy="40" r="24"/><use class="ic" href="#i-terminal" x="184" y="24" width="32" height="32"/>
<circle class="box" cx="340" cy="40" r="24"/><use class="ic" href="#i-file-text" x="324" y="24" width="32" height="32"/>
<text class="big" x="60" y="80">조수</text><text class="big" x="200" y="80">심부름꾼</text><text class="big" x="340" y="80">login.js</text>
<path class="line" d="M196,130 L66,130" marker-end="url(#tc6)"/><text class="small" x="130" y="102">내 질문+설명서</text><text class="chip" x="130" y="118">① 보내요</text>
<path class="line" d="M64,166 L194,166" marker-end="url(#tc6)"/><text class="chip" x="130" y="154">② 파일 읽어 달래요</text>
<path class="line" d="M204,210 L334,210" marker-end="url(#tc6)"/><text class="chip" x="270" y="198">③ 파일을 열어요</text>
<path class="line" d="M336,254 L206,254" marker-end="url(#tc6)"/><text class="chip" x="270" y="242">④ 내용이 와요</text>
<path class="line" d="M196,298 L66,298" marker-end="url(#tc6)"/><text class="chip" x="130" y="286">⑤ 결과를 보내요</text>
<path class="line" d="M64,342 L194,342" marker-end="url(#tc6)"/><text class="chip" x="130" y="330">⑥ 마지막 답을 써요</text>
<rect class="box" x="14" y="219" width="92" height="26" rx="5"/><text class="chip" x="60" y="232">멈춰 있어요</text>
<circle class="packet" r="5"><animateMotion dur="6s" repeatCount="indefinite" path="M196,130 L66,130 M64,166 L194,166 M204,210 L334,210 M336,254 L206,254 M196,298 L66,298 M64,342 L194,342"/></circle>
</svg>
<ol class="steps">
<li>Claude API에서 이 부탁은 tool_use예요</li>
<li>심부름꾼이 앞 대화와 결과를 조수에게 보내요</li>
<li>결과는 tool_result라는 칸에 담아요</li>
</ol>
<p class="more">여러 바퀴를 잇는 법은 <a href="{{ '/2026/12/05/agent-loop/' | relative_url }}">5편 agent loop</a> · 참고: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls">Anthropic: Handle tool calls (Claude API)</a> · 앞 대화를 다시 보내는 이유는 <a href="{{ '/2026/12/05/context-window/' | relative_url }}">3편</a></p>
</section>

<section class="slide">
<h3>API도 심부름꾼이 대신 불러요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="1 조수가 get_weather 도구에 도시 서울을 넣은 부탁을 심부름꾼에게 보내고 2 심부름꾼이 API 키를 붙여 날씨 서버를 부르고 3 날씨 서버가 맑음 12도를 돌려주고 4 심부름꾼이 그 결과를 조수에게 전하는 순서 그림. 날씨 값은 설명용 예시다">
<defs><marker id="tc8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="318" rx="12"/>
<path class="line dash" d="M60,92 L60,312"/>
<path class="line dash" d="M200,92 L200,312"/>
<path class="line dash" d="M340,92 L340,312"/>
<circle class="kafka" cx="60" cy="40" r="24"/><use class="ic" href="#i-bot" x="44" y="24" width="32" height="32"/>
<circle class="new" cx="200" cy="40" r="24"/><use class="ic" href="#i-terminal" x="184" y="24" width="32" height="32"/>
<circle class="box" cx="340" cy="40" r="24"/><use class="ic" href="#i-server" x="324" y="24" width="32" height="32"/>
<text class="big" x="60" y="80">조수</text><text class="big" x="200" y="80">심부름꾼</text><text class="big" x="340" y="80">날씨 서버</text>
<path class="line" d="M64,130 L194,130" marker-end="url(#tc8)"/><text class="small" x="130" y="102">get_weather</text><text class="chip" x="130" y="118">① 서울 날씨 줘요</text>
<path class="line" d="M204,184 L334,184" marker-end="url(#tc8)"/><text class="chip" x="270" y="172">② 키 붙여 불러요</text>
<path class="line" d="M336,238 L206,238" marker-end="url(#tc8)"/><text class="chip" x="270" y="226">③ 맑음 12도 결과</text>
<path class="line" d="M196,292 L66,292" marker-end="url(#tc8)"/><text class="chip" x="130" y="280">④ 결과를 전해요</text>
<rect class="new" x="158" y="140" width="84" height="24" rx="5"/><text class="chip" x="200" y="152">API 키 보관</text>
<circle class="packet" r="5"><animateMotion dur="4s" repeatCount="indefinite" path="M64,130 L194,130 M204,184 L334,184 M336,238 L206,238 M196,292 L66,292"/></circle>
</svg>
<ol class="steps">
<li>날씨 서버의 부르는 창구(API)도 도구가 돼요</li>
<li>서버가 확인하는 열쇠(API 키)는 심부름꾼이 넣어요</li>
<li>도구 이름과 날씨 값은 설명용이에요 (예시)</li>
</ol>
</section>

<section class="slide">
<h3>어떤 도구는 AI 회사 컴퓨터에서 실행돼요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="위 client tool 카드에서는 AI 회사 컴퓨터의 조수가 부탁을 보내면 내 컴퓨터의 심부름꾼이 내 파일에 실행하고 결과를 돌려준다. 아래 server tool 카드에서는 내 심부름꾼이 조수에게 질문을 보내고 AI 회사 컴퓨터 안에서 조수의 부탁이 웹 검색으로 실행되어 결과가 조수에게 가며 심부름꾼은 답만 받는다">
<defs><marker id="tc9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="156" rx="12"/>
<text class="label center" x="200" y="26">심부름꾼이 실행 (client tool)</text>
<rect class="line dash" x="18" y="38" width="104" height="114" rx="10"/><text class="small" x="70" y="140">AI 회사 컴퓨터</text>
<rect class="line dash" x="166" y="38" width="216" height="114" rx="10"/><text class="small" x="274" y="140">내 컴퓨터</text>
<path class="line" d="M96,66 L194,66" marker-end="url(#tc9)"/><text class="chip" x="144" y="54">부탁</text>
<path class="line" d="M196,90 L98,90" marker-end="url(#tc9)"/><text class="chip" x="144" y="104">결과</text>
<path class="line" d="M246,78 L314,78" marker-end="url(#tc9)"/><text class="chip" x="280" y="66">실행</text>
<circle class="kafka" cx="70" cy="78" r="24"/><use class="ic" href="#i-bot" x="54" y="62" width="32" height="32"/>
<circle class="new" cx="220" cy="78" r="24"/><use class="ic" href="#i-terminal" x="204" y="62" width="32" height="32"/>
<circle class="box" cx="342" cy="78" r="24"/><use class="ic" href="#i-file-text" x="326" y="62" width="32" height="32"/>
<text class="chip" x="70" y="118">조수</text><text class="chip" x="220" y="118">심부름꾼</text><text class="chip" x="342" y="118">내 파일</text>
<rect class="line" x="6" y="168" width="388" height="156" rx="12"/>
<text class="label center" x="200" y="188">AI 회사가 실행 (server tool)</text>
<rect class="line dash" x="18" y="200" width="224" height="114" rx="10"/><text class="small" x="122" y="302">AI 회사 컴퓨터</text>
<rect class="line dash" x="284" y="200" width="98" height="114" rx="10"/><text class="small" x="333" y="302">내 컴퓨터</text>
<path class="line" d="M158,228 L88,228" marker-end="url(#tc9)"/><text class="chip" x="122" y="216">부탁</text>
<path class="line" d="M86,252 L156,252" marker-end="url(#tc9)"/><text class="chip" x="122" y="266">결과</text>
<path class="line" d="M304,228 L212,228" marker-end="url(#tc9)"/><text class="chip" x="263" y="216">질문</text>
<path class="line" d="M210,252 L302,252" marker-end="url(#tc9)"/><text class="chip" x="263" y="266">답</text>
<circle class="box" cx="60" cy="240" r="24"/><use class="ic" href="#i-search" x="44" y="224" width="32" height="32"/>
<circle class="kafka" cx="184" cy="240" r="24"/><use class="ic" href="#i-bot" x="168" y="224" width="32" height="32"/>
<circle class="new" cx="330" cy="240" r="24"/><use class="ic" href="#i-terminal" x="314" y="224" width="32" height="32"/>
<text class="chip" x="60" y="280">웹 검색</text><text class="chip" x="184" y="280">조수</text><text class="chip" x="330" y="280">심부름꾼</text>
</svg>
<ol class="steps">
<li>내가 만든 도구는 내 심부름꾼이 실행해요</li>
<li>웹 검색 같은 일부는 AI 회사가 실행해요</li>
<li>그때 심부름꾼은 도구를 실행하지 않아요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works">Anthropic: client tool과 server tool</a> · 도구를 붙이는 공통 규칙은 <a href="{{ '/2026/12/05/mcp/' | relative_url }}">6편 MCP</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="왼쪽 이럴 때 써요 카드에는 지금 날씨가 필요해요, 내 파일을 읽어요, 메일을 대신 보내요가 있고 오른쪽 이럴 땐 안 써요 카드에는 붙여 준 글을 요약해요, 붙여 준 글을 번역해요, 흔한 상식을 물어요가 있는 그림">
<rect class="line" x="6" y="6" width="190" height="238" rx="12"/>
<circle class="kafka" cx="101" cy="40" r="20"/><use class="ic" href="#i-check" x="89" y="28" width="24" height="24"/>
<text class="label center" x="101" y="80">이럴 때 써요</text>
<rect class="box" x="14" y="102" width="174" height="34" rx="8"/><text class="chip" x="101" y="119">지금 날씨가 필요해요</text>
<rect class="box" x="14" y="146" width="174" height="34" rx="8"/><text class="chip" x="101" y="163">내 파일을 읽어요</text>
<rect class="box" x="14" y="190" width="174" height="34" rx="8"/><text class="chip" x="101" y="207">메일을 대신 보내요</text>
<rect class="line" x="204" y="6" width="190" height="238" rx="12"/>
<circle class="bad" cx="299" cy="40" r="20"/><use class="ic" href="#i-x" x="287" y="28" width="24" height="24"/>
<text class="label center" x="299" y="80">이럴 땐 안 써요</text>
<rect class="box" x="212" y="102" width="174" height="34" rx="8"/><text class="chip" x="299" y="119">붙여 준 글을 요약해요</text>
<rect class="box" x="212" y="146" width="174" height="34" rx="8"/><text class="chip" x="299" y="163">붙여 준 글을 번역해요</text>
<rect class="box" x="212" y="190" width="174" height="34" rx="8"/><text class="chip" x="299" y="207">흔한 상식을 물어요</text>
</svg>
<ol class="steps">
<li>글만으로 못 하는 일에 도구를 써요</li>
<li>도구를 쓰면 한 번 더 오가서 느려져요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works">Anthropic: When to use tools</a></p>
</section>

<section class="slide">
<h3>심부름꾼은 실패도 결과로 돌려줘요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="1 조수가 없는 파일 logn.js를 읽어 달라고 부탁하고 2 심부름꾼이 열려 하지만 파일이 없고 3 심부름꾼이 파일이 없다는 실패 결과를 조수에게 보내고 4 조수가 login.js로 고쳐 다시 부탁하는 순서 그림. 조수가 반드시 고치는 것은 아니다">
<defs><marker id="tc11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="318" rx="12"/>
<path class="line dash" d="M60,92 L60,312"/>
<path class="line dash" d="M200,92 L200,312"/>
<path class="line dash" d="M340,92 L340,312"/>
<circle class="kafka" cx="60" cy="40" r="24"/><use class="ic" href="#i-bot" x="44" y="24" width="32" height="32"/>
<circle class="new" cx="200" cy="40" r="24"/><use class="ic" href="#i-terminal" x="184" y="24" width="32" height="32"/>
<circle class="box" cx="340" cy="40" r="24"/><use class="ic" href="#i-file-text" x="324" y="24" width="32" height="32"/>
<text class="big" x="60" y="80">조수</text><text class="big" x="200" y="80">심부름꾼</text><text class="big" x="340" y="80">파일들</text>
<path class="line" d="M64,130 L194,130" marker-end="url(#tc11)"/><text class="chip" x="130" y="118">① logn.js 읽어 줘</text><text class="alert" x="130" y="146">이름 오타</text>
<path class="line" d="M204,184 L334,184" marker-end="url(#tc11)"/><text class="chip" x="270" y="172">② 파일을 찾아요</text>
<circle class="bad blink" cx="364" cy="184" r="12"/><use class="ic" href="#i-x" x="355" y="175" width="18" height="18"/>
<text class="alert" x="270" y="206">그런 파일 없음</text>
<path class="line" d="M196,238 L66,238" marker-end="url(#tc11)"/><text class="chip" x="130" y="226">③ 실패를 알려요</text>
<path class="line" d="M64,292 L194,292" marker-end="url(#tc11)"/><text class="chip" x="130" y="280">④ 고쳐 다시 부탁</text><text class="small" x="130" y="308">login.js</text>
</svg>
<ol class="steps">
<li>심부름꾼이 실패 표시(is_error)를 붙여요</li>
<li>조수는 이유를 읽고 다시 부탁하기도 해요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls">Anthropic: Handle tool calls</a></p>
</section>

<section class="slide">
<h3>쓸 때는 세 가지를 조심해요</h3>
<svg class="dg" viewBox="0 0 400 188" role="img" aria-label="조심할 점 세 가지와 대책 그림. 틀린 값은 심부름꾼이 실행 전에 검사하고, 위험한 일은 사람이 승인하고, 설명이 흐린 도구는 개발자가 설명을 보강한다">
<rect class="line" x="6" y="6" width="388" height="176" rx="12"/>
<circle class="box" cx="70" cy="62" r="38"/><use class="ic" href="#i-x" x="46" y="38" width="48" height="48"/>
<text class="big" x="70" y="124">틀린 값</text><text class="small" x="70" y="148">대책</text><text class="chip" x="70" y="168">실행 전 검사</text>
<circle class="bad blink" cx="200" cy="62" r="38"/><use class="ic" href="#i-shield-alert" x="176" y="38" width="48" height="48"/>
<text class="big" x="200" y="124">위험한 일</text><text class="small" x="200" y="148">대책</text><text class="chip" x="200" y="168">사람 승인</text>
<circle class="box" cx="330" cy="62" r="38"/><use class="ic" href="#i-file-text" x="306" y="38" width="48" height="48"/>
<text class="big" x="330" y="124">흐린 설명</text><text class="small" x="330" y="148">대책</text><text class="chip" x="330" y="168">설명 보강</text>
</svg>
<ol class="steps">
<li>심부름꾼은 값이 형식에 맞는지 검사해요</li>
<li>삭제·결제는 실행 전에 사람이 확인해요</li>
<li>개발자는 언제 쓰는 도구인지 자세히 적어요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use">Anthropic: Strict tool use</a> · <a href="https://genai.owasp.org/llmrisk/llm062025-excessive-agency/">OWASP LLM06:2025 Excessive Agency</a></p>
</section>
</div>

</div>
