import { expect, test, type Page } from '@playwright/test';
import { waitForAppReady } from './helpers';

/** 페이지 로드 중 발생한 콘솔 오류와 처리되지 않은 예외 수집 */
function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

test.describe('주요 페이지', () => {
  for (const path of [
    '/',
    '/ko',
    '/en',
    '/ko/about',
    '/en/about',
    '/ko/docs',
    '/ko/privacy',
  ]) {
    test(`${path} 콘솔 오류 없이 로드`, async ({ page }) => {
      const errors = collectErrors(page);
      const response = await page.goto(path);

      expect(response?.ok()).toBe(true);
      await page.waitForLoadState('networkidle');
      expect(errors).toEqual([]);
    });
  }

  test('빌드한 뒤 해가 바뀌어도 콘솔 오류 없이 로드', async ({ page }) => {
    const errors = collectErrors(page);
    await page.clock.setFixedTime(new Date('2040-06-01T00:00:00Z'));
    await page.goto('/ko');
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });
});

test('준비나 분석을 하는 동안 끌어다 놓은 파일로 화면이 넘어가지 않고, 끝나면 다시 받음', async ({
  page,
}) => {
  let arrive = () => {};
  const held = new Promise<void>((done) => (arrive = done));
  await page.route(/\.wasm/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/ko');
  // 파일 열기 단추도 잠긴 때
  await expect(
    page.locator('[data-wasm-ready="false"] button:disabled')
  ).toBeVisible();
  /** 막았는지 (막지 않으면 브라우저가 그 파일을 엶) */
  const drop = (kind: 'file' | 'text') =>
    page.evaluate((what) => {
      const data = new DataTransfer();
      if (what === 'file') data.items.add(new File(['abc'], 'dropped.txt'));
      else data.setData('text/plain', 'abc');
      const event = new DragEvent('drop', {
        bubbles: true,
        cancelable: true,
        dataTransfer: data,
      });
      document.querySelector('[data-wasm-ready]')!.dispatchEvent(event);
      return event.defaultPrevented;
    }, kind);
  expect(await drop('file')).toBe(true);
  expect(await drop('text')).toBe(false);
  await expect(page.getByRole('tab', { name: 'dropped.txt' })).toHaveCount(0);
  arrive();
  await waitForAppReady(page);
  await drop('file');
  await expect(page.getByRole('tab', { name: 'dropped.txt' })).toBeVisible();
});
