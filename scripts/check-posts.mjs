// docs/rules 중 글 소스와 영상 파일만으로 잴 수 있는 규칙을 검사한다. 빌드는 필요 없다.
// 사용:
//   node scripts/check-posts.mjs                       모든 글
//   node scripts/check-posts.mjs <글 경로> [...]        지정한 글
//   node scripts/check-posts.mjs --video _motion/<슬러그>   영상·youtube.md (ffprobe 필요)
//   node scripts/check-posts.mjs --self-test
// "오류"는 규칙 위반이라 종료 코드 1, "주의"는 "25자 안팎"처럼 사람이 판단할 곳이다.
// 문장의 뜻, 사실 관계, 비유 일관성은 검사하지 않는다. 그림 겹침은 check-diagrams.mjs가 본다.
// shortcut: HTML을 정규식으로 읽는다. 동화책 형식의 정해진 태그 모양만 맞으며, 틀이 바뀌면 여기도 고친다.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { thumbnailError } from './check-thumbnail.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const read = path => readFileSync(path, 'utf8').replace(/^﻿/, '').replaceAll('\r\n', '\n');

const strip = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const all = (s, re) => [...s.matchAll(re)];
const field = (head, key) => head.match(new RegExp(`^${key}:[ \\t]*(.*)$`, 'm'))?.[1].replace(/\s+#[^"]*$/, '').trim();

export function checkPost(path, source, { seriesIds, posts, now = new Date() }) {
  const errors = [], warns = [];
  const err = (msg, where) => errors.push(where ? `"${where}": ${msg}` : msg);
  const warn = (msg, where) => warns.push(where ? `"${where}": ${msg}` : msg);

  const fm = source.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fm) { err('front matter가 없음'); return { errors, warns }; }
  const head = fm[1];
  const body = source.slice(fm[0].length);

  // 02 파일과 메타데이터
  for (const key of ['layout', 'title', 'description', 'date', 'series', 'episode', 'summary']) {
    if (!field(head, key)) err(`front matter에 ${key}가 없음`);
  }
  if (field(head, 'layout') && field(head, 'layout') !== 'post') err('layout은 post여야 함');
  const series = field(head, 'series');
  if (series && !seriesIds.includes(series)) err(`series "${series}"가 _data/series.yml에 없음`);
  if (series && basename(dirname(path)) !== series) err(`파일은 _posts/${series}/ 에 둬야 함`);
  if (!/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.md$/.test(basename(path))) err('파일 이름은 YYYY-MM-DD-영문-슬러그.md');
  if (field(head, 'episode') && !/^\d+$/.test(field(head, 'episode'))) err('episode는 따옴표 없는 숫자');
  const date = field(head, 'date');
  if (date) {
    const m = date.match(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) ([+-]\d{2})(\d{2})$/);
    if (!m) err('date 형식은 YYYY-MM-DD HH:MM:SS +0900');
    else if (new Date(`${m[1]}T${m[2]}${m[3]}:${m[4]}`) > now) err('date가 현재 시각보다 미래라 글이 올라가지 않음');
  }
  const youtube = field(head, 'youtube');
  if (youtube !== undefined && !/^[A-Za-z0-9_-]{11}$/.test(youtube)) err('youtube는 주소가 아니라 11자 영상 ID');

  // 03 전체 틀
  const html = body.replace(/<!--[\s\S]*?-->/g, '');
  if (!/^\s*<div class="lesson lesson-hierarchy storybook">[\s\S]*<\/div>\s*$/.test(html)) err('글 전체를 lesson lesson-hierarchy storybook으로 감싸야 함');
  if (/class="[^"]*\bintro\b/.test(html)) err('intro를 넣지 않음');
  for (const word of ['30초 요약', '한눈에 다시 보기']) if (html.includes(word)) err(`"${word}"을 넣지 않음`);
  if (/<script\b|-playground/.test(html)) err('JS와 직접 해 보기 위젯을 넣지 않음');
  const banned = { '<table>': /<table\b/, '<br>': /<br\b/, '<iframe>': /<iframe\b/, 'p.point / p.explain': /<p class="(point|explain)"/ };
  for (const [name, re] of Object.entries(banned)) if (re.test(html)) err(`${name}를 쓰지 않음`);
  if (/lucide-static@latest/.test(body)) err('Lucide 버전은 latest 대신 고정 버전');

  const groups = html.split('<div class="slide-group">').slice(1);
  if (groups.length < 3 || groups.length > 5) err(`묶음은 3~5개 (지금 ${groups.length}개)`);
  let pages = 0;
  groups.forEach((group, i) => {
    const title = strip(group.match(/<h2 class="slide-group-title">([\s\S]*?)<\/h2>/)?.[1] ?? '');
    if (!title) err(`묶음 ${i + 1}에 h2.slide-group-title이 없음`);
    else if (!title.includes(':')) err('묶음 제목은 "짧은 이름: 설명" 꼴', title);
    const n = all(group, /<section class="slide"/g).length;
    pages += n;
    if (n < 2 || n > 4) err(`묶음의 페이지는 2~4장 (지금 ${n}장)`, title || `묶음 ${i + 1}`);
  });
  if (pages < 8 || pages > 12) err(`전체는 8~12페이지 (지금 ${pages}장)`);

  const origins = all(html, /<details class="origin">\s*<summary>([\s\S]*?)<\/summary>/g);
  if (origins.length > 1) err('details.origin은 하나만');
  for (const o of origins) if (strip(o[1]) !== '더 알아보기: 누가 왜 만들었을까?') err('origin의 summary는 "더 알아보기: 누가 왜 만들었을까?"');
  if (origins.length && !groups[0]?.includes('<details class="origin">')) err('details.origin은 첫 묶음 끝에 둠');

  // 09 작성자 질문
  for (const q of all(html, /<details class="author-question">\s*<summary>([\s\S]*?)<\/summary>/g)) {
    if (!/^(초보 독자 )?Q\. /.test(strip(q[1]))) err('작성자 질문의 summary는 "Q. " 또는 "초보 독자 Q. "로 시작', strip(q[1]));
  }

  // 03·04 페이지
  for (const [, section] of all(html, /<section class="slide">([\s\S]*?)<\/section>/g)) {
    const title = strip(section.match(/<h3>([\s\S]*?)<\/h3>/)?.[1] ?? '');
    if (!/^\s*<h3>(?:(?!<\/h3>)[\s\S])*<\/h3>\s*<svg class="dg"(?:(?!<\/svg>)[\s\S])*<\/svg>\s*(?:<ol class="steps">(?:(?!<\/ol>)[\s\S])*<\/ol>\s*)?(?:<p class="more">(?:(?!<\/p>)[\s\S])*<\/p>\s*)?$/.test(section)) {
      err('페이지는 h3, svg.dg 한 장, ol.steps(선택), p.more(선택) 순서만 가능', title);
    }
    if (!title) continue;
    if (!/요\??$/.test(title)) err('제목은 "~예요", "~해요"로 끝냄', title);
    if (title.includes(',') && !/^이럴 때 .+, 이럴 땐 /.test(title)) err('제목에 쉼표를 넣지 않음', title);
    if (title.length > 30) warn(`제목이 ${title.length}자 (25자 안팎)`, title);
    const items = all(section.match(/<ol class="steps">([\s\S]*?)<\/ol>/)?.[1] ?? '', /<li>([\s\S]*?)<\/li>/g).map(m => strip(m[1]));
    if (items.length > 3) err(`번호 줄은 3개 이하 (지금 ${items.length}개)`, title);
    for (const item of items) {
      if (/^([①-⑳]|\d+[.)]\s)/.test(item)) err(`번호를 직접 쓰지 않음: ${item}`, title);
      const length = item.replace(/\s*\([^()]*\)/g, '').length; // 괄호 속 용어·출처는 길이에서 뺀다
      if (length > 32) warn(`번호 줄이 ${length}자 (25자 안팎): ${item}`, title);
    }
  }

  // 03 HTML 주의: section·details 안의 빈 줄과 마크다운은 kramdown이 HTML을 깨뜨린다
  for (const [block, tag] of all(body, /<(section|details)\b[\s\S]*?<\/\1>/g)) {
    const where = strip(block.match(/<(h3|summary)>([\s\S]*?)<\/\1>/)?.[2] ?? tag);
    if (/\n[ \t]*\n/.test(block)) err(`<${tag}> 안에 빈 줄이 있음`, where);
    if (/\*\*|^\s*- /m.test(block.replace(/<svg[\s\S]*?<\/svg>/g, ''))) err(`<${tag}> 안에 마크다운 문법이 있음`, where);
  }

  // 04 번역투
  const text = strip(html.replace(/<svg[\s\S]*?<\/svg>/g, ''));
  for (const phrase of ['에 의해', '를 통해', '을 통해', '는 것이 가능']) {
    if (text.includes(phrase)) warn(`번역투 "…${phrase}…"가 있음`);
  }

  // 05·06 그림
  const symbols = new Set(all(html, /<symbol id="([^"]+)"/g).map(m => m[1]));
  const ids = all(html, /\sid="([^"]+)"/g).map(m => m[1]);
  for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) err(`id가 겹침: ${id}`);
  for (const id of new Set(all(html, /url\(#([^)]+)\)/g).map(m => m[1]))) if (!ids.includes(id)) err(`url(#${id})의 정의가 없음`);
  for (const id of new Set(all(html, /<use\b[^>]*?href="#([^"]+)"/g).map(m => m[1]))) if (!symbols.has(id)) err(`아이콘 ${id}가 스프라이트에 없음`);

  all(html, /<svg class="dg"([^>]*)>([\s\S]*?)<\/svg>/g).forEach(([, attrs, inner], i) => {
    const where = `그림 ${i + 1}`;
    if (!/viewBox="0 -?\d+ 400 \d+"/.test(attrs)) err('viewBox는 가로 400 기준 "0 0 400 H"', where);
    if (!/role="img"/.test(attrs) || !/aria-label="[^"]+"/.test(attrs)) err('role="img"와 aria-label이 필요', where);
    const colored = inner.match(/\s(?:fill|stroke)="(?!none"|currentColor")[^"]*"|style="[^"]*(?:fill|stroke|color)\s*:[^"]*"/);
    if (colored) err(`색은 클래스로만 지정: ${colored[0].trim()}`, where);
    const packets = all(inner, /class="packet"/g).length;
    const blinks = all(inner, /class="[^"]*\bblink\b/g).length;
    if (packets && blinks) warn('한 그림에 움직임은 한 종류 (packet과 blink가 함께 있음)', where);
    if (packets + blinks > 4) err(`움직이는 요소는 3~4개까지 (지금 ${packets + blinks}개)`, where);
  });

  // 링크: 다른 편은 relative_url로 쓰고 실제 글이 있어야 함
  for (const [, y, m, d, slug] of all(html, /'\/(\d{4})\/(\d{2})\/(\d{2})\/([^/']+)\/'/g)) {
    if (!posts.includes(`${y}-${m}-${d}-${slug}.md`)) err(`링크한 글이 없음: /${y}/${m}/${d}/${slug}/`);
  }
  if (/href="(?:https:\/\/sj-park-kr\.github\.io)?\/\d{4}\//.test(html)) err("다른 편 링크는 {{ '/YYYY/MM/DD/슬러그/' | relative_url }}로 씀");

  return { errors, warns };
}

// 12 영상 규격과 업로드 문안
export function checkVideo({ info, markdown, postUrl }) {
  const errors = [];
  const video = info.streams.find(s => s.codec_type === 'video') ?? {};
  const audio = info.streams.find(s => s.codec_type === 'audio') ?? {};
  const expect = (label, actual, wanted) => { if (actual !== wanted) errors.push(`${label}: ${wanted}이어야 함 (지금 ${actual})`); };
  expect('해상도', `${video.width}x${video.height}`, '1080x1920');
  expect('fps', video.r_frame_rate, '30/1');
  expect('영상 코덱', video.codec_name, 'h264');
  expect('pix_fmt', video.pix_fmt, 'yuv420p');
  expect('음성 코덱', audio.codec_name, 'aac');
  if (!(Number(info.format.duration) <= 180)) errors.push(`길이는 쇼츠 상한 180초 이하 (지금 ${info.format.duration})`);
  const title = markdown.match(/^1\. \*\*(.+?)\*\*/m)?.[1];
  if (!title || title.length > 100) errors.push('youtube.md에 100자 이내의 "1. **제목**"이 필요');
  const blocks = all(markdown, /^```[^\n]*\n([\s\S]*?)^```/gm);
  if (blocks.length !== 1) errors.push(`youtube.md의 코드블록(설명란)은 하나 (지금 ${blocks.length}개)`);
  const description = blocks[0]?.[1] ?? '';
  if (!description.includes('#Shorts')) errors.push('설명란에 #Shorts가 없음');
  if (postUrl && !description.includes(postUrl)) errors.push(`설명란에 글 주소가 없음: ${postUrl}`);
  return errors;
}

function selfTest() {
  const page = n => `<section class="slide">\n<h3>페이지 ${n}이에요</h3>\n<svg class="dg" viewBox="0 0 400 100" role="img" aria-label="그림"><use class="ic" href="#i-a"/></svg>\n<ol class="steps">\n<li>가게가 맡겨요</li>\n</ol>\n</section>`;
  const group = k => `<div class="slide-group">\n<h2 class="slide-group-title">이름: 설명 ${k}</h2>\n${[1, 2, 3].map(n => page(k * 10 + n)).join('\n')}\n</div>`;
  const good = `---\nlayout: post\ntitle: "t"\ndescription: "d"\ndate: 2026-01-01 00:00:00 +0900\nseries: redis\nepisode: 1\nsummary: "s"\n---\n<div class="lesson lesson-hierarchy storybook">\n<svg><defs><symbol id="i-a"></symbol></defs></svg>\n${[1, 2, 3].map(group).join('\n')}\n</div>\n`;
  const ctx = { seriesIds: ['redis'], posts: [] };
  const run = source => checkPost('_posts/redis/2026-01-01-a.md', source, ctx);
  const clean = run(good);
  const failures = clean.errors.length || clean.warns.length ? [`정상 글이 걸림: ${[...clean.errors, ...clean.warns]}`] : [];
  const cases = [
    ['summary: "s"', '', 'summary가 없음'],
    ['series: redis', 'series: nope', 'series.yml에 없음'],
    ['episode: 1', 'episode: "1"', '따옴표 없는'],
    ['2026-01-01 00:00:00', '2999-01-01 00:00:00', '미래'],
    ['summary: "s"', 'summary: "s"\nyoutube: https://youtu.be/x', '영상 ID'],
    ['lesson-hierarchy storybook', 'lesson-hierarchy', '감싸야'],
    ['이름: 설명 1', '이름 설명', '짧은 이름'],
    [page(11) + '\n', '', '8~12'], // 9장에서 1장 빼면 8장이라 아래에서 따로 본다
    ['페이지 11이에요', '페이지 11의 구조', '끝냄'],
    ['페이지 11이에요', '하나, 둘이에요', '쉼표'],
    ['<li>가게가 맡겨요</li>', '<li>a</li><li>b</li><li>c</li><li>d</li>', '3개 이하'],
    ['<li>가게가 맡겨요</li>', '<li>① 맡겨요</li>', '번호를 직접'],
    ['<ol class="steps">', '<p>문단</p>\n<ol class="steps">', '순서만'],
    ['<ol class="steps">', '\n<ol class="steps">', '빈 줄'],
    ['href="#i-a"', 'href="#i-none"', '스프라이트에 없음'],
    ['role="img" ', '', 'aria-label'],
    ['<use class="ic"', '<rect fill="#fff"/><use class="ic"', '클래스로만'],
    ['</defs>', '<marker id="i-a"/></defs>', '겹침'],
    ['<use class="ic"', '<path marker-end="url(#x)"/><use class="ic"', '정의가 없음'],
    ['<li>가게가 맡겨요</li>', "<li><a href=\"{{ '/2026/01/02/none/' | relative_url }}\">다음</a></li>", '링크한 글이 없음'],
  ];
  for (const [from, to, expected] of cases) {
    if (expected === '8~12') continue;
    if (!good.includes(from)) failures.push(`fixture에 없음: ${from}`);
    if (!run(good.replace(from, to)).errors.some(e => e.includes(expected))) failures.push(`못 잡음: ${expected}`);
  }
  if (!run(good.replace(page(11), '').replace(page(12), '')).errors.some(e => e.includes('8~12'))) failures.push('못 잡음: 8~12');
  const okVideo = {
    info: { streams: [{ codec_type: 'video', width: 1080, height: 1920, r_frame_rate: '30/1', codec_name: 'h264', pix_fmt: 'yuv420p' }, { codec_type: 'audio', codec_name: 'aac' }], format: { duration: '60' } },
    markdown: '1. **제목**\n\n```\nhttps://x/ #Shorts\n```\n', postUrl: 'https://x/',
  };
  if (checkVideo(okVideo).length) failures.push(`정상 영상이 걸림: ${checkVideo(okVideo)}`);
  const badVideo = checkVideo({ info: { streams: [], format: { duration: '200' } }, markdown: '', postUrl: 'https://x/' });
  if (badVideo.length !== 10) failures.push(`잘못된 영상 검사 수가 다름: ${badVideo.length}`);
  const png = (type, data) => { const head = Buffer.alloc(8); head.writeUInt32BE(data.length); head.write(type, 4); return Buffer.concat([Buffer.alloc(8), head, Buffer.from(data), Buffer.alloc(4)]); };
  if (thumbnailError(png('caBX', 'softwareAgent gpt-image'))) failures.push('GPT 썸네일이 걸림');
  if (!thumbnailError(png('pHYs', 'gpt-image'))) failures.push('못 잡음: GPT가 아닌 썸네일');
  console.log(failures.length ? `self-test 실패:\n${failures.join('\n')}` : 'self-test 통과');
  return failures.length ? 1 : 0;
}

function main(args) {
  if (args.includes('--self-test')) return selfTest();
  const postFiles = readdirSync(join(root, '_posts'), { recursive: true }).filter(f => f.endsWith('.md')).map(f => join(root, '_posts', f));
  const posts = postFiles.map(f => basename(f));

  if (args[0] === '--video') {
    const dir = args[1];
    if (!dir) { console.error('영상 폴더를 지정하세요: --video _motion/<슬러그>'); return 2; }
    const videos = readdirSync(dir).filter(f => f.endsWith('.mp4'));
    if (videos.length !== 1) { console.log(`오류: 폴더의 mp4는 하나여야 함 (지금 ${videos.length}개)`); return 1; }
    const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', join(dir, videos[0])], { encoding: 'utf8' }));
    const post = posts.find(f => f.slice(11, -3) === basename(resolve(dir)));
    const postUrl = post && `https://sj-park-kr.github.io/${post.slice(0, 10).replaceAll('-', '/')}/${post.slice(11, -3)}/`;
    const errors = checkVideo({ info, markdown: read(join(dir, 'youtube.md')), postUrl });
    if (!post) errors.push('폴더 이름과 같은 슬러그의 글이 없음');
    if (!readdirSync(dir).includes('thumbnail.png')) errors.push('thumbnail.png가 없음');
    else {
      const error = thumbnailError(readFileSync(join(dir, 'thumbnail.png')));
      if (error) errors.push(error);
    }
    for (const e of errors) console.log(`오류: ${e}`);
    console.log(`영상 검사: 오류 ${errors.length}개`);
    return errors.length ? 1 : 0;
  }

  const seriesIds = all(read(join(root, '_data/series.yml')), /^- id: (\S+)/gm).map(m => m[1]);
  const targets = args.length ? args.map(a => resolve(a)) : postFiles;
  // 같은 시리즈의 episode 중복은 글 하나만 검사해도 보이도록 전체 글에서 센다
  const episodes = new Map();
  for (const file of postFiles) {
    const source = read(file);
    const key = `${field(source, 'series')} ${field(source, 'episode')}편`;
    episodes.set(key, [...(episodes.get(key) ?? []), file]);
  }
  let errorCount = 0, warnCount = 0;
  for (const file of targets) {
    const { errors, warns } = checkPost(file, read(file), { seriesIds, posts });
    for (const [key, files] of episodes) {
      if (files.length > 1 && files.includes(file)) errors.push(`episode가 겹침: ${key}`);
    }
    errorCount += errors.length;
    warnCount += warns.length;
    if (!errors.length && !warns.length) continue;
    console.log(file.slice(root.length + 1).replaceAll('\\', '/'));
    for (const e of errors) console.log(`  오류 ${e}`);
    for (const w of warns) console.log(`  주의 ${w}`);
  }
  console.log(`글 ${targets.length}편: 오류 ${errorCount}개, 주의 ${warnCount}개`);
  return errorCount ? 1 : 0;
}

process.exitCode = main(process.argv.slice(2));
