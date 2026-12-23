# 글·쇼츠·롱폼 공통 디자인

화면 디자인을 기획·구현·검수할 때 [먼저 볼 기준](../docs/rules/index.md#먼저-볼-기준)과 이 문서를 읽는다. 자동 작성과 디자인 작업 위임 프롬프트에 이 경로를 넣는다. 초보자·SEO 검토는 [검토 규칙](../docs/rules/08-review.md)에 지정된 자료만 준다.

## 기획자가 먼저 정할 것

[글 구성](../docs/rules/03-article-structure.md)과 [쇼츠 주제](../docs/rules/16-shorts-planning.md#주제별-확인)에 맞춰 첫눈에 보일 대상, 끝까지 추적할 변화, 재사용할 부품과 새로 그릴 부분을 정한다. 글 기획 메모와 쇼츠 `SPEC.md`에 남긴다. 매번 사용자에게 디자인 선택을 되묻지 않는다.

- **서비스**는 사용자의 조작과 예상 밖 결과를 함께 보여 준다. 공식 화면에서 대표 동작과 강조색의 용도를 확인한다. 같은 식별자로 입력과 처리 과정, 화면 결과를 잇는다.
- **개념**은 도구가 없어 불편한 상황부터 그린다. 같은 문제를 두 방식으로 풀어 언제 어느 쪽이 나은지 보여 준다.
- **아키텍처**는 요청 하나가 어디서 밀리는지 짚는다. 구조를 바꾼 뒤 같은 요청이 지나는 경로와 새로 드는 비용을 보여 준다.

사진·로고·색을 빼도 핵심 변화가 보여야 한다. 계산이 필요하면 입력값과 단위, 중간 계산과 결과를 잇는다. 경계 조건을 비교할 때는 같은 대상과 기준점을 유지하고 판정이 달라진 이유를 표시한다. 설계 예시와 공개된 제품 동작은 구분한다.

## 서비스별 선택 예시

- 파일 동기화 글은 파일명·버전·동기화 상태로 시작한다. 두 기기의 같은 파일을 보여 주고 바뀐 블록과 전송량을 강조한다. 영상에서는 변경된 블록만 이동시킨다.
- 결제 글은 같은 주문번호의 두 요청과 결제 내역 한 줄을 보여 준다. 서버가 두 번째 요청을 처리하는 순간에 기존 승인번호를 다시 표시한다.
- 메시징 글은 말풍선, 발송 시각, 확인 표시를 쓴다. 재연결 전후에도 메시지 ID와 도착 순서를 추적한다.
- 데이터베이스·큐 글은 행, 키, 오프셋, 처리 위치가 주인공이다. 실제 입력과 결과가 보이는 목록을 쓴다. 무관한 얼굴·지도·휴대폰 틀은 생략한다.
- 거리 기반 추천 글은 프로필, 거리 설정, 지도 핀을 쓴다. 인물이 필요하면 사용 가능한 자연스러운 사진이나 실사풍 가상 성인 사진을 쓰고 같은 인물을 끝까지 유지한다.

## 공식 자료에서 가져온 판단 기준

- [Apple HIG Color](https://developer.apple.com/design/human-interface-guidelines/color) 색에 일관된 의미를 부여하고 다양한 화면 모드에서 읽히는지 확인한다. 성공·누락에는 글자나 기호를 함께 둔다.
- [Google Material 3](https://developer.android.com/develop/ui/compose/designsystems/material3) 배경과 그 위의 콘텐츠 색을 역할별로 묶는다. 바탕·표면·본문·선·선택 상태를 밝은 테마와 어두운 테마에서 함께 검토한다.
- [Meta의 Instagram UI 개편](https://about.fb.com/ja/news/2016/05/instagram_newlook/) 사진과 영상이 돋보이도록 주변 UI를 단순화했다. 우리 글에서는 본문 데이터가 먼저 보이도록 장식과 중복 테두리를 줄인다.
- [Tinder Sparks 2026](https://uk.tinderpressroom.com/Tinder-Debuts-Inaugural-Product-Keynote-Tinder-Sparks-2026-Start-Something-New) 사진 중심 프로필은 서비스의 핵심 콘텐츠를 앞세운 사례다. 화면이 바뀌어도 같은 대상을 바로 찾을 수 있도록 위치와 크기를 잇는다.

아래 토큰값, 대비 기준, 검사 절차는 이 프로젝트에서 정했다. 회사별 공식 브랜드 수치로 인용하지 않는다.

## 구현

- 새 글은 [템플릿](../_drafts/lesson-template.md)의 `product_ui: true` 유지. [product.css](../assets/css/product.css)가 글꼴과 공통 색상·간격·반경의 원본이다. 영상용 토큰은 [영상 글꼴](#영상-글꼴)을 쓴다. 새 서비스의 강조색은 여기에 이름을 붙여 한 번 정의한다. 서비스 로고는 시리즈 메타데이터를 쓴다.
- 공통 부품은 한 번 정의하고 글에서는 값만 넘긴다. 기존 부품의 복제, 인라인 색상, 이중 외곽선, 입체 받침, 강한 그림자, 장식용 그라데이션은 금지한다. 사진 위 가독성 처리와 슬라이더는 공통 CSS에서 담당한다.
- 아래 예시는 주제에 맞는 부품만 골라 쓴다. HTML 부품 `product-row`·`product-setting`·`product-profile`은 `section.slide` 밖에 둔다. 첫 묶음 앞이나 묶음 제목 아래에 놓을 수 있다. 페이지 안의 그림은 [페이지 한 장](../docs/rules/03-article-structure.md#페이지-한-장)을 따른다.
- [데이터 행](../_includes/product-row.html)과 상태 비교 예시

  `{% include product-row.html label="주문 A17" value="12,000원" state="yes" status="승인 완료" %}`

  `{% include product-row.html label="주문 A17 재시도" value="추가 결제 0원" state="no" status="중복 요청" %}`

- [설정](../_includes/product-setting.html) 예시 `{% include product-setting.html label="저장 공간" value="7GB / 10GB" percent=70 %}`. 표시값에 맞게 진행률을 정한다.
- [프로필](../_includes/product-profile.html)은 두 사람을 나란히 놓는 `.td-pair` 안에 두 번 호출한다. 이름·상세·상태와 사진 경로를 교체한다. 현재 사진 형식은 2×2 시트의 윗줄 두 장이다.
- [도시 지도](../_includes/product-map.html)는 400 너비 SVG의 product-art 그룹 안에서 `{% include product-map.html id="search" x=183 y=125 radius=99 %}`로 부른다. id는 그림마다 다르게 준다. 마커는 데이터 위치에 따로 올린다.
- 블로그 비유 속 인물과 물체는 첫 시안부터 [쇼츠 클레이 기준](../docs/rules/18-shorts-screen.md#예시-일러스트)을 따른다. [공용 소품](../docs/video-templates/clay/index.md)부터 찾는다. 새 소품은 움직일 부분을 분리한 투명 원본과 좌표를 등록해 영상과 글에서 함께 쓴다. 실제 화면·지도와 그래프·숫자·화살표는 기존 표현을 유지한다.
- 시리즈의 소품을 조합하는 SVG 심벌은 [Redis 예시](../_includes/redis-art.html)처럼 `_includes/<시리즈>-art.html`에 한 번 두고 스프라이트 `defs` 안에서 include한다. 색 클래스는 `product.css`에 조상 선택자 없이 정의한다(`use` 안쪽에는 조상 선택자가 닿지 않는다). 예: [kafka-art.html](../_includes/kafka-art.html).
- 일반 SVG는 product-art 안에서 surface, highlight, selected, white를 쓴다. 틴더 전용 td-art 클래스는 기존 그림 호환용이다. 중간 계산과 마지막 비교에도 같은 배경·획·여백을 유지한다.

## 쇼츠·롱폼

- 직접 만드는 상황과 비유에는 [예시 일러스트](../docs/rules/18-shorts-screen.md#예시-일러스트)를 적용한다. 숫자·기록·상태만 설명하는 쇼츠는 [쇼츠 설명 장면](../docs/video-templates/index.md#쇼츠-설명-장면)의 구도·동작·검사를 따른다. 실제 앱과 실물 장면은 해당 서비스의 형태를 유지한다.
- 모든 담당자는 [쇼츠 제작 규칙](../docs/rules/16-shorts-style.md#역할-나누기)의 모델 배정을 따른다. 기획자는 장면별 시작 상태·변화·다음 장면에 남을 물체를 `SPEC.md`에 쓴다. 계산이 있으면 바뀐 값도 적는다.
- `node _design/check.mjs --tokens <영상프로젝트>` 실행 후 TSX에서 `import {ui} from './product-tokens'`로 가져와 `ui.light.canvas`, `ui.light.text`, `ui.light.font` 등을 쓴다. 토큰 수정 후 다시 생성하고 렌더한다.
- 같은 장면은 [공통 모션 그래픽](../docs/rules/20-shorts-motion.md)을 적용한다. 세로는 [쇼츠 화면](../docs/rules/18-shorts-screen.md), 가로는 [롱폼](../docs/rules/21-longform.md)을 따른다.
- 블로그와 예시 값·사진·상태 의미를 공유한다. 9:16 화면에서는 클릭·이동·저장·재시도 같은 동작으로 설명한다. 블로그 문단을 그대로 읽거나 페이지를 넘기는 연출을 피한다. [장면 전환](../docs/rules/18-shorts-screen.md#장면-전환)과 [썸네일](../docs/rules/17-thumbnail.md)은 해당 규칙을 따른다.

### 영상 글꼴

- 쇼츠와 롱폼 본편의 기본 서체는 **[LINE Seed Sans KR](https://seed.line.me/index_kr.html)**. 한글·영문·숫자·단위에 같은 서체를 쓴다. 채널 엔딩의 명령어와 채널명은 기존 JetBrains Mono·Neo둥근모를 유지한다.
- **Regular 400**은 그림 속 설명·이름표·일반 수치·비활성 챕터에 쓴다. **Bold 700**은 제목·현재 발화 자막·핵심 변화·현재 챕터에 쓴다. 자간은 기본값에서 시작한다. 한 줄에 맞추려고 글자를 누르거나 모든 글자를 굵게 만들지 않는다.
- [채널 자료](../_motion/channel/index.md)의 `LINESeedKR-Rg.woff2`, `LINESeedKR-Bd.woff2`를 영상 프로젝트 `public/fonts/`에 둔다. 파일이 없으면 공식 배포본의 `Web/woff2`에서 가져온다. `src/fonts.ts`에서 두 굵기를 같은 이름으로 등록하고 로딩 완료 후 렌더한다. 장면·자막·SVG·챕터의 서체는 `ui.light.font`를 상속한다.
- 재사용한 장면과 신규 장면에서 같은 역할의 글자를 나란히 확인한다. 실제 적용 서체와 굵기, 긴 자막의 줄바꿈, 숫자 폭, 이동 중 잘림을 가로·세로 각 출력 크기와 휴대폰 크기에서 확인한다. 대체 서체나 합성 굵기가 보이면 로더와 개별 스타일을 먼저 고친다.

## 검수와 차단

- 작성자 외 독립 검수자가 실제 렌더를 처음부터 끝까지 본다. 시선이 엉뚱한 곳으로 가거나 흐름이 끊기는 지점을 페이지나 재생 시각으로 짚는다. 핵심 변화가 묻히거나, 일부 그림에 예전 장식이 남거나, 인물·숫자·상태가 이유 없이 바뀌면 반려한다.
- 글은 320·390px와 데스크톱, 라이트·다크에서 도입·핵심 변화·결말을 확인한다. 중간 계산이나 경계 사례가 있으면 그 과정과 판정 근거까지 본다. 영상은 처음·중간·끝과 모든 전환 직전·중간·직후를 확인한다. 이 시각 검수에는 임시 캡처를 허용한다.
- [검사기](check.mjs)는 대표 색상쌍 대비 4.5 이상, 직접 색상·그라데이션·그림자·근접 중복 사각형을 검사한다. 전체 화면의 미감과 사진 자연스러움, 실제 색 조합은 독립 검수에서 판단한다.
- 새 작업 환경에서는 `node _design/check.mjs --install`로 로컬 훅을 한 번 설치한다. 기존 훅이 있으면 덮어쓰지 말고 명령을 합친다. 로컬 scripts/check-posts.mjs, scripts/check-diagrams.mjs, Jekyll, Chrome이 필요하다.
- 글은 `node _design/check.mjs --check <글>` 후 빌드·시각 검수한다. 통과 보고를 받은 뒤에만 `node _design/check.mjs --review <글> "검수자와 실제 확인한 화면"`으로 기록하고 `node _design/check.mjs --verify <글>`을 실행한다. 검수 기록은 로컬 Git에만 저장한다. 신규 글과 적용 글의 커밋에서는 훅이 기록과 파일 일치 여부·글 양식·빌드·도식 검사를 확인한다. 업로드 링크만 추가할 때도 공개 후 검수한다.
- `assets/css/product.css`나 `_includes/product-*`의 추가·수정·삭제·이름 변경을 스테이징하면 [검사기](check.mjs)의 `--staged`는 Git 인덱스의 `product_ui: true` 글을 모두 확인한다. 본문을 고치지 않았어도 다시 렌더해 독립 검수를 받고 글별로 `--review` 기록을 갱신한다. `--verify`로 확인한다.
- 쇼츠는 독립 검수를 통과한 최종 MP4를 `_motion/<슬러그>/`에 복사한다. 두 파일의 SHA-256이 일치할 때만 [업로드 순서](../docs/rules/12-youtube-video.md#순서)에 따라 사본에 검수 기록을 남긴다. 새 업로드 시 경로·파일·토큰 원본을 포함한 해시를 검사한다. 예약된 영상의 공개 확인은 유지한다.
- 실패하면 원인을 고치고 다시 검수한다. 쇼츠는 첫 전체 검수 이후 [쇼츠 재검 범위](../docs/rules/16-shorts-style.md#쇼츠-재검-범위)를 따른다. 명령만으로 통과를 선언하지 않는다. [커밋·푸시](../docs/rules/10-git-workflow.md)와 [업로드](../docs/rules/12-youtube-video.md#순서) 권한은 별도로 확인한다.

GitHub Pages 빌드도 새 글과 적용 글에 정적 검사를 수행한다. 독립 검수 기록과 브라우저 검사는 로컬에서만 확인한다.

- [홈 전체 색감·배치 시안 3종](hero.html) · 로컬 비교용
- [Redis 1편 기한 만료 시안](redis-ttl.html) · [PNG 미리보기](redis-ttl.png) · [전편 그림 점검](redis-review.md)
- [Kafka 8편 클레이 그림 점검과 생성 프롬프트](kafka-review.md)
- [Docker 5편과 쿠버네티스 9편 클레이 그림 점검과 생성 프롬프트](containers-review.md)
- [홈 편집 디자인 3종](editorial.html) · i-D, The New Yorker, Pickle 비교용
- 홈 미리보기 [A](editorial-a.png) · [B](editorial-b.png) · [C](editorial-c.png)
- [C안 책장 넘김 미리보기](editorial-turn.png)
