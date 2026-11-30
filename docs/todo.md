# 주제 todo

나중에 글 주제로 쓰고 싶은 것을 적어 둔다.

- [ ] 스트랭글러 패턴(Strangler Fig Pattern) — 사용자가 "스트렝글러 페터?"로 적음. 이름·내용은 쓸 때 공식 출처로 확인한다.
- [ ] eBPF/XDP 고속 네트워크 처리
- [ ] 서비스 구조를 파헤치는 시리즈(서비스 하나가 시리즈 하나). 쓰는 방식은 [글 구성의 아키텍처 편](rules/03-article-structure.md#아키텍처-편). 본격 진행은 Redis 시리즈가 끝난 뒤다.
  - Discord 시리즈: 1편 많은 연결 버티기, 2편 실시간 전달(두 편 작성함, 미커밋), 3편 메시지 저장(미조사). [참고 영상](https://www.youtube.com/watch?v=0ruLMRFezcQ). 영상의 수치는 Discord 엔지니어링 블로그 원문으로 확인한 뒤에만 쓴다.
  - Tinder. [참고 영상](https://www.youtube.com/watch?v=18Fg5Akhkqw). 실제 Tinder 구조가 아니라 면접용 설계다. Redis로 "쓰기 + 반대쪽 조회"를 원자적으로 처리한다는 부분은 `MULTI`·Lua script, Cluster의 hash slot 조건까지 확인한다.

## 글 점검

- [ ] [Docker 볼륨](https://sj-park-kr.github.io/2026/11/15/docker-volume/) — 작성자가 다음으로 점검할 글
- [x] 카프카 시리즈 전체 점검 완료
