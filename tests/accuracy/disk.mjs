/**
 * 디스크 엔진으로 이미지의 모든 항목을 JSON 줄로 (다른 도구와 비교할 때)
 *   node tests/accuracy/disk.mjs [--md5] [--lost] 이미지 [E02 …] > ice.jsonl
 *   --md5: 파일마다 내용의 MD5도, --lost: FAT·exFAT의 빈 자리에서 지워진 폴더까지 찾아서
 */
import { createHash } from 'node:crypto';
import { writeSync } from 'node:fs';
import { code, items, openImage } from './open.mjs';

const args = process.argv.slice(2);
const flag = (name) => args[0] === name && !!args.shift();
const md5 = flag('--md5');
const lost = flag('--lost');
const image = openImage(...args);
if (lost)
  for (const p of image.layout.partitions) {
    if (!/fat/.test(p.fs)) continue;
    const scan = new code.LostScan(image, p.index);
    let step;
    do step = scan.next(1000);
    while (!step.done);
    console.error('lost', p.index, JSON.stringify(step));
  }
const lines = [];
const print = (value) => {
  lines.push(JSON.stringify(value));
  if (lines.length > 2000) flush();
};
const flush = () => {
  let text = Buffer.from(lines.splice(0).join('\n') + '\n');
  while (text.length) text = text.subarray(writeSync(1, text));
};
print({ ...image.layout, size: image.size, info: image.info });
const chunk = new Uint8Array(4 << 20);
const all = items(image);
let step = all.next();
for (; !step.done; step = all.next()) {
  const [partition, it] = step.value;
  const row = { partition, ...code.entryOf(it) };
  if (md5 && !it.dir) {
    const hash = createHash('md5');
    try {
      for (let at = 0, n; at < it.size; at += n) {
        n = image.read(partition, it, at, chunk);
        if (!n) throw new Error('short');
        hash.update(chunk.subarray(0, n));
      }
      row.md5 = hash.digest('hex');
    } catch (error) {
      row.error = error.message;
    }
  }
  print(row);
}
flush();
console.error(`folders ${step.value.folders}, failed ${step.value.failed}`);
