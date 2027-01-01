/** 다른 이미지 안의 ZIP을 탐색기의 그 자리에서 펼침 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import messages from '../../src/locales/ko/messages/messages.json';
import { makeZip } from '../fixtures/zip';
import { FIXTURES, confirmRemove, openFile } from './helpers';

const t = ko.diskExplorer;
const deep = makeZip([{ name: '더 안쪽/끝.txt', data: 'the end' }]);
const inner = makeZip([
  { name: '사진/a.txt', data: 'inner text' },
  { name: '깊은.zip', data: deep },
]);
const outer = {
  name: 'outer.zip',
  mimeType: '',
  buffer: makeZip([
    { name: '자료/안.zip', data: inner },
    { name: '자료/가짜.zip', data: 'not a zip' },
    { name: '겉.txt', data: 'top' },
  ]),
};
const item = (page: Page, name: string) =>
  page.getByRole('treeitem', { name, exact: true });
/** 줄 앞의 화살표 (이름을 누르면 탭으로 열림) */
const unfold = (page: Page, name: string) =>
  item(page, name).locator('svg').first().click();
const level = (page: Page, name: string) =>
  item(page, name).getAttribute('aria-level');
const crumbs = (page: Page, path: string) =>
  page.getByRole('navigation', { name: path, exact: true });

test('ZIP 안의 ZIP을 그 자리에서 끝까지 펼치고, 경로가 바깥부터 이어짐', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, outer);
  // ZIP에는 볼륨이 없으므로 그 줄도 없음
  await expect(item(page, '자료')).toHaveAttribute('aria-level', '2');
  await item(page, '자료').click();
  await unfold(page, '안.zip');
  await expect(item(page, '사진')).toHaveAttribute('aria-level', '4');
  // 탭은 생기지 않음
  await expect(page.getByRole('tab', { name: /안\.zip/ })).toHaveCount(0);
  await unfold(page, '깊은.zip');
  await item(page, '더 안쪽').click();
  expect(await level(page, '더 안쪽')).toBe('5');
  await item(page, '끝.txt').first().click();
  await expect(page.getByRole('tab', { name: '끝.txt' })).toBeVisible();
  const path = crumbs(page, '/더 안쪽/끝.txt').first();
  await expect(path).toHaveText(
    /outer\.zip›자료›안\.zip›깊은\.zip›더 안쪽›끝\.txt/
  );

  // 모두 접은 뒤 경로를 누르면 바깥부터 다시 펼쳐짐
  await page.getByRole('button', { name: t.collapseAll }).click();
  await expect(item(page, '자료')).toHaveCount(0);
  await path.getByRole('button', { name: '더 안쪽' }).click();
  await expect(item(page, '더 안쪽')).toBeVisible();
  expect(await level(page, '더 안쪽')).toBe('5');

  // 목록에서도 맨 위 폴더의 위는 바깥 폴더
  const list = page.getByRole('region', { name: t.fileList });
  await item(page, '더 안쪽').click();
  await list.getByRole('button', { name: t.parentFolder }).click();
  await list.getByRole('button', { name: t.parentFolder }).click();
  await expect(list.getByRole('row', { name: '사진' })).toBeVisible();

  // 바깥을 빼면 안의 것도 모두
  await item(page, 'outer.zip').hover();
  await item(page, 'outer.zip').getByRole('button', { name: t.remove }).click();
  await confirmRemove(page);
  await expect(page.getByRole('treeitem')).toHaveCount(0);
  await expect(page.getByRole('tab', { name: '끝.txt' })).toHaveCount(0);
});

