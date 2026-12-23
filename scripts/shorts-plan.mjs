// node scripts/shorts-plan.mjs <slug> flow "시리즈명" 1 → research 담당자 조사.md → save → 사용자 승인 → resume "승인 원문"
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const root = resolve(import.meta.dirname, '..');
const read = path => readFileSync(path, 'utf8');
const stages = ['start', 'save', 'approve', 'verify', 'run'];
const steps = ['question','principle','script','script-review','scenes','scene-review','script-approval'];
const digest = text => createHash('sha256').update(text).digest('hex');
const folderFor = slug => join(root, '_motion', slug, 'planning');
const highlight = /하이라이트\s*부분만\s*쇼츠로/;
const needsResearch = p => !p.research && !highlight.test(p.single || '');
const nextStage = p => p.stage === 1 && needsResearch(p) ? 'research' : stages[p.stage];

function checkResearch(body) {
  const found = new Set();
  const missing = new Set();
  const reactions = new Set();
  const questions = [];
  for (const line of body.split(/\r?\n/)) {
    const [source, url, summary] = line.replace(/^-\s*/, '').split('|').map(s => s.trim());
    if (!summary) continue;
    if (url === '미확인') missing.add(source);
    else if (/^https?:\/\/\S+$/.test(url) && URL.canParse(url)) {
      found.add(source);
      if (['유튜브 댓글', '블로그 댓글', '커뮤니티'].includes(source)) reactions.add(url);
      if (source === '실제 질문') questions.push(url);
    }
  }
  for (const source of ['유튜브 댓글', '블로그 댓글', '뉴스']) {
    assert(found.has(source) || missing.has(source), source + ' | 원문 URL | 요지 또는 미확인 | 사유 필요');
  }
  if (!found.has('유튜브 댓글') || !found.has('블로그 댓글')) {
    assert(found.has('커뮤니티'), '댓글 미확인 시 커뮤니티 원문 URL과 질문 요지가 필요합니다');
  }
  assert(questions.length && questions.every(url => reactions.has(url)), '실제 질문은 댓글·커뮤니티 원문 URL과 질문 요지가 필요합니다');
  assert(/^- 선정 이유 *\| *[^\s|]/m.test(body), '선정 이유가 필요합니다');
}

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
  if (p.research) readStep(slug, p.research);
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

// 소식 하나를 단편으로 기획해도 공개 번호는 글과 미공개 영상 전체에서 센다.
export function newsEpisode(slug) {
  const index = join(root, '_motion/index.md');
  const posts = join(root, '_posts/ai-news');
  const entries = [];
  for (const file of existsSync(posts) ? readdirSync(posts) : []) {
    const name = file.match(/^\d{4}-\d\d-\d\d-(.+)\.md$/)?.[1];
    if (!name) continue;
    const header = read(join(posts, file)).split(/^---\s*$/m)[1];
    if (/^series: *ai-news *\r?$/m.test(header)) entries.push([name, Number(header.match(/^episode: *(\d+) *\r?$/m)?.[1])]);
  }
  const rows = existsSync(index) ? read(index).split(/\r?\n/) : [];
  for (const line of rows) {
    const row = line.match(/^- \[([\w-]+)\/\]\(\1\/index\.md\) (.*)$/);
    if (!row || !/^AI (뉴스|소식)/.test(row[2])) continue;
    entries.push([row[1], Number(row[2].match(/^AI 뉴스 ([1-9]\d*)편(?:\s|$)/)?.[1])]);
  }
  const episodes = new Map(entries);
  if (!episodes.has(slug)) return null;
  for (const [name,n] of entries) assert(episodes.get(name) === n, name + ' AI 뉴스 회차 불일치');
  const numbers = [...episodes.values()].sort((a,b) => a-b);
  assert(numbers.every((n,i) => n === i+1), 'AI 뉴스 번호 중복 또는 누락. _posts/ai-news와 _motion/index.md 확인');
  return episodes.get(slug);
}

function current(plan, slug) {
  assert.deepEqual(outline(plan), plan.outline, '목차 변경됨. save 후 다시 승인받으세요');
  if (plan.newsEpisode !== undefined) assert.equal(newsEpisode(slug), plan.newsEpisode, 'AI 뉴스 공개 회차 변경됨. 목록 확인 후 save 필요');
}

