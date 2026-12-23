## 13. Where readers actually got stuck

### What to check during review

**Find the missing information or distinction where the reader stopped.** Look for the same misunderstanding even when the wording differs. Apply P1–P10 to each page in [review order](08-review.md#review-order-and-exceptions). Report the pitfall number, page title, confusing sentence or image, reason, and direction for the fix.

- [P1–P5 examples](13-reader-examples.md#p1-an-analogy-obscures-the-real-options) — Can readers explain what they would choose, who acts and when and why, and what a new term means?
- [P6–P7 examples](13-reader-examples.md#p6-the-picture-does-not-show-the-difference) — Can readers see the difference in the picture, and does it match actual behavior?
- [P8–P10 examples](13-reader-examples.md#p8-content-repeats-or-conflicts) — Does repetition or compression interrupt the explanation? Is it legible when rendered?

When a pitfall applies, prioritize clearing up the misunderstanding over wording conventions. For example, show the actual values in a scene about choosing a setting. Continue to follow fact-checking, visual design, and review procedures.

#### P1. An analogy obscures the real options
- Check whether modifiers such as 빈, 새, or 우리 change how the analogy is understood. If readers must choose between **two real options**, use actual names they will recognize. Does a location analogy such as being in or out of a room contradict the condition that both people are members? Does "일부만 보내요" specify what is sent?
- Compare real options by name. If a command or setting changes, **show only the changed parts in stacked examples** such as `-v my-vol:/app` and `-v ./empty:/app`. This comparison is an exception to the rule against command lists. It does not apply to installation walkthroughs.

#### P2. The relationship between similar things is missing
- When two names look similar or two items appear next to each other, does the page explain their relationship and the difference that changes the result? Are they alternatives or steps used together? When and why is each used? If they differ by storage location, does the illustration show where data is kept and what gets sent?

#### P3. The actor or timing is missing
- Is this a choice for an app developer or for an app user? For every action, can readers name the actor (person, app, or tool), trigger, object, and destination? Do diagrams meet the sequence and connection section of the [SVG rules](05-svg.md)? Can readers tell what a person configures and what the tool automates?
- For interface actions, check what the person looks for, where and how they act, and what they see afterward.

#### P4. A term appears without context
- Can readers identify what each word refers to from the title and image labels? Did shorthand drop the object? If a term came from a tool's output layout, such as "아래 단계" for a query plan, does the page explain it?
- When partitioning storage by time, label the start and end dates of each partition and the creation date of each message.
- When using a number to look something up, label what it identifies. The number 80 could mean a channel or line number. Label channel and message ID separately, and group the posts returned by one request.

#### P5. The reason or use case is missing
- Check the following.
  - Is there an answer where readers might ask "그냥 이렇게 하면 안 돼?"
  - Does the solution still work under the condition on the previous page, such as asynchronous replication? Does it show what happens to records that did not reach the other side?
  - Does each concept follow from the previous page?
  - When the subject changes, such as from a late driver to a slow server response, does the title or first line signal the new subject?
  - Before showing an intermediate step such as a directory or lookup, show the attempted direct action and why it fails.
  - For an unexpected result from a model or tool, does the picture show the preceding event that causes it, such as a question followed by another question in training text?
  - Avoid failure examples based on knowledge a reader would expect the tool to have. Try replacing an example before adding explanation to rescue it.
  - For behavior that runs against a familiar idea, explain in the title what it frees and where that space can be reused. Example reaction: "백업을 안 해야 더 안 커지는 거 아니야?" (SQL Server log backup, 12-15). The familiar idea is that a backup makes another copy.
  - For a named technique such as "지연 로딩", does the comparison include the cases that reveal the difference, such as when loading is immediate or when the value is never used?
- If a message cannot be sent because its destination address is unknown, first show the direct attempt. Draw the lookup and reply arrows between the asker and directory. Use a failure as the cause only if public evidence supports it.

#### P6. The picture does not show the difference
- Check the following.
  - Is the change visible with the text covered?
  - If the difference is a count, such as multiple calls vs. one call, do the numbers of arrows actually differ?
  - If two solutions on separate pages look similar, stack them using the same scenario and layout. Mark the changing operation, such as permission checking, the same way so readers can see where it moves.
  - If the structure matches the previous page, keep the layout and show only the changed lines or marks. A tree and a one-line list look like different structures.
  - Is the picture centered on the title's claim?
  - When two places hold values, such as an original and copy or memory and file, are both values visible separately at each point in time?
  - Do labels on the same line refer to the same category?
  - For a before/after comparison where placement changes (3 servers to 4), show the placement calculation on the same page (remainder modulo 3 and modulo 4). Put the before and after results and positions side by side on one line per object.
  - Could "1·5번" read as a range from 1 to 5?

#### P7. The picture conflicts with actual behavior
- Check the following.
  - Does every arrow say what travels on it?
  - If an intermediary such as a handler, proxy, or distributor acts on another's behalf, show the true destination beyond it, such as the user's app.
  - Draw an intermediary process as its own icon node so readers can see who forwards the message.
  - Do arrows start and end at the real actors and destinations?
  - Are all intermediate steps present?
  - Does motion respect stated conditions such as shutdown and order?

#### P8. Content repeats or conflicts
- Check for duplicate statements. Do collapsed questions and the body agree on values and conditions? Do adjacent pages read as contradictory? For example, "백업으로 되살려요" followed by "백업만이면 잃어요" needs the deciding condition about whether records were kept. Does a group title such as "무엇을 고르고" name what is being chosen?

#### P9. Text is too compressed or has no hierarchy
- Check the following.
  - Replace broad labels such as "목록" and "다른 값" with visible examples such as "1번부터 10번" and "12번".
  - In a reply label, separate the sent command from the returned value. A command in parentheses can look like the reply.
  - Show the reply contents as well as their count. "결과 2개" can be misread as the value 2.
  - If the same app repeats the same request, label it "한 번 더" to distinguish it from the first.
  - For modifiers such as "맡은", name the object and check who seems to own it. An example that can confuse readers is "앱이 맡은 책상".
  - Can readers tell who acts and with what result from the image alone? Do numbered lines make sense when the image is covered?
  - Replace sequence labels such as "재시작" or "맞춰서 비움" with short sentences naming the actor and result. Follow the [SVG exception for step sentences](05-svg.md#one-illustration-per-idea).
  - Does the title say what the page is about?
  - If a condition contains a number as in "횟수가 1일 때만", explain what the number means in context, such as the counter having just been created for the first request.
  - Is any line overloaded with multiple conditions?
  - Avoid mixing different problems under a broad group title such as "대비".
  - If there are two solutions, such as a replica and a backup, compare what failure calls for each using the same sample numbers and layout.
  - On a recap page, pair each numbered line with one panel showing who does what. A list of icons and short labels is insufficient.
  - Name what a state does in plain Korean or with the established series analogy. Avoid repeating English state names such as passive as labels in the body.
- If there is too much to show clearly, split the page or illustration.

#### P10. Content is hard to read on screen
- Check whether gaps in lifelines intended to avoid text look like failures or disconnections. Is a gap wider than its label, or does it appear where no label crosses? **Source alone cannot answer this.** Open the page and inspect line wraps, overlaps, and light and dark contrast. Subagents should flag risks in the source such as long labels and crossing lines and write "미확인" if they did not see the render.

### When the user says they do not understand

Follow these steps to explain and record the pitfall. If illustration, copy, or structure rules change, update the relevant rules using [feedback handling](../writing-feedback.md).

1. **Explain in the conversation first.** Identify the word that caused confusion. Edit the article only if the user also asks for a revision.
2. **Carry the explanation that worked into the article.** Actual responses include "아 이제 이해가 되네 이렇게 설명해준대로 글 작성해줘" and "그렇게 설명해야 더 이해가 잘 될 것 같아". Use the successful explanation without adding extra analogies, labels, or information. Preserve the user's distinctions and wording. If asked whether a name works, explain its meaning and the reason for choosing it first. Give alternatives if asked to change it.
3. **Look for the same cause on other pages.** Report instances outside the requested scope without editing them.
4. **If a review criterion changes, update this document and the [examples](13-reader-examples.md#examples-by-pitfall) in the same task.** For an existing pitfall, change only the affected check and necessary quotes. For a new one, add the check, actual reaction, and inferred cause in that order. Keep at most six quotes per pitfall. Say in one line of the completion report whether you updated the records.

### Scope of the record

See the [scope of the example record](13-reader-examples.md#scope-of-the-record) for sources and the evidence behind inferred causes.
