# JAVASCRIPT · 클릭에 얽힌 경험

- 반응 | https://velog.io/@wken0417/TIL-2026.12.10-JavaScript%EB%A1%9C-%EC%83%81%ED%92%88-%EC%88%98%EB%9F%89-%EB%B3%80%EA%B2%BD%ED%95%98%EA%B8%B0 | 소연은 콘솔에 찍힌 구독자 숫자가 웹페이지에도 나올 줄 알았지만 화면 글자는 그대로였다. 이후 무선 이어폰 상품의 수량 `+` 버튼을 만들어, 누를 때마다 화면 숫자를 바꿨다. | 당사자 표현 “신기하고 뿌듯했다”.
- 반응 | https://iamjenjohns.com/blog/my-first-steps-into-javascript-making-websites-come-alive | Jen Johns John은 초기에 버튼을 클릭하면 페이지의 한 부분이 보였다 숨겨지도록 만들었다. 새로고침 없이 즉시 반응하는 화면을 봤다. | 당사자는 마법 같았고 더 무엇을 만들 수 있을지 신났다고 회고했다.
- 반응 | https://qiita.com/7note/items/213944920efcc0f77de8 | 7note는 창 크기에 따라 동작을 바꾸려고 jQuery의 `.on()`을 반복 호출했다. 한 번 누르면 열리거나 닫히기를 기대한 탭이 한 번 눌렀는데 두 번 이상 움직였다. | 당사자는 “전에는 이대로 됐는데”라고 생각하며 원인 찾는 데 시간을 썼다고 했다. 감정 해석은 예상과 다른 반응에 대한 당혹감이다.
- 반응 | https://dev.to/demestrine/my-first-javascript-dom-project-e58 | Demmy는 첫 DOM 프로젝트에서 게시글을 등록할 때마다 페이지가 새로고침되는 일을 겪었다. 제출 코드에서 빠뜨린 `preventDefault()`를 넣어 고쳤다. | 당사자는 답답해서 한숨을 쉬었고, 고친 뒤 천재가 된 기분이었다고 회고했다.
- 근거 | https://dom.spec.whatwg.org/#dom-eventtarget-addeventlistener | `addEventListener()`로 한 버튼의 `click`에 서로 다른 함수를 등록할 수 있다. 같은 대상에 이벤트 종류, 함수 참조, `capture` 값이 모두 같으면 등록이 겹치지 않는다. 이는 브라우저 DOM API 동작이다.
- 근거 | https://dom.spec.whatwg.org/#concept-event-listener-inner-invoke | `click`이 전달되면 이벤트 종류와 전파 단계가 맞는 리스너를 목록 순서대로 호출한다. 리스너가 제거됐거나 앞선 리스너가 `stopImmediatePropagation()`을 호출하면 호출되지 않을 수 있다.
- 근거 | https://api.jquery.com/on/ | jQuery의 `.on()`은 같은 요소에 같은 이벤트 처리 함수도 여러 번 등록할 수 있다. 7note의 경험은 이 라이브러리를 쓴 사례다.
- 선정 | https://velog.io/@wken0417/TIL-2026.12.10-JavaScript%EB%A1%9C-%EC%83%81%ED%92%88-%EC%88%98%EB%9F%89-%EB%B3%80%EA%B2%BD%ED%95%98%EA%B8%B0 | 눌러도 그대로인 화면과 손끝에 맞춰 숫자가 바뀌는 화면을 연이어 겪었다. 사진관 장면에서 동생이 자기 손으로 변화를 일으킨 기쁨이 한 장 더 찍고 싶어지는 이유가 될 수 있다.
- 선정 | https://qiita.com/7note/items/213944920efcc0f77de8 | 한 번 눌렀는데 반응이 여러 번 와서 자기 예상을 의심하는 순간을 살린다. 사진관의 동생도 예상대로 된 줄 알았다가 사진을 들여다보고 뜻밖의 두 번째 표정을 발견할 수 있다.
