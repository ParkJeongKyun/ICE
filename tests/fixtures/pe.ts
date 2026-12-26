/** 시험용 작은 실행 파일(PE32): 섹션 .text 하나, 진입점은 파일의 0x210 */
export function buildPe() {
  const b = Buffer.alloc(0x400);
  b.write('MZ', 0, 'latin1');
  b.writeUInt32LE(0x80, 0x3c);
  b.write('PE\0\0', 0x80, 'latin1');
  const file = 0x84;
  b.writeUInt16LE(0x14c, file); // i386
  b.writeUInt16LE(1, file + 2); // 섹션 수
  b.writeUInt16LE(224, file + 16); // 옵셔널 헤더 크기
  b.writeUInt16LE(0x102, file + 18); // 실행 파일, 32비트
  const opt = file + 20;
  b.writeUInt16LE(0x10b, opt); // PE32
  b.writeUInt32LE(0x200, opt + 4); // 코드 크기
  b.writeUInt32LE(0x1010, opt + 16); // 진입점
  b.writeUInt32LE(0x1000, opt + 20);
  b.writeUInt32LE(0x400000, opt + 28); // 이미지 베이스
  b.writeUInt32LE(0x1000, opt + 32); // 메모리 정렬
  b.writeUInt32LE(0x200, opt + 36); // 파일 정렬
  b.writeUInt16LE(5, opt + 40);
  b.writeUInt16LE(5, opt + 48);
  b.writeUInt32LE(0x2000, opt + 56); // 이미지 크기
  b.writeUInt32LE(0x200, opt + 60); // 헤더 크기
  b.writeUInt16LE(3, opt + 68); // 콘솔
  b.writeUInt32LE(16, opt + 92); // 디렉터리 수
  const section = opt + 224;
  b.write('.text', section, 'latin1');
  b.writeUInt32LE(0x200, section + 8);
  b.writeUInt32LE(0x1000, section + 12);
  b.writeUInt32LE(0x200, section + 16);
  b.writeUInt32LE(0x200, section + 20);
  b.writeUInt32LE(0x60000020, section + 36);
  b.fill(0xc3, 0x210, 0x240);
  return b;
}
