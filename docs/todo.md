# 주제 todo

나중에 글 주제로 쓰고 싶은 것을 적어 둔다.

- [ ] 스트랭글러 패턴(Strangler Fig Pattern) — 사용자가 "스트렝글러 페터?"로 적음. 이름·내용은 쓸 때 공식 출처로 확인한다.
- [ ] eBPF/XDP 고속 네트워크 처리
- [ ] 서비스 구조를 파헤치는 시리즈(서비스 하나가 시리즈 하나). 쓰는 방식은 [글 구성의 아키텍처 편](rules/03-article-structure.md#아키텍처-편). 본격 진행은 Redis 시리즈가 끝난 뒤다.
  - Discord 시리즈 목차안 (총 5편)
    1. 연결 유지 — Discord는 많은 사람이 동시에 접속해도 어떻게 연결을 유지할까? ([1편 원고](../_posts/discord/2026-11-30-discord-connections.md))
    2. 실시간 전달 — 채팅 한 줄을 접속 중인 사람들에게 어떻게 바로 전할까? ([2편 원고](../_posts/discord/2026-11-30-discord-realtime-delivery.md))
    3. 메시지 저장과 조회 — 예전 채팅을 어떻게 다시 불러오고, 조회가 한꺼번에 몰리면 어떻게 처리할까? ([3편 원고](../_posts/discord/2026-12-01-discord-message-history.md)). [Discord 공식 글](https://discord.com/blog/how-discord-stores-trillions-of-messages)
    4. 메시지 검색 — 검색어를 입력하면 예전 메시지 중에서 일치하는 글을 어떻게 찾을까? ([4편 원고](../_posts/discord/2026-12-02-discord-message-search.md)). [Discord 공식 글](https://discord.com/blog/how-discord-indexes-trillions-of-messages)
    5. 음성·영상 통화 — 여러 사람이 한 음성 채널에 들어오면 각자의 소리와 화면을 어떻게 전달할까? (미작성). [Discord 공식 글](https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc)
  - Tinder. [참고 영상](https://www.youtube.com/watch?v=18Fg5Akhkqw). 실제 Tinder 구조가 아니라 면접용 설계다. Redis로 "쓰기 + 반대쪽 조회"를 원자적으로 처리한다는 부분은 `MULTI`·Lua script, Cluster의 hash slot 조건까지 확인한다.

## 글 점검

- [ ] [Docker 볼륨](https://sj-park-kr.github.io/2026/11/15/docker-volume/) — 작성자가 다음으로 점검할 글
- [x] 카프카 시리즈 전체 점검 완료
