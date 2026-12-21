## 19. 쇼츠 소리와 렌더

**말이 또렷하게 들리도록** 나레이션 중에는 BGM을 낮추고 큰 소리와 겹치는 작은 효과음을 생략한다. 효과음의 피크는 소리가 나는 동작에 맞춘다.

### 효과음 (earshot)

- 실제 물건의 소리(키보드·걸쇠·연필·종이)와 영상용 whoosh·impact·riser를 쓴다. 게임 같은 신스 소리·칩튠·만화 효과음은 쓰지 않는다. 항목마다 하나씩 만들고 타이핑·목록 착지 같은 연속음만 2~3개를 번갈아 쓰며 볼륨을 계단식으로 줄인다.
- 요청은 영어로 쓴다. 물건·동작을 먼저, 느낌·숫자를 뒤에 쓴다(`earshot make "a heavy deep thump" -o brake.wav`). 원하는 설계가 있으면 `--sound <family/name>`, 길이는 `--dur`로 지정한다.
- earshot에 없는 소리(예: 펜 획)는 `earshot build`로 만들거나 가까운 녹음 설계를 잘라 레시피로 만든다.
- 결과 줄의 설계 이름·피크 시점·LUFS를 `public/audio/sfx/manifest.json`에 남긴다.
- `from = 목표 피크 프레임 − 파일 피크(프레임) − OUT_OFFSET`으로 배치한다. 실수로 계산하고 마지막에 한 번 반올림한다.
- earshot 렌더 결과는 만든 사람 소유이고 표기 없이 상업 이용이 가능하다(README Licence).

### BGM
- 듣는 소리 자체가 서비스의 핵심이면 조작 직후 사용 조건을 확인한 실제 소리를 먼저 들려준다. 예를 들어 음악 인식 앱의 ‘듣는 중’에는 노래 한 구절을 2~3초 단독으로 들려준다. 나레이션과 설명용 BGM은 시연이 끝난 뒤 시작한다. 무BGM판에도 시연 소리는 남긴다. 두 판 모두 재생해 조작 시점과 소리 겹침을 확인한다.
- video-shotcraft `assets/audio/bgm/`(Mixkit Free License, 표기 불필요) 또는 같은 라이선스의 Mixkit 곡을 쓴다. 앞 영상과 다른 곡을 쓴다.
- 곡의 조용한 도입부를 쓰지 않는다. 구간별 음량을 재고 에너지가 있는 구간을 고른다.
- 영상의 가장 큰 충격 프레임에 곡의 드롭(또는 강박)을 맞춘다. librosa로 드롭 시점을 재고 `trimBefore`를 식으로 계산한다.
- BGM 단독 신호는 −30~−27 LUFS로 맞춘다. [공통 엔딩](16-shorts-style.md#채널-공통-엔딩) 직전 본편 마지막 30f에 걸쳐 0으로 줄인다. 마지막 대사·자막 뒤의 여백도 이 구간에 포함한다. `bgm` 입력 값으로 같은 타임라인에서 BGM 없는 판도 렌더한다.
- BGM만 남겨 확인한다. `ffmpeg -i <bgm판> -i <무bgm판> -filter_complex "[0:a]aformat=channel_layouts=stereo[a];[1:a]aformat=channel_layouts=stereo,volume=-1[b];[a][b]amix=inputs=2:normalize=0,ebur128" -f null -`. `amix`의 `weights`에 음수를 넣으면 빼기가 되지 않는다.

### 렌더와 음량
- 출력 지연(`OUT_OFFSET`)은 Remotion 4.0.484 + AAC 48kHz + mp4에서 2048 samples(1.28f)로 쟀다(2026-12-12). 버전·코덱·샘플레이트·컨테이너 중 하나가 바뀌면 `scripts/measure_out_offset.py`로 다시 잰다.
- 최종 true peak는 −1 dBTP 이하로 맞춘다. 넘으면 모든 볼륨에 곱하는 `MASTER` 값을 낮춘다. 통합 음량은 −14~−17 LUFS 범위면 된다.
- `ffprobe`에서 Remotion 결과가 전체 범위 `yuvj420p`이면 `ffmpeg -i in.mp4 -vf "scale=in_range=pc:out_range=tv,format=yuv420p" -color_range tv -c:v libx264 -crf 16 -preset slow -c:a copy -movflags +faststart out.mp4`로 변환한다. 오디오를 복사해 지연을 유지한다. 출력이 `yuv420p`인지 다시 확인한다.
- 실제 렌더 영상을 재생해 [독립 검수](16-shorts-style.md#독립-검수)한다. 정지 화면 확인에는 Remotion still과 최종 렌더에서 ffmpeg로 추출한 프레임만 쓴다. 데스크톱 화면을 캡처하지 않는다.
