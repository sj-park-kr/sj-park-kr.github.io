// docs/rules 중 글 소스와 영상 파일만으로 잴 수 있는 규칙을 검사한다. 빌드는 필요 없다.
// 사용:
//   node scripts/check-posts.mjs                       모든 글
//   node scripts/check-posts.mjs <글 경로> [...]        지정한 글
//   node scripts/check-posts.mjs --song _songs/<곡>/02-song.md   안별 Suno Styles 길이
//   node scripts/check-posts.mjs --video _motion/<슬러그> [--standalone]   영상·youtube.md (ffprobe 필요)
//   node scripts/check-posts.mjs --motion <mp4> <시작 초> [시작 초 ...]
//   node scripts/check-posts.mjs --join <mp4> <이어지는 첫 프레임 번호> [...]
//   node scripts/check-posts.mjs --self-test
// "오류"는 규칙 위반이라 종료 코드 1, "주의"는 "25자 안팎"처럼 사람이 판단할 곳이다.
// 문장의 뜻, 사실 관계, 비유 일관성은 검사하지 않는다. 그림 겹침은 check-diagrams.mjs가 본다.
// shortcut: HTML을 정규식으로 읽는다. 동화책 형식의 정해진 태그 모양만 맞으며, 틀이 바뀌면 여기도 고친다.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { thumbnailError } from './check-thumbnail.mjs';
import { narration, newsEpisode, packageHash, requirePlan, subtitlePath } from './shorts-plan.mjs';
import { instagramCaption, threadTexts } from './social-caption.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const read = path => readFileSync(path, 'utf8').replace(/^﻿/, '').replaceAll('\r\n', '\n');

