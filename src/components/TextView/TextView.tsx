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
import { useSelectAll } from '@/hooks/useSelectAll';
import { HIDDEN_CHARS } from '@/utils/shownName';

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
// (이모지를 잇는 U+200C·U+200D도: 글자마다 폭을 재므로 하나로 합쳐지면 고른 자리가 어긋남)
const HIDDEN = new RegExp(`[${HIDDEN_CHARS}\\u200c\\u200d\\u2028\\u2029]`, 'g');
const visible = (text: string) => text.replace(HIDDEN, '·');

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

interface Seen {
  top: number;
  encoding: TextEncoding;
  /** 그때 고른 자리: 그대로면 보던 자리로, 바뀌었으면 그 자리로 */
  target: number | null;
}
// 파일마다 보던 자리와 고른 인코딩 (탭을 오가거나 닫았다 열어도)
// 이미지 안의 파일은 열 때마다 새로 꺼내므로 이미지 안의 자리로 기억 (열어 본 수만큼 늘지 않게 200개까지)
const files = new WeakMap<File, Seen>();
const inside = new Map<string, Seen>();
const MAX_SEEN = 200;
const recall = (file: File, id?: string) =>
  id ? inside.get(id) : files.get(file);
const remember = (file: File, id: string | undefined, now: Seen) => {
  if (!id) return void files.set(file, now);
  inside.delete(id);
  inside.set(id, now);
  if (inside.size > MAX_SEEN) inside.delete(inside.keys().next().value!);
};

/** 오른쪽에서 왼쪽으로 쓰는 글자 (히브리·아랍) */
const RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/;

/** 줄에서 x가 가리키는 글자의 번호와, 그 글자의 뒤쪽 반인지 (줄 끝을 지났으면 글자 수) */
function unitAt(line: Element, x: number): [index: number, after: boolean] {
  const range = document.createRange();
  let index = 0;
  let end = -Infinity;
  const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode()); ) {
    const text = node.textContent ?? '';
    for (let i = 0; i < text.length; ) {
      const size = text.codePointAt(i)! > 0xffff ? 2 : 1;
      range.setStart(node, i);
      range.setEnd(node, i + size);
      const { left, right } = range.getBoundingClientRect();
      if (x >= left && x < right)
        return [index, x > (left + right) / 2 !== RTL.test(text[i])];
      end = Math.max(end, right);
      i += size;
      index += size;
    }
  }
  // 앞의 여백이면 처음, 뒤의 여백이면 끝
  return [x >= end ? index : 0, false];
}

