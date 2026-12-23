## 15. Night Library design

Follow [shared design](../../_design/index.md#implementation) for new article display settings and review.

### Scope
- Night Library applies automatically to posts dated on or after `night_from` in `_config.yml` (2026-12-07). `product_ui` is a separate setting.
- Earlier posts need `design: night` in front matter for Night Library. Otherwise they use the previous design.
- Only `_includes/is-night.html` decides whether Night Library applies. `_layouts/default.html`, `_layouts/post.html`, and `_includes/head.html` use that result.

### Where the layout is enforced
- **Layout** (`_layouts/post.html`). Omit the series badge or eyebrow above the title, the "한 줄 요약" box, and previous/next arrows. The default order is title, lead paragraph, then series and date. For `product_ui` posts, [product.css](../../assets/css/product.css) moves the series and date above the title and shows the registered logo.
- **CSS** (`assets/css/night.css`). Remove slide cards and borders, subheading numbers (`1.`, `1-1`), and number badges. Use site variables in `style.css` such as `--bg`, `--ink`, and `--accent`.
- **Script** (`node scripts/check-posts.mjs <글 경로>`). The following Night Library source violations are reported as `[야간]` errors. The script already runs in rule 8-0.
  - Numbers before titles (h2 and h3), or `<em>`, `<i>`, or `<mark>` inside them.
  - The `eyebrow` class.
  - Link-ending arrows `→` and `↗`.
  - Paired slogans in the form `Less X. More Y.`.
  - Missing dividers (`path.rule`) in an illustration with two or more adjacent cards.

<a name="글쓴이가-지킬-것"></a>

### Rules for writers
- Follow the [miniature scene rules](05-svg.md#miniature-scenes). Keep card outlines in the source. [Night Library CSS](../../assets/css/night.css) hides `.dg rect.line:not(.dash)` for both the outer frame and inner cards.
- Put a thin divider between adjacent cards, near the edges of the illustration. Use a horizontal `<path class="rule" d="M12,경계y L388,경계y"/>` for stacked cards and a vertical `<path class="rule" d="M200,12 L200,높이-8"/>` for side-by-side cards. N cards need N-1 dividers. Exclude dashed boxes (`line dash`) from the count.
- Leave subheadings unnumbered. Keep `ol.steps` for numbered body steps.
- Avoid separate styles or color declarations through `style=`. `product.css` defines colors by role for new posts.
