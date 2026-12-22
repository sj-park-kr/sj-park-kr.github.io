import {roadInk as c} from './road-palette';

const body='M-77 8Q-77 -11 -69 -18L-56 -37Q-50 -46 -29 -46H-6Q16 -46 25 -33L41 -16Q73 -15 77 2Q82 20 65 20H-69Q-79 20 -77 8Z';
const glass='M-58 -13Q-62 -13 -60 -18L-50 -34Q-47 -39 -37 -39H-24V-13ZM-16 -39H-6Q11 -39 18 -30L31 -13H-16Z';

export function Car({color=c.orange,outline=false,brake=false,rotation=0}: {
  color?:string;outline?:boolean;brake?:boolean;rotation?:number;
}){
  const parked=color!==c.orange, shade=parked?c.green:c.red, shine=parked?c.ice:c.yellow;
  return <g transform="translate(0 -34)">
    <path d={body} fill={outline?c.white:color} stroke={outline?color:'none'} strokeWidth={5} strokeDasharray="11 6"/>
    {!outline && <>
      <path d="M-76 4Q-29 13 77 3Q82 20 65 20H-69Q-79 20 -76 4Z" fill={shade}/>
      <path d="M-75 17H75Q70 23 63 23H-66Z" fill={parked?c.dark:c.deepRed}/>
      <path d="M-69 -18L-56 -37Q-50 -46 -29 -46H-6Q16 -46 25 -33L41 -16Q66 -15 74 -5L35 -10Q-3 -48 -7 -41L-44 -39Z" fill={shine}/>
      <path d="M-77 6V-3Q-78 -9 -72 -9H-66L-67 6Z" fill={brake?c.red:c.deepRed}/>
      {brake && <path fill={c.yellow} d="M-78 -5H-72V2H-78Z"/>}
      <ellipse cx={69} cy={-1} rx={6} ry={7} fill={c.cream}/>
      <rect x={-12} y={-7} width={15} height={5} rx={2} fill={shade}/>
    </>}
    <path d={glass} fill={outline?color:c.dark}/>
    <path d="M-50 -34Q-47 -39 -37 -39H-24V-32L-57 -18ZM-16 -39H-6Q11 -39 18 -30L-16 -17Z" fill={outline?c.mint:c.glass}/>
    {[-46,47].map(x=><g key={x} transform={'translate('+x+' 17) rotate('+rotation+')'}>
      <circle r={17} fill={outline?c.white:c.dark} stroke={outline?color:'none'} strokeWidth={4}/>
      <circle r={9} fill={outline?color:parked?c.ice:c.cream}/>
      {!outline && <path d="M-5 4Q0 9 6 2Q4 9 -4 8Z" fill={shade}/>}
    </g>)}
  </g>;
}

export function Tunnel({width:w,height:h}: {width:number;height:number}){
  const count=Math.max(1,Math.round(w/180));
  return <g transform={'translate(0 '+(-h)+')'}>
    <path fill={c.jade} d={'M0 '+h+'V92Q0 0 100 0H'+(w-9)+'Q'+w+' 0 '+w+' 10V'+h+'Z'}/>
    <path fill={c.teal} d={'M20 '+h+'V102Q20 12 105 12H'+w+'V'+h+'Z'}/>
    <path fill={c.green} d={'M33 '+h+'V100Q33 26 110 26H'+w+'V'+h+'Z'}/>
    <path fill={c.wall} d={'M50 '+h+'V113Q50 39 119 39H'+w+'V'+h+'Z'}/>
    <path fill={c.ice} d={'M50 '+h+'v-45H'+w+'v45Z'}/>
    <path fill={c.jade} d={'M50 '+h+'v-17H'+w+'v17Z'}/>
    <path d="M2 76Q6 11 77 2Q15 19 2 76Z" fill={c.ice}/>
    {Array.from({length:count},(_,i)=><g key={i} transform={'translate('+(85+(w-85)*(i+.5)/count)+' 31)'}>
      <rect x={-46} y={-4} width={92} height={19} rx={9} fill={c.dark}/>
      <rect x={-37} y={7} width={74} height={12} rx={6} fill={c.yellow}/>
      <rect x={-32} y={9} width={60} height={7} rx={4} fill={c.white}/>
    </g>)}
  </g>;
}

export function Road({width}:{width:number}){
  return <>
    <rect x={0} y={0} width={width} height={40} rx={7} fill={c.dark}/>
    <rect x={0} y={0} width={width} height={29} rx={6} fill={c.green}/>
    <path d={'M8 14H'+(width-8)} stroke={c.cream} strokeWidth={5} strokeDasharray="50 41" strokeLinecap="round"/>
  </>;
}
