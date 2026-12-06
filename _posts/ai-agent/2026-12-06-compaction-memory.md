---
layout: post
title: "압축과 memory는 왜 필요할까? 책상 정리와 메모로 이해하는 긴 작업 이어가기"
description: "그림으로 보는 에이전트의 압축(compaction)과 memory: 일이 길어져 context window가 차면 옛 기록을 요약으로 줄이는 법, 오래된 도구 결과만 지우는 법, 메모 파일로 압축 뒤에도 남기는 법, 언제 쓰고 무엇을 조심하는지를 동화책처럼 설명합니다."
date: 2026-12-06 09:00:00 +0900
series: ai-agent
episode: 8
summary: "책상(context window)이 차면 조수(LLM)가 옛 기록을 요약 쪽지로 줄여요. 요약에서 빠질 일은 책상 밖 메모 파일(memory)에 적어 두고 필요할 때 다시 읽어요."
---

<div class="lesson lesson-hierarchy storybook">

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<!-- 아이콘 원본: https://cdn.jsdelivr.net/npm/lucide-static@1.25.0/icons/ (ISC). 라이선스: assets/icons/LICENSE-lucide.txt. i-x=circle-x. -->
<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></symbol>
<symbol id="i-terminal" viewBox="0 0 24 24"><path d="M12 19h8"/><path d="m4 17 6-6-6-6"/></symbol>
<symbol id="i-file-text" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol>
<symbol id="i-sticky-note" viewBox="0 0 24 24"><path d="M21 9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z"/><path d="M15 3v5a1 1 0 0 0 1 1h5"/></symbol>
<symbol id="i-notebook-pen" viewBox="0 0 24 24"><path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/></symbol>
<symbol id="i-eraser" viewBox="0 0 24 24"><path d="M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21"/><path d="m5.082 11.09 8.828 8.828"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></symbol>
</defs>
</svg>

<div class="slide-group">
<h2 class="slide-group-title">문제: 일이 길어지면 책상이 차요</h2>

