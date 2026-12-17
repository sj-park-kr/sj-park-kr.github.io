---
layout: post
title: "agent loop는 왜 필요할까? 조수와 심부름꾼으로 이해하는 에이전트 루프"
description: "그림으로 보는 agent loop: 한 번에 안 끝나는 일을 AI 에이전트가 어떻게 이어서 하는지, 한 바퀴(turn)가 뭔지, 언제 루프가 끝나는지, 횟수 상한과 이어서 하기, 언제 쓰고 무엇을 조심하는지를 설명합니다."
date: 2026-12-05 11:25:00 +0900
series: ai-agent
episode: 5
summary: "심부름꾼(에이전트 프로그램)은 조수(LLM)에게 묻고, 부탁을 실행하고, 결과를 책상(context window)에 올려 다시 물어요. 조수가 부탁 없이 답할 때까지 되풀이하는 것이 agent loop예요."
youtube: 7BQwcmzKH5g
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-check=circle-check, i-x=circle-x. -->
<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></symbol>
<symbol id="i-terminal" viewBox="0 0 24 24"><path d="M12 19h8"/><path d="m4 17 6-6-6-6"/></symbol>
<symbol id="i-laptop" viewBox="0 0 24 24"><path d="M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2zM20.054 15.987H3.946"/></symbol>
<symbol id="i-user-round" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></symbol>
<symbol id="i-archive" viewBox="0 0 24 24"><rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></symbol>
<symbol id="i-flask-conical" viewBox="0 0 24 24"><path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"/><path d="M6.453 15h11.094"/><path d="M8.5 2h7"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 한 번 실행해선 안 끝나요</h2>

<section class="slide">
<h3>로그인 오류는 한 번 실행으로 안 고쳐져요</h3>
<svg class="dg" viewBox="0 0 400 350" role="img" aria-label="로그인 오류를 고치는 예시. 1 조수(LLM)가 심부름꾼(에이전트 프로그램)에게 로그인 테스트 실행을 부탁하고 2 심부름꾼이 내 컴퓨터에서 테스트를 실행하고 3 컴퓨터가 테스트 실패 결과를 돌려준다. 4 심부름꾼이 여기서 멈추면 조수는 결과를 모른다">
<defs><marker id="al1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="338" rx="12"/>
<path class="line dash" d="M60,122 L60,332"/>
<path class="line dash" d="M200,122 L200,332"/>
<path class="line dash" d="M340,122 L340,332"/>
<circle class="kafka" cx="60" cy="40" r="24"/><use class="ic" href="#i-bot" x="44" y="24" width="32" height="32"/><circle class="new" cx="200" cy="40" r="24"/><use class="ic" href="#i-terminal" x="184" y="24" width="32" height="32"/><circle class="box" cx="340" cy="40" r="24"/><use class="ic" href="#i-laptop" x="324" y="24" width="32" height="32"/>
<text class="big" x="60" y="80">조수</text><text class="big" x="200" y="80">심부름꾼</text><text class="big" x="340" y="80">컴퓨터</text>
<text class="small" x="60" y="104">LLM</text><text class="small" x="200" y="104">에이전트 프로그램</text>
<path class="line" d="M64,156 L194,156" marker-end="url(#al1)"/><text class="chip" x="130" y="143">① 로그인 테스트</text>
<path class="line" d="M204,200 L334,200" marker-end="url(#al1)"/><text class="chip" x="270" y="187">② 심부름꾼이 실행</text>
<path class="line" d="M336,244 L206,244" marker-end="url(#al1)"/><text class="chip" x="270" y="231">③ 테스트 실패</text>
<path class="line dash" d="M196,288 L136,288"/>
<circle class="bad" cx="122" cy="288" r="12"/><use class="ic" href="#i-x" x="112" y="278" width="20" height="20"/>
<text class="alert" x="130" y="316">④ 여기서 멈추면</text><text class="alert" x="130" y="332">조수는 몰라요</text>
</svg>
<ol class="steps">
<li>테스트는 코드가 맞게 움직이는지 보는 검사예요</li>
<li>심부름꾼이 한 번만 실행하고 멈춘다고 해 봐요</li>
<li>그러면 조수는 결과를 못 읽어 못 고쳐요</li>
</ol>
</section>

