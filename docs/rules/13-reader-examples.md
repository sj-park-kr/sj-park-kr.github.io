## 13. Reader examples and inferred causes

Use the pitfall numbers in the [review questions](13-reader-pitfalls.md#what-to-check-during-review) to find examples. Follow the [update procedure](13-reader-pitfalls.md#when-the-user-says-they-do-not-understand) when adding a case.

### Scope of the record

These rules came from cases where the author read their own articles and said "이해가 안 돼". Article writers and review subagents use them. The initial evidence came from Claude and Codex sessions on this PC from 2026-11-15 through 11-26. Claude read all short statements entered by the author (600 characters or fewer), while Codex read statements that matched search terms. Quotes retain their typos. The **inferred causes** come from the quotes and articles as they appeared at the time. Later cases were added when a review criterion changed.

### Examples by pitfall

#### P1. An analogy obscures the real options
- Actual reactions — "빈 볼륨이랑 빈집 서랍은 각각 뭘 뜻하는 거야?", "비유하니까 더 보기 힘들어", "송파, 판교 이런게 뭐야", "갑자기 DB가 뭔 소린지"
- Inferred cause — Readers had to translate the analogy back into real names. They could read "빈 집 서랍" as "빈집의 서랍". Putting both labels side by side added more text and made the explanation harder.

#### P2. The relationship between similar things is missing
- Actual reactions — "볼륨의 종류를 말하는 거야?", "결국은 두 개 다 같은 볼륨 아닌가?", "컴팩션이랑 retain 겹치는거 아니야?", "커밋이랑 처리랑 무슨 소리야?", "정적, 동적 차이를 모르겠어", "컨텍스트 윈도우를 내 PC에 저장하냐 서버에 저장하냐 그 차이인가요?"
- Inferred cause — The article explained each item in isolation without saying whether they were the same kind, overlapped, or were used together.

#### P3. The actor or timing is missing
- Actual reactions — "이걸 누가 설ㅈ어하는거야?", "누가 요청을 한다는 거야?", "이걸 언제 어디에 적으라는 거야", "컨슈머 입장에서 쓴 거야?", "5초 간격인데 왜 달라고 해야 오토 커밋을 해?", "통신이 끊겼는데 왜 옛 대표로 보낸다는 거지?"
- Inferred cause — Sentences left out the actor or timing. The diagram showed only some connections, so readers could not tell who was connected to whom.

#### P4. A term appears without context
- Actual reactions — "자동 삭제가 뭘 말하는 거야?", "층이 뭘 말하는거야?", "끈금없이 툼스톤 나오니까 이해가 되지 않잔아", "동네가 없다는 게 뭐야? 그 값이 없다는 거야?", "쿼럼이란게 뭐야?", "2-2에 IO ㅆ데스에 대한 먼저 개념 설명이 있어야 할거 같아"
- Inferred cause — The title or image label used a term without introducing it. Even familiar words like "자동 삭제" cause confusion when readers cannot tell what gets deleted or what causes it. The same applies to coined Korean terms such as "쓰기 층" and "자동 삭제 뒤 보관".

#### P5. The reason or use case is missing
- Actual reactions — "7일 이전은 모두 삭제하면 되잖아. 왜 굳이 칸으로 나누는거야?", "제일 마지막꺼만 읽으면 되는거 아니야?", "오토 커밋은 보통 언제 써?", "컴퓨터를 뭐하러 찾는 거야?", "왜 탑 대신 문제를 더 만들어 얘가?", "아니, LLM이 수도를 모를 리가 없잖아"
- Inferred cause — The article described how something works without showing where it is used or **why the simpler approach a reader would try fails**. It led with the search method, such as a calculation or directory, before explaining who was searching and why.

#### P6. The picture does not show the difference
- Actual reactions — "이 그림 너무 똑같아. 이게 설명이 다른데", "012, 012가 다 같잖아", "이게 2-1에 적은 거랑 차이가 없잖아", "계속 묻기랑 연결 열어두기, 이게 그림이 같아서 잘 이해가 안 돼", "대출 중인데 사진 이게 무슨 말이야?", "3-3도 잘 히개가 가지 않아" (The page covered duplicates in SCAN, but the image never showed the same key twice.)
- Inferred cause — The text claimed a difference, but the pictures looked alike or used different baselines. The diagram used one line for values held in two places, the desk record and photo, and mixed the photo contents, desk state, and timing in the labels.

#### P7. The picture conflicts with actual behavior
- Actual reactions — "다 꺼졌는데 주문이 계속 넣네", "점의 이동이 2번째 선에서 끝나네?", "주문 선반을 보다는 주문 선반의 칸에 그 제품을 바라봐야 될 것 같은데", "읽은 서비스가 중간에 하나 더 있어야 되는 거 아니야?", "누가 요청을 한다는 거야?"(Title and content disagreed.), "새 대표가 복사 대상 쪽으로 화살표가 있는데 이건 왜 이러는 거야?"

#### P8. Content repeats or conflicts
- Actual reactions — "위에서 굳이 다 설명하는데 아래에 이렇게 더 있어야 되나", "이거 중복 아니야?", "3-1에 있으니까 굳이 이걸 넣어야 되나?", "이게 이미 있는 페이지 설명인 건가?", "무엇을 고르고 조심해요? 이 부분이 잘 이해가 안 돼"

#### P9. Text is too compressed or has no hierarchy
- Actual reactions — "너무 축약되어 있다", "뭐에 대한 설명인 건지 모르잖아", "글을 읽었을 때 이해가 되지 않았어", "그림이랑 아래 글이랑 같이 봐야 이해가 되네", "앱이 맡은 책상에 가요. 이게 뭔 소리지? 글이 너무 함축적이라", "첫 번째 답으로 하니까 스캔 0이 답으로 온 것 같잖아"

#### P10. Content is hard to read on screen
- Actual reactions — "글자가 일자로 안 보이는데?"(Flex layout put `<code>` in its own cell in a numbered line.), "선 사이에 글자들이랑 겹쳐", "다크모드… 잘 안보여", "화살표랑 … 크로스되네", "대표 A의 점선이 중간에 끊어지네"
