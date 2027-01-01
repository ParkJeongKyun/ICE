/** 사진 미리 보기 탭: 실제 내용으로 보고 확대 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import { photo, plainJpeg, tiff } from '../fixtures/photo';
import { makeZip } from '../fixtures/zip';
import { FIXTURES, choose, openFile } from './helpers';

const t = ko.pictureView;
const f = ko.fileAnalysis;
const png = readFileSync(FIXTURES.png);
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const view = (page: Page) => page.getByRole('region', { name: f.title });
const picture = (page: Page) => view(page).getByRole('img');
const file = (name: string, buffer: Buffer) => ({
  name,
  mimeType: '',
  buffer,
});

test('EXIF가 없는 사진도 미리 보기로, 고른 것은 다음 사진에서도, 글 파일에는 없음', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, file('메신저.jpg', plainJpeg));
  await expect(page.getByTestId('hex-viewer')).toBeVisible();
  await button(page, f.preview).click();
  await expect(picture(page)).toBeVisible();
  await expect(view(page)).toContainText(/\d+ × \d+ · 100%/);

  await openFile(page, FIXTURES.png);
  await expect(page.getByRole('img', { name: 'sample.png' })).toBeVisible();
  await openFile(page, file('a.txt', Buffer.from('그냥 글')));
  await expect(button(page, f.plain)).toBeVisible();
  await expect(button(page, f.preview)).toHaveCount(0);
});

test('EXIF 썸네일과 실제 사진을 나란히, 회전 정보를 적용했다고 알림', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, file('찍은 것.jpg', photo(6, plainJpeg)));
  await expect(
    page.getByText(ko.exifThumbnail.title, { exact: true })
  ).toBeVisible();
  await button(page, f.preview).click();
  await expect(picture(page)).toBeVisible();
  await expect(view(page)).toContainText(t.rotated.replace('{value}', '6'));
  // 파일에 없어 ICE가 만든 것은 EXIF 썸네일이라고 하지 않음
  await openFile(page, file('없는 것.jpg', photo(1)));
  await expect(page.getByText(ko.exifThumbnail.made)).toBeVisible();
  await expect(
    page.getByText(ko.exifThumbnail.title, { exact: true })
  ).toHaveCount(0);
  await expect(view(page)).not.toContainText('Orientation');
});

test('확대·축소: 단추, 키보드, 두 번 누르기, 휠', async ({ page }) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.jpeg);
  await button(page, f.preview).click();
  await expect(picture(page)).toBeVisible();
  const width = async () => (await picture(page).boundingBox())!.width;
  const original = await width();
  await expect(button(page, t.fit)).toBeDisabled();
  await button(page, t.zoomIn).click();
  await expect.poll(width).toBeCloseTo(original * 2, 0);
  await button(page, t.zoomOut).click();
  await expect.poll(width).toBeCloseTo(original, 0);
  const stage = view(page).getByRole('group', { name: t.title });
  await stage.focus();
  await page.keyboard.press('+');
  await page.keyboard.press('+');
  await expect.poll(width).toBeCloseTo(original * 4, 0);
  await page.keyboard.press('0');
  await expect.poll(width).toBeCloseTo(original, 0);
  await picture(page).hover();
  await page.keyboard.down('Control');
  await page.mouse.wheel(0, -60);
  await page.keyboard.up('Control');
  await expect.poll(width).toBeCloseTo(original * 2, 0);
});

test('깨진 사진, 너무 큰 사진, 여러 쪽 TIFF는 그렇다고 알림', async ({
  page,
}) => {
  const huge = Buffer.from(png);
  huge.writeUInt32BE(20_000, 16);
  huge.writeUInt32BE(20_000, 20);
  await page.goto('/ko');
  await openFile(page, file('문서.tiff', tiff(64, 48, 3)));
  await button(page, f.preview).click();
  await expect(picture(page)).toBeVisible();
  await expect(view(page)).toContainText('64 × 48');
  await expect(view(page)).toContainText(t.firstPage.replace('{count}', '3'));

  await openFile(page, file('거대.png', huge));
  await expect(view(page)).toContainText(t.large);
  await expect(picture(page)).toHaveCount(0);
  await button(page, t.showAnyway).click();
  await expect(view(page)).toContainText(t.broken);

  // 풀 수 없거나 잘린 TIFF를 검은 사진으로 보이지 않음
  const unknown = tiff(64, 48, 1);
  unknown.writeUInt32LE(50_000, 8 + 2 + 3 * 12 + 8);
  const cut = tiff(64, 48, 1);
  for (const [name, buffer] of [
    ['모르는 압축.tiff', unknown],
    ['잘림.tiff', cut.subarray(0, cut.length - 500)],
  ] as const) {
    await openFile(page, file(name, buffer));
    await expect(page.getByRole('tab', { name, selected: true })).toBeVisible();
    await expect(view(page)).toContainText(t.broken);
  }

  await openFile(page, file('깨짐.jpg', plainJpeg.subarray(0, 30)));
  await expect(view(page)).toContainText(t.broken);
});

test('갤러리에서 열면 미리 보기로, 내용이 다르면 사진 위에도 표시', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(
    page,
    file(
      'photos.zip',
      makeZip([
        { name: '가/하나.jpg', data: plainJpeg },
        { name: '가/변조.jpg', data: plainJpeg, crc: 1 },
      ])
    )
  );
  await page
    .getByRole('button', { name: ko.diskExplorer.searchAll })
    .click({ timeout: 60_000 });
  const panel = page.getByRole('region', { name: ko.diskExplorer.searchAll });
  await choose(
    panel.getByRole('combobox', { name: ko.diskExplorer.kind }),
    ko.diskExplorer.kindPicture
  );
  await panel.getByRole('gridcell', { name: '하나.jpg' }).dblclick();
  await expect(page.getByRole('img', { name: '하나.jpg' })).toBeVisible();
  await panel.getByRole('gridcell', { name: /변조\.jpg/ }).dblclick();
  await expect(page.getByRole('img', { name: '변조.jpg' })).toBeVisible();
  await expect(view(page)).toContainText(ko.diskExplorer.suspect);
});

test('끝부분이 없는 사진은 보이는 데까지 보이고 그렇다고 알림', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(
    page,
    file('일부.jpg', plainJpeg.subarray(0, plainJpeg.length - 2))
  );
  await button(page, f.preview).click();
  await expect(picture(page)).toBeVisible();
  await expect(view(page)).toContainText(t.cut);
  await openFile(page, file('온전.jpg', plainJpeg));
  await expect(page.getByRole('img', { name: '온전.jpg' })).toBeVisible();
  await expect(view(page)).not.toContainText(t.cut);
});

test('좁은 화면에서도 미리 보기', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ko');
  await openFile(page, file('메신저.jpg', plainJpeg));
  await button(page, f.preview).click();
  await expect(picture(page)).toBeVisible();
});
