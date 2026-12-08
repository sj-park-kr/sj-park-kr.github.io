---
layout: post
title: "AI 에이전트란? 조수와 심부름꾼으로 이해하는 AI Agent"
description: "AI 에이전트란 챗봇과 무엇이 다를까? 글로 답하는 AI에게 실행 프로그램을 붙인 원리와 tool calling, agent loop, MCP, RAG, 조심할 점을 그림으로 설명합니다."
date: 2026-12-04 21:50:00 +0900
series: ai-agent
episode: 1
summary: "AI 에이전트는 글로 답하는 조수(LLM)에게 심부름꾼 프로그램을 붙인 거예요. 조수가 할 일을 정하면 프로그램이 실행하고 그 결과를 다시 조수에게 보여 줘요."
youtube: RU2nFQl-8T0
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-check=circle-check, i-x=circle-x. -->
<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-laptop" viewBox="0 0 24 24"><path d="M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2zM20.054 15.987H3.946"/></symbol>
<symbol id="i-terminal" viewBox="0 0 24 24"><path d="M12 19h8"/><path d="m4 17 6-6-6-6"/></symbol>
<symbol id="i-file-text" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
<symbol id="i-database" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></symbol>
<symbol id="i-archive" viewBox="0 0 24 24"><rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></symbol>
<symbol id="i-coins" viewBox="0 0 24 24"><path d="M13.744 17.736a6 6 0 1 1-7.48-7.48"/><path d="M15 6h1v4"/><path d="m6.134 14.768.866-.5 2 3.464"/><circle cx="16" cy="8" r="6"/></symbol>
<symbol id="i-layers" viewBox="0 0 24 24"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/></symbol>
<symbol id="i-shield-alert" viewBox="0 0 24 24"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M12 8v4"/><path d="M12 16h.01"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM9 12l2 2 4-4"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM15 9l-6 6M9 9l6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 답만 받고 일은 내가 해요</h2>

<section class="slide">
<h3>답만 하는 챗봇은 방법을 알려 줄 뿐이에요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="내가 답만 하는 챗봇에게 로그인 오류를 고쳐 달라고 하면 챗봇은 이렇게 고쳐 보라는 글만 돌려주고 내 파일은 그대로인 그림">
<defs><marker id="ag1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<text class="chip" x="200" y="62">로그인 오류 고쳐 줘</text>
<path class="line" d="M100,80 L298,80" marker-end="url(#ag1)"/>
<path class="line" d="M300,114 L102,114" marker-end="url(#ag1)"/>
<text class="chip" x="200" y="134">이렇게 고쳐 보세요</text>
<circle class="box" cx="62" cy="96" r="34"/><use class="ic" href="#i-user-round" x="41" y="75" width="42" height="42"/>
<text class="big" x="62" y="154">나</text>
<circle class="kafka" cx="338" cy="96" r="34"/><use class="ic" href="#i-bot" x="317" y="75" width="42" height="42"/>
<text class="big" x="338" y="154">챗봇</text>
<circle class="bad" cx="200" cy="180" r="20"/><use class="ic" href="#i-file-text" x="188" y="168" width="24" height="24"/>
<text class="alert" x="200" y="222">내 파일은 그대로예요</text>
</svg>
<ol class="steps">
<li>챗봇은 고치는 방법을 글로 답해요</li>
<li>파일을 고치는 일은 내 몫으로 남아요</li>
</ol>
</section>

