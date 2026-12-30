/**
 * ZIP 만들기 (압축하지 않고 담기만): 내용을 그대로 두고 차례로 흘려 쓰므로 큰 파일도 메모리에 올리지 않음
 * 4GB나 65,535개를 넘으면 ZIP64로
 */

const BIG = 0xffffffff;
const encoder = new TextEncoder();

type Field = [bytes: 2 | 4 | 8, value: number];

/** 값들을 리틀 엔디언으로 이어 붙임 */
function pack(fields: Field[], ...tail: Uint8Array[]) {
  const head = fields.reduce((n, [bytes]) => n + bytes, 0);
  const out = new Uint8Array(tail.reduce((n, b) => n + b.length, head));
  const view = new DataView(out.buffer);
  let at = 0;
  for (const [bytes, value] of fields) {
    if (bytes === 2) view.setUint16(at, value, true);
    else if (bytes === 4) view.setUint32(at, value, true);
    else view.setBigUint64(at, BigInt(value), true);
    at += bytes;
  }
  for (const b of tail) {
    out.set(b, at);
    at += b.length;
  }
  return out;
}

/** ZIP의 시각 (2초 단위, 시간대 없음, 1980~2107년) */
function dosTime(d: Date, local: boolean): [time: number, date: number] {
  const [y, mo, day, h, mi, s] = local
    ? [
        d.getUTCFullYear(),
        d.getUTCMonth(),
        d.getUTCDate(),
        d.getUTCHours(),
        d.getUTCMinutes(),
        d.getUTCSeconds(),
      ]
    : [
        d.getFullYear(),
        d.getMonth(),
        d.getDate(),
        d.getHours(),
        d.getMinutes(),
        d.getSeconds(),
      ];
  if (y < 1980 || y > 2107) return [0, 0x21];
  return [
    (h << 11) | (mi << 5) | (s >> 1),
    ((y - 1980) << 9) | ((mo + 1) << 5) | day,
  ];
}

export interface ZipTime {
  ms?: number;
  /** 시간대 없는 벽시계 시각을 UTC 자리에 담은 값 (FAT) */
  local?: boolean;
}

export class ZipWriter {
  private offset = 0;
  private central: Uint8Array[] = [];

  constructor(
    private readonly write: (part: Blob | Uint8Array) => Promise<void>
  ) {}

  private async put(part: Blob | Uint8Array) {
    await this.write(part);
    this.offset += part instanceof Blob ? part.size : part.length;
  }

  /** 파일 하나 (crc: 내용의 CRC-32) */
  async add(
    name: string,
    content: Blob,
    crc: number,
    { ms, local }: ZipTime = {}
  ) {
    const path = encoder.encode(name);
    const { size } = content;
    const start = this.offset;
    const [time, date] = dosTime(new Date(ms ?? 0), !!local);
    // 시간대가 있는 시각은 초 단위 UTC로도 (풀 때 다른 시간대에서도 그대로)
    const seconds = Math.floor((ms ?? 0) / 1000);
    const stamp =
      ms !== undefined && !local && Math.abs(seconds) < 2 ** 31
        ? pack(
            [
              [2, 0x5455],
              [2, 5],
            ],
            new Uint8Array([1]),
            pack([[4, seconds >>> 0]])
          )
        : new Uint8Array();
    const large = size >= BIG;
    const far = start >= BIG;
    const sizes = (extra: Uint8Array): Field[] => [
      [2, 0x0800], // 이름은 UTF-8
      [2, 0], // 압축하지 않음
      [2, time],
      [2, date],
      [4, crc],
      [4, large ? BIG : size],
      [4, large ? BIG : size],
      [2, path.length],
      [2, extra.length],
    ];
    const zip64 = (values: number[]) =>
      values.length
        ? pack([
            [2, 1],
            [2, 8 * values.length],
            ...values.map((v): Field => [8, v]),
          ])
        : new Uint8Array();

    const localExtra = pack([], zip64(large ? [size, size] : []), stamp);
    await this.put(
      pack(
        [[4, 0x04034b50], [2, large ? 45 : 20], ...sizes(localExtra)],
        path,
        localExtra
      )
    );
    await this.put(content);

    const extra = pack(
      [],
      zip64([...(large ? [size, size] : []), ...(far ? [start] : [])]),
      stamp
    );
    const version = large || far ? 45 : 20;
    this.central.push(
      pack(
        [
          [4, 0x02014b50],
          [2, version],
          [2, version],
          ...sizes(extra),
          [2, 0], // 설명 길이
          [2, 0], // 디스크 번호
          [2, 0],
          [4, 0],
          [4, far ? BIG : start],
        ],
        path,
        extra
      )
    );
  }

