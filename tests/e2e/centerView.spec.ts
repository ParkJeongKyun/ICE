/** 가운데 화면이 보던 상태를 지키는지: 언어 변경, 이미지 제거, 가렸다 다시 보기, 휴대폰의 Ctrl+F */
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import en from '../../src/locales/en/translation.json';
import ko from '../../src/locales/ko/translation.json';
import { buildPe } from '../fixtures/pe';
import { FIXTURES, confirmRemove, openFile, selectedOffset } from './helpers';

const d = ko.diskExplorer;
const v = ko.centerView;
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const node = (page: Page, name: string) =>
  page
    .getByRole('tree', { name: d.title })
    .getByRole('treeitem', { name, exact: true });
const exe = { name: 'tiny.exe', mimeType: '', buffer: buildPe() };

/** disk.img의 사진 자리에 실행 파일을 넣음 */
function diskWithExe() {
  const image = Buffer.from(readFileSync(FIXTURES.disk));
  const at = image.indexOf('IMG_0001JPG');
  image.write('TINY    EXE', at, 'latin1');
  image.writeUInt32LE(exe.buffer.length, at + 28);
  exe.buffer.copy(image, image.indexOf(Buffer.from([0xff, 0xd8, 0xff])));
  return { name: 'disk.img', mimeType: '', buffer: image };
}

test('언어를 바꿔도 보던 분석과 나눈 모양 그대로 (열어 둔 이미지의 목록으로 바뀌지 않음)', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.disk);
  await expect(page.getByRole('grid', { name: d.fileList })).toBeVisible({
    timeout: 60_000,
  });
  await openFile(page, exe);
  await expect(
    page.getByRole('region', { name: ko.fileAnalysis.title })
  ).toContainText('PE32', { timeout: 60_000 });
  // 분석만 넓게
  await button(page, v.together).click();
  await expect(page.getByTestId('hex-viewer')).toBeHidden();

  await button(page, ko.settings.title).click();
  await button(page, 'Switch to English').click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(
    page.getByRole('region', { name: en.fileAnalysis.title })
  ).toContainText('PE32');
  await expect(
    page.getByRole('grid', { name: en.diskExplorer.fileList })
  ).toHaveCount(0);
  await expect(page.getByTestId('hex-viewer')).toBeHidden();
});

test('이미지를 탐색기에서 닫으면 이미지와 꺼내 둔 파일의 탭도 닫히고, 다른 파일은 남음', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, diskWithExe());
  await node(page, 'DCIM').click({ timeout: 60_000 });
  await node(page, 'TINY.EXE').click();
  await button(page, ko.fileAnalysis.summary).click();
  const pane = page.getByRole('region', { name: ko.fileAnalysis.title });
  await expect(pane).toContainText('PE32');

  // 디스크 칸을 접었다가 이미 고른 폴더를 다시 눌러도 접히지 않고 목록이 보임
  await button(page, v.diskFold).click();
  await node(page, 'DCIM').click();
  await expect(page.getByRole('grid', { name: d.fileList })).toBeVisible();
  await expect(node(page, 'TINY.EXE')).toBeVisible();

  await openFile(page, FIXTURES.png);
  await page.getByRole('tab', { name: 'TINY.EXE' }).click();
  await expect(pane).toContainText('PE32');
  await page
    .getByRole('treeitem', { name: /disk\.img/ })
    .first()
    .hover();
  await button(page, d.remove).first().click();
  // 취소하거나 Esc를 누르면 그대로
  const ask = page.getByRole('dialog', {
    name: /disk\.img.+탐색기에서 제거할까요/,
  });
  await expect(ask).toContainText('탭 2개');
  await ask.getByRole('button', { name: ko.common.cancel }).click();
  await expect(ask).toHaveCount(0);
  await button(page, d.remove).first().click();
  await page.keyboard.press('Escape');
  await expect(ask).toHaveCount(0);
  await expect(pane).toContainText('PE32');
  await button(page, d.remove).first().click();
  await confirmRemove(page);
  // 남은 PNG의 분석만
  await expect(pane).not.toContainText('PE32');
  await expect(button(page, d.files)).toHaveCount(0);
  const tabs = page
    .getByRole('tablist', { name: ko.common.openFiles })
    .getByRole('tab');
  await expect(tabs).toHaveCount(1);
  await expect(tabs).toHaveAttribute('aria-selected', 'true');
  await expect(tabs).toContainText(basename(FIXTURES.png));
});

