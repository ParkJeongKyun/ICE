# Current Version: {{APP_VERSION}}

# Introduction

✨ This web app **works without installation**,
and is a **static digital forensics web application**
that **does not upload files or personal information to the server**.

---

- It is a serverless static web app that runs on your browser. ❄️
- Files are not saved or uploaded to the server when you open them.
- It offers a hex viewer, EXIF and PE analysis, a disk image explorer and search (dd, E01), YARA rules, hashes, notes and reports.
- It is not a certified tool. Confirm important results with a second tool. ([Accuracy and Limits](https://docs.ice-forensic.com/en/ice/guide#accuracy-and-limits))
- We plan to keep updating, so please give us your support!
- If you encounter any bugs, please contact [dbzoseh84@gmail.com](mailto:dbzoseh84@gmail.com) :)

# [How to Use](https://docs.ice-forensic.com/en/ice/guide)

Click the "How to Use" link above to see detailed instructions.

## 👨‍💻 [Developer](/en/about)

I'm **Kyun**, the developer of this site.
Thank you so much for visiting!

I hope it can be a small help to someone.
Stay healthy and happy :)

# 🤖 Connect an AI Agent (Experimental)

In Chrome, ICE provides analysis tools so that AI agents can analyze the files you opened in ICE ([WebMCP](https://developer.chrome.com/docs/ai/webmcp)).

- Open files and their real types, hex view, text/hex search, EXIF/PNG/PE results, string extraction, hashes, and showing a position in the hex viewer
- Disk images (dd, E01): partitions and folder listings (including deleted files), E01 acquisition details, and opening files inside them as tabs for analysis
- Whole-image search by name, extension mismatches, and a timeline
- Everything except moving the view, adding to the explorer and opening files is read-only, and only the results the agent requests are passed to the agent you connected ([Privacy Policy](/en/privacy))

**Using it with Claude Code**

```bash
claude mcp add -s user chrome-devtools -- npx chrome-devtools-mcp@latest --categoryExperimentalWebmcp
```

Restart Claude Code, then ask something like "Open www.ice-forensic.com, upload photo.jpg and tell me where and with what camera it was taken".

- This is an experimental feature for Chrome 149 or later and may change or stop working.
- Files the agent uploads must be inside the folder where you started Claude Code.
- PE (executable) results require turning on the PE engine in settings.

# Usage Example Screens

## PC Version

![PC version sample image](/images/sample/sample_en.webp)

## Mobile Version

![Mobile version sample image](/images/sample/sample_mobile_en.webp)

## 📝 [Release Notes](https://github.com/ParkJeongKyun/ICE/releases)

You can check the release notes at the "Release Notes" link above. (Notes up to v2026.03.18 are in the [docs site](https://docs.ice-forensic.com/en/ice/release))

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
- [hash-wasm - WebAssembly-based Hash Calculation Library](https://www.npmjs.com/package/hash-wasm)
- [h2non/filetype - File Type Detection Library (Go)](https://github.com/h2non/filetype)
- [Go Exif - GoLang Exif Analysis Library](https://pkg.go.dev/github.com/dsoprea/go-exif/v3)
- [GO Heic Exif - GoLang HEIC/HEIF Analysis Library](https://pkg.go.dev/github.com/dsoprea/go-heic-exif-extractor/v2)
- [saferwall/pe - Executable (PE) Analysis Library (Go)](https://github.com/saferwall/pe)
- [The Sleuth Kit](https://www.sleuthkit.org/), [libewf](https://github.com/libyal/libewf-legacy), [wimlib](https://wimlib.net/) - Disk image engine ([licenses](/licenses/disk-engine.txt))
- [YARA-X - YARA rule engine](https://github.com/VirusTotal/yara-x) ([license](/licenses/yara-x.txt))
- [Leaflet - JavaScript Map Library](https://leafletjs.com/)
- [OpenStreetMap - Map Data](https://www.openstreetmap.org/)
- [Nominatim - Open Source Geocoding](https://nominatim.org/)
- [react-resizable-layout - Resizable Layout Components for React](https://www.npmjs.com/package/react-resizable-layout)
- [Floating UI - Tooltip and Popover Positioning Library](https://floating-ui.com/)
- [React Markdown - Markdown Renderer](https://github.com/remarkjs/react-markdown)
- [mitt - Lightweight Event Emitter](https://github.com/developit/mitt)
- [Day.js - Date and Time Library](https://day.js.org/)
- [Google Analytics - Web Analytics Service](https://analytics.google.com/analytics/web/)
- [ipinfo.io - IP Address Information Lookup API](https://ipinfo.io)

# [Privacy Policy](/en/privacy)

You can check the privacy policy at the "Privacy Policy" link above.

# Contact

For inquiries, please contact the email below.

- [dbzoseh84@gmail.com](mailto:dbzoseh84@gmail.com)
