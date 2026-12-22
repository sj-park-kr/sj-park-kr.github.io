// 사용법: node scripts/threads-upload.mjs _motion/<슬러그> [--publish] [--ai-label] ["--topic=클로드"]
// Orca의 @dev.byte.kr 프로필 탭에서 Threads 게시물을 준비한다.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { normalize, orca, readVideoPackage, ref, socialDescription, waitFor } from './social-upload.mjs';

const profile = 'https://www.threads.com/@dev.byte.kr';
const composer = '[role=dialog]:has([role=textbox][contenteditable])';
const editor = composer + ' [role=textbox][contenteditable]';
const attachment = composer + ' video';

export function threadTexts(title, description) {
  const body = socialDescription(description).replace(/(?:^|\r?\n)[ \t]*(?:#[\p{L}\p{N}_]+[ \t]*)+$/u, '').trim();
  let text = [title, body].join('\n\n').trim().replaceAll('\r\n', '\n');
  const parts = [];
  while (text.length > 500) {
    const head = text.slice(0, 501);
    // 가사 해설 등 이모지로 시작하는 소제목부터 새 답글로 보낸다.
    let cut = head.search(/\n\n\p{Extended_Pictographic}[^\n]*\n\n/u);
    if (cut < 1) cut = head.lastIndexOf('\n\n');
    if (cut < 1) cut = head.lastIndexOf('\n');
    if (cut < 1) cut = head.match(/^.*[.!?。](?=\s)/)?.[0].length;
    if (!cut) throw new Error('Threads에서 한 문장이 500자를 넘습니다. 원문을 확인하세요.');
    parts.push(text.slice(0, cut).trimEnd());
    text = text.slice(cut).trimStart();
  }
  return [...parts, text];
}

export async function prepareThreads(dir, { topic, publish = false, aiLabel = false } = {}) {
  const receiptPath = resolve(dir, 'threads-upload.json');
  if (existsSync(receiptPath)) {
    const receipt = JSON.parse(readFileSync(receiptPath, 'utf8'));
    if (receipt.status === 'published' && publish) {
      console.log('Threads 공개 기록: ' + receipt.url);
      return;
    }
    throw new Error('Threads 공유 기록이 있습니다. 프로필과 threads-upload.json을 확인하세요.');
  }

  const { video, title, description } = readVideoPackage(dir);
  topic ??= description.match(/(?:^|\s)#(?!Shorts\b)([\p{L}\p{N}_]+)/iu)?.[1];
  if (topic !== undefined && !/^[\p{L}\p{N}][\p{L}\p{N} _-]*$/u.test(topic)) {
    throw new Error('Threads 주제는 # 없이 이름만 지정하세요.');
  }

  const texts = threadTexts(title, description);

  const { tabs } = orca(['tab', 'list']);
  const tab = tabs.find((item) => item.url === profile && item.active) ?? tabs.find((item) => item.url === profile);
  if (!tab) throw new Error('Orca에서 @dev.byte.kr의 Threads 프로필 탭을 열어 주세요.');
  const page = ['--page', tab.browserPageId];
  const snapshot = (...args) => orca(['snapshot', ...page, ...args]).snapshot;
  const dialog = () => snapshot('--selector', composer, '--interactive');
  const action = (command, ...args) => orca([command, ...page, '--expect-url', profile, ...args]);
  const click = (elementId) => action('click', '--element', elementId);
  const evaluate = (expression) => JSON.parse(orca(['eval', ...page,
    '--expression', 'JSON.stringify(' + expression + ')']).result);
  const control = (label) => waitFor(() => ref(dialog(), label), 'Threads ' + label);

  const initial = snapshot('--interactive');
  const create = ref(initial, 'button "새로운 스레드"');
  if (!create || !ref(initial, 'button "프로필 편집"') || initial.includes('heading "새로운 스레드"')) {
    throw new Error('Threads에서 작성 중인 창을 닫고 @dev.byte.kr 프로필을 확인하세요.');
  }
  click(create);

  const chooseFile = await control('button "미디어 첨부"');
  if (action('upload', '--element', chooseFile, '--files', video).uploaded !== 1) {
    throw new Error('Threads에서 영상 파일을 선택하지 못했습니다.');
  }
  const videoReady = 'document.querySelector(' + JSON.stringify(attachment) + ')?.duration > 0';
  await waitFor(() => evaluate(videoReady), 'Threads 영상 미리보기');

  async function fillPost(text) {
    const [firstLine, ...lines] = text.split('\n');
    action('fill', '--element', await control('textbox "'), '--value', firstLine);
    for (const line of lines) {
      action('keypress', '--key', 'Enter');
      if (line) action('inserttext', '--text', line.replace(/^ +/, spaces => '\u2002'.repeat(spaces.length)));
    }
  }
  await fillPost(texts[0]);

  if (topic) {
    action('fill', '--element', await control('searchbox "태그"'), '--value', topic);
    const topicRef = await waitFor(() => {
      const tree = snapshot('--interactive').toLowerCase();
      return ref(tree, 'option "' + topic.toLowerCase() + '"')
        ?? ref(tree, 'option "' + topic.toLowerCase() + ' + 새로운 주제 태그하기"');
    }, 'Threads 주제 ' + topic);
    click(topicRef);
    const topicValue = 'document.querySelector(' + JSON.stringify(composer + ' input[type=search]') + ')?.value ?? ""';
    if (evaluate(topicValue).toLowerCase() !== topic.toLowerCase()) {
      throw new Error('Threads 화면의 주제가 요청한 값과 다릅니다.');
    }
  }
  if (aiLabel) {
    click(await control('button "더 보기"'));
    click(await waitFor(() => ref(snapshot('--interactive'), 'menuitem "AI 레이블 추가"'), 'Threads AI 레이블 메뉴'));
    await control('button "AI 레이블 삭제"');
  }

  const readPosts = () => evaluate('Array.from(document.querySelectorAll(' + JSON.stringify(editor) + '), el => el.innerText)');
  for (let i = 1; i < texts.length; i++) {
    click(await control('button "스레드에 추가"'));
    await waitFor(() => readPosts().length === i + 1, 'Threads 답글 입력창');
    await fillPost(texts[i]);
  }
  function verifyComposer() {
    const actual = readPosts();
    if (actual.length !== texts.length || actual.some((value, i) => normalize(value) !== normalize(texts[i])) || !evaluate(videoReady)) {
      throw new Error('Threads 화면의 문안과 영상 첨부를 확인하세요.');
    }
  }
  verifyComposer();
  await control('button "게시"');
  console.log('Threads 준비 완료: ' + title);

  if (!publish) return;
  return async () => {
    verifyComposer();
    const postButton = await control('button "게시"');
    const ownPosts = 'Array.from(document.links).filter(a => a.pathname.startsWith("/@dev.byte.kr/post/") && a.querySelector("time"))'
      + '.map(a => ({url:a.href, text:a.closest("[data-pressable-container]")?.innerText ?? ""}))';
    const existing = evaluate(ownPosts);
    const previousPost = existing.find((post) => post.text.includes(title));
    if (previousPost) {
      console.log('Threads에서 기존 게시물을 확인했습니다: ' + previousPost.url);
      return;
    }
    const before = new Set(existing.map((post) => post.url));
    const findPost = () => evaluate(ownPosts)
      .find((item) => !before.has(item.url) && item.text.includes(title));
    const receipt = { profile, title, status: 'sharing', startedAt: new Date().toISOString() };
    writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + '\n', { flag: 'wx' });
    try {
      click(postButton);
      const refreshAfter = Date.now() + 120000;
      const confirmation = await waitFor(() => {
        const post = findPost();
        if (post) return { post };
        const messages = evaluate('Array.from(document.querySelectorAll("[role=alert], [role=status]")).map(el => el.innerText).join(" ")');
        if (/게시하지 못했|업로드에 실패|게시에 실패/.test(messages)) throw new Error(messages);
        if (/게시됨|게시했|게시되었습니다/.test(messages)) return { refresh: true };
        if (Date.now() > refreshAfter && !evaluate('Boolean(document.querySelector(' + JSON.stringify(composer) + '))')) {
          return { refresh: true };
        }
      }, 'Threads 게시 완료', 150000);
      let { post } = confirmation;
      if (confirmation.refresh) {
        action('reload');
        post = await waitFor(findPost, 'Threads 게시물 링크', 60000);
      }
      receipt.status = 'published';
      receipt.url = post.url;
      writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + '\n');
      console.log('Threads 공개 완료: ' + post.url);
    } catch (error) {
      throw new Error('Threads 프로필에서 결과를 확인하세요. 중복 방지를 위해 게시 시도를 기록했습니다. ' + error.message);
    }
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [dir, ...flags] = process.argv.slice(2);
  const topicFlag = flags.find((flag) => flag.startsWith('--topic='));
  if (!dir || flags.some((flag) => flag !== topicFlag && !['--publish', '--ai-label'].includes(flag))) {
    throw new Error('사용법: node scripts/threads-upload.mjs _motion/<슬러그> [--publish] [--ai-label] ["--topic=클로드"]');
  }
  const publishPost = await prepareThreads(dir, {
    topic: topicFlag?.slice('--topic='.length).trim(),
    aiLabel: flags.includes('--ai-label'),
    publish: flags.includes('--publish'),
  });
  await publishPost?.();
}