test('찾기 창을 가렸다 다시 보아도 고른 줄과 스크롤이 그대로', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.disk);
  const open = button(page, d.searchAll);
  await expect(open).toBeEnabled({ timeout: 60_000 });
  await open.click();
  const grid = page
    .getByRole('region', { name: d.searchAll })
    .getByRole('grid');
  await expect(grid.getByRole('row').nth(5)).toBeVisible();
  await grid.focus();
  await page.keyboard.press('End');
  const top = () => grid.evaluate((el) => el.scrollTop);
  const chosen = () => grid.getAttribute('aria-activedescendant');
  await expect.poll(top).toBeGreaterThan(1000);
  const before = [await top(), await chosen()];
  await button(page, v.diskFold).click();
  await expect(grid).toBeHidden();
  await button(page, v.diskOpen).click();
  await expect(grid).toBeVisible();
  // 펼치면 두 칸이라 목록이 낮아짐: 앞과 같은 높이로
  await button(page, v.fileFold).click();
  await expect.poll(async () => [await top(), await chosen()]).toEqual(before);
});

test('분석만 보다가 선택 창에서 위치를 정하면 헥스 뷰어가 보이고, 가렸다 보아도 그 자리', async ({
  page,
}) => {
  const size = 1 << 20;
  // 큰 실행 파일: 분석만 보기가 있는 탭
  const pe = buildPe();
  await page.goto('/ko');
  await openFile(page, {
    name: 'big.exe',
    mimeType: '',
    buffer: Buffer.concat([pe, Buffer.alloc(size - pe.length, 'ab')]),
  });
  const hex = page.getByTestId('hex-viewer');
  await expect(hex).toBeVisible();
  const offset = page.getByPlaceholder(ko.offsetNavigator.hexPlaceholder);
  await offset.fill('10');
  await offset.press('Enter');
  await button(page, v.together).click();
  await expect(hex).toBeHidden();

  await button(page, ko.selectionEditor.title).click();
  const dialog = page.getByRole('dialog', { name: ko.selectionEditor.title });
  await dialog
    .getByRole('textbox')
    .first()
    .fill((size - 4).toString(16));
  await dialog.getByRole('textbox').first().press('Enter');
  await expect(hex).toBeVisible();
  await expect.poll(() => selectedOffset(page)).toBe(size - 4);

  // 파일 끝: 아래에 빈 줄 없이 스크롤바가 끝에 닿음
  const gap = async () => {
    const [bar, thumb] = await Promise.all([
      page.getByTestId('hex-scrollbar').boundingBox(),
      page.getByTestId('hex-scrollbar-thumb').boundingBox(),
    ]);
    return bar && thumb
      ? Math.abs(bar.y + bar.height - thumb.y - thumb.height)
      : 1000;
  };
  await expect.poll(gap).toBeLessThan(3);
  const thumbTop = async () =>
    (await page.getByTestId('hex-scrollbar-thumb').boundingBox())?.y;
  // 가운데로 갔다가 가렸다 보아도 그 자리
  await offset.fill('80000');
  await offset.press('Enter');
  await expect.poll(gap).toBeGreaterThan(50);
  const before = await thumbTop();
  await button(page, ko.fileAnalysis.summary).click();
  await expect(hex).toBeHidden();
  await button(page, v.hex).click();
  await expect.poll(thumbTop).toBeCloseTo(before!, 0);
});

test('휴대폰: 정보 칸을 보다가 헥스에서 Ctrl+F를 누르면 검색 칸으로', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ko');
  await openFile(page, FIXTURES.jpeg);
  const hex = page.getByTestId('hex-viewer');
  await expect(hex).toBeVisible();
  await hex.focus();
  await page.keyboard.press('Control+f');
  await expect(
    page.getByRole('textbox', { name: ko.searcher.searchLabel })
  ).toBeFocused();
});

