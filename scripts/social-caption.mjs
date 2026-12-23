function socialDescription(description) {
  const reference = /^[ \t]*(?:[-*·•][ \t]+)?(?:\*\*)?참고(?:한)?[ \t]*영상(?=[\s:：·*]|$)[^\r\n]*(?:\r?\n[ \t]*(?:[-*][ \t]+)?(?:<?https?:\/\/|\[[^\]\r\n]+\]\(https?:\/\/)[^\r\n]*)*/gm;
  const credit = /^[ \t]*(?:(?:음악|음원|영상|이미지) 제작에 (?![^\r\n]*(?:클로바더빙|CLOVA Dubbing))[^\r\n]+[를을] 사용했습니다\.?|(?:Suno|수노)(?:로|에서) (?:만들었습니다|제작했습니다)\.?)[ \t]*$/gim;
  return description.replace(reference, '').replace(credit, '').replace(/(?:\r?\n[ \t]*){3,}/g, '\n\n').trim();
}

export function instagramCaption(title, description, hashtags) {
  let body = socialDescription(description).replace(/(^|\s)#Shorts(?=\s|$)/gi, '$1')
    .replace(/(?:\r?\n[ \t]*){3,}/g, '\n\n').trim();
  if (hashtags) {
    body = body.replace(/\r?\n(?:[ \t]*#[\p{L}\p{N}_]+)+$/u, '').trim() + '\n\n' + hashtags;
  }
  if (!body.trim() || title.length + 2 + body.length > 2200 || (body.match(/(^|\s)#[\p{L}\p{N}_]+/gu) ?? []).length > 5) {
    throw new Error('youtube.md의 제목 1번과 설명을 확인하세요. 캡션은 2200자, 해시태그는 5개까지입니다.');
  }
  return [title, body.trim()].join('\n\n');
}

export function threadTexts(title, description) {
  const body = socialDescription(description).replace(/(?:^|\r?\n)[ \t]*(?:#[\p{L}\p{N}_]+[ \t]*)+$/u, '').trim();
  let text = [title, body].join('\n\n').trim().replaceAll('\r\n', '\n');
  const parts = [];
  while (text.length > 500) {
    const head = text.slice(0, 501);
    // 가사 해설 등 이모지로 시작하는 소제목부터 새 답글로 보낸다.
    let cut = head.search(/\n\n\p{Extended_Pictographic}[^\n]*\n\n/u);
    if (cut < 1) cut = head.lastIndexOf('\n\n');
    if (cut < 1) cut = head.lastIndexOf('\n');
    if (cut < 1) cut = head.match(/^.*[.!?。](?=\s)/)?.[0].length;
    if (!cut) throw new Error('Threads에서 한 문장이 500자를 넘습니다. 원문을 확인하세요.');
    parts.push(text.slice(0, cut).trimEnd());
    text = text.slice(cut).trimStart();
  }
  return [...parts, text];
}
