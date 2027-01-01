# Current Version: {{APP_VERSION}}

# Introduction

**A digital forensics tool that runs in your browser, with nothing to install.** Files are never uploaded.

| Target | Features |
| --- | --- |
| Any file | Hex and text viewer, search, data inspector, hashes, YARA |
| Disk images (dd, E01) | Filesystem browsing, deleted files, whole-image search, timeline, export |
| ZIP (also Office documents, APK) | Browse and search inside, CRC check |
| Photos, PNG | EXIF, GPS, text chunks (AI prompts) |
| Executables (EXE, DLL) | Headers, sections, imports and exports, signatures |
| Findings | Notes, bookmarks, reports (HTML, CSV) |

# Engines and Reliability

Widely used open-source engines interpret the data. They run inside your browser and only read your files.

| Function | Engine | Version |
| --- | --- | --- |
| Partitions, filesystems, deleted files | The Sleuth Kit (the engine behind Autopsy) | 4.15.0 |
| E01 | libewf | 20140817 |
| YARA | YARA-X (official, by VirusTotal) | 1.25.0 |
| ZIP | zip.js | 2.31.1 |
| EXIF, PE | go-exif, saferwall/pe | 3.0.1, 1.6.5 |

Results were checked against images with published answers and against other tools.

| Reference | Size | Result |
| --- | --- | --- |
| NIST Hacking Case and DFTT answers | 6 images | Same (3 fragmented files deleted on FAT cannot be recovered) |
| dissect (an independent forensic tool) | MD5 of 91,000 Windows files | Same except 212, where 7-Zip agrees with ICE |
| Linux kernel | 100,000 ext4 items | Same |
| Official YARA-X | 14 rules, 696 files | Same |

- Content that may differ from the original is marked **overwritten**, **position assumed** or **content uncertain**.
- ICE is not a certified tool. Confirm important results with a second tool.
- All results and limits: [Accuracy and Limits](https://docs.ice-forensic.com/en/ice/guide#accuracy-and-limits)

# [How to Use](https://docs.ice-forensic.com/en/ice/guide)

The docs site has an illustrated guide.

## 👨‍💻 [Developer](/en/about)

I'm **Kyun**, the developer of this site.
Thank you so much for visiting!

I hope it can be a small help to someone.
Stay healthy and happy :)

# 🤖 Connect an AI Agent (Experimental)

In Chrome 149 or later, AI agents can use ICE's analysis tools. ([WebMCP](https://developer.chrome.com/docs/ai/webmcp))

```bash
claude mcp add -s user chrome-devtools -- npx chrome-devtools-mcp@latest --categoryExperimentalWebmcp
```

Restart Claude Code, then ask something like "Open www.ice-forensic.com, upload photo.jpg and tell me where and with what camera it was taken". The file must be inside the folder where you started Claude Code.

| Tools | Contents |
| --- | --- |
| Files | Format, hex, search, strings, hashes, EXIF, PNG, PE |
| Disk images | Folders (including deleted files), E01 acquisition details, search by name, timeline |

No tool changes your files, and only the results the agent asks for are sent to it. ([Privacy Policy](/en/privacy))

# Usage Example Screens

## PC Version

![PC version sample image](/images/sample/sample_en.webp)

## Mobile Version

![Mobile version sample image](/images/sample/sample_mobile_en.webp)

## 📝 [Release Notes](https://github.com/ParkJeongKyun/ICE/releases)

Notes up to v2026.03.18 are on the [docs site](https://docs.ice-forensic.com/en/ice/release).

## 🛠️ Tech Stack

- Typescript
- Javascript
- Go
- React
- Next.js
- WebAssembly
- WebMCP

## 💻 Source Code

- [Github](https://github.com/ParkJeongKyun/ICE)

## 📒 Helpful Sites

Sites and libraries that helped with site development. Thank you!

Full license texts: [web page](/licenses/web.txt) and [file type, photo and PE engines](/licenses/go-engines.txt). Those of the disk image engine and YARA are linked in the list below.

- [SVG REPO - Free Icons](https://www.svgrepo.com/)
- [Pixabay - Free Photos](https://pixabay.com/)
- [React Bits - Interactive Web UI](https://github.com/DavidHDev/react-bits)
- [Next.js - The React Framework for the Web](https://nextjs.org/)
- [React - JavaScript Library for Building User Interfaces](https://react.dev/)
- [styled-components - CSS-in-JS Styling Library](https://styled-components.com/)
- [next-intl - Internationalization Library for Next.js](https://next-intl-docs.vercel.app/)
- [heic2any - HEIC/HEIF Image Converter Library](https://www.npmjs.com/package/heic2any)
- [utif - TIFF Image Decoder/Encoder Library](https://www.npmjs.com/package/utif)
- [react-dropzone - File Drag and Drop Library](https://react-dropzone.js.org/)
- [zip.js - ZIP Reading Library](https://github.com/gildas-lormeau/zip.js)
- [idb - IndexedDB Library](https://github.com/jakearchibald/idb)
- [hash-wasm - WebAssembly-based Hash Calculation Library](https://www.npmjs.com/package/hash-wasm)
- [h2non/filetype - File Type Detection Library (Go)](https://github.com/h2non/filetype)
- [Go Exif - GoLang Exif Analysis Library](https://pkg.go.dev/github.com/dsoprea/go-exif/v3)
- [saferwall/pe - Executable (PE) Analysis Library (Go)](https://github.com/saferwall/pe)
- [The Sleuth Kit](https://www.sleuthkit.org/), [libewf](https://github.com/libyal/libewf-legacy), [wimlib](https://wimlib.net/), [Mbed TLS](https://github.com/Mbed-TLS/mbedtls) - Disk image engine ([licenses](/licenses/disk-engine.txt))
- [YARA-X - YARA rule engine](https://github.com/VirusTotal/yara-x) ([license](/licenses/yara-x.txt))
- [Leaflet - JavaScript Map Library](https://leafletjs.com/)
- [OpenStreetMap - Map Data](https://www.openstreetmap.org/)
- [Nominatim - Open Source Geocoding](https://nominatim.org/)
- [react-resizable-layout - Resizable Layout Components for React](https://www.npmjs.com/package/react-resizable-layout)
- [Floating UI - Tooltip and Popover Positioning Library](https://floating-ui.com/)
- [React Markdown](https://github.com/remarkjs/react-markdown), [remark-gfm](https://github.com/remarkjs/remark-gfm) - Markdown Renderer
- [mitt - Lightweight Event Emitter](https://github.com/developit/mitt)
- [Day.js - Date and Time Library](https://day.js.org/)
- [Google Analytics - Web Analytics Service](https://analytics.google.com/analytics/web/)
- [ipinfo.io - IP Address Information Lookup API](https://ipinfo.io)

# [Privacy Policy](/en/privacy)

# Contact

Send bug reports and questions by email or to [GitHub Issues](https://github.com/ParkJeongKyun/ICE/issues).

- [dbzoseh84@gmail.com](mailto:dbzoseh84@gmail.com)
