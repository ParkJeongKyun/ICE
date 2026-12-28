import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import {
  adler32,
  checkPhotoAnalysis,
  EXIF_MAKE,
  FIXTURES,
  confirmRemove,
  dragLeftSider,
  ewfWithoutHash,
  openFile,
  presetConfig,
  selectedOffset,
} from './helpers';
import ko from '../../src/locales/ko/translation.json';
import en from '../../src/locales/en/translation.json';
import messages from '../../src/locales/ko/messages/messages.json';

const t = ko.diskExplorer;
const tree = (page: Page) => page.getByRole('tree', { name: t.title });
const node = (page: Page, name: string) =>
  tree(page).getByRole('treeitem', { name, exact: true });
/** 가운데 파일 탭들 (오른쪽 도구의 탭은 빼고, 어느 언어든) */
const fileTabs = (page: Page) =>
  page
    .getByRole('tablist', {
      name: new RegExp(`${ko.common.openFiles}|${en.common.openFiles}`),
    })
    .getByRole('tab');

test.describe('디스크 이미지 탐색기', () => {
  test('디스크 이미지를 열면 탐색기에 자동으로 들어가고, 안의 사진을 탭으로 열어 분석', async ({
    page,
  }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);

    // 디스크 이미지를 열면 자동으로 탐색기에 (추가 단추는 보이지 않음)
    await expect(node(page, `ICETEST · FAT12`)).toBeVisible({
      timeout: 60_000,
    });
    await expect(page.getByRole('button', { name: t.open })).toHaveCount(0);

    // 루트는 처음부터 펼쳐져 있음 → 폴더 펼치기 → 사진 열기
    await expect(node(page, 'readme.txt')).toBeVisible();
    await node(page, 'DCIM').click();
    await node(page, 'IMG_0001.JPG').click();

    await expect(
      page.getByRole('tab', { name: /IMG_0001\.JPG/ })
    ).toBeVisible();
    await checkPhotoAnalysis(page);
    // 탭 위 경로와 파일 정보 칸의 이미지 안 경로
    const crumbs = page.getByRole('navigation', { name: '/DCIM/IMG_0001.JPG' });
    await expect(crumbs).toContainText('DCIM');
    await expect(page.getByText('/DCIM/IMG_0001.JPG')).toBeVisible();

    // 모두 접은 뒤 탭 위 경로를 누르면 트리에서 다시 그 자리까지 펼침
    await page.getByRole('button', { name: t.collapseAll }).click();
    await expect(node(page, 'IMG_0001.JPG')).toHaveCount(0);
    await crumbs.getByRole('button', { name: 'IMG_0001.JPG' }).click();
    await expect(node(page, 'IMG_0001.JPG')).toHaveAttribute(
      'aria-selected',
      'true'
    );
    // 마지막 칸(파일)은 폴더로 읽으려 하지 않음 (읽기 실패 알림 없음)
    await expect(page.getByText(messages.DISK_LIST_FAILED.title)).toHaveCount(
      0
    );
    // 탐색기 칸을 접어 두었어도 경로를 누르면 다시 열고 그 자리를 보임
    await page.getByText(t.title, { exact: true }).click();
    await expect(tree(page)).toHaveCount(0);
    await crumbs.getByRole('button', { name: 'DCIM' }).click();
    await expect(node(page, 'IMG_0001.JPG')).toBeVisible();

    // 같은 파일을 다시 누르면 새 탭 대신 그 탭으로
    await page.getByRole('tab', { name: /disk\.img/ }).click();
    await node(page, 'IMG_0001.JPG').click();
    await expect(fileTabs(page)).toHaveCount(2);
    await expect(
      page.getByRole('tab', { name: /IMG_0001\.JPG/ })
    ).toHaveAttribute('aria-selected', 'true');

    // 지워진 파일: 흐리게 보이고 열면 복구한 내용 (폴더 항목만 지워져 내용은 남아 있음)
    await page.getByRole('tab', { name: /disk\.img/ }).click();
    const deleted = node(page, `_LD.TXT (${t.deleted})`);
    await expect(deleted).toBeVisible();
    await deleted.click();
    await expect(page.getByRole('tab', { name: /_LD\.TXT/ })).toBeVisible();
    await expect(page.getByText(`/_LD.TXT (${t.deleted})`)).toBeVisible();

    // 탐색기에서 제거하면 이미지와 그 안에서 연 파일의 탭도 모두 닫힘, 다시 열면 처음처럼
    await page.getByRole('tab', { name: /disk\.img/ }).click();
    await tree(page).getByRole('button', { name: t.remove }).click();
    await confirmRemove(page);
    await expect(tree(page)).toHaveCount(0);
    await expect(fileTabs(page)).toHaveCount(0);
    await openFile(page, FIXTURES.disk);
    await expect(node(page, 'ICETEST · FAT12')).toBeVisible({
      timeout: 60_000,
    });
  });

  test('키보드로 이동하고 이름으로 찾기', async ({ page }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);
    await expect(node(page, 'readme.txt')).toBeVisible({ timeout: 60_000 });

    // 첫 줄(이미지)에서 ↓ 두 번 → 루트의 첫 폴더 DCIM, → 로 펼침
    await node(page, 'disk.img').focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(node(page, 'DCIM')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(node(page, 'DCIM')).toHaveAttribute('aria-expanded', 'true');
    await expect(node(page, 'IMG_0001.JPG')).toBeVisible();
    // ← 로 접고, 한 번 더 ← 면 상위(파티션)로
    await page.keyboard.press('ArrowLeft');
    await expect(node(page, 'IMG_0001.JPG')).toHaveCount(0);
    await page.keyboard.press('ArrowLeft');
    await expect(node(page, 'ICETEST · FAT12')).toBeFocused();

    // 찾기: 읽어 둔 폴더 안에서 맞는 항목과 상위 폴더만
    await node(page, 'DCIM').click();
    await page.getByRole('searchbox', { name: t.filter }).fill('img_');
    await expect(node(page, 'IMG_0001.JPG')).toBeVisible();
    await expect(node(page, 'readme.txt')).toHaveCount(0);
    await page.getByRole('searchbox', { name: t.filter }).fill('nothing');
    await expect(tree(page).getByText(t.noMatch)).toBeVisible();

    // 모두 접기: 찾기도 비움
    await page.getByRole('button', { name: t.collapseAll }).click();
    await expect(node(page, 'readme.txt')).toHaveCount(0);
    await expect(page.getByRole('searchbox', { name: t.filter })).toHaveValue(
      ''
    );
  });

  test('파일 목록 창: 고른 폴더를 표로, 정렬, 열기, 상위 폴더', async ({
    page,
  }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);

    // 파티션을 누르면 루트 내용이 표로 (지워진 파일 수도)
    await node(page, 'ICETEST · FAT12').click({ timeout: 60_000 });
    const list = page.getByRole('grid', { name: t.fileList });
    const row = (name: string) => list.getByRole('row', { name, exact: true });
    await expect(row('readme.txt')).toBeVisible();
    await expect(row(`_LD.TXT (${t.deleted})`)).toBeVisible();
    await expect(
      page.getByText(t.deletedCount.replace('{count}', '1'))
    ).toBeVisible();

    // 크기순 정렬: 폴더가 먼저, 그다음 작은 파일부터
    await list.getByRole('columnheader', { name: t.size }).click();
    await expect(list.getByRole('row').nth(1)).toHaveAccessibleName('DCIM');

    // 폴더를 두 번 누르면 들어감 → 파일을 Enter로 열면 탭
    await row('DCIM').dblclick();
    await expect(row('IMG_0001.JPG')).toBeVisible();
    await list.focus();
    await page.keyboard.press('Enter');
    await expect(
      page.getByRole('tab', { name: /IMG_0001\.JPG/ })
    ).toBeVisible();
    await checkPhotoAnalysis(page);

    // Backspace로 상위 폴더, 닫기
    await list.focus();
    await page.keyboard.press('Backspace');
    await expect(row('readme.txt')).toBeVisible();
    await page.getByRole('button', { name: ko.centerView.diskFold }).click();
    await expect(list).toHaveCount(0);
  });

  test('E01 이미지: 압축을 풀어 NTFS 탐색, 취득 정보', async ({ page }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.ewf);

    await expect(node(page, 'Test Volume · NTFS')).toBeVisible({
      timeout: 60_000,
    });
    await expect(tree(page)).toContainText(`${t.ewf} · `);
    await expect(node(page, 'just_a_file.txt')).toBeVisible();
    // 파일 정보 칸: E01에 기록된 사건 번호
    await expect(page.getByText(t.caseNumber)).toBeVisible();
    await expect(page.getByText('foobar')).toBeVisible();

    // 압축된 이미지 안의 (NTFS 압축까지 된) 파일을 열면 풀린 크기 그대로 탭으로
    await node(page, 'ones.bin').click();
    await expect(page.getByRole('tab', { name: /ones\.bin/ })).toBeVisible();
    await expect(page.getByText(/2,949,120 Byte/)).toBeVisible();
    // NTFS가 적는 시각 모두 (기록 넷, 이름 속성 넷)
    await page.getByText(ko.fileInfo.nameTimes).click();
    for (const key of [
      'created',
      'changed',
      'accessed',
      'nameCreated',
      'nameModified',
      'nameChanged',
      'nameAccessed',
    ] as const)
      await expect(
        page
          .getByText(t[key], { exact: true })
          .filter({ visible: true })
          .first()
      ).toBeVisible();
  });

  test('BitLocker 파티션: 암호화된 볼륨이라고 알리고, 풀 수 없으면 이유를 보임', async ({
    page,
  }, testInfo) => {
    const bytes = readFileSync(FIXTURES.disk);
    const at = bytes.indexOf('EXFAT   ');
    expect(at).toBeGreaterThan(0);
    bytes.write('-FVE-FS-', at, 'latin1');
    const image = testInfo.outputPath('bitlocker.img');
    writeFileSync(image, bytes);

    await page.goto('/ko');
    await openFile(page, image);
    const part = node(
      page,
      `${t.partition.replace('{index}', '2')} · ${t.encryptedVolume} (BitLocker)`
    );
    await expect(part).toBeVisible({ timeout: 60_000 });
    await expect(part).not.toHaveAttribute('aria-expanded');
    // BitLocker 정보가 없는 볼륨이라 키를 묻지 않고 이유를 알림
    await part.click();
    await expect(page.getByRole('dialog')).toContainText(
      t.unlockStates.unsupported
    );
  });

  test('지워진 파일의 자리를 다른 파일이 쓰면 덮어써짐을 알림', async ({
    page,
  }, testInfo) => {
    // disk.img의 지워진 파일이 가리키는 클러스터를 readme.txt의 것으로 바꿈
    const bytes = readFileSync(FIXTURES.disk);
    const entry = (name: string) => {
      const at = bytes.indexOf(Buffer.from(name, 'latin1'));
      expect(at).toBeGreaterThan(0);
      return at;
    };
    const readme = bytes.readUInt16LE(entry('README  TXT') + 26);
    bytes.writeUInt16LE(readme, entry('\xE5LD     TXT') + 26);
    bytes.writeUInt32LE(9000, entry('\xE5LD     TXT') + 28);
    const image = testInfo.outputPath('overwritten.img');
    writeFileSync(image, bytes);

    await page.goto('/ko');
    await openFile(page, image);
    const deleted = node(
      page,
      `_LD.TXT (${t.deleted}, ${t.overwritten}, ${t.assumed})`
    );
    await expect(deleted).toBeVisible();
    await deleted.click();
    await expect(page.getByText(t.recovery, { exact: true })).toBeVisible();
    // 이유가 둘이면 (한 단위보다 커서 위치도 추정) 위아래로 한 줄씩
    const reason = (text: string) =>
      page.locator('div', { hasText: text }).last();
    const [first, second] = [
      (await reason(t.overwrittenHint).boundingBox())!,
      (await reason(t.assumedHint).boundingBox())!,
    ];
    expect(second.x).toBe(first.x);
    expect(second.y).toBeGreaterThanOrEqual(first.y + first.height);
  });

  test('E01 무결성 검증: 온전하면 일치, 기록된 해시와 다르면 불일치', async ({
    page,
  }, testInfo) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.ewf);
    await page.getByRole('button', { name: t.verifyRun }).click();
    await expect(
      page.getByText(t.verifyMatch.replace('{hashes}', 'MD5'))
    ).toBeVisible();
    // 취득할 때 기록한 MD5와 지금 계산한 MD5가 함께 보임
    await expect(page.getByText(t.md5Now)).toBeVisible();

    // 기록된 MD5의 첫 바이트를 바꾼 이미지 (hash 섹션 머리 76바이트 뒤)
    const bytes = readFileSync(FIXTURES.ewf);
    const at = bytes.lastIndexOf(Buffer.from('hash\0\0\0\0\0\0\0\0'));
    expect(at).toBeGreaterThan(0);
    bytes[at + 76] ^= 0xff;
    // 섹션의 검사값도 맞춤 (맞지 않으면 망가진 E01이라 열지 않음)
    bytes.writeUInt32LE(adler32(bytes.subarray(at + 76, at + 108)), at + 108);
    const tampered = testInfo.outputPath('tampered.E01');
    writeFileSync(tampered, bytes);
    await openFile(page, tampered);
    await page.getByRole('button', { name: t.verifyRun }).click();
    await expect(
      page.getByText(t.verifyMismatch.replace('{hashes}', 'MD5'))
    ).toBeVisible();
  });

  test('내려받기, 큰 폴더 더 보기, 지원하지 않는 파티션', async ({ page }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);

    // 내려받은 파일은 이미지 안 내용 그대로
    const readme = node(page, 'readme.txt');
    await expect(readme).toBeVisible({ timeout: 60_000 });
    await readme.hover();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      readme.getByRole('button', { name: t.download }).click(),
    ]);
    expect(download.suggestedFilename()).toBe('readme.txt');
    expect(readFileSync(await download.path(), 'utf8')).toBe(
      'ICE disk image test\n'
    );

    // 300개가 넘는 폴더: 처음 300개, '더 보기'로 나머지
    await node(page, 'MANY').click();
    await expect(node(page, 'F300.TXT')).toBeVisible();
    await expect(node(page, 'F301.TXT')).toHaveCount(0);
    await node(page, t.more.replace('{count}', '20')).click();
    await expect(node(page, 'F320.TXT')).toBeVisible();

    // exFAT 파티션: 종류를 알려 주고 펼칠 수 없음
    const exfat = node(
      page,
      `${t.partition.replace('{index}', '2')} · ${t.damagedFs} (exFAT)`
    );
    await expect(exfat).toHaveAttribute('aria-disabled', 'true');
  });

  test('관련 없는 파일을 열어도 목록과 탐색기는 그대로, 탭 줄도 같은 자리', async ({
    page,
  }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);
    await node(page, 'ICETEST · FAT12').click({ timeout: 60_000 });
    const list = page.getByRole('grid', { name: t.fileList });
    await expect(list).toBeVisible();

    // 탭 줄은 목록 아래, 어떤 탭을 보든 같은 자리
    const tabRow = page.getByRole('tablist', { name: ko.common.openFiles });
    const top = async () => (await tabRow.boundingBox())!.y;
    const at = await top();
    const box = (await list.boundingBox())!;
    expect(at).toBeGreaterThanOrEqual(box.y + box.height - 1);
    // 안내 줄이 없는 폴더, 찾기 창들을 오가도
    await node(page, 'DCIM').click();
    await expect(
      list.getByRole('row', { name: 'IMG_0001.JPG', exact: true })
    ).toBeVisible();
    expect(await top()).toBe(at);
    for (const view of [t.search, t.contents, t.timeline, t.yara]) {
      await page.getByRole('button', { name: view, exact: true }).click();
      await expect(
        page.getByRole('region', { name: t.searchAll })
      ).toBeVisible();
      expect(await top()).toBe(at);
    }
    await page.getByRole('button', { name: t.files, exact: true }).click();
    await node(page, 'ICETEST · FAT12').click();
    await list.getByRole('row', { name: 'readme.txt', exact: true }).dblclick();
    await expect(tabRow.getByRole('tab')).toHaveCount(2);
    expect(await top()).toBe(at);
    await tabRow.getByRole('tab').nth(1).getByRole('button').click();
    await openFile(page, FIXTURES.jpeg);
    await expect(page.getByText(EXIF_MAKE)).toBeVisible();
    await expect(list).toBeVisible();
    expect(await top()).toBe(at);
    await expect(tree(page)).toBeVisible();
    // 연 사진도 이미지 아래에 한 줄로 (디스크 이미지는 이미지 줄 하나뿐)
    // 긴 파티션 이름이 있어도 오른쪽 끝의 단추가 칸 밖으로 잘리지 않음
    await expect(
      page.getByRole('button', { name: t.collapseAll })
    ).toBeInViewport({ ratio: 1 });
    const photo = node(page, basename(FIXTURES.jpeg));
    await expect(photo).toHaveAttribute('aria-selected', 'true');
    await expect(node(page, 'disk.img')).toHaveCount(1);

    await page.getByRole('tab', { name: /disk\.img/ }).click();
    await expect(list).toBeVisible();
    expect(await top()).toBe(at);
    await expect(tree(page)).toBeVisible();
    await expect(photo).toHaveAttribute('aria-selected', 'false');

    // 탐색기의 줄을 누르면 그 탭으로, 이름으로 찾으면 그 줄만, 줄에서 닫으면 탭도 닫힘
    await photo.click();
    await expect(page.getByText(EXIF_MAKE)).toBeVisible();
    await expect(photo).toHaveAttribute('aria-selected', 'true');
    const filter = page.getByRole('searchbox', { name: t.filter });
    await filter.fill('없는 이름');
    await expect(photo).toHaveCount(0);
    await filter.fill(basename(FIXTURES.jpeg));
    await expect(photo).toBeVisible();
    await expect(page.getByText(t.noMatch)).toHaveCount(0);
    await filter.fill('');
    await page.getByRole('tab', { name: /disk\.img/ }).click();
    await photo.getByRole('button', { name: t.remove }).focus();
    await page.keyboard.press('Enter');
    await confirmRemove(page);
    await expect(fileTabs(page)).toHaveCount(1);
    // 키보드로 닫아도 초점이 탐색기에 남음
    await expect(tree(page).locator(':focus')).toHaveCount(1);
    await expect(photo).toHaveCount(0);
    await expect(node(page, 'disk.img')).toBeVisible();
  });

  test('일반 파일만 열어도 탐색기에 줄 수만큼만 보임', async ({ page }) => {
    await page.goto('/ko');
    await expect(tree(page)).toHaveCount(0);
    await openFile(page, FIXTURES.jpeg);
    await expect(node(page, basename(FIXTURES.jpeg))).toBeVisible();
    await openFile(page, FIXTURES.png);
    await expect(node(page, basename(FIXTURES.png))).toBeVisible();
    // 찾기 줄은 이미지가 있을 때만, 파일 정보를 밀어내지 않게 낮게
    await expect(page.getByRole('searchbox', { name: t.filter })).toHaveCount(
      0
    );
    expect((await tree(page).boundingBox())!.height).toBeLessThan(60);

    // 탭을 닫아도 탐색기에는 남고, 누르면 다시 열림 (VS Code처럼)
    for (const _ of [0, 1])
      await fileTabs(page)
        .getByRole('button', { name: ko.common.close })
        .first()
        .click();
    await expect(fileTabs(page)).toHaveCount(0);
    await expect(page.getByText(t.pickFile)).toBeVisible();
    await node(page, basename(FIXTURES.jpeg)).click();
    await expect(fileTabs(page)).toHaveCount(1);
    await expect(page.getByText(EXIF_MAKE)).toBeVisible();

    // 디스크 이미지를 더하면 이미지가 위로
    await openFile(page, FIXTURES.disk);
    await expect(node(page, 'ICETEST · FAT12')).toBeVisible({
      timeout: 60_000,
    });
    await expect(
      tree(page).getByRole('treeitem', { level: 1 }).first()
    ).toHaveAttribute('aria-label', 'disk.img');
  });

  test('탭을 모두 닫아도 이미지가 탐색기에 있으면 첫 화면으로 가지 않음', async ({
    page,
  }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);
    await expect(node(page, 'readme.txt')).toBeVisible({ timeout: 60_000 });
    await fileTabs(page).getByRole('button', { name: ko.common.close }).click();
    await expect(fileTabs(page)).toHaveCount(0);
    // 폴더의 목록을 넓게, 도구는 그대로 두고 파일이 있어야 하는 단추만 끔 (VS Code처럼)
    const list = page.getByRole('grid', { name: t.fileList });
    await expect(list).toBeVisible();
    await expect(page.getByTestId('hex-viewer')).toHaveCount(0);
    const search = page.getByRole('textbox', { name: ko.searcher.searchLabel });
    const run = page.locator(
      `button[aria-label="${ko.searcher.searchTooltip}"]`
    );
    await expect(page.getByText(ko.fileInfo.title)).toBeVisible();
    await expect(page.getByText(ko.dataInspector.noSelection)).toBeVisible();
    await expect(
      page.getByPlaceholder(ko.offsetNavigator.hexPlaceholder)
    ).toBeDisabled();
    await search.fill('ICE');
    await search.press('Enter');
    await expect(run).toBeDisabled();

    // 연 파일이 없으면 목록을 접어도 보일 것이 없어 접지 않음
    await expect(
      page.getByRole('button', { name: ko.centerView.diskFold })
    ).toBeDisabled();

    // 이미지 줄을 누르면 이미지의 탭이 다시 열리고, 보고 있을 때 누르면 접힘
    await node(page, 'disk.img').click();
    await expect(fileTabs(page)).toHaveCount(1);
    // 미리 적은 검색어로 바로 찾을 수 있음
    await expect(search).toHaveValue('ICE');
    await expect(run).toBeEnabled();
    await expect(node(page, 'readme.txt')).toBeVisible();
    await node(page, 'disk.img').click();
    await expect(node(page, 'readme.txt')).toHaveCount(0);
    await node(page, 'disk.img').click();
    // 두 번 눌러도 접히지 않음
    await node(page, 'disk.img').dblclick();
    await node(page, 'disk.img').click();
    // 안의 파일도 마찬가지
    await node(page, 'readme.txt').click();
    await expect(fileTabs(page)).toHaveCount(2);

    // 이미지까지 빼면 첫 화면
    await tree(page).getByRole('button', { name: t.remove }).click();
    await confirmRemove(page);
    await expect(tree(page)).toHaveCount(0);
    await expect(page.getByText(ko.home.openFile)).toBeVisible();
  });

  test('나뉜 E01: 나머지 파일을 더해 열기', async ({ page }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.splitE01);

    // E02가 없으면 알려 주고 나머지 파일을 받음
    const add = tree(page).getByRole('button', { name: t.addSegments });
    await expect(add).toBeVisible({ timeout: 60_000 });
    // 알림 (알림 목록에도 같은 문구가 숨은 채로 남으므로 보이는 것만)
    await expect(
      page.getByText(messages.DISK_EWF_SEGMENTS.title).filter({ visible: true })
    ).toBeVisible();
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      add.click(),
    ]);
    await chooser.setFiles(FIXTURES.splitE02);

    await expect(node(page, 'ICETEST · FAT12')).toBeVisible({
      timeout: 60_000,
    });
    await expect(tree(page)).toContainText(`${t.ewf} · MBR`);
    // 취득할 때의 MD5 (테스트용 E01 쓰기가 기록)
    await expect(page.getByText(t.md5)).toBeVisible();

    // 두 파일에 걸친 압축 조각을 풀어 사진을 열고 분석
    await node(page, 'DCIM').click();
    await node(page, 'IMG_0001.JPG').click();
    await expect(
      page.getByRole('tab', { name: /IMG_0001\.JPG/ })
    ).toBeVisible();
    await checkPhotoAnalysis(page);
  });

  test('언어를 바꿔도 탐색기에 연 이미지와 연 파일 탭이 그대로 (이름은 새 언어로)', async ({
    page,
  }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);
    await node(page, 'DCIM').click({ timeout: 60_000 });
    await node(page, 'IMG_0001.JPG').click();
    await expect(
      page.getByRole('tab', { name: /IMG_0001\.JPG/ })
    ).toBeVisible();

    await page.getByRole('button', { name: ko.settings.title }).click();
    await page.getByRole('button', { name: 'Switch to English' }).click();
    await expect(page).toHaveURL(/\/en$/);

    // 같은 이미지가 그대로 (다시 추가할 필요 없음), 파티션 이름은 영어로
    const enTree = page.getByRole('tree', { name: en.diskExplorer.title });
    await expect(enTree).toBeVisible();
    await expect(
      enTree.getByRole('treeitem', {
        name: `${en.diskExplorer.partition.replace('{index}', '2')} · ${en.diskExplorer.damagedFs} (exFAT)`,
      })
    ).toBeVisible();
    // 연 파일 탭도 그 이미지의 파일로 이어짐 (트리에서 강조, 다시 눌러도 새 탭이 아님)
    const photo = enTree.getByRole('treeitem', {
      name: 'IMG_0001.JPG',
      exact: true,
    });
    await expect(photo).toHaveAttribute('aria-selected', 'true');
    await photo.click();
    await expect(fileTabs(page)).toHaveCount(2);
    await expect(
      page.getByRole('button', { name: en.diskExplorer.open })
    ).toHaveCount(0);
  });

  test('자동 추가를 끄면 탭 위 줄의 단추로 추가', async ({ page }) => {
    await presetConfig(page, { analysis: { diskExplorer: false } });
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);
    const bar = page.getByRole('navigation', { name: t.detected });
    await expect(bar).toBeVisible();
    // 그 전에는 여느 파일처럼 한 줄로
    await expect(tree(page).getByRole('treeitem')).toHaveCount(1);
    await bar.getByRole('button', { name: t.open }).click();
    await expect(node(page, 'ICETEST · FAT12')).toBeVisible({
      timeout: 60_000,
    });
    await expect(bar).toHaveCount(0);
  });

  test('가운데 나누기: 위는 목록 아래는 헥스, 접은 칸도 위치로 이동하거나 폴더를 고르면 다시 보임', async ({
    page,
  }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);
    const list = page.getByRole('grid', { name: t.fileList });
    const hex = page.getByTestId('hex-viewer');
    const view = (name: string) =>
      page.getByRole('button', { name, exact: true });
    // 이미지를 열면 바로 맨 위 폴더의 목록
    await expect(
      list.getByRole('row', { name: 'readme.txt', exact: true })
    ).toBeVisible({ timeout: 60_000 });
    await expect(hex).toBeVisible();
    // 파일 칸을 접었어도 위치로 이동하면 헥스 뷰어가 보임
    await view(ko.centerView.fileFold).click();
    await expect(hex).toBeHidden();
    const offset = page.getByPlaceholder(ko.offsetNavigator.hexPlaceholder);
    await offset.fill('1FE');
    await offset.press('Enter');
    await expect(hex).toBeVisible();
    await expect.poll(() => selectedOffset(page)).toBe(0x1fe);
    await expect(list).toBeVisible();

    await list.getByRole('row', { name: 'readme.txt', exact: true }).dblclick();
    await expect(hex).toBeVisible();
    await expect(list).toBeVisible();
    await view(ko.centerView.diskFold).click();
    await expect(list).toHaveCount(0);
    // 저절로 골라진 파티션을 처음 누르면 접지 않고 목록을 보임
    await node(page, 'ICETEST · FAT12').click();
    await expect(list).toBeVisible();
    await expect(node(page, 'DCIM')).toBeVisible();

    // 접은 것은 어느 탭에서든 그대로 (상관없는 파일도)
    await view(ko.centerView.diskFold).click();
    await openFile(page, FIXTURES.png);
    await expect(page.getByRole('tab', { name: /sample\.png/ })).toBeVisible();
    await expect(list).toHaveCount(0);
    await view(ko.centerView.diskOpen).click();
    await expect(list).toBeVisible();
  });

  test('이미지 두 개: 다른 이미지의 폴더를 골라도 목록, 탐색기 접힘은 탭을 바꿔도 그대로', async ({
    page,
  }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);
    await expect(node(page, 'ICETEST · FAT12')).toBeVisible({
      timeout: 60_000,
    });
    await openFile(page, FIXTURES.ewf);
    await expect(node(page, 'Test Volume · NTFS')).toBeVisible({
      timeout: 60_000,
    });

    // E01 탭에서 disk.img의 폴더를 고르면 그 목록이 보임
    await node(page, 'DCIM').click();
    const list = page.getByRole('grid', { name: t.fileList });
    await expect(
      list.getByRole('row', { name: 'IMG_0001.JPG', exact: true })
    ).toBeVisible();

    // 탭을 옮기면 목록도 그 이미지의 보던 폴더로 (다른 이미지의 폴더를 고르고 있었어도)
    await page.getByRole('tab', { name: /disk\.img/ }).click();
    await node(page, 'Test Volume · NTFS').click();
    await expect(
      list.getByRole('row', { name: 'just_a_file.txt', exact: true })
    ).toBeVisible();
    await page.getByRole('tab', { name: /ntfs\.E01/ }).click();
    await page.getByRole('tab', { name: /disk\.img/ }).click();
    await expect(
      list.getByRole('row', { name: 'IMG_0001.JPG', exact: true })
    ).toBeVisible();

    // 탐색기 칸을 접으면 탭을 바꿔도 접힌 그대로
    await page.getByText(t.title, { exact: true }).click();
    await expect(tree(page)).toHaveCount(0);
    await page.getByRole('tab', { name: /disk\.img/ }).click();
    await expect(tree(page)).toHaveCount(0);
    await page.getByRole('tab', { name: /ntfs\.E01/ }).click();
    await expect(tree(page)).toHaveCount(0);
  });

  test('좁은 화면에서도 파일 목록이 탭과 헥스 뷰어를 가리지 않음', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 640 });
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);
    await node(page, 'ICETEST · FAT12').click({ timeout: 60_000 });
    await node(page, 'MANY').click();
    const list = page.getByRole('grid', { name: t.fileList });
    await expect(list).toBeVisible();
    await page.getByRole('button', { name: ko.centerView.fileOpen }).click();
    // 목록, 탭, 헥스 뷰어가 위에서부터 겹치지 않고 보임
    const tab = page.getByRole('tab', { name: /disk\.img/ });
    await tab.click();
    const hex = page.getByTestId('hex-viewer');
    await expect(hex).toBeInViewport();
    const boxes = await Promise.all(
      [list, tab, hex].map((l) => l.boundingBox())
    );
    for (const [above, below] of [
      [boxes[0]!, boxes[1]!],
      [boxes[1]!, boxes[2]!],
    ])
      expect(above.y + above.height).toBeLessThanOrEqual(below.y + 1);
  });

  test('탐색기와 파일 목록은 항목 수와 상관없이 정한 높이, 끌어서 늘리고 줄임', async ({
    page,
  }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);
    await expect(node(page, 'ICETEST · FAT12')).toBeVisible({
      timeout: 60_000,
    });
    const height = async (l: ReturnType<typeof tree>) =>
      (await l.boundingBox())!.height;
    /** 손잡이를 아래로 dy만큼 끔 */
    const drag = async (name: string, dy: number) => {
      const box = (await page.getByRole('separator', { name }).boundingBox())!;
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x, y + dy, { steps: 5 });
      await page.mouse.up();
    };

    // 트리: 항목이 몇 줄 안 되어도 정한 높이, 늘리면 내용보다 커짐
    const before = await height(tree(page));
    expect(before).toBeGreaterThanOrEqual(250);
    await drag(t.resize, 120);
    await expect.poll(() => height(tree(page))).toBeGreaterThan(before + 100);

    // 파일 목록: 항목이 하나뿐인 폴더도 정한 높이, 끌어서 늘림
    await node(page, 'DCIM').click();
    const list = page.getByRole('grid', { name: t.fileList });
    await expect(
      list.getByRole('row', { name: 'IMG_0001.JPG', exact: true })
    ).toBeVisible();
    // 선이 맞음: 메뉴 줄은 '탐색기' 제목 줄과, 경로 줄은 찾기 칸 줄과 같은 높이에서 끝남
    const lines = () =>
      page.evaluate(() => {
        const bottom = (el: Element | null) =>
          Math.round(el!.getBoundingClientRect().bottom);
        const treeEl = document.querySelector('[role=tree]')!;
        const section = document.querySelector('[role=grid]')!.parentElement!;
        return [
          bottom(treeEl.parentElement!.previousElementSibling),
          bottom(section.children[0]),
          bottom(treeEl.previousElementSibling),
          bottom(section.children[1]),
        ];
      });
    await expect
      .poll(async () => {
        const [title, menu, filter, path] = await lines();
        return [menu - title, path - filter];
      })
      .toEqual([0, 0]);
    // 왼쪽 칸 크기 조절 막대에 마우스를 올리면 두꺼워진 막대가 열 머리 줄 위에 보임 (머리 줄이 덮지 않음)
    const grid = (await list.boundingBox())!;
    await page.mouse.move(grid.x - 1, grid.y + 5);
    const onTop = await page.evaluate(
      ({ x, y }) => document.elementFromPoint(x, y)?.getAttribute('role'),
      { x: grid.x + 1, y: grid.y + 5 }
    );
    expect(onTop).not.toBe('columnheader');

    const listBefore = await height(list);
    expect(listBefore).toBeGreaterThanOrEqual(230);
    await drag(t.resizeList, 80);
    await expect.poll(() => height(list)).toBeGreaterThan(listBefore + 60);
  });

  test('양쪽 칸 사이가 좁으면 파일 목록은 이름·크기만, 긴 경로는 끝(지금 폴더)이 보임', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1040, height: 720 });
    await page.goto('/ko');
    await openFile(page, {
      name: `${'사건-자료-'.repeat(12)}.img`,
      mimeType: '',
      buffer: readFileSync(FIXTURES.disk),
    });
    await node(page, 'ICETEST · FAT12').click({ timeout: 60_000 });
    await node(page, 'MANY').click();
    const list = page.getByRole('grid', { name: t.fileList });
    // 왼쪽 칸을 넓혀 가운데를 좁힘
    await dragLeftSider(page, 110);
    await expect(
      list.getByRole('columnheader', { name: t.size })
    ).toBeVisible();
    // 잘린 날짜 대신 열을 숨김
    await expect(
      list.getByRole('columnheader', { name: t.modified })
    ).toBeHidden();
    // 경로가 넘치면 끝으로 스크롤되어 있음 (MANY가 보임)
    const atEnd = () =>
      page.evaluate(() => {
        const nav = document.querySelector('section nav')!;
        return (
          nav.scrollWidth > nav.clientWidth &&
          nav.scrollLeft + nav.clientWidth >= nav.scrollWidth - 1
        );
      });
    await expect.poll(atEnd).toBe(true);
  });

  test('여러 파일을 함께 열기: 나뉜 E01은 이미지 하나로, 나머지는 탭으로', async ({
    page,
  }) => {
    await page.goto('/ko');
    // 고른 순서와 상관없이
    await openFile(page, [FIXTURES.splitE02, FIXTURES.png, FIXTURES.splitE01]);
    await expect(node(page, 'ICETEST · FAT12')).toBeVisible({
      timeout: 60_000,
    });
    // 맨 위 줄: 이미지 하나와 함께 연 사진 (E02는 따로 없음)
    await expect(tree(page).getByRole('treeitem', { level: 1 })).toHaveText([
      /split\.E01/,
      /sample\.png/,
    ]);
    await expect(
      page.getByRole('tab', { name: /split\.E01|sample\.png/ })
    ).toHaveCount(2);
    await expect(page.getByRole('tab', { name: /split\.E02/ })).toHaveCount(0);
    // 처음 고른 단위(나뉜 이미지)를 보고 있음
    await expect(page.getByRole('tab', { name: /split\.E01/ })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    // 부족하다는 알림이 잠깐도 나오지 않음 (지난 알림에도 없음)
    await expect(page.getByText(messages.DISK_EWF_SEGMENTS.title)).toHaveCount(
      0
    );
    // 메뉴의 파일 열기에서도 여러 개
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      page
        .locator('[data-wasm-ready="true"]')
        .locator('button', { hasText: ko.menu.open })
        .click(),
    ]);
    expect(chooser.isMultiple()).toBe(true);
  });

  test('파일이 하나도 없는 디스크: 빈 이유와 할 수 있는 일을 알림', async ({
    page,
  }) => {
    // 첫 파티션(FAT12)의 루트 폴더를 비움
    const image = Buffer.from(readFileSync(FIXTURES.disk));
    const at = image.indexOf('README  TXT');
    const start = at - (at % 512);
    image.fill(0, start, start + 512);
    await page.goto('/ko');
    await openFile(page, { name: 'empty.img', mimeType: '', buffer: image });
    await expect(page.getByText(t.emptyRoot)).toBeVisible({ timeout: 60_000 });
  });

  test('나뉜 E01: E01 다음에 E02를 열면 같은 이미지에 자동으로 붙음', async ({
    page,
  }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.splitE01);
    await expect(
      tree(page).getByRole('button', { name: t.addSegments })
    ).toBeVisible({ timeout: 60_000 });
    // E01만으로는 열 수 없다는 알림
    const missing = page
      .getByText(messages.DISK_EWF_SEGMENTS.title)
      .filter({ visible: true });
    await expect(missing).toBeVisible();
    await openFile(page, FIXTURES.splitE02);
    await expect(node(page, 'ICETEST · FAT12')).toBeVisible({
      timeout: 60_000,
    });
    // 이미지는 하나 (E02가 따로 들어가지 않음)
    await expect(tree(page).getByRole('treeitem', { level: 1 })).toHaveCount(1);
    // 다 모여 열렸으면 '파일이 더 필요함' 알림은 닫힘 (10초 동안 남아 있지 않음)
    await expect(missing).toHaveCount(0, { timeout: 3_000 });
  });

  test('확장 파티션 표의 둘째 항목에 있는 드라이브도 보이고, 이미지가 잘렸으면 알림', async ({
    page,
  }, info) => {
    // disk.img의 첫 파티션 (FAT12)
    const volume = readFileSync(FIXTURES.disk).subarray(32768, 32768 + 2097152);
    const sectors = Math.ceil(volume.length / 512);
    const disk = Buffer.alloc((4 + 2 * sectors) * 512);
    const entry = (
      sector: number,
      i: number,
      type: number,
      start: number,
      size: number
    ) => {
      const at = sector * 512 + 446 + 16 * i;
      disk[at + 4] = type;
      disk.writeUInt32LE(start, at + 8);
      disk.writeUInt32LE(size, at + 12);
      disk.writeUInt16LE(0xaa55, sector * 512 + 510);
    };
    entry(0, 0, 0x05, 1, 2 * sectors + 3);
    entry(1, 0, 0x01, 1, sectors);
    entry(1, 1, 0x01, 1 + sectors, sectors + 100); // 끝이 이미지를 넘음
    volume.copy(disk, 2 * 512);
    volume.copy(disk, (2 + sectors) * 512);
    const path = info.outputPath('extended.dd');
    writeFileSync(path, disk);
    await page.goto('/ko');
    await openFile(page, path);
    await expect(
      tree(page).getByRole('treeitem', { name: /ICETEST/ })
    ).toHaveCount(2, { timeout: 60_000 });
    await expect(page.getByText(t.partitionNotes.partitionCut)).toBeVisible();
  });

  test('디스크 이미지가 아닌 파일에는 추가 단추가 없음', async ({ page }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.jpeg);
    await expect(page.getByText(EXIF_MAKE)).toBeVisible();
    await expect(page.getByRole('button', { name: t.open })).toHaveCount(0);
  });
});

