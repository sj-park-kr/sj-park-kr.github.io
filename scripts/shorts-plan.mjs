// node scripts/shorts-plan.mjs <slug> flow "시리즈명" 1 → 사용자 승인 → resume "승인 원문"
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const root = resolve(import.meta.dirname, '..');
const read = path => readFileSync(path, 'utf8');
const stages = ['start', 'save', 'approve', 'verify', 'run'];
const steps = ['question','principle','script','script-review','scenes','scene-review','script-approval'];
const digest = text => createHash('sha256').update(text).digest('hex');
const folderFor = slug => join(root, '_motion', slug, 'planning');

function snapshot(slug, step, author, body) {
  assert(author?.trim() && body?.trim(), '담당자와 결과 본문이 필요합니다');
  const dir = folderFor(slug);
  mkdirSync(dir, {recursive:true});
  const index = join(dir, 'index.md');
  if (!existsSync(index)) writeFileSync(index, '# ' + slug + ' 기획 기록 · 작성 순서\n\n');
  const time = new Date().toISOString();
  const file = time.replace(/[:.]/g, '-') + '-' + step + '.md';
  const text = body.trim() + '\n';
  writeFileSync(join(dir, file), text, {flag:'wx'});
  appendFileSync(index, '- ' + time + ' · [' + step + '](' + file + ') · ' + author + '\n');
  console.log('저장', join(dir, file));
  return {file, hash:digest(text), author};
}

function readStep(slug, entry) {
  const path = join(folderFor(slug), entry.file);
  assert(existsSync(path), '인계 파일 누락 ' + path);
  const text = read(path);
  assert.equal(digest(text), entry.hash, '인계 파일 변경됨. 해당 단계부터 다시 저장하세요 ' + path);
  return text;
}

function checkRecords(slug, p, count = p.done?.length || 0) {
  assert(p.records?.length === p.stage, '기존 기획은 save로 Markdown 기록을 먼저 만드세요');
  for (const entry of p.records) readStep(slug, entry);
  for (const entry of (p.done || []).slice(0, count)) readStep(slug, entry);
}

function record(slug) {
  assert(/^[a-z0-9][a-z0-9_-]*$/i.test(slug || ''), '영상 폴더 이름을 지정하세요');
  return join(root, '_motion', slug, 'shorts-plan.json');
}

