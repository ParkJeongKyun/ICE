import type { Locale } from '@/locales/routing';

/**
 * 검색엔진·링크 미리 보기에 쓰는 사이트 설명 (메타 태그와 JSON-LD가 함께 씀)
 * 실제로 되는 것만 적고, 기능이 바뀌면 여기와 translation.json의 faq를 함께 고침
 */
export const SITE_INFO: Record<
  Locale,
  {
    title: string;
    description: string;
    keywords: string[];
    features: string[];
  }
> = {
  ko: {
    title: '온라인 헥스 뷰어·EXIF·디스크 이미지(E01) 분석',
    description:
      '설치 없이 브라우저에서 사용하는 무료 디지털 포렌식 도구. 헥스 뷰어, EXIF·GPS 분석, dd·E01 디스크 이미지의 삭제된 파일 확인, YARA 검사, 해시 계산. 파일은 업로드되지 않습니다.',
    keywords: [
      '헥스 뷰어',
      '디지털 포렌식',
      '포렌식 도구',
      'EXIF 뷰어',
      'E01 뷰어',
      '디스크 이미지 분석',
      '삭제된 파일',
      '파일 해시 계산',
      'YARA 룰 검사',
      'YARA 룰',
    ],
    features: [
      '헥스·텍스트 뷰어 (UTF-8, UTF-16, CP949), 텍스트·헥스 검색, 데이터 검사',
      '이미지 EXIF·GPS와 PNG 텍스트 청크 분석',
      'dd·E01 디스크 이미지 탐색 (NTFS, FAT, exFAT, ext2·3·4, HFS+, APFS), 삭제된 파일과 포맷된 USB의 폴더 검색',
      '이미지 전체 검색, 확장자와 내용이 다른 파일 탐지, 타임라인',
      'ZIP 안의 파일 보기와 검색, CRC 확인',
      'Windows 실행 파일(PE) 분석, YARA 규칙 검사',
      'MD5, SHA-1, SHA-256, SHA-512 해시와 E01 무결성 검증',
      '사건 메모, 북마크, HTML·CSV 보고서',
    ],
  },
  en: {
    title: 'Online Hex Viewer, EXIF & Disk Image (E01) Analyzer',
    description:
      'Free digital forensics in your browser: hex viewer, EXIF and GPS, dd/E01 disk images, deleted files, YARA rules and hashes. No install, no uploads.',
    keywords: [
      'Hex Viewer',
      'Digital Forensics',
      'Forensic Tool',
      'EXIF Viewer',
      'E01 Viewer',
      'Disk Image Analysis',
      'Deleted Files',
      'File Hash Calculator',
      'YARA Scanner',
    ],
    features: [
      'Hex and text viewer (UTF-8, UTF-16, CP949), text and hex search, data inspector',
      'Image EXIF, GPS and PNG text chunk analysis',
      'dd and E01 disk image explorer (NTFS, FAT, exFAT, ext2/3/4, HFS+, APFS) with deleted files and folders from formatted USB drives',
      'Whole-image search, extension mismatch search and timeline',
      'Browse and search inside ZIP files with CRC checks',
      'Windows executable (PE) analysis and YARA rule scanning',
      'MD5, SHA-1, SHA-256, SHA-512 hashes and E01 integrity check',
      'Case notes, bookmarks, HTML and CSV reports',
    ],
  },
};
