# 클레이 소품

## 밀키트 주방과 항구

- [주방](../../../assets/images/clay-kitchen.png) · 냄비 `pot`, 밀키트 `kit`, 냉장고 `fridge`, 집 `house`, 소스 `sauce`, 고춧가루 `chili`, 고명 `carrot`, 육수 `soup`, 공장 `factory`
- [항구](../../../assets/images/clay-harbor.png) · 배 `ship`, 주황 상자 `container`, 관제탑 `tower`, 창구 벨 `bell`, 항구 직원 `worker`, 보관함 `locker`, 정문 `gate`, 계획표 `clipboard`, 열쇠 `key`
- [공용 도구](../../../assets/images/clay-tools.png) · 청록 상자 `replacement`, 닫힌 문 `closed`, 열린 문 `open`, 이름표 `tag`, 지구본 `globe`, 모래시계 `hourglass`, 불 `flame`, 주방장 `chef`, 문서 `file`
- ImageGen 투명 원본 3장(각 1254×1254). [Docker](../../../_includes/docker-art.html)와 [쿠버네티스](../../../_includes/kubernetes-art.html)는 [좌표](../../../_data/clay_containers.json)를 공유한다. 쇼츠는 아래 택배 시트와 같은 방법으로 좌표를 합친 뒤 `<ClayLibrary kind="ship" width={144}/>`처럼 쓴다. 배와 상자, 상태 기호와 글자는 따로 배치한다. 주황 상자는 폭 100에 높이 66으로 맞춘다.

## 택배 물류센터

- [택배 시트](../../../assets/images/clay-parcels.png) · 상자 `parcel`, 담당자 `courier`, 빈 상자 `empty`, 센터 `hub`, 건물 `warehouse`, 관리실 `office`, 가게 `store`, 폐기 수레 `cart`, 서류함 `cabinet`
- [장비 시트](../../../assets/images/clay-equipment.png) · 운전석 `cab`, 선반·짐칸 `beam`, 지붕 `roof`, 계산기 `calculator`, 저장소 `database`, 디스크 `disk`, 접수증 `slip`, 휴대폰 `phone`, 안내판 `board`
- [블로그](../../../_includes/kafka-art.html)와 쇼츠가 [좌표](../../../_data/clay_logistics.json)를 공유한다. 영상 프로젝트에서 시트 두 장은 `public/clay/`에 두고 [ClayLibrary](../ClayLibrary.tsx)가 읽는 `_data/clay_library.json`에 택배 좌표를 합친다. 예시 `<ClayLibrary kind="parcel" width={96}/>`. 좌표 순서는 도서관과 같다.
- 상자와 번호, 건물과 리더 띠, 트럭의 운전석·짐칸·[바퀴](wheel.png)는 따로 배치한다. [블로그용 바퀴](../../../assets/images/clay-wheel.png)는 동일한 원본이다. 트럭은 120×60 기준 짐칸 윗면 y=38, 바퀴 중심 (20,50)·(100,50)이다.

## 도서관

- [도서관 시트](../../../assets/images/clay-library.png) · 책상 `desk`, 서고 `shelf`, 책 `book`, 노트북 `app`, 서버 `server`, 서랍 `drawer`, 시계 `clock`, 독자 `person`, 봉투 `envelope`
- [기록 시트](../../../assets/images/clay-records.png) · 자물쇠 `padlock`, 카드 `card`, 일지 `log`, 사진 `photo`
- ImageGen 투명 원본 두 장과 [좌표](../../../_data/clay_library.json)를 [쇼츠](../ClayLibrary.tsx)와 [블로그](../../../_includes/redis-art.html)가 함께 사용한다. 각 항목은 시트 이름, 왼쪽, 위, 폭, 높이 순이다. 서고 윗칸의 책과 책상 위 복사본을 따로 놓고 만료 때 복사본만 없앤다. 글자와 기한은 별도 레이어다.

## 가게·상담 창구

- [가게와 상담원, 봉투](shops.png) · ImageGen으로 제작한 투명 소품 시트. [ClayShop.tsx](../ClayShop.tsx)가 각 물체를 따로 표시한다. 문의지는 편지의 종이 부분을 사용한다.
- [두 손님과 장부, 닫힌 봉투](customers.png) · 같은 조명과 질감으로 제작한 ImageGen 투명 시트. [ClayCustomer](../ClayShop.tsx)에서 손님·장부·봉투를 따로 배치한다.

## 도로

- [주황 차체](car.png) · [청록 차체](teal.png) · [브레이크등](brake.png) · [바퀴](wheel.png)
- [터널](tunnel.png) · [도로](road.png)
- [오르막](uphill.png) `<ClaySlope variant="uphill"/>` · [오르막과 내리막](hill.png) `<ClaySlope/>`

회전축은 바퀴 중앙이다. 두 차체와 브레이크등은 같은 좌표로 겹친다.
기본 크기에서 경사로는 (0, 0)부터 시작한다. 오르막은 (440.2, −204.48)에서 끝난다. 고개는 (527, −244.8)에서 내리막으로 바뀌고 (775, −129.6)에서 끝난다.

## 요금소와 통행료

- [요금소 표지판과 기둥](gate.png) 460×660 · [차로 안테나](antenna.png) 150×108. 표지판 아래에 안테나를 달고 지명과 차로명은 SVG로 얹는다.
- [차량 단말기](terminal.png) 360×195 · [선불카드](card.png) 274×176. 카드 삽입은 단말기 뒤에서 카드를 움직인다. 표시창 글자는 별도로 그린다.
- [종이 통행권](ticket.png) 300×212 · [길가 나무](trees.png) 220×178. 입구 기록을 설명하거나 길가의 위치를 표시할 때 쓴다.

위 치수는 기본 표시 크기다. 원본은 두 배 크기의 투명 PNG다. 필요한 파일을 `public/clay/`에 복사한 뒤 [ClayRoad.tsx](../ClayRoad.tsx)의 `Layer`를 SVG 안에서 `<Layer src="clay/terminal.png" x={-180} y={-97.5} width={360} height={195}/>`처럼 호출한다. 이 예시는 단말기 중앙이 그룹의 원점이다.

## 위에서 본 차량과 다차로 도로

[직교 투영 3D 원본](../../../_motion/hipass-01/remake/scripts/clay.mjs)에서 만든 투명 PNG다. 아래 치수는 원본의 절반이다. 위와 같이 `Layer`로 조합한다. 번호·차선·표시등은 별도 레이어다.

- [주황 차](orange-rear.png) · [파란 차](blue-rear.png) · [뒷번호판](plate.png). 차의 중심에 `<Layer src="clay/orange-rear.png" x={-121} y={-153} width={242} height={280}/>`와 `<Layer src="clay/plate.png" x={-45} y={47} width={90} height={46}/>`를 함께 둔다. 번호판 중심 (0,70).
- [분기 노면](fork.png) 812×750 · [직선 노면](lanes.png) 812×732. 분기 노면 왼쪽 위 기준 본선 중심 x=212, 오른쪽 길 중심 x=612. 직선 노면의 중앙선은 x=406이다.
- [카메라](camera.png) 164×120 · [렌즈](lens.png) 52×52. 카메라의 왼쪽 위에서 (82,65)에 렌즈 중심을 맞춘다.
- [실내](cabin.png) 800×656 · [앞 유리](windshield.png) 720×196 · [좌석](seat.png) 300×263 · [운전대](steering.png) 208×208. 실내 왼쪽 위 기준 앞 유리는 (40,40), 좌석은 (58,343)과 (442,343), 운전대는 (103,202)에 왼쪽 위를 맞춘다.