function outline({series, episode, single}) {
  if (single) return [single];
  const lines = read(join(root, 'docs/todo.md')).split(/\r?\n/);
  const matches = [];
  for (const [i, line] of lines.entries()) {
    const head = line.match(/^( *)- (?:\[[ xX]\] )?(.+?)\s*\(총\s*(\d+)편/);
    if (!head || head[2] !== series) continue;
    const rows = [];
    for (const item of lines.slice(i + 1)) {
      if (!item.trim()) continue;
      if (item.search(/\S/) <= head[1].length) break;
      const row = item.trim().match(/^(\d+)\.\s*(.*)$/);
      if (!row) continue;
      assert(+row[1] === rows.length + 1 && row[2].trim(), '회차 순서와 질문을 확인하세요');
      rows.push(row[2].trim());
    }
    assert(rows.length === +head[3] && rows[episode - 1], '총 편수와 요청 회차를 확인하세요');
    matches.push([line.trim(), ...rows]);
  }
  assert(matches.length === 1, 'docs/todo.md에 ‘' + series + ' (총 N편)’ 목차 한 개가 필요합니다');
  return matches[0];
}

function load(slug) {
  const path = record(slug);
  assert(existsSync(path), '전체 기획부터 시작하세요. node scripts/shorts-plan.mjs ' + slug + ' flow "시리즈명" 1');
  return JSON.parse(read(path));
}

function current(plan) {
  assert.deepEqual(outline(plan), plan.outline, '목차 변경됨. save 후 다시 승인받으세요');
}

export function requirePlan(folder) {
  const slug = basename(resolve(folder));
  const plan = load(slug);
  assert(plan.stage === 5 && plan.approval, '쇼츠 기획 미완료. 다음 단계 ' + stages[plan.stage]);
  current(plan);
  checkRecords(slug, plan);
  assert(plan.done?.length === steps.length, '다음 인계 필요 ' + steps[plan.done?.length || 0]);
  return plan;
}

function main(slug, action, ...args) {
  const path = record(slug);
  const save = (plan, body) => {
    mkdirSync(join(root, '_motion', slug), {recursive:true});
    const entry = snapshot(slug, stages[plan.stage-1], '메인', body);
    plan.records = [...(plan.records || []).slice(0,plan.stage-1), entry];
    writeFileSync(path, JSON.stringify(plan, null, 2) + '\n');
    console.log(plan.stage + '/5', stages[plan.stage - 1], plan.single || plan.series, plan.episode, stages[plan.stage] ? '→ ' + stages[plan.stage] : '완료');
  };
  if (action === 'flow') {
    if (!existsSync(path)) main(slug, 'start', ...args);
    const p = load(slug);
    assert(p.series === args[0] && p.episode === Number(args[1]) && p.single === args[2], '기존 기획과 다른 회차입니다');
    if (p.stage === 1 && p.reopened) return main(slug, 'status');
    if (p.stage === 1) main(slug, 'save');
    else current(p);
    return main(slug, 'status');
  }
  if (action === 'resume') {
    assert(args.length === 1, 'resume에는 전체 기획 승인 원문만 전달하세요');
    main(slug, 'approve', args[0]);
    main(slug, 'verify');
    return main(slug, 'run', 'brief');
  }
  if (action === 'start') {
    const [series, number, single] = args;
    assert(!existsSync(path), '기획이 이미 있습니다. status로 확인하세요');
    assert(series?.trim() && /^[1-9]\d*$/.test(number), '시리즈명과 회차가 필요합니다');
    if (series === '--single') assert(number === '1' && /단편|단독|한 편만|한편만|1편만|하이라이트\s*부분만\s*쇼츠로/.test(single || ''), '단편을 명시한 사용자 요청 원문 필요');
    else assert(args.length === 2, '시리즈명과 회차만 지정하세요');
    return save({series, episode:Number(number), single, stage:1}, single || series + ' · ' + number + '편');
  }
  const p = load(slug);
  if (action === 'note' || action === 'reopen') {
    assert(args.length === 2, action + ' <담당자> <결과.md>');
    const body = read(args[1] === '-' ? 0 : args[1]);
    if (action === 'reopen') {
      assert(body.trim(), '전체 기획을 다시 여는 이유가 필요합니다');
      const {series,episode,single} = p;
      return save({series,episode,single,stage:1,reopened:true}, '# 전체 기획 재검토 · ' + args[0] + '\n\n' + body);
    }
    snapshot(slug, 'note', args[0], body);
    return;
  }
  if (action === 'status') {
    const index = join(folderFor(slug), 'index.md');
    if (existsSync(index)) console.log(read(index));
    if (p.outline) current(p);
    checkRecords(slug, p);
    if (p.reopened) console.log(readStep(slug, p.records[0]));
    console.log(p.outline?.join('\n') || '전체 목차를 작성하세요', '\n다음 단계', stages[p.stage] || steps[p.done?.length || 0] || '제작 가능');
    for (const [i, item] of (p.done || []).entries()) console.log(steps[i], item.file);
    return;
  }
  if (action === 'save') {
    const outlineNow = outline(p);
    const start = p.records?.[0] || snapshot(slug, 'start', '메인', p.single || p.series + ' · ' + p.episode + '편');
    readStep(slug, start);
    return save({...p, reopened:false, records:[start], done:[], stage:2, outline:outlineNow, approval:undefined, brief:undefined},
      outlineNow.map((line,i) => i ? i + '. ' + line : line).join('\n'));
  }
  assert(p.stage >= 2, '먼저 save로 전체 기획을 저장하세요');
  current(p);
  if (action === 'handoff' || action === 'read') {
    const i = steps.indexOf(args[0]);
    assert(p.stage === 5 && i >= 0 && i <= (p.done?.length || 0), '진행 순서 확인 ' + steps.join(' → '));
    checkRecords(slug, p, i);
    if (action === 'read') {
      assert(p.done[i], '아직 저장하지 않은 결과입니다');
      return process.stdout.write(readStep(slug, p.done[i]));
    }
    assert(args.length === 3, 'handoff <단계> <담당자> <결과.md>');
    const entry = snapshot(slug, steps[i], args[1], read(args[2] === '-' ? 0 : args[2]));
    p.done = [...p.done.slice(0,i), entry];
    writeFileSync(path, JSON.stringify(p, null, 2) + '\n');
    console.log('다음 단계', steps[i+1] || '제작 가능');
    return;
  }
  checkRecords(slug, p);
  if (action === 'approve') {
    assert(p.stage === 2 && args[0]?.trim(), '저장된 전체 기획에 대한 사용자 승인 원문 필요');
    return save({...p, stage:3, approval:args[0].trim()}, args[0]);
  }
  assert(p.stage >= 3 && p.approval, '사용자의 전체 기획 승인이 필요합니다');
  if (action === 'verify') {
    console.log('이번 편', p.single || p.outline[p.episode], '\n다음 편', p.outline[p.episode+1] || '없음');
    if (p.stage === 3) save({...p, stage:4}, '이번 편 · ' + (p.single || p.outline[p.episode]) + '\n\n다음 편 · ' + (p.outline[p.episode+1] || '없음'));
    return;
  }
  assert(action === 'run' && p.stage >= 4 && args.length, 'verify 후 run <명령> [인수...]를 실행하세요');
  const brief = {question:p.single || p.outline[p.episode], next:p.outline[p.episode+1] || null};
  if (args[0] === 'brief') {
    console.log('회차 기획 시작 · docs/rules/16-shorts-planning.md', brief);
  } else {
    requirePlan(join(root, '_motion', slug));
    const result = spawnSync(args[0], args.slice(1), {stdio:'inherit'});
    if (result.error) throw result.error;
    assert(result.status === 0, '제작 명령 실패');
    current(p);
  }
  if (p.stage === 4) save({...p, brief, stage:5}, '# ' + slug + '\n\n' + brief.question + '\n\n예고 · ' + (brief.next || '없음'));
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  try { main(...process.argv.slice(2)); }
  catch (e) { console.error(e.message); process.exitCode = 1; }
}
