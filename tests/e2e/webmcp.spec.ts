/**
 * WebMCP: 브라우저 AI 에이전트용 도구가 등록되고, 열린 파일을 올바르게 분석하는지
 * 에이전트처럼 document.modelContext.getTools / executeTool로 직접 호출해 확인
 * (Chromium에서 WebMCP 기능을 켜고 실행. 기대값은 Node에서 같은 파일을 직접 읽어 계산)
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import { lockPartition, PASSWORD } from '../fixtures/bitlocker';
import { makeZip } from '../fixtures/zip';
import {
  EXIF_MAKE,
  EXIF_MODEL,
  FIXTURES,
  PNG_TEXT,
  openFile,
  presetConfig,
  selectedOffset,
} from './helpers';

test.use({ launchOptions: { args: ['--enable-features=WebMCP'] } });

const TOOLS = [
  'ice_bookmark_add',
  'ice_bookmark_list',
  'ice_disk_add',
  'ice_disk_content',
  'ice_disk_find_lost',
  'ice_disk_list',
  'ice_disk_open',
  'ice_disk_search',
  'ice_disk_verify',
  'ice_get_metadata',
  'ice_get_pe',
  'ice_hash',
  'ice_list_files',
  'ice_read_hex',
  'ice_search',
  'ice_show_offset',
  'ice_strings',
  'ice_yara',
];

/** 에이전트처럼 도구를 찾아 실행하고 결과 문자열을 돌려받음 */
function runTool(page: Page, name: string, input: object = {}) {
  return page.evaluate(
    async ([name, input]) => {
      const context = (
        document as unknown as {
          modelContext: {
            getTools: () => Promise<{ name: string }[]>;
            executeTool: (tool: unknown, input: unknown) => Promise<unknown>;
          };
        }
      ).modelContext;
      const tool = (await context.getTools()).find((t) => t.name === name);
      // 아직 등록되기 전이면 빈 결과 (기다리는 쪽에서 다시 부름)
      if (!tool) return '';
      return String(await context.executeTool(tool, input));
    },
    [name, input] as const
  );
}

/** JSON 결과는 객체로, 안내 문장(파일이 아직 반영되지 않은 경우 등)은 문자열 그대로 */
async function runJson(page: Page, name: string, input: object = {}) {
  const result = await runTool(page, name, input);
  try {
    return JSON.parse(result);
  } catch {
    return result;
  }
}

