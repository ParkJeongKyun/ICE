#!/usr/bin/env bash
# 디스크 엔진을 다시 만듦: The Sleuth Kit, libewf, wimlib(압축 풀기만), Mbed TLS(AES, SHA-256만)를 WebAssembly로 (소스는 버전과 검사값을 고정)
#   ./build.sh <출력 이름>      예: ./build.sh ice_tsk_261228
# 준비물: curl, python3, git (emscripten은 처음 한 번 .build에 받음)
set -euo pipefail
cd "$(dirname "$0")"
here=$PWD cache=${ICE_ENGINE_BUILD:-$PWD/.build} out=$PWD/../../public
name=${1:?출력 이름이 필요함}

EMSDK=7.0.5
TSK=4.15.0 TSK_SHA=3a8c1e7d18a9b81f3e5e8aa78313974aceaafc6e051d636bc92cd7168286eca9
WIM=1.14.5 WIM_SHA=84221a3abd5b91228f15f8e6065c335a336237b5738197b75bf419eea561a194
MBED=3.6.5 MBED_SHA=4a11f1777bb95bf4ad96721cac945a26e04bf19f57d905f241fe77ebeddf46d8
EWF=20140817 EWF_SHA=6dbbefe68e913243dc000b9daaf59f293e33c2340024f7dfb144f1ad90b06544

# 버전이나 설정(이 파일, 고친 곳)이 바뀌면 새 폴더에서 처음부터 (앞의 것이 섞이지 않게)
build=$cache/$(cat build.sh tsk.patch | shasum | cut -c1-12)
export obj=$build/obj
mkdir -p "$obj"

