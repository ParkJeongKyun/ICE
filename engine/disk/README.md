# 디스크 엔진

디스크 이미지의 해석은 오래 쓰인 공개 도구가 맡고, ICE는 화면에 필요한 규칙만 가집니다.

| 하는 일                                    | 쓰는 것                                      |
| ------------------------------------------ | -------------------------------------------- |
| 파티션 표, 파일시스템, 지워진 파일 찾기    | The Sleuth Kit 4.15.0                        |
| E01 (나뉜 E01, 압축, 취득 정보)            | libewf 20140817                              |
| Windows 시스템 파일 압축(WOF) 풀기         | wimlib 1.14.5 (XPRESS·LZX를 푸는 파일만)     |
| BitLocker 잠금 해제                        | The Sleuth Kit, Mbed TLS 3.6.5 (AES·SHA-256) |
| 위의 것을 브라우저에 연결                  | `engine.cpp` (해석하지 않고 값을 꺼내 줌)    |
| 덮어써짐·위치 추정·내용 불확실, 이름, 훑기 | `src/workers/disk` (TypeScript, 단위 테스트) |

`tsk.patch`는 The Sleuth Kit에서 찾은 결함을 고친 것입니다. (자리마다 `ICE:`로 이유를 적음)

- ext: 지운 폴더가 있으면 고아 파일을 하나도 찾지 못함, 1970년 전과 2106년 뒤의 시각, ext2·3의 나노초와 만든 시각
- ext2·3, UFS: 아주 큰 빈 구간이 있는 파일에서 끝없이 돎, 망가진 폴더 크기 (볼륨보다 크거나 128MB를 넘으면 오류)
- UFS2: 만든 시각을 읽지 않음
- HFS+: 노드 끝에 놓인 폴더를 열지 못함
- APFS: 망가진 키를 만나면 오류가 아니라 프로그램 전체가 끝남
- CD: Rock Ridge의 긴 이름을 목록에 쓰지 않음, 이름 길이가 짝수면 놓침, 망가진 항목으로 끝없이 되풀이, 망가진 폴더 크기 (128MB까지)
- BitLocker: 공식으로는 Windows에서만 지원하는 기능이라 다른 환경에서는 모든 암호를 틀렸다고 함, BitLocker To Go를 알아보지 못함, 망가진 정보(옮겨 둔 앞부분의 크기, 키의 길이)로 끝없이 돌거나 메모리 밖을 읽음

YAFFS2는 빼고 빌드합니다. (다른 볼륨을 YAFFS2인지 알아보다 끝나지 않음)

## BitLocker

잠금을 풀면 `engine.cpp`가 그 파티션의 자리만 복호화해 읽어 주므로, 디스크의 위치와 그 위의 기능(트리, 검색, 타임라인)은 그대로입니다.

- 이미지 해시는 이미지에 적힌 그대로(암호화된 채)로 계산합니다. (`ice_stored`)
- BitLocker 정보가 있는 곳과 옮겨 둔 볼륨 앞부분은 0으로 읽힙니다. (리눅스 커널, libbde와 같음)
- 사용 중인 공간만 암호화한 볼륨은 블록마다 암호화했는지 적은 표(FVE-EOW)를 읽어, 아직 평문인 블록은 그대로 읽습니다. The Sleuth Kit은 이 표를 보지 않으므로 `engine.cpp`가 [libbde의 형식 문서](https://github.com/libyal/libbde)대로 읽습니다. 표를 읽지 못하면 열지 않습니다.
- 그 표는 파일이 없던 블록도 암호화한 것으로 적습니다. (Windows 11 이미지에서 확인) 그래서 모두 0인 섹터는 0으로 읽고, 삭제된 파일에는 '내용 불확실'을 붙입니다.
- 표가 없는 볼륨도 512곳을 짚어 보아 암호화되지 않은 자리가 있으면 같은 표시를 붙입니다. (모두 0인 섹터는 암호화한 값일 수 없음)
- 전체를 암호화하거나 해제하던 중인 볼륨은 열지 않습니다.
- 키는 메모리에만 둡니다. 엔진이 다시 시작되면 그 키로 다시 풉니다.

## 다시 만들기

```sh
cd engine/disk && ./build.sh ice_tsk_<날짜>   # 처음에는 emscripten까지 받아 몇 분
```

- 소스는 버전과 SHA-256을 고정해 받습니다. `public/js`에 `.js`가, `public/wasm`에 `.wasm`이, `public/licenses`에 라이선스 파일이 생깁니다.
- 배포한 엔진을 고치면 이름의 날짜를 바꾸고 `src/constants/wasm.ts`의 두 경로도 바꿉니다. (브라우저가 옛 파일을 쓰지 않게)
- 스레드를 쓰지 않습니다. GitHub Pages에서는 SharedArrayBuffer를 쓸 수 없습니다.

## 라이브러리를 올릴 때

1. `build.sh`의 버전과 검사값을 바꿔 빌드합니다.
2. `npx vitest run tests/unit/diskEngine.test.ts tests/unit/bitlocker.test.ts`와 `npx playwright test --project=e2e disk bitlocker`를 돌립니다.
3. `node tests/accuracy/disk.mjs --md5 <이미지>`의 결과를 앞 버전과 비교합니다.

## 라이브러리가 하지 않아 ICE가 채우는 것

- The Sleuth Kit은 WOF로 압축된 파일을 0으로 보여 줍니다. → `wof.ts`가 조각을 찾아 wimlib으로 풉니다.
- The Sleuth Kit은 exFAT 시각의 시간대를 보지 않습니다. → `engine.cpp`가 값을 함께 주고 `volume.ts`가 맞춥니다.
- libewf는 뒤쪽 조각이 빠진 E01도 그냥 엽니다. → `ewf.ts`가 먼저 확인합니다.
- 다르게 포맷한 FAT·exFAT에서 되찾은 파일은 내용이 틀릴 수 있습니다. → `lost.ts`가 내용의 형식이 이름과 맞는 것만 표시 없이 둡니다.
