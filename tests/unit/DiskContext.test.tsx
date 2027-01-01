// @vitest-environment jsdom
/**
 * 디스크 탐색기 상태(DiskContext): 워커가 다시 시작되어 세션이 사라졌을 때의 복구, 겹친 요청 정리
 * 디스크 워커 대신 세션을 흉내 내는 가짜 매니저를 씀 (restart()로 모든 세션을 없앰)
 */
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';

type Req = Record<string, unknown> & { session?: number };

const fake = vi.hoisted(() => {
  let next = 1;
  const alive = new Set<number>();
  // 색인을 다 만든 세션
  const scanned = new Set<number>();
  // 그중 내용의 형식까지 확인한 세션
  const checked = new Set<number>();
  const calls: { type: string; req: Record<string, unknown> }[] = [];
  // 열기를 잠시 붙잡아 두는 장치 (여는 중에 닫는 경우를 시험)
  let holdOpen: Promise<void> | null = null;
  // 파일 읽기(위치 묻기)를 붙잡아 두는 장치 (읽는 중에 이미지를 빼는 경우)
  let holdRead: Promise<void> | null = null;
  // 다음 한 번의 요청을 이 코드로 실패시킴 (다른 이미지 때문에 워커가 다시 시작된 경우 등)
  const failOnce: { type?: string; code?: string } = {};
  // 디스크 전체를 읽어 계산한 해시
  const hash = { md5: 'aa' };
  const lost = () => Promise.reject(new Error('DISK_SESSION_LOST'));
  const execute = vi.fn(async (type: string, req: Req) => {
    calls.push({ type, req });
    if (failOnce.type === type) {
      failOnce.type = undefined;
      throw new Error(failOnce.code);
    }
    switch (type) {
      case 'DISK_OPEN': {
        if (holdOpen) await holdOpen;
        // 나뉜 E01: E02까지 받아야 열림
        const names = ((req.files as File[]) ?? [req.file as File]).map(
          (f) => f.name
        );
        if (names[0].endsWith('.E01') && !names.includes('img.E02'))
          throw new Error('DISK_EWF_SEGMENTS');
        if (names[0] === 'evidence.bin' && !names.includes('evidence.E02'))
          throw new Error('DISK_EWF_SEGMENTS');
        const session = next++;
        alive.add(session);
        return {
          data: {
            session,
            table: 'mbr',
            format: names[0].endsWith('.E01') ? 'ewf' : 'raw',
            size: 1024,
            info: { MD5: 'AA', SHA1: 'bb' },
            partitions: [
              { index: 1, start: 0, size: 1024, type: '0x0C', fs: 'fat32' },
            ],
          },
        };
      }
      case 'DISK_LIST':
        if (!alive.has(req.session!)) return lost();
        return {
          data: {
            partial: false,
            entries:
              req.diskPath === '/'
                ? [
                    { name: 'A', path: '/A', dir: true, size: 0 },
                    { name: 'B', path: '/B', dir: true, size: 0 },
                    { name: 'f.txt', path: '/f.txt', dir: false, size: 3 },
                  ]
                : [],
          },
        };
      case 'DISK_EXTENTS':
        if (holdRead) await holdRead;
        if (!alive.has(req.session!)) return lost();
        return {
          data: { size: 3, extents: [{ offset: 0, length: 3 }], missing: 0 },
        };
      case 'DISK_HASH': {
        if (holdRead) await holdRead;
        if (!alive.has(req.session!)) return lost();
        // 두 번에 나눠 끝남
        return {
          data:
            req.offset === 0
              ? { next: 512 }
              : { next: 1024, hashes: { md5: hash.md5, sha1: 'bb' } },
        };
      }
      case 'DISK_SCAN': {
        if (holdRead) await holdRead;
        if (!alive.has(req.session!)) return lost();
        // 두 토막에 나눠 끝남
        if (req.step === 'stop') return { data: { done: false } };
        const done = req.step === 'next';
        if (done) scanned.add(req.session!);
        if (done && req.check) checked.add(req.session!);
        return {
          data: { done, entries: done ? 9 : 4, folders: 1, failed: 0 },
        };
      }
      case 'DISK_QUERY':
        if (!alive.has(req.session!)) return lost();
        if (
          !scanned.has(req.session!) ||
          ((req.query as { kind: string }).kind === 'mismatch' &&
            !checked.has(req.session!))
        )
          throw new Error('DISK_NOT_SCANNED');
        return {
          data: { total: 9, local: false, unread: 0, omitted: 0, rows: [] },
        };
      case 'DISK_CLOSE':
        alive.delete(req.session!);
        return { data: undefined };
    }
    throw new Error(`unexpected ${type}`);
  });
  return {
    calls,
    hash,
    execute,
    restart: () => alive.clear(),
    hold: () => {
      let release!: () => void;
      holdOpen = new Promise((r) => (release = r));
      return () => {
        holdOpen = null;
        release();
      };
    },
    holdRead: () => {
      let release!: () => void;
      holdRead = new Promise((r) => (release = r));
      return () => {
        holdRead = null;
        release();
      };
    },
    failOnce: (type: string, code: string) => {
      failOnce.type = type;
      failOnce.code = code;
    },
    count: (type: string) => calls.filter((c) => c.type === type).length,
    reset: () => {
      calls.length = 0;
      alive.clear();
      execute.mockClear();
    },
  };
});

