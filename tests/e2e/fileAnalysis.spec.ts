/** 실행 파일의 분석을 가운데에서: 헥스와 나란히, 왼쪽 칸과 겹치지 않게 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import peInfo from '../../src/locales/ko/peInfo/peInfo.json';
import { buildPe } from '../fixtures/pe';
import { FIXTURES, openFile, presetConfig, selectedOffset } from './helpers';

const f = ko.fileAnalysis;
const v = ko.centerView;
const d = ko.diskExplorer;
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const exe = { name: 'tiny.exe', mimeType: '', buffer: buildPe() };

test('실행 파일: 부분을 골라 보고, 위치를 누르면 아래 헥스로, 헥스만 보면 왼쪽 칸에', async ({
  page,
}) => {
  await presetConfig(page, { engines: { pe: true } });
  await page.goto('/ko');
  await openFile(page, exe);
  const pane = page.getByRole('region', { name: f.pe });
  const hex = page.getByTestId('hex-viewer');
  await expect(pane).toContainText('PE32', { timeout: 60_000 });
  await expect(hex).toBeVisible();
  // 왼쪽 칸에는 겹쳐 보이지 않음
  const left = page.getByText(peInfo.groups.sections, { exact: true });
  await expect(left).toHaveCount(0);
  // 없는 부분은 메뉴에도 없음
  await expect(button(page, f.imports)).toHaveCount(0);

  await button(page, v.analysis).click();
  await expect(hex).toBeHidden();
  await button(page, f.sections).click();
  await expect(pane).toContainText('.text');
  await pane.getByRole('button', { name: peInfo.jumpToOffset }).click();
  await expect(hex).toBeVisible();
  await expect.poll(() => selectedOffset(page)).toBe(0x200);

  await button(page, v.hex).click();
  await expect(pane).toHaveCount(0);
  await expect(left).toBeVisible();
});

test('이미지에서 연 파일: 목록을 그대로 두고, 이 파일을 누르면 가운데에', async ({
  page,
}) => {
  // disk.img의 사진 자리에 실행 파일을 넣음
  const image = Buffer.from(readFileSync(FIXTURES.disk));
  const at = image.indexOf('IMG_0001JPG');
  image.write('TINY    EXE', at, 'latin1');
  image.writeUInt32LE(exe.buffer.length, at + 28);
  exe.buffer.copy(image, image.indexOf(Buffer.from([0xff, 0xd8, 0xff])));
  await presetConfig(page, { engines: { pe: true } });
  await page.goto('/ko');
  await openFile(page, { name: 'disk.img', mimeType: '', buffer: image });
  await page
    .getByRole('treeitem', { name: 'DCIM', exact: true })
    .click({ timeout: 60_000 });
  const list = page.getByRole('grid', { name: d.fileList });
  await list.getByRole('row', { name: 'TINY.EXE' }).dblclick();
  const pane = page.getByRole('region', { name: f.pe });
  // 분석은 왼쪽 칸, 가운데는 목록
  await expect(
    page.getByText(peInfo.groups.sections, { exact: true })
  ).toBeVisible();
  await expect(list).toBeVisible();
  await expect(pane).toHaveCount(0);

  await button(page, d.ownFile).click();
  await expect(pane).toContainText('PE32');
  await expect(list).toHaveCount(0);
  await button(page, d.files).click();
  await expect(list).toBeVisible();
  await expect(pane).toHaveCount(0);
});

test('좁은 화면에서는 분석이 정보 칸에', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await presetConfig(page, { engines: { pe: true } });
  await page.goto('/ko');
  await openFile(page, exe);
  await expect(
    page.getByText(peInfo.groups.sections, { exact: true })
  ).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole('region', { name: f.pe })).toHaveCount(0);
});
