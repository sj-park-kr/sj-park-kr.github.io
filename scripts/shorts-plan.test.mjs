// node --test scripts/shorts-plan.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import test from 'node:test';

const series = '쿠팡 물류센터';
const steps = ['question', 'principle', 'script', 'script-review', 'scenes', 'scene-review', 'script-approval'];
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
  function handoff(step, text = `${step} 인계 원문`) {
    const author = step.endsWith('-review') ? '검수자' : step === 'script-approval' ? '사용자' : '기획자';
    ok('handoff', step, author, draft(text));
  }
  function blocked() {
    assert.equal(check(), 1);
    fail(...run);
    assert.equal(existsSync(marker), false);
  }
  return { todo, run, marker, check, ok, fail, planning, records, draft, handoff, blocked };
}

test('시리즈 승인과 검증만으로는 회차 인계와 제작을 건너뛸 수 없다', t => {
  const { todo, ok, fail, run, draft, blocked } = fixture(t);
  fail('save');
  assert.match(ok('start', series, '1'), /save|목차|2단계/);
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
  const { todo, ok, fail } = fixture(t);
  ok('start', series, '1');
  for (const invalid of [outline.replace(series, '다른 시리즈'), outline.split('  2.')[0], outline.replace('  2.', '  1.')]) {
    todo(invalid);
    fail('save');
  }
});

test('인계 완료 후 다른 회차의 질문이 바뀌거나 목차가 사라지면 실행을 막는다', t => {
  const { todo, ok, fail, handoff, check, blocked } = fixture(t);
  todo(outline);
  ok('flow', series, '1');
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
  const {todo, ok, fail, draft, planning} = fixture(t);
  todo(outline);
  ok('flow', series, '1');
  ok('resume', '승인');
  const files = readdirSync(planning);
  ok('reopen', '메인', draft('5편 목차 복원 대기'));
  assert.match(ok('flow', series, '1'), /5편 목차 복원 대기/);
  fail('resume', '승인');
  for (const file of files) assert.ok(existsSync(join(planning, file)));
});

test('본편 하이라이트 부분만 요청한 쇼츠도 단편 기획과 검수를 거친다', t => {
  const { ok, fail, blocked } = fixture(t);
  fail('flow', '--single', '1', '하이라이트 쇼츠 시리즈로 만들어줘');
  ok('flow', '--single', '1', '하이라이트 부분만 쇼츠로 만들어줘.');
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
  const { todo, ok, fail, draft, records, blocked, run } = fixture(t);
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
  const { todo, ok, fail, draft, handoff, blocked, check, run, marker } = fixture(t);
  todo(outline);
  ok('flow', series, '2');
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
  const { todo, ok, fail, draft, handoff, records, planning, blocked, check } = fixture(t);
  todo(outline);
  ok('flow', series, '1');
  ok('resume', '승인');
  for (const step of steps) handoff(step);
  const original = records().map(path => [path, readFileSync(path, 'utf8')]);
  assert.equal(original.length, 5 + steps.length);
  assert.equal(ok('read', 'script').trim(), 'script 인계 원문');
  handoff('script', '대사 수정본');
  assert.equal(records().length, original.length + 1);
  for (const [path, text] of original) assert.equal(readFileSync(path, 'utf8'), text);
  const index = readFileSync(join(planning, 'index.md'), 'utf8');
  for (const path of records()) assert.ok(index.includes(basename(path)));
  assert.equal(ok('read', 'script').trim(), '대사 수정본');
  fail('read', 'script-review');
  fail('read', 'script-approval');
  assert.match(ok('status'), /다음 단계 script-review/);
  fail('handoff', 'scenes', '기획자', draft('장면'));
  blocked();
  for (const step of steps.slice(3)) handoff(step);
  assert.equal(check(), 0);
});

test('저장한 인계 본문이 수정되거나 삭제되면 검증과 제작을 막는다', t => {
  const { todo, ok, fail, handoff, records, check, blocked } = fixture(t);
  todo(outline);
  ok('flow', series, '1');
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
