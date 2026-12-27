/** 북마크: 파일·범위 모으기, 메모, 보고서·CSV, 저장·불러오기, 다시 열기 */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import messages from '../../src/locales/ko/messages/messages.json';
import {
  confirmRemove,
  FIXTURES,
  closeTriggersLeavePrompt,
  ewfWithoutHash,
  openFile,
  presetConfig,
  selectedOffset,
} from './helpers';

const t = ko.bookmarks;
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const notesTab = (page: Page) =>
  page.getByRole('tab', { name: ko.tools.notes, exact: true });
const node = (page: Page, name: string) =>
  page.getByRole('treeitem', { name, exact: true });

async function exported(page: Page, name: string) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    button(page, name).click(),
  ]);
  return readFileSync(await download.path(), 'utf8');
}

test('파일과 범위를 북마크해 보고서로 만들고, 저장한 것을 불러와 다시 엶', async ({
  page,
}, testInfo) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.disk);
  await node(page, 'readme.txt').click();
  await expect(page.getByRole('tab', { name: /readme\.txt/ })).toBeVisible();

  await notesTab(page).click();
  await button(page, t.addFile).click();
  const items = page.getByRole('list', { name: t.title }).getByRole('listitem');
  await expect(items).toHaveCount(1);

  // 오프셋 4로 가서 한 바이트를 고르고 범위 북마크
  const input = page.getByPlaceholder(ko.offsetNavigator.hexPlaceholder);
  await input.fill('4');
  await input.press('Enter');
  await page.getByRole('button', { name: /선택 범위 북마크/ }).click();
  await expect(items).toHaveCount(2);
  await items.nth(1).getByLabel(t.note).fill('중요 <b>증거</b>');
  await page.getByLabel(t.caseName).fill('사건 1');

  const content = readFileSync(FIXTURES.disk);
  const at = content.indexOf('ICE disk image test\n');
  const sha256 = createHash('sha256')
    .update(content.subarray(at, at + 20))
    .digest('hex');

  const html = await exported(page, t.exportHtml);
  expect(html).toContain('사건 1');
  expect(html).toContain(sha256);
  expect(html).toContain('/readme.txt');
  expect(html).toContain('중요 &lt;b&gt;증거&lt;/b&gt;');
  expect(html).toContain('00000004  64');
  expect(html).toContain(ko.diskExplorer.noTimeZone);
  expect(html).toContain(t.noStoredHash);
  const csv = await exported(page, t.exportCsv);
  expect(csv.trim().split('\r\n')).toHaveLength(3);

  // 저장하고 새로 연 페이지에서 불러오기
  const saved = testInfo.outputPath('bookmarks.json');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    button(page, t.save).click(),
  ]);
  await download.saveAs(saved);
  await page.reload();
  await openFile(page, FIXTURES.disk);
  await expect(node(page, 'readme.txt')).toBeVisible();
  await notesTab(page).click();
  const load = page.getByLabel(t.load, { exact: true }).last();
  await load.setInputFiles(FIXTURES.jpeg);
  await expect(
    page.getByText(messages.BOOKMARKS_INVALID.title).filter({ visible: true })
  ).toBeVisible();
  await load.setInputFiles(saved);
  await expect(items).toHaveCount(2);

  // 같은 파일을 또 불러오면 늘지 않고, 이미지를 뺐다가 다시 열어도 북마크가 이어짐
  await load.setInputFiles(saved);
  await expect(
    page
      .getByText(t.alreadyHere.replace('{count}', '2'))
      .filter({ visible: true })
  ).toBeVisible();
  await expect(items).toHaveCount(2);
  await page
    .getByRole('button', { name: ko.diskExplorer.remove, exact: true })
    .click();
  await confirmRemove(page);
  await openFile(page, FIXTURES.disk);
  await expect(node(page, 'readme.txt')).toBeVisible();

  // 누르면 탐색기의 이미지에서 다시 열고 그 위치로
  await items
    .nth(1)
    .getByRole('button', { name: 'readme.txt', exact: true })
    .click();
  await expect(page.getByRole('tab', { name: /readme\.txt/ })).toBeVisible();
  await expect.poll(() => selectedOffset(page)).toBe(4);
});

