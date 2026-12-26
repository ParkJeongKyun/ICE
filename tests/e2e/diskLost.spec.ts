/** 빠른 포맷한 FAT·exFAT 디스크의 빈 자리에서 옛 폴더와 파일 찾기 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import { formattedExfat } from '../fixtures/exfat';
import {
  checkPhotoAnalysis,
  FIXTURES,
  openFile,
  selectedOffset,
} from './helpers';

const t = ko.diskExplorer;
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const node = (page: Page, name: string) =>
  page
    .getByRole('tree', { name: t.title })
    .getByRole('treeitem', { name, exact: true });
const list = (page: Page) => page.getByRole('grid', { name: t.fileList });

/** disk.img의 첫 파티션(FAT12)을 빠른 포맷: FAT 표와 맨 위 폴더만 비움 */
function formatted() {
  const image = Buffer.from(readFileSync(FIXTURES.disk));
  const start = image.readUInt32LE(446 + 8) * 512;
  const boot = image.subarray(start);
  const reserved = boot.readUInt16LE(14) * 512;
  const table = boot.readUInt16LE(22) * 512;
  const root = reserved + boot[16] * table;
  for (let i = 0; i < boot[16]; i++)
    boot.fill(0, reserved + i * table + 3, reserved + (i + 1) * table);
  boot.fill(0, root, root + boot.readUInt16LE(17) * 32);
  return { name: 'formatted.img', mimeType: '', buffer: image };
}

test('포맷한 디스크: 지워진 폴더를 찾아 목록·찾기에 보이고, 열면 원래 내용', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, formatted());
  await expect(page.getByText(t.emptyRoot)).toBeVisible({ timeout: 60_000 });
  // 먼저 만든 전체 찾기의 결과에는 없음
  await button(page, t.search).click();
  const panel = page.getByRole('region', { name: t.searchAll });
  await expect(panel).toContainText(t.noMatch);
  await button(page, t.files).click();

  await button(page, t.lostStart).click();
  await expect(
    page.getByText(/삭제된 폴더 \d+개와 파일 \d+개를/)
  ).toBeVisible();
  await list(page).getByRole('row', { name: '$OrphanFiles' }).dblclick();
  const photo = list(page).getByRole('row', { name: /IMG_0001\.JPG/ });
  // DCIM의 이름은 맨 위 폴더와 함께 사라져 첫 클러스터의 번호로 나옴
  const original = readFileSync(FIXTURES.disk);
  const dcim = original.readUInt16LE(original.indexOf('DCIM       ') + 26);
  await list(page)
    .getByRole('row', { name: new RegExp(`folder_${dcim}\\b`) })
    .dblclick();
  await photo.dblclick();
  await expect(page.getByRole('tab', { name: /IMG_0001\.JPG/ })).toBeVisible();
  // 사진의 내용이 원래대로 분석됨
  await checkPhotoAnalysis(page);

  // 전체 찾기도 새로 읽음
  await button(page, t.search).click();
  await panel.getByRole('searchbox').first().fill('IMG_0001');
  await expect(
    panel.getByRole('row').filter({ has: page.getByRole('gridcell') })
  ).toHaveCount(1);

  // 내용에서 찾은 자리도 그 파일로
  await button(page, t.contents).click();
  const query = page.getByRole('searchbox', { name: t.contentSearch });
  await query.fill('E2E-CAMERA');
  await query.press('Enter');
  const hit = panel
    .getByRole('row')
    .filter({ has: page.getByRole('gridcell') });
  await expect(hit.first()).toContainText('IMG_0001.JPG');
  await hit.first().dblclick();
  await expect
    .poll(() => selectedOffset(page))
    .toBe(readFileSync(FIXTURES.jpeg).indexOf('E2E-CAMERA'));
});

test('포맷한 exFAT: 원래 이름의 폴더와 사진을 찾아 표시 없이 원래 내용으로 엶', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, formattedExfat(readFileSync(FIXTURES.jpeg)));
  await expect(page.getByText(t.emptyRoot)).toBeVisible({ timeout: 60_000 });
  await button(page, t.lostStart).click();
  await expect(page.getByText(/삭제된 폴더 2개와 파일 2개를/)).toBeVisible();
  for (const name of [/OrphanFiles/, /folder_10\b/, /여행 사진/])
    await list(page).getByRole('row', { name }).dblclick();
  const photo = list(page).getByRole('row', { name: /바다\.jpg/ });
  await expect(photo).not.toContainText(t.assumed);
  await photo.dblclick();
  await checkPhotoAnalysis(page);
});

