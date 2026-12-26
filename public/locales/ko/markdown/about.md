# 현재 버전 : {{APP_VERSION}}

# 소개

✨ 이 웹앱은 **설치 없이 바로 사용**할 수 있으며,
**개인정보나 파일이 서버에 업로드되지 않는**
**정적 디지털 포렌식 웹 애플리케이션**입니다.

---

- 브라우저에서 동작하는 서버리스 정적 웹앱입니다. ❄️
- 파일을 열어도 서버에 저장되거나 업로드되지 않습니다.
- 헥스 뷰어, EXIF·PE 분석, 디스크 이미지(dd·E01) 탐색과 검색, 야라 규칙 검사, 해시 계산, 메모와 보고서를 지원합니다.
- 공인된 인증을 받은 도구는 아닙니다. 중요한 결과는 다른 도구로도 확인하세요. ([정확도와 한계](https://docs.ice-forensic.com/ko/ice/guide/accuracy))
- 꾸준히 업데이트 예정이니 많은 관심 부탁드립니다!
- 버그 발생시 [dbzoseh84@gmail.com](mailto:dbzoseh84@gmail.com)으로 연락해주시면 감사하겠습니다 :)

# [사용법](https://docs.ice-forensic.com/ko/ice/guide)

상단의 "사용법" 링크를 클릭해 자세한 사용법을 확인하세요.

## 👨‍💻 [개발자](/ko/about)

사이트 개발자 **균**입니다.
사이트를 방문해주셔서 진심으로 감사합니다.

누군가에게 작은 도움이 되면 좋겠네요.
늘 건강하고 행복하세요 :)

# 🤖 AI 에이전트 연결 (실험 기능)

Chrome에서는 AI 에이전트가 ICE에 열어 둔 파일을 직접 분석할 수 있도록 분석 도구를 제공합니다 ([WebMCP](https://developer.chrome.com/docs/ai/webmcp)).

- 열린 파일 목록과 실제 형식, 헥스 보기, 텍스트·헥스 검색, EXIF·PNG·PE 분석 결과, 문자열 추출, 해시, 헥스 뷰어 위치 표시
- 디스크 이미지(dd·E01) 탐색: 파티션과 폴더 목록(지워진 파일 포함), E01 취득 정보, 안의 파일을 탭으로 열어 분석
- 이미지 전체에서 이름으로 찾기, 확장자와 내용이 다른 파일, 타임라인
- 화면 이동, 탐색기 추가, 파일 열기 외에는 모두 읽기 전용이며, 에이전트가 요청한 분석 결과만 연결한 에이전트에 전달됩니다 ([개인정보 처리방침](/ko/privacy))

**Claude Code에서 사용하기**

```bash
claude mcp add -s user chrome-devtools -- npx chrome-devtools-mcp@latest --categoryExperimentalWebmcp
```

Claude Code를 다시 시작한 뒤 "www.ice-forensic.com 열고 사진.jpg 올려서 촬영 정보와 위치 알려줘"처럼 요청하면 됩니다.

- Chrome 149 이상에서 동작하는 실험 기능이라 바뀌거나 중단될 수 있습니다.
- 에이전트가 올릴 파일은 Claude Code를 실행한 폴더 안에 있어야 합니다.
- PE(실행 파일) 분석 결과는 설정에서 PE 엔진을 켜야 사용할 수 있습니다.

# 사용 예시 화면

## PC 버전

![PC 버전 샘플 이미지](/images/sample/sample.webp)

## 모바일 버전

![모바일 버전 샘플 이미지](/images/sample/sample_mobile.webp)

## 📝 [릴리즈 노트](https://github.com/ParkJeongKyun/ICE/releases)

릴리즈 노트는 위 "릴리즈 노트" 링크에서 확인하실 수 있습니다. (v2026.03.18까지의 기록은 [문서 사이트](https://docs.ice-forensic.com/ko/ice/release))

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

라이선스 전문: [화면](/licenses/web.txt), [파일 형식·사진·PE 엔진](/licenses/go-engines.txt), 디스크 이미지 엔진과 야라는 아래 목록에 있습니다.

- [SVG REPO - 무료 아이콘](https://www.svgrepo.com/)
- [Pixabay - 무료 사진](https://pixabay.com/)
- [React Bits - 인터렉티브 웹 UI](https://github.com/DavidHDev/react-bits)
- [Next.js - React 기반 풀스택 웹 프레임워크](https://nextjs.org/)
- [React - UI 구축을 위한 JavaScript 라이브러리](https://react.dev/)
- [styled-components - CSS-in-JS 스타일링 라이브러리](https://styled-components.com/)
- [next-intl - Next.js 국제화 라이브러리](https://next-intl-docs.vercel.app/)
- [heic2any - HEIC/HEIF 이미지 변환 라이브러리](https://www.npmjs.com/package/heic2any)
- [utif - TIFF 이미지 디코더/인코더 라이브러리](https://www.npmjs.com/package/utif)
- [react-dropzone - 파일 드래그앤드롭 라이브러리](https://react-dropzone.js.org/)
- [hash-wasm - WebAssembly 기반 해시 계산 라이브러리](https://www.npmjs.com/package/hash-wasm)
- [h2non/filetype - 파일 타입 감지 라이브러리 (Go)](https://github.com/h2non/filetype)
- [Go Exif - GoLang Exif 분석 라이브러리](https://pkg.go.dev/github.com/dsoprea/go-exif/v3)
- [GO Heic Exif - GoLang HEIC/HEIF 분석 라이브러리](https://pkg.go.dev/github.com/dsoprea/go-heic-exif-extractor/v2)
- [saferwall/pe - 실행 파일(PE) 분석 라이브러리 (Go)](https://github.com/saferwall/pe)
- [The Sleuth Kit](https://www.sleuthkit.org/), [libewf](https://github.com/libyal/libewf-legacy), [wimlib](https://wimlib.net/) - 디스크 이미지 엔진 ([라이선스](/licenses/disk-engine.txt))
- [YARA-X - 야라 규칙 엔진](https://github.com/VirusTotal/yara-x) ([라이선스](/licenses/yara-x.txt))
- [Leaflet - JavaScript 지도 라이브러리](https://leafletjs.com/)
- [OpenStreetMap - 지도 데이터](https://www.openstreetmap.org/)
- [Nominatim - 오픈소스 Geocoding](https://nominatim.org/)
- [react-resizable-layout - React 리사이즈 가능한 레이아웃 라이브러리](https://www.npmjs.com/package/react-resizable-layout)
- [Floating UI - 툴팁 및 팝오버 포지셔닝 라이브러리](https://floating-ui.com/)
- [React Markdown - 마크다운 렌더러](https://github.com/remarkjs/react-markdown)
- [mitt - 경량 이벤트 에미터](https://github.com/developit/mitt)
- [Day.js - 날짜/시간 처리 라이브러리](https://day.js.org/)
- [Google Analytics - 웹 로그 분석 서비스](https://analytics.google.com/analytics/web/)
- [ipinfo.io - IP 주소 정보 조회 API](https://ipinfo.io)

# [개인정보 처리방침](/ko/privacy)

개인정보처리방침은 위 "개인정보 처리방침" 링크에서 확인하실 수 있습니다.

# 문의

문의 사항은 아래 이메일로 연락해 주세요.

- [dbzoseh84@gmail.com](mailto:dbzoseh84@gmail.com)