test('탭을 닫은 파일의 북마크를 누르면 탐색기에 있는 파일을 다시 엶', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.jpeg);
  await notesTab(page).click();
  await button(page, t.addFile).click();
  const tab = page
    .getByRole('tablist', { name: ko.common.openFiles })
    .getByRole('tab');
  await tab.getByRole('button', { name: ko.common.close }).click();
  await expect(tab).toHaveCount(0);
  await notesTab(page).click();
  // 누르면 바로 열리므로 먼저 열라고 하지 않음
  await expect(
    page.getByText(t.openToJump.replace('{name}', 'sample.jpg'))
  ).toHaveCount(0);
  await button(page, 'sample.jpg').click();
  await expect(tab).toHaveCount(1);

  // 같은 파일은 두 번 담지 않음
  await notesTab(page).click();
  await button(page, t.addFile).click();
  await expect(
    page.getByText(messages.BOOKMARK_EXISTS.title).filter({ visible: true })
  ).toBeVisible();
  const items = page.getByRole('list', { name: t.title }).getByRole('listitem');
  await expect(items).toHaveCount(1);

  // 메모를 적은 북마크는 지우기 전에 물어봄
  await items.getByLabel(t.note).fill('중요');
  const remove = items.getByRole('button', { name: new RegExp(t.remove) });
  const dialog = page.getByRole('dialog', {
    name: t.removeTitle.replace('{name}', 'sample.jpg'),
  });
  await remove.click();
  await dialog.getByRole('button', { name: ko.common.cancel }).click();
  await expect(items).toHaveCount(1);
  // 닫으면 초점은 열었던 단추로
  await expect(remove).toBeFocused();
  await remove.click();
  await dialog.getByRole('button', { name: t.removeLeftover }).click();
  await expect(items).toHaveCount(0);
});

test('어디에도 저장하지 않은 북마크가 있으면 나갈 때 확인', async ({
  page,
}) => {
  await presetConfig(page, { notes: { autoSave: false } });
  await page.goto('/ko');
  await openFile(page, FIXTURES.jpeg);
  await notesTab(page).click();
  await button(page, t.addFile).click();
  await expect(page.getByText(t.hashing)).toHaveCount(0);
  await expect(button(page, t.exportHtml)).toBeEnabled();
  expect(await closeTriggersLeavePrompt(page)).toBe(true);
});

