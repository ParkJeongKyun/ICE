/** 기록(메모, 북마크, 보고서, 내보내기)에 적는 위치 */
import type { DiskPartition } from '@/types/worker/analysis.worker.types';

/** 이미지 안의 한 자리 */
export interface ImagePlace {
  image: string;
  /** 디스크 크기: 이름이 같은 다른 이미지와 구별 */
  imageSize?: number;
  partition: Pick<DiskPartition, 'index' | 'fs' | 'label' | 'unlocked'>;
  path: string;
}

/**
 * 맨 바깥 이미지부터 "disk.img › C · NTFS › /자료/안.zip › /사진/a.jpg"
 * (안쪽 이미지의 이름은 바로 앞 경로의 끝이므로 되풀이하지 않고, ZIP에는 볼륨이 없음)
 */
export const placeText = (
  places: ImagePlace[],
  partitionName: (p: DiskPartition) => string
) =>
  places
    .flatMap(({ image, partition, path }, i) => [
      ...(i === 0 ? [image] : []),
      ...(partition.fs === 'zip'
        ? []
        : [partitionName({ ...partition, start: 0, size: 0, type: '' })]),
      path,
    ])
    .join(' › ');

/** 바깥 자리들이 같은지 (이름이 같은 ZIP이 여러 곳에 있을 때 구별) */
export const samePlaces = (a: ImagePlace[], b: ImagePlace[]) =>
  a.length === b.length &&
  a.every(
    (x, i) =>
      x.image === b[i].image &&
      // (크기를 적지 않은 기록이면 이름으로만)
      (!x.imageSize || !b[i].imageSize || x.imageSize === b[i].imageSize) &&
      x.partition.index === b[i].partition.index &&
      x.path === b[i].path
  );
