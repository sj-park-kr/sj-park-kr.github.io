// 사용법: node scripts/instagram-upload.mjs _motion/<슬러그> [--publish] [--threads] [--ai-label] ["--hashtags=#클로드 #클로드사용법"]
// Orca의 @dev.byte.kr 탭에서 릴스를 준비한다. --publish를 지정하면 공유한다.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { instagramCaption, normalize, orca, readVideoPackage, ref, waitFor } from './social-upload.mjs';
import { prepareThreads } from './threads-upload.mjs';

const [dir, ...flags] = process.argv.slice(2);
const hashtagsFlag = flags.find((flag) => flag.startsWith('--hashtags='));
if (!dir || flags.some((flag) => flag !== hashtagsFlag && !['--publish', '--threads', '--ai-label'].includes(flag))) {
  throw new Error('사용법: node scripts/instagram-upload.mjs _motion/<슬러그> [--publish] [--threads] [--ai-label] ["--hashtags=#클로드 #클로드사용법"]');
}
const hashtags = hashtagsFlag?.slice('--hashtags='.length).trim();
if (hashtagsFlag && !/^#[\p{L}\p{N}_]+(?:[ \t]+#[\p{L}\p{N}_]+){0,4}$/u.test(hashtags)) {
  throw new Error('--hashtags에는 공백으로 구분한 해시태그 1~5개를 넣으세요.');
}
const publish = flags.includes('--publish');
const aiLabel = flags.includes('--ai-label');
const withThreads = flags.includes('--threads');
const threadsOptions = { publish, aiLabel, topic: hashtags?.match(/^#(\S+)/)?.[1] };

const profile = 'https://www.instagram.com/dev.byte.kr/';
const receiptPath = resolve(dir, 'instagram-upload.json');
if (existsSync(receiptPath)) {
  const receipt = JSON.parse(readFileSync(receiptPath, 'utf8'));
  if (withThreads && receipt.status === 'published') {
    const publishThread = await prepareThreads(dir, threadsOptions);
    await publishThread?.();
    process.exit(0);
  }
  throw new Error('인스타그램 공유 기록이 있습니다. 프로필과 instagram-upload.json을 확인하세요.');
}

const { video, title, description } = readVideoPackage(dir);
const thumbnail = resolve(dir, 'thumbnail.png');
if (!existsSync(thumbnail)) throw new Error('thumbnail.png가 필요합니다.');
const caption = instagramCaption(title, description, hashtags);

const { tabs } = orca(['tab', 'list']);
const tab = tabs.find((item) => item.url === profile && item.active) ?? tabs.find((item) => item.url === profile);
if (!tab) throw new Error('Orca에 @dev.byte.kr 프로필 탭을 열어 주세요.');

const page = ['--page', tab.browserPageId];
const snapshot = (...args) => orca(['snapshot', ...page, ...args]);
const action = (command, ...args) => orca([command, ...page, '--expect-url', profile, ...args]);
const click = (element) => action('click', '--element', element);
const upload = (element, path) => {
  if (action('upload', '--element', element, '--files', path).uploaded !== 1) {
    throw new Error('파일 선택 실패: ' + basename(path));
  }
};
const evaluate = (expression) => JSON.parse(orca(['eval', ...page, '--expression', 'JSON.stringify(' + expression + ')']).result);
const controls = () => snapshot('--interactive').snapshot;
const control = (label) => waitFor(() => ref(controls(), label), label);
const dialogControls = () => snapshot('--selector', '[role=dialog]', '--interactive').snapshot;
const dialogControl = (label) => waitFor(() => ref(dialogControls(), label), label);

const initial = snapshot();
const create = initial.snapshot.match(/group "새로 만들기"[^\n]*\n(?:\s+.*StaticText "새로 만들기"\n)?\s+- link "게시물(?: 게시물)?" \[ref=(e\d+)\]/)?.[1];
if (initial.title !== 'Instagram' || !create || !ref(initial.snapshot, 'link "프로필 편집"')) {
  throw new Error('@dev.byte.kr의 프로필 기본 화면과 로그인 상태를 확인하세요.');
}
click(create);
upload(await control('button "컴퓨터에서 선택"'), video);

const cropOrNotice = await waitFor(() => {
  const tree = controls();
  const crop = ref(tree, 'button "자르기 선택"');
  const notice = ref(tree, 'button "확인"');
  if (crop) return { crop };
  if (notice && tree.includes('이제 동영상 게시물이 릴스로 공유됩니다')) return { notice };
}, '릴스 자르기');
if (cropOrNotice.notice) click(cropOrNotice.notice);
click(cropOrNotice.crop ?? await control('button "자르기 선택"'));
click(await control('button "9:16 세로 방향 자르기 아이콘"'));
click(await control('button "다음"'));

upload(await control('button "컴퓨터에서 선택"'), thumbnail);
await waitFor(() => evaluate(
  "Array.from(document.querySelectorAll('[role=dialog] input[type=file]')).some(el => el.files[0]?.name === 'thumbnail.png')"
), '커버 사진');
click(await control('button "다음"'));

const captionField = await control('textbox "캡션 추가..."');
const [firstLine, ...lines] = caption.split(/\r?\n/);
action('fill', '--element', captionField, '--value', firstLine);
for (const line of lines) {
  action('keypress', '--key', 'Enter');
  if (line) action('inserttext', '--text', line);
}
const captionSelector = "'[role=dialog] [role=textbox][contenteditable]'";
if (normalize(evaluate('document.querySelector(' + captionSelector + ')?.innerText ?? ""')) !== normalize(caption)) {
  throw new Error('릴스 화면의 캡션이 입력한 문안과 다릅니다.');
}
if (aiLabel) {
  const aiLabel = 'switch "AI 레이블 추가"';
  if (!dialogControls().includes(aiLabel + ' [checked=true')) {
    action('focus', '--element', await dialogControl(aiLabel));
    action('keypress', '--key', 'Space');
  }
  await waitFor(() => dialogControls().includes(aiLabel + ' [checked=true'), 'AI 레이블');
}
const share = await dialogControl('button "공유하기"');
if (!publish) {
  if (withThreads) await prepareThreads(dir, threadsOptions);
  console.log('릴스 준비 완료. Orca에서 커버와 캡션을 확인할 수 있습니다.');
  process.exit(0);
}

const receipt = { profile, title, status: 'sharing', startedAt: new Date().toISOString() };
writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + '\n', { flag: 'wx' });
try {
  click(share);
  await waitFor(() => /(?:릴스|게시물)(?:가|이|을) 공유(?:되었|했)/.test(snapshot().snapshot), '공유 완료', 120000);
  receipt.status = 'published';
  writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + '\n');
  console.log('릴스 공개 완료: ' + title);
} catch (error) {
  throw new Error('공유 결과를 프로필에서 확인하세요. 중복 방지를 위해 기록을 남겼습니다. ' + error.message);
}
if (withThreads) {
  const publishThread = await prepareThreads(dir, threadsOptions);
  await publishThread?.();
}
