/**
 * 휴대폰 화면: 아래 정보·도구 패널 높이를 손잡이로 바꾸고, 바꾼 높이를 기억함
 */
import { expect, test } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import { FIXTURES, openFile, siderEdge, waitForAppReady } from './helpers';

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

  test('줄과 단추가 누르기 쉽게 크고, 긴 목록을 내려도 줄이 어긋나지 않음, 입력 칸도 주변과 같은 크기', async ({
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
      .locator('input:visible:not([type=file]), textarea:visible')
      .evaluateAll((all) => all.map((el) => getComputedStyle(el).fontSize));
    expect(sizes.length).toBeGreaterThan(0);
    for (const size of sizes) expect(parseFloat(size)).toBeLessThanOrEqual(13);
  });
});

for (const [name, userAgent, guarded] of [
  [
    '아이폰',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    true,
  ],
  [
    '안드로이드',
    'Mozilla/5.0 (Linux; Android 15; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
    false,
  ],
] as const)
  test.describe(name, () => {
    test.use({ isMobile: true, hasTouch: true, userAgent });

    test('입력 칸을 누를 때의 확대는 아이폰에서만 막음', async ({ page }) => {
      await page.goto('/ko');
      await waitForAppReady(page);
      const content = await page
        .locator('meta[name="viewport"]')
        .getAttribute('content');
      expect(content!.includes('maximum-scale=1')).toBe(guarded);
      // 다른 페이지로 옮겨도 그대로
      await page.goto('/ko/docs');
      await expect
        .poll(async () =>
          (await page
            .locator('meta[name="viewport"]')
            .getAttribute('content'))!.includes('maximum-scale=1')
        )
        .toBe(guarded);
    });
  });

test.describe('손가락으로 쓰는 기기의 파일 목록', () => {
  test.use({ isMobile: true });

  test('줄 끝의 단추가 칸 밖으로 나가지 않음 (목록이 옆으로 밀리지 않음)', async ({
    page,
  }) => {
    await page.goto('/ko');
    await waitForAppReady(page);
    await openFile(page, FIXTURES.disk);
    await page.getByRole('treeitem', { name: /ICETEST/ }).tap();
    const list = page.getByRole('grid', { name: ko.diskExplorer.fileList });
    await expect(list.getByRole('row').nth(1)).toBeVisible();
    expect(await list.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(
      0
    );
  });
});

test.describe('손가락으로 쓰는 태블릿', () => {
  test.use({ viewport: { width: 1180, height: 820 }, isMobile: true });

  test('옆 칸의 경계를 손가락으로 끌어 폭을 바꿈', async ({ page }) => {
    await page.goto('/ko');
    await waitForAppReady(page);
    await openFile(page, FIXTURES.jpeg);
    const edge = async () => (await siderEdge(page, 'left')).x;
    const from = await edge();
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: string, x: number) =>
      cdp.send('Input.dispatchTouchEvent', {
        type: type as 'touchStart',
        touchPoints: type === 'touchEnd' ? [] : [{ x, y: 400 }],
      });
    // 손가락은 선에서 조금 벗어난 곳을 누름
    await touch('touchStart', from + 6);
    for (let x = from + 20; x <= from + 150; x += 20)
      await touch('touchMove', x);
    await touch('touchEnd', 0);
    await expect.poll(edge).toBeGreaterThan(from + 100);
    // 끌기가 끝났으므로 그다음 손짓은 옆 칸을 움직이지 않음
    const after = await edge();
    await touch('touchStart', 600);
    await touch('touchMove', 700);
    await touch('touchEnd', 0);
    expect(await edge()).toBe(after);
  });
});

test.describe('휴대폰의 메모창', () => {
  test.use({ isMobile: true });

  test('끌어 옮기고 아래 막대로 높이를 바꾸며, 닫았다 열어도 그 자리', async ({
    page,
  }) => {
    await page.goto('/ko');
    await waitForAppReady(page);
    const button = page.getByRole('button', { name: ko.bookmarks.openMemo });
    await button.tap();
    const memo = page.getByRole('dialog', { name: ko.bookmarks.memo });
    await expect(memo).toBeVisible();
    // 자판이 바로 올라와 화면을 가리지 않게
    await expect(memo.getByRole('textbox').last()).not.toBeFocused();

    /** 손가락으로 끎 */
    const cdp = await page.context().newCDPSession(page);
    const drag = async (x: number, y: number, dy: number, dx = 0) => {
      const at = (part: number) => [{ x: x + dx * part, y: y + dy * part }];
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: at(0),
      });
      for (const part of [0.3, 0.6, 1])
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: at(part),
        });
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      });
    };
    const before = (await memo.boundingBox())!;
    await drag(before.x + 100, before.y + 20, -200);
    const moved = (await memo.boundingBox())!;
    expect(moved.y).toBeCloseTo(before.y - 200, 0);
    expect(moved.height).toBeCloseTo(before.height, 0);

    const grip = (await memo.locator('[data-grip=s]').boundingBox())!;
    expect(grip.height).toBeGreaterThanOrEqual(14);
    await drag(grip.x + grip.width / 2, grip.y + grip.height / 2, 80);
    const taller = (await memo.boundingBox())!;
    expect(taller.y).toBeCloseTo(moved.y, 0);
    expect(taller.height).toBeCloseTo(moved.height + 80, 0);

    await button.tap();
    await expect(memo).toBeHidden();
    await page.reload();
    await waitForAppReady(page);
    await button.tap();
    expect(await memo.boundingBox()).toEqual(taller);

    // 자판이 올라오면 그 위로, 내려가면 제자리
    const keyboard = (height: number) =>
      page.evaluate((h) => {
        const seen = window.visualViewport!;
        Object.defineProperty(seen, 'height', { value: h, configurable: true });
        seen.dispatchEvent(new Event('resize'));
      }, height);
    await keyboard(420);
    await expect
      .poll(async () => {
        const box = (await memo.boundingBox())!;
        return box.y + box.height;
      })
      .toBeLessThanOrEqual(420);
    await keyboard(844);
    await expect.poll(() => memo.boundingBox()).toEqual(taller);

    // 자판 때문에 줄어 보이는 동안 옮겨도, 정해 둔 크기는 그대로
    await keyboard(300);
    await expect
      .poll(async () => (await memo.boundingBox())!.height)
      .toBeLessThan(taller.height);
    const small = (await memo.boundingBox())!;
    await drag(small.x + 100, small.y + 20, 0, -6);
    await keyboard(844);
    await expect
      .poll(async () => (await memo.boundingBox())!.height)
      .toBe(taller.height);
  });
});