export function requirePlan(folder) {
  const slug = basename(resolve(folder));
  const plan = load(slug);
  assert(plan.stage === 5 && plan.approval, '쇼츠 기획 미완료. 다음 단계 ' + stages[plan.stage]);
  current(plan, slug);
  checkRecords(slug, plan);
  assert(plan.done?.length === steps.length, '다음 인계 필요 ' + steps[plan.done?.length || 0]);
  return plan;
}

export function narration(plan) {
  return !highlight.test(plan.single || '');
}

export function subtitlePath(dir) {
  const slug = basename(resolve(dir));
  const name = slug + '.srt';
  const path = join(dir, name);
  const index = join(dir, 'index.md');
  if (existsSync(path)) return path;
  const lab = join(root, '../shorts-lab', slug, 'subs');
  if (existsSync(index)) {
    const rows = read(index).split('\n').filter(line => !/\]\([^)]+\/[^)]+\.mp4\)/.test(line));
    const links = [...rows.join('\n').matchAll(/\[(?:한국어 )?자막\]\(([^)]+\.srt)\)/g)].map(m => resolve(dir, m[1]));
    if (links.length === 1 && (dirname(links[0]) === lab ||
      /^(?:[\w-]+[\\/])?subs[\\/][\w-]+\.srt$/.test(relative(dir, links[0])))) return links[0];
  }
  return existsSync(join(lab, name)) ? join(lab, name) : path;
}

export function packageHash(dir, plan, video, markdown, thumbnail = readFileSync(join(dir, 'thumbnail.png'))) {
  const hash = createHash('sha256').update(JSON.stringify(plan.done));
  for (const content of [video, markdown, thumbnail]) hash.update(digest(content));
  if (narration(plan)) hash.update(digest(readFileSync(subtitlePath(dir))));
  return hash.digest('hex');
}

function checkFacts(facts) {
  const today = new Date(Date.now() + 9*3600e3).toISOString().slice(0,10);
  const [date, url, summary] = (facts || '').split('|').map(s => s.trim());
  assert(date === today && /^https:\/\/\S+$/.test(url) && URL.canParse(url) && summary,
    'AI 뉴스 공식 자료 재확인 필요: ' + today + ' | https://공식자료 | 출시·가격·이용 조건 확인 결과');
}

export function requireRelease(dir, video, markdown, thumbnail) {
  const slug = basename(resolve(dir));
  assert.equal(resolve(dir), join(root, '_motion', slug), '업로드 폴더는 _motion/<슬러그>여야 합니다');
  const plan = requirePlan(dir);
  assert(plan.release, '최종본 공개 승인 기록 필요: shorts-plan.mjs ' + slug + ' release');
  const [hash, facts] = readStep(slug, plan.release).split('\n');
  assert.equal(hash, packageHash(dir, plan, video, markdown, thumbnail), '승인한 쇼츠와 업로드 파일이 다릅니다');
  const episode = newsEpisode(slug);
  if (episode) checkFacts(facts);
  return episode;
}

function checkViewingReason(lines, script) {
  const rows = lines.filter(line => /^- 시청 이유 *\|/.test(line));
  const fields = rows[0]?.split('|').slice(1).map(s => s.trim());
  assert(rows.length === 1 && fields.length === 5 && fields.every(Boolean),
    '시청 이유 한 줄 필요: - 시청 이유 | 예상 | 실제 | 첫 답 뒤의 의문 | 새 발견 | 친구에게 전할 한 문장');
  assert(fields[0] !== fields[1], '시청 이유에서 예상과 실제의 차이를 짚으세요');
  if (script) assert(script.slice(1, -1).includes(fields[3]), '시청 이유의 새 발견은 도입과 결말 사이 대사 원문 한 줄로 쓰세요');
}