  /** 목록을 쓰고 끝냄 */
  async finish() {
    const start = this.offset;
    const count = this.central.length;
    await this.put(new Blob(this.central as BlobPart[]));
    const size = this.offset - start;
    if (count >= 0xffff || start >= BIG || size >= BIG) {
      const end = this.offset;
      await this.put(
        pack([
          [4, 0x06064b50],
          [8, 44],
          [2, 45],
          [2, 45],
          [4, 0],
          [4, 0],
          [8, count],
          [8, count],
          [8, size],
          [8, start],
          [4, 0x07064b50],
          [4, 0],
          [8, end],
          [4, 1],
        ])
      );
    }
    await this.put(
      pack([
        [4, 0x06054b50],
        [2, 0],
        [2, 0],
        [2, Math.min(count, 0xffff)],
        [2, Math.min(count, 0xffff)],
        [4, Math.min(size, BIG)],
        [4, Math.min(start, BIG)],
        [2, 0],
      ])
    );
  }
}

const RESERVED = /^(con|prn|aux|nul|com[\d¹²³]|lpt[\d¹²³]) *(\.|$)/i;

/**
 * 윈도우에서도 풀 수 있는 이름으로 (원래 경로는 목록 파일에 그대로 적음)
 * 이미지 안의 이름은 믿을 수 없으므로 "..", 역슬래시, 제어 글자로 다른 폴더에 풀리지 않게 함
 */
const safeName = (name: string) =>
  name
    .replace(/[<>:"\\|?*\x00-\x1f\x7f]/g, '_')
    .replace(/[. ]+$/, (dots) => '_'.repeat(dots.length))
    .replace(RESERVED, '_$&');

/** ZIP의 이름은 65,535바이트까지라, 이보다 긴 경로는 짧은 폴더로 옮김 (원래 경로는 목록 파일에) */
const MAX_PATH = 60_000;
const LONG_PATHS = 'long-paths/';

/**
 * 이미지 안 경로를 ZIP 안의 이름으로 바꾸는 함수를 만듦
 * 풀었을 때 겹치는 이름(대소문자나 한글 자모만 다른 것, 폴더와 파일이 같은 이름)에는 번호를 붙임
 */
export function zipNames() {
  const used = new Set<string>();
  const next = new Map<string, number>();
  // 원래 폴더 경로 → ZIP 안의 폴더 (같은 폴더의 파일은 같은 곳에)
  const folders = new Map([['', '']]);
  const fold = (s: string) => s.normalize('NFC').toLowerCase();
  const assign = (parent: string, name: string) => {
    let path = parent + safeName(name);
    if (path.length * 3 > MAX_PATH && encoder.encode(path).length > MAX_PATH)
      path = LONG_PATHS + safeName(name);
    let out = path;
    if (used.has(fold(out))) {
      const [, base, ext] = /^(.*?[^/])(\.[^./]*)?$/s.exec(path) ?? [, path];
      let n = next.get(fold(path)) ?? 2;
      do out = `${base} (${n++})${ext ?? ''}`;
      while (used.has(fold(out)));
      next.set(fold(path), n);
    }
    used.add(fold(out));
    return out;
  };
  return (path: string) => {
    const parts = path.split('/').filter(Boolean);
    const file = parts.pop() ?? '';
    let raw = '';
    for (const part of parts) {
      const parent = folders.get(raw)!;
      raw += `/${part}`;
      if (!folders.has(raw)) folders.set(raw, `${assign(parent, part)}/`);
    }
    return assign(folders.get(raw)!, file);
  };
}
