/** 닫은 탭을 탐색기에서 다시 열기: 분석을 다시 하지 않고 보던 자리로 */
import { writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import {
  confirmRemove,
  EXIF_MAKE,
  FIXTURES,
  openFile,
  patternFile,
  presetConfig,
  selectedOffset,
} from './helpers';

const f = ko.fileAnalysis;
const node = (page: Page, name: string) =>
  page.getByRole('treeitem', { name, exact: true });
const tab = (page: Page, name: string) =>
  page
    .getByRole('tablist', { name: ko.common.openFiles })
    .getByRole('tab', { name });
const close = async (page: Page, name: string) => {
  await tab(page, name).getByRole('button').click();
  await expect(tab(page, name)).toHaveCount(0);
};
const part = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
async function goTo(page: Page, hex: string) {
  const input = page.getByPlaceholder(ko.offsetNavigator.hexPlaceholder);
  await input.fill(hex);
  await input.press('Enter');
  await expect.poll(() => selectedOffset(page)).toBe(parseInt(hex, 16));
}

/** 분석 워커에 보낸 분석 요청 수 */
async function countAnalysis(page: Page) {
  await page.addInitScript(() => {
    const counted = window as unknown as { analysed: number };
    counted.analysed = 0;
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function (...args: unknown[]) {
      if (JSON.stringify(args[0]).includes('"PROCESS_ANALYSIS"'))
        counted.analysed++;
      return post.apply(this, args as Parameters<typeof post>);
    };
  });
  return () =>
    page.evaluate(() => (window as unknown as { analysed: number }).analysed);
}

test('직접 연 파일: 다시 분석하지 않고 결과와 고른 자리 그대로, 제거했다 열면 새로 분석', async ({
  page,
}) => {
  const analysed = await countAnalysis(page);
  await page.goto('/ko');
  await openFile(page, FIXTURES.jpeg);
  const pane = page.getByRole('region', { name: f.title });
  await expect(pane).toContainText(EXIF_MAKE);
  await goTo(page, '1A4');
  expect(await analysed()).toBe(1);

  await close(page, 'sample.jpg');
  await node(page, 'sample.jpg').click();
  await expect(tab(page, 'sample.jpg')).toBeVisible();
  await expect(pane).toContainText(EXIF_MAKE);
  await expect.poll(() => selectedOffset(page)).toBe(0x1a4);
  await expect(page.getByText('image/jpeg')).toBeVisible();
  expect(await analysed()).toBe(1);

  await node(page, 'sample.jpg').hover();
  await part(page, ko.diskExplorer.remove).click();
  await confirmRemove(page);
  await openFile(page, FIXTURES.jpeg);
  await expect(pane).toContainText(EXIF_MAKE);
  expect(await analysed()).toBe(2);
  expect(await selectedOffset(page)).toBeNull();
});

test('이미지 안의 파일: 내용만 다시 꺼내고 분석과 자리는 그대로', async ({
  page,
}) => {
  const analysed = await countAnalysis(page);
  await page.goto('/ko');
  await openFile(page, FIXTURES.disk);
  await node(page, 'DCIM').click({ timeout: 60_000 });
  await node(page, 'IMG_0001.JPG').click();
  const tags = part(page, f.tags);
  await expect(tags).toBeVisible();
  await goTo(page, '1A4');
  const before = await analysed();

  await close(page, 'IMG_0001.JPG');
  await node(page, 'IMG_0001.JPG').click();
  await expect(tags).toBeVisible();
  await expect.poll(() => selectedOffset(page)).toBe(0x1a4);
  expect(await analysed()).toBe(before);
  await tags.click();
  await expect(page.getByRole('region', { name: f.title })).toContainText(
    EXIF_MAKE
  );
  // 다른 파일은 새로 분석
  await node(page, 'readme.txt').click();
  await expect(tab(page, 'readme.txt')).toBeVisible();
  expect(await analysed()).toBe(before + 1);
});

for (const bytes of [16, 8])
  test(`한 줄 ${bytes}바이트: 탭을 모두 닫았다 열어도 맨 윗줄이 같은 자리`, async ({
    page,
  }) => {
    await presetConfig(page, { ui: { bytesPerLine: bytes } });
    await page.goto('/ko');
    const path = patternFile(1024 * 1024);
    const name = path.split('/').pop()!;
    await openFile(page, path);
    await goTo(page, '8000');
    const canvas = page.getByTestId('hex-canvas');
    await canvas.hover();
    await page.mouse.wheel(0, 3000);
    // 맨 윗줄 첫 바이트를 눌러 그 자리를 읽음
    const topRow = async () => {
      const before = await selectedOffset(page);
      await expect
        .poll(async () => {
          await canvas.click({ position: { x: 105, y: 8 } });
          return selectedOffset(page);
        })
        .not.toBe(before);
      return (await selectedOffset(page))!;
    };
    await page.waitForTimeout(500);
    const seen = await topRow();
    expect(seen).toBeGreaterThan(0x8000);
    expect(seen % bytes).toBe(0);

    await close(page, name);
    await node(page, name).click();
    await expect(canvas).toBeVisible();
    await expect.poll(() => selectedOffset(page)).toBe(seen);
    // 다른 줄을 골랐다가 다시 맨 윗줄을 누르면 앞과 같은 자리
    await canvas.click({ position: { x: 105, y: 100 } });
    await expect.poll(() => selectedOffset(page)).toBeGreaterThan(seen);
    expect(await topRow()).toBe(seen);
  });

test('연 뒤에 디스크에서 바뀐 파일은 예전 분석을 보이지 않고 읽지 못했다고 알림', async ({
  page,
}, info) => {
  const path = info.outputPath('note.txt');
  writeFileSync(path, 'first');
  await page.goto('/ko');
  await openFile(page, path);
  await expect(tab(page, 'note.txt')).toBeVisible();
  await close(page, 'note.txt');
  writeFileSync(path, 'second, longer');
  await node(page, 'note.txt').click();
  await expect(page.getByRole('alert').first()).toBeVisible();
  await expect(tab(page, 'note.txt')).toHaveCount(0);
});