fetch() { # 주소 검사값 폴더
  [ -d "$build/$3" ] && return
  local file=$cache/$3.tar.${1##*.}
  [ -f "$file" ] || curl -fsSL "$1" -o "$file"
  echo "$2  $file" | shasum -a 256 -c - >/dev/null
  mkdir -p "$build/unpack"
  tar xf "$file" -C "$build/unpack"
  mv "$build/unpack/$3" "$build/$3"
}
fetch "https://github.com/sleuthkit/sleuthkit/releases/download/sleuthkit-$TSK/sleuthkit-$TSK.tar.gz" $TSK_SHA sleuthkit-$TSK
# 라이브러리의 결함을 고침 (이유는 tsk.patch 안에)
if [ ! -f "$build/patched" ]; then
  patch -s -p1 -d "$build/sleuthkit-$TSK" <tsk.patch
  touch "$build/patched"
fi
fetch "https://github.com/libyal/libewf-legacy/releases/download/$EWF/libewf-$EWF.tar.gz" $EWF_SHA libewf-$EWF
fetch "https://wimlib.net/downloads/wimlib-$WIM.tar.gz" $WIM_SHA wimlib-$WIM
fetch "https://github.com/Mbed-TLS/mbedtls/releases/download/mbedtls-$MBED/mbedtls-$MBED.tar.bz2" $MBED_SHA mbedtls-$MBED
emsdk=$cache/emsdk-$EMSDK
if [ ! -f "$emsdk/ready" ]; then
  rm -rf "$emsdk"
  git clone -q --depth 1 https://github.com/emscripten-core/emsdk.git "$emsdk"
  "$emsdk/emsdk" install $EMSDK >/dev/null
  "$emsdk/emsdk" activate $EMSDK >/dev/null
  touch "$emsdk/ready"
fi
source "$emsdk/emsdk_env.sh" >/dev/null 2>&1

tsk=$build/sleuthkit-$TSK ewf=$build/libewf-$EWF wim=$build/wimlib-$WIM mbed=$build/mbedtls-$MBED jobs=${JOBS:-6}
# 스레드를 쓰지 않음: SharedArrayBuffer는 GitHub Pages에서 쓸 수 없음
common=(-O2 -DNDEBUG -DHAVE_CONFIG_H -sUSE_ZLIB=1 -fwasm-exceptions -Wno-everything)
# BitLocker에 쓰는 것만 켬
printf '#define MBEDTLS_%s\n' AES_C AES_ROM_TABLES CIPHER_MODE_CBC CIPHER_MODE_XTS SHA256_C >"$build/mbed.h"
bitlocker=(-DHAVE_LIBMBEDTLS -I"$mbed/include" "-DMBEDTLS_CONFIG_FILE=\"$build/mbed.h\"")

if [ ! -f "$ewf/libewf/.libs/libewf.a" ]; then
  (cd "$ewf" && emconfigure ./configure --disable-shared --enable-static --without-openssl --without-libuuid \
    --without-libfuse --without-bzip2 --with-zlib=no --enable-multi-threading-support=no \
    CFLAGS="-O2 -sUSE_ZLIB=1 -Wno-everything" && emmake make -j"$jobs") >"$build/libewf.log" 2>&1
fi
if [ ! -f "$tsk/tsk/tsk_config.h" ]; then
  (cd "$tsk" && emconfigure ./configure --disable-java --without-afflib --without-libewf --without-libvhdi \
    --without-libvmdk --without-libvslvm --without-libbfio --without-libqcow --disable-shared --enable-static \
    --disable-multithreading CFLAGS=-O2 CXXFLAGS=-O2) >"$build/tsk.log" 2>&1
fi

export tsk
compile() {
  local to=$obj/${1//\//_}.o
  [ -s "$to" ] && return
  cd "$tsk"
  if [[ $1 == *.cpp ]]; then em++ -std=c++17 "${@:2}" -c "$1" -o "$to.part"; else emcc "${@:2}" -c "$1" -o "$to.part"; fi
  mv "$to.part" "$to"
}
export -f compile
# img_io.c와 yaffs.cpp는 넣지 않음: engine.cpp의 tsk_img_read, yaffs2_open을 씀
(cd "$tsk" && find tsk/base tsk/img tsk/vs tsk/fs tsk/pool tsk/util tsk/auto/guid.cpp \( -name '*.c' -o -name '*.cpp' \) |
  grep -vE 'Bitlocker|_win32|img_io|yaffs') >"$build/files.txt"
tr '\n' '\0' <"$build/files.txt" |
  xargs -0 -P "$jobs" -n 1 bash -c 'compile "$1" '"${common[*]} -DHAVE_LIBZ -I. -Itsk" _

# BitLocker는 engine.cpp가 직접 부름 (볼륨을 푼 뒤에는 보통 볼륨처럼 읽히게 하므로 파일시스템 코드에서는 끔)
for f in "$tsk"/tsk/util/Bitlocker/*.cpp; do
  (cd "$tsk" && em++ -std=c++17 "${common[@]}" "${bitlocker[@]}" -I. -Itsk -c "$f" -o "$obj/bitlocker_$(basename "$f" .cpp).o") &
done
for f in aes sha256 platform_util constant_time; do
  emcc "${common[@]}" "${bitlocker[@]}" -I"$mbed/library" -c "$mbed/library/$f.c" -o "$obj/mbed_$f.o" &
done
for job in $(jobs -p); do wait "$job"; done

# wimlib은 압축을 푸는 파일만 (LGPL로 쓸 수 있는 부분)
for f in decompress_common lzx_common lzx_decompress xpress_decompress; do
  emcc -O2 -D_GNU_SOURCE -I"$wim/include" -Wno-everything -c "$wim/src/$f.c" -o "$obj/wimlib_$f.o"
done

em++ -std=c++17 "${common[@]}" "${bitlocker[@]}" -I"$tsk" -I"$tsk/tsk" -I"$ewf/include" -I"$ewf/common" -I"$wim/include" "$here/engine.cpp" "$obj"/*.o \
  "$ewf/libewf/.libs/libewf.a" -o "$build/$name.js" \
  -sMODULARIZE=1 -sEXPORT_NAME=createDiskEngine -sENVIRONMENT=worker,node -sALLOW_MEMORY_GROWTH=1 -sMAXIMUM_MEMORY=4GB \
  -sSTACK_SIZE=4MB -sFORCE_FILESYSTEM=1 -sEXPORTED_FUNCTIONS=_malloc,_free \
  -sEXPORTED_RUNTIME_METHODS=FS,UTF8ToString,stringToNewUTF8,HEAPU8
# 배포할 때 함께 내보내야 하는 라이선스
{
  echo "ICE disk engine: built from the sources below with engine/disk in https://github.com/ParkJeongKyun/ICE"
  echo "  The Sleuth Kit $TSK   https://github.com/sleuthkit/sleuthkit   (IBM Public License 1.0, Common Public License 1.0, and others listed below)"
  echo "                        with the changes in engine/disk/tsk.patch (marked ICE)"
  echo "  libewf $EWF       https://github.com/libyal/libewf-legacy  (LGPL 3.0 or later)"
  echo "  wimlib $WIM         https://wimlib.net                       (decompression code only, LGPL 2.1 or later)"
  echo "  Mbed TLS $MBED        https://github.com/Mbed-TLS/mbedtls      (AES and SHA-256 only, Apache License 2.0)"
  echo "  zlib                  https://zlib.net                         (zlib License)"
  for f in "$tsk"/licenses/{README.md,IBM-LICENSE,cpl1.0.txt,Apache-LICENSE-2.0.txt,bsd.txt,mit.txt} "$ewf"/COPYING.LESSER "$ewf"/COPYING "$wim"/COPYING.LGPL "$mbed"/LICENSE; do
    printf '\n\n==================== %s ====================\n\n' "${f#"$build"/}"
    cat "$f"
  done
} >"$out/licenses/disk-engine.txt"
cp "$build/$name.js" "$out/js/"
cp "$build/$name.wasm" "$out/wasm/"
ls -l "$out/js/$name.js" "$out/wasm/$name.wasm"
