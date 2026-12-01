import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { EXIF_MAKE, FIXTURES, openFile, presetConfig } from './helpers';
import ko from '../../src/locales/ko/translation.json';
import en from '../../src/locales/en/translation.json';
import messages from '../../src/locales/ko/messages/messages.json';

const t = ko.diskExplorer;
const tree = (page: Page) => page.getByRole('tree', { name: t.title });
const node = (page: Page, name: string) =>
  tree(page).getByRole('treeitem', { name, exact: true });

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
    await expect(page.getByText(EXIF_MAKE)).toBeVisible();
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
    await expect(page.getByRole('tab')).toHaveCount(2);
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

    // 탐색기에서 닫으면 트리가 사라지고, 탭 위 줄에 다시 추가하는 단추 (자동으로 되살리지 않음)
    await page.getByRole('tab', { name: /disk\.img/ }).click();
    await tree(page).getByRole('button', { name: t.close }).click();
    await expect(tree(page)).toHaveCount(0);
    await expect(page.getByRole('button', { name: t.open })).toBeVisible();
    await page.getByRole('button', { name: t.open }).click();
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
    await expect(page.getByText(EXIF_MAKE)).toBeVisible();

    // Backspace로 상위 폴더, 닫기
    await list.focus();
    await page.keyboard.press('Backspace');
    await expect(row('readme.txt')).toBeVisible();
    await page.getByRole('button', { name: t.closeList }).click();
    await expect(list).toHaveCount(0);
  });

  test('E01 이미지: 압축을 풀어 NTFS 탐색, 취득 정보', async ({ page }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.ewf);

    await expect(node(page, `${t.volume} · NTFS`)).toBeVisible({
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
      `${t.partition.replace('{index}', '2')} · ${t.unknownFs} (exFAT)`
    );
    await expect(exfat).toHaveAttribute('aria-disabled', 'true');
  });

  test('관련 없는 탭에서는 파일 목록을 숨김 (탐색기는 열어 둔 그대로)', async ({
    page,
  }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);
    await node(page, 'ICETEST · FAT12').click({ timeout: 60_000 });
    const list = page.getByRole('grid', { name: t.fileList });
    await expect(list).toBeVisible();

    // 일반 사진을 열면 헥스 뷰어 자리를 그대로 (파일 목록 없음)
    await openFile(page, FIXTURES.jpeg);
    await expect(page.getByText(EXIF_MAKE)).toBeVisible();
    await expect(list).toHaveCount(0);
    await expect(tree(page)).toBeVisible();

    // 디스크 이미지 탭으로 돌아오면 다시 보임
    await page.getByRole('tab', { name: /disk\.img/ }).click();
    await expect(list).toBeVisible();
    await expect(tree(page)).toBeVisible();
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
    await expect(page.getByText(EXIF_MAKE)).toBeVisible();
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
        name: `${en.diskExplorer.partition.replace('{index}', '2')} · ${en.diskExplorer.unknownFs} (exFAT)`,
      })
    ).toBeVisible();
    // 연 파일 탭도 그 이미지의 파일로 이어짐 (트리에서 강조, 다시 눌러도 새 탭이 아님)
    const photo = enTree.getByRole('treeitem', {
      name: 'IMG_0001.JPG',
      exact: true,
    });
    await expect(photo).toHaveAttribute('aria-selected', 'true');
    await photo.click();
    await expect(page.getByRole('tab')).toHaveCount(2);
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
    await expect(tree(page)).toHaveCount(0);
    await bar.getByRole('button', { name: t.open }).click();
    await expect(node(page, 'ICETEST · FAT12')).toBeVisible({
      timeout: 60_000,
    });
    await expect(bar).toHaveCount(0);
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
    await expect(node(page, `${t.volume} · NTFS`)).toBeVisible({
      timeout: 60_000,
    });

    // E01 탭에서 disk.img의 폴더를 고르면 그 목록이 보임
    await node(page, 'DCIM').click();
    const list = page.getByRole('grid', { name: t.fileList });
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
    // 탭과 헥스 뷰어가 보이고, 탭을 누를 수 있음
    const tab = page.getByRole('tab', { name: /disk\.img/ });
    await expect(tab).toBeInViewport();
    await tab.click();
    const listBox = await list.boundingBox();
    const tabBox = await tab.boundingBox();
    expect(
      listBox && tabBox && listBox.y + listBox.height <= tabBox.y + 1
    ).toBe(true);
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
    // 선이 맞음: 경로 줄은 '탐색기' 제목 줄과, 열 머리 줄은 찾기 칸 줄과 같은 높이에서 끝남
    const lines = () =>
      page.evaluate(() => {
        const bottom = (el: Element | null) =>
          Math.round(el!.getBoundingClientRect().bottom);
        const treeEl = document.querySelector('[role=tree]')!;
        const section = document.querySelector('[role=grid]')!.parentElement!;
        return [
          bottom(treeEl.parentElement!.previousElementSibling),
          bottom(section.firstElementChild),
          bottom(treeEl.previousElementSibling),
          bottom(document.querySelector('[role=grid] [role=row]')),
        ];
      });
    await expect
      .poll(async () => {
        const [title, path, filter, head] = await lines();
        return [path - title, head - filter];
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
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/ko');
    await openFile(page, FIXTURES.disk);
    await node(page, 'ICETEST · FAT12').click({ timeout: 60_000 });
    await node(page, 'MANY').click();
    const list = page.getByRole('grid', { name: t.fileList });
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

  test('디스크 이미지가 아닌 파일에는 추가 단추가 없음', async ({ page }) => {
    await page.goto('/ko');
    await openFile(page, FIXTURES.jpeg);
    await expect(page.getByText(EXIF_MAKE)).toBeVisible();
    await expect(page.getByRole('button', { name: t.open })).toHaveCount(0);
  });
});
