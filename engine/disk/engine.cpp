// 디스크 엔진: The Sleuth Kit(파일시스템, 파티션, BitLocker), libewf(E01), wimlib(윈도우 압축)를 브라우저에 연결
// 해석은 모두 이 라이브러리들이 하고, 여기서는 값을 JSON으로 꺼내 주기만 함 (화면을 위한 규칙은 src/workers/disk)
//
// 이미지 파일은 JS가 필요한 만큼 읽어 줌 (E01은 libewf가 파일로 열므로 emscripten의 파일시스템에 연결)
#include <tsk/libtsk.h>
#include <tsk/fs/tsk_fs_i.h>
#include <tsk/fs/tsk_fatfs.h>
#include <tsk/fs/tsk_exfatfs.h>
#include <tsk/fs/tsk_ntfs.h>
#include <tsk/fs/tsk_iso9660.h>
#include <tsk/img/pool.hpp>
#include <tsk/pool/tsk_pool.h>
#include <tsk/util/Bitlocker/BitlockerParser.h>
#include <libewf.h>
#include <emscripten.h>
#include <zlib.h>
#include <algorithm>
#include <map>
#include <set>
#include <memory>
#include <string>
#include <unordered_map>
#include <vector>

// 읽지 못하면 -1 (파일이 바뀌었거나 USB를 뺌)
EM_JS(int, js_read, (int image, double off, uint8_t *buf, int len), {
  return Module.readImage(image, off, HEAPU8.subarray(buf, buf + len));
});

// FAT의 시각에는 시간대가 없음: 두 라이브러리가 브라우저의 시간대로 바꾸지 않고 적힌 그대로 두게
extern "C" int ice_skipped_dirs; // 고아 파일을 찾다가 읽지 못한 지워진 폴더 (tsk.patch)
extern "C" time_t timegm(struct tm *);
extern "C" time_t mktime(struct tm *t) { return timegm(t); }
extern "C" struct tm *localtime_r(const time_t *t, struct tm *out) { return gmtime_r(t, out); }
extern "C" struct tm *localtime(const time_t *t) { return gmtime(t); }

// wimlib에서 압축을 푸는 부분만 씀 (include/wimlib/decompressor_ops.h, 메모리 함수는 wimlib의 util.c 대신)
extern "C" {
struct decompressor_ops {
  int (*create_decompressor)(size_t max_block_size, void **state);
  int (*decompress)(const void *in, size_t in_size, void *out, size_t out_size, void *state);
  void (*free_decompressor)(void *state);
};
extern const struct decompressor_ops lzx_decompressor_ops, xpress_decompressor_ops;
void *wimlib_malloc(size_t size) { return malloc(size); }
void wimlib_free_memory(void *p) { free(p); }
void *wimlib_aligned_malloc(size_t size, size_t alignment) { return aligned_alloc(alignment, (size + alignment - 1) / alignment * alignment); }
void wimlib_aligned_free(void *p) { free(p); }
}

