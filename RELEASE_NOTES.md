- **ZIP files**
  - Open a ZIP to browse its folders. Files inside can be opened, searched, scanned with YARA, exported and bookmarked without extracting. Office documents, APK and JAR files open with **Browse Files Inside**.
  - ICE tells you when content does not match the CRC stored in the ZIP, when there are traces of files missing from its list, and when the encoding of the names is assumed.
  - Not supported: password-protected files, BZip2 and LZMA, compressed files over 1 GB.
- **Notes and bookmarks**
  - The last minute or so could be lost when the browser was killed. Notes saved by earlier versions carry over.
- **Settings**
  - Shorter names. **Show file lists automatically** also applies to ZIP files.
- **Fixes**
  - Pages logged a console error after the year changed.
  - AI tools could miss a warning that a file opened from an image is incomplete.

File names, sizes and content (MD5) in 5,120 ZIPs (1.74 million files) were compared with Python `zipfile`. ICE is not a certified tool. Check important results with another tool. ([Accuracy and Limits](https://docs.ice-forensic.com/en/ice/guide#accuracy-and-limits))

<details>
<summary>한국어</summary>

- **ZIP**
  - ZIP을 열면 안의 폴더와 파일을 볼 수 있음. 압축을 풀지 않고 열기, 검색, YARA, 내보내기, 북마크. 오피스 문서, APK, JAR는 **내부 파일 보기**로 열기
  - 내용이 ZIP에 기록된 CRC와 다르거나, 목록에 없는 파일의 흔적이 있거나, 이름의 인코딩을 추정했으면 안내
  - 미지원: 암호가 설정된 파일, BZip2·LZMA, 1GB가 넘는 압축된 파일
- **메모·북마크**
  - 브라우저가 강제 종료되면 마지막 1분 정도의 내용이 사라지던 문제. 이전 버전에서 저장한 메모도 이어짐
- **설정**
  - 이름을 짧게 정리. **파일 목록 자동 표시**는 ZIP에도 적용
- **수정**
  - 해가 바뀌면 페이지마다 콘솔 오류가 나던 문제
  - 이미지에서 연 파일의 일부가 누락되었다는 안내를 AI 도구가 빠뜨릴 수 있던 문제

ZIP 5,120개(파일 174만여 개)의 이름, 크기, 내용(MD5)을 Python `zipfile`과 비교했습니다. ICE는 공인 인증을 받은 도구가 아닙니다. 중요한 결과는 다른 도구로도 확인하세요. ([엔진과 신뢰도](https://docs.ice-forensic.com/ko/ice/guide/accuracy))

</details>
