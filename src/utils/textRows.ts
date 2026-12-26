import {
  decodeText,
  type Decoded,
  type TextEncoding,
} from '@/utils/textDecode';

/** 화면의 한 줄 (긴 줄은 폭에 맞춰 여러 줄로) */
export interface TextRow {
  /** 파일에서 이 줄이 시작하고 끝나는 바이트 (끝은 줄 바꿈까지) */
  start: number;
  end: number;
  /** 보이는 글 (줄 바꿈 제외) */
  text: string;
  /** text[i]가 시작하는 바이트, 마지막은 글이 끝나는 바이트 */
  at: number[];
}

const CHUNK = 64 * 1024;
/** 붙들고 있는 조각 수 (오래 안 쓴 것부터 버림) */
const MAX_CHUNKS = 16;
/** 한 줄에 넣는 글자의 최대 수 (폭이 없는 글자가 끝없이 이어져도) */
const MAX_UNITS = 1000;
const LOOK_BACK = 16 * 1024;
/** 줄 바꿈이 없는 긴 글을 나누기 시작하는 단위 */
const BLOCK = CHUNK * 4;

/**
 * 파일을 화면 폭에 맞춘 줄로: 보는 자리의 앞뒤만 읽음
 * 줄 번호 대신 바이트 위치로 다니므로, 몇 GB 파일도 처음부터 세지 않고 아무 데나 갈 수 있음
 */
export class TextRows {
  private chunks = new Map<number, Promise<Uint8Array>>();

  constructor(
    private file: Blob,
    private encoding: TextEncoding,
    /** 한 줄의 폭과 글자마다의 폭 (같은 단위) */
    private width: number,
    private widthOf: (char: string) => number
  ) {}

  private chunk(index: number) {
    let found = this.chunks.get(index);
    this.chunks.delete(index);
    found ??= this.file
      .slice(index * CHUNK, (index + 1) * CHUNK)
      .arrayBuffer()
      .then((b) => new Uint8Array(b));
    this.chunks.set(index, found);
    // 읽지 못한 것은 기억하지 않음 (다음에 다시 읽게)
    found.catch(() => this.chunks.delete(index));
    if (this.chunks.size > MAX_CHUNKS)
      this.chunks.delete(this.chunks.keys().next().value!);
    return found;
  }

  private async bytes(from: number, to: number) {
    const end = Math.min(to, this.file.size);
    const out = new Uint8Array(Math.max(0, end - from));
    for (let i = Math.floor(from / CHUNK); i * CHUNK < end; i++) {
      const chunk = await this.chunk(i);
      const a = Math.max(from, i * CHUNK);
      const b = Math.min(end, (i + 1) * CHUNK);
      out.set(chunk.subarray(a - i * CHUNK, b - i * CHUNK), a - from);
    }
    return out;
  }

  /** 줄로 나눔 (open: 뒤에 더 있어, 끝나지 않은 마지막 줄은 뺌) */
  private layout(
    { text, offsets }: Decoded,
    base: number,
    first: number,
    limit: number,
    open: boolean
  ): TextRow[] {
    const rows: TextRow[] = [];
    let from = first;
    let x = 0;
    const push = (textEnd: number, next: number) => {
      const at: number[] = [];
      for (let k = from; k <= textEnd; k++) at.push(base + offsets[k]);
      rows.push({
        start: base + offsets[from],
        end: base + offsets[next],
        text: text.slice(from, textEnd),
        at,
      });
      from = next;
      x = 0;
    };
    let i = first;
    while (i < text.length && rows.length < limit) {
      const c = text[i];
      if (c === '\n' || c === '\r') {
        // 끝의 \r은 \r\n이 갈린 것일 수 있음
        if (c === '\r' && i + 1 === text.length && open) return rows;
        const next = c === '\r' && text[i + 1] === '\n' ? i + 2 : i + 1;
        push(i, next);
        i = next;
        continue;
      }
      const char = String.fromCodePoint(text.codePointAt(i)!);
      const w = this.widthOf(char);
      if (i > from && (x + w > this.width || i - from >= MAX_UNITS)) push(i, i);
      x += w;
      i += char.length;
    }
    if (rows.length < limit && from < text.length && !open)
      push(text.length, text.length);
    return rows;
  }