<div class="slide-with-question">
<section class="slide">
<h3>일이 길어질수록 책상이 빨리 차요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="책상 10칸이 차는 과정을 같은 기준으로 비교한 그림. 처음에는 파란 칸인 처음 목표 1칸만 차 있다. 4바퀴 뒤에는 목표 1칸과 바퀴마다 올라온 도구 결과 4칸이 차 있다. 9바퀴 뒤에는 목표 1칸과 도구 결과 9칸으로 10칸이 모두 차서 꽉 찬다. 칸 수와 바퀴 수는 설명용 예시다">
<rect class="line" x="6" y="6" width="388" height="238" rx="12"/>
<text class="label center" x="200" y="28">책상 10칸이 차는 모습 (예시)</text>
<text class="chip" x="50" y="66">처음</text><text class="chip" x="50" y="114">4바퀴 뒤</text><text class="chip" x="50" y="162">9바퀴 뒤</text>
<rect class="me" x="100" y="50" width="24" height="32" rx="3"/><rect class="line dash" x="127" y="50" width="24" height="32" rx="3"/><rect class="line dash" x="154" y="50" width="24" height="32" rx="3"/><rect class="line dash" x="181" y="50" width="24" height="32" rx="3"/><rect class="line dash" x="208" y="50" width="24" height="32" rx="3"/><rect class="line dash" x="235" y="50" width="24" height="32" rx="3"/><rect class="line dash" x="262" y="50" width="24" height="32" rx="3"/><rect class="line dash" x="289" y="50" width="24" height="32" rx="3"/><rect class="line dash" x="316" y="50" width="24" height="32" rx="3"/><rect class="line dash" x="343" y="50" width="24" height="32" rx="3"/>
<rect class="me" x="100" y="98" width="24" height="32" rx="3"/><rect class="box" x="127" y="98" width="24" height="32" rx="3"/><rect class="box" x="154" y="98" width="24" height="32" rx="3"/><rect class="box" x="181" y="98" width="24" height="32" rx="3"/><rect class="box" x="208" y="98" width="24" height="32" rx="3"/><rect class="line dash" x="235" y="98" width="24" height="32" rx="3"/><rect class="line dash" x="262" y="98" width="24" height="32" rx="3"/><rect class="line dash" x="289" y="98" width="24" height="32" rx="3"/><rect class="line dash" x="316" y="98" width="24" height="32" rx="3"/><rect class="line dash" x="343" y="98" width="24" height="32" rx="3"/>
<rect class="me" x="100" y="146" width="24" height="32" rx="3"/><rect class="box" x="127" y="146" width="24" height="32" rx="3"/><rect class="box" x="154" y="146" width="24" height="32" rx="3"/><rect class="box" x="181" y="146" width="24" height="32" rx="3"/><rect class="box" x="208" y="146" width="24" height="32" rx="3"/><rect class="box" x="235" y="146" width="24" height="32" rx="3"/><rect class="box" x="262" y="146" width="24" height="32" rx="3"/><rect class="box" x="289" y="146" width="24" height="32" rx="3"/><rect class="box" x="316" y="146" width="24" height="32" rx="3"/><rect class="box" x="343" y="146" width="24" height="32" rx="3"/>
<text class="small" x="200" y="204">파란 칸은 처음 목표, 회색 칸은 도구 결과</text>
<text class="alert" x="200" y="228">9바퀴 뒤에는 책상이 꽉 차요 (예시)</text>
</svg>
<ol class="steps">
<li>심부름꾼(에이전트 프로그램)이 한 바퀴(부탁 한 번과 실행)마다 결과를 올려요</li>
<li>결과는 조수(LLM)의 책상(context window)에 쌓여요</li>
<li>가득 차기 전에 줄여야 일을 이어 가요</li>
</ol>
<p class="more">책상의 한도는 <a href="{{ '/2026/12/05/context-window/' | relative_url }}">3편 context window</a> · 바퀴는 <a href="{{ '/2026/12/05/agent-loop/' | relative_url }}">5편 agent loop</a>에서 봐요 · 참고: <a href="https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents">Anthropic: Effective context engineering</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 책상을 더 크게 하면 안 돼요?</summary>
<p>A. 책상 크기는 모델마다 한도가 정해져 있어요. 큰 책상도 글이 많이 쌓이면 조수의 정확도가 떨어질 수 있어요. 자세한 건 3편에서 봐요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>오래된 기록을 빼면 처음 목표도 같이 빠져요</h3>
<svg class="dg" viewBox="0 0 400 300" role="img" aria-label="왼쪽 책상에는 1 목표 로그인 고치기, 2 파일 내용, 3 테스트 로그, 4 고친 내용이 꽉 차 있고 아래 칸에서 조수는 목표를 안다. 오른쪽은 심부름꾼이 가장 오래된 1 목표를 빼고 새 결과 5를 올려 2, 3, 4, 5만 남은 책상이고, 아래 칸에 빠진 목표가 책상 밖에 따로 있어 조수는 목표를 모른다">
<rect class="line" x="6" y="6" width="190" height="210" rx="12"/>
<text class="label center" x="101" y="28">책상이 꽉 찼어요</text>
<rect class="me" x="18" y="46" width="166" height="34" rx="7"/><text class="chip" x="101" y="63">① 목표: 로그인 고치기</text>
<rect class="box" x="18" y="88" width="166" height="34" rx="7"/><text class="chip" x="101" y="105">② 파일 내용</text>
<rect class="box" x="18" y="130" width="166" height="34" rx="7"/><text class="chip" x="101" y="147">③ 테스트 로그</text>
<rect class="box" x="18" y="172" width="166" height="34" rx="7"/><text class="chip" x="101" y="189">④ 고친 내용</text>
<rect class="line" x="6" y="224" width="190" height="70" rx="12"/>
<circle class="kafka" cx="44" cy="259" r="18"/><use class="ic" href="#i-bot" x="32" y="247" width="24" height="24"/><text class="chip" x="128" y="259">목표를 알아요</text>
<rect class="line" x="204" y="6" width="190" height="210" rx="12"/>
<text class="label center" x="299" y="28">심부름꾼이 ①을 빼요</text>
<rect class="box" x="216" y="46" width="166" height="34" rx="7"/><text class="chip" x="299" y="63">② 파일 내용</text>
<rect class="box" x="216" y="88" width="166" height="34" rx="7"/><text class="chip" x="299" y="105">③ 테스트 로그</text>
<rect class="box" x="216" y="130" width="166" height="34" rx="7"/><text class="chip" x="299" y="147">④ 고친 내용</text>
<rect class="kafka" x="216" y="172" width="166" height="34" rx="7"/><text class="chip" x="299" y="189">⑤ 새 결과</text>
<rect class="line" x="204" y="224" width="190" height="70" rx="12"/>
<rect class="line dash" x="216" y="232" width="166" height="26" rx="7"/><text class="chip" x="299" y="245">빠진 목표</text>
<circle class="bad" cx="236" cy="276" r="14"/><use class="ic" href="#i-bot" x="226" y="266" width="20" height="20"/><text class="alert" x="324" y="276">목표를 몰라요</text>
</svg>
<ol class="steps">
<li>오래된 기록부터 빼는 방법이 있어요 (빼기)</li>
<li>가장 오래된 기록은 보통 처음 맡긴 목표예요</li>
<li>빠진 기록은 조수가 읽지 못해요</li>
</ol>
<p class="more">앞 대화를 빼는 앱은 <a href="{{ '/2026/12/05/context-window/' | relative_url }}">3편</a>에서 봤어요 · 참고: <a href="https://code.claude.com/docs/en/how-claude-code-works#when-context-fills-up">Claude Code: When context fills up</a></p>
</section>

<details class="origin">
<summary>더 알아보기: 누가 왜 만들었을까?</summary>
<p>2025년 9월 29일 Anthropic이 오래된 도구 결과를 지우는 기능(context editing)과 파일로 적어 두는 도구(memory tool)를 내놓았어요. 압축(compaction)은 그 뒤에 문서화됐어요. 2026년 12월 기준 압축과 지우기는 베타(아직 바뀔 수 있는 시험 기능)예요.</p>
<p>참고: <a href="https://claude.com/blog/context-management">Anthropic: Managing context on the Claude Developer Platform</a> · <a href="https://platform.claude.com/docs/en/build-with-claude/compaction">Claude Docs: Compaction</a></p>
</details>
</div>

<div class="slide-group">
<h2 class="slide-group-title">줄이기: 책상 위 글을 줄여요</h2>

