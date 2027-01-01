import { describe, expect, it } from 'vitest';
import type { DiskImage } from '@/contexts/DiskContext/DiskContext';
import type { TabData } from '@/types';
import {
  bookmarkKey,
  createBookmark,
  findBookmarkImages,
  findBookmarkTab,
  mergeMemo,
  parseBookmarks,
  sameBytes,
  serializeBookmarks,
} from '@/utils/bookmarks';
import { placeText, type ImagePlace } from '@/utils/places';
import { reportHtml, toCsv } from '@/utils/report';

const tab = (disk?: object) =>
  ({
    file: new File(['0123456789'], 'a.txt'),
    fileInfo: { name: 'a.txt', size: 10, lastModified: 1_700_000_000_000 },
    diskSource: disk,
  }) as unknown as TabData[string];
const source = (entry: object) => ({
  imageKey: 'k',
  imageName: 'disk.E01',
  partition: 2,
  partitionInfo: { index: 2, fs: 'ntfs', start: 0, size: 1, type: '' },
  entry: { name: 'a.txt', path: '/x/a.txt', dir: false, size: 10, ...entry },
});

describe('createBookmark', () => {
  it('저장했다 불러와도 같음 (범위, 디스크 위치, 상태)', () => {
    const b = createBookmark(
      tab(source({ id: '37', modified: 1000, deleted: true })),
      { offset: 4, length: 2, bytes: new Uint8Array([0xab, 0x01]) }
    );
    expect(b).toMatchObject({
      times: { modified: '1970-01-01T00:00:01.000Z' },
      disk: { image: 'disk.E01', path: '/x/a.txt', mft: 37, deleted: true },
      range: { offset: 4, length: 2, bytes: 'AB01' },
    });
    const full = {
      ...b,
      note: '메모',
      hashes: { md5: 'a'.repeat(32), sha256: 'b'.repeat(64) },
    };
    const info = { name: '사건', author: '나', memo: '첫 줄\n둘째 줄' };
    expect(bookmarkKey(full)).toBe(
      bookmarkKey(parseBookmarks(serializeBookmarks([full], info)).bookmarks[0])
    );
    expect(parseBookmarks(serializeBookmarks([full], info))).toEqual({
      // 불러온 해시는 ICE가 계산한 것과 구별
      bookmarks: [
        JSON.parse(
          JSON.stringify({
            ...full,
            hashes: { ...full.hashes, imported: true },
          })
        ),
      ],
      skipped: 0,
      info,
    });
  });

  it('FAT 시각은 시간대 없이 적힌 그대로, 어느 시간대에서 만들어도 같음', () => {
    const before = process.env.TZ;
    try {
      for (const zone of ['Asia/Seoul', 'America/New_York']) {
        process.env.TZ = zone;
        const entry = {
          name: 'a.txt',
          path: '/x/a.txt',
          dir: false,
          size: 10,
          modified: Date.UTC(2024, 4, 1, 12, 30),
          local: true,
        };
        expect(createBookmark(tab(source(entry))).times.modified).toBe(
          '2024-05-01T12:30:00'
        );
      }
    } finally {
      process.env.TZ = before;
    }
  });

  it('FAT 접근 시각은 날짜만 기록되므로 00:00:00을 만들어 내지 않음', () => {
    const midnight = Date.UTC(2024, 4, 1);
    const times = { modified: midnight, accessed: midnight };
    expect(
      createBookmark(tab(source({ ...times, local: true }))).times
    ).toEqual({ modified: '2024-05-01T00:00:00', accessed: '2024-05-01' });
    expect(createBookmark(tab(source(times))).times.accessed).toBe(
      '2024-05-01T00:00:00.000Z'
    );
  });

  it('NTFS 시각 여덟 개와 암호화 표시를 저장했다 불러와도 같음', () => {
    const b = createBookmark(
      tab(
        source({
          modified: 1000,
          created: 2000,
          changed: 3000,
          accessed: 4000,
          nameTimes: [5000, 6000, 0, 8000],
          encrypted: true,
          mismatch: true,
          owner: '-rw-r--r-- 1000:1000',
        })
      )
    );
    const at = (s: number) => `1970-01-01T00:00:0${s}.000Z`;
    expect(b.times).toEqual({
      modified: at(1),
      created: at(2),
      changed: at(3),
      accessed: at(4),
      nameCreated: at(5),
      nameModified: at(6),
      nameAccessed: at(8),
    });
    const info = { name: '', author: '', memo: '' };
    const [loaded] = parseBookmarks(serializeBookmarks([b], info)).bookmarks;
    expect(loaded.times).toEqual(b.times);
    expect(loaded.disk).toMatchObject({
      encrypted: true,
      mismatch: true,
      owner: '-rw-r--r-- 1000:1000',
    });
  });

  it('디스크 이미지에 수정 시각이 없으면 비워 둠', () => {
    expect(createBookmark(tab(source({}))).times).toEqual({});
    expect(createBookmark(tab()).times.modified).toBe(
      '2023-11-14T22:13:20.000Z'
    );
  });
});

