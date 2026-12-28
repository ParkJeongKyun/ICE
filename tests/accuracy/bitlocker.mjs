/**
 * cryptsetup의 BitLocker 시험 이미지를 암호와 복구 키로 풀어, 볼륨 전체의 SHA-256을 정답(images.conf)과 비교
 *   node tests/accuracy/bitlocker.mjs <풀어 둔 폴더> [이미지 이름의 일부]
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { openImage } from './open.mjs';

const [dir, only = ''] = process.argv.slice(2);
const sections = readFileSync(join(dir, 'images.conf'), 'utf8')
  .split(/^\[/m)
  .slice(1)
  .map((text) => [
    text.slice(0, text.indexOf(']')),
    Object.fromEntries(
      [...text.matchAll(/^(\w+)=(.*)$/gm)].map(([, key, value]) => [key, value])
    ),
  ]);

const chunk = new Uint8Array(1 << 20);
for (const [name, answer] of sections) {
  if (!name.includes(only)) continue;
  for (const secret of [answer.PW, answer.RP].filter(Boolean)) {
    const image = openImage(join(dir, `${name}.img`));
    let { state } = image.unlock(image.layout.partitions[0].index, secret);
    if (state === 'open') {
      const hash = createHash('sha256');
      for (let at = 0; at < image.size; at += chunk.length) {
        const part = chunk.subarray(0, Math.min(chunk.length, image.size - at));
        image.raw(at, part);
        hash.update(part);
      }
      if (hash.digest('hex') === answer.SHA256SUM) state = '일치';
      else {
        state = '다름';
        process.exitCode = 1;
      }
    }
    console.log(name, secret === answer.PW ? '암호' : '복구 키', state);
    image.close();
  }
}
