// node scripts/language-song.mjs flow <곡> [요청 원문] · docs/rules/22-language-song.md
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { checkSong, songBlocks } from './check-posts.mjs';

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

function rows(text, label) {
  return text.split('\n').filter(line => line.startsWith('- ' + label + ' |'))
    .map(line => line.split('|').slice(1).map(s => s.trim()));
}

function checkResearch(text) {
  const valid = url => /^https?:\/\/\S+$/.test(url) && URL.canParse(url);
  const reactions = new Set(rows(text, '반응').filter(([url, event, feeling]) =>
    valid(url) && event && feeling).map(([url]) => url));
  assert(reactions.size >= 2, '실제 반응 원문 URL 두 곳과 각각의 상황·감정 필요');
  assert(rows(text, '근거').some(([url, fact]) => valid(url) && !reactions.has(url) && fact), '별도 공식 근거 URL과 동작 조건 필요');
  const picks = rows(text, '선정');
  assert(picks.length && picks.every(([url, why]) => reactions.has(url) && why), '반응 원문 URL과 선정 이유 필요');
  return picks.map(([url]) => url);
}

function checkDraft(text, sources) {
  const titles = text.split(/^### Title[ \t]*$/m).slice(1);
  assert(titles.length, '### Title 누락');
  for (const draft of titles) {
    assert(draft.split(/^#{1,3} /m)[0].trim(), '곡명 누락');
    const {ok, lengths} = checkSong(draft);
    assert(ok && lengths.length === 1, '안별 Styles 1~1,000자 필요');
    const lyrics = songBlocks(draft, 'Lyrics');
    const exclude = songBlocks(draft, 'Exclude Styles');
    assert(lyrics.length === 1 && lyrics[0], 'Lyrics 입력문 누락');
    assert(exclude.length === 1 && exclude[0], 'Exclude Styles 입력문 누락');
    const lines = lyrics[0].split('\n').map(s => s.trim());
    const links = rows(draft.replace(/^```[^\n]*\n[\s\S]*?^```[ \t]*$/gm, ''), '반영');
    assert(links.length && links.every(([url, line, why]) =>
      sources.includes(url) && line && !line.startsWith('[') && lines.includes(line) && why),
      '안별 반영 기록에 장면 출처 URL, Lyrics에 있는 가사 한 줄, 반영 이유 필요');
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
  const researchPath = join(dir, '00-research.md');
  const research = p.done[0]?.research || p.pending?.research;
  function checkSession(id) {
    const used = item => item.session === id || item.research?.session === id;
    assert(research?.session !== id && !p.done.some(used) &&
      !p.history.some(h => h.pending?.research?.session === id || h.previous.some(used)), '새 세션 ID가 필요합니다');
  }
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
    const researchText = i === 0 && research && existsSync(researchPath) ? read(researchPath) : undefined;
    p.history.push({at:new Date().toISOString(), reason, previous, pending:p.pending, researchText});
    p.pending = {reason};
    save(p);
    console.log('재진입', number(i), reason);
  }
  if (research && !(action === 'reopen' && target === 0)) {
    assert(existsSync(researchPath) && hash(read(researchPath)) === research.hash, '조사 변경 · reopen ' + slug + ' 01 "수정 이유"');
  }
  if (action === 'reopen') return reopen(target, value);
  if (action === 'research') {
    assert(!n && !research && args.length === 1 && required(step), '기획 전 research <곡> <새 세션 ID> 필요');
    checkSession(step);
    const body = read(researchPath);
    const sources = checkResearch(body);
    p.pending = {...p.pending, research:{session:step, hash:hash(body), sources}};
    if (!read(index).includes('](00-research.md)')) appendFileSync(index, '\n- [사용자 반응 조사](00-research.md)\n');
    save(p);
    return console.log('조사 완료 · resume', slug);
  }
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
      if (research) console.log('00-research.md ·', research.session);
      for (const [i, item] of p.done.entries()) console.log(files[i], '·', item.session || '기존 기록', item.media || '');
      if (p.pending) {
        const {research, ...pending} = p.pending;
        if (Object.keys(pending).length) console.log(pending);
      }
      console.log('다음 단계', !n && !research ? 'research' : next || '완료');
      return;
    }
    if (!next) return console.log(slug, '6/6 완료. 변경 시 reopen 사용');
    if (!n && !research) {
      assert(existsSync(join(root, 'docs/rules/language-song/00-research.md')), '조사 지침 누락');
      console.log('새 세션 fork_turns="none" · docs/rules/language-song/00-research.md');
      console.log('요청', p.request, p.pending?.reason || '');
      return console.log('저장', folder + '/00-research.md · research', slug, '<세션 ID>');
    }
    if (next === '02' && !research) return console.log('기존 기획에 조사 없음 · reopen ' + slug + ' 01 "반응 조사"');
    if (scoped.includes(next) && !p.pending?.scope) {
      console.log('요청 대기 · resume ' + slug + ' ' + next + ' "요청 범위"', p.pending?.reason || '');
      return;
    }
    const rule = 'docs/rules/language-song/' + files[n];
    assert(existsSync(join(root, rule)), '지침 누락 ' + rule);
    console.log('새 세션 fork_turns="none" ·', rule);
    if (next === '05') console.log('검수 대상', p.done[3].media, '· 화면을 보기 전 가창으로 예상 장면 기록 후 실제 화면 대조');
    else {
      console.log('요청', p.pending?.scope || p.request, p.pending?.reason || '');
      if (n < 2 && research) console.log('입력', folder + '/00-research.md');
      const inputs = [[], [0], [1], [0,1,2], [], []][n];
      for (const i of inputs) console.log('입력', folder + '/' + files[i]);
      if (next === '04' || next === '06') {
        console.log('원본', p.done[next === '04' ? 2 : 3].media);
        if (p.pending.approval) {
          console.log('승인 범위', p.pending.approval);
          console.log(next === '04' ? '렌더 명령' : '게시 명령', '· node scripts/language-song.mjs run', slug, next, '<실행파일> [인수...]');
        } else console.log(next === '04' ? '승인 범위 내 화면 오류는 기존 승인 원문으로 approve 후 바로 수정 · 그 외 장면 제안 후 승인 대기' : '자료 준비만 · 외부 게시 금지');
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
  checkSession(value);
  const text = read(result(n));
  assert(text.trim(), '빈 결과 ' + files[n]);
  const item = {step, session:value, hash:hash(text), ...p.pending};
  if (step === '01') {
    assert(research, '기획 전 research 필요');
    const scenes = rows(text, '장면');
    assert(scenes.length && scenes.every(([url, scene]) => research.sources.includes(url) && scene), '선정한 반응 URL과 장면 필요');
    item.sources = scenes.map(([url]) => url);
  }
  if (step === '02') {
    assert(p.done[0].sources, '기존 기획에 조사 없음 · reopen ' + slug + ' 01 "반응 조사"');
    checkDraft(text, p.done[0].sources);
  }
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
    if (detail === 'pass') {
      const comparisons = rows(text, '대조');
      assert(comparisons.length && comparisons.every(([time, lyric, expected, actual]) =>
        /^\d+:[0-5]\d(?:\.\d+)?$/.test(time) && lyric && expected && actual), '대조 기록에 시각·가사·예상 장면·실제 화면 필요');
      const checks = rows(text, '점검');
      for (const kind of ['인과','신체','접촉']) {
        assert(checks.some(([name, evidence]) => name === kind && evidence), kind + ' 점검 근거 필요');
      }
    }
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
