// 글 그림(svg.dg)의 선·글자 배치 문제를 찾는다. 화면 캡처 없이 이 결과로 판정한다. 색과 뜻은 검사하지 않는다.
// 사용: bundle exec jekyll build 뒤
//   node scripts/check-diagrams.mjs _posts/<시리즈>/YYYY-MM-DD-<슬러그>.md [...]
//   node scripts/check-diagrams.mjs --self-test
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = resolve(fileURLToPath(new URL('../_site', import.meta.url)));
const selfTest = process.argv.includes('--self-test');
const posts = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!selfTest && !posts.length) { console.error('글 경로가 필요합니다.'); process.exit(2); }

// 브라우저 안에서 실행한다. 좌표는 모두 viewBox 기준이다.
function inspect() {
  const NEAR = 30, MAX_GAP = 60;
  const out = [];
  document.querySelectorAll('svg.dg').forEach((svg, i) => {
    const title = svg.closest('section')?.querySelector('h3')?.textContent ?? '';
    const report = msg => out.push(`그림 ${i + 1} "${title}": ${msg}`);
    const visible = el => !el.closest('defs, g:has(> animateMotion)'); // 움직이는 묶음은 자리가 없어 배치 검사에서 뺀다
    const all = s => [...svg.querySelectorAll(s)].filter(visible);
    const texts = all('text').map(t => ({ s: t.textContent, b: t.getBBox() }));
    const circles = all('circle:not(.packet)').map(c => c.getBBox());
    const shapes = [...circles, ...all('rect').map(r => r.getBBox()), ...texts.map(t => t.b)];
    const paths = all('path').filter(p => p.classList.contains('line'));
    const dist = (p, b) => Math.hypot(Math.max(b.x - p.x, 0, p.x - b.x - b.width), Math.max(b.y - p.y, 0, p.y - b.y - b.height));
    const points = p => { const n = p.getTotalLength(), a = []; for (let l = 0; l <= n; l += 2) a.push(p.getPointAtLength(l)); a.push(p.getPointAtLength(n)); return a; };
    const sampled = paths.map(points);
    const hit = (a, b) => a.x < b.x + b.width - 1 && b.x < a.x + a.width - 1 && a.y < b.y + b.height - 1 && b.y < a.y + a.height - 1;
    const holds = (o, i) => i.x >= o.x - 1 && i.y >= o.y - 1 && i.x + i.width <= o.x + o.width + 1 && i.y + i.height <= o.y + o.height + 1;
    const core = b => ({ x: b.x, y: b.y + 3, width: b.width, height: b.height - 6 }); // 글꼴 위아래 여백 제외
    const icons = all('use.ic').map(u => u.getBBox());
    const rects = all('rect').map(r => r.getBBox());
    const covers = all('rect, circle:not(.packet)').filter(el => getComputedStyle(el).fill !== 'none');
    const ends = paths.flatMap(p => (p.getAttribute('d') || '').split(/(?=M)/).flatMap(sub => {
      const n = sub.match(/-?[\d.]+/g)?.map(Number) ?? [];
      return n.length < 4 ? [] : [{ x: n[0], y: n[1] }, { x: n.at(-2), y: n.at(-1) }];
    }));
    // 1. 선이 글자를 가로지름, 1-2. 바짝 붙음
    for (const t of texts) {
      const b = t.b;
      // 글자를 담은 도형 뒤에 가려진 선, 작은 상자 안에 일부러 그은 취소선은 뺀다
      const open = paths.map((p, k) => [p, sampled[k]]).filter(([p]) =>
        !covers.some(el => p.compareDocumentPosition(el) & 4 && holds(el.getBBox(), core(b))) &&
        !rects.some(r => r.height <= 40 && holds(r, core(b)) && holds(r, p.getBBox())));
      const crossing = q => q.x > b.x + 2 && q.x < b.x + b.width - 2 && q.y > b.y + 4 && q.y < b.y + b.height - 4;
      // 선의 시작·끝이 이름표를 가리키는 것은 정상이다
      const beside = q => dist(q, b) < 2 && !ends.some(e => Math.hypot(e.x - q.x, e.y - q.y) <= 4);
      if (open.some(([, a]) => a.some(crossing))) report(`선이 글자를 가로지름: "${t.s}"`);
      else if (open.some(([, a]) => a.some(beside))) report(`선이 글자에 가까움: "${t.s}"`);
    }
    // 1-3. 글자끼리 겹침, 글자가 원·아이콘·상자 테두리에 걸침, 그림 밖으로 잘림 (글자를 통째로 품은 도형은 정상)
    const onCircle = (a, c) => !holds(c, a) && dist({ x: c.x + c.width / 2, y: c.y + c.height / 2 }, a) < c.width / 2 - 1;
    const view = svg.viewBox.baseVal;
    texts.forEach((t, k) => {
      const c = core(t.b);
      for (const u of texts.slice(k + 1)) if (hit(c, core(u.b))) report(`글자끼리 겹침: "${t.s}" / "${u.s}"`);
      if (circles.some(o => onCircle(c, o)) || icons.some(o => hit(c, o) && !holds(o, c))) report(`글자가 아이콘·원에 겹침: "${t.s}"`);
      if (rects.some(r => hit(c, r) && !holds(r, c))) report(`글자가 상자 테두리에 걸침: "${t.s}"`);
      if (!holds(view, c)) report(`글자가 그림 밖으로 잘림: "${t.s}"`);
    });
    // 2. 같은 축의 선분이 중간에 끊김 (틈에 ✕ 원이 있으면 의도한 끊김으로 본다)
    const segs = [];
    for (const p of paths) {
      const subs = (p.getAttribute('d') || '').split(/(?=M)/);
      for (const [n, sub] of subs.entries()) {
        const m = sub.trim().match(/^M\s*([\d.]+)[ ,]+([\d.]+)\s*L\s*([\d.]+)[ ,]+([\d.]+)$/);
        if (!m) continue;
        const [x1, y1, x2, y2] = m.slice(1).map(Number);
        const arrow = n === subs.length - 1 && p.hasAttribute('marker-end'); // head: 화살촉이 있는 좌표
        if (x1 === x2) segs.push({ axis: 'x', at: x1, from: Math.min(y1, y2), to: Math.max(y1, y2), head: arrow ? y2 : null });
        else if (y1 === y2) segs.push({ axis: 'y', at: y1, from: Math.min(x1, x2), to: Math.max(x1, x2), head: arrow ? x2 : null });
      }
    }
    segs.sort((a, b) => a.axis.localeCompare(b.axis) || a.at - b.at || a.from - b.from);
    for (let k = 1; k < segs.length; k++) {
      const a = segs[k - 1], b = segs[k], gap = b.from - a.to;
      if (a.axis !== b.axis || a.at !== b.at || gap <= 0 || gap > MAX_GAP) continue;
      const mid = a.axis === 'x' ? { x: a.at, y: a.to + gap / 2 } : { x: a.to + gap / 2, y: a.at };
      // 정상인 틈: 화살표가 끝난 자리, 원·아이콘·작은 상자가 놓인 자리, 사선으로 그린 ✕
      if (a.head === a.to || b.head === b.from) continue;
      if ([...circles, ...icons].some(c => dist(mid, c) <= gap / 2)) continue;
      if (rects.some(r => dist(mid, r) === 0 && (a.axis === 'x' ? r.height : r.width) <= gap + 16)) continue;
      if (paths.some((p, j) => { const r = p.getBBox(); return r.width > 2 && r.height > 2 && r.width <= gap && r.height <= gap && sampled[j].some(q => Math.hypot(q.x - mid.x, q.y - mid.y) <= 2); })) continue;
      report(`선이 끊김: ${a.axis}=${a.at}, ${a.to}부터 ${b.from}까지`);
    }
    // 2-2. 번호 단계 이름표: 앞 선까지의 간격이 자기 선까지의 2배보다 좁으면 어느 선의 이름표인지 헷갈린다
    const OWN_MAX = 24;
    const steps = texts.filter(t => /^\s*[①-⑳]/.test(t.s));
    for (const t of steps) {
      const b = rects.find(r => r.height <= 40 && holds(r, core(t.b))) ?? t.b; // 상자에 담긴 이름표는 상자 가장자리 기준
      const rows = segs.filter(g => g.axis === 'y' && g.from < b.x + b.width && g.to > b.x);
      const own = Math.min(...rows.map(g => g.at - (b.y + b.height)).filter(d => d >= 0));
      const prev = Math.min(...rows.map(g => b.y - g.at).filter(d => d >= 0));
      if (steps.some(u => u !== t && u.b.y >= b.y + b.height && u.b.y < b.y + b.height + own)) continue; // 자기 화살표가 없는 단계
      if (own <= OWN_MAX && prev < own * 2) report(`단계 간격이 좁음: "${t.s}" (앞 선 ${Math.round(prev)}, 자기 선 ${Math.round(own)})`);
    }
    // 3. 화살촉 정의가 없음, 4. 화살표 끝이 허공
    paths.forEach((p, k) => {
      const ref = p.getAttribute('marker-end');
      if (!ref) return;
      const id = ref.match(/#([^)"']+)/)?.[1];
      if (!id || !svg.ownerDocument.getElementById(id)) report(`화살촉 정의가 없음: ${ref}`);
      const end = sampled[k].at(-1);
      const touches = shapes.some(b => dist(end, b) <= NEAR) || sampled.some((a, j) => j !== k && a.some(q => Math.hypot(q.x - end.x, q.y - end.y) <= 10));
      const box = p.getBBox(); // shortcut: 긴 가로 화살표는 시간축으로 본다, 긴 요청 화살표의 허공은 놓친다
      if (!touches && !(box.height < 1 && box.width >= 300)) report(`화살표 끝이 허공: (${Math.round(end.x)}, ${Math.round(end.y)})`);
    });
  });
  return { count: document.querySelectorAll('svg.dg').length, out: [...new Set(out)] };
}

// 검사마다 하나씩 걸려야 하는 그림과, 걸리면 안 되는 ✕ 끊김 그림
const fixture = `<style>text{font:13px sans-serif;text-anchor:middle}</style>
<svg class="dg" viewBox="0 0 400 300" width="400" height="300">
<path class="line" d="M10,50 L200,50"/><text x="100" y="55">가로지른 글자</text>
<path class="line" d="M300,10 L300,60 M300,90 L300,140"/>
<path class="line" d="M10,250 L150,250" marker-end="url(#none)"/>
<path class="line" d="M220,200 L300,200"/><text x="260" y="196">붙은 글자</text>
<text x="60" y="120">겹친 글자 하나</text><text x="70" y="122">겹친 글자 둘</text>
<circle cx="150" cy="170" r="14"/><text x="170" y="175">아이콘 위 글자</text>
<rect x="320" y="100" width="40" height="40" fill="none"/><text x="360" y="125">테두리 글자</text>
<path class="line" d="M200,260 L290,260 M200,300 L290,300"/><text x="245" y="282">① 좁은 이름표</text>
<text x="398" y="20">잘린 글자</text>
</svg>
<svg class="dg" viewBox="0 0 400 400" width="400" height="400">
<defs><marker id="m"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<path class="line" d="M10,50 L80,50"/><path class="line" d="M110,50 L180,50"/><circle cx="95" cy="50" r="11" fill="#fff"/><text x="95" y="54">✕</text>
<path class="line" d="M220,20 L220,50 M220,86 L220,120"/><rect x="190" y="52" width="60" height="32" fill="#fff"/><text x="220" y="72">상태 상자</text>
<path class="line" d="M300,20 L300,50 M300,80 L300,120"/><path class="line" d="M292,57 L308,73 M308,57 L292,73"/>
<path class="line" d="M10,150 L200,150"/><rect x="70" y="135" width="70" height="30" fill="#fff"/><text x="105" y="155">가린 선</text>
<rect x="240" y="165" width="100" height="30" fill="#fff"/><text x="290" y="185">취소한 값</text><path class="line" d="M250,180 L330,180"/>
<path class="line" d="M60,230 L60,202" marker-end="url(#m)"/><text x="60" y="198">가리킨 곳</text><circle cx="60" cy="245" r="14" fill="#fff"/>
<circle cx="200" cy="210" r="20" fill="#fff"/><text x="200" y="244">원 아래 이름</text>
<path class="line" d="M20,300 L380,300" marker-end="url(#m)"/>
<g><g><rect x="-34" y="-14" width="68" height="28"/><text x="9" y="0">움직임</text></g><text x="9" y="0">겹친 상태</text><animateMotion path="M80,290 L200,290" dur="4s"/></g>
<path class="line" d="M20,340 L120,340" marker-end="url(#m)"/><path class="line" d="M150,340 L250,340"/><circle cx="135" cy="372" r="8" fill="#fff"/><circle cx="262" cy="340" r="8" fill="#fff"/><path class="line" d="M300,360 L390,360 M300,406 L390,406"/><text x="345" y="378">① 사건</text><text x="345" y="398">② 다음</text>
</svg>`;

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = createServer((req, res) => {
  if (req.url === '/__fixture') { res.writeHead(200, { 'content-type': types['.html'] }); return res.end(fixture); }
  let file = join(site, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(site + sep)) { res.writeHead(403); return res.end(); }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(p => p && existsSync(p));
if (!browser) { console.error('Chrome을 찾지 못했습니다. CHROME_PATH를 지정하세요.'); process.exit(2); }
const profile = mkdtempSync(join(tmpdir(), 'diagram-check-'));
const chrome = spawn(browser, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
let failed = false;
try {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let tab;
  for (let i = 0; i < 50 && !tab; i++) {
    await sleep(300);
    try {
      const port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0];
      tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page');
    } catch {}
  }
  if (!tab) throw new Error('Chrome에 연결하지 못했습니다.');
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let id = 0; const waiting = new Map(); let loaded;
  ws.onmessage = e => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m.result); if (m.method === 'Page.loadEventFired') loaded?.(); };
  const send = (method, params = {}) => new Promise(r => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const run = async path => {
    const done = new Promise(r => loaded = r);
    await send('Page.navigate', { url: base + path });
    await done;
    const r = await send('Runtime.evaluate', { expression: `document.fonts.ready.then(${inspect})`, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description);
    return r.result.value;
  };
  if (selfTest) {
    const { out } = await run('/__fixture');
    const expected = ['가로지름', '끊김', '정의가 없음', '허공', '가까움', '글자끼리', '아이콘·원', '테두리에 걸침', '간격이 좁음', '밖으로 잘림'];
    failed = out.length !== expected.length || !expected.every(w => out.some(line => line.includes(w) && line.startsWith('그림 1 ')));
    console.log(failed ? `self-test 실패:\n${out.join('\n')}` : 'self-test 통과');
  }
  for (const post of posts) {
    const m = basename(post).match(/^(\d{4})-(\d{2})-(\d{2})-(.+)\.md$/);
    const path = m && `/${m[1]}/${m[2]}/${m[3]}/${m[4]}/`;
    if (!m || !existsSync(join(site, path, 'index.html'))) { console.error(`빌드된 글이 없습니다: ${post}`); failed = true; continue; }
    const { count, out } = await run(path);
    console.log(`${post}: 그림 ${count}장, 의심 ${out.length}곳`);
    for (const line of out) console.log('  ' + line);
    if (out.length || !count) failed = true;
  }
  ws.close();
} finally {
  const exited = new Promise(r => chrome.once('exit', r));
  chrome.kill(); await exited;
  server.close();
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {}
}
process.exit(failed ? 1 : 0);
