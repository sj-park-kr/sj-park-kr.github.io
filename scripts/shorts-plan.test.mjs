// node --test scripts/shorts-plan.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const series = '쿠팡 물류센터';
const steps = ['question', 'principle', 'script', 'script-review', 'scenes', 'scene-review', 'script-approval'];
const discovery = '더 먼 선반을 골라도 전체 이동 거리는 줄어요.';
const scriptText = `첫 질문\n${discovery}\n마지막 답`;
const reason = `- 시청 이유 | 한 곳에 모으면 빠르다 | 여러 곳에 나누면 덜 걷는다 | 가장 가까운 선반이 항상 유리할까? | ${discovery} | 다음 상품이 어디 있느냐에 따라 고르는 선반이 바뀌어.`;
const review = `- 첫 대사 | 첫 질문 | 왜 나눌까?
${reason}
- 흐름 | 왜 나눌까? | 동선 분리 | 덜 걷는다 | 선반을 비교한다
- 연결 1-2 | 한 곳에 몰리면? | 동선을 나눈다.
- 마지막 대사 | 마지막 답 | 도입의 사례로 돌아간다.
판정: 통과`;
const scenes = `> 첫 질문\n화면 설명\n> ${discovery}\n> 마지막 답`;
const sceneReview = '- 장면 대조 | 선반에서 두 갈래로 나누는 장면\n판정: 통과';
const evidence = `- 유튜브 댓글 | https://youtu.be/sample | 한 상품을 여러 곳에 두면 더 헷갈리지 않나요?
- 블로그 댓글 | 미확인 | 로그인 필요
- 커뮤니티 | https://example.org/posts/42 | 같은 상품이 다른 선반에도 있던데 왜 그런가요?
- 뉴스 | 미확인 | 창고 배치 관련 보도를 찾지 못함
- 실제 질문 | https://youtu.be/sample | 여러 선반에 같은 상품을 나눠 두는 이유는?
- 선정 이유 | 창고 위치에 대한 두 질문을 같은 사례로 설명한다.`;
const outline = `- [ ] ${series} (총 2편)
  1. 같은 상품을 왜 나눠 둘까?
  2. 어떤 순서로 담을까?
`;

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'shorts-plan-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const dir of ['scripts', 'docs', '_motion']) mkdirSync(join(cwd, dir));
  const script = 'scripts/shorts-plan.mjs';
  copyFileSync(new URL('./shorts-plan.mjs', import.meta.url), join(cwd, script));
  const todo = text => writeFileSync(join(cwd, 'docs/todo.md'), text);
  todo('');

  function cli(success, ...args) {
    const result = spawnSync(process.execPath, [script, 'coupang-01', ...args], { cwd, encoding: 'utf8' });
    assert.ifError(result.error);
    assert.equal(result.signal, null);
    const output = result.stdout + result.stderr;
    assert.equal(result.status === 0, success, `${args.join(' ')}\n${output}`);
    return output;
  }

  const marker = join(cwd, '실행 결과.txt');
  const run = ['run', process.execPath, '-e', "require('node:fs').writeFileSync(process.argv[1], process.argv[2])", marker, '승인 후 실행'];
  const check = () => spawnSync(process.execPath, ['--input-type=module', '-e',
    "import {requirePlan} from './scripts/shorts-plan.mjs'; requirePlan('_motion/coupang-01')"], {cwd}).status;
  const ok = (...args) => cli(true, ...args);
  const fail = (...args) => cli(false, ...args);
  const planning = join(cwd, '_motion/coupang-01/planning');
  const records = (pattern = /\.md$/) => readdirSync(planning)
    .filter(name => name !== 'index.md' && pattern.test(name))
    .map(name => join(planning, name));
  function draft(text) {
    const file = join(cwd, '인계 원문.md');
    writeFileSync(file, text);
    return file;
  }
  const defaults = {question:`question 인계 원문\n${reason}`, script:scriptText, 'script-review':review, scenes, 'scene-review':sceneReview};
  function handoff(step, text = defaults[step] ?? `${step} 인계 원문`) {
    const author = step.endsWith('-review') ? '검수자' : step === 'script-approval' ? '사용자' : '기획자';
    ok('handoff', step, author, draft(text));
  }
  function research() {
    ok('research', '조사자', draft(evidence));
  }
  function start(episode = '1') {
    ok('start', series, episode);
    research();
    ok('flow', series, episode);
  }
  function blocked() {
    assert.equal(check(), 1);
    fail(...run);
    assert.equal(existsSync(marker), false);
  }
  return { cwd, todo, run, marker, check, ok, fail, planning, records, draft, handoff, blocked, research, start };
}

