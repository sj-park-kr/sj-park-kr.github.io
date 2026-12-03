## 14. 구글 색인 생성 요청

- **새 글을 push했으면 같은 작업에서 반드시 색인 생성을 요청한다.** 따로 말하지 않아도 한다(2026-12-03 작성자 요청). push 전에는 주소가 404라서 할 수 없다. push는 [브랜치와 커밋](10-git-workflow.md)대로 요청받았을 때만 하고, push하지 않았으면 완료 보고에 "색인 대기"라고 적는다.
- 대상은 [진행 표](../google-indexing-progress.md)의 "대기" 행이다. 새 글은 표 맨 아래에 "대기"로 먼저 추가한다. 이전에 밀린 "대기" 행도 함께 신청한다.

### 방법

1. 배포를 확인한다. `curl -s -o /dev/null -w '%{http_code}' <주소>` 가 `200`이어야 한다.
2. Claude in Chrome으로 새 탭에서 `https://search.google.com/search-console?resource_id=https%3A%2F%2Fsj-park-kr.github.io%2F`를 연다.
3. `javascript_tool`로 `window.__idxUrls=[주소들];`을 앞에 붙여 `scripts/gscRequestIndex.js` 전체를 실행한다. 화면을 클릭하거나 매번 스크린샷을 찍지 않는다.
4. `JSON.stringify(window.__idx)`로 진행을 확인한다. 한 건에 1~2분 걸린다. `done`이 `true`면 끝이다.
5. 결과를 표에 반영한다. `요청됨`·`이미 색인됨`은 "완료", 나머지는 "대기"로 둔다.

### 멈추는 경우

- `중단: 할당량 초과`: 하루 한도다. 남은 행은 다음 날 신청한다.
- `실패: …`: 화면을 한 번 확인한다. 로그인 요청이나 CAPTCHA가 보이면 작성자에게 넘긴다. 같은 실패를 반복 시도하지 않는다.
- Chrome이 없거나 확장이 연결되지 않은 실행(예: Codex)은 신청하지 않고 "대기"로 남긴 뒤 보고한다.

Google Indexing API는 채용 공고·실시간 방송 페이지 전용이라 쓰지 않는다.