<section class="slide">
<h3>다음 할 일은 결과를 봐야 알 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="테스트 결과에 따라 다음 부탁이 달라지는 비교. 위에서는 비밀번호 검사 실패 결과를 읽은 조수가 심부름꾼에게 login.js 읽기를 부탁하고, 아래에서는 설정 오류 결과를 읽은 조수가 심부름꾼에게 설정 파일 읽기를 부탁한다">
<defs><marker id="al2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="126" rx="12"/>
<text class="label center" x="200" y="24">비밀번호 검사가 실패하면</text>
<rect class="bad" x="16" y="52" width="120" height="36" rx="8"/><text class="chip" x="76" y="70">비밀번호 실패</text><text class="chip" x="76" y="112">테스트 결과</text>
<path class="line" d="M140,70 L180,70" marker-end="url(#al2)"/><text class="chip" x="160" y="54">결과</text>
<circle class="kafka" cx="206" cy="70" r="22"/><use class="ic" href="#i-bot" x="192" y="56" width="28" height="28"/><text class="chip" x="206" y="112">조수</text>
<path class="line" d="M232,70 L312,70" marker-end="url(#al2)"/><text class="chip" x="272" y="54">부탁</text>
<circle class="new" cx="340" cy="70" r="24"/><use class="ic" href="#i-terminal" x="325" y="55" width="30" height="30"/><text class="chip" x="340" y="112">login.js 읽기</text>
<rect class="line" x="6" y="138" width="388" height="126" rx="12"/>
<text class="label center" x="200" y="156">설정이 틀려 실패하면</text>
<rect class="bad" x="16" y="184" width="120" height="36" rx="8"/><text class="chip" x="76" y="202">설정 오류</text><text class="chip" x="76" y="244">테스트 결과</text>
<path class="line" d="M140,202 L180,202" marker-end="url(#al2)"/><text class="chip" x="160" y="186">결과</text>
<circle class="kafka" cx="206" cy="202" r="22"/><use class="ic" href="#i-bot" x="192" y="188" width="28" height="28"/><text class="chip" x="206" y="244">조수</text>
<path class="line" d="M232,202 L312,202" marker-end="url(#al2)"/><text class="chip" x="272" y="186">부탁</text>
<circle class="new" cx="340" cy="202" r="24"/><use class="ic" href="#i-terminal" x="325" y="187" width="30" height="30"/><text class="chip" x="340" y="244">설정 파일 읽기</text>
</svg>
<ol class="steps">
<li>조수는 결과를 읽고 다음에 부탁할 일을 골라요</li>
<li>그래서 처음에 순서를 다 정하기 어려워요</li>
</ol>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>2022년 10월 프린스턴 대학과 Google 연구자들이 ReAct라는 방법을 논문으로 냈어요. 그전까지 언어 모델이 생각을 적는 것(추론)과 검색 같은 행동을 하는 것은 주로 따로 연구됐어요.</p>
<p>ReAct는 모델이 생각을 적고, 행동하고, 결과를 본 뒤 다시 생각하기를 번갈아 하게 했어요. 이름은 추론과 행동의 영어 낱말을 합친 말이에요. 결과를 보고 다음 행동을 정한다는 점이 이 글의 agent loop와 닮았어요.</p>
<p>참고: <a href="https://arxiv.org/abs/2210.03629">Yao 외, ReAct: Synergizing Reasoning and Acting in Language Models</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">되풀이: agent loop가 일을 이어요</h2>

