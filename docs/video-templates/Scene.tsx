import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig} from 'remotion';
import {ui} from '../../product-tokens';
import {loadFonts} from '../fonts';
import {cameraAt, captionAt, cardAt, formatOf, pairAt, type Cue, type Focus, type Move} from './layout';

loadFonts();
const theme = ui.light;

export function Subtitles({cues, ink = false}: {cues: readonly Cue[]; ink?: boolean}) {
  const format = formatOf(useVideoConfig());
  const box = captionAt(format, useCurrentFrame(), cues);
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node || !box) return;
    const check = () => {
      if (parseFloat(getComputedStyle(node).width) > box.maxWidth) {
        throw new Error('자막이 안전 폭을 넘습니다. 어절이나 발화 단위로 나누세요. ' + box.lines.join(' '));
      }
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(node);
    return () => observer.disconnect();
  }, [box?.lines, box?.maxWidth]);
  if (!box) return null;
  const white = format === 'short' && !ink;
  return <div ref={ref} style={{
    position: 'absolute', left: box.x, top: box.top, transform: 'translateX(-50%)',
    width: 'max-content', whiteSpace: 'pre', textAlign: 'center',
    fontFamily: theme.font, fontSize: box.fontSize, lineHeight: box.lineHeight + 'px', fontWeight: 700,
    color: white ? theme.canvas : theme.text, paintOrder: 'stroke fill',
    WebkitTextStroke: box.strokeWidth + 'px ' + (white ? theme.text : theme.canvas),
  }}>{box.lines.join('\n')}</div>;
}

export function PhotoPair({left, right, focus = 'equal', focusAt}: {
  left: string; right: string; focus?: Focus; focusAt?: number;
}) {
  const frame = useCurrentFrame();
  const boxes = pairAt(formatOf(useVideoConfig()), focus, focusAt === undefined ? undefined : frame - focusAt);
  return <>{[left, right].map((src, i) => <Img key={i} src={src} style={{
    position: 'absolute', ...boxes[i], objectFit: 'cover', borderRadius: theme.radius,
  }}/>)}</>;
}

export function CardChange({from, previous, next, labels}: {
  from: number; previous: React.ReactNode; next: React.ReactNode;
  labels?: readonly [React.ReactNode, React.ReactNode];
}) {
  const state = cardAt(useCurrentFrame(), from);
  return <>
    {state.previous.opacity > 0 && <AbsoluteFill style={state.previous}>{previous}</AbsoluteFill>}
    {state.next.opacity > 0 && <AbsoluteFill style={state.next}>{next}</AbsoluteFill>}
    {labels?.[state.showNextLabel ? 1 : 0]}
  </>;
}

export function Chapters({items, end}: {
  items: readonly {from: number; label: string}[]; end: number;
}) {
  const frame = useCurrentFrame();
  if (formatOf(useVideoConfig()) !== 'long' || frame >= end) return null;
  const x = (f: number) => 96 + 1728 * f / (end - 1);
  const tip = x(frame);
  return <svg width={1920} height={1080} style={{position: 'absolute', fontFamily: theme.font}}>
    {items.map(({from, label}, i) => {
      const to = items[i + 1]?.from ?? end;
      const left = x(from) + (i ? 4 : 0);
      const right = to === end ? 1824 : x(to) - 4;
      const active = frame >= from && frame < to;
      return <g key={from}>
        <rect x={left} y={958} width={right - left} height={8} rx={4} fill={theme.line}/>
        <rect x={left} y={958} width={Math.max(0, Math.min(tip, right) - left)} height={8} rx={4} fill={theme.selected}/>
        <text x={(left + right) / 2} y={1010} textAnchor="middle" dominantBaseline="central"
          fontSize={32} fontWeight={active ? 700 : 400} fill={active ? theme.selected : theme.boundary}>{label}</text>
      </g>;
    })}
    <circle cx={tip} cy={962} r={10} fill={theme.selected}/>
  </svg>;
}

export function Scene({move, children, cues, overlay, inkCaptions}: {
  move?: Move; children: React.ReactNode; cues?: readonly Cue[]; overlay?: React.ReactNode; inkCaptions?: boolean;
}) {
  const {tx, ty, scale} = cameraAt(formatOf(useVideoConfig()), useCurrentFrame(), move);
  return <AbsoluteFill style={{backgroundColor: theme.canvas, fontFamily: theme.font, overflow: 'hidden'}}>
    <AbsoluteFill style={{transformOrigin: '0 0', transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')'}}>
      {children}
    </AbsoluteFill>
    {overlay}
    {cues && <Subtitles cues={cues} ink={inkCaptions}/>}
  </AbsoluteFill>;
}
