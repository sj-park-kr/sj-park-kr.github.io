import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';

let started = false;
export function loadFonts() {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('LINE Seed Sans KR');
  const weights = [['Rg', '400'], ['Bd', '700']];
  Promise.all(weights.map(async ([file, weight]) => {
    const url = staticFile('fonts/LINESeedKR-' + file + '.woff2');
    const face = new FontFace('LINE Seed Sans KR', 'url(' + url + ')', {weight});
    document.fonts.add(await face.load());
  })).then(() => continueRender(handle)).catch(cancelRender);
}
