/** ZIP: 디스크 이미지처럼 폴더를 보고, 안의 파일을 열고 찾음 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import messages from '../../src/locales/ko/messages/messages.json';
import { makeZip } from '../fixtures/zip';
import { FIXTURES, choose, openFile, selectedOffset } from './helpers';

const t = ko.diskExplorer;
const jpg = readFileSync(FIXTURES.jpeg);
const zipFile = (
  items: Parameters<typeof makeZip>[0],
  name = 'evidence.zip'
) => ({
  name,
  mimeType: 'application/zip',
  buffer: makeZip(items),
});
const item = (page: Page, name: string) =>
  page.getByRole('treeitem', { name, exact: true });
/** 알림 (지난 알림 목록에도 같은 글이 있음) */
const notice = (page: Page, title: string) =>
  page.getByText(title, { exact: true }).filter({ visible: true }).first();
const ITEMS = [
  { name: '사진/현장.jpg', data: jpg },
  { name: '사진/위장.txt', data: jpg },
  { name: '메모.txt', data: `${'-'.repeat(5000)}USB 반출` },
  { name: '변조.txt', data: 'altered', crc: 1 },
  { name: '잠김.txt', data: 'locked', flag: 1 },
  { name: '숨김.txt', data: 'hidden', unlisted: true },
];

test('폴더를 펼쳐 안의 사진을 분석하고, 다른 점과 열 수 없는 이유를 알림', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, zipFile(ITEMS));
  await expect(page.getByText(t.partitionNotes.zipUnlisted)).toBeVisible();
  await item(page, '사진').click();
  await item(page, '현장.jpg').click();
  await expect(page.getByRole('tab', { name: /현장\.jpg/ })).toBeVisible();
  await expect(page.getByText('image/jpeg')).toBeVisible();
  await expect(page.getByText('/사진/현장.jpg', { exact: true })).toBeVisible();

  await item(page, '변조.txt').click();
  await expect(notice(page, messages.ZIP_CRC.title)).toBeVisible();
  await expect(page.getByText(`${t.suspect}:`)).toBeVisible();
  await item(page, `잠김.txt (${t.encrypted})`).click();
  await expect(notice(page, messages.ZIP_ENCRYPTED.title)).toBeVisible();
  await expect(page.getByRole('tab', { name: /잠김\.txt/ })).toHaveCount(0);
});

test('내용 검색은 압축을 풀어 찾아 그 자리로 가고, 확장자가 다른 파일도 찾음', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, zipFile(ITEMS));
  await expect(item(page, '메모.txt')).toBeVisible();
  await page.getByRole('button', { name: t.searchAll }).click();
  await page.getByRole('button', { name: t.contents, exact: true }).click();
  const box = page.getByRole('searchbox', { name: t.contentSearchZip });
  await box.fill('USB 반출');
  await box.press('Enter');
  const grid = page.getByRole('grid', { name: t.contents });
  await expect(grid.getByRole('row')).toHaveCount(2);
  // 암호가 걸린 하나는 찾지 못했다고 알림
  await expect(page.getByText(/읽지 못한 폴더·파일이 1개/)).toBeVisible();
  await grid.getByRole('row').nth(1).dblclick();
  await expect(page.getByRole('tab', { name: /메모\.txt/ })).toBeVisible();
  await expect.poll(() => selectedOffset(page)).toBe(5000);

  await page.getByRole('button', { name: t.search, exact: true }).click();
  await choose(
    page
      .getByRole('region', { name: t.searchAll })
      .getByRole('combobox', { name: t.kind }),
    t.kindMismatch
  );
  const found = page.getByRole('grid', { name: t.search });
  await expect(found.getByRole('row', { name: /위장\.txt/ })).toBeVisible();
  await expect(found.getByRole('row')).toHaveCount(2);
});

test('안의 파일을 내보내면 풀 수 없는 것은 이유가 남음', async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as { showSaveFilePicker?: unknown }).showSaveFilePicker;
  });
  await page.goto('/ko');
  await openFile(page, zipFile(ITEMS));
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: t.exportFolder }).click(),
  ]);
  // 압축하지 않고 담으므로 목록의 글이 그대로 보임
  const text = readFileSync(await download.path(), 'utf8');
  expect(text).toContain('partition-0/사진/현장.jpg');
  expect(text).toMatch(new RegExp(`잠김\\.txt[^\\n]*${t.exportEncrypted}`));
  expect(text).toMatch(new RegExp(`변조\\.txt[^\\n]*${t.suspect}`));
});

test('오피스 문서처럼 이름이 zip이 아니면 단추로 열고, 잘린 ZIP은 알림', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(
    page,
    zipFile([{ name: 'word/document.xml', data: '<w/>' }], 'report.docx')
  );
  await expect(page.getByText(t.detectedZip)).toBeVisible();
  await expect(item(page, 'word')).toHaveCount(0);
  await page.getByRole('button', { name: t.open, exact: true }).click();
  await item(page, 'word').click();
  await expect(item(page, 'document.xml')).toBeVisible();

  const cut = zipFile([{ name: 'a.txt', data: 'x'.repeat(500) }], 'cut.zip');
  await openFile(page, { ...cut, buffer: cut.buffer.subarray(0, 40) });
  await expect(notice(page, messages.ZIP_OPEN_FAILED.title)).toBeVisible();
});

test('ZIP을 읽는 코드를 받지 못하면 손상되었다고 하지 않고, 연결되면 다시 열림', async ({
  page,
}) => {
  await page.goto('/ko');
  // 디스크 워커는 이미 떠 있게
  await openFile(page, FIXTURES.disk);
  await expect(item(page, 'readme.txt')).toBeVisible();
  await page.context().route(/_next\/static\/chunks\//, (r) => r.abort());
  const file = zipFile([{ name: 'in.txt', data: 'x' }]);
  await openFile(page, file);
  await expect(notice(page, messages.ZIP_READER_FAILED.title)).toBeVisible();
  await expect(notice(page, messages.ZIP_OPEN_FAILED.title)).toHaveCount(0);
  await page.context().unroute(/_next\/static\/chunks\//);
  await page.getByRole('button', { name: t.open, exact: true }).click();
  await expect(item(page, 'in.txt')).toBeVisible();
});
