# 구글 색인 신청 진행 상황

2026-11-29 주소 이전(루트 `https://sj-park-kr.github.io/`). 바뀐 글 주소를 Search Console URL 검사에서 "색인 생성 요청"으로 하나씩 신청.

주소 형식: `https://sj-park-kr.github.io/연/월/일/파일이름/` (`_config.yml` `permalink: /:year/:month/:day/:title/`)

## 진행 상태

- 신청 완료: 1~15번 (1~5번 2026-11-29, 6~15번 2026-11-30, 사용자 확인)
- 추가 신청 완료: 28~31번 (Discord 4·5편, Uber 1·2편, 2026-12-02 사용자 확인)
- 신청 완료: 16~24번 (2026-12-03, 스크립트). 25번에서 일일 할당량 초과.
- 신청 완료: 25~27, 32~40번 (2026-12-04, 스크립트). 41번에서 일일 할당량 초과.
- 추가 신청 완료: 41번 (2026-12-04, 스크립트). 42번에서 일일 할당량 초과.
- 다음 시작: **42번부터**.

## 신청 순서

시리즈 첫 글 작성 시점 순(Kafka → Docker), 이후 글 날짜 순. 같은 날짜는 편 번호 순.

| 번호 | 시리즈·편 | 주소 | 상태 |
|---|---|---|---|
| 1 | Kafka 1 | https://sj-park-kr.github.io/2026/11/15/why-kafka/ | 완료 |
| 2 | Kafka 2 | https://sj-park-kr.github.io/2026/11/15/topic-partition/ | 완료 |
| 3 | Kafka 3 | https://sj-park-kr.github.io/2026/11/15/producer/ | 완료 |
| 4 | Kafka 4 | https://sj-park-kr.github.io/2026/11/15/consumer-group/ | 완료 |
| 5 | Kafka 5 | https://sj-park-kr.github.io/2026/11/15/replication/ | 완료 |
| 6 | Kafka 6 | https://sj-park-kr.github.io/2026/11/15/retention-compaction/ | 완료 |
| 7 | Kafka 7 | https://sj-park-kr.github.io/2026/11/15/delivery-semantics/ | 완료 |
| 8 | Kafka 8 | https://sj-park-kr.github.io/2026/11/15/kraft/ | 완료 |
| 9 | Docker 1 | https://sj-park-kr.github.io/2026/11/15/why-container/ | 완료 |
| 10 | Docker 2 | https://sj-park-kr.github.io/2026/11/15/docker-volume/ | 완료 |
| 11 | Docker 3 | https://sj-park-kr.github.io/2026/11/15/docker-network/ | 완료 |
| 12 | Docker 4 | https://sj-park-kr.github.io/2026/11/15/compose/ | 완료 |
| 13 | Docker 5 | https://sj-park-kr.github.io/2026/11/15/image-layers-build-cache/ | 완료 |
| 14 | Redis 1 | https://sj-park-kr.github.io/2026/11/16/why-cache/ | 완료 |
| 15 | Redis 2 | https://sj-park-kr.github.io/2026/11/16/data-types/ | 완료 |
| 16 | Kubernetes 1 | https://sj-park-kr.github.io/2026/11/17/why-kubernetes/ | 완료 |
| 17 | Network 1 | https://sj-park-kr.github.io/2026/11/18/http-request-response/ | 완료 |
| 18 | Network 2 | https://sj-park-kr.github.io/2026/11/19/cookie-session-token/ | 완료 |
| 19 | Network 3 | https://sj-park-kr.github.io/2026/11/19/dns/ | 완료 |
| 20 | Network 4 | https://sj-park-kr.github.io/2026/11/20/https-tls/ | 완료 |
| 21 | Network 5 | https://sj-park-kr.github.io/2026/11/20/cors/ | 완료 |
| 22 | Network 6 | https://sj-park-kr.github.io/2026/11/23/websocket/ | 완료 |
| 23 | Network 7 | https://sj-park-kr.github.io/2026/11/23/load-balancer/ | 완료 |
| 24 | Kubernetes 2 | https://sj-park-kr.github.io/2026/11/24/service/ | 완료 |
| 25 | Redis 3 | https://sj-park-kr.github.io/2026/11/25/redis-persistence/ | 완료 |
| 26 | Kubernetes 3 | https://sj-park-kr.github.io/2026/11/26/deployment-rolling-update/ | 완료 |
| 27 | Redis 4 | https://sj-park-kr.github.io/2026/11/29/redis-replication/ | 완료 |
| 28 | Discord 4 | https://sj-park-kr.github.io/2026/12/02/discord-message-search/ | 완료 |
| 29 | Discord 5 | https://sj-park-kr.github.io/2026/12/02/discord-voice-video/ | 완료 |
| 30 | Uber 1 | https://sj-park-kr.github.io/2026/12/02/uber-location-ingest/ | 완료 |
| 31 | Uber 2 | https://sj-park-kr.github.io/2026/12/02/uber-nearby-drivers/ | 완료 |
| 32 | Redis 5 | https://sj-park-kr.github.io/2026/11/29/redis-cluster/ | 완료 |
| 33 | Discord 1 | https://sj-park-kr.github.io/2026/11/30/discord-connections/ | 완료 |
| 34 | Discord 2 | https://sj-park-kr.github.io/2026/11/30/discord-realtime-delivery/ | 완료 |
| 35 | Redis 6 | https://sj-park-kr.github.io/2026/11/30/redis-pubsub/ | 완료 |
| 36 | Redis 7 | https://sj-park-kr.github.io/2026/11/30/redis-distributed-lock/ | 완료 |
| 37 | Redis 8 | https://sj-park-kr.github.io/2026/11/30/redis-slow-commands/ | 완료 |
| 38 | Redis 9 | https://sj-park-kr.github.io/2026/11/30/redis-transaction-lua-pipeline/ | 완료 |
| 39 | Discord 3 | https://sj-park-kr.github.io/2026/12/01/discord-message-history/ | 완료 |
| 40 | Redis 10 | https://sj-park-kr.github.io/2026/12/01/redis-rate-limiting/ | 완료 |
| 41 | Uber 3 | https://sj-park-kr.github.io/2026/12/03/uber-dispatch-matching/ | 완료 |
| 42 | Uber 4 | https://sj-park-kr.github.io/2026/12/03/uber-realtime-push/ | 대기 |
| 43 | Uber 5 | https://sj-park-kr.github.io/2026/12/03/uber-trip-state/ | 대기 |
| 44 | Kubernetes 4 | https://sj-park-kr.github.io/2026/12/03/configmap-secret/ | 대기 |
| 45 | Kubernetes 5 | https://sj-park-kr.github.io/2026/12/03/health-probes/ | 대기 |
| 46 | Kubernetes 6 | https://sj-park-kr.github.io/2026/12/04/requests-limits/ | 대기 |
| 47 | Kubernetes 7 | https://sj-park-kr.github.io/2026/12/04/horizontal-pod-autoscaler/ | 대기 |
| 48 | Kubernetes 8 | https://sj-park-kr.github.io/2026/12/04/persistent-volume/ | 대기 |
| 49 | Kubernetes 9 | https://sj-park-kr.github.io/2026/12/04/ingress-gateway-api/ | 대기 |
| 50 | AI 에이전트 1 | https://sj-park-kr.github.io/2026/12/04/why-ai-agent/ | 대기 |

## 주의

- 주소는 `_config.yml`+파일명으로 추정. 신청 전 브라우저로 열어 404 확인.
- 새 글 쓰면 표 맨 아래에 추가.
