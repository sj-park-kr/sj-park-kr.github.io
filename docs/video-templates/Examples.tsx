import {Editorial} from '../templates/Editorial';

export function Duplicate() {
  return <Editorial mode="merge" accent="toss" silent
    context="민지에게 보내는 점심값" before={['요청은', '두 번']} after={['송금은', '한 번']}
    row={['송금 번호', '17']} result={['송금 내역', '−10,000원']}/>;
}

export function FileSize() {
  return <Editorial mode="compare" accent="location"
    context="같은 사진 두 장" before={['파일 크기', '비교']} after={['용량은', '절반']}
    rows={[['원본', '8 MB'], ['압축본', '4 MB']]} result={['줄어든 용량', '4 MB']}
    cues={[{from: 3, to: 40, lines: ['원본은 8MB예요']},
      {from: 43, to: 87, lines: ['압축했더니', '절반이 됐어요']}]}/>;
}

export function Queue() {
  return <Editorial mode="change" accent="nol" silent
    context="공연 예매 대기열" before={['내 앞에', '한 명']} after={['이제', '내 차례']}
    label="앞선 사람" values={['1', '0']} result={['다음 단계', '좌석 선택']}/>;
}
