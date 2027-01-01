import type { TextEncoding } from '@/utils/textDecode';
import type { DiskEntry, DiskPartition } from './worker/analysis.worker.types';
// EXIF 메타데이터 열 타입
export interface ExifRow {
  tag: string;
  // 소속 위치 (IFD0, ExifIFD 등)
  ifd: string;
  // 해석값 (문자열 또는 숫자 등 GO 쪽에서 다양한 타입으로 올 수 있음)
  data: string;
  // 타입 (Ascii, Short, Rational 등)
  type: string;
  // 파일 내 오프셋
  offset: number;
  // 데이터 길이
  length: number;
  // 원격 데이터(Far data) 여부
  isFar: boolean;
}

// IFD 정보
export interface IfdInfo {
  ifdName: string;
  offset: number;
  tagCount: number;
  nextIfdOffset: number;
}

// EXIF 정보
export interface ExifInfo {
  thumbnail: string;
  /** 파일에 든 썸네일이 아니라 ICE가 그림을 줄여 만든 것 */
  thumbnailMade?: boolean;
  /** ICE가 만든 썸네일: 파일이 잘렸거나 손상됨 */
  thumbnailFault?: 'cut' | 'damaged';
  baseOffset: number;
  dataSize: number;
  endOffset: number;
  byteOrder: string;
  firstIfdOffset: number;
  location: {
    lat: string;
    lng: string;
    /** invalid: 값이 잘못되어 좌표를 알 수 없음, noDirection: 남북·동서가 없어 북위·동경으로 봄 */
    problem?: 'invalid' | 'noDirection';
  };
  ifdInfos: IfdInfo[];
  tagInfos: ExifRow[] | null;
}

// JSON.parse 후 타입
export interface TextChunkInfo {
  width: number;
  height: number;
  bitDepth: number;
  colorType: number;
  compression: number;
  filter: number;
  interlace: number;
  chunks: Array<{
    type: string;
    offset: number;
    length: number;
    keyword?: string;
    data: string;
  }>;
}

// PE 정보
export interface PeSection {
  name: string;
  virtualSize: number;
  virtualAddress: number;
  sizeOfRawData: number;
  pointerToRawData: number;
  fileOffset: number;
  characteristics: number;
  entropy: number;
}

export interface DataDirectory {
  name: string;
  virtualAddress: number;
  size: number;
  fileOffset: number;
}

export interface RichHeaderItem {
  id: number;
  version: number;
  count: number;
}

export interface ImportItem {
  name: string;
}

export interface ImportGroup {
  library: string;
  imports: ImportItem[];
  /** 처음 부를 때 불러오는 DLL (지연 임포트) */
  delayed?: boolean;
}

export interface ExportItem {
  name: string;
  ordinal: number;
  address: number;
  offset: number;
}

export interface PeSecurityInfo {
  aslr: boolean;
  dep: boolean;
  cfg: boolean;
  seh: boolean;
}

export interface PeCertificate {
  subject: string;
  issuer: string;
  serial: string;
  notBefore: string;
  notAfter: string;
}

export interface PeTlsInfo {
  callbacks: string[];
  hasCallbacks: boolean;
}

export interface PeHashInfo {
  impHash: string;
  authentihash: string;
}

export interface PeInfo {
  basic: {
    machine: string;
    magic: string;
    entryPoint: string;
    entryPointOffset: number;
    imageBase: string;
    timeDateStamp: string;
    compiler?: string;
    language?: string;
    totalEntropy: number;
  };
  dosHeader: {
    magic: string;
    lfanew: number;
  };
  richHeader: {
    offset: number;
    items: RichHeaderItem[];
  };
  fileHeader: {
    offset: number;
    machine: number;
    numberOfSections: number;
    characteristics: number;
    sizeOfOptionalHeader: number;
  };
  optionalHeader: Record<string, any>;
  dataDirectories: DataDirectory[];
  sections: PeSection[];
  imports: ImportGroup[];
  exports: ExportItem[];
  debug: {
    pdbPath?: string;
  };
  security: PeSecurityInfo;
  certificates: PeCertificate[];
  versionInfo: Record<string, string>;
  tls: PeTlsInfo;
  hashes: PeHashInfo;
  anomalies?: string[];
}

// 파일 정보
export interface fileinfo {
  name: string;
  /** 없으면 알 수 없음 (디스크 이미지 안의 항목에 수정 시각이 없을 때) */
  lastModified?: number;
  size: number;
  mimeType?: string;
  extension?: string;
}

export type TabKey = string;

export interface TabWindow {
  label: string;
  contents: React.ReactNode;
}

export interface AnalysisEngines {
  core: boolean;
  image: boolean;
  pe: boolean;
}

/**
 * 파일을 열 때 분석을 어떻게 했는지
 * - done: 엔진이 분석함 (찾은 정보가 없을 수도 있음)
 * - unsupported: 분석하는 형식이 아님 (이미지, PE만 분석)
 * - tooLarge: 메모리에 통째로 올리기에 너무 큰 실행 파일
 * - loading: 엔진이 아직 로딩 중이라 건너뜀
 */
export type AnalysisStatus =
  | 'failed' // 엔진이 해석하지 못함 (정보가 없는 것과 구별)
  | 'done'
  | 'unsupported'
  | 'tooLarge'
  | 'loading';

/**
 * 디스크 이미지 탐색기에서 연 파일의 출처 (탭 위 경로 표시, 파일 정보 칸, 트리 강조에 씀)
 */
export interface DiskSource {
  imageKey: string; // 탐색기에 열린 이미지 구분값
  imageName: string;
  partition: number;
  // 파티션 정보 (이름은 보여 줄 때 지금 언어로 만듦: 언어를 바꿔도 예전 언어로 남지 않게)
  partitionInfo: DiskPartition;
  entry: DiskEntry; // 이미지 안 경로, 크기, 시각, MFT 번호
}

export interface TabData {
  [key: TabKey]: {
    window: TabWindow;
    file: File;
    fileInfo: fileinfo;
    exifInfo?: ExifInfo;
    textChunkData?: TextChunkInfo;
    peData?: PeInfo;
    engines?: AnalysisEngines;
    analysis?: AnalysisStatus;
    /** 글로 보이는 파일이면 그 인코딩 */
    textEncoding?: TextEncoding;
    diskSource?: DiskSource;
  };
}
