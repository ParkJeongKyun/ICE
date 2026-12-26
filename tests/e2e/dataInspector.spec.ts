/**
 * 데이터 검사 패널: 설정을 바꾸면 선택을 다시 하지 않아도 바로 반영되는지
 * (예전에는 값 계산이 선택한 바이트·엔디안이 바뀔 때만 다시 돌아, 날짜 형식을 바꿔도 다른 바이트를 고를 때까지 그대로였음)
 */
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import { openFile, patternFile, choose } from './helpers';

/** 데이터 검사 패널의 time_t (32비트) 값 */
async function inspectedTimeT32(page: Page) {
  const text = await page.locator('body').innerText();
  const match = new RegExp(`${ko.dataInspector.dataTypes.timeT32}\\n(.+)`).exec(
    text
  );
  return match ? match[1] : null;
}

test('날짜 형식을 바꾸면 선택한 값의 시간 표시가 바로 바뀜', async ({
  page,
}) => {
  await page.goto('/ko');
  // 4바이트마다 자기 오프셋을 적은 파일: 0x1000의 time_t는 4096초 (1970-01-01 01:08:16 UTC)
  await openFile(page, patternFile(1024 * 1024));
  await expect(page.getByTestId('hex-canvas')).toBeVisible();

  const input = page.getByPlaceholder(ko.offsetNavigator.hexPlaceholder);
  await input.fill('1000');
  await input.press('Enter');
  // 기본 날짜 형식은 ISO (YYYY-MM-DD)
  await expect.poll(() => inspectedTimeT32(page)).toMatch(/^1970-01-01 /);

  // 설정에서 날짜 형식을 US (MM/DD/YYYY)로 (다른 바이트는 고르지 않음)
  await page.getByRole('button', { name: ko.settings.title }).click();
  await choose(
    page.getByRole('combobox', { name: ko.settings.ui.dateFormat }),
    ko.settings.ui.dateFormatOptions.US
  );
  await page.keyboard.press('Escape');

  await expect.poll(() => inspectedTimeT32(page)).toMatch(/^01\/01\/1970 /);
});

test('시간대를 UTC로 바꾸면 UTC 시각과 차이(+00:00)를 바로 보여 줌', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, patternFile(1024 * 1024));
  await expect(page.getByTestId('hex-canvas')).toBeVisible();
  const input = page.getByPlaceholder(ko.offsetNavigator.hexPlaceholder);
  await input.fill('1000');
  await input.press('Enter');

  await page.getByRole('button', { name: ko.settings.title }).click();
  await choose(
    page.getByRole('combobox', { name: ko.settings.ui.timeZone }),
    ko.settings.ui.timeZoneOptions.utc
  );
  await page.keyboard.press('Escape');

  await expect
    .poll(() => inspectedTimeT32(page))
    .toBe('1970-01-01 01:08:16 +00:00');
});