test('댓글 조사와 선정 이유가 있어야 목차를 저장하며 재검토 때도 확인한다', t => {
  const {todo, ok, fail, draft, records, research} = fixture(t);
  todo(outline);
  assert.match(ok('flow', series, '1'), /다음 단계 research/);
  ok('note', '조사자', draft('예상 질문과 기술 자료'));
  fail('save');
  fail('resume', '승인');
  for (const invalid of [
    '예상 질문만 있음', evidence.replace('유튜브 댓글', '실사용 영상'),
    evidence.replace('커뮤니티', '특허'), evidence.replace('선정 이유', '기타'),
    evidence.replace('뉴스', '논문'), evidence.replace('https://youtu.be/sample', '링크 없음'),
    evidence.replace('실제 질문', '예상 질문'), evidence.replace('실제 질문 | https://youtu.be/sample', '실제 질문 | https://example.org/patent'),
  ]) fail('research', '조사자', draft(invalid));
  assert.equal(records(/-research\.md$/).length, 0);
  research();
  ok('save');
  const [file] = records(/-research\.md$/);
  writeFileSync(file, '수정');
  fail('resume', '승인');
  ok('reopen', '메인', draft('질문 변경'));
  fail('save');
  ok('research', '조사자', draft(evidence.replace('미확인 | 로그인 필요', 'https://example.org/blog | 위치가 왜 다르죠?').replace(/^- 커뮤니티 .+$/m, '')));
  ok('save');
  ok('resume', '승인');
});

test('시리즈 승인과 검증만으로는 회차 인계와 제작을 건너뛸 수 없다', t => {
  const { todo, ok, fail, run, draft, blocked, research } = fixture(t);
  fail('save');
  assert.match(ok('start', series, '1'), /research/);
  research();
  fail('save');
  todo(outline);
  fail('approve', '승인합니다');
  ok('save');
  fail('approve');
  fail('verify');
  fail(...run);
  ok('approve', '이 목차로 승인합니다');
  fail(...run);
  ok('verify');
  fail('run');
  fail('handoff', 'question', '기획자', draft('질문'));
  blocked();
  ok('run', 'brief');
  blocked();
});

test('다른 시리즈, 누락된 회차, 중복 번호는 저장하지 않는다', t => {
  const { todo, ok, fail, research } = fixture(t);
  ok('start', series, '1');
  research();
  for (const invalid of [outline.replace(series, '다른 시리즈'), outline.split('  2.')[0], outline.replace('  2.', '  1.')]) {
    todo(invalid);
    fail('save');
  }
});

test('인계 완료 후 다른 회차의 질문이 바뀌거나 목차가 사라지면 실행을 막는다', t => {
  const { todo, ok, fail, handoff, check, blocked, start } = fixture(t);
  todo(outline);
  start();
  ok('resume', '승인합니다');
  for (const step of steps) handoff(step);
  assert.equal(check(), 0);
  todo(outline.replace('어떤 순서로 담을까?', '배송은 언제 시작할까?'));
  blocked();
  fail('verify');
  todo('');
  blocked();
});

test('다른 세션에서 재개하면 이전 목차 대신 재검토 사유를 보여 준다', t => {
  const {todo, ok, fail, draft, planning, start} = fixture(t);
  todo(outline);
  start();
  ok('resume', '승인');
  const files = readdirSync(planning);
  ok('reopen', '메인', draft('5편 목차 복원 대기'));
  assert.match(ok('flow', series, '1'), /5편 목차 복원 대기/);
  fail('resume', '승인');
  for (const file of files) assert.ok(existsSync(join(planning, file)));
});

test('시청 이유 다섯 항목과 새 발견을 보여 주는 대본 원문이 필요하다', t => {
  const { todo, start, ok, fail, draft, handoff } = fixture(t);
  todo(outline);
  start();
  ok('resume', '승인');
  for (const body of ['질문만', reason.replace(discovery, ''), reason.replace('한 곳에 모으면 빠르다', '여러 곳에 나누면 덜 걷는다')]) {
    assert.match(fail('handoff', 'question', '기획자', draft(body)), /시청 이유/);
  }
  for (const step of steps.slice(0, 3)) handoff(step);
  for (const body of [review.replace(reason, ''), review.replace(discovery, '없는 대사'), review.replace(discovery, '마지막 답')]) {
    assert.match(fail('handoff', 'script-review', '검수자', draft(body)), /시청 이유/);
  }
  handoff('script-review');
});

test('본편 하이라이트 부분만 요청한 쇼츠도 단편 기획과 검수를 거친다', t => {
  const { ok, fail, blocked, handoff } = fixture(t);
  fail('flow', '--single', '1', '하이라이트 쇼츠 시리즈로 만들어줘');
  assert.match(ok('flow', '--single', '1', '하이라이트 부분만 쇼츠로 만들어줘.'), /다음 단계 approve/);
  ok('resume', '승인');
  handoff('question', '원곡 구간');
  handoff('principle');
  handoff('script');
  handoff('script-review', review.replace(reason, ''));
  blocked();
});

