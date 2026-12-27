/**
 * 검색, 해시 계산 등 오른쪽 도구 패널 테스트
 * 기대값은 Node에서 같은 파일을 직접 읽어 계산한 값과 비교
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import messages from '../../src/locales/ko/messages/messages.json';
import {
  FIXTURES,
  PNG_TEXT,
  dragSider,
  openFile,
  selectedOffset,
  choose,
} from './helpers';

async function search(page: Page, type: 'hex' | 'text', value: string) {
  await choose(
    page.getByRole('combobox', { name: ko.searcher.typeLabel }),
    type === 'hex' ? ko.searcher.hexOption : ko.searcher.textOption
  );
  const input = page.getByRole('textbox', { name: ko.searcher.searchLabel });
  await input.fill(value);
  await input.press('Enter');
}

test.describe('검색', () => {
  test('Hex 검색은 첫 번째 결과 위치로 이동', async ({ page }) => {
    const file = readFileSync(FIXTURES.jpeg);
    // JPEG 끝 표시(FF D9)의 첫 위치
    const expected = file.indexOf(Buffer.from([0xff, 0xd9]));

    await page.goto('/ko');
    await openFile(page, FIXTURES.jpeg);
    await search(page, 'hex', 'FFD9');

    await expect.poll(() => selectedOffset(page)).toBe(expected);
  });

  test('텍스트 검색: 처음에는 대소문자를 가리지 않고, 켜면 가림', async ({
    page,
  }) => {
    const expected = readFileSync(FIXTURES.png).indexOf(PNG_TEXT);
    expect(expected).toBeGreaterThan(0);

    await page.goto('/ko');
    await openFile(page, FIXTURES.png);
    await search(page, 'text', PNG_TEXT.toLowerCase());
    await expect.poll(() => selectedOffset(page)).toBe(expected);

    await page.getByRole('button', { name: ko.searcher.matchCase }).click();
    await search(page, 'text', PNG_TEXT.toLowerCase());
    await expect(
      page.getByText(
        ko.searcher.none.replace('{query}', PNG_TEXT.toLowerCase())
      )
    ).toBeVisible();
  });

  test('한글을 인코딩마다 찾고, 목록과 Enter로 옮겨 다님', async ({ page }) => {
    // '갂': CP949(확장 완성형) 81 41, 뒤 바이트가 'A'와 같은 값이라 81 61은 다른 글자
    const file = Buffer.concat([
      Buffer.from([0x81, 0x61]),
      Buffer.from('갂', 'utf8'), // 2
      Buffer.alloc(3),
      Buffer.from('갂', 'utf16le'), // 8
      Buffer.alloc(2),
      Buffer.from([0x81, 0x41]), // 12
    ]);
    await page.goto('/ko');
    await openFile(page, { name: 'ko.bin', mimeType: '', buffer: file });
    // 헥스 뷰어에서 Ctrl+F를 누르면 (다른 도구를 보고 있었어도) 검색 칸으로
    await page.getByRole('tab', { name: ko.tools.convert }).click();
    await page.getByTestId('hex-viewer').focus();
    await page.keyboard.press('Control+f');
    await expect(
      page.getByRole('textbox', { name: ko.searcher.searchLabel })
    ).toBeFocused();

    await page.keyboard.type('갂');
    await page.keyboard.press('Enter');
    await expect.poll(() => selectedOffset(page)).toBe(2);
    const rows = page
      .getByRole('list', { name: ko.searcher.results })
      .getByRole('button');
    await expect(rows).toHaveText([/갂.*UTF-8/, /갂.*UTF-16LE/, /갂.*CP949/]);
    await page.keyboard.press('Enter');
    await expect.poll(() => selectedOffset(page)).toBe(8);
    await rows.nth(2).click();
    await expect.poll(() => selectedOffset(page)).toBe(12);
  });

  test('긴 결과 줄이 패널을 옆으로 밀지 않음', async ({ page }) => {
    await page.goto('/ko');
    await openFile(page, {
      name: 'long.txt',
      mimeType: '',
      buffer: Buffer.from('W'.repeat(60) + 'needle' + 'W'.repeat(60)),
    });
    await search(page, 'text', 'needle');
    const rows = page.getByRole('list', { name: ko.searcher.results });
    await expect(rows).toBeVisible();
    // 바깥으로 올라가며 옆으로 넘치거나 밀린 칸이 없어야 함
    expect(
      await rows.evaluate((el) => {
        const wide: string[] = [];
        for (let e: Element | null = el; e; e = e.parentElement)
          if (e.scrollLeft > 0 || e.scrollWidth > e.clientWidth + 1)
            wide.push(`${e.className} ${e.scrollWidth}>${e.clientWidth}`);
        return wide;
      })
    ).toEqual([]);
  });

  test('결과가 많으면 이어서 찾음', async ({ page }) => {
    await page.goto('/ko');
    await openFile(page, {
      name: 'many.bin',
      mimeType: '',
      buffer: Buffer.from('AB'.repeat(1500)),
    });
    await search(page, 'hex', '41 ?2');
    const rows = page
      .getByRole('list', { name: ko.searcher.results })
      .getByRole('listitem');
    await expect(rows).toHaveCount(1000);
    await page.getByRole('button', { name: ko.searcher.more }).click();
    await expect(rows).toHaveCount(1500);
    await expect.poll(() => selectedOffset(page)).toBe(2000);
    await expect(
      page.getByRole('button', { name: ko.searcher.more })
    ).toHaveCount(0);
  });
});

test.describe('해시 계산', () => {
  for (const algorithm of ['sha256', 'md5'] as const) {
    test(`${algorithm.toUpperCase()} 값이 실제 파일 해시와 같음`, async ({
      page,
    }) => {
      const expected = createHash(algorithm)
        .update(readFileSync(FIXTURES.jpeg))
        .digest('hex');

      await page.goto('/ko');
      await openFile(page, FIXTURES.jpeg);
      await page.getByRole('tab', { name: ko.tools.convert }).click();
      await page
        .getByRole('button', {
          name: ko.calculateHash.calculateTooltip.replace(
            '{type}',
            algorithm.toUpperCase()
          ),
        })
        .click();

      await expect(
        page.getByText(new RegExp(`^${expected}$`, 'i'))
      ).toBeVisible();
    });
  }
});

test('알림 목록을 열면 떠 있는 알림은 접혀 목록을 가리지 않음', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.jpeg);
  await page.getByRole('tab', { name: ko.tools.convert }).click();
  await page
    .getByRole('button', {
      name: ko.calculateHash.calculateTooltip.replace('{type}', 'MD5'),
    })
    .click();
  const toasts = page.locator('[data-toasts] > *');
  await expect(toasts).toHaveCount(1);
  await page
    .getByRole('button', { name: messages.notifications.openNotifications })
    .click();
  // 알림이 스스로 사라지기(4초) 전에 접힘
  await expect(toasts).toHaveCount(0, { timeout: 1500 });
  await expect(
    page.getByText(messages.HASH_CALCULATION_SUCCESS.title)
  ).toBeVisible();
});

test('변환: 텍스트가 아닌 바이트를 디코딩하면 그렇다고 알림', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.png);
  await page.getByRole('tab', { name: ko.tools.convert }).click();
  await page.getByRole('button', { name: 'HEX', exact: true }).click();
  const input = page.getByPlaceholder(ko.dataConverter.inputPlaceholder);
  const decode = page.getByRole('button', {
    name: ko.dataConverter.decode,
    exact: true,
  });
  const note = page.getByText(ko.dataConverter.notText);
  await input.fill('ffd8ffe0');
  await decode.click();
  await expect(note).toBeVisible();
  await input.fill('48 65 6c 6c 6f');
  await decode.click();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible();
  await expect(note).toHaveCount(0);
});

test('검색: Hex로 찾은 결과는 종류를 텍스트로 바꿔 대소문자 구분을 눌러도 남음', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.jpeg);
  await search(page, 'hex', 'FFD9');
  await expect.poll(() => selectedOffset(page)).not.toBeNull();
  const at = await selectedOffset(page);
  const shown = page.getByText('FFD9', { exact: false }).last();
  await expect(shown).toBeVisible();
  await choose(
    page.getByRole('combobox', { name: ko.searcher.typeLabel }),
    ko.searcher.textOption
  );
  await page.getByRole('button', { name: ko.searcher.matchCase }).click();
  // 시키지 않은 텍스트 검색이 돌거나 결과가 지워지지 않음
  await expect(shown).toBeVisible();
  expect(await selectedOffset(page)).toBe(at);
});

test('검색 결과 줄: 옆 칸이 좁아도 찾은 글자가 잘리지 않고 보임', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.jpeg);
  await search(page, 'text', 'E2E');
  // 도구 칸을 더 좁힘
  await dragSider(page, 'right', 60);
  const row = page
    .getByRole('list', { name: ko.searcher.results })
    .getByRole('button')
    .first();
  await expect(row).toBeVisible();
  const mark = (await row.locator('mark').boundingBox())!;
  const box = (await row.boundingBox())!;
  expect(mark.width).toBeGreaterThan(10);
  expect(mark.x).toBeGreaterThanOrEqual(box.x);
  expect(mark.x + mark.width).toBeLessThanOrEqual(box.x + box.width);
  // 인코딩 표시에 가리지도 않음
  const tag = await row.locator('small').boundingBox();
  if (tag) expect(mark.x + mark.width).toBeLessThanOrEqual(tag.x);
});

test('변환: BOM도 바이트로 남겨, 교체해 다시 인코딩하면 같은 바이트', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.png);
  await page.getByRole('tab', { name: ko.tools.convert }).click();
  await page.getByRole('button', { name: 'HEX', exact: true }).click();
  const input = page.getByPlaceholder(ko.dataConverter.inputPlaceholder);
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true });
  await input.fill('EF BB BF 48 69');
  await button(ko.dataConverter.decode).click();
  await button(ko.dataConverter.swap).click();
  await button(ko.dataConverter.encode).click();
  await expect(page.getByText('EF BB BF 48 69', { exact: true })).toBeVisible();
});
