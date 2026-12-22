# Redis 10편 그림 점검

2026-12-22 · [원문 10편](../_posts/redis/index.md) · [1편 6장 시안](redis-ttl.html) · [시안 PNG](redis-ttl.png)

## 적용 결과

- 10편의 그림 120장을 공통 디자인으로 교체했다. 글별로 Astra Medium 한 명씩 작업했다. 도서관 소품은 [클레이 13종](../docs/video-templates/clay/index.md#도서관)으로 통일하고 앱 화면, 실제 값, 경로와 판정 표시는 평면으로 남겼다.
- [투명 시트](../assets/images/clay-library.png)와 [기록 시트](../assets/images/clay-records.png)의 [좌표](../_data/clay_library.json)를 [블로그 심벌](../_includes/redis-art.html)과 [쇼츠 컴포넌트](../docs/video-templates/ClayLibrary.tsx)가 공유한다. 영상에서 책상과 서고를 고정하고 책만 옮길 수 있다. 서고 윗칸의 원본은 그대로 두고 책상 위 복사본만 지운다.
- Chrome 320·390·1440px 라이트·다크 6종으로 720개 장면을 확인했다. 작은 카드의 빨간 띠와 글자 간격, 1편 책 번호와 3편 사진 설명의 다크 모드 대비, 10편 첫 그림의 노트북 위치를 조정했다. 5·6·9편은 동작 한 주기와 동작 줄이기 설정도 확인했다.
- 제목·설명·요약·날짜·영상 ID·질문·참고 링크를 기존 글과 대조했다. 외부 출처 71개는 모두 HTTP 200이었다. 기존 제목과 공유용 기본 이미지는 유지했다. 시리즈 제목과 공유 카드는 이번 본문 삽화 작업에서 바꾸지 않았다.

## 개편 기준

- 사용자 확인을 받은 1편 시안의 해님 책, 나무 책상과 서고를 전편에 적용한다. 채팅·재고·발송 내역 등 실제 값이 중요한 장면은 해당 화면을 중심에 놓는다. 시안은 밝은 배경에 고정하고 글에서는 사이트 테마를 따른다.
- `design: night`, `product_ui: true`를 켠다. 기존 lesson 클래스와 계층을 유지한다. 숨긴 SVG의 defs 안에 `{% include redis-art.html %}`을 한 번 두고 각 그림은 `<g class="product-art">`로 묶는다. [공통 소품](../_includes/redis-art.html)은 `<use href="#rd-desk" x="28" y="126" width="144" height="44"/>`처럼 배치한다.
- 소품 크기. rd-desk 144×44, rd-shelf 144×124(해님 포함), rd-book 56×72(해님), rd-app 72×62(노트북), rd-card 144×72(위 9칸에 빨간 띠, 아래는 비어 있음), rd-clock 48×48, rd-server 64×64, rd-drawer 120×60(이름표 중심 60,23), rd-person 48×56, rd-stop과 rd-ok 32×32. 글자는 가운데 정렬, big 17, chip·small·alert 15. label은 center를 붙여야 가운데 정렬된다.
- 앞뒤의 값과 원인·결과를 맞추고 이름표를 크게 쓴다. 그림에 맞춰야 하는 문장만 고친다. 기존 기술 조건, 버전, 날짜, 영상, 출처와 질문은 보존한다.

## 개편 전 점검

**가장 먼저 바꿀 것은 화면에서 독자가 따라갈 대상이다.** 120장 중 63장이 전등 아이콘으로 책상을 표시한다. 전등이 흐려져도 어떤 기록이 어디에서 없어졌는지 알기 어렵다. 같은 책상에 같은 책과 대출표를 두고, 바뀐 값이나 빈자리를 보여 준다.

## 그림 방향

- [틴더 1편](../_posts/tinder/2026-12-18-tinder-nearby.md)은 처음에 빠진 준호가 지도 어디에 있는지 끝까지 보여 준다. Redis 1편도 ‘해님 책’을 두 번 찾는 장면으로 연다. 첫 조회에 서고까지 다녀오고 두 번째에는 책상에서 바로 읽는다. 만료 뒤 같은 책을 또 찾았을 때 서고에 다시 가는 이유까지 잇는다.
- [쇼츠 클레이 기준](../docs/rules/18-shorts-screen.md#예시-일러스트)에 맞춰 표면에 은은한 결을 둔다. 글자는 소품과 분리한다. 장식용 표정이나 아이콘을 더하지 않는다. 채팅은 말풍선, 명령 실행은 실제 값이 적힌 기록을 중심에 둔다.
- [Kafka 공통 소품](../_includes/kafka-art.html)처럼 책상·서고·책·대출표를 한 번 정의한다. 기한표는 1·7·10편에서 함께 쓴다. 책상에 얹는 물건을 바꾸고 서고와 앱의 위치를 유지한다.

## 개편 전 검사 결과

- 글별 Astra `gpt-6.3-astra` medium 1명씩 총 10명이 원문과 그림을 점검했다. 장 번호는 글 안에서 그림이 나오는 순서다. 아래 값과 장면은 수정 제안이며 새로 넣는 숫자는 설명용 예시다.
- Jekyll 빌드 성공. Chrome 320·390·1440px에서 라이트·다크 6종, 총 720개 그림을 대조했다. 기존 그림 폭은 각각 218·288·560px다. 400 단위 그림 안의 13px 글씨는 320px 화면에서 약 7.1px로 줄어든다. 긴 설명부터 그림 밖으로 옮긴다.
- `check-posts` 오류 2개, 주의 2개 모두 4편. 8장의 연속된 `ol.steps` 두 개를 합치고 11장 제목의 쉼표를 없앤다. 7·12장의 39자·35자 번호 줄은 주체와 조건을 살려 나눈다.
- `check-diagrams`는 5개 그림에 18건을 표시했다. 4편 5·9장 세로선 끊김 12건, 5장 단계 간격 1건, 10장 ‘② 지킴이가’와 원의 경계 1건이다. 9편 9장에서 ‘3번은 실행 안 함’ 뒤로 세로선이 지난다. 이 15건은 배치 수정 후보로 둔다.
- 나머지 3건은 9편 7장 ‘1번 WATCH 중’ 한 곳의 오탐이다. 검사기는 회전 전 `getBBox()`를 사용한다. 회전 후 `getBoundingClientRect()`로 확인한 여섯 화면 모두 글자가 띠 안에 있고 그림 왼쪽과 최소 7.5px 떨어져 있다. 세로 읽기 부담은 따로 개선한다. 검사기와 통과 기록은 바꾸지 않았다.
- 10편 모두 `product_ui: true`가 없어 `_design/check.mjs --check`가 첫 조건에서 멈춘다. 기존 글 날짜상 `design: night`도 필요하다. 이 둘을 켜면 카드 외곽선이 숨으므로 [구분선 규칙](../docs/rules/15-night-design.md#글쓴이가-지킬-것)에 따라 비교 경계를 다시 잡는다.
- 움직임이 있는 18장에서 동작 줄이기를 켜면 이동점과 깜빡임이 모두 꺼졌다. 이동점 10개는 브라우저에서 한 주기당 60개 시점의 좌표 변화를 확인했다. 모든 동작의 의미와 본문 줄바꿈, 기술 사실·버전, SEO는 이 점검에서 전수 검증하지 않았다. 게시 전 검수는 수정 후 별도로 진행한다.

## 편별 수정안

### [1편 캐시](../_posts/redis/2026-11-16-why-cache.md) · 12장

- 1·3~5장. ‘매번’ 찾는다면서 왕복은 한 번이다. 해님 책에 같은 키를 붙여 두 번 조회한다. 3장의 앱·책상·서고 순서를 5장에서도 유지한다. 서고만 2판이 된 순간, 책상의 1판 삭제, 2판 재등록을 잇는다.
- 6~8장. 모래시계만 흐려지는 자리에 [만료 전후 시안](redis-ttl.html)을 쓴다. 공간 부족 때는 7·8·9번 중 7번을 치운 결과와 새 책을 거절해 세 권 모두 남은 결과를 비교한다.
- 12장. 만료 전후에 같은 조회를 세 번씩 그린다. 첫 복사본이 채워지기 전까지 DB 조회만 0회와 3회로 갈린다. 11장의 키 없음과 응답 없음 구분은 유지한다.

### [2편 자료형](../_posts/redis/2026-11-16-data-types.md) · 12장

- 1·2·4장. 두 앱이 각각 100을 읽은 뒤 101을 덮어쓴 경우와 두 번 더해 102가 된 경우를 한 화면에서 비교한다. 4장의 41·42도 앞의 방문 수와 잇는다.
- 5·8장. 상품 카드의 가격과 재고를 같은 위치에 둔다. 1,000원·5개에서 출발해 통째로 덮어쓴 1,000원·4개와 칸별 수정한 900원·4개를 대조한다. 6장 ‘민지·준·민지’와 7장 C의 29점·31점 변화는 유지한다.
- 9·10장. 목록 전체와 앞 10개를 읽을 때 B 요청의 도착 시점은 고정한다. 방문 수를 복구하는 그림에는 앱을 넣는다. Redis 105와 DB 100에서 키가 사라진 뒤 앱이 100을 다시 쓰는 경로를 보인다.

### [3편 RDB와 AOF](../_posts/redis/2026-11-25-redis-persistence.md) · 11장

- 1·5·6장. 정전 전후에 같은 해님 책의 대출표를 둔다. 책상은 반납 완료로 바뀌어도 사진에는 대출 중이 남고 일지에는 대출·반납 두 줄이 보이게 한다.
- 7·10장. 두 설정 모두 앱이 답을 받은 직후 정전이 난 사례를 그린다. 반납이 디스크에 남은 경우와 남지 않은 경우의 복구 결과를 나란히 둔다. RDB와 AOF를 함께 켠 예시에서는 재시작 때 읽는 AOF에만 읽기 선을 긋는다.
- 11장. 사본과 별도 컴퓨터가 같은 아이콘이다. 날짜가 붙은 사본을 별도 컴퓨터 안에 넣고 삭제 후 복구 경로를 잇는다. 6장의 저장·복구 방향 차이는 살린다.

### [4편 복제와 Sentinel](../_posts/redis/2026-11-29-redis-replication.md) · 13장

- 3~6장. 두 줄짜리 대출대장을 처음에 통째로 옮기고 다음에는 반납 한 줄만 보낸다. 대표가 멈춰 반납을 못 보낸 경우와 전달만 늦어 나중에 도착한 경우를 분리한다.
- 7~10장. A·B·C의 자리를 승격 전부터 고정한다. 지킴이가 알려 준 새 대표 B 주소와 앱의 쓰기 목적지를 일치시킨다. 8장의 지킴이 5대 중 장애 판단 2대와 교체 허락 3대 비교는 살린다.
- 10·13장. 글은 지킴이와 통신만 끊겼다고 읽히지만 그림에는 복제선도 끊겨 있다. 끊긴 두 경로를 명시한다. 13장 양쪽에 같은 별님 대출 요청을 보내고 대표의 저장 여부와 앱이 받은 답을 구분한다.

### [5편 Cluster](../_posts/redis/2026-11-29-redis-cluster.md) · 12장

- 1~4장. 복제와 분산 양쪽에 같은 수의 값이 들어가 있어 용량 차이가 약하다. 같은 크기의 서랍과 새 카드 한 장을 두고 어느 쪽에 빈칸이 있는지 보여 준다.
- 5~7장. 8885번 서랍이 B에서 D로 갔는데 다음 지도는 5501~11000번 전부를 다시 B에 둔다. 기존 앱이 B에 `book:3`을 요청하고 새 담당 D의 주소를 받아 8885번만 갱신하는 장면으로 잇는다. 이후 세 대 예시로 돌아갈 때는 전환을 밝힌다.
- 8~12장. 해시 태그 비교에는 같은 책의 제목과 대출 상태를 쓴다. 복사본 승격 전후에는 같은 요청의 응답을 보여 준다. 12장의 집중 구도를 유지해 서로 다른 키 세 건과 같은 키 세 건을 비교한다.

### [6편 Pub/Sub](../_posts/redis/2026-11-30-redis-pubsub.md) · 12장

- 1·3~6장. 민지의 ‘안녕’이 점과 ‘소식 1’로 바뀐다. 방 번호·메시지 번호·말풍선을 준호 화면까지 유지한다. 5장 이동점이 중간 아이콘을 관통하므로 네 전달 구간에 맞춘다.
- 8·9장. 원본 1·2·3을 계속 보이게 두고 확인 처리 후 대기 목록에서만 2를 뺀다. 12장의 전송 대기 공간은 앱 B 연결에 붙여 보관 기록과 구분한다.
- 10·11장. 접속 중 실시간 수신과 재접속 뒤 DB 조회가 연속 번호라 같은 메시지를 두 번 받는 것처럼 보인다. 두 경로를 나눠 준호 화면에 2번이 한 번씩만 뜨게 한다. 7장의 수신자 수와 처리 성공 구분은 유지한다.

### [7편 분산 락](../_posts/redis/2026-11-30-redis-distributed-lock.md) · 12장

- 1·12장. 중복 발송인데 봉투가 하나다. 같은 수신함에 ‘11월 정산’이 두 줄 뜨는 장면으로 연다. 끝에는 DB에 남은 한 행과 메일 발송 결과를 분리한다.
- 3~5장. B의 요청이 Redis에 닿기 전 끊겨 통신 장애처럼 보인다. 거절된 요청도 책상까지 연결한다. 같은 팻말 칸에서 기존 값이 덮어써지는 경우와 `SET NX`로 유지되는 경우를 보여 준다.
- 6~9장. 30초 기준선을 넘는 A의 작업과 그 뒤 시작한 B의 작업을 겹쳐 그린다. 8장의 같은 조건에서 삭제 결과를 비교하는 구성은 살린다. 9장은 B가 성공 응답을 받은 뒤에도 ‘팻말 없음’만 있다. 승격 직후 빈칸과 B가 놓은 새 팻말을 구분한다.

### [8편 큰 키와 SCAN](../_posts/redis/2026-11-30-redis-slow-commands.md) · 13장

- 1~5·13장. 처음부터 A가 읽는 재고 카드와 기다리는 B의 조회를 고정한다. 마지막에는 필요한 칸만 읽거나 나눠 읽는 동안 B가 언제 답을 받는지 첫 장과 비교한다.
- 6~8장. 갑자기 해시 안의 칸에서 전체 키 목록으로 대상이 바뀐다. `SCAN`은 서랍의 이름표, `HSCAN`은 재고 카드 안의 칸으로 나눠 그린다. 커서와 중복된 키가 보이는 장면은 유지한다.
- 9장. 200ms 막대가 270단위인데 1ms 미만 막대가 84단위다. 같은 축에 50ms 도착과 150ms 대기를 두고 짧은 실행은 눈금으로 표시한다. 11·12장에서는 이름표가 사라진 시점과 메모리를 비우는 시간을 나눈다.

### [9편 트랜잭션·Lua·파이프라인](../_posts/redis/2026-11-30-redis-transaction-lua-pipeline.md) · 11장

- 1·4·5장. 대출 예시가 숫자 두 개로 바뀐다. 책 1번의 재고와 대출 명단을 고정해 B가 중간에 본 ‘1권·명단 없음’과 묶음 실행 뒤 본 ‘1권·kim’을 비교한다. 3장의 왕복 횟수 비교는 유지한다.
- 2·7·8장. 마지막 한 권을 둘이 빌려 -1권이 된 문제를 끝까지 쓴다. A가 1권을 본 뒤 B가 먼저 빌려 0권이 되면 A의 `EXEC`가 취소되는 과정을 그린다. Lua 예시의 반환값 1·0과 남은 권수는 다른 칸에 둔다.
- 6·9·10장. 같은 초기값 `0·abc·0`에서 오류 뒤 마지막 값이 다르게 남는 비교는 유지한다. 9장의 세로선을 글자 옆으로 옮긴다. 10장은 네 아이콘 아래에 왕복을 줄일 때와 다른 요청의 개입을 막을 때를 구분한다.

### [10편 요청 수 제한](../_posts/redis/2026-12-01-redis-rate-limiting.md) · 12장

- 1·3~5장. 서버 세 대에 나눈 아홉 건을 공용 집계 장면에서도 유지한다. 따로 세면 아홉 건 통과, 함께 세면 세 건 통과와 여섯 건 거절이다. A·B·C가 1·2·3을 받은 뒤 A가 4를 받아 거절하는 순서로 잇는다.
- 6·8장. 기한을 다시 걸 때마다 실제로 지웠다고 읽힌다. ‘삭제 예정’과 실제 빈칸을 구분한다. 40초에 네 번째 요청이 오면 60초까지 20초가 남는 계산을 `Retry-After: 20`과 붙인다.
- 9·11장. 9장의 같은 69초 요청이 갈리는 비교는 유지한다. 11장도 같은 두 사람을 두고 공유 IP로 센 네 번째 요청과 사용자별로 센 두 번째 사람의 첫 요청을 한 그림에서 비교한다.

## 개편 순서

1. 1편에서 책·책상·서고 소품을 정한다. 같은 키를 조회하고 복사본만 만료되는 과정을 번호 줄 없이 읽을 수 있어야 한다.
2. 4·9편의 배치와 5·7·10편의 앞뒤 상태부터 바로잡는다. 2·3·6·8편은 각 편에 이미 있는 비교 장면을 살려 첫 사례와 결말을 잇는다.
3. 전편에 새 디자인을 적용한 뒤 글별로 [검토 절차](../docs/rules/08-review.md)와 [독립 디자인 검수](index.md#검수와-차단)를 진행한다. 기존 글의 조건·출처·질문·영상 링크가 유지됐는지 대조한다.

<details>
<summary>ImageGen 내장 도구로 제작한 투명 시트 두 장의 생성 프롬프트</summary>

```text
Create one 3 by 3 sprite atlas for a library explainer, a square transparent PNG with nine cleanly isolated separate handmade polymer CLAY miniatures. Use the attached image only for its lovely matte clay material, bold simplicity, cheerful warm colors, light from upper left and orthographic straight-on front view. No scene, no grid lines or borders. Equal thirds: each object centered in its own square tile, fully visible and separated by transparent gutters. Use most of each cell but keep margin on every side. No floor or outside shadows. Absolutely NO typography, letters, words, numbers or watermarks anywhere. Front view makes flat baselines for placing objects on each other. Top row from left to right: (1) very wide and low honey oak writing desk, horizontal EMPTY top, one slim centered drawer with a small brass pull, two visible short thick dark wood legs with open space between. Width three times height. (2) honey wood, nearly square bookshelf two shelves filled with teal, cream, mustard and blue books; leave a dark EMPTY gap centered in the UPPER shelf for adding the red book later, large enough to fit the face of one book; lower shelf full. NO red books. (3) ONE standing upright cherry red closed storybook seen absolutely straight on, a gorgeous raised golden-yellow simple sun with eight rays on the front cover's upper half, blank red lower third, hint of cream pages at bottom, short vertical dark red binding on left. No face, no text. Middle row: (4) open laptop, blue-gray case and dark navy frame with cream screen showing a blue header and blue and gold blocks for an abstract website. (5) a compact rounded dark slate blue computer server tower with three navy bays, mint indicator dots. (6) ONE wide low honey wood card catalog drawer, twice as wide as high, with a long unmarked ivory blank label taking most of the front and small dark pull below. Bottom row: (7) round orange analog alarm clock, simple navy hands on white, no numbers. (8) head and shoulders of a friendly young adult library reader wearing blue sweater, dark brown hair, tiny black eyes, gentle face. (9) bright yellow closed mail envelope with triangle flap facing viewer. No extraneous props. Tactile clay grain, rounded edges, soft ambient occlusion. Preserve transparent alpha.
```

```text
A second square transparent PNG sprite sheet matching the referenced handmade clay library prop sheet in lighting, tactile matte modeling clay texture, softly rounded shapes and front-facing orthographic view. Exactly four independent props, 2-by-2 equal square tiles on a fully transparent background; each item fills about 88% of its cell with clear transparent gutters. No text, writing, marks, letters, icons, numbers, faces or floor shadows. This is an asset library for an educational animated short. Every prop must have a straight horizontal baseline. Top left: closed padlock, rounded golden yellow body, dark navy keyhole, soft gray blue U-shaped shackle. Top right: one blank landscape orientation library index card about twice as wide as tall, a single unmarked ivory panel with a thin strip of cherry red clay along its top edge only. Broad flat empty space for later data labels. Bottom left: landscape orientation blank clay spiral notebook with vivid ocean blue cover just peeking out behind one perfectly blank cream paper page, 5 small blue binding loops along left edge only, width 1.25 times height. Bottom right: horizontal instant photo print with thin cream-colored clay polaroid frame and a slightly wider bottom margin, inside an empty solid pale mint blue panel. Width 1.38 times height. Thin soft ambient occlusion only inside edges. All four front on, no perspective, no rotation. No extra objects.
```

</details>
