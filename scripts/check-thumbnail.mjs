// 썸네일은 Gemini가 만든 PNG를 그대로 쓴다(docs/rules/17-thumbnail.md). 유튜브 한도는 2MB 미만이다.
export function thumbnailError(png) {
  if (png.length >= 2 * 1024 * 1024) return 'thumbnail.png가 2MB 이상이라 유튜브에 올릴 수 없음. 다시 생성하세요';
  return null;
}
