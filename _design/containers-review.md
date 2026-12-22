# Docker·쿠버네티스 본문 그림

2026-12-22 · [Docker 5편](../_posts/docker/index.md) · [쿠버네티스 9편](../_posts/kubernetes/index.md) · [시트와 공용 좌표](../docs/video-templates/clay/index.md#밀키트-주방과-항구)

- [Docker](../_includes/docker-art.html) 57장 중 49장에 클레이 소품을 넣었다. 당근 표시 상자는 이미지, 빨간 냄비는 조리대, 냉장고는 볼륨이다. 빌드 단계의 육수·소스·고명은 같은 그릇·병·당근으로 표시한다.
- [쿠버네티스](../_includes/kubernetes-art.html) 103장 중 89장에 클레이 소품을 넣었다. 배와 상자를 따로 놓아 적재 수와 빈자리를 보여 준다. 교대할 때 옛 버전은 주황, 새 버전은 청록이다. 멈춘 대상에 ×, 주의할 조건에 !를 붙인다.
- 나머지 22장은 명령어·수치·상태·기호 중심이다. 같은 화면 배경과 비교 구분선을 적용했다. 본문·그림 문구·대체 설명·이동 경로는 변경 전과 대조했다.
- Sol 3명이 Chrome 320·390·1440px 라이트·다크에서 전편을 독립 검수했다. Docker의 재료 대응과 글자 간격, 항구의 장부·창고·수신자·보관함 생성 프로그램, 주황 상자 아래 잔상을 수정하고 재검했다. 이동 효과 35개는 한 주기 33개 시점에서 위치와 화면 이탈을 확인하고 동작 줄이기도 점검했다.

## 내장 ImageGen 프롬프트

투명 배경을 켜고 각 시트를 따로 생성했다. 공통 문장 뒤에 해당 시트 문장을 붙인다.

```text
Create a single square transparent PNG sprite atlas. EXACTLY nine isolated handmade matte polymer clay miniatures, precisely three rows by three columns of equal square tiles. Each object centered in its own cell, fully visible, clear transparent gutters on every side. No grid lines or frames. Orthographic straight front view, level horizontal baselines, soft light upper left, tactile fine clay grain, rounded dimensional edges, bold simple minimal forms legible at 36px. Cheerful saturated teal, orange, cream and navy. Absolutely NO text, letters, numbers, logo, writing or marks. No backdrop, floor or outside shadows.
```

### [밀키트 주방](../assets/images/clay-kitchen.png)

```text
A meal kit and cooking explainer. Top row left: a round tomato red lidded cooking pot with small ivory handles and brass knob, no steam. Top middle: closed rectangular kraft cardboard meal kit box sealed with a green paper sleeve with one small raised orange carrot emblem. Top right: upright mint teal two-door refrigerator with silver handles on the left and freezer at top. Middle row left: a miniature house with warm yellow walls, coral roof, front door, one window, little chimney. Middle center: a squat dark brown glass soy sauce bottle with red screw cap, plain pale yellow label, no writing. Middle right: shallow white bowl piled high with bright red chili powder. Bottom row left: a single fresh orange carrot with green top angled diagonally. Bottom middle: shallow teal bowl of yellow soup with scallion bits, no spoon. Bottom right: a small factory building with blue sawtooth roof and two red brick smokestacks, no smoke.
```

### [항구](../assets/images/clay-harbor.png)

```text
A commercial shipping harbor explainer. Top row left: a single maritime cargo ship side view with a dark navy hull and coral red waterline, a white bridge cabin at one end and flat empty deck, no water, no boxes. Top middle: one squat rectangular bright orange corrugated freight shipping container, plain ribbed side facing front, darker corner fittings. Top right: a compact port traffic control tower with flared dark blue glazed control room, teal roof, short thick ivory tower and one antenna. Middle row left: a little service counter brass golden desk bell with a button on top on a dark base. Middle center: a smiling adult harbor worker bust, in a yellow safety helmet, navy jacket with orange vest. Middle right: a single short blue steel locker showing one door with small vent slots at top and brass handle. Bottom row left: a miniature port gate archway, two chunky teal columns supporting a flat ivory beam with red diagonal stripes, transparent opening. Bottom middle: a navy clipboard with ivory paper and silver top clip, 3 short raised teal lines representing notes. Bottom right: a chunky golden door key tilted diagonally with round loop.
```

### [공용 도구](../assets/images/clay-tools.png)

```text
Top left: one squat rectangular TEAL corrugated freight shipping container, plain ribbed side facing straight front, dark navy corner fittings. Top middle: a closed upright wooden golden brown door within teal doorframe, brass knob. Top right: same golden brown door in same teal doorframe but WIDE OPEN facing outward to the left with empty dark center. Middle left: a slightly angled blank yellow luggage tag with a small hole and loop of cord. Middle center: a miniature blue and green planet Earth showing simple raised continents, no base. Middle right: a freestanding hourglass with orange sand, thick turquoise top and bottom, light blue glass. Bottom left: small orange and yellow campfire flame alone with no logs. Bottom middle: friendly adult chef bust wearing a white chef's hat and apron with red neckerchief. Bottom right: a single upright white sheet of paper with folded corner and three short raised blue lines, no letters or writing, thick blue edging.
```
