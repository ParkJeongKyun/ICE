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
