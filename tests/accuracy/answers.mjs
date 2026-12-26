/**
 * 정답이 공개된 디스크 이미지로 채점함
 *   node tests/accuracy/answers.mjs <이미지가 든 폴더…>   (하위 폴더까지 찾음, 없는 이미지는 건너뜀)
 *
 * Digital Forensics Tool Testing (Brian Carrier): https://dftt.sourceforge.net/
 * NIST CFReDS Hacking Case: https://cfreds-archive.nist.gov/Hacking_Case.html
 */
import { createHash } from 'node:crypto';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { items, openImage } from './open.mjs';

if (process.argv.length < 3) {
  console.error('usage: npm run accuracy -- <folder…>');
  process.exit(2);
}
const found = new Map();
for (const root of process.argv.slice(2))
  for (const f of readdirSync(root, { recursive: true, withFileTypes: true }))
    if (f.isFile()) found.set(f.name, join(f.parentPath, f.name));

let failed = 0;
let passed = 0;
let skipped = 0;
const check = (what, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (ok) passed++;
  else failed++;
  console.log(
    ok ? 'ok  ' : 'FAIL',
    what,
    ok ? '' : `\n  ${JSON.stringify(got)}\n  정답 ${JSON.stringify(want)}`
  );
};
const test = (names, run) => {
  if (names.some((name) => !found.has(name))) {
    skipped++;
    return console.log('건너뜀', names[0]);
  }
  run(openImage(...names.map((name) => found.get(name))));
};
const md5 = (size, read) => {
  const hash = createHash('md5');
  const b = new Uint8Array(4 << 20);
  for (let at = 0; at < size; ) {
    const n = read(at, b);
    if (!n) break;
    hash.update(b.subarray(0, n));
    at += n;
  }
  return hash.digest('hex');
};
const files = (image, want) => {
  for (const [path, sum] of Object.entries(want)) {
    const it = image.item(0, path);
    check(
      path,
      md5(it.size, (at, b) => image.read(0, it, at, b)),
      sum
    );
  }
};

// DFTT 1: 확장 파티션 표의 셋째 항목
test(['ext-part-test-2.dd'], (image) =>
  check(
    '1 확장 파티션',
    image.layout.partitions.map((p) => [p.start / 512, p.size / 512]),
    [
      [63, 52353],
      [52416, 52416],
      [104832, 52416],
      [157311, 52353],
      [209727, 52353],
      [262143, 50337],
    ]
  )
);

// DFTT 6: 지워진 FAT 파일. 조각난 파일(frag1~3)은 위치가 남지 않아 복구할 수 없으므로
// 출제자가 적은 '이어진 것으로 본' 값이 나오고 위치 추정으로 표시해야 함
test(['6-fat-undel.dd'], (image) => {
  files(image, {
    '/_ing.dat': '59b20779f69ff9f0ac5fcd2c38835a79',
    '/_ult1.dat': 'ffd27bd782bdce67750b6b9ee069d2ef',
    '/_ir1/mult2.dat': '59cf0e9cd107bc1e75afb7374f6e05bb',
    '/_rag1.dat': 'c4f3b9a0f17d464f4fc61b94ecf6cc21',
    '/_rag2.dat': '965370acfa85aa7e26ab04bbd45cdcae',
    '/_ir1/dir2/frag3.dat': 'a7a14ac62f79fdea4056ed5e8bcf97ef',
  });
  // 한 클러스터(1024바이트)에 드는 파일은 조각날 수 없음
  for (const it of image.list(0, '/').items)
    check(
      `${it.path} 표시`,
      [!!it.deleted, !!it.assumed],
      [true, !it.dir && it.size > 1024]
    );
});

// DFTT 7: 지워진 NTFS 파일 (조각난 것, MFT 안에 든 것, ADS, 폴더가 재사용된 고아)
test(['7-ntfs-undel.dd'], (image) =>
  files(image, {
    '/res1.dat': '9036637712b491904cd0bfbdbe648453',
    '/sing1.dat': '59b20779f69ff9f0ac5fcd2c38835a79',
    '/mult1.dat': 'ffd27bd782bdce67750b6b9ee069d2ef',
    '/mult1.dat:ADS': 'ba1b9eedb1c091ddca253d35dde8f616',
    '/frag1.dat': '7a3bc5b763bef201202108f4ba128149',
    '/frag2.dat': '0e80ab84ef0087e60dfc67b88a1cf13e',
    '/dir1/mult2.dat': '59cf0e9cd107bc1e75afb7374f6e05bb',
    '/dir1/dir2/frag3.dat': '21121699487f3fbbdb9a4b3391b6d3e0',
    '/$OrphanFiles/sing2.dat': 'c229626f6a71b167ad7e50c4f2fccdb1',
  })
);

// DFTT 9: 볼륨 이름표로 바꿔 숨긴 파일
test(['9-fat-label.dd'], (image) =>
  files(image, {
    '/LABEL2': '8071eeaa52cd372a9bbb093e348e605c',
    '/dir1/file2.dll': '8aeca328aa6fbb7d2ec01f8c2f3e4bbd',
  })
);

// DFTT 10: 한 자리에 파일시스템 둘
for (const [name, also] of [
  ['10-ntfs-part1.dd', 'ext'],
  ['10-ntfs-part2.dd', 'UFS'],
  ['10-ntfs-part3.dd', 'UFS'],
])
  test([name], (image) => {
    const [p] = image.layout.partitions;
    check(name, [p.fs, p.also], ['ntfs', also]);
  });

// NIST Hacking Case: 질문 1(이미지의 해시), 30(지워진 파일 수, 이름만 남은 것은 뺌)
test(['case.E01', 'case.E02'], (image) => {
  check(
    'Hacking Case MD5',
    md5(image.size, (at, b) => image.raw(at, b).read),
    'aee4fcd9301c03b3b054623ca261959a'
  );
  let deleted = 0;
  for (const [, it] of items(image))
    if (it.deleted && !it.dir && it.elsewhere !== 'place') deleted++;
  check('Hacking Case 지워진 파일', deleted, 3);
});
console.log(`맞음 ${passed}, 틀림 ${failed}, 건너뛴 이미지 ${skipped}`);
// 하나도 확인하지 못했으면 성공이 아님
process.exit(failed || !passed ? 1 : 0);
