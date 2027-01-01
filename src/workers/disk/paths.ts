/** 이미지 안의 이름과 경로 (디스크 이미지와 ZIP이 함께 씀) */
import type { DiskEntry } from '@/types/worker/analysis.worker.types';

/** 폴더 안 항목의 경로 (이름에 /가 있거나 .이면 비슷하게 생긴 글자로: 이름은 그대로 보임) */
export function childPath(dir: string, name: string): string {
  const safe =
    { '': '_', '.': '\u2024', '..': '\u2025' }[name] ??
    name.replaceAll('/', '\u2215');
  return dir === '/' ? `/${safe}` : `${dir}/${safe}`;
}

/**
 * 똑같은 이름이 둘 이상이면 뒤의 것에 "~2"를 붙임 (살아 있는 항목이 원래 이름을 가짐)
 * 경로로 비교함: 이름은 달라도 경로에 적는 글자가 같으면 서로의 내용이 나오지 않게
 */
export function uniqueNames(
  items: (Pick<DiskEntry, 'name' | 'path' | 'deleted' | 'elsewhere'> & {
    torn?: boolean;
  })[],
  dir: string
) {
  const used = new Set<string>();
  const next = new Map<string, number>();
  // 살아 있는 것, 지워진 것, 이름만 남은 것의 순서로
  const order = (it: (typeof items)[number]) =>
    it.elsewhere === 'place' && !it.torn ? 2 : it.deleted ? 1 : 0;
  for (const turn of [0, 1, 2])
    for (const it of items) {
      if (order(it) !== turn) continue;
      const { name } = it;
      if (used.has(childPath(dir, name))) {
        const dot = name.lastIndexOf('.');
        const [base, ext] =
          dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ''];
        let n = next.get(name) ?? 2;
        while (used.has(childPath(dir, it.name)))
          it.name = `${base}~${n++}${ext}`;
        next.set(name, n);
        it.path = childPath(dir, it.name);
      }
      used.add(childPath(dir, it.name));
    }
}