<section class="slide">
<h3>agent loop는 묻고 실행하기를 되풀이해요</h3>
<svg class="dg" viewBox="0 0 400 470" role="img" aria-label="1 내가 심부름꾼에게 목표를 맡기고 2 심부름꾼이 조수에게 그 목표를 보내고 3 조수가 심부름꾼에게 부탁을 쓰고 4 심부름꾼이 내 컴퓨터에서 실행하고 5 컴퓨터가 결과를 돌려주고 6 심부름꾼이 결과를 더해 조수에게 다시 보낸다. 그 뒤로 3, 4, 5를 되풀이한다">
<defs><marker id="al3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="458" rx="12"/>
<path class="line dash" d="M60,192 L60,420"/>
<path class="line dash" d="M200,192 L200,420"/>
<path class="line dash" d="M340,192 L340,420"/>
<circle class="me" cx="200" cy="40" r="24"/><use class="ic" href="#i-user-round" x="184" y="24" width="32" height="32"/><text class="big" x="244" y="40">나</text>
<path class="line" d="M200,68 L200,110" marker-end="url(#al3)"/><text class="chip" x="108" y="90">① 목표를 맡겨요</text>
<circle class="kafka" cx="60" cy="140" r="24"/><use class="ic" href="#i-bot" x="44" y="124" width="32" height="32"/>
<circle class="new" cx="200" cy="140" r="24"/><use class="ic" href="#i-terminal" x="184" y="124" width="32" height="32"/>
<circle class="box" cx="340" cy="140" r="24"/><use class="ic" href="#i-laptop" x="324" y="124" width="32" height="32"/>
<text class="big" x="60" y="180">조수</text><text class="big" x="200" y="180">심부름꾼</text><text class="big" x="340" y="180">컴퓨터</text>
<path class="line" d="M196,228 L66,228" marker-end="url(#al3)"/><text class="chip" x="130" y="215">② 목표를 보내요</text>
<path class="line" d="M64,272 L194,272" marker-end="url(#al3)"/><text class="chip" x="130" y="259">③ 조수가 부탁해요</text>
<path class="line" d="M204,316 L334,316" marker-end="url(#al3)"/><text class="chip" x="270" y="303">④ 심부름꾼이 실행</text>
<path class="line" d="M336,360 L206,360" marker-end="url(#al3)"/><text class="chip" x="270" y="347">⑤ 결과를 돌려줘요</text>
<path class="line" d="M196,404 L66,404" marker-end="url(#al3)"/><text class="chip" x="130" y="391">⑥ 결과도 보내요</text>
<text class="small" x="200" y="444">⑥ 다음은 다시 ③④⑤예요</text>
<circle class="packet" r="5"><animateMotion dur="4s" repeatCount="indefinite" path="M200,68 L200,110 L196,228 L66,228 L64,272 L196,272 L204,316 L336,316 L336,360 L204,360 L196,404 L66,404"/></circle>
</svg>
<ol class="steps">
<li>내가 목표를 맡기면 심부름꾼이 루프를 시작해요</li>
<li>책상(context window)은 조수가 읽는 글 모음이에요</li>
<li>이 되풀이가 에이전트 루프(agent loop)예요</li>
</ol>
<p class="more">부탁 하나가 오가는 방법은 <a href="{{ '/2026/12/05/tool-calling/' | relative_url }}">4편 tool calling</a>에서 봐요 · AI 에이전트가 무엇인지는 <a href="{{ '/2026/12/04/why-ai-agent/' | relative_url }}">1편</a>에서 봐요 · 참고: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works">Claude Docs: How tool use works</a></p>
</section>

