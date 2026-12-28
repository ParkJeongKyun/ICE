- **BitLocker**
  - Unlock BitLocker volumes with the password or the 48-digit recovery key, BitLocker To Go included. Browsing, searching and exporting then work as on any other volume.
  - The key is never saved. The report records only how the volume was unlocked.
  - If only the used space is encrypted, deleted files are marked **content uncertain**.
  - Not supported: volumes protected only by a TPM or a `.BEK` file, and volumes acquired while the whole volume was being encrypted or decrypted.
- **AI agent tools (WebMCP, experimental)**
  - New: content search of a whole disk, YARA, E01 integrity check, search for folders from before a format, and bookmarks. Notes written by the AI start with `[AI]`.
- **Fixed**
  - Opening some volumes could hang.
  - Damaged folder sizes on ext, UFS and CD images could take very long or use too much memory.
  - The note about a damaged start of a volume no longer appears when another part of the E01 is damaged.

BitLocker was checked against public test images, not yet against a real Windows system disk. ICE is not a certified tool. Check important results with another tool. ([Accuracy and Limits](https://docs.ice-forensic.com/en/ice/guide#accuracy-and-limits))

<details>
<summary>한국어</summary>

- **BitLocker**
  - 암호나 48자리 복구 키로 BitLocker 볼륨의 잠금을 해제 (BitLocker To Go 포함). 이후 탐색, 검색, 내보내기는 일반 볼륨과 같음
  - 키는 저장하지 않고, 보고서에는 해제 방법만 기록
  - 사용 중인 공간만 암호화한 볼륨의 삭제된 파일은 **내용 불확실**로 표시
  - 미지원: TPM이나 `.BEK` 파일로만 보호된 볼륨, 전체를 암호화하거나 해제하던 중에 획득한 볼륨
- **AI 에이전트 도구 (WebMCP, 실험 기능)**
  - 디스크 전체의 내용 검색, YARA, E01 무결성 검증, 포맷 이전 폴더 검색, 북마크 추가. AI가 쓴 메모는 `[AI]`로 시작
- **수정**
  - 일부 볼륨을 열 때 멈추던 문제
  - 폴더 크기가 손상된 ext, UFS, CD 이미지에서 오래 걸리거나 메모리를 많이 쓰던 문제
  - E01의 다른 부분이 손상되었는데 볼륨의 시작 부분이 손상되었다고 안내하던 문제

BitLocker는 공개 시험 이미지로 확인했고, 실제 Windows 설치 디스크로는 아직 확인하지 못했습니다. ICE는 공인 인증을 받은 도구가 아닙니다. 중요한 결과는 다른 도구로도 확인하세요. ([엔진과 신뢰도](https://docs.ice-forensic.com/ko/ice/guide/accuracy))

</details>
