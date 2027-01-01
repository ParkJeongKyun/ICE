'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslations } from 'next-intl';
import { useWorker } from '@/contexts/WorkerContext/WorkerContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import {
  isExporting,
  useDiskExport,
  type DiskExport,
  type ExportRequest,
} from '@/hooks/useDiskExport';
import {
  useDiskContent,
  type ContentQuery,
  type DiskContent,
} from '@/hooks/useDiskContent';
import { useDiskLost, type DiskLost } from '@/hooks/useDiskLost';
import { useDiskScan, type DiskScan } from '@/hooks/useDiskScan';
import { useLeaveGuard } from '@/hooks/useLeaveGuard';
import { useFileProcessor } from '@/hooks/useFileProcessor';
import eventBus from '@/types/eventBus';
import {
  ancestors,
  compareEwfHashes,
  fsName,
  isEwfSegmentName,
  isZip,
  looksLikeDiskImage,
  markPartial,
  parentPath,
  pathCrumbs,
  readDiskFile,
  sameEwfImage,
  type DiskVerification,
} from '@/utils/diskImage';
import type { PanelView } from '@/utils/diskViews';
import { saveFile } from '@/utils/saveFile';
import type { DiskSource, TabKey } from '@/types';
import type {
  DiskEntry,
  DiskImageInfo,
  DiskPartition,
  DiskQuery,
  DiskQueryResult,
  DiskQueryRow,
  DiskSecret,
  DiskUnlockResult,
} from '@/types/worker/analysis.worker.types';
import { placeText, type ImagePlace } from '@/utils/places';
import { shownName } from '@/utils/shownName';

/** 탐색기에 열린 디스크 이미지 (info가 없으면 여는 중) */
export interface DiskImage {
  key: string;
  file: File;
  /** 나뉜 E01 이미지의 나머지 파일 (E02, E03…) */
  segments: File[];
  info: DiskImageInfo | null;
  /** 나뉜 E01 이미지의 파일이 모자라 열지 못함 (나머지 파일을 더 받아야 함) */
  missing?: boolean;
}

/** 다시 골라 연 같은 파일인지 (브라우저는 고를 때마다 새 File을 줌) */
const sameFile = (a: File, b: File) =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

const filesOf = (image: Pick<DiskImage, 'file' | 'segments'>) => [
  image.file,
  ...image.segments,
];

/** 무결성 검증에서 한 번에 계산하는 크기 (이만큼마다 진행률을 알리고 취소할 수 있음) */
const HASH_STEP = 32 * 1024 * 1024;

/** 나뉜 E01 파일들을 이름순으로 (첫 파일 E01이 이미지 이름이 됨) */
const sortSegments = (files: File[]) =>
  [...files].sort((a, b) => a.name.localeCompare(b.name));

/** 트리의 한 자리: 이미지 · 파티션 · 경로 */
export interface DiskPlace {
  imageKey: string;
  partition: number;
  path: string;
}

/** 파일 목록 창에 보이는 폴더 (auto: 사용자가 누르지 않고 저절로 고름) */
export interface SelectedPlace extends DiskPlace {
  auto?: boolean;
  /** 탭을 따라 그 이미지의 목록으로 바뀜 (접어 둔 디스크 칸은 접은 그대로) */
  follow?: boolean;
}

export const placeKey = (p: DiskPlace) =>
  `${p.imageKey}|${p.partition}|${p.path}`;

/** 탭에 열린 파일이 이 자리의 파일인지 (트리·파일 목록에서 지금 탭의 파일을 강조) */
export const isSourceOf = (source: DiskSource | undefined, place: DiskPlace) =>
  source?.imageKey === place.imageKey &&
  source.partition === place.partition &&
  source.entry.path === place.path;

/** 적힌 자리의 맨 바깥 이미지로 볼 수 있는 것들 */
export const outermostOf = (
  places: ImagePlace[],
  images: DiskImage[],
  outerOf: (key: string) => DiskSource | undefined
) =>
  images.filter(
    (i) =>
      !!i.info &&
      !outerOf(i.key) &&
      i.file.name === places[0]?.image &&
      (!places[0].imageSize || places[0].imageSize === i.info.size)
  );

// 세션을 잃은 오류: 워커가 다시 시작되어 세션이 사라졌거나,
// 다른 작업이 시간 제한을 넘겨 워커를 다시 시작하는 바람에 대기 중이던 요청이 함께 끝남
const lostSession = (err: unknown) =>
  ['DISK_SESSION_LOST', 'WORKER_RESTARTED'].includes((err as Error).message);

// 폴더 먼저, 그다음 이름순
const byFolderThenName = (a: DiskEntry, b: DiskEntry) =>
  a.dir === b.dir ? a.name.localeCompare(b.name) : a.dir ? -1 : 1;