function checkHandoff(slug, p, step, author, body) {
  const entry = name => p.done[steps.indexOf(name)];
  const lines = body.trim().split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  if (step === 'question') {
    const n = newsEpisode(slug);
    if (n || /AI (뉴스|소식) \d+편/.test(body)) assert(n && body.includes('AI 뉴스 ' + n + '편'), '질문 선정의 AI 뉴스 회차를 영상 목록과 맞추세요');
    if (narration(p)) checkViewingReason(lines);
  }
  if (step === 'script') assert(lines.length >= (narration(p) ? 3 : 2), '도입·중간·결말을 대조할 수 있게 대사를 줄마다 나누세요');
  if (step.endsWith('-review')) {
    assert(lines.at(-1) === '판정: 통과' && lines.filter(s => s.startsWith('판정:')).length === 1,
      '독립 검수 마지막 줄에 판정: 통과 필요. 반려는 note로 기록하세요');
    assert(author.trim() !== entry('script').author.trim(), '대본 작성자와 검수자를 분리하세요');
    if (step === 'scene-review') {
      assert(author.trim() === entry('script-review').author.trim() && author.trim() !== entry('scenes').author.trim(),
        '장면 작성자와 다른 대사 검수자가 장면을 대조하세요');
      assert(lines.some(s => /^- 장면 대조 \| \S/.test(s)), '장면 대조 근거 필요');
    }
  }
  if (step !== 'script-review' && step !== 'scenes') return;
  const script = readStep(slug, entry('script')).split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  if (step === 'scenes') {
    if (narration(p)) assert.deepEqual(lines.filter(s => s.startsWith('> ')).map(s => s.slice(2)),
      script, '장면 계획의 > 대사를 최신 대본과 순서대로 맞추세요');
    return;
  }
  for (const [label, line] of [['첫 대사',script[0]], ['마지막 대사',script.at(-1)]]) {
    const prefix = '- ' + label + ' | ' + line + ' | ';
    assert(lines.some(s => s.startsWith(prefix) && s.slice(prefix.length).trim()), '대본 원문과 검수 근거 필요: ' + prefix);
  }
  if (narration(p)) checkViewingReason(lines, script);
  if (narration(p)) assert(lines.some(s => {
    const parts = s.split('|').map(v => v.trim());
    return parts[0] === '- 흐름' && parts.length === 5 && parts.every(Boolean);
  }), '기승전결 검수 필요: - 흐름 | 첫 질문 | 원리 | 달라진 결과 | 결말');
  const transitions = lines.filter(s => s.startsWith('- 연결 '));
  assert(transitions.length, '주제가 이어지는 질문과 답을 기록하세요');
  for (const line of transitions) {
    const m = line.match(/^- 연결 (\d+)-(\d+) \| ([^|]+) \| ([^|]+)$/);
    assert(m && +m[1] > 0 && +m[2] === +m[1]+1 && +m[2] <= script.length && m[3].trim() && m[4].trim(),
      '연결은 인접한 대사 번호와 질문·답이 필요합니다: ' + line);
  }
}

