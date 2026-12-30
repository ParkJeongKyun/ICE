/** 텍스트 탭: 인코딩 알아보기, 글자와 헥스의 자리, 큰 파일을 쪽으로 넘겨 보기 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import ts from 'typescript';
import ko from '../../src/locales/ko/translation.json';
import { FIXTURES, openFile, selectedOffset, choose } from './helpers';

test('글자로 바꾸는 규칙이 브라우저의 표준 변환과 같음 (깨진 바이트까지)', async ({
  page,
}) => {
  // 앱의 코드를 그대로 브라우저에서 돌림
  const { outputText } = ts.transpileModule(
    readFileSync('src/utils/textDecode.ts', 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.ES2022, target: 99 } }
  );
  const result = await page.evaluate(async (code) => {
    const url = URL.createObjectURL(
      new Blob([code], { type: 'text/javascript' })
    );
    const { decodeText, TEXT_ENCODINGS } = await import(url);
    let seed = 7;
    const next = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) >> 8;
    const likely = [
      0x41, 0x0a, 0x80, 0x9f, 0xa0, 0xbf, 0xb0, 0xa1, 0xc2, 0xd8, 0xdc, 0xe0,
      0xed, 0xf0, 0xf4, 0xff, 0xac, 0x00, 0x5b, 0xc7,
    ];
    const wrong: string[] = [];
    let checked = 0;
    const check = (b: Uint8Array, encoding: string) => {
      const { text, offsets } = decodeText(b, encoding);
      const right = new TextDecoder(
        encoding === 'cp949' ? 'euc-kr' : encoding,
        {
          ignoreBOM: true,
        }
      ).decode(b);
      checked++;
      if (
        text !== right ||
        offsets.length !== text.length + 1 ||
        offsets[text.length] !== b.length
      )
        wrong.push(`${encoding} [${b}] ${JSON.stringify([text, right])}`);
    };
    for (const encoding of TEXT_ENCODINGS)
      for (let round = 0; round < 20_000; round++)
        check(
          Uint8Array.from({ length: next() % 24 }, () =>
            next() % 3 ? likely[next() % likely.length] : next() % 256
          ),
          encoding
        );
    // CP949의 두 바이트 조합 모두
    for (let lead = 0x80; lead <= 0xff; lead++)
      for (let trail = 0; trail < 256; trail++)
        check(Uint8Array.from([lead, trail, 0x20]), 'cp949');
    return { checked, wrong: wrong.slice(0, 5), count: wrong.length };
  }, outputText);
  expect(result).toEqual({ checked: 132_768, wrong: [], count: 0 });
});

const f = ko.fileAnalysis;
const v = ko.textView;
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const text = (page: Page) => page.getByTestId('text-view');
const encoding = (page: Page) =>
  page.getByRole('combobox', { name: v.encoding });
/** 하단에 보이는 고른 바이트 수 */
const selectedLength = async (page: Page) =>
  Number(
    new RegExp(`${ko.footer.selection}:(\\d+)`).exec(
      await page.locator('body').innerText()
    )?.[1] ?? NaN
  );
/** 화면에서 wanted가 있는 네모 */
const boxOf = (page: Page, wanted: string) =>
  text(page).evaluate((root, find) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode()); ) {
      const at = n.textContent!.indexOf(find);
      if (at < 0) continue;
      const range = document.createRange();
      range.setStart(n, at);
      range.setEnd(n, at + find.length);
      const { left, right, top, bottom } = range.getBoundingClientRect();
      return { left, right, y: (top + bottom) / 2 };
    }
    throw new Error(`글이 없음: ${find}`);
  }, wanted);
