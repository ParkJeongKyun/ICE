'use client';

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslations } from 'next-intl';
import Select from '@/components/common/Select/Select';
import { Spacer } from '@/components/DiskSearch/DiskSearch.styles';
import {
  ScrollbarThumb,
  VirtualScrollbar,
} from '@/components/HexViewer/HexViewer.styles';
import { MAX_COPY_SIZE } from '@/components/HexViewer/hexViewerConstants';
import {
  InlineButton,
  NoDataMessage,
} from '@/components/InfoCollapse/InfoCollapse.styles';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { useRefs } from '@/contexts/RefContext/RefContext';
import { useSelection } from '@/contexts/TabDataContext/TabDataContext';
import eventBus from '@/types/eventBus';
import { copyText } from '@/utils/copyText';
import { focusSearch } from '@/utils/focusSearch';
import { getRadix, offsetDigits } from '@/utils/formatters';
import { calculateScrollbarTop } from '@/utils/hexViewer';
import {
  decodeText,
  TEXT_ENCODINGS,
  type TextEncoding,
} from '@/utils/textDecode';
import { TextRows, type TextRow } from '@/utils/textRows';
import { trackDrag } from '@/utils/trackDrag';
import {
  Bar,
  FONT,
  Frame,
  Line,
  LineText,
  Offset,
  ROW,
  Viewport,
} from './TextView.styles';

const NAMES: Record<TextEncoding, string> = {
  'utf-8': 'UTF-8',
  'utf-16le': 'UTF-16 LE',
  'utf-16be': 'UTF-16 BE',
  cp949: 'CP949 (EUC-KR)',
  'windows-1252': 'Windows-1252',
};
/** 스크롤 막대가 글을 가리지 않게 비워 두는 폭 */
const GUTTER = 20;
/** 인코딩을 고르는 줄의 높이 */
const BAR = 30;
/** 이보다 작은 파일은 내용만큼만 자리를 씀 */
const SMALL = 64 * 1024;
/** 헥스에서 고른 자리로 갈 때 위에 함께 보이는 줄 수 */
const CONTEXT = 3;

/** 보이지 않는 제어 문자는 점으로 (한 글자를 한 글자로 바꿔 자리는 그대로) */
const visible = (text: string) =>
  text.replace(
    /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202E\u2060-\u206F\uFEFF]/g,
    '·'
  );

/** 글자의 폭 (한 번 재면 기억) */
const widths = new Map<string, number>();
let pen: CanvasRenderingContext2D | null = null;
const widthOf = (char: string) => {
  let w = widths.get(char);
  if (w === undefined) {
    pen ??= document.createElement('canvas').getContext('2d');
    if (!pen) return 12;
    pen.font = FONT;
    w =
      char === '\t'
        ? pen.measureText('    ').width
        : pen.measureText(visible(char)).width;
    widths.set(char, w);
  }
  return w;
};

// 파일마다 보던 자리와 고른 인코딩 (탭을 오가거나 닫았다 열어도)
const seen = new WeakMap<File, { top: number; encoding: TextEncoding }>();

/** 줄에서 x가 가리키는 글자의 번호와, 그 글자의 오른쪽 반인지 */
function unitAt(line: Element, x: number): [index: number, after: boolean] {
  const range = document.createRange();
  let index = 0;
  const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode()); ) {
    const text = node.textContent ?? '';
    for (let i = 0; i < text.length; ) {
      const size = text.codePointAt(i)! > 0xffff ? 2 : 1;
      range.setStart(node, i);
      range.setEnd(node, i + size);
      const { left, right } = range.getBoundingClientRect();
      if (x < right) return [index, x > (left + right) / 2];
      i += size;
      index += size;
    }
  }
  return [index, false];
}

