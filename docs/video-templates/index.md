# Remotion 공통 영상 템플릿

## 예시 일러스트

공통 템플릿은 [MintScene.tsx](MintScene.tsx)와 [illustration.ts](illustration.ts) 두 파일이다. Remotion 4 프로젝트의 `src/templates/`에 복사한다. [설치와 검사](#설치와-검사) 2~4단계에 따라 글꼴과 토큰을 준비하고 부모에서 `ui.light.font`를 적용한다.

### 공통 컴포넌트 목록

기본 두 파일과 필요한 소품 파일만 같은 폴더에 둔다. [설계·재사용·검수·등록 순서](../rules/18-shorts-screen.md#예시-일러스트)를 따른다.

- 인물·이동 [MintScene.tsx](MintScene.tsx) — 사람 `<Person step={step}/>`, 물건 이동 `<Transfer from={[0,0]} to={[100,0]} progress={t}><Oil/></Transfer>`
- 정면 인물·가게 [PaperShop.tsx](PaperShop.tsx)와 [크림색 팔레트](paper-palette.ts) — `<FrontPerson name="민지" look={-1} blink={1} reach={[1,0]}/>`의 기준점은 두 눈 사이. 시선은 왼쪽 −1~오른쪽 1, 눈과 두 팔은 0~1. 편지를 받을 때 인물 위에 `<Envelope socks={false}/>`와 `<Grip/>`을 같은 그룹으로 얹는다. 왼손 쪽은 손가락을 좌우 반전한다.
- 같은 파일의 `<Shop name="신발" socks={false}/>`, `<Product socks={true}/>`, `<Desk title="상담업체 A" incident="사고 1회"/>`는 가게·상품·상담 창구다. 부모 SVG 그룹에서 위치와 시간을 정한다.
- 클레이 도서관·기록 [ClayLibrary.tsx](ClayLibrary.tsx)는 영상 프로젝트의 `src/templates/`에, [좌표 파일](../../_data/clay_library.json)은 프로젝트 루트의 `_data/`에, [두 시트](clay/index.md#도서관)는 `public/clay/`에 복사한다. SVG 안에서 `<ClayLibrary kind="book" width={120}/>`처럼 쓴다. 원점은 밑면 중앙이고 높이를 생략하면 원본 비율을 유지한다.
- 클레이 가게·상담 창구 [ClayShop.tsx](ClayShop.tsx)를 `src/templates/`에, [소품 시트](clay/shops.png)를 `public/clay/`에 복사한다. SVG에서 `<ClayShop kind="shoe"/>`의 `kind`는 운동화 가게 `shoe`, 양말 가게 `socks`, 상담원 `agent`, 열린 봉투 `letter`다. 원점은 밑면 중앙이다. `<ClaySlip color={p.blue}/>`는 중앙이 원점인 202×72 문의지다. 글자와 동작은 부모가 정한다.
- 같은 파일의 `<ClayCustomer kind="book"/>`에는 [두 손님과 장부, 닫힌 봉투](clay/customers.png)를 `public/clay/`에 복사한다. 정면 손님 `minji`, 안경 쓴 손님 `other`, 장부 `book`, 닫힌 봉투 `closed`의 원점은 밑면 중앙이다.
- 창고 [Warehouse.tsx](Warehouse.tsx) — 작업자 `<Picker step={step}/>`, 선반·상자 `<Rack><Carton/></Rack>`, 통로 `<Route y={800}/>`, 거리 `<Distance name="식용유" meters={8}/>`
- 식용유·소금 [Warehouse.tsx](Warehouse.tsx) — `<Oil/>`, `<Salt/>`
- 승용차·터널·도로 [Road.tsx](Road.tsx)와 [도로 팔레트](road-palette.ts) — `<Car/>`는 주황색 실차, `<Car color={roadInk.jade} brake/>`는 정차한 앞차, `<Car color={roadInk.blue} outline/>`은 점선 위치 표시다. 바퀴 접지선 중앙이 원점이고 `rotation`으로 바퀴 회전각을 도 단위로 준다. `<Tunnel width={700} height={300}/>`과 `<Road width={780}/>`은 노면 왼쪽 끝을 원점으로 쓴다.
- 클레이 승용차·터널·도로 [ClayRoad.tsx](ClayRoad.tsx)와 [투명 소품 8개](clay/index.md) — TSX는 `src/templates/`, PNG는 `public/clay/`에 복사한다. SVG 안에서 `<ClayCar rotation={angle} brake={stopped}/>`를 쓰고 청록 차는 `variant="teal"`로 고른다. 바퀴 접지선 중앙을 기준으로 움직이며 각도는 도 단위다. `<ClayTunnel/>`, `<ClayRoad/>`, `<ClaySlope/>`의 원점은 노면 왼쪽 끝이다.
- 클레이 요금소·안테나·단말기·선불카드·통행권·나무 [투명 소품 6개](clay/index.md#요금소와-통행료)는 필요한 PNG만 `public/clay/`에 복사한다. [ClayRoad.tsx](ClayRoad.tsx)의 `Layer`를 SVG 안에서 `<Layer src="clay/gate.png" x={0} y={0} width={460} height={660}/>`처럼 쓴다. 원점은 PNG의 왼쪽 위다.
- 김·라면·참치캔·과자·생수 [Foods.tsx](Foods.tsx) — `<Food kind="라면"/>`의 kind에 앞 네 이름 중 하나를 넣는다. 생수는 `<WaterBottle/>`을 쓴다.

### 새 장면 만들기

- [클레이 제작·검수 기준](../rules/18-shorts-screen.md#예시-일러스트)에 맞춰 [공용 소품](clay/index.md)부터 찾는다. [ClayRoad.tsx](ClayRoad.tsx)처럼 SVG 그룹의 (0, 0)을 접지점이나 회전축에 맞춘다. 기존 평면 예시는 배치와 동작을 참고한다.
- `MintScene`의 기본 배경은 `ink.mint`다. [편별 색과 인물 방향](../rules/18-shorts-screen.md#예시-일러스트)에 맞춰 작업 폴더의 `illustration.ts`와 인물 컴포넌트를 조정한다. 가운데 제목은 1080×1920에서 x=540, 그림 하단 y=1244, 1920×1080에서 x=960, 그림 하단 y=780이다.
- `Person`은 160×200 비율의 뒷모습이다. `step`은 한 걸음 주기 0~1이며 멈추면 0이다. 필요한 소품만 `held`로 손에 넣는다. `phase`는 일정한 속도, `motion`은 출발과 도착이 부드러운 진행률을 반환한다. `Transfer`는 임의의 SVG 그룹을 두 좌표 사이로 옮긴다. `lift`는 들어 올리는 높이다.

아래처럼 새 장면 파일에서 필요한 요소를 조합한다. 예시는 편지를 전달하는 세로 장면이다.

```tsx
import {useCurrentFrame} from 'remotion';
import {MintScene, Person, Transfer, motion} from './templates/MintScene';
import {ink} from './templates/illustration';

export function Letter() {
  const t = motion(useCurrentFrame(), 15, 45);
  return <MintScene title="편지 전달 예시">
    <svg x={200} y={650} width={240} height={300}><Person/></svg>
    <g transform="translate(1080 0) scale(-1 1)">
      <svg x={200} y={650} width={240} height={300}><Person/></svg>
    </g>
    <Transfer from={[409, 732]} to={[671, 732]} progress={t} lift={60}>
      <rect x={-45} y={-30} width={90} height={60} rx={4} fill={ink.cream}/>
      <path d="M-44 -28L0 5L44 -28" fill="none" stroke={ink.brown} strokeWidth={4}/>
    </Transfer>
  </MintScene>;
}
```

### 창고 사용 예시

- 창고 동작을 재현할 때만 공통 두 파일 옆에 [창고 소품과 장면](Warehouse.tsx), [6초 무음 실행 예시](WarehouseDemo.tsx)를 추가한다.
- 본편에서 `import {Warehouse} from './templates/Warehouse'` 후 `<Sequence from={0} durationInFrames={180}><Warehouse/></Sequence>`로 호출한다. 부모에서 `loadFonts()`를 한 번 실행하고 `ui.light.font`를 상속한다. `registerRoot`가 있는 실행 예시는 별도 진입점으로만 쓴다.
- 새 장면은 같은 파일의 SVG 부품만 골라 쓴다. `<Rack><Carton/></Rack>`은 상자가 있는 선반, `<Rack/>`은 짧은 선반이다. 같은 `<Oil/>`을 두 위치에 놓고 `<Salt/>`는 건너편에 놓는다. `<Picker step={step}/>`은 0에서 멈추고 0~1이 한 걸음 주기다. 이동 중에만 16프레임마다 한 주기를 반복한다. `Route` 끝과 작업자 중심은 같은 y를 받는다. `Distance`의 `pick`은 상품 이동률과 맞춰 집는 동안 글자를 숨긴다.
- 예시 좌표는 1080×1920, 30fps, 중앙 x=540, 선반 바깥 여백 양쪽 56px, y=1000−52×거리(m)다. 위쪽이 앞이다. 자막은 y=1260~1440을 비워 두고 별도로 얹는다. 소재를 바꾸면 배치와 시점을 실제 설명에 맞춘다.

영상 프로젝트에서 PowerShell로 실행한다.

```powershell
npx tsc --noEmit
npx remotion still src/templates/WarehouseDemo.tsx Warehouse warehouse-start.png --frame=0
npx remotion render src/templates/WarehouseDemo.tsx Warehouse warehouse.mp4 --muted --image-format=png
$video = ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames -of json warehouse.mp4 | ConvertFrom-Json
$v = $video.streams[0]
if ($v.width -ne 1080 -or $v.height -ne 1920 -or $v.r_frame_rate -ne '30/1' -or $v.nb_frames -ne 180) { throw '렌더 규격 오류' }
```

180프레임을 무음으로 확인한다. 0f에 양쪽 선반과 출발점이 보이고, 15~79f에 8m 전진한다. 79~95f에 앞쪽 병만 집고 95~127f에 병을 들고 2m 더 간다. 127~143f에 소금을 담는다. 뒤쪽 병은 끝까지 제자리에 있고, 143~179f에 두 상품과 합계 10m가 정지해 있어야 한다.

## 쇼츠 설명 장면

**한 화면에서 한 가지 변화만 추적한다.** 수치가 핵심이면 [숫자와 통계](../rules/20-shorts-motion.md#숫자와-통계)에서 표현을 고른다. 맨 위에 상황을 작게 쓰고 왼쪽 두 줄 제목에서 바뀌는 말만 강조한다. 행으로 비교할 때는 이름을 왼쪽, 숫자를 오른쪽에 맞춘다. 판정 뒤에도 기준이 된 값은 제자리에 남기고 결과를 한 줄로 보여 준다.

- 새 쇼츠의 수치·기록·상태 설명은 [Editorial.tsx](Editorial.tsx)를 쓴다. 사진·지도·제품·공식 앱 화면은 원래 구도와 조작을 살린다. 휴대폰 틀과 실제 앱의 버튼·카드는 허용한다. 원리 설명을 앱 안에 새 UI로 그려 넣지 않는다. 공간이나 경로 자체가 원리인 장면은 위치 관계를 유지하고 아래 색·정렬·동작 기준을 적용한다.
- 흰 바탕, 먹색 본문, 서비스 강조색 한 가지. [공통 토큰](../../assets/css/product.css)과 [영상 글꼴](../../_design/index.md#영상-글꼴)을 쓴다. 강조색은 바뀐 값과 결과에 쓴다. 색을 빼도 문구와 위치로 판정이 읽혀야 한다. 설명용 카드·배지·색면·둥근 테두리·그림자·발광·그라데이션은 쓰지 않는다. 행은 가는 가로선과 여백으로 구분한다.
- 1080×1920, 30fps. x=118~930, 상단 y=300부터 시작한다. 맥락 46px, 행 이름 50px, 제목 112px, 숫자 116~152px. 자막 영역 y=1260~1440을 비운다. 무음 시안에서만 `silent`로 제목 144px, 숫자 최대 202px까지 키운다. 긴 문구는 뜻 단위로 나눈다. 글자 폭을 누르거나 임의로 축소하지 않는다.
- 고정 카메라에서 변하는 값만 진입·교체·강조한다. [editorialAt](layout.ts)은 장면 안의 `enter`(진입 시작, 기본 5f)와 `decide`(판정, 기본 43f)를 받는다. 두 시점은 실제 발화에 맞춘다. 진입 10f, 중복 행 접기 12f, 판정 3f 뒤 결과 등장 11f, 이후 정지. 판정 전후 문구는 한 프레임에 교체한다. 곡선은 cubic-bezier(.62, 0, .17, 1). 무관한 흔들림·회전은 넣지 않는다.
- 검수할 때 진입 전·두 값이 보일 때·판정 직전과 직후·정착 후를 휴대폰 크기에서 무음으로 본다. 중복과 서로 다른 값을 구별할 수 있는지, 숫자가 포개지거나 결과가 먼저 뜨지 않는지, 자막과 겹치지 않는지 확인한다. 실패하면 원인과 시점을 적고 수정한다.

### 장면 선택

[호출 예시](Examples.tsx)를 보고 `src/explain/*.tsx`에서 `import {Editorial} from '../templates/Editorial'`로 직접 호출한다. 시각 속성은 공통 파일에서 관리한다. `context`는 상황, `before`와 `after`는 제목 두 줄, `result`는 결과 이름과 값이다. `accent`에 등록된 이름을 쓴다. 새 서비스는 공통 색 토큰과 허용 이름에 함께 추가한다.

- `merge` · 같은 요청이 두 번 온 경우에만 쓴다. `row` 한 쌍을 두 번 보여 주고 두 번째 행을 접는다. 서로 다른 요청을 합치지 않는다.
- `compare` · `rows` 두 쌍을 남겨 차이를 읽게 한다. 결과는 아래 한 줄에 표시한다.
- `change` · `label` 위치를 고정하고 `values`의 이전 값을 다음 값으로 바꾼다.
- 카운터는 장면 프레임에 따라 계산한 문자열을 `values`나 `rows`에 전달할 수 있다. 막대·점·선처럼 새 도형이 필요한 연출은 공통 `Editorial`에 해당 동작을 추가한 뒤 사용한다.
- `unruled`는 구분선을 뺀다. 값이나 결과 이름을 기다리는 동안 빈 문자열을 쓰면 자리표시가 없다. `compare`에서 `valueFrames={[첫째, 둘째]}`를 지정하면 두 항목명은 처음부터 보이고 각 값은 지정한 장면 프레임부터 10f에 걸쳐 나타난다.

자막은 `cues` 또는 외부 자막 중 한 곳에서만 그린다. 흰 설명 화면에서는 먹색 자막을 쓴다. `Editorial`은 자동 적용하고 외부 자막은 `<Subtitles cues={SUBS} ink/>`로 지정한다. 장면을 `Sequence`로 감싸서 상대 프레임 0부터 시작한다. 예시 90f는 시안 길이다. 본편은 [발화와 정지](../rules/18-shorts-screen.md#정지와-겹침)에 맞춰 결과를 읽을 시간을 둔다.

## 설치와 검사

1. Remotion 4 프로젝트의 `src/templates/`에 [Scene.tsx](Scene.tsx), [layout.ts](layout.ts), [Editorial.tsx](Editorial.tsx), [테스트](layout.test.mjs)를 복사한다. 갤러리를 실행하려면 [Demo.tsx](Demo.tsx)도 같은 경로에 두고 [Examples.tsx](Examples.tsx)는 `src/explain/`에 둔다.
2. [영상 글꼴 기준](../../_design/index.md#영상-글꼴)에 따라 `LINESeedKR-Rg.woff2`와 `LINESeedKR-Bd.woff2`를 `public/fonts/`에 넣는다. `src/fonts.ts`에 400·700을 등록하고 로딩을 기다리는 `loadFonts()`가 없으면 [fonts.ts](fonts.ts)를 참고한다. 새 프로젝트에서는 이 파일을 `src/fonts.ts`로 복사한다.
3. dev-log 루트에서 `node _design/check.mjs --tokens <프로젝트 경로>`로 프로젝트 루트의 `product-tokens.ts`를 생성한다.
4. 첫 장면과 최종본 렌더 전 dev-log 루트에서 `node _design/check.mjs --check-shorts <프로젝트 경로>`를 실행한다. 실패하면 수정 후 렌더한다. `--review-video`도 같은 검사를 한다. 전체 TSX의 직접 색상·장식, `src/explain/` 하위 TSX의 직접 호출·스타일 우회·공통 파일 일치를 검사한다. 폴더 밖 장면의 용도와 동적 생성 코드는 자동으로 판별하지 못하므로 검수자가 확인한다.
5. 아래 명령은 영상 프로젝트 루트에서 실행한다. 검사 환경은 Node 26(ES 모듈), TypeScript 6, Remotion 4.0.484다.

```sh
npx tsc --noEmit
node src/templates/layout.test.mjs
npx remotion render src/templates/Demo.tsx EditorialGallery gallery.mp4 --muted
npx remotion render src/templates/Demo.tsx PairShort PairShort.mp4 --muted
npx remotion render src/templates/Demo.tsx PairLong PairLong.mp4 --muted
```

## 장면에서 호출

[실행 예시](Demo.tsx)의 갤러리는 중복·비교·변경을 3초씩 보여 준다. PairShort·PairLong은 두 대상의 배치와 카메라 이동 확인용이다. 사진을 쓸 때는 `public/left.jpg`와 `public/right.jpg`를 준비하고 `src/`의 장면에서 아래처럼 호출한다.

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
