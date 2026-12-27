- **Disk images** ([#26](https://github.com/ParkJeongKyun/ICE/issues/26))
  - The engine is now The Sleuth Kit and libewf.
  - Added exFAT, ext2/3/4, HFS+, APFS, UFS and ISO 9660.
  - E01 integrity check.
  - Search by file name, extension mismatch search and timeline.
  - Export several files as a ZIP with MD5 and SHA-256.
- **Content search and deleted folders** ([#30](https://github.com/ParkJeongKyun/ICE/issues/30))
  - Search the whole disk, including unallocated space.
  - Find deleted folders on quick-formatted FAT and exFAT drives.
  - Files whose content may differ from the original are marked.
- **YARA rules** ([#28](https://github.com/ParkJeongKyun/ICE/issues/28))
  - Scan the open file or the files in a disk image with YARA-X.
- **Case notes, bookmarks and reports** ([#29](https://github.com/ParkJeongKyun/ICE/issues/29))
  - Bookmark files and byte ranges with their hashes, and export an HTML or CSV report.
  - Kept only in your browser. You can turn this off in Settings.
- **New layout and text view** ([#31](https://github.com/ParkJeongKyun/ICE/issues/31))
  - The file list of a disk image is on top, the open file below.
  - View files as text (UTF-8, UTF-16, CP949, Windows-1252).
  - Search finds UTF-8, UTF-16LE, CP949 and CP1252 text at once, and hex search accepts wildcards (`4D ?? 5A`).
  - Closed files stay in the Explorer.
  - The switches for analysis engines and panels are gone. PE files are analyzed automatically.
- **Maps** ([#27](https://github.com/ParkJeongKyun/ICE/issues/27))
  - Coordinates are sent to OpenStreetMap only when you click **Show Map**.
- **Fixes** ([#32](https://github.com/ParkJeongKyun/ICE/issues/32))
  - Missing EXIF tags and GPS on some photos.
  - Wrong map position for photos with empty or invalid GPS.
  - A damaged photo no longer blocks the next one.
  - OLE dates one second early, PE certificate offsets, `0x` input in the hex converter.
  - On phones, the notes window can be moved and resized, and input text is no longer oversized.
- **Privacy Policy** ([#33](https://github.com/ParkJeongKyun/ICE/issues/33))

ICE is not a certified tool. Check important results with another tool. ([Accuracy and Limits](https://docs.ice-forensic.com/en/ice/guide#accuracy-and-limits))

<details>
<summary>한국어</summary>

- **디스크 이미지** ([#26](https://github.com/ParkJeongKyun/ICE/issues/26))
  - 엔진을 The Sleuth Kit과 libewf로 변경
  - exFAT, ext2·3·4, HFS+, APFS, UFS, ISO 9660 지원
  - E01 무결성 검증
  - 파일 이름 검색, 확장자와 내용이 다른 파일 검색, 타임라인
  - 여러 파일을 MD5, SHA-256과 함께 ZIP으로 내보내기
- **내용 검색, 삭제된 폴더 검색** ([#30](https://github.com/ParkJeongKyun/ICE/issues/30))
  - 비할당 영역을 포함한 디스크 전체 검색
  - 빠른 포맷한 FAT, exFAT에서 삭제된 폴더 검색
  - 내용이 원본과 다를 수 있는 파일 표시
- **YARA 규칙** ([#28](https://github.com/ParkJeongKyun/ICE/issues/28))
  - 열린 파일이나 디스크 이미지 안의 파일을 YARA-X로 검사
- **사건 메모, 북마크, 보고서** ([#29](https://github.com/ParkJeongKyun/ICE/issues/29))
  - 파일과 바이트 범위를 해시와 함께 북마크하고 HTML, CSV로 내보내기
  - 브라우저에만 저장하며 설정에서 끌 수 있음
- **화면 구성, 텍스트 보기** ([#31](https://github.com/ParkJeongKyun/ICE/issues/31))
  - 위에는 디스크의 파일 목록, 아래에는 열린 파일
  - 텍스트 보기 (UTF-8, UTF-16, CP949, Windows-1252)
  - 텍스트 검색은 UTF-8, UTF-16LE, CP949, CP1252를 한 번에, Hex 검색은 와일드카드(`4D ?? 5A`) 지원
  - 탭을 닫아도 탐색기에 유지
  - 분석 엔진과 패널을 켜고 끄는 설정 제거, PE 자동 분석
- **지도** ([#27](https://github.com/ParkJeongKyun/ICE/issues/27))
  - **지도 보기**를 눌렀을 때만 좌표를 OpenStreetMap으로 전송
- **수정** ([#32](https://github.com/ParkJeongKyun/ICE/issues/32))
  - 일부 사진에서 EXIF 태그와 GPS가 빠지는 문제
  - GPS 값이 비었거나 잘못된 사진의 지도 위치
  - 손상된 사진 다음에 연 사진이 분석되지 않는 문제
  - 1초 빠른 OLE 날짜, PE 인증서 위치, Hex 변환의 `0x` 입력
  - 휴대폰에서 메모창 이동과 크기 조절, 입력란의 글자 크기
- **개인정보 처리방침** ([#33](https://github.com/ParkJeongKyun/ICE/issues/33))

ICE는 공인 인증을 받은 도구가 아닙니다. 중요한 결과는 다른 도구로도 확인하세요. ([엔진과 신뢰도](https://docs.ice-forensic.com/ko/ice/guide/accuracy))

</details>
