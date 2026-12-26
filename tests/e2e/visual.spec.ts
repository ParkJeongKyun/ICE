/**
 * 화면 회귀 테스트 (@visual)
 * 기준 이미지와 픽셀 단위로 비교. 의도한 디자인 변경이면 기준 이미지를 갱신:
 *   npm run test:visual:update
 */
import { expect, test } from '@playwright/test';
import { EXIF_MAKE, FIXTURES, openFile } from './helpers';

test.describe('화면 @visual', () => {
  test('시작 화면', async ({ page }) => {
    await page.goto('/ko');

    await expect(page).toHaveScreenshot('home.png');
  });

  test('JPEG 분석 결과', async ({ page }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.jpeg);
    await expect(page.getByText(EXIF_MAKE)).toBeVisible();
    // 알림은 screenshot.css에서 가림 (분석이 오래 걸릴 때만 떠서 환경마다 다름)

    await expect(page).toHaveScreenshot('analysis-jpeg.png', {
      // 파일 수정 시간은 생성 시점마다 다름
      mask: [
        page.getByText(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} [+-]\d{2}:\d{2}$/),
      ],
    });
  });
});
