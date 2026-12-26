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

/** 지도 타일·주소 서버 어느 쪽으로든 나간 요청 수 */
function countMapRequests(page: Page) {
  const sent: string[] = [];
  page.on('request', (r) => {
    if (/openstreetmap\.org/.test(r.url())) sent.push(r.url());
  });
  return sent;
}

test("'지도 보기'를 누르기 전에는 좌표를 보내지 않고, 누르면 주소를 불러옴", async ({
  page,
}) => {
  const requests = await mockMapServices(page);
  const sent = countMapRequests(page);
  // 예전 기본값이 저장된 사용자도 자동으로 보내지 않아야 함
  await presetConfig(page, { analysis: { locationTracking: true } });
  await page.goto('/ko');
  await openFile(page, FIXTURES.jpegGps);

  const show = page.getByRole('button', { name: ko.map.show });
  await expect(show).toBeVisible();
  await expect(page.getByText(ko.map.sendNotice)).toBeVisible();
  expect(sent).toHaveLength(0);

  await show.click();
  await expect(page.getByText(ADDRESS)).toBeVisible();
  expect(requests).toHaveLength(1);
  expect(requests[0]).toContain('lat=37.5665');
  expect(requests[0]).toContain('lon=126.978');
  expect(requests[0]).toContain('accept-language=ko');
});

test('지도 자동으로 보기를 켜면 파일을 다시 열지 않아도 주소를 불러옴', async ({
  page,
}) => {
  const requests = await mockMapServices(page);
  await page.goto('/ko');
  await openFile(page, FIXTURES.jpegGps);
  await expect(page.getByRole('button', { name: ko.map.show })).toBeVisible();
  expect(requests).toHaveLength(0);

  await page.getByRole('button', { name: ko.settings.title }).click();
  await page
    .getByText(ko.settings.analysis.mapAutoLoad, { exact: true })
    .locator('..')
    .getByRole('switch')
    .click();
  await page.keyboard.press('Escape');

  await expect(page.getByText(ADDRESS)).toBeVisible();
  expect(requests).toHaveLength(1);
});
