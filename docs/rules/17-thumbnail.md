## 17. Thumbnails

At phone size, the **title alone must say what the video explains**, and the **image alone must show what happened**. Make the thumbnail in step 4 of [video production and YouTube upload](12-youtube-video.md#workflow).

<a name="썸네일-구도와-장면-반드시-지킨다"></a>

### Thumbnail composition and scene requirements

**Make every thumbnail in a modeling clay style.** Avoid oversized yellow titles, sunlight decorations, and crowded 3D scenes full of small objects.

- Use matte clay with visible fingerprints and indentations, a solid pastel background, ample negative space, and soft shadows. Render any hands in clay too.
- Vary the **background color and main subject** by episode. Use a different background color from the preceding two episodes in the series.

#### Shared rules

- Use the **top 40%** for a small white rounded [series tag](#thumbnail-series-mark) and a bold two-line Korean title. Set the first line in navy and the second in orange. Use flat lettering without an outline, shadow, or box. Center the title and subtitle horizontally.
- Place a large main subject in the middle of the **bottom 60%**. If it has a counterpart, give it a similar size and place it near the center. Put a one-line example in the white pill below. Limit extra text to one card in the scene.
- Keep text (tag, title, pill) clear of the rightmost 10%. Keep the main subject, including any character or card that must be read, and its counterpart clear of the rightmost 10% and bottom 15%.
- Follow the [service thumbnail layout](#service-thumbnail-layout) for service episodes. For a product or tool introduction, give the product name the largest type in the title. If the product has a mascot, use it as the main clay subject.
- If the article uses an analogy, depict the single moment when its central problem occurs. Reserve warehouses, conveyors, storefronts, and parcels for articles about Kafka or delivery analogies. Exclude unrelated props, real app screens, and collections of company logos.

<a name="서비스-썸네일-구성"></a>

#### Service thumbnail layout

- Use the first line of the two-line question for the service and feature. Use the second for the mechanism that would interest viewers.
- Feature one large clay icon or character with a recognizable outline and brand color. Keep its edges distinct against a light solid background.
- Show the user's action on or directly in front of the main subject, with the result immediately below it. The viewer should be able to identify the service, action, and result with the service name covered.

### Thumbnail series mark

Use `<시리즈 이름> N편` in the white tag at the top as the series mark. The logo is optional. Keep the mark within the existing tag.

<a name="썸네일-생성"></a>

### Thumbnail generation

**Codex generates Shorts thumbnails directly with its built-in image tool. Do not use Gemini to generate or revise them.**

- Write `_motion/<슬러그>/thumbnail-prompt.txt` using the [prompt template](#prompt-template).
- Save the original 9:16 PNG as `_motion/<슬러그>/thumbnail.png` without conversion or re-encoding. Generate it again if it is 2 MB or larger.
- Keep the generated thumbnail and its components out of the main Short.

#### Prompt template

Start with `Vertical 9:16 YouTube Shorts thumbnail.` and append the following.

`Flat solid <색> background, no gradient, no texture, no room. Soft matte clay-style 3D render with visible hand-made clay texture, soft shadows only, no glossy plastic, no glow, no sparkles. Generous empty space. Only ONE main subject.`

Describe the tag, title, main subject, and pill. Quote the Korean text to display. Include `flat text with no outline, no shadow and no box behind it` and `Center the tag and title horizontally on the canvas, with equal left and right margins of at least 10% each.` for the title. End with `All text crisp, flat, perfectly spelled, no other text.` and a sentence listing excluded imagery.

#### Post-generation checks

- Verify the [series name and episode number](02-series-files.md#exceptions-to-episode-count-and-order) in both the prompt and the finished image. Check Korean spelling and broken characters. Compare the background against the previous two episodes and assess the title and scene separately at phone size. Regenerate before showing the user if the image misrepresents the article's example or is hard to read.
- `check-posts.mjs --video` measures the horizontal center of the tag and title between 8% and 36% from the top. It reports an error if they deviate by more than 2% of the image width. Run the standalone check with `uv run -q --with pillow python scripts/check-thumbnail-center.py _motion/<슬러그>/thumbnail.png`.

### Channel banner and profile

Use a smooth matte 3D figure on a light solid background with ample negative space. Use Neo둥근모 for the banner title (user decision on 2026-12-11).