namespace {

struct Image {
  TSK_IMG_INFO tsk{}; // 맨 앞에 (읽기 함수가 TSK_IMG_INFO*로 받음)
  int id = 0;
  int64_t size = 0;
  libewf_handle_t *ewf = nullptr;
  bool fault = false;                       // 이미지를 읽지 못함
  bool past = false;                        // 이미지 끝을 넘어 읽으려 함 (잘린 이미지)
  bool corrupt = false;                     // E01의 손상된 조각을 읽음 (0으로 채워짐)
  std::map<int64_t, TSK_FS_INFO *> volumes; // 시작 자리 → 파일시스템 (APFS의 볼륨은 시작 자리 + 1부터의 순서)
  std::map<int64_t, const TSK_POOL_INFO *> pools; // 시작 자리 → APFS 컨테이너
  std::vector<TSK_IMG_INFO *> pooled;       // 컨테이너 안의 볼륨을 읽는 통로
  std::map<TSK_FS_INFO *, std::unordered_map<TSK_INUM_T, const iso9660_inode *>> discs; // CD: 번호 → 적힌 그대로의 기록
  std::set<TSK_FS_INFO *> lossy;            // 고아 파일을 찾다가 읽지 못한 폴더가 있음 (라이브러리는 찾은 것을 기억함)
  std::set<TSK_FS_INFO *> hazy;             // 사용 표시에 손상되거나 없는 곳이 있음
  std::map<TSK_FS_INFO *, std::set<TSK_INUM_T>> named; // 폴더에서 이름을 본 지워진 파일의 번호
  double marks = 0;                         // 손상되거나 이미지 밖인 곳을 읽은 횟수 (어느 폴더가 일부만 읽혔는지)
  std::set<int64_t> corruptPages;           // 손상된 조각이 든 자리
  std::set<int64_t> pastPages;              // 이미지 끝을 넘어 읽어 채우지 못한 것이 든 자리 (잘린 이미지의 BitLocker 볼륨)
  // E01의 손상된 조각: libewf는 처음 읽을 때만 알려 주므로, 같은 E01을 읽는 통로가 모두 함께 기억함
  std::shared_ptr<std::set<int64_t>> badChunks = std::make_shared<std::set<int64_t>>();
  int64_t page = 64 << 10;                  // 한 번에 읽어 두는 크기 (E01은 압축 조각의 크기)
  // 읽어 둔 조각들: 폴더와 MFT는 가까운 자리를 잘게 여러 번 읽음
  struct Page {
    std::vector<char> data;
    uint64_t used = 0;
  };
  std::unordered_map<int64_t, Page> pages;
  uint64_t clock = 0;
  struct Unlocked;
  std::vector<Unlocked> unlocked; // 잠금을 푼 BitLocker 볼륨들 (이 구간은 복호화해 읽음)
};

// 잠금을 푼 볼륨: 디스크의 자리는 그대로이고 그 구간만 복호화한 내용으로 읽힘
struct Image::Unlocked {
  int64_t start, size;                             // size는 섹터 단위로 떨어지는 데까지
  int64_t whole = 0;                               // 잘린 이미지에서 섹터가 되지 못하고 남은 끝까지
  int64_t sector;                                  // 복호화하는 단위
  std::unique_ptr<Image> cipher;                   // 암호화된 그대로 읽는 통로 (원래 이미지와 같은 파일)
  std::unique_ptr<BitlockerParser> key;
  using Ranges = std::vector<std::pair<int64_t, int64_t>>; // 볼륨 안의 시작, 크기
  Ranges blank;                                    // BitLocker가 쓰는 자리: 내용이 아니므로 0으로
  Ranges plain;                                    // 아직 암호화하지 않은 자리: 적힌 그대로
  int64_t head = 0;                                // 다른 자리에 옮겨 둔 맨 앞의 크기
  bool usedOnly = false;                           // 사용 중인 공간만 암호화함
};

constexpr int64_t kCache = 64 << 20; // 읽어 두는 양 (E01의 압축 조각은 16MB까지도 있어 수가 아니라 크기로 정함)
bool sourceFault = false; // JS가 이미지 파일을 읽지 못함

std::map<int, std::unique_ptr<Image>> images;
std::string reply;

const char *answer(std::string s) {
  reply = std::move(s);
  return reply.c_str();
}

// 따옴표와 제어 문자, UTF-8이 아닌 바이트를 고쳐 JSON 문자열로
std::string quote(const char *s) {
  std::string out = "\"";
  char hex[8];
  for (auto p = reinterpret_cast<const unsigned char *>(s ? s : ""); *p;) {
    if (*p == '"' || *p == '\\') {
      out += '\\';
      out += static_cast<char>(*p++);
    } else if (*p < 0x20) {
      snprintf(hex, sizeof hex, "\\u%04x", *p++);
      out += hex;
    } else {
      int n = *p < 0x80 ? 1 : *p >= 0xC2 && *p < 0xE0 ? 2 : *p >= 0xE0 && *p < 0xF0 ? 3 : *p >= 0xF0 && *p < 0xF5 ? 4 : 0;
      for (int i = 1; i < n; i++)
        if ((p[i] & 0xC0) != 0x80) n = 0;
      if (n) out.append(reinterpret_cast<const char *>(p), n);
      else out += "\\ufffd";
      p += n ? n : 1;
    }
  }
  return out + '"';
}

std::string num(int64_t n) { return std::to_string(n); }

const char *failure() {
  const char *why = tsk_error_get();
  std::string text = std::string("{\"error\":") + quote(why ? why : "unknown error") + "}";
  tsk_error_reset();
  return answer(text);
}

const char *refuse(const char *why) { return answer(std::string("{\"error\":") + quote(why) + "}"); }

enum class Got { ok, past, corrupt, fault }; // 뒤의 것일수록 앞의 것보다 먼저 알림

// 이미지에 적힌 그대로: off부터 len만큼 (이미지 안), 손상된 자리는 0
Got fetchStored(Image *img, int64_t off, char *buf, size_t len) {
  if (!img->ewf) return js_read(img->id, static_cast<double>(off), reinterpret_cast<uint8_t *>(buf), static_cast<int>(len)) == static_cast<int>(len) ? Got::ok : Got::fault;
  libewf_error_t *error = nullptr;
  uint32_t before = 0, after = 0;
  sourceFault = false;
  libewf_handle_get_number_of_checksum_errors(img->ewf, &before, nullptr);
  int64_t n = libewf_handle_read_random(img->ewf, buf, len, off, &error);
  libewf_handle_get_number_of_checksum_errors(img->ewf, &after, nullptr);
  if (error) libewf_error_free(&error);
  // 파일을 읽지 못한 것(USB를 뺌)을 손상으로 보지 않게: libewf는 둘을 구별하지 않음
  if (sourceFault) return Got::fault;
  if (n < static_cast<int64_t>(len)) memset(buf + std::max<int64_t>(n, 0), 0, len - std::max<int64_t>(n, 0));
  // (한 번에 한 조각 안에서만 읽음)
  if (n < static_cast<int64_t>(len) || after != before) img->badChunks->insert(off / img->page);
  return img->badChunks->count(off / img->page) ? Got::corrupt : Got::ok;
}

int64_t readAt(Image *img, int64_t off, char *buf, size_t size);

using Ranges = Image::Unlocked::Ranges;
// 차례로 늘어놓고 이어진 것은 하나로 (큰 볼륨에는 수천 개라 overlaps가 빨리 찾게)
void tidy(Ranges &all) {
  std::sort(all.begin(), all.end());
  Ranges out;
  for (auto [start, size] : all)
    if (!out.empty() && start <= out.back().first + out.back().second) out.back().second = std::max(out.back().second, start + size - out.back().first);
    else out.emplace_back(start, size);
  all = std::move(out);
}
// from부터 to까지와 겹치는 부분마다
template <typename Do> void overlaps(const Ranges &all, int64_t from, int64_t to, Do work) {
  auto it = std::partition_point(all.begin(), all.end(), [&](auto &r) { return r.first + r.second <= from; });
  for (; it != all.end() && it->first < to; ++it) work(std::max(it->first, from), std::min(it->first + it->second, to));
}

// 잠금을 푼 볼륨 안의 off부터 len만큼
Got decrypt(Image::Unlocked &u, int64_t off, char *buf, int64_t len) {
  if (off + len > u.size) { // 잘려서 온전하지 않은 마지막 섹터는 풀 수 없음
    auto rest = std::max<int64_t>(u.size - off, 0);
    memset(buf + rest, 0, len - rest);
    return rest ? std::max(decrypt(u, off, buf, rest), Got::past) : Got::past;
  }
  int64_t from = off / u.sector * u.sector, to = std::min((off + len + u.sector - 1) / u.sector * u.sector, u.size);
  std::vector<char> whole;
  char *at = buf;
  if (from != off || to != off + len) { // 섹터 단위로만 풀 수 있음
    whole.resize(to - from);
    at = whole.data();
  }
  u.cipher->fault = u.cipher->corrupt = u.cipher->past = false;
  auto n = u.key->readAndDecryptSectors(static_cast<TSK_DADDR_T>(from), static_cast<size_t>(to - from), reinterpret_cast<uint8_t *>(at));
  tsk_error_reset();
  if (u.cipher->fault) return Got::fault;
  if (n < to - from) memset(at + std::max<int64_t>(n, 0), 0, to - from - std::max<int64_t>(n, 0));
  // 옮겨 둔 맨 앞을 뺀 나머지에는 암호화하지 않은 자리가 있을 수 있음
  auto low = std::max(from, u.head);
  bool some = u.usedOnly;
  overlaps(u.plain, low, to, [&](int64_t, int64_t) { some = true; });
  if (low < to && some) {
    std::vector<char> stored(to - low);
    if (readAt(u.cipher.get(), u.start + low, stored.data(), stored.size()) < 0) return Got::fault;
    overlaps(u.plain, low, to, [&](int64_t a, int64_t b) { memcpy(at + (a - from), stored.data() + (a - low), b - a); });
    // 암호화한 섹터가 모두 0일 수는 없음: 암호화하지 않고 넘어간 빈 자리
    if (u.usedOnly)
      for (int64_t s = low; s < to; s += u.sector)
        if (auto p = stored.data() + (s - low); !p[0] && !memcmp(p, p + 1, std::min(u.sector, to - s) - 1)) memset(at + (s - from), 0, std::min(u.sector, to - s));
  }
  overlaps(u.blank, from, to, [&](int64_t a, int64_t b) { memset(at + (a - from), 0, b - a); });
  if (at != buf) memcpy(buf, at + (off - from), len);
  if (n < to - from || u.cipher->corrupt) return Got::corrupt;
  return u.cipher->past ? Got::past : Got::ok;
}

// off부터 len만큼, 잠금을 푼 볼륨의 구간은 복호화한 내용으로
Got fetch(Image *img, int64_t off, char *buf, size_t len) {
  auto got = Got::ok;
  for (int64_t at = off, end = off + static_cast<int64_t>(len); at < end;) {
    Image::Unlocked *inside = nullptr;
    int64_t to = end;
    for (auto &u : img->unlocked) {
      if (at >= u.start && at < u.start + u.whole) inside = &u;
      else if (u.start > at) to = std::min(to, u.start);
    }
    if (inside) to = std::min(end, inside->start + inside->whole);
    auto part = inside ? decrypt(*inside, at - inside->start, buf + (at - off), to - at) : fetchStored(img, at, buf + (at - off), to - at);
    if (part == Got::fault) return part;
    got = std::max(got, part);
    at = to;
  }
  return got;
}

// 조각 하나 (기억해 둔 것이 있으면 그것), 읽지 못하면 null
Image::Page *load(Image *img, int64_t index) {
  auto &page = img->pages[index];
  page.used = ++img->clock;
  if (!page.data.empty()) return &page;
  page.data.resize(std::min(img->page, img->size - index * img->page));
  auto got = fetch(img, index * img->page, page.data.data(), page.data.size());
  if (got == Got::fault) {
    img->pages.erase(index);
    return nullptr;
  }
  if (got == Got::corrupt) img->corruptPages.insert(index);
  if (got == Got::past) img->pastPages.insert(index);
  const size_t most = std::max<int64_t>(8, kCache / img->page);
  if (img->pages.size() > most) // 오래 쓰지 않은 것을 버림
    for (auto it = img->pages.begin(); it != img->pages.end();)
      it = it->second.used + most / 2 < img->clock && &it->second != &page ? img->pages.erase(it) : std::next(it);
  return &page;
}

void markCorrupt(Image *img, int64_t index) {
  if (img->pastPages.count(index)) {
    img->past = true;
    img->marks++;
  }
  if (!img->corruptPages.count(index)) return;
  img->corrupt = true;
  img->marks++;
}

// 이미지 끝을 넘는 자리와 손상된 자리는 0으로 채우고 표시함, 읽지 못하면 -1
int64_t readAt(Image *img, int64_t off, char *buf, size_t size) {
  if (off < 0) return -1;
  auto len = static_cast<int64_t>(size);
  for (int64_t done = 0; done < len;) {
    int64_t at = off + done;
    if (at >= img->size) {
      memset(buf + done, 0, len - done);
      img->past = true;
      img->marks++;
      break;
    }
    int64_t index = at / img->page, from = at % img->page;
    int64_t whole = std::min(img->page, img->size - at);
    if (from == 0 && len - done >= whole && len > img->page) {
      // 디스크 전체를 읽는 해시·내용 찾기는 기억하지 않고 바로
      auto got = fetch(img, at, buf + done, whole);
      if (got == Got::fault) {
        img->fault = true;
        return -1;
      }
      if (got == Got::corrupt) img->corruptPages.insert(index);
      if (got == Got::past) img->pastPages.insert(index);
      markCorrupt(img, index);
      done += whole;
      continue;
    }
    auto page = load(img, index);
    if (!page) {
      img->fault = true;
      return -1;
    }
    markCorrupt(img, index);
    int64_t n = std::min<int64_t>(len - done, page->data.size() - from);
    memcpy(buf + done, page->data.data() + from, n);
    done += n;
  }
  return len;
}

ssize_t tskRead(TSK_IMG_INFO *img, TSK_OFF_T off, char *buf, size_t len) { return readAt(reinterpret_cast<Image *>(img), off, buf, len); }
void tskClose(TSK_IMG_INFO *) {}
void tskStat(TSK_IMG_INFO *, FILE *) {}

Image *find(int id) {
  auto it = images.find(id);
  return it == images.end() ? nullptr : it->second.get();
}

TSK_FS_INFO *volume(Image *img, double start) {
  auto it = img->volumes.find(static_cast<int64_t>(start));
  return it == img->volumes.end() ? nullptr : it->second;
}

struct FileCloser {
  void operator()(TSK_FS_FILE *f) const { tsk_fs_file_close(f); }
};
using File = std::unique_ptr<TSK_FS_FILE, FileCloser>;
struct DirCloser {
  void operator()(TSK_FS_DIR *d) const { tsk_fs_dir_close(d); }
};
using Dir = std::unique_ptr<TSK_FS_DIR, DirCloser>;

// 유닉스 밀리초 (모르면 0)
int64_t millis(time_t s, uint32_t nano) { return s ? static_cast<int64_t>(s) * 1000 + nano / 1000000 : 0; }

bool isData(const TSK_FS_INFO *fs, const TSK_FS_ATTR *a) {
  if (TSK_FS_TYPE_ISNTFS(fs->ftype)) return a->type == TSK_FS_ATTR_TYPE_NTFS_DATA;
  return a->type == TSK_FS_ATTR_TYPE_DEFAULT || a->type == TSK_FS_ATTR_TYPE_HFS_DATA || a->type == TSK_FS_ATTR_TYPE_APFS_DATA;
}

// 맥의 리소스 포크와 확장 속성 (NTFS의 ADS처럼 파일에 딸린 내용), 압축과 링크에 쓰는 것은 뺌
bool isExtra(const TSK_FS_META *m, const TSK_FS_ATTR *a) {
  if (a->type == TSK_FS_ATTR_TYPE_HFS_RSRC || a->type == TSK_FS_ATTR_TYPE_APFS_RSRC) return a->size > 0 && !(m->flags & TSK_FS_META_FLAG_COMP);
  if (a->type != TSK_FS_ATTR_TYPE_HFS_EXT_ATTR && a->type != TSK_FS_ATTR_TYPE_APFS_EXT_ATTR) return false;
  // provenance는 요즘 macOS가 모든 파일에 붙이는 뜻 모를 11바이트라 목록만 두 배가 됨
  return a->name && strcmp(a->name, "com.apple.fs.symlink") && strcmp(a->name, "com.apple.decmpfs") && strcmp(a->name, "com.apple.provenance");
}

// 속성 하나 [이름, 종류, 번호, 크기, 기록된 크기, 특성, 압축 단위, 건너뛸 크기, 조각들[시작 블록, 블록 수, 특성]]
std::string attrJson(TSK_FS_INFO *fs, const TSK_FS_ATTR *a, bool runs) {
  std::string out = "[" + (a->name && *a->name ? quote(a->name) : std::string("\"\"")) + "," + num(a->type) + "," + num(a->id) + "," +
                    num(a->size) + "," + num(a->flags & TSK_FS_ATTR_NONRES ? a->nrd.initsize : a->size) + "," + num(a->flags) + "," +
                    num(a->flags & TSK_FS_ATTR_NONRES ? a->nrd.compsize : 0) + "," +
                    num(a->flags & TSK_FS_ATTR_NONRES ? a->nrd.skiplen : 0) + ",[";
  if (runs && a->flags & TSK_FS_ATTR_NONRES) {
    bool first = true;
    for (auto r = a->nrd.run; r; r = r->next) {
      if (!r->len) continue;
      out += (first ? "[" : ",[") + num(r->addr) + "," + num(r->len) + "," + num(r->flags) + "]";
      first = false;
    }
  }
  return out + "]]";
}

// 1601년부터의 100나노초 넷 → 유닉스 밀리초 (0이면 모름)
// TSK는 1970년 전의 시각을 '모름'으로 바꾸지만, 그런 값은 시각을 조작한 흔적일 수 있어 적힌 그대로 줌
std::string filetimes(const uint8_t *b) {
  std::string out;
  for (int i = 0; i < 4; i++) {
    uint64_t t = 0;
    for (int k = 8; k--;) t = t << 8 | b[8 * i + k];
    out += (i ? "," : "") + num(t ? static_cast<int64_t>(t / 10000) - 11644473600000LL : 0);
  }
  return out;
}

// NTFS: 이름마다의 $FILE_NAME [상위 폴더 번호, 이름의 종류, 이름, 시각 넷] (TSK는 하나의 시각만 주므로 속성을 직접)
std::string linksJson(TSK_FS_FILE *f) {
  std::string out = "[";
  int count = tsk_fs_file_attr_getsize(f);
  for (int i = 0; i < count; i++) {
    auto a = tsk_fs_file_attr_get_idx(f, i);
    if (!a || a->type != TSK_FS_ATTR_TYPE_NTFS_FNAME || !(a->flags & TSK_FS_ATTR_RES) || a->size < 66) continue;
    const uint8_t *b = a->rd.buf;
    auto le = [&](int at, int n) {
      uint64_t v = 0;
      for (int k = n; k--;) v = v << 8 | b[at + k];
      return v;
    };
    int length = b[64];
    if (66 + 2 * length > a->size) continue;
    out += (out.size() > 1 ? ",[" : "[") + num(le(0, 6)) + "," + num(b[65]) + ",\"";
    char hex[8];
    for (int k = 0; k < length; k++) {
      snprintf(hex, sizeof hex, "\\u%04x", static_cast<unsigned>(le(66 + 2 * k, 2)));
      out += hex;
    }
    out += '"';
    out += "," + filetimes(b + 8) + "]";
  }
  return out + "]";
}

int64_t le32(const uint8_t *b) { return b[0] | b[1] << 8 | b[2] << 16 | static_cast<int64_t>(b[3]) << 24; }

// exFAT: 파일 항목(0x85, 지웠으면 0x05)과 이어지는 스트림 항목
// 조각난 폴더에서 조각의 경계에 걸리면 스트림 항목은 바로 뒤가 아니라 다음 조각에 있음 → 찾는 일은 TSK가
struct ExfatEntry {
  uint8_t file[32];
  uint8_t stream[32];
  bool found = false; // 스트림 항목을 찾음
};
bool exfatEntry(TSK_FS_INFO *fs, TSK_INUM_T inode, ExfatEntry &out) {
  auto fat = reinterpret_cast<FATFS_INFO *>(fs);
  auto sector = FATFS_INODE_2_SECT(fat, inode);
  TSK_OFF_T at = static_cast<TSK_OFF_T>(sector) * fat->ssize + FATFS_INODE_2_OFF(fat, inode);
  if (tsk_fs_read(fs, at, reinterpret_cast<char *>(out.file), 32) < 32 || (out.file[0] & 0x7F) != 5) return false;
  static_assert(sizeof(FATFS_DENTRY) == 32);
  out.found = exfatfs_find_file_stream_dentry(fat, inode, sector, fatfs_is_sectalloc(fat, sector) == 1, out.file[0], reinterpret_cast<FATFS_DENTRY *>(out.stream)) == 0;
  tsk_error_reset();
  return true;
}

// CD: 시각의 UTC와의 차이와 Rock Ridge의 종류·권한·소유자는 라이브러리가 읽어만 두고 쓰지 않음
void fixDisc(TSK_FS_INFO *fs, TSK_FS_META *m) {
  auto &known = reinterpret_cast<Image *>(fs->img_info)->discs[fs];
  if (known.empty())
    for (auto n = reinterpret_cast<ISO_INFO *>(fs)->in_list; n; n = n->next) known[n->inum] = &n->inode;
  auto it = known.find(m->addr);
  if (it == known.end()) return;
  // 적힌 것은 '기록한 시각' 하나: 굽는 프로그램은 파일의 수정 시각을 넣음
  if (m->crtime) m->mtime = m->crtime - it->second->dr.rec_time.gmt_off * 900;
  m->crtime = 0;
  auto rr = it->second->rr;
  if (!rr || !rr->mode) return;
  m->uid = rr->uid;
  m->gid = rr->gid;
  m->mode = static_cast<TSK_FS_META_MODE_ENUM>(rr->mode & 07777);
  if ((rr->mode & 0170000) == 0120000) m->type = TSK_FS_META_TYPE_LNK;
}

// 파일의 메타데이터 (이름은 따로)
std::string metaJson(Image *img, TSK_FS_INFO *fs, TSK_FS_FILE *f, bool runs) {
  auto m = f->meta;
  if (!m) return "null";
  auto marks = img->marks; // 내용의 자리를 적은 곳(간접 블록 등)이 손상됐거나 이미지 밖인지
  if (TSK_FS_TYPE_ISISO9660(fs->ftype)) fixDisc(fs, m);
  if (TSK_FS_TYPE_ISHFS(fs->ftype) || TSK_FS_TYPE_ISAPFS(fs->ftype)) {
    tsk_fs_file_attr_getsize(f); // 압축된 파일은 속성을 읽어야 푼 크기를 앎
    tsk_error_reset();
  }
  bool ntfs = TSK_FS_TYPE_ISNTFS(fs->ftype);
  std::string out = "{\"type\":" + num(m->type) + ",\"flags\":" + num(m->flags) + ",\"size\":" + num(m->size) + ",\"seq\":" + num(m->seq) +
                    ",\"times\":[" + num(millis(m->crtime, m->crtime_nano)) + "," + num(millis(m->mtime, m->mtime_nano)) + "," +
                    num(millis(m->ctime, m->ctime_nano)) + "," + num(millis(m->atime, m->atime_nano)) + "]";
  if (fs->ftype == TSK_FS_TYPE_EXFAT && m->addr >= fs->first_inum && m->type != TSK_FS_META_TYPE_VIRT && m->type != TSK_FS_META_TYPE_VIRT_DIR) {
    // TSK는 시각마다의 UTC와의 차이를 보지 않음: 파일 항목의 22~24번째 바이트
    ExfatEntry e;
    if (exfatEntry(fs, m->addr, e)) {
      auto s = e.stream;
      out += ",\"zones\":[" + num(e.file[22]) + "," + num(e.file[23]) + "," + num(e.file[24]) + "]";
      // whole: 조각나지 않아 자리를 정확히 아는지 (NoFatChain)
      if (e.found)
        out += std::string(",\"whole\":") + (s[1] & 2 ? "true" : "false") + ",\"first\":" + num(le32(s + 20)) +
               ",\"valid\":" + num(static_cast<int64_t>(le32(s + 8)) + (static_cast<int64_t>(le32(s + 12)) << 32));
    }
  }
  if (!ntfs && !TSK_FS_TYPE_ISFAT(fs->ftype) && m->type != TSK_FS_META_TYPE_VIRT && m->type != TSK_FS_META_TYPE_VIRT_DIR) {
    if (!TSK_FS_TYPE_ISISO9660(fs->ftype) || m->mode) out += ",\"mode\":" + num(m->mode) + ",\"uid\":" + num(m->uid) + ",\"gid\":" + num(m->gid);
    if (m->link) out += ",\"link\":" + quote(m->link);
    // 열린 채 지운 파일은 지운 시각 대신 다음 파일의 번호가 적힘 (작은 수)
    if (TSK_FS_TYPE_ISEXT(fs->ftype) && m->time2.ext2.dtime > 315532800) out += ",\"removed\":" + num(millis(m->time2.ext2.dtime, m->time2.ext2.dtime_nano));
  }
  if (ntfs)
    for (int i = 0, n = tsk_fs_file_attr_getsize(f); i < n; i++) {
      auto a = tsk_fs_file_attr_get_idx(f, i);
      if (!a || a->type != TSK_FS_ATTR_TYPE_NTFS_SI || !(a->flags & TSK_FS_ATTR_RES) || a->size < 32) continue;
      out += ",\"written\":[" + filetimes(a->rd.buf) + "]"; // 만든, 수정, 바뀐, 접근
      break;
    }
  if (ntfs) out += ",\"links\":" + linksJson(f);
  out += ",\"attrs\":[";
  bool first = true, index = false;
  tsk_error_reset();
  int count = tsk_fs_file_attr_getsize(f);
  bool broken = tsk_error_get_errno() != 0; // 속성을 다 읽지 못함 (확장 레코드가 망가짐)
  for (int i = 0; i < count; i++) {
    auto a = tsk_fs_file_attr_get_idx(f, i);
    index = index || a && a->type == TSK_FS_ATTR_TYPE_NTFS_IDXROOT;
    // 내용과, 내용이 다른 곳에 있음을 알리는 것(reparse)만
    if (!a || !(isData(fs, a) || isExtra(m, a) || ntfs && a->type == TSK_FS_ATTR_TYPE_NTFS_REPARSE)) continue;
    out += (first ? "" : ",") + attrJson(fs, a, runs);
    first = false;
  }
  tsk_error_reset();
  // CD: 큰 파일을 나눠 적어 다음 기록에 이어짐
  std::string more;
  if (TSK_FS_TYPE_ISISO9660(fs->ftype)) {
    auto &known = reinterpret_cast<Image *>(fs->img_info)->discs[fs];
    auto it = known.find(m->addr);
    if (it != known.end() && it->second->dr.flags & 0x80) more = ",\"more\":true";
  }
  return out + "]" + more + (img->marks != marks ? ",\"torn\":true" : "") + (broken ? ",\"broken\":true" : "") + (index ? ",\"index\":true" : "") + "}";
}

void addName(Image *img, std::string &out, TSK_FS_INFO *fs, TSK_FS_FILE *f) {
  if (out.back() != '[') out += ",";
  out += "{\"name\":" + quote(f->name && f->name->name ? f->name->name : f->meta && f->meta->name2 ? f->meta->name2->name : "") +
         ",\"addr\":" + num(f->name ? f->name->meta_addr : f->meta ? f->meta->addr : 0) + ",\"seq\":" + num(f->name ? f->name->meta_seq : 0) +
         ",\"type\":" + num(f->name ? f->name->type : 0) + ",\"flags\":" + num(f->name ? f->name->flags : 0) +
         ",\"meta\":" + metaJson(img, fs, f, true) + "}";
}

// 이 클러스터의 다음이 적힌 자리 (이미지 안)
int64_t linkAt(FATFS_INFO *fat, int64_t cluster) {
  auto type = fat->fs_info.ftype;
  int64_t entry = type == TSK_FS_TYPE_FAT12 ? cluster * 3 / 2 : type == TSK_FS_TYPE_FAT16 ? cluster * 2 : cluster * 4;
  return fat->fs_info.offset + static_cast<int64_t>(fat->firstfatsect * fat->ssize) + entry;
}

// 이 블록을 쓰는지 적힌 자리 (이미지 안), 모르면 -1
int64_t allocationAt(TSK_FS_INFO *fs, TSK_DADDR_T block) {
  if (TSK_FS_TYPE_ISNTFS(fs->ftype)) {
    auto ntfs = reinterpret_cast<NTFS_INFO *>(fs);
    TSK_DADDR_T byte = block / 8, at = byte / fs->block_size;
    for (auto run = ntfs->bmap; run; run = run->next) {
      if (at < run->len) return fs->offset + static_cast<int64_t>((run->addr + at) * fs->block_size + byte % fs->block_size);
      at -= run->len;
    }
    return -1;
  }
  if (!TSK_FS_TYPE_ISFAT(fs->ftype)) return -1;
  auto fat = reinterpret_cast<FATFS_INFO *>(fs);
  if (block < fat->firstclustsect) return fs->offset; // 부트 섹터, FAT 표, 고정 루트 폴더
  int64_t cluster = FATFS_SECT_2_CLUST(fat, block);
  if (fs->ftype == TSK_FS_TYPE_EXFAT)
    return fs->offset + static_cast<int64_t>(fat->EXFATFS_INFO.first_sector_of_alloc_bitmap * fat->ssize) + (cluster - 2) / 8;
  return linkAt(fat, cluster);
}

// 이 자리가 이미지에 온전히 있는지
bool intact(Image *img, int64_t off) {
  if (off < 0 || off >= img->size) return false;
  if (!img->ewf) return true;
  int64_t index = off / img->page;
  if (img->corruptPages.count(index)) return false;
  return img->pages.count(index) || load(img, index) && !img->corruptPages.count(index);
}

// FAT: 살아 있는 폴더가 끝까지 이어지는지 (TSK는 사슬이 끊기거나 맴돌면 거기까지만 읽고 아무 말도 하지 않음)
bool chained(Image *img, TSK_FS_INFO *fs, const TSK_FS_META *m) {
  if (!TSK_FS_TYPE_ISFAT(fs->ftype) || !m || !(m->flags & TSK_FS_META_FLAG_ALLOC) || m->type != TSK_FS_META_TYPE_DIR) return true;
  auto fat = reinterpret_cast<FATFS_INFO *>(fs);
  bool ex = fs->ftype == TSK_FS_TYPE_EXFAT;
  if (m->addr == fs->root_inum) {
    if (!ex && fs->ftype != TSK_FS_TYPE_FAT32) return true; // 자리가 정해져 있음
  } else if (ex) {
    // 조각나지 않은 폴더는 사슬을 적지 않음 (NoFatChain)
    ExfatEntry e;
    if (!exfatEntry(fs, m->addr, e) || !e.found || e.stream[1] & 2) return true;
  }
  auto cluster = static_cast<const TSK_DADDR_T *>(m->content_ptr)[0];
  for (TSK_DADDR_T n = 0; n <= fat->lastclust && n < 1 << 22; n++) {
    if (cluster < 2 || cluster > fat->lastclust) return false;
    auto at = linkAt(fat, cluster);
    if (!intact(img, at) || !intact(img, at + 1)) return false;
    TSK_DADDR_T next = 0;
    if (fatfs_getFAT(fat, cluster, &next)) return false;
    if (FATFS_ISEOF(next, fat->mask)) return true;
    cluster = next;
  }
  return false;
}

} // namespace

