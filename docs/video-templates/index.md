# Remotion 공통 영상 템플릿

장면에 필요한 컴포넌트를 골라 영상 프로젝트에 복사한다.

## 설치와 검사

1. Remotion 4 프로젝트의 `src/templates/`에 [Scene.tsx](Scene.tsx), [layout.ts](layout.ts)를 복사한다. [테스트](layout.test.mjs)와 [무음 예시](Demo.tsx)도 같은 경로에 둔다.
2. [영상 글꼴 기준](../../_design/index.md#영상-글꼴)에 따라 `LINESeedKR-Rg.woff2`와 `LINESeedKR-Bd.woff2`를 `public/fonts/`에 넣는다. `src/fonts.ts`에 400·700을 등록하고 로딩을 기다리는 `loadFonts()`가 없으면 [fonts.ts](fonts.ts)를 참고한다. 새 프로젝트에서는 이 파일을 `src/fonts.ts`로 복사한다.
3. dev-log 루트에서 `node _design/check.mjs --tokens <프로젝트 경로>`로 프로젝트 루트의 `product-tokens.ts`를 생성한다. 아래 명령은 영상 프로젝트 루트에서 실행한다. 검사 환경은 Node 26, TypeScript 6, Remotion 4.0.484다.

```sh
npx tsc --noEmit
node src/templates/layout.test.mjs
npx remotion render src/templates/Demo.tsx PairShort PairShort.mp4 --muted
npx remotion render src/templates/Demo.tsx PairLong PairLong.mp4 --muted
```

## 장면에서 호출

[실행 예시](Demo.tsx)는 외부 사진 없이 두 카드에 같은 배치 함수를 쓴다. 사진을 쓸 때는 `public/left.jpg`와 `public/right.jpg`를 준비하고 `src/`의 장면에서 아래처럼 호출한다. `Sequence` 안의 시각은 장면 첫 프레임을 0으로 센다.

```tsx
import {staticFile} from 'remotion';
import {PhotoPair, Scene} from './templates/Scene';

export function Comparison() {
  return <Scene cues={[
    {from: 3, to: 48, lines: ['사진 두 장이에요']},
    {from: 54, to: 129, lines: ['오른쪽 사진을', '더 크게 볼게요']},
  ]} move={{from: 56, duration: 30, end: {zoom: 1.05}}}>
    <PhotoPair left={staticFile('left.jpg')} right={staticFile('right.jpg')}
      focus="right" focusAt={54}/>
  </Scene>;
}
```

## 기존 규칙과 코드 대응

- [18장 자막](../rules/18-shorts-screen.md) · `Scene cues={SUBS}` 또는 `<Subtitles cues={SUBS}/>` 중 하나만 쓴다. `[from, to)`에 한두 줄을 표시한다. 발화 전체가 화면에 있으면 `shownInScene: true`로 영상 자막만 숨기고 SRT에는 남긴다.
- 쇼츠 1080×1920은 x=500, 첫 줄 위 y=1260, 흰색 72px, 줄 높이 90px다. 두 줄 하단 y=1440, 폭 880px다. 두 형식 모두 배경 도형 없이 첫 줄을 고정한다. 흰 캔버스에서 쇼츠만 글자 외곽선을 기본 적용한다. 장면 대비에 맞춰 각 자막의 `outline`을 지정한다. 켜면 양쪽 2px씩을 제외한 실제 글자 폭을 검사한다.
- [20장 이동과 배치](../rules/20-shorts-motion.md) · `pairAt(format, 'right', frame - focusAt)`의 각 `{left, width}`만 가져와 두 UI를 배치할 수 있다. `equal`은 1대1, `left`·`right`는 18프레임에 걸쳐 한쪽을 키운다. 3대2는 템플릿 기본값이다. `PhotoPair`는 각 칸에 사진을 채우므로 가장자리가 잘릴 수 있다.
- `Scene`의 `move`를 생략하면 고정이다. `start`에서 `end`까지 `x, y, zoom`을 한 경로로 보간한다. 해당 장면 좌표가 세로 (500, 760), 가로 (960, 410)에 온다. 기본 이동은 30프레임이다. 결과 3~6프레임 전에 멈춘다. 자막과 `overlay`는 화면에 고정한다.
- `<CardChange from={30} previous={a} next={b} labels={[oldText, newText]}/>`는 그림만 10프레임 교체한다. 같은 자리의 글자와 숫자는 `labels`로 분리해 시작 프레임에 한 번 교체한다.
- [21장 가로 자막·챕터](../rules/21-longform.md) · 1920×1080은 x=960, 첫 줄 위 y=803·중심 y=840, 잉크색 62px, 줄 높이 74px, 두 줄 하단 y=951, 폭 1728px다. `<Chapters items={chapters} end={outroFrom}/>`은 진행선 y=962, 챕터명 y=1010이다. 본편 전체에서 한 번만 그린다. 데모의 짧은 두 구간은 동작 확인용이다.
- 기존 구현은 [공통 엔딩](../rules/16-shorts-style.md#채널-공통-엔딩)과 [TTS·믹싱](../tts.md#전체-대본-한-번에-생성)을 참조한다. 로컬 `scripts/check-posts.mjs`는 렌더 파일 규격을 검사한다. `_motion/ui-plus-comparison/instagram.html`은 한 상태로 그림·개수·강조를 갱신하는 실행 예시다. `../shorts-lab/toss-transfer-01/scripts/subs.mjs`는 해당 대본과 자막을 대조하고 줄 길이, 14자/초 상한, 25프레임~7초 표시, 2프레임 이상 간격을 검사한다.

실제 발화 일치·읽기 속도는 영상별로 검사한다. 한 줄과 두 줄의 전환, 최대 이동·확대 때의 잘림과 겹침, 글자 대비와 장면의 완성도는 최종 렌더로 확인한다. 여러 경유점, 3D 이동, 매치 컷은 장면별로 구현한다.
