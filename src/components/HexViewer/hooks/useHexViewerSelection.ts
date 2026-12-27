import { RefObject, useCallback, useEffect, useRef, useState } from 'react';
import {
  useTab,
  useSelection,
  SelectionState,
} from '@/contexts/TabDataContext/TabDataContext';
import eventBus from '@/types/eventBus';
import {
  MAX_COPY_SIZE,
  COPY_CHUNK_SIZE,
} from '@/components/HexViewer/hexViewerConstants';
import { copyText } from '@/utils/copyText';
import { getRadix } from '@/utils/formatters';
import type { LayoutConfig } from '@/components/HexViewer/hexViewerConstants';
import { useSelectAll } from '@/hooks/useSelectAll';

/** 아직 선택이 없는 탭의 선택 (그릴 때마다 새로 만들지 않게 하나만 둠: 콜백이 매번 다시 만들어지지 않도록) */
const EMPTY_SELECTION: SelectionState = {
  cursor: null,
  start: null,
  end: null,
  isDragging: false,
  dragStart: null,
  selectedBytes: undefined,
};

interface ContextMenuState {
  x: number;
  y: number;
}

interface UseHexViewerSelectionProps {
  firstRowRef: RefObject<number>;
  fileSize: number;
  rowCount: number;
  /** 화면에 보이는 줄 수 (PageUp, PageDown) */
  pageRows: number;
  selectionPreviewRef?: RefObject<SelectionState | null>;
  onPreviewChange?: () => void;
  layoutConfig: LayoutConfig;
}

