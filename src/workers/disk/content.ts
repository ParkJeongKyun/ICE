/**
 * 확장자와 실제 내용이 다른 파일 찾기 (사진을 .txt로, 실행 파일을 .jpg로 바꿔 숨긴 경우)
 *
 * 앞부분의 표시(시그니처)로 형식을 알아내고, 그 형식이 흔히 쓰는 확장자와 비교함
 * 평범한 파일을 의심하게 만들지 않는 것이 중요하므로 우연히 맞을 수 있는 짧은 표시는 쓰지 않고,
 * 여러 프로그램이 제 확장자로 쓰는 그릇(ZIP, OLE, 실행 파일…)은 확장자가 다른 형식의 것일 때만 다르다고 함
 */

/** 내용을 읽었지만 아는 형식이 아님 */
export const CONTENT_UNKNOWN = 'unknown';
/** 형식을 알아내는 데 읽는 크기 */
export const CONTENT_HEAD = 4096;

const words = (text: string) => new Set(text.split(' '));

/** 형식 → 쓰는 확장자 */
const TYPES: Record<string, string> = {
  jpg: 'jpg jpeg jpe jfif jif thm mpo',
  png: 'png apng ico cur',
  gif: 'gif',
  webp: 'webp',
  bmp: 'bmp dib rle',
  tif: 'tif tiff dng nef cr2 arw nrw pef srw 3fr erf kdc dcr mos iiq fff raw',
  psd: 'psd psb',
  heic: 'heic heif hif avif',
  pdf: 'pdf ai fdf',
  rtf: 'rtf doc wri',
  mp4: 'mp4 m4v m4a m4b m4p m4r mov qt 3gp 3g2 f4v cr3 crm',
  avi: 'avi divx',
  wav: 'wav wave bwf',
  mkv: 'mkv webm mka mks',
  wmv: 'wmv wma asf dvr-ms wmp',
  ogg: 'ogg oga ogv ogx opus spx',
  flac: 'flac',
  mp3: 'mp3 mp2 mpa',
  midi: 'mid midi rmi kar',
  rar: 'rar cbr rev',
  '7z': '7z cb7',
  pst: 'pst ost',
  zip: 'zip zipx docx docm dotx dotm xlsx xlsm xlsb xltx xltm xlam pptx pptm potx potm ppsx ppsm ppam thmx odt ods odp odg ott ots otp oxt jar war ear apk apks xapk ipa epub xpi kmz cbz wmz vsdx vsix nupkg whl appx appxbundle msix msixbundle xps oxps hwpx xap glox aar',
  ole: 'doc dot xls xlt xla ppt pps pot ppa msg msi msp mst msc vsd vss vst mpp pub hwp wps wiz sdr db suo docx docm xlsx xlsm xlsb pptx pptm',
  exe: 'exe dll sys ocx cpl scr drv efi mui ax acm com tlb olb node pyd xll',
  elf: 'so o ko',
  gz: 'gz tgz svgz emz wmz gzip',
  bz2: 'bz2 tbz tbz2',
  xz: 'xz txz',
  cab: 'cab msu wsp onepkg',
  sqlite: 'sqlite sqlite3 db db3 s3db',
  lnk: 'lnk',
  registry: 'hve hiv',
  evtx: 'evtx',
  chm: 'chm chi chw chq',
};
/** 여러 프로그램이 제 확장자로 쓰는 형식: 모르는 확장자면 다르다고 하지 않음 */
const CONTAINERS = words(
  'zip ole exe elf gz bz2 xz cab sqlite lnk registry evtx chm'
);
/** 여러 형식이 함께 쓰거나 표시가 없는 것도 있는 확장자: 모르는 내용이어도 다르다고 하지 않음 */
const LOOSE = words(
  'doc dot wri wps wiz xls xlt xla ppt pps pot pub db raw com drv sys o ax rle key kar thm suo ai qt mov node tlb olb mst mp3 mp2 mpa sdr rev msg ico cur msc hve hiv chw chq pdf'
);
/** 글자로만 이루어진 파일의 확장자: 그릇 형식이 들어 있어도 다름 */
const TEXT = words(
  'txt log csv tsv ini inf cfg conf xml html htm css js json md bat cmd ps1 vbs reg url srt sql yml yaml'
);
/** 만드는 중이거나 옮겨 둔 파일의 확장자: 내용이 무엇이든 될 수 있음 */
const ANY = words(
  'tmp temp bak old orig part partial crdownload download cache rbf dat bin data blob file'
);

