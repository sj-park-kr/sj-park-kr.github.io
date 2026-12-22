import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';

export function readVideoPackage(dir) {
  const videos = readdirSync(dir).filter((file) => /\.mp4$/i.test(file));
  if (videos.length !== 1) throw new Error('영상 폴더에는 MP4 파일 한 개가 필요합니다.');
  const copy = readFileSync(resolve(dir, 'youtube.md'), 'utf8');
  const title = copy.match(/^1\. \*\*(.+?)\*\*/m)?.[1];
  const description = copy.match(/^\x60{3}\r?\n([\s\S]*?)^\x60{3}/m)?.[1].trim();
  if (!title || !description) throw new Error('youtube.md의 제목 1번과 설명을 확인하세요.');
  return { video: resolve(dir, videos[0]), title, description };
}

export function socialDescription(description) {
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

export function orca(args) {
  const { stdout, stderr, error } = spawnSync(process.env.ORCA_CLI_COMMAND || 'orca', [...args, '--json'], {
    encoding: 'utf8', timeout: 45000, maxBuffer: 4 * 1024 * 1024,
  });
  if (error) throw error;
  const reply = JSON.parse(stdout || '{}');
  if (!reply.ok) throw new Error(reply.error?.message ?? (stderr.trim() || args[0]));
  return reply.result;
}

export const normalize = (text) => text.replace(/\s+/g, ' ').trim();

export const ref = (tree, label) => tree.split('\n')
  .filter((line) => line.includes(label)).at(-1)?.match(/\bref=(e\d+)\b/)?.[1];

export async function waitFor(read, label, timeout = 20000) {
  const deadline = Date.now() + timeout;
  do {
    const result = read();
    if (result) return result;
    await setTimeout(500);
  } while (Date.now() < deadline);
  throw new Error('확인 시간이 초과됐습니다: ' + label);
}
