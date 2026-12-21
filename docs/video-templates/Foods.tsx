import {ink} from './illustration';

export function Food({kind}: {kind: '김' | '라면' | '참치캔' | '과자'}) {
  if (kind === '김') return <g>
    <path fill={ink.green} d="M-55-38L12-57 38 36-29 55Z"/>
    <path fill={ink.teal} d="M-41-50L28-55 37 43-32 48Z"/>
    <g transform="rotate(10)">
      <path fill={ink.dark} d="M-26-48H47L46 49H-27Z"/>
      <path stroke={ink.green} strokeWidth={5} strokeLinecap="round" d="M-18-36l8-3M-1-22l13-3M28-37l8-3M-16 39l9-3M12 40l5-2M28 32l8-3"/>
      <path stroke={ink.cream} strokeWidth={3} strokeLinecap="round" d="M-11-28l3 1M6-38l3-1M29-24l-2-2M-3 30l3 1M24 40l3-2"/>
    </g>
    <path fill={ink.cream} d="M-43-13L46-2 41 23-38 14Z"/>
    <circle cy={5} r={21} fill={ink.orange}/>
    <path fill={ink.white} d="M-14 9L-5-5Q0-12 5-5L14 9Q17 16 9 16H-9Q-17 16-14 9Z"/>
    <path fill={ink.dark} d="M-5 4H5V16H-5Z"/>
  </g>;

  if (kind === '라면') return <g>
    <path fill={ink.deepRed} d="M-52-57H52L47-44Q56 0 47 44L52 57H-52L-47 44Q-56 0-47-44Z"/>
    <path fill={ink.red} d="M-47-45H47Q49-4 40 45H-47Q-56 0-47-45Z"/>
    <path stroke={ink.orange} strokeWidth={5} d="M-50-51H50M-50 51H50"/>
    <ellipse cy={11} rx={37} ry={10} fill={ink.deepRed}/>
    <g fill="none" stroke={ink.yellow} strokeWidth={5} strokeLinecap="round">
      {[-18,-8,2].map(x=><path key={x} transform={`translate(${x} 0)`} d="M0-22C-8-16 7-12 0-5S7 5 0 12"/>)}
      <path d="M-28 12Q-23 6-16 12T-2 12T12 12T26 12"/>
    </g>
    <path stroke={ink.cream} strokeWidth={4} strokeLinecap="round" d="M-24-23L36-37M-24-20L38-28"/>
    <path fill={ink.white} d="M-37 10Q0 21 37 10Q33 30 13 35V39H-13V35Q-33 30-37 10Z"/>
  </g>;

  if (kind === '참치캔') return <g>
    <path fill={ink.gray} d="M-56-27H56V29C56 52-56 52-56 29Z"/>
    <path fill={ink.gold} d="M-54-26H54V26C54 45-54 45-54 26Z"/>
    <path fill={ink.yellow} d="M-48-26H37V36Q-9 48-48 32Z"/>
    <path fill={ink.green} d="M-37 12Q-13-13 19 10L36 0Q30 13 36 25L19 15Q-12 37-37 12Z"/>
    <circle cx={-23} cy={11} r={3} fill={ink.white}/>
    <path fill="none" stroke={ink.yellow} strokeWidth={3} d="M-16 3Q-10 11-16 22"/>
    <ellipse cy={-28} rx={57} ry={17} fill={ink.gray}/>
    <ellipse cy={-30} rx={56} ry={15} fill={ink.silver}/>
    <ellipse cy={-30} rx={45} ry={10} fill="none" stroke={ink.white} strokeWidth={3}/>
    <ellipse cx={-12} cy={-30} rx={14} ry={5} fill="none" stroke={ink.gray} strokeWidth={4}/>
  </g>;

  return <g>
    <path fill={ink.brown} d="M16-51Q9-36 28-32Q22-15 42-14Q44-3 55-4C65 60-27 83-52 21C-70-24-29-65 16-51Z"/>
    <path fill={ink.box} d="M16-51Q9-36 28-32Q22-15 42-14Q44-3 55-4C50 55-27 67-53 10C-62-30-26-65 16-51Z"/>
    <path fill={ink.deepRed} d="M-14-37l13-3 4 12-12 6-8-6ZM-44-10l12-7 7 12-10 9-9-4ZM-9 0l12-8 9 9-6 12-14-3ZM24 10l14-5 2 12-12 9-7-8ZM-29 21l11-6 6 13-11 5ZM-2 30l11-5 6 12-14 3Z"/>
    <path stroke={ink.cream} strokeWidth={4} strokeLinecap="round" d="M-38-26l4-4M-18-11l2-1M14-17l1 2M-4 21l2-1M-39 13l1 1"/>
  </g>;
}

export function WaterBottle() {
  return <g>
    <path fill={ink.white} d="M-13-50H13V-39Q31-30 31-18V49Q31 58 21 58H-21Q-31 58-31 49V-18Q-31-30-13-39Z"/>
    <rect x={-16} y={-58} width={32} height={15} rx={5} fill={ink.dark}/>
    <rect x={-26} y={-20} width={52} height={73} rx={7} fill={ink.mint}/>
    <rect x={-31} y={-12} width={62} height={45} rx={4} fill={ink.teal}/>
    <path fill={ink.white} d="M0-6Q-23 23 0 25Q23 23 0-6"/>
  </g>;
}
