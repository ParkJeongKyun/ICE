- **New disk engine and more filesystems** ([#26](https://github.com/ParkJeongKyun/ICE/issues/26))
  - Disk images are now read by established open-source forensic tools running in your browser: The Sleuth Kit for partitions and filesystems, and libewf for E01.
  - exFAT, ext2/3/4 (Linux), HFS+ and APFS (Mac), UFS and CDs (ISO 9660) are supported. XFS, Btrfs and Ex01 are not supported yet.
  - **Verify E01**: recalculate the hash of the whole disk and compare it with the one recorded at acquisition (File Info → Integrity Check).
  - **Find Deleted Folders** recovers folders and files from quick-formatted FAT and exFAT drives.
  - Deleted files are marked when their content may be wrong, for example when another file has overwritten them. If part of an image cannot be read, ICE shows an error or a notice instead of leaving it out silently.
  - NTFS files show all eight timestamps, and encrypted files and volumes are marked.
- **Search the whole disk image**
  - Find files by name or path, and list files whose content does not match their extension.
  - Search the contents of the whole disk, including unallocated space, and see which file each match belongs to.
  - **Timeline**: every file time in order, with a date range.
  - Select several files or folders and export them as one ZIP with MD5 and SHA-256 hashes. Results can be saved as CSV.
- **YARA rules**
  - Scan the open file, or the files in a disk image, with the official YARA-X engine. Open rule files or type a rule directly. A match means the rule's conditions were met, not that the file is malware.
- **Notes, bookmarks and reports**
  - Write case notes in a floating window, and bookmark files or byte ranges with comments.
  - Export a report (HTML, printable to PDF) or a CSV table, or save your work to a file and continue later.
  - Notes and bookmarks are kept in this browser, so you can continue after a crash. They are never uploaded, and you can turn this off in Settings.
- **Better search in files**
  - Text search now covers UTF-8, UTF-16LE, CP949 and CP1252 at once, and hex search accepts wildcards (`4D ?? 5A`). Matches are listed with the surrounding content, and you can continue past the first 1,000.
- **New layout**
  - The file list of a disk image is on top, with the hex, text and analysis views of the open file below. Tools on the right are grouped into **Search**, **Convert** and **Notes** tabs.
  - The **Explorer** lists every file you open. Closing a tab keeps the file there, so you can click it to open it again. Right-click a tab to close the others or close all.
  - You can open several files at once, and choose local time or UTC in Settings.
- **Simpler settings**
  - Photos, PNG files and Windows executables are always analyzed, so the switches for analysis engines and panels are gone. Executable (PE) analysis no longer needs to be turned on.
- **Text view**
  - Read any file as text in UTF-8, UTF-16, CP949 or Windows-1252. Text you select is also selected in the hex view.
- **Maps no longer load by themselves** ([#27](https://github.com/ParkJeongKyun/ICE/issues/27))
  - A photo's coordinates are sent to OpenStreetMap only after you click **Show Map**. To load maps automatically as before, turn it on in Settings.
- **More reliable photo and hex results**
  - EXIF tags that were silently left out (unknown tags, or tags stored in an unusual type) are now listed, which also restores GPS for some phones. EXIF in WebP and AVIF photos is read too.
  - A photo with empty or invalid GPS values no longer points to a wrong place on the map, and damaged EXIF is reported as damaged instead of "Nothing found".
  - One badly damaged photo no longer stops the analysis of the photos opened after it.
  - Switching to a file that can no longer be read shows blank cells instead of the previous file's bytes.
  - Fixed OLE dates that could be one second early, PE certificate offsets, and `0x` input in the hex converter.
- **Privacy Policy updated**
  - It now covers the map change and the notes and bookmarks kept in your browser, and states that ICE does not use the camera or microphone.
- **AI agents (WebMCP)**
  - New tool `ice_disk_search`: find files by name in a disk image or build a timeline.

ICE is not a certified forensic tool. Check important results with another tool; see [Accuracy and Limits](https://docs.ice-forensic.com/en/ice/guide#accuracy-and-limits) for what was tested and what is not supported.

<details>
<summary>한국어</summary>

- **새 디스크 엔진과 더 많은 파일시스템** ([#26](https://github.com/ParkJeongKyun/ICE/issues/26))
  - 디스크 이미지를 널리 사용되는 공개 포렌식 도구로 읽습니다. 파티션과 파일시스템은 The Sleuth Kit, E01은 libewf를 사용하며, 모두 브라우저 안에서 실행됩니다.
  - exFAT, ext2·3·4(리눅스), HFS+와 APFS(Mac), UFS, CD(ISO 9660)를 지원합니다. XFS, Btrfs, Ex01은 아직 지원하지 않습니다.
  - **E01 무결성 검증**: 디스크 전체의 해시를 다시 계산해 획득 시 기록된 값과 비교합니다(파일 정보 → 무결성 검증).
  - **삭제된 폴더 검색**: 빠른 포맷한 FAT·exFAT 드라이브에서 폴더와 파일을 찾습니다.
  - 삭제된 파일의 내용이 원본과 다를 수 있으면(다른 파일이 덮어쓴 경우 등) 표시합니다. 이미지에서 읽지 못한 곳이 있으면 조용히 빼지 않고 오류나 안내로 알립니다.
  - NTFS 파일의 시각 8가지를 모두 보여 주고, 암호화된 파일과 볼륨을 표시합니다.
- **디스크 이미지 전체 검색**
  - 이름이나 경로로 검색하고, 확장자와 내용이 다른 파일을 골라 볼 수 있습니다.
  - 비할당 영역을 포함한 디스크 전체의 내용을 검색하고, 결과가 어느 파일의 것인지 보여 줍니다.
  - **타임라인**: 모든 파일의 시각을 순서대로 보고 기간을 좁힐 수 있습니다.
  - 파일과 폴더를 여러 개 골라 MD5·SHA-256과 함께 ZIP 하나로 내보냅니다. 검색 결과는 CSV로 저장할 수 있습니다.
- **YARA 규칙**
  - 열린 파일이나 디스크 이미지 안의 파일을 공식 YARA-X 엔진으로 검사합니다. 규칙 파일을 열거나 직접 입력할 수 있습니다. 일치는 규칙의 조건에 맞는다는 뜻이며, 악성코드라는 뜻은 아닙니다.
- **메모·북마크와 보고서**
  - 떠 있는 창에 사건 메모를 적고, 파일이나 바이트 범위를 메모와 함께 북마크합니다.
  - 보고서(HTML, 인쇄해서 PDF로 저장 가능)와 CSV 표로 내보내거나, 파일로 저장해 나중에 이어서 할 수 있습니다.
  - 메모와 북마크는 이 브라우저에 저장되어 갑자기 꺼져도 이어서 할 수 있습니다. 어디로도 올리지 않으며, 설정에서 끌 수 있습니다.
- **파일 안 검색 개선**
  - 텍스트는 UTF-8, UTF-16LE, CP949, CP1252를 한꺼번에 찾고, Hex는 와일드카드(`4D ?? 5A`)를 쓸 수 있습니다. 결과가 앞뒤 내용과 함께 목록으로 나오고, 1,000개가 넘으면 이어서 찾을 수 있습니다.
- **새 화면 구성**
  - 위에는 디스크 이미지의 파일 목록, 아래에는 연 파일의 헥스·텍스트·분석 결과가 표시됩니다. 오른쪽 도구는 **검색**, **변환**, **메모** 탭으로 묶었습니다.
  - **탐색기**에 연 파일이 모두 나옵니다. 탭을 닫아도 남아 있어서, 누르면 다시 열립니다. 탭을 오른쪽 클릭하면 다른 탭이나 모든 탭을 한 번에 닫을 수 있습니다.
  - 파일을 여러 개 한꺼번에 열 수 있고, 설정에서 시간대를 현지 시각이나 UTC로 고를 수 있습니다.
- **설정 정리**
  - 사진, PNG, Windows 실행 파일을 항상 분석하므로 분석 엔진과 패널을 켜고 끄는 설정을 없앴습니다. 실행 파일(PE) 분석을 따로 켜지 않아도 됩니다.
- **텍스트 보기**
  - 모든 파일을 UTF-8, UTF-16, CP949, Windows-1252 텍스트로 볼 수 있습니다. 선택한 텍스트는 헥스에서도 같은 바이트가 선택됩니다.
- **지도를 저절로 불러오지 않음** ([#27](https://github.com/ParkJeongKyun/ICE/issues/27))
  - **지도 보기**를 눌러야 사진의 좌표가 OpenStreetMap으로 전송됩니다. 예전처럼 자동으로 보려면 설정에서 켜세요.
- **사진 분석과 헥스 뷰어의 정확도 개선**
  - 말없이 빠지던 EXIF 태그(모르는 태그, 규격과 다른 종류로 적힌 태그)를 모두 보여 줍니다. 일부 휴대폰 사진의 GPS도 이제 나옵니다. WebP와 AVIF 사진의 EXIF도 읽습니다.
  - GPS 값이 비었거나 잘못된 사진이 지도에서 엉뚱한 곳을 가리키지 않고, 손상된 EXIF는 "발견된 정보 없음"이 아니라 손상으로 알립니다.
  - 심하게 망가진 사진 하나 때문에 그 뒤에 연 사진까지 분석하지 못하던 문제를 고쳤습니다.
  - 더는 읽을 수 없는 파일의 탭으로 바꾸면 앞 파일의 바이트가 남지 않고 빈칸으로 보입니다.
  - 1초 이르게 나올 수 있던 OLE 날짜, PE 인증서의 위치, 16진수 변환의 `0x` 입력을 고쳤습니다.
- **개인정보 처리방침 갱신**
  - 지도 변경과 브라우저에 저장하는 메모·북마크를 적고, 카메라와 마이크를 쓰지 않는다고 밝혔습니다.
- **AI 에이전트(WebMCP)**
  - 새 도구 `ice_disk_search`: 디스크 이미지에서 이름으로 찾거나 타임라인을 만듭니다.

ICE는 공인된 인증을 받은 포렌식 도구가 아닙니다. 중요한 결과는 다른 도구로도 확인하세요. 무엇을 시험했고 무엇을 지원하지 않는지는 [엔진과 신뢰도](https://docs.ice-forensic.com/ko/ice/guide/accuracy)에 있습니다.

</details>

---

Issues: #26, #27
