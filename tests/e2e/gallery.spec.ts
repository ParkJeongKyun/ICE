/** 갤러리: 이미지 안의 사진을 한곳에서 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import { makeZip } from '../fixtures/zip';
import { FIXTURES, choose, openFile } from './helpers';

const t = ko.diskExplorer;
const jpg = readFileSync(FIXTURES.jpeg);
const png = readFileSync(FIXTURES.png);
/** 아주 크다고 적은 PNG */
const huge = Buffer.from(png);
huge.writeUInt32BE(60_000, 16);
huge.writeUInt32BE(60_000, 20);

const panel = (page: Page) => page.getByRole('region', { name: t.searchAll });
const tile = (page: Page, name: string) =>
  panel(page).getByRole('gridcell', { name, exact: true });
async function openGallery(page: Page) {
  await page.getByRole('button', { name: t.searchAll }).click();
  await choose(
    panel(page).getByRole('combobox', { name: t.kind }),
    t.kindPicture
  );
}

test('ZIP의 사진: 깨졌거나 너무 큰 것은 이유를 보이고, 목록으로도 봄', async ({
  page,
}) => {
  const many = Array.from({ length: 60 }, (_, i) => ({
    name: `여행/p${String(i).padStart(2, '0')}.jpg`,
    data: jpg,
  }));
  await page.goto('/ko');
  await openFile(page, {
    name: 'photos.zip',
    mimeType: '',
    buffer: makeZip([
      { name: '가/그림.png', data: png },
      { name: '가/깨짐.jpg', data: 'not a picture' },
      { name: '가/거대.png', data: huge },
      { name: '가/변조.jpg', data: jpg, crc: 1 },
      { name: '가/잠김.jpg', data: jpg, flag: 1 },
      { name: '가/메모.txt', data: 'text' },
      ...many,
    ]),
  });
  await expect(page.getByRole('treeitem', { name: '가' })).toBeVisible();
  await openGallery(page);
  await expect(panel(page)).toContainText('65개 항목');
  await expect(tile(page, '그림.png').locator('img')).toBeVisible();
  await expect(tile(page, '깨짐.jpg')).toContainText(t.noPreview);
  await expect(tile(page, '거대.png')).toContainText(t.largePicture);
  await expect(tile(page, `잠김.jpg (${t.encrypted})`)).toContainText(
    t.noPreview
  );
  // 읽은 뒤에 알게 된 것도 사진 밑에
  await expect(
    panel(page).getByRole('gridcell', { name: /변조\.jpg/ })
  ).toContainText(t.suspect);

  // 보이는 것만 그리고, 키보드로 끝까지 가면 그 사진이 나옴
  const grid = panel(page).getByRole('grid');
  expect(await grid.getByRole('gridcell').count()).toBeLessThan(50);
  await grid.focus();
  await page.keyboard.press('End');
  await expect(tile(page, 'p59.jpg').locator('img')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('tab', { name: /p58\.jpg/ })).toBeVisible();

  await panel(page).getByRole('button', { name: t.showList }).click();
  await expect(
    panel(page).getByRole('row', { name: '그림.png', exact: true })
  ).toBeVisible();
  await panel(page).getByRole('button', { name: t.showTiles }).click();
  await expect(tile(page, '그림.png').locator('img')).toBeVisible();
});

test('디스크 이미지의 사진을 골라 내보내고, 든 폴더로 감', async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as { showSaveFilePicker?: unknown }).showSaveFilePicker;
  });
  await page.goto('/ko');
  await openFile(page, FIXTURES.disk);
  await expect(page.getByRole('treeitem', { name: 'readme.txt' })).toBeVisible({
    timeout: 60_000,
  });
  await openGallery(page);
  const photo = tile(page, 'IMG_0001.JPG');
  await expect(photo.locator('img')).toBeVisible();
  await photo.click();
  await expect(panel(page)).toContainText('1개 선택');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    panel(page).getByRole('button', { name: t.exportChosen }).click(),
  ]);
  const zip = readFileSync(await download.path());
  expect(zip.includes(Buffer.from('partition-1/DCIM/IMG_0001.JPG'))).toBe(true);
  expect(zip.includes(jpg)).toBe(true);
  await photo.hover();
  await photo.getByRole('button', { name: t.showInFolder }).click();
  await expect(page.getByRole('region', { name: t.fileList })).toContainText(
    'IMG_0001.JPG'
  );
});

test('좁은 화면에서도 옆으로 넘치지 않음', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/ko');
  await openFile(page, {
    name: 'photos.zip',
    mimeType: '',
    buffer: makeZip(
      Array.from({ length: 9 }, (_, i) => ({ name: `${i}.png`, data: png }))
    ),
  });
  await page.getByRole('button', { name: t.search, exact: true }).click();
  await choose(
    panel(page).getByRole('combobox', { name: t.kind }),
    t.kindPicture
  );
  await expect(tile(page, '0.png').locator('img')).toBeVisible();
  const grid = panel(page).getByRole('grid');
  expect(await grid.evaluate((g) => g.scrollWidth <= g.clientWidth)).toBe(true);
});