test('손상된 E01의 무결성 검증: 불일치와 함께 손상된 곳이 있다고 알림', async ({
  page,
}) => {
  const buffer = readFileSync(FIXTURES.ewf);
  for (let i = 0; i < 16; i++) buffer[123066 + i] ^= 0xff;
  await page.goto('/ko');
  await openFile(page, { name: 'bad.E01', mimeType: '', buffer });
  await page
    .getByRole('button', { name: ko.diskExplorer.verifyRun })
    .click({ timeout: 60_000 });
  await expect(page.getByText(ko.diskExplorer.verifyDamaged)).toBeVisible();
});

test('해시가 기록되지 않은 E01: 오래 읽기 전에 비교할 수 없다고 알리고, 계산만 할 수 있음', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, ewfWithoutHash());
  await expect(page.getByText(t.verifyNoHash)).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole('button', { name: t.verifyRun })).toHaveCount(0);
  await page.getByRole('button', { name: t.verifyHashOnly }).click();
  await expect(page.getByText(t.md5Now)).toBeVisible();
  await expect(page.getByText(t.verifyNoHash)).toBeVisible();
});

test('이미지 두 개: 다른 이미지의 탭이나 파일로 가면 목록도 그 이미지의 보던 폴더로, 접은 칸은 접은 그대로', async ({
  page,
}) => {
  await page.goto('/ko');
  await openFile(page, FIXTURES.disk);
  await node(page, 'DCIM').click({ timeout: 60_000 });
  await openFile(page, FIXTURES.ewf);
  const list = page.getByRole('grid', { name: t.fileList });
  const row = (name: string) => list.getByRole('row', { name, exact: true });
  // 방금 연 이미지의 목록
  await expect(row('just_a_file.txt')).toBeVisible({ timeout: 60_000 });
  await row('just_a_file.txt').dblclick();
  await expect(
    page.getByRole('tab', { name: 'just_a_file.txt', selected: true })
  ).toBeVisible();
  // 파일을 보다가 트리에서 다른 이미지를 누르면 바로 그 이미지의 보던 폴더
  await node(page, 'disk.img').click();
  await expect(row('IMG_0001.JPG')).toBeVisible();
  // 탭으로 돌아가도 그 파일이 든 이미지의 목록
  await page.getByRole('tab', { name: 'just_a_file.txt' }).click();
  await expect(row('just_a_file.txt')).toBeVisible();
  // 디스크 칸을 접었으면 이미지를 오가도 접힌 그대로
  await page
    .getByRole('button', { name: ko.centerView.diskFold, exact: true })
    .click();
  await page.getByRole('tab', { name: 'disk.img' }).click();
  await expect(list).toBeHidden();
  await expect(page.getByTestId('hex-viewer')).toBeVisible();
  // 접힌 줄의 '파일'을 눌러도 펼침 (목록이 탭을 따라 저절로 바뀐 뒤에도)
  await page.getByRole('button', { name: t.files, exact: true }).click();
  await expect(list).toBeVisible();
  await page
    .getByRole('button', { name: ko.centerView.diskFold, exact: true })
    .click();
  // 탐색기에서 이미지를 누르면 그 안을 보려는 것이라 펼침
  await node(page, 'ntfs.E01').click();
  await expect(row('just_a_file.txt')).toBeVisible();
});
