## 4. Page copy

**Read only the titles and identify where they answer the first page's question.** If a page gives the same answer as the previous one, [reconsider keeping it](03-article-structure.md#deciding-whether-to-keep-a-page). Make the change visible in the picture. Use numbered lines to explain its cause or result.

### Title (h3)
- Use a [question the reader would ask](02-series-files.md) as the article title. Each page's `h3` gives **one sentence that helps answer it**. End with "~예요" or "~해요".
  - Give the result, as in `서버가 앞선 승인번호를 돌려줘요`. Avoid topic labels such as `결제의 구조` and another question such as `두 번째 요청은 어떻게 될까요?`.
- Name any preceding event required for the result. For example, use `대표가 꺼졌다 빈 채로 켜지면` in place of `빈 대표가 켜지면`.
- Title a comparison page for the new difference it introduces.
- If the time or subject changes from the prior page, such as from searching to saving, name the change in the title. Example: `새 글을 적을 때는 …`.
- Aim for about 25 characters. Omit commas in titles except in paired wording such as `이럴 때 써요, 이럴 땐 안 써요`.

### Numbered lines (ol.steps)
- Omit these lines if the picture is enough. If needed, add up to 3 `<li>` elements inside `<ol class="steps">`. CSS supplies the numerals. Leave out manual ① or 1. prefixes.
- Write one sentence of about 25 characters per line. Explain what the labels mean. For example, follow "재고·배송·알림" in the image with "가게가 담당자를 하나씩 찾아가요".
- Read the lines with the picture covered. Readers should still know who did what, when, and with what result. Keep an explicit subject after `~하면`. State the object or basis of comparison for phrases like "이 설정", "거절해요", "계산해요", and "먼저 해요".
- Cover any cost a reader would expect, such as CPU time for compression. Explain why less obvious costs such as memory are incurred.
- Give a new topic, such as a setting that reduces the problem, its own title and image. Numbered lines support the current page's title and picture.
- If a setting name or default matters, add it in short parentheses. Example: `앱은 한 번만 다시 요청해요 (재시도 1회)`. Split the page if a condition cannot fit on one line.
- Add `(예시)` to a numbered line for illustrative figures in the image.

### Optional further reading (p.more)
- Use one small gray line at the bottom of the page for only two purposes.
  1. Link to the episode with details. `접수증을 언제 주는지는 <a>3편 프로듀서</a>에서 봐요`
  2. Cite a fact's source. `참고: <a>Apache Kafka 4.1 설계: 푸시와 풀</a>`
- Put any information essential to understanding the article in a numbered line or a new page.
- Separate multiple links with ` · ` on the same line.

### Examples
- In service articles, use names and numbers that could appear on the actual screen. In concept articles, use values readers can picture, such as `1번부터 10번` or `0에서 1로`. Show the complete data first and start any assigned numbering at 1.
- Carry example values forward across consecutive pages.
- Compare examples using the same kind of question or the same command. Vary only what the comparison shows.
- Name what a number counts. Use `3번 손님의 주문` in place of `3번 주문`. When two apps appear, say whether they use the same data.
- For concepts such as rings or calculations, use actual values such as clock positions and calculated results. Show how the page uses each value it draws.
- Write Korean pseudocode with Python-style indentation. Show the code and returned values side by side to compare two requests.
- Change the example if a reader gets stuck on it twice. Avoid adding explanation to the same example.

### Terminology
- Explain what a technical term does in plain language at first use. When using an analogy, add the technical term in parentheses after the analogy name. Examples: `가게(프로듀서)`, `자리 번호(오프셋)`, `밀린 상자 수(랙)`.
- When reusing an analogy name from an earlier episode, such as "사진" from episode 3, say what it contains and who sends it to whom in the same sentence.
- When a companion tool such as Sentinel first appears, say where it lives (bundled with the product or external) and how to run it.
- Use the product's real feature names, such as 보이스 채널. Give a server a name that identifies it as a server even if the analogy calls it a `접수 창구`.
- Replace awkward literal translations of English verbs with idiomatic Korean and keep abbreviations. Use `합치는 서버(MCU)` in place of `섞는 중계`.
- Avoid putting near-synonyms such as 지우기 and 빼기 next to each other in one image. If a word such as lazy has two meanings, use the same example to distinguish the new meaning from the familiar one.
- After the first use, choose the natural term for that page, whether the analogy name or the technical term. Use it consistently on the page.
- Use image labels and parentheses to map terms. Omit glossary pages and term mapping tables.

### Tone
- Use short sentences in "~해요" style. Avoid literal translation patterns (`~에 의해`, `~를 통해`, `~하는 것이 가능하다`) and exaggeration.
- Use commas only when needed for lists or meaning.
- Let CSS (`text-wrap: balance`) handle wrapping. Avoid `<br>`.

### Analogies
- Follow [P1](13-reader-pitfalls.md) when readers need real option names to choose between them. Use one analogy across the series only if it simplifies the explanation. Examples include Kafka as a parcel distribution center and networking as letters. Reuse the same icons and labels from earlier episodes.
- Explain where the analogy diverges from real behavior in one numbered line. Example: `실제 택배와 달리 상자를 가져가지 않고 내용만 읽어요`.

### Converting an existing article to this format
- Keep all versions, defaults, dates, and operating conditions from the original. Move them to numbered lines, further-reading links, or new pages.
- Compare the two versions and list any facts that dropped out. Report intentional omissions to the user with reasons.
