# 나레이션 TTS 호출 방법 (Gemini)

쇼츠 나레이션은 Gemini TTS로 만든다. 한 명이 읽으면 전체 대본을 한 번에 생성한다. 문제 구간만 문장별로 보완한다. 화면과 동작은 편집을 마친 **실제 발화 시작·끝**에 맞춘다.

## 공통

- 키는 저장소 루트 `.env`의 `GEMIN_API_KEY`(없으면 `GEMINI_API_KEY`)를 스크립트가 직접 읽는다. 키를 출력하거나 다른 파일에 쓰지 않는다.
- TTS 입력은 영어와 숫자를 한글 발음으로 바꾼 문장이다(`AI` → `에이아이`, `335줄` → `삼백삼십오 줄`, `10줄` → `열 줄`). 자막 문구는 원래 표기(숫자·영어)를 쓴다.
- 대본·화면·자막은 [쇼츠 화면의 문구 일치 규칙](rules/18-shorts-screen.md#자막-netflix-한국어-가이드)을 따른다.
- 429(한도 초과)를 받으면 호출을 멈추고 사용자에게 알린다. 응답에 한도 종류나 재개 시간이 있으면 함께 알린다. 사용자가 재개를 요청하면 받아 둔 WAV를 재사용하고 필요한 음성만 요청한다. 503이면 응답의 `retry in …s`(없으면 10초)만큼 기다렸다가 최대 12번 다시 시도한다.

## 전체 대본 한 번에 생성

새 쇼츠는 작업 폴더에 `scripts/tts.mjs`와 `scripts/mux.mjs`를 함께 준비한다. 아래 예시는 전체 대본을 WAV 한 개로 만들고 믹서에 그 파일 경로를 넘기는 방식이다. 기존 프로젝트에서는 각 스크립트의 인수와 출력 파일을 먼저 확인한다. 명령은 해당 편의 작업 폴더에서 실행한다.

1. 같은 장면의 문장은 자연스럽게 이어 쓰고, 호흡이 필요한 문단이나 장면 경계에는 `<short pause>`를 넣는다. 태그는 쉬는 위치를 지정한다. 길이는 반환된 음성에서 잰다. [Gemini TTS 문서](https://aistudio.google.com/docs/speech-generation#pacing-and-pauses)
2. `scripts/tts.mjs`의 `sentences`에 이번 편의 `full` 한 항목만 넣고 `node scripts/tts.mjs`를 실행한다. `public/audio/vo/full_raw.wav`가 있으면 생성을 건너뛴다. 대본을 바꿨다면 이전 원본을 따로 보관하고 실행한다.
3. 원본 WAV를 보관하고, 전사로 문장 누락·반복·잘림을 확인한다. 전사로 문장을 찾고 파형으로 발화 시작·끝을 잰다. 숨과 말끝을 보존하며 쉼 구간만 잘라내거나 무음을 넣어 [말 사이 간격](rules/18-shorts-screen.md#정지와-겹침)에 맞춘다.
4. 기존 믹서가 `NN.wav`를 받으면 같은 원본에서 구간을 잘라 쓴다. 이름을 나열하거나 따로 녹음한 곳은 앞뒤 문장과 이어서 듣는다. 목소리나 억양이 갑자기 달라지면 앞뒤 대사와 한 호흡으로 다시 녹음한다. 편집·보완을 끝낸 뒤 [길이를 다시 잰다](#길이-재기).

## 편집한 나레이션과 영상 합치기

- 믹서의 타임라인·효과음 목록·BGM 경로와 음량을 이번 편에 맞춘다. 엔딩까지 포함한 무음 영상은 `out/silent.mp4`, 편집한 나레이션은 `public/audio/vo/full.wav`로 준비한다.
- `node scripts/mux.mjs public/audio/vo/full.wav`를 실행한다. `out/final.mp4`와 `out/no-bgm.mp4`의 [음량과 출력 형식](rules/19-shorts-sound.md#렌더와-음량)을 확인한다.

## 문장별 생성

- [쇼츠 작업 폴더](rules/16-shorts-style.md#폴더)의 `scripts/tts.mjs`에서 이번에 생성할 문장만 바꾼다.
- `public/audio/vo/NN_raw.wav`를 받아 다듬은 `NN.wav`를 만든다. 이미 받은 원본은 재사용한다. 대본이 바뀌면 해당 번호의 이전 원본을 옮긴 뒤 다시 생성한다.

## 호출

| 항목 | 값 |
|---|---|
| 주소 | `POST https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-lite-tts:generateContent` |
| 인증 | 헤더 `x-goog-api-key: <키>` |
| 목소리 | `Kore` |
| 출력 | WAV(base64, `candidates[0].content.parts[].inlineData.data`, 2026-12-12 기준 mimeType `audio/wav`) |

요청 본문

```json
{
  "contents": [{ "parts": [{ "text": "<TTS 입력 대본>" }] }],
  "generationConfig": {
    "responseModalities": ["AUDIO"],
    "speechConfig": { "voiceConfig": { "prebuiltVoiceConfig": { "voiceName": "Kore" } } }
  }
}
```

- 받은 데이터가 `RIFF`·`WAVE`로 시작하면 **바이트 그대로** 저장한다. 헤더를 덧씌우면 끝의 메타데이터가 소리로 나와 지직거린다. 헤더 없는 PCM(`audio/L16;rate=…`)일 때만 WAV 헤더를 붙인다.

## 문장별 WAV 다듬기

앞 무음을 자르고, 뒤집어서 뒤 무음을 자른 뒤 다시 뒤집고, 1.1배속으로 만든다. 말 앞 0.08초, 말 뒤 0.15초를 남긴다.

```
silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08:detection=peak,
areverse,
silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.15:detection=peak,
afade=t=in:d=0.04,areverse,afade=t=in:d=0.01,atempo=1.1
```

출력은 48kHz 모노 16비트(`-ar 48000 -ac 1 -c:a pcm_s16le`)다. `silenceremove`의 `stop_periods`로 뒤를 자르면 문장 안의 짧은 쉼에서 잘리므로 쓰지 않는다.

## 길이 재기

문장별 WAV 길이는 `ffprobe`로 재고 프레임(30fps)으로 바꾼다. 앞뒤 무음이 포함되므로 발화 구간은 따로 잰다. 전체 대본과 문장별 WAV 모두 문장별 실제 발화 시작·끝을 [쇼츠 기획 담당자](rules/16-shorts-style.md#역할-나누기)에게 전달한다.