interface DiskContextType {
  images: DiskImage[];
  /** 읽어 둔 폴더 목록 (placeKey → 항목) */
  folders: Record<string, DiskEntry[]>;
  expanded: Set<string>;
  /**
   * 이미지를 탐색기에 추가 (이미 있으면 그대로, E01이면 탭으로 열린 E02… 도 함께)
   * 이미지 키를 돌려줌 (여는 것은 뒤에서 이어지고 결과는 images에 반영)
   */
  addImage: (file: File) => string;
  /** 나뉜 E01 이미지의 나머지 파일을 더해 다시 엶 */
  addSegments: (key: string, files: File[]) => void;
  /** 첫 조각과 함께 고른 나머지 조각 (첫 조각을 탐색기에 넣을 때 함께 들어감) */
  bringSegments: (main: File, rest: File[]) => void;
  /** 설정에 따라 자동 추가가 켜져 있고 이 파일을 이미 살펴봤는지 */
  autoHandled: (file: File) => boolean;
  /** 디스크 이미지를 열면 탐색기에 자동으로 추가하는지 (설정) */
  autoAdd: boolean;
  /** 직접 연 파일 중 이미지로 넣지 않은 것 (이미지 아래에 함께 보이고, 탭을 닫아도 남음) */
  files: File[];
  /** 탐색기에 있는 파일을 탭으로 (열려 있으면 그 탭으로, 닫았으면 다시 엶) */
  showFile: (file: File) => Promise<TabKey | null>;
  /** 파일을 탐색기에서 빼고 탭도 닫음 */
  removeFile: (file: File) => void;
  /** 이미지 안에서 꺼낸 파일이면 그 출처 */
  originOf: (file: File) => DiskSource | undefined;
  /** 이 이미지가 든 바깥 이미지의 자리 (바깥 이미지가 탐색기에 있을 때) */
  outerOf: (imageKey: string) => DiskSource | undefined;
  /** 이 이미지가 든 바깥 자리들 (맨 바깥부터, 직접 연 이미지면 빈 목록) */
  outerPlaces: (imageKey: string) => ImagePlace[];
  /** 바깥 이미지의 이름부터 ("disk.img › 안.zip") */
  imageLabel: (imageKey: string) => string;
  /** 저장할 파일의 이름 앞부분 ("disk.img-안.zip") */
  imageFileName: (imageKey: string) => string;
  /** 이 이미지 안에서 펼친 이미지의 수 (그 안의 것까지) */
  insideCount: (imageKey: string) => number;
  /** 바깥 이미지가 탐색기에 있으면 적힌 자리를 따라 펼침, 찾지 못하면 null */
  openPlaces: (places: ImagePlace[]) => Promise<string | null>;
  /** 이 자리의 파일을 탐색기에서 펼친 것 (ZIP, 디스크 이미지) */
  insideOf: (place: DiskPlace) => DiskImage | undefined;
  /** 이 자리의 ZIP을 꺼내 그 자리에서 펼침 (이미 펼쳤으면 그것), 열지 못하면 null */
  openInside: (place: DiskPlace, entry: DiskEntry) => Promise<string | null>;
  /** 이미지를 빼면 함께 닫을 탭: 이미지 파일과 그 안에서 연 파일 */
  tabsOf: (key: string) => TabKey[];
  /** 이미지를 탐색기에서 빼고, 이미지 파일과 그 안에서 연 파일의 탭도 닫음 */
  removeImage: (key: string) => void;
  /** BitLocker 파티션의 잠금을 풂 (secret이 비면 키가 필요한지만), 이미지를 읽지 못했으면 null */
  unlock: (
    key: string,
    partition: number,
    secret: string
  ) => Promise<DiskUnlockResult | null>;
  toggle: (place: DiskPlace) => void;
  /** 모든 폴더 접기 (이미지만 남김) */
  collapseAll: () => void;
  /** 폴더 목록 (읽어 둔 것이 있으면 그것, 없으면 읽음, 읽지 못하면 null) */
  listFolder: (place: DiskPlace) => Promise<DiskEntry[] | null>;
  /** 파일을 새 탭으로 엶 (이미 열려 있으면 그 탭으로), 탭 키를 돌려줌 */
  openFile: (place: DiskPlace, entry: DiskEntry) => Promise<TabKey | null>;
  download: (place: DiskPlace, entry: DiskEntry) => Promise<void>;
  /** 항목의 내용을 읽음 (알림 없이, 온전히 읽지 못하면 예외) */
  readFile: (imageKey: string, row: DiskQueryRow) => Promise<File>;
  /** 탭 위 경로를 누르면 트리에서 그 자리까지 펼침 (파일이면 그 파일이 든 폴더까지) */
  reveal: (place: DiskPlace, isFolder?: boolean) => void;
  /** 마지막으로 보여 달라고 한 자리 (트리가 그 줄로 스크롤) */
  revealed: DiskPlace | null;
  /** 파일 목록 창에 보이는 폴더 (FTK처럼 트리에서 고른 폴더의 내용을 표로) */
  selected: SelectedPlace | null;
  /** 폴더를 골라 파일 목록 창에 보임 (null이면 창을 닫음), 아직 안 읽었으면 읽음 */
  select: (place: DiskPlace | null) => void;
  busy: boolean;
  /** 여러 파일 내보내기의 상태 (하지 않았거나 닫았으면 null) */
  exporting: DiskExport | null;
  /** 여러 파일을 ZIP으로 내보냄 (단추를 누른 바로 그때 불러야 저장할 곳을 고를 수 있음) */
  startExport: (request: ExportRequest) => Promise<void>;
  cancelExport: () => void;
  dismissExport: () => void;
  /** 이미지 전체를 훑은 상태 (이미지 키 → 상태, 하지 않았으면 없음) */
  scans: Record<string, DiskScan>;
  /** 이미지 전체에서 찾기·타임라인 (처음이면 모든 폴더를 읽음), 읽지 못했거나 그만뒀으면 null */
  query: (
    key: string,
    query: DiskQuery,
    offset: number,
    length: number
  ) => Promise<DiskQueryResult | null>;
  cancelScan: (key: string) => void;
  /** 그만뒀거나 실패한 이미지를 다시 읽게 */
  retryScan: (key: string) => void;
  /** 이미지 전체의 내용에서 찾은 상태 (이미지 키 → 상태, 하지 않았으면 없음) */
  contents: Record<string, DiskContent>;
  /** 빈 자리에서 주인 없는 폴더를 찾은 상태 (lostKey → 상태) */
  losts: Record<string, DiskLost>;
  findLost: (imageKey: string, partition: number) => Promise<void>;
  cancelLost: (imageKey: string, partition: number) => void;
  /** 결과를 보고 줄을 닫음 */
  hideLost: (imageKey: string, partition: number) => void;
  findContent: (
    key: string,
    what: ContentQuery,
    more?: DiskContent
  ) => Promise<void>;
  cancelContent: (key: string) => void;
  forgetContent: (key: string) => void;
  /** 디스크의 한 부분을 그대로 읽음 (읽지 못하면 null) */
  peek: (
    key: string,
    offset: number,
    length: number
  ) => Promise<{ bytes: Uint8Array; damaged: boolean } | null>;
  /** 전체 찾기 창에 보이는 이미지 (null이면 닫힘) */
  searching: { imageKey: string; view: PanelView } | null;
  /** view를 주지 않으면 마지막으로 보던 창으로 */
  openSearch: (key: string | null, view?: PanelView) => void;
  /** 파일 목록 창을 엶 (고른 폴더가 없으면 읽을 수 있는 첫 파티션의 맨 위) */
  openFiles: (key: string) => void;
  /** E01 무결성 검증 상태 (이미지 키 → 상태, 하지 않았으면 없음) */
  verifications: Record<string, DiskVerification>;
  /** E01 디스크 전체의 해시를 다시 계산해 취득할 때의 해시와 비교 */
  verify: (key: string) => Promise<void>;
  cancelVerify: (key: string) => void;
  /**
   * 탭과 관련된 탐색기의 디스크 이미지 (이미지 파일 자체이거나 그 안에서 연 파일)
   * 관련 없는 일반 파일 탭에서는 탐색기·파일 목록 창이 자리를 차지하지 않게 하는 데 씀
   */
  imageFor: (tab?: {
    file?: File;
    diskSource?: DiskSource;
  }) => DiskImage | undefined;
}

const DiskContext = createContext<DiskContextType | undefined>(undefined);

/**
 * 디스크 이미지 탐색기 상태 (왼쪽 탐색기 칸, 파일 정보 칸 버튼, 탭 위 경로가 함께 씀)
 * 이미지는 디스크 워커의 세션으로 열어 두고, 폴더는 펼칠 때 한 번만 읽음
 * 워커가 다시 시작되어 세션이 사라지면 같은 이미지를 다시 열고 펼친 폴더를 다시 읽음
 */
