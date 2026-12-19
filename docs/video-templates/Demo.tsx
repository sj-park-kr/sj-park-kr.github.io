import {Composition, registerRoot, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {Duplicate, FileSize, Queue} from '../explain/Examples';
import {ui} from '../../product-tokens';
import {Chapters, Scene} from './Scene';
import {formatOf, pairAt} from './layout';

const cues = [
  {from: 3, to: 48, lines: ['파일 두 개가 있어요']},
  {from: 54, to: 129, lines: ['오른쪽 파일은', '용량이 절반이에요']},
];
const chapters = [{from: 0, label: '두 파일'}, {from: 54, label: '용량 비교'}];
const c = ui.light;

export function Comparison() {
  const frame = useCurrentFrame();
  const config = useVideoConfig();
  const format = formatOf(config);
  const boxes = pairAt(format, 'right', frame - cues[1].from);
  return <Scene cues={cues} overlay={<Chapters items={chapters} end={config.durationInFrames}/>}
    move={{from: 56, end: {x: format === 'short' ? 516 : 996, zoom: 1.05}}}>
    {boxes.map(({left, width, top, height}, i) => (
      <div key={i} style={{
        position: 'absolute', left, width, top: top + height / 4, height: height / 2,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        color: c.text, fontSize: 38, gap: 24,
      }}>
        {i ? '파일 B' : '파일 A'}
        <strong style={{fontSize: 64}}>{i ? '4 MB' : '8 MB'}</strong>
      </div>
    ))}
  </Scene>;
}

function Gallery() {
  return <>{[Duplicate, FileSize, Queue].map((Example, i) =>
    <Sequence key={i} from={90 * i} durationInFrames={90}><Example/></Sequence>)}</>;
}

registerRoot(() => <>
  <Composition id="EditorialGallery" component={Gallery} width={1080} height={1920} fps={30} durationInFrames={270}/>
  <Composition id="PairShort" component={Comparison} width={1080} height={1920} fps={30} durationInFrames={141}/>
  <Composition id="PairLong" component={Comparison} width={1920} height={1080} fps={30} durationInFrames={141}/>
</>);
