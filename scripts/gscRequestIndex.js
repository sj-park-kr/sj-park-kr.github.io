// Search Console 색인 생성 요청 자동화. 로그인된 Chrome의 Search Console 탭에서 실행한다.
// 1) 아래 URLS를 채워 파일 전체를 탭에서 실행(javascript_tool 또는 DevTools 콘솔)
// 2) JSON.stringify(window.__idx) 로 진행 확인. done 이 true 면 끝.
// shortcut: 화면 문구(한국어)와 입력창 aria-label 에 의존. Google UI 가 바뀌면 여기를 고친다.
(() => {
  const URLS = window.__idxUrls || [];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const shown = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const button = (label) =>
    [...document.querySelectorAll('[role=button],button')].filter(shown).find((e) => e.innerText.trim() === label);
  const text = () => document.body.innerText;

  async function until(check, seconds) {
    for (let i = 0; i < seconds * 2; i++) {
      const v = check();
      if (v) return v;
      await sleep(500);
    }
    return null;
  }

  async function request(url) {
    const input = [...document.querySelectorAll('input[aria-label$="URL 검사"]')].find(shown);
    if (!input) return '실패: 검사 입력창 없음';
    input.focus();
    input.value = url;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    for (const type of ['keydown', 'keypress', 'keyup'])
      input.dispatchEvent(new KeyboardEvent(type, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
    await sleep(3000);
    const ready = await until(
      () =>
        /할당량 초과/.test(text()) ||
        (text().includes(url) && /URL이 Google에 등록되어 있/.test(text()) && button('색인 생성 요청')),
      60,
    );
    if (ready === true) return '중단: 할당량 초과';
    if (!ready)return '실패: 검사 결과가 안 나옴';
    if (/URL이 Google에 등록되어 있음/.test(text())) return '이미 색인됨';
    ready.click();
    const outcome = await until(() => text().match(/색인 생성 요청됨|할당량 초과|요청을 처리할 수 없|색인 생성 요청 거부/), 180);
    if (!outcome) return '실패: 요청 결과를 확인 못 함';
    const close = button('확인') || button('닫기') || button('나중에');
    if (close) close.click();
    await sleep(2000);
    return outcome[0] === '색인 생성 요청됨' ? '요청됨' : `중단: ${outcome[0]}`;
  }

  if (window.__idx && !window.__idx.done) return '이미 실행 중';
  window.__idx = { done: false, log: [] };
  (async () => {
    for (const url of URLS) {
      const result = await request(url).catch((e) => `실패: ${e.message}`);
      window.__idx.log.push([url, result]);
      // 실패나 할당량이면 뒤 주소는 건드리지 않는다.
      if (/^(실패|중단)/.test(result)) break;
    }
    window.__idx.done = true;
  })();
  return `시작: ${URLS.length}건`;
})();