const SIGNATURES: [name: string, magic: string][] = [
  ['jpg', '\xFF\xD8\xFF'],
  ['png', '\x89PNG\r\n\x1A\n'],
  ['gif', 'GIF87a'],
  ['gif', 'GIF89a'],
  ['tif', 'II*\x00'],
  ['tif', 'MM\x00*'],
  ['psd', '8BPS\x00'],
  ['rtf', '{\\rtf'],
  ['mkv', '\x1A\x45\xDF\xA3'],
  ['wmv', '\x30\x26\xB2\x75\x8E\x66\xCF\x11'],
  ['ogg', 'OggS\x00'],
  ['flac', 'fLaC\x00'],
  ['mp3', 'ID3\x02'],
  ['mp3', 'ID3\x03'],
  ['mp3', 'ID3\x04'],
  ['midi', 'MThd\x00\x00\x00\x06'],
  ['rar', 'Rar!\x1A\x07'],
  ['7z', '7z\xBC\xAF\x27\x1C'],
  ['pst', '!BDN'],
  ['zip', 'PK\x03\x04'],
  ['zip', 'PK\x05\x06'],
  ['ole', '\xD0\xCF\x11\xE0\xA1\xB1\x1A\xE1'],
  ['elf', '\x7FELF'],
  ['gz', '\x1F\x8B\x08'],
  ['xz', '\xFD7zXZ\x00'],
  ['cab', 'MSCF\x00\x00\x00\x00'],
  ['sqlite', 'SQLite format 3\x00'],
  [
    'lnk',
    '\x4C\x00\x00\x00\x01\x14\x02\x00\x00\x00\x00\x00\xC0\x00\x00\x00\x00\x00\x00\x46',
  ],
  ['registry', 'regf'],
  ['evtx', 'ElfFile\x00'],
  ['chm', 'ITSF'],
];

const BY_EXT = new Map<string, Set<string>>();
for (const [name, exts] of Object.entries(TYPES))
  for (const ext of words(exts))
    BY_EXT.set(ext, (BY_EXT.get(ext) ?? new Set()).add(name));

/** 앞부분으로 알아낸 형식 */
export function detectContent(b: Uint8Array): string {
  const at = (offset: number, text: string) => {
    if (b.length < offset + text.length) return false;
    for (let i = 0; i < text.length; i++)
      if (b[offset + i] !== text.charCodeAt(i)) return false;
    return true;
  };
  const view = new DataView(b.buffer, b.byteOffset, b.length);
  for (const [name, magic] of SIGNATURES) if (at(0, magic)) return name;
  if (at(0, 'RIFF')) {
    if (at(8, 'WEBP')) return 'webp';
    if (at(8, 'AVI ')) return 'avi';
    if (at(8, 'WAVE')) return 'wav';
  }
  if (at(0, 'BZh') && at(4, '1AY&SY')) return 'bz2';
  const atom = b.length >= 8 ? view.getUint32(0) : 0; // MP4의 첫 상자 크기
  if (at(4, 'ftyp') && atom < 4096)
    return [
      'heic',
      'heix',
      'hevc',
      'heim',
      'mif1',
      'msf1',
      'avif',
      'avis',
    ].some((brand) => at(8, brand))
      ? 'heic'
      : 'mp4';
  // 오래된 퀵타임은 ftyp이 없음 (앞의 크기까지 말이 되어야: "The wide …"로 시작하는 글이 아니게)
  if (
    (at(4, 'wide') && atom === 8) ||
    (at(4, 'moov') && atom >= 16 && atom < 1 << 28) ||
    (at(4, 'mdat') && atom < 1 << 28)
  )
    return 'mp4';
  // 정보 머리의 크기까지 맞아야 (BM으로 시작하는 글이 많음)
  if (
    at(0, 'BM') &&
    b.length >= 18 &&
    [12, 40, 52, 56, 64, 108, 124].includes(view.getUint32(14, true))
  )
    return 'bmp';
  if (at(0, 'MZ') && b.length >= 64) {
    const pe = view.getUint32(60, true);
    if (pe + 4 <= b.length && ['PE', 'NE', 'LE'].some((h) => at(pe, h)))
      return 'exe';
    // 도스 프로그램: 뒤쪽 머리가 없으므로 앞머리의 값이 말이 되는지로 (끝 쪽 크기, 쪽수, 머리 크기)
    const head = view.getUint16(8, true);
    if (
      view.getUint16(2, true) < 512 &&
      view.getUint16(4, true) > 0 &&
      head >= 2 &&
      head < 0x1000
    )
      return 'exe';
  }
  // PDF는 앞에 다른 내용이 조금 있어도 열림
  for (let i = 0; i < Math.min(b.length, 1024); i++)
    if (b[i] === 0x25 && i + 5 <= 1024 && at(i, '%PDF-')) return 'pdf';
  return CONTENT_UNKNOWN;
}

export const extensionOf = (name: string) =>
  name.includes('.') ? name.slice(name.lastIndexOf('.') + 1).toLowerCase() : '';

/** 이 확장자가 쓰는 형식들 (모르는 확장자면 없음) */
export const typesOf = (name: string) => BY_EXT.get(extensionOf(name));

/** 이 이름의 파일에 이 형식의 내용이 들어 있으면 이상한지 */
export function mismatched(name: string, content: string): boolean {
  const ext = extensionOf(name);
  if (!ext || ANY.has(ext)) return false;
  const known = BY_EXT.get(ext);
  if (
    known?.has(content) ||
    name.startsWith('~$') || // 오피스 잠금 파일
    // 휴지통의 정보 파일 ($IABC123.jpg: 원래 이름과 지운 시각)
    /^\$I.{6}(\.|$)/s.test(name) ||
    (content === 'registry' && ext.startsWith('log')) // 레지스트리 로그 (SYSTEM.LOG1)
  )
    return false;
  // 확장자 뒤에 무언가 더 붙은 이름 (브라우저가 저장한 a.png-ver=150, a.png0)
  for (const own of words(TYPES[content] ?? ''))
    if (own.length >= 3 && ext.startsWith(own)) return false;
  if (content === CONTENT_UNKNOWN) return !!known && !LOOSE.has(ext);
  return !!known || TEXT.has(ext) || !CONTAINERS.has(content);
}