const strip = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const all = (s, re) => [...s.matchAll(re)];
const field = (head, key) => head.match(new RegExp(`^${key}:[ \\t]*(.*)$`, 'm'))?.[1].replace(/\s+#[^"]*$/, '').trim();

export function checkPost(path, source, { seriesIds, posts, nightFrom, now = new Date() }) {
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
  if (/미쳤|ㄷㄷ/.test(field(head, 'title') ?? '')) warn('글 제목에 자극적인 말투를 쓰지 않음');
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
  // AI 뉴스는 공식 유튜브 영상을 본문에 삽입할 수 있다(02-series-files). 이 모양 밖의 iframe은 계속 막는다.
  const youtubeDemo = String.raw`<div class="post-video"><iframe src="https://www\.youtube-nocookie\.com/embed/[A-Za-z0-9_-]{11}" title="[^"]+"[^<>]*></iframe></div>`;
  const checked = series === 'ai-news' ? html.replace(new RegExp(youtubeDemo, 'g'), '') : html;
  const banned = { '<table>': /<table\b/, '<br>': /<br\b/, '<iframe>': /<iframe\b/, 'p.point / p.explain': /<p class="(point|explain)"/ };
  for (const [name, re] of Object.entries(banned)) if (re.test(checked)) err(`${name}를 쓰지 않음`);
  if (/lucide-static@latest/.test(body)) err('Lucide 버전은 latest 대신 고정 버전');

  const groups = html.split('<div class="slide-group">').slice(1);
  if (groups.length < 3) err(`묶음은 3개 이상 (지금 ${groups.length}개)`);
  groups.forEach((group, i) => {
    const title = strip(group.match(/<h2 class="slide-group-title">([\s\S]*?)<\/h2>/)?.[1] ?? '');
    if (!title) err(`묶음 ${i + 1}에 h2.slide-group-title이 없음`);
    else if (!title.includes(':')) err('묶음 제목은 "짧은 이름: 설명" 꼴', title);
    const n = all(group, /<section class="slide"/g).length;
    if (n < 2) err(`묶음의 페이지는 2장 이상 (지금 ${n}장)`, title || `묶음 ${i + 1}`);
  });

  const origins = all(html, /<details class="origin">\s*<summary>([\s\S]*?)<\/summary>/g);
  if (origins.length > 1) err('details.origin은 하나만');
  for (const o of origins) if (strip(o[1]) !== '더 알아보기: 누가 왜 만들었을까?') err('origin의 summary는 "더 알아보기: 누가 왜 만들었을까?"');
  if (origins.length && !groups[0]?.includes('<details class="origin">')) err('details.origin은 첫 묶음 끝에 둠');

  // 15 야간 서재: design: night 이거나 night_from 이후 날짜의 글. 형태를 글 소스에서 강제한다.
  const design = field(head, 'design');
  const night = design === 'night' || (nightFrom && date && date.slice(0, 10) >= nightFrom);
  if (night) {
    const bad = (msg, where) => err(`[야간] ${msg}`, where);
    if (design && design !== 'night') bad('design은 night만 씀 (이 날짜부터는 자동 적용이라 줄이 없어도 됨)');
    for (const h of all(html, /<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/g)) {
      const text = strip(h[1]);
      if (/^(\d+[.)]|0\d\b)/.test(text)) bad('제목 앞에 번호를 붙이지 않음', text);
      if (/<(em|i|mark)\b/.test(h[1])) bad('제목 속 한 단어만 이탤릭·강조하지 않음', text);
    }
    if (/class="[^"]*\beyebrow\b/.test(html)) bad('제목 위 작은 라벨(eyebrow)을 쓰지 않음');
    if (/(<\/a>|\]\([^)]*\))\s*[→↗↘➜➔]/.test(html)) bad('링크 끝에 화살표를 붙이지 않음');
    if (/\bLess\b[^.\n]{1,40}\.\s*More\b/i.test(source)) bad('"Less X. More Y." 대구 슬로건을 쓰지 않음');
    // 카드 틀은 CSS가 숨기므로, 나란한 카드가 둘 이상인 그림은 가는 선(path.rule)으로 나눠야 한다.
    all(html, /<svg class="dg"[\s\S]*?<\/svg>/g).forEach((svg, i) => {
      const num = (attrs, k) => Number(attrs.match(new RegExp(String.raw`\b${k}="(-?[\d.]+)"`))?.[1]);
      const rects = all(svg[0], /<rect class="line"([^>]*)>/g).map(m => ({ x: num(m[1], 'x'), y: num(m[1], 'y'), w: num(m[1], 'width'), h: num(m[1], 'height') }));
      const inside = (a, b) => a !== b && a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;
      const cards = rects.filter(b => !rects.some(a => inside(a, b)));
      const rules = all(svg[0], /<path class="rule"/g).length;
      if (cards.length >= 2 && rules < cards.length - 1) bad(`카드 ${cards.length}장이 나란한 그림에는 가는 선 <path class="rule" d="…"/>이 ${cards.length - 1}개 필요 (지금 ${rules}개)`, `그림 ${i + 1}`);
    });
  }

  // 09 작성자 질문
  for (const q of all(html, /<details class="author-question">\s*<summary>([\s\S]*?)<\/summary>/g)) {
    if (!/^(초보 독자 )?Q\. /.test(strip(q[1]))) err('작성자 질문의 summary는 "Q. " 또는 "초보 독자 Q. "로 시작', strip(q[1]));
  }

  // 03·04 페이지
  for (const [, section] of all(html, /<section class="slide">([\s\S]*?)<\/section>/g)) {
    const title = strip(section.match(/<h3>([\s\S]*?)<\/h3>/)?.[1] ?? '');
    // AI 뉴스는 그림 자리에 공식 예시 이미지(a.demo > img)나 영상(video.demo)도 쓴다(02-series-files)
    const demo = series === 'ai-news' ? String.raw`|<a class="demo" href="[^"]+"><img [^>]*\balt="[^"]+"[^>]*><\/a>|<video class="demo" [^>]*\baria-label="[^"]+"[^>]*><\/video>|${youtubeDemo}` : '';
    const shape = new RegExp(String.raw`^\s*<h3>(?:(?!<\/h3>)[\s\S])*<\/h3>\s*(?:<svg class="dg"(?:(?!<\/svg>)[\s\S])*<\/svg>${demo})\s*(?:<ol class="steps">(?:(?!<\/ol>)[\s\S])*<\/ol>\s*)?(?:<p class="more">(?:(?!<\/p>)[\s\S])*<\/p>\s*)?$`);
    if (!shape.test(section)) err('페이지는 h3, svg.dg 한 장, ol.steps(선택), p.more(선택) 순서만 가능', title);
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
  // 시리즈 공용 소품 심벌은 _includes에 두고 {% include 이름.html %}로 넣는다(예: kafka-art.html)
  const included = all(html, /\{%\s*include\s+([\w-]+\.html)\s*%\}/g).map(m => { try { return read(join(root, '_includes', m[1])); } catch { return ''; } }).join('\n');
  const symbols = new Set(all(html + included, /<symbol id="([^"]+)"/g).map(m => m[1]));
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

// 22 곡 문서의 text 블록. 입력문 내부의 공백과 줄바꿈도 센다.
export function songBlocks(source, heading) {
  const sections = source.split(new RegExp('^### ' + heading + '[ \\t]*$', 'm')).slice(1);
  return sections.map(section => {
    const body = section.match(/^\s*```text\n((?:(?!```)[\s\S])*)\n```[ \t]*(?:\n|$)/)?.[1];
    return body?.trim() ? body : '';
  });
}

export function songLengths(source, heading) {
  return songBlocks(source, heading).map(body => body.length);
}

export function checkSong(source) {
  const lengths = songLengths(source, 'Styles');
  return { lengths, ok: lengths.length > 0 && lengths.every(n => n > 0 && n <= 1000) };
}

// 12 영상 규격과 업로드 문안
function newsTagError(episode, prompt) {
  const tags = new Set(prompt.match(/AI (?:뉴스|소식) \d+편/g));
  if (episode ? tags.size !== 1 || !tags.has('AI 뉴스 ' + episode + '편') : tags.size)
    return 'thumbnail-prompt.txt의 AI 뉴스 회차와 _motion/index.md를 확인하세요';
}

function subtitleError(srt, script, duration) {
  const frame = time => {
    const [h,m,s,ms] = time.split(/[:,]/).map(Number);
    return Math.round((h*3600 + m*60 + s + ms/1000)*30);
  };
  const text = [];
  let end = -2;
  for (const [i, block] of srt.trim().split(/\n[ \t]*\n+/).entries()) {
    const [n, timing, ...lines] = block.split('\n');
    const match = timing?.match(/^(\d\d:[0-5]\d:[0-5]\d,\d{3}) --> (\d\d:[0-5]\d:[0-5]\d,\d{3})$/);
    if (+n !== i+1 || !match || !lines.length || lines.length > 2 || lines.some(s => !s.trim())) return 'SRT 형식 오류 ' + (i+1);
    const start = frame(match[1]), stop = frame(match[2]);
    if (start-end < 2 || stop-start < 25 || stop-start > 210 || stop > Math.round(duration*30)-99) return 'SRT 간격·길이·엔딩 확인 ' + n;
    const widths = lines.map(s => [...s].reduce((sum,c) => sum + (/[\p{Script=Latin}\p{N}\p{P}\s]/u.test(c) ? 0.5 : 1), 0));
    if (Math.max(...widths) > 16 || (widths[0]+(widths[1] || 0))*30 > 14*(stop-start)) return 'SRT 줄 길이·읽기 속도 초과 ' + n;
    text.push(...lines);
    end = stop;
  }
  // 수량 뒤의 단위와 고유어 수사만 바꿔 소수점, 숫자, 조사 차이는 유지한다.
  const tens = ['', '열','스물','서른','마흔','쉰','예순','일흔','여든','아흔'];
  const ones = ['', '한','두','세','네','다섯','여섯','일곱','여덟','아홉'];
  const normalize = s => s.replace(/(\d)\s*미터/g, '$1m')
    .replace(/(열|스물|서른|마흔|쉰|예순|일흔|여든|아흔)(한|두|세|네|다섯|여섯|일곱|여덟|아홉)?(?=\s*(?:가지|개|명|번|편|장|조각))/g,
      (_, t, n = '') => String(tens.indexOf(t)*10 + ones.indexOf(n)))
    .replace(/(?<!\d)[.,]|[.,](?!\d)|\s/g, '');
  if (normalize(text.join('\n')) !== normalize(script)) return 'SRT와 승인 대본이 다릅니다. 영어·숫자는 화면 표기로 맞추세요';
}

function loudnessError(report) {
  const integrated = Number(report.match(/Integrated loudness:\s+I:\s+([-.\d]+) LUFS/)?.[1]);
  const peak = Number(report.match(/True peak:\s+Peak:\s+([-.\d]+) dBFS/)?.[1]);
  if (!(integrated >= -17 && integrated <= -14 && peak <= -1)) return `음량 확인 필요 ${integrated} LUFS, ${peak} dBTP`;
}

export function checkVideo({ info, markdown, postUrl, longForm = false }) {
  const errors = [];
  const video = info.streams.find(s => s.codec_type === 'video') ?? {};
  const audio = info.streams.find(s => s.codec_type === 'audio') ?? {};
  const expect = (label, actual, wanted) => { if (actual !== wanted) errors.push(`${label}: ${wanted}이어야 함 (지금 ${actual})`); };
  expect('해상도', `${video.width}x${video.height}`, longForm ? '1920x1080' : '1080x1920');
  expect('fps', video.r_frame_rate, '30/1');
  expect('영상 코덱', video.codec_name, 'h264');
  expect('pix_fmt', video.pix_fmt, 'yuv420p');
  expect('음성 코덱', audio.codec_name, 'aac');
  const duration = Number(info.format.duration);
  if (!longForm && !(duration > 30 && duration <= 180)) errors.push(`쇼츠 길이는 30초 초과 180초 이하 (지금 ${info.format.duration})`);
  const title = markdown.match(/^1\. \*\*(.+?)\*\*/m)?.[1];
  if (!title || title.length > 100) errors.push('youtube.md에 100자 이내의 "1. **제목**"이 필요');
  const blocks = all(markdown, /^```[^\n]*\n([\s\S]*?)^```/gm);
  if (blocks.length !== 1) errors.push(`youtube.md의 코드블록(설명란)은 하나 (지금 ${blocks.length}개)`);
  const description = blocks[0]?.[1] ?? '';
  if (longForm) {
    if (/#shorts\b/i.test(description)) errors.push('롱폼 설명란에 #Shorts가 있음');
    const starts = all(description, /^(\d+):([0-5]\d) +\S/gm).map(m => Number(m[1]) * 60 + Number(m[2]));
    if (starts.length < 3 || starts[0] !== 0 || !starts.every((t, i) => (starts[i + 1] ?? duration) - t >= 10)) {
      errors.push('롱폼 챕터는 00:00부터 3개 이상, 각 10초 이상이어야 함');
    }
  } else if (!description.includes('#Shorts')) errors.push('설명란에 #Shorts가 없음');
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
    if (!good.includes(from)) failures.push(`fixture에 없음: ${from}`);
    if (!run(good.replace(from, to)).errors.some(e => e.includes(expected))) failures.push(`못 잡음: ${expected}`);
  }
  if (!run(good.replace('title: "t"', 'title: "t 미쳤다 ㄷㄷ"')).warns.some(w => w.includes('자극적인'))) failures.push('못 잡음: 자극적인 제목');
  if (!run(good.replace(page(11), '').replace(page(12), '')).errors.some(e => e.includes('2장 이상'))) failures.push('못 잡음: 2장 이상');
  // 공용 소품 심벌은 include한 파일에서도 찾는다
  const props = good.replace('</defs>', '{% include kafka-art.html %}</defs>').replace('href="#i-a"', 'href="#kf-box"');
  if (run(props).errors.length) failures.push(`include 심벌이 걸림: ${run(props).errors}`);
  if (!run(good.replace('href="#i-a"', 'href="#kf-box"')).errors.some(e => e.includes('스프라이트에 없음'))) failures.push('못 잡음: include 없이 쓴 공용 심벌');
  // AI 뉴스만 그림 자리에 예시 이미지·영상을 허용한다
  const svgPart = '<svg class="dg" viewBox="0 0 400 100" role="img" aria-label="그림"><use class="ic" href="#i-a"/></svg>';
  const demos = ['<a class="demo" href="https://x/a.png"><img src="https://x/a.png" alt="예시"></a>', '<video class="demo" src="https://x/a.webm" aria-label="예시" controls></video>'];
  for (const demo of demos) {
    const news = good.replace('series: redis', 'series: ai-news').replace(svgPart, demo);
    const errors = checkPost('_posts/ai-news/2026-01-01-a.md', news, { seriesIds: ['ai-news'], posts: [] }).errors;
    if (errors.length) failures.push(`AI 뉴스 예시가 걸림: ${errors}`);
    if (!run(good.replace(svgPart, demo)).errors.some(e => e.includes('순서만'))) failures.push('못 잡음: AI 뉴스가 아닌 글의 예시 이미지');
  }
  // 공식 유튜브 삽입은 AI 뉴스의 youtube-nocookie 모양만 통과한다
  const embed = '<div class="post-video"><iframe src="https://www.youtube-nocookie.com/embed/abcdefghijk" title="공식 영상" allowfullscreen></iframe></div>';
  const newsErrors = demo => checkPost('_posts/ai-news/2026-01-01-a.md', good.replace('series: redis', 'series: ai-news').replace(svgPart, demo), { seriesIds: ['ai-news'], posts: [] }).errors;
  if (newsErrors(embed).length) failures.push(`AI 뉴스 유튜브 삽입이 걸림: ${newsErrors(embed)}`);
  if (!newsErrors(embed.replace('www.youtube-nocookie.com', 'example.com')).some(e => e.includes('<iframe>'))) failures.push('못 잡음: 유튜브가 아닌 iframe');
  if (!run(good.replace(svgPart, embed)).errors.some(e => e.includes('<iframe>'))) failures.push('못 잡음: AI 뉴스가 아닌 글의 iframe');
  // 야간 서재: 정상 글은 통과하고, 금지한 형태는 잡는다
  const nightErrors = source => checkPost('_posts/redis/2026-01-01-a.md', source, { ...ctx, nightFrom: '2026-01-01' }).errors.filter(e => e.includes('[야간]'));
  if (nightErrors(good).length) failures.push(`정상 글이 야간 검사에 걸림: ${nightErrors(good)}`);
  const twoCards = '<rect class="line" x="6" y="6" width="100" height="40"/><rect class="line" x="6" y="60" width="100" height="40"/>';
  const nightCases = [
    ['이름: 설명 1', '1. 이름: 설명 1', '번호'],
    ['페이지 11이에요', '페이지 <em>11</em>이에요', '이탤릭'],
    ['<ol class="steps">', '<p class="eyebrow">x</p>\n<ol class="steps">', 'eyebrow'],
    ['<li>가게가 맡겨요</li>', '<li><a href="https://x">링크</a> →</li>', '화살표'],
    ['summary: "s"', 'summary: "Less noise. More signal."', '슬로건'],
    ['<use class="ic" href="#i-a"/>', twoCards + '<use class="ic" href="#i-a"/>', '가는 선'],
  ];
  for (const [from, to, expected] of nightCases) {
    if (!good.includes(from)) failures.push(`fixture에 없음: ${from}`);
    if (!nightErrors(good.replace(from, to)).some(e => e.includes(expected))) failures.push(`야간: 못 잡음: ${expected}`);
  }
  if (nightErrors(good.replace('<use class="ic" href="#i-a"/>', twoCards + '<path class="rule" d="M0,50 L100,50"/><use class="ic" href="#i-a"/>')).length) failures.push('야간: 선을 넣은 그림이 걸림');
  const okVideo = {
    info: { streams: [{ codec_type: 'video', width: 1080, height: 1920, r_frame_rate: '30/1', codec_name: 'h264', pix_fmt: 'yuv420p' }, { codec_type: 'audio', codec_name: 'aac' }], format: { duration: '60' } },
    markdown: '1. **제목**\n\n```\nhttps://x/ #Shorts\n```\n', postUrl: 'https://x/',
  };
  if (checkVideo(okVideo).length) failures.push(`정상 영상이 걸림: ${checkVideo(okVideo)}`);
  for (const [duration, valid] of [['29', false], ['30', false], ['30.01', true], ['180', true], ['181', false]]) {
    const info = { ...okVideo.info, format: { duration } };
    if ((checkVideo({ ...okVideo, info }).length === 0) !== valid) failures.push(`쇼츠 길이 판정 오류: ${duration}초`);
  }
  const standalone = { info: okVideo.info, markdown: okVideo.markdown.replace('https://x/', '') };
  if (checkVideo(standalone).length) failures.push('단독 쇼츠에 글 주소를 요구함');
  const long = { longForm: true, info: { streams: [{ ...okVideo.info.streams[0], width: 1920, height: 1080 }, okVideo.info.streams[1]], format: { duration: '247' } },
    markdown: standalone.markdown.replace('#Shorts', '\n00:00 시작\n00:30 변경\n02:37 복구') };
  if (checkVideo(long).length || !checkVideo({ ...long, markdown: long.markdown.replace('00:30', '00:09') }).length) failures.push('롱폼 챕터 검사 오류');
  if (!checkVideo({ ...standalone, postUrl: okVideo.postUrl }).length) failures.push('연결 글 주소 누락을 놓침');
  const badVideo = checkVideo({ info: { streams: [], format: { duration: '200' } }, markdown: '', postUrl: 'https://x/' });
  if (badVideo.length !== 10) failures.push(`잘못된 영상 검사 수가 다름: ${badVideo.length}`);
  if (thumbnailError(Buffer.alloc(1024))) failures.push('정상 크기 썸네일이 걸림');
  if (newsTagError(3, '"AI 뉴스 3편"') || newsTagError(null, '다른 시리즈')) failures.push('정상 회차가 걸림');
  if (!newsTagError(null, 'AI 뉴스 1편')) failures.push('미등록 AI 뉴스');
  for (const tag of ['AI 소식 1편', 'AI 뉴스 1편', 'AI 뉴스 3편 AI 뉴스 2편', '']) {
    if (!newsTagError(3, tag)) failures.push('못 잡음: AI 뉴스 썸네일 회차 ' + tag);
  }
  const cue = '1\n00:00:00,000 --> 00:00:01,000\n오퍼스 5.6\n\n2\n00:00:01,067 --> 00:00:02,000\n출시';
  const sub = s => subtitleError(s, '오퍼스 5.6, 출시.', 5.3);
  if (sub(cue) || !sub(cue.replace('5.6','56')) || !sub(cue.replace('067','033')) || !sub(cue.replace('출시',''))
    || !sub(cue.replace('02,000','02,034')) || !sub(cue.replace('02,000','01,800'))) failures.push('SRT 검사 오류');
  const units = cue.replace('오퍼스 5.6', '2m').replace('출시', '24가지');
  if (subtitleError(units, '2미터 스물네 가지', 6) || !subtitleError(units, '2미터 스물세 가지', 6)) failures.push('수량 표기 검사 오류');
  const audio = (i,p) => loudnessError(`Integrated loudness:\n I: ${i} LUFS\n True peak:\n Peak: ${p} dBFS`);
  if (audio(-17,-1) || audio(-14,-3) || !audio(-13,-2) || !audio(-18,-2) || !audio(-15,-0.9) || !loudnessError('')) failures.push('음량 검사 오류');
  if (!thumbnailError(Buffer.alloc(2 * 1024 * 1024))) failures.push('못 잡음: 2MB 이상 썸네일');
  const style = n => '### Styles\n\n```text\nA \n' + 'B'.repeat(n - 3) + '\n```\n';
  if (!checkSong(style(1000)).ok || checkSong(style(999) + style(1001)).ok || checkSong('### Exclude Styles').ok
    || checkSong('### Styles\n### Lyrics\n```text\n가사\n```').ok
    || checkSong('### Styles\n```text\n```\n### Lyrics\n```text\n가사\n```').ok)
    failures.push('Suno Styles 누락 또는 1,000자 경계 검사 실패');
  const intro = '곡 소개'.repeat(80);
  const lyrics = '🎧 가사 해설\n\n' + '가사 구절'.repeat(80);
  const description = intro + '\n\n' + lyrics + '\n음악 제작에 Suno를 사용했습니다.\n\n#파이썬';
  if (instagramCaption('제목', description) !== '제목\n\n' + intro + '\n\n' + lyrics + '\n\n#파이썬'
    || threadTexts('제목', description).join('\n\n') !== '제목\n\n' + intro + '\n\n' + lyrics)
    failures.push('소셜 게시 문안에서 해설이 누락되거나 제작 도구 문구가 남음');
  console.log(failures.length ? `self-test 실패:\n${failures.join('\n')}` : 'self-test 통과');
  return failures.length ? 1 : 0;
}

