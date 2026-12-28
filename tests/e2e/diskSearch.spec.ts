import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import {
  FIXTURES,
  confirmRemove,
  dragLeftSider,
  openFile,
  choose,
} from './helpers';
import ko from '../../src/locales/ko/translation.json';

const t = ko.diskExplorer;
const panel = (page: Page) => page.getByRole('region', { name: t.searchAll });
const rows = (page: Page) =>
  panel(page)
    .getByRole('row')
    .filter({ has: page.getByRole('gridcell') });

async function openSearch(page: Page, path: string) {
  await page.goto('/ko');
  await openFile(page, path);
  const button = page.getByRole('button', { name: t.searchAll });
  await expect(button).toBeEnabled({ timeout: 60_000 });
  await button.click();
}

test.describe('이미지 전체 찾기 · 타임라인', () => {
  test('펼치지 않은 폴더의 파일도 찾고, 열고, 폴더에서 보기', async ({
    page,
  }) => {
    await openSearch(page, FIXTURES.disk);
    const name = page.getByRole('searchbox', { name: t.searchName });
    await expect(name).toBeFocused();
    await name.fill('f32?.txt');
    // MANY 폴더는 펼친 적이 없음
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page).first()).toContainText('F320.TXT');
    await expect(rows(page).first()).toContainText('/MANY');

    await rows(page).first().dblclick();
    await expect(page.getByRole('tab', { name: /F320\.TXT/ })).toBeVisible();
    // 이 이미지의 파일이므로 찾기 창은 그대로
    await expect(rows(page)).toHaveCount(1);

    await rows(page).first().hover();
    await rows(page)
      .first()
      .getByRole('button', { name: t.showInFolder })
      .click();
    await expect(panel(page)).toHaveCount(0);
    await expect(page.getByRole('region', { name: t.fileList })).toContainText(
      'MANY'
    );
    // 다시 열면 조건이 그대로
    await page.getByRole('button', { name: t.searchAll }).click();
    await expect(name).toHaveValue('f32?.txt');

    await name.fill('zzz');
    await expect(panel(page)).toContainText(t.noMatch);
  });

  test('지워진 항목만, CSV로 저장', async ({ page }) => {
    await openSearch(page, FIXTURES.disk);
    await choose(panel(page).getByLabel(t.kind), t.kindDeleted);
    await expect(rows(page).first()).toHaveAttribute(
      'aria-label',
      new RegExp(t.deleted)
    );
    const count = await rows(page).count();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel(page).getByRole('button', { name: t.exportCsv }).click(),
    ]);
    // 읽지 못하는 파티션(exFAT 모양만 있음)이 있으므로 화면과 파일 이름에 알림
    await expect(panel(page)).toContainText(t.unsearched.split('{')[0]);
    expect(download.suggestedFilename()).toBe('disk.img-search-incomplete.csv');
    const csv = readFileSync(await download.path(), 'utf8');
    expect(csv.trimEnd().split('\r\n')).toHaveLength(count + 1);
    expect(csv).toContain(t.deleted);
    expect(csv).toContain(t.noTimeZone);
  });

  test('NTFS 타임라인: 시각순, $FILE_NAME 시각, 기간', async ({ page }) => {
    await openSearch(page, FIXTURES.ewf);
    await panel(page).getByRole('button', { name: t.timeline }).click();
    const time = async (i: number) =>
      (await rows(page).nth(i).getByRole('gridcell').first().textContent())!;
    await expect(rows(page).first()).toBeVisible({ timeout: 60_000 });
    expect((await time(0)) <= (await time(1))).toBe(true);
    const oldest = await time(0);

    // 열 머리를 누르면 최근 것부터
    await panel(page).getByRole('columnheader', { name: t.time }).click();
    await expect
      .poll(async () => (await time(0)) > oldest, { timeout: 10_000 })
      .toBe(true);

    await expect(panel(page)).not.toContainText('($FN)');
    await panel(page).getByLabel(t.nameTimes).check();
    await expect(panel(page)).toContainText('($FN)');

    await panel(page).getByLabel(t.from).fill('2199-01-01T00:00');
    await expect(panel(page)).toContainText(t.noMatch);
  });

  test('관련 없는 파일을 열어도 그대로, 접었다가 단추로 다시 엶, 키보드로 폴더에서 보기', async ({
    page,
  }) => {
    await openSearch(page, FIXTURES.disk);
    const name = page.getByRole('searchbox', { name: t.searchName });
    await name.fill('F320.TXT');
    await expect(rows(page)).toHaveCount(1);
    // 찾던 것을 두고 다른 파일을 열어 보아도 결과는 위에 그대로
    await openFile(page, FIXTURES.png);
    await expect(page.getByRole('tab', { name: /sample\.png/ })).toBeVisible();
    await expect(rows(page)).toHaveCount(1);
    await page.getByRole('button', { name: ko.centerView.diskFold }).click();
    await expect(panel(page)).toHaveCount(0);
    await page.getByRole('button', { name: t.searchAll }).click();
    await expect(rows(page)).toHaveCount(1);
    await rows(page).first().click();
    await page.keyboard.press('Backspace');
    await expect(page.getByRole('region', { name: t.fileList })).toContainText(
      'MANY'
    );
  });

  test('이미지를 탐색기에서 빼면 찾기 창도 닫힘', async ({ page }, info) => {
    const copy = info.outputPath('copy.img');
    writeFileSync(copy, readFileSync(FIXTURES.disk));
    await openSearch(page, copy);
    await expect(rows(page).first()).toBeVisible();
    await page
      .getByRole('treeitem', { name: /copy\.img/ })
      .first()
      .hover();
    await page.getByRole('button', { name: t.remove }).first().click();
    await confirmRemove(page);
    await expect(panel(page)).toHaveCount(0);
  });
});

