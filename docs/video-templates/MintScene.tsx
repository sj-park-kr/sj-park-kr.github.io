import {AbsoluteFill, Easing, useVideoConfig} from 'remotion';
import type {ReactNode} from 'react';
import {ink} from './illustration';

export function MintScene({title, children}: {title: string; children: ReactNode}) {
  const {width, height} = useVideoConfig();
  const portrait = height > width;
  return <AbsoluteFill style={{background: ink.mint}}>
    <svg width={width} height={portrait ? 1244 : 780} fill={ink.dark}>
      <text x={width / 2} y={portrait ? 342 : 100} textAnchor="middle" fontSize={46} fontWeight={700}>{title}</text>
      {children}
    </svg>
  </AbsoluteFill>;
}

const ease = Easing.bezier(.45, 0, .25, 1);

export function phase(frame: number, start: number, end: number) {
  if (end <= start) throw new Error('end must be greater than start');
  return Math.max(0, Math.min(1, (frame - start) / (end - start)));
}

export function motion(frame: number, start: number, end: number) {
  return ease(phase(frame, start, end));
}

export function Transfer({from, to, progress, lift = 0, children}: {
  from: [number, number]; to: [number, number]; progress: number; lift?: number; children: ReactNode;
}) {
  const x = from[0] + (to[0] - from[0]) * progress;
  const y = from[1] + (to[1] - from[1]) * progress - lift * Math.sin(Math.PI * progress);
  return <g transform={`translate(${x} ${y})`}>{children}</g>;
}

function Leg({stride}: {stride:number}) {
  const ankle=150+17*stride;
  return <>
    <g transform={`translate(103 ${ankle}) rotate(${stride*12})`}>
      <path fill={ink.cream} d="M-11 -10H9L8 13H-8Z"/>
      <path fill={ink.orange} d="M-11 9Q0 4 9 8C16 17 25 8 26 19Q24 29 -12 24Z"/>
      <path fill={ink.cream} d="M-12 20Q9 25 26 17Q29 28 -12 26Z"/>
      <path fill={ink.deepRed} d="M-11 25Q10 27 25 21Q21 29 -10 27Z"/>
      <path stroke={ink.deepRed} strokeWidth={3} strokeLinecap="round" d="M9 11L7 14M15 12L14 15"/>
    </g>
    <path fill={ink.green} d={`M81 96H110Q132 116 121 ${ankle}Q103 ${ankle+5} 85 ${ankle}Z`}/>
    <path fill={ink.dark} d={`M78 103Q97 108 95 ${ankle+1}L85 ${ankle}Z`}/>
    <path fill="none" stroke={ink.yellow} strokeWidth={2} d={`M110 111Q118 120 114 ${ankle-6}`}/>
  </>;
}

export function Person({step = 0, held}: {step?: number; held?: ReactNode}) {
  const swing=Math.sin(2*Math.PI*step);
  return <svg viewBox="0 0 160 200" width="100%" height="100%">
    <Leg stride={swing}/>
    <g transform="translate(160 0) scale(-1 1)"><Leg stride={-swing}/></g>
    <g transform={`translate(${2*swing} ${-3*swing*swing}) rotate(${3*swing} 80 87)`}>
      <g transform={`rotate(${swing*14} 41 63)`}>
        <path fill={ink.skin} d="M33 57C7 81 16 117 28 122C40 128 44 112 35 105Q27 87 51 73Z"/>
        <path fill={ink.skinShade} d="M32 58Q24 67 21 77L39 85L51 72Z"/>
      </g>
      <g transform={`rotate(${-swing*17} 116 65)`}>
        <path fill={ink.skin} d="M111 79C128 109 154 93 146 56L131 57Q128 79 120 62Z"/>
        {held}
        <path fill={ink.skin} d="M145 65H136Q130 64 133 59Q127 56 133 52Q130 45 144 48Q150 49 145 65Z"/>
      </g>
      <path fill={ink.yellow} d="M19 65Q33 31 80 37Q118 35 136 68L114 83L107 102H49L44 80Z"/>
      <path fill={ink.gold} d="M41 61L48 74Q74 88 112 75L107 97H49Z"/>
      <path fill={ink.green} d="M49 40L59 38L74 70H89L102 40L111 43L98 75C119 84 126 99 115 115Q81 128 45 115Q33 92 63 75Z"/>
      <path fill="none" stroke={ink.cream} strokeWidth={2.5} d="M84 90L104 87Q109 105 96 106Q86 107 84 90Z"/>
      <path fill={ink.skinShade} d="M69 24H91L95 39Q81 51 66 39Z"/>
      <ellipse cx={81} cy={28} rx={21} ry={8} fill={ink.skin}/>
      <circle cx={81} cy={25} r={17} fill={ink.dark}/>
      <path fill={ink.green} d="M63 27Q61 11 77 10Q101 -1 101 13L97 17L99 28Q80 23 63 27Z"/>
      <path fill={ink.teal} d="M64 23Q66 10 81 11Q71 14 73 22Z"/>
      <path fill="none" stroke={ink.yellow} strokeWidth={3} d="M75 26H87"/>
    </g>
  </svg>;
}