test('알 수 없는 명령과 잘못된 회차는 거절한다', t => {
  const { fail } = fixture(t);
  fail('unknown');
  fail('start', series);
  fail('start', series, '0');
  fail('start', series, '1x');
  fail('flow', '--single', '1', '쿠팡 쇼츠 1편 만들어줘');
});

test('목차가 없어도 메모를 보존하고 승인 원문 한 개로 회차와 예고만 넘긴다', t => {
  const { todo, ok, fail, draft, records, blocked, run, research } = fixture(t);
  ok('flow', series, '1');
  research();
  fail('flow', series, '1');
  ok('note', '조사자', draft('최초 조사 결과'));
  const [note] = records(/-note\.md$/);
  assert.match(readFileSync(note, 'utf8'), /최초 조사 결과/);
  assert.match(ok('status'), /조사자[\s\S]*다음 단계 save/);
  fail('approve', '승인합니다');
  todo(outline);
  assert.match(ok('flow', series, '1'), /approve/);
  blocked();
  fail('flow', series, '2');
  fail('resume');
  fail('resume', '승인', ...run.slice(1));
  const result = ok('resume', '이 목차로 진행해');
  assert.match(result, /3\/5[\s\S]*4\/5[\s\S]*5\/5/);
  assert.match(result, /어떤 순서로 담을까/);
  assert.match(ok('status'), /다음 단계 question/);
  assert.deepEqual(records(/-note\.md$/), [note]);
  assert.equal(records(/-(start|save|approve|verify|run)\.md$/).length, 5);
  assert.match(readFileSync(records(/-approve\.md$/)[0], 'utf8'), /이 목차로 진행해/);
  blocked();
  todo(outline.replace('담을까', '꺼낼까'));
  fail('status');
  ok('save');
  fail('run', 'brief');
});

test('마지막 회차도 일곱 인계가 모두 필요하며 제작 명령은 실패 후 재시도할 수 있다', t => {
  const { todo, ok, fail, draft, handoff, blocked, check, run, marker, start } = fixture(t);
  todo(outline);
  start('2');
  assert.match(ok('resume', '승인'), /next: null/);
  fail('handoff', 'question', '기획자', draft(' \n'));
  fail('handoff', 'question', '', draft('질문'));
  fail('handoff', 'question', '기획자', 'missing.md');
  fail('handoff', 'principle', '기획자', draft('원리'));
  for (const step of steps.slice(0, -1)) handoff(step);
  blocked();
  handoff('script-approval');
  assert.equal(check(), 0);
  fail('run', process.execPath, '-e', 'process.exit(1)');
  ok(...run);
  assert.equal(readFileSync(marker, 'utf8'), '승인 후 실행');
});

test('대사 재인계는 이전 기록을 보존하고 대사 검수부터 다시 요구한다', t => {
  const { todo, ok, fail, draft, handoff, records, planning, blocked, check, start } = fixture(t);
  todo(outline);
  start();
  ok('resume', '승인');
  for (const step of steps) handoff(step);
  const original = records().map(path => [path, readFileSync(path, 'utf8')]);
  assert.equal(original.length, 6 + steps.length);
  assert.equal(ok('read', 'script').trim(), scriptText);
  handoff('script', scriptText.replace('마지막 답', '대사 수정본'));
  assert.equal(records().length, original.length + 1);
  for (const [path, text] of original) assert.equal(readFileSync(path, 'utf8'), text);
  const index = readFileSync(join(planning, 'index.md'), 'utf8');
  for (const path of records()) assert.ok(index.includes(basename(path)));
  assert.equal(ok('read', 'script').trim(), scriptText.replace('마지막 답', '대사 수정본'));
  fail('read', 'script-review');
  fail('read', 'script-approval');
  assert.match(ok('status'), /다음 단계 script-review/);
  fail('handoff', 'scenes', '기획자', draft('장면'));
  blocked();
  const revised = review.replace('마지막 답','대사 수정본');
  for (const body of ['통과', review, revised.replace('첫 질문','다른 질문'), revised.replace('도입의 사례로 돌아간다.', ''),
    revised.replace('통과','반려'), revised.replace('1-2','1-3'), revised.replace(/^- 연결 .+$/m,''), revised.replace('흐름','기타')]) {
    fail('handoff', 'script-review', '검수자', draft(body));
  }
  fail('handoff', 'script-review', '기획자', draft(revised));
  handoff('script-review', revised);
  assert.match(ok('status'), /도입의 사례로 돌아간다/);
  fail('handoff', 'scenes', '기획자', draft(scenes));
  handoff('scenes', scenes.replace('마지막 답','대사 수정본'));
  fail('handoff', 'scene-review', '검수자', draft('판정: 통과'));
  fail('handoff', 'scene-review', '다른 사람', draft(sceneReview));
  handoff('scene-review');
  handoff('script-approval');
  assert.equal(check(), 0);
});

