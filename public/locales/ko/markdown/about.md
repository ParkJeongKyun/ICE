# 현재 버전 : {{APP_VERSION}}

# 소개

**설치 없이 브라우저에서 사용하는 디지털 포렌식 도구**입니다. 파일은 서버로 업로드되지 않습니다.

| 대상 | 기능 |
| --- | --- |
| 모든 파일 | 헥스·텍스트 뷰어, 검색, 데이터 검사, 해시, YARA |
| 디스크 이미지 (dd, E01) | 파일시스템 탐색, 삭제된 파일, 전체 검색, 타임라인, 내보내기 |
| ZIP (오피스 문서, APK 포함) | 안의 파일 보기, 검색, CRC 확인 |
| 사진, PNG | EXIF, GPS, 텍스트 청크(AI 프롬프트) |
| 실행 파일 (EXE, DLL) | 헤더, 섹션, 임포트·익스포트, 서명 |
| 결과 정리 | 메모, 북마크, 보고서(HTML, CSV) |

# 분석 엔진과 신뢰도

해석은 널리 사용되는 공개 엔진이 담당합니다. 모두 브라우저 안에서 실행되며, 파일을 읽기만 합니다.

| 기능 | 엔진 | 버전 |
| --- | --- | --- |
| 파티션, 파일시스템, 삭제된 파일 | The Sleuth Kit (Autopsy의 기반 엔진) | 4.15.0 |
| E01 | libewf | 20140817 |
| YARA | YARA-X (VirusTotal 공식) | 1.25.0 |
| ZIP | zip.js | 2.31.1 |
| EXIF, PE | go-exif, saferwall/pe | 3.0.1, 1.6.5 |

결과는 공개된 정답 이미지와 다른 도구로 대조했습니다.

| 비교 기준 | 규모 | 결과 |
| --- | --- | --- |
| NIST Hacking Case, DFTT 정답 | 이미지 6개 | 일치 (FAT에서 단편화된 뒤 삭제된 파일 3개는 복구 불가) |
| dissect (독립적인 포렌식 도구) | Windows 파일 9만 1천여 개의 MD5 | 212개 외 일치. 212개는 7-Zip의 결과와 일치 |
| 리눅스 커널 | ext4 항목 10만여 개 | 일치 |
| 공식 YARA-X | 규칙 14개, 파일 696개 | 일치 |

- 내용이 원본과 다를 수 있으면 **덮어쓰기됨**, **위치 추정**, **내용 불확실**로 표시합니다.
- 공인 인증을 받은 도구는 아닙니다. 중요한 결과는 다른 도구로도 확인하세요.
- 전체 검증 결과와 한계: [엔진과 신뢰도](https://docs.ice-forensic.com/ko/ice/guide/accuracy)

# [사용법](https://docs.ice-forensic.com/ko/ice/guide)

그림과 표로 정리한 설명서가 문서 사이트에 있습니다.

## 👨‍💻 [개발자](/ko/about)

사이트 개발자 **균**입니다.
사이트를 방문해주셔서 진심으로 감사합니다.

누군가에게 작은 도움이 되면 좋겠네요.
늘 건강하고 행복하세요 :)

# 🤖 AI 에이전트 연결 (실험 기능)