<section class="slide">
<h3>결과를 옮기는 일은 내가 계속해요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="1 챗봇이 나에게 방법을 답하고 2 내가 컴퓨터의 파일을 고치고 3 내가 테스트를 실행하고 4 컴퓨터에 새 오류가 뜨고 5 내가 그 오류를 챗봇에게 붙여 넣는 순서 그림">
<defs><marker id="ag2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="318" rx="12"/>
<path class="line dash" d="M60,92 L60,310"/>
<path class="line dash" d="M200,92 L200,310"/>
<path class="line dash" d="M340,92 L340,310"/>
<circle class="kafka" cx="60" cy="40" r="24"/><use class="ic" href="#i-bot" x="44" y="24" width="32" height="32"/>
<circle class="box" cx="200" cy="40" r="24"/><use class="ic" href="#i-user-round" x="184" y="24" width="32" height="32"/>
<circle class="box" cx="340" cy="40" r="24"/><use class="ic" href="#i-laptop" x="324" y="24" width="32" height="32"/>
<text class="big" x="60" y="80">챗봇</text><text class="big" x="200" y="80">나</text><text class="big" x="340" y="80">컴퓨터</text>
<path class="line" d="M64,120 L194,120" marker-end="url(#ag2)"/><text class="chip" x="130" y="108">① 챗봇이 답해요</text>
<path class="line" d="M204,164 L334,164" marker-end="url(#ag2)"/><text class="chip" x="270" y="152">② 내가 고쳐요</text>
<path class="line" d="M204,208 L334,208" marker-end="url(#ag2)"/><text class="chip" x="270" y="196">③ 내가 실행해요</text>
<path class="line" d="M336,252 L206,252" marker-end="url(#ag2)"/><text class="chip" x="270" y="240">④ 오류가 떠요</text>
<path class="line" d="M196,296 L66,296" marker-end="url(#ag2)"/><text class="chip" x="130" y="284">⑤ 내가 붙여요</text>
<circle class="packet" r="5"><animateMotion dur="5s" repeatCount="indefinite" path="M64,120 L194,120 M204,164 L334,164 M204,208 L334,208 M336,252 L206,252 M196,296 L66,296"/></circle>
</svg>
<ol class="steps">
<li>챗봇과 컴퓨터 사이를 내가 오가요</li>
<li>오류가 또 나면 이 일을 되풀이해요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">정체: 조수에게 심부름꾼을 붙여요</h2>

<section class="slide">
<h3>AI 에이전트는 심부름꾼이 붙은 조수예요</h3>
<svg class="dg" viewBox="0 0 400 280" role="img" aria-label="AI 에이전트 안에서 조수(LLM)가 심부름꾼(에이전트 프로그램)에게 부탁을 보내고 심부름꾼이 내 컴퓨터에서 실행해 결과를 다시 조수에게 가져다주며 나는 목표를 맡기고 답을 받는 그림">
<defs><marker id="ag3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="268" rx="12"/>
<rect class="line dash" x="16" y="16" width="238" height="194" rx="12"/>
<text class="label center" x="135" y="38">AI 에이전트</text>
<path class="line" d="M102,96 L158,96" marker-end="url(#ag3)"/><text class="chip" x="130" y="82">부탁</text>
<path class="line" d="M160,120 L104,120" marker-end="url(#ag3)"/><text class="chip" x="130" y="138">결과</text>
<path class="line" d="M240,96 L298,96" marker-end="url(#ag3)"/><text class="chip" x="276" y="82">실행</text>
<path class="line" d="M300,120 L242,120" marker-end="url(#ag3)"/><text class="chip" x="276" y="138">결과</text>
<circle class="kafka" cx="66" cy="108" r="32"/><use class="ic" href="#i-bot" x="46" y="88" width="40" height="40"/>
<circle class="new" cx="200" cy="108" r="36"/><use class="ic" href="#i-terminal" x="178" y="86" width="44" height="44"/>
<circle class="box" cx="334" cy="108" r="32"/><use class="ic" href="#i-laptop" x="314" y="88" width="40" height="40"/>
<text class="big" x="66" y="168">조수</text><text class="small" x="66" y="190">LLM</text>
<text class="big" x="200" y="168">심부름꾼</text><text class="small" x="200" y="190">에이전트 프로그램</text>
<text class="big" x="334" y="168">내 컴퓨터</text><text class="small" x="334" y="190">파일·테스트</text>
<path class="line" d="M124,230 L124,214" marker-end="url(#ag3)"/><path class="line" d="M146,212 L146,228" marker-end="url(#ag3)"/>
<circle class="box" cx="134" cy="250" r="18"/><use class="ic" href="#i-user-round" x="122" y="238" width="24" height="24"/>
<text class="chip" x="166" y="250" style="text-anchor:start">목표를 맡기고 답을 받아요</text>
</svg>
<ol class="steps">
<li>챗봇 속에서 글을 쓰는 AI 모델(LLM)이 조수예요</li>
<li>심부름꾼은 부탁을 실행하는 프로그램이에요</li>
<li>둘이 이어서 일하면 AI 에이전트예요</li>
</ol>
<p class="more">참고: <a href="https://www.anthropic.com/engineering/building-effective-agents">Anthropic: Building effective agents</a></p>
</section>

