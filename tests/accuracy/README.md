# 정확도 시험

정답이 공개된 자료로 ICE의 결과를 채점합니다. 자료가 커서(풀면 약 6GB) 저장소에는 없고 CI에서도 돌지 않습니다.
해석 코드나 디스크 엔진을 고쳤으면 배포하기 전에 돌립니다.

## 디스크 이미지

```sh
node tests/accuracy/answers.mjs <이미지가 든 폴더>
```

[DFTT](https://dftt.sourceforge.net/)의 1, 6, 7, 9, 10번 이미지와 [NIST Hacking Case](https://cfreds-archive.nist.gov/Hacking_Case.html)의
출제자가 공개한 MD5·파티션 위치와 비교합니다. (압축을 풀어 한 폴더에 두면 됨, 없는 것은 건너뜀)

엔진(`engine/disk`)을 고치거나 라이브러리를 올렸으면 앞뒤의 결과를 비교합니다.

```sh
node tests/accuracy/disk.mjs --md5 case.E01 case.E02 > new.jsonl   # 모든 항목과 내용의 MD5
node tests/accuracy/disk.mjs --lost usb.dd > lost.jsonl            # 빈 자리에서 지워진 폴더까지 찾아서
```

찾기 창에서 저장한 CSV의 NTFS 시각 8가지는 디스크의 원본 바이트와 비교합니다. (설정의 시간대를 UTC로 두고 저장)

```sh
python3 tests/accuracy/mft_times.py case.E01 63 case.E01-search.csv '파티션 1 · NTFS'
```

## 리눅스, Mac, BSD, CD

운영체제로 마운트해서 본 것과 비교합니다. (`tests/accuracy/mounted.py`의 설명대로, ext와 CD는 도커의 리눅스에서, HFS+와 APFS는 macOS에서)

- 실제 이미지: 라즈베리파이 OS Lite, Debian 12 nocloud, FreeBSD 15.1 mini-memstick·bootonly, Alpine standard
- 지워진 파일: [NIST Deleted File Recovery](https://cfreds-archive.nist.gov/dfr-test-images.html) (내용의 512바이트마다 파일 이름이 적혀 있어 되살린 것이 그 파일의 것인지 알 수 있음)

## BitLocker

[cryptsetup의 시험 이미지](https://gitlab.com/cryptsetup/cryptsetup/-/blob/main/tests/bitlk-images.tar.xz)를 암호와 복구 키로 풀어, 볼륨 전체를 함께 든 정답(SHA-256)과 비교합니다.
사용 중인 공간만 암호화한 이미지(`eow`, `clearkey`)는 암호화한 자리를 적은 표가 지워져 있어 `usedOnly`로 거절하는 것이 맞습니다.

```sh
node tests/accuracy/bitlocker.mjs <풀어 둔 폴더>
```

## Windows 11

공개된 [Magnet Virtual Summit 2023 CTF](https://www.stark4n6.com/2023/03/magnet-virtual-summit-2023-ctf-windows.html)의 `PC-MUS-001.E01`(52.6GB, 22H2)은 앞 엔진으로 모두 확인했고, 지금 엔진으로는 폴더 몇 개만 확인했습니다.
