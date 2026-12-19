import assert from 'node:assert/strict';
import {cameraAt, captionAt, cardAt, editorialAt, formatOf, pairAt} from './layout.ts';

for (const [enter, decide] of [[5, 43], [12, 72]]) {
  const state = f => editorialAt(f, enter, decide);
  assert.equal(state(enter).second, 0);
  assert.equal(state(enter + 10).second, 1);
  assert.equal(state(decide - 1).after, false);
  assert.equal(state(decide).after, true);
  assert.equal(state(decide + 2).fold, 1);
  assert.equal(state(decide + 3).reveal, 0);
  assert.equal(state(decide + 14).reveal, 1);
  assert.deepEqual(state(decide + 14), state(decide + 40));
}
assert.throws(() => editorialAt(15, 25));

assert.equal(cardAt(29, 30).showNextLabel, false);
for (const [f, opacity, oldY, newY] of [[30, 0, 0, 14], [35, 0.5, -5, 7], [40, 1, -10, 0]]) {
  const {previous, next, showNextLabel} = cardAt(f, 30);
  assert.equal(showNextLabel, true);
  assert.deepEqual(previous, {opacity: 1 - opacity, transform: 'translateY(' + oldY + 'px)'});
  assert.deepEqual(next, {opacity, transform: 'translateY(' + newY + 'px)'});
}

const cues = [
  {from: 3, to: 48, lines: ['한 줄']},
  {from: 54, to: 129, lines: ['두 줄', '자막 예시']},
  {from: 140, to: 190, lines: ['이미 표시한 문장'], shownInScene: true},
];
for (const [format, width, height] of [['short', 1080, 1920], ['long', 1920, 1080]]) {
  assert.equal(formatOf({width, height}), format);
  const short = format === 'short';
  const one = captionAt(format, 3, cues);
  const two = captionAt(format, 54, cues);
  for (const f of [2, 48, 53, 129, 140, 189]) assert.equal(captionAt(format, f, cues), null);
  assert.equal(one.top, short ? 1260 : 803);
  assert.equal(two.top, one.top);
  assert.equal(two.fontSize, short ? 72 : 62);
  assert.equal(one.height, short ? 90 : 74);
  assert.equal(two.height, 2 * one.lineHeight);
  assert.equal(two.top + two.height, short ? 1440 : 951);
  assert.equal(two.strokeWidth, short ? 4 : 0);
  for (const outline of [true, false]) {
    const box = captionAt(format, 3, [{...cues[0], outline}]);
    assert.equal(box.strokeWidth, outline ? 4 : 0);
    assert.equal(box.x + (box.maxWidth + box.strokeWidth) / 2, short ? 940 : 1824);
  }
  assert.throws(() => captionAt(format, 3, [{...cues[0], lines: ['1', '2', '3']}]));

  const fixed = {tx: 0, ty: 0, scale: 1};
  const move = {from: 56, end: {x: short ? 516 : 996, zoom: 1.05}};
  assert.deepEqual(cameraAt(format, 10), fixed);
  assert.deepEqual(cameraAt(format, 56, move), fixed);
  assert.deepEqual(cameraAt(format, 86, move), cameraAt(format, 140, move));
  assert.equal(cameraAt(format, 86, move).scale, 1.05);
  assert.equal(cameraAt(format, 86, {from: 56, end: {x: two.x + 20}}).tx, -20);
  assert.equal(cameraAt(format, 86, {from: 56, end: {zoom: 2}}).tx, -two.x);
  for (const focus of ['equal', 'left', 'right']) {
    const [a, b] = pairAt(format, focus);
    assert.ok(Math.abs(a.width / b.width - ({equal: 1, left: 1.5, right: 2/3})[focus]) < 1e-6);
    assert.deepEqual(pairAt(format, focus, 0), pairAt(format, 'equal'));
    assert.deepEqual(pairAt(format, focus, 25), [a, b]);
    for (let f = 0; f < 141; f++) {
      const {tx, ty, scale} = cameraAt(format, f, move);
      if (f > 56 && f <= 86) assert.ok(scale > cameraAt(format, f - 1, move).scale);
      if (f >= 54 && f < 129) assert.deepEqual(captionAt(format, f, cues), two);
      for (const box of pairAt(format, focus, f - 54)) {
        assert.ok(tx + box.left * scale >= (short ? 60 : 96));
        assert.ok(tx + (box.left + box.width) * scale <= (short ? 940 : 1824));
        assert.ok(ty + box.top * scale >= (short ? 288 : 0));
        assert.ok(ty + (box.top + box.height) * scale < two.top);
      }
    }
  }
}
console.log('쇼츠·롱폼 자막, 배치, 카메라, 카드 전환 검사 통과');