export const DiskProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // 디스크 작업은 전용 워커에서 (분석·검색을 막지 않고, 진행 중 표시로 화면을 잠그지 않음)
  const { getDiskManager, createHashManager } = useWorker();
  const { processFile } = useFileProcessor();
  const {
    tabData,
    activeKey,
    activeData,
    setActiveKey,
    closeTabs,
    forgetClosed,
  } = useTab();
  const [images, setImages] = useState<DiskImage[]>([]);
  const [folders, setFolders] = useState<Record<string, DiskEntry[]>>({});
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [revealed, setRevealed] = useState<DiskPlace | null>(null);
  const [selected, setSelected] = useState<SelectedPlace | null>(null);
  // 이미지마다 마지막으로 보던 폴더 (다른 이미지를 보고 돌아왔을 때)
  const lastPlace = useRef(new Map<string, DiskPlace>());
  // 파일을 읽는 중인 수 (여러 개를 동시에 열거나 내려받을 수 있음)
  const [reading, setReading] = useState(0);
  const busy = reading > 0;
  // 읽는 중인 폴더 (같은 폴더를 겹쳐 요청하지 않도록), 다시 여는 중인 이미지 (한 번만 다시 열도록)
  const listing = useRef(new Map<string, Promise<DiskEntry[] | null>>());
  const reopening = useRef(new Map<string, Promise<DiskImageInfo | null>>());
  // 여는 중인 파일 (같은 파일을 빠르게 두 번 열어도 탭은 하나)
  const opening = useRef(new Map<string, Promise<TabKey | null>>());
  // 비동기 작업이 끝났을 때의 최신 상태 (닫힌 이미지 확인, 읽어 둔 폴더)
  const imagesRef = useRef(images);
  imagesRef.current = images;
  const foldersRef = useRef(folders);
  foldersRef.current = folders;

  // 목록을 바로 바꿈 (다음 렌더 전에 이어서 하는 작업도 바뀐 목록을 보도록: 잇달아 더하기, 다시 연 세션으로 찾기)
  const changeImages = useCallback(
    (change: (list: DiskImage[]) => DiskImage[]) => {
      imagesRef.current = change(imagesRef.current);
      setImages(change);
    },
    []
  );

  const imageOf = useCallback(
    (key: string) => images.find((i) => i.key === key),
    [images]
  );

  const [verifications, setVerifications] = useState<
    Record<string, DiskVerification>
  >({});
  // 이미지마다 진행 중인 검증 (취소하거나 이미지를 빼면 지워져 다음 토막을 부르지 않음)
  const verifying = useRef(new Map<string, symbol>());
  const cancelVerify = useCallback((key: string) => {
    verifying.current.delete(key);
    setVerifications(({ [key]: _, ...rest }) => rest);
  }, []);

  // 잠금을 푼 볼륨의 키: 워커가 다시 시작되면 다시 풀어야 함 (이 탭의 메모리에만 두고 저장하지 않음)
  const secrets = useRef(new Map<string, DiskSecret[]>());
  const unlocking = useRef(new Map<string, Promise<DiskUnlockResult | null>>());

  // 아래에서 만드는 전체 색인의 정리 (forget이 먼저 필요함)
  const onForget = useRef<(key: string) => void>(() => undefined);

  // 이미지의 폴더 목록·펼침·선택 상태를 지움 (탐색기에서 뺄 때)
  const forget = useCallback(
    (key: string) => {
      const prefix = `${key}|`;
      changeImages((list) => list.filter((i) => i.key !== key));
      setFolders((prev) =>
        Object.fromEntries(
          Object.entries(prev).filter(([k]) => !k.startsWith(prefix))
        )
      );
      setExpanded(
        (prev) => new Set([...prev].filter((k) => !k.startsWith(prefix)))
      );
      setSelected((prev) => (prev?.imageKey === key ? null : prev));
      lastPlace.current.delete(key);
      secrets.current.delete(key);
      forgetClosed(key);
      cancelVerify(key);
      onForget.current(key);
    },
    [changeImages, cancelVerify, forgetClosed]
  );

  // 이미지 파일마다 키 (탐색기에서 뺐다가 다시 넣어도 같은 키라 이미 연 탭과 그대로 이어짐)
  const keyOf = useRef(new WeakMap<File, string>());

  // 이미지마다 마지막으로 시작한 열기 (여는 중에 조각이 더 들어와 다시 열면 앞선 결과는 버림)
  const openRun = useRef(new Map<string, number>());

  // 이미지를 디스크 워커의 세션으로 엶 (실패하면 알리고 탐색기에서 뺌)
  // 나뉜 E01의 파일이 모자라면 빼지 않고 나머지 파일을 기다림
  // 알림은 결과를 쓸 때만 (더 새로 연 뒤 버리는 결과, 이미 탐색기에서 뺀 이미지는 알리지 않음)
  const openImage = useCallback(
    async (
      key: string,
      files: File[],
      first = true,
      retried = false
    ): Promise<DiskImageInfo | null> => {
      const run = (openRun.current.get(key) ?? 0) + 1;
      openRun.current.set(key, run);
      const stale = () => openRun.current.get(key) !== run;
      try {
        const { data } = await getDiskManager().execute('DISK_OPEN', {
          file: files[0],
          files: files.length > 1 ? files : undefined,
          secrets: secrets.current.get(key),
        });
        // 여는 동안 탐색기에서 닫았거나 더 새로 열기 시작했으면 이 세션은 닫음
        if (stale() || !imagesRef.current.some((i) => i.key === key)) {
          getDiskManager()
            .execute('DISK_CLOSE', { session: data.session })
            .catch(() => undefined);
          return null;
        }
        changeImages((list) =>
          list.map((i) =>
            i.key === key ? { ...i, info: data, missing: false } : i
          )
        );
        // 나머지 E01 파일을 받아 열렸으면 '파일이 더 필요함' 알림을 닫음 (다른 이미지가 아직 기다리면 그대로)
        if (!imagesRef.current.some((i) => i.key !== key && i.missing))
          eventBus.emit('toastDismiss', { code: 'DISK_EWF_SEGMENTS' });
        // 처음 열면 읽을 수 있는 첫 파티션의 루트를 펼침
        const root = data.partitions.find((p) => p.fs);
        if (first && root) {
          const place = { imageKey: key, partition: root.index, path: '/' };
          setExpanded((prev) => new Set(prev).add(placeKey(place)));
          // 파일 목록도 바로 보이게 (이미 다른 폴더를 보고 있으면 그대로)
          setSelected((prev) => prev ?? { ...place, auto: true });
        }
        return data;
      } catch (err) {
        if (stale() || !imagesRef.current.some((i) => i.key === key))
          return null;
        // 다른 이미지 작업이 시간 제한을 넘겨 워커가 다시 시작됨: 이 이미지 잘못이 아니므로 한 번 더
        if ((err as Error).message === 'WORKER_RESTARTED' && !retried)
          return openImage(key, files, first, true);
        const code = (err as Error).message;
        if (
          [
            'DISK_EWF_SEGMENTS',
            'DISK_EWF_MIXED',
            'DISK_EWF_TOO_LARGE',
            'DISK_OPEN_FAILED',
            'ZIP_OPEN_FAILED',
          ].includes(code)
        )
          eventBus.emit('toast', { code });
        if (code === 'DISK_EWF_SEGMENTS')
          changeImages((list) =>
            list.map((i) => (i.key === key ? { ...i, missing: true } : i))
          );
        else forget(key);
        return null;
      }
    },
    [changeImages, getDiskManager, forget]
  );

  // 워커가 다시 시작되어 세션이 사라졌을 때: 같은 이미지를 한 번만 다시 엶
  // (펼친 폴더 여러 개가 동시에 실패해도 세션을 여러 개 만들지 않음)
  const reopen = useCallback(
    (image: DiskImage) => {
      const pending = reopening.current.get(image.key);
      if (pending) return pending;
      changeImages((list) =>
        list.map((i) => (i.key === image.key ? { ...i, info: null } : i))
      );
      const opened = openImage(image.key, filesOf(image), false).finally(() =>
        reopening.current.delete(image.key)
      );
      reopening.current.set(image.key, opened);
      return opened;
    },
    [changeImages, openImage]
  );

  // 세션으로 작업하고, 세션이 사라졌으면 이미지를 다시 연 뒤 한 번만 다시 시도
  // (작업이 시간 제한을 넘기면 그 요청은 '읽기 실패'로 끝나고 폴더를 접으므로 저절로 되풀이되지 않음)
  const withSession = useCallback(
    async <T,>(
      image: DiskImage,
      run: (info: DiskImageInfo) => Promise<T>
    ): Promise<T> => {
      // 부른 쪽이 들고 있던 값이 아니라 최신 세션으로 (이미 다시 열렸을 수 있음)
      const latest = () =>
        imagesRef.current.find((i) => i.key === image.key) ?? image;
      // 다른 작업이 이미지를 다시 여는 중이면 기다림
      const info = latest().info ?? (await reopening.current.get(image.key));
      if (!info) throw new Error('DISK_SESSION_LOST');
      try {
        return await run(info);
      } catch (err) {
        if (!lostSession(err)) throw err;
        // 그사이 다른 작업이 이미 다시 열었으면 그 세션으로, 아니면 다시 엶
        const now = latest().info;
        const again =
          now && now.session !== info.session ? now : await reopen(latest());
        if (!again) throw err;
        return run(again);
      }
    },
    [reopen]
  );

  const latestImage = useCallback(
    (key: string) => imagesRef.current.find((i) => i.key === key),
    []
  );
  const { scans, cancelScan, forgetScan, staleScan, retryScan, query } =
    useDiskScan(getDiskManager, latestImage, withSession);
  const { contents, findContent, cancelContent, forgetContent } =
    useDiskContent(getDiskManager, latestImage, withSession);
  // 찾은 폴더가 보이게 이 파티션의 맨 위 목록과 앞서 찾은 폴더의 목록을 다시 읽고, 전체 찾기도 새로
  const onLostFound = useCallback(
    (imageKey: string, partition: number) => {
      const root = placeKey({ imageKey, partition, path: '/' });
      setFolders((prev) =>
        Object.fromEntries(
          Object.entries(prev).filter(
            ([k]) => k !== root && !k.startsWith(`${root}$OrphanFiles`)
          )
        )
      );
      staleScan(imageKey);
    },
    [staleScan]
  );
  const { losts, findLost, cancelLost, hideLost, forgetLost, dropLost } =
    useDiskLost(getDiskManager, latestImage, withSession, onLostFound);
  // 이미지를 다시 열었으면(워커가 다시 시작됨) 찾은 폴더도 사라졌으므로, 읽어 둔 목록에서도 빼고 다시 찾게
  useEffect(() => {
    const gone = Object.entries(losts).filter(([key, lost]) => {
      const info = images.find((i) => key.startsWith(`${i.key}|`))?.info;
      return info && lost.status !== 'running' && lost.session !== info.session;
    });
    if (!gone.length) return;
    dropLost(gone.map(([key]) => key));
    for (const [key] of gone) {
      const [imageKey, partition] = key.split('|');
      const root = { imageKey, partition: Number(partition), path: '/' };
      onLostFound(imageKey, root.partition);
      const last = lastPlace.current.get(imageKey);
      if (last && placeKey(last).startsWith(`${placeKey(root)}$OrphanFiles`))
        lastPlace.current.delete(imageKey);
      setSelected((prev) =>
        prev && placeKey(prev).startsWith(`${placeKey(root)}$OrphanFiles`)
          ? root
          : prev
      );
    }
  }, [images, losts, dropLost, onLostFound]);
  const unlock = useCallback(
    (key: string, partition: number, secret: string) => {
      const id = `${key}|${partition}|${secret}`;
      const pending = unlocking.current.get(id);
      if (pending) return pending;
      const run = async () => {
        const image = latestImage(key);
        if (!image?.info) return null;
        try {
          const { data } = await withSession(image, ({ session }) =>
            getDiskManager().execute('DISK_UNLOCK', {
              session,
              partition,
              secret,
            })
          );
          const { info } = data;
          // 푸는 동안 탐색기에서 닫음
          if (!info || !latestImage(key)) return data;
          secrets.current.set(key, [
            ...(secrets.current.get(key) ?? []),
            { partition, secret },
          ]);
          changeImages((list) =>
            list.map((i) => (i.key === key ? { ...i, info } : i))
          );
          // 앞서 찾은 것에는 이 볼륨의 내용이 없음
          staleScan(key);
          forgetContent(key);
          if (info.partitions.find((p) => p.index === partition)?.fs) {
            const place = { imageKey: key, partition, path: '/' };
            setExpanded((prev) => new Set(prev).add(placeKey(place)));
            setSelected(place);
          }
          return data;
        } catch {
          return null;
        }
      };
      const done = run().finally(() => unlocking.current.delete(id));
      unlocking.current.set(id, done);
      return done;
    },
    [
      changeImages,
      forgetContent,
      getDiskManager,
      latestImage,
      staleScan,
      withSession,
    ]
  );
  const peek = useCallback(
    async (key: string, offset: number, length: number) => {
      const image = latestImage(key);
      if (!image?.info) return null;
      try {
        const { data } = await withSession(image, ({ session }) =>
          getDiskManager().execute('DISK_PEEK', { session, offset, length })
        );
        return data;
      } catch {
        return null;
      }
    },
    [getDiskManager, latestImage, withSession]
  );
  const [searching, setSearching] =
    useState<DiskContextType['searching']>(null);
  // 열 때마다 새 값 (다른 탭에 가려진 창도 다시 보이게)
  const lastView = useRef<PanelView>('search');
  const openSearch = useCallback(
    (key: string | null, view?: PanelView) => {
      if (key && !imagesRef.current.some((i) => i.key === key)) return;
      // 창만 바꿀 때는 그만둔 읽기를 다시 시작하지 않음
      if (key && !view) retryScan(key);
      if (view) lastView.current = view;
      setSearching(key ? { imageKey: key, view: lastView.current } : null);
    },
    [retryScan]
  );
  onForget.current = (key) => {
    forgetScan(key);
    forgetContent(key);
    forgetLost(key);
    setSearching((prev) => (prev?.imageKey === key ? null : prev));
  };

  // 이미지 안에서 꺼낸 파일의 출처 (탐색기에서 다시 열 때도 남게)
  const sources = useRef(new WeakMap<File, DiskSource>());
  const addSegments = useCallback(
    (key: string, files: File[]) => {
      // 최신 목록으로 (같은 순간에 E02, E03을 잇달아 더해도 앞의 것이 빠지지 않게)
      const image = imagesRef.current.find((i) => i.key === key);
      if (!image) return;
      // 같은 E01 이미지의 조각만 (FTK가 함께 만드는 "이름.E01.txt" 같은 파일을 같이 골라도 섞이지 않게),
      // 이미 받은 파일(이름이 같은 것)은 빼고 더함 (E02를 먼저 열었어도 E01이 앞으로)
      const known = new Set(filesOf(image).map((f) => f.name.toLowerCase()));
      // 첫 파일 이름이 .E01이 아니면(이름을 바꾼 경우, 엔진은 머리 정보로 알아봄) 조각 이름인 파일을 받음
      const named = isEwfSegmentName(image.file.name);
      const added = files.filter(
        (f) =>
          (named
            ? sameEwfImage(f.name, image.file.name)
            : isEwfSegmentName(f.name)) && !known.has(f.name.toLowerCase())
      );
      if (added.length === 0) {
        eventBus.emit('toast', { code: 'DISK_EWF_SEGMENTS' });
        return;
      }
      // 이름순으로 E01을 앞에 (첫 파일 이름을 바꿨으면 그 파일을 그대로 앞에)
      const [main, ...segments] = named
        ? sortSegments([...filesOf(image), ...added])
        : [image.file, ...sortSegments([...image.segments, ...added])];
      changeImages((list) =>
        list.map((i) =>
          i.key === key
            ? { ...i, file: main, segments, info: null, missing: false }
            : i
        )
      );
      // 조각이 더해지면 안의 파일 내용이 달라질 수 있음
      forgetClosed(key);
      openImage(key, [main, ...segments]);
    },
    [changeImages, openImage, forgetClosed]
  );

  const brought = useRef(new WeakMap<File, File[]>());
  const bringSegments = useCallback((main: File, rest: File[]) => {
    brought.current.set(main, rest);
  }, []);

  const addImage = useCallback(
    (file: File) => {
      // 최신 목록으로 확인 (버튼을 빠르게 두 번 눌러도 한 번만 추가)
      const existing = imagesRef.current.find((i) => filesOf(i).includes(file));
      if (existing) return existing.key;
      // 안에서 꺼낸 같은 파일 (탭으로 연 것과 탐색기에서 펼친 것은 File이 다름)
      const from = sources.current.get(file);
      const same =
        from &&
        imagesRef.current.find((i) =>
          isSourceOf(sources.current.get(i.file), {
            imageKey: from.imageKey,
            partition: from.partition,
            path: from.entry.path,
          })
        );
      if (same) return same.key;
      const together = brought.current.get(file) ?? [];
      const name = file.name.toLowerCase();
      const hasName = (files: File[]) =>
        files.some((f) => f.name.toLowerCase() === name);
      // 나뉜 E01의 다른 조각을 넣었는데 아직 다 열리지 않았으면(여는 중이거나 조각이 모자람) 그 이미지에 더함
      // (E01 다음에 E02…를 연 경우), 다 열린 이미지나 같은 이름 파일이 이미 있는 이미지는
      // 이름만 같은 다른 사건의 이미지이므로 따로 추가
      // (다시 여는 중인 이미지는 이미 다 열렸던 것이므로 빼고, 여럿이면 가장 나중에 넣은 것: 방금 연 사건)
      const sibling = imagesRef.current.findLast(
        (i) =>
          !i.info &&
          !reopening.current.has(i.key) &&
          sameEwfImage(i.file.name, file.name) &&
          !hasName(filesOf(i))
      );
      if (sibling) {
        addSegments(sibling.key, [file, ...together]);
        return sibling.key;
      }
      // 같은 E01 이미지의 다른 조각이 탭으로 열려 있으면 함께 (E01을 맨 앞에)
      // 다른 이미지에 이미 들어간 파일, 이름이 겹치는 파일(다른 사건)은 빼고 이름마다 하나씩
      const inExplorer = new Set(imagesRef.current.flatMap(filesOf));
      const segments = [...together];
      for (const tab of Object.values(tabData)) {
        const f = tab.file;
        if (
          f &&
          !inExplorer.has(f) &&
          sameEwfImage(f.name, file.name) &&
          !hasName([f]) &&
          !segments.some((s) => s.name.toLowerCase() === f.name.toLowerCase())
        )
          segments.push(f);
      }
      const [main, ...rest] = sortSegments([file, ...segments]);
      // 같은 파일을 이름만 같은 다른 이미지가 쓰고 있지는 않음 (위에서 이미 있는 파일은 돌려줌)
      const key = keyOf.current.get(main) ?? crypto.randomUUID();
      keyOf.current.set(main, key);
      const image = { key, file: main, segments: rest, info: null };
      changeImages((list) => [...list, image]);
      openImage(key, [main, ...rest]);
      return key;
    },
    [tabData, openImage, addSegments, changeImages]
  );

  // 디스크 이미지를 열면 탐색기에 자동으로 추가 (설정, 기본 켜짐)
  // 한 번 살펴본 파일은 다시 넣지 않음 (탐색기에서 닫은 이미지가 되살아나지 않게)
  const { config } = useConfig();
  const autoAdd = config.analysis.diskExplorer;
  const seenFiles = useRef(new WeakSet<File>());
  const [listed, setListed] = useState<File[]>([]);
  const files = useMemo(() => {
    const inImages = new Set(images.flatMap(filesOf));
    return listed.filter((f) => !inImages.has(f));
  }, [listed, images]);
  const tabsRef = useRef(tabData);
  tabsRef.current = tabData;
  const addImageRef = useRef(addImage);
  addImageRef.current = addImage;
  // 꺼 둔 동안 연 파일도 살펴본 것으로 침 (나중에 켜도 이미 연 탭이 한꺼번에 들어오지 않게)
  useEffect(() => {
    for (const tab of Object.values(tabData)) {
      const file = tab.file;
      // 이미지 안에서 꺼낸 파일은 그대로 (안에 든 디스크 이미지는 사용자가 직접 추가)
      if (file && tab.diskSource) sources.current.set(file, tab.diskSource);
      if (!file || tab.diskSource || seenFiles.current.has(file)) continue;
      seenFiles.current.add(file);
      // 확장자가 zip이 아닌 것(오피스 문서, APK)은 보통 문서로 열므로 탭 위의 단추로만
      isZip(file)
        .then((zip) =>
          zip ? /\.zip$/i.test(file.name) : looksLikeDiskImage(file)
        )
        .catch(() => false) // 읽지 못하는 파일
        .then((yes) => {
          // 탭을 닫아 둔 파일을 다시 골라 연 것이면 줄을 늘리지 않고 그 자리에
          const open = new Set(
            Object.values(tabsRef.current).map((x) => x.file)
          );
          const again = (f: File) => !open.has(f) && sameFile(f, file);
          setListed((prev) =>
            prev.some(again)
              ? prev.map((f) => (again(f) ? file : f))
              : [...prev, file]
          );
          const image = imagesRef.current.find((i) => filesOf(i).some(again));
          if (image) {
            keyOf.current.set(file, image.key);
            const swap = (f: File) => (again(f) ? file : f);
            changeImages((list) =>
              list.map((i) =>
                i.key === image.key
                  ? { ...i, file: swap(i.file), segments: i.segments.map(swap) }
                  : i
              )
            );
          } else if (yes && autoAdd) addImageRef.current(file);
        });
    }
  }, [tabData, autoAdd, changeImages]);

  const showFile = useCallback(
    (file: File): Promise<TabKey | null> => {
      const opened = Object.keys(tabData).find((k) => tabData[k].file === file);
      if (opened) {
        setActiveKey(opened);
        return Promise.resolve(opened);
      }
      const key = keyOf.current.get(file) ?? crypto.randomUUID();
      keyOf.current.set(file, key);
      const pending = opening.current.get(key);
      if (pending) return pending;
      const tab = processFile(file, sources.current.get(file)).finally(() =>
        opening.current.delete(key)
      );
      opening.current.set(key, tab);
      return tab;
    },
    [tabData, setActiveKey, processFile]
  );

  const originOf = useCallback((file: File) => sources.current.get(file), []);
  const outerOf = useCallback((key: string) => {
    const list = imagesRef.current;
    const image = list.find((i) => i.key === key);
    const from = image && sources.current.get(image.file);
    return list.some((i) => i.key === from?.imageKey) ? from : undefined;
  }, []);
  const outerPlaces = useCallback(
    (key: string) => {
      const places: ImagePlace[] = [];
      for (let at = outerOf(key); at; at = outerOf(at.imageKey)) {
        const { index, fs, label, unlocked } = at.partitionInfo;
        const { imageKey } = at;
        places.unshift({
          image: at.imageName,
          imageSize: imagesRef.current.find((i) => i.key === imageKey)?.info
            ?.size,
          partition: { index, fs, label, unlocked },
          path: at.entry.path,
        });
      }
      return places;
    },
    [outerOf]
  );
  const imageLabel = useCallback(
    (key: string) =>
      [
        ...outerPlaces(key).map((p) => p.image),
        imagesRef.current.find((i) => i.key === key)?.file.name ?? '',
      ].join(' › '),
    [outerPlaces]
  );
  const imageFileName = useCallback(
    (key: string) => imageLabel(key).replaceAll(' › ', '-'),
    [imageLabel]
  );
  const insideOf = useCallback(
    (place: DiskPlace) =>
      imagesRef.current.find((i) =>
        isSourceOf(sources.current.get(i.file), place)
      ),
    []
  );

  const removeFile = useCallback(
    (file: File) => {
      setListed((prev) => prev.filter((f) => f !== file));
      closeTabs(Object.keys(tabData).filter((k) => tabData[k].file === file));
    },
    [tabData, closeTabs]
  );

  // 자동 추가가 이미 다룬 파일인지 (탭 위 '안의 파일 보기' 줄을 잠깐 깜빡이지 않게)
  const autoHandled = useCallback(
    (file: File) => autoAdd && seenFiles.current.has(file),
    [autoAdd]
  );

  /** 이 이미지와, 그 안에서 펼친 것들 (그 안의 것까지) */
  const withInside = useCallback(
    (key: string): DiskImage[] =>
      images.filter((i) => {
        for (let at: string | undefined = i.key; at; at = outerOf(at)?.imageKey)
          if (at === key) return true;
        return false;
      }),
    [images, outerOf]
  );

  const insideCount = useCallback(
    (key: string) => withInside(key).length - 1,
    [withInside]
  );

  const tabsOf = useCallback(
    (key: string) => {
      const all = withInside(key);
      const own = all.flatMap(filesOf);
      return Object.entries(tabData)
        .filter(
          ([, { file, diskSource }]) =>
            own.includes(file) ||
            all.some((i) => {
              if (i.key === diskSource?.imageKey) return true;
              // 펼친 것과 탭으로 연 것은 File이 다르므로 자리로
              const from = sources.current.get(i.file);
              return (
                !!from &&
                isSourceOf(diskSource, { ...from, path: from.entry.path })
              );
            })
        )
        .map(([tab]) => tab);
    },
    [withInside, tabData]
  );

  const removeImage = useCallback(
    (key: string) => {
      const all = withInside(key);
      closeTabs(tabsOf(key));
      for (const image of all) {
        // 자동 추가로 다시 들어오지 않게
        filesOf(image).forEach((f) => seenFiles.current.add(f));
        setListed((prev) => prev.filter((f) => !filesOf(image).includes(f)));
        if (image.info)
          getDiskManager()
            .execute('DISK_CLOSE', { session: image.info.session })
            .catch(() => undefined);
      }
      for (const image of all) forget(image.key);
    },
    [getDiskManager, withInside, forget, tabsOf, closeTabs]
  );

  const toggle = useCallback((place: DiskPlace) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      const key = placeKey(place);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const collapseAll = useCallback(() => setExpanded(new Set()), []);

  const select = useCallback((place: DiskPlace | null) => {
    setSelected(place && { ...place });
    // 폴더를 고르면 전체 찾기 대신 그 폴더의 목록을 보임
    if (place) setSearching(null);
  }, []);
  const openFiles = useCallback((key: string) => {
    const image = imagesRef.current.find((i) => i.key === key);
    if (!image) return;
    setSearching(null);
    const root = image.info?.partitions.find((p) => p.fs);
    setSelected((prev) =>
      prev?.imageKey === key
        ? // 저절로 고른 것(auto, follow)이었어도 이제는 눌러서 연 것
          { imageKey: key, partition: prev.partition, path: prev.path }
        : root
          ? (lastPlace.current.get(key) ?? {
              imageKey: key,
              partition: root.index,
              path: '/',
            })
          : prev
    );
  }, []);
  const reveal = useCallback(
    (place: DiskPlace, isFolder = true) => {
      setRevealed({ ...place });
      setExpanded((prev) => {
        const next = new Set(prev);
        // 파일 자체는 펼칠 폴더가 아님 (폴더로 읽으려 하지 않게)
        const paths = ancestors(place.path);
        if (isFolder) paths.push(place.path);
        for (const path of paths) next.add(placeKey({ ...place, path }));
        // 다른 이미지 안에서 펼친 것이면 그 바깥도
        for (
          let outer = outerOf(place.imageKey);
          outer;
          outer = outerOf(outer.imageKey)
        )
          for (const path of ancestors(outer.entry.path))
            next.add(
              placeKey({
                imageKey: outer.imageKey,
                partition: outer.partition,
                path,
              })
            );
        return next;
      });
    },
    [outerOf]
  );

  const listFolder = useCallback(
    (place: DiskPlace): Promise<DiskEntry[] | null> => {
      const key = placeKey(place);
      const cached = foldersRef.current[key];
      if (cached) return Promise.resolve(cached);
      const pending = listing.current.get(key);
      if (pending) return pending;
      const image = imagesRef.current.find((i) => i.key === place.imageKey);
      // 아직 여는 중이면 다 열린 뒤 아래 효과가 다시 부름
      if (!image?.info) return Promise.resolve(null);

      const listed = withSession(image, (info) =>
        getDiskManager().execute('DISK_LIST', {
          session: info.session,
          partition: place.partition,
          diskPath: place.path,
        })
      )
        .then(({ data }) => {
          const list = [...data.entries].sort(byFolderThenName);
          if (data.partial) markPartial(list);
          if (imagesRef.current.some((i) => i.key === place.imageKey))
            setFolders((prev) => ({ ...prev, [key]: list }));
          return list;
        })
        .catch(() => {
          // 읽을 수 없는 폴더는 접고 파일 목록 창에서도 내림 (다시 읽으려 되풀이하지 않게)
          setExpanded((prev) => {
            const next = new Set(prev);
            next.delete(key);
            return next;
          });
          setSelected((prev) => (prev && placeKey(prev) === key ? null : prev));
          // 다음에 이 이미지의 목록을 열 때 또 읽으려 하지 않게
          const last = lastPlace.current.get(place.imageKey);
          if (last && placeKey(last) === key)
            lastPlace.current.delete(place.imageKey);
          return null;
        })
        .finally(() => listing.current.delete(key));
      listing.current.set(key, listed);
      return listed;
    },
    [getDiskManager, withSession]
  );

  // 펼친 폴더와 고른 폴더(파일 목록 창, 트리에서 펼치지 않았을 수 있음) 중 아직 안 읽은 폴더를 읽음
  useEffect(() => {
    const wanted = new Set(expanded);
    if (selected) wanted.add(placeKey(selected));
    wanted.forEach((key) => {
      if (folders[key]) return;
      const [imageKey, partition, ...rest] = key.split('|');
      listFolder({
        imageKey,
        partition: Number(partition),
        path: rest.join('|'),
      });
    });
  }, [expanded, selected, folders, images, listFolder]);

  const read = useCallback(
    async (place: DiskPlace, entry: DiskEntry) => {
      const image = latestImage(place.imageKey);
      if (!image?.info) return null;
      if (entry.elsewhere) {
        eventBus.emit('toast', { code: 'DISK_FILE_ELSEWHERE' });
        return null;
      }
      setReading((n) => n + 1);
      const learned: Pick<DiskEntry, 'truncated' | 'suspect'> = {};
      try {
        const file = await withSession(image, (info) =>
          readDiskFile(
            getDiskManager(),
            image.file,
            info,
            place.partition,
            entry,
            () => {
              learned.truncated = true;
              eventBus.emit('toast', { code: 'DISK_FILE_TRUNCATED' });
            },
            (found) => {
              learned.suspect = found;
              eventBus.emit('toast', {
                code: found === 'crc' ? 'ZIP_CRC' : 'ZIP_HEADER',
              });
            }
          )
        );
        return {
          file,
          // 알림이 사라진 뒤에도 파일 정보·북마크·보고서에 남게
          entry: { ...entry, ...learned },
        };
      } catch (err) {
        // 워커가 알린 오류는 WorkerContext에서 이미 띄움
        const code = (err as Error).message;
        if (code === 'DISK_FILE_TOO_LARGE') eventBus.emit('toast', { code });
        if (code === 'DISK_SHORT_READ')
          eventBus.emit('toast', { code: 'DISK_READ_FAILED' });
        return null;
      } finally {
        setReading((n) => n - 1);
      }
    },
    [getDiskManager, latestImage, withSession]
  );

  // 내보내기는 읽지 못한 파일을 목록에 모아 알리므로, 파일마다 알림을 띄우지 않음
  const readQuietly = useCallback(
    async (image: DiskImage, { partition, entry }: DiskQueryRow) => {
      if (entry.elsewhere) throw new Error('DISK_FILE_ELSEWHERE');
      const manager: Pick<ReturnType<typeof getDiskManager>, 'execute'> = {
        execute: (type, payload) =>
          getDiskManager().execute(type, payload, { quiet: true }),
      };
      return withSession(image, (info) =>
        readDiskFile(
          manager,
          image.file,
          info,
          partition,
          entry,
          () => {
            throw new Error('DISK_FILE_TRUNCATED');
          },
          // 내보내기 목록의 상태 칸에 남게
          (suspect) => Object.assign(entry, { suspect })
        )
      );
    },
    [getDiskManager, withSession]
  );
  const readFile = useCallback(
    async (key: string, row: DiskQueryRow) => {
      const image = latestImage(key);
      if (!image) throw new Error('DISK_SESSION_LOST');
      return readQuietly(image, row);
    },
    [latestImage, readQuietly]
  );
  const { exporting, startExport, cancelExport, dismissExport } = useDiskExport(
    latestImage,
    readQuietly,
    createHashManager,
    imageFileName
  );

  const verify = useCallback(
    async (key: string) => {
      const image = imagesRef.current.find((i) => i.key === key);
      if (image?.info?.format !== 'ewf' || verifying.current.has(key)) return;
      const run = Symbol(key);
      verifying.current.set(key, run);
      const active = () => verifying.current.get(key) === run;
      const show = (state: DiskVerification) =>
        active() && setVerifications((prev) => ({ ...prev, [key]: state }));
      show({ status: 'running', percent: 0 });
      try {
        // 워커가 다시 시작되면 해시 상태도 사라지므로 처음부터 다시 계산
        const result = await withSession(image, async (info) => {
          let percent = 0;
          for (let offset = 0; active(); ) {
            const { data } = await getDiskManager().execute('DISK_HASH', {
              session: info.session,
              offset,
              length: HASH_STEP,
            });
            if (data.hashes) {
              // 디스크 크기만큼 읽지 못했으면 비교할 수 없음
              if (data.next !== info.size) throw new Error('DISK_READ_FAILED');
              return compareEwfHashes(info.info, data.hashes, data.damaged);
            }
            offset = data.next;
            // 큰 이미지는 토막이 수천 개라, 숫자가 바뀔 때만 탐색기를 다시 그림
            const now = Math.min(99, Math.floor((offset / info.size) * 100));
            if (now !== percent) show({ status: 'running', percent: now });
            percent = now;
          }
          return null;
        });
        if (result) show(result);
      } catch {
        show({ status: 'failed' });
      } finally {
        if (active()) verifying.current.delete(key);
      }
    },
    [getDiskManager, withSession]
  );

  // 큰 이미지는 몇십 분이 걸리므로 나가려 하면 물어봄
  useLeaveGuard(
    isExporting(exporting) ||
      Object.values(verifications).some((v) => v.status === 'running') ||
      Object.values(contents).some(
        (c) => c.status === 'reading' || c.status === 'locating'
      )
  );

  const imageFor = useCallback(
    (tab?: { file?: File; diskSource?: DiskSource }) =>
      // 꺼낸 파일이면 그 이미지 (탐색기에서 이미 닫았으면 관련 없음), 아니면 이미지 파일 자체인지
      images.find(
        (i) =>
          i.key === tab?.diskSource?.imageKey ||
          (!!tab?.file && filesOf(i).includes(tab.file))
      ),
    [images]
  );

  // 다른 이미지의 탭으로 가면 목록도 그 이미지의 것으로 (보던 폴더, 처음이면 첫 파티션)
  // 탭을 바꿀 때 한 번만: 그 뒤에 사용자가 다른 이미지의 폴더를 고르면 그대로 둠
  const following = useRef({ activeKey, selected, done: true });
  useEffect(() => {
    if (selected) {
      const { imageKey, partition, path } = selected;
      lastPlace.current.set(imageKey, { imageKey, partition, path });
    }
    const now = following.current;
    if (now.activeKey !== activeKey)
      following.current = { activeKey, selected, done: false };
    else if (now.selected !== selected) now.done = true;
    if (following.current.done) return;
    const image = imageFor(activeData);
    const root = image?.info?.partitions.find((p) => p.fs);
    // 아직 여는 중이면 열린 뒤에
    if (!image || !root) return;
    following.current.done = true;
    if (selected?.imageKey === image.key) return;
    setSelected({
      ...(lastPlace.current.get(image.key) ?? {
        imageKey: image.key,
        partition: root.index,
        path: '/',
      }),
      auto: true,
      follow: true,
    });
  }, [activeKey, activeData, selected, imageFor]);

  const openFile = useCallback(
    (place: DiskPlace, entry: DiskEntry): Promise<TabKey | null> => {
      const target = { ...place, path: entry.path };
      // 이미 연 파일이면 새 탭 대신 그 탭으로
      const opened = Object.entries(tabData).find(([, tab]) =>
        isSourceOf(tab.diskSource, target)
      );
      if (opened) {
        setActiveKey(opened[0]);
        return Promise.resolve(opened[0]);
      }
      const key = placeKey(target);
      const pending = opening.current.get(key);
      if (pending) return pending;

      const run = async () => {
        const image = latestImage(place.imageKey);
        const part = image?.info?.partitions.find(
          (p) => p.index === place.partition
        );
        const found = await read(target, entry);
        if (!image || !part || !found) return null;
        // 읽는 동안 탐색기에서 뺐으면 열지 않음 (없는 이미지를 가리키는 탭이 생기지 않게)
        if (!imagesRef.current.some((i) => i.key === image.key)) return null;
        const source: DiskSource = {
          imageKey: image.key,
          imageName: image.file.name,
          partition: part.index,
          partitionInfo: part,
          entry: found.entry,
        };
        return processFile(found.file, source);
      };
      const tab = run().finally(() => opening.current.delete(key));
      opening.current.set(key, tab);
      return tab;
    },
    [tabData, setActiveKey, latestImage, read, processFile]
  );

  const unpacking = useRef(new Map<string, Promise<string | null>>());
  const openInside = useCallback(
    (place: DiskPlace, entry: DiskEntry): Promise<string | null> => {
      const key = placeKey(place);
      const pending = unpacking.current.get(key);
      if (pending) return pending;
      const run = async () => {
        const inside = insideOf(place);
        if (inside) return inside.key;
        const image = latestImage(place.imageKey);
        const part = image?.info?.partitions.find(
          (p) => p.index === place.partition
        );
        if (!image || !part) return null;
        const outerStillThere = () =>
          imagesRef.current.some((i) => i.key === image.key);
        // 탭으로 열어 두었으면 그것을 (다시 꺼내지 않게)
        let file = Object.values(tabsRef.current).find((tab) =>
          isSourceOf(tab.diskSource, place)
        )?.file;
        if (!file) {
          const found = await read(place, entry);
          // 꺼내는 동안 바깥 이미지를 탐색기에서 뺐으면 넣지 않음
          if (!found || !outerStillThere()) return null;
          file = found.file;
          sources.current.set(file, {
            imageKey: image.key,
            imageName: image.file.name,
            partition: part.index,
            partitionInfo: part,
            entry: found.entry,
          });
        }
        // 이름만 zip인 것
        if (!(await isZip(file)) && !(await looksLikeDiskImage(file))) {
          eventBus.emit('toast', { code: 'ZIP_OPEN_FAILED' });
          return null;
        }
        // 확인하는 동안 바깥 이미지를 뺐으면 넣지 않음
        return outerStillThere() ? addImageRef.current(file) : null;
      };
      const opened = run()
        .catch(() => null)
        .finally(() => unpacking.current.delete(key));
      unpacking.current.set(key, opened);
      return opened;
    },
    [insideOf, latestImage, read]
  );

  const openPlaces = useCallback(
    async (places: ImagePlace[]) => {
      /** 다 열릴 때까지 기다림 (탐색기에서 뺐거나 열지 못했으면 null) */
      const ready = async (key: string) => {
        for (;;) {
          const image = latestImage(key);
          if (!image || image.missing) return null;
          if (image.info) return image;
          await new Promise((done) => setTimeout(done, 50));
        }
      };
      const outermost = outermostOf(places, imagesRef.current, outerOf);
      let key = outermost.length === 1 ? outermost[0].key : null;
      for (const { partition, path } of places) {
        if (!key || !(await ready(key))) return null;
        const place = { imageKey: key, partition: partition.index, path };
        const folder = await listFolder({ ...place, path: parentPath(path) });
        const entry = folder?.find((e) => e.path === path && !e.dir);
        key = entry ? await openInside(place, entry) : null;
      }
      return key && ((await ready(key))?.key ?? null);
    },
    [latestImage, outerOf, listFolder, openInside]
  );

  const download = useCallback(
    async (place: DiskPlace, entry: DiskEntry) => {
      const found = await read(place, entry);
      if (found) saveFile(found.file, entry.name);
    },
    [read]
  );

  const value = useMemo(
    () => ({
      images,
      folders,
      expanded,
      addImage,
      addSegments,
      bringSegments,
      autoHandled,
      autoAdd,
      files,
      showFile,
      removeFile,
      originOf,
      outerOf,
      outerPlaces,
      imageLabel,
      imageFileName,
      insideCount,
      openPlaces,
      insideOf,
      openInside,
      tabsOf,
      removeImage,
      unlock,
      toggle,
      collapseAll,
      listFolder,
      openFile,
      download,
      readFile,
      reveal,
      revealed,
      selected,
      select,
      busy,
      exporting,
      startExport,
      cancelExport,
      dismissExport,
      scans,
      query,
      cancelScan,
      retryScan,
      contents,
      losts,
      findLost,
      cancelLost,
      hideLost,
      findContent,
      cancelContent,
      forgetContent,
      peek,
      searching,
      openSearch,
      openFiles,
      imageFor,
      verifications,
      verify,
      cancelVerify,
    }),
    [
      collapseAll,
      images,
      folders,
      expanded,
      addImage,
      addSegments,
      bringSegments,
      autoHandled,
      autoAdd,
      files,
      showFile,
      removeFile,
      originOf,
      outerOf,
      outerPlaces,
      imageLabel,
      imageFileName,
      insideCount,
      openPlaces,
      insideOf,
      openInside,
      tabsOf,
      removeImage,
      unlock,
      toggle,
      listFolder,
      openFile,
      download,
      readFile,
      reveal,
      revealed,
      selected,
      select,
      busy,
      exporting,
      startExport,
      cancelExport,
      dismissExport,
      scans,
      query,
      cancelScan,
      retryScan,
      contents,
      losts,
      findLost,
      cancelLost,
      hideLost,
      findContent,
      cancelContent,
      forgetContent,
      peek,
      searching,
      openSearch,
      openFiles,
      imageFor,
      verifications,
      verify,
      cancelVerify,
    ]
  );

  return <DiskContext.Provider value={value}>{children}</DiskContext.Provider>;
};