test('AI 뉴스 회차, 공개 승인, 당일 출처, 최종본 변경을 새 업로드 전에 검사한다', async t => {
  const {cwd, todo, ok, fail, research, draft, handoff, records} = fixture(t);
  const slug = 'coupang-01';
  const dir = join(cwd, '_motion', slug);
  const posts = join(cwd, '_posts/ai-news');
  mkdirSync(posts, {recursive:true});
  writeFileSync(join(posts,'2026-01-01-first.md'), '---\nseries: ai-news\nepisode: 1\n---\n');
  const index = n => writeFileSync(join(cwd,'_motion/index.md'), `- [${slug}/](${slug}/index.md) AI 뉴스 ${n}편 · 미공개`);
  todo(outline);
  ok('start', series, '1');
  research();
  for (const n of [1,3]) {
    index(n);
    assert.match(fail('save'), /중복 또는 누락/);
  }
  index(2);
  assert.match(ok('save'), /AI 뉴스 2편/);
  ok('resume','웅');
  fail('handoff','question','기획자',draft('AI 뉴스 1편\n' + reason));
  handoff('question','AI 뉴스 2편\n' + reason);
  for (const step of steps.slice(1)) handoff(step);
  const {requireRelease, packageHash, requirePlan} = await import(pathToFileURL(join(cwd,'scripts/shorts-plan.mjs')));
  const files = ['video.mp4', 'youtube.md', 'thumbnail.png', slug + '.srt'];
  const put = (name, content = name) => writeFileSync(join(dir, name), content);
  for (const name of files) put(name);
  const data = () => [readFileSync(join(dir,files[0])), readFileSync(join(dir,files[1]), 'utf8')];
  const verify = () => requireRelease(dir, ...data());
  const hash = packageHash(dir, requirePlan(dir), ...data());
  const today = new Date(Date.now()+9*3600e3).toISOString().slice(0,10);
  const facts = today + ' | https://example.org/news | 출시일·단가·요금제 일치';
  assert.throws(verify, /공개 승인/);
  fail('release', hash, '', facts);
  fail('release', '다른 버전', '업로드', facts);
  fail('release', hash, '업로드');
  fail('release', hash, '업로드', facts.replace(today,'2020-01-01'));
  fail('release', hash, '업로드', facts.replace('https://',''));
  ok('release', hash, '업로드', facts);
  assert.equal(verify(), 2);
  const approvedThumbnail = readFileSync(join(dir, 'thumbnail.png'));
  put('thumbnail.png', '수정');
  assert.equal(requireRelease(dir, ...data(), approvedThumbnail), 2);
  put('thumbnail.png');
  assert.throws(() => requireRelease(dir, ...data(), Buffer.from('수정')), /업로드 파일/);
  assert.match(ok('status'), /공개 승인 기록/);
  for (const name of files) {
    put(name, '수정');
    assert.throws(verify, /업로드 파일/);
    put(name);
  }
  writeFileSync(join(cwd,'_motion/index.md'), '');
  assert.throws(verify, /공개 회차 변경/);
  index(2);
  writeFileSync(records(/-release\.md$/)[0], '수정');
  assert.throws(verify, /인계 파일 변경/);
  handoff('script-approval');
  assert.throws(verify, /공개 승인/);
  writeFileSync(join(cwd,'_motion/index.md'), '');
  ok('save');
  ok('resume','승인');
  for (const step of steps) handoff(step);
  ok('release',packageHash(dir, requirePlan(dir), ...data()),'업로드해줘');
  assert.equal(verify(), null);
});

test('저장한 인계 본문이 수정되거나 삭제되면 검증과 제작을 막는다', t => {
  const { todo, ok, fail, handoff, records, check, blocked, start } = fixture(t);
  todo(outline);
  start();
  ok('resume', '승인');
  handoff('question');
  const [question] = records(/-question\.md$/);
  for (const step of steps.slice(1)) handoff(step);
  const text = readFileSync(question, 'utf8');
  assert.match(text, /question 인계 원문/);
  writeFileSync(question, text.replace('원문', '수정'));
  fail('read', 'question');
  fail('status');
  blocked();
  writeFileSync(question, text);
  assert.equal(check(), 0);
  rmSync(question);
  fail('read', 'principle');
  blocked();
});