  /** from 바로 뒤의, 글자가 시작하는 자리 */
  private async aligned(from: number) {
    if (from <= 0) return 0;
    if (this.encoding.startsWith('utf-16')) return from - (from % 2);
    if (this.encoding === 'windows-1252') return from;
    const b = await this.bytes(from, from + 4096);
    if (this.encoding === 'utf-8') {
      let i = 0;
      while (i < 3 && (b[i] & 0xc0) === 0x80) i++;
      return from + i;
    }
    // CP949: 두 바이트 글자의 뒤에는 0x40보다 작은 바이트(띄어쓰기, 숫자, 줄 바꿈)가 오지 않음
    const i = b.findIndex((v) => v < 0x40);
    return i < 0 ? from : from + i;
  }

  /** byte와 같거나 바로 앞의, 글자가 시작하는 자리 */
  private async alignedBack(byte: number) {
    if (byte <= 0 || this.encoding === 'windows-1252') return Math.max(0, byte);
    if (this.encoding.startsWith('utf-16')) return byte - (byte % 2);
    const from = Math.max(0, byte - 4096);
    const b = await this.bytes(from, byte + 1);
    let i = b.length - 1;
    if (this.encoding === 'utf-8') {
      for (let k = 0; k < 3 && i > 0 && (b[i] & 0xc0) === 0x80; k++) i--;
      return from + i;
    }
    // CP949: 0x40보다 작은 바이트의 바로 뒤는 늘 글자의 시작
    while (i > 0 && b[i - 1] >= 0x40) i--;
    return from + i;
  }

  /** start(줄의 시작)부터 count줄 */
  async from(start: number, count: number): Promise<TextRow[]> {
    const rows: TextRow[] = [];
    let at = start;
    while (rows.length < count && at < this.file.size) {
      const b = await this.bytes(at, at + CHUNK);
      const open = at + b.length < this.file.size;
      const more = this.layout(
        decodeText(b, this.encoding),
        at,
        0,
        count - rows.length,
        open
      );
      if (!more.length) break;
      rows.push(...more);
      at = more[more.length - 1].end;
    }
    return rows;
  }

  /** end(줄의 끝)에서 끝나는 앞의 줄들, 많아야 count줄 */
  async before(end: number, count: number): Promise<TextRow[]> {
    if (end <= 0) return [];
    for (let look = LOOK_BACK; ; look *= 4) {
      const from = await this.aligned(Math.max(0, end - look));
      const decoded = decodeText(await this.bytes(from, end), this.encoding);
      // 줄의 처음부터 나눠야 앞으로 읽을 때와 같은 자리에서 끊김
      let first = 0;
      if (from > 0) {
        const found = /\r\n|\n|\r/.exec(decoded.text);
        first = found ? found.index + found[0].length : -1;
      }
      const rows =
        first >= 0 ? this.layout(decoded, from, first, Infinity, false) : [];
      if (rows.length >= count || from === 0) return rows.slice(-count);
      // 줄 바꿈이 없는 아주 긴 줄: 처음을 찾지 않고 읽은 데부터
      // (늘 같은 자리에서 나눠, 다시 읽어도 줄이 밀리지 않게)
      if (look >= BLOCK) {
        const at = Math.floor(Math.max(0, end - BLOCK) / BLOCK) * BLOCK;
        const start = await this.aligned(at);
        const all = decodeText(await this.bytes(start, end), this.encoding);
        return this.layout(all, start, 0, Infinity, false).slice(-count);
      }
    }
  }

  /** 그 바이트가 든 줄의 시작 */
  async rowAt(byte: number): Promise<number> {
    const target = Math.max(0, Math.min(byte, this.file.size - 1));
    // 앞의 줄 끝까지 나눈 뒤, 거기서부터 그 바이트가 나올 때까지
    const [near] = await this.before(await this.alignedBack(target), 1);
    let at = near ? near.start : 0;
    for (let step = 0; step < 8; step++) {
      const rows = await this.from(at, 50);
      const found = rows.find((r) => r.end > target);
      if (found) return found.start;
      if (!rows.length) break;
      at = rows[rows.length - 1].end;
    }
    return at;
  }

  /** 바이트 from부터 to 앞까지에 걸친 글자들의 처음과 끝 (글자 가운데서 자르지 않게) */
  async whole(from: number, to: number): Promise<[number, number]> {
    const span = async (byte: number): Promise<[number, number]> => {
      const [row] = await this.from(await this.rowAt(byte), 1);
      if (!row) return [byte, byte + 1];
      const i = row.at.findIndex((_, k) => row.at[k + 1] > byte);
      return i < 0 || byte >= row.at[row.text.length]
        ? [row.at[row.text.length], row.end]
        : [row.at[i], row.at[i + 1]];
    };
    return [(await span(from))[0], (await span(to - 1))[1]];
  }
}
