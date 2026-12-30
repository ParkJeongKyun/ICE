import {
  existsSync,
  readFileSync,
  renameSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, type Locator, type Page } from '@playwright/test';
import ko from '../../src/locales/ko/translation.json';
import fixtureValues from '../fixtures/values.json';

/** tests/fixtures/generate.mjs로 만든 샘플 파일과 그 안에 넣은 값 */
export const FIXTURES = {
  jpeg: join(__dirname, '../fixtures/sample.jpg'),
  // sample.jpg에 GPS 좌표 (37.5665, 126.978)를 더한 것
  jpegGps: join(__dirname, '../fixtures/sample-gps.jpg'),
  png: join(__dirname, '../fixtures/sample.png'),
  // MBR + FAT12 (readme.txt, DCIM/IMG_0001.JPG = sample.jpg, 지워진 OLD.TXT, MANY/ 320개) + exFAT 표시 파티션
  // 만들기: KyunTests ice_project에서 go run ./cmd/make_test_disk <disk.img> <sample.jpg>
  disk: join(__dirname, '../fixtures/disk.img'),
  // E01로 압축한 NTFS 볼륨 (ones.bin, just_a_file.txt, 사건 번호 12)
  // go-ewf(Apache-2.0)의 시험 파일 test/test.ntfs.dd.E01 그대로
  ewf: join(__dirname, '../fixtures/ntfs.E01'),
  // disk.img를 두 파일로 나눈 E01 (KyunTests ice_project에서 go run ./cmd/make_test_ewf disk.img split 2)
  splitE01: join(__dirname, '../fixtures/split.E01'),
  splitE02: join(__dirname, '../fixtures/split.E02'),
};
export const EXIF_MAKE = fixtureValues.exifMake;
export const EXIF_MODEL = fixtureValues.exifModel;
export const PNG_TEXT = fixtureValues.pngText;

/**
 * 4바이트마다 자기 오프셋을 UInt32(LE)로 적은 파일 (임시 폴더에 한 번만 생성)
 * canvas 글자는 읽을 수 없으므로, 선택한 위치의 값이 오프셋과 같은지로 표시 위치를 확인
 */
export function patternFile(
  size: number,
  name = `ice-e2e-pattern-${size}.bin`
) {
  const path = join(tmpdir(), name);
  if (existsSync(path) && statSync(path).size === size) return path;
  const buffer = Buffer.alloc(size);
  for (let offset = 0; offset < size; offset += 4) {
    buffer.writeUInt32LE(offset, offset);
  }
  // 여러 워커가 동시에 만들 수 있으므로 임시 이름으로 쓴 뒤 한 번에 교체
  // (다른 워커가 쓰는 중인 파일을 읽지 않도록)
  const temp = `${path}.${process.pid}.tmp`;
  writeFileSync(temp, buffer);
  renameSync(temp, path);
  return path;
}

const CONFIG_KEY = 'ice_user_config';

/** 페이지 스크립트보다 먼저 사용자 설정을 localStorage에 넣음 */
export async function presetConfig(page: Page, config: object) {
  await page.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [CONFIG_KEY, JSON.stringify(config)]
  );
}

/** 이 브라우저에 저장된 메모·북마크 (IndexedDB와 localStorage 중 새것) */
export const storedCases = (page: Page) =>
  page.evaluate(async () => {
    const found = new Map<string, string>();
    const add = (key: string, text: string) => {
      const at = (x?: string) => (x ? JSON.parse(x).at : -1);
      if (at(text) > at(found.get(key))) found.set(key, text);
    };
    await new Promise<void>((done) => {
      const request = indexedDB.open('ice');
      // 아직 없으면 만들지 않음 (앱이 만들 자리를 빼앗지 않게)
      request.onupgradeneeded = () => request.transaction!.abort();
      request.onerror = () => done();
      request.onsuccess = () => {
        const db = request.result;
        const cursor = db
          .transaction('cases')
          .objectStore('cases')
          .openCursor();
        cursor.onsuccess = () => {
          const at = cursor.result;
          if (at) {
            add(String(at.key), at.value);
            at.continue();
            return;
          }
          db.close();
          done();
        };
      };
    });
    for (const key of Object.keys(localStorage))
      if (key.startsWith('ice_case_')) add(key, localStorage.getItem(key)!);
    return [...found.values()];
  });

/**
 * 파일을 열 수 있는 상태가 될 때까지 대기
 * - 정적 HTML에서는 "파일 열기" 버튼이 처음부터 활성 상태라 버튼만 보면 안 됨
 *   (하이드레이션 전에 파일을 넣으면 이벤트 핸들러가 없어 무시됨, CI처럼 느린 환경에서 발생)
 * - core 엔진 초기화가 끝나면 메뉴에 data-wasm-ready="true"가 표시됨
 */
export async function waitForAppReady(page: Page) {
  await expect(page.locator('[data-wasm-ready="true"]')).toBeAttached({
    timeout: 60_000,
  });
  await expect(
    page
      .locator('[data-wasm-ready="true"]')
      .locator('button', { hasText: ko.menu.open })
  ).toBeEnabled({ timeout: 60_000 });
}