function motionSample(input, steps) {
  // A nearly unchanged frame can still contain small H.264 residuals.
  const report = execFileSync('ffmpeg', ['-nostdin', '-v', 'error', ...input,
    '-vf', 'crop=iw:ih*3/4:0:0,scale=270:360:flags=area,format=gray,' +
      'tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-',
    '-frames:v', String(steps), '-an', '-f', 'null', '-'], { encoding:'utf8' });
  const differences = [...report.matchAll(/YAVG=(.+)/g)].slice(0,steps);
  assert.equal(differences.length, steps, `시작 시점 뒤에 ${steps+1}프레임이 필요합니다`);
  return differences.filter(m => Number(m[1]) > 0.1).length;
}

// Compare matched poses in 9 × 16 tiles. A small prop at an edge can vanish
// without noticeably changing the center or the average of the whole frame.
function joinDelta(frames) {
  const area = 360*640;
  assert.equal(frames.length, area*2, '접합 전후 두 프레임이 필요합니다');
  const tiles = new Float64Array(9*16);
  for (let i=0; i<area; i++) {
    const tile = Math.floor(i/(360*40))*9 + Math.floor((i%360)/40);
    tiles[tile] += Math.abs(frames[i]-frames[i+area]);
  }
  const peak = Math.max(...tiles);
  return {peak:peak/1600, tile:tiles.indexOf(peak)};
}

