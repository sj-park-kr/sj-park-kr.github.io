import {useLayoutEffect, useRef, type CSSProperties} from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {ui} from '../../product-tokens';
import {Scene} from './Scene';
import {editorialAt, formatOf, type Cue} from './layout';

type Pair = readonly [string, string];
type Props = {
  context: string; before: Pair; after: Pair; result: Pair;
  accent: 'toss' | 'nol' | 'location' | 'text';
  enter?: number; decide?: number; cues?: readonly Cue[]; silent?: boolean;
  unruled?: boolean;
} & (
  | {mode: 'merge'; row: Pair}
  | {mode: 'compare'; rows: readonly [Pair, Pair]; valueFrames?: readonly [number, number]}
  | {mode: 'change'; label: string; values: Pair}
);

// Measure the loaded face too. A long value must never cover its label.
function Line({text, style}: {text: string; style: CSSProperties}) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!;
    const check = () => {
      if (!text.trim() || /[\r\n]/.test(text) || node.offsetWidth > node.parentElement!.clientWidth)
        throw new Error('설명 문구를 한 줄로 나누거나 줄이세요. ' + text);
    };
    const observer = new ResizeObserver(check);
    observer.observe(node);
    return () => observer.disconnect();
  }, [text]);
  return <div style={{position: 'absolute', whiteSpace: 'nowrap', lineHeight: 1.1, ...style}}>
    <span ref={ref} style={{display: 'inline-block'}}>{text}</span>
  </div>;
}

export function Editorial(props: Props) {
  const config = useVideoConfig();
  const frame = useCurrentFrame();
  const s = editorialAt(frame, props.enter, props.decide);
  if (formatOf(config) !== 'short' || config.fps !== 30) throw new Error('Editorial은 1080×1920, 30fps 전용입니다.');
  const {context, before, after, result, cues, silent = false} = props;
  if (silent && cues?.some(cue => !cue.shownInScene)) throw new Error('자막이 보이면 silent를 빼세요.');
  const c = ui.light;
  const accent = c[props.accent];
  const [title, emphasis] = s.after ? after : before;
  const rows = props.mode === 'merge' ? [props.row, props.row] :
    props.mode === 'compare' ? props.rows : [[props.label, props.values[Number(s.after)]]];
  const start = silent ? 810 : 686;
  const height = silent ? 258 : 200;
  const fold = props.mode === 'merge' ? s.fold : 0;
  const compare = props.mode === 'compare';
  const valueFrames = compare ? props.valueFrames : undefined;
  const second = valueFrames ? 1 : s.second;
  const width = 812;
  const at = (top: number, fontSize: number, fontWeight = 400) => ({top, left: 0, width, fontSize, fontWeight});
  return <Scene cues={cues} inkCaptions>
    <div style={{position: 'absolute', left: 118, width, color: c.text}}>
      <Line text={context} style={at(300, 46)}/>
      <Line text={title} style={{...at(silent ? 390 : 376, silent ? 144 : 112, 700), transform: 'translateY(' + s.titleY + 'px)'}}/>
      <Line text={emphasis} style={{...at(silent ? 554 : 510, silent ? 144 : 112, 700),
        width: 752, color: accent, transformOrigin: 'left center', transform: 'scale(' + (1 + .07 * s.impact) + ')'}}/>
      {rows.map(([label, value], i) => <div key={i} style={{
        position: 'absolute', top: start + i * height, width, height,
        opacity: i ? second * (compare ? 1 : s.label) : 1,
      }}>
        {!props.unruled && <div style={{height: 4, background: c.text}}/>}
        <Line text={label} style={{...at(48, 50), width: 320}}/>
        {value && <Line text={value} style={{...at(22, compare ? 116 : silent ? 202 : 152, 700), left: 412, width: 400,
          opacity: valueFrames ? Easing.out(Easing.cubic)(Math.max(0, Math.min(1, (frame - valueFrames[i] + 1) / 10))) : 1,
          textAlign: 'right', color: i || (props.mode === 'change' && s.after) ? accent : c.text,
          transformOrigin: 'right center', transform: i ? 'translateX(' + (-78 * (1 - second)) + 'px)' :
            'scale(' + (1 + .13 * s.impact) + ')'}}/>}
      </div>)}
      <div style={{position: 'absolute', top: start + height * (rows.length - fold), width, borderTop: props.unruled ? undefined : '6px solid'}}>
        {result[0] && <Line text={result[0]} style={{...at(compare ? 40 : 32, 50), width: compare ? 284 : width}}/>}
        <Line text={result[1]} style={{...at(compare ? 24 : 116, compare ? 80 : silent ? 144 : 116, 700),
          left: compare ? 310 : 0, width: compare ? 502 : width, textAlign: compare ? 'right' : 'left',
          color: accent, opacity: s.reveal, transform: 'translateY(' + 44 * (1 - s.reveal) + 'px)'}}/>
      </div>
    </div>
  </Scene>;
}
