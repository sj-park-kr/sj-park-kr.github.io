# 06 · PYTHON 썸네일과 공개 준비

1. **[초기 본편 썸네일](../../_motion/python-keep-it-simple/thumbnail-original.png)** — 약 7초의 레코드 장면을 골랐다. 처음에는 화면을 그대로 잘라 하단 재생바와 자막 띠가 남았다. 둘을 없애고 배경을 끝까지 채웠다. 왼쪽 제목과 오른쪽 레코드를 1920×1080에 다시 배치했다.
2. **[설명란](../../_motion/python-keep-it-simple/youtube.md)** — “한 줄 고백에 왜 답장이 열두 줄일까?”에서 시작했다. 간결한 출력, 미리 정하지 않는 타입, 조건문과 들여쓰기를 실제 구절과 연결했다. 그늘 자리와 고백의 주인이 바뀐 결말, Suno 사용도 적었다.
3. **[하이라이트](../../_motion/python-hook-short/youtube.md)** — 후렴부터 자르면 한 줄을 보낸 사연이 빠졌다. “쉽게 말해 봐”부터 대답·후렴·춤이 끝나는 00:33.94~01:05.74, 총 31.8초를 골랐다. 비교 장면을 좌우에서 상하로 바꾸고 1080×1920으로 다시 그렸다.
4. **예약** — [본편](https://youtu.be/76Q9xMlZ240)은 Studio로, [쇼츠](https://www.youtube.com/shorts/cBBwDc7KC7w)는 YouTube Data API로 예약했다. 음악 카테고리와 합성 콘텐츠 표시를 적용했다. 인증 재시도 후 두 ID의 처리 완료와 같은 예약 시각을 API로 확인했다.
5. **[최종 본편 썸네일](../../_motion/python-keep-it-simple/thumbnail.png)** — 쇼츠의 디자인을 더 선호해 하늘색 바탕, 남색·주황색 훅, 점토 레코드와 하트를 가로 화면에 옮겼다. 기존 본편 ID에 썸네일을 교체하고 공개 예약 유지를 확인했다.

[쇼츠 재검](05-review.md) · [본편 예약 기록](../../_motion/python-keep-it-simple/youtube-upload.json) · [쇼츠 예약 기록](../../_motion/python-hook-short/youtube-upload.json)

- [본편 썸네일 지시서](../../_motion/python-keep-it-simple/thumbnail-prompt.txt) · [쇼츠 썸네일 지시서](../../_motion/python-hook-short/thumbnail-prompt.txt)
- 2026-12-23 07:00 KST 동시 공개 예약. 실제 공개 재생은 예약 확인 시점에 미확인.

## 2026-12-22 · 인스타그램·Threads 전곡 공개

- 사용자 요청에 따라 `@dev.byte.kr`의 [인스타그램](https://www.instagram.com/dev.byte.kr/reel/DhN6vLZRuuT/)과 [Threads](https://www.threads.com/@dev.byte.kr/post/DhN6w2njEtz)에 [전곡 뮤직비디오](../../_motion/python-keep-it-simple/python-blue-looks.mp4)만 공개했다. 첫 후렴 세로본은 두 곳에 게시하지 않았다. 유튜브 예약은 유지했다.
- 전곡 파일의 SHA-256이 [본편 검수 기록](05-review.md)과 일치했다. 1920×1080, 30fps, 5,243프레임이다. H.264 영상은 174.767초, AAC 음성은 174.760초다.
- 두 채널에서 AI 레이블을 켰다. 게시 후 가로 16:9 영상 길이를 확인했다. 인스타그램 174.77초, Threads 174.87초.
- 두 게시물의 제목과 설명을 유튜브 등록 원문과 대조해 수정했다. 제작 도구 문구를 빼고 곡 소개와 가사 해설을 복원했다. Threads는 [가사 해설 답글](https://www.threads.com/@dev.byte.kr/post/DhN7fiMI5xT)까지 확인했다.

## 2026-12-22 · 유튜브 본편 공개 예고 제작

- 기존 첫 후렴 쇼츠와 다른 원곡 01:18.367~01:55.233을 골랐다. “넌 꼭 만약에로 시작해”에서 약속을 묻고, 네 칸 들여 쓴 “세 시에 봐”와 두 번째 후렴 “딱 두 글잔데”로 이어진다.
- [세로 티저](../../_motion/python-keep-it-simple/python-blue-teaser.mp4) · [가사 20구간](../../_motion/python-keep-it-simple/python-blue-teaser.srt) · [편집 코드](../../_motion/python-keep-it-simple/teaser.py). 자바 예고편처럼 위에 곡명과 “12월 23일 오전 7시 공개”를 고정하고 아래에 가사를 넣었다. 본편의 그림과 색, 원곡을 유지하고 한 줄 고백과 열두 줄 답장은 쇼츠의 상하 구도를 재사용했다.
- `teaser_cut_review` 발췌 구간 검수, `python_teaser_review` 완성본 통과. 전 구간 청취 및 10프레임 간격과 컷 전후 대조. 8.80초 들여쓰기, 13.60초 고백, 21.37초 답장과 34.27초 결말 확인. 1080×1920 30fps 1,106프레임, −15.4 LUFS, −1.5 dBTP. [사본과 검수본 해시 일치](../../_motion/python-teaser/index.md). Orca에서 16.42초까지 재생 확인 후 0초로 복귀.
- “티저는.바로 올려줘”에 따라 [티저](https://www.youtube.com/shorts/HhUcGElC_MA)만 즉시 공개했다. [제목·설명](../../_motion/python-teaser/youtube.md) · [시계 표지](../../_motion/python-teaser/thumbnail.png) · [업로드 기록](../../_motion/python-teaser/youtube-upload.json). 음악 카테고리 10, 합성 콘텐츠 표시 전송. 16:12 KST 처리 성공과 public, 비로그인 재생 OK 37초, 채널 쇼츠 목록과 링크의 썸네일 확인. 본편과 첫 후렴은 기존 예약 유지.

## 2026-12-22 · 예약 시각 변경

- 본편과 첫 후렴 쇼츠를 12월 23일 20:00 KST로 변경했다. 공개된 티저에는 오전 7시로 표시된다. YouTube Data API에서 예약 시각을 다시 확인했다.