export const useHexViewerSelection = ({
  firstRowRef,
  fileSize,
  rowCount,
  pageRows,
  selectionPreviewRef,
  onPreviewChange,
  layoutConfig,
}: UseHexViewerSelectionProps) => {
  const { activeKey, activeData } = useTab();
  const { selectionStates, setSelectionStates } = useSelection();
  const file = activeData?.file;

  const {
    bytesPerRow,
    rowHeight,
    hexByteWidth,
    asciiCharWidth,
    HEX_START_X,
    ASCII_START_X,
    numberBase,
  } = layoutConfig;

  // 바뀌면 다시 그려야 하므로 ref가 아니라 상태로
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);

  // Interaction helpers
  const previewRafRef = useRef<number | null>(null);

  // Get current state from context
  const selection = selectionStates[activeKey] || EMPTY_SELECTION;

  // --- State Updater (Optimized) ---
  const updateSelectionState = useCallback(
    (updates: Partial<SelectionState>) => {
      setSelectionStates((prev) => {
        const defaultState: SelectionState = {
          cursor: null,
          start: null,
          end: null,
          isDragging: false,
          dragStart: null,
        };
        const current = prev[activeKey] ?? defaultState;

        const hasChanged = Object.entries(updates).some(([key, value]) => {
          return current[key as keyof SelectionState] !== value;
        });

        if (!hasChanged) return prev;

        return {
          ...prev,
          [activeKey]: { ...current, ...updates },
        };
      });
    },
    [activeKey, setSelectionStates]
  );
  /** 범위를 고름 (끝이 커서, 끄는 중이 아님) */
  const pick = useCallback(
    (start: number, end = start) =>
      updateSelectionState({
        start,
        end,
        cursor: end,
        isDragging: false,
        dragStart: null,
      }),
    [updateSelectionState]
  );

  // --- Helper: Mouse to Index ---
  const getByteIndexFromMouse = useCallback(
    (x: number, y: number): number | null => {
      const row = firstRowRef.current + Math.floor(y / rowHeight);
      if (row < 0 || row >= rowCount) return null;

      if (x >= HEX_START_X && x < HEX_START_X + bytesPerRow * hexByteWidth) {
        const col = Math.floor((x - HEX_START_X) / hexByteWidth);
        if (col < 0 || col >= bytesPerRow) return null;
        const idx = row * bytesPerRow + col;
        return idx < fileSize ? idx : null;
      }

      if (
        x >= ASCII_START_X &&
        x < ASCII_START_X + bytesPerRow * asciiCharWidth
      ) {
        const col = Math.floor((x - ASCII_START_X) / asciiCharWidth);
        if (col < 0 || col >= bytesPerRow) return null;
        const idx = row * bytesPerRow + col;
        return idx < fileSize ? idx : null;
      }

      return null;
    },
    [
      fileSize,
      rowCount,
      firstRowRef,
      bytesPerRow,
      rowHeight,
      HEX_START_X,
      hexByteWidth,
      ASCII_START_X,
      asciiCharWidth,
    ]
  );

  // --- Effect: Read Selected Bytes ---
  useEffect(() => {
    // 늦게 끝난 앞 선택의 내용이 지금 선택의 값으로 보이지 않게
    let active = true;
    const clear = () =>
      active && updateSelectionState({ selectedBytes: undefined });
    const slow = setTimeout(clear, 150);
    const readBytes = async () => {
      if (selection.start === null || selection.end === null || !file) return;
      try {
        const s = Math.max(0, Math.min(selection.start, selection.end));
        const length = Math.min(16, fileSize - s);
        if (length > 0) {
          const buf = await file.slice(s, s + length).arrayBuffer();
          if (!active) return;
          clearTimeout(slow);
          updateSelectionState({ selectedBytes: new Uint8Array(buf) });
        }
      } catch (error) {
        console.error('Failed to read bytes:', error);
        clear();
      }
    };
    readBytes();
    return () => {
      active = false;
      clearTimeout(slow);
    };
  }, [selection.start, selection.end, file, fileSize, updateSelectionState]);

  // --- Event Handlers ---

  const emitSelectionPreview = useCallback(
    (preview: {
      start: number | null;
      end: number | null;
      cursor: number | null;
    }) => {
      eventBus.emit('hexSelectionPreview', preview);
    },
    []
  );

  const emitSelectionEnd = useCallback(() => {
    eventBus.emit('hexSelectionEnd');
  }, []);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      // 우클릭 시 컨텍스트 메뉴가 열려있으면 닫기
      if (contextMenu) setContextMenu(null);

      if (e.button !== 0) return; // 좌클릭만 처리
      // 맥의 Ctrl+클릭은 오른쪽 클릭 (고른 범위를 그대로 두고 메뉴만)
      if (e.ctrlKey && /Mac/.test(navigator.platform)) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const idx = getByteIndexFromMouse(
        e.clientX - rect.left,
        e.clientY - rect.top
      );

      if (idx === null) return;

      if (e.shiftKey) {
        pick(selection.start ?? idx, idx);
        if (selectionPreviewRef) selectionPreviewRef.current = null;
        emitSelectionEnd();
      } else {
        updateSelectionState({
          cursor: idx,
          start: idx,
          end: idx,
          isDragging: true,
          dragStart: idx,
        });

        if (selectionPreviewRef) {
          selectionPreviewRef.current = {
            cursor: idx,
            start: idx,
            end: idx,
            isDragging: true,
            dragStart: idx,
            selectedBytes: undefined,
          };
        }
        emitSelectionPreview({ start: idx, end: idx, cursor: idx });
        onPreviewChange?.();
      }
    },
    [
      contextMenu,
      getByteIndexFromMouse,
      pick,
      selection.start,
      updateSelectionState,
      selectionPreviewRef,
      onPreviewChange,
      emitSelectionPreview,
      emitSelectionEnd,
    ]
  );

  const handleMouseMoveAt = useCallback(
    (x: number, y: number) => {
      const idx = getByteIndexFromMouse(x, y);

      if (idx === null) return;

      const isDragActive =
        (selectionPreviewRef && selectionPreviewRef.current?.isDragging) ||
        selection.isDragging;

      if (!isDragActive) return;

      const currentPreview = selectionPreviewRef?.current;
      if (currentPreview) {
        currentPreview.cursor = idx;
        currentPreview.end = idx;
      }

      if (previewRafRef.current !== null)
        cancelAnimationFrame(previewRafRef.current);
      previewRafRef.current = requestAnimationFrame(() => {
        const start = currentPreview?.start ?? selection.start;
        emitSelectionPreview({
          start: start ?? null,
          end: idx,
          cursor: idx,
        });
        onPreviewChange?.();
        previewRafRef.current = null;
      });
    },
    [
      getByteIndexFromMouse,
      selection.isDragging,
      selection.start,
      selectionPreviewRef,
      onPreviewChange,
      emitSelectionPreview,
    ]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      handleMouseMoveAt(e.clientX - rect.left, e.clientY - rect.top);
    },
    [handleMouseMoveAt]
  );

  const handleMouseUp = useCallback(() => {
    if (selectionPreviewRef && selectionPreviewRef.current?.isDragging) {
      const { start, end } = selectionPreviewRef.current;
      if (start !== null && end !== null) {
        pick(start, end);
      } else {
        updateSelectionState({ isDragging: false, dragStart: null });
      }
      selectionPreviewRef.current = null;
      onPreviewChange?.();
      emitSelectionEnd();
      return;
    }

    if (selection.isDragging) {
      updateSelectionState({ isDragging: false, dragStart: null });
      emitSelectionEnd();
    }
  }, [
    selection.isDragging,
    updateSelectionState,
    pick,
    selectionPreviewRef,
    onPreviewChange,
    emitSelectionEnd,
  ]);

  // --- Context Menu (Fixed) ---
  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      // 고른 범위 밖을 눌렀으면 그 바이트를 고름 (메뉴는 누른 곳에 대해 동작)
      const rect = e.currentTarget.getBoundingClientRect();
      const idx = getByteIndexFromMouse(
        e.clientX - rect.left,
        e.clientY - rect.top
      );
      const { start, end } = selection;
      const inside =
        idx !== null &&
        start !== null &&
        end !== null &&
        idx >= Math.min(start, end) &&
        idx <= Math.max(start, end);
      if (idx !== null && !inside) pick(idx);
      // 고른 것도 없고 바이트가 아닌 곳이면 복사할 것이 없음
      if (idx === null && (start === null || end === null)) return;
      setContextMenu({ x: e.clientX, y: e.clientY });
    },
    [getByteIndexFromMouse, selection, pick]
  );

  /** 키보드(메뉴 키, Shift+F10)로 여는 메뉴: 고른 것이 있을 때만 */
  const openContextMenuAt = useCallback(
    (x: number, y: number) => {
      if (selection.start !== null && selection.end !== null)
        setContextMenu({ x, y });
    },
    [selection.start, selection.end]
  );
  const closeContextMenu = useCallback(() => {
    setContextMenu(null);
  }, []);
  // 다른 탭으로 바뀌면 닫음 (메뉴가 다른 파일의 선택에 동작하지 않게)
  useEffect(() => setContextMenu(null), [activeKey]);

  // --- Copy Logic ---
  const handleCopy = useCallback(
    async (format: 'hex' | 'text') => {
      if (selection.start === null || selection.end === null || !file) return;
      const start = Math.min(selection.start, selection.end);
      const end = Math.max(selection.start, selection.end) + 1;
      const actualEnd = start + Math.min(end - start, MAX_COPY_SIZE);

      try {
        const arrayBuffer = await file.slice(start, actualEnd).arrayBuffer();
        const selected = new Uint8Array(arrayBuffer);
        let result = '';

        for (let i = 0; i < selected.length; i += COPY_CHUNK_SIZE) {
          const chunk = selected.slice(
            i,
            Math.min(i + COPY_CHUNK_SIZE, selected.length)
          );
          result +=
            format === 'hex'
              ? Array.from(chunk)
                  // 화면에 보이는 것과 같은 대문자
                  .map((b) => b.toString(16).toUpperCase().padStart(2, '0'))
                  .join(' ') + ' '
              : Array.from(chunk)
                  .map((b) =>
                    b >= 0x20 && b <= 0x7e ? String.fromCharCode(b) : '.'
                  )
                  .join('');
        }
        await copyText(
          format === 'hex' ? result.trim() : result,
          actualEnd < end ? 'COPY_CUT' : 'COPY_SUCCESS'
        );
      } catch (error) {
        console.error('Copy failed:', error);
        eventBus.emit('toast', { code: 'COPY_ERROR' });
      }
      setContextMenu(null); // 메뉴 닫기
    },
    [selection.start, selection.end, file]
  );

  const handleCopyHex = useCallback(() => handleCopy('hex'), [handleCopy]);
  const handleCopyText = useCallback(() => handleCopy('text'), [handleCopy]);
  const handleCopyOffset = useCallback(async () => {
    if (selection.start === null) return;

    await copyText(
      Math.min(selection.start, selection.end ?? selection.start)
        .toString(getRadix(numberBase))
        .toUpperCase()
    );
    setContextMenu(null); // 메뉴 닫기
  }, [selection.start, selection.end, numberBase]);

  // --- Keyboard ---
  const selectAll = useSelectAll();
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const { key } = e;
      const command = e.ctrlKey || e.metaKey;
      // 전체 선택, 복사 (Hex 문자열). Shift·Alt와 함께면 브라우저의 단축키 (검사 도구 등)
      const plain = command && !e.shiftKey && !e.altKey;
      // 빈 파일에서도 브라우저가 화면의 글자를 모두 고르지 않게
      if (plain && key.toLowerCase() === 'a') e.preventDefault();
      if (!fileSize) return; // 빈 파일에는 고를 바이트가 없음
      if (plain && key.toLowerCase() === 'a') {
        selectAll(fileSize);
        return;
      }
      if (plain && key.toLowerCase() === 'c') {
        if (selection.start === null || selection.end === null) return;
        e.preventDefault();
        void handleCopy('hex');
        return;
      }
      if (
        ![
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
          'Home',
          'End',
          'PageUp',
          'PageDown',
        ].includes(key)
      )
        return;
      e.preventDefault();

      const cursor = selection.cursor ?? 0;
      const page = Math.max(1, pageRows - 1) * bytesPerRow;
      let newCursor = cursor;
      const keyActions: Record<string, () => void> = {
        ArrowUp: () => (newCursor = Math.max(0, cursor - bytesPerRow)),
        ArrowDown: () =>
          (newCursor = Math.min(fileSize - 1, cursor + bytesPerRow)),
        ArrowLeft: () => (newCursor = Math.max(0, cursor - 1)),
        ArrowRight: () => (newCursor = Math.min(fileSize - 1, cursor + 1)),
        // Ctrl·⌘와 함께면 파일의 처음과 끝
        Home: () =>
          (newCursor = command
            ? 0
            : Math.max(0, cursor - (cursor % bytesPerRow))),
        End: () =>
          (newCursor = command
            ? fileSize - 1
            : Math.min(
                fileSize - 1,
                cursor + (bytesPerRow - 1 - (cursor % bytesPerRow))
              )),
        PageUp: () => (newCursor = Math.max(0, cursor - page)),
        PageDown: () => (newCursor = Math.min(fileSize - 1, cursor + page)),
      };
      // 고른 것이 없으면 첫 바이트부터 (첫 누름이 한 칸 건너뛰지 않게), Ctrl·⌘+End만 끝으로
      if (selection.cursor === null || selection.cursor === undefined)
        newCursor = command && key === 'End' ? fileSize - 1 : 0;
      else keyActions[key]?.();

      if (e.shiftKey) {
        const start = selection.start ?? newCursor;
        updateSelectionState({ start, end: newCursor, cursor: newCursor });
      } else pick(newCursor);
    },
    // 한 줄 바이트 수는 창 폭에 따라 바뀜
    [
      fileSize,
      selection,
      updateSelectionState,
      pick,
      selectAll,
      bytesPerRow,
      pageRows,
      handleCopy,
    ]
  );

  // API Wrapper
  const setSelection = useCallback(
    (index: number, endIndex: number, isDragging = false) => {
      setSelectionStates((prev) => ({
        ...prev,
        [activeKey]: {
          ...(prev[activeKey] || {}),
          cursor: index,
          start: index,
          end: endIndex,
          isDragging,
          dragStart: null,
        },
      }));
    },
    [activeKey, setSelectionStates]
  );

  return {
    contextMenu, // State 값을 반환
    closeContextMenu,
    openContextMenuAt,
    handleMouseDown,
    handleMouseMove,
    handleMouseMoveAt,
    handleMouseUp,
    handleContextMenu,
    handleCopyHex,
    handleCopyText,
    handleCopyOffset,
    handleKeyDown,
    setSelection,
  };
};
