/** 볼 수 있는 것이 달라졌는지: 검색·검사 결과가 낡았다고 알리는 기준 */
import { expect, it } from 'vitest';
import type { DiskLost } from '@/hooks/useDiskLost';
import { diskReach } from '@/utils/diskReach';

const image = {
  key: 'k',
  info: { session: 1, partitions: [{ fs: 'fat32' }] },
} as never;
const lost = (more: Partial<DiskLost>) => ({
  'k|0': { session: 1, folders: 0, files: 0, ...more } as DiskLost,
});

it('삭제된 폴더를 다시 찾다가 그만두면 앞서 찾은 것이 남아 있으므로 그대로', () => {
  const kept = { session: 1, folders: 2, files: 3 };
  const found = diskReach(image, lost({ status: 'done', ...kept }));
  for (const status of ['running', 'cancelled', 'failed'] as const)
    expect(diskReach(image, lost({ status, kept }))).toBe(found);
  expect(diskReach(image, {})).not.toBe(found);
  // 이미지를 다시 열었으면 사라진 것
  const old = { ...kept, session: 0 };
  expect(diskReach(image, lost({ status: 'cancelled', kept: old }))).toBe(
    diskReach(image, {})
  );
});