<section class="slide">
<h3>로그인 테스트는 다섯 바퀴 만에 끝나요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="다섯 바퀴 예시. 1바퀴 조수가 테스트 실행을 부탁해 1개 실패 결과를 받고, 2바퀴 login.js 읽기를 부탁해 파일 내용을 받고, 3바퀴 login.js 고치기를 부탁해 고쳤다는 결과를 받고, 4바퀴 테스트 다시 실행을 부탁해 모두 통과를 받고, 5바퀴 조수가 부탁 없이 답만 써서 끝난다. 바퀴 수는 설명용 예시다">
<defs><marker id="al4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<text class="chip" x="152" y="28">조수가 쓴 것</text><text class="chip" x="320" y="28">심부름꾼이 받은 결과</text>
<text class="chip" x="42" y="62">1바퀴</text><text class="chip" x="42" y="104">2바퀴</text><text class="chip" x="42" y="146">3바퀴</text><text class="chip" x="42" y="188">4바퀴</text><text class="chip" x="42" y="230">5바퀴</text>
<rect class="kafka" x="76" y="46" width="152" height="32" rx="8"/><text class="chip" x="152" y="62">테스트 실행 부탁</text>
<rect class="kafka" x="76" y="88" width="152" height="32" rx="8"/><text class="chip" x="152" y="104">login.js 읽기 부탁</text>
<rect class="kafka" x="76" y="130" width="152" height="32" rx="8"/><text class="chip" x="152" y="146">고치기 부탁</text>
<rect class="kafka" x="76" y="172" width="152" height="32" rx="8"/><text class="chip" x="152" y="188">다시 테스트 부탁</text>
<rect class="new" x="76" y="214" width="306" height="32" rx="8"/><text class="chip" x="229" y="230">부탁 없는 답이 와서 루프 끝</text>
<path class="line" d="M230,62 L254,62" marker-end="url(#al4)"/><path class="line" d="M230,104 L254,104" marker-end="url(#al4)"/><path class="line" d="M230,146 L254,146" marker-end="url(#al4)"/><path class="line" d="M230,188 L254,188" marker-end="url(#al4)"/>
<rect class="bad" x="258" y="46" width="124" height="32" rx="8"/><text class="chip" x="320" y="62">1개 실패</text>
<rect class="box" x="258" y="88" width="124" height="32" rx="8"/><text class="chip" x="320" y="104">login.js 내용</text>
<rect class="box" x="258" y="130" width="124" height="32" rx="8"/><text class="chip" x="320" y="146">고쳤어요</text>
<rect class="new" x="258" y="172" width="124" height="32" rx="8"/><text class="chip" x="320" y="188">모두 통과</text>
</svg>
<ol class="steps">
<li>조수의 답 한 번과 그 실행이 한 바퀴(turn)예요</li>
<li>실행할 게 없는 마지막 답도 한 바퀴예요</li>
<li>바퀴 수와 순서는 일마다 달라요 (예시)</li>
</ol>
<p class="more">참고: <a href="https://code.claude.com/docs/en/agent-sdk/agent-loop">Claude Agent SDK: How the agent loop works</a></p>
</section>

<section class="slide">
<h3>부탁 없는 답이 오면 루프가 끝나요</h3>
<svg class="dg" viewBox="0 0 400 290" role="img" aria-label="위 카드는 조수의 답에 부탁이 있어서 심부름꾼이 컴퓨터에서 실행하고 결과를 받아 조수에게 다시 묻는다. 아래 카드는 조수의 답에 부탁이 없어서 심부름꾼이 답을 나에게 전하고 루프가 끝난다">
<defs><marker id="al5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="136" rx="12"/>
<text class="label center" x="200" y="26">답에 부탁이 있어요</text>
<circle class="kafka" cx="56" cy="76" r="26"/><use class="ic" href="#i-bot" x="39" y="59" width="34" height="34"/><circle class="new" cx="200" cy="76" r="26"/><use class="ic" href="#i-terminal" x="183" y="59" width="34" height="34"/><circle class="box" cx="344" cy="76" r="26"/><use class="ic" href="#i-laptop" x="327" y="59" width="34" height="34"/>
<path class="line" d="M84,66 L172,66" marker-end="url(#al5)"/><text class="chip" x="128" y="52">답+부탁</text>
<path class="line" d="M228,66 L316,66" marker-end="url(#al5)"/><text class="chip" x="272" y="52">실행</text>
<path class="line" d="M316,88 L228,88" marker-end="url(#al5)"/><text class="chip" x="272" y="104">결과</text>
<path class="line" d="M172,88 L84,88" marker-end="url(#al5)"/><text class="chip" x="128" y="104">다시 물어요</text>
<text class="chip" x="56" y="126">조수</text><text class="chip" x="200" y="126">심부름꾼</text><text class="chip" x="344" y="126">컴퓨터</text>
<rect class="line" x="6" y="148" width="388" height="136" rx="12"/>
<text class="label center" x="200" y="168">답에 부탁이 없어요</text>
<circle class="kafka" cx="56" cy="216" r="26"/><use class="ic" href="#i-bot" x="39" y="199" width="34" height="34"/><circle class="new" cx="200" cy="216" r="26"/><use class="ic" href="#i-terminal" x="183" y="199" width="34" height="34"/><circle class="me" cx="344" cy="216" r="26"/><use class="ic" href="#i-user-round" x="327" y="199" width="34" height="34"/>
<path class="line" d="M86,216 L170,216" marker-end="url(#al5)"/><text class="chip" x="128" y="202">답만</text>
<path class="line" d="M230,216 L314,216" marker-end="url(#al5)"/><text class="chip" x="272" y="202">전달</text><text class="chip" x="272" y="234">루프 끝</text>
<text class="chip" x="56" y="264">조수</text><text class="chip" x="200" y="264">심부름꾼</text><text class="chip" x="344" y="264">나</text>
</svg>
<ol class="steps">
<li>심부름꾼은 부탁이 있으면 실행하고 또 물어요</li>
<li>부탁 없는 답이면 심부름꾼이 루프를 끝내요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons">Claude Docs: Stop reasons</a></p>
</section>