<section class="slide">
<h3>챗봇과 에이전트는 옮기는 쪽이 달라요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="위 챗봇 카드에서는 조수의 답을 내가 컴퓨터에서 직접 실행하고 결과를 다시 붙여 넣는다. 아래 AI 에이전트 카드에서는 같은 자리의 심부름꾼이 조수의 부탁을 실행하고 결과를 다시 가져다준다">
<defs><marker id="ag4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="140" rx="12"/>
<text class="label center" x="200" y="26">챗봇</text>
<path class="line" d="M88,66 L170,66" marker-end="url(#ag4)"/><text class="chip" x="130" y="52">답</text>
<path class="line" d="M172,86 L90,86" marker-end="url(#ag4)"/><text class="chip" x="130" y="102">붙여 넣기</text>
<path class="line" d="M228,66 L310,66" marker-end="url(#ag4)"/><text class="chip" x="270" y="52">직접 실행</text>
<path class="line" d="M312,86 L230,86" marker-end="url(#ag4)"/><text class="chip" x="270" y="102">결과</text>
<circle class="kafka" cx="60" cy="76" r="24"/><use class="ic" href="#i-bot" x="44" y="60" width="32" height="32"/>
<circle class="box" cx="200" cy="76" r="24"/><use class="ic" href="#i-user-round" x="184" y="60" width="32" height="32"/>
<circle class="box" cx="340" cy="76" r="24"/><use class="ic" href="#i-laptop" x="324" y="60" width="32" height="32"/>
<text class="small" x="60" y="128">조수</text><text class="small" x="200" y="128">나</text><text class="small" x="340" y="128">컴퓨터</text>
<rect class="line" x="6" y="154" width="388" height="140" rx="12"/>
<text class="label center" x="200" y="174">AI 에이전트: 나는 목표만 맡겨요</text>
<path class="line" d="M88,214 L170,214" marker-end="url(#ag4)"/><text class="chip" x="130" y="200">부탁</text>
<path class="line" d="M172,234 L90,234" marker-end="url(#ag4)"/><text class="chip" x="130" y="250">결과</text>
<path class="line" d="M228,214 L310,214" marker-end="url(#ag4)"/><text class="chip" x="270" y="200">실행</text>
<path class="line" d="M312,234 L230,234" marker-end="url(#ag4)"/><text class="chip" x="270" y="250">결과</text>
<circle class="kafka" cx="60" cy="224" r="24"/><use class="ic" href="#i-bot" x="44" y="208" width="32" height="32"/>
<circle class="new" cx="200" cy="224" r="24"/><use class="ic" href="#i-terminal" x="184" y="208" width="32" height="32"/>
<circle class="box" cx="340" cy="224" r="24"/><use class="ic" href="#i-laptop" x="324" y="208" width="32" height="32"/>
<text class="small" x="60" y="276">조수</text><text class="small" x="200" y="276">심부름꾼</text><text class="small" x="340" y="276">컴퓨터</text>
</svg>
<ol class="steps">
<li>챗봇을 쓰면 단계마다 내 손이 필요해요</li>
<li>에이전트에서는 심부름꾼이 대신 오가요</li>
</ol>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">원리: 쓰고 실행하고 다시 읽어요</h2>

<section class="slide">
<h3>조수는 책상에 올라온 글을 보고 일해요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="조수의 책상(context window)에는 내가 한 부탁, 지난 대화, 도구 결과, 조수가 쓴 답이 올라와 있고 책상에 올리지 않은 내 파일은 조수가 보지 못하는 그림">
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<rect class="line" x="18" y="18" width="240" height="234" rx="12"/>
<text class="label center" x="138" y="40">책상 (context window)</text>
<rect class="kafka" x="38" y="60" width="200" height="38" rx="8"/><text class="chip" x="138" y="79">내가 한 부탁</text>
<rect class="box" x="38" y="106" width="200" height="38" rx="8"/><text class="chip" x="138" y="125">지난 대화</text>
<rect class="new" x="38" y="152" width="200" height="38" rx="8"/><text class="chip" x="138" y="171">도구 결과</text>
<rect class="box" x="38" y="198" width="200" height="38" rx="8"/><text class="chip" x="138" y="217">조수가 쓴 답</text>
<circle class="bad" cx="326" cy="110" r="32"/><use class="ic" href="#i-file-text" x="306" y="90" width="40" height="40"/>
<text class="big" x="326" y="168">내 파일</text>
<text class="small" x="326" y="190">안 올린 것</text>
<text class="alert" x="326" y="214">조수는 못 봐요</text>
</svg>
<ol class="steps">
<li>책상은 조수가 답할 때 읽는 글 모음이에요</li>
<li>내가 붙여 넣거나 심부름꾼이 가져와 올려요</li>
</ol>
<p class="more">책상의 크기는 <a href="{{ '/2026/12/05/context-window/' | relative_url }}">3편</a>에서 봐요 · 긴 작업을 잇는 법은 <a href="{{ '/2026/12/06/compaction-memory/' | relative_url }}">8편</a>에서 봐요 · 참고: <a href="https://platform.claude.com/docs/en/build-with-claude/context-windows">Anthropic: Context windows</a></p>
</section>

