# Uploading to Instagram and Threads

<a name="인스타그램-캡션"></a>
<a name="인스타그램-캡션과-threads-본문"></a>

## Instagram captions and Threads posts

- Reuse the video's YouTube title and description verbatim. Keep the song introduction and line-by-line lyric commentary in order.
- Remove the entire ‘참고 영상’ section, including titles, channel names, and links. Also remove production tool credits such as Suno. Keep required attribution such as TTS credits and the platform's AI content label.
- If the post exceeds the Threads character limit, split it at paragraph or sentence boundaries and continue in replies. Before publishing, compare the full post and replies with the YouTube original.

## Threads videos

- Threads on the web selects the preview frame automatically.

## Publishing

- Before the next upload, check the [publication log and next candidates](../channel-links.md#소셜-게시-기록). After publishing, update the links for both platforms and the next candidate.
- Open the `@dev.byte.kr` Instagram and Threads profiles in Orca.
- Clone the [private dev-log-ops repository](https://github.com/sj-park-kr/dev-log-ops) alongside `dev-log`. Run the publishing commands from `dev-log`.
- Run `node ../dev-log-ops/scripts/instagram-upload.mjs _motion/<슬러그> --threads --publish` to publish on both platforms. Omit `--publish` to prepare the posts without publishing.
- Run `node ../dev-log-ops/scripts/threads-upload.mjs _motion/<슬러그> --publish` for Threads only. Specify a topic with an option such as `--topic=클로드`. Use `--ai-label` for videos that contain synthetic audio or similar content.
