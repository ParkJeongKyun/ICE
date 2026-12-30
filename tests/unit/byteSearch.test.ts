import { describe, expect, it } from 'vitest';
import {
  hexPattern,
  searchBytes,
  textPatterns,
  type BytePattern,
} from '@/utils/byteSearch';

const reader = (data: Uint8Array) => (offset: number, length: number) =>
  data.subarray(offset, offset + length);
const run = (
  data: Uint8Array,
  patterns: BytePattern[],
  options?: Parameters<typeof searchBytes>[3]
) => searchBytes(reader(data), data.length, patterns, options);
const hex = (input: string) => {
  const p = hexPattern(input);
  if (typeof p === 'string') throw new Error(p);
  return [p];
};
const places = (found: ReturnType<typeof run>) =>
  found.matches.map((m) => [m.index, m.encoding]);

describe('텍스트', () => {
  it('CP949의 모든 글자를 그 글자로 찾음 (읽는 소리에 따라 코드가 여럿인 한자도)', () => {
    const decoder = new TextDecoder('euc-kr', { fatal: true });
    const missed: string[] = [];
    let count = 0;
    for (let lead = 0x81; lead < 0xff; lead++)
      for (let trail = 0x41; trail < 0xff; trail++) {
        const bytes = Uint8Array.from([lead, trail]);
        let char;
        try {
          char = decoder.decode(bytes);
        } catch {
          continue;
        }
        if ([...char].length !== 1) continue;
        count++;
        const found = textPatterns(char, false).some(
          ({ encoding, cells }) =>
            encoding === 'CP949' && cells.flat().join() === bytes.join()
        );
        if (!found) missed.push(char);
      }
    expect(count).toBeGreaterThan(8_000); // (Node는 KS X 1001 글자만 앎)
    expect(missed).toEqual([]);
  });

  it('한글을 UTF-8, 풀어쓴 UTF-8, UTF-16, CP949에서 찾음', () => {
    const word = '한글';
    const data = Uint8Array.from([
      ...new TextEncoder().encode(word), // 0
      ...[0, 0xd5, 0x5c, 0, 0], // 6
      ...[0x5c, 0xd5, 0x00, 0xae], // 11: UTF-16LE
      ...[0xc7, 0xd1, 0xb1, 0xdb], // 15: CP949
      ...new TextEncoder().encode(word.normalize('NFD')), // 19
    ]);
    expect(places(run(data, textPatterns(word, true)))).toEqual([
      [0, 'UTF-8'],
      [11, 'UTF-16LE'],
      [15, 'CP949'],
      [19, 'UTF-8'],
    ]);
  });

  it('대소문자 무시는 영문만, 다른 글자의 바이트는 건드리지 않음', () => {
    const data = new TextEncoder().encode('exif EXIF ExIf');
    expect(run(data, textPatterns('Exif', true)).matches).toHaveLength(3);
    expect(run(data, textPatterns('EXIF', false)).matches).toHaveLength(1);
    // 'š'(U+0161)의 UTF-16 첫 바이트는 'a'와 같은 값: 41 01(다른 글자)은 찾지 않음
    const utf16 = textPatterns('š', true).find(
      (p) => p.encoding === 'UTF-16LE'
    );
    expect(utf16?.cells).toEqual([[0x61], [0x01]]);
    // 숫자·기호는 대소문자가 없음 ('@'와 '`'를 같게 보지 않음)
    expect(run(Uint8Array.of(0x60), textPatterns('@', true)).matches).toEqual(
      []
    );
  });

  it('영문은 UTF-8과 UTF-16 두 가지로만', () => {
    expect(textPatterns('MZ', false).map((p) => p.encoding)).toEqual([
      'UTF-8',
      'UTF-16LE',
    ]);
    expect(textPatterns('é', false).map((p) => p.encoding)).toContain('CP1252');
  });
});

