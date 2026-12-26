/**
 * 휴대폰 화면: 아래 정보·도구 패널 높이를 손잡이로 바꾸고, 바꾼 높이를 기억함
 */
import { expect, test } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import { FIXTURES, openFile } from './helpers';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test('손잡이를 끌면 아래 패널 높이가 바뀌고 새로 열어도 그대로', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.jpeg);

  const grip = page.getByRole('separator', { name: ko.mobile.resizePanel });
  // 파일 정보가 든 아래 패널 (가운데 영역 main의 바로 아래 칸) 높이
  const panelHeight = () =>
    page
      .getByText(ko.fileInfo.title, { exact: true })
      .first()
      .evaluate((el) =>
        Math.round(el.closest('main > *')!.getBoundingClientRect().height)
      );
  await expect(grip).toBeVisible();
  const before = await panelHeight();

  // 아래로 200px 끌면 패널이 그만큼 줄어듦
  const box = (await grip.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 200, { steps: 5 });
  await page.mouse.up();

  await expect.poll(panelHeight).toBeLessThan(before - 150);
  const after = await panelHeight();

  await page.reload();
  await openFile(page, FIXTURES.jpeg);
  await expect.poll(panelHeight).toBe(after);
});

test('아래 패널을 접으면 목록이 화면 가득, 정보·도구를 누르면 다시 펼침', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.disk);
  await page
    .getByRole('treeitem', { name: 'MANY', exact: true })
    .click({ timeout: 60_000 });
  const list = page.getByRole('grid', { name: ko.diskExplorer.fileList });
  const height = async () => (await list.boundingBox())!.height;
  const before = await height();
  await page.getByRole('button', { name: ko.mobile.fold }).click();
  const tree = page.getByRole('tree', { name: ko.diskExplorer.title });
  await expect(tree).toBeHidden();
  await expect.poll(height).toBeGreaterThan(before + 300);
  await page
    .getByRole('button', { name: ko.mobile.tabs.info, exact: true })
    .last()
    .click();
  await expect(tree).toBeVisible();
  await expect.poll(height).toBe(before);
});

test('이미지를 더 열면 그 이미지가 트리 안에 보이고, 탐색기 제목은 그대로 보임', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.disk);
  await page
    .getByRole('treeitem', { name: 'MANY', exact: true })
    .click({ timeout: 60_000 });
  await openFile(page, FIXTURES.ewf);
  const tree = page.getByRole('tree', { name: ko.diskExplorer.title });
  const image = tree.getByRole('treeitem', { name: /ntfs\.E01/ }).first();
  await expect(image).toBeVisible({ timeout: 60_000 });
  // 앞 이미지의 폴더(파일 320개)가 펼쳐져 있어 저절로는 보이지 않는 자리
  await expect
    .poll(async () => {
      const [t, i] = [await tree.boundingBox(), await image.boundingBox()];
      return i!.y >= t!.y && i!.y + i!.height <= t!.y + t!.height;
    })
    .toBe(true);
  await expect(
    page.getByRole('button', { name: ko.diskExplorer.title, exact: true })
  ).toBeInViewport({ ratio: 1 });
});

test.describe('손가락으로 쓰는 기기', () => {
  test.use({ isMobile: true });

  test('줄과 단추가 누르기 쉽게 크고, 긴 목록을 내려도 줄이 어긋나지 않음, 입력 칸은 16px', async ({
    page,
  }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);
    const many = page.getByRole('treeitem', { name: 'MANY', exact: true });
    await many.tap({ timeout: 60_000 });
    expect((await many.boundingBox())!.height).toBeGreaterThanOrEqual(28);
    const list = page.getByRole('grid', { name: ko.diskExplorer.fileList });
    const row = list.getByRole('row', { name: 'F200.TXT', exact: true });
    // 200번째 줄 근처로: 줄 높이를 잘못 셈하면 다른 줄이 보임
    const index = await list.evaluate((el) => {
      const head = el.firstElementChild!.getBoundingClientRect().height;
      const first = el.querySelectorAll('[role=row]')[1]!;
      const h = first.getBoundingClientRect().height;
      el.scrollTop = 199 * h;
      return { head, h };
    });
    expect(index.h).toBe(28);
    await expect(row).toBeInViewport();
    expect((await row.boundingBox())!.y).toBeCloseTo(
      (await list.boundingBox())!.y + index.head,
      0
    );
    const download = row.getByRole('button');
    const box = (await download.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(28);
    const sizes = await page
      .locator('input:visible, select:visible, textarea:visible')
      .evaluateAll((all) => all.map((el) => getComputedStyle(el).fontSize));
    expect(new Set(sizes)).toEqual(new Set(['16px']));
  });
});
