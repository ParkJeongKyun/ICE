/** 브라우저의 파일을 원하는 자리에서 읽음 (워커에서만) */
import type { DiskSource } from './engine';

/** 앞서 읽은 곳을 이어서 읽는 일이 많아 이만큼씩 읽어 둠 */
const PAGE = 256 * 1024;
const PAGES = 64;

export function blobSource(file: File): DiskSource {
  const reader = new FileReaderSync();
  const load = (from: number, to: number) =>
    new Uint8Array(reader.readAsArrayBuffer(file.slice(from, to)));
  // 폴더와 MFT는 가까운 자리를 잘게 여러 번 읽으므로 기억해 둠 (가장 오래 쓰지 않은 것부터 버림)
  const pages = new Map<number, Uint8Array>();
  const page = (index: number) => {
    let b = pages.get(index);
    if (b) pages.delete(index);
    else b = load(index * PAGE, Math.min((index + 1) * PAGE, file.size));
    pages.set(index, b);
    if (pages.size > PAGES) pages.delete(pages.keys().next().value!);
    return b;
  };
  return {
    name: file.name,
    size: file.size,
    read(offset, target) {
      const length = Math.max(0, Math.min(target.length, file.size - offset));
      if (length >= PAGE) {
        target.set(load(offset, offset + length));
        return length;
      }
      for (let done = 0; done < length; ) {
        const at = offset + done;
        const b = page(Math.floor(at / PAGE));
        const from = at % PAGE;
        const part = b.subarray(from, from + length - done);
        if (!part.length) return done;
        target.set(part, done);
        done += part.length;
      }
      return length;
    },
  };
}