describe('헥스', () => {
  it('여러 쓰는 법과 와일드카드', () => {
    for (const s of ['4D5A', '4d 5a', '0x4D, 0x5A', '\\x4D\\x5A', '4D-5A'])
      expect(hex(s)[0].cells).toEqual([[0x4d], [0x5a]]);
    const data = Uint8Array.of(0x4d, 0, 0x5a, 0x4d, 9, 0x5b, 0x4d, 1, 0x6a);
    expect(run(data, hex('4D ?? 5?')).matches.map((m) => m.index)).toEqual([
      0, 3,
    ]);
    expect(run(data, hex('4D ?? ?A')).matches.map((m) => m.index)).toEqual([
      0, 6,
    ]);
  });

  it('잘못 쓴 값은 고쳐 찾지 않고 이유를 알림', () => {
    expect(hexPattern('ABC')).toBe('oddDigits');
    expect(hexPattern('4 D5A')).toBe('oddDigits');
    expect(hexPattern('IHDR')).toBe('notHex');
    expect(hexPattern('?? ??')).toBe('onlyWildcards');
  });
});

it('무작위 자료에서 하나씩 견준 결과와 같음 (토막 경계, 이어 찾기 포함)', () => {
  let seed = 7;
  const random = (n: number) =>
    (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
  for (let round = 0; round < 3000; round++) {
    const data = Uint8Array.from({ length: random(200) }, () => random(3));
    const patterns: BytePattern[] = Array.from(
      { length: 1 + random(3) },
      () => ({
        encoding: 'hex',
        cells: Array.from({ length: 1 + random(5) }, () =>
          random(5) === 0 ? null : random(4) === 0 ? [0, 1] : [random(3)]
        ),
      })
    );
    const expected = patterns
      .flatMap(({ cells }, order) => {
        const out: [number, number, number][] = [];
        for (let i = 0; i + cells.length <= data.length; ) {
          if (cells.every((c, j) => !c || c.includes(data[i + j]))) {
            out.push([i, order, cells.length]);
            i += cells.length;
          } else i++;
        }
        return out;
      })
      .sort((a, b) => a[0] - b[0] || a[1] - b[1])
      .map(([i, , length]) => `${i}+${length}`);
    const options = { chunk: 1 + random(40), max: 1 + random(9) };
    const step = 1 + random(60);
    let end = step;
    const got: string[] = [];
    const wrong: number[] = [];
    let from: number[] | undefined;
    do {
      const part = run(data, patterns, { ...options, from, end });
      if (part.matches.length < options.max) end += step;
      for (const m of part.matches) {
        got.push(`${m.index}+${m.length}`);
        // (expect를 수만 번 부르면 느려 다른 것만 모음)
        for (let i = 0; i < m.length; i++)
          if (m.bytes[m.at + i] !== data[m.index + i]) wrong.push(m.index);
      }
      from = part.next;
    } while (from);
    expect(wrong).toEqual([]);
    expect(got).toEqual(expected);
  }
  // 검색을 수만 번 하므로 다른 테스트와 함께 돌면 몇 초 걸림
}, 60_000);

it('덜 읽히면 없다고 하지 않고 예외', () => {
  expect(() => searchBytes(() => new Uint8Array(3), 10, hex('FF'))).toThrow();
});

it('치지 않을 자리는 개수에 넣지 않고 정한 곳부터 다시 찾음', () => {
  const data = new Uint8Array(100).fill(1).fill(0, 20, 60);
  const read = (at: number, n: number) => data.subarray(at, at + n);
  const pattern = hexPattern('00 00') as BytePattern;
  // [20, 50)이 손상됨
  const skip = (index: number, length: number) =>
    index < 50 && index + length > 20 ? 50 : undefined;
  const found = searchBytes(read, 100, [pattern], { max: 3, skip });
  expect(found.matches.map((m) => m.index)).toEqual([50, 52, 54]);
  expect(found.next).toEqual([56]);
  const all = searchBytes(read, 100, [pattern], { overlap: true, skip });
  expect(all.matches).toHaveLength(9);
});