<section class="slide">
<h3>실패해도 다음 바퀴에서 다른 방법을 써요</h3>
<svg class="dg" viewBox="0 0 400 330" role="img" aria-label="실패 뒤에도 루프가 이어지는 예시. 1바퀴에서 틀린 위치의 파일 읽기를 부탁해 파일 없음 오류를 받고, 오류가 책상에 올라간다. 2바퀴에서 파일 찾기를 부탁해 위치를 찾고, 그 위치가 책상에 올라간다. 3바퀴에서 찾은 파일 읽기를 부탁해 내용을 받는다">
<defs><marker id="al7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="318" rx="12"/>
<rect class="line" x="18" y="20" width="364" height="70" rx="12"/><text class="chip" x="200" y="36">1바퀴</text>
<rect class="kafka" x="30" y="48" width="150" height="32" rx="8"/><text class="chip" x="105" y="64">틀린 위치 읽기</text>
<path class="line" d="M184,64 L216,64" marker-end="url(#al7)"/>
<rect class="bad" x="220" y="48" width="150" height="32" rx="8"/><text class="chip" x="295" y="64">파일 없음</text>
<rect class="line" x="18" y="130" width="364" height="70" rx="12"/><text class="chip" x="200" y="146">2바퀴</text>
<rect class="kafka" x="30" y="158" width="150" height="32" rx="8"/><text class="chip" x="105" y="174">파일 찾기</text>
<path class="line" d="M184,174 L216,174" marker-end="url(#al7)"/>
<rect class="box" x="220" y="158" width="150" height="32" rx="8"/><text class="chip" x="295" y="174">위치를 찾음</text>
<rect class="line" x="18" y="240" width="364" height="70" rx="12"/><text class="chip" x="200" y="256">3바퀴</text>
<rect class="kafka" x="30" y="268" width="150" height="32" rx="8"/><text class="chip" x="105" y="284">찾은 파일 읽기</text>
<path class="line" d="M184,284 L216,284" marker-end="url(#al7)"/>
<rect class="new" x="220" y="268" width="150" height="32" rx="8"/><text class="chip" x="295" y="284">내용 받음</text>
<path class="line" d="M200,94 L200,126" marker-end="url(#al7)"/><text class="chip" x="260" y="110">오류도 책상에</text>
<path class="line" d="M200,204 L200,236" marker-end="url(#al7)"/><text class="chip" x="260" y="220">위치도 책상에</text>
</svg>
<ol class="steps">
<li>심부름꾼은 오류 내용도 결과로 올려요</li>
<li>조수는 읽고 다른 방법을 부탁할 수 있어요</li>
</ol>
<p class="more">실패를 결과로 돌려주는 방법은 <a href="{{ '/2026/12/05/tool-calling/' | relative_url }}">4편 tool calling</a>에서 봐요 · 참고: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls">Claude Docs: Handle tool calls</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>이럴 때 써요, 이럴 땐 안 써요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="왼쪽 이럴 때 써요 카드에는 몇 단계일지 몰라요, 결과를 검사할 수 있어요, 시간이 걸려도 돼요가 있고 오른쪽 이럴 땐 안 써요 카드에는 한 번 답하면 끝나요, 순서가 늘 같아요, 바로 답해야 해요가 있는 그림">
<rect class="line" x="6" y="6" width="190" height="238" rx="12"/>
<circle class="kafka" cx="101" cy="40" r="20"/><use class="ic" href="#i-check" x="89" y="28" width="24" height="24"/>
<text class="label center" x="101" y="80">이럴 때 써요</text>
<rect class="box" x="14" y="102" width="174" height="34" rx="8"/><text class="chip" x="101" y="119">몇 단계일지 몰라요</text>
<rect class="box" x="14" y="146" width="174" height="34" rx="8"/><text class="chip" x="101" y="163">결과를 검사할 수 있어요</text>
<rect class="box" x="14" y="190" width="174" height="34" rx="8"/><text class="chip" x="101" y="207">시간이 걸려도 돼요</text>
<rect class="line" x="204" y="6" width="190" height="238" rx="12"/>
<circle class="bad" cx="299" cy="40" r="20"/><use class="ic" href="#i-x" x="287" y="28" width="24" height="24"/>
<text class="label center" x="299" y="80">이럴 땐 안 써요</text>
<rect class="box" x="212" y="102" width="174" height="34" rx="8"/><text class="chip" x="299" y="119">한 번 답하면 끝나요</text>
<rect class="box" x="212" y="146" width="174" height="34" rx="8"/><text class="chip" x="299" y="163">순서가 늘 같아요</text>
<rect class="box" x="212" y="190" width="174" height="34" rx="8"/><text class="chip" x="299" y="207">바로 답해야 해요</text>
</svg>
<ol class="steps">
<li>루프는 한 번 답할 때보다 시간과 비용이 더 들어요</li>
<li>순서가 늘 같은 일은 코드로 정해 두면 일정해요</li>
</ol>
<p class="more">참고: <a href="https://www.anthropic.com/engineering/building-effective-agents">Anthropic: 에이전트를 쓸 때</a></p>
</section>

