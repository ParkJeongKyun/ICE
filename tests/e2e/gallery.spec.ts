/** 갤러리: 이미지 안의 사진을 한곳에서 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import { noisePng, photo, tiff } from '../fixtures/photo';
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

test('끝부분이 누락된 사진도 남은 곳까지 보이고, 누락된 곳은 검지 않게', async ({
  page,
  browserName,
}) => {
  const whole = noisePng(600, 600);
  const cut = whole.subarray(0, whole.length * 0.6);
  // 가운데만 덮였고 끝은 남음
  const middle = Buffer.from(whole);
  middle.fill(0xff, whole.length >> 1, (whole.length >> 1) + 200_000);
  // 자기를 다음 쪽으로 가리키고, 값이 수십억 개라고 적은 TIFF (따라가면 메모리를 다 씀)
  const loop = tiff(64, 48, 1);
  loop.writeUInt32LE(8, 8 + 2 + 9 * 12);
  loop.writeUInt16LE(700, 8 + 2 + 6 * 12);
  loop.writeUInt32LE(0xfffffff0, 8 + 2 + 6 * 12 + 4);
  await page.goto('/ko');
  await openFile(page, {
    name: 'photos.zip',
    mimeType: '',
    buffer: makeZip([
      { name: '일부.png', data: cut },
      { name: '온전.png', data: whole },
      { name: '중간.png', data: middle },
      { name: '순환.tif', data: loop },
    ]),
  });
  await expect(page.getByRole('treeitem', { name: '일부.png' })).toBeVisible();
  await openGallery(page);
  await expect(tile(page, '일부.png').locator('img')).toBeVisible();
  await expect(tile(page, '일부.png')).toContainText(t.pictureFault.cut);
  await expect(tile(page, '온전.png').locator('img')).toBeVisible();
  await expect(tile(page, '온전.png')).toHaveText('온전.png');
  await expect(tile(page, '중간.png').locator('img')).toBeVisible();
  await expect(tile(page, '순환.tif').locator('img')).toBeVisible();
  // 사파리는 중간이 손상된 그림도 오류 없이 풀어 알 수 없음
  if (browserName !== 'webkit') {
    await expect(tile(page, '중간.png')).toContainText(t.pictureFault.damaged);
    await tile(page, '중간.png').dblclick();
    await expect(page.getByText(ko.pictureView.damaged)).toBeVisible();
  }

  // 왼쪽 썸네일도 같게 (EXIF에 썸네일이 없는 JPEG)
  const base64 = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 900;
    const context = canvas.getContext('2d')!;
    for (let i = 0; i < 900; i += 9) {
      context.fillStyle = `hsl(${i * 7} 80% 60%)`;
      context.fillRect(0, i, 900, 9);
    }
    return canvas.toDataURL('image/jpeg', 1).split(',')[1];
  });
  const made = Buffer.from(base64, 'base64');
  const exif = photo(1);
  const jpeg = Buffer.concat([
    exif.subarray(0, 4 + exif.readUInt16BE(4)),
    made.subarray(2),
  ]);
  await openFile(page, {
    name: '따로.jpg',
    mimeType: '',
    buffer: jpeg.subarray(0, jpeg.length * 0.6),
  });
  await expect(page.getByText(ko.exifThumbnail.cut)).toBeVisible();
  const thumbnail = page
    .getByText(ko.exifThumbnail.made)
    .locator('xpath=..')
    .locator('img');
  const bottom = await thumbnail.evaluate((img: HTMLImageElement) => {
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const context = canvas.getContext('2d')!;
    context.drawImage(img, 0, 0);
    return [
      ...context.getImageData(5, img.naturalHeight - 5, 1, 1).data,
    ].join();
  });
  expect(bottom).not.toBe('0,0,0,255');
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
