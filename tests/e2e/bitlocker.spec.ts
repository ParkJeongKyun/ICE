/** BitLocker 볼륨: 암호나 복구 키로 풀어 안의 파일을 보고, 풀 수 없는 볼륨이면 이유를 알림 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import {
  lockPartition,
  PASSWORD,
  RECOVERY,
  RECOVERY_ID,
  type BitLockerOptions,
} from '../fixtures/bitlocker';
import { FIXTURES, openFile } from './helpers';

const t = ko.diskExplorer;
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const node = (page: Page, name: string) =>
  page.getByRole('treeitem', { name, exact: true });
const dialog = (page: Page) => page.getByRole('dialog', { name: /잠금 해제$/ });
const unlocked = 'ICETEST · FAT12 (BitLocker)';
const locked = `${t.partition.replace('{index}', '1')} · ${t.encryptedVolume} (BitLocker)`;

/** disk.img의 첫 파티션(FAT12)을 잠근 것 */
function image(options?: BitLockerOptions) {
  const disk = readFileSync(FIXTURES.disk);
  const [start, size] = [454, 458].map((at) => disk.readUInt32LE(at) * 512);
  return {
    name: 'locked.img',
    mimeType: '',
    buffer: lockPartition(disk, start, size, options),
  };
}
async function open(page: Page, options?: BitLockerOptions) {
  await page.goto('/ko');
  await openFile(page, image(options));
  await expect(node(page, locked)).toBeVisible({ timeout: 60_000 });
  await tree(page).getByRole('button', { name: t.unlock }).first().click();
}
const tree = (page: Page) => page.getByRole('tree', { name: t.title });
async function enter(page: Page, key: string) {
  const field = dialog(page).getByRole('textbox');
  await expect(field).toBeEditable();
  await field.fill(key);
  await field.press('Enter');
}

test('암호로 풀면 폴더가 보이고, 파일·내용 검색·보고서까지 이어짐', async ({
  page,
}) => {
  await open(page);
  await expect(dialog(page)).toContainText(RECOVERY_ID);
  await expect(dialog(page).getByRole('textbox')).toBeFocused();
  await enter(page, '틀린 암호');
  await expect(dialog(page)).toContainText(t.unlockStates.wrong);
  await enter(page, PASSWORD);
  await expect(dialog(page)).toHaveCount(0);
  await expect(node(page, unlocked)).toHaveAttribute('aria-expanded', 'true');
  // 초점은 탐색기에 남음
  await expect(tree(page).locator(':focus')).toHaveCount(1);

  await node(page, 'readme.txt').click();
  await expect(page.getByRole('tab', { name: /readme\.txt/ })).toBeVisible();

  // 파일 안이 아닌 자리도 이미지 탭(암호화된 채)으로 보내지 않고 미리보기로
  await page.getByRole('button', { name: t.searchAll }).click();
  const panel = page.getByRole('region', { name: t.searchAll });
  await panel.getByRole('button', { name: t.contents, exact: true }).click();
  const input = page.getByRole('searchbox', { name: t.contentSearch });
  const row = panel.getByRole('row').filter({
    has: page.getByRole('gridcell'),
  });
  await input.fill('ICE disk image test');
  await input.press('Enter');
  await expect(row).toHaveCount(1);
  await expect(row).toContainText('/readme.txt');
  await input.fill('ICETEST');
  await input.press('Enter');
  await expect(row.first()).toBeVisible();
  const tabs = page.getByRole('tab', { name: /locked\.img/ });
  await row.first().dblclick();
  await expect(panel.locator('pre')).toContainText('ICETE');
  await expect(tabs).toHaveAttribute('aria-selected', 'false');
});

test('복구 키로 풀고, 엔진이 다시 시작돼도 풀린 채로', async ({ page }) => {
  type Disk = { disk?: [Worker, number] };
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
  });
  await open(page);
  // 빈칸으로 나누어 적어도
  await enter(page, RECOVERY.replaceAll('-', ' '));
  await expect(node(page, unlocked)).toBeVisible();
  await expect(node(page, unlocked)).toHaveAttribute(
    'title',
    new RegExp(t.unlockedBy.recovery)
  );

  // 세션을 닫아 워커가 다시 시작된 것처럼
  await page.evaluate(() => {
    const [worker, session] = (window as unknown as Disk).disk!;
    worker.postMessage({ type: 'DISK_CLOSE', id: 'drop', session });
  });
  await node(page, 'DCIM').click();
  await expect(node(page, 'IMG_0001.JPG')).toBeVisible();
  await expect(node(page, unlocked)).toBeVisible();

  // 보고서에 푼 방법이 남음
  await page.getByRole('tab', { name: ko.tools.notes, exact: true }).click();
  await node(page, 'IMG_0001.JPG').click();
  await button(page, ko.bookmarks.addFile).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    button(page, ko.bookmarks.exportHtml).click(),
  ]);
  const html = readFileSync(await download.path(), 'utf8');
  expect(html).toContain(t.unlocked);
  expect(html).toContain(`${unlocked}: ${t.unlockedBy.recovery}`);
  expect(html).not.toContain(RECOVERY.slice(0, 13));
});

test('보호가 일시 중지된 볼륨은 키 없이 열리고, 열 수 없는 볼륨은 이유를 알림', async ({
  page,
}) => {
  await open(page, { clearKey: true });
  await expect(node(page, unlocked)).toBeVisible();
  await expect(dialog(page)).toHaveCount(0);

  await open(page, { usedOnly: 'broken' });
  await expect(dialog(page)).toContainText(t.unlockStates.usedOnly);
  await expect(dialog(page).getByRole('textbox')).toHaveCount(0);
  await dialog(page).getByRole('button', { name: ko.common.close }).click();
  await expect(node(page, locked)).toBeVisible();
});

test('사용 중인 공간만 암호화한 볼륨: 열고, 삭제된 파일과 검색 결과에 주의를 표시', async ({
  page,
}) => {
  await open(page, { usedOnly: true });
  await enter(page, PASSWORD);
  await expect(node(page, unlocked)).toBeVisible();
  await expect(tree(page)).toContainText(t.mixedVolume);
  await expect(
    tree(page).getByRole('treeitem', { name: /_LD\.TXT/ })
  ).toHaveAttribute('title', new RegExp(t.doubtHints.mixed.slice(0, 20)));
  await expect(node(page, 'readme.txt')).not.toHaveAttribute(
    'title',
    new RegExp(t.doubt)
  );

  await page.getByRole('button', { name: t.searchAll }).click();
  const panel = page.getByRole('region', { name: t.searchAll });
  await panel.getByRole('button', { name: t.contents, exact: true }).click();
  const input = page.getByRole('searchbox', { name: t.contentSearch });
  await input.fill('ICE disk image test');
  await input.press('Enter');
  await expect(panel).toContainText('/readme.txt');
  await expect(panel).toContainText(
    t.contentMixed.replace('{names}', unlocked)
  );
});

test.describe('휴대폰', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('줄을 눌러도 창이 뜨고, 창이 화면 안에 들어옴', async ({ page }) => {
    await page.goto('/ko');
    await openFile(page, image());
    await node(page, locked).tap({ timeout: 60_000 });
    const box = (await dialog(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
    await dialog(page).getByRole('textbox').fill(PASSWORD);
    await dialog(page).getByRole('button', { name: t.unlock }).tap();
    await expect(dialog(page)).toHaveCount(0);
    await expect(node(page, unlocked)).toBeVisible();
  });
});