<section class="slide">
<h3>루프에는 멈출 상한을 미리 정해요</h3>
<svg class="dg" viewBox="0 0 400 220" role="img" aria-label="바퀴 수 상한을 3으로 정한 예시. 1바퀴, 2바퀴, 3바퀴는 돌고, 4바퀴는 심부름꾼이 막아 시작하지 않는다. 숫자는 설명용 예시다">
<defs><marker id="al10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="208" rx="12"/>
<text class="label center" x="200" y="28">바퀴 수 상한이 3일 때</text>
<circle class="new" cx="48" cy="80" r="22"/><text class="big" x="48" y="80">1</text>
<circle class="new" cx="112" cy="80" r="22"/><text class="big" x="112" y="80">2</text>
<circle class="new" cx="176" cy="80" r="22"/><text class="big" x="176" y="80">3</text>
<path class="line" d="M72,80 L88,80" marker-end="url(#al10)"/>
<path class="line" d="M136,80 L152,80" marker-end="url(#al10)"/>
<path class="line dash" d="M200,80 L240,80"/>
<circle class="bad blink" cx="256" cy="80" r="14"/><use class="ic" href="#i-x" x="245" y="69" width="22" height="22"/>
<circle class="box" cx="334" cy="80" r="22"/><text class="big" x="334" y="80">4</text>
<path class="line" d="M256,128 L256,100" marker-end="url(#al10)"/>
<circle class="new" cx="256" cy="154" r="24"/><use class="ic" href="#i-terminal" x="240" y="138" width="32" height="32"/><text class="big" x="256" y="196">심부름꾼</text>
<text class="alert" x="116" y="154">4바퀴를 막아요</text>
</svg>
<ol class="steps">
<li>개발자가 최대 바퀴 수(max_turns)를 정해요 (예시)</li>
<li>같은 실패를 되풀이해도 거기서 멈춰요</li>
<li>Claude Agent SDK(개발 도구)는 기본 제한이 없어요</li>
</ol>
<p class="more">비용 한도도 걸 수 있어요 · 참고: <a href="https://code.claude.com/docs/en/agent-sdk/agent-loop">Claude Agent SDK: How the agent loop works</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>상한에 걸려 멈추면 기록을 이어받아 해요</h3>
<svg class="dg" viewBox="0 0 400 292" role="img" aria-label="위 카드의 첫 번째 실행은 1, 2, 3바퀴를 돌고 상한에 걸려 답 없이 멈추며 대화 기록을 남긴다. 아래 카드의 두 번째 실행은 그 대화 기록을 이어받고 상한을 늘려 4, 5바퀴를 돌아 답을 내고 끝난다. 숫자는 설명용 예시다">
<defs><marker id="al11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="136" rx="12"/>
<text class="label center" x="200" y="26">첫 번째 실행: 상한 3</text>
<circle class="new" cx="44" cy="74" r="20"/><text class="big" x="44" y="74">1</text>
<circle class="new" cx="94" cy="74" r="20"/><text class="big" x="94" y="74">2</text>
<circle class="new" cx="144" cy="74" r="20"/><text class="big" x="144" y="74">3</text>
<circle class="bad" cx="194" cy="74" r="14"/><use class="ic" href="#i-x" x="183" y="63" width="22" height="22"/>
<text class="alert" x="120" y="122">답 없이 멈춰요</text>
<path class="line" d="M214,74 L298,74" marker-end="url(#al11)"/><text class="chip" x="256" y="58">저장해요</text>
<circle class="kafka" cx="332" cy="74" r="28"/><use class="ic" href="#i-archive" x="313" y="55" width="38" height="38"/><text class="chip" x="332" y="122">대화 기록</text>
<rect class="line" x="6" y="150" width="388" height="136" rx="12"/>
<text class="label center" x="200" y="170">두 번째 실행: 상한을 늘려요</text>
<circle class="kafka" cx="40" cy="222" r="24"/><use class="ic" href="#i-archive" x="24" y="206" width="32" height="32"/><text class="chip" x="48" y="268">대화 기록</text>
<path class="line" d="M66,222 L114,222" marker-end="url(#al11)"/><text class="chip" x="90" y="190">이어받기</text>
<circle class="new" cx="138" cy="222" r="20"/><text class="big" x="138" y="222">4</text>
<path class="line" d="M160,222 L180,222" marker-end="url(#al11)"/>
<circle class="new" cx="204" cy="222" r="20"/><text class="big" x="204" y="222">5</text>
<path class="line" d="M226,222 L292,222" marker-end="url(#al11)"/><text class="chip" x="259" y="206">답</text>
<circle class="new" cx="320" cy="222" r="26"/><use class="ic" href="#i-check" x="303" y="205" width="34" height="34"/><text class="chip" x="368" y="222">끝</text>
</svg>
<ol class="steps">
<li>상한에 걸리면 최종 답 없이 멈춰요 (숫자는 예시)</li>
<li>쌓인 대화 기록(session)은 실행한 컴퓨터에 저장돼요</li>
<li>개발자가 기록을 골라 상한을 늘려 실행해요</li>
</ol>
<p class="more">참고: <a href="https://code.claude.com/docs/en/agent-sdk/sessions">Claude Agent SDK: Sessions</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 처음부터 다시 시키면 안 되나요?</summary>
<p>A. 그래도 되지만 새 실행의 조수는 앞에서 읽은 파일과 결과를 몰라요. 대화 기록을 이어받으면 그 내용을 가진 채로 다음 일을 해요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>다 됐다는 답은 실제 결과로 확인해요</h3>
<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="다른 예시. 왼쪽 카드에서는 조수가 다 고쳤다고 답한다. 오른쪽 카드에서는 같은 일의 테스트를 돌려 보니 1개가 아직 실패한다">
<rect class="line" x="6" y="6" width="190" height="228" rx="12"/>
<text class="label center" x="101" y="30">조수의 답</text>
<circle class="kafka" cx="101" cy="94" r="40"/><use class="ic" href="#i-bot" x="75" y="68" width="52" height="52"/>
<rect class="box" x="30" y="162" width="142" height="36" rx="8"/><text class="chip" x="101" y="180">"다 고쳤어요"</text>
<rect class="line" x="204" y="6" width="190" height="228" rx="12"/>
<text class="label center" x="299" y="30">테스트 결과</text>
<circle class="bad blink" cx="299" cy="94" r="40"/><use class="ic" href="#i-flask-conical" x="273" y="68" width="52" height="52"/>
<rect class="bad" x="228" y="162" width="142" height="36" rx="8"/><text class="chip" x="299" y="180">1개 실패</text>
</svg>
<ol class="steps">
<li>조수는 일이 덜 됐는데도 끝낼 수 있어요</li>
<li>루프가 끝나면 사람이 테스트 결과를 확인해요</li>
</ol>
<p class="more">참고: <a href="https://www.anthropic.com/engineering/building-effective-agents">Anthropic: Building effective agents</a></p>
</section>
</div>

</div>
