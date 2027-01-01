import React from 'react';

/** 디스크 탐색기(트리, 파일 목록)의 선 아이콘 (색은 currentColor) */
type Props = { size?: number };

const Svg: React.FC<React.PropsWithChildren<Props & { stroke?: number }>> = ({
  size = 14,
  stroke = 1.8,
  children,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    style={{ flexShrink: 0 }}
  >
    {children}
  </svg>
);

/** 디스크 이미지 */
export const DiskIcon: React.FC<Props> = (p) => (
  <Svg {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 14h18M7 17h.01M11 17h2" />
  </Svg>
);

/** 파티션 (볼륨) */
export const PartitionIcon: React.FC<Props> = (p) => (
  <Svg {...p}>
    <rect x="3" y="7" width="18" height="10" rx="2" />
    <path d="M7 12h.01M11 12h6" />
  </Svg>
);

/** 암호화됨 (좁은 줄에서도 줄어들지 않게) */
export const LockIcon: React.FC<Props> = (p) => (
  <Svg {...p}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </Svg>
);

/** 이미지 전체에서 찾기·타임라인 */
export const SearchAllIcon: React.FC<Props> = (p) => (
  <Svg {...p}>
    <circle cx="10.5" cy="10.5" r="7" />
    <path d="M16 16l5 5M10.5 7v3.5l2.5 1.5" />
  </Svg>
);

/** 여러 파일 내보내기 (상자에 담기) */
export const ExportIcon: React.FC<Props> = (p) => (
  <Svg {...p}>
    <path d="M4 13v6a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-6M12 4v11M8 11l4 4 4-4M4 9V5h4M20 9V5h-4" />
  </Svg>
);

/** 확장자와 내용이 다름 */
export const MismatchIcon: React.FC<Props> = (p) => (
  <Svg {...p}>
    <path d="M12 4L2.5 20h19zM12 10v4M12 17h.01" />
  </Svg>
);

export const FolderIcon: React.FC<Props & { open?: boolean }> = ({
  open,
  ...p
}) => (
  <Svg {...p}>
    {open ? (
      <path d="M5 19l2.76-7.35a1 1 0 0 1 .94-.65H21a1 1 0 0 1 .99 1.16l-1 5.21A2 2 0 0 1 19.03 19H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v2" />
    ) : (
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    )}
  </Svg>
);

const FileBase: React.FC<React.PropsWithChildren<Props>> = ({
  children,
  ...p
}) => (
  <Svg {...p}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5" />
    {children}
  </Svg>
);

export type FileKind =
  | 'image'
  | 'executable'
  | 'document'
  | 'archive'
  | 'system'
  | 'file';

/** 종류별 아이콘 색 (밝은·어두운 테마 모두에서 보이는 중간 밝기) */
export const ICON_COLOR: Record<FileKind | 'folder' | 'disk', string> = {
  folder: 'var(--ice-main-color)',
  disk: 'var(--main-color)',
  image: '#c9853a',
  executable: '#d0626b',
  document: '#5b9bd5',
  archive: '#8a9a3c',
  system: 'var(--main-color-reverse)',
  file: 'var(--main-color-reverse)',
};

const KINDS: Record<Exclude<FileKind, 'system' | 'file'>, string[]> = {
  image: [
    'jpg',
    'jpeg',
    'png',
    'gif',
    'bmp',
    'webp',
    'heic',
    'heif',
    'tif',
    'tiff',
    'raw',
    'dng',
    'cr2',
    'nef',
    'arw',
  ],
  executable: ['exe', 'dll', 'sys', 'scr', 'ocx', 'com', 'msi', 'drv', 'efi'],
  document: [
    'txt',
    'log',
    'md',
    'csv',
    'json',
    'xml',
    'ini',
    'cfg',
    'pdf',
    'doc',
    'docx',
    'xls',
    'xlsx',
    'ppt',
    'pptx',
    'hwp',
    'rtf',
    'html',
    'htm',
  ],
  archive: [
    'zip',
    'rar',
    '7z',
    'gz',
    'tar',
    'bz2',
    'xz',
    'cab',
    'iso',
    'apk',
    'jar',
  ],
};

/** 이름으로 파일 종류 (NTFS 메타 파일 $…은 system) */
export function fileKind(name: string): FileKind {
  if (name.startsWith('$')) return 'system';
  const ext = name.includes('.')
    ? name.slice(name.lastIndexOf('.') + 1).toLowerCase()
    : '';
  for (const [kind, exts] of Object.entries(KINDS))
    if (exts.includes(ext)) return kind as FileKind;
  return 'file';
}

export const FileIcon: React.FC<Props & { kind: FileKind }> = ({
  kind,
  ...p
}) => {
  switch (kind) {
    case 'image':
      return (
        <FileBase {...p}>
          <path d="M8 17l2.5-3 2 2 1.5-2 2 3z" />
        </FileBase>
      );
    case 'executable':
      return (
        <FileBase {...p}>
          <path d="M9.5 13l-2 2 2 2M14.5 13l2 2-2 2" />
        </FileBase>
      );
    case 'document':
      return (
        <FileBase {...p}>
          <path d="M8 13h8M8 17h5" />
        </FileBase>
      );
    case 'archive':
      return (
        <FileBase {...p}>
          <path d="M11 9h2M11 12h2M11 15h2v2h-2z" />
        </FileBase>
      );
    case 'system':
      return (
        <FileBase {...p}>
          <circle cx="12" cy="15" r="2" />
        </FileBase>
      );
    default:
      return <FileBase {...p} />;
  }
};

/* 단추 아이콘 */

export const ChevronIcon: React.FC<Props> = ({ size = 12 }) => (
  <Svg size={size} stroke={2.2}>
    <path d="M9 6l6 6-6 6" />
  </Svg>
);

export const CollapseAllIcon: React.FC<Props> = (p) => (
  <Svg {...p}>
    <path d="M7 4l5 5 5-5M7 20l5-5 5 5" />
  </Svg>
);

export const DownloadIcon: React.FC<Props> = ({ size = 12 }) => (
  <Svg size={size} stroke={2}>
    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
  </Svg>
);

export const CloseIcon: React.FC<Props> = ({ size = 12 }) => (
  <Svg size={size} stroke={2}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);

export const UpIcon: React.FC<Props> = ({ size = 13 }) => (
  <Svg size={size} stroke={2}>
    <path d="M12 19V5M5 12l7-7 7 7" />
  </Svg>
);

/** 갤러리로 보기 */
export const TilesIcon: React.FC<Props> = (p) => (
  <Svg {...p}>
    <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />
  </Svg>
);

/** 목록으로 보기 */
export const ListIcon: React.FC<Props> = (p) => (
  <Svg {...p}>
    <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />
  </Svg>
);