/** wanted를 마우스로 끌어 고름 */
async function dragOver(page: Page, wanted: string) {
  const { left, right, y } = await boxOf(page, wanted);
  await page.mouse.move(left + 1, y);
  await page.mouse.down();
  await page.mouse.move(right - 1, y, { steps: 4 });
  await page.mouse.up();
}
const goTo = async (page: Page, offset: number) => {
  const input = page.getByPlaceholder(ko.offsetNavigator.hexPlaceholder);
  await input.fill(offset.toString(16));
  await input.press('Enter');
  await expect.poll(() => selectedOffset(page)).toBe(offset);
};
/** 줄마다 번호: "0000001 한글\\n" (15바이트) */
const line = (n: number) => `${String(n).padStart(7, '0')} 한글`;
const LINES = 200_000;
const big = () => ({
  name: 'big.log',
  mimeType: '',
  buffer: Buffer.from(
    Array.from({ length: LINES }, (_, n) => line(n) + '\n').join('')
  ),
});
/** 화면에 보이는 줄 번호 */
const shown = (page: Page) =>
  text(page)
    .locator('[data-line]')
    .evaluateAll((all) => all.map((el) => parseInt(el.textContent!, 10)));

// "메모\r\n통장 사본 A\r\n끝" (CP949)
const CP949 = Buffer.from('b8deb8f00d0ac5ebc0e520bbe7babb20410d0ab3a1', 'hex');

test('CP949 한글: 자동으로 알아보고, 끌어 고르면 헥스의 같은 바이트가 골라지고 복사됨', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/ko');
  await openFile(page, { name: '메모.txt', mimeType: '', buffer: CP949 });
  await expect(text(page)).toContainText('통장 사본 A');
  await expect(encoding(page)).toHaveText(`CP949 (EUC-KR) · ${v.detected}`);
  await expect(page.getByText(ko.fileInfo.analysisText)).toBeVisible();
  await expect(button(page, v.copy)).toBeDisabled();
  await dragOver(page, '사본');
  await expect.poll(() => selectedOffset(page)).toBe(11);
  expect(await selectedLength(page)).toBe(4);
  await expect(text(page).locator('mark')).toHaveText('사본');
  await text(page).press('ControlOrMeta+c');
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe('사본');
  // 앞의 위치를 누르면 그 줄 (줄 바꿈은 빼고), 두 번 누르면 낱말
  await text(page).getByText('00000006', { exact: true }).click();
  await expect.poll(() => selectedOffset(page)).toBe(6);
  expect(await selectedLength(page)).toBe(11);
  const word = await boxOf(page, '통장');
  await page.mouse.dblclick(word.left + 4, word.y);
  await expect.poll(() => selectedLength(page)).toBe(4);
  // 헥스에서 고르면 글에도 표시됨
  await goTo(page, 16);
  await expect(text(page).locator('mark')).toHaveText('A');
  // 다른 인코딩으로 읽으면 글자가 달라지고, 탭을 오가도 고른 것 그대로
  await choose(encoding(page), 'UTF-8');
  await expect(text(page)).toContainText('\uFFFD');
  await openFile(page, FIXTURES.jpeg);
  // 다 열리기 전에 누르면 새로 연 탭으로 다시 넘어감
  await expect(
    page.getByRole('tab', { name: 'sample.jpg', selected: true })
  ).toBeVisible();
  await page.getByRole('tab', { name: '메모.txt' }).click();
  await expect(encoding(page)).toHaveText('UTF-8');
});

