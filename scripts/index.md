# Checks, generation, and upload scripts

See the opening comment in each script for usage.

## Folders

- [shorts-style/](shorts-style/index.md) for Shorts rendering.

## Checks

- [check-posts.mjs](check-posts.mjs) checks article and video rules. Run `--song _songs/<곡>/02-song.md` to check [Suno Styles length](../docs/rules/language-song/02-song.md) by candidate.
- `node scripts/check-posts.mjs --motion <mp4> <seconds> [seconds ...]` samples half-second motion intervals in a decoded vertical video at 60 or 90 fps for [native motion review](../docs/rules/20-shorts-motion.md#motion-review). Use `--motion --self-test` to test normal movement and held frames. Use `--join <mp4> <frame> [frame ...]` with the first frame of each matched shot to locate abrupt changes including at the screen edges.
- [shorts-plan.mjs](shorts-plan.mjs) and its [regression tests](shorts-plan.test.mjs) implement the [Shorts planning workflow](../docs/rules/02-series-files.md#run-shorts-planning). Use `release` to record [approval to publish the final video](../docs/rules/12-youtube-upload.md#upload).
- [language-song.mjs](language-song.mjs) and its [regression tests](language-song.test.mjs) support [six-stage song production and handoff](../docs/rules/22-language-song.md#execution-and-handoff). Start with `node scripts/language-song.mjs flow <곡> "요청 원문"`. For existing songs, use `status <곡>`.
- [check-diagrams.mjs](check-diagrams.mjs) checks line and label placement in article illustrations.
- [check-thumbnail.mjs](check-thumbnail.mjs) checks thumbnail file size.
- [check-thumbnail-center.py](check-thumbnail-center.py) checks that thumbnail titles are centered.
- [social-caption.mjs](social-caption.mjs) converts Instagram captions and Threads copy for article checks and publishing tools.

## Generation

- [gemini-image.mjs](gemini-image.mjs) generates images through the paid Gemini API.
- [series-logo.mjs](series-logo.mjs) exports series logos to PNG.

## Publishing

- The private [dev-log-ops](https://github.com/sj-park-kr/dev-log-ops) repo owns Instagram and Threads publishing tools. See [social publishing](../docs/rules/12-social-upload.md#publishing) for usage.
- [youtube-upload.mjs](youtube-upload.mjs) uploads, schedules, and links articles under the [YouTube API-only policy](../docs/rules/12-youtube-upload.md#youtube-api-only). For new Shorts, follow the [approved-file and scheduling checks](../docs/rules/12-youtube-upload.md#upload). `status` checks processing, publish time, and custom thumbnail registration for the saved ID. `thumbnail` replaces only `thumbnail.png` for the same ID. `--self-test` checks publication-state detection without authentication. Put `<!-- youtube: synthetic-music -->` on the first line of `youtube.md` to apply the music category and synthetic-content disclosure on new uploads.
- [youtube-analytics.mjs](youtube-analytics.mjs) shows channel and video performance and daily traffic. Run `node scripts/youtube-analytics.mjs YYYY-MM-DD YYYY-MM-DD` with US Pacific dates.
- [publish-slot.mjs](publish-slot.mjs) calculates Shorts publish times.
- [gscRequestIndex.js](gscRequestIndex.js) requests Google Search Console indexing.