describe('findBookmarkTab', () => {
  const image = (key: string, size = 1000, info = true) =>
    ({
      key,
      file: new File([], 'disk.E01'),
      segments: [],
      info: info ? { size } : null,
    }) as unknown as DiskImage;
  const disk = (key: string, entry: object = {}) =>
    tab({ ...source({ modified: 5000, ...entry }), imageKey: key });
  const bookmark = createBookmark(disk('A'), undefined, 1000);
  const link = { tabKey: 'closed', imageKey: 'A' };

  it('직접 연 파일: 이름·크기가 같은 파일이 여럿이면 북마크한 탭만', () => {
    const b = createBookmark(tab());
    const tabs = { first: tab(), second: tab() };
    expect(findBookmarkTab(b, tabs, [], { tabKey: 'second' })).toBe('second');
    // 불러온 북마크는 어느 것인지 알 수 없으므로 고르지 않음
    expect(findBookmarkTab(b, tabs, [])).toBeUndefined();
    expect(findBookmarkTab(b, { first: tab() }, [])).toBe('first');
    const other = tab();
    other.fileInfo.lastModified = 1;
    expect(findBookmarkTab(b, { other }, [])).toBeUndefined();
  });

  it('이름이 같은 다른 이미지가 열려 있어도 북마크한 이미지의 것만', () => {
    const images = [image('A'), image('B')];
    const tabs = { b: disk('B') };
    expect(findBookmarkTab(bookmark, tabs, images, link)).toBeUndefined();
    expect(
      findBookmarkTab(bookmark, { ...tabs, a: disk('A') }, images, link)
    ).toBe('a');
  });

  it('이미지를 뺐다가 다시 열면(키가 바뀜) 다시 찾음', () => {
    expect(
      findBookmarkTab(bookmark, { n: disk('new') }, [image('new')], link)
    ).toBe('n');
  });

  it('불러온 북마크: 디스크 크기, 항목의 시각·경로·크기가 다르면 다른 파일', () => {
    const find = (entry: object, size = 1000, info = true) =>
      findBookmarkTab(bookmark, { x: disk('X', entry) }, [
        image('X', size, info),
      ]);
    expect(find({})).toBe('x');
    expect(find({}, 999)).toBeUndefined();
    expect(find({}, 1000, false)).toBeUndefined();
    expect(find({ modified: 6000 })).toBeUndefined();
    expect(find({ path: '/y/a.txt' })).toBeUndefined();
    expect(find({ id: '38' })).toBeUndefined();
    expect(findBookmarkTab(bookmark, { t: tab() }, [])).toBeUndefined();
  });
});

it('sameBytes: 북마크할 때와 내용이 다르면 알아봄', async () => {
  const b = createBookmark(tab(), {
    offset: 2,
    length: 3,
    bytes: new TextEncoder().encode('234'),
  });
  expect(await sameBytes(b, new File(['0123456789'], 'a.txt'))).toBe(true);
  expect(await sameBytes(b, new File(['01x3456789'], 'a.txt'))).toBe(false);
});

