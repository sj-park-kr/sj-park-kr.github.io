# 인스타그램과 Threads 업로드

## 인스타그램 캡션과 Threads 본문

- 같은 영상의 유튜브 게시 제목과 설명을 그대로 쓴다. 별도 문안을 쓰거나 요약하지 않는다. 곡 소개와 가사 구절별 해설도 순서대로 모두 싣는다.
- ‘참고 영상’ 항목은 제목·채널명·링크까지 통째로 뺀다. Suno 등 제작 도구를 썼다는 문구도 뺀다. TTS 등 필수 출처와 플랫폼의 AI 콘텐츠 표시는 유지한다.
- Threads 글자 수를 넘으면 문단이나 문장 단위로 나눠 연속 답글로 이어 쓴다. 게시 전 본문과 답글을 합쳐 유튜브 원문과 대조한다.

## Threads 영상

- Threads 웹은 영상에서 미리보기 프레임을 자동으로 고른다.

## 게시

- 이어서 올릴 때 [게시 기록과 다음 후보](../channel-links.md#소셜-게시-기록)를 먼저 확인한다. 게시 후 두 플랫폼의 링크와 다음 후보를 갱신한다.
- Orca에서 `@dev.byte.kr` 인스타그램·Threads 프로필 탭을 연다.
- [비공개 dev-log-ops](https://github.com/sj-park-kr/dev-log-ops)를 `dev-log`와 같은 상위 폴더에 복제한다. 게시 명령은 `dev-log` 폴더에서 실행한다.
- `node ../dev-log-ops/scripts/instagram-upload.mjs _motion/<슬러그> --threads --publish`로 두 곳에 공개한다. `--publish`를 생략하면 게시 직전까지 준비한다.
- `node ../dev-log-ops/scripts/threads-upload.mjs _motion/<슬러그> --publish`로 Threads만 올릴 수 있다. `--topic=클로드`처럼 주제를 지정한다. 합성 음성 등이 포함된 편은 `--ai-label`로 표시한다.
