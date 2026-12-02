# 주제 todo

나중에 글 주제로 쓰고 싶은 것을 적어 둔다.

- [ ] 스트랭글러 패턴(Strangler Fig Pattern) — 사용자가 "스트렝글러 페터?"로 적음. 이름·내용은 쓸 때 공식 출처로 확인한다.
- [ ] eBPF/XDP 고속 네트워크 처리
- [ ] REST API 글(아직 없음)을 쓸 때 상태 코드와 짝이 되는 HTTP 표준 헤더를 넣는다.
  - 429의 재시도 시점을 본문 대신 `Retry-After` 헤더에 적는 이유: 본문 형식을 몰라도 읽을 수 있는 표준 위치다. 429에서는 선택이고 본문에 함께 적어도 된다.
  - 짝: `Retry-After`(429·503·3xx), `Location`(201·3xx), `WWW-Authenticate`(401), `Proxy-Authenticate`(407), `Allow`(405), `Content-Range`(206·416), `Upgrade`(101·426)
  - `X-RateLimit-*`는 표준이 아닌 관례. IETF `RateLimit`·`RateLimit-Policy`의 표준화 상태와 위 내용은 쓸 때 공식 출처로 확인한다.
- [ ] 서비스 구조를 파헤치는 시리즈(서비스 하나가 시리즈 하나). 쓰는 방식은 [글 구성의 아키텍처 편](rules/03-article-structure.md#아키텍처-편).
  - Uber 시리즈 목차 (총 5편, 2026-12-02 사용자 확정). 1편부터 순서대로 쓰고, 1편을 쓸 때 `_data/series.yml`에 시리즈를 먼저 등록한다. [참고 영상](https://www.youtube.com/watch?v=lsKU38RKQSo)은 실제 Uber 구조가 아니라 면접용 설계라 흐름 참고로만 쓴다.
    1. 위치 수집 — 수많은 기사의 위치를 몇 초마다 어떻게 받아 둘까? [High Scalability, 2015 발표 정리](https://highscalability.com/how-uber-scales-their-real-time-market-platform/): 4초마다 전송, 목표 초당 100만 쓰기, S2 cell ID로 shard. 2015년 구조(2차 자료)임을 밝힌다. ([1편 원고](../_posts/uber/2026-12-02-uber-location-ingest.md))
    2. 주변 기사 찾기 — 지도에서 승객 근처의 기사를 어떻게 빨리 찾을까? [H3 공식 글](https://www.uber.com/blog/h3/), 위 2015 자료(S2로 원을 덮는 칸의 shard만 조회). H3 글은 요금·배차용 격자라고만 하며, 실시간 조회에서 S2를 대체했다는 자료는 못 찾았다. 영상의 Redis + geohash는 면접용 제안이다.
    3. 배차 — 가장 가까운 기사에게 바로 보내면 될까? [매칭 안내 페이지](https://www.uber.com/us/en/marketplace/matching/): 몇 초 모아 한꺼번에 짝짓기. 2015 자료: 도로 기준 ETA로 후보 정렬.
    4. 호출 알림 — 기사와 승객 앱에 호출과 상태를 어떻게 바로 전할까? [RAMEN 2020](https://www.uber.com/blog/real-time-push-platform/), [gRPC 전환 2022](https://www.uber.com/blog/ubers-next-gen-push-platform-on-grpc/): polling 대체, at-least-once, 호출 유효 시간 30초.
    5. 운행 상태 — 한 기사에게 두 운행이 겹치지 않게 상태를 어떻게 지킬까? [Fulfillment 재설계](https://www.uber.com/blog/fulfillment-platform-rearchitecture/), [Spanner 전환](https://www.uber.com/en-US/blog/building-ubers-fulfillment-platform/). 두 글에 중복 배차 방지를 직접 설명한 문장은 없다. transaction으로 막는다는 설명은 추론이라고 밝히고, 영상의 TTL lock은 면접용 제안으로 구분한다.
    - 후보(편수 밖): 도착 예정 시간([DeepETA](https://www.uber.com/en-US/blog/deepeta-how-uber-predicts-arrival-times/)), 수요에 따른 요금(H3 글의 surge 예).
  - Tinder. [참고 영상](https://www.youtube.com/watch?v=18Fg5Akhkqw). 실제 Tinder 구조가 아니라 면접용 설계다. Redis로 "쓰기 + 반대쪽 조회"를 원자적으로 처리한다는 부분은 `MULTI`·Lua script, Cluster의 hash slot 조건까지 확인한다.

## 글 점검

- [ ] [Docker 볼륨](https://sj-park-kr.github.io/2026/11/15/docker-volume/) — 작성자가 다음으로 점검할 글

## 끝난 시리즈

편별 목차는 적지 않는다. 각 글의 `series`·`episode`가 기준이다.

- Kafka (총 8편, 전체 점검 완료)
- Redis (총 10편)
- Discord (총 5편)