extern "C" {

// TSK의 img_io.c 대신: 자체 기억 장치를 두면 읽기 문제가 있었던 곳을 나중에 온전한 것처럼 돌려줌
ssize_t tsk_img_read(TSK_IMG_INFO *img, TSK_OFF_T off, char *buf, size_t len) {
  if (img->itype == TSK_IMG_TYPE_POOL) return img->read(img, off, buf, len); // 컨테이너의 통로: 원래 이미지로 이어짐
  auto n = readAt(reinterpret_cast<Image *>(img), off, buf, len);
  if (n < 0) {
    tsk_error_reset();
    tsk_error_set_errno(TSK_ERR_IMG_READ);
  }
  return n;
}

// 자동 판별에서 YAFFS2를 뺌: ICE가 다루지 않는데, 이미지의 끝이 없다고 알려 주므로 (ice_open) 끝없이 훑는 일이 있음
TSK_FS_INFO *yaffs2_open(TSK_IMG_INFO *, TSK_OFF_T, TSK_FS_TYPE_ENUM, const char *, uint8_t) {
  tsk_error_reset();
  tsk_error_set_errno(TSK_ERR_FS_UNSUPTYPE);
  return nullptr;
}

// JS가 E01의 파일을 읽지 못했음을 알림 (libewf가 읽는 도중에 불림)
EMSCRIPTEN_KEEPALIVE int ice_fault() {
  sourceFault = true;
  return 0;
}

// 이미지를 엶: size가 0보다 크면 날 이미지, 아니면 paths(줄마다 하나)의 E01
EMSCRIPTEN_KEEPALIVE const char *ice_open(int id, double size, const char *paths) {
  auto img = std::make_unique<Image>();
  img->id = id;
  std::string info = "{";
  if (size > 0) {
    img->size = static_cast<int64_t>(size);
  } else {
    std::vector<std::string> names;
    for (const char *p = paths; *p;) {
      const char *end = strchr(p, '\n');
      names.emplace_back(p, end ? end - p : strlen(p));
      p = end ? end + 1 : p + strlen(p);
    }
    std::vector<char *> list;
    for (auto &n : names) list.push_back(n.data());
    libewf_error_t *error = nullptr;
    size64_t media = 0;
    size32_t chunk = 0;
    sourceFault = false;
    if (libewf_handle_initialize(&img->ewf, &error) != 1 ||
        libewf_handle_open(img->ewf, list.data(), static_cast<int>(list.size()), LIBEWF_OPEN_READ, &error) != 1 ||
        libewf_handle_get_media_size(img->ewf, &media, &error) != 1) {
      char text[1024] = "";
      if (error) {
        libewf_error_backtrace_sprint(error, text, sizeof text);
        libewf_error_free(&error);
      }
      if (img->ewf) libewf_handle_free(&img->ewf, nullptr);
      if (sourceFault) return refuse("image could not be read");
      return refuse((std::string("ewf: ") + text).c_str());
    }
    img->size = static_cast<int64_t>(media);
    if (libewf_handle_get_chunk_size(img->ewf, &chunk, nullptr) == 1 && chunk >= 512 && chunk <= 16 << 20) img->page = chunk;
    auto add = [&](const char *key, const std::string &value) {
      if (!value.empty()) info += (info.size() > 1 ? "," : "") + quote(key) + ":" + quote(value.c_str());
    };
    for (auto key : {"case_number", "evidence_number", "examiner_name", "description", "acquiry_date", "acquiry_software_version", "acquiry_operating_system", "model", "serial_number", "notes"}) {
      size_t n = 0;
      auto k = reinterpret_cast<const uint8_t *>(key);
      if (libewf_handle_get_utf8_header_value_size(img->ewf, k, strlen(key), &n, nullptr) != 1 || n == 0) continue;
      std::string value(n, '\0');
      if (libewf_handle_get_utf8_header_value(img->ewf, k, strlen(key), reinterpret_cast<uint8_t *>(value.data()), n, nullptr) == 1)
        add(key, value.c_str());
    }
    auto hash = [&](const char *key, const uint8_t *d, int n) {
      std::string hex;
      char two[3];
      for (int i = 0; i < n; i++) {
        snprintf(two, sizeof two, "%02x", d[i]);
        hex += two;
      }
      add(key, hex);
    };
    // 취득할 때 원본에서 읽지 못해 채워 넣은 섹터 (조각의 검사값은 맞으므로 따로 알려야 함)
    uint32_t errors = 0;
    uint64_t bad = 0;
    libewf_handle_get_number_of_acquiry_errors(img->ewf, &errors, nullptr);
    for (uint32_t i = 0; i < errors; i++) {
      uint64_t first = 0, count = 0;
      if (libewf_handle_get_acquiry_error(img->ewf, i, &first, &count, nullptr) == 1) bad += count;
    }
    if (errors) add("read_errors", num(static_cast<int64_t>(bad)));
    uint8_t md5[16], sha1[20];
    if (libewf_handle_get_md5_hash(img->ewf, md5, sizeof md5, nullptr) == 1) hash("MD5", md5, 16);
    if (libewf_handle_get_sha1_hash(img->ewf, sha1, sizeof sha1, nullptr) == 1) hash("SHA1", sha1, 20);
  }
  // 잘린 이미지에서 TSK는 끝을 넘는 블록을 만나면 볼륨 전체를 포기함: 끝이 없는 것으로 알려 주고 없는 곳은 0으로 (표시는 readAt이)
  if (!tsk_img_open_external(&img->tsk, int64_t{1} << 60, 512, tskRead, tskClose, tskStat)) return failure();
  bool ewf = img->ewf != nullptr;
  auto total = img->size;
  images[id] = std::move(img);
  return answer("{\"size\":" + num(total) + ",\"ewf\":" + (ewf ? "true" : "false") + ",\"info\":" + info + "}}");
}

// 파티션 표 (섹터 크기와 종류를 정해서: 0 MBR, 1 GPT, 2 맥, 3 BSD), start는 표가 있는 자리
EMSCRIPTEN_KEEPALIVE const char *ice_partitions(int id, int sector, int kind, double start) {
  auto img = find(id);
  if (!img) return refuse("disk image is not open");
  img->tsk.sector_size = sector;
  auto vs = tsk_vs_open(&img->tsk, static_cast<TSK_OFF_T>(start), kind == 0 ? TSK_VS_TYPE_DOS : kind == 1 ? TSK_VS_TYPE_GPT : kind == 2 ? TSK_VS_TYPE_MAC : TSK_VS_TYPE_BSD);
  img->tsk.sector_size = 512;
  if (!vs) return failure();
  std::string out = "{\"table\":" + quote(tsk_vs_type_toname(vs->vstype)) + ",\"backup\":" + (vs->is_backup ? "true" : "false") + ",\"parts\":[";
  for (TSK_PNUM_T i = 0; i < vs->part_count; i++) {
    auto p = tsk_vs_part_get(vs, i);
    if (!p) continue;
    out += (i ? ",{" : "{") + std::string("\"start\":") + num(vs->offset + static_cast<int64_t>(p->start * vs->block_size)) + ",\"size\":" + num(p->len * vs->block_size) +
           ",\"flags\":" + num(p->flags) + ",\"table\":" + num(p->table_num) + ",\"slot\":" + num(p->slot_num) + ",\"desc\":" + quote(p->desc) + "}";
  }
  tsk_vs_close(vs);
  return answer(out + "]}");
}

// APFS 컨테이너의 볼륨들 (순서대로 ice_volume에 시작 자리 + 1, + 2…로 부름)
EMSCRIPTEN_KEEPALIVE const char *ice_pool(int id, double start) {
  auto img = find(id);
  if (!img) return refuse("disk image is not open");
  auto at = static_cast<int64_t>(start);
  auto &pool = img->pools[at];
  if (!pool) pool = tsk_pool_open_img_sing(&img->tsk, at, TSK_POOL_TYPE_APFS);
  if (!pool) return failure();
  std::string out = "{\"volumes\":[";
  for (auto v = pool->vol_list; v; v = v->next)
    out += (v->index ? ",{" : "{") + std::string("\"name\":") + quote(v->desc) + ",\"encrypted\":" + (v->flags & TSK_POOL_VOLUME_FLAG_ENCRYPTED ? "true" : "false") + "}";
  return answer(out + "]}");
}

// 이 자리의 파일시스템을 엶
EMSCRIPTEN_KEEPALIVE const char *ice_volume(int id, double start) {
  auto img = find(id);
  if (!img) return refuse("disk image is not open");
  auto fs = volume(img, start);
  if (auto order = static_cast<int64_t>(start) % 512; !fs && order) {
    auto at = static_cast<int64_t>(start) - order;
    // 이미지를 다시 연 뒤에는 컨테이너도 다시 엶
    auto &pool = img->pools[at];
    if (!pool) pool = tsk_pool_open_img_sing(&img->tsk, at, TSK_POOL_TYPE_APFS);
    if (!pool) return failure();
    auto v = pool->vol_list;
    while (v && v->index != order - 1) v = v->next;
    if (!v) return refuse("no such volume");
    auto inside = pool->get_img_info(pool, v->block);
    if (!inside) return failure();
    img->pooled.push_back(inside);
    fs = tsk_fs_open_img(inside, 0, TSK_FS_TYPE_APFS);
    if (!fs) return failure();
    img->volumes[static_cast<int64_t>(start)] = fs;
  }
  if (!fs) {
    // 다시 포맷해 다른 파일시스템의 흔적이 남았으면 자동 판별은 고르지 못하고 열지 않음: 부트 섹터가 있는 것부터
    for (auto type : {TSK_FS_TYPE_DETECT, TSK_FS_TYPE_NTFS_DETECT, TSK_FS_TYPE_FAT_DETECT, TSK_FS_TYPE_EXT_DETECT, TSK_FS_TYPE_HFS_DETECT, TSK_FS_TYPE_FFS_DETECT, TSK_FS_TYPE_ISO9660_DETECT}) {
      tsk_error_reset();
      fs = tsk_fs_open_img(&img->tsk, static_cast<TSK_OFF_T>(start), type);
      if (fs || tsk_error_get_errno() != TSK_ERR_FS_MULTTYPE && type == TSK_FS_TYPE_DETECT) break;
    }
    if (!fs) return failure();
    img->volumes[static_cast<int64_t>(start)] = fs;
  }
  // base: 블록의 자리를 세기 시작하는 곳 (HFS 안에 든 HFS+는 파티션의 시작이 아님, APFS는 컨테이너의 시작)
  // framed: 섹터마다 머리와 꼬리가 붙어 있어 블록이 이어져 있지 않음 (2352바이트 CD)
  auto pooled = static_cast<int64_t>(start) % 512 != 0;
  return answer("{\"base\":" + num(pooled ? static_cast<int64_t>(start) / 512 * 512 : fs->offset) + ",\"framed\":" + (fs->block_pre_size || fs->block_post_size ? "true" : "false") +
                ",\"fs\":" + quote(tsk_fs_type_toname(fs->ftype)) + ",\"root\":" + num(fs->root_inum) + ",\"first\":" + num(fs->first_inum) +
                ",\"last\":" + num(fs->last_inum) + ",\"block\":" + num(fs->block_size) + ",\"cluster\":" +
                num(TSK_FS_TYPE_ISFAT(fs->ftype) ? static_cast<int64_t>(reinterpret_cast<FATFS_INFO *>(fs)->csize) * fs->block_size : fs->block_size) + ",\"blocks\":" + num(fs->block_count) +
                ",\"lastBlock\":" + num(fs->last_block) + ",\"lastInImage\":" + num(std::min<int64_t>(fs->last_block, std::max<int64_t>(img->size - fs->offset, 0) / fs->block_size - 1)) + ",\"start\":" +
                num(TSK_FS_TYPE_ISFAT(fs->ftype) ? static_cast<int64_t>(reinterpret_cast<FATFS_INFO *>(fs)->firstclustsect) * fs->block_size : 0) +
                ",\"entries\":" + num(TSK_FS_TYPE_ISFAT(fs->ftype) ? static_cast<int64_t>(reinterpret_cast<FATFS_INFO *>(fs)->firstdatasect) * fs->block_size : 0) + "}");
}

// 사용 중인 공간만 암호화한 볼륨: 블록마다 암호화했는지 적은 표(FVE-EOW)에서 아직 평문인 자리를 찾음
// 구조: https://github.com/libyal/libbde 의 BDE 형식 문서 (표의 검사값이 맞지 않거나 볼륨을 다 덮지 못하면 거짓)
bool readBlockMaps(Image::Unlocked &u, const uint8_t *head, int64_t whole) {
  auto cipher = u.cipher.get();
  auto read = [&](int64_t at, size_t size) {
    std::vector<uint8_t> out;
    if (at <= 0 || at > u.size - static_cast<int64_t>(size)) return out;
    out.resize(size);
    if (readAt(cipher, u.start + at, reinterpret_cast<char *>(out.data()), size) < 0) out.clear();
    return out;
  };
  auto u16 = [](const std::vector<uint8_t> &b, size_t at) { return static_cast<int64_t>(tsk_getu16(TSK_LIT_ENDIAN, b.data() + at)); };
  auto u32 = [](const std::vector<uint8_t> &b, size_t at) { return static_cast<int64_t>(tsk_getu32(TSK_LIT_ENDIAN, b.data() + at)); };
  auto u64 = [](const std::vector<uint8_t> &b, size_t at) { return static_cast<int64_t>(tsk_getu64(TSK_LIT_ENDIAN, b.data() + at)); };
  // 검사값은 그 자리를 0으로 두고 셈한 CRC-32
  auto sound = [&](std::vector<uint8_t> b, const char *name, size_t size, size_t at) {
    if (b.size() < size || memcmp(b.data(), name, strlen(name) + 1)) return false;
    auto want = u32(b, at);
    memset(b.data() + at, 0, 4);
    return static_cast<int64_t>(crc32(0, b.data(), static_cast<uInt>(size))) == want;
  };
  auto blank = [&](int64_t at, int64_t size) { u.blank.emplace_back(at, (size + 4095) / 4096 * 4096); };
  constexpr int64_t kMost = 16 << 20;
  constexpr int64_t kLeast = 32 << 10; // 블록의 크기 (Windows 11은 8MB)

  std::vector<uint8_t> top;
  for (int i = 0; i < 2; i++) {
    auto at = static_cast<int64_t>(tsk_getu64(TSK_LIT_ENDIAN, head + 200 + 8 * i));
    auto b = read(at, 4096);
    if (b.empty() || memcmp(b.data(), "FVE-EOW", 8)) continue;
    auto size = u16(b, 10);
    blank(at, size);
    if (size > 4096) b = read(at, size);
    if (top.empty() && size >= 56 && sound(b, "FVE-EOW", size, 36)) top.assign(b.begin(), b.begin() + size);
  }
  if (top.empty()) return false;
  auto sector = u32(top, 16), block = u32(top, 20), log = u32(top, 24), count = u32(top, 32);
  if (sector < 512 || sector > 4096 || block < kLeast || block % u.sector || log > kMost || 56 + 8 * count > static_cast<int64_t>(top.size())) return false;
  int64_t covered = u.head; // 구간들이 차례로 이어져 있음
  for (int64_t i = 0; i < count; i++) {
    auto at = u64(top, 56 + 8 * i);
    auto map = read(at, sector);
    if (map.empty() || !sound(map, "FVE-EOWBM", sector, 56)) return false;
    auto start = u64(map, 20), size = u64(map, 28), records = u32(map, 52);
    if (start != covered || size <= 0 || size > u.size - start || records < 512 || records > kMost || u32(map, 12) > kMost) return false;
    covered += size;
    blank(at, u32(map, 12));
    if (auto place = u64(map, 36)) blank(place, log);
    auto blocks = (size + block - 1) / block;
    if (records > 36 + blocks / 8 + 8192) return false; // 필요한 것보다 훨씬 큼
    // 번갈아 쓰는 두 벌 가운데 온전하고 나중에 쓴 것
    std::vector<uint8_t> best;
    for (int j = 0; j < 2; j++) {
      auto b = read(at + u32(map, 44 + 4 * j), records);
      if (!b.empty() && sound(b, "FVE-EOWBR", records, 32) && (best.empty() || u64(b, 20) > u64(best, 20))) best = std::move(b);
    }
    if (best.empty() || u32(best, 16) < blocks || 36 + (blocks + 7) / 8 > records) return false;
    for (int64_t j = 0; j < blocks; j++)
      if (!(best[36 + j / 8] >> (j % 8) & 1)) {
        auto from = start + j * block, length = std::min(block, size - j * block);
        if (!u.plain.empty() && u.plain.back().first + u.plain.back().second == from) u.plain.back().second += length;
        else u.plain.emplace_back(from, length);
      }
  }
  return covered >= whole;
}

// 암호화되지 않은 빈 자리가 있는지 고르게 짚어 봄: 암호화한 섹터가 모두 0일 수는 없음
// (사용 중인 공간만 암호화한 것이 볼륨에 적혀 있지 않은 경우와, SSD가 비운 자리)
bool hasGaps(Image::Unlocked &u) {
  constexpr int kSamples = 512;
  auto cipher = u.cipher.get();
  auto sectors = (u.size - u.head) / u.sector;
  std::vector<char> b(u.sector);
  for (int i = 0; i < kSamples && i < sectors; i++) {
    auto at = u.head + sectors / std::min<int64_t>(kSamples, sectors) * i * u.sector;
    bool skip = false;
    overlaps(u.blank, at, at + u.sector, [&](int64_t, int64_t) { skip = true; });
    if (skip) continue;
    cipher->corrupt = false; // 손상된 E01의 자리도 0으로 읽힘
    if (readAt(cipher, u.start + at, b.data(), b.size()) < 0) return false;
    if (!cipher->corrupt && !b[0] && !memcmp(b.data(), b.data() + 1, b.size() - 1)) return true;
  }
  return false;
}

// 암호나 복구 키로 BitLocker 볼륨의 잠금을 풂 (빈 글이면 키가 필요한지, 어느 복구 키인지만 알아봄)
// 풀리면 그 구간이 복호화한 내용으로 읽히므로, 이 뒤로는 암호화되지 않은 볼륨과 같음
// state: open 풀림, need 키가 필요함, wrong 키가 다름, usedOnly·busy·unsupported 풀 수 없는 볼륨
// mixed: 암호화되지 않은 자리가 섞여 있음 (지워진 파일의 내용을 확신할 수 없음)
EMSCRIPTEN_KEEPALIVE const char *ice_unlock(int id, double start, double size, const char *secret) {
  auto img = find(id);
  if (!img) return refuse("disk image is not open");
  auto state = [](const char *name, const std::string &text = "") { return answer(std::string("{\"state\":") + quote(name) + ",\"text\":" + quote(text.c_str()) + "}"); };
  Image::Unlocked u;
  u.start = static_cast<int64_t>(start);
  u.whole = u.size = std::min(static_cast<int64_t>(size), img->size - u.start);
  u.cipher = std::make_unique<Image>();
  auto cipher = u.cipher.get();
  cipher->id = img->id, cipher->size = img->size, cipher->ewf = img->ewf, cipher->page = img->page, cipher->badChunks = img->badChunks;
  if (!tsk_img_open_external(&cipher->tsk, int64_t{1} << 60, 512, tskRead, tskClose, tskStat)) return failure();
  // 이동식 드라이브(BitLocker To Go)는 식별자가 다른 자리에 있음
  constexpr uint8_t kFull[16] = {0x3b, 0xd6, 0x67, 0x49, 0x29, 0x2e, 0xd8, 0x4a, 0x83, 0x99, 0xf6, 0xa3, 0x39, 0xe3, 0xd0, 0x01};
  constexpr uint8_t kUsedOnly[16] = {0x3b, 0x4d, 0xa8, 0x92, 0x80, 0xdd, 0x0e, 0x4d, 0x9e, 0x4e, 0xb1, 0xe3, 0x28, 0x4e, 0xae, 0xd8};
  uint8_t head[512];
  if (readAt(cipher, u.start, reinterpret_cast<char *>(head), sizeof head) < 0) {
    img->fault = true;
    return refuse("image could not be read");
  }
  int at = !memcmp(head + 424, kFull, 16) || !memcmp(head + 424, kUsedOnly, 16) ? 424 : 160;
  u.usedOnly = !memcmp(head + at, kUsedOnly, 16);
  if (!u.usedOnly && memcmp(head + at, kFull, 16)) return state("unsupported");
  u.sector = tsk_getu16(TSK_LIT_ENDIAN, head + 11);
  if (u.sector < 512 || u.sector > 4096 || u.sector & (u.sector - 1)) return state("unsupported");
  u.size = u.size / u.sector * u.sector;
  bool busy = false;
  auto whole = u.size;
  for (int i = 0; i < 3; i++) {
    auto place = static_cast<int64_t>(tsk_getu64(TSK_LIT_ENDIAN, head + at + 16 + 8 * i));
    uint8_t meta[64];
    if (place <= 0 || place > u.size - static_cast<int64_t>(sizeof meta)) continue;
    u.blank.emplace_back(place, 64 << 10);
    if (readAt(cipher, u.start + place, reinterpret_cast<char *>(meta), sizeof meta) < 0 || memcmp(meta, "-FVE-FS-", 8)) continue;
    // 4: 볼륨 전체가 암호화됨. 암호화하거나 푸는 도중이면 평문과 섞여 있음
    if (tsk_getu16(TSK_LIT_ENDIAN, meta + 12) != 4 || tsk_getu16(TSK_LIT_ENDIAN, meta + 14) != 4) busy = true;
    // 볼륨의 맨 앞을 옮겨 둔 자리 (이동식 드라이브는 겉의 FAT32를 두느라 몇 MB)
    auto moved = static_cast<int64_t>(tsk_getu64(TSK_LIT_ENDIAN, meta + 56));
    auto count = static_cast<int64_t>(tsk_getu32(TSK_LIT_ENDIAN, meta + 28)) * u.sector;
    if (moved > 0 && moved < u.size && count < u.size) {
      u.blank.emplace_back(moved, count);
      u.head = count;
    }
    // 암호화한 크기 뒤에 남은 자리 (NTFS가 부트 섹터의 사본을 둠)
    if (auto size = static_cast<int64_t>(tsk_getu64(TSK_LIT_ENDIAN, meta + 16)); size > 0) whole = std::min(size, u.size);
  }
  if (whole < u.size) u.plain.emplace_back(whole, u.size - whole);
  if (busy) return state("busy");
  // 어디가 평문인지 모르면 정상 파일도 엉뚱한 값이 될 수 있으므로 열지 않음
  if (u.usedOnly && (at != 160 || !readBlockMaps(u, head, whole))) {
    if (!cipher->fault) return state("usedOnly");
    img->fault = true;
    return refuse("image could not be read");
  }
  tidy(u.blank), tidy(u.plain);
  u.key = std::make_unique<BitlockerParser>();
  tsk_error_reset();
  auto status = BITLOCKER_STATUS::GENERAL_ERROR;
  try {
    status = u.key->initialize(&cipher->tsk, static_cast<uint64_t>(u.start), secret);
  } catch (...) { // 망가진 메타데이터
  }
  tsk_error_reset();
  if (cipher->fault) {
    img->fault = true;
    return refuse("image could not be read");
  }
  if (status == BITLOCKER_STATUS::NEED_PASSWORD) return state("need", u.key->getRecoveryKeyIdStr());
  if (status == BITLOCKER_STATUS::WRONG_PASSWORD) return state("wrong", u.key->getRecoveryKeyIdStr());
  if (status == BITLOCKER_STATUS::UNSUPPORTED_KEY_PROTECTION_TYPE) return state("unsupported", u.key->getUnsupportedProtectionTypes());
  if (status != BITLOCKER_STATUS::SUCCESS) return state("unsupported");
  auto text = u.key->getDescription();
  auto mixed = u.usedOnly || hasGaps(u);
  if (cipher->fault) {
    img->fault = true;
    return refuse("image could not be read");
  }
  // 거듭 풀면 앞의 것을 바꿈
  img->unlocked.erase(std::remove_if(img->unlocked.begin(), img->unlocked.end(), [&](auto &old) { return old.start == u.start; }), img->unlocked.end());
  img->unlocked.push_back(std::move(u));
  img->pages.clear(); // 암호화된 채로 읽어 둔 것
  return answer("{\"state\":\"open\",\"text\":" + quote(text.c_str()) + ",\"mixed\":" + (mixed ? "true" : "false") + "}");
}

// 폴더 하나의 항목들
EMSCRIPTEN_KEEPALIVE const char *ice_dir(int id, double start, double inode) {
  auto img = find(id);
  auto fs = img ? volume(img, start) : nullptr;
  if (!fs) return refuse("disk image is not open");
  auto skipped = ice_skipped_dirs;
  Dir dir(tsk_fs_dir_open_meta(fs, static_cast<TSK_INUM_T>(inode)));
  if (!dir) return failure();
  if (ice_skipped_dirs != skipped) img->lossy.insert(fs);
  std::string out = "{\"entries\":[";
  size_t n = tsk_fs_dir_getsize(dir.get());
  for (size_t i = 0; i < n; i++) {
    auto name = const_cast<TSK_FS_NAME *>(tsk_fs_dir_get_name(dir.get(), i));
    File f(name ? tsk_fs_file_alloc(fs) : nullptr);
    if (!f) continue;
    // tsk_fs_dir_get은 순번이 다르면 메타데이터를 버림: 지우면 순번이 하나 늘어나므로 지워진 파일을 모두 잃음
    // (fls가 쓰는 tsk_fs_dir_walk처럼 그대로 읽고, 순번이 맞는지는 부르는 쪽에서 봄)
    f->name = name;
    if (name->meta_addr || name->flags & TSK_FS_NAME_FLAG_ALLOC) {
      if (fs->file_add_meta(fs, f.get(), name->meta_addr)) tsk_error_reset();
      else if (f->meta && f->meta->flags & TSK_FS_META_FLAG_UNALLOC) img->named[fs].insert(f->meta->addr);
    }
    addName(img, out, fs, f.get());
    f->name = nullptr; // 이름은 dir의 것
  }
  // 있으면 쓰는 속성을 찾아보고 없다고 남긴 것은 덜 읽은 것이 아님
  auto why = tsk_error_get_errno();
  bool partial = why != 0 && why != TSK_ERR_FS_ATTR_NOTFOUND || static_cast<TSK_INUM_T>(inode) == fs->last_inum && img->lossy.count(fs) || !chained(img, fs, dir->fs_file ? dir->fs_file->meta : nullptr);
  tsk_error_reset();
  return answer(out + "],\"partial\":" + (partial ? "true" : "false") + "}");
}

// 모든 폴더를 ice_dir로 읽은 뒤에: 어느 폴더에도 이름이 없는 파일(고아)을 찾을 때 엔진이 모든 폴더를 다시 훑지 않게
// (엔진도 똑같이 폴더에서 본 지워진 파일의 번호를 모아 뺌)
EMSCRIPTEN_KEEPALIVE int ice_walked(int id, double start) {
  auto img = find(id);
  auto fs = img ? volume(img, start) : nullptr;
  if (!fs || fs->list_inum_named) return 0;
  for (auto inode : img->named[fs]) // 작은 번호부터 (목록의 맨 앞에 붙어 빠름)
    if (tsk_list_add(&fs->list_inum_named, inode)) return 0;
  return 1;
}

// 번호로 찾은 파일의 메타데이터
EMSCRIPTEN_KEEPALIVE const char *ice_meta(int id, double start, double inode) {
  auto img = find(id);
  auto fs = img ? volume(img, start) : nullptr;
  if (!fs) return refuse("disk image is not open");
  File f(tsk_fs_file_open_meta(fs, nullptr, static_cast<TSK_INUM_T>(inode)));
  if (!f) return failure();
  return answer(metaJson(img, fs, f.get(), true));
}

// 메타데이터들을 from부터 to까지에서 찾음: live면 살아 있는 것, 아니면 지워진 것 (FAT은 빈 자리를 훑음)
EMSCRIPTEN_KEEPALIVE const char *ice_metas(int id, double start, double from, double to, int live) {
  auto img = find(id);
  auto fs = img ? volume(img, start) : nullptr;
  if (!fs) return refuse("disk image is not open");
  struct Found {
    Image *img;
    TSK_FS_INFO *fs;
    std::string out;
  } found{img, fs, "{\"entries\":["};
  auto each = [](TSK_FS_FILE *f, void *ptr) {
    auto to = static_cast<Found *>(ptr);
    addName(to->img, to->out, to->fs, f);
    return TSK_WALK_CONT;
  };
  if (tsk_fs_meta_walk(fs, static_cast<TSK_INUM_T>(from), static_cast<TSK_INUM_T>(to),
                       static_cast<TSK_FS_META_FLAG_ENUM>((live ? TSK_FS_META_FLAG_ALLOC : TSK_FS_META_FLAG_UNALLOC) | TSK_FS_META_FLAG_USED), each, &found))
    return failure();
  return answer(found.out + "]}");
}

// 파일 내용의 일부 (type과 attr은 속성의 종류와 번호), 읽은 크기나 -1
EMSCRIPTEN_KEEPALIVE int ice_read(int id, double start, double inode, int type, int attr, double off, uint8_t *buf, int len) {
  static File open;
  if (len < 0) { // 닫음
    open.reset();
    return 0;
  }
  auto img = find(id);
  auto fs = img ? volume(img, start) : nullptr;
  if (!fs) return -1;
  static int openId;
  static double openStart, openInode;
  if (!open || openId != id || openStart != start || openInode != inode) {
    open.reset(tsk_fs_file_open_meta(fs, nullptr, static_cast<TSK_INUM_T>(inode)));
    openId = id, openStart = start, openInode = inode;
  }
  if (!open) return -1;
  auto n = tsk_fs_file_read_type(open.get(), static_cast<TSK_FS_ATTR_TYPE_ENUM>(type), static_cast<uint16_t>(attr), static_cast<TSK_OFF_T>(off),
                                 reinterpret_cast<char *>(buf), len, TSK_FS_FILE_READ_FLAG_NONE);
  if (n < 0) tsk_error_reset();
  return static_cast<int>(n);
}

// 윈도우의 WOF 압축 조각 하나를 풂 (lzx면 LZX, 아니면 XPRESS 허프만), 성공하면 1
EMSCRIPTEN_KEEPALIVE int ice_unpack(int lzx, const uint8_t *in, int inSize, uint8_t *out, int outSize, int chunk) {
  auto &ops = lzx ? lzx_decompressor_ops : xpress_decompressor_ops;
  static void *state[2];
  static int size[2];
  if (state[lzx] && size[lzx] != chunk) {
    ops.free_decompressor(state[lzx]);
    state[lzx] = nullptr;
  }
  if (!state[lzx] && ops.create_decompressor(chunk, &state[lzx])) return 0;
  size[lzx] = chunk;
  return ops.decompress(in, inSize, out, outSize, state[lzx]) == 0;
}

// 디스크 전체에서 읽음, 읽은 크기나 -1
EMSCRIPTEN_KEEPALIVE int ice_raw(int id, double off, uint8_t *buf, int len) {
  auto img = find(id);
  if (!img) return -1;
  auto at = static_cast<int64_t>(off);
  auto size = std::clamp<int64_t>(img->size - at, 0, len);
  return size ? static_cast<int>(readAt(img, at, reinterpret_cast<char *>(buf), size)) : 0;
}

// 이미지에 적힌 그대로 읽음 (잠금을 푼 볼륨도 암호화된 채로: 취득할 때의 해시와 비교하는 데 씀)
EMSCRIPTEN_KEEPALIVE int ice_stored(int id, double off, uint8_t *buf, int len) {
  auto img = find(id);
  if (!img || img->unlocked.empty()) return ice_raw(id, off, buf, len);
  auto cipher = img->unlocked[0].cipher.get();
  auto at = static_cast<int64_t>(off);
  auto size = std::clamp<int64_t>(img->size - at, 0, len);
  cipher->fault = cipher->corrupt = false;
  auto n = size ? static_cast<int>(readAt(cipher, at, reinterpret_cast<char *>(buf), size)) : 0;
  img->fault |= cipher->fault, img->corrupt |= cipher->corrupt;
  return n;
}

// first부터 count개의 블록 가운데 쓰는 것이 있는지 (1), 모두 비었는지 (0), 알 수 없는지 (-1)
EMSCRIPTEN_KEEPALIVE int ice_used(int id, double start, double first, double count) {
  auto img = find(id);
  auto fs = img ? volume(img, start) : nullptr;
  if (!fs) return -1;
  // FAT의 사용 표시는 클러스터마다 있음 (블록은 섹터)
  auto fat = TSK_FS_TYPE_ISFAT(fs->ftype) ? reinterpret_cast<FATFS_INFO *>(fs) : nullptr;
  auto after = [&](TSK_DADDR_T b) { return fat && b >= fat->firstclustsect ? b + fat->csize - (b - fat->firstclustsect) % fat->csize : b + 1; };
  for (auto b = static_cast<TSK_DADDR_T>(first), end = b + static_cast<TSK_DADDR_T>(count); b < end; b = after(b)) {
    if (b > fs->last_block) return -1;
    // 적힌 곳이 손상됐거나 이미지 밖이면 0(빈 자리)으로 읽히므로 모르는 것으로
    if (TSK_FS_TYPE_ISNTFS(fs->ftype) || fat)
      if (auto at = allocationAt(fs, b); at < 0 || !intact(img, at)) return -1;
    // 나머지는 라이브러리가 읽어 기억하므로: 읽는 동안 문제가 있었으면 그 볼륨의 표시는 믿지 않음
    auto before = img->marks;
    TSK_FS_BLOCK_FLAG_ENUM flags;
    try {
      flags = fs->block_getflags(fs, b);
    } catch (...) { // APFS: 망가진 사용 표시
      return -1;
    }
    if (img->marks != before) img->hazy.insert(fs);
    if (img->hazy.count(fs)) return -1;
    if (flags & TSK_FS_BLOCK_FLAG_ALLOC) return 1;
    if (!(flags & TSK_FS_BLOCK_FLAG_UNALLOC)) return -1;
  }
  return 0;
}

// 마지막으로 물은 뒤 읽기에 문제가 있었는지: 1 읽지 못함, 2 이미지 끝을 넘음, 4 E01 손상
EMSCRIPTEN_KEEPALIVE int ice_faults(int id) {
  auto img = find(id);
  if (!img) return 0;
  int out = (img->fault ? 1 : 0) | (img->past ? 2 : 0) | (img->corrupt ? 4 : 0);
  img->fault = img->past = img->corrupt = false;
  return out;
}

// 손상되거나 이미지 밖인 곳을 읽은 횟수
EMSCRIPTEN_KEEPALIVE double ice_marks(int id) {
  auto img = find(id);
  return img ? img->marks : 0;
}

EMSCRIPTEN_KEEPALIVE void ice_close(int id) {
  auto it = images.find(id);
  if (it == images.end()) return;
  ice_read(id, -1, 0, 0, 0, 0, nullptr, -1);
  for (auto &v : it->second->volumes) tsk_fs_close(v.second);
  for (auto inside : it->second->pooled) inside->close(inside);
  for (auto &p : it->second->pools) tsk_pool_close(p.second);
  if (it->second->ewf) {
    libewf_handle_close(it->second->ewf, nullptr);
    libewf_handle_free(&it->second->ewf, nullptr);
  }
  images.erase(it);
}

} // extern "C"