/**
 * 파티션 이름 ("볼륨 · NTFS", "파티션 2 · 지원하지 않는 파일시스템 (exFAT)")
 * 탐색기 상태는 언어보다 위(전역)에 있으므로 이름은 그리는 쪽에서 지금 언어로 만듦
 */
/** 화면에 보이는 파티션 이름 (볼륨 레이블의 숨은 문자를 드러냄) */
export const useShownPartitionName = () => {
  const name = usePartitionName();
  return useCallback((p: DiskPartition) => shownName(name(p)), [name]);
};

/** 파티션 이름 그대로 (내보내는 표, 도구가 읽는 값) */
export const usePartitionName = () => {
  const t = useTranslations('diskExplorer');
  return useCallback(
    (p: DiskPartition) =>
      // ZIP에는 볼륨이 없음
      p.fs === 'zip'
        ? 'ZIP'
        : `${p.label || (p.index === 0 ? t('volume') : t('partition', { index: p.index }))} · ${
            p.fs
              ? `${fsName(p.fs)}${p.unlocked ? ' (BitLocker)' : ''}`
              : // 알아본 종류(ext, BitLocker)면 함께 (MBR 번호·GPT 종류는 툴팁에)
                p.kind
                ? `${t(
                    p.encrypted
                      ? 'encryptedVolume'
                      : // 읽을 수 있는 종류인데 읽지 못함
                        ['exFAT', 'NTFS', 'FAT'].includes(p.kind)
                        ? 'damagedFs'
                        : 'unknownFs'
                  )} (${p.kind})`
                : t('unknownFs')
          }`,
    [t]
  );
};

