// node scripts/language-song.mjs flow <곡> [요청 원문] · docs/rules/22-language-song.md
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { checkSong, songLengths } from './check-posts.mjs';

const root = resolve(import.meta.dirname, '..');
const files = ['01-concept.md', '02-song.md', '03-audio.md', '04-video.md', '05-review.md', '06-release.md'];
const number = i => files[i]?.slice(0, 2);
const scoped = ['03','04','06'];
const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const hash = data => createHash('sha256').update(data).digest('hex');
const required = value => typeof value === 'string' && value.trim().length > 0;

function mediaHash(path, stage) {
  const ext = stage === '03' ? /\.(wav|mp3|mp4|m4a|flac)$/i : /\.mp4$/i;
  assert(/^_motion\/[a-z0-9_-]+\/[^\\/:]+$/i.test(path) && ext.test(path), '프로젝트의 _motion/<폴더>/<파일> 경로 필요');
  const data = readFileSync(join(root, path));
  assert(data.length, '빈 미디어 파일');
  return hash(data);
}

function checkDraft(text) {
  const titles = text.split(/^### Title[ \t]*$/m).slice(1);
  assert(titles.length, '### Title 누락');
  for (const draft of titles) {
    assert(draft.split(/^#{1,3} /m)[0].trim(), '곡명 누락');
    const {ok, lengths} = checkSong(draft);
    assert(ok && lengths.length === 1, '안별 Styles 1~1,000자 필요');
    for (const key of ['Lyrics', 'Exclude Styles']) {
      const blocks = songLengths(draft, key);
      assert(blocks.length === 1 && blocks[0] > 0, key + ' 입력문 누락');
    }
    console.log('Styles', lengths[0] + '/1000자');
  }
}

function main(action, slug, ...args) {
  assert(/^[a-z0-9][a-z0-9_-]*$/.test(slug || ''), 'node scripts/language-song.mjs flow <곡> [요청 원문]');
  const songs = join(root, '_songs');
  // 1편은 제목을 바꾸기 전 폴더를 유지한다.
  if (slug === 'python' && existsSync(join(songs, 'python-keep-it-simple'))) slug = 'python-keep-it-simple';
  const folder = '_songs/' + slug;
  const dir = join(root, folder);
  const path = join(dir, 'language-song.json');
  const index = join(dir, 'index.md');
  const save = state => {
    writeFileSync(path + '.tmp', JSON.stringify(state, null, 2) + '\n');
    renameSync(path + '.tmp', path);
  };
  if (!existsSync(path)) {
    assert(action === 'flow' && args.length <= 1 && args.every(required), '먼저 flow ' + slug + ' 실행');
    assert(!existsSync(dir), '기존 곡 폴더입니다. 제작 기록을 확인하세요');
    const catalog = join(songs, 'index.md');
    const list = read(catalog);
    mkdirSync(dir);
    writeFileSync(index, '# ' + slug + '\n\n[진행 기록](language-song.json) · [곡 목록](../index.md)\n');
    if (!list.includes('](' + slug + '/index.md)')) appendFileSync(catalog, '\n- [' + slug + '](' + slug + '/index.md)\n');
    save({request:args[0] || slug, done:[], history:[]});
  }
  const p = JSON.parse(read(path));
  const [step, value, detail] = args;
  const n = p.done.length;
  const next = number(n);
  const result = i => join(dir, files[i]);
  const target = files.findIndex(f => f.startsWith(step + '-'));
  if (action === 'reopen') assert(target >= 0 && target <= n && args.length === 2 && required(value), 'reopen <곡> <현재 또는 완료 단계> "수정 이유"');
  for (const [i, item] of p.done.slice(0, action === 'reopen' ? target : n).entries()) {
    const message = files[i] + ' 또는 원본 변경. reopen ' + slug + ' ' + number(i) + ' "수정 이유"';
    assert(item.step === number(i) && existsSync(result(i)) && hash(read(result(i))) === item.hash, message);
    if (item.media) assert(existsSync(join(root,item.media)) && mediaHash(item.media, item.step) === item.sha256, message);
  }

  function reopen(i, reason) {
    const previous = p.done.splice(i).map((item, k) => ({
      ...item, text:existsSync(result(i+k)) ? read(result(i+k)) : null
    }));
    p.history.push({at:new Date().toISOString(), reason, previous, pending:p.pending});
    p.pending = {reason};
    save(p);
    console.log('재진입', number(i), reason);
  }
  if (action === 'reopen') return reopen(target, value);
  if (action === 'status' || action === 'flow' || action === 'resume') {
    if (action === 'flow') assert(!args.length || (args.length === 1 && step === p.request), '기존 곡과 다른 요청입니다. status로 확인하세요');
    if (action === 'resume' && args.length) {
      assert(next && step === next && scoped.includes(step) && args.length === 2 && required(value), 'resume <곡> <현재 단계 03·04·06> "요청 범위"');
      assert(!p.pending?.scope || p.pending.scope === value, '이미 배정된 범위입니다. resume <곡>으로 확인하세요');
      p.pending = {...p.pending, scope:value};
      save(p);
    }
    if (action === 'status') {
      console.log(slug, n + '/6', folder + '/index.md');
      for (const [i, item] of p.done.entries()) console.log(files[i], '·', item.session || '기존 기록', item.media || '');
      if (p.pending) console.log(p.pending);
      console.log('다음 단계', next || '완료');
      return;
    }
    if (!next) return console.log(slug, '6/6 완료. 변경 시 reopen 사용');
    if (scoped.includes(next) && !p.pending?.scope) {
      console.log('요청 대기 · resume ' + slug + ' ' + next + ' "요청 범위"', p.pending?.reason || '');
      return;
    }
    const rule = 'docs/rules/language-song/' + files[n];
    assert(existsSync(join(root, rule)), '지침 누락 ' + rule);
    console.log('새 세션 fork_turns="none" ·', rule);
    if (next === '05') console.log('검수 대상', p.done[3].media);
    else {
      console.log('요청', p.pending?.scope || p.request, p.pending?.reason || '');
      const inputs = [[], [0], [1], [0,1,2], [], []][n];
      for (const i of inputs) console.log('입력', folder + '/' + files[i]);
      if (next === '04' || next === '06') {
        console.log('원본', p.done[next === '04' ? 2 : 3].media);
        if (p.pending.approval) {
          console.log('승인 범위', p.pending.approval);
          console.log(next === '04' ? '렌더 명령' : '게시 명령', '· node scripts/language-song.mjs run', slug, next, '<실행파일> [인수...]');
        } else console.log(next === '04' ? '장면 제안만 · 제작 승인 대기' : '자료 준비만 · 외부 게시 금지');
      }
    }
    console.log('저장', folder + '/' + files[n]);
    return;
  }
  assert(next && step === next && required(value), '현재 단계 ' + (next || '완료') + ' · 단계 번호와 인수 확인');
  if (scoped.includes(step)) assert(p.pending?.scope, 'resume으로 요청 범위를 지정하세요');
  if (action === 'approve') {
    assert(['04','06'].includes(step) && args.length === 2 && !p.pending.approval, 'approve <곡> <04·06> "승인 원문"');
    p.pending.approval = value;
    save(p);
    return console.log('승인 기록', step, '· resume ' + slug);
  }
  if (action === 'run') {
    assert(['04','06'].includes(step) && p.pending.approval, '해당 단계의 제작 또는 공개 승인 필요');
    const command = spawnSync(value, args.slice(2), {stdio:'inherit'});
    if (command.error) throw command.error;
    assert(command.status === 0, '실행 실패 · 인계 전 결과 확인 필요');
    return;
  }
  assert(action === 'handoff' && args.length === (n < 2 ? 2 : 3), 'handoff <곡> <단계> <세션 ID> [원본 경로 또는 판정]');
  const used = item => item.session === value;
  assert(!p.done.some(used) && !p.history.some(h => h.previous.some(used)), '새 세션 ID가 필요합니다');
  const text = read(result(n));
  assert(text.trim(), '빈 결과 ' + files[n]);
  const item = {step, session:value, hash:hash(text), ...p.pending};
  if (step === '02') checkDraft(text);
  if (step === '03' || step === '04') {
    if (step === '04') assert(item.approval, '제작 승인 필요');
    item.media = detail.replaceAll('\\', '/');
    item.sha256 = mediaHash(item.media, step);
    if (step === '03') assert(text.toLowerCase().includes(item.sha256), '선택 음원 SHA-256 불일치');
  }
  if (step === '05') {
    assert(text.toLowerCase().includes(p.done[3].sha256), '검수 MP4 SHA-256 불일치');
    const verdict = text.trimEnd().split('\n').at(-1);
    assert((detail === 'pass' && verdict === '판정: 통과') || (detail === 'reject' && verdict === '판정: 반려'), '검수 마지막 줄과 pass/reject 확인');
  }
  if (step === '06') {
    assert(detail === 'prepare' || (detail === 'publish' && item.approval), 'prepare 또는 공개 승인 후 publish');
    item.mode = detail;
  }
  p.done.push(item);
  delete p.pending;
  if (!read(index).includes('](' + files[n] + ')')) appendFileSync(index, '\n- [' + step + '](' + files[n] + ')\n');
  if (step === '05' && detail === 'reject') return reopen(3, '05 반려 · 05-review.md 확인');
  save(p);
  console.log(step + ' 인계 완료 · 다음 단계', number(n+1) || '완료');
}

try { main(...process.argv.slice(2)); }
catch (e) { console.error(e.message); process.exitCode = 1; }