test('폴더에서 보기는 그 파일에, 상위 폴더로 올라가면 나온 폴더에 커서를 둠', async ({
  page,
}) => {
  await openSearch(page, FIXTURES.disk);
  await page.getByRole('searchbox', { name: t.searchName }).fill('F300.TXT');
  await expect(rows(page)).toHaveCount(1);
  await rows(page).first().hover();
  await rows(page)
    .first()
    .getByRole('button', { name: t.showInFolder })
    .click();
  const list = page.getByRole('grid', { name: t.fileList });
  /** 커서가 놓인 줄 (보이는 자리에 있어야 함) */
  const current = async () => {
    const id = await list.getAttribute('aria-activedescendant');
    if (!id) return null;
    const row = page.locator(`[id="${id}"]`);
    // 가는 도중의 줄은 건너뜀 (다 가서 보이는 자리에 놓인 줄만)
    const seen = await row
      .evaluate(
        (el) => {
          const { top, bottom } = el.getBoundingClientRect();
          const box = el.closest('[role="grid"]')!.getBoundingClientRect();
          return top >= box.top && bottom <= box.bottom;
        },
        undefined,
        // 옮겨 가기 전의 줄은 화면에서 사라지므로 오래 기다리지 않고 다시 봄
        { timeout: 1000 }
      )
      .catch(() => false);
    if (!seen) return null;
    return (await row.getByRole('gridcell').first().innerText()).trim();
  };
  await expect.poll(current).toBe('F300.TXT');
  // 결과 줄의 단추가 사라져도 초점은 목록에 (키보드로 이어서)
  await expect(list).toBeFocused();
  await page.keyboard.press('Backspace');
  await expect.poll(current).toBe('MANY');
});

test('좁아도 타임라인의 이벤트와 검색의 위치 열은 남고, 머리와 줄의 칸이 맞음', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1025, height: 768 });
  await openSearch(page, FIXTURES.ewf);
  // 왼쪽 칸을 넓혀 가운데를 가장 좁은 단계(440px 이하)로
  await dragLeftSider(page, 120);
  expect((await panel(page).boundingBox())!.width).toBeLessThanOrEqual(440);
  const heads = async () =>
    (
      await panel(page)
        .getByRole('columnheader')
        .filter({ visible: true })
        .allInnerTexts()
    ).map((s) => s.replace(/[▴▾▲▼\s]/g, ''));
  const cells = () =>
    rows(page).first().getByRole('gridcell').filter({ visible: true }).count();
  await expect.poll(heads).toEqual([t.name, t.where]);
  expect(await cells()).toBe(2);
  await panel(page).getByRole('button', { name: t.timeline }).click();
  await expect(rows(page).first()).toBeVisible();
  await expect.poll(heads).toEqual([t.time, t.event, t.name]);
  expect(await cells()).toBe(3);
});