test('큰 글 파일: 헥스 뷰어처럼 끊김 없이 스크롤하고, 막대로 아무 데나, 헥스에서 고른 자리로', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, big());
  await expect(text(page)).toContainText(line(0));
  const first = async () => (await shown(page))[0];
  /** 보이는 줄이 이어지는지 */
  const inOrder = async () => {
    const now = await shown(page);
    expect(now).toEqual(now.map((_, i) => now[0] + i));
    return now;
  };
  // 보이는 만큼만 그림
  expect((await inOrder()).length).toBeLessThan(60);
  await text(page).hover();
  await page.mouse.wheel(0, 180);
  await expect.poll(first).toBe(10);
  await page.mouse.wheel(0, -54);
  await expect.poll(first).toBe(7);
  await inOrder();

  await text(page).focus();
  await page.keyboard.press('ArrowDown');
  await expect.poll(first).toBe(8);
  await page.keyboard.press('End');
  await expect.poll(async () => (await shown(page)).at(-1)).toBe(LINES - 1);
  const bottom = await first();
  await page.mouse.wheel(0, 2000);
  await page.waitForTimeout(200);
  expect(await first()).toBe(bottom);
  await page.keyboard.press('Home');
  await expect.poll(first).toBe(0);

  // 아래로 끌고 나가면 굴러가며 고르고, 놓아도 보던 자리에 머무름
  const area = (await text(page).boundingBox())!;
  const from = await boxOf(page, line(2));
  await page.mouse.move(from.left + 1, from.y);
  await page.mouse.down();
  await page.mouse.move(from.left + 60, area.y + area.height + 20, {
    steps: 5,
  });
  await expect.poll(first).toBeGreaterThan(8);
  await page.mouse.up();
  await expect.poll(() => selectedOffset(page)).toBe(30);
  const stayed = await first();
  await page.waitForTimeout(300);
  expect(await first()).toBe(stayed);
  expect(stayed).toBeGreaterThan(8);
  await page.keyboard.press('Home');
  await expect.poll(first).toBe(0);

  // 막대를 가운데로 끌면 파일의 가운데쯤, 끝까지 끌면 마지막 줄
  const thumb = page.getByTestId('text-scrollbar-thumb');
  const track = (await page.getByTestId('text-scrollbar').boundingBox())!;
  const drag = async (to: number) => {
    const box = (await thumb.boundingBox())!;
    const x = box.x + box.width / 2;
    await page.mouse.move(x, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(x, to, { steps: 5 });
    await page.mouse.up();
  };
  await drag(track.y + track.height / 2);
  await expect.poll(first).toBeGreaterThan(LINES * 0.45);
  expect(await first()).toBeLessThan(LINES * 0.55);
  await inOrder();
  await drag(track.y + track.height + 50);
  await expect.poll(async () => (await shown(page)).at(-1)).toBe(LINES - 1);

  // 헥스에서 고른 자리가 든 줄로, 탭을 오가도 보던 자리
  await goTo(page, 15 * 100_000 + 3);
  await expect.poll(first).toBe(100_000 - 3);
  await expect(text(page).locator('mark')).toHaveText('0');
  await openFile(page, FIXTURES.jpeg);
  // 새 탭이 열려 앞으로 나온 뒤에 (느리면 누른 뒤에 열려 그 탭이 보임)
  await expect(
    page.getByRole('tab', { name: 'sample.jpg', selected: true })
  ).toBeVisible();
  await page.getByRole('tab', { name: 'big.log' }).click();
  await expect.poll(first).toBe(100_000 - 3);
});

test('어떤 파일이든 텍스트 탭이 있고, 처음 보는 것은 파일에 맞게', async ({
  page,
}) => {
  await page.goto('/ko');
  // 사진: 분석부터, 글로도 볼 수 있음
  await openFile(page, FIXTURES.jpeg);
  await expect(button(page, f.tags)).toHaveAttribute('aria-pressed', 'true');
  await button(page, f.plain).click();
  await expect(text(page)).toContainText('Exif');
  await expect(encoding(page)).toHaveText('Windows-1252');
  // 디스크 이미지, 이미지 안의 글 파일: 헥스부터
  await openFile(page, FIXTURES.disk);
  await expect(button(page, f.plain)).toBeVisible();
  await expect(text(page)).toHaveCount(0);
  await page
    .getByRole('treeitem', { name: 'readme.txt', exact: true })
    .click({ timeout: 60_000 });
  await expect(page.getByRole('tab', { name: 'readme.txt' })).toBeVisible();
  await expect(text(page)).toHaveCount(0);
  await button(page, f.plain).click();
  await expect(text(page)).toContainText('ICE disk image test');
  // 글만 보고 있으면 헥스의 그 자리로 가는 단추가 있음
  await dragOver(page, 'disk');
  await button(page, v.toHex).click();
  await expect(page.getByTestId('hex-viewer')).toBeVisible();
  await expect.poll(() => selectedOffset(page)).toBe(4);
  expect(await selectedLength(page)).toBe(4);
  // 휴대폰에서도
  await page.setViewportSize({ width: 390, height: 844 });
  await button(page, f.plain).click();
  await expect(text(page)).toContainText('ICE disk image test');
});

