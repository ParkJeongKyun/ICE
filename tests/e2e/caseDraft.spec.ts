/** 메모·북마크를 이 브라우저에 저장: 꺼졌다 다시 와도 이어서, 파일을 열기 전에도 보고서 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { chromium, expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import {
  FIXTURES,
  closeTriggersLeavePrompt,
  openFile,
  presetConfig,
  selectedOffset,
  storedCases as stored,
  waitForAppReady,
} from './helpers';

const t = ko.bookmarks;
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const notice = (page: Page) => page.getByRole('region', { name: t.leftover });
const items = (page: Page) =>
  page.getByRole('list', { name: t.title }).getByRole('listitem');
const memo = (page: Page) =>
  page
    .getByRole('dialog', { name: t.memo })
    .getByRole('textbox', { name: t.memo });
async function write(page: Page, text: string) {
  await page.locator('#case-memo-button').click();
  await memo(page).fill(text);
  await expect.poll(async () => (await stored(page)).join()).toContain(text);
}

test('꺼졌다 다시 오면 이어서: 파일이 없어도 보고서, 이미지를 열면 그 위치로', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.disk);
  await page.getByRole('treeitem', { name: 'readme.txt', exact: true }).click();
  await expect(page.getByRole('tab', { name: /readme\.txt/ })).toBeVisible();
  const offset = page.getByPlaceholder(ko.offsetNavigator.hexPlaceholder);
  await offset.fill('4');
  await offset.press('Enter');
  await page.getByRole('tab', { name: ko.tools.notes, exact: true }).click();
  await page.getByRole('button', { name: /선택 범위 북마크/ }).click();
  await items(page).getByLabel(t.note).fill('중요한 자리');
  await write(page, 'USB 확인');
  await expect(page.getByText(t.stored, { exact: true })).toBeVisible();
  await expect
    .poll(async () => (await stored(page)).join())
    .toMatch(/중요한 자리[\s\S]*sha256/);

  // 저절로 불러오지 않고 물어봄, 나중에 하면 다음에 다시
  await page.reload();
  await expect(notice(page)).toContainText(/북마크 1개 · 사건 메모/);
  await expect(items(page)).toHaveCount(0);
  await notice(page).getByRole('button', { name: ko.common.close }).click();
  await expect(notice(page)).toHaveCount(0);
  await page.reload();
  await notice(page).getByRole('button', { name: t.resume }).click();
  await expect(notice(page)).toHaveCount(0);

  // 연 파일이 없어도 북마크와 보고서
  await expect(items(page)).toHaveCount(1);
  await expect(items(page)).toContainText(
    t.openToJump.replace('{name}', 'disk.img')
  );
  await expect(items(page).getByLabel(t.note)).toHaveValue('중요한 자리');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    button(page, t.exportHtml).click(),
  ]);
  const html = readFileSync(await download.path(), 'utf8');
  expect(html).toContain('USB 확인');
  expect(html).toContain('/readme.txt');
  expect(html).toContain(t.importedHash);
  // 옮겨 온 뒤에는 하나만 남음
  await expect.poll(async () => (await stored(page)).length).toBe(1);

  // 같은 이미지를 열면 이어짐
  await openFile(page, FIXTURES.disk);
  await expect(
    page.getByRole('treeitem', { name: 'readme.txt', exact: true })
  ).toBeVisible({ timeout: 60_000 });
  await page.getByRole('tab', { name: ko.tools.notes, exact: true }).click();
  await expect(items(page)).not.toContainText('disk.img');
  await items(page)
    .getByRole('button', { name: 'readme.txt', exact: true })
    .click();
  await expect.poll(() => selectedOffset(page)).toBe(4);
});

test('다른 탭에서 쓰는 것은 남은 작업이 아니고, 지우기는 한 번 더 물어봄', async ({
  page,
  context,
}) => {
  await page.goto('/ko');
  await waitForAppReady(page);
  await write(page, '첫째 사건');
  const second = await context.newPage();
  await second.goto('/ko');
  await waitForAppReady(second);
  await write(second, '둘째 사건');
  await expect(notice(second)).toHaveCount(0);
  expect(await stored(second)).toHaveLength(2);

  await page.close();
  await second.reload();
  const parts = notice(second).getByRole('button', { name: t.removeLeftover });
  await expect(parts).toHaveCount(2);
  await parts.first().click();
  expect(await stored(second)).toHaveLength(2);
  await notice(second).getByRole('button', { name: t.removeSure }).click();
  await expect.poll(async () => (await stored(second)).length).toBe(1);
  await notice(second).getByRole('button', { name: t.resume }).click();
  await expect(memo(second)).toHaveValue('첫째 사건');
});

test('남은 작업이 여럿이어도 섞지 않고 바꿔 엶', async ({ page }) => {
  const draft = (name: string, at: number) =>
    JSON.stringify({
      format: 'ice-bookmarks',
      version: 1,
      case: { name, author: `${name} 담당`, memo: `${name} 메모` },
      at,
      dirty: true,
      bookmarks: [],
    });
  await page.addInitScript(
    (all) => {
      if (sessionStorage.getItem('made')) return;
      sessionStorage.setItem('made', '1');
      for (const [k, v] of all) localStorage.setItem(k, v);
    },
    [
      ['ice_case_a', draft('가', 2000)],
      ['ice_case_b', draft('나', 1000)],
    ]
  );
  await page.goto('/ko');
  await waitForAppReady(page);
  const resume = notice(page).getByRole('button', { name: t.resume });
  await expect(resume).toHaveCount(2);
  await resume.first().click();
  await expect(memo(page)).toHaveValue('가 메모');
  await memo(page).fill('가 메모 더');
  await resume.first().click();
  await expect(memo(page)).toHaveValue('나 메모');
  // 앞의 것은 이름·담당까지 그대로 남은 작업으로
  await expect(notice(page)).toContainText('가 · 사건 메모');
  const all = (await stored(page)).map((x) => JSON.parse(x).case);
  expect(all).toHaveLength(2);
  expect(all).toContainEqual({
    name: '가',
    author: '가 담당',
    memo: '가 메모 더',
  });
  expect(all).toContainEqual({
    name: '나',
    author: '나 담당',
    memo: '나 메모',
  });

  // 메모만 비우면 이름이 적힌 사건은 남음
  await memo(page).fill('');
  await expect
    .poll(async () => (await stored(page)).map((x) => JSON.parse(x).case.memo))
    .toContain('');
  expect(await stored(page)).toHaveLength(2);

  // 이름까지 모두 비우고 곧바로 바꾸면, 비운 것이 되살아나지 않음
  const box = page.getByRole('dialog', { name: t.memo });
  await box.getByLabel(t.caseName).fill('');
  await box.getByLabel(t.author).fill('');
  await resume.first().click();
  await expect(memo(page)).toHaveValue('가 메모 더');
  await page.waitForTimeout(500);
  expect((await stored(page)).map((x) => JSON.parse(x).case.name)).toEqual([
    '가',
  ]);
});

test('한 탭에서 저장을 끄면 다른 탭도 저장하지 않고 그렇다고 알림', async ({
  page,
  context,
}) => {
  await page.goto('/ko');
  await waitForAppReady(page);
  const second = await context.newPage();
  await second.goto('/ko');
  await waitForAppReady(second);
  await button(page, ko.settings.title).click();
  await page
    .getByRole('switch', { name: ko.settings.analysis.saveNotes })
    .click();
  await second.locator('#case-memo-button').click();
  await memo(second).fill('둘째 탭');
  await expect(second.getByText(t.unsaved, { exact: true })).toBeVisible();
  // 둘째 탭에서 다른 설정을 바꿔도 다시 켜지지 않음
  await button(second, ko.settings.title).click();
  await second
    .getByRole('switch', { name: ko.settings.analysis.diskExplorer })
    .click();
  const saved = await second.evaluate(
    () => JSON.parse(localStorage.getItem('ice_user_config')!).notes.autoSave
  );
  expect(saved).toBe(false);
  await second.waitForTimeout(500);
  expect(await stored(second)).toEqual([]);
});

test('설정에서 끄면 저장한 것도 지우고, 나갈 때 물어봄', async ({ page }) => {
  await page.goto('/ko');
  await waitForAppReady(page);
  await write(page, '비밀');
  await button(page, ko.settings.title).click();
  await page
    .getByRole('switch', { name: ko.settings.analysis.saveNotes })
    .click();
  await expect.poll(() => stored(page)).toEqual([]);
  await page.keyboard.press('Escape');
  await memo(page).fill('비밀 둘');
  await expect(page.getByText(t.unsaved, { exact: true })).toBeVisible();
  await page.waitForTimeout(500);
  expect(await stored(page)).toEqual([]);
  expect(await closeTriggersLeavePrompt(page)).toBe(true);
});

test('저장해 두었으면 나갈 때 묻지 않음', async ({ page }) => {
  await presetConfig(page, {});
  await page.goto('/ko');
  await waitForAppReady(page);
  await write(page, '저장됨');
  expect(await closeTriggersLeavePrompt(page)).toBe(false);
});

test('파일을 열기 전에 사건 이름부터 적어도 남고, 메모 탭에도 처음부터 보임', async ({
  page,
}) => {
  await page.goto('/ko');
  await page.locator('#case-memo-button').click();
  const memo = page.getByRole('dialog', { name: t.memo });
  await memo.getByLabel(t.caseName).fill('USB 사건');
  await expect(memo.getByText(t.stored, { exact: true })).toBeVisible();
  await expect
    .poll(async () => (await stored(page)).join())
    .toMatch(/USB 사건/);

  await page.reload();
  await expect(notice(page)).toContainText('USB 사건');
  await notice(page).getByRole('button', { name: t.resume }).click();
  await expect(memo.getByLabel(t.caseName)).toHaveValue('USB 사건');
  await page.keyboard.press('Escape');

  await openFile(page, FIXTURES.jpeg);
  await page.getByRole('tab', { name: ko.tools.notes, exact: true }).click();
  const panel = page.getByRole('tabpanel', { name: ko.tools.notes });
  await expect(panel.getByLabel(t.caseName)).toHaveValue('USB 사건');
  await expect(button(page, t.exportHtml)).toBeEnabled();
  await expect(button(page, t.exportCsv)).toBeDisabled();
});

test('쓰자마자 떠나도 마지막 글자까지 남고, 비우자마자 떠나면 남지 않음', async ({
  page,
}) => {
  await page.goto('/ko');
  await waitForAppReady(page);
  await write(page, '처음');
  await memo(page).fill('처음부터 끝까지');
  await page.reload();
  await notice(page).getByRole('button', { name: t.resume }).click();
  await expect(memo(page)).toHaveValue('처음부터 끝까지');
  await expect
    .poll(() => page.evaluate(() => Object.keys(localStorage).join()))
    .not.toContain('ice_case_');
  await memo(page).fill('');
  await page.reload();
  await waitForAppReady(page);
  await expect.poll(() => stored(page)).toEqual([]);
  await expect(notice(page)).toHaveCount(0);
});

test('남은 작업을 지우면 다른 탭의 알림에서도 사라짐', async ({
  page,
  context,
}) => {
  await page.goto('/ko');
  await waitForAppReady(page);
  await write(page, '지울 사건');
  await page.reload();
  await expect(notice(page)).toBeVisible();
  const second = await context.newPage();
  await second.goto('/ko');
  await notice(second).getByRole('button', { name: t.removeLeftover }).click();
  await notice(second).getByRole('button', { name: t.removeSure }).click();
  await expect(notice(page)).toHaveCount(0);
  expect(await stored(page)).toEqual([]);
});

test('저장되었다고 한 뒤에는 브라우저가 강제 종료되어도 남음', async ({
  baseURL,
}, info) => {
  const dir = info.outputPath('profile');
  const launch = () => chromium.launchPersistentContext(dir, { baseURL });
  let context = await launch();
  let page = context.pages()[0];
  await page.goto('/ko');
  await waitForAppReady(page);
  await write(page, '꺼지기 직전');
  const closed = context.waitForEvent('close');
  // 이 시험이 띄운 브라우저만 (프로필 폴더가 이 시험의 것)
  execFileSync('pkill', ['-9', '-f', `user-data-dir=${dir}`]);
  await closed;

  context = await launch();
  page = context.pages()[0];
  await page.goto('/ko');
  await notice(page).getByRole('button', { name: t.resume }).click();
  await expect(memo(page)).toHaveValue('꺼지기 직전');
  await context.close();
});
