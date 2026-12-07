- **Disk image explorer** ([#23](https://github.com/ParkJeongKyun/ICE/issues/23))
  - Open a disk image (raw/dd or E01) and it is added to the new **Explorer** in the left panel, where you can browse its partitions, folders and files, much like FTK Imager. Nothing is uploaded; only the parts you open are read on your device.
  - Turn this off in Settings ("Add disk images to the Explorer automatically") to add images yourself with the **Add to Explorer** button shown above the hex view. A disk image found inside another image is never added automatically; use the same button at the end of its path.
  - Supports MBR (including extended partitions), GPT and volume images, with FAT12/16/32 and NTFS. exFAT and ext partitions are recognized and shown as not yet supported.
  - Deleted files are listed too: deleted FAT entries (with their long names restored where possible) and NTFS records still in the MFT, including orphans under `$OrphanFiles`.
  - E01: split images (E01, E02…) are supported. Open the other parts and they join the same image, or click **Add Remaining Files** in the Explorer. The case number, examiner, acquisition time and the MD5 recorded at acquisition are shown.
  - Pick a folder to see a sortable **file list** with sizes, modified/created/accessed times and MFT numbers. Open a file to analyze it in a new tab with the existing hex, EXIF and PE tools, or download it.
  - AI agents (WebMCP) can browse disk images too: `ice_disk_add`, `ice_disk_list`, `ice_disk_open`.
  - Disk work runs in its own background worker, so opening, searching and analyzing other files are not blocked.
- **Fewer pop-ups when opening files** ([#24](https://github.com/ParkJeongKyun/ICE/issues/24))
  - The "tab created" notice is gone. The analysis status now appears in the **Analysis** row of File Info, and a notice appears only when a slow analysis finds something.
- **Privacy Policy updated** ([#25](https://github.com/ParkJeongKyun/ICE/issues/25))
  - It now states that, with the map setting on (the default), opening a photo with location data sends its coordinates to OpenStreetMap, and it covers disk images, AI agent tools and browser storage.
  - It also describes the error and connection diagnostics ICE BOARD now sends to fix failed or dropped online games. Only non-identifying values are sent, never IP addresses, room numbers, names or chat.

<details>
<summary>한국어</summary>

- **디스크 이미지 탐색기** ([#23](https://github.com/ParkJeongKyun/ICE/issues/23))
  - 디스크 이미지(raw/dd, E01)를 열면 왼쪽의 새 **탐색기**에 들어가, FTK Imager처럼 파티션·폴더·파일을 둘러볼 수 있습니다. 이미지를 어디에도 올리지 않고, 연 부분만 기기 안에서 읽습니다.
  - 설정의 "디스크 이미지를 열면 탐색기에 자동으로 추가"를 끄면, 헥스 뷰어 위에 보이는 **탐색기에 추가** 단추로 직접 넣을 수 있습니다. 이미지 안에서 꺼낸 디스크 이미지는 자동으로 넣지 않고, 경로 끝의 같은 단추로 넣습니다.
  - MBR(확장 파티션 포함), GPT, 파티션 표 없는 볼륨과 FAT12/16/32, NTFS를 지원합니다. exFAT·ext 파티션은 알아보고 아직 지원하지 않는다고 표시합니다.
  - 지워진 파일도 보여 줍니다. FAT의 삭제 항목은 가능하면 긴 이름까지 되살리고, NTFS는 MFT에 남은 항목과 상위 폴더를 알 수 없는 고아 파일(`$OrphanFiles`)을 보여 줍니다.
  - E01: 나뉜 이미지(E01, E02…)를 지원합니다. 나머지 파일을 열면 같은 이미지에 붙고, 탐색기의 **나머지 파일 추가**로 한꺼번에 고를 수도 있습니다. 사건 번호·조사관·취득 시각과 취득 당시 MD5를 보여 줍니다.
  - 폴더를 고르면 크기, 수정·만든·접근 시각, MFT 번호를 정렬해 볼 수 있는 **파일 목록**이 나옵니다. 파일을 열면 새 탭에서 기존 헥스·EXIF·PE 분석을 그대로 쓸 수 있고, 내려받을 수도 있습니다.
  - AI 에이전트(WebMCP)도 디스크 이미지를 둘러볼 수 있습니다: `ice_disk_add`, `ice_disk_list`, `ice_disk_open`.
  - 디스크 작업은 별도의 백그라운드 워커에서 돌아, 다른 파일을 열거나 검색·분석하는 것을 막지 않습니다.
- **파일을 열 때 뜨던 알림 정리** ([#24](https://github.com/ParkJeongKyun/ICE/issues/24))
  - "탭이 생성되었습니다" 알림을 없앴습니다. 분석 상태는 파일 정보 칸의 **분석** 줄에 보이고, 오래 걸린 분석에서 정보를 찾았을 때만 알림을 띄웁니다.
- **개인정보 처리방침 갱신** ([#25](https://github.com/ParkJeongKyun/ICE/issues/25))
  - 지도 설정이 켜져 있으면(기본값) 위치 정보가 있는 사진을 열 때 좌표가 OpenStreetMap으로 전송된다는 점을 정확히 적고, 디스크 이미지·AI 에이전트 도구·브라우저 저장소 내용을 추가했습니다.
  - ICE BOARD가 온라인 대전 연결 실패와 끊김을 고치려고 보내는 오류·연결 진단 값도 적었습니다. 개인을 알 수 없는 값만 보내고, IP 주소·방 번호·이름·채팅은 보내지 않습니다.

</details>

---

Issues: #23, #24, #25