test('탭으로 연 것과 펼친 것은 하나, 이름만 zip이면 알림, 안에서 펼친 것만 뺄 수 있음', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, outer);
  await item(page, '자료').click();
  await item(page, '안.zip').click();
  await expect(page.getByRole('tab', { name: /안\.zip/ })).toBeVisible();
  await page.getByRole('button', { name: t.open, exact: true }).click();
  await expect(item(page, '사진')).toHaveAttribute('aria-level', '4');
  await expect(
    page.getByRole('button', { name: t.open, exact: true })
  ).toHaveCount(0);
  // 접었다 펴도 하나
  await unfold(page, '안.zip');
  await expect(item(page, '사진')).toHaveCount(0);
  await unfold(page, '안.zip');
  await expect(item(page, '사진')).toHaveCount(1);

  await unfold(page, '가짜.zip');
  await expect(
    page
      .getByText(messages.ZIP_OPEN_FAILED.title, { exact: true })
      .filter({ visible: true })
      .first()
  ).toBeVisible();
  await expect(item(page, '가짜.zip')).toHaveAttribute(
    'aria-expanded',
    'false'
  );

  await item(page, '안.zip').hover();
  await item(page, '안.zip').getByRole('button', { name: t.remove }).click();
  await confirmRemove(page);
  await expect(item(page, '사진')).toHaveCount(0);
  await expect(item(page, '안.zip')).toBeVisible();
});

