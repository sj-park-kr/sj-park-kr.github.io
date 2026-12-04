# 주제 todo

나중에 글 주제로 쓰고 싶은 것을 적어 둔다.

- [ ] 쿠버네티스 시리즈 목차 (총 9편, 2026-12-03 사용자 확정)
  1. 왜 생겼을까 — 서버 여러 대의 컨테이너를 누가 돌볼까? (작성됨)
  2. Service — 파드 주소가 바뀌는데 어떻게 찾아갈까? (작성됨)
  3. Deployment — 새 버전은 어떻게 멈추지 않고 바꿀까? (작성됨)
  4. ConfigMap·Secret — 설정과 비밀번호를 이미지 밖에 어떻게 둘까?
  5. liveness·readiness·startup probe — 앱이 살아 있는지 어떻게 알까? (작성됨)
  6. requests·limits — 파드가 CPU와 메모리를 다 먹으면 어떻게 될까? (작성됨)
  7. HPA — 손님이 몰리면 파드를 어떻게 늘릴까? (작성됨)
  8. PersistentVolume — 파드가 사라져도 데이터를 어떻게 남길까? (작성됨)
  9. Ingress·Gateway API — 바깥 요청을 어떻게 안으로 들일까?
- [ ] AI 에이전트 시리즈 목차 (총 9편, 2026-12-04 사용자가 1편 작성을 요청해 시작). 비유는 조수(LLM)·책상(context window)·심부름꾼(에이전트 프로그램). 기술 내용은 쓸 때 공식 출처로 확인한다.
  1. 왜 생겼을까 — 챗봇은 답만 하는데, 일까지 시킬 수는 없을까? (작성됨)
  2. LLM — 모델은 어떻게 문장을 만들어 낼까?
  3. context window — 모델은 앞에서 한 말을 어떻게 알까?
  4. tool calling — 글만 만드는 모델이 어떻게 파일을 읽고 API를 부를까?
  5. agent loop — 한 번에 안 끝나는 일은 어떻게 이어서 할까?
  6. MCP — 도구마다 다른 연결 방식을 어떻게 하나로 맞출까?
  7. RAG — 모델이 배운 적 없는 우리 문서로 어떻게 답할까?
  8. 압축·memory — 일이 길어져 context window가 차면 어떻게 할까?
  9. prompt injection·권한 — 에이전트가 속아 위험한 일을 하면 어떻게 막을까?
- [ ] 스트랭글러 패턴(Strangler Fig Pattern) — 사용자가 "스트렝글러 페터?"로 적음. 이름·내용은 쓸 때 공식 출처로 확인한다.
- [ ] eBPF/XDP 고속 네트워크 처리
- [ ] REST API 글(아직 없음)을 쓸 때 상태 코드와 짝이 되는 HTTP 표준 헤더를 넣는다.
  - 429의 재시도 시점을 본문 대신 `Retry-After` 헤더에 적는 이유: 본문 형식을 몰라도 읽을 수 있는 표준 위치다. 429에서는 선택이고 본문에 함께 적어도 된다.
  - 짝: `Retry-After`(429·503·3xx), `Location`(201·3xx), `WWW-Authenticate`(401), `Proxy-Authenticate`(407), `Allow`(405), `Content-Range`(206·416), `Upgrade`(101·426)
  - `X-RateLimit-*`는 표준이 아닌 관례. IETF `RateLimit`·`RateLimit-Policy`의 표준화 상태와 위 내용은 쓸 때 공식 출처로 확인한다.
- [ ] 서비스 구조를 파헤치는 시리즈(서비스 하나가 시리즈 하나). 쓰는 방식은 [글 구성의 아키텍처 편](rules/03-article-structure.md#아키텍처-편).
  - Uber 뒤 후보: 도착 예정 시간([DeepETA](https://www.uber.com/en-US/blog/deepeta-how-uber-predicts-arrival-times/)), 수요에 따른 요금([H3 글](https://www.uber.com/blog/h3/)의 surge 예).
  - Tinder. [참고 영상](https://www.youtube.com/watch?v=18Fg5Akhkqw). 실제 Tinder 구조가 아니라 면접용 설계다. Redis로 "쓰기 + 반대쪽 조회"를 원자적으로 처리한다는 부분은 `MULTI`·Lua script, Cluster의 hash slot 조건까지 확인한다.

## 검색·수익화

- [ ] 애드센스 재신청 — 2026-12-17~12-31쯤(2~3주 대기는 구글 공식 규정이 아닌 외부 글의 권장치). 계정 사용 중지였다면 재신청이 아니라 이의 신청 절차를 따른다.
  - 신청 전: Search Console에서 새 주소의 글 대부분이 "색인 생성됨", 검색 노출 발생, 애드센스 사이트 목록에 `sj-park-kr.github.io` 등록, `ads.txt` "승인됨" 확인
- [ ] Kafka 글 검색 노출 올리기 — `카프카` 단독 검색은 작가 위주라 `카프카란`, `아파치 카프카`, `카프카 컨슈머 그룹`, `카프카 파티션`을 노린다.
  - 제목에 한글 "카프카" 넣기(1편은 검색어를 맨 앞에)
  - 8편을 모은 카프카 대표 페이지 만들고 각 편에서 링크
  - 유튜브 설명란·GitHub 프로필·velog·개발 커뮤니티에서 링크
  - Search Console 실적에서 평균 순위 8~20위 검색어의 글 보강
  - 네이버 서치어드바이저에 sitemap·RSS 제출

## 글 점검

- [ ] [Docker 볼륨](https://sj-park-kr.github.io/2026/11/15/docker-volume/) — 작성자가 다음으로 점검할 글

## 끝난 시리즈

편별 목차는 적지 않는다. 각 글의 `series`·`episode`가 기준이다.

- Kafka (총 8편, 전체 점검 완료)
- Docker (총 5편)
- Redis (총 10편)
- Discord (총 5편)
- Uber (총 5편)