<section class="slide">
<h3>압축은 옛 기록을 요약 쪽지로 바꿔요</h3>
<svg class="dg" viewBox="0 0 400 256" role="img" aria-label="왼쪽 압축 전 책상에는 1 목표, 2 파일 내용, 3 테스트 로그, 4 고친 내용, 5 새 질문이 가득 차 있다. 오른쪽 압축 뒤 책상에는 1부터 4까지 대신 조수가 쓴 요약 쪽지 한 장이 있고 남은 자리가 생기고 5 새 질문이 그대로 있다">
<defs><marker id="cp1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="174" height="244" rx="12"/>
<text class="label center" x="93" y="28">압축 전</text>
<rect class="me" x="18" y="44" width="150" height="32" rx="7"/><text class="chip" x="93" y="60">① 목표</text>
<rect class="box" x="18" y="84" width="150" height="32" rx="7"/><text class="chip" x="93" y="100">② 파일 내용</text>
<rect class="box" x="18" y="124" width="150" height="32" rx="7"/><text class="chip" x="93" y="140">③ 테스트 로그</text>
<rect class="box" x="18" y="164" width="150" height="32" rx="7"/><text class="chip" x="93" y="180">④ 고친 내용</text>
<rect class="kafka" x="18" y="204" width="150" height="32" rx="7"/><text class="chip" x="93" y="220">⑤ 새 질문</text>
<path class="line" d="M184,130 L216,130" marker-end="url(#cp1)"/><text class="chip" x="200" y="114">압축</text>
<rect class="line" x="220" y="6" width="174" height="244" rx="12"/>
<text class="label center" x="307" y="28">압축 뒤</text>
<rect class="new" x="232" y="44" width="150" height="72" rx="7"/><use class="ic" href="#i-sticky-note" x="244" y="62" width="30" height="30"/><text class="big" x="330" y="72">요약 쪽지</text><text class="small" x="330" y="98">조수가 쓴 글</text>
<rect class="line dash" x="232" y="124" width="150" height="72" rx="7"/><text class="chip" x="307" y="160">남은 자리</text>
<rect class="kafka" x="232" y="204" width="150" height="32" rx="7"/><text class="chip" x="307" y="220">⑤ 새 질문</text>
</svg>
<ol class="steps">
<li>조수(LLM)가 옛 기록을 읽고 요약을 써요</li>
<li>옛 기록 대신 요약이 책상에 올라가요</li>
<li>줄어든 만큼 책상에 빈자리가 생겨요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/build-with-claude/compaction">Claude Docs: Compaction</a> · <a href="https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents">Anthropic: Effective context engineering</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>책상이 차면 심부름꾼이 요약을 시켜요</h3>
<svg class="dg" viewBox="0 0 400 430" role="img" aria-label="책상, 심부름꾼, 조수의 순서 그림. 1 심부름꾼이 책상이 한도에 닿았는지 확인해 알아챈다. 2 심부름꾼이 옛 기록도 함께 보내며 조수에게 요약을 부탁한다. 3 조수가 요약 쪽지를 써서 심부름꾼에게 준다. 4 심부름꾼이 쪽지를 책상에 올리고 옛 기록은 책상에서 빠진다. 5 심부름꾼이 조수에게 이어서 묻는다">
<defs><marker id="cp2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="418" rx="12"/>
<path class="line dash" d="M190,96 L190,402"/>
<path class="line dash" d="M330,96 L330,402"/>
<circle class="new" cx="190" cy="40" r="24"/><use class="ic" href="#i-terminal" x="174" y="24" width="32" height="32"/><circle class="kafka" cx="330" cy="40" r="24"/><use class="ic" href="#i-bot" x="314" y="24" width="32" height="32"/>
<text class="big" x="190" y="80">심부름꾼</text><text class="big" x="330" y="80">조수</text>
<rect class="line" x="12" y="20" width="88" height="388" rx="12"/>
<text class="big" x="56" y="50">책상</text>
<rect class="new" x="18" y="298" width="76" height="32" rx="7"/><text class="chip" x="56" y="314">요약 쪽지</text>
<rect class="line dash" x="18" y="338" width="76" height="30" rx="7"/><text class="chip" x="56" y="353">빠진 기록</text>
<path class="line" d="M184,150 L104,150" marker-end="url(#cp2)"/><text class="chip" x="144" y="137">① 한도 확인</text>
<path class="line" d="M194,206 L324,206" marker-end="url(#cp2)"/><text class="chip" x="259" y="193">② 요약을 부탁해요</text><text class="small" x="259" y="224">옛 기록도 함께</text>
<path class="line" d="M326,262 L196,262" marker-end="url(#cp2)"/><text class="chip" x="261" y="249">③ 쪽지를 써요</text>
<path class="line" d="M186,314 L104,314" marker-end="url(#cp2)"/><text class="chip" x="145" y="301">④ 올려요</text>
<path class="line" d="M194,376 L324,376" marker-end="url(#cp2)"/><text class="chip" x="259" y="363">⑤ 이어서 물어요</text>
<circle class="packet" r="5"><animateMotion dur="7s" repeatCount="indefinite" path="M184,150 L104,150 M194,206 L324,206 M326,262 L196,262 M186,314 L104,314 M194,376 L324,376"/></circle>
</svg>
<ol class="steps">
<li>이 그림은 심부름꾼이 한도를 알아채 요약을 시켜요</li>
<li>조수가 쓴 쪽지가 옛 기록 자리에 들어가요</li>
<li>API가 한도를 알아채 요약까지 하는 방식도 있어요 (API: 심부름꾼이 조수를 부를 때 쓰는 모델 회사의 창구)</li>
</ol>
<p class="more">API는 <a href="{{ '/2026/12/05/context-window/' | relative_url }}">3편</a> · 참고: <a href="https://platform.claude.com/docs/en/build-with-claude/compaction-on-demand">Claude Docs: Compaction on demand</a> · <a href="https://platform.claude.com/docs/en/build-with-claude/compaction-threshold">API가 하는 방식</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 요약을 쓰는 데도 비용이 드나요?</summary>
<p>A. 네, 요약을 쓰는 호출도 다른 요청처럼 토큰 요금이 들어요. 요약이 책상에 올라간 뒤에는 이후 요청에 실리는 글이 줄어요.</p>
</details>
</aside>
</div>

