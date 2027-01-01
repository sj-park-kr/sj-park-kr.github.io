# Shared design for articles, Shorts, and long-form video

Read the [shared quality bar](../docs/rules/index.md#shared-quality-bar) and this guide before planning, implementing, or reviewing visuals. Include this path in automated authoring and design delegation prompts. For beginner and SEO reviews, pass only the materials specified by the [review rules](../docs/rules/08-review.md).

## Planning decisions

Use [article structure](../docs/rules/03-article-structure.md) and the [Shorts topic checks](../docs/rules/16-shorts-planning.md#topic-specific-checks) to choose the first focal object, the change to track, and components to reuse or draw. Record these in the article plan or the Short's `SPEC.md`. Make routine visual choices without asking the user each time.

- **Service.** Show the user's action and its unexpected result together. Check the representative action and the role of the accent color against official screens. Use the same identifier from input through processing to the result.
- **Concept.** Open with the problem the tool solves. Show two ways to solve the same problem and when each works better.
- **Architecture.** Follow one request to its bottleneck. Change the structure and show the same request's new route and its added costs.

The core change must read with photos, logos, and color removed. Tie calculation inputs and units to intermediate steps and results. Keep the subject and reference point fixed when comparing boundary cases. Mark what changed the outcome. Distinguish illustrative designs from documented product behavior.

## Examples by service

- File sync opens with a filename, version, and sync status. Show the same file on two devices. Highlight changed blocks and transfer size. In video, move only the changed blocks.
- For payments, show two requests with the same order number and one payment record. Show the existing authorization number when the server handles the second request.
- For messaging, use bubbles, send times, and receipts. Track the message ID and delivery order across reconnection.
- For databases and queues, foreground rows, keys, offsets, and processing position. Use a list with real inputs and results. Omit unrelated faces, maps, and phone frames.
- For distance-based recommendations, use profiles, distance settings, and map pins. If people are needed, use available natural photos or realistic images of fictional adults. Keep the same people throughout.

## Design references

- [Apple HIG Color](https://developer.apple.com/design/human-interface-guidelines/color). Assign consistent meanings to colors and check legibility across display modes. Pair color with text or symbols for success and absence.
- [Google Material 3](https://developer.android.com/develop/ui/compose/designsystems/material3). Pair background and content colors by role. Review canvas, surfaces, text, borders, and selection in light and dark themes.
- [Meta's Instagram redesign](https://about.fb.com/ja/news/2016/05/instagram_newlook/). The interface recedes to foreground photos and video. Reduce decoration and duplicate borders so article data comes first.
- [Tinder Sparks 2026](https://uk.tinderpressroom.com/Tinder-Debuts-Inaugural-Product-Keynote-Tinder-Sparks-2026-Start-Something-New). Photo-first profiles foreground the service's core content. Preserve position and scale across screens so readers can follow the same subject.

The tokens, contrast thresholds, and review procedures below are project conventions. Cite company sources for any official brand values.

## Implementation

- Keep `product_ui: true` from the [article template](../_drafts/lesson-template.md). [product.css](../assets/css/product.css) defines shared fonts, colors, spacing, and corner radii. For video tokens, see [video fonts](#video-fonts). Name and define new service accent colors once in the stylesheet. Use the logo from series metadata.
- Define shared components once and pass values from articles. Avoid duplicate components, inline colors, double outlines, 3D bases, heavy shadows, and decorative gradients. Shared CSS handles sliders and text legibility over photos.
- Choose components relevant to the subject. Keep `product-row`, `product-setting`, and `product-profile` outside `section.slide`, before the first group or below a group heading. Use [single-page composition](../docs/rules/03-article-structure.md#a-single-page) for illustrations inside a page.
- [Data row](../_includes/product-row.html) and status comparison examples

  `{% include product-row.html label="주문 A17" value="12,000원" state="yes" status="승인 완료" %}`

  `{% include product-row.html label="주문 A17 재시도" value="추가 결제 0원" state="no" status="중복 요청" %}`

- [Setting](../_includes/product-setting.html) example `{% include product-setting.html label="저장 공간" value="7GB / 10GB" percent=70 %}`. Set progress to match the displayed value.
- Include [profiles](../_includes/product-profile.html) twice inside `.td-pair` to show two people side by side. Replace names, details, statuses, and photo paths. The current format uses the top two images from a 2×2 sheet.
- Call the [city map](../_includes/product-map.html) inside the product-art group of a 400-wide SVG with `{% include product-map.html id="search" x=183 y=125 radius=99 %}`. Give each figure a unique ID. Overlay markers at their data positions.
- Apply the [Shorts clay rules](../docs/rules/18-shorts-screen.md#example-illustrations) to characters and objects in blog analogies from the first draft. Check [shared props](../docs/video-templates/clay/index.md) first. For new props, register transparent source layers with movable parts separated and their coordinates for reuse in video and articles. Keep established representations for real screens, maps, graphs, numbers, and arrows.
- Define reusable series SVG symbols once in `_includes/<시리즈>-art.html`, as in [redis-art.html](../_includes/redis-art.html). Include them in the sprite's `defs`. Define color classes in `product.css` without ancestor selectors, which cannot reach into `use`. See [kafka-art.html](../_includes/kafka-art.html).
- Use surface, highlight, selected, and white inside product-art for regular SVGs. The Tinder-specific td-art class supports existing figures. Keep backgrounds, strokes, and spacing consistent from intermediate calculations to the final comparison.

## Shorts and long-form video

Start new Hidden IF explainers with the [eight approved concert frames](ethereum-venue.jpg). Follow the [visual direction](../docs/rules/16-hidden-if.md#visual-direction) and [reference notes](../docs/hidden-if-assets/index.md#venue-study) for the 3D scene, flat type and movement. The green book and serif cover keep their own lettering. The product UI and explainer templates below apply to their own layers.

- Follow the [example illustration rules](../docs/rules/18-shorts-screen.md#example-illustrations) for original scenarios and analogies. For Shorts centered on values, records, or status, use the framing, motion, and checks in the [explanatory scene template](../docs/video-templates/index.md#shorts-explainer-scenes). Preserve the service's actual appearance in app and live-action scenes.
- Follow the [Shorts model assignments](../docs/rules/16-shorts-style.md#role-assignments). In `SPEC.md`, the planner records each scene's initial state, change, and objects that carry over. Include changed values when a scene shows a calculation.
- For Remotion projects, run `node _design/check.mjs --tokens <영상프로젝트>`. In TSX, use `import {ui} from './product-tokens'` and values such as `ui.light.canvas`, `ui.light.text`, and `ui.light.font`. Regenerate and render after editing tokens.
- Apply the [shared motion graphics rules](../docs/rules/20-shorts-motion.md) across formats. Use [Shorts visuals](../docs/rules/18-shorts-screen.md) for vertical video and the [long-form guide](../docs/rules/21-longform.md) for horizontal video.
- Share example values, photos, and status meanings with the blog. In 9:16, explain by showing actions such as clicking, moving, saving, and retrying. Avoid reading article paragraphs verbatim. Reserve the signature page turn for the [green book opening](../docs/rules/16-hidden-if.md#build-the-opening-and-experiment) or a change it physically demonstrates. Follow the [scene transition](../docs/rules/18-shorts-screen.md#scene-transitions) and [thumbnail](../docs/rules/17-thumbnail.md) rules.

<a name="영상-글꼴"></a>

### Video fonts

- Use **[LINE Seed Sans KR](https://seed.line.me/index_kr.html)** throughout the main body of Shorts and long-form videos, including Korean, Latin text, numbers, and units. Keep the original book lettering.
- Use **Regular 400** for diagram explanations, labels, ordinary values, and inactive chapters. Use **Bold 700** for titles, active captions, key changes, and the active chapter. Start with default letter spacing. Avoid squeezing text onto one line or making everything bold.
- Copy `LINESeedKR-Rg.woff2` and `LINESeedKR-Bd.woff2` from the local `_motion/channel/` folder into the video's `public/fonts/`. If absent, get them from the official `Web/woff2` distribution. Register both weights under one family in `src/fonts.ts` and wait for them to load before rendering. Inherit `ui.light.font` in Remotion UI, SVG labels and chapters. Use [flat LINE Seed KR Bold](../docs/rules/18-shorts-screen.md#srt-and-in-video-subtitles) for narration captions.
- Compare equivalent text roles in reused and new scenes. Check actual fonts and weights, wrapping of long captions, numeral width, and clipping during motion at both output orientations and phone size. If fallback fonts or synthetic weights appear, fix the loader and local styles first.

<a name="검수와-차단"></a>

## Review and release gates

- Have an independent reviewer watch or read the actual render from start to finish. Cite the page or timestamp for attention problems and breaks in flow. Reject obscured changes, residual decoration, or unexplained changes in people, values, or status.
- For articles, check the opening, main change, and ending at 320px, 390px, and desktop widths in light and dark modes. Review intermediate calculations and boundary cases, including the reasoning behind each outcome. For video, check the beginning, middle, end, and immediately before, during, and after every transition. Temporary captures are allowed for this review.
- The [checker](check.mjs) verifies contrast of at least 4.5 for representative color pairs and looks for direct colors, gradients, shadows, and nearby duplicate rectangles. The independent reviewer judges composition, photo realism, and actual color combinations.
- Set up a new workspace with `node _design/check.mjs --install`. Merge the command into an existing hook. The check requires local scripts/check-posts.mjs, scripts/check-diagrams.mjs, Jekyll, and Chrome.
- For articles, run `node _design/check.mjs --check <글>`, then build and visually review the result. After a pass, record it with `node _design/check.mjs --review <글> "검수자와 실제 확인한 화면"` and run `node _design/check.mjs --verify <글>`. Review records live in local Git. For new articles and articles using the design, the commit hook checks review records against files, article format, the build, and diagrams. Review after release when only adding an upload link.
- Staging an addition, edit, deletion, or rename of `assets/css/product.css` or `_includes/product-*` makes [checker](check.mjs) mode `--staged` check every `product_ui: true` article in the Git index. Render them again and obtain independent review even for articles with unchanged prose. Refresh each `--review` record and confirm with `--verify`.
- For Shorts, copy the independently reviewed final MP4 into `_motion/<슬러그>/`. Record review for the copy per the [upload procedure](../docs/rules/12-youtube-video.md#workflow) only when both SHA-256 values match. New uploads verify a hash that covers the path, file, and token source. Continue to check scheduled videos once public.
- Fix failures and review again. After the first full Shorts review, follow the [revision review scope](../docs/rules/16-shorts-style.md#shorts-re-review-scope). Visual approval requires inspection. Check [commit and push](../docs/rules/10-git-workflow.md) and [upload](../docs/rules/12-youtube-video.md#workflow) authorization separately.

GitHub Pages runs static checks on new articles and articles using the design. Independent review records and browser checks are verified locally.

- [Three homepage color and layout drafts](hero.html) for local comparison.
- [Redis 1 expiration draft](redis-ttl.html), [PNG preview](redis-ttl.png), and [series illustration review](redis-review.md).
- [Kafka 8 clay illustration review and generation prompts](kafka-review.md).
- [Docker 5 and Kubernetes 9 clay illustration review and generation prompts](containers-review.md).
- [Three homepage editorial drafts](editorial.html) for comparing i-D, The New Yorker, and Pickle.
- Homepage previews [A](editorial-a.png), [B](editorial-b.png), [C](editorial-c.png).
- [C page-turn preview](editorial-turn.png).
