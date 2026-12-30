import { describe, expect, it } from 'vitest';
import { isPeFile, isTextNotType } from '@/utils/fileType';

describe('isPeFile', () => {
  it('엔진이 판별한 PE MIME', () => {
    expect(isPeFile('application/vnd.microsoft.portable-executable', '')).toBe(
      true
    );
    expect(isPeFile('application/x-msdownload', '')).toBe(true);
  });

  it('확장자로도 판별 (대소문자 무시)', () => {
    expect(isPeFile('application/octet-stream', 'DLL')).toBe(true);
    expect(isPeFile('application/octet-stream', 'sys')).toBe(true);
  });

  it('ELF 실행 파일과 일반 파일은 PE가 아님', () => {
    expect(isPeFile('application/x-executable', '')).toBe(false);
    expect(isPeFile('image/jpeg', 'jpg')).toBe(false);
  });
});

describe('isTextNotType', () => {
  const bytes = (s: string) => Buffer.from(s, 'latin1');
  it('형식의 표시와 같은 글자로 시작하는 글', () => {
    expect(isTextNotType(bytes('BMW 520d\r\n'), 'image/bmp')).toBe(true);
    expect(
      isTextNotType(bytes('MZ \xbc\xbc\xb4\xeb'), 'application/x-msdownload')
    ).toBe(true);
  });
  it('실제 형식과, 글로 된 앞머리로 시작하는 형식은 그대로', () => {
    expect(
      isTextNotType(bytes('MZ\x90\0\x03'), 'application/x-msdownload')
    ).toBe(false);
    expect(isTextNotType(bytes('%PDF-1.7\n'), 'application/pdf')).toBe(false);
    // 앞에 글만 든 설명 조각을 넣은 JPEG도 사진
    const jpeg = bytes(`\xff\xd8\xff\xfe  ${'a'.repeat(508)}`);
    expect(isTextNotType(jpeg, 'image/jpeg')).toBe(false);
    expect(isTextNotType(bytes('\xff\xfb  aaaa'), 'audio/mpeg')).toBe(false);
  });
});