<div class="slide-with-question">
<section class="slide">
<h3>요약 쪽지에서는 자세한 것이 빠질 수 있어요</h3>
<svg class="dg" viewBox="0 0 400 232" role="img" aria-label="왼쪽 옛 기록 예시에는 내린 결정, 안 풀린 오류, 도구 결과 원문, 목표의 세부 조건이 있다. 오른쪽 요약 쪽지 예시에는 내린 결정과 안 풀린 오류가 남겨지고, 도구 결과 원문과 목표의 세부 조건으로 가는 선은 쪽지에 닿기 전에 끊겨 빠진다. 오른쪽 아래 두 칸은 비어 있다">
<defs><marker id="cp3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="220" rx="12"/>
<rect class="line" x="16" y="16" width="160" height="200" rx="12"/>
<text class="label center" x="96" y="36">옛 기록 (예시)</text>
<rect class="box" x="26" y="50" width="140" height="34" rx="7"/><text class="chip" x="96" y="67">내린 결정</text>
<rect class="box" x="26" y="92" width="140" height="34" rx="7"/><text class="chip" x="96" y="109">안 풀린 오류</text>
<rect class="bad" x="26" y="134" width="140" height="34" rx="7"/><text class="chip" x="96" y="151">도구 결과 원문</text>
<rect class="bad" x="26" y="176" width="140" height="34" rx="7"/><text class="chip" x="96" y="193">목표의 세부 조건</text>
<rect class="line" x="224" y="16" width="160" height="200" rx="12"/>
<text class="label center" x="304" y="36">요약 쪽지 (예시)</text>
<rect class="new" x="234" y="50" width="140" height="34" rx="7"/><text class="chip" x="304" y="67">내린 결정</text>
<rect class="new" x="234" y="92" width="140" height="34" rx="7"/><text class="chip" x="304" y="109">안 풀린 오류</text>
<rect class="line dash" x="234" y="134" width="140" height="34" rx="7"/>
<rect class="line dash" x="234" y="176" width="140" height="34" rx="7"/>
<path class="line" d="M170,67 L220,67" marker-end="url(#cp3)"/><text class="chip" x="200" y="53">남겨요</text>
<path class="line" d="M170,109 L220,109" marker-end="url(#cp3)"/><text class="chip" x="200" y="95">남겨요</text>
<path class="line dash" d="M170,151 L194,151"/><circle class="bad" cx="206" cy="151" r="10"/><use class="ic" href="#i-x" x="198" y="143" width="16" height="16"/><text class="chip" x="200" y="137">빠져요</text>
<path class="line dash" d="M170,193 L194,193"/><circle class="bad" cx="206" cy="193" r="10"/><use class="ic" href="#i-x" x="198" y="185" width="16" height="16"/><text class="chip" x="200" y="179">빠져요</text>
</svg>
<ol class="steps">
<li>요약은 길이를 줄이려고 일부를 버려요</li>
<li>무엇을 남길지는 조수가 골라요</li>
<li>사람이 요약을 시킬 때 남길 것을 적어 줄 수 있어요</li>
</ol>
<p class="more">참고: <a href="https://code.claude.com/docs/en/how-claude-code-works#when-context-fills-up">Claude Code(코딩 에이전트): /compact로 남길 것 정하기</a> · <a href="https://platform.claude.com/docs/en/build-with-claude/compaction-on-demand#write-your-own-summarization-prompt">Claude Docs: 요약 지시문(instructions)</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 요약이 틀리거나 빠뜨리면 어떡해요?</summary>
<p>A. 빠진 내용은 조수가 몰라요. 남길 것을 직접 알려 주거나 메모 파일에 적어 두는 방법이 있어요.</p>
</details>
</aside>
</div>

