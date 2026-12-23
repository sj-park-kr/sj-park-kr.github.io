# 06 · Thumbnail, description, highlight, and publication

## Complete only requested items

Get the request scope, target version, and source paths from the main agent. For an existing video, verify the channel, ID, and items to change. A single thumbnail update needs only thumbnail-related materials.

- **Thumbnail** — Match the protagonist, signature colors, and hook typography across the full video and Short so they read as the same song. Compose the [portrait cover](../17-thumbnail.md) at 9:16 and the full video cover separately at 16:9. A vertical stack of text and character can become a side-by-side composition in landscape. For a still from the video, remove the progress bar, player UI, and existing subtitle strip, then fill the exposed background. Check spelling, repetition counts, cropping, and distortion at phone size.
- **Image storage** — Keep generation originals and applied files in the project. Use project paths to locate them. If the used file is already present, check its hash and skip duplicate copies. Preserve old covers under separate names. List the final cover, its prompt, and preview paths in the output index.
- **Description** — Open with a question from the actual vocals. Quote lines and connect the language feature, character choice, and ending in everyday language. Include short code when it helps. Verify grammar and conventions against sources. Name the series and language. Apply the [production-tool omission and required attribution rules](../12-social-upload.md#instagram-captions-and-threads-posts) to the YouTube description too.
- **Highlight** — Start with the [planning workflow](../02-series-files.md#run-shorts-planning). Choose a continuous passage in the original song covering the event, hook, and response. Loop it to verify the first syllable and next verse are cleanly cut. Rework comparisons, subtitles, and choreography for the [portrait specs](../12-youtube-video.md#shorts-specifications). Keep the approved original song passage. Omit separate narration, BGM, and the channel outro. After [independent review](../16-shorts-style.md#independent-review), prepare the thumbnail and include the full video link in the description.

## Publish and verify

- For a new publication request, follow [publication approval and review](../12-youtube-video.md#workflow) and [upload and scheduling](../12-youtube-upload.md). Compare the reviewed file hash against the upload copy. Put one MP4 per folder, using `_motion/<곡>-long/` for the new full video and a different folder for the Short. Use actual song sections for the [chapters](../21-longform.md#chapters) required by landscape validation.
- Use the [upload script](../../../scripts/index.md#publishing) under the [YouTube API-only rules](../12-youtube-upload.md#youtube-api-only). For synthetic Suno music, verify the music category and synthetic content disclosure. For simultaneous release requests, specify the same timestamp including date and time zone. Verify approval and timing for each song.
- Check existing records and YouTube videos before retrying. For a thumbnail-only change, verify the target ID and use only `thumbnail` mode. Before and after the change, compare channel, title, processing status, and scheduled publication time through each ID's `status`. Distinguish verification of scheduling from actual public playback.
- In `_songs/<곡>/06-release.md`, record only work performed. Include applicable cover, description, selected Shorts passage and final paths, reason for the change, approval scope, video ID, scheduled time, and verification results. If external publication was outside the request, stop after preparing materials.

[Stage list](index.md)
