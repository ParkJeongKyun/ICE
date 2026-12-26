/** 오프셋 진법을 바꿔도 적은 값과 가리키는 자리가 그대로인지 */
import { expect, test } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import messages from '../../src/locales/ko/messages/messages.json';
import { FIXTURES, openFile, selectedOffset } from './helpers';

test('진법을 바꾸면 적은 글자가 아니라 값이 남음', async ({ page }) => {
  const t = ko.offsetNavigator;
  await page.goto('/ko');
  await openFile(page, FIXTURES.jpeg);
  await page.getByPlaceholder(t.hexPlaceholder).fill('12');

  // 설정에서 바꿔도: 16진수 12는 2진수 10010
  await page
    .getByRole('button', { name: ko.settings.title, exact: true })
    .click();
  await page
    .getByRole('dialog')
    .locator('select')
    .filter({ hasText: ko.settings.ui.numberBaseOptions.binary })
    .selectOption('binary');
  await page.keyboard.press('Escape');
  const binary = page.getByPlaceholder(t.binPlaceholder);
  await expect(binary).toHaveValue('10010');
  await binary.press('Enter');
  await expect.poll(() => selectedOffset(page)).toBe(0x12);

  // 선택 편집 창: 적던 값도 그대로, 파일 밖이면 다른 자리를 고르지 않고 알림
  await page.getByRole('button', { name: ko.selectionEditor.title }).click();
  const dialog = page.getByRole('dialog', { name: ko.selectionEditor.title });
  const start = dialog.getByRole('textbox').first();
  await start.fill('10000000');
  await dialog.getByRole('button', { name: '0b' }).first().click();
  await expect(start).toHaveValue('80');
  await start.fill('FFFFFF');
  await dialog.getByRole('button', { name: ko.common.confirm }).click();
  await expect(
    page
      .getByText(messages.SEARCH_OFFSET_OUT_OF_RANGE.title)
      .filter({ visible: true })
      .first()
  ).toBeVisible();
  await expect(dialog).toBeVisible();
  expect(await selectedOffset(page)).toBe(0x12);
  await start.fill('80');
  await dialog.getByRole('button', { name: ko.common.confirm }).click();
  await expect(dialog).toHaveCount(0);
  await expect.poll(() => selectedOffset(page)).toBe(0x80);
});
