/**
 * 바이트 검색: 검색어를 바이트 패턴으로 바꾸고, 파일을 토막으로 읽으며 찾음
 * 자리마다 '받아들이는 바이트'를 두어 와일드카드(4D ?? 5A)와 대소문자 무시를 같은 방법으로 처리
 */

/** 한 자리에서 받아들이는 바이트들 (null이면 아무 바이트나) */
export type Cell = number[] | null;

/** 텍스트를 찾은 인코딩 (hex: 바이트로 찾음) */
export type SearchEncoding = 'UTF-8' | 'UTF-16LE' | 'CP949' | 'CP1252' | 'hex';

export interface BytePattern {
  encoding: SearchEncoding;
  cells: Cell[];
}

export interface SearchMatch {
  index: number;
  length: number;
  encoding: SearchEncoding;
  /** 찾은 곳과 그 앞뒤의 바이트 */
  bytes: Uint8Array;
  /** bytes 안에서 찾은 곳이 시작하는 자리 */
  at: number;
}

export interface SearchFound {
  matches: SearchMatch[];
  /** 최대 개수나 end에서 멈춤: 이어서 찾을 자리 (끝까지 찾았으면 없음) */
  next?: SearchCursor;
}
/** 이어서 찾을 자리: 패턴마다 다음에 볼 위치 */
export type SearchCursor = number[];

/** 패턴의 최대 길이 (바이트) */
export const MAX_PATTERN = 1024;
/** 한 번에 찾는 최대 개수 */
export const MAX_MATCHES = 1000;
const CHUNK = 4 * 1024 * 1024;
/** 찾은 곳 앞뒤로 함께 돌려주는 바이트 수, 찾은 곳에서 보여 줄 최대 길이 */
const AROUND = 24;
const SHOWN = 64;

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** 옛 한글·서유럽 인코딩은 브라우저가 쓰기를 지원하지 않아, 모든 바이트를 읽어 거꾸로 찾는 표를 만듦 */
const tables = new Map<string, Map<string, number[]>>();
function legacyTable(label: 'euc-kr' | 'windows-1252') {
  const known = tables.get(label);
  if (known) return known;
  const table = new Map<string, number[]>();
  const decoder = new TextDecoder(label);
  const put = (bytes: number[]) => {
    const char = decoder.decode(Uint8Array.from(bytes));
    if (!char.includes('\ufffd') && [...char].length === 1 && !table.has(char))
      table.set(char, bytes);
  };
  for (const b of range(0, 0xff)) put([b]);
  // 'euc-kr'은 브라우저에서 확장 완성형(CP949)까지 뜻함
  if (label === 'euc-kr')
    for (const lead of range(0x81, 0xfe))
      for (const trail of range(0x41, 0xfe)) put([lead, trail]);
  tables.set(label, table);
  return table;
}

const utf8 = (char: string) => [...new TextEncoder().encode(char)];
const utf16 = (char: string) =>
  [...char].flatMap((c) =>
    Array.from({ length: c.length }, (_, i) => c.charCodeAt(i)).flatMap((u) => [
      u & 0xff,
      u >> 8,
    ])
  );

/**
 * 텍스트를 파일에 적혀 있을 만한 인코딩마다의 패턴으로
 * 대소문자 무시는 영문만 (글자마다 처리: 한글의 뒤 바이트가 영문자와 같은 값일 수 있음)
 */
