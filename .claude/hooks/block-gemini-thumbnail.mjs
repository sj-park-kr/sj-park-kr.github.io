// PreToolUse 훅: 예전 Gemini(유료 API) 썸네일 스크립트 _motion/*/thumbnail*.mjs의 실행을 막는다.
let raw = '';
for await (const c of process.stdin) raw += c;
const { tool_input: input = {} } = JSON.parse(raw || '{}');

if (/\bnode\s+(?:["']?[^\s"';&|]*[\\/])?thumbnail[\w-]*\.mjs/.test(input.command ?? '')) {
  console.error('차단됨: 썸네일은 Gemini API가 아니라 Codex의 GPT 이미지로 만듭니다. docs/rules/12-youtube-video.md "썸네일 생성"을 따르세요.');
  process.exit(2);
}