describe('다른 이미지 안에서 펼친 이미지의 파일', () => {
  const zip = (image: string, path: string): ImagePlace => ({
    image,
    imageSize: 500,
    partition: { index: 0, fs: 'zip' },
    path,
  });
  const disk: ImagePlace = {
    image: 'disk.img',
    partition: { index: 1, fs: 'ntfs', label: 'C' },
    path: '/자료/안.zip',
  };
  const inside = (within: ImagePlace[]) =>
    createBookmark(
      tab({
        ...source({}),
        imageName: '안.zip',
        partition: 0,
        partitionInfo: { index: 0, fs: 'zip', start: 0, size: 1, type: '' },
      }),
      undefined,
      1000,
      within
    );

  it('위치는 맨 바깥 이미지부터, ZIP에는 볼륨 없이', () => {
    const name = (p: { label?: string; fs: string }) =>
      `${p.label} · ${p.fs.toUpperCase()}`;
    const { disk: at } = inside([disk]);
    expect(placeText([disk, at!], name)).toBe(
      'disk.img › C · NTFS › /자료/안.zip › /x/a.txt'
    );
    expect(placeText([zip('겉.zip', '/안.zip'), at!], name)).toBe(
      '겉.zip › /안.zip › /x/a.txt'
    );
  });

  it('저장했다 불러와도 같고, 바깥 자리가 틀리면 그 항목을 뺌', () => {
    const b = inside([disk]);
    const info = { name: '', author: '', memo: '' };
    const load = (within: unknown) =>
      parseBookmarks(
        JSON.stringify({
          ...JSON.parse(serializeBookmarks([b], info)),
          bookmarks: [{ ...b, disk: { ...b.disk, within } }],
        })
      );
    expect(load([disk]).bookmarks[0].disk?.within).toEqual([disk]);
    // 직접 연 이미지의 것과 예전에 저장한 것에는 없음
    expect(load(undefined).bookmarks[0].disk).not.toHaveProperty('within');
    for (const bad of ['disk.img', [{ ...disk, path: 1 }], [disk, null]])
      expect(load(bad)).toMatchObject({ bookmarks: [], skipped: 1 });
  });

  it('이름과 크기가 같은 ZIP이 여러 곳에 있으면 적힌 자리의 것만', () => {
    const images = ['k1', 'k2', 'k3'].map((key) => ({
      key,
      file: new File([], '안.zip'),
      info: { size: 1000 },
    })) as unknown as DiskImage[];
    const outer: Record<string, ImagePlace[]> = {
      k1: [{ ...disk, path: '/다른/안.zip' }],
      k2: [disk],
      k3: [],
    };
    const keys = (within: ImagePlace[]) =>
      findBookmarkImages(
        inside(within),
        images,
        undefined,
        (k) => outer[k]
      ).map((i) => i.key);
    expect(keys([disk])).toEqual(['k2']);
    expect(keys([zip('disk.img', '/없음.zip')])).toEqual([]);
    // 이름이 같은 다른 디스크의 같은 자리
    outer.k2 = [{ ...disk, imageSize: 2000 }];
    expect(keys([{ ...disk, imageSize: 1000 }])).toEqual([]);
    expect(keys([{ ...disk, imageSize: 2000 }])).toEqual(['k2']);
  });
});

