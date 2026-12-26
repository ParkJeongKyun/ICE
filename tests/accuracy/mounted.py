"""
운영체제로 마운트해서 본 것과 ICE의 결과를 비교 (ext, HFS+, APFS, UFS, CD)

    python3 tests/accuracy/mounted.py list <마운트한 폴더> > truth.json     # 리눅스나 macOS에서, 읽기 전용으로 마운트하고
    node tests/accuracy/disk.mjs --md5 <이미지> > ice.jsonl
    python3 tests/accuracy/mounted.py compare truth.json ice.jsonl <파티션 번호>

macOS에서 만든 볼륨은 소유자가 다르게 보일 수 있음 (소유권 무시)
"""
import collections
import hashlib
import json
import os
import stat
import subprocess
import sys
import unicodedata


def nfc(s):
    return unicodedata.normalize('NFC', s)


def listing(root):
    rows = []
    for folder, dirs, files in os.walk(root):
        for name in dirs + files:
            path = os.path.join(folder, name)
            s = os.lstat(path)
            row = {
                'path': '/' + os.path.relpath(path, root),
                'dir': stat.S_ISDIR(s.st_mode),
                'owner': f'{stat.filemode(s.st_mode)} {s.st_uid}:{s.st_gid}',
                'modified': s.st_mtime_ns // 10**6,
                'changed': s.st_ctime_ns // 10**6,
            }
            if hasattr(s, 'st_birthtime'):
                row['created'] = int(s.st_birthtime * 1000)
            elif sys.platform == 'linux':
                born = subprocess.run(['stat', '-c', '%.W', path], capture_output=True, text=True).stdout.strip()
                if '.' in born:
                    row['created'] = int(born.replace('.', '')) // 10**6
            if stat.S_ISLNK(s.st_mode):
                row['link'] = os.readlink(path)
            if stat.S_ISREG(s.st_mode):
                digest = hashlib.md5()
                with open(path, 'rb') as f:
                    for part in iter(lambda: f.read(1 << 20), b''):
                        digest.update(part)
                row.update(size=s.st_size, md5=digest.hexdigest())
            rows.append(row)
    json.dump(rows, sys.stdout)


def compare(truth, ice, partition):
    found = {}
    for line in open(ice, encoding='utf-8'):
        row = json.loads(line)
        if row.get('partition') == partition and not row.get('deleted') and not row.get('ads'):
            found[nfc(row['path'])] = row
    count = collections.Counter()
    for want in json.load(open(truth)):
        row = found.get(nfc(want['path']))
        if not row:
            print('빠짐', want['path'])
            count['빠짐'] += 1
            continue
        for key, value in want.items():
            if key == 'path':
                continue
            got = row.get(key)
            same = abs((got or 0) - value) <= 1 if key in ('modified', 'changed', 'created') else got == value
            count[f'{key} {"같음" if same else "다름"}'] += 1
            if not same:
                print('다름', want['path'], key, got, value)
    print(dict(count))
    return any('다름' in k or k == '빠짐' for k in count)


if sys.argv[1] == 'list':
    listing(sys.argv[2])
else:
    sys.exit(compare(sys.argv[2], sys.argv[3], int(sys.argv[4])))
