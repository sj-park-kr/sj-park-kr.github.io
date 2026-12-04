// 썸네일은 Codex가 만든 GPT 이미지 원본만 받는다(docs/rules/12-youtube-video.md). 다시 인코딩하면 C2PA 기록이 사라져 걸린다.
// shortcut: C2PA 서명은 검증하지 않고 기록 안의 생성기 이름만 본다. 위조까지 막아야 하면 c2patool로 바꾼다.
export function thumbnailError(png) {
  if (png.length >= 2 * 1024 * 1024) return 'thumbnail.png가 2MB 이상이라 유튜브에 올릴 수 없음. 다시 생성하세요';
  for (let at = 8; at + 8 <= png.length; at += 12 + png.readUInt32BE(at)) {
    if (png.toString('latin1', at + 4, at + 8) === 'caBX' && png.subarray(at + 8, at + 8 + png.readUInt32BE(at)).includes('gpt-image')) return null;
  }
  return 'thumbnail.png가 Codex의 GPT 이미지 원본이 아님. docs/rules/12-youtube-video.md "썸네일 생성"대로 만들고 변환 없이 저장하세요';
}
