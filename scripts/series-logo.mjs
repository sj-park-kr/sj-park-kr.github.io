// _data/series.yml의 시리즈 로고를 투명 배경 512px PNG로 뽑는다. 썸네일 생성 모델에 참고 이미지로 보낸다.
// 프로젝트 루트에서 실행: node scripts/series-logo.mjs <시리즈 id> <출력.png>
import { readFileSync, writeFileSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve, extname } from 'node:path';
import { pathToFileURL } from 'node:url';

const [series, out] = process.argv.slice(2);
if (!series || !out) throw new Error('사용법: node scripts/series-logo.mjs <시리즈 id> <출력.png>');
const block = readFileSync('_data/series.yml', 'utf8').split(/^- id: /m).find(b => b.split(/\r?\n/)[0].trim() === series);
const logo = block?.match(/^\s*logo: (\S+)/m)?.[1];
if (!logo) throw new Error(`_data/series.yml에 ${series} 로고가 없음`);

const type = extname(logo) === '.svg' ? 'svg+xml' : 'png';
const temp = mkdtempSync(join(tmpdir(), 'series-logo-'));
try {
  const page = join(temp, 'page.html');
  writeFileSync(page, `<body style="margin:0"><img src="data:image/${type};base64,${readFileSync('.' + logo).toString('base64')}" style="width:512px;height:512px;object-fit:contain">`);
  execFileSync(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', [
    '--headless=new', `--user-data-dir=${join(temp, 'profile')}`, '--default-background-color=00000000',
    '--window-size=512,512', `--screenshot=${resolve(out)}`, pathToFileURL(page).href,
  ], { stdio: 'ignore', timeout: 60000 });
  console.log(`${series} 로고: ${out} (${statSync(out).size} bytes)`);
} finally {
  rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
