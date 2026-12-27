/** 실행 파일의 분석을 가운데에서: 헥스와 나란히, 왼쪽 칸과 겹치지 않게 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import peInfo from '../../src/locales/ko/peInfo/peInfo.json';
import { buildPe } from '../fixtures/pe';
import {
  EXIF_MAKE,
  FIXTURES,
  openFile,
  PNG_TEXT,
  selectedOffset,
} from './helpers';

const f = ko.fileAnalysis;
const v = ko.centerView;
const d = ko.diskExplorer;
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const exe = { name: 'tiny.exe', mimeType: '', buffer: buildPe() };

test('실행 파일: 부분을 골라 보고, 위치를 누르면 헥스로, 헥스와 함께도 봄', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, exe);
  const pane = page.getByRole('region', { name: f.title });
  const hex = page.getByTestId('hex-viewer');
  await expect(pane).toContainText('PE32', { timeout: 60_000 });
  await expect(hex).toBeVisible();
  // 왼쪽 칸에는 탐색기와 파일 정보만
  // (왼쪽 정보 칸에 있으면 접는 줄이라 aria-expanded가 있음)
  const left = page.getByRole('button', {
    name: peInfo.groups.sections,
    exact: true,
    expanded: true,
  });
  await expect(left).toHaveCount(0);
  // 없는 부분은 메뉴에도 없음
  await expect(button(page, f.imports)).toHaveCount(0);

  // 분석만 넓게 보다가 위치를 누르면 헥스로, 다시 누르면 보던 부분
  await button(page, v.together).click();
  await expect(hex).toBeHidden();
  await button(page, f.sections).click();
  await expect(pane).toContainText('.text');
  await pane.getByRole('button', { name: peInfo.jumpToOffset }).click();
  await expect(hex).toBeVisible();
  await expect(pane).toHaveCount(0);
  await expect.poll(() => selectedOffset(page)).toBe(0x200);
  await button(page, f.sections).click();
  await expect(pane).toContainText('.text');
  // 함께 보면 위치를 눌러도 분석이 그대로
  await button(page, v.together).click();
  await pane.getByRole('button', { name: peInfo.jumpToOffset }).click();
  await expect(hex).toBeVisible();
  await expect(pane).toContainText('.text');
});

test('사진: 썸네일은 왼쪽, 태그·지도·구조는 가운데, 텍스트만 있는 PNG는 그 부분만, 분석할 것이 없으면 헥스만', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.jpeg);
  const pane = page.getByRole('region', { name: f.title });
  await expect(pane).toContainText(EXIF_MAKE);
  await expect(
    page.getByText(ko.exifThumbnail.title, { exact: true })
  ).toBeVisible();
  // 좌표가 없는 사진에는 지도도 없음
  await expect(button(page, f.map)).toHaveCount(0);
  await button(page, f.structure).click();
  await expect(pane).toContainText(ko.ifdInfo.ifdTagCount);
  await expect(pane).not.toContainText(EXIF_MAKE);

  await openFile(page, FIXTURES.png);
  await expect(pane).toContainText(PNG_TEXT);
  await expect(button(page, f.tags)).toHaveCount(0);

  await openFile(page, {
    name: 'a.bin',
    mimeType: '',
    buffer: Buffer.from([1, 2, 3, 4]),
  });
  await expect(page.getByTestId('hex-viewer')).toBeVisible();
  await expect(pane).toHaveCount(0);
  await expect(button(page, v.hex)).toHaveAttribute('aria-pressed', 'true');

  // 헥스 줄은 어떤 파일이든 같은 자리에 (넘겨 볼 때 화면이 오르내리지 않게)
  const top = async () => (await button(page, v.hex).boundingBox())!.y;
  const at = await top();
  await openFile(page, exe);
  await expect(button(page, f.summary)).toBeVisible({ timeout: 60_000 });
  expect(await top()).toBe(at);
  for (const name of ['sample.jpg', 'sample.png', 'a.bin']) {
    await page.getByRole('tab', { name }).click();
    await expect(page.getByRole('tab', { name, selected: true })).toBeVisible();
    expect(await top()).toBe(at);
  }
});

test('이미지에서 연 파일: 목록은 그대로, 아래에서 헥스와 분석을 오가고 보던 부분을 기억', async ({
  page,
}) => {
  // disk.img의 사진 자리에 실행 파일을 넣음
  const image = Buffer.from(readFileSync(FIXTURES.disk));
  const at = image.indexOf('IMG_0001JPG');
  image.write('TINY    EXE', at, 'latin1');
  image.writeUInt32LE(exe.buffer.length, at + 28);
  exe.buffer.copy(image, image.indexOf(Buffer.from([0xff, 0xd8, 0xff])));
  await page.goto('/ko');
  await openFile(page, { name: 'disk.img', mimeType: '', buffer: image });
  await page
    .getByRole('treeitem', { name: 'DCIM', exact: true })
    .click({ timeout: 60_000 });
  const list = page.getByRole('grid', { name: d.fileList });
  await list.getByRole('row', { name: 'TINY.EXE' }).dblclick();
  const pane = page.getByRole('region', { name: f.title });
  // 위에는 목록 그대로, 아래에서 헥스와 분석을 오감
  await expect(button(page, f.summary)).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('hex-viewer')).toBeVisible();
  await button(page, f.sections).click();
  await expect(pane).toContainText('.text');
  await expect(list).toBeVisible();
  await expect(page.getByTestId('hex-viewer')).toBeHidden();
  // 위치를 누르면 이 파일만 헥스로, 보던 부분은 그대로 기억
  await pane.getByRole('button', { name: peInfo.jumpToOffset }).first().click();
  await expect(page.getByTestId('hex-viewer')).toBeVisible();
  await expect(pane).toHaveCount(0);
  await button(page, f.sections).click();
  // 다른 파일(분석할 것이 없음)을 보고 와도 보던 부분
  await page.getByRole('treeitem', { name: 'readme.txt', exact: true }).click();
  await expect(page.getByTestId('hex-viewer')).toBeVisible();
  await expect(pane).toHaveCount(0);
  await page.getByRole('tab', { name: 'TINY.EXE' }).click();
  await expect(pane).toContainText('.text');
});

test('좁은 화면에서는 분석이 정보 칸에', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ko');
  await openFile(page, exe);
  await expect(
    page.getByRole('button', {
      name: peInfo.groups.sections,
      exact: true,
      expanded: true,
    })
  ).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole('region', { name: f.title })).toHaveCount(0);

  // 텍스트 청크만 있는 PNG: 빈 썸네일·지도·Exif 묶음을 늘어놓지 않음
  await openFile(page, FIXTURES.png);
  await expect(
    page.getByRole('button', { name: ko.textChunksViewer.textChunks })
  ).toBeVisible();
  for (const title of [
    ko.exifThumbnail.title,
    ko.map.title,
    ko.exifInfo.title,
    ko.exifTagsInfo.title,
  ])
    await expect(page.getByRole('button', { name: title })).toHaveCount(0);
});

test('분석과 헥스를 함께: 내용이 짧으면 바로 아래가 헥스이고 사이의 선은 하나, 길면 정한 높이까지', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, exe);
  const pane = page.getByRole('region', { name: f.title });
  await expect(pane).toContainText('PE32', { timeout: 60_000 });
  const hex = page.getByTestId('hex-viewer');
  /** 마지막 줄 아래의 빈 자리, 칸과 헥스 사이, 칸 안에서 아래에 그은 선의 수 */
  const layout = async () => {
    const top = (await hex.boundingBox())!.y;
    return pane.evaluate((el, hexTop) => {
      const box = el.getBoundingClientRect();
      const rows = [...el.querySelectorAll('*')].filter(
        (e) => !e.children.length && e.textContent
      );
      const last = Math.max(
        ...rows.map((e) => e.getBoundingClientRect().bottom)
      );
      const lines = [el, ...el.querySelectorAll('*')].filter(
        (e) =>
          parseFloat(getComputedStyle(e).borderBottomWidth) > 0 &&
          e.getBoundingClientRect().bottom > last
      );
      return {
        blank: box.bottom - last,
        gap: Math.round(hexTop - box.bottom),
        lines: lines.length,
        height: box.height,
      };
    }, top);
  };
  await button(page, f.signing).click();
  const short = await layout();
  expect(short.blank).toBeLessThan(20);
  expect(short.gap).toBe(0);
  expect(short.lines).toBe(1);
  // 긴 내용은 칸 안에서 스크롤
  await button(page, f.headers).click();
  const long = await layout();
  expect(long.gap).toBe(0);
  expect(long.height).toBeLessThan(360);
});
