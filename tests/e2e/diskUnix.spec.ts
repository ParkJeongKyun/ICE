/** 리눅스(ext4)와 맥(HFS+) 이미지도 다른 디스크처럼: 열고, 시각과 권한을 보고, 지워진 것을 알림 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { expect, test, type Page, type TestInfo } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import { openFile, presetConfig, choose } from './helpers';

const t = ko.diskExplorer;
const node = (page: Page, name: string) =>
  page
    .getByRole('tree', { name: t.title })
    .getByRole('treeitem', { name, exact: true });

/** 압축해 둔 시험 이미지를 풀어 엶 */
async function openImage(page: Page, info: TestInfo, name: string) {
  const path = info.outputPath(name);
  const packed = readFileSync(join(__dirname, `../fixtures/${name}.gz`));
  writeFileSync(path, gunzipSync(packed));
  await openFile(page, path);
}

test('ext4: 1970년 전의 시각과 권한, 링크, 지운 시각', async ({
  page,
}, info) => {
  await presetConfig(page, { ui: { timeZone: 'utc' } });
  await page.goto('/ko');
  await openImage(page, info, 'ext4.img');
  await expect(node(page, 'ICE-EXT4 · ext4')).toBeVisible({ timeout: 60_000 });

  await node(page, 'old.txt').click();
  await expect(page.getByText('-rw-r----- 1000:1001')).toBeVisible();
  await expect(page.getByText(/1966-10-31 14:13:20/).first()).toBeVisible();
  await expect(node(page, 'link')).toHaveAttribute('title', /hello\.txt/);

  await node(page, '$OrphanFiles').click();
  const gone = node(page, `OrphanFile-18 (${t.deleted}, ${t.elsewhere})`);
  await expect(gone).toHaveAttribute('title', new RegExp(t.removed));
});

test('HFS+: 리소스 포크를 따로 열어 봄', async ({ page }, info) => {
  await page.goto('/ko');
  await openImage(page, info, 'hfs.img');
  await expect(
    node(page, `${t.partition.replace('{index}', '1')} · HFS+`)
  ).toBeVisible({
    timeout: 60_000,
  });
  // 지워진 파일을 찾지 않는다는 것을 목록과 찾기에서 알림
  await expect(
    page.getByText(t.noDeleted.replace('{fs}', 'HFS+'))
  ).toBeVisible();
  await page.getByRole('button', { name: t.search, exact: true }).click();
  const skipped = page.getByText(t.noDeletedIn.replace('{names}', ''));
  await expect(page.getByRole('region', { name: t.searchAll })).toContainText(
    'fork.txt'
  );
  await expect(skipped).toHaveCount(0);
  await choose(
    page
      .getByRole('region', { name: t.searchAll })
      .getByRole('combobox', { name: t.kind }),
    t.kindDeleted
  );
  await expect(skipped).toBeVisible();
  await page.getByRole('button', { name: t.files, exact: true }).click();
  await node(page, 'fork.txt:rsrc').click();
  await expect(page.getByRole('tab', { name: 'fork.txt:rsrc' })).toBeVisible();
  await expect(page.getByText('13 B (13 Byte)')).toBeVisible();
});
