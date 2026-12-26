import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { FIXTURES, openFile, choose } from './helpers';
import ko from '../../src/locales/ko/translation.json';

const t = ko.diskExplorer;
const list = (page: Page) => page.getByRole('region', { name: t.fileList });
const search = (page: Page) => page.getByRole('region', { name: t.searchAll });

/** ZIP을 표준 도구로 풀어 봄 (이름과 내용, 해시 목록이 맞는지도) */
function unzip(path: string): Record<string, string> {
  return JSON.parse(
    execFileSync(
      'python3',
      [
        '-I',
        '-c',
        `import zipfile,hashlib,json,sys
z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None
for l in z.read('SHA256SUMS').decode().splitlines():
    h,n=l.split('  ',1); assert hashlib.sha256(z.read(n)).hexdigest()==h
print(json.dumps({n:z.read(n).decode('utf-8','replace') for n in z.namelist()}))`,
        path,
      ],
      { encoding: 'utf8', maxBuffer: 1 << 28 }
    )
  );
}

test.describe('여러 파일 내보내기', () => {
  test('찾은 파일 모두, 고른 폴더: 해시 목록과 함께 ZIP으로', async ({
    page,
  }) => {
    // 저장할 곳을 고르는 창이 없는 브라우저처럼 (파이어폭스, 사파리)
    await page.addInitScript(() => {
      delete (window as { showSaveFilePicker?: unknown }).showSaveFilePicker;
    });
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);
    const open = page.getByRole('button', { name: t.searchAll });
    await expect(open).toBeEnabled({ timeout: 60_000 });
    await open.click();
    await page.getByRole('searchbox', { name: t.searchName }).fill('f32?.txt');
    await expect(search(page).getByText('F320.TXT')).toBeVisible();
    const save = async (name: string) => {
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name, exact: true }).click(),
      ]);
      expect(download.suggestedFilename()).toBe('disk.img-files.zip');
      return unzip(await download.path());
    };
    const found = await save(t.exportFound);
    expect(Object.keys(found)).toEqual([
      'partition-1/MANY/F320.TXT',
      'manifest.csv',
      'export-info.txt',
      'SHA256SUMS',
    ]);
    expect(found['manifest.csv']).toContain('/MANY/F320.TXT');
    expect(found['manifest.csv']).toContain(t.exportSaved);
    expect(found['export-info.txt']).toContain('disk.img');
    await expect(page.getByText(/내보냈습니다: 파일 1개/)).toBeVisible();

    // 파일 목록: 폴더와 파일을 함께 고르면 폴더는 그 안까지
    await page.getByRole('treeitem', { name: /· FAT12$/ }).click();
    await list(page).getByRole('row', { name: 'MANY', exact: true }).click();
    await list(page)
      .getByRole('row', { name: 'readme.txt', exact: true })
      .click({ modifiers: ['ControlOrMeta'] });
    await expect(list(page)).toContainText('2개 고름');
    const chosen = await save(t.exportChosen);
    expect(chosen['partition-1/readme.txt']).toBe('ICE disk image test\n');
    expect(Object.keys(chosen)).toHaveLength(320 + 1 + 3);
  });

  test('저장할 곳을 고를 수 있는 브라우저: 그 파일에 바로 씀 (E01, NTFS)', async ({
    page,
  }, info) => {
    // 고르는 창 대신 브라우저 안의 진짜 파일을 돌려줌
    await page.addInitScript(() => {
      Object.assign(window, {
        showSaveFilePicker: async () =>
          (await navigator.storage.getDirectory()).getFileHandle('out.zip', {
            create: true,
          }),
      });
    });
    await page.goto('/ko');
    await openFile(page, FIXTURES.ewf);
    const root = page.getByRole('treeitem', { name: /NTFS/ });
    await expect(root).toBeVisible({ timeout: 60_000 });
    await root.click();
    await page.getByRole('button', { name: t.exportFolder }).click();
    await expect(page.getByText(/내보냈습니다/)).toBeVisible({
      timeout: 60_000,
    });
    const base64 = await page.evaluate(async () => {
      const dir = await navigator.storage.getDirectory();
      const file = await (await dir.getFileHandle('out.zip')).getFile();
      const url = await new Promise<string>((r) => {
        const reader = new FileReader();
        reader.onload = () => r(reader.result as string);
        reader.readAsDataURL(file);
      });
      return url.slice(url.indexOf(',') + 1);
    });
    const path = info.outputPath('out.zip');
    writeFileSync(path, Buffer.from(base64, 'base64'));
    const files = unzip(path);
    expect(files['partition-0/ones.bin']).toHaveLength(2_949_120);
    // 내용이 없는 영역은 담지 않고 이유를 남김
    expect(files['manifest.csv']).toContain(t.exportEmpty);
    expect(files['export-info.txt']).toContain('foobar');
  });

  test('확장자와 내용이 다른 파일: 사진 이름을 .TXT로 바꿔 숨김', async ({
    page,
  }, info) => {
    const bytes = readFileSync(FIXTURES.disk);
    const at = bytes.indexOf('IMG_0001JPG');
    expect(at).toBeGreaterThan(0);
    bytes.write('TXT', at + 8, 'latin1');
    const image = info.outputPath('renamed.img');
    writeFileSync(image, bytes);
    await page.goto('/ko');
    await openFile(page, image);
    const open = page.getByRole('button', { name: t.searchAll });
    await expect(open).toBeEnabled({ timeout: 60_000 });
    await open.click();
    await choose(search(page).getByLabel(t.kind), t.kindMismatch);
    const found = search(page).getByRole('row', {
      name: `IMG_0001.TXT (${t.mismatch})`,
    });
    await expect(found).toBeVisible();
    await expect(found).toContainText('JPG');
    await expect(search(page)).toContainText(t.mismatchNote);
  });
});
