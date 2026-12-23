## 12. YouTube upload and publication verification

Upload after the user approves the final video for publication under the [production and review workflow](12-youtube-video.md#workflow). Prepare the [upload folder](12-youtube-video.md#folders-and-files) and follow the [secret file rules](#protecting-secret-files). For series compilations, follow [long-form production and publication](21-longform.md).

<a name="유튜브-api-전용"></a>

### YouTube API only

- Use only official YouTube APIs for reads, analytics, verification, uploads, scheduling changes, comments, playlists, channel management, and deletion. This rule takes precedence over UI instructions in skills and past records.
- If an [existing script](../../scripts/index.md#publishing) lacks a feature, call the official API directly. Report unsupported operations, insufficient permissions, or exhausted quota and identify unfinished work. Studio or browser automation, page scraping, and unofficial APIs are prohibited. The user handles OAuth login and consent when needed.
- Verify the target channel and ID before writing. Change only requested items. Query the API afterward and reconcile local records. Indicate when a write response is the sole source of verification. Follow the existing approval rules for publication and deletion.

<a name="업로드"></a>

### Upload

- For a new Short, record the publication approval SHA-256 saved during [final review](12-youtube-video.md#workflow) and the exact upload request using `node scripts/shorts-plan.mjs <슬러그> release <해시> "승인 원문"`. Use the approval already given for publication. Script approval does not qualify. This command only records approval.
- For AI news, recheck launch status, price, and availability against [official sources](07-fact-checking.md) immediately before upload. Append `"YYYY-MM-DD | https://공식자료 | 확인 결과"` to the command above, using today's date in Korea. If the facts change, edit, re-review, and get approval for the revised version. If only the date changes, record the updated evidence and existing approval.
- Upload a new Short with the command below. Rerun design and video checks before upload. Verify the current handoff record, MP4, narration SRT, thumbnail, and `youtube.md` against the approved versions. Checking an existing ID and linking an article require no repeat approval.

```
node scripts/youtube-upload.mjs _motion/<슬러그> public
```

- **Schedule every new video, including [AI news](02-series-files.md#exceptions-to-episode-count-and-order), for 20:00 Korea time.** Omitting the mode uses the default `public` behavior. The [scheduler](../../scripts/publish-slot.mjs) reserves 10 minutes for processing. Before 19:50, it schedules for the same day. From 19:50 onward, it schedules for the next day. Schedule all videos assigned to the same day for 20:00.
- Preserve user-specified times and visibility, along with existing schedules. Use `now` (immediate release), `private`, or `unlisted` only on request. Apply the scheduled video's thumbnail after processing and keep the video private until the scheduled time. Omit the article path for `private`, `unlisted`, and standalone Shorts.
- For multiple uploads, follow the [series release order](02-series-files.md#production-and-publication-order) and verify the actual scheduled times.
- To set a specific release time for a new video, omit the article path and replace `public` with a future ISO timestamp. `node scripts/youtube-upload.mjs _motion/<슬러그> YYYY-MM-DDTHH:mm:ss+09:00`.
- To change an existing schedule, verify the ID's channel, private visibility, and current schedule with [videos.list](https://developers.google.com/youtube/data/reference/rest/v3/videos/list). Modify only `part=status` with [videos.update](https://developers.google.com/youtube/data/reference/rest/v3/videos/update). Preserve [existing settings](https://developers.google.com/youtube/data/reference/rest/v3/videos#status.publishAt) and the synthetic content disclosure in the upload record. Send both `privacyStatus: private` and a future `publishAt` to schedule. Query the API again and record the verified time in `youtube-upload.json`. For immediate publication, verify public visibility before removing `publishAt` from the record.
- The first run and permission changes require browser login. Run the command in the background so the user can sign in as the channel owner. Later runs use the saved token.
- With an article path and `public`, the script links the article and adds the video to its series playlist. It uses the `title` in `_data/series.yml` for the article's `series`. It creates a public playlist if the name is missing and skips already added videos. This requires the `youtube` permission.

#### Verification and recovery

- A successful upload writes the ID to `youtube-upload.json`. Continue with that ID if processing or thumbnail registration is delayed. After a scheduled release, verify with `public`.
- Use `videos.list` to verify the channel, video ID, completed processing, visibility, scheduled time, and positive duration. Verify custom thumbnail registration using the [thumbnails.set](https://developers.google.com/youtube/data/reference/rest/v3/thumbnails/set) response and `contentDetails.hasCustomThumbnail`. Report only these API checks, without claiming playback, channel card visibility, or link preview checks.
- On **`409 Requested entity already exists`**, compare the channel's uploads playlist with the existing ID via the API. Preserve entries that are still processing and avoid duplicate uploads. Get user confirmation before uploading again.
- Use `node scripts/youtube-upload.mjs _motion/<슬러그> delete` **only when the user requests deletion**. It permanently deletes the video identified by that folder's `youtube-upload.json` via the API. Remove the article's `youtube:` line separately if present.
- Check upload limits against the API project's quota and remaining units.

### Protecting secret files
- **Claude must never read** the OAuth client JSON under `_motion/` (its name starts with `client_` followed by `secret`) or login tokens. The `.claude/hooks/block-secrets.mjs` hook blocks tool calls containing these names. Scripts read the files directly.
- Keep exact secret filenames out of scripts, commands, and docs. Preserve the existing logic that assembles names from fragments.
- Do not create commands that read or print secret files. If a command fails, report the error to the user without inspecting file contents.

### Linking a video to an article
- The article filename uses the Short folder's slug. After [verifying publication and thumbnail registration](#verification-and-recovery), match the ID in `youtube-upload.json` to the Short. If the record is missing, find the existing upload before taking any action that could duplicate it.
- Run `node scripts/youtube-upload.mjs _motion/<슬러그> public _posts/<시리즈>/YYYY-MM-DD-<슬러그>.md` to link the existing video. Omit `youtube:` before linking. Verify the resulting front matter entry `youtube: <영상 ID>` and the playlist.
- The [post layout](../../_layouts/post.html) displays the Short after the header. In Night Library it appears below the lead, series, and date. In the legacy layout it appears above the one-line summary. Keep a single embed.
- The top video container (`.post-video`) has a 16:9 aspect ratio, which leaves space on either side of portrait videos. Discuss changes to the container shape with the user first.