test('디스크 이미지 안의 ZIP: 키보드로 펼치고, 필터와 내용 검색', async ({
  page,
}) => {
  // disk.img의 사진 자리에 ZIP을 넣음
  const image = Buffer.from(readFileSync(FIXTURES.disk));
  const at = image.indexOf('IMG_0001JPG');
  image.write('INNER   ZIP', at, 'latin1');
  image.writeUInt32LE(inner.length, at + 28);
  inner.copy(image, image.indexOf(Buffer.from([0xff, 0xd8, 0xff])));
  await page.goto('/ko');
  await openFile(page, { name: 'disk.img', mimeType: '', buffer: image });
  await item(page, 'DCIM').click({ timeout: 60_000 });
  await item(page, 'INNER.ZIP').focus();
  await page.keyboard.press('ArrowRight');
  await expect(item(page, '사진')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(item(page, '사진')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(item(page, 'INNER.ZIP')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(item(page, '사진')).toHaveCount(0);
  await page.keyboard.press('ArrowRight');

  // 읽은 폴더 안에서 찾으면 안의 것도 바깥 폴더와 함께
  await item(page, '사진').click();
  await expect(item(page, 'a.txt')).toBeVisible();
  await page.getByRole('searchbox', { name: t.filter }).fill('a.txt');
  await expect(item(page, 'readme.txt')).toHaveCount(0);
  for (const name of ['DCIM', 'INNER.ZIP', '사진', 'a.txt'])
    await expect(item(page, name)).toBeVisible();
  await page.getByRole('searchbox', { name: t.filter }).fill('');

  // 검색할 이미지에 어디의 것인지
  await item(page, 'a.txt').click();
  await expect(page.getByRole('tab', { name: 'a.txt' })).toBeVisible();
  await page.getByRole('button', { name: t.searchAll }).click();
  await expect(
    page.getByRole('combobox', { name: t.searchImage })
  ).toContainText('disk.img › INNER.ZIP');
});

test('검색에서 연 ZIP도 그 자리까지 펼쳐 보이고, 더 보기 뒤에 있어도 찾아감', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, {
    name: 'many.zip',
    mimeType: '',
    buffer: makeZip([
      ...Array.from({ length: 400 }, (_, i) => ({
        name: `목록/f${String(i).padStart(3, '0')}.txt`,
        data: 'x',
      })),
      { name: '목록/zz.zip', data: inner },
    ]),
  });
  await expect(item(page, '목록')).toBeVisible();
  await page.getByRole('button', { name: t.searchAll }).click();
  const panel = page.getByRole('region', { name: t.searchAll });
  await panel.getByRole('searchbox').fill('zz.zip');
  await panel.getByRole('row', { name: 'zz.zip', exact: true }).dblclick();
  await expect(page.getByRole('tab', { name: 'zz.zip' })).toBeVisible();
  await page.getByRole('button', { name: t.open, exact: true }).click();
  await expect(item(page, 'zz.zip')).toBeInViewport();
  await expect(item(page, '사진')).toBeVisible();

  // 펼친 것을 빼면 탭으로 연 것도 닫힘
  await item(page, 'zz.zip').hover();
  await item(page, 'zz.zip').getByRole('button', { name: t.remove }).click();
  await confirmRemove(page);
  await expect(page.getByRole('tab', { name: 'zz.zip' })).toHaveCount(0);

  // 모두 접어도 필터로 찾음
  await page.getByRole('button', { name: t.collapseAll }).click();
  await page.getByRole('searchbox', { name: t.filter }).fill('f399');
  await expect(item(page, 'f399.txt')).toBeVisible();
});

test('기록의 위치는 바깥 이미지부터 적히고, 다시 열면 북마크가 안의 ZIP까지 펼쳐 엶', async ({
  page,
}) => {
  await page.addInitScript(() => {
    delete (window as { showSaveFilePicker?: unknown }).showSaveFilePicker;
  });
  const download = async (button: string) => {
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: button, exact: true }).click(),
    ]);
    return { name: file.suggestedFilename(), path: await file.path() };
  };
  const notes = page.getByRole('tab', {
    name: ko.bookmarks.notes,
    exact: true,
  });
  await page.goto('/ko');
  await openFile(page, outer);
  await item(page, '자료').click();
  await unfold(page, '안.zip');
  await item(page, '사진').click();
  await item(page, 'a.txt').click();
  await expect(page.getByRole('tab', { name: 'a.txt' })).toBeVisible();
  const place = 'outer.zip › /자료/안.zip';

  await notes.click();
  await page
    .getByRole('button', { name: ko.bookmarks.addFile, exact: true })
    .click();
  await page.locator('#case-memo-button').click();
  const memo = page.getByRole('dialog', { name: ko.bookmarks.memo });
  await memo.getByRole('button', { name: ko.bookmarks.insertPlace }).click();
  await expect(
    memo.getByRole('textbox', { name: ko.bookmarks.memo })
  ).toHaveValue(`${place} › /사진/a.txt`);
  await page.keyboard.press('Escape');
  const report = await download(ko.bookmarks.exportHtml);
  const html = readFileSync(report.path, 'utf8');
  expect(html).toContain(`${place} › /사진/a.txt`);

  const exported = await download(t.exportFolder);
  // (맥의 사파리는 한글을 자모로 풀어 돌려줌)
  expect(exported.name.normalize()).toBe('outer.zip-안.zip-files.zip');
  // export-info.txt는 압축하지 않고 담으므로 그대로 읽힘
  expect(readFileSync(exported.path).toString()).toContain(
    `${t.takenFrom}: ${place}\r\n`
  );

  // 새로 고친 뒤 바깥 이미지만 다시 열어도 됨
  await page.reload();
  await page.getByRole('button', { name: ko.bookmarks.resume }).click();
  await openFile(page, outer);
  await expect(item(page, '자료')).toBeVisible();
  await notes.click();
  await page
    .getByRole('list', { name: ko.bookmarks.title })
    .getByRole('button', { name: 'a.txt', exact: true })
    .click();
  await expect(page.getByRole('tab', { name: 'a.txt' })).toBeVisible();
  await expect(crumbs(page, '/사진/a.txt').first()).toHaveText(
    /outer\.zip›자료›안\.zip›사진›a\.txt/
  );

  await expect(item(page, 'a.txt')).toHaveAttribute('aria-level', '5');

  // 바깥을 빼면 안에서 펼친 것도 빠진다고 알림 (분석하는 동안에는 단추가 잠깐 잠김)
  await expect(async () => {
    await item(page, 'outer.zip').hover();
    await item(page, 'outer.zip')
      .getByRole('button', { name: t.remove })
      .click({ timeout: 2000 });
    await expect(page.getByRole('dialog')).toContainText(
      '안에서 펼친 이미지 1개도 함께 제거됩니다.',
      { timeout: 2000 }
    );
  }).toPass();
});
