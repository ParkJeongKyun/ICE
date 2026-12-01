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
  const calls: { type: string; req: Record<string, unknown> }[] = [];
  // 열기를 잠시 붙잡아 두는 장치 (여는 중에 닫는 경우를 시험)
  let holdOpen: Promise<void> | null = null;
  // 파일 읽기(위치 묻기)를 붙잡아 두는 장치 (읽는 중에 이미지를 빼는 경우)
  let holdRead: Promise<void> | null = null;
  // 다음 한 번의 요청을 이 코드로 실패시킴 (다른 이미지 때문에 워커가 다시 시작된 경우 등)
  const failOnce: { type?: string; code?: string } = {};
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
            format: 'raw',
            size: 1024,
            partitions: [
              { index: 1, start: 0, size: 1024, type: '0x0C', fs: 'fat32' },
            ],
          },
        };
      }
      case 'DISK_LIST':
        if (!alive.has(req.session!)) return lost();
        return {
          data:
            req.diskPath === '/'
              ? [
                  { name: 'A', path: '/A', dir: true, size: 0 },
                  { name: 'B', path: '/B', dir: true, size: 0 },
                  { name: 'f.txt', path: '/f.txt', dir: false, size: 3 },
                ]
              : [],
        };
      case 'DISK_EXTENTS':
        if (holdRead) await holdRead;
        if (!alive.has(req.session!)) return lost();
        return { data: { size: 3, extents: [{ offset: 0, length: 3 }] } };
      case 'DISK_CLOSE':
        alive.delete(req.session!);
        return { data: undefined };
    }
    throw new Error(`unexpected ${type}`);
  });
  return {
    calls,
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

const processFile = vi.hoisted(() => vi.fn(async () => 'tab-1'));
// 테스트마다 바꾸는 탭·설정
const env = vi.hoisted(() => ({
  tabData: {} as Record<string, { file?: File; diskSource?: unknown }>,
  autoAdd: false,
  setActiveKey: (() => {}) as (key: string) => void,
}));

vi.mock('@/contexts/WorkerContext/WorkerContext', () => ({
  useWorker: () => ({ getDiskManager: () => ({ execute: fake.execute }) }),
}));
vi.mock('@/contexts/TabDataContext/TabDataContext', () => ({
  useTab: () => ({ tabData: env.tabData, setActiveKey: env.setActiveKey }),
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
});
