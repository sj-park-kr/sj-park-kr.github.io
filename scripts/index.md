# scripts: 검사·생성·업로드 스크립트

사용법은 각 파일 첫 주석에 있다.

## 하위 폴더

- [shorts-style/](shorts-style/index.md): 쇼츠 렌더러

## 검사

- [check-posts.mjs](check-posts.mjs): 글·영상 규칙 검사. `--song _songs/<곡>/02-song.md`로 [Suno Styles 길이](../docs/rules/language-song/02-song.md)를 안별로 검사한다.
- [shorts-plan.mjs](shorts-plan.mjs) · [회귀 테스트](shorts-plan.test.mjs) · [쇼츠 기획 실행 순서](../docs/rules/02-series-files.md#쇼츠-기획-실행) · `release`로 [최종본 공개 승인](../docs/rules/12-youtube-upload.md#업로드)을 기록한다.
- [language-song.mjs](language-song.mjs) · [회귀 테스트](language-song.test.mjs) · [언어별 노래 6단계 실행과 인계](../docs/rules/22-language-song.md#실행과-인계). `node scripts/language-song.mjs flow <곡> "요청 원문"`으로 시작한다. 기존 곡은 `status <곡>`으로 확인한다.
- [check-diagrams.mjs](check-diagrams.mjs): 글 그림의 선·글자 배치 검사
- [check-thumbnail.mjs](check-thumbnail.mjs): 썸네일 용량 검사
- [check-thumbnail-center.py](check-thumbnail-center.py): 썸네일 제목 가운데 정렬 검사

## 생성

- [gemini-image.mjs](gemini-image.mjs): Gemini API 이미지 생성 (유료)
- [series-logo.mjs](series-logo.mjs): 시리즈 로고를 PNG로 추출

## 게시

- [instagram-upload.mjs](instagram-upload.mjs): Orca의 `@dev.byte.kr` 탭에서 `_motion/<슬러그>`의 MP4·커버·`youtube.md` 문안으로 릴스 준비. `--threads`는 같은 영상의 Threads 게시물도 준비한다. 공개는 `--publish`, AI 표시는 `--ai-label`, 해시태그 교체는 `"--hashtags=#클로드 #클로드사용법"`. 공개 시도는 `instagram-upload.json`에 기록.
- [threads-upload.mjs](threads-upload.mjs): Threads의 `@dev.byte.kr` 프로필 탭에서 MP4와 `youtube.md`로 게시물 준비. 기본 주제는 첫 해시태그이며 `"--topic=클로드"`로 바꿀 수 있다. 공개는 `--publish`, AI 표시는 `--ai-label`. 공개 시도는 `threads-upload.json`에 기록.
- [social-upload.mjs](social-upload.mjs): Instagram·Threads의 영상 폴더 검사와 Orca 호출 공통 코드.
- [youtube-upload.mjs](youtube-upload.mjs): 유튜브 업로드·예약·글 연결. 새 쇼츠는 [승인본 검사와 AI 뉴스 즉시 공개](../docs/rules/12-youtube-upload.md#업로드)를 적용한다. `status`는 기록된 영상 ID로 처리 상태와 공개 시각을 조회한다. `thumbnail`은 같은 ID에 `thumbnail.png`만 교체한다. `youtube.md` 첫 줄에 `<!-- youtube: synthetic-music -->`가 있으면 새 업로드에 음악 카테고리와 합성 콘텐츠 표시를 적용한다.
- [youtube-analytics.mjs](youtube-analytics.mjs): 채널·영상별 실적과 일별 유입 조회. `node scripts/youtube-analytics.mjs YYYY-MM-DD YYYY-MM-DD` (미국 태평양 시간)
- [publish-slot.mjs](publish-slot.mjs): 쇼츠 예약 시각 계산
- [gscRequestIndex.js](gscRequestIndex.js): Search Console 색인 생성 요청
