## 5. Illustration rules (inline SVG)

**Cover the numbered lines and compare the first picture with the next one.** Readers should see where the same object is and what changed. Draw the eye first to the value or action that answers the title. Remove frames, props, and colors unrelated to the explanation.

<a name="미니어처-장면"></a>

### Miniature scenes

- **Service articles** start with recognizable controls such as buttons, profiles, and lists. Use the same photos, names, and states as the Shorts. If people appear, use realistic profiles with proportions and expressions suited to adult readers. Avoid exaggerated baby faces and toy decorations.
- **Concept articles** show where values go and what rule changes them. For example, when a record is read, show both the row that remains and where the next read begins. Omit people and phone frames unrelated to the principle.
- **Keep object identifiers, locations, and colors consistent in the middle and at the end.** If the principle changes locations, connect the calculation to the before and after positions. If candidates were found on a map, show their actual distances and which candidates passed the distance condition.
- Prioritize [shared components and design tokens](../../_design/index.md) in new articles. Keep the background simple and use flat charts, numbers, arrows, and markers. Avoid raised bases, decorative gradients, and double borders. Reuse shared components or SVG symbols for recurring objects.
- Use [motion](06-animation.md) only when it shows how something works. Follow [series-specific rules](02-series-files.md) for official images and videos.

