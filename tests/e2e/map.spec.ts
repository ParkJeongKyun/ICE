/**
 * 지도: 사진의 GPS 좌표로 주소를 불러와 보여 줌
 * 주소 서버 (nominatim)와 지도 타일 (OpenStreetMap)은 가짜 응답으로 바꿔 실제로는 보내지 않음
 */
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import { FIXTURES, openFile, presetConfig } from './helpers';

const ADDRESS = '테스트 주소, 중구, 서울특별시, 대한민국';

/** 주소 요청은 가짜 주소로 답하고, 받은 요청 주소를 모아 둠 (지도 타일은 막음) */
async function mockMapServices(page: Page) {
  const requests: string[] = [];
  await page.route(/nominatim\.openstreetmap\.org/, (route) => {
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': '*',
    };
    // 브라우저가 먼저 보내는 확인 요청 (preflight)은 세지 않음
    if (route.request().method() === 'OPTIONS')
      return route.fulfill({ status: 204, headers });
    requests.push(route.request().url());
    return route.fulfill({
      headers,
      json: { display_name: ADDRESS, address: {} },
    });
  });
  await page.route(/tile\.openstreetmap\.org/, (route) => route.abort());
  return requests;
}

test('GPS가 있는 사진은 좌표로 주소를 불러와 보여 줌', async ({ page }) => {
  const requests = await mockMapServices(page);
  await page.goto('/ko');
  await openFile(page, FIXTURES.jpegGps);

  await expect(page.getByText(ADDRESS)).toBeVisible();
  expect(requests).toHaveLength(1);
  expect(requests[0]).toContain('lat=37.5665');
  expect(requests[0]).toContain('lon=126.978');
  expect(requests[0]).toContain('accept-language=ko');
});

test('위치 정보 전송을 다시 켜면 파일을 다시 열지 않아도 주소를 불러옴', async ({
  page,
}) => {
  // 예전에는 다시 켜도 지도만 나오고 주소는 좌표인 채로 남았음
  const requests = await mockMapServices(page);
  await presetConfig(page, { analysis: { locationTracking: false } });
  await page.goto('/ko');
  await openFile(page, FIXTURES.jpegGps);

  // 꺼져 있으면 지도 대신 안내가 나오고 주소 서버로 아무것도 보내지 않음
  await expect(page.getByText(ko.map.locationTrackingDisabled)).toBeVisible();
  expect(requests).toHaveLength(0);

  await page.getByRole('button', { name: ko.settings.title }).click();
  await page
    .getByText(ko.settings.analysis.locationTracking, { exact: true })
    .locator('..')
    .getByRole('switch')
    .click();
  await page.keyboard.press('Escape');

  await expect(page.getByText(ADDRESS)).toBeVisible();
  expect(requests).toHaveLength(1);
});