function main(slug, action, ...args) {
  const path = record(slug);
  const save = (plan, body) => {
    mkdirSync(join(root, '_motion', slug), {recursive:true});
    const entry = snapshot(slug, stages[plan.stage-1], '메인', body);
    plan.records = [...(plan.records || []).slice(0,plan.stage-1), entry];
    writeFileSync(path, JSON.stringify(plan, null, 2) + '\n');
    console.log(plan.stage + '/5', stages[plan.stage - 1], plan.single || plan.series, plan.episode, nextStage(plan) ? '→ ' + nextStage(plan) : '완료');
  };
  if (action === 'flow') {
    if (!existsSync(path)) main(slug, 'start', ...args);
    const p = load(slug);
    assert(p.series === args[0] && p.episode === Number(args[1]) && p.single === args[2], '기존 기획과 다른 회차입니다');
    if (p.stage === 1 && (p.reopened || needsResearch(p))) return main(slug, 'status');
    if (p.stage === 1) main(slug, 'save');
    else current(p, slug);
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
    if (series === '--single') assert(number === '1' && (/단편|단독|한 편만|한편만|1편만/.test(single || '') || highlight.test(single || '')), '단편을 명시한 사용자 요청 원문 필요');
    else assert(args.length === 2, '시리즈명과 회차만 지정하세요');
    return save({series, episode:Number(number), single, stage:1}, single || series + ' · ' + number + '편');
  }
  const p = load(slug);
  if (action === 'note' || action === 'reopen' || action === 'research') {
    assert(args.length === 2, action + ' <담당자> <결과.md>');
    const body = read(args[1] === '-' ? 0 : args[1]);
    if (action === 'research') {
      assert(p.stage === 1, '목차 확정 후 조사를 바꾸려면 reopen으로 재검토하세요');
      checkResearch(body);
      p.research = snapshot(slug, action, args[0], body);
      writeFileSync(path, JSON.stringify(p, null, 2) + '\n');
      return console.log('다음 단계 save');
    }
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
    if (p.outline) current(p, slug);
    checkRecords(slug, p);
    if (p.reopened) console.log(readStep(slug, p.records[0]));
    const prompt = nextStage(p) === 'research' ? '목차 작성 전 research <담당자> <조사.md> · docs/rules/16-shorts-planning.md' : '전체 목차를 작성하세요';
    console.log(p.outline?.join('\n') || prompt, '\n다음 단계', nextStage(p) || steps[p.done?.length || 0] || '제작 가능');
    for (const [i, item] of (p.done || []).entries()) {
      console.log(steps[i], item.file);
      if (steps[i].endsWith('-review') || steps[i] === 'script-approval') console.log(readStep(slug, item).trim());
    }
    if (p.release) console.log('공개 승인 기록', readStep(slug, p.release).trim());
    return;
  }
  if (action === 'save') {
    assert(!needsResearch(p), '목차 저장 전 research <담당자> <조사.md> 필요. 기존 목차 재검토는 reopen부터 진행하세요');
    if (p.research) readStep(slug, p.research);
    const outlineNow = outline(p);
    const start = p.records?.[0] || snapshot(slug, 'start', '메인', p.single || p.series + ' · ' + p.episode + '편');
    readStep(slug, start);
    const episode = newsEpisode(slug);
    if (episode) console.log('공개 회차: AI 뉴스 ' + episode + '편');
    return save({...p, newsEpisode:episode, reopened:false, records:[start], done:[], stage:2, outline:outlineNow, approval:undefined, brief:undefined, release:undefined},
      outlineNow.map((line,i) => i ? i + '. ' + line : line).join('\n'));
  }
  assert(p.stage >= 2, '먼저 save로 전체 기획을 저장하세요');
  current(p, slug);
  if (action === 'release') {
    const dir = join(root, '_motion', slug);
    requirePlan(dir);
    const [hash, approval, facts] = args;
    assert(approval?.trim() && args.length <= 3, 'release <검사한 해시> "사용자 공개 승인 원문" [공식 자료 확인 결과]');
    const videos = readdirSync(dir).filter(f => f.endsWith('.mp4'));
    assert(videos.length === 1, '최종 MP4 한 개 필요');
    assert.equal(hash, packageHash(dir, p, readFileSync(join(dir, videos[0])), read(join(dir, 'youtube.md'))),
      '검사한 최종본과 다릅니다. --video 재검 필요');
    if (newsEpisode(slug)) checkFacts(facts);
    p.release = snapshot(slug, 'release', '메인', [hash, facts || '-', approval].join('\n'));
    writeFileSync(path, JSON.stringify(p, null, 2) + '\n');
    return;
  }
  if (action === 'handoff' || action === 'read') {
    const i = steps.indexOf(args[0]);
    assert(p.stage === 5 && i >= 0 && i <= (p.done?.length || 0), '진행 순서 확인 ' + steps.join(' → '));
    checkRecords(slug, p, i);
    if (action === 'read') {
      assert(p.done[i], '아직 저장하지 않은 결과입니다');
      return process.stdout.write(readStep(slug, p.done[i]));
    }
    assert(args.length === 3, 'handoff <단계> <담당자> <결과.md>');
    const body = read(args[2] === '-' ? 0 : args[2]);
    checkHandoff(slug, p, steps[i], args[1], body);
    const entry = snapshot(slug, steps[i], args[1], body);
    p.done = [...p.done.slice(0,i), entry];
    delete p.release;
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
    current(p, slug);
  }
  if (p.stage === 4) save({...p, brief, stage:5}, '# ' + slug + '\n\n' + brief.question + '\n\n예고 · ' + (brief.next || '없음'));
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  try { main(...process.argv.slice(2)); }
  catch (e) { console.error(e.message); process.exitCode = 1; }
}
