/** 디스크 이미지 전체의 내용에서 찾기: 어느 파일인지, 지워진 파일, 빈 자리, 파일을 열어 그 자리로 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import { FIXTURES, openFile, selectedOffset } from './helpers';

const t = ko.diskExplorer;
const panel = (page: Page) => page.getByRole('region', { name: t.searchAll });
const rows = (page: Page) =>
  panel(page)
    .getByRole('row')
    .filter({ has: page.getByRole('gridcell') });

async function openContents(page: Page) {
  const button = page.getByRole('button', { name: t.searchAll });
  await expect(button).toBeEnabled({ timeout: 60_000 });
  await button.click();
  await panel(page)
    .getByRole('button', { name: t.contents, exact: true })
    .click();
}
async function find(page: Page, text: string) {
  const input = page.getByRole('searchbox', { name: t.contentSearch });
  await input.fill(text);
  await input.press('Enter');
  await expect(panel(page).getByText(t.contentLimits)).toBeVisible();
}

test('살아 있는 파일, 지워진 파일, 빈 자리의 내용을 찾고 그 자리로', async ({
  page,
}) => {
  const image = Buffer.from(readFileSync(FIXTURES.disk));
  const word = 'ICE disk image test';
  const at = image.indexOf(word);
  // 첫 파티션 끝의 빈 클러스터와, 파티션 사이가 아닌 디스크 맨 앞(파티션 밖)에 흔적을 남김
  const free = 2 * 1024 * 1024 - 512 * 8;
  expect(image.subarray(free, free + 64).every((b) => b === 0)).toBe(true);
  image.write('비밀 문서', free, 'utf16le');
  image.write('비밀 문서', 4096, 'utf8');

  await page.goto('/ko');
  await openFile(page, { name: 'disk.img', mimeType: '', buffer: image });
  await openContents(page);
  await find(page, word.toLowerCase());
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first()).toContainText('/readme.txt');
  await expect(rows(page).first()).toContainText(
    `0x${at.toString(16).toUpperCase()}`
  );
  // 고른 자리 주변의 헥스가 디스크의 위치와 함께
  await expect(panel(page).locator('pre')).toContainText('ICE disk image t');

  await rows(page).first().dblclick();
  await expect(page.getByRole('tab', { name: /readme\.txt/ })).toBeVisible();
  await expect.poll(() => selectedOffset(page)).toBe(0);

  await find(page, '비밀 문서');
  await expect(rows(page)).toHaveCount(2);
  await expect(rows(page).nth(0)).toContainText(t.use_outside);
  await expect(rows(page).nth(1)).toContainText(t.use_free);
  await expect(rows(page).nth(1)).toContainText('UTF-16LE');

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    panel(page).getByRole('button', { name: t.exportCsv }).click(),
  ]);
  // 읽지 못하는 파티션이 있으므로 이름에도 남음
  expect(download.suggestedFilename()).toBe('disk.img-content-incomplete.csv');
  const csv = readFileSync(await download.path(), 'utf8');
  expect(csv).toContain(`${free},`);
  expect(csv).toContain('비밀 문서');

  // 검색어를 고치면 아래가 무엇의 결과인지 알림
  await page
    .getByRole('searchbox', { name: t.contentSearch })
    .fill('이런 글은 없음');
  await expect(
    panel(page).getByText(t.resultsOf.replace('{query}', '비밀 문서'))
  ).toBeVisible();
  await find(page, '이런 글은 없음');
  await expect(panel(page)).toContainText(t.noMatch);
});

test('E01: 압축을 푼 디스크에서 찾음', async ({ page }) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.ewf);
  await openContents(page);
  // MFT 레코드의 시작 표시: 압축된 E01 파일에는 그대로 없음
  expect(readFileSync(FIXTURES.ewf).indexOf('FILE0')).toBe(-1);
  await find(page, 'FILE0');
  await expect(rows(page).first()).toContainText('$MFT');
});

test('어느 파일에도 들지 않은 자리: 원시 이미지는 이미지 탭의 헥스에서 그 자리로', async ({
  page,
}) => {
  const image = Buffer.from(readFileSync(FIXTURES.disk));
  // 부트 섹터의 파일시스템 이름 (폴더·메타데이터 영역)
  const at = image.indexOf('FAT12   ');
  await page.goto('/ko');
  await openFile(page, FIXTURES.disk);
  await openContents(page);
  await find(page, 'FAT12   ');
  const hit = rows(page).filter({
    hasText: `0x${at.toString(16).toUpperCase()}`,
  });
  await expect(hit).toHaveCount(1);
  await hit.dblclick();
  await expect.poll(() => selectedOffset(page)).toBe(at);
  await expect(
    page.getByRole('tab', { name: /disk\.img/, selected: true })
  ).toBeVisible();
});