<section class="slide">
<h3>지우기는 API가 오래된 도구 결과를 지워요</h3>
<svg class="dg" viewBox="0 0 400 372" role="img" aria-label="위 카드는 심부름꾼이 가진 전체 기록으로 목표와 도구 결과 1부터 4까지가 모두 있다. 1 심부름꾼이 전부 API에 보내고 2 API가 한도에 닿으면 오래된 도구 결과를 지운다. 3 API가 줄인 글을 조수의 책상에 보낸다. 아래 카드의 조수의 책상에는 목표, 지웠다는 표시 두 개, 도구 결과 3과 4가 있고 지운 칸은 높이가 낮다. 4 조수가 줄어든 책상을 읽는다. 심부름꾼의 전체 기록은 그대로다">
<defs><marker id="cp4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="84" rx="12"/>
<text class="label center" x="200" y="24">심부름꾼이 가진 전체 기록</text>
<rect class="me" x="19" y="40" width="66" height="34" rx="6"/><text class="chip" x="52" y="57">목표</text>
<rect class="box" x="91" y="40" width="66" height="34" rx="6"/><text class="chip" x="124" y="57">결과 1</text>
<rect class="box" x="163" y="40" width="66" height="34" rx="6"/><text class="chip" x="196" y="57">결과 2</text>
<rect class="box" x="235" y="40" width="66" height="34" rx="6"/><text class="chip" x="268" y="57">결과 3</text>
<rect class="box" x="307" y="40" width="66" height="34" rx="6"/><text class="chip" x="340" y="57">결과 4</text>
<path class="line" d="M52,94 L52,120" marker-end="url(#cp4)"/><text class="chip" x="130" y="108">① 전부 보내요</text>
<circle class="box" cx="52" cy="146" r="22"/><use class="ic" href="#i-eraser" x="37" y="131" width="30" height="30"/><text class="big" x="102" y="146">API</text><text class="chip" x="262" y="146">② 한도에 닿으면 지워요</text>
<path class="line" d="M52,172 L52,198" marker-end="url(#cp4)"/><text class="chip" x="140" y="186">③ 줄인 글을 보내요</text>
<rect class="line" x="6" y="202" width="388" height="88" rx="12"/>
<text class="label center" x="200" y="220">조수의 책상</text>
<rect class="me" x="19" y="234" width="66" height="34" rx="6"/><text class="chip" x="52" y="251">목표</text>
<rect class="line dash" x="91" y="241" width="66" height="20" rx="6"/><text class="small" x="124" y="251">지웠어요</text>
<rect class="line dash" x="163" y="241" width="66" height="20" rx="6"/><text class="small" x="196" y="251">지웠어요</text>
<rect class="box" x="235" y="234" width="66" height="34" rx="6"/><text class="chip" x="268" y="251">결과 3</text>
<rect class="box" x="307" y="234" width="66" height="34" rx="6"/><text class="chip" x="340" y="251">결과 4</text>
<path class="line" d="M52,294 L52,318" marker-end="url(#cp4)"/><text class="chip" x="140" y="308">④ 조수가 읽어요</text>
<circle class="kafka" cx="52" cy="342" r="20"/><use class="ic" href="#i-bot" x="39" y="329" width="26" height="26"/><text class="big" x="110" y="342">조수</text>
</svg>
<ol class="steps">
<li>지우기(context editing)는 도구 결과만 대상이에요</li>
<li>한도에 닿은 걸 API가 알아채고 지워요</li>
<li>요약과 달리 남은 글은 원문 그대로예요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/build-with-claude/context-editing">Claude Docs: Context editing</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">메모: 책상 밖에 적어 두어요</h2>

<section class="slide">
<h3>메모 파일(memory)은 대화가 끝나도 남는 글이에요</h3>
<svg class="dg" viewBox="0 0 400 336" role="img" aria-label="위 왼쪽 오늘 대화의 책상에서 일하는 중이고 위 오른쪽 새 대화의 책상은 비어 있다. 가운데 심부름꾼이 오늘 책상의 적을 글을 받아 아래 책상 밖의 메모 파일에 저장하고, 나중에 파일을 읽어 새 대화의 책상에 올린다. 책상 밖은 심부름꾼이 정한 저장소이고 예는 폴더와 DB다">
<defs><marker id="cp5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="10" y="10" width="180" height="100" rx="12"/>
<text class="label center" x="100" y="32">오늘 대화의 책상</text>
<rect class="box" x="26" y="52" width="148" height="44" rx="8"/><text class="chip" x="100" y="74">일하는 중</text>
<rect class="line" x="210" y="10" width="180" height="100" rx="12"/>
<text class="label center" x="300" y="32">새 대화의 책상</text>
<rect class="line dash" x="226" y="52" width="148" height="44" rx="8"/><text class="chip" x="300" y="74">비어 있어요</text>
<circle class="new" cx="200" cy="148" r="22"/><use class="ic" href="#i-terminal" x="185" y="133" width="30" height="30"/><text class="chip" x="200" y="188">심부름꾼</text>
<path class="line" d="M100,114 L178,138" marker-end="url(#cp5)"/><text class="chip" x="66" y="144">적을 글</text>
<path class="line" d="M222,138 L300,114" marker-end="url(#cp5)"/><text class="chip" x="334" y="144">올려요</text>
<rect class="line" x="10" y="204" width="380" height="122" rx="12"/>
<path class="line" d="M184,194 L184,226" marker-end="url(#cp5)"/><text class="chip" x="150" y="204">저장</text>
<path class="line" d="M216,226 L216,194" marker-end="url(#cp5)"/><text class="chip" x="252" y="204">읽어요</text>
<circle class="box" cx="200" cy="248" r="22"/><use class="ic" href="#i-notebook-pen" x="185" y="233" width="30" height="30"/><text class="chip" x="200" y="288">메모 파일 (예: 폴더, DB)</text>
<text class="label center" x="200" y="314">책상 밖: 심부름꾼이 정한 저장소</text>
<circle class="packet" r="5"><animateMotion dur="6s" repeatCount="indefinite" path="M100,114 L178,138 M184,194 L184,226 M216,226 L216,194 M222,138 L300,114"/></circle>
</svg>
<ol class="steps">
<li>메모 파일은 책상 밖, 심부름꾼이 정한 저장소에 남아요</li>
<li>심부름꾼이 글을 파일에 저장하고 읽어 와요</li>
<li>새 대화에서도 파일을 읽어 이어 가요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool">Claude Docs: Memory tool</a> · <a href="https://code.claude.com/docs/en/how-claude-code-works#work-with-sessions">Claude Code: 세션은 서로 독립이에요</a></p>
</section>

