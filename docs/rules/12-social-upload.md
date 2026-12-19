# 인스타그램과 Threads 업로드

## 인스타그램 캡션

- 제작할 때 참고한 영상의 제목·채널명·링크는 캡션에 넣지 않는다. 유튜브 문안을 가져올 때는 ‘참고 영상’ 항목을 통째로 뺀다.

## Threads 영상

- Threads 웹은 영상에서 미리보기 프레임을 자동으로 고른다.

## 게시

- Orca에서 `@dev.byte.kr` 인스타그램·Threads 프로필 탭을 연다.
- [인스타그램 스크립트](../../scripts/instagram-upload.mjs)에 영상 폴더와 `--threads --publish`를 넘기면 두 곳에 공개한다. `--publish`를 생략하면 게시 직전까지 준비한다.
- [Threads 스크립트](../../scripts/threads-upload.mjs)로 Threads만 올릴 수 있다. `--topic=클로드`처럼 주제를 지정한다. 합성 음성 등이 포함된 편은 `--ai-label`로 표시한다.
