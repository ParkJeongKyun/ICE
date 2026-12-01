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
import { useFileProcessor } from '@/hooks/useFileProcessor';
import eventBus from '@/types/eventBus';
import {
  ancestors,
  isEwfSegmentName,
  looksLikeDiskImage,
  readDiskFile,
  sameEwfImage,
  wallClock,
} from '@/utils/diskImage';
import type { DiskSource, TabKey } from '@/types';
import type {
  DiskEntry,
  DiskImageInfo,
  DiskPartition,
} from '@/types/worker/analysis.worker.types';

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

const filesOf = (image: Pick<DiskImage, 'file' | 'segments'>) => [
  image.file,
  ...image.segments,
];

/** 나뉜 E01 파일들을 이름순으로 (첫 파일 E01이 이미지 이름이 됨) */
const sortSegments = (files: File[]) =>
  [...files].sort((a, b) => a.name.localeCompare(b.name));

/** 트리의 한 자리: 이미지 · 파티션 · 경로 */
export interface DiskPlace {
  imageKey: string;
  partition: number;
  path: string;
}

export const placeKey = (p: DiskPlace) =>
  `${p.imageKey}|${p.partition}|${p.path}`;

/** 탭에 열린 파일이 이 자리의 파일인지 (트리·파일 목록에서 지금 탭의 파일을 강조) */
export const isSourceOf = (source: DiskSource | undefined, place: DiskPlace) =>
  source?.imageKey === place.imageKey &&
  source.partition === place.partition &&
  source.entry.path === place.path;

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
  /** 설정에 따라 자동 추가가 켜져 있고 이 파일을 이미 살펴봤는지 */
  autoHandled: (file: File) => boolean;
  /** 디스크 이미지를 열면 탐색기에 자동으로 추가하는지 (설정) */
  autoAdd: boolean;
  removeImage: (key: string) => void;
  toggle: (place: DiskPlace) => void;
  /** 모든 폴더 접기 (이미지만 남김) */
  collapseAll: () => void;
  /** 폴더 목록 (읽어 둔 것이 있으면 그것, 없으면 읽음, 읽지 못하면 null) */
  listFolder: (place: DiskPlace) => Promise<DiskEntry[] | null>;
  /** 파일을 새 탭으로 엶 (이미 열려 있으면 그 탭으로), 탭 키를 돌려줌 */
  openFile: (place: DiskPlace, entry: DiskEntry) => Promise<TabKey | null>;
  download: (place: DiskPlace, entry: DiskEntry) => Promise<void>;
  /** 탭 위 경로를 누르면 트리에서 그 자리까지 펼침 (파일이면 그 파일이 든 폴더까지) */
  reveal: (place: DiskPlace, isFolder?: boolean) => void;
  /** 마지막으로 보여 달라고 한 자리 (트리가 그 줄로 스크롤) */
  revealed: DiskPlace | null;
  /** 파일 목록 창에 보이는 폴더 (FTK처럼 트리에서 고른 폴더의 내용을 표로) */
  selected: DiskPlace | null;
  /** 폴더를 골라 파일 목록 창에 보임 (null이면 창을 닫음), 아직 안 읽었으면 읽음 */
  select: (place: DiskPlace | null) => void;
  busy: boolean;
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
 * 이미지는 Go 쪽 세션으로 열어 두고, 폴더는 펼칠 때 한 번만 읽음
 * 워커가 다시 시작되어 세션이 사라지면 같은 이미지를 다시 열고 펼친 폴더를 다시 읽음
 */