export function textPatterns(text: string, ignoreCase: boolean): BytePattern[] {
  const encode = (
    source: string,
    encoding: SearchEncoding,
    toBytes: (char: string) => number[] | undefined
  ): BytePattern | null => {
    const cells: Cell[] = [];
    for (const char of source) {
      const bytes = toBytes(char);
      if (!bytes) return null;
      const letter = ignoreCase && /[a-z]/i.test(char);
      bytes.forEach((b, i) =>
        cells.push(letter && i === 0 ? [b | 0x20, b & ~0x20] : [b])
      );
    }
    return { encoding, cells };
  };
  // 맥에서 온 이름은 한글이 자모로 풀려 있음 (NFD)
  const forms = [
    ...new Set([text, text.normalize('NFC'), text.normalize('NFD')]),
  ];
  const nfc = text.normalize('NFC');
  const all = [
    ...forms.map((f) => encode(f, 'UTF-8', utf8)),
    ...forms.map((f) => encode(f, 'UTF-16LE', utf16)),
    // 입력한 그대로도: 두음법칙을 따른 한자(이민수의 李)는 코드가 따로 있는데 NFC가 다른 글자로 바꿈
    ...[text, nfc].map((f) =>
      encode(f, 'CP949', (c) => legacyTable('euc-kr').get(c))
    ),
    encode(nfc, 'CP1252', (c) => legacyTable('windows-1252').get(c)),
  ];
  // 영문만 있으면 UTF-8과 옛 인코딩의 바이트가 같으므로 하나만
  const seen = new Set<string>();
  return all.filter((p): p is BytePattern => {
    if (!p?.cells.length) return false;
    const key = JSON.stringify(p.cells);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export type HexProblem = 'notHex' | 'oddDigits' | 'onlyWildcards';

/**
 * 헥스 검색어를 패턴으로: '4D 5A', '0x4D,0x5A', '\x4D\x5A', 와일드카드 '4D ?? 5?'
 * 잘못 쓴 값을 짐작해 고치지 않고 이유를 알림
 */
export function hexPattern(input: string): BytePattern | HexProblem {
  const text = input.replace(/0x|\\x/gi, ' ').replace(/[\s,;:-]+/g, ' ');
  const parts = text.trim().split(' ').filter(Boolean);
  if (!parts.every((p) => /^[0-9a-f?]+$/i.test(p))) return 'notHex';
  // 띄어 쓴 덩어리마다 두 자리씩이어야 함 ('4 D5A'를 '4D 5A'로 읽지 않게)
  if (parts.some((p) => p.length % 2)) return 'oddDigits';
  const cells = parts
    .flatMap((p) => p.match(/../g) ?? [])
    .map((pair): Cell => {
      if (pair === '??') return null;
      const [high, low] = pair;
      const highs = high === '?' ? range(0, 15) : [parseInt(high, 16)];
      const lows = low === '?' ? range(0, 15) : [parseInt(low, 16)];
      return highs.flatMap((h) => lows.map((l) => h * 16 + l));
    });
  if (cells.length && cells.every((c) => !c)) return 'onlyWildcards';
  return { encoding: 'hex', cells };
}

/** Boyer-Moore-Horspool에 쓸 표: 자리마다 받아들이는 바이트, 마지막 바이트를 보고 건너뛸 수 */
function compile({ cells }: BytePattern) {
  const length = cells.length;
  const accept = new Uint8Array(length * 256);
  const skip = new Int32Array(256).fill(length);
  cells.forEach((cell, i) => {
    for (const b of cell ?? range(0, 255)) {
      accept[i * 256 + b] = 1;
      if (i < length - 1) skip[b] = length - 1 - i;
    }
  });
  return { length, accept, skip };
}
type Compiled = ReturnType<typeof compile>;

/** data의 [from, to)에서 시작하는 첫 자리 (없으면 -1) */
function find(
  data: Uint8Array,
  { length, accept, skip }: Compiled,
  from: number,
  to: number
) {
  const last = length - 1;
  const lastRow = last * 256;
  const end = Math.min(to, data.length - last);
  for (let i = from; i < end; ) {
    const tail = data[i + last];
    if (accept[lastRow + tail]) {
      let j = 0;
      while (j < last && accept[j * 256 + data[i + j]]) j++;
      if (j === last) return i;
    }
    i += skip[tail];
  }
  return -1;
}

/**
 * 파일을 토막으로 읽으며 모든 패턴을 찾음 (위치 순, 한 패턴의 결과끼리는 겹치지 않게, overlap이면 겹쳐도)
 * read는 그 범위를 모두 돌려줘야 하고, 읽지 못하면 예외를 던져야 함 (덜 읽은 것을 '없음'으로 보이지 않게)
 */
export function searchBytes(
  read: (offset: number, length: number) => Uint8Array,
  size: number,
  patterns: BytePattern[],
  {
    max = MAX_MATCHES,
    from = [],
    end: stop = size,
    chunk = CHUNK,
    overlap = false,
    skip,
  }: {
    max?: number;
    from?: SearchCursor;
    /** 여기 앞에서 시작하는 것까지만 (한 토막씩 나눠 찾을 때) */
    end?: number;
    chunk?: number;
    overlap?: boolean;
    /** 찾은 것으로 치지 않을 자리면 그 패턴을 다시 찾기 시작할 위치 (개수에도 넣지 않음) */
    skip?: (index: number, length: number) => number | undefined;
  } = {}
): SearchFound {
  const compiled = patterns.map(compile);
  const longest = Math.max(...compiled.map((p) => p.length));
  const next = patterns.map((_, i) => from[i] ?? 0);
  const matches: SearchMatch[] = [];

  for (
    let start = Math.min(...next);
    start < Math.min(stop, size);
    start += chunk
  ) {
    const end = Math.min(stop, size, start + chunk);
    const base = Math.max(0, start - AROUND);
    const until = Math.min(size, end + longest - 1 + AROUND);
    const data = read(base, until - base);
    if (data.length !== until - base) throw new Error('SEARCH_READ_FAILED');

    // 패턴마다 이 토막의 다음 자리를 들고, 가장 앞선 것부터 (여러 인코딩의 결과가 위치 순이 되게)
    const at = compiled.map((p, i) =>
      find(data, p, Math.max(next[i], start) - base, end - base)
    );
    for (;;) {
      let first = -1;
      at.forEach((v, i) => {
        if (v >= 0 && (first < 0 || v < at[first])) first = i;
      });
      if (first < 0) break;
      const found = at[first];
      const { length } = compiled[first];
      const past = skip?.(base + found, length);
      if (past !== undefined) {
        next[first] = Math.max(past, base + found + 1);
        at[first] = find(data, compiled[first], next[first] - base, end - base);
        continue;
      }
      if (matches.length === max)
        // 아직 돌려주지 않은 첫 자리부터 이어 찾음
        return {
          matches,
          next: next.map((n) => Math.max(n, base + found)),
        };
      const cut = Math.max(0, found - AROUND);
      matches.push({
        index: base + found,
        length,
        encoding: patterns[first].encoding,
        bytes: data.slice(cut, found + Math.min(length, SHOWN) + AROUND),
        at: found - cut,
      });
      next[first] = base + found + (overlap ? 1 : length);
      at[first] = find(data, compiled[first], next[first] - base, end - base);
    }
  }
  return stop < size
    ? { matches, next: next.map((n) => Math.max(n, stop)) }
    : { matches };
}