/** 경로의 칸: 누르면 그 자리로 */
export interface Crumb {
  label: string;
  place: DiskPlace;
}
/** 경로 표시줄: 이미지 › 파티션 › 폴더… (다른 이미지 안에서 펼친 것이면 그 바깥부터) */
export const useCrumbs = () => {
  const { outerOf } = useDisk();
  const partitionName = useShownPartitionName();
  return useCallback(
    (place: DiskPlace, imageName: string, part: DiskPartition): Crumb[] => {
      const crumbs = (
        at: DiskPlace,
        name: string,
        partition: DiskPartition
      ): Crumb[] => {
        const own = pathCrumbs(
          name,
          // ZIP에는 볼륨이 없음
          partition.fs === 'zip' ? null : partitionName(partition),
          at.path
        ).map(({ label, path }) => ({ label, place: { ...at, path } }));
        const outer = outerOf(at.imageKey);
        if (!outer) return own;
        // 바깥의 마지막 칸(이 파일)이 곧 이 이미지
        const before = crumbs(
          {
            imageKey: outer.imageKey,
            partition: outer.partition,
            path: outer.entry.path,
          },
          outer.imageName,
          outer.partitionInfo
        );
        return [...before.slice(0, -1), ...own];
      };
      return crumbs(
        {
          imageKey: place.imageKey,
          partition: place.partition,
          path: place.path,
        },
        imageName,
        part
      );
    },
    [outerOf, partitionName]
  );
};

