// @vitest-environment jsdom
/** 에이전트 도구: 어느 파일인지, 다 본 것인지, 왜 없는지를 틀리게 말하지 않음 */
import { render } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  tab: {} as Record<string, unknown>,
  workers: {} as Record<string, unknown>,
}));
vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
vi.mock('@/hooks/useShowRange', () => ({ useShowRange: () => vi.fn() }));
vi.mock('@/contexts/TabDataContext/TabDataContext', () => ({
  useTab: () => state.tab,
}));
vi.mock('@/contexts/WorkerContext/WorkerContext', () => ({
  useWorker: () => state.workers,
}));
vi.mock('@/contexts/ProcessContext/ProcessContext', () => ({
  useProcess: () => ({}),
}));
vi.mock('@/contexts/DiskContext/DiskContext', () => ({
  useDisk: () => ({ images: [], files: [], imageFor: () => undefined }),
  usePartitionName: () => () => 'C',
}));
vi.mock('@/contexts/YaraContext/YaraContext', () => ({ useYara: () => ({}) }));
vi.mock('@/contexts/BookmarkContext/BookmarkContext', () => ({
  useBookmarks: () => ({ bookmarks: [] }),
}));

import WebMcpTools from '@/components/WebMcpTools/WebMcpTools';
import { createPending } from '@/components/WebMcpTools/toolTypes';

type Tool = { name: string; execute: (args: object) => Promise<string> };
const tools: Record<string, Tool> = {};
const open = (body: string, analysis = 'done') => {
  const bytes = new TextEncoder().encode(body);
  const file = {
    name: 'NTUSER.DAT',
    size: bytes.length,
    slice: (from: number, to: number) => new Blob([bytes.slice(from, to)]),
  };
  return {
    file,
    fileInfo: {
      name: 'NTUSER.DAT',
      size: bytes.length,
      mimeType: 'application/x-msdownload',
      extension: 'exe',
    },
    analysis,
  };
};

beforeEach(() => {
  Object.assign(document, {
    modelContext: { registerTool: (t: Tool) => void (tools[t.name] = t) },
  });
  const many = Array.from({ length: 1000 }, (_, i) => `string${1000 + i}\0`);
  state.tab = {
    tabData: { a: open(many.join('')), b: open('user B', 'tooLarge') },
    activeKey: 'b',
    tabOrder: ['a', 'b'],
  };
  state.workers = {
    hashManager: {
      execute: async (_: string, { file }: { file: File }) => ({
        data: { hash: `size-${file.size}` },
      }),
    },
  };
  render(<WebMcpTools />);
});

it('이름이 같은 파일이 여럿이면 고르지 않고, 해시에는 어느 파일인지 함께', async () => {
  expect(await tools.ice_hash.execute({ tab: 'NTUSER.DAT' })).toMatch(
    /Several open files.*a, b/
  );
  expect(JSON.parse(await tools.ice_hash.execute({ tab: 'b' }))).toMatchObject({
    tab: 'b',
    name: 'NTUSER.DAT',
    size: 6,
    hash: 'size-6',
  });
});

it('문자열을 다 보지 못했으면 이어 갈 곳을 알림', async () => {
  const first = await tools.ice_strings.execute({ tab: 'a' });
  const next = Number(/Continue with offset=(\d+)/.exec(first)?.[1]);
  expect(next).toBeGreaterThan(0);
  const part = await tools.ice_strings.execute({ tab: 'a', length: 100 });
  expect(part).toContain('Scanned only bytes 0-100 of 11000');
  const whole = await tools.ice_strings.execute({ tab: 'a', limit: 2000 });
  expect(whole).not.toContain('Continue');
});

it('PE 정보가 없는 이유를 구별하고, 메타데이터에 분석 상태를 줌', async () => {
  expect(await tools.ice_get_pe.execute({ tab: 'a' })).toMatch(
    /could not parse/
  );
  expect(await tools.ice_get_pe.execute({ tab: 'b' })).toMatch(
    /larger than 256 MB/
  );
  expect(
    JSON.parse(await tools.ice_get_metadata.execute({ tab: 'b' }))
  ).toMatchObject({ analysis: 'tooLarge', exif: null });
});

it('기다리는 사이에 사용자가 멈춘 일은 말없이 다시 시작하지 않고 한 번 알림', () => {
  const pending = createPending();
  pending.check('a', false, false); // 처음 부름
  pending.add('a');
  expect(() => pending.check('a', false, false)).toThrow('stopped this job');
  pending.check('a', false, false); // 알린 뒤에 또 부르면 새로 시작
  pending.add('a');
  expect(() => pending.check('a', false, true)).toThrow('failed');
  pending.add('a');
  pending.check('a', true, false); // 이어지는 중이거나 끝남
});
