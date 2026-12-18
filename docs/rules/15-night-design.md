## 15. 야간 서재 디자인

새 글의 화면 설정과 검수는 [공통 디자인](../../_design/index.md#구현)을 따른다.

### 적용 범위
- `_config.yml`의 `night_from`(2026-12-07) 당일과 이후 날짜의 글에는 야간 서재가 자동 적용된다. `product_ui`는 별도 설정이다.
- 이전 날짜의 글은 front matter에 `design: night`를 써야 적용된다. 쓰지 않으면 기존 디자인이다.
- 판정은 `_includes/is-night.html` 한 곳에서 한다. `_layouts/default.html`, `_layouts/post.html`, `_includes/head.html`이 그 결과를 쓴다.

### 형태를 강제하는 곳
- **레이아웃** (`_layouts/post.html`): 제목 위 시리즈 배지·eyebrow, "한 줄 요약" 상자, 이전·다음 편 화살표를 그리지 않는다. 기본 순서는 제목, 리드 문단, 시리즈·날짜다. `product_ui` 글은 [product.css](../../assets/css/product.css)가 시리즈·날짜를 제목 위로 옮기고 등록된 로고를 표시한다.
- **CSS** (`assets/css/night.css`): 슬라이드 카드·테두리, 소제목 번호(`1.`, `1-1`), 번호 배지를 없앤다. 색은 직접 정하지 않고 `style.css`의 사이트 변수(`--bg`, `--ink`, `--accent` 등)를 쓴다.
- **스크립트** (`node scripts/check-posts.mjs <글 경로>`): 야간 글의 소스에서 아래 위반을 `[야간]` 오류로 잡는다. 규칙 8-0의 스크립트 단계에서 이미 돌린다.
  - 제목(h2·h3) 앞 번호, 제목 속 `<em>`·`<i>`·`<mark>`
  - `eyebrow` 클래스
  - 링크 끝 `→` `↗` 화살표
  - `Less X. More Y.` 대구 슬로건
  - 나란한 카드가 둘 이상인 그림에 나눔 선(`path.rule`)이 없을 때

### 글쓴이가 지킬 것
- 그림은 [미니어처 장면](05-svg.md#미니어처-장면)을 따른다. 카드 틀은 소스에 그대로 그린다. [야간 CSS](../../assets/css/night.css)는 바깥 틀과 내부 카드 모두에서 `.dg rect.line:not(.dash)`를 숨긴다.
- 나란한 카드 사이에는 그림 끝에 가는 선을 넣는다. 위아래 카드는 가로선 `<path class="rule" d="M12,경계y L388,경계y"/>`, 좌우 카드는 세로선 `<path class="rule" d="M200,12 L200,높이-8"/>`이다. 카드가 N장이면 선 N-1개다. 점선 칸(`line dash`)은 카드가 아니라서 세지 않는다.
- 소제목에 번호를 붙이지 않는다. 번호 줄(`ol.steps`)은 본문 순서라서 그대로 쓴다.
- 스타일을 따로 만들거나 `style=`로 색을 지정하지 않는다. 새 글의 역할별 색은 `product.css`에서 관리한다.