// 내보낼 때 쓰는 해시 워커 (hold면 끝나지 않음)
const hasher = vi.hoisted(() => ({
  hold: false,
  events: { on: () => undefined },
  terminate: vi.fn(),
  execute: vi.fn(async () => {
    if (hasher.hold) await new Promise(() => undefined);
    return { data: { hashes: { md5: 'm', sha256: 's', crc32: '0' } } };
  }),
}));
const saved = vi.hoisted(() => vi.fn());
vi.mock('@/utils/saveFile', () => ({ saveFile: saved }));

const processFile = vi.hoisted(() => vi.fn(async () => 'tab-1'));
// 테스트마다 바꾸는 탭·설정
const env = vi.hoisted(() => ({
  tabData: {} as Record<string, { file?: File; diskSource?: unknown }>,
  autoAdd: false,
  setActiveKey: (() => {}) as (key: string) => void,
  closeTabs: vi.fn(),
}));

vi.mock('@/contexts/WorkerContext/WorkerContext', () => ({
  useWorker: () => ({
    getDiskManager: () => ({ execute: fake.execute }),
    createHashManager: () => hasher,
  }),
}));
vi.mock('@/contexts/TabDataContext/TabDataContext', () => ({
  useTab: () => ({
    tabData: env.tabData,
    setActiveKey: env.setActiveKey,
    closeTabs: env.closeTabs,
    forgetClosed: vi.fn(),
  }),
}));
vi.mock('@/hooks/useFileProcessor', () => ({
  useFileProcessor: () => ({ processFile }),
}));
vi.mock('@/contexts/ConfigContext/ConfigContext', () => ({
  // 자동 추가는 기본으로 끔 (테스트가 직접 추가)
  useConfig: () => ({ config: { analysis: { diskExplorer: env.autoAdd } } }),
}));
vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

import { DiskProvider, useDisk } from '@/contexts/DiskContext/DiskContext';
import eventBus from '@/types/eventBus';

const wrapper = ({ children }: { children: ReactNode }) => (
  <DiskProvider>{children}</DiskProvider>
);
const image = new File([new Uint8Array(1024)], 'disk.img');
const place = (path: string) => ({ imageKey: '', partition: 1, path });

/** 이미지를 추가하고 루트가 읽힐 때까지 (처음 열면 루트를 펼침) */
async function addAndOpen() {
  const hook = renderHook(() => useDisk(), { wrapper });
  let key = '';
  act(() => {
    key = hook.result.current.addImage(image);
  });
  await waitFor(() =>
    expect(hook.result.current.folders[`${key}|1|/`]).toHaveLength(3)
  );
  return {
    hook,
    key,
    at: (path: string) => ({ ...place(path), imageKey: key }),
  };
}

beforeEach(() => {
  fake.reset();
  processFile.mockClear();
  env.tabData = {};
  env.autoAdd = false;
  env.setActiveKey = vi.fn();
  env.closeTabs.mockClear();
});

