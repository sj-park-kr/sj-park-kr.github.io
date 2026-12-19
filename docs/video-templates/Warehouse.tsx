import {useCurrentFrame} from 'remotion';
import type {ReactNode} from 'react';
import {ink} from './illustration';

import {MintScene, Person, Transfer, motion, phase} from './MintScene';

export function Picker({step}: {step: number}) {
  return <Person step={step} held={<>
        <path fill={ink.dark} d="M132 68V46Q119 46 122 33Q123 25 144 27Q153 28 150 42L141 46V68Z"/>
        <path fill={ink.teal} d="M122 39Q118 24 144 27L141 39Z"/>
        <path fill={ink.orange} d="M144 29H149V39H143Z"/>
  </>}/>;
}

export function Oil() {
  return <g>
    <path fill={ink.amber} d="M-13 -72h26v10q25 15 17 43v55q5 9 2 27q-1 8-9 8h-46q-8 0-9-8q-3-18 2-27v-55q-8-28 17-43Z"/>
    <path fill={ink.gold} d="M-10 -69h20v10q24 14 17 40v54q6 11 1 31q-29-5-56 0q-5-20 1-31v-54q-7-26 17-40Z"/>
    <path fill={ink.yellow} d="M-29 -43q7-14 17-17h24q12 6 17 17q-27-3-58 0M-28 -28q27-6 56 0v5q-29-6-56 0M-27 44q27-5 54 0v4q-25-3-54 0"/>
    <rect x={-15} y={-88} width={30} height={17} rx={4} fill={ink.red}/>
    <path d="M-10 -84v11M-4 -84v11M2 -84v11M8 -84v11" stroke={ink.deepRed} strokeWidth={2}/>
    <path d="M-15 -69H15M-14 -54Q-28 -44 -24 -29M22 -46Q28 -37 24 -30M-22 47v13" fill="none" stroke={ink.cream} strokeWidth={4} strokeLinecap="round"/>
    <path fill={ink.cream} d="M-28 -16Q0 -29 28 -16V38H-28Z"/>
    <path fill={ink.green} d="M0 36Q-18 33-20 20Q-6 20 0 36Q4 20 20 20Q14 34 0 36"/>
    <path stroke={ink.green} strokeWidth={2} d="M0 7V38"/>
    {Array.from({length:12},(_,i)=><ellipse key={i} cx={0} cy={-8} rx={4} ry={10} fill={i%2?ink.gold:ink.yellow} transform={`rotate(${i*30} 0 4)`}/>)}
    <circle cy={4} r={9} fill={ink.brown}/>
  </g>;
}

export function Salt() {
  return <g>
    <path fill={ink.gray} d="M-24 -31h48l10 68q1 10-7 10h-54q-8 0-7-10Z"/>
    <path fill={ink.silver} d="M-21 -30h42l9 67q0 7-5 7h-50q-5 0-5-7Z"/>
    <path fill={ink.white} d="M-21 -8Q-8 -16 21 -10l5 49h-52Z"/>
    <path fill={ink.silver} d="M-28 -35a28 22 0 0 1 56 0v5h-56Z"/>
    <path fill={ink.gray} d="M-28 -37h56v6h-56Z"/>
    {[-12,0,12].map(x=><circle key={x} cx={x} cy={-46+(x?1:-4)} r={3} fill={ink.dark}/>)}
    <rect x={-26} y={-29} width={52} height={5} rx={2} fill={ink.white}/>
  </g>;
}

export function Carton(){
  return <g>
    <path fill={ink.box} d="M10 34h117v75H10Z"/>
    <path fill={ink.brown} d="M127 34l30 6v69h-30Z"/>
    <path fill={ink.cream} d="M55 34h27v30H55Z"/>
  </g>;
}

export function Rack({children}: {children?: ReactNode}){
  return <g>
    <path d="M-4 10H164L30 43H-4Z" fill={ink.dark}/>
    {children && <rect x={149} y={0} width={13} height={143} fill={ink.green}/>}
    {children && <>{children}<rect x={-4} y={109} width={195} height={16} rx={3} fill={ink.green}/></>}
    <rect x={-4} y={0} width={195} height={18} rx={3} fill={ink.green}/>
    <rect x={-4} y={0} width={195} height={4} fill={ink.teal}/>
    <rect x={-4} y={-106} width={24} height={children?251:155} rx={5} fill={ink.green}/>
    {Array.from({length:children?7:4},(_,i)=><rect key={i} x={4} y={-95+i*34} width={7} height={18} rx={3} fill={ink.mint}/>)}
  </g>;
}

// 출발점 0m. 위로 1m 걸을 때마다 52px씩 올라간다.
const at = (meters: number) => 1000 - 52 * meters;

export function Route({y}: {y: number}) {
  return <g>
    <path d={`M540 1000V${y}`} stroke={ink.teal} strokeWidth={12}/>
    {y < 792 && <path d="M518 838L540 815L562 838" stroke={ink.teal} strokeWidth={10} fill="none"/>}
    <circle cx={540} cy={1000} r={13}/>
  </g>;
}

export function Distance({meters, name, right = false, pick = 0}: {
  meters: number; name: string; right?: boolean; pick?: number;
}) {
  const x = right ? 688 : 252;
  const y = at(meters);
  // 상품이 글자 위를 지나갈 때만 해당 칸의 설명을 숨긴다.
  return <g opacity={Math.max(0, 1 - 18 * Math.min(pick, 1 - pick))}>
    <text x={x} y={y - 20} fontSize={43}>{name}</text>
    <text x={x} y={y + 44} fontSize={right ? 51 : 56} fontWeight={700}
      fill={pick === 1 ? ink.deepRed : ink.dark}>
      {Math.abs(meters)}m {meters < 0 ? '뒤' : '앞'}
    </text>
  </g>;
}

export function Warehouse() {
  const frame = useCurrentFrame();
  const oil = motion(frame, 79, 95), salt = motion(frame, 127, 143);
  const y = at(8 * motion(frame, 15, 79) + 2 * motion(frame, 95, 127));
  const step = (4 * phase(frame, 15, 79) + 2 * phase(frame, 95, 127)) % 1;

  return <MintScene title="물류센터 · 동선 예시">
      <g transform="translate(60 665)"><Rack><Carton/></Rack></g>
      <g transform="translate(60 1185)"><Rack/></g>
      <g transform="translate(1020 561) scale(-1 1)"><Rack><Carton/></Rack></g>
      <Route y={y}/>
      <text x={651} y={1018} fontSize={44} fontWeight={700}>출발</text>
      <g transform="translate(174 1104) scale(1.14)"><Oil/></g>
      <Transfer from={[174, 584]} to={[455, y]} progress={oil} lift={112}>
        <g transform={`scale(${1.14 - .51 * oil})`}><Oil/></g>
      </Transfer>
      <Transfer from={[925, 493]} to={[622, 480]} progress={salt} lift={72}>
        <g transform={`scale(${1.45 - .82 * salt})`}><Salt/></g>
      </Transfer>
      <Distance name="식용유" meters={-2}/>
      <Distance name="식용유" meters={8} pick={oil}/>
      <Distance name="소금" meters={10} right pick={salt}/>
      <svg x={454} y={y - 107.5} width={172} height={215}><Picker step={step}/></svg>
      {frame >= 79 && <text x={680} y={778} fontSize={48} fontWeight={700}>{frame < 127 ? '8m' : '8m + 2m'}</text>}
      {frame >= 143 && <text x={680} y={872} fontSize={80} fontWeight={700} fill={ink.deepRed}>= 10m</text>}
  </MintScene>;
}
