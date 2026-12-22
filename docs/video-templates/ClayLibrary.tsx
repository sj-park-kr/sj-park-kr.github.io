import {useLayoutEffect} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import crops from '../../_data/clay_library.json';

type Props = {kind: keyof typeof crops; width: number; height?: number};

// Anchor each prop at the middle of its base so it can move independently.
export function ClayLibrary({kind, width, height}: Props) {
  const [sheet, x, y, w, h] = crops[kind];
  const href = staticFile('clay/clay-' + sheet + '.png');
  useLayoutEffect(() => {
    const handle = delayRender(href);
    const image = new Image();
    image.src = href;
    image.decode().then(() => continueRender(handle)).catch(cancelRender);
  }, [href]);
  const size = height ?? width * Number(h) / Number(w);
  return <svg x={-width / 2} y={-size} width={width} height={size}
    viewBox={[x, y, w, h].join(' ')} preserveAspectRatio="none" overflow="hidden">
    <image href={href} width={1254} height={1254}/>
  </svg>;
}