Chrome 149 이상에서 AI 에이전트가 ICE의 분석 도구를 사용할 수 있습니다. ([WebMCP](https://developer.chrome.com/docs/ai/webmcp))

```bash
claude mcp add -s user chrome-devtools -- npx chrome-devtools-mcp@latest --categoryExperimentalWebmcp
```

Claude Code를 다시 시작한 뒤 "www.ice-forensic.com 열고 사진.jpg 올려서 촬영 정보와 위치 알려줘"처럼 요청합니다. 파일은 Claude Code를 실행한 폴더 안에 있어야 합니다.

| 도구 | 내용 |
| --- | --- |
| 파일 | 형식, 헥스, 검색, 문자열, 해시, EXIF·PNG·PE |
| 디스크 이미지 | 폴더 목록(삭제된 파일 포함), E01 획득 정보, 파일 이름 검색, 타임라인 |

어떤 도구도 파일을 변경하지 않으며, 에이전트가 요청한 결과만 전달됩니다. ([개인정보 처리방침](/ko/privacy))

# 사용 예시 화면

## PC 버전

![PC 버전 샘플 이미지](/images/sample/sample.webp)

## 모바일 버전

![모바일 버전 샘플 이미지](/images/sample/sample_mobile.webp)

## 📝 [릴리즈 노트](https://github.com/ParkJeongKyun/ICE/releases)

v2026.03.18까지의 기록은 [문서 사이트](https://docs.ice-forensic.com/ko/ice/release)에 있습니다.

## 🛠️ 기술 스택

- Typescript
- Javascript
- Go
- React
- Next.js
- WebAssembly
- WebMCP

## 💻 소스 코드

- [Github](https://github.com/ParkJeongKyun/ICE)

## 📒 도움받은 사이트

사이트 개발에 도움을 준 사이트 및 라이브러리입니다. 감사합니다!

라이선스 전문: [화면](/licenses/web.txt), [파일 형식·사진·PE 엔진](/licenses/go-engines.txt), 디스크 이미지 엔진과 YARA는 아래 목록에 있습니다.

- [SVG REPO - 무료 아이콘](https://www.svgrepo.com/)
- [Pixabay - 무료 사진](https://pixabay.com/)
- [React Bits - 인터랙티브 웹 UI](https://github.com/DavidHDev/react-bits)
- [Next.js - React 기반 풀스택 웹 프레임워크](https://nextjs.org/)
- [React - UI 구축을 위한 JavaScript 라이브러리](https://react.dev/)
- [styled-components - CSS-in-JS 스타일링 라이브러리](https://styled-components.com/)
- [next-intl - Next.js 국제화 라이브러리](https://next-intl-docs.vercel.app/)
- [heic2any - HEIC/HEIF 이미지 변환 라이브러리](https://www.npmjs.com/package/heic2any)
- [utif - TIFF 이미지 디코더/인코더 라이브러리](https://www.npmjs.com/package/utif)
- [react-dropzone - 파일 드래그앤드롭 라이브러리](https://react-dropzone.js.org/)
- [zip.js - ZIP 읽기 라이브러리](https://github.com/gildas-lormeau/zip.js)
- [idb - IndexedDB 라이브러리](https://github.com/jakearchibald/idb)
- [hash-wasm - WebAssembly 기반 해시 계산 라이브러리](https://www.npmjs.com/package/hash-wasm)
- [h2non/filetype - 파일 타입 감지 라이브러리 (Go)](https://github.com/h2non/filetype)
- [Go Exif - GoLang Exif 분석 라이브러리](https://pkg.go.dev/github.com/dsoprea/go-exif/v3)
- [saferwall/pe - 실행 파일(PE) 분석 라이브러리 (Go)](https://github.com/saferwall/pe)
- [The Sleuth Kit](https://www.sleuthkit.org/), [libewf](https://github.com/libyal/libewf-legacy), [wimlib](https://wimlib.net/), [Mbed TLS](https://github.com/Mbed-TLS/mbedtls) - 디스크 이미지 엔진 ([라이선스](/licenses/disk-engine.txt))
- [YARA-X - YARA 규칙 엔진](https://github.com/VirusTotal/yara-x) ([라이선스](/licenses/yara-x.txt))
- [Leaflet - JavaScript 지도 라이브러리](https://leafletjs.com/)
- [OpenStreetMap - 지도 데이터](https://www.openstreetmap.org/)
- [Nominatim - 오픈소스 Geocoding](https://nominatim.org/)
- [react-resizable-layout - React 리사이즈 가능한 레이아웃 라이브러리](https://www.npmjs.com/package/react-resizable-layout)
- [Floating UI - 툴팁 및 팝오버 포지셔닝 라이브러리](https://floating-ui.com/)
- [React Markdown](https://github.com/remarkjs/react-markdown), [remark-gfm](https://github.com/remarkjs/remark-gfm) - 마크다운 렌더러
- [mitt - 경량 이벤트 에미터](https://github.com/developit/mitt)
- [Day.js - 날짜/시간 처리 라이브러리](https://day.js.org/)
- [Google Analytics - 웹 로그 분석 서비스](https://analytics.google.com/analytics/web/)
- [ipinfo.io - IP 주소 정보 조회 API](https://ipinfo.io)

# [개인정보 처리방침](/ko/privacy)

# 문의

버그 제보와 문의는 이메일이나 [GitHub Issues](https://github.com/ParkJeongKyun/ICE/issues)로 보내 주세요.

- [dbzoseh84@gmail.com](mailto:dbzoseh84@gmail.com)
