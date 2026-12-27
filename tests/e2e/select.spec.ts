/** 목록에서 고르기: 설정 창 안에서도 가려지지 않고, 키보드로 고르고, Esc는 목록만 닫음 */
import { expect, test } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import { FIXTURES, openFile } from './helpers';

const s = ko.settings;

test('설정의 목록: 키보드로 고르고, Esc는 목록만 닫고, 밖을 누르면 닫힘', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.jpeg);
  await page.getByRole('button', { name: s.title, exact: true }).click();
  const box = page.getByRole('combobox', { name: s.ui.numberBase });
  const list = page.getByRole('listbox', { name: s.ui.numberBase });
  const options = s.ui.numberBaseOptions;
  await expect(box).toHaveText(options.hexadecimal);

  // 고른 것에서 시작해 위로 두 칸
  await box.focus();
  await page.keyboard.press('Enter');
  await expect(list).toBeVisible();
  const option = (name: string) => list.getByRole('option', { name });
  await expect(option(options.hexadecimal)).toHaveAttribute(
    'aria-selected',
    'true'
  );
  await expect(option(options.hexadecimal)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(option(options.octal)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(list).toHaveCount(0);
  await expect(box).toHaveText(options.octal);
  await expect(box).toBeFocused();

  // Esc는 목록만: 설정 창은 그대로
  await box.click();
  await expect(list).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(list).toHaveCount(0);
  await expect(box).toBeVisible();
  // 다른 곳을 누르면 닫힘
  await box.click();
  await expect(list).toBeVisible();
  await page.getByText(s.ui.dateFormat, { exact: true }).click();
  await expect(list).toHaveCount(0);
  await expect(box).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(box).toHaveCount(0);
});

test('낮은 창에서도 목록이 화면 안에 다 보이고, 글자의 선택 색은 헥스와 같음', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1100, height: 420 });
  await page.goto('/ko');
  await openFile(page, {
    name: 'a.txt',
    mimeType: '',
    buffer: Buffer.from('hello'),
  });
  // 아래 상태 줄은 위로, 텍스트 탭은 아래로 펼침
  for (const name of [ko.footer.encoding, ko.textView.encoding]) {
    await page.getByRole('combobox', { name, exact: true }).click();
    const list = page.getByRole('listbox', { name, exact: true });
    for (const option of await list.getByRole('option').all())
      await expect(option).toBeInViewport({ ratio: 1 });
    // 다른 칸에 가려지지 않음
    const first = (await list.getByRole('option').first().boundingBox())!;
    expect(
      await page.evaluate(
        ([x, y]) => document.elementFromPoint(x, y)?.getAttribute('role'),
        [first.x + 5, first.y + first.height / 2]
      )
    ).toBe('option');
    await page.keyboard.press('Escape');
    await expect(list).toHaveCount(0);
  }
  await page.getByTestId('text-view').getByText('hello').click();
  const colors = await page
    .getByTestId('text-view')
    .locator('mark')
    .evaluate((el) => {
      const probe = document.createElement('i');
      probe.style.cssText =
        'color: var(--ice-main-color); background: var(--main-hover-color)';
      document.body.append(probe);
      const pick = (e: Element) => {
        const { color, backgroundColor } = getComputedStyle(e);
        return [color, backgroundColor];
      };
      return [pick(el), pick(probe)];
    });
  expect(colors[0]).toEqual(colors[1]);
});

test('테마를 시스템 설정으로 두면 OS의 밝기 설정이 바뀔 때 바로 따라감', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/ko');
  await page.getByRole('button', { name: s.title, exact: true }).click();
  await page
    .getByRole('button', { name: s.themeOptions.system, exact: true })
    .click();
  const html = page.locator('html');
  await expect(html).toHaveClass(/dark/);
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(html).not.toHaveClass(/dark/);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(html).toHaveClass(/dark/);
  // 직접 고른 테마는 OS 설정을 따르지 않음
  await page
    .getByRole('button', { name: s.themeOptions.dark, exact: true })
    .click();
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(html).toHaveClass(/dark/);
});