/** 파일을 글자로: 보이는 줄만 읽고, 고른 자리는 헥스 뷰어와 하나 */
const TextView: React.FC<{
  file: File;
  /** 이미지 안의 파일이면 그 자리 */
  id?: string;
  /** 글로 보이는 파일이면 알아본 인코딩 */
  detected?: TextEncoding;
  /** 헥스와 함께 보일 때의 가장 큰 높이 (없으면 칸을 가득) */
  limit?: number;
  /** 헥스가 가려져 있을 때 그 자리를 보이게 */
  onHex?: () => void;
}> = ({ file, id, detected, limit, onHex }) => {
  const t = useTranslations('textView');
  const { config } = useConfig();
  const { numberBase } = config.ui;
  const { hexViewerRef } = useRefs();
  const { activeSelectionState: selection } = useSelection();
  const [encoding, setEncoding] = useState<TextEncoding>(
    // 글이 아닌 파일은 한 바이트가 한 글자인 것으로
    () => recall(file, id)?.encoding ?? detected ?? 'windows-1252'
  );
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [view, setView] = useState<{ rows: TextRow[]; last: number }>();
  const [total, setTotal] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  /** 끌어 고르는 중인 자리 */
  const [drag, setDrag] = useState<[number, number] | null>(null);
  const [scrolling, setScrolling] = useState(false);
  const port = useRef<HTMLDivElement>(null);
  const chosen = useRef(encoding);
  chosen.current = encoding;
  // 따라간 자리 (처음에는 지난번에 보던 때의 것)
  const followed = useRef<number | null | undefined>(recall(file, id)?.target);
  const top = useRef(recall(file, id)?.top ?? 0);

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
  // keep: 보던 자리를 지키는 것 (사용자가 가려던 자리가 아님)
  type Move = { by: number; to?: () => Promise<number>; keep?: boolean };
  const next = useRef<Move>({ by: 0 });
  const busy = useRef(false);
  /** 읽지 못해 가지 못한 자리 (다시 시도하면 거기로) */
  const missed = useRef<Move>({ by: 0 });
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
        // 읽지 못한 것은 기억하지 않음 (다시 시도할 수 있게)
        found.catch(() => known.delete(lines));
      }
      return found;
    },
    [file]
  );
  /** 가려던 자리를 새로 나눈 줄의 처음에 맞춤 */
  const onNewRows = useCallback(
    (to: () => Promise<number>) => async () => {
      const at = await to();
      return (await current.current.rows?.rowAt(at)) ?? at;
    },
    []
  );
  const pump = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      for (;;) {
        const { rows: of, count: lines } = current.current;
        const { by, to, keep } = next.current;
        if (!of || (!by && !to)) break;
        next.current = { by: 0 };
        missed.current = { by, to };
        let at = to ? await to() : top.current;
        if (by > 0) {
          const down = await of.from(at, by + 1);
          at = down[by]?.start ?? down[down.length - 1]?.start ?? at;
        } else if (by < 0) at = (await of.before(at, -by))[0]?.start ?? 0;
        const last = await lastTop(of, lines);
        at = Math.min(at, last);
        const shown = await of.from(at, lines + 1);
        // 그 사이 폭이나 인코딩이 바뀌었으면 새 줄로 다시
        if (current.current.rows !== of) {
          // 가려던 자리는 잃지 않게 (그 뒤에 따로 간 곳이 없으면)
          if (to && !keep && (!next.current.to || next.current.keep))
            next.current = { by: 0, to: onNewRows(to) };
          continue;
        }
        top.current = at;
        remember(file, id, {
          top: at,
          encoding: chosen.current,
          target: followed.current ?? null,
        });
        setView({ rows: shown, last });
        setFailed(false);
      }
    } catch {
      next.current = { by: 0 };
      setFailed(true);
    } finally {
      busy.current = false;
    }
  }, [file, id, lastTop, onNewRows]);
  const scroll = useCallback(
    (by: number) => {
      next.current.by += by;
      void pump();
    },
    [pump]
  );
  const goTo = useCallback(
    (to: () => Promise<number>, keep = false) => {
      const queued = next.current;
      // 자리 지키기는 가려고 기다리는 곳을 덮어쓰지 않음 (그곳을 새 줄에 맞추기만)
      if (keep && queued.to && !queued.keep)
        next.current = { by: queued.by, to: onNewRows(queued.to) };
      else next.current = { by: 0, to, keep };
      void pump();
    },
    [pump, onNewRows]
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
  const laid = useRef<TextRows | null>(null);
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
    // 폭이나 인코딩이 바뀌었으면 줄을 새로 나눔, 아니면 그 자리 그대로
    else if (laid.current !== rows) goTo(() => rows.rowAt(top.current), true);
    else goTo(async () => top.current, true);
    laid.current = rows;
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
    const { text, at } = row;
    const size = text.length;
    // 줄 끝을 지났으면: 줄 바꿈, 없으면(접힌 줄, 파일의 끝) 마지막 글자
    if (unit >= size) {
      const breaks = row.end > at[size];
      let back = size - 1;
      while (back > 0 && at[back - 1] === at[back]) back--;
      return {
        row,
        unit: size,
        start: breaks ? at[size] : at[Math.max(0, back)],
        end: row.end,
        edge: at[size],
      };
    }
    const step = text.codePointAt(unit)! > 0xffff ? 2 : 1;
    const [start, end] = [at[unit], at[unit + step]];
    return { row, unit, start, end, edge: after ? end : start };
  };

  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  // 손가락과 펜은 누르고 뗀 뒤에야 마우스 이벤트가 오므로, 눌렀을 때(click) 고르고 끌기는 스크롤로
  const finger = useRef(false);
  /** 누른 것을 이미 뗐는지 */
  const lifted = useRef(false);
  /** 줄 전체 (줄 바꿈은 빼고, 빈 줄이면 줄 바꿈) */
  const pickRow = ({ start, end, text, at }: TextRow) =>
    pick(start, text ? at[text.length] : end);
  const onMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    // 스크롤 막대는 고르는 자리가 아님
    if ((e.target as Element).closest('[data-bar]')) return;
    port.current?.focus({ preventScroll: true });
    if (e.type === 'mousedown' && lifted.current) {
      finger.current = true;
      return;
    }
    const at = place(e.clientX, e.clientY);
    if (!at) return;
    // 위치를 누르면 그 줄 전체
    if ((e.target as Element).closest('[data-offset]')) return pickRow(at.row);
    // 세 번 누르면 줄
    if (e.detail > 2) return pickRow(at.row);
    if (e.detail === 2) {
      // 두 번 누르면 낱말
      const word = /[\p{L}\p{N}_]/u;
      let [a, b] = [at.unit, at.unit];
      while (a > 0 && word.test(at.row.text[a - 1])) a--;
      while (b < at.row.text.length && word.test(at.row.text[b])) b++;
      return b > a ? pick(at.row.at[a], at.row.at[b]) : undefined;
    }
    if (finger.current) return pick(at.start, at.end);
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
      end();
      if (!range || range[1] === range[0]) pick(at.start, at.end);
    };
    const end = () => {
      finish();
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', end);
    };
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', end);
    stop.current = () => {
      cancel();
      end();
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
    try {
      // 화면에 표시된 글자 그대로 (글자 가운데 바이트부터 골랐어도)
      const [from, to] = rows ? await rows.whole(...picked) : picked;
      const end = Math.min(to, from + MAX_COPY_SIZE);
      const bytes = await file.slice(from, end).arrayBuffer();
      await copyText(
        decodeText(new Uint8Array(bytes), encoding).text,
        end < to ? 'COPY_CUT' : undefined
      );
    } catch {
      eventBus.emit('toast', { code: 'COPY_ERROR' });
    }
  };

  /** 파일 전체를 고름 (보던 자리 그대로, 브라우저가 화면의 글자를 모두 고르지 않게) */
  const selectFile = useSelectAll();
  const selectAll = () => {
    followed.current = 0;
    selectFile(file.size);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const command = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    if (command && key === 'c') void copy();
    else if (command && key === 'f') focusSearch();
    else if (command && key === 'a' && !e.shiftKey && !e.altKey) selectAll();
    // 헥스 뷰어와 같게 Ctrl·⌘와 함께여도 파일의 처음과 끝
    else if ((command && !['Home', 'End'].includes(e.key)) || e.altKey) return;
    else if (e.key === 'ArrowDown') scroll(1);
    else if (e.key === 'ArrowUp') scroll(-1);
    else if (e.key === 'PageDown' || e.key === ' ') scroll(count - 1 || 1);
    else if (e.key === 'PageUp') scroll(1 - count || -1);
    else if (e.key === 'Home') goTo(async () => 0);
    else if (e.key === 'End') goTo(async () => file.size);
    else return;
    e.preventDefault();
  };

  if (!file.size)
    return <NoDataMessage style={{ padding: 10 }}>{t('empty')}</NoDataMessage>;
  if (failed)
    return (
      <NoDataMessage style={{ padding: 10 }}>
        {t('failed')}{' '}
        <InlineButton
          onClick={() => {
            next.current = missed.current;
            void pump();
          }}
        >
          {t('retry')}
        </InlineButton>
      </NoDataMessage>
    );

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
    const end = () => {
      setScrolling(false);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    const cancel = trackDrag(
      (ev) => {
        const ratio = (from + ev.clientY - startY) / (size.height - thumb);
        const byte = Math.round(Math.max(0, Math.min(1, ratio)) * last);
        goTo(() => (byte >= last ? Promise.resolve(last) : rows.rowAt(byte)));
      },
      () => undefined
    );
    stop.current = () => {
      cancel();
      end();
    };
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
        onPointerDown={() => {
          finger.current = false;
          lifted.current = false;
        }}
        onPointerUp={() => (lifted.current = true)}
        onPointerCancel={() => (lifted.current = true)}
        onMouseDown={onMouseDown}
        onClick={(e) => finger.current && onMouseDown(e)}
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
          <VirtualScrollbar data-bar data-testid="text-scrollbar">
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