/** 기록에 적는 위치: 맨 바깥 이미지부터 */
export const usePlaceText = () => {
  const partitionName = usePartitionName();
  return useCallback(
    (places: ImagePlace[]) => placeText(places, partitionName),
    [partitionName]
  );
};

/** 다른 파일시스템이 함께 있다는 안내 */
export const useAlsoText = () => {
  const t = useTranslations('diskExplorer');
  return useCallback(
    (name: string) => (name === 'UDF' ? t('alsoUdf') : t('alsoFs', { name })),
    [t]
  );
};

/** 보고서와 내보낸 목록에 남길 것: 잠금을 푼 파티션과 푼 방법, 화면에 보인 경고 */
export const useImageNotes = () => {
  const t = useTranslations('diskExplorer');
  const name = usePartitionName();
  const alsoText = useAlsoText();
  return useCallback(
    (info?: Pick<DiskImageInfo, 'partitions' | 'notes'> | null) => {
      const all = info?.partitions ?? [];
      return {
        unlocked: all
          .flatMap((p) =>
            p.unlocked ? `${name(p)}: ${t(`unlockedBy.${p.unlocked}`)}` : []
          )
          .join(', '),
        cautions: [
          ...(info?.notes ?? []).map((note) => t(`partitionNotes.${note}`)),
          ...all.flatMap((p) => [
            ...(p.mixed ? [`${name(p)}: ${t('mixedVolume')}`] : []),
            ...(p.also ? [`${name(p)}: ${alsoText(p.also)}`] : []),
          ]),
        ],
      };
    },
    [alsoText, name, t]
  );
};

export const useDisk = () => {
  const context = useContext(DiskContext);
  if (!context) throw new Error('useDisk must be used within DiskProvider');
  return context;
};