test('긴 목록 아래쪽 파일을 열어 목록이 낮아져도 연 파일이 보임', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.disk);
  await node(page, 'MANY').click({ timeout: 60_000 });
  const grid = page.getByRole('grid', { name: d.fileList });
  await expect(grid.getByRole('row').nth(5)).toBeVisible();

  // 보이는 것 중 맨 아래 줄을 엶
  const box = (await grid.boundingBox())!;
  const at = { x: box.x + 60, y: box.y + box.height - 40 };
  await page.mouse.click(at.x, at.y);
  const opened = grid.locator('[role=row][aria-selected=true]');
  const name = (await opened.getAttribute('aria-label'))!;
  await page.mouse.dblclick(at.x, at.y);
  await expect(page.getByTestId('hex-viewer')).toBeVisible();

  const row = grid.getByRole('row', { name, exact: true });
  await expect(row).toBeInViewport({ ratio: 0.9 });

  // 멀리 내려가 다른 곳을 보고 있었으면 그 자리 그대로
  await button(page, v.fileFold).click();
  await expect(page.getByTestId('hex-viewer')).toBeHidden();
  await grid.evaluate((e) => (e.scrollTop = 3000));
  await button(page, v.fileOpen).click();
  await expect(page.getByTestId('hex-viewer')).toBeVisible();
  expect(await grid.evaluate((e) => e.scrollTop)).toBe(3000);
});

test('낮은 창: 목록·분석·헥스를 함께 보아도 헥스가 몇 줄은 보이고 높이가 흔들리지 않음', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1100, height: 700 });
  await page.goto('/ko');
  await openFile(page, FIXTURES.disk);
  await page
    .getByRole('treeitem', { name: 'DCIM', exact: true })
    .click({ timeout: 60_000 });
  await page
    .getByRole('treeitem', { name: 'IMG_0001.JPG', exact: true })
    .click();
  await page
    .getByRole('button', { name: ko.fileAnalysis.tags, exact: true })
    .click();
  await page
    .getByRole('button', { name: ko.centerView.together, exact: true })
    .click();
  const canvas = page.getByTestId('hex-canvas');
  await expect(canvas).toBeVisible();
  // 1초 동안 매 프레임의 높이
  const heights = await canvas.evaluate(async (el) => {
    const seen: number[] = [];
    const end = performance.now() + 1000;
    while (performance.now() < end) {
      await new Promise(requestAnimationFrame);
      seen.push(Math.round(el.getBoundingClientRect().height));
    }
    return seen.slice(10);
  });
  expect(new Set(heights).size).toBe(1);
  expect(heights[0]).toBeGreaterThan(90);
  // 빈(투명한) 그림이 아님
  expect(
    await canvas.evaluate(
      (el: HTMLCanvasElement) =>
        el.getContext('2d')!.getImageData(5, el.height - 5, 1, 1).data[3]
    )
  ).toBe(255);
});

test('휴대폰: 이미지에서 연 파일은 그 파일만, 목록을 펼쳐 다른 파일을 열면 다시 그 파일만', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ko');
  await openFile(page, FIXTURES.disk);
  await page
    .getByRole('treeitem', { name: 'readme.txt', exact: true })
    .click({ timeout: 60_000 });
  const list = page.getByRole('grid', { name: ko.diskExplorer.fileList });
  const hex = page.getByTestId('hex-viewer');
  await expect(hex).toBeVisible();
  await expect(list).toBeHidden();
  expect((await hex.boundingBox())!.height).toBeGreaterThan(130);
  // 고를 것이 없는 휴대폰에서는 헥스 줄도 자리를 차지하지 않음
  await expect(button(page, v.hex)).toHaveCount(0);
  await page
    .getByRole('button', { name: ko.centerView.diskOpen, exact: true })
    .click();
  await expect(list).toBeVisible();
  // 폴더를 고르면 목록이 보이고, 파일을 열면 그 파일만
  await page.getByRole('treeitem', { name: 'DCIM', exact: true }).click();
  await list.getByRole('row', { name: 'IMG_0001.JPG' }).dblclick();
  await expect(
    page.getByRole('tab', { name: 'IMG_0001.JPG', selected: true })
  ).toBeVisible();
  await expect(list).toBeHidden();
  await expect(hex).toBeVisible();
  await page.getByRole('treeitem', { name: 'DCIM', exact: true }).click();
  await page.getByRole('treeitem', { name: 'MANY', exact: true }).click();
  await expect(list).toBeVisible();
});