function checkMotion([file,...times], joins=false) {
  let flagged = 0;
  if (file === '--self-test') {
    const pair = Buffer.alloc(360*640*2);
    assert.equal(joinDelta(pair).peak,0);
    for(let y=0; y<40; y++) pair.fill(32,y*360+320,(y+1)*360);
    assert.deepEqual(joinDelta(pair),{peak:32,tile:8});
    for (const rate of [60,90]) {
      for (const fps of [12,15,30,rate]) {
        const count = motionSample(['-f','lavfi','-i',`testsrc2=size=360x640:rate=${fps},fps=${rate}`],rate/2);
        assert.equal(count, Math.floor(fps/2));
      }
    }
    console.log('움직임 검사 통과');
  } else {
    assert(file && times.length && times.every(t => joins ? /^[1-9]\d*$/.test(t) : /^\d+(?:\.\d+)?$/.test(t)),
      '사용법: --motion <mp4> <시작 초> [...] 또는 --join <mp4> <두 번째 장면의 첫 프레임> [...]');
    const fps = execFileSync('ffprobe', ['-v','error','-select_streams','v:0','-show_entries',
      'stream=avg_frame_rate','-of','csv=p=0',file], {encoding:'utf8'}).trim();
    assert.ok(['60/1','90/1'].includes(fps), '60fps 또는 90fps 영상을 사용하세요');
    const rate = parseInt(fps,10);
    const steps = rate/2;
    for (const t of times) {
      if (joins) {
        const frames = execFileSync('ffmpeg',['-nostdin','-v','error','-ss',String((Number(t)-1)/rate),
          '-i',file,'-frames:v','2','-vf','scale=360:640:flags=area,format=gray','-f','rawvideo','-']);
        const {peak,tile} = joinDelta(frames);
        console.log(`${t}f 최대 밝기 차이 ${peak.toFixed(2)} · ${Math.floor(tile/9)+1}행 ${tile%9+1}열`,peak>8?'· 접합부 확인':'');
        if (peak>8) flagged=1;
        continue;
      }
      const count = motionSample(['-ss',t,'-i',file],steps);
      console.log(`${t}초부터 움직임 ${count}/${steps}`, count < steps ? '· 포즈 반복 또는 미세 움직임 확인' : '');
      if (count < steps) flagged = 1;
    }
  }
  return flagged;
}

