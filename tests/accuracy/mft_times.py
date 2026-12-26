"""
찾기 창에서 저장한 CSV의 NTFS 시각을 디스크의 원본 바이트와 비교 (ICE·The Sleuth Kit와 따로 쓴 MFT 해석)

    python3 tests/accuracy/mft_times.py <이미지> <파티션 시작 섹터> <CSV> <CSV의 파티션 이름>

설정의 시간대는 UTC로 두고 저장. $MFT를 꺼내는 데 The Sleuth Kit의 icat을 씀
(fls와 바로 비교하면 1970년 전의 시각과, 이름이 여럿인 파일의 $FILE_NAME 시각이 다르게 나옴: fls가 줄여 보이는 것)
"""
import collections
import csv
import datetime
import struct
import subprocess
import sys

PATH = '이미지 안 경로'
TIMES = ['만든 시각', '수정 시각', 'MFT·inode 변경 시각', '접근 시각']
NAME_TIMES = ['만든 시각', '수정 시각', 'MFT 수정 시각', '접근 시각']


def seconds(filetime):
    return filetime // 10_000_000 - 11644473600


def parse(image, start):
    """레코드 번호 → 표준 시각 넷, 이름마다의 (상위 폴더, 이름, 시각 넷)"""
    data = subprocess.run(['icat', '-o', start, image, '0'], capture_output=True, check=True).stdout
    standard, names = {}, collections.defaultdict(list)
    for i in range(len(data) // 1024):
        b = bytearray(data[i * 1024 : (i + 1) * 1024])
        if b[:4] != b'FILE':
            continue
        at, count = struct.unpack_from('<HH', b, 4)
        for k in range(1, count):
            b[k * 512 - 2 : k * 512] = b[at + 2 * k : at + 2 * k + 2]
        record = struct.unpack_from('<Q', b, 32)[0] & ((1 << 48) - 1) or i
        a = struct.unpack_from('<H', b, 20)[0]
        while a + 8 <= 1024:
            kind, length = struct.unpack_from('<II', b, a)
            if kind == 0xFFFFFFFF or length < 16:
                break
            if kind in (0x10, 0x30) and b[a + 8] == 0:
                c = a + struct.unpack_from('<H', b, a + 20)[0]
                if kind == 0x10:
                    standard[record] = tuple(map(seconds, struct.unpack_from('<4Q', b, c)))
                else:
                    parent = struct.unpack_from('<Q', b, c)[0] & ((1 << 48) - 1)
                    name = bytes(b[c + 66 : c + 66 + 2 * b[c + 64]]).decode('utf-16le', 'surrogatepass')
                    names[record].append((parent, name, tuple(map(seconds, struct.unpack_from('<4Q', b, c + 8)))))
            a += length
    return standard, names


def shown(row, suffix=''):
    return tuple(
        int(datetime.datetime.fromisoformat(row[t + suffix].replace(' +', '+')).timestamp()) for t in (NAME_TIMES if suffix else TIMES)
    )


image, start, file, partition = sys.argv[1:]
csv.field_size_limit(10**8)
standard, names = parse(image, start)
with open(file, encoding='utf-8-sig', newline='') as f:
    rows = [r for r in csv.DictReader(f) if r['파티션'] == partition and '삭제' not in r['상태'] and r['MFT·inode 번호']]
ids = {r[PATH]: int(r['MFT·inode 번호']) for r in rows} | {'/': 5}
bad = 0
for r in rows:
    record = int(r['MFT·inode 번호'])
    ok = shown(r) == standard.get(record)
    if r['만든 시각 ($FILE_NAME)']:
        parent, name = r[PATH].rsplit('/', 1)
        key = (ids.get(parent or '/'), name.split(':')[0])
        ok = ok and shown(r, ' ($FILE_NAME)') in [t for p, n, t in names[record] if (p, n) == key]
    if not ok:
        bad += 1
        print('다름', r[PATH])
print(f'{len(rows)}개 비교, {bad}개 다름')
sys.exit(bad > 0)
