// 사용: node scripts/shorts-style/render.mjs <폴더> [--preview]   (환경변수 PREVIEW_AT=초,초 로 정지 화면만 뽑기)
// 폴더에는 spec.json(대본·장 구성)과 art.js(카드 안 그림)가 있어야 한다. 규칙은 docs/rules/16-shorts-style.md
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { once } from 'node:events';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { requirePlan } from '../shorts-plan.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const folder = resolve(process.argv[2] || '');
if (folder !== join(here, 'example')) requirePlan(folder);
if (!existsSync(join(folder, 'spec.json')) || !existsSync(join(folder, 'art.js'))) throw Error('폴더에 spec.json과 art.js가 필요하다: ' + folder);
const spec = JSON.parse(readFileSync(join(folder, 'spec.json'), 'utf8'));
const W = 1080, H = 1920, FPS = 30;
const MIN_SCREEN = 5, MIN_AFTER = 2, LEAD = .6, GAP = .22, END_TAIL = 3;

// 문장 목록과 음성 파일 (문장 순서대로 audio 번호가 1부터 붙는다)
const sentences = spec.chapters.flatMap((c, ci) => c.sentences.map(text => ({ text, ci })));
const audioDir = resolve(root, spec.audioDir);
const audioFiles = sentences.map((_, i) => join(audioDir, spec.audio.replace('{nn}', String(i + 1).padStart(2, '0'))));
audioFiles.forEach(f => { if (!existsSync(f)) throw Error('음성 파일이 없다: ' + f); });
const durs = audioFiles.map(f => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).trim()));

// 시간표: 장 길이는 5초 이상, 마지막 문장이 끝난 뒤 2초 이상 머문다(모자라면 무음으로 채운다)
let t = LEAD, k = 0;
const chapters = spec.chapters.map((c, ci) => {
  const cs = ci ? t : 0, first = k;
  c.sentences.forEach(() => { sentences[k].s = t; sentences[k].d = durs[k]; t += durs[k] + GAP; k++; });
  const lastEnd = sentences[k - 1].s + durs[k - 1];
  const last = ci === spec.chapters.length - 1;
  const tail = Math.max(last ? END_TAIL : MIN_AFTER, MIN_SCREEN - (lastEnd - cs));
  const ce = lastEnd + tail;
  t = ce;
  return { num: c.num ?? String(ci + 1), title: c.title, short: c.short, theme: c.theme, tags: c.tags || [], cs, ce, first, lastEnd };
});
const dur = chapters.at(-1).ce;
const table = chapters.map((c, i) => ({ chapter: i + 1, start: +c.cs.toFixed(2), shown: +(c.ce - c.cs).toFixed(2), afterLast: +(c.ce - c.lastEnd).toFixed(2) }));
console.table(table);
if (table.some(r => r.shown < MIN_SCREEN - .01 || r.afterLast < MIN_AFTER - .01)) throw Error('화면이 머무는 시간 규칙 위반');
const cfg = { chapters, sentences: sentences.map(s => ({ text: s.text, s: s.s, d: s.d })), tag: { series: spec.series }, dur };

const outPath = resolve(root, spec.out);
mkdirSync(dirname(outPath), { recursive: true });
const narration = join(dirname(outPath), 'narration.wav');
const delay = audioFiles.map((_, i) => `[${i}:a]adelay=${Math.round(sentences[i].s * 1000)}:all=1[a${i}]`).join(';');
const mix = audioFiles.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${audioFiles.length}:normalize=0,volume=-2dB,apad,atrim=duration=${dur}[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...audioFiles.flatMap(f => ['-i', f]), '-filter_complex', delay + ';' + mix, '-map', '[o]', '-ac', '2', '-ar', '48000', narration]);

const profile = mkdtempSync(join(tmpdir(), 'shorts-style-'));
const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1080,1920', 'about:blank'], { stdio: 'ignore', windowsHide: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
try {
  let wsUrl;
  for (let i = 0; i < 90 && !wsUrl; i++) {
    try {
      const p = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0];
      wsUrl = (await (await fetch('http://127.0.0.1:' + p + '/json/list')).json()).find(x => x.type === 'page')?.webSocketDebuggerUrl;
    } catch {}
    if (!wsUrl) await sleep(150);
  }
  if (!wsUrl) throw Error('Chrome did not start');
  const ws = new WebSocket(wsUrl); await once(ws, 'open');
  let id = 0; const pend = new Map();
  ws.addEventListener('message', e => { const m = JSON.parse(e.data), h = pend.get(m.id); if (!h) return; pend.delete(m.id); m.error ? h.rej(Error(m.error.message)) : h.res(m.result); });
  const send = (method, params = {}) => new Promise((res, rej) => { pend.set(++id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async x => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  const url = pathToFileURL(join(here, 'template.html')); url.searchParams.set('art', pathToFileURL(join(folder, 'art.js')).href);
  await send('Page.navigate', { url: url.href });
  for (let i = 0; i < 90 && !(await ev('window.READY===true').catch(() => false)); i++) await sleep(100);
  if (!(await ev('window.READY===true'))) throw Error('art.js를 불러오지 못했다');
  await ev('document.fonts.ready.then(()=>true)');
  await ev(`setup(${JSON.stringify(cfg)})`);
  const shot = async time => { await ev(`render(${time})`); return Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: W, height: H, scale: 1 } })).data, 'base64'); };

  // 쇼츠 안전 영역: 카드 그림 글자와 자막 글자는 왼쪽·오른쪽 55px, 위 288px, 아래 1440px 안쪽에 둔다(머리글·진행 칩은 장식이라 예외)
  const bad = await ev(`Array.from({length:Math.ceil(${dur}*8)},(_,i)=>{render(i/8);
    return Array.from(document.querySelectorAll('#art text,#cap .w')).filter(n=>{if(+getComputedStyle(n.closest('.cp')||n.closest('g')||n).opacity<.3)return false;
      const b=n.getBoundingClientRect();return b.width&&(b.x<55||b.right>966||b.y<288||b.bottom>1440)}).map(n=>n.textContent)}).flat().find(Boolean)`);
  if (bad) throw Error('글자가 쇼츠 안전 영역 밖: ' + bad);

  // PREVIEW_AT: 그 순간들의 정지 화면 / 움직임 확인용으로 0.3초 간격 두 장을 뽑을 때도 쓴다
  if (process.env.PREVIEW_AT) {
    const outDir = dirname(outPath); let n = 0;
    for (const s of process.env.PREVIEW_AT.split(',')) writeFileSync(join(outDir, `preview-${n++}.jpg`), await shot(+s));
    console.log('preview ' + n + '장 → ' + outDir);
  } else if (!process.argv.includes('--preview')) {
    const draft = outPath + '.pending';
    const enc = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-i', narration, '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', '-f', 'mp4', draft], { stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true });
    const done = once(enc, 'close'); const frames = Math.ceil(dur * FPS);
    try {
      for (let f = 0; f < frames; f++) { if (!enc.stdin.write(await shot(f / FPS))) await once(enc.stdin, 'drain'); if (f % 150 === 0) console.log(f + '/' + frames + ' frames'); }
      enc.stdin.end();
      if ((await done)[0] !== 0) throw Error('ffmpeg did not finish');
      execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-i', draft, '-f', 'null', '-']);
      renameSync(draft, outPath);
      console.log('Rendered ' + dur.toFixed(1) + 's → ' + outPath);
    } finally { if (enc.exitCode === null) enc.kill(); }
  }
  ws.close();
} finally {
  chrome.kill(); await sleep(500);
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 200 }); } catch {}
}