test('고른 자리로 가는 중에 폭이 바뀌어도 그 자리로 감', async ({ page }) => {
  await page.goto('/ko');
  await openFile(page, big());
  await expect(text(page)).toContainText(line(0));
  const first = async () => (await shown(page))[0];
  for (const [n, width] of [
    [100_000, 1160],
    [150_000, 1280],
    [50_000, 1200],
  ]) {
    await goTo(page, n * 15);
    // 휴대폰에서 자판이 내려갈 때처럼, 가는 도중에 화면 크기가 바뀜
    await page.setViewportSize({ width, height: 720 });
    await expect(text(page).locator('mark')).toBeVisible();
    expect(Math.abs((await first()) - n)).toBeLessThan(60);
  }
});

test('읽지 못하면 알리고, 다시 시도하면 가려던 자리로', async ({ page }) => {
  // 저장 장치가 빠진 것처럼 읽기를 실패하게 함
  await page.addInitScript(() => {
    const read = Blob.prototype.arrayBuffer;
    Blob.prototype.arrayBuffer = function () {
      return (window as unknown as { broken?: boolean }).broken
        ? Promise.reject(new DOMException('gone', 'NotReadableError'))
        : read.call(this);
    };
  });
  const setBroken = (broken: boolean) =>
    page.evaluate((now) => Object.assign(window, { broken: now }), broken);
  await page.goto('/ko');
  await openFile(page, big());
  await expect(text(page)).toContainText(line(0));
  const first = async () => (await shown(page))[0];
  await text(page).hover();
  await page.mouse.wheel(0, 180);
  await expect.poll(first).toBe(10);

  // 아직 읽지 않은 가운데로 (처음과 끝은 이미 읽어 둠)
  await setBroken(true);
  await goTo(page, 1_500_000);
  await expect(page.getByText(v.failed)).toBeVisible();
  // 틀린 글을 보이지 않음
  await expect(page.getByText(line(10))).toHaveCount(0);

  // 여전히 읽지 못하면 그대로 알림
  await button(page, v.retry).click();
  await page.waitForTimeout(300);
  await expect(page.getByText(v.failed)).toBeVisible();
  await setBroken(false);
  await button(page, v.retry).click();
  await expect(text(page).locator('mark')).toBeVisible();
  expect(await first()).toBeGreaterThan(99_000);
  expect(await first()).toBeLessThanOrEqual(100_000);
});

test('없는 바이트를 고르지 않음: 마지막 줄의 오른쪽과 아래, 오른쪽에서 왼쪽으로 쓰는 글', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, {
    name: 'end.txt',
    mimeType: '',
    buffer: Buffer.from('abc\nlast'),
  });
  await expect(text(page)).toContainText('last');
  const last = await boxOf(page, 'last');
  await page.mouse.click(last.right + 60, last.y);
  await expect.poll(() => selectedOffset(page)).toBe(7);
  expect(await selectedLength(page)).toBe(1);
  // 첫 줄의 오른쪽은 줄 바꿈
  const first = await boxOf(page, 'abc');
  await page.mouse.click(first.right + 60, first.y);
  await expect.poll(() => selectedOffset(page)).toBe(3);
  expect(await selectedLength(page)).toBe(1);
  // 마지막 줄 아래의 빈 곳 (글만 넓게 볼 때)
  await button(page, ko.centerView.together).click();
  await expect(page.getByTestId('hex-viewer')).toBeHidden();
  const area = (await text(page).boundingBox())!;
  await page.mouse.click(area.x + area.width / 2, area.y + area.height - 60);
  await expect.poll(() => selectedOffset(page)).toBe(7);
  expect(await selectedLength(page)).toBe(1);

  await openFile(page, {
    name: 'rtl.txt',
    mimeType: '',
    buffer: Buffer.from('אבגד'),
  });
  await expect(text(page)).toContainText('אבגד');
  for (const [i, char] of [...'אבגד'].entries()) {
    const box = await boxOf(page, char);
    await page.mouse.click((box.left + box.right) / 2, box.y);
    await expect.poll(() => selectedOffset(page)).toBe(i * 2);
    expect(await selectedLength(page)).toBe(2);
  }
});

