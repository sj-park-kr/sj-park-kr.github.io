# 06 · JAVA 〈내가 받아〉 세로 클레이 시안

- 요청 범위는 로컬 그림체 확인용 10초. [원곡](../../_motion/java/java-v1.wav) 47.34–57.34초에 맞춰 두 인물의 근접 장면과 투샷을 세로로 재배치했다. 정식 쇼츠 제작·외부 게시 없음.
- [기획](../../_motion/java/clay-short-spec.md) · [MP4](../../_motion/java/java-clay-short-10s.mp4) · [SRT](../../_motion/java/java-clay-short-10s.srt). 1080×1920, 30fps, 10.000초, H.264 yuv420p, AAC 48kHz, −16.0 LUFS, −4.9 dBTP.
- 2026-12-22 14:18 KST · `/root/java_clay_review` 음악 시안 검수 통과. 300프레임 무음 대조, 0–10초 직접 청취·감속 재청취. f47·89·131 컷과 f161–193 투샷 전환 확인. 자막 5개와 가창·화면 일치.
- 메인이 Orca에서 10초 재생 확인. 300프레임 중 누락 0, 0초로 되돌려 정지.
- MP4 SHA-256 `1416DBFB0B0ADA44C376492F8FA1924BC2EA95250BCF4AE23EA2D61BA9E37845`

## 2026-12-22 · 캐릭터별 스톱모션 수정본

- [기획·원화·프롬프트](../../_motion/java/poses-spec.md). 내장 ImageGen으로 야외 야간 무대와 보컬·기타리스트의 전신 포즈를 만들었다. 인물마다 기본 6개와 중간 동작 6개, 총 24개를 가창과 연주에 맞춰 교체했다.
- [MP4](../../_motion/java/java-poses-10s.mp4) · [SRT](../../_motion/java/java-poses-10s.srt). 1080×1920, 30fps, 10.000초, H.264, AAC 48kHz, −16.0 LUFS, −4.9 dBTP. 기존 시안과 SRT 파일 및 AAC 오디오의 SHA-256이 각각 일치한다.
- 메인이 Orca에서 10초 재생 확인. 300프레임 중 누락 0, 0초로 되돌려 정지. 로컬 작화 비교용으로 정식 회차 제작·외부 게시 없음.
- MP4 SHA-256 `EFAF5C0BA9B312BC35129A3F2B84BB769A10D638125D3603D8A5135E67C08EF7`
- 2026-12-22 14:34 KST · `/root/poses_review` 독립 검수 통과. 원곡 구간과 완성본 10초를 직접 듣고 SRT 5개를 대조했다. 무음 300프레임에서 f47·89·131 화자 교대, f161–193 투샷, f248–270 점프와 착지, 얼굴·마이크·연주 손과 가사 사이 여백을 확인했다.

## 2026-12-22 · 전곡 뮤직비디오 5판 유튜브 문안

- 사용자가 검수 통과한 [가로 본편 5판](../../_motion/java/java-v5.mp4)을 보고 “올려줘”로 유튜브 업로드를 승인했다. 세로 시안과 쇼츠는 범위에서 제외했다.
- [제목·설명란](../../_motion/java-long/youtube.md)에는 “내가 받아 (JAVA) | 자바가 밴드의 기타리스트라면? · IF CODE WAS HUMAN 02”를 썼다. 곡명과 언어를 앞에 놓고 1편의 질문 형식과 회차 표기를 이어 갔다.
- “근데 너 여기서 목이 잠기면 그 뒷소절은 누가 불러?”로 시작한다. 검사 예외의 처리·선언을 파일 읽기로 풀고, 자바가 한 마디를 받자 보컬도 기타 솔로를 이어 주는 결말로 연결했다.
- [가창 자막](../../_motion/java/java-v5.srt)과 [장면](04-video.md)을 기준으로 시작 초의 소수점 아래를 버렸다. 도입 00:00, 리허설 00:11, 첫 후렴 00:47, 공연 01:09, 자바의 응답 01:26, 두 번째 후렴 01:43, 기타 솔로 도입 02:01, 보컬의 응답 02:15, 마지막 후렴 02:26. 165초 본편에서 최단 구간은 11초다.

### 본편 공개 예약

