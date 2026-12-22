// node --test scripts/language-song.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const steps = ['01-concept','02-song','03-audio','04-video','05-review','06-release'];
const hash = text => createHash('sha256').update(text).digest('hex');
const block = (key, text) => '### ' + key + '\n\n```text\n' + text + '\n```\n';
const source = 'https://example.org/first';
const research = `- 반응 | ${source} | 처음 통과 | 안도
- 반응 | https://example.org/second | 여러 번 실패 | 좌절
- 근거 | https://doc.rust-lang.org/book/ | 소유권 검사
- 선정 | ${source} | 긴장이 풀리는 순간`;
const concept = `- 장면 | ${source} | 손을 놓는다`;
const draft = '### Title\nRust\n' + block('Lyrics','너와 나') + block('Styles','rock') + block('Exclude Styles','jazz') +
  `- 반영 | ${source} | 너와 나 | 둘이 함께여서 안심한다\n`;
const audio = '_motion/rust/final.mp3';
const video = '_motion/rust/final.mp4';
const review = `${hash('video')}
- 대조 | 00:01.5 | 너와 나 | 둘이 손을 맞잡는다 | 두 사람이 손을 맞잡았다
- 점검 | 인과 | 00:01 상대가 내민 손에 응답
- 점검 | 신체 | 00:01 서로 보며 오른손을 내밈
- 점검 | 접촉 | 00:02 맞닿은 뒤 손가락을 오므림
판정: 통과`;

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'song-'));
  t.after(() => rmSync(cwd, { recursive:true, force:true }));
  const put = (path, text) => writeFileSync(join(cwd, path), text);
  const dir = '_songs/rust/';
  const doc = (n, text) => put(dir + steps[n-1] + '.md', text);
  for (const path of ['scripts', '_songs', '_motion/rust', 'docs/rules/language-song']) mkdirSync(join(cwd, path), {recursive:true});
  cpSync(new URL('./language-song.mjs', import.meta.url), join(cwd, 'scripts/language-song.mjs'));
  // 곡 폴더만 격리하고 공용 검사기는 실제 의존성과 함께 불러온다.
  put('scripts/check-posts.mjs', `export * from ${JSON.stringify(new URL('./check-posts.mjs', import.meta.url).href)};`);
  for (const key of ['00-research', ...steps]) put('docs/rules/language-song/' + key + '.md', key);
  put('_songs/index.md', '# 곡 목록\n');
  const run = (pass, action, ...args) => {
    const r = spawnSync(process.execPath, ['scripts/language-song.mjs', action, 'rust', ...args], {cwd,encoding:'utf8'});
    assert.equal(r.status, pass ? 0 : 1, [action,...args,r.stderr,r.stdout].join(' '));
    return pass ? r.stdout : r.stderr;
  };
  const ok = run.bind(null, true);
  const fail = run.bind(null, false);
  const state = () => JSON.parse(readFileSync(join(cwd,dir,'language-song.json'),'utf8'));
  function start() {
    assert.match(ok('flow','숨은 의도'), /00-research/);
    put(dir + '00-research.md', research);
    ok('research','R');
    assert.match(ok('resume'), /01-concept/);
    doc(1, concept);
    ok('handoff','01','A');
    doc(2,draft);
  }
  function render() {
    start();
    ok('handoff','02','B');
    ok('resume','03','다운로드 음원');
    put(audio,'audio');
    doc(3,hash('audio'));
    ok('handoff','03','C',audio);
    ok('resume','04','뮤비');
    put(video,'video');
    doc(4,'제작자 메모');
    fail('handoff','04','D',video);
    ok('approve','04','이 장면으로 제작');
    ok('handoff','04','D',video);
    doc(5,review);
  }
  return {ok,fail,doc,start,render,state,put};
}

test('조사 원문과 선정 근거, 장면 출처, 안별 실제 가사를 대조한다', t => {
  const {ok,fail,doc,put,state} = fixture(t);
  const path = '_songs/rust/00-research.md';
  ok('flow');
  doc(1,concept);
  assert.match(fail('handoff','01','A'), /research/);
  for (const bad of [research.replace('second','first'), research.replace('안도',''), research.replace('근거','참고'),
    research.replace('선정 | ' + source,'선정 | https://example.org/other')]) {
    put(path,bad);
    fail('research','R');
  }
  put(path,research);
  ok('research','R');
  fail('handoff','01','R');
  doc(1,concept.replace('first','second'));
  fail('handoff','01','A');
  doc(1,concept);
  ok('handoff','01','A');
  for (const bad of [draft.replace('반영','해설'), draft.replace('first','second'), draft.replace('너와 나','다른 가사')]) {
    doc(2,draft + bad);
    assert.match(fail('handoff','02','B'), /반영/);
  }
  put(path,research + '\n변경');
  assert.match(fail('resume'), /reopen rust 01/);
  assert.match(fail('reopen','02','가사 수정'), /reopen rust 01/);
  put(path,research);
  ok('reopen','01','재조사');
  assert.equal(state().history[0].researchText,research);
  fail('research','R');
  ok('research','R2');
});

