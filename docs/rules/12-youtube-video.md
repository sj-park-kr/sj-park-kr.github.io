## 12. Video production and YouTube upload

Follow [long-form production and publication](21-longform.md) for series compilations. The rules below for portrait dimensions, duration, `#Shorts`, Shorts listing, and individual article linking apply only to Shorts.

**Follow the [series workflow](02-series-files.md#production-and-publication-order). Get script approval before production and final publication approval before upload.**

<a name="대본-사전-검토"></a>

### Script review before production

- Present the full script and scene plan in the initial proposal for a Short or long-form video. For each scene, include the real interface or photo reference and the actions or calculations to implement. For Shorts, follow the [required standards](16-shorts-style.md#shorts-requirements) and identify where and how the opening question is answered.
- **Keep revisions brief and show only changed lines and scenes.** Repeat the full proposal only on request. For visual-only edits, preserve the approved script and voice track. Get approval on the initial or revised proposal before starting production. Follow the dedicated [visual corrections workflow](language-song/04-video.md#visual-corrections) for approved full-song music videos.
- Before approval, limit work to research and proposals. Wait before changing scripts or source videos, generating TTS or images, implementing scenes, or rendering. If approved dialogue needs revision, present the changes and get approval again. Script approval and publication approval are separate.

<a name="순서"></a>

### Workflow

1. **Planning.** For a series, confirm this episode's question and answer against the overall plan and [supporting sources](07-fact-checking.md). For a standalone Short, start with a plan for the topic.
2. **Production.** Check the [script and on-screen actions](16-shorts-planning.md#script-and-flow) against the sources. For Shorts, complete [independent script review](16-shorts-planning.md#independent-script-review) first. After [user approval](#script-review-before-production), follow the [Shorts workflow](16-shorts-style.md#production-order) or [long-form workflow](21-longform.md#production-and-sound) through pre-publication review.
3. **Final video and copy.** Copy the final MP4 that passed [independent review](16-shorts-style.md#independent-review) to the upload folder. Unless requested otherwise, use the latest version with BGM and the [shared outro](16-shorts-style.md#shared-channel-outro). Use [`yt-package` and `yt-seo`](16-shorts-style.md#using-yt--skills) to prepare the title, thumbnail copy, and `youtube.md`.
4. **Thumbnail.** Make `thumbnail.png` under the [composition, generation, and review rules](17-thumbnail.md).
5. **Review record and checks.** Once the [shared-design copy hashes match](../../_design/index.md#review-and-release-gates), run these steps in order from the repo root.
   - The checker includes the path string in the hash. For `<MP4>`, use the same relative path as `join(dir, videos[0])` in the upload script. Use `_motion\<슬러그>\<슬러그>.mp4` on Windows or `_motion/<슬러그>/<슬러그>.mp4` on macOS and Linux.
   - Record the copy with `node _design/check.mjs --review-video <MP4> <쇼츠프로젝트> "검수자와 실제 확인한 장면"`. Verify the same path with `node _design/check.mjs --video <MP4>`.
   - Check video specs, copy, and thumbnail with `node scripts/check-posts.mjs --video _motion/<슬러그>`. Append `--standalone` for series Shorts whose article is pending and standalone Shorts with no article. If a fix required rerendering, [re-review](16-shorts-style.md#production-order) before updating the copy and record.
   - For Shorts, check the [final audio levels](19-shorts-sound.md#rendering-and-loudness) and narration [SRT](18-shorts-screen.md#srt-and-in-video-subtitles) for script alignment, duration, reading speed, gaps, and space before the outro. Skip narration checks for highlights using the original song. Save the printed publication approval SHA-256 with the reviewed version after the checks pass.
6. **Pre-publication review.** Start with one link to the latest reviewed full video. Use a filename that distinguishes it from previous drafts and give timestamps for revised scenes. Include the thumbnail, title, description, hook and title candidates, and scores. **Wait for approval before uploading.**
7. **Upload.** Match the MP4 hash in the upload folder to the approved final. Verify the latest edits, BGM, outro, `thumbnail.png`, and first title and description in `youtube.md` against the approved material, then [upload](12-youtube-upload.md#upload). Report a release time only for scheduled videos.
8. **[Publication verification](12-youtube-upload.md#verification-and-recovery).** For scheduled videos only, rerun with `public` after the scheduled time. Omit the path for articles that have not been written. Immediate publication is handled in the same run. Verify that the video plays publicly and appears in the channel's Shorts list, then apply the thumbnail.
9. **Thumbnail verification.** Check the custom thumbnail on both the channel's Shorts card and the link preview before linking the article.
10. **Report.** Give the user `https://www.youtube.com/shorts/<ID>`. [Link the article](12-youtube-upload.md#linking-a-video-to-an-article) once the article passes review.

<a name="폴더와-파일"></a>

### Folders and files
Keep upload files in the Git-ignored `_motion/<슬러그>/` folder. Store the Remotion project, voice tracks, effects, and `SPEC.md` in the [production source folder](16-shorts-style.md#folders).

| File | Contents |
|---|---|
| `<슬러그>.mp4` | The only upload MP4 in the folder |
| `<슬러그>.srt` | Full narration subtitles. For existing videos, also check production subtitles linked from the folder index or `subs/<슬러그>.srt` in the production source |
| `youtube.md` | Upload copy in the format below |
| `thumbnail.png` | 9:16 thumbnail for the Shorts preview |
| `thumbnail-prompt.txt` | Thumbnail prompt |

The upload script reads `youtube.md` in this format.

- List title candidates in the form `1. **제목**`. **The first title is uploaded.** Keep titles within 100 characters.
- Put the description in **one** ` ``` ` code block. The script uploads this block as the description.
- Include the exact article URL (`https://sj-park-kr.github.io/YYYY/MM/DD/<파일명 슬러그>/`) only if the article already exists.
- Start Shorts and long-form hashtags with service names and everyday phrases the [audience](index.md#shared-quality-bar) uses. Add technical terms only if the video actually explains them. Append `#Shorts` only for Shorts. Example `#배민 #치킨주문 #주문알림 #메시지큐 #Shorts`.

#### Reusing existing CLOVA Dubbing audio

- When reuploading a video with CLOVA Dubbing audio or reusing its audio, follow [Naver's attribution instructions](https://help.naver.com/service/23823/contents/12465?lang=ko&osType=COMMONOS). Include the service name, the AI voice name as a hashtag, and the service link in the description. Also add attribution to the title, watermark, or opening subtitle as specified. Ask the user if the voice name is unknown and check the applicable terms.

<a name="쇼츠-규격"></a>

### Shorts specifications

- **Portrait 1080×1920 (9:16), 30fps, H.264 (`yuv420p`) + AAC, `-movflags +faststart`**. Check the [color range and pixel format](19-shorts-sound.md#rendering-and-loudness) after rendering in Remotion.
- Target **over 1 minute and at most 3 minutes**, including the shared outro. If the script will run for 1 minute or less, first consider combining two episodes that address the same question.
- Allow 1 minute or less only when the topic is too short to combine naturally. Avoid padding with repetition or long pauses. **Reject any final video of 30 seconds or less.**
- YouTube determines Shorts classification. The script has no dedicated setting.
- Follow the [frame specs and safe area](18-shorts-screen.md#frame-specifications-and-safe-areas) for subtitle and illustration placement, and the [subtitle guide](18-shorts-screen.md#subtitles-netflix-korean-guide) for text and timing.