<section class="slide">
<h3>조수가 부탁하면 심부름꾼이 메모 파일에 적어요</h3>
<svg class="dg" viewBox="0 0 400 352" role="img" aria-label="조수, 심부름꾼, 메모 파일의 순서 그림. 1 조수가 심부름꾼에게 메모 쓰기를 부탁하고 2 심부름꾼이 책상 밖의 메모 파일에 저장하고 3 심부름꾼이 조수에게 저장했다고 알린다. 메모 파일 progress.md 예시에는 목표 로그인 고치기, 끝난 일 읽기와 고치기, 다음 일 다시 테스트가 적혀 있다">
<defs><marker id="cp6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="340" rx="12"/>
<path class="line dash" d="M60,96 L60,240"/>
<path class="line dash" d="M200,96 L200,240"/>
<path class="line dash" d="M340,96 L340,240"/>
<circle class="kafka" cx="60" cy="40" r="24"/><use class="ic" href="#i-bot" x="44" y="24" width="32" height="32"/><circle class="new" cx="200" cy="40" r="24"/><use class="ic" href="#i-terminal" x="184" y="24" width="32" height="32"/><circle class="box" cx="340" cy="40" r="24"/><use class="ic" href="#i-notebook-pen" x="324" y="24" width="32" height="32"/>
<text class="big" x="60" y="80">조수</text><text class="big" x="200" y="80">심부름꾼</text><text class="big" x="340" y="80">메모 파일</text>
<path class="line" d="M64,140 L194,140" marker-end="url(#cp6)"/><text class="chip" x="130" y="127">① 메모 쓰기 부탁</text>
<path class="line" d="M204,186 L334,186" marker-end="url(#cp6)"/><text class="chip" x="270" y="173">② 파일에 저장</text>
<path class="line" d="M196,232 L66,232" marker-end="url(#cp6)"/><text class="chip" x="131" y="219">③ 저장했어요</text>
<rect class="box" x="216" y="252" width="170" height="84" rx="8"/><text class="mono" x="301" y="268">progress.md (예시)</text><text class="chip" x="301" y="290">목표: 로그인 고치기</text><text class="chip" x="301" y="308">끝: 읽기·고치기</text><text class="chip" x="301" y="326">다음: 다시 테스트</text>
<circle class="packet" r="5"><animateMotion dur="5s" repeatCount="indefinite" path="M64,140 L194,140 M204,186 L334,186 M196,232 L66,232"/></circle>
</svg>
<ol class="steps">
<li>조수가 일하다 진행 상황을 적어 달라고 부탁해요</li>
<li>조수는 책상이 비워져도 이어 가려고 미리 적어 달라고 해요</li>
<li>심부름꾼이 파일을 만들고 저장해요</li>
</ol>
<p class="more">부탁이 오가는 방법은 <a href="{{ '/2026/12/05/tool-calling/' | relative_url }}">4편 tool calling</a>에서 봐요 · 참고: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool">Claude Docs: Memory tool</a></p>
</section>