test('시작·재개, 순서와 세션 중복, 안별 가사·Styles·제외 항목', t => {
  const {start,ok,fail,doc,put} = fixture(t);
  start();
  assert.match(ok('flow'), /02-song/);
  fail('flow','다른 요청');
  fail('handoff','03','C',audio);
  fail('handoff','02','A');
  for (const bad of [draft.replace('rock','A'.repeat(1001)), draft.replace('너와 나',' '), draft.replace('Exclude Styles','제외')]) {
    doc(2, draft + bad);
    fail('handoff','02','B');
  }
  doc(2,draft.replace('rock','a'.repeat(1000)));
  ok('handoff','02','B');
  assert.match(ok('resume'),/요청 대기/);
  fail('handoff','03','C',audio);
  ok('resume','03','선택');
  doc(3,hash('audio'));
  fail('handoff','03','C','_motion/../final.mp3');
  fail('handoff','03','C',audio);
  put(audio,'audio');
  doc(3,hash('old'));
  fail('handoff','03','C',audio);
  doc(1,'변경');
  assert.match(fail('status'),/reopen rust 01/);
  fail('reopen','02','기획부터 변경');
  ok('reopen','01','콘셉트 수정');
  assert.match(ok('resume'),/콘셉트 수정/);
});

test('독립 검수에는 MP4만 넘기고 게시 승인은 제작 승인과 구분', t => {
  const {render,ok,fail,doc,state} = fixture(t);
  render();
  const brief = ok('resume');
  assert.match(brief,/final.mp4/);
  assert.match(brief,/화면을 보기 전/);
  assert.doesNotMatch(brief,/숨은 의도|04-video|제작자|03-audio|뮤비/);
  fail('handoff','05','D','pass');
  for (const bad of [review.replace('대조','메모'), review.replace('00:01.5','00:60'),
    review.replace('둘이 손을 맞잡는다',''), review.replace('두 사람이 손을 맞잡았다',''),
    ...['인과','신체','접촉'].map(kind => review.replace(kind,'기타'))]) {
    doc(5,bad);
    assert.match(fail('handoff','05','E','pass'), /대조 기록|점검 근거/);
  }
  doc(5,review);
  ok('handoff','05','E','pass');
  fail('handoff','06','F','prepare');
  ok('resume','06','표지');
  doc(6,'표지 완료');
  fail('run','06',process.execPath,'-e','process.exit(0)');
  fail('handoff','06','F','publish');
  ok('handoff','06','F','prepare');
  assert.match(ok('status'),/6\/6/);
  ok('reopen','06','예약 요청');
  ok('resume','06','예약');
  ok('approve','06','내일 7시 올려줘');
  fail('run','06',process.execPath,'-e','process.exit(1)');
  ok('run','06',process.execPath,'-e','process.exit(0)');
  doc(6,'예약 확인');
  ok('handoff','06','G','publish');
  assert.equal(state().history[0].previous[0].text,'표지 완료');
  assert.match(ok('flow'),/6\/6/);
});

test('반려 후 04 재진입, 검수본·원음 변경 및 재검 차단', t => {
  const {render,ok,fail,doc,state,put} = fixture(t);
  render();
  doc(5,hash('other') + '\n판정: 통과');
  fail('handoff','05','E','pass');
  doc(5,hash('video') + '\n판정: 반려');
  fail('handoff','05','E','pass');
  ok('handoff','05','E','reject');
  assert.match(ok('status'),/다음 단계 04/);
  assert.equal(state().history[0].previous.length,2);
  assert.match(ok('resume','04','수정'), /기존 승인 원문/);
  fail('handoff','04','F',video);
  ok('approve','04',state().history[0].previous[0].approval);
  fail('handoff','04','D',video);
  ok('handoff','04','F',video);
  doc(5,review);
  fail('handoff','05','E','pass');
  ok('handoff','05','G','pass');
  put(video,'changed');
  assert.match(fail('resume','06','표지'),/reopen rust 04/);
  put(audio,'changed');
  assert.match(fail('status'),/reopen rust 03/);
});