/** 파일을 글자로: 보이는 줄만 읽고, 고른 자리는 헥스 뷰어와 하나 */
const TextView: React.FC<{
  file: File;
  /** 글로 보이는 파일이면 알아본 인코딩 */
  detected?: TextEncoding;
  /** 헥스와 함께 보일 때의 가장 큰 높이 (없으면 칸을 가득) */
  limit?: number;
  /** 헥스가 가려져 있을 때 그 자리를 보이게 */
  onHex?: () => void;
}> = ({ file, detected, limit, onHex }) => {
  const t = useTranslations('textView');
  const { config } = useConfig();
  const { numberBase } = config.ui;
  const { hexViewerRef } = useRefs();
  const { activeSelectionState: selection } = useSelection();
  const [encoding, setEncoding] = useState<TextEncoding>(
    // 글이 아닌 파일은 한 바이트가 한 글자인 것으로
    () => seen.get(file)?.encoding ?? detected ?? 'windows-1252'
  );
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [view, setView] = useState<{ rows: TextRow[]; last: number }>();
  const [total, setTotal] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  /** 끌어 고르는 중인 자리 */
  const [drag, setDrag] = useState<[number, number] | null>(null);
  const [scrolling, setScrolling] = useState(false);
  const port = useRef<HTMLDivElement>(null);
  const top = useRef(seen.get(file)?.top ?? 0);

  const digits = offsetDigits(file.size, numberBase);
  const [digitWidth, setDigitWidth] = useState(0);
  useEffect(() => setDigitWidth(widthOf('0')), []);
  const gutter = Math.ceil(digits * digitWidth) + 22;

  useLayoutEffect(() => {
    const el = port.current;
    if (!el) return;
    const measure = () =>
      setSize((old) => {
        const width = el.clientWidth;
        const height = el.clientHeight;
        return old.width === width && old.height === height
          ? old
          : { width, height };
      });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [failed]);

  const room = size.width - gutter - GUTTER;
  const rows = useMemo(
    () =>
      digitWidth && size.width
        ? new TextRows(file, encoding, Math.max(room, 40), widthOf)
        : null,
    [file, encoding, room, digitWidth, size.width]
  );
  const count = Math.max(1, Math.floor(size.height / ROW));

  // 작은 파일은 줄 수를 세어 내용만큼만 자리를 씀
  const most = limit ? Math.max(1, Math.floor((limit - BAR) / ROW)) : 0;
  useEffect(() => {
    if (!rows || !most || file.size > SMALL) return setTotal(null);
    let gone = false;
    rows.from(0, most + 1).then(
      (all) => !gone && setTotal(all.length > most ? null : all.length),
      () => undefined
    );
    return () => void (gone = true);
  }, [rows, most, file]);

  // 갈 자리를 하나씩 차례로 (읽는 동안 더 굴리면 모아서 한 번에)
  const next = useRef<{ by: number; to?: () => Promise<number> }>({ by: 0 });
  const busy = useRef(false);
  const current = useRef({ rows, count });
  current.current = { rows, count };
  const ends = useRef(new WeakMap<TextRows, Map<number, Promise<number>>>());
  /** 끝까지 내렸을 때 맨 윗줄이 시작하는 자리 */
  const lastTop = useCallback(
    (of: TextRows, lines: number) => {
      const known = ends.current.get(of) ?? new Map<number, Promise<number>>();
      ends.current.set(of, known);
      let found = known.get(lines);
      if (!found) {
        found = of
          .before(file.size, lines)
          .then((all) => (all.length < lines ? 0 : all[0].start));
        known.set(lines, found);
      }
      return found;
    },
    [file]
  );
  const pump = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      for (;;) {
        const { rows: of, count: lines } = current.current;
        const { by, to } = next.current;
        if (!of || (!by && !to)) break;
        next.current = { by: 0 };
        let at = to ? await to() : top.current;
        if (by > 0) {
          const down = await of.from(at, by + 1);
          at = down[by]?.start ?? down[down.length - 1]?.start ?? at;
        } else if (by < 0) at = (await of.before(at, -by))[0]?.start ?? 0;
        const last = await lastTop(of, lines);
        at = Math.min(at, last);
        const shown = await of.from(at, lines + 1);
        // 그 사이 폭이나 인코딩이 바뀌었으면 새 줄로 다시
        if (current.current.rows !== of) continue;
        top.current = at;
        const old = seen.get(file);
        seen.set(file, { encoding: old?.encoding ?? encoding, top: at });
        setView({ rows: shown, last });
        setFailed(false);
      }
    } catch {
      next.current = { by: 0 };
      setFailed(true);
    } finally {
      busy.current = false;
    }
  }, [encoding, file, lastTop]);
  const scroll = useCallback(
    (by: number) => {
      next.current.by += by;
      void pump();
    },
    [pump]
  );
  const goTo = useCallback(
    (to: () => Promise<number>) => {
      next.current = { by: 0, to };
      void pump();
    },
    [pump]
  );

  // 고른 자리: 헥스 뷰어와 같은 것 (끝은 포함하지 않는 자리로)
  const picked: [number, number] | null =
    drag ??
    (selection.start === null || selection.end === null
      ? null
      : [
          Math.min(selection.start, selection.end),
          Math.max(selection.start, selection.end) + 1,
        ]);
  const target =
    selection.start === null || selection.end === null
      ? null
      : Math.min(selection.start, selection.end);

  // 처음, 폭·높이·인코딩이 바뀌었을 때: 보던 자리 그대로
  // 헥스나 검색에서 다른 자리를 고르면 그리로 (이미 보이면 그대로)
  const followed = useRef<number | null | undefined>(undefined);
  const shown = useRef(view);
  shown.current = view;
  useEffect(() => {
    if (!rows) return;
    const moved = followed.current !== target;
    followed.current = target;
    const list = shown.current?.rows.slice(0, count);
    const inView =
      !!list?.length &&
      target !== null &&
      target >= list[0].start &&
      target < list[list.length - 1].end;
    if (moved && target !== null && !inView)
      goTo(async () => {
        const at = await rows.rowAt(target);
        return (await rows.before(at, CONTEXT))[0]?.start ?? at;
      });
    else goTo(() => rows.rowAt(top.current));
  }, [rows, count, target, goTo]);

  /** 바이트 from부터 to 앞까지 고름 */
  const pick = useCallback(
    (from: number, to: number) => {
      // 여기서 고른 것은 따라가지 않음 (끌어서 굴러 내려온 뒤 놓아도 보던 자리 그대로)
      followed.current = from;
      hexViewerRef.current?.scrollToIndex(from, Math.max(1, to - from));
    },
    [hexViewerRef]
  );

  /** 화면의 자리 → 줄과 글자 */
  const place = (x: number, y: number) => {
    const el = port.current;
    const list = view?.rows;
    if (!el || !list?.length) return null;
    const i = Math.floor((y - el.getBoundingClientRect().top) / ROW);
    const n = Math.max(0, Math.min(i, list.length - 1));
    const line = el.querySelectorAll('[data-line]')[n];
    if (!line) return null;
    const [unit, after] = unitAt(line, x);
    const row = list[n];
    const step =
      unit < row.text.length && row.text.codePointAt(unit)! > 0xffff ? 2 : 1;
    const start = row.at[unit];
    const end = row.at[Math.min(unit + step, row.text.length)] ?? start;
    return {
      row,
      unit,
      start,
      end: end > start ? end : row.end,
      edge: after ? end : start,
    };
  };

  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  const onMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    port.current?.focus({ preventScroll: true });
    const at = place(e.clientX, e.clientY);
    if (!at) return;
    // 위치를 누르면 그 줄 전체
    if ((e.target as Element).closest('[data-offset]'))
      return pick(at.row.start, at.row.at[at.row.text.length]);
    // 세 번 누르면 줄
    if (e.detail > 2) return pick(at.row.start, at.row.at[at.row.text.length]);
    if (e.detail === 2) {
      // 두 번 누르면 낱말
      const word = /[\p{L}\p{N}_]/u;
      let [a, b] = [at.unit, at.unit];
      while (a > 0 && word.test(at.row.text[a - 1])) a--;
      while (b < at.row.text.length && word.test(at.row.text[b])) b++;
      return b > a ? pick(at.row.at[a], at.row.at[b]) : undefined;
    }
    const from = e.shiftKey && picked ? picked[0] : at.edge;
    if (e.shiftKey && picked)
      return pick(Math.min(from, at.edge), Math.max(from, at.edge, from + 1));
    let range: [number, number] | null = null;
    // 밖으로 끌고 나가면 굴러감
    let mouse = { x: e.clientX, y: e.clientY };
    const update = () => {
      const now = latestPlace.current(mouse.x, mouse.y);
      if (!now) return;
      range = [Math.min(from, now.edge), Math.max(from, now.edge)];
      setDrag(range);
    };
    const roll = window.setInterval(() => {
      const box = port.current?.getBoundingClientRect();
      if (!box || (mouse.y >= box.top && mouse.y <= box.bottom)) return;
      scroll(mouse.y < box.top ? -1 : 1);
      update();
    }, 50);
    const finish = () => {
      window.clearInterval(roll);
      setDrag(null);
    };
    const cancel = trackDrag(
      (ev) => {
        mouse = { x: ev.clientX, y: ev.clientY };
        update();
      },
      () => {
        if (range && range[1] > range[0]) pick(range[0], range[1]);
      }
    );
    // 끌지 않고 놓으면 그 글자 하나
    const up = () => {
      finish();
      if (!range || range[1] === range[0]) pick(at.start, at.end);
    };
    window.addEventListener('pointerup', up, { once: true });
    window.addEventListener('pointercancel', finish, { once: true });
    stop.current = () => {
      cancel();
      finish();
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', finish);
    };
  };
  const latestPlace = useRef(place);
  latestPlace.current = place;

  // 휠: 조금씩 굴린 것도 모아 줄 단위로
  const rolled = useRef(0);
  const roll = (pixels: number) => {
    rolled.current += pixels;
    const lines = Math.trunc(rolled.current / ROW);
    if (!lines) return;
    rolled.current -= lines * ROW;
    scroll(lines);
  };
  const touch = useRef<number | null>(null);

  const copy = async () => {
    if (!picked) return;
    const end = Math.min(picked[1], picked[0] + MAX_COPY_SIZE);
    try {
      const bytes = await file.slice(picked[0], end).arrayBuffer();
      await copyText(
        decodeText(new Uint8Array(bytes), encoding).text,
        end < picked[1] ? 'COPY_CUT' : undefined
      );
    } catch {
      eventBus.emit('toast', { code: 'COPY_ERROR' });
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const command = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    if (command && key === 'c') void copy();
    else if (command && key === 'f') focusSearch();
    else if (command || e.altKey) return;
    else if (e.key === 'ArrowDown') scroll(1);
    else if (e.key === 'ArrowUp') scroll(-1);
    else if (e.key === 'PageDown' || e.key === ' ') scroll(count - 1 || 1);
    else if (e.key === 'PageUp') scroll(1 - count || -1);
    else if (e.key === 'Home') goTo(async () => 0);
    else if (e.key === 'End') goTo(async () => file.size);
    else return;
    e.preventDefault();
  };

  if (failed) return <NoDataMessage>{t('failed')}</NoDataMessage>;

  const list = view?.rows ?? [];
  const last = view?.last ?? 0;
  const bytesShown = list.length
    ? list[list.length - 1].end - list[0].start
    : 0;
  const thumb = Math.max(30, (bytesShown / (file.size || 1)) * size.height);
  const thumbTop = calculateScrollbarTop(
    list[0]?.start ?? 0,
    last,
    size.height,
    thumb
  );
  const dragThumb = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!rows || size.height <= thumb) return;
    const startY = e.clientY;
    const from = thumbTop;
    setScrolling(true);
    const end = () => setScrolling(false);
    window.addEventListener('pointerup', end, { once: true });
    window.addEventListener('pointercancel', end, { once: true });
    stop.current = trackDrag(
      (ev) => {
        const ratio = (from + ev.clientY - startY) / (size.height - thumb);
        const byte = Math.round(Math.max(0, Math.min(1, ratio)) * last);
        goTo(() => (byte >= last ? Promise.resolve(last) : rows.rowAt(byte)));
      },
      () => undefined
    );
  };

  const label = (offset: number) =>
    offset.toString(getRadix(numberBase)).toUpperCase().padStart(digits, '0');

  /** 고른 글자를 표시 (글자의 바이트가 고른 자리에 들면) */
  const marked = ({ text, at }: TextRow) => {
    const shownText = visible(text);
    if (!picked || picked[1] <= at[0] || picked[0] >= at[text.length])
      return shownText;
    let a = 0;
    while (a < text.length && at[a + 1] <= picked[0]) a++;
    // 네 바이트 글자는 두 자리가 같은 바이트에서 시작함
    while (a > 0 && at[a - 1] === at[a]) a--;
    let b = a;
    while (b < text.length && at[b] < picked[1]) b++;
    return (
      <>
        {shownText.slice(0, a)}
        <mark>{shownText.slice(a, b)}</mark>
        {shownText.slice(b)}
      </>
    );
  };

  return (
    <Frame
      style={
        limit
          ? {
              flex: '0 1 auto',
              height: total === null ? limit : BAR + total * ROW + 6,
            }
          : { flex: '1 1 0' }
      }
    >
      <Bar>
        <Select
          label={t('encoding')}
          value={encoding}
          options={TEXT_ENCODINGS.map((id) => ({
            value: id,
            label: NAMES[id] + (id === detected ? ` · ${t('detected')}` : ''),
          }))}
          onChange={(to) => {
            seen.set(file, { top: top.current, encoding: to });
            setEncoding(to);
          }}
        />
        <Spacer />
        <InlineButton disabled={!picked} onClick={() => void copy()}>
          {t('copy')}
        </InlineButton>
        {onHex && (
          <InlineButton disabled={!picked} onClick={onHex}>
            {t('toHex')}
          </InlineButton>
        )}
      </Bar>
      <Viewport
        ref={port}
        data-testid="text-view"
        role="group"
        aria-label={t('label')}
        tabIndex={0}
        onMouseDown={onMouseDown}
        onKeyDown={onKeyDown}
        onWheel={(e) =>
          roll(
            e.deltaMode === 1
              ? e.deltaY * ROW
              : e.deltaMode === 2
                ? e.deltaY * size.height
                : e.deltaY
          )
        }
        onTouchStart={(e) => (touch.current = e.touches[0].clientY)}
        onTouchMove={(e) => {
          if (touch.current === null || scrolling) return;
          roll(touch.current - e.touches[0].clientY);
          touch.current = e.touches[0].clientY;
        }}
        onTouchEnd={() => (touch.current = null)}
      >
        {list.map((row) => (
          <Line key={row.start} data-start={row.start}>
            <Offset $width={gutter} data-offset title={t('line')}>
              {label(row.start)}
            </Offset>
            <LineText data-line>{marked(row)}</LineText>
          </Line>
        ))}
        {last > 0 && (
          <VirtualScrollbar data-testid="text-scrollbar">
            <ScrollbarThumb
              data-testid="text-scrollbar-thumb"
              $dragging={String(scrolling)}
              $height={thumb}
              $translateY={thumbTop}
              onMouseDown={(e) => e.stopPropagation()}
              onPointerDown={dragThumb}
            />
          </VirtualScrollbar>
        )}
      </Viewport>
    </Frame>
  );
};

export default TextView;