<section class="slide">
<h3>압축으로 책상이 바뀐 뒤에도 메모를 읽어요</h3>
<svg class="dg" viewBox="0 0 400 470" role="img" aria-label="조수, 심부름꾼, 메모 파일, 압축 뒤 조수의 책상의 순서 그림. 책상에는 메모 파일부터 보라는 지시문과 요약 쪽지가 있다. 1 조수가 지시문대로 심부름꾼에게 메모 읽기를 부탁하고 2 심부름꾼이 메모 파일을 읽고 3 메모 파일이 내용을 돌려주고 4 심부름꾼이 그 내용을 책상에 올려 끝난 일 읽기와 고치기, 다음 일 다시 테스트가 책상에 놓인다. 내용은 설명용 예시다">
<defs><marker id="cp7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="458" rx="12"/>
<path class="line dash" d="M60,96 L60,310"/>
<path class="line dash" d="M200,96 L200,282"/>
<path class="line dash" d="M340,96 L340,260"/>
<circle class="kafka" cx="60" cy="40" r="24"/><use class="ic" href="#i-bot" x="44" y="24" width="32" height="32"/><circle class="new" cx="200" cy="40" r="24"/><use class="ic" href="#i-terminal" x="184" y="24" width="32" height="32"/><circle class="box" cx="340" cy="40" r="24"/><use class="ic" href="#i-notebook-pen" x="324" y="24" width="32" height="32"/>
<text class="big" x="60" y="80">조수</text><text class="big" x="200" y="80">심부름꾼</text><text class="big" x="340" y="80">메모 파일</text>
<path class="line" d="M64,140 L194,140" marker-end="url(#cp7)"/><text class="chip" x="130" y="127">① 메모 읽기 부탁</text><text class="small" x="130" y="158">지시문대로</text>
<path class="line" d="M204,196 L334,196" marker-end="url(#cp7)"/><text class="chip" x="270" y="183">② 파일을 읽어요</text>
<path class="line" d="M336,252 L206,252" marker-end="url(#cp7)"/><text class="chip" x="270" y="239">③ 내용을 돌려줘요</text>
<path class="line" d="M200,282 L200,306" marker-end="url(#cp7)"/><text class="chip" x="290" y="296">④ 책상에 올려요</text>
<rect class="line" x="14" y="310" width="372" height="148" rx="12"/><text class="label" x="26" y="330">조수의 책상 (압축 뒤)</text>
<rect class="box" x="24" y="340" width="352" height="32" rx="8"/><text class="chip" x="200" y="356">지시문: 메모부터 봐요</text>
<rect class="new" x="24" y="380" width="352" height="32" rx="8"/><text class="chip" x="200" y="396">요약 쪽지</text>
<rect class="kafka" x="24" y="420" width="172" height="30" rx="8"/><text class="chip" x="110" y="435">끝: 읽기·고치기</text><rect class="kafka" x="204" y="420" width="172" height="30" rx="8"/><text class="chip" x="290" y="435">다음: 다시 테스트</text>
<circle class="packet" r="5"><animateMotion dur="7s" repeatCount="indefinite" path="M64,140 L194,140 M204,196 L334,196 M336,252 L206,252 M200,282 L200,306"/></circle>
</svg>
<ol class="steps">
<li>API가 지시문에 '메모 파일부터 봐요'를 넣어 둬요</li>
<li>조수가 지시문대로 메모 읽기를 부탁해요</li>
<li>읽은 메모로 요약에서 빠진 일을 되찾아요</li>
</ol>
<p class="more">지시문은 <a href="{{ '/2026/12/05/context-window/' | relative_url }}">3편 context window</a> · 참고: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool#prompting-guidance">Claude Docs: Memory tool 지시문</a> · <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool#using-with-compaction">Memory tool과 압축</a></p>
</section>
</div>

<div class="slide-group">
<h2 class="slide-group-title">판단: 언제 쓰고 무엇을 조심해요?</h2>

<section class="slide">
<h3>줄이는 범위에 맞는 방법을 골라요</h3>
<svg class="dg" viewBox="0 0 400 270" role="img" aria-label="왼쪽 책상 예시에는 위에서부터 처음 목표, 질문과 답, 도구 결과 1, 2, 3이 있다. 오른쪽 세 막대는 줄이는 범위다. 압축 막대는 다섯 칸 전부, 지우기 막대는 도구 결과 세 칸만, 빼기 막대는 가장 오래된 위 두 칸을 덮는다">
<rect class="line" x="6" y="6" width="388" height="258" rx="12"/>
<text class="label center" x="103" y="28">책상 (예시)</text>
<rect class="me" x="18" y="44" width="170" height="32" rx="7"/><text class="chip" x="103" y="60">처음 목표</text>
<rect class="box" x="18" y="84" width="170" height="32" rx="7"/><text class="chip" x="103" y="100">질문과 답</text>
<rect class="box" x="18" y="124" width="170" height="32" rx="7"/><text class="chip" x="103" y="140">도구 결과 1</text>
<rect class="box" x="18" y="164" width="170" height="32" rx="7"/><text class="chip" x="103" y="180">도구 결과 2</text>
<rect class="box" x="18" y="204" width="170" height="32" rx="7"/><text class="chip" x="103" y="220">도구 결과 3</text>
<rect class="box" x="222" y="44" width="16" height="192" rx="5"/><text class="chip" x="230" y="28">압축</text><text class="chip" x="230" y="252">전부 요약</text>
<rect class="box" x="288" y="124" width="16" height="112" rx="5"/><text class="chip" x="296" y="28">지우기</text><text class="chip" x="296" y="252">결과만</text>
<rect class="box" x="354" y="44" width="16" height="72" rx="5"/><text class="chip" x="362" y="28">빼기</text><text class="chip" x="362" y="252">앞부터</text>
</svg>
<ol class="steps">
<li>대화 전체가 길면 압축을 골라요</li>
<li>도구 결과만 길면 지우기를 골라요</li>
<li>다음 대화에도 필요하면 메모 파일에 적어요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/build-with-claude/compaction">Claude Docs: Compaction</a> · <a href="https://platform.claude.com/docs/en/build-with-claude/context-editing">Context editing</a></p>
</section>