test.describe('사건 메모창', () => {
  const windowOf = (page: Page) => page.getByRole('dialog', { name: t.memo });
  const toggle = (page: Page) => page.locator('#case-memo-button');

  test('파일 없이 적고, 시각과 위치를 넣고, 저장한 것을 불러와 이어 씀', async ({
    page,
  }, testInfo) => {
    await page.goto('/ko');
    await toggle(page).click();
    const box = windowOf(page);
    const memo = box.getByRole('textbox', { name: t.memo });
    await expect(memo).toBeFocused();
    await expect(button(page, t.insertPlace)).toBeDisabled();
    await expect(box.getByText(t.unsaved)).toHaveCount(0);

    await page.keyboard.type('USB를 먼저 확인');
    await expect(box.getByText(t.stored)).toBeVisible();
    await button(page, t.insertTime).click();
    await expect(memo).toBeFocused();
    await page.keyboard.type('<b>끝</b>');
    await expect(memo).toHaveValue(
      /^USB를 먼저 확인\n\[\d{4}-\d{2}-\d{2} .+\] <b>끝<\/b>$/
    );

    // 메모창을 띄운 채 파일을 열어 고른 위치를 넣고, 실행 취소도 됨
    await openFile(page, FIXTURES.jpeg);
    const offset = page.getByPlaceholder(ko.offsetNavigator.hexPlaceholder);
    await offset.fill('4');
    await offset.press('Enter');
    const before = await memo.inputValue();
    await button(page, t.insertPlace).click();
    await expect(memo).toHaveValue(/sample\.jpg @ 4\(0x4\), 1바이트$/);
    await page.keyboard.press('ControlOrMeta+z');
    await expect(memo).toHaveValue(before);

    // 북마크 패널에는 첫 줄이 보이고, 보고서에도 들어감
    // (메모창에 가린 패널도 스크롤하면 나옴)
    const panel = notesTab(page);
    await panel.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await panel.click();
    await expect(
      page.getByText('USB를 먼저 확인', { exact: true })
    ).toBeVisible();
    await expect(button(page, t.exportCsv)).toBeDisabled();
    const html = await exported(page, t.exportHtml);
    expect(html).toContain('&lt;b&gt;끝&lt;/b&gt;');

    // 단축키로 저장
    await memo.focus();
    const saved = testInfo.outputPath('memo.json');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.keyboard.press('ControlOrMeta+s'),
    ]);
    await download.saveAs(saved);
    await expect(box.getByText(t.unchanged, { exact: true })).toBeVisible();
    // 저장 창에서 취소했을 수 있으므로 다시 저장할 수 있음
    await expect(
      box.getByRole('button', { name: t.save, exact: true })
    ).toBeEnabled();

    await page.reload();
    await toggle(page).click();
    await memo.fill('새 메모');
    await box.locator('input[type=file]').setInputFiles(saved);
    await expect(memo).toHaveValue(`새 메모\n\n${before}`);
    // 브라우저에 저장되므로 나갈 때 묻지 않음 (저장은 잠시 뒤에)
    await page.waitForFunction(() =>
      Object.values({ ...localStorage }).some((v) => v.includes('새 메모'))
    );
    expect(await closeTriggersLeavePrompt(page)).toBe(false);
  });

  test('끌어 옮기고 크기를 바꾼 자리를 기억하고, Esc로 닫음', async ({
    page,
  }) => {
    await page.goto('/ko');
    await toggle(page).click();
    const box = windowOf(page);
    const start = (await box.boundingBox())!;
    const drag = async (x: number, y: number, dx: number, dy: number) => {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx, y + dy, { steps: 4 });
      await page.mouse.up();
    };
    await drag(start.x + 80, start.y + 16, -200, -100);
    await drag(start.x - 200, start.y - 100, -60, -40);
    const end = {
      x: start.x - 260,
      y: start.y - 140,
      width: start.width + 60,
      height: start.height + 40,
    };
    expect(await box.boundingBox()).toEqual(end);

    await box.getByRole('textbox', { name: t.memo }).fill('메모');
    await page.keyboard.press('Escape');
    await expect(box).toBeHidden();
    await expect(page.locator('#case-memo-button')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(box.getByRole('textbox', { name: t.memo })).toHaveValue(
      '메모'
    );

    await page.keyboard.press('Escape');
    page.on('dialog', (d) => d.accept());
    await page.reload();
    await toggle(page).click();
    expect(await box.boundingBox()).toEqual(end);
  });

  test('휴대폰에서도 화면 안에 들어오고 단추가 가려지지 않음', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/ko');
    await toggle(page).click();
    const box = (await windowOf(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
    expect(box.y).toBeGreaterThan(0);
    expect(box.height).toBeLessThan(844 / 2);
    await expect(button(page, t.save)).toBeInViewport();
  });
});

test('보고서의 무결성 검증: 할 수 있는데 하지 않은 것과 비교할 해시가 없는 것을 구별', async ({
  page,
}) => {
  await page.goto('/ko');
  const verifyRow = async () => {
    const html = await exported(page, t.exportHtml);
    return [...html.matchAll(/<tr>.*?<\/tr>/gs)]
      .map(([row]) => row.replace(/<[^>]+>/g, ' ').trim())
      .filter((row) => row.startsWith(ko.diskExplorer.verify));
  };
  await openFile(page, FIXTURES.ewf);
  await expect(node(page, '$Extend')).toBeVisible({ timeout: 60_000 });
  await notesTab(page).click();
  await button(page, t.addFile).click();
  expect(await verifyRow()).toEqual([
    expect.stringMatching(new RegExp(`${t.notVerified}$`)),
  ]);
  await openFile(page, ewfWithoutHash());
  await expect(page.getByText(ko.diskExplorer.verifyNoHash)).toBeVisible({
    timeout: 60_000,
  });
  const rows = await verifyRow();
  expect(rows).toHaveLength(2);
  expect(rows[0]).not.toContain(t.noStoredHash);
  expect(rows[1]).toContain(t.noStoredHash);

  // 지워진 파일을 찾지 않는 파일시스템이면 그렇다고 적음 (NTFS만 있을 때는 없음)
  const skipped = ko.diskExplorer.noDeletedIn.replace('{names}', '');
  expect(await exported(page, t.exportHtml)).not.toContain(skipped);
  const buffer = gunzipSync(readFileSync('tests/fixtures/hfs.img.gz'));
  await openFile(page, { name: 'mac.img', mimeType: '', buffer });
  await expect(
    page.getByRole('treeitem', { name: /HFS\+/ }).first()
  ).toBeVisible({ timeout: 60_000 });
  expect(await exported(page, t.exportHtml)).toContain(skipped);
});