export const DiskProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // 디스크 작업은 전용 워커에서 (분석·검색을 막지 않고, 진행 중 표시로 화면을 잠그지 않음)
  const { getDiskManager } = useWorker();
  const { processFile } = useFileProcessor();
  const { tabData, setActiveKey } = useTab();
  const [images, setImages] = useState<DiskImage[]>([]);
  const [folders, setFolders] = useState<Record<string, DiskEntry[]>>({});
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [revealed, setRevealed] = useState<DiskPlace | null>(null);
  const [selected, setSelected] = useState<DiskPlace | null>(null);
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

  const imageOf = useCallback(
    (key: string) => images.find((i) => i.key === key),
    [images]
  );

  // 이미지의 폴더 목록·펼침·선택 상태를 지움 (탐색기에서 뺄 때)
  const forget = useCallback((key: string) => {
    const prefix = `${key}|`;
    setImages((list) => list.filter((i) => i.key !== key));
    setFolders((prev) =>
      Object.fromEntries(
        Object.entries(prev).filter(([k]) => !k.startsWith(prefix))
      )
    );
    setExpanded(
      (prev) => new Set([...prev].filter((k) => !k.startsWith(prefix)))
    );
    setSelected((prev) => (prev?.imageKey === key ? null : prev));
  }, []);

  // 이미지 파일마다 키 (탐색기에서 뺐다가 다시 넣어도 같은 키라 이미 연 탭과 그대로 이어짐)
  const keyOf = useRef(new WeakMap<File, string>());

  // 이미지마다 마지막으로 시작한 열기 (여는 중에 조각이 더 들어와 다시 열면 앞선 결과는 버림)
  const openRun = useRef(new Map<string, number>());

  // 이미지를 Go 쪽 세션으로 엶 (실패하면 알리고 탐색기에서 뺌)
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
        });
        // 여는 동안 탐색기에서 닫았거나 더 새로 열기 시작했으면 이 세션은 닫음
        if (stale() || !imagesRef.current.some((i) => i.key === key)) {
          getDiskManager()
            .execute('DISK_CLOSE', { session: data.session })
            .catch(() => undefined);
          return null;
        }
        setImages((list) =>
          list.map((i) =>
            i.key === key ? { ...i, info: data, missing: false } : i
          )
        );
        // 나머지 E01 파일을 받아 열렸으면 '파일이 더 필요함' 알림을 닫음 (다른 이미지가 아직 기다리면 그대로)
        if (!imagesRef.current.some((i) => i.key !== key && i.missing))
          eventBus.emit('toastDismiss', { code: 'DISK_EWF_SEGMENTS' });
        // 처음 열면 읽을 수 있는 첫 파티션의 루트를 펼침
        const root = data.partitions.find((p) => p.fs);
        if (first && root)
          setExpanded((prev) =>
            new Set(prev).add(
              placeKey({ imageKey: key, partition: root.index, path: '/' })
            )
          );
        return data;
      } catch (err) {
        if (stale() || !imagesRef.current.some((i) => i.key === key))
          return null;
        // 다른 이미지 작업이 시간 제한을 넘겨 워커가 다시 시작됨: 이 이미지 잘못이 아니므로 한 번 더
        if ((err as Error).message === 'WORKER_RESTARTED' && !retried)
          return openImage(key, files, first, true);
        const code = (err as Error).message;
        if (code === 'DISK_EWF_SEGMENTS' || code === 'DISK_OPEN_FAILED')
          eventBus.emit('toast', { code });
        if (code === 'DISK_EWF_SEGMENTS')
          setImages((list) =>
            list.map((i) => (i.key === key ? { ...i, missing: true } : i))
          );
        else forget(key);
        return null;
      }
    },
    [getDiskManager, forget]
  );

  // 워커가 다시 시작되어 세션이 사라졌을 때: 같은 이미지를 한 번만 다시 엶
  // (펼친 폴더 여러 개가 동시에 실패해도 세션을 여러 개 만들지 않음)
  const reopen = useCallback(
    (image: DiskImage) => {
      const pending = reopening.current.get(image.key);
      if (pending) return pending;
      setImages((list) =>
        list.map((i) => (i.key === image.key ? { ...i, info: null } : i))
      );
      const opened = openImage(image.key, filesOf(image), false).finally(() =>
        reopening.current.delete(image.key)
      );
      reopening.current.set(image.key, opened);
      return opened;
    },
    [openImage]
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
      const info = latest().info;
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

  // 목록을 바로 바꿈 (다음 렌더 전에 이어서 부른 addImage·addSegments도 바뀐 목록을 보도록)
  const changeImages = useCallback(
    (change: (list: DiskImage[]) => DiskImage[]) => {
      imagesRef.current = change(imagesRef.current);
      setImages(change);
    },
    []
  );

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
      openImage(key, [main, ...segments]);
    },
    [changeImages, openImage]
  );

  const addImage = useCallback(
    (file: File) => {
      // 최신 목록으로 확인 (버튼을 빠르게 두 번 눌러도 한 번만 추가)
      const existing = imagesRef.current.find((i) => filesOf(i).includes(file));
      if (existing) return existing.key;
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
        addSegments(sibling.key, [file]);
        return sibling.key;
      }
      // 같은 E01 이미지의 다른 조각이 탭으로 열려 있으면 함께 (E01을 맨 앞에)
      // 다른 이미지에 이미 들어간 파일, 이름이 겹치는 파일(다른 사건)은 빼고 이름마다 하나씩
      const inExplorer = new Set(imagesRef.current.flatMap(filesOf));
      const segments: File[] = [];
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
  const addImageRef = useRef(addImage);
  addImageRef.current = addImage;
  // 꺼 둔 동안 연 파일도 살펴본 것으로 침 (나중에 켜도 이미 연 탭이 한꺼번에 들어오지 않게)
  useEffect(() => {
    for (const tab of Object.values(tabData)) {
      const file = tab.file;
      // 이미지 안에서 꺼낸 파일은 그대로 (안에 든 디스크 이미지는 사용자가 직접 추가)
      if (!file || tab.diskSource || seenFiles.current.has(file)) continue;
      seenFiles.current.add(file);
      if (!autoAdd) continue;
      looksLikeDiskImage(file)
        .then((yes) => yes && addImageRef.current(file))
        .catch(() => undefined);
    }
  }, [tabData, autoAdd]);

  // 자동 추가가 이미 다룬 파일인지 (탭 위 '탐색기에 추가' 줄을 잠깐 깜빡이지 않게)
  const autoHandled = useCallback(
    (file: File) => autoAdd && seenFiles.current.has(file),
    [autoAdd]
  );

  const removeImage = useCallback(
    (key: string) => {
      const image = imageOf(key);
      // 자동 추가로 다시 들어오지 않게
      image && filesOf(image).forEach((f) => seenFiles.current.add(f));
      if (image?.info)
        getDiskManager()
          .execute('DISK_CLOSE', { session: image.info.session })
          .catch(() => undefined);
      forget(key);
    },
    [getDiskManager, imageOf, forget]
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
  }, []);
  const reveal = useCallback((place: DiskPlace, isFolder = true) => {
    setRevealed({ ...place });
    setExpanded((prev) => {
      const next = new Set(prev);
      // 파일 자체는 펼칠 폴더가 아님 (폴더로 읽으려 하지 않게)
      const paths = ancestors(place.path);
      if (isFolder) paths.push(place.path);
      for (const path of paths) next.add(placeKey({ ...place, path }));
      return next;
    });
  }, []);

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
          const list = (data ?? []).map(wallClock).sort(byFolderThenName);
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
      const image = imageOf(place.imageKey);
      if (!image?.info) return null;
      setReading((n) => n + 1);
      try {
        return await withSession(image, (info) =>
          readDiskFile(
            getDiskManager(),
            image.file,
            info,
            place.partition,
            entry
          )
        );
      } catch (err) {
        if ((err as Error).message === 'DISK_FILE_TOO_LARGE')
          eventBus.emit('toast', { code: 'DISK_FILE_TOO_LARGE' });
        return null;
      } finally {
        setReading((n) => n - 1);
      }
    },
    [getDiskManager, imageOf, withSession]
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
        const image = imageOf(place.imageKey);
        const part = image?.info?.partitions.find(
          (p) => p.index === place.partition
        );
        const file = await read(target, entry);
        if (!image || !part || !file) return null;
        // 읽는 동안 탐색기에서 뺐으면 열지 않음 (없는 이미지를 가리키는 탭이 생기지 않게)
        if (!imagesRef.current.some((i) => i.key === image.key)) return null;
        const source: DiskSource = {
          imageKey: image.key,
          imageName: image.file.name,
          partition: part.index,
          partitionInfo: part,
          entry,
        };
        return processFile(file, source);
      };
      const tab = run().finally(() => opening.current.delete(key));
      opening.current.set(key, tab);
      return tab;
    },
    [tabData, setActiveKey, imageOf, read, processFile]
  );

  const download = useCallback(
    async (place: DiskPlace, entry: DiskEntry) => {
      const file = await read(place, entry);
      if (!file) return;
      const url = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = url;
      a.download = entry.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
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
      autoHandled,
      autoAdd,
      removeImage,
      toggle,
      collapseAll,
      listFolder,
      openFile,
      download,
      reveal,
      revealed,
      selected,
      select,
      busy,
      imageFor,
    }),
    [
      collapseAll,
      images,
      folders,
      expanded,
      addImage,
      addSegments,
      autoHandled,
      autoAdd,
      removeImage,
      toggle,
      listFolder,
      openFile,
      download,
      reveal,
      revealed,
      selected,
      select,
      busy,
      imageFor,
    ]
  );

  return <DiskContext.Provider value={value}>{children}</DiskContext.Provider>;
};

/**
 * 파티션 이름 ("볼륨 · NTFS", "파티션 2 · 지원하지 않는 파일시스템 (exFAT)")
 * 탐색기 상태는 언어보다 위(전역)에 있으므로 이름은 그리는 쪽에서 지금 언어로 만듦
 */
export const usePartitionName = () => {
  const t = useTranslations('diskExplorer');
  return useCallback(
    (p: DiskPartition) =>
      `${p.label || (p.index === 0 ? t('volume') : t('partition', { index: p.index }))} · ${
        p.fs
          ? p.fs.toUpperCase()
          : // 알아본 종류(exFAT, ext)면 함께 (MBR 번호·GPT 종류는 툴팁에)
            p.kind
            ? `${t('unknownFs')} (${p.kind})`
            : t('unknownFs')
      }`,
    [t]
  );
};

export const useDisk = () => {
  const context = useContext(DiskContext);
  if (!context) throw new Error('useDisk must be used within DiskProvider');
  return context;
};
