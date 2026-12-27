/** YARA 규칙: 열린 파일과 디스크 이미지 안의 파일 검사 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import { FIXTURES, PNG_TEXT, openFile, selectedOffset } from './helpers';

const t = ko.yara;
const d = ko.diskExplorer;
const yar = (name: string, text: string) => ({
  name,
  mimeType: 'text/plain',
  buffer: Buffer.from(text),
});
const GOOD = yar(
  'good.yar',
  `import "math"
private rule helper { condition: filesize > 0 }
rule png_text : picture {
  meta: author = "테스트"
  strings: $a = "${PNG_TEXT}" $hidden = "zzzz"
  condition: helper and any of them
}
rule only_condition { condition: math.entropy(0, filesize) > 0 }
rule ice_text { strings: $a = "ice disk" nocase condition: $a }`
);
const BAD = yar('bad.yar', 'rule broken { condition: nothing_here }');
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

test('열린 파일: 일치한 규칙과 위치, 누르면 그 자리로, 잘못된 규칙은 이유를', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  await page.goto('/ko');
  await openFile(page, FIXTURES.png);
  await page.getByRole('button', { name: t.title }).click();
  // 엔진은 규칙을 열 때 받음
  expect(requests.filter((u) => u.includes('yara_x'))).toEqual([]);
  const rules = page.locator(`input[type=file][aria-label="${t.addRules}"]`);
  await rules.setInputFiles([GOOD, BAD]);
  await expect(page.getByText('nothing_here').first()).toBeVisible();
  await expect(
    page.getByText(t.badRules.replace('{name}', 'bad.yar'))
  ).toBeVisible();
  await button(page, t.scanFile).click();

  const matches = page.getByRole('list', { name: t.matches });
  await expect(matches.getByRole('listitem')).toHaveCount(2);
  await expect(matches).toContainText('png_text');
  await expect(matches).toContainText('good.yar · picture');
  await expect(matches).toContainText('author: 테스트');
  await expect(matches).toContainText(t.conditionOnly);
  await expect(matches).not.toContainText('helper');
  await expect(matches).not.toContainText('$hidden');
  await expect(page.getByText(t.caution)).toBeVisible();

  const at = readFileSync(FIXTURES.png).indexOf(PNG_TEXT);
  await button(page, `0x${at.toString(16).toUpperCase()}`).click();
  await expect.poll(() => selectedOffset(page)).toBe(at);

  // 많이 나와야 맞는 조건도 (결과에는 앞의 1000곳만 담김)
  await openFile(page, {
    name: 'many.bin',
    mimeType: '',
    buffer: Buffer.from('abcd'.repeat(2000)),
  });
  await rules.setInputFiles(
    yar('many.yar', 'rule many { strings: $a = "abcd" condition: #a > 1500 }')
  );
  await button(page, t.scanFile).click();
  await expect(matches).toContainText('many');
  await button(page, t.removeRules.replace('{name}', 'many.yar')).click();

  // 규칙을 바꾸면 앞의 결과는 지움
  await button(page, t.removeRules.replace('{name}', 'good.yar')).click();
  await expect(matches).toHaveCount(0);
  await expect(button(page, t.scanFile)).toHaveCount(0);
});

test('디스크 이미지: 고른 파일들을 검사하고, 열면 그 자리로, CSV', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.disk);
  const open = page.getByRole('button', { name: d.searchAll });
  await expect(open).toBeEnabled({ timeout: 60_000 });
  await open.click();
  const panel = page.getByRole('region', { name: d.searchAll });
  await panel.getByRole('button', { name: d.yara, exact: true }).click();
  const scan = panel.getByRole('button', { name: t.scanFiles, exact: true });
  await expect(scan).toBeDisabled();

  // 규칙을 쓰는 칸을 열어도 아래의 탭 줄로 넘치지 않고, 단추가 칸 안에 보임
  await panel.getByRole('button', { name: t.typeRules }).click();
  const bottom = async (name: string) => {
    const box = (await panel
      .getByRole('button', { name, exact: true })
      .boundingBox())!;
    return box.y + box.height;
  };
  const edge = async () => {
    const box = (await panel.boundingBox())!;
    return box.y + box.height;
  };
  expect(await bottom(t.applyRules)).toBeLessThanOrEqual(await edge());
  const tabs = (await page
    .getByRole('tablist', { name: ko.common.openFiles })
    .boundingBox())!;
  expect(tabs.y).toBeGreaterThanOrEqual((await edge()) - 1);
  await panel.getByRole('button', { name: t.closeRules, exact: true }).click();
  await panel.locator('input[type=file]').setInputFiles(GOOD);

  await panel.getByRole('searchbox', { name: t.target }).fill('read*');
  await scan.click();
  const done = (total: number, count: number) =>
    panel.getByText(
      t.finished.replace('{total}', `${total}`).replace('{count}', `${count}`)
    );
  await expect(done(1, 1)).toBeVisible();
  const rows = panel
    .getByRole('row')
    .filter({ has: page.getByRole('gridcell') });
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('readme.txt');
  await expect(rows.first()).toContainText('ice_text');
  // 줄을 고르면 일치한 자리들이 보임 (고르기 전에는 결과 줄만)
  const jump = panel.getByRole('button', { name: '0x0', exact: true });
  await expect(jump).toHaveCount(0);
  await rows.first().click();
  await jump.click();
  await expect(page.getByRole('tab', { name: /readme\.txt/ })).toBeVisible();
  await expect.poll(() => selectedOffset(page)).toBe(0);

  // 모두: 지워진 파일까지
  await panel.getByRole('searchbox', { name: t.target }).fill('');
  await expect(
    panel.getByText(d.resultsOf.replace('{query}', 'read*'))
  ).toBeVisible();
  await scan.click();
  await expect(panel.getByText(/개 중 \d+개가 일치/)).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    panel.getByRole('button', { name: d.exportCsv }).click(),
  ]);
  const csv = readFileSync(await download.path(), 'utf8');
  expect(csv).toContain('/readme.txt');
  expect(csv).toContain('only_condition');
  // 읽지 못하는 파티션이 있으므로 이름에도 남음
  expect(download.suggestedFilename()).toBe('disk.img-yara-incomplete.csv');
});

test('규칙 직접 입력: 잘못 쓰면 이유를, 고쳐서 적용하면 불러온 파일과 함께 검사', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.png);
  await page.getByRole('button', { name: t.title }).click();
  await page
    .locator(`input[type=file][aria-label="${t.addRules}"]`)
    .setInputFiles(GOOD);
  await button(page, t.typeRules).click();
  const editor = page.getByRole('textbox', { name: t.typeRules });
  await expect(editor).toHaveValue(/rule my_rule/);
  await expect(page.getByText(t.notApplied)).toBeVisible();

  // 잘못 쓴 것은 이유를 알리고, 쓰던 칸은 그대로
  await editor.fill('rule typed { condition: nothing_here }');
  await editor.press('ControlOrMeta+Enter');
  await expect(
    page.getByText(t.badRules.replace('{name}', t.typedName))
  ).toBeVisible();
  await expect(page.getByText(t.notApplied)).toHaveCount(0);

  const text = `rule typed { strings: $a = "${PNG_TEXT}" condition: $a }`;
  await editor.fill(text);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    button(page, t.saveRules).click(),
  ]);
  expect(download.suggestedFilename()).toBe('rules.yar');
  expect(readFileSync(await download.path(), 'utf8')).toBe(text);
  await button(page, t.applyRules).click();
  await expect(editor).toHaveCount(0);
  await button(page, t.scanFile).click();
  const matches = page.getByRole('list', { name: t.matches });
  await expect(matches).toContainText('png_text');
  await expect(matches).toContainText(t.typedName);

  // 적용하지 않고 닫아도 다시 열면 그대로
  await button(page, t.typeRules).click();
  await editor.fill(`${text} `);
  await page.getByText(t.closeRules, { exact: true }).click();
  await button(page, t.typeRules).click();
  await expect(editor).toHaveValue(`${text} `);
  await editor.fill(text);
  await page.getByText(t.closeRules, { exact: true }).click();

  // 다시 열면 쓴 그대로, 비워서 적용하면 빠지고 파일의 규칙은 남음
  await button(page, t.typeRules).click();
  await expect(editor).toHaveValue(text);
  await editor.fill('');
  await button(page, t.applyRules).click();
  await expect(editor).toHaveCount(0);
  await expect(page.getByText(t.typedName, { exact: true })).toHaveCount(0);
  await expect(page.getByText('good.yar', { exact: true })).toBeVisible();
});

test('디스크 이미지: 엔진 일부가 뜨지 못해도 나머지로 모두 검사하고, 하나도 못 뜨면 알림', async ({
  page,
  context,
}) => {
  let started = 0;
  let allowed = (n: number) => n !== 3;
  await context.route(/yara_x_js_bg\..*\.wasm/, (route) =>
    allowed(++started) ? route.continue() : route.abort()
  );
  await page.goto('/ko');
  await openFile(page, FIXTURES.disk);
  const open = page.getByRole('button', { name: d.searchAll });
  await expect(open).toBeEnabled({ timeout: 60_000 });
  await open.click();
  const panel = page.getByRole('region', { name: d.searchAll });
  await panel.getByRole('button', { name: d.yara, exact: true }).click();
  await panel.locator('input[type=file]').setInputFiles(GOOD);
  const scan = panel.getByRole('button', { name: t.scanFiles, exact: true });
  await scan.click();
  await expect(panel.getByText(/개 중 \d+개가 일치/)).toBeVisible();
  expect(started).toBeGreaterThan(2);

  allowed = () => false;
  await scan.click();
  await expect(panel.getByText(t.scanFailed)).toBeVisible();
});
