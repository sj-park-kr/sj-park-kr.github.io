## 12. YouTube upload and publication verification

Upload after the user approves the final video for publication under the [production and review workflow](12-youtube-video.md#workflow). Prepare the [upload folder](12-youtube-video.md#folders-and-files) and follow the [secret file rules](#protecting-secret-files). For series compilations, follow [long-form production and publication](21-longform.md).

<a name="업로드"></a>

### Upload

- For a new Short, record the publication approval SHA-256 saved during [final review](12-youtube-video.md#workflow) and the exact upload request using `node scripts/shorts-plan.mjs <슬러그> release <해시> "승인 원문"`. Use the approval already given for publication. Script approval does not qualify. This command only records approval.
- For AI news, recheck launch status, price, and availability against [official sources](07-fact-checking.md) immediately before upload. Append `"YYYY-MM-DD | https://공식자료 | 확인 결과"` to the command above, using today's date in Korea. If the facts change, edit, re-review, and get approval for the revised version. If only the date changes, record the updated evidence and existing approval.
- Upload a new Short with the command below. Rerun design and video checks before upload. Verify the current handoff record, MP4, narration SRT, thumbnail, and `youtube.md` against the approved versions. Checking an existing ID and linking an article require no repeat approval.

```
node scripts/youtube-upload.mjs _motion/<슬러그> public
```

- **[AI news](02-series-files.md#exceptions-to-episode-count-and-order) publishes immediately on new `public` uploads**, including when the mode is omitted. Keep user-specified times and visibility and existing schedules. Use `now` when asked to publish another video immediately.
- Schedule all other videos with the default `public` mode. Apply the thumbnail once processing finishes and keep the video private until its scheduled time. Use `private` or `unlisted` only on request and omit the article path. Omit the article path for standalone Shorts in every mode.
- The default schedule is the first free slot at **16:00, 18:00, or 19:00 Korea time** more than 10 minutes away. Start looking the next day if no slot remains today. `scripts/publish-slot.mjs` uses `publishAt` from `_motion/*/youtube-upload.json` and excludes schedules set or moved directly in Studio.
- For multiple scheduled videos, follow the [series release order](02-series-files.md#production-and-publication-order) and verify the actual scheduled times.
- If the user specifies a time, omit the article path and replace `public` with a future ISO timestamp. Run `node scripts/youtube-upload.mjs _motion/<슬러그> YYYY-MM-DDTHH:mm:ss+09:00`. For a change to an existing schedule, edit only the specified ID in Studio. When switching to immediate release, confirm publication with `status`, remove `publishAt` from that record, then check playback and the thumbnail with `public`.
- The first run and permission changes require browser login. Run the command in the background so the user can sign in as the channel owner. Later runs use the saved token.
- With an article path and `public`, the script links the article and adds the video to its series playlist. It uses the `title` in `_data/series.yml` for the article's `series`. It creates a public playlist if the name is missing and skips already added videos. This requires the `youtube` permission.

#### Verification and recovery

- A successful upload writes the ID to `youtube-upload.json`. Continue with that ID if processing or thumbnail registration is delayed. After a scheduled release, verify with `public`.
- Without signing in, read the Shorts page and verify playback status `OK` and duration greater than zero for the ID. For public videos, match the channel's Shorts card and the Shorts page's `og:image` to the custom thumbnail URL. For unlisted videos, check only the link preview. Skip oEmbed (`/oembed`) for playback verification because it can return 200 during processing. If the API omits the portrait image URL, check the `sardefault.jpg` path.
- If a new upload shows `UNPLAYABLE` and zero duration, wait and retry. If it still fails to become public, ask the user to verify its visibility. A private lock on an unverified API project requires API review or manual upload.
- If the thumbnail still shows a video frame, set `thumbnail.png` on the Studio details screen identified by the script and verify again. [Thumbnail API](https://developers.google.com/youtube/data/reference/rest/v3/thumbnails/set)
- On **`409 Requested entity already exists`**, the video may already be uploaded. Ask the user to check the Studio Content tab. Leave zero-duration entries that are still processing in place and avoid duplicate uploads. Get user confirmation before uploading again.
- Use `node scripts/youtube-upload.mjs _motion/<슬러그> delete` **only when the user requests deletion**. It permanently deletes the video identified by that folder's `youtube-upload.json` via the API. Remove the article's `youtube:` line separately if present.
- Check upload limits against the API project's quota and remaining units.

### Protecting secret files
- **Claude must never read** the OAuth client JSON under `_motion/` (its name starts with `client_` followed by `secret`) or login tokens. The `.claude/hooks/block-secrets.mjs` hook blocks tool calls containing these names. Scripts read the files directly.
- Keep exact secret filenames out of scripts, commands, and docs. Preserve the existing logic that assembles names from fragments.
- Do not create commands that read or print secret files. If a command fails, report the error to the user without inspecting file contents.

### Linking a video to an article
- The article filename uses the Short folder's slug. After checking public playback and the thumbnail, match the ID in `youtube-upload.json` to the Short. If the record is missing, find the existing upload before taking any action that could duplicate it.
- Run `node scripts/youtube-upload.mjs _motion/<슬러그> public _posts/<시리즈>/YYYY-MM-DD-<슬러그>.md` to link the existing video. Omit `youtube:` before linking. Verify the resulting front matter entry `youtube: <영상 ID>` and the playlist.
- The [post layout](../../_layouts/post.html) displays the Short after the header. In Night Library it appears below the lead, series, and date. In the legacy layout it appears above the one-line summary. Keep a single embed.
- The top video container (`.post-video`) has a 16:9 aspect ratio, which leaves space on either side of portrait videos. Discuss changes to the container shape with the user first.
