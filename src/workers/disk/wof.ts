/**
 * WOF로 압축된 파일 (윈도우 10부터 시스템 파일에 씀): 내용이 WofCompressedData 스트림에 조각마다 압축되어 있음
 * The Sleuth Kit은 풀지 않고 0으로 보여 주므로 여기서 조각을 찾아 wimlib으로 풂
 *   [둘째 조각부터의 시작 위치들 (4바이트, 4GB가 넘으면 8바이트)] [조각들]
 */
import { EngineError, type Engine } from './engine';
import type { Item } from './volume';

/** 압축 방식 번호 → 조각 크기 (1은 LZX, 나머지는 XPRESS) */
const CHUNKS: Record<number, number> = { 0: 4096, 1: 32768, 2: 8192, 3: 16384 };

export class Wof {
  private chunk: number;
  private count: number;
  private width: number;
  private packed: number;
  /** 마지막으로 푼 조각 */
  private last?: { index: number; bytes: Uint8Array };

  constructor(
    private engine: Engine,
    readonly item: Item,
    private place: number[]
  ) {
    const { algorithm, attr } = item.wof!;
    this.chunk = CHUNKS[algorithm] ?? 0;
    if (!this.chunk) throw new EngineError('unknown WOF compression');
    this.count = Math.ceil(item.size / this.chunk);
    this.width = item.size >= 2 ** 32 ? 8 : 4;
    this.packed = attr[3];
    if ((this.count - 1) * this.width > this.packed)
      throw new EngineError('WOF chunk table is damaged');
  }

  private stream(offset: number, length: number): Uint8Array {
    const b = new Uint8Array(length);
    if (this.engine.fill('read', this.place, offset, b) < length)
      throw new EngineError('WOF stream is incomplete');
    return b;
  }

  private load(index: number): Uint8Array {
    if (this.last?.index === index) return this.last.bytes;
    const { count, width, chunk, packed, item } = this;
    const table = (count - 1) * width;
    // 이 조각의 시작과 끝: 첫 조각은 표 바로 뒤에서 시작하고, 마지막은 스트림의 끝까지
    const from = Math.max(index - 1, 0);
    const to = Math.min(index + 1, count - 1);
    const view = new DataView(
      this.stream(from * width, (to - from) * width).buffer
    );
    const at = (i: number) =>
      i === 0
        ? table
        : i === count
          ? packed
          : table +
            (width === 8
              ? Number(view.getBigUint64((i - 1 - from) * 8, true))
              : view.getUint32((i - 1 - from) * 4, true));
    const start = at(index);
    const length = at(index + 1) - start;
    const bytes = new Uint8Array(Math.min(chunk, item.size - index * chunk));
    if (length <= 0 || length > bytes.length)
      throw new EngineError('WOF chunk table is damaged');
    const data = this.stream(start, length);
    // 압축해도 줄지 않은 조각은 그대로
    if (length === bytes.length) bytes.set(data);
    else if (!this.engine.unpack(item.wof!.algorithm === 1, chunk, data, bytes))
      throw new EngineError('WOF chunk could not be decompressed');
    this.last = { index, bytes };
    return bytes;
  }

  read(offset: number, target: Uint8Array): number {
    let done = 0;
    while (done < target.length) {
      const at = offset + done;
      const bytes = this.load(Math.floor(at / this.chunk));
      const part = bytes.subarray(
        at % this.chunk,
        (at % this.chunk) + target.length - done
      );
      if (!part.length) break;
      target.set(part, done);
      done += part.length;
    }
    return done;
  }
}