- [업로드 폴더](../../_motion/java-long/index.md) · [본편](https://www.youtube.com/watch?v=_U8R_Xahk00) · [예약 기록](../../_motion/java-long/youtube-upload.json). 검수본과 업로드 사본의 SHA-256은 모두 `66efec83544eafbca0990175f918d25702513ddf68462f05913b417798389a4f`다.
- [썸네일](../../_motion/java-long/thumbnail.png)은 150.99초의 공연 장면을 참조해 ImageGen으로 제작했다. [원본](../../_motion/java-long/thumbnail-original.png) 2,172,522바이트를 보관하고 업로드용은 1280×720 PNG로 맞췄다. [생성 지시서](../../_motion/java-long/thumbnail-prompt.txt).
- 2026-12-22 15:45 KST 개발 한 입 채널에 업로드 완료. YouTube Data API 음악 10, 합성 콘텐츠 표시를 보냈다. 썸네일 적용 성공. status에서 처리 성공, 비공개 예약 2026-12-26 16:00 KST 확인. 원본 165초, API 길이 PT2M46S. 예약 시각 전이므로 공개 재생은 아직 확인할 수 없다.

### 본편 공개 예고 쇼츠

- 사용자 요청 “하이라이트 부분만 쇼츠로 만들어서 올려줘.” “그걸 편집해서 쇼츠 만들라고.” “티저 느낌처럼 언제 공개 된다고”. 본편 예약을 유지하고 업로드한 [본편 파일](../../_motion/java-long/java-long.mp4)에서 86.1~117.9초를 연속으로 편집했다. 원곡 발췌와 자막 18개, 본편 공개 시각 외에 소리나 엔딩은 추가하지 않았다.
- [세로 편집](../../_motion/java/teaser.py) · [가사·공개일 배치](../../_motion/java/Teaser.tsx) · [기획서](../../_motion/java-hook-short/SPEC.md) · [세로 표지](../../_motion/java-hook-short/thumbnail.png) · [ImageGen 지시서](../../_motion/java-hook-short/thumbnail-prompt.txt) · [제목과 설명](../../_motion/java-hook-short/youtube.md). 12월 26일 오후 4시 공개를 전 구간에 표시하고 본편 링크를 설명에 넣었다.
- 1080×1920, 30fps, 954프레임, 31.8초. AAC 48kHz 스테레오, −15.2 LUFS, −4.6 dBTP. 첫 2프레임의 앞 구절 끝소리를 줄였다. [검수본](../../_motion/java/java-teaser-v2.mp4)과 [업로드 사본](../../_motion/java-hook-short/java-hook-short.mp4) SHA-256 `94761759530B387DE036F95B8AABE4F91CF57B45094A0BB1E7C768AC44212B91` 일치.
- 독립 검수자 java_teaser_review가 [검수 이력](../../_motion/java-hook-short/planning/index.md)에 기록한 범위로 통과했다. 초판에서 잘린 손끝을 4개 컷 174프레임에서 복원했다. 약 3.3~3.7초의 가리키는 손끝은 쇼츠 버튼과 겹칠 수 있다. 메인이 18개 문장·시각과 전 구간 음성을 대조하고 Orca에서 31.8초 끝까지 재생해 누락 0과 0초 복귀를 확인했다.

- 2026-12-22 15:51 KST. 개발 한 입 채널 [티저](https://www.youtube.com/shorts/At1Ii8h_vIg) [예약](../../_motion/java-hook-short/youtube-upload.json) 확인. 본편보다 20시간 앞선 2026-12-25 20:00 KST로 정했다. YouTube Data API 음악 10, 합성 콘텐츠 표시 전송. 처리 성공, 썸네일 적용 성공, API 길이 PT32S. 두 영상 모두 예약 전용 비공개 상태다. 공개 재생과 공개 후 노출 이미지는 미확인.

### 본편 공개 후 하이라이트 쇼츠

- 2026-12-22 · [기획서](../../_motion/java-highlight-short/SPEC.md)와 [유튜브 문안](../../_motion/java-highlight-short/youtube.md)을 준비했다. 본편 86.1~117.9초의 31.8초 구간과 가사 18개를 유지하고 상단 y=413에 곡명만 남긴다. 설명에 보컬의 빈 한 마디를 자바와 관객이 이어 부르는 장면과 본편 링크를 넣었다.
- 사용자 요청 “웅 올려줘. 티저말고 하이라이트 자체도 그냥 쇼츠로도 발메일 이후에 올려줘”. [하이라이트](https://www.youtube.com/shorts/HcJjNOnzqMA)는 본편 다음 날인 2026-12-27 16:00 KST [공개 예약](../../_motion/java-highlight-short/youtube-upload.json). 티저와 본편 예약 유지. 개발 한 입 채널에서 음악 카테고리 10, 합성 콘텐츠 표시 전송, 처리 성공, [표지](../../_motion/java-highlight-short/thumbnail.png) 적용 성공. 공개 재생은 아직 확인 전이다.
- [원본](../../_motion/java/java-highlight.mp4)과 [업로드 사본](../../_motion/java-highlight-short/java-highlight-short.mp4) SHA-256 `79C3BFCF2FE4F10776ED7F6176815B41DA1DC1FD776665DDA7DBDBC942BD3FBA` 일치. 티저와 오디오 패킷이 동일하다. 1080×1920, 30fps, 954프레임. [표지 지시서](../../_motion/java-highlight-short/thumbnail-prompt.txt)에 따라 하단 문구를 JAVA • HIGHLIGHT로 바꿨다.
- [독립 검수](../../_motion/java-highlight-short/planning/index.md) highlight_review 통과. Orca 접근 제한으로 Chrome에서 31.8초를 끝까지 재생한 뒤 0초로 돌렸다. 재생 중 1프레임 누락. 원본 저장소가 읽기 전용이라 검수 해시는 임시 로컬 Git 저장소에 기록했다. 디자인·영상 검사 통과.

## 2026-12-22 · 예약 시각 변경

- 본편을 12월 26일 20:00 KST로, 하이라이트를 27일 20:00 KST로 변경했다. 티저는 25일 20:00 KST 그대로이며 본편 예고 문구는 오후 4시로 남아 있다. YouTube Data API에서 예약 시각을 다시 확인했다.
