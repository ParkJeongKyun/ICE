/** E01: 조각이 모두 있는지, 취득 정보, 열지 못한 이유 */
import type { DiskSource } from './engine';

/** 화면은 이 문구로 나머지 조각을 함께 고르라고 안내함 */
export const EWF_MISSING = 'ewf: missing segments';
export const EWF_MIXED = 'ewf: segments do not belong together';
/** 조각의 위치를 모두 기억할 메모리가 모자람 (수 TB) */
export const EWF_TOO_LARGE = 'ewf: image is too large';

const EWF_MAGIC = [0x45, 0x56, 0x46, 0x09, 0x0d, 0x0a, 0xff, 0x00];
/** 파일 머리의 크기, 섹션 머리의 크기 */
const HEADER = 13;
const SECTION = 76;

function bytes(file: DiskSource, offset: number, length: number): Uint8Array {
  const b = new Uint8Array(length);
  return offset < 0 ? b : b.subarray(0, file.read(offset, b));
}
const sectionName = (b: Uint8Array) =>
  /^[a-z0-9]*/.exec(String.fromCharCode(...b.subarray(0, 16)))![0];

export const isEwf = (file: DiskSource) => {
  const head = bytes(file, 0, EWF_MAGIC.length);
  return EWF_MAGIC.every((v, i) => head[i] === v);
};

/**
 * 조각을 번호 순서로, 빠진 것이 있으면 오류
 * (libewf는 뒤의 조각이 없어도 그냥 열고, 없는 곳을 읽을 때에야 실패함)
 */
export function orderSegments(files: DiskSource[]): DiskSource[] {
  const numbered = files
    .map((file) => {
      const head = bytes(file, 0, HEADER);
      return { file, number: isEwf(file) ? head[9] | (head[10] << 8) : 0 };
    })
    .sort((a, b) => a.number - b.number);
  if (numbered.some(({ number }, i) => number !== i + 1))
    throw new Error(EWF_MISSING);
  const last = numbered[numbered.length - 1].file;
  // 마지막 섹션: done이면 끝, next면 다음 조각이 있음
  if (sectionName(bytes(last, last.size - SECTION, SECTION)) === 'next')
    throw new Error(EWF_MISSING);
  return numbered.map(({ file }) => file);
}

export function ewfProblem(error: unknown): unknown {
  if (
    error instanceof Error &&
    /^ewf:.*(memory|unable to (create|resize|allocate))/is.test(
      error.message
    ) &&
    !/checksum|unable to read section/i.test(error.message)
  )
    return new Error(EWF_TOO_LARGE);
  return error instanceof Error &&
    /^ewf:.*(does not match|set identifier)/is.test(error.message) &&
    !/checksum does not match/i.test(error.message)
    ? new Error(EWF_MIXED)
    : error;
}

/** libewf의 이름 → 화면이 쓰는 이름 (utils/diskImage의 EWF_FIELDS) */
const FIELDS: Record<string, string> = {
  case_number: 'Case Number',
  evidence_number: 'Evidence number',
  examiner_name: 'Examiner name',
  description: 'Unique description',
  acquiry_date: 'Acquisition date and time',
  model: 'Model',
  serial_number: 'Serial Number',
  notes: 'Notes',
  read_errors: 'read_errors',
  MD5: 'MD5',
  SHA1: 'SHA1',
};

export function ewfInfo(
  info: Record<string, string>,
  first: DiskSource
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, name] of Object.entries(FIELDS))
    if (info[key]?.trim()) out[name] = info[key];
  const date = info.acquiry_date && Date.parse(`${info.acquiry_date} UTC`);
  if (date) {
    // EnCase의 머리(header2)에는 유닉스 시각이, 다른 도구의 머리에는 시간대 없는 벽시계 시각이 적힘
    const exact = sectionName(bytes(first, HEADER, SECTION)) === 'header2';
    const d = new Date(date);
    out[FIELDS.acquiry_date] = exact
      ? String(date / 1000)
      : [
          d.getUTCFullYear(),
          d.getUTCMonth() + 1,
          d.getUTCDate(),
          d.getUTCHours(),
          d.getUTCMinutes(),
          d.getUTCSeconds(),
        ].join(' ');
  }
  return out;
}
