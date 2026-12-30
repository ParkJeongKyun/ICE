import type { DiskImage } from '@/contexts/DiskContext/DiskContext';
import type { DiskLost } from '@/hooks/useDiskLost';

/**
 * 이미지 안에서 지금 볼 수 있는 것을 나타내는 값: 잠금을 풀거나 삭제된 폴더를 찾으면 달라짐
 * (그 전의 검색·검사 결과를 지금 것처럼 보이지 않게)
 */
export const diskReach = (
  { key, info }: Pick<DiskImage, 'key' | 'info'>,
  losts: Record<string, DiskLost>
) =>
  JSON.stringify([
    info?.partitions.map((p) => p.fs),
    Object.entries(losts).flatMap(([k, lost]) => {
      const now = lost.status === 'done' ? lost : lost.kept;
      return k.startsWith(`${key}|`) &&
        now?.session === info?.session &&
        now &&
        now.folders + now.files > 0
        ? [[k, now.folders, now.files]]
        : [];
    }),
  ]);
