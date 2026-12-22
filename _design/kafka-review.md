# Kafka 8편 클레이 그림 점검

2026-12-22 · [글 목록](../_posts/kafka/index.md) · [공용 심벌](../_includes/kafka-art.html) · [쇼츠 사용법](../docs/video-templates/clay/index.md#택배-물류센터)

## 적용 범위

- 8편 93장 중 소품이 있는 92장에 클레이를 적용했다. 1편 9번째 그림은 사용 조건을 비교하는 글자와 기호만 있다. 경로·값·상태는 평면으로 구분한다.
- 주황색 옷은 담당자, 청록색 지붕은 센터, 남색 지붕은 개별 건물이다. 리더 건물과 대표 관리실에는 주황색 띠를 붙인다. 빈 상자는 뚜껑이 열려 있고, 지워진 자리는 점선으로 남는다.
- [택배](../assets/images/clay-parcels.png)와 [장비](../assets/images/clay-equipment.png)는 내장 ImageGen으로 만든 1254×1254 투명 PNG다. [좌표](../_data/clay_logistics.json)는 원본 기준이다. [도서관](../assets/images/clay-library.png)의 서버·노트북·시계와 [기록](../assets/images/clay-records.png)의 장부, [도로](../docs/video-templates/clay/wheel.png)의 바퀴는 기존 쇼츠 원본을 쓴다.

## 확인 결과

- Sol 독립 디자인 검수 3명이 1~3편, 4~6편, 7~8편을 나눠 Chrome 320·390·1440px 라이트·다크에서 전편을 확인했다. 선반 대비, 2편 묶음 예시, 4편 커밋 실패, 7편 장부와 기한 표시를 고친 뒤 재검했다.
- Jekyll 빌드, 디자인 정적 검사, 글 검사, 도식 검사 통과. 7편 31자 소제목의 기존 길이 주의는 유지했다. Chrome은 GPU 프로세스 오류로 임시 프로필에서 외부 도메인을 차단하고 로컬 빌드만 검사했다.
- 28개 이동 효과는 한 주기당 33개 시점에서 이동과 화면 이탈 여부를 검사했다. 동작 줄이기에서 모두 숨겨졌다. 8편의 움직이는 기록지도 같은 설정을 따른다.
- 변경 전후 본문과 메타데이터, 접근성 설명, 이동 경로가 같다. 로컬 8개 URL에서 새 시트 참조를 확인했다.
- 작업 저장소에 8편의 독립 검수 해시를 기록했다. `--verify`에서 그림 93장 모두 배치 의심 0곳으로 통과했다.

## 생성 프롬프트

### 택배 시트

```text
Square transparent PNG sprite atlas for educational articles and shorts about parcel logistics. EXACTLY 9 isolated handmade matte polymer clay miniatures arranged as 3 equal rows by 3 equal columns, each object centered in its square cell, transparent gutters, no frames or grid. Front-facing orthographic view, level bases for placing on shelves, soft light upper left, warm tactile fine clay grain, rounded forms with dimensional edges. Bold simple forms clear at 36px. Absolutely NO typography, letters, numbers, marks, branding, external shadows, backdrop, floor or extra props.
Top left: a sealed, squat, light brown kraft shipping box viewed straight from the front with a little top and right side visible. A golden strip of packing tape across the top only. One large BLANK ivory rectangular label covers most of its front face. Top middle: a smiling adult parcel courier standing, full body, wearing orange cap, orange jacket and navy trousers, black shoes, hands by sides holding nothing. Top right: a matching brown EMPTY shipping box, open at top showing deep dark hollow, short folded flaps, same large blank ivory label on front.
Middle left: a wide distribution hub with three garage loading doors, teal gabled roof, warm ivory walls and a tiny golden parcel emblem on gable. Middle center: a compact single warehouse building with one big central blue roller shutter, two small windows, ivory walls and dark navy gabled roof WITHOUT ANY orange. Middle right: a small square dispatch office building with a flat navy roof, teal radio beacon on top, pale blue wall, wide blue window and door. NO orange.
Bottom left: tiny neighborhood storefront, red and cream striped scalloped awning, golden walls, teal shop window and door, no signs, no goods. Bottom center: a dark teal wheeled waste cart, wide rectangular open bin with an orange band, two small casters, no handle or lid. Bottom right: a steel-blue filing cabinet with three drawers, tiny ivory nameplates and handles. Leave space around all silhouettes.
```

### 장비 시트

```text
Create a single square transparent PNG sprite atlas. Nine separated handmade polymer clay props, exactly a 3 x 3 grid with transparent gaps, no frame or visible grid lines. Each object centered in its own square cell. Bright cheerful, tactile matte modeling clay, soft rounded edges, fine clay grain, soft upper-left light. Orthographic dead straight front view with horizontal bases. Simple forms legible at icon scale. No letters, numbers, symbols, stamps, writing, words, watermarks or outside shadows. Transparent background.
Top left tile: ONLY the cab of a toy flatbed lorry, orange cab with a pale sky blue window, seen in exact side view facing RIGHT. No wheels, NO cargo bed, no rear of truck, a flat straight underside. Top middle tile: a single long thin horizontal rectangular navy blue clay beam with gently rounded ends like a miniature shelf plank in front view; width 8x height. Top right tile: ONLY a wide, low navy blue trapezoidal warehouse roof, horizontal top narrower than base, flat bottom edge, no walls windows or details, width 5x height.
Middle left: a squat navy desktop calculator with a large empty ivory display filling upper two thirds, one row of 4 chunky buttons below, last button orange. Middle center: a vertical teal database made of three stacked short cylinders. Middle right: a small simple blue-gray computer hard disk drive with silver circular platter and reader arm seen face on, square casing.
Bottom left: a small upright cream white paper receipt with serrated bottom and three short raised blue horizontal rules near top, BLANK bottom half, no text. Bottom middle: a modern vertical smartphone, dark blue case with an orange speech bubble on a cream screen. Bottom right: a small horizontal ivory rectangular notice board with a teal frame, three short raised blue horizontal lines for notes, supported by two short wooden posts. No connecting items, all objects completely isolated.
```
