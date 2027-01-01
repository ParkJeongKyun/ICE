/** 중앙 디렉터리(목록)에 없는 항목의 흔적: 목록에서만 지워도 내용은 ZIP 안에 남음 */

export interface Span {
  /** 로컬 헤더의 자리 */
  offset: number;
  /** 로컬 헤더의 추가 필드를 뺀 가장 짧은 길이 (머리 30 + 이름 + 압축된 내용) */
  length: number;
}

const HEADER = 30;
/** 가까운 빈틈은 묶어서 한 번에 읽음 */
const JOIN = 256 * 1024;
const READ = 4 * 1024 * 1024;
/** 여기까지만 살펴봄 (앞에 붙은 큰 데이터까지 다 읽느라 목록이 늦게 나오지 않게) */
const LIMIT = 256 * 1024 * 1024;

/** 로컬 파일 헤더로 보이는지 (표시 네 바이트가 우연히 맞은 것을 거름) */
function isHeader(b: Uint8Array, at: number) {
  const u16 = (i: number) => b[at + i] | (b[at + i + 1] << 8);
  const name = u16(26);
  return (
    b[at] === 0x50 &&
    b[at + 1] === 0x4b &&
    b[at + 2] === 3 &&
    b[at + 3] === 4 &&
    // 풀 때 필요한 판 (6.3까지), 이름의 길이
    b[at + 4] <= 63 &&
    name > 0 &&
    name < 4096
  );
}

/** end: 중앙 디렉터리가 시작하는 자리 */
export async function findUnlisted(
  file: Blob,
  spans: Span[],
  end: number
): Promise<'found' | 'none' | 'partial'> {
  const gaps: [from: number, to: number][] = [];
  let at = 0;
  for (const { offset, length } of [...spans].sort(
    (a, b) => a.offset - b.offset
  )) {
    if (offset - at >= HEADER) gaps.push([at, offset]);
    at = Math.max(at, offset + length);
  }
  if (end - at >= HEADER) gaps.push([at, end]);

  let read = 0;
  for (let i = 0; i < gaps.length; ) {
    const from = gaps[i][0];
    // 큰 빈틈은 나눠 읽음 (경계에 걸친 헤더도 보이게 조금 겹침)
    let last = i;
    while (
      last + 1 < gaps.length &&
      gaps[last + 1][0] - gaps[last][1] <= JOIN &&
      gaps[last + 1][1] - from <= READ
    )
      last++;
    const to = Math.min(gaps[last][1], from + READ);
    if ((read += to - from) > LIMIT) return 'partial';
    const b = new Uint8Array(await file.slice(from, to).arrayBuffer());
    for (let k = i; k <= last; k++) {
      const stop = Math.min(gaps[k][1], to) - HEADER;
      for (let p = gaps[k][0]; p <= stop; p++) {
        p = b.indexOf(0x50, p - from) + from;
        if (p < from || p > stop) break;
        if (isHeader(b, p - from)) return 'found';
      }
    }
    if (to < gaps[last][1]) gaps[last][0] = to - HEADER + 1;
    else last++;
    i = last;
  }
  return 'none';
}

/**
 * 목록 뒤에 남은 것이 ZIP64의 끝 표시(56바이트 이상 + 20바이트)뿐인지
 * (Info-ZIP이 표준 입력으로 받은 것을 압축하면, 필요하지 않아도 넣음)
 */
export async function onlyZip64End(file: Blob, at: number): Promise<boolean> {
  const view = async (from: number, length: number) =>
    new DataView(await file.slice(from, from + length).arrayBuffer());
  const record = await view(at, 12);
  if (record.byteLength < 12 || record.getUint32(0, true) !== 0x06064b50)
    return false;
  const locator = at + 12 + Number(record.getBigUint64(4, true));
  const rest = await view(locator, 24);
  return (
    rest.byteLength === 24 &&
    rest.getUint32(0, true) === 0x07064b50 &&
    rest.getUint32(20, true) === 0x06054b50
  );
}
