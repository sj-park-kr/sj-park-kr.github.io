import {useLayoutEffect} from 'react';
import {cancelRender,continueRender,delayRender,staticFile} from 'remotion';

export function Layer({src,...box}:{src:string;x:number;y:number;width:number;height:number}){
  const href=staticFile(src);
  useLayoutEffect(()=>{
    // SVG images share Chromium's cache with the HTML decoder.
    const handle=delayRender(href);
    const preload=new Image();
    preload.src=href;
    preload.decode().then(()=>continueRender(handle)).catch(cancelRender);
  },[href]);
  return <image href={href} {...box}/>;
}

// Origin at the road surface, midway between the wheels. Rotation in degrees.
export function ClayCar({variant='orange',scale=1,brake=false,rotation=0,dir='clay'}:{
  variant?:'orange'|'teal';scale?:number;brake?:boolean;rotation?:number;dir?:string;
}){
  const body={x:-90,y:-60,width:180,height:104};
  return <g transform={`scale(${scale}) translate(0 -34)`}>
    <Layer src={dir+(variant==='orange'?'/car.png':'/teal.png')} {...body}/>
    {brake && <Layer src={dir+'/brake.png'} {...body}/>}
    {[-46,47].map(x=><g key={x} transform={`translate(${x} 17) rotate(${rotation})`}>
      <Layer src={dir+'/wheel.png'} x={-20} y={-20} width={40} height={40}/>
    </g>)}
  </g>;
}

type Size={width?:number;height?:number;dir?:string};

// Both origins sit on the road surface at the left edge, excluding PNG padding.
export function ClayTunnel({width=740,height=302,dir='clay'}:Size){
  return <g transform={`scale(${width/740} ${height/302})`}>
    <Layer src={dir+'/tunnel.png'} x={-12} y={-314} width={764} height={326}/>
  </g>;
}

export function ClayRoad({width=812,height=40,dir='clay'}:Size){
  return <g transform={`scale(${width/812} ${height/40})`}>
    <Layer src={dir+'/road.png'} x={-12} y={-10} width={836} height={64}/>
  </g>;
}

// The slope starts at (0,0). Hill crest (527,-244.8), grade ±1.44/3.1.
export function ClaySlope({variant='hill',width=840,height=340,dir='clay'}:Size & {variant?:'hill'|'uphill'}){
  return <g transform={`scale(${width/840} ${height/340})`}>
    <Layer src={dir+'/'+variant+'.png'} x={-28} y={-268.8} width={840} height={340}/>
  </g>;
}