<section class="slide">
<h3>메모 파일의 관리는 개발자 몫이에요</h3>
<svg class="dg" viewBox="0 0 400 206" role="img" aria-label="개발자가 정해 두지 않으면 생기는 일 예시. 메모 파일 크기 제한이 없으면 읽을 때 책상이 다시 찬다. 오래 안 쓴 메모 삭제가 없으면 낡은 메모를 읽는다. 민감한 정보 빼고 쓰기가 없으면 민감한 정보가 파일에 남는다">
<defs><marker id="cp9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="194" rx="12"/>
<text class="label center" x="200" y="28">개발자가 정해 두지 않으면</text>
<rect class="box" x="14" y="46" width="148" height="36" rx="8"/><text class="chip" x="88" y="64">메모 파일 크기 제한</text>
<path class="line" d="M166,64 L204,64" marker-end="url(#cp9)"/><text class="chip" x="185" y="50">없으면</text>
<rect class="bad" x="208" y="46" width="178" height="36" rx="8"/><text class="chip" x="297" y="64">읽을 때 책상이 다시 차요</text>
<rect class="box" x="14" y="94" width="148" height="36" rx="8"/><text class="chip" x="88" y="112">오래 안 쓴 메모 삭제</text>
<path class="line" d="M166,112 L204,112" marker-end="url(#cp9)"/><text class="chip" x="185" y="98">없으면</text>
<rect class="bad" x="208" y="94" width="178" height="36" rx="8"/><text class="chip" x="297" y="112">낡은 메모를 읽어요</text>
<rect class="box" x="14" y="142" width="148" height="36" rx="8"/><text class="chip" x="88" y="160">민감한 정보 빼고 쓰기</text>
<path class="line" d="M166,160 L204,160" marker-end="url(#cp9)"/><text class="chip" x="185" y="146">없으면</text>
<rect class="bad" x="208" y="142" width="178" height="36" rx="8"/><text class="chip" x="297" y="160">민감한 정보가 파일에 남아요</text>
</svg>
<ol class="steps">
<li>조수는 부탁만 하고 파일은 심부름꾼이 읽고 써요</li>
<li>크기·삭제·민감한 정보 규칙은 개발자가 정해야 해요</li>
</ol>
<p class="more">참고: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool#security-considerations">Claude Docs: Memory tool 보안 고려사항</a></p>
</section>

<div class="slide-with-question">
<section class="slide">
<h3>꼭 지킬 규칙은 규칙 파일에 적어요</h3>
<svg class="dg" viewBox="0 0 400 250" role="img" aria-label="위아래 두 카드 비교. 위 카드에서는 사람이 적은 규칙 파일을 심부름꾼이 대화마다 읽어 조수의 책상에 올린다. 아래 카드에서는 조수가 적은 메모 파일을 심부름꾼이 조수에게 부탁받으면 읽어 조수의 책상에 올린다">
<defs><marker id="cp8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="line" x="6" y="6" width="388" height="112" rx="12"/>
<text class="label center" x="200" y="26">규칙 파일: 사람이 적어요</text>
<circle class="me" cx="50" cy="68" r="22"/><use class="ic" href="#i-file-text" x="35" y="53" width="30" height="30"/><text class="chip" x="50" y="104">규칙 파일</text>
<path class="line" d="M76,68 L142,68" marker-end="url(#cp8)"/><text class="chip" x="109" y="54">대화마다</text>
<circle class="new" cx="168" cy="68" r="22"/><use class="ic" href="#i-terminal" x="153" y="53" width="30" height="30"/><text class="chip" x="168" y="104">심부름꾼</text>
<path class="line" d="M194,68 L252,68" marker-end="url(#cp8)"/><text class="chip" x="223" y="54">올려요</text>
<rect class="line" x="258" y="44" width="124" height="48" rx="10"/><text class="chip" x="320" y="68">조수의 책상</text>
<rect class="line" x="6" y="126" width="388" height="112" rx="12"/>
<text class="label center" x="200" y="146">메모 파일: 조수가 적어요</text>
<circle class="box" cx="50" cy="188" r="22"/><use class="ic" href="#i-notebook-pen" x="35" y="173" width="30" height="30"/><text class="chip" x="50" y="224">메모 파일</text>
<path class="line dash" d="M76,188 L142,188" marker-end="url(#cp8)"/><text class="chip" x="109" y="174">부탁받으면</text>
<circle class="new" cx="168" cy="188" r="22"/><use class="ic" href="#i-terminal" x="153" y="173" width="30" height="30"/><text class="chip" x="168" y="224">심부름꾼</text>
<path class="line dash" d="M194,188 L252,188" marker-end="url(#cp8)"/><text class="chip" x="223" y="174">올려요</text>
<rect class="line" x="258" y="164" width="124" height="48" rx="10"/><text class="chip" x="320" y="188">조수의 책상</text>
</svg>
<ol class="steps">
<li>요약에서 빠지면 곤란한 규칙을 사람이 적어요</li>
<li>심부름꾼이 대화마다 규칙을 책상에 올려요</li>
<li>메모 파일은 조수가 부탁해야 올라와요</li>
</ol>
<p class="more">참고: <a href="https://code.claude.com/docs/en/memory">Claude Code(코딩 에이전트): CLAUDE.md는 사람이 적는 규칙 파일</a></p>
</section>
<aside class="author-questions" aria-label="초보 독자 질문 목록">
<details class="author-question">
<summary>초보 독자 Q. 규칙 파일도 압축되면 사라져요?</summary>
<p>A. Claude Code는 압축한 뒤 프로젝트 맨 위의 CLAUDE.md를 다시 읽어 책상에 올려요. 대화 중에만 한 말은 요약에서 빠질 수 있어요.</p>
</details>
</aside>
</div>
</div>

</div>
