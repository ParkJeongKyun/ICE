- **Executables (PE)**
  - Exported and imported functions could be missing from the list. All are listed now, including delay-loaded DLLs and DLLs with non-English names.
  - ImpHash was wrong when a DLL name contained more than one dot.
  - The summary shows the section with the highest entropy instead of the average. Icons and images can make `.rsrc` high in normal programs.
- **Photos**
  - Some photos ended in **analysis failed**: EXIF written by some cameras and by tools such as piexif is now read.
  - HEIC: large EXIF could be missed, and its position could be wrong.
  - User comments in Korean and other non-English text are readable.
  - `DateTime` was labeled as the capture time. It is when the image was last changed.
- **Search**
  - Hanja with a separate CP949 code, such as 李 in 李민수, could not be found.
  - A cancelled or failed content search can be continued.
  - After unlocking a volume or finding deleted folders, file search runs again and YARA asks for a new scan.
- **Disk images**
  - Damaged ext2/3, UFS and HFS+ files could look like normal files filled with zeros or empty files. They are marked **no content** now.
  - Files renamed to `.` or `..` are listed.
  - Files over 4 GB on a CD are shown as one file. Discs that also have a UDF filesystem show a notice.
  - Folders with heavily fragmented files open much faster.
  - The HTML report includes the image warnings.
- **Crafted files**
  - Small crafted photos and PNG files could freeze or crash the tab, or hide text. Very long lists are cut with a notice.
  - A file whose analysis does not finish still opens in the hex viewer.

Camera raw files (CR2, NEF…) were not tested. ICE is not a certified tool. Check important results with another tool. ([Accuracy and Limits](https://docs.ice-forensic.com/en/ice/guide#accuracy-and-limits))

<details>
<summary>한국어</summary>

- **실행 파일(PE)**
  - 익스포트와 임포트 함수가 목록에서 빠질 수 있던 문제. 지연 로드 DLL과 한글 이름 DLL까지 모두 표시
  - DLL 이름에 점이 여럿이면 ImpHash가 틀리던 문제
  - 요약의 엔트로피를 평균에서 가장 높은 섹션의 값으로 변경. `.rsrc`는 아이콘·그림 때문에 정상 프로그램도 높을 수 있음
- **사진**
  - 일부 카메라나 piexif 같은 도구로 EXIF를 적은 사진이 **분석 실패**로 나오던 문제
  - HEIC: 큰 EXIF를 놓치거나 위치가 틀리던 문제
  - 한글 등 영문이 아닌 사진 설명 표시
  - `DateTime`의 이름을 "촬영 시간"에서 "이미지 수정 일시"로 수정
- **검색**
  - `李민수`의 李처럼 CP949에 코드가 따로 있는 한자를 찾지 못하던 문제
  - 취소하거나 실패한 내용 검색을 이어서 할 수 있음
  - 볼륨의 잠금을 해제하거나 삭제된 폴더를 찾으면 파일 검색은 다시 하고, YARA는 다시 검사하도록 안내
- **디스크 이미지**
  - 손상된 ext2·3, UFS, HFS+ 파일이 0으로 채워진 정상 파일이나 빈 파일로 보이던 문제. **내용 없음**으로 표시
  - 이름을 `.`이나 `..`으로 바꾼 파일 표시
  - CD의 4GB 넘는 파일을 하나로 표시, UDF가 함께 있는 디스크에 안내
  - 심하게 조각난 파일이 있는 폴더가 느리게 열리던 문제
  - HTML 보고서에 이미지 경고 포함
- **조작된 파일**
  - 작은 사진이나 PNG로 탭이 멈추거나 죽고, 글을 숨길 수 있던 문제. 목록이 너무 길면 일부만 보이고 안내
  - 분석이 끝나지 않는 파일도 헥스로 열림

카메라 원본 파일(CR2, NEF 등)은 확인하지 못했습니다. ICE는 공인 인증을 받은 도구가 아닙니다. 중요한 결과는 다른 도구로도 확인하세요. ([엔진과 신뢰도](https://docs.ice-forensic.com/ko/ice/guide/accuracy))

</details>
