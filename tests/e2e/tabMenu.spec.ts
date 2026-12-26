/** 탭 메뉴: 다른 탭·오른쪽 탭·모두 닫기 */
import { expect, test } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import { FIXTURES, openFile } from './helpers';

const t = ko.tabMenu;

test('탭 메뉴로 여러 탭을 닫고, 닫은 파일은 탐색기에 남음', async ({
  page,
}) => {
  await page.goto('/ko');
  const tabs = page
    .getByRole('tablist', { name: ko.common.openFiles })
    .getByRole('tab');
  const more = page.getByRole('button', { name: t.title });
  const menu = page.getByRole('menu', { name: t.title });
  const item = (name: string) =>
    menu.getByRole('menuitem', { name, exact: true });

  await openFile(page, FIXTURES.jpeg);
  await expect(more).toHaveCount(0);
  await openFile(page, FIXTURES.png);
  await openFile(page, FIXTURES.disk);
  await expect(tabs).toHaveCount(3);

  // 맨 오른쪽 탭에는 오른쪽이 없음, Esc와 바깥을 누르면 닫힘
  await tabs.nth(2).click({ button: 'right' });
  await expect(item(t.closeRight)).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await more.click();
  await expect(menu).toBeVisible();
  await more.click();
  await expect(menu).toHaveCount(0);
  await more.click();
  await page.mouse.click(640, 600);
  await expect(menu).toHaveCount(0);

  await tabs.nth(1).click({ button: 'right' });
  await item(t.closeRight).click();
  await expect(tabs).toHaveText([/sample\.jpg/, /sample\.png/]);
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await tabs.nth(0).click({ button: 'right' });
  await item(t.closeOthers).click();
  await expect(tabs).toHaveText([/sample\.jpg/]);
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');

  // 탐색기에서 다시 열고, 키보드로 모두 닫기
  const listed = page.getByRole('treeitem', { name: /sample\.png/ });
  await listed.click();
  await expect(tabs).toHaveCount(2);
  // 메모창이 탭 옆에 떠 있어도 메뉴가 가리지 않음
  await page.locator('#case-memo-button').click();
  const memo = page.getByRole('dialog', { name: ko.bookmarks.memo });
  const box = (await memo.boundingBox())!;
  await page.mouse.move(box.x + 80, box.y + 16);
  await page.mouse.down();
  const row = (await tabs.nth(1).boundingBox())!;
  // (첫 탭은 가리지 않고, 메뉴가 펼쳐질 자리는 덮게)
  await page.mouse.move(row.x + 80, row.y + 16, { steps: 4 });
  await page.mouse.up();
  await tabs.nth(0).click({ button: 'right' });
  await item(t.close).click({ trial: true });
  await item(t.closeAll).click({ trial: true });
  await page.keyboard.press('Escape');
  await page.locator('#case-memo-button').click();
  await expect(memo).toBeHidden();

  // 키보드로 닫아도 초점이 보고 있는 탭에 남음
  await openFile(page, FIXTURES.disk);
  await expect(tabs).toHaveCount(3);
  await tabs.nth(2).getByRole('button').focus();
  await page.keyboard.press('Enter');
  await expect(tabs).toHaveCount(2);
  await expect(tabs.nth(1)).toBeFocused();
  await more.click();
  await page.keyboard.press('ArrowUp');
  await expect(item(t.closeAll)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(tabs).toHaveCount(0);
  await expect(listed).toBeVisible();
});
