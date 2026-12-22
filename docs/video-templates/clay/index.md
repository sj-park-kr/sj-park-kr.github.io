# 클레이 도로 소품

- [주황 차체](car.png) · [청록 차체](teal.png) · [브레이크등](brake.png) · [바퀴](wheel.png)
- [터널](tunnel.png) · [도로](road.png)
- [오르막](uphill.png) `<ClaySlope variant="uphill"/>` · [오르막과 내리막](hill.png) `<ClaySlope/>`

회전축은 바퀴 중앙이다. 두 차체와 브레이크등은 같은 좌표로 겹친다.
기본 크기에서 경사로는 (0, 0)부터 시작한다. 오르막은 (440.2, −204.48)에서 끝난다. 고개는 (527, −244.8)에서 내리막으로 바뀌고 (775, −129.6)에서 끝난다.

## 택배 물류센터

- [택배 시트](../../../assets/images/clay-parcels.png) · 상자 `parcel`, 담당자 `courier`, 빈 상자 `empty`, 센터 `hub`, 건물 `warehouse`, 관리실 `office`, 가게 `store`, 폐기 수레 `cart`, 서류함 `cabinet`
- [장비 시트](../../../assets/images/clay-equipment.png) · 운전석 `cab`, 선반·짐칸 `beam`, 지붕 `roof`, 계산기 `calculator`, 저장소 `database`, 디스크 `disk`, 접수증 `slip`, 휴대폰 `phone`, 안내판 `board`
- [블로그](../../../_includes/kafka-art.html)와 쇼츠가 [좌표](../../../_data/clay_logistics.json)를 공유한다. 영상 프로젝트에서 시트 두 장은 `public/clay/`에 두고 [ClayLibrary](../ClayLibrary.tsx)가 읽는 `_data/clay_library.json`에 택배 좌표를 합친다. 예시 `<ClayLibrary kind="parcel" width={96}/>`. 좌표 순서는 도서관과 같다.
- 상자와 번호, 건물과 리더 띠, 트럭의 운전석·짐칸·[바퀴](wheel.png)는 따로 배치한다. [블로그용 바퀴](../../../assets/images/clay-wheel.png)는 동일한 원본이다. 트럭은 120×60 기준 짐칸 윗면 y=38, 바퀴 중심 (20,50)·(100,50)이다.