/** 드롭존의 파일 입력으로 파일 열기 (드래그 앤 드롭과 같은 처리 경로) */
export async function openFile(
  page: Page,
  file: string | string[] | { name: string; mimeType: string; buffer: Buffer }
) {
  await waitForAppReady(page);
  await page.locator('input[type=file]').first().setInputFiles(file);
}

/** 하단 상태바에 표시된 선택 오프셋 */
export async function selectedOffset(page: Page) {
  const text = await page.locator('body').innerText();
  const match = new RegExp(`${ko.footer.offset}:(\\d+)`).exec(text);
  return match ? Number(match[1]) : null;
}

/**
 * 탭을 닫을 때 "페이지를 나가시겠습니까?" 확인 창이 뜨는지 확인
 * (beforeunload 핸들러가 이탈을 막으면 dialog 이벤트가 발생)
 */
export async function closeTriggersLeavePrompt(page: Page) {
  let prompted = false;
  page.on('dialog', async (dialog) => {
    if (dialog.type() === 'beforeunload') prompted = true;
    await dialog.dismiss();
  });
  await page.close({ runBeforeUnload: true });
  // beforeunload dialog는 close 직후 비동기로 발생
  await new Promise((resolve) => setTimeout(resolve, 500));
  return prompted;
}

/**
 * 패턴에 맞는 요청을 release() 전까지 붙잡아 둠 (느린 네트워크 재현)
 * requested: 첫 요청이 들어오면 resolve
 */
export function holdRequests(page: Page, pattern: RegExp) {
  let release!: () => void;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  let markRequested!: () => void;
  const requested = new Promise<void>((resolve) => {
    markRequested = resolve;
  });

  void page.route(pattern, async (route) => {
    markRequested();
    await released;
    // 테스트가 끝나 페이지가 닫힌 뒤에 풀려도 오류로 처리하지 않음
    await route.continue().catch(() => {});
  });

  return { requested, release };
}

/** 탐색기의 제거 단추를 누른 뒤 나오는 확인 창에서 제거 */
export async function confirmRemove(page: Page) {
  const dialog = page.getByRole('dialog', { name: /탐색기에서 제거할까요/ });
  await dialog.getByRole('button', { name: '제거', exact: true }).click();
  await expect(dialog).toHaveCount(0);
}

/** 디스크 이미지에서 연 사진: 왼쪽에 썸네일, 아래 칸에서 태그를 보고 헥스로 돌아옴 */
export async function checkPhotoAnalysis(page: Page) {
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true });
  await expect(
    page.getByText(ko.exifThumbnail.title, { exact: true })
  ).toBeVisible();
  await button(ko.fileAnalysis.tags).click();
  await expect(
    page.getByRole('region', { name: ko.fileAnalysis.title })
  ).toContainText(EXIF_MAKE);
  await button(ko.centerView.hex).click();
  await expect(page.getByTestId('hex-viewer')).toBeVisible();
}

/** E01 섹션의 검사값 */
export function adler32(b: Buffer) {
  let low = 1;
  let high = 0;
  for (const v of b) {
    low = (low + v) % 65521;
    high = (high + low) % 65521;
  }
  return high * 65536 + low;
}

/** 취득할 때의 해시가 적혀 있지 않은 E01: hash 섹션을 빼고 끝(done) 섹션을 그 자리로 */
export function ewfWithoutHash() {
  const bytes = readFileSync(FIXTURES.ewf);
  const hash = bytes.lastIndexOf(Buffer.from('hash\0\0\0\0\0\0\0\0'));
  const done = Buffer.from(bytes.subarray(-76));
  done.writeBigUInt64LE(BigInt(hash), 16);
  done.writeUInt32LE(adler32(done.subarray(0, 72)), 72);
  const buffer = Buffer.concat([bytes.subarray(0, hash), done]);
  return { name: 'nohash.E01', mimeType: '', buffer };
}

/** 목록에서 고름 (box: 접힌 목록의 단추) */
export async function choose(box: Locator, label: string) {
  await box.click();
  await box.page().getByRole('option', { name: label, exact: true }).click();
  await expect(box).toHaveText(label);
}

/** 옆 칸과 가운데 사이 경계의 자리 */
export async function siderEdge(page: Page, side: 'left' | 'right') {
  const bar = page
    .locator('main > [role="separator"]')
    .nth(side === 'left' ? 0 : 1);
  // 파일을 열기 전에는 경계가 없음
  await bar.waitFor();
  const box = (await bar.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + 200 };
}
export const leftSiderEdge = (page: Page) => siderEdge(page, 'left');

/** 옆 칸의 경계를 가로로 끌어 폭을 바꿈 (가운데를 좁히거나 넓힘) */
export async function dragSider(
  page: Page,
  side: 'left' | 'right',
  dx: number
) {
  const from = await siderEdge(page, side);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + dx, from.y, { steps: 5 });
  await page.mouse.up();
}
export const dragLeftSider = (page: Page, dx: number) =>
  dragSider(page, 'left', dx);
