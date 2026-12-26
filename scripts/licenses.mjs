/**
 * 사이트에 함께 묶여 나가는 npm 패키지의 라이선스를 public/licenses/web.txt로 모음
 *   npm run licenses
 * 패키지를 더하거나 올렸으면 다시 만듦 (tests/unit/licenses.test.ts가 확인)
 * 디스크 엔진은 engine/disk/build.sh가, Go 엔진은 KyunTests의 scripts/licenses.sh가 만듦
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'public/licenses/web.txt');
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

/** 빌드나 서버, 타입 검사에서만 쓰여 사이트에는 들어가지 않는 것 */
const BUILD_ONLY = {
  next: ['@next/env', 'caniuse-lite', 'postcss', 'styled-jsx'],
  'next-intl': [
    '@eloqnt/config',
    '@eloqnt/format-json',
    '@eloqnt/format-po',
    '@formatjs/intl-localematcher',
    '@parcel/watcher',
    '@swc/core',
    'icu-minify',
    'negotiator',
    'next-intl-swc-plugin-extractor',
  ],
  'use-intl': ['@schummar/icu-type-parser'],
};
/** next 안에 들어 있는 것 */
const IN_NEXT = ['path-to-regexp', 'process'].map((name) => ({
  dir: join('node_modules/next/dist/compiled', name),
  name: `${name} (in next)`,
}));

/** from에서 부르는 name이 놓인 자리 (Node가 찾는 순서대로) */
function locate(name, from) {
  for (let at = from; ; at = dirname(at)) {
    const dir = join(at, 'node_modules', name);
    if (existsSync(join(root, dir, 'package.json'))) return dir;
    if (at === '.') return null;
  }
}

function collect() {
  const found = new Map();
  const visit = (names, from, skip = []) => {
    for (const name of names) {
      if (name.startsWith('@types/') || skip.includes(name)) continue;
      const dir = locate(name, from);
      if (!dir || found.has(dir)) continue;
      const pkg = readJson(join(root, dir, 'package.json'));
      found.set(dir, { dir, name: `${pkg.name} ${pkg.version}`, pkg });
      visit(Object.keys(pkg.dependencies ?? {}), dir, BUILD_ONLY[pkg.name]);
    }
  };
  visit(Object.keys(readJson(join(root, 'package.json')).dependencies), '.');
  return [...found.values(), ...IN_NEXT];
}

const licenseText = (dir) =>
  readdirSync(join(root, dir))
    .filter((f) => /^(licen[sc]e|copying|notice)/i.test(f))
    .sort()
    .map((f) => readFileSync(join(root, dir, f), 'utf8').trim())
    .join('\n\n');

const HEIC = `==================== libheif, libde265 (in heic2any) ====================

The HEIC preview uses heic2any, which contains libheif compiled to JavaScript.

libheif   https://github.com/strukturag/libheif   (GNU Lesser General Public License 3.0)
  Copyright (c) 2017-2020 Struktur AG, Copyright (c) 2017-2026 Dirk Farin
libde265  https://github.com/strukturag/libde265  (HEVC decoder used by libheif, GNU Lesser General Public License 3.0)
  Copyright (c) 2013-2014 Struktur AG, Copyright (c) 2013-2026 Dirk Farin

They are used as published in the heic2any package and are loaded as a separate file only when a HEIC photo is opened.
The GNU LGPL 3.0 and GPL 3.0 texts are in disk-engine.txt next to this file (libewf section).`;

/** 같은 글은 한 번만 (저작권 줄까지 같은 것끼리) */
export function webLicenses() {
  const groups = new Map();
  for (const { dir, name, pkg } of collect()) {
    const text =
      licenseText(dir) ||
      (pkg?.name === '@virustotal/yara-x' ? 'See yara-x.txt' : '');
    if (!text) throw new Error(`라이선스 파일이 없음: ${name}`);
    groups.set(text, [...(groups.get(text) ?? []), name]);
  }
  const sections = [...groups]
    .map(([text, names]) => ({ text, title: names.sort().join(', ') }))
    .sort((a, b) => (a.title < b.title ? -1 : 1))
    .map(
      ({ title, text }) =>
        `==================== ${title} ====================\n\n${text}`
    );
  return (
    `ICE (https://www.ice-forensic.com): open source packages included in the web page\n` +
    `The analysis engines are listed in disk-engine.txt, go-engines.txt and yara-x.txt.\n\n\n` +
    [...sections, HEIC].join('\n\n\n') +
    '\n'
  );
}
export const webLicensesPath = OUT;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(OUT, webLicenses());
  console.log(OUT);
}