describe('DiskContext', () => {
  it('같은 이미지를 빠르게 두 번 추가해도 한 번만 엶', async () => {
    const hook = renderHook(() => useDisk(), { wrapper });
    let a = '';
    let b = '';
    act(() => {
      a = hook.result.current.addImage(image);
      b = hook.result.current.addImage(image);
    });
    expect(a).toBe(b);
    await waitFor(() =>
      expect(hook.result.current.images[0]?.info).toBeTruthy()
    );
    expect(hook.result.current.images).toHaveLength(1);
    expect(fake.count('DISK_OPEN')).toBe(1);
  });

  it('워커가 다시 시작된 뒤 폴더 여러 개를 동시에 펼쳐도 이미지는 한 번만 다시 엶', async () => {
    const { hook, at } = await addAndOpen();
    fake.restart();
    act(() => {
      hook.result.current.toggle(at('/A'));
      hook.result.current.toggle(at('/B'));
    });
    await waitFor(() => {
      expect(hook.result.current.folders[`${at('/A').imageKey}|1|/A`]).toEqual(
        []
      );
      expect(hook.result.current.folders[`${at('/B').imageKey}|1|/B`]).toEqual(
        []
      );
    });
    expect(fake.count('DISK_OPEN')).toBe(2); // 처음 + 다시 열기 한 번
    // 다시 연 뒤에는 펼친 폴더를 접지 않음
    expect(hook.result.current.expanded.has(`${at('/A').imageKey}|1|/A`)).toBe(
      true
    );
  });

  it('워커가 다시 시작된 뒤 파일을 열면 다시 열고 이어서 읽음, 빠르게 두 번 열어도 탭은 하나', async () => {
    const { hook, at } = await addAndOpen();
    fake.restart();
    const entry = { name: 'f.txt', path: '/f.txt', dir: false, size: 3 };
    let tabs: (string | null)[] = [];
    await act(async () => {
      tabs = await Promise.all([
        hook.result.current.openFile(at('/'), entry),
        hook.result.current.openFile(at('/'), entry),
      ]);
    });
    expect(tabs).toEqual(['tab-1', 'tab-1']);
    expect(processFile).toHaveBeenCalledTimes(1);
    expect(fake.count('DISK_OPEN')).toBe(2);
  });

  it('여는 중에 탐색기에서 닫으면 열린 세션도 닫음', async () => {
    const hook = renderHook(() => useDisk(), { wrapper });
    const release = fake.hold();
    let key = '';
    act(() => {
      key = hook.result.current.addImage(image);
    });
    act(() => hook.result.current.removeImage(key));
    await act(async () => release());
    await waitFor(() => expect(fake.count('DISK_CLOSE')).toBe(1));
    expect(hook.result.current.images).toHaveLength(0);
  });

  it('나머지 E01 파일은 같은 이미지의 조각만 받음 (E01.txt 같은 파일이 섞여도 열림)', async () => {
    const toast = vi.spyOn(eventBus, 'emit');
    const hook = renderHook(() => useDisk(), { wrapper });
    const e01 = new File([new Uint8Array(8)], 'img.E01');
    let key = '';
    act(() => {
      key = hook.result.current.addImage(e01);
    });
    await waitFor(() =>
      expect(hook.result.current.images[0]?.missing).toBe(true)
    );

    // 관계없는 파일만 고르면 열지 않고 다시 알림
    const opens = fake.count('DISK_OPEN');
    act(() => hook.result.current.addSegments(key, [new File([], 'a.txt')]));
    expect(fake.count('DISK_OPEN')).toBe(opens);
    expect(toast).toHaveBeenCalledWith('toast', { code: 'DISK_EWF_SEGMENTS' });

    // 폴더째 고르면(정보 파일 포함) 조각만 골라 엶, 이미지 이름은 E01 그대로
    act(() =>
      hook.result.current.addSegments(key, [
        new File([], 'a.txt'),
        new File([], 'img.E01.txt'),
        new File([], 'img.E02'),
      ])
    );
    await waitFor(() =>
      expect(hook.result.current.images[0]?.info).toBeTruthy()
    );
    const last = fake.calls.filter((c) => c.type === 'DISK_OPEN').at(-1)!;
    expect((last.req.files as File[]).map((f) => f.name)).toEqual([
      'img.E01',
      'img.E02',
    ]);
    expect(hook.result.current.images[0].file.name).toBe('img.E01');
  });

  it('E01 다음에 E02를 추가하면 새 이미지가 아니라 같은 이미지에 붙음', async () => {
    const hook = renderHook(() => useDisk(), { wrapper });
    let first = '';
    let second = '';
    act(() => {
      first = hook.result.current.addImage(new File([], 'img.E01'));
    });
    await waitFor(() =>
      expect(hook.result.current.images[0]?.missing).toBe(true)
    );
    act(() => {
      second = hook.result.current.addImage(new File([], 'img.E02'));
    });
    expect(second).toBe(first);
    await waitFor(() =>
      expect(hook.result.current.images[0]?.info).toBeTruthy()
    );
    expect(hook.result.current.images).toHaveLength(1);
  });

  it('다른 사건의 이름이 같은 E01은 조각으로 붙이지 않고 따로 추가함', async () => {
    const hook = renderHook(() => useDisk(), { wrapper });
    let first = '';
    let second = '';
    act(() => {
      first = hook.result.current.addImage(new File([], 'img.E01'));
    });
    act(() => {
      second = hook.result.current.addImage(new File([], 'img.E01'));
    });
    expect(second).not.toBe(first);
    expect(hook.result.current.images).toHaveLength(2);
    // 첫 이미지의 조각 목록에 섞이지 않음
    expect(hook.result.current.images[0].segments).toHaveLength(0);
  });

  it('E01을 여는 중에 E02가 들어와도 버리지 않고 함께 엶', async () => {
    const hook = renderHook(() => useDisk(), { wrapper });
    const release = fake.hold();
    let key = '';
    act(() => {
      key = hook.result.current.addImage(new File([], 'img.E01'));
    });
    // 아직 여는 중 (모자란지 모름)
    act(() => {
      hook.result.current.addImage(new File([], 'img.E02'));
    });
    await act(async () => release());
    await waitFor(() =>
      expect(hook.result.current.images[0]?.info).toBeTruthy()
    );
    expect(hook.result.current.images[0].key).toBe(key);
    expect(hook.result.current.images[0].missing).toBe(false);
    expect(hook.result.current.images[0].segments.map((f) => f.name)).toEqual([
      'img.E02',
    ]);
  });

  it('E01과 E02를 같은 순간에 잇달아 더해도 둘 다 들어감 (E03까지)', async () => {
    const hook = renderHook(() => useDisk(), { wrapper });
    let key = '';
    act(() => {
      key = hook.result.current.addImage(new File([], 'img.E01'));
    });
    await waitFor(() =>
      expect(hook.result.current.images[0]?.missing).toBe(true)
    );
    act(() => {
      hook.result.current.addImage(new File([], 'img.E03'));
      hook.result.current.addImage(new File([], 'img.E02'));
    });
    await waitFor(() =>
      expect(hook.result.current.images[0]?.info).toBeTruthy()
    );
    expect(hook.result.current.images[0].key).toBe(key);
    expect(hook.result.current.images[0].segments.map((f) => f.name)).toEqual([
      'img.E02',
      'img.E03',
    ]);
  });

  it('첫 파일 이름을 바꾼 E01도 나머지 조각을 더해 엶', async () => {
    const hook = renderHook(() => useDisk(), { wrapper });
    let key = '';
    act(() => {
      key = hook.result.current.addImage(new File([], 'evidence.bin'));
    });
    await waitFor(() =>
      expect(hook.result.current.images[0]?.missing).toBe(true)
    );
    act(() =>
      hook.result.current.addSegments(key, [
        new File([], 'notes.txt'),
        new File([], 'evidence.E02'),
      ])
    );
    await waitFor(() =>
      expect(hook.result.current.images[0]?.info).toBeTruthy()
    );
    const last = fake.calls.filter((c) => c.type === 'DISK_OPEN').at(-1)!;
    expect((last.req.files as File[]).map((f) => f.name)).toEqual([
      'evidence.bin',
      'evidence.E02',
    ]);
  });

  it('탐색기에서 뺐다가 같은 파일을 다시 넣으면 같은 이미지로 이어짐 (이미 연 파일은 새 탭 대신 그 탭)', async () => {
    const { hook, key } = await addAndOpen();
    // /f.txt를 연 탭이 있음
    env.tabData = {
      'tab-1': {
        diskSource: {
          imageKey: key,
          partition: 1,
          entry: { name: 'f.txt', path: '/f.txt', dir: false, size: 3 },
        },
      },
    };
    hook.rerender();
    act(() => hook.result.current.removeImage(key));
    let again = '';
    act(() => {
      again = hook.result.current.addImage(image);
    });
    expect(again).toBe(key);
    await waitFor(() =>
      expect(hook.result.current.images[0]?.info).toBeTruthy()
    );
    const entry = { name: 'f.txt', path: '/f.txt', dir: false, size: 3 };
    await act(async () => {
      await hook.result.current.openFile(
        { imageKey: key, partition: 1, path: '/' },
        entry
      );
    });
    expect(processFile).not.toHaveBeenCalled();
    expect(env.setActiveKey).toHaveBeenCalledWith('tab-1');
  });

  it('다른 이미지 작업이 시간 제한을 넘겨 워커가 다시 시작되어도, 여는 중이던 이미지는 다시 열어 남김', async () => {
    fake.failOnce('DISK_OPEN', 'WORKER_RESTARTED');
    const hook = renderHook(() => useDisk(), { wrapper });
    act(() => {
      hook.result.current.addImage(image);
    });
    await waitFor(() =>
      expect(hook.result.current.images[0]?.info).toBeTruthy()
    );
    expect(hook.result.current.images).toHaveLength(1);
  });

  it('펼친 폴더를 읽다 워커가 다시 시작되면 다시 열고 이어서 읽음 (폴더를 접지 않음)', async () => {
    const { hook, at } = await addAndOpen();
    fake.restart();
    fake.failOnce('DISK_LIST', 'WORKER_RESTARTED');
    act(() => hook.result.current.toggle(at('/A')));
    await waitFor(() =>
      expect(hook.result.current.folders[`${at('/A').imageKey}|1|/A`]).toEqual(
        []
      )
    );
    expect(hook.result.current.expanded.has(`${at('/A').imageKey}|1|/A`)).toBe(
      true
    );
  });

  it('이름이 같은 두 사건이 모두 조각을 기다리면 E02는 나중에 넣은 사건에 붙음', async () => {
    const hook = renderHook(() => useDisk(), { wrapper });
    let a = '';
    let b = '';
    act(() => {
      a = hook.result.current.addImage(new File([], 'img.E01'));
      b = hook.result.current.addImage(new File([], 'img.E01'));
    });
    await waitFor(() =>
      expect(hook.result.current.images.every((i) => i.missing)).toBe(true)
    );
    let to = '';
    act(() => {
      to = hook.result.current.addImage(new File([], 'img.E02'));
    });
    expect(to).toBe(b);
    expect(to).not.toBe(a);
  });

  it('자동 추가를 꺼 둔 동안 뺀 이미지는 자동 추가를 켜도 되살아나지 않음', async () => {
    const e01 = new File(
      [new Uint8Array([0x45, 0x56, 0x46, 0x09, 0x0d, 0x0a, 0xff, 0x00])],
      'case.E01'
    );
    env.tabData = { 'tab-1': { file: e01 } };
    const hook = renderHook(() => useDisk(), { wrapper });
    let key = '';
    act(() => {
      key = hook.result.current.addImage(e01);
    });
    act(() => hook.result.current.removeImage(key));
    env.autoAdd = true;
    hook.rerender();
    await new Promise((r) => setTimeout(r, 50));
    expect(hook.result.current.images).toHaveLength(0);
  });

  it('자동 추가를 꺼 둔 동안 열어 둔 디스크 이미지 탭은 켜는 순간 한꺼번에 들어오지 않음', async () => {
    const e01 = new File(
      [new Uint8Array([0x45, 0x56, 0x46, 0x09, 0x0d, 0x0a, 0xff, 0x00])],
      'case.E01'
    );
    env.tabData = { 'tab-1': { file: e01 } };
    const hook = renderHook(() => useDisk(), { wrapper });
    env.autoAdd = true;
    hook.rerender();
    await new Promise((r) => setTimeout(r, 50));
    expect(hook.result.current.images).toHaveLength(0);
    // 켠 뒤 새로 연 디스크 이미지는 자동으로 들어감
    const next = new File([e01], 'other.E01');
    env.tabData = { ...env.tabData, 'tab-2': { file: next } };
    hook.rerender();
    await waitFor(() => expect(hook.result.current.images).toHaveLength(1));
  });

  it('읽지 못하는 폴더를 연 뒤에도 그 이미지의 목록을 다시 열 수 있음 (같은 폴더를 또 읽지 않음)', async () => {
    const { hook, key, at } = await addAndOpen();
    fake.failOnce('DISK_LIST', 'DISK_LIST_FAILED');
    act(() => hook.result.current.select(at('/A')));
    await waitFor(() => expect(hook.result.current.selected).toBeNull());
    act(() => hook.result.current.openFiles(key));
    expect(hook.result.current.selected).toEqual({
      imageKey: key,
      partition: 1,
      path: '/',
    });
  });

  it('이미지를 빼면 그 안에서 연 파일의 탭과 안에서 펼친 이미지도 함께, 직접 연 파일은 그대로', async () => {
    const { hook, key } = await addAndOpen();
    const inner = new File([new Uint8Array(1024)], 'inner.img');
    const from = (path: string) => ({
      imageKey: key,
      partition: 1,
      entry: { path },
    });
    env.tabData = {
      image: { file: image },
      inside: { file: new File([], 'a.txt'), diskSource: from('/a.txt') },
      inner: { file: inner, diskSource: from('/inner.img') },
      photo: { file: new File([], 'a.jpg') },
    };
    hook.rerender();
    let innerKey = '';
    act(() => {
      innerKey = hook.result.current.addImage(inner);
    });
    expect(hook.result.current.outerOf(innerKey)?.imageKey).toBe(key);
    // 같은 자리의 파일을 다시 꺼낸 것이면 하나로
    const again = new File([new Uint8Array(1024)], 'inner.img');
    env.tabData = {
      ...env.tabData,
      again: { file: again, diskSource: from('/inner.img') },
    };
    hook.rerender();
    act(() => {
      expect(hook.result.current.addImage(again)).toBe(innerKey);
    });
    expect(hook.result.current.images).toHaveLength(2);
    act(() => hook.result.current.removeImage(key));
    expect(env.closeTabs).toHaveBeenCalledExactlyOnceWith([
      'image',
      'inside',
      'inner',
      'again',
    ]);
    expect(hook.result.current.images).toEqual([]);
  });

  it('직접 연 일반 파일만 따로 모음 (이미지로 넣은 것과 이미지에서 꺼낸 파일은 빼고)', async () => {
    env.autoAdd = true;
    const photo = new File(['photo'], 'a.jpg');
    const e01 = new File(
      [new Uint8Array([0x45, 0x56, 0x46, 0x09, 0x0d, 0x0a, 0xff, 0x00])],
      'case.E01'
    );
    const inside = new File(['x'], 'inside.txt');
    env.tabData = {
      'tab-1': { file: e01 },
      'tab-2': { file: inside, diskSource: { imageKey: 'k' } },
      'tab-3': { file: photo },
    } as unknown as typeof env.tabData;
    const hook = renderHook(() => useDisk(), { wrapper });
    await waitFor(() => expect(hook.result.current.files).toEqual([photo]));
  });

  it('탭을 닫아도 탐색기에 남고, 다시 열거나 같은 파일을 골라도 줄이 늘지 않음', async () => {
    const make = () => new File(['photo'], 'a.jpg', { lastModified: 5 });
    const photo = make();
    env.tabData = { 'tab-1': { file: photo } };
    const hook = renderHook(() => useDisk(), { wrapper });
    await waitFor(() => expect(hook.result.current.files).toEqual([photo]));

    // 열려 있으면 그 탭으로
    await act(async () => void (await hook.result.current.showFile(photo)));
    expect(env.setActiveKey).toHaveBeenCalledWith('tab-1');
    expect(processFile).not.toHaveBeenCalled();

    // 닫았으면 다시 엶 (빠르게 두 번 눌러도 한 번)
    env.tabData = {};
    hook.rerender();
    expect(hook.result.current.files).toEqual([photo]);
    await act(async () => {
      const { showFile } = hook.result.current;
      await Promise.all([showFile(photo), showFile(photo)]);
    });
    expect(processFile).toHaveBeenCalledExactlyOnceWith(photo, undefined);

    // 같은 파일을 다시 골라 열면 그 자리에
    const again = make();
    env.tabData = { 'tab-2': { file: again } };
    hook.rerender();
    await waitFor(() => expect(hook.result.current.files[0]).toBe(again));
    expect(hook.result.current.files).toHaveLength(1);

    act(() => hook.result.current.removeFile(again));
    expect(hook.result.current.files).toHaveLength(0);
    expect(env.closeTabs).toHaveBeenCalledWith(['tab-2']);
  });

  it('탭을 닫아 둔 디스크 이미지를 다시 골라 열어도 이미지는 하나', async () => {
    env.autoAdd = true;
    const make = () =>
      new File(
        [new Uint8Array([0x45, 0x56, 0x46, 0x09, 0x0d, 0x0a, 0xff, 0x00])],
        'case.E01',
        { lastModified: 5 }
      );
    env.tabData = { 'tab-1': { file: make() } };
    const hook = renderHook(() => useDisk(), { wrapper });
    await waitFor(() => expect(hook.result.current.images).toHaveLength(1));
    env.tabData = {};
    hook.rerender();
    const again = make();
    env.tabData = { 'tab-2': { file: again } };
    hook.rerender();
    await waitFor(() => expect(hook.result.current.images[0].file).toBe(again));
    expect(hook.result.current.images).toHaveLength(1);
    expect(hook.result.current.files).toHaveLength(0);
  });

  it('파일을 읽는 동안 이미지를 빼면 탭을 열지 않음', async () => {
    const { hook, key, at } = await addAndOpen();
    const release = fake.holdRead();
    const entry = { name: 'f.txt', path: '/f.txt', dir: false, size: 3 };
    let opened: Promise<string | null> = Promise.resolve(null);
    act(() => {
      opened = hook.result.current.openFile(at('/'), entry);
    });
    act(() => hook.result.current.removeImage(key));
    await act(async () => release());
    expect(await opened).toBeNull();
    expect(processFile).not.toHaveBeenCalled();
  });

  it('파일 경로를 보여 달라고 하면 그 파일이 든 폴더까지만 펼침 (파일을 폴더로 읽지 않음)', async () => {
    const { hook, at } = await addAndOpen();
    act(() => hook.result.current.reveal(at('/A/x.jpg'), false));
    await waitFor(() =>
      expect(hook.result.current.folders[`${at('/A').imageKey}|1|/A`]).toEqual(
        []
      )
    );
    expect(
      fake.calls.some(
        (c) => c.type === 'DISK_LIST' && c.req.diskPath === '/A/x.jpg'
      )
    ).toBe(false);
  });

  describe('E01 무결성 검증', () => {
    async function openEwf() {
      const hook = renderHook(() => useDisk(), { wrapper });
      let key = '';
      act(() => {
        key = hook.result.current.addImage(new File(['1'], 'img.E01'));
        hook.result.current.addSegments(key, [new File(['2'], 'img.E02')]);
      });
      await waitFor(() =>
        expect(hook.result.current.images[0]?.info).toBeTruthy()
      );
      const state = () => hook.result.current.verifications[key];
      return { hook, key, state };
    }

    it('기록된 해시와 같으면 일치, 다르면 불일치', async () => {
      const { hook, key, state } = await openEwf();
      await act(() => hook.result.current.verify(key));
      expect(state()).toMatchObject({
        status: 'match',
        compared: ['MD5', 'SHA1'],
      });

      fake.hash.md5 = 'ff';
      await act(() => hook.result.current.verify(key));
      fake.hash.md5 = 'aa';
      expect(state()).toMatchObject({ status: 'mismatch', md5: 'ff' });
    });

    it('읽지 못하면 불일치가 아니라 실패', async () => {
      const { hook, key, state } = await openEwf();
      fake.failOnce('DISK_HASH', 'DISK_READ_FAILED');
      await act(() => hook.result.current.verify(key));
      expect(state()).toEqual({ status: 'failed' });
    });

    it('워커가 다시 시작되면 이미지를 다시 열어 처음부터 계산', async () => {
      const { hook, key, state } = await openEwf();
      fake.restart();
      await act(() => hook.result.current.verify(key));
      expect(state()?.status).toBe('match');
      expect(
        fake.calls
          .filter((c) => c.type === 'DISK_HASH')
          .map((c) => c.req.offset)
      ).toEqual([0, 0, 512]);
    });

    it('취소하면 더 계산하지 않고 결과도 남기지 않음', async () => {
      const { hook, key, state } = await openEwf();
      const release = fake.holdRead();
      let done: Promise<void> = Promise.resolve();
      act(() => {
        done = hook.result.current.verify(key);
      });
      expect(state()?.status).toBe('running');
      act(() => hook.result.current.cancelVerify(key));
      await act(async () => {
        release();
        await done;
      });
      expect(state()).toBeUndefined();
      expect(fake.count('DISK_HASH')).toBe(1);
    });
  });

  describe('이미지 전체 찾기', () => {
    const q = {
      view: 'search',
      text: '',
      kind: 'all',
      timeZone: 'utc',
    } as const;

    it('처음 찾을 때 한 번만 훑고 (동시에 찾아도), 워커가 다시 시작되면 다시 훑음', async () => {
      const { hook, key } = await addAndOpen();
      const find = () => hook.result.current.query(key, q, 0, 10);
      await act(async () => {
        const found = await Promise.all([find(), find()]);
        expect(found.map((r) => r?.total)).toEqual([9, 9]);
      });
      expect(fake.count('DISK_SCAN')).toBe(2); // 두 토막
      expect(hook.result.current.scans[key]).toMatchObject({
        status: 'done',
        entries: 9,
      });
      fake.restart();
      await act(async () => {
        expect((await find())?.total).toBe(9);
      });
      expect(fake.count('DISK_SCAN')).toBe(4);
    });

    it('확장자 검사는 내용을 확인하며 다시 훑고, 만드는 중이던 색인이 있으면 끝난 뒤에', async () => {
      const { hook, key } = await addAndOpen();
      await act(async () => {
        const found = await Promise.all([
          hook.result.current.query(key, q, 0, 10),
          hook.result.current.query(key, { ...q, kind: 'mismatch' }, 0, 10),
        ]);
        expect(found.map((r) => r?.total)).toEqual([9, 9]);
      });
      const checks = fake.calls
        .filter((c) => c.type === 'DISK_SCAN')
        .map((c) => c.req.check);
      expect(checks).toEqual([false, false, true, true]);
      // 확인한 색인은 다른 찾기에도 그대로
      await act(async () => {
        await hook.result.current.query(key, q, 0, 10);
      });
      expect(fake.count('DISK_SCAN')).toBe(4);
    });

    it('취소하면 다음 토막을 부르지 않고 null, 이미지를 빼도 같음', async () => {
      const { hook, key } = await addAndOpen();
      for (const stop of ['cancelScan', 'removeImage'] as const) {
        const release = fake.holdRead();
        const before = fake.count('DISK_SCAN');
        let found: Promise<unknown>;
        act(() => {
          hook.result.current.openSearch(key);
          found = hook.result.current.query(key, q, 0, 10);
        });
        await waitFor(() => expect(fake.count('DISK_SCAN')).toBe(before + 1));
        act(() => hook.result.current[stop](key));
        await act(async () => {
          release();
          expect(await found).toBeNull();
        });
        // 다음 토막은 부르지 않고, 만들다 만 색인을 버림 (이미지를 뺐으면 세션째 이미 닫힘)
        const steps = fake.calls
          .filter((c) => c.type === 'DISK_SCAN')
          .slice(before)
          .map((c) => c.req.step);
        expect(steps).toEqual(
          stop === 'cancelScan' ? ['start', 'stop'] : ['start']
        );
        expect(hook.result.current.scans[key]?.status).toBe(
          stop === 'cancelScan' ? 'cancelled' : undefined
        );
      }
      expect(hook.result.current.searching).toBeNull();
    });

    it('다시 열면 새로 연 것으로 (가려진 창이 다시 보이게), 취소한 것도 다시 읽음', async () => {
      const { hook, key } = await addAndOpen();
      act(() => hook.result.current.openSearch(key));
      const before = hook.result.current.searching;
      const release = fake.holdRead();
      let found: Promise<unknown>;
      act(() => {
        found = hook.result.current.query(key, q, 0, 10);
      });
      await waitFor(() => expect(fake.count('DISK_SCAN')).toBe(1));
      act(() => hook.result.current.cancelScan(key));
      expect(hook.result.current.scans[key].status).toBe('cancelled');
      act(() => hook.result.current.openSearch(key));
      expect(hook.result.current.searching).toEqual(before);
      expect(hook.result.current.searching).not.toBe(before);
      expect(hook.result.current.scans[key]).toBeUndefined();
      await act(async () => {
        release();
        await found;
      });
    });

    it('읽지 못하면 실패로 남기고 null, 다시 찾으면 처음부터', async () => {
      const { hook, key } = await addAndOpen();
      fake.failOnce('DISK_SCAN', 'DISK_SCAN_FAILED');
      await act(async () => {
        expect(await hook.result.current.query(key, q, 0, 10)).toBeNull();
      });
      expect(hook.result.current.scans[key].status).toBe('failed');
      await act(async () => {
        expect((await hook.result.current.query(key, q, 0, 10))?.total).toBe(9);
      });
    });
  });

  describe('여러 파일 내보내기', () => {
    const files = Array.from({ length: 4 }, (_, i) => ({
      partition: 1,
      entry: { name: `${i}`, path: `/${i}`, dir: false, size: 3 },
    }));
    const request = (imageKey: string, onFile?: (i: number) => void) => ({
      imageKey,
      prepare: async () => ({
        total: files.length,
        bytes: 12,
        incomplete: false,
        rows: (async function* () {
          for (const [i, row] of files.entries()) {
            onFile?.(i);
            yield row;
          }
        })(),
      }),
      describe: () => '',
      documents: () => [],
    });
    beforeEach(() => {
      hasher.hold = false;
      hasher.terminate.mockClear();
      saved.mockClear();
    });

    it('도중에 워커가 다시 시작되고 다른 작업이 먼저 다시 열어도 모두 담음', async () => {
      const { hook, key, at } = await addAndOpen();
      await act(() =>
        hook.result.current.startExport(
          request(key, (i) => {
            if (i !== 1) return;
            fake.restart();
            hook.result.current.listFolder(at('/A'));
          })
        )
      );
      expect(hook.result.current.exporting).toMatchObject({
        status: 'done',
        saved: 4,
        failed: 0,
      });
      expect(saved).toHaveBeenCalledTimes(1);
      expect(hasher.terminate).toHaveBeenCalledTimes(1);
    });

    it('취소하면 기다리던 해시도 바로 그만두고 저장하지 않음, 다시 시작할 수 있음', async () => {
      const { hook, key } = await addAndOpen();
      hasher.hold = true;
      let run: Promise<void>;
      act(() => {
        run = hook.result.current.startExport(request(key));
      });
      await waitFor(() => expect(hasher.execute).toHaveBeenCalled());
      // 진행 중에 또 누르면 아무 일도 없음
      await act(() => hook.result.current.startExport(request(key)));
      act(() => hook.result.current.cancelExport());
      await act(() => run);
      expect(hook.result.current.exporting?.status).toBe('cancelled');
      expect(hasher.terminate).toHaveBeenCalledTimes(1);
      expect(saved).not.toHaveBeenCalled();
      hasher.hold = false;
      await act(() => hook.result.current.startExport(request(key)));
      expect(hook.result.current.exporting?.status).toBe('done');
    });

    it('모으지 못하면 그렇다고 알림', async () => {
      const { hook, key } = await addAndOpen();
      await act(() =>
        hook.result.current.startExport({
          ...request(key),
          prepare: async () => null,
        })
      );
      expect(hook.result.current.exporting?.status).toBe('uncollected');
      act(() => hook.result.current.dismissExport());
      expect(hook.result.current.exporting).toBeNull();
    });
  });
});
