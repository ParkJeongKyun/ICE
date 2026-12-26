import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { webLicenses, webLicensesPath } from '../../scripts/licenses.mjs';

const root = join(__dirname, '../..');

it('묶여 나가는 패키지의 라이선스가 지금 버전과 같음 (다르면 npm run licenses)', () => {
  expect(readFileSync(webLicensesPath, 'utf8')).toBe(webLicenses());
});

it('소개 글에서 가리키는 라이선스 파일이 모두 있음', () => {
  for (const locale of ['ko', 'en']) {
    const text = readFileSync(
      join(root, `public/locales/${locale}/markdown/about.md`),
      'utf8'
    );
    const files = [...text.matchAll(/\]\((\/licenses\/[^)]+)\)/g)];
    expect(files).toHaveLength(4);
    for (const [, path] of files)
      expect(existsSync(join(root, 'public', path))).toBe(true);
  }
});