<section class="slide">
<h3>조수는 부탁만 쓰고 실행은 심부름꾼이 해요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="1 조수가 login.js를 읽어 달라는 부탁을 쓰고 2 심부름꾼이 파일을 열고 3 파일 내용이 심부름꾼에게 오고 4 심부름꾼이 그 내용을 조수의 책상에 올리는 순서 그림">
<defs><marker id="ag7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="288" rx="12"/>
<path class="line dash" d="M60,92 L60,280"/>
<path class="line dash" d="M200,92 L200,280"/>
<path class="line dash" d="M340,92 L340,280"/>
<circle class="kafka" cx="60" cy="40" r="24"/><use class="ic" href="#i-bot" x="44" y="24" width="32" height="32"/>
<circle class="new" cx="200" cy="40" r="24"/><use class="ic" href="#i-terminal" x="184" y="24" width="32" height="32"/>
<circle class="box" cx="340" cy="40" r="24"/><use class="ic" href="#i-file-text" x="324" y="24" width="32" height="32"/>
<text class="big" x="60" y="80">조수</text><text class="big" x="200" y="80">심부름꾼</text><text class="big" x="340" y="80">login.js</text>
<path class="line" d="M64,126 L194,126" marker-end="url(#ag7)"/><text class="chip" x="130" y="114">① 읽어 달라 해요</text>
<path class="line" d="M204,172 L334,172" marker-end="url(#ag7)"/><text class="chip" x="270" y="160">② 파일을 열어요</text>
<path class="line" d="M336,218 L206,218" marker-end="url(#ag7)"/><text class="chip" x="270" y="206">③ 내용을 받아요</text>
<path class="line" d="M196,264 L66,264" marker-end="url(#ag7)"/><text class="chip" x="130" y="252">④ 책상에 올려요</text>
<circle class="packet" r="5"><animateMotion dur="4s" repeatCount="indefinite" path="M64,126 L196,126 L204,172 L336,172 L336,218 L204,218 L196,264 L64,264"/></circle>
</svg>
<ol class="steps">
<li>조수는 글만 만들어 파일을 직접 못 열어요</li>
<li>그래서 열어 달라고 써요 (도구 호출, tool call)</li>
<li>내 컴퓨터의 파일은 심부름꾼이 열어 줘요</li>
</ol>
<p class="more">웹 검색 같은 일부 도구는 AI 회사의 컴퓨터에서 실행돼요 · 조수가 글을 만드는 법은 <a href="{{ '/2026/12/05/how-llm-writes/' | relative_url }}">2편</a>에서 봐요 · 부탁을 쓰는 법은 <a href="{{ '/2026/12/05/tool-calling/' | relative_url }}">4편</a>에서 봐요 · 참고: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview">Anthropic: Tool use</a></p>
</section>

