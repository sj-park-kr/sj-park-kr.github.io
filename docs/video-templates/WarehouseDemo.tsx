import {AbsoluteFill, Composition, registerRoot} from 'remotion';
import {ui} from '../../product-tokens';
import {loadFonts} from '../fonts';
import {Warehouse} from './Warehouse';

loadFonts();

function Demo() {
  return <AbsoluteFill style={{fontFamily: ui.light.font}}><Warehouse/></AbsoluteFill>;
}

registerRoot(() => <Composition id="Warehouse" component={Demo}
  width={1080} height={1920} fps={30} durationInFrames={180}/>);