describe('사건 메모', () => {
  it('불러온 메모를 뒤에 붙이고, 이미 있으면 그대로', () => {
    expect(mergeMemo('', '나')).toBe('나');
    expect(mergeMemo('가', '')).toBe('가');
    expect(mergeMemo('가\n', '나')).toBe('가\n\n나');
    expect(mergeMemo('가\n\n나', '나')).toBe('가\n\n나');
    // 글자 일부만 겹치는 것은 다른 메모
    expect(mergeMemo('USB 10개', '1')).toBe('USB 10개\n\n1');
  });

  it('줄바꿈은 입력칸과 같은 모양으로 (보고서에 제어 문자로 나오지 않게)', () => {
    const b = { ...createBookmark(tab()), note: '가\r\n나' };
    const info = { name: '', author: '', memo: '다\r\n라' };
    const file = parseBookmarks(serializeBookmarks([b], info));
    expect([file.bookmarks[0].note, file.info.memo]).toEqual([
      '가\n나',
      '다\n라',
    ]);
  });
  it('긴 메모도 잘리지 않고, 메모가 없는 파일도 읽음', () => {
    const memo = '가'.repeat(200_000);
    const info = { name: '', author: '', memo };
    expect(parseBookmarks(serializeBookmarks([], info)).info.memo).toBe(memo);
    const crlf =
      '{"format":"ice-bookmarks","version":1,"bookmarks":[],"case":{"memo":"가\\r\\n나"}}';
    expect(parseBookmarks(crlf).info.memo).toBe('가\n나');
    const old = '{"format":"ice-bookmarks","version":1,"bookmarks":[]}';
    expect(parseBookmarks(old).info.memo).toBe('');
  });
});

describe('parseBookmarks', () => {
  const good = JSON.parse(
    serializeBookmarks([createBookmark(tab())], {
      name: '',
      author: '',
      memo: '',
    })
  );
  const read = (change: object) =>
    parseBookmarks(
      JSON.stringify({
        ...good,
        bookmarks: [{ ...good.bookmarks[0], ...change }],
      })
    );

  it('북마크 파일이 아니면 예외', () => {
    for (const text of ['x', '[]', 'null', '{"format":"other"}'])
      expect(() => parseBookmarks(text)).toThrow();
  });

  it('틀린 값이 있는 항목은 통째로 빼고 셈, 모르는 값만 버림', () => {
    const range = { offset: 2, length: 3, bytes: '323334' };
    for (const bad of [
      { file: { name: 1 } },
      { added: 'yesterday' },
      { added: '2024-13-45' },
      { times: { modified: '2024-99-99T00:00:00' } },
      { range: { ...range, offset: -1 } },
      { range: { ...range, offset: 9 } }, // 파일(10바이트) 끝을 넘음
      { range: { ...range, bytes: '3233' } },
      { hashes: { md5: 'a'.repeat(32) } },
    ])
      expect(read(bad)).toMatchObject({ bookmarks: [], skipped: 1 });

    const { bookmarks, skipped } = read({
      range,
      extra: 1,
      times: { created: '1601-01-01T00:00:00.001Z' },
    });
    expect(skipped).toBe(0);
    expect(bookmarks[0]).toMatchObject({
      range,
      times: { created: '1601-01-01T00:00:00.001Z' },
    });
    expect(bookmarks[0]).not.toHaveProperty('extra');
  });
});

describe('보고서', () => {
  it('HTML: 증거에서 온 이름·메모가 태그로 실행되지 않고, 방향을 뒤집는 문자가 드러남', () => {
    const evil = '<img src=x onerror=alert(1)>"\u202egpj.exe';
    const html = reportHtml({
      lang: 'ko',
      title: 'T',
      summary: [['이름', evil]],
      memo: { title: evil, text: `${evil} 사건 메모` },
      sections: [
        { title: '빈 묶음', items: [] },
        {
          title: 'S',
          items: [{ title: evil, note: evil, rows: [], dump: evil }],
        },
      ],
    });
    expect(html).not.toContain('<img');
    expect(html).not.toContain('\u202e');
    expect(html).toContain('[U+202E]gpj.exe');
    expect(html).toContain("default-src 'none'");
    expect(html).not.toContain('빈 묶음');
    expect(html).toContain('사건 메모</p>');
  });

  it('CSV: 쉼표·따옴표·줄바꿈, 수식으로 실행되는 값 막기', () => {
    expect(
      toCsv([['=cmd|calc', '-1', -1, 'a,b', 'say "hi"\nbye', undefined]])
    ).toBe(`\ufeff'=cmd|calc,'-1,-1,"a,b","say ""hi""\nbye",\r\n`);
  });

  it('CSV: ;으로 칸을 나누는 엑셀에서도 수식이 되지 않게', () => {
    expect(toCsv([['a;=1+1', 'a; b']])).toBe("\ufeffa;'=1+1,a; b\r\n");
  });
});