<section class="slide">
<h3>부탁과 결과가 일이 끝날 때까지 오가요</h3>
<svg class="dg" viewBox="0 0 400 262" role="img" aria-label="조수가 심부름꾼에게 다음 일을 부탁하고 심부름꾼이 실행한 결과를 조수에게 알려 주기를 되풀이하며, 조수가 다 됐다고 판단하면 나에게 답하고 끝나는 그림">
<defs><marker id="ag8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="250" rx="12"/>
<path class="line" d="M118,104 Q200,60 282,104" marker-end="url(#ag8)"/><text class="chip" x="200" y="56">① 일을 부탁해요</text>
<path class="line" d="M282,144 Q200,188 118,144" marker-end="url(#ag8)"/><text class="chip" x="200" y="188">② 결과를 알려요</text>
<circle class="kafka" cx="86" cy="124" r="32"/><use class="ic" href="#i-bot" x="66" y="104" width="40" height="40"/>
<circle class="new" cx="314" cy="124" r="32"/><use class="ic" href="#i-terminal" x="294" y="104" width="40" height="40"/>
<text class="big" x="86" y="86">조수</text><text class="big" x="314" y="86">심부름꾼</text>
<text class="small" x="314" y="174">컴퓨터에서 실행</text>
<path class="line dash" d="M86,158 L86,206" marker-end="url(#ag8)"/>
<rect class="new" x="22" y="210" width="196" height="34" rx="8"/><text class="chip" x="120" y="227">다 됐으면 나에게 답해요</text>
<circle class="packet" r="5"><animateMotion dur="3.2s" repeatCount="indefinite" path="M118,104 Q200,60 282,104 M282,144 Q200,188 118,144"/></circle>
</svg>
<ol class="steps">
<li>실행해 보니 또 오류면 조수가 다시 부탁해요</li>
<li>끝났는지는 조수가 결과를 읽고 판단해요</li>
<li>이 되풀이를 에이전트 루프(agent loop)라 해요</li>
</ol>
<p class="more">되풀이를 멈추는 법은 <a href="{{ '/2026/12/05/agent-loop/' | relative_url }}">5편</a>에서 봐요 · 참고: <a href="https://www.anthropic.com/engineering/building-effective-agents">Anthropic: Building effective agents</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">넓히기: 도구와 자료를 더 붙여요</h2>

<section class="slide">
<h3>MCP는 도구를 붙이는 공통 규격이에요</h3>
<svg class="dg" viewBox="0 0 400 340" role="img" aria-label="위 카드에서는 AI 앱인 심부름꾼이 파일, DB, 검색 도구를 연결법 A, B, C로 각각 다르게 잇고 아래 카드에서는 같은 세 도구를 모두 MCP라는 같은 방식으로 잇는 비교 그림">
<rect class="line" x="6" y="6" width="388" height="160" rx="12"/>
<text class="label center" x="200" y="24">도구마다 따로</text>
<rect class="kafka" x="22" y="40" width="72" height="112" rx="10"/><text class="chip" x="58" y="96">심부름꾼</text>
<path class="line" d="M94,60 L284,60"/><path class="line" d="M94,100 L284,100"/><path class="line" d="M94,140 L284,140"/>
<text class="chip" x="180" y="48">연결법 A</text><text class="chip" x="180" y="88">연결법 B</text><text class="chip" x="180" y="128">연결법 C</text>
<rect class="bad" x="262" y="52" width="16" height="16"/><circle class="bad" cx="270" cy="100" r="9"/><polygon class="mark" points="270,130 260,149 280,149"/>
<circle class="box" cx="302" cy="60" r="17"/><use class="ic" href="#i-file-text" x="291" y="49" width="22" height="22"/><text class="chip" x="326" y="60" style="text-anchor:start">파일</text>
<circle class="box" cx="302" cy="100" r="17"/><use class="ic" href="#i-database" x="291" y="89" width="22" height="22"/><text class="chip" x="326" y="100" style="text-anchor:start">DB</text>
<circle class="box" cx="302" cy="140" r="17"/><use class="ic" href="#i-search" x="291" y="129" width="22" height="22"/><text class="chip" x="326" y="140" style="text-anchor:start">검색</text>
<rect class="line" x="6" y="174" width="388" height="160" rx="12"/>
<text class="label center" x="200" y="192">MCP로 같게</text>
<rect class="kafka" x="22" y="208" width="72" height="112" rx="10"/><text class="chip" x="58" y="264">심부름꾼</text>
<path class="line" d="M94,228 L284,228"/><path class="line" d="M94,268 L284,268"/><path class="line" d="M94,308 L284,308"/>
<text class="chip" x="180" y="216">MCP</text><text class="chip" x="180" y="256">MCP</text><text class="chip" x="180" y="296">MCP</text>
<circle class="new" cx="270" cy="228" r="9"/><circle class="new" cx="270" cy="268" r="9"/><circle class="new" cx="270" cy="308" r="9"/>
<circle class="box" cx="302" cy="228" r="17"/><use class="ic" href="#i-file-text" x="291" y="217" width="22" height="22"/><text class="chip" x="326" y="228" style="text-anchor:start">파일</text>
<circle class="box" cx="302" cy="268" r="17"/><use class="ic" href="#i-database" x="291" y="257" width="22" height="22"/><text class="chip" x="326" y="268" style="text-anchor:start">DB</text>
<circle class="box" cx="302" cy="308" r="17"/><use class="ic" href="#i-search" x="291" y="297" width="22" height="22"/><text class="chip" x="326" y="308" style="text-anchor:start">검색</text>
</svg>
<ol class="steps">
<li>따로면 개발자가 도구마다 연결을 만들어요</li>
<li>MCP는 AI 앱과 도구를 잇는 공개 규칙이에요</li>
<li>규칙이 같으면 연결을 다시 쓰기 쉬워요</li>
</ol>
<p class="more">MCP는 Model Context Protocol, DB는 데이터베이스예요 · MCP는 <a href="{{ '/2026/12/05/mcp/' | relative_url }}">6편</a>에서 자세히 봐요 · 참고: <a href="https://modelcontextprotocol.io/docs/getting-started/intro">Model Context Protocol 소개</a></p>
</section>

