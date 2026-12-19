import {Easing} from 'remotion';

export type Cue = {
  from: number; to: number; lines: readonly string[]; shownInScene?: boolean; outline?: boolean;
};
export type Focus = 'equal' | 'left' | 'right';
type View = {x: number; y: number; zoom: number};
export type Move = {from: number; duration?: number; start?: Partial<View>; end: Partial<View>};

export function formatOf({width, height}: {width: number; height: number}) {
  if (width === 1080 && height === 1920) return 'short';
  if (width === 1920 && height === 1080) return 'long';
  throw new Error('지원 해상도는 1080×1920과 1920×1080입니다.');
}
type Format = ReturnType<typeof formatOf>;
const stage = {
  short: {x: 500, y: 760, width: 760, height: 620, gap: 28},
  long: {x: 960, y: 410, width: 1400, height: 620, gap: 40},
};

export function captionAt(format: Format, frame: number, cues: readonly Cue[]) {
  const cue = cues.find(c => frame >= c.from && frame < c.to);
  if (!cue || cue.shownInScene) return null;
  const {lines} = cue;
  if (!lines.length || lines.length > 2 || lines.some(s => !s.trim() || /[\r\n]/.test(s))) {
    throw new Error('자막은 한 줄 또는 두 줄을 배열로 전달하세요.');
  }
  const short = format === 'short';
  const lineHeight = short ? 90 : 74;
  const strokeWidth = (cue.outline ?? short) ? 4 : 0;
  // 흰 캔버스 위 쇼츠는 흰 글자의 바깥쪽 2px만 보인다. 양 끝의 획까지 폭에 포함한다.
  return {lines, height: lines.length * lineHeight, top: short ? 1260 : 840 - lineHeight / 2,
    x: stage[format].x, maxWidth: (short ? 880 : 1728) - strokeWidth,
    fontSize: short ? 72 : 62, lineHeight, strokeWidth};
}

const arrange = Easing.bezier(0.45, 0, 0.25, 1);
const travel = Easing.bezier(0.33, 0, 0.12, 1);
const clamp = (value: number) => Math.max(0, Math.min(1, value));

const kinetic = Easing.bezier(.62, 0, .17, 1);
export function editorialAt(frame: number, enter = 5, decide = 43) {
  if (!Number.isInteger(enter) || !Number.isInteger(decide) || enter < 0 || decide < enter + 20)
    throw new Error('두 번째 값의 진입과 판정 사이에 최소 20프레임이 필요합니다.');
  const t = frame - decide;
  const move = (start: number, duration: number) => kinetic(clamp((t - start) / duration));
  return {
    second: kinetic(clamp((frame - enter) / 10)),
    fold: move(-10, 12), label: 1 - move(-11, 6),
    after: t >= 0, impact: move(-2, 5) - move(3, 9),
    titleY: t < 0 ? -14 * move(-5, 5) : 10 * (1 - move(0, 7)),
    reveal: move(3, 11),
  };
}

export function cardAt(frame: number, from: number) {
  const p = clamp((frame - from) / 10);
  return {
    previous: {opacity: 1 - p, transform: 'translateY(' + (-10 * p) + 'px)'},
    next: {opacity: p, transform: 'translateY(' + (14 * (1 - p)) + 'px)'},
    showNextLabel: frame >= from,
  };
}

export function pairAt(format: Format, focus: Focus, age = 18) {
  const {x, y, width, height, gap} = stage[format];
  const delta = focus === 'left' ? 0.1 : focus === 'right' ? -0.1 : 0;
  const left = (width - gap) * (0.5 + delta * arrange(clamp(age / 18)));
  const start = x - width / 2;
  return [
    {left: start, top: y - height / 2, width: left, height},
    {left: start + left + gap, top: y - height / 2, width: width - gap - left, height},
  ];
}

// 전체 경로에 한 번만 이징을 적용한다. x, y는 화면 중앙에 놓을 장면 좌표다.
export function cameraAt(format: Format, frame: number, move?: Move) {
  const {x, y} = stage[format];
  const a = {x, y, zoom: 1, ...move?.start};
  const b = {...a, ...move?.end};
  const duration = move?.duration ?? 30;
  if (duration <= 0 || a.zoom <= 0 || b.zoom <= 0) throw new Error('이동 시간과 배율은 양수여야 합니다.');
  const p = move ? travel(clamp((frame - move.from) / duration)) : 0;
  const mix = (start: number, end: number) => start + (end - start) * p;
  const scale = mix(a.zoom, b.zoom);
  return {tx: x - mix(a.x, b.x) * scale, ty: y - mix(a.y, b.y) * scale, scale};
}
