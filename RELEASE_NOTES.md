- **Content search**
  - A hit inside an unreadable partition no longer makes the whole search fail.
  - The preview opens when you select a row and marks the line of the hit.
  - On dd images, hits in unallocated space, file slack or an MFT record open at that disk offset.
- **Hex viewer**
  - A full row fits on 1280–1440 px screens.
  - New keys: PageUp/PageDown, Ctrl+Home/End, Ctrl+A, Ctrl+C. Hex is copied in upper case.
  - Right-click acts on the byte you clicked.
- **File names**
  - Hidden characters such as direction overrides, line breaks and soft hyphens are shown as `[U+202E]`.
  - Leading and repeated spaces are kept.
- **Layout**
  - Side panels can no longer squeeze out the center. On tablets, the panel edges can be dragged by touch.
  - Dialogs keep keyboard focus inside and return it when closed.
  - Middle-click closes a tab.
- **Changed**
  - MIME type shows only what the signature tells. The browser's guess from the extension is no longer used, so plain text is `application/octet-stream`.
  - PE timestamps follow the time zone setting.

ICE is not a certified tool. Check important results with another tool. ([Accuracy and Limits](https://docs.ice-forensic.com/en/ice/guide#accuracy-and-limits))

<details>
<summary>한국어</summary>

- **내용 검색**
  - 읽을 수 없는 파티션에서 검색어가 나와도 검색 전체가 실패하지 않음
  - 미리보기는 줄을 고르면 열리고, 찾은 줄을 표시
  - dd 이미지에서 비할당 영역, 파일 슬랙, MFT 레코드의 결과를 열면 그 디스크 오프셋으로 이동
- **헥스 뷰어**
  - 1280~1440px 화면에서 한 줄이 잘리지 않음
  - PageUp/PageDown, Ctrl+Home/End, Ctrl+A, Ctrl+C 추가. Hex 문자열은 대문자로 복사
  - 오른쪽 클릭은 누른 바이트에 동작
- **파일 이름**
  - 방향 전환 문자, 줄 바꿈, 부드러운 하이픈 같은 숨은 문자를 `[U+202E]`처럼 표시
  - 앞 공백과 연속 공백을 그대로 표시
- **화면**
  - 옆 칸을 넓혀도 가운데가 사라지지 않음. 태블릿에서 옆 칸 경계를 손가락으로 조절
  - 창을 열면 초점이 창 안에 머물고, 닫으면 원래 자리로 돌아감
  - 탭을 가운데 단추로 닫기
- **변경**
  - MIME 타입은 시그니처로 판별한 것만 표시. 브라우저가 확장자로 추정한 값을 쓰지 않아 일반 텍스트는 `application/octet-stream`
  - PE 타임스탬프가 시간대 설정을 따름

ICE는 공인 인증을 받은 도구가 아닙니다. 중요한 결과는 다른 도구로도 확인하세요. ([엔진과 신뢰도](https://docs.ice-forensic.com/ko/ice/guide/accuracy))

</details>