<section class="slide">
<h3>RAG는 자료를 찾아 질문과 함께 보여 줘요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="1 내가 휴가가 며칠인지 묻고 2 심부름꾼이 사내 문서함에서 찾고 3 문서함이 휴가 규정을 돌려주고 4 심부름꾼이 질문과 규정을 조수에게 올리고 5 조수가 답을 써서 보내고 6 심부름꾼이 나에게 답을 전하는 그림">
<defs><marker id="ag10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<text class="big" x="58" y="28">나</text><text class="big" x="200" y="28">심부름꾼</text><text class="big" x="342" y="28">사내 문서</text>
<path class="line" d="M90,60 L168,60" marker-end="url(#ag10)"/><text class="chip" x="129" y="46">① 휴가 며칠?</text>
<path class="line" d="M232,60 L310,60" marker-end="url(#ag10)"/><text class="chip" x="271" y="46">② 찾아요</text>
<path class="line" d="M310,86 L232,86" marker-end="url(#ag10)"/><text class="chip" x="271" y="104">③ 규정</text>
<path class="line" d="M168,86 L90,86" marker-end="url(#ag10)"/><text class="chip" x="129" y="104">⑥ 답해요</text>
<path class="line" d="M184,104 L184,176" marker-end="url(#ag10)"/><text class="chip" x="174" y="140" style="text-anchor:end">④ 질문과 규정</text>
<path class="line" d="M216,176 L216,104" marker-end="url(#ag10)"/><text class="chip" x="226" y="140" style="text-anchor:start">⑤ 답을 써요</text>
<circle class="box" cx="58" cy="72" r="28"/><use class="ic" href="#i-user-round" x="40" y="54" width="36" height="36"/>
<circle class="new" cx="200" cy="72" r="28"/><use class="ic" href="#i-terminal" x="182" y="54" width="36" height="36"/>
<circle class="box" cx="342" cy="72" r="28"/><use class="ic" href="#i-archive" x="324" y="54" width="36" height="36"/>
<circle class="kafka" cx="200" cy="206" r="28"/><use class="ic" href="#i-bot" x="182" y="188" width="36" height="36"/>
<text class="big" x="262" y="206">조수</text>
<circle class="packet" r="5"><animateMotion dur="4.8s" repeatCount="indefinite" path="M90,60 L168,60 M232,60 L310,60 M310,86 L232,86 M184,104 L184,176 M216,176 L216,104 M168,86 L90,86"/></circle>
</svg>
<ol class="steps">
<li>조수(LLM)는 우리 회사 규정을 미리 알지 못해요</li>
<li>심부름꾼이 규정을 찾아 조수에게 보여 줘요</li>
<li>이렇게 찾아서 답하는 방법이 RAG예요</li>
</ol>
<p class="more">RAG는 검색 증강 생성(Retrieval Augmented Generation)이에요 · RAG는 <a href="{{ '/2026/12/05/rag/' | relative_url }}">7편</a>에서 자세히 봐요 · 참고: <a href="https://platform.claude.com/docs/en/about-claude/glossary">Anthropic 용어집: RAG</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="왼쪽 이럴 때 써요 카드에는 할 일 순서를 미리 몰라요, 결과를 확인할 수 있어요, 여러 번 고쳐야 해요가 있고 오른쪽 이럴 땐 안 써요 카드에는 한 번 답하면 끝나요, 순서가 늘 같아요, 실수를 못 되돌려요가 있는 그림">
<rect class="line" x="6" y="6" width="190" height="238" rx="12"/>
<circle class="kafka" cx="101" cy="40" r="20"/><use class="ic" href="#i-check" x="89" y="28" width="24" height="24"/>
<text class="label center" x="101" y="80">이럴 때 써요</text>
<rect class="box" x="14" y="102" width="174" height="34" rx="8"/><text class="chip" x="101" y="119">할 일 순서를 미리 몰라요</text>
<rect class="box" x="14" y="146" width="174" height="34" rx="8"/><text class="chip" x="101" y="163">결과를 확인할 수 있어요</text>
<rect class="box" x="14" y="190" width="174" height="34" rx="8"/><text class="chip" x="101" y="207">여러 번 고쳐야 해요</text>
<rect class="line" x="204" y="6" width="190" height="238" rx="12"/>
<circle class="bad" cx="299" cy="40" r="20"/><use class="ic" href="#i-x" x="287" y="28" width="24" height="24"/>
<text class="label center" x="299" y="80">이럴 땐 안 써요</text>
<rect class="box" x="212" y="102" width="174" height="34" rx="8"/><text class="chip" x="299" y="119">한 번 답하면 끝나요</text>
<rect class="box" x="212" y="146" width="174" height="34" rx="8"/><text class="chip" x="299" y="163">순서가 늘 같아요</text>
<rect class="box" x="212" y="190" width="174" height="34" rx="8"/><text class="chip" x="299" y="207">실수를 못 되돌려요</text>
</svg>
<ol class="steps">
<li>고치고 실행해 확인하는 코드 수정에 맞아요</li>
<li>순서가 늘 같은 일은 보통 코드로 충분해요</li>
</ol>
<p class="more">참고: <a href="https://www.anthropic.com/engineering/building-effective-agents">Anthropic: 에이전트를 쓸 때와 안 쓸 때</a></p>
</section>