### One illustration per idea
- Draw the single idea expressed by the page title. Split the page if it needs to convey two ideas.
- **Use text mainly for labels.** Use a `big` label of 2–4 characters below an icon or a brief `chip` label. Limit full sentences in `small` or `alert` to 1–2 per illustration, except for step sentences in sequence and connection diagrams below.
- Label each of several equivalent objects individually, as in `접속자 1`, `접속자 2`, and `접속자 3`. If more exist than shown, use `⋮` alone. Make the label and icon agree on what the number counts, such as people, devices, or connections.
- Label what a figure measures beneath it. Put the publication year and source in `p.more`.
- Put the analogy name first and the real term below in `small`. Example: `big` "가게" + `small` "프로듀서".
- Follow the [same clay illustration standards as Shorts](18-shorts-screen.md#example-illustrations) for people, props, and structures in analogies. Use [shared props](../video-templates/clay/index.md) first. Separate moving parts and text in new props so both media can reuse the same source. Apply the icon rules below to supporting symbols.

### Side-by-side comparisons
- **Always show both cases together in one illustration.** Readers should see both without changing pages or pressing a button.
- Use two stacked cards for comparing timing or two side-by-side cards for comparing characteristics. Draw cards with `<rect class="line" rx="12"/>` and center titles inside them with `class="label center"`.
- **Use the same baseline for both cards.** Start timing comparisons at the same x position on the same time axis. Start other comparisons with the same objects and layout. If the count differs, change the arrow count. Differences in values, positions, and symbols should remain visible without color.
- Label before and after states with what appeared between them. Keep the same people in the same positions and retain the items already present in the after scene.
- Use parallel wording for labels and sentences across cards. Examples: `로테르담(네덜란드)` and `레이캬비크(아이슬란드)`, or `누가 어디에 써요`.
- Before comparing two methods, show what each uses to operate. Draw when and for what they are used. For search or selection, start with the same set of candidates and show what was picked.
- When the data changes, as in encryption, draw how the data looks in each segment. A line label alone cannot show the change.
- Examples: `직접 부르면 느린 곳을 기다려요` (stacked timelines), `두 번째 요청에서 승인번호가 달라져요` (side-by-side cards), and `이럴 때 써요, 이럴 땐 안 써요` (side-by-side list cards).

### Sequence and connection diagrams
Illustrations of timing, delivery, or failures should explain who does what and what happens without the numbered lines.

- **Write step labels as short sentences with an actor and result.** Avoid fragments like "재시작", "복사 전 멈춤", or "맞추며 지움". Example: `③ 지킴이가 알기 전에 서버가 바로 다시 켜요`.
- **Use one event per number.** Split "꺼졌다가 다시 켜짐" and "고장 나서 못 보냄" into two steps each. Use numbers once in a flow, from start to finish. Leave repeated state lines unnumbered.
- **Use sequence diagrams when execution order matters.** Draw one dashed lifeline per participant. Compare the order of two methods with two stacked sequence diagrams in the same layout.
- **Draw a continuing state** as a band next to the lifeline from start to finish. Divide the band when the value changes.
- **Start human actions at the person.** Label what a person says on the outgoing arrow.
- **Put the origin of a transfer on the left and its destination on the right.** For deliveries that accumulate, show both the first and next ones. Label the payload immediately below its arrow.
- **Attach state names to the affected object or person.** For example, the person has never hosted a meeting.
- Remove replies and arrows that readers do not need to understand the concept.
- **When a value changes or is deleted, name the location and record.** Example: `옛 대표: 대출 기록 지움`.
- **For a delivery that never reaches its destination**, draw a line from the sender ending at ✕ and label the intended payload.
- **For a request that reaches the receiver and is rejected**, draw the arrow all the way to the receiver with ✕ midway. For example, a DB rejects a write with an old number. Show why it rejects it (such as a foreign key constraint) and what would break if it accepted it.
- **Point lines at the recipient.** Use a diagonal line for objects at different heights. Avoid horizontal lines that end in empty space.
- **Show each app's connections in a connection diagram.** Include its normal connections before it sends a request.
- **Label what travels on every arrow.** Distinguish monitoring, promotion, and replication.
- **Keep lifelines continuous.** A gap in a dashed lifeline reads as a disconnection. Move an overlapping label beside the line or wrap it into two lines. Put each step label much closer to its own arrow than to the preceding one.
- **For a broken connection**, draw `끊기기 전` and `끊긴 뒤` in stacked panels and include all normal connections. Keep objects in the same places and mark only broken lines with ✕. Include the requesting app and show which side it remains on.
- **For failures**, show where requests go after the failure.
- **For storage**, draw the destination (DB tables and partitions inside them) as shapes. Show the partitioning key or object and the contents.

### Basics
- Add profile photos through shared components or SVG image. Embed technical diagrams as `<svg class="dg" viewBox="0 0 400 H" role="img" aria-label="그림 내용을 문장으로">`. Draw at width 400 and choose H to suit the content, typically 170–310. Check the active display width in [base CSS](../../assets/css/style.css), [Night Library CSS](../../assets/css/night.css), and [new article CSS](../../assets/css/product.css).
- In `aria-label`, describe the full illustration in sentences. Identify illustrative numbers with phrasing like "시간은 설명용 예시다".
- Avoid ASCII diagrams.
- **Contain each illustration in a rectangle.** Keep icons, text, and arrows inside the card (`<rect class="line" rx="12"/>`). For multiple cards, keep content inside the individual cards and add an outer card if content remains outside. See [card edges and dividers](15-night-design.md#rules-for-writers) for Night Library articles.

### Color through classes only

For ordinary SVG in new articles, use `surface`, `highlight`, `selected`, and `white` inside a `product-art` group. Define new colors and shared effects in `product.css`. Existing diagrams use these classes by role.

| Class | Role |
|---|---|
| `kafka` | Main subject or positive case (yellow) |
| `bad` | Fault or slowdown (red). Use `box` for a working component that only receives a request |
| `box` | Neutral |
| `me` | User (blue), distinct from neutral objects such as computers |
| `new` | New or retained item (green dashed line) |
| `line` / `line dash` | Connection or card outline / dashed line |
| `mark` | Position marker triangle |
| `big` | Label under an icon (17px bold) |
| `chip` | Small label |
| `small` | Secondary text (gray) |
| `alert` | Secondary text (red) |
| `label` | Left-aligned subheading. Use `class="label center"` to center it |
| `ic` | Icon line styling (`<use class="ic">`) |
| `mono` | Code and address text |

- Avoid hard-coded colors for dark mode support. Use the same color for the same meaning within an article. Distinguish a pair with labels on the same icon. Use different icons for different roles such as splitting and verifying.

### Supporting icons
- **Sprite.** At the top of the article, directly inside `<div class="lesson …">`, put a hidden `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>…</defs></svg>`. Define only the icons the article uses with `<symbol id="i-이름" viewBox="0 0 24 24">`. Avoid blank lines. In the first comment line, record the source URL, version, license, and any icon-name mappings such as `i-check=circle-check`.
- **Import.** Copy `<path>` values from [Lucide](https://lucide.dev) (ISC) at `https://cdn.jsdelivr.net/npm/lucide-static@<버전>/icons/<이름>.svg`. Pin the version, currently 1.25.0. Avoid `latest`. Draw an icon only if none is suitable. Use a 24x24 cell with the same stroke width and identify it as original in a comment.
- **Place.** Set the icon on a colored circle. `<circle class="kafka" cx cy r/><use class="ic" href="#i-warehouse" x y width height/>`
- **Size.** For the main subject, use r 40–48 and icon 48–56. For regular icons, use r 24–32 and icon 32–44. For small markers, use r 14–20 and icon 18–26.
- Verify that every `i-…` reference has a sprite definition.
- The full license is in `assets/icons/LICENSE-lucide.txt`. Put the license for any other icon set in the same folder.

### Arrows and overlap
- Give each `<marker>` a unique id across the article, such as `sb1, sb2…`. Avoid setting fill directly on a marker `path`.
- Korean characters are wide. Estimate label widths as the character count times about 17px for `big` or 13px for `chip` and `small`. Keep labels clear of one another, icons, and card borders. Check the right edge (x 400).
- After building, run `node scripts/check-diagrams.mjs <글 경로>` for broken lines, text overlap or clipping, and step spacing. If a valid diagram is flagged, fix the script's rule and add the case to `--self-test`.
- During [pre-publication review](08-review.md#8-1-pre-publication-checklist), check the rendered page for clipping, overlap, and color, then check the meaning of the image separately. Report any unverified items.