test('파일이 있는 디스크: 안내 줄 없이 경로 줄에 단추만, 어느 폴더에서나 찾고 결과를 닫을 수 있음', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.disk);
  await expect(button(page, t.lostStart)).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText(t.lostAbout)).toHaveCount(0);
  await node(page, 'DCIM').click();
  await expect(
    list(page).getByRole('row', { name: 'IMG_0001.JPG', exact: true })
  ).toBeVisible();
  await button(page, t.lostStart).click();
  await expect(page.getByText(t.lostNone)).toBeVisible();
  // 다른 폴더로 가도 결과가 보이고, 단추는 결과 줄에만
  await node(page, 'ICETEST · FAT12').click();
  await expect(page.getByText(t.lostNone)).toBeVisible();
  await expect(button(page, t.lostStart)).toHaveCount(0);
  await expect(
    list(page).getByRole('row', { name: '$OrphanFiles' })
  ).toHaveCount(0);
  await button(page, t.lostHide).click();
  await expect(page.getByText(t.lostNone)).toHaveCount(0);
  await expect(button(page, t.lostStart)).toBeVisible();
});

test('포맷한 디스크: 안내 줄에서 찾고, 찾은 폴더로 바로 감', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, formatted());
  await expect(page.getByText(t.lostAbout)).toBeVisible({ timeout: 60_000 });
  // 단추는 안내 줄에 하나만
  await expect(button(page, t.lostStart)).toHaveCount(1);
  await button(page, t.lostStart).click();
  await button(page, t.lostOpen).click();
  await expect(
    list(page)
      .getByRole('row', { name: /folder_/ })
      .first()
  ).toBeVisible();
  await expect(button(page, t.lostOpen)).toHaveCount(0);
});

test('NTFS에는 단추가 없음 (지워진 폴더가 저절로 나옴)', async ({ page }) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.ewf);
  await expect(list(page).getByRole('row').nth(2)).toBeVisible({
    timeout: 60_000,
  });
  await expect(button(page, t.lostStart)).toHaveCount(0);
});

test('디스크 엔진이 다시 시작돼 찾은 것이 사라지면, 앞의 목록으로 내보내지 않고 다시 찾게', async ({
  page,
}) => {
  type Disk = { disk?: [Worker, number] };
  // 디스크 워커와 세션 번호를 알아 둠 (세션을 닫아 워커가 다시 시작된 것처럼)
  await page.addInitScript(() => {
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function (
      this: Worker,
      message: { session?: number },
      ...rest: []
    ) {
      if (message?.session)
        (window as unknown as Disk).disk = [this, message.session];
      return post.call(this, message, ...rest);
    };
    // 저장 창 대신 내려받기로
    Object.assign(window, { showSaveFilePicker: undefined });
  });
  await page.goto('/ko');
  await openFile(page, formatted());
  await expect(page.getByText(t.emptyRoot)).toBeVisible({ timeout: 60_000 });
  await button(page, t.lostStart).click();
  await expect(page.getByText(/삭제된 폴더 \d+개와/)).toBeVisible();
  await button(page, t.search).click();
  const panel = page.getByRole('region', { name: t.searchAll });
  await panel.getByRole('searchbox').first().fill('IMG_0001');
  const row = panel
    .getByRole('row')
    .filter({ has: page.getByRole('gridcell') });
  await expect(row).toHaveCount(1);
  await row.click({ modifiers: ['ControlOrMeta'] });

  await page.evaluate(() => {
    const [worker, session] = (window as unknown as Disk).disk!;
    worker.postMessage({ type: 'DISK_CLOSE', id: 'drop', session });
  });
  let saved = false;
  page.on('download', () => (saved = true));
  await panel.getByRole('button', { name: t.exportChosen }).click();
  await expect(panel).toContainText(t.noMatch);
  expect(saved).toBe(false);

  // 목록에서도 빠지고 다시 찾을 수 있음
  await button(page, t.files).click();
  await expect(page.getByText(t.emptyRoot)).toBeVisible();
  await button(page, t.lostStart).click();
  await expect(page.getByText(/삭제된 폴더 \d+개와/)).toBeVisible();
});

test('지워진 폴더를 찾는 동안 전체 찾기를 해도 읽지 못했다고 하지 않고 함께 나옴', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, formatted());
  await expect(page.getByText(t.emptyRoot)).toBeVisible({ timeout: 60_000 });
  await button(page, t.lostStart).click();
  await button(page, t.search).click();
  const panel = page.getByRole('region', { name: t.searchAll });
  await panel.getByRole('searchbox', { name: t.searchName }).fill('IMG_0001');
  await expect(panel.getByRole('row', { name: /IMG_0001/ })).toBeVisible();
  await expect(panel.getByText(t.scanFailed)).toHaveCount(0);
});