<section class="slide">
<h3>에이전트에게 맡길 때는 세 가지를 조심해요</h3>
<svg class="dg" viewBox="0 0 400 188" role="img" aria-label="조심할 점 세 가지와 대책 그림. 비용은 횟수를 제한하고, 실수는 결과를 확인하고, 속임은 위험한 일을 사람이 승인한다">
<rect class="line" x="6" y="6" width="388" height="176" rx="12"/>
<circle class="box" cx="70" cy="62" r="38"/><use class="ic" href="#i-coins" x="46" y="38" width="48" height="48"/>
<text class="big" x="70" y="124">비용</text><text class="small" x="70" y="148">대책</text><text class="chip" x="70" y="168">횟수 제한</text>
<circle class="box" cx="200" cy="62" r="38"/><use class="ic" href="#i-layers" x="176" y="38" width="48" height="48"/>
<text class="big" x="200" y="124">실수</text><text class="small" x="200" y="148">대책</text><text class="chip" x="200" y="168">결과 확인</text>
<circle class="bad blink" cx="330" cy="62" r="38"/><use class="ic" href="#i-shield-alert" x="306" y="38" width="48" height="48"/>
<text class="big" x="330" y="124">속임</text><text class="small" x="330" y="148">대책</text><text class="chip" x="330" y="168">사람 승인</text>
</svg>
<ol class="steps">
<li>심부름꾼이 조수를 부를 때마다 비용이 들어요</li>
<li>조수가 틀린 결과를 믿으면 실수가 쌓여요</li>
<li>문서 속 가짜 명령에 속기도 해요 (prompt injection)</li>
</ol>
<p class="more">대책은 심부름꾼에 미리 정하고 권한도 좁게 줘요 · 가짜 명령을 막는 법은 <a href="{{ '/2026/12/06/prompt-injection/' | relative_url }}">9편</a>에서 봐요 · 참고: <a href="https://genai.owasp.org/llmrisk/llm01-prompt-injection/">OWASP LLM01:2025 Prompt Injection</a></p>
</section>
</div>

</div>