function main(args) {
  if (args[0] === '--motion' || args[0] === '--join') return checkMotion(args.slice(1),args[0]==='--join');
  if (args.includes('--self-test')) return selfTest();
  if (args[0] === '--song') {
    if (!args[1]) { console.error('곡 문서를 지정하세요: --song _songs/<곡>/02-song.md'); return 2; }
    const { lengths, ok } = checkSong(read(args[1]));
    lengths.forEach((n, i) => console.log(`Styles ${i + 1}: ${n}/1000자`));
    if (!ok) console.error('각 ### Styles 바로 아래에 1~1000자의 text 코드블록이 필요합니다.');
    return ok ? 0 : 1;
  }
  const postFiles = readdirSync(join(root, '_posts'), { recursive: true }).filter(f => f.endsWith('.md') && basename(f) !== 'index.md').map(f => join(root, '_posts', f));
  const posts = postFiles.map(f => basename(f));

  if (args[0] === '--video') {
    const dir = args[1];
    if (!dir) { console.error('영상 폴더를 지정하세요: --video _motion/<슬러그>'); return 2; }
    const videos = readdirSync(dir).filter(f => f.endsWith('.mp4'));
    if (videos.length !== 1) { console.log(`오류: 폴더의 mp4는 하나여야 함 (지금 ${videos.length}개)`); return 1; }
    const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', join(dir, videos[0])], { encoding: 'utf8' }));
    const post = posts.find(f => f.slice(11, -3) === basename(resolve(dir)));
    const postUrl = post && `https://sj-park-kr.github.io/${post.slice(0, 10).replaceAll('-', '/')}/${post.slice(11, -3)}/`;
    const longForm = basename(resolve(dir)).endsWith('-long');
    const plan = !longForm && requirePlan(dir);
    const errors = checkVideo({ info, markdown: read(join(dir, 'youtube.md')), postUrl, longForm });
    if (!longForm) {
      const prompt = readdirSync(dir).includes('thumbnail-prompt.txt') ? read(join(dir, 'thumbnail-prompt.txt')) : '';
      const slug = basename(resolve(dir));
      const error = newsTagError(newsEpisode(slug), prompt);
      if (error) errors.push(error);
      if (narration(plan)) {
        const script = read(join(dir, 'planning', plan.done[2].file));
        const srt = subtitlePath(dir);
        const problem = existsSync(srt) ? subtitleError(read(srt), script, Number(info.format.duration)) : srt + ' 누락';
        if (problem) errors.push(problem);
      }
      const audio = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', join(dir, videos[0]), '-map', '0:a:0',
        '-af', 'ebur128=peak=true:framelog=verbose', '-f', 'null', '-'], { encoding:'utf8' });
      const issue = audio.status === 0 ? loudnessError(audio.stderr) : 'ffmpeg 음량 측정 실패';
      if (issue) errors.push(issue);
    }
    if (!post && args[2] !== '--standalone') errors.push('폴더 이름과 같은 슬러그의 글이 없음');
    if (!readdirSync(dir).includes('thumbnail.png')) errors.push('thumbnail.png가 없음');
    else {
      const error = thumbnailError(readFileSync(join(dir, 'thumbnail.png')));
      if (error) errors.push(error);
      const center = spawnSync('uv', ['run', '-q', '--with', 'pillow', 'python', join(root, 'scripts/check-thumbnail-center.py'), join(dir, 'thumbnail.png'), ...(longForm ? ['--long'] : [])], { encoding: 'utf8' });
      if (center.error) errors.push(`썸네일 가운데 검사를 못 함(uv 필요): ${center.error.message}`);
      else if (center.status !== 0) errors.push(`썸네일 제목이 가운데가 아님: ${(center.stdout || center.stderr).trim()}`);
    }
    for (const e of errors) console.log(`오류: ${e}`);
    if (plan && !errors.length) console.log('공개 승인용 SHA-256', packageHash(dir, plan, readFileSync(join(dir, videos[0])), readFileSync(join(dir, 'youtube.md'), 'utf8')));
    console.log(`영상 검사: 오류 ${errors.length}개`);
    return errors.length ? 1 : 0;
  }

  const seriesIds = all(read(join(root, '_data/series.yml')), /^- id: (\S+)/gm).map(m => m[1]);
  const nightFrom = read(join(root, '_config.yml')).match(/^night_from:\s*(\d{4}-\d{2}-\d{2})/m)?.[1];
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
    const { errors, warns } = checkPost(file, read(file), { seriesIds, posts, nightFrom });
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

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
