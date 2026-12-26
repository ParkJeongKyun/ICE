/** 디스크 엔진을 화면 없이 띄우고, 파일 경로로 이미지를 엶 */
import { fstatSync, openSync, readSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename } from 'node:path';
import { load } from './load.mjs';

export const code = await load([
  '@/constants/wasm',
  ...['engine', 'image', 'walk', 'volume', 'lost'].map(
    (m) => `@/workers/disk/${m}`
  ),
]);
const inPublic = (path) =>
  new URL(`../../public${path}`, import.meta.url).pathname;
const engine = await code.Engine.load(
  createRequire(import.meta.url)(inPublic(code.DISK_RUNTIME_PATH)),
  { locateFile: () => inPublic(code.WASM_MANIFEST.disk) }
);

let id = 0;
export const openImage = (...paths) =>
  new code.DiskImage(
    engine,
    ++id,
    paths.map((path) => {
      const fd = openSync(path);
      return {
        name: basename(path),
        size: fstatSync(fd).size,
        read: (offset, target) =>
          readSync(fd, target, 0, target.length, offset),
      };
    })
  );

/** 모든 항목 [파티션, 항목] */
export function* items(image) {
  const walk = new code.Walker(image);
  for (let step = walk.next(); step; step = walk.next())
    for (const it of step.items) yield [step.partition, it];
  return walk;
}