test('고른 것이 있어도 다른 탭을 보고 오면 보던 자리, 이미지 안의 파일은 닫았다 열어도 고른 인코딩', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, big());
  const first = async () => (await shown(page))[0];
  await dragOver(page, line(1));
  await expect.poll(() => selectedOffset(page)).toBe(15);
  await text(page).press('End');
  await expect.poll(first).toBeGreaterThan(LINES - 100);
  const seen = await first();
  await openFile(page, FIXTURES.disk);
  const readme = page.getByRole('treeitem', {
    name: 'readme.txt',
    exact: true,
  });
  await readme.click({ timeout: 60_000 });
  await button(page, f.plain).click();
  await choose(encoding(page), 'UTF-16 BE');
  await page
    .getByRole('tab', { name: 'readme.txt' })
    .getByRole('button')
    .click();
  await readme.click();
  await expect(encoding(page)).toHaveText('UTF-16 BE');
  await page.getByRole('tab', { name: 'big.log' }).click();
  await expect.poll(first).toBe(seen);
});

test.describe('손가락', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });

  test('누르면 바로 그 글자가 골라지고, 끌면 스크롤만', async ({ page }) => {
    await page.goto('/ko');
    await openFile(page, big());
    await button(page, f.plain).tap();
    await expect(text(page)).toContainText(line(0));
    for (const n of [2, 5]) {
      const box = await boxOf(page, line(n));
      await page.touchscreen.tap(box.left + 3, box.y);
      await expect.poll(() => selectedOffset(page)).toBe(n * 15);
      expect(await selectedLength(page)).toBe(1);
    }
    // 위로 쓸어 올림
    const area = (await text(page).boundingBox())!;
    const cdp = await page.context().newCDPSession(page);
    const at = (y: number) => [{ x: area.x + 150, y }];
    const from = area.y + area.height - 20;
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: at(from),
    });
    for (let y = from; y > from - 120; y -= 20)
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: at(y),
      });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
    await expect
      .poll(async () => (await shown(page))[0])
      .toBeGreaterThanOrEqual(4);
    expect(await selectedOffset(page)).toBe(75);
    expect(await selectedLength(page)).toBe(1);

    // 스크롤 막대를 눌러도 고른 것은 그대로
    const thumb = (await page
      .getByTestId('text-scrollbar-thumb')
      .boundingBox())!;
    await page.touchscreen.tap(
      thumb.x + thumb.width / 2,
      thumb.y + thumb.height / 2
    );
    await page.waitForTimeout(300);
    expect(await selectedOffset(page)).toBe(75);
    expect(await selectedLength(page)).toBe(1);
  });
});

test('Ctrl/⌘+A는 파일 전체를 고름 (화면의 글자를 모두 고르지 않음)', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, { name: '메모.txt', mimeType: '', buffer: CP949 });
  await expect(text(page)).toContainText('통장 사본 A');
  await text(page).focus();
  await text(page).press('ControlOrMeta+a');
  await expect.poll(() => selectedLength(page)).toBe(CP949.length);
  expect(await selectedOffset(page)).toBe(0);
  expect(await page.evaluate(() => `${window.getSelection()}`)).toBe('');
});