test.describe('WebMCP 도구', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/ko');
    // WebMCP를 지원하지 않는 브라우저에서는 건너뜀
    const supported = await page.evaluate(() => 'modelContext' in document);
    test.skip(!supported, 'WebMCP 미지원 브라우저');
  });

  test('도구 18개 등록, 화면을 바꾸는 것 외에는 읽기 전용', async ({
    page,
  }) => {
    const read = () =>
      page.evaluate(async () =>
        (
          await (
            document as unknown as {
              modelContext: {
                getTools: () => Promise<
                  { name: string; annotations?: { readOnlyHint?: boolean } }[]
                >;
              };
            }
          ).modelContext.getTools()
        ).map((t) => ({ name: t.name, readOnly: t.annotations?.readOnlyHint }))
      );
    // 화면이 다 그려진 뒤에 등록됨
    await expect
      .poll(async () => (await read()).map((t) => t.name).sort())
      .toEqual(TOOLS);
    const tools = await read();
    // 파일은 바꾸지 않지만 화면(헥스 뷰어 위치, 탐색기, 새 탭, 규칙, 북마크)을 바꾸는 도구
    const changesView = [
      'ice_show_offset',
      'ice_disk_add',
      'ice_disk_open',
      'ice_disk_find_lost',
      'ice_disk_content',
      'ice_yara',
      'ice_bookmark_add',
    ];
    for (const tool of tools)
      expect(tool.readOnly, tool.name).toBe(!changesView.includes(tool.name));
  });

  test('파일이 없으면 열어 달라고 안내', async ({ page }) => {
    await expect
      .poll(() => runTool(page, 'ice_read_hex'))
      .toContain('No file is open in ICE');
    // 목록 도구도 빈 배열 대신 안내 (에이전트가 '파일 없음'과 '분석 중'을 구분하도록)
    expect(await runTool(page, 'ice_list_files')).toContain(
      'No file is open in ICE'
    );
  });

  test('열린 파일 목록, 메타데이터, 헥스', async ({ page }) => {
    await openFile(page, FIXTURES.jpeg);
    await openFile(page, FIXTURES.png);

    await expect
      .poll(async () => runJson(page, 'ice_list_files'))
      .toMatchObject([
        {
          name: 'sample.jpg',
          detectedType: 'image/jpeg',
          available: { exif: true },
        },
        { name: 'sample.png', detectedType: 'image/png', shownInViewer: true },
      ]);

    const jpeg = await runTool(page, 'ice_get_metadata', { tab: 'sample.jpg' });
    expect(jpeg).toContain(EXIF_MAKE);
    expect(jpeg).toContain(EXIF_MODEL);
    expect(await runTool(page, 'ice_get_metadata')).toContain(PNG_TEXT);

    expect(
      await runTool(page, 'ice_read_hex', { tab: 'sample.jpg', length: 4 })
    ).toBe('00000000  FF D8 FF E1' + ' '.repeat(36) + '  ....');
  });

  test('검색, 문자열, 해시는 실제 파일과 같은 값', async ({ page }) => {
    const png = readFileSync(FIXTURES.png);
    await openFile(page, FIXTURES.png);

    await expect
      .poll(() => runJson(page, 'ice_search', { pattern: PNG_TEXT }))
      .toMatchObject({
        totalMatches: 1,
        matches: [{ offset: png.indexOf(PNG_TEXT) }],
      });
    expect(await runTool(page, 'ice_strings', { minLength: 4 })).toContain(
      PNG_TEXT
    );
    expect(
      JSON.parse(await runTool(page, 'ice_hash', { algorithm: 'sha256' })).hash
    ).toBe(createHash('sha256').update(png).digest('hex'));
  });

  test('화면 이동은 헥스 뷰어 선택 위치를 바꿈', async ({ page }) => {
    const offset = readFileSync(FIXTURES.png).indexOf(PNG_TEXT);
    await openFile(page, FIXTURES.png);
    await expect
      .poll(() => runTool(page, 'ice_show_offset', { offset, length: 4 }))
      .toContain('highlighted');
    await expect.poll(() => selectedOffset(page)).toBe(offset);
  });

  test('디스크 이미지: 탐색기에 추가, 폴더 목록(지워진 파일 포함), 안의 파일 열어 분석', async ({
    page,
  }) => {
    // 에이전트가 직접 추가하는 흐름 (자동 추가는 끔)
    await presetConfig(page, { analysis: { diskExplorer: false } });
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);
    // 탐색기에 아무것도 없으면 추가하라고 안내
    await expect
      .poll(() => runTool(page, 'ice_disk_list'))
      .toContain('ice_disk_add');

    const images = await runJson(page, 'ice_disk_add', { tab: 'disk.img' });
    expect(images).toMatchObject([
      {
        name: 'disk.img',
        status: 'open',
        format: 'raw',
        partitionTable: 'mbr',
        partitions: [
          { filesystem: 'fat12', label: 'ICETEST' },
          { filesystem: null, unsupportedFilesystem: 'exFAT' },
        ],
      },
    ]);

    // 이미지 전체에서 (펼치지 않은 폴더까지)
    expect(
      await runJson(page, 'ice_disk_search', { text: 'f32?.txt' })
    ).toMatchObject({ total: 1, rows: [{ path: '/MANY/F320.TXT' }] });
    expect(
      (await runJson(page, 'ice_disk_search', { text: 'zzz' })).warning
    ).toContain('partition 2 was not searched (exFAT)');
    // 확장자 검사: 견본에는 이름을 바꾼 파일이 없음
    expect(
      await runJson(page, 'ice_disk_search', { kind: 'mismatch' })
    ).toMatchObject({ total: 0 });
    const events = await runJson(page, 'ice_disk_search', { timeline: true });
    expect(events.rows[0]).toMatchObject({ timeZone: 'none' });
    expect(
      await runTool(page, 'ice_disk_search', { timeline: true, from: 'x' })
    ).toContain('ISO time');

    const root = await runJson(page, 'ice_disk_list', { path: '/' });
    expect(root).toMatchObject({ path: '/', deleted: 1 });
    expect(root.entries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'DCIM', type: 'folder' }),
        expect.objectContaining({ name: 'readme.txt', type: 'file' }),
        expect.objectContaining({ name: '_LD.TXT', deleted: true }),
      ])
    );
    // FAT 시각은 시간대가 없으므로 Z 없이 적힌 그대로 (브라우저 시간대에 따라 바뀌지 않음)
    const readme = root.entries.find(
      (e: { name: string }) => e.name === 'readme.txt'
    );
    expect(readme.modified).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/);
    expect(readme.timeZone).toContain('none');

    // 안의 사진을 탭으로 열면 다른 도구로 분석 (EXIF, 출처)
    const opened = await runJson(page, 'ice_disk_open', {
      path: 'DCIM/IMG_0001.JPG',
    });
    expect(opened).toMatchObject({ name: 'IMG_0001.JPG', size: 990 });
    await expect
      .poll(() => runTool(page, 'ice_get_metadata', { tab: opened.tab }))
      .toContain(EXIF_MAKE);
    expect(
      await runJson(page, 'ice_get_metadata', { tab: opened.tab })
    ).toMatchObject({
      fromDiskImage: { image: 'disk.img', path: '/DCIM/IMG_0001.JPG' },
    });
    // 해시는 원본 사진과 같음 (이미지 안 위치대로 잘라 만든 파일)
    expect(
      JSON.parse(await runTool(page, 'ice_hash', { tab: opened.tab })).hash
    ).toBe(
      createHash('sha256').update(readFileSync(FIXTURES.jpeg)).digest('hex')
    );

    // 대소문자가 달라도 같은 파일 (새 탭을 만들지 않고 실제 경로로), 파티션 번호는 문자열도
    expect(
      await runJson(page, 'ice_disk_open', {
        path: '/dcim/img_0001.jpg',
        partition: '1',
      })
    ).toMatchObject({ tab: opened.tab, name: 'IMG_0001.JPG' });
    expect(
      await runJson(page, 'ice_disk_list', { path: '/dcim' })
    ).toMatchObject({
      path: '/DCIM',
      entries: [{ path: '/DCIM/IMG_0001.JPG' }],
    });
    expect(
      await runTool(page, 'ice_disk_list', { path: '/', partition: 'x' })
    ).toContain('must be a partition index');
    expect(
      await runTool(page, 'ice_disk_list', { image: 'nope.img' })
    ).toContain('No disk image matches');

    // 잘못된 경로는 이유를 알려줌
    expect(
      await runTool(page, 'ice_disk_open', { path: '/nope.bin' })
    ).toContain('No file');
    expect(await runTool(page, 'ice_disk_open', { path: '/DCIM' })).toContain(
      'is a folder'
    );
  });

  test('디스크 전체의 내용 검색, YARA, 삭제된 폴더 검색', async ({ page }) => {
    const image = readFileSync(FIXTURES.disk);
    const word = 'ICE disk image test';
    const at = image.indexOf(word);
    // 첫 파티션 끝의 빈 클러스터
    const free = 2 * 1024 * 1024 - 512 * 8;
    image.write('evil.example', free, 'utf16le');
    await openFile(page, { name: 'disk.img', mimeType: '', buffer: image });
    await expect
      .poll(() => runTool(page, 'ice_disk_list'))
      .toContain('"status": "open"');

    expect(
      await runJson(page, 'ice_disk_content', {
        pattern: word.toLowerCase(),
        ignoreCase: true,
      })
    ).toMatchObject({
      status: 'done',
      total: 1,
      warning: expect.stringContaining('partitions 2'),
      rows: [
        {
          diskOffset: at,
          partition: 1,
          path: '/readme.txt',
          fileOffset: 0,
          text: expect.stringContaining(`[${word}]`),
        },
      ],
    });
    // 다른 검색으로 바로 이어도 앞의 결과가 섞이지 않음
    const found = await runJson(page, 'ice_disk_content', {
      pattern: 'evil.example',
    });
    expect(found).toMatchObject({
      total: 1,
      rows: [{ diskOffset: free, encoding: 'UTF-16LE' }],
    });
    expect(found.rows[0].area).toContain('unallocated');
    expect(
      await runTool(page, 'ice_read_hex', {
        image: 'disk.img',
        offset: at,
        length: 16,
      })
    ).toContain('ICE disk image t');
    expect(
      await runTool(page, 'ice_disk_content', { pattern: 'x', encoding: 'hex' })
    ).toContain('pairs of hex digits');

    // 규칙이 없으면 알리고, 잘못된 규칙은 이유를
    expect(await runTool(page, 'ice_yara', { image: 'disk.img' })).toContain(
      'No usable YARA rules'
    );
    expect(
      await runTool(page, 'ice_yara', {
        image: 'disk.img',
        rules: 'rule bad { condition: nothing_here }',
      })
    ).toContain('nothing_here');
    const rules = `rule text : note { strings: $a = "${word}" condition: $a }`;
    expect(
      await runJson(page, 'ice_yara', { image: 'disk.img', rules })
    ).toMatchObject({
      status: 'done',
      matchedFiles: 1,
      files: [
        {
          path: '/readme.txt',
          matches: [
            {
              rule: 'text',
              tags: ['note'],
              strings: [{ id: '$a', offsets: [0] }],
            },
          ],
        },
      ],
    });
    // 대상을 바꾸면 앞의 결과가 아니라 다시 검사한 결과
    expect(
      await runJson(page, 'ice_yara', { image: 'disk.img', path: '*.JPG' })
    ).toMatchObject({ scanned: 1, matchedFiles: 0 });
    const { tab } = await runJson(page, 'ice_disk_open', {
      path: '/readme.txt',
    });
    expect(await runJson(page, 'ice_yara', { tab })).toMatchObject({
      file: 'readme.txt',
      matches: [{ rule: 'text' }],
    });

    expect(await runJson(page, 'ice_disk_find_lost')).toMatchObject({
      status: 'done',
      partition: 1,
    });
  });

  test('YARA로 검사한 뒤 잠금을 풀면, 앞의 결과가 아니라 다시 검사한 결과', async ({
    page,
  }) => {
    const disk = readFileSync(FIXTURES.disk);
    const [start, size] = [454, 458].map((at) => disk.readUInt32LE(at) * 512);
    await openFile(page, {
      name: 'locked.img',
      mimeType: '',
      buffer: lockPartition(disk, start, size),
    });
    await expect
      .poll(() => runTool(page, 'ice_disk_list'))
      .toContain('"status": "open"');
    // 키는 에이전트가 아니라 사용자가 화면에서
    expect(
      await runTool(page, 'ice_disk_list', { path: '/', partition: 1 })
    ).toContain('The user can unlock it');
    const args = {
      image: 'locked.img',
      rules: 'rule any_file { condition: filesize > 0 }',
    };
    expect(await runJson(page, 'ice_yara', args)).toMatchObject({
      scanned: 0,
      warning: expect.stringContaining('partitions could not be read'),
    });

    const t = ko.diskExplorer;
    await page
      .getByRole('tree')
      .getByRole('button', { name: t.unlock })
      .click();
    const key = page.getByRole('dialog').getByRole('textbox');
    await key.fill(PASSWORD);
    await key.press('Enter');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect((await runJson(page, 'ice_yara', args)).scanned).toBeGreaterThan(
      300
    );
    expect(await runTool(page, 'ice_disk_list')).toContain(
      '"bitLockerUnlockedBy": "password"'
    );
  });

  test('북마크: 메모에 AI가 쓴 것임을 남기고, 지금 보는 탭이 아니어도', async ({
    page,
  }) => {
    await openFile(page, FIXTURES.jpeg);
    await openFile(page, FIXTURES.png);
    await expect
      .poll(async () => (await runJson(page, 'ice_list_files')).length)
      .toBe(2);
    const args = { tab: 'sample.jpg', offset: 0, length: 4, note: 'JPEG 시작' };
    expect(await runTool(page, 'ice_bookmark_add', args)).toContain(
      'Bookmarked sample.jpg'
    );
    expect(await runTool(page, 'ice_bookmark_add', args)).toContain('already');
    const sha256 = createHash('sha256')
      .update(readFileSync(FIXTURES.jpeg))
      .digest('hex');
    await expect
      .poll(() => runJson(page, 'ice_bookmark_list'))
      .toMatchObject([
        {
          file: 'sample.jpg',
          offset: 0,
          length: 4,
          note: '[AI] JPEG 시작',
          sha256,
        },
      ]);
  });

  test('E01 이미지: 취득 정보와 압축을 푼 디스크', async ({ page }) => {
    await openFile(page, FIXTURES.ewf);
    await expect
      .poll(() => runJson(page, 'ice_disk_add'))
      .toMatchObject([{ format: 'ewf', diskSize: 10485760 }]);
    expect(await runJson(page, 'ice_get_metadata')).toMatchObject({
      diskImage: {
        format: 'ewf',
        acquisition: { caseNumber: '12', examiner: 'foobar' },
      },
    });
    const root = await runJson(page, 'ice_disk_list', { path: '/' });
    expect(root.entries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'ones.bin', size: 2949120 }),
      ])
    );
    const check = await runJson(page, 'ice_disk_verify');
    expect(check.result).toContain('match:');
    expect(check.computed.md5).toBe(check.recorded.md5.toLowerCase());
  });

  test('ZIP: 오피스 문서도 넣어 안의 파일을 엶', async ({ page }) => {
    await openFile(page, {
      name: 'report.docx',
      mimeType: '',
      buffer: makeZip([
        { name: 'word/document.xml', data: '<w:t>본문</w:t>', crc: 7 },
      ]),
    });
    await expect
      .poll(() => runJson(page, 'ice_disk_add'))
      .toMatchObject([{ format: 'zip', partitions: [{ filesystem: 'zip' }] }]);
    const path = '/word/document.xml';
    expect(await runJson(page, 'ice_disk_open', { path })).toMatchObject({
      name: 'document.xml',
      contentWarning: expect.stringContaining('CRC-32'),
    });
  });

  test('잘못된 요청은 이유를 결과로 알려줌', async ({ page }) => {
    await openFile(page, FIXTURES.jpeg);
    await expect
      .poll(() => runTool(page, 'ice_read_hex', { tab: 'nope.bin' }))
      .toContain('No open file matches');
    expect(
      await runTool(page, 'ice_search', { pattern: 'XYZ', encoding: 'hex' })
    ).toContain('pairs of hex digits');
    expect(await runTool(page, 'ice_get_pe')).toContain(
      'not a Windows executable'
    );
    expect(await runTool(page, 'ice_disk_add')).toContain(
      'does not look like a disk image'
    );
  });
});
