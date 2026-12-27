import React, {
  useRef,
  useEffect,
  useState,
  useMemo,
  useImperativeHandle,
  forwardRef,
  useCallback,
  useReducer,
} from 'react';

// Contexts
import {
  useTab,
  useScroll,
  useSelection,
} from '@/contexts/TabDataContext/TabDataContext';
import { useWorker } from '@/contexts/WorkerContext/WorkerContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { focusSearch } from '@/utils/focusSearch';
import eventBus from '@/types/eventBus';
import { useHexViewerCacheContext } from '@/contexts/HexViewerCacheContext/HexViewerCacheContext';

// Components & Styles
import {
  HexViewerContainer,
  CanvasContainer,
  CanvasArea,
  StyledCanvas,
  HeaderCanvas,
  VirtualScrollbar,
  ScrollbarThumb,
  HorizontalScrollbar,
  HorizontalScrollbarThumb,
} from './HexViewer.styles';

// Constants & Utils
import {
  CHUNK_REQUEST_DEBOUNCE,
  COLOR_KEYS,
  getLayoutConfig,
  DEFAULT_LAYOUT,
} from '@/components/HexViewer/hexViewerConstants';
import { getDevicePixelRatio } from '@/utils/hexViewer';

// Hooks
import { useHexViewerSelection } from './hooks/useHexViewerSelection';
import { useHexViewerRender } from './hooks/useHexViewerRender';
import { useHexViewerWorker } from './hooks/useHexViewerWorker';
import { useHexViewerXScroll } from './hooks/useHexViewerXScroll';
import { useHexViewerYScroll } from './hooks/useHexViewerYScroll';
import { useTranslations } from 'next-intl';
import ContextMenu from '@/components/common/ContextMenu/ContextMenu';

export interface HexViewerRef {
  scrollToIndex: (index: number, offset: number) => void;
}

const HexViewer: React.ForwardRefRenderFunction<HexViewerRef> = (
  props,
  ref
) => {
  const t = useTranslations();
  // ==================================================================================
  // 1. Contexts & Hooks
  // ==================================================================================
  const { activeData, activeKey } = useTab();
  const { config } = useConfig();
  const { scrollPositions, setScrollPositions, rowBytes } = useScroll();
  const { activeSelectionState } = useSelection();
  const { chunkWorker } = useWorker();
  const { chunkCacheRef, requestedChunksRef, getByte, checkCacheSize } =
    useHexViewerCacheContext();

  const encoding = config.ui.encoding;

  // ==================================================================================
  // 2. Layout Config (Dynamic based on viewport width and user config)
  // ==================================================================================
  const [isMeasured, setIsMeasured] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 }); // logical CSS pixels
  const [windowWidth, setWindowWidth] = useState(0);

  useEffect(() => {
    const update = () => setWindowWidth(window.innerWidth);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const layoutConfig = useMemo(
    () =>
      windowWidth > 0
        ? getLayoutConfig(
            windowWidth,
            config.ui.bytesPerLine,
            config.ui.numberBase,
            activeData?.file?.size || 0
          )
        : DEFAULT_LAYOUT,
    [
      windowWidth,
      config.ui.bytesPerLine,
      config.ui.numberBase,
      activeData?.file?.size,
    ]
  );
  const {
    bytesPerRow,
    rowHeight,
    headerHeight,
    rowCount,
    MIN_HEX_WIDTH,
    HEX_START_X,
    hexByteWidth,
    ASCII_START_X,
    asciiCharWidth,
  } = layoutConfig;

  // Derived States
  const file = activeData?.file;
  const fileSize = file?.size || 0;

  // ==================================================================================
  // 3. Refs & Local States
  // ==================================================================================

  // DOM Refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headerCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Logic Control Refs
  const firstRowRef = useRef(0);
  const isInitialLoadingRef = useRef(false);
  const isDraggingRef = useRef(false);
  const hasValidDataRef = useRef(false);
  const initializedTabKeyRef = useRef<string | null>(null);

  // Animation & Rendering Refs
  const rafRef = useRef<number | null>(null);
  const renderRequestRef = useRef<number | null>(null);
  const canvasSizeRef = useRef(canvasSize);
  const directRenderRef = useRef<() => void>(() => {});

  // Guard Refs (Infinite Loop Prevention)
  const isManualScrollRef = useRef(false);
  // 방금 커서를 옮긴 것이 키보드인지 (마우스면 가로로 따라가지 않음)
  const movedByKeyRef = useRef(false);
  // 마지막에 누른 쪽 (헥스, 글자)
  const areaRef = useRef<'hex' | 'text'>('hex');
  // 가려져 있어 가로로 맞추지 못한 자리
  const pendingColumnRef = useRef<{
    index: number;
    jump: boolean;
    length: number;
  } | null>(null);
  const manualScrollTimeoutRef = useRef<number | null>(null);
  const lastAutoScrollCursorRef = useRef<number | null>(null);
  const lastAutoScrollTabKeyRef = useRef<string | null>(null);
  const prevFileMetaRef = useRef<{
    name: string;
    size: number;
    lastModified: number;
  } | null>(null);
  const prevVisibleRowsRef = useRef<number>(0);

  // Stable References for Effect Dependencies
  const fileRef = useRef(file);
  const chunkWorkerRef = useRef(chunkWorker);
  const colorsRef = useRef<any>(null);

  // Preview Selection (High-Performance Dragging)
  const selectionPreviewRef = useRef<
    import('@/contexts/TabDataContext/TabDataContext').SelectionState | null
  >(null);

  // Calculated Values
  const visibleRows = Math.max(
    0,
    Math.floor((canvasSize.height - headerHeight) / rowHeight)
  );
  const maxFirstRow = Math.max(0, rowCount - visibleRows);

  // ==================================================================================
  // 4. Helper Functions (Defined early for use in effects/hooks)
  // ==================================================================================

  // A. React Render Trigger (Throttled)
  const [, forceUpdate] = useReducer((x) => x + 1, 0);
  const throttledRender = useCallback(() => {
    if (renderRequestRef.current === null) {
      renderRequestRef.current = requestAnimationFrame(() => {
        forceUpdate();
        renderRequestRef.current = null;
      });
    }
  }, []);

  // B. Direct Canvas Repaint (Immediate)
  const handleDragRepaint = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      directRenderRef.current?.();
      rafRef.current = null;
    });
  }, []);

  // C. Combined Handler for Chunk Loading
  const handleChunkLoaded = useCallback(() => {
    handleDragRepaint();
    throttledRender();
  }, [handleDragRepaint, throttledRender]);

  // ==================================================================================
  // 5. Custom Hooks & Logic Initialization
  // ==================================================================================

  // Rendering
  const { directRender, renderHeader } = useHexViewerRender({
    canvasRef,
    headerCanvasRef,
    firstRowRef,
    colorsRef,
    getByte,
    canvasSizeRef,
    hasValidDataRef,
    selectionPreviewRef,
    layoutConfig,
  });

  useEffect(() => {
    directRenderRef.current = directRender;
  }, [directRender]);

  // 설정 변경(layoutConfig 변경) 시 즉시 다시 렌더링
  useEffect(() => {
    if (isMeasured) {
      renderHeader();
      directRender();
    }
  }, [layoutConfig, isMeasured, renderHeader, directRender]);

  // Worker Data Fetching
  const { requestChunks, cancelAllRequests, initializeWorker } =
    useHexViewerWorker({
      chunkCacheRef,
      requestedChunksRef,
      onChunkLoaded: handleChunkLoaded,
      isInitialLoadingRef,
      visibleRows,
      checkCacheSize,
      bytesPerRow,
    });

  const requestChunksRef = useRef(requestChunks);
  useEffect(() => {
    requestChunksRef.current = requestChunks;
  }, [requestChunks]);

  // ✅ bytesPerRow 변경 시 스크롤 위치 보정 (동일한 바이트 오프셋 유지)
  useEffect(() => {
    // 폭을 재기 전의 임시 모양이면 아직 바뀐 것이 아님
    if (windowWidth === 0) return;
    if (rowBytes.current !== bytesPerRow) {
      const oldFirstRow = firstRowRef.current;
      const oldBytesPerRow = rowBytes.current;
      const byteOffset = oldFirstRow * oldBytesPerRow;
      const newFirstRow = Math.floor(byteOffset / bytesPerRow);

      const clampedRow = Math.max(0, Math.min(newFirstRow, maxFirstRow));
      firstRowRef.current = clampedRow;
      // 줄 번호로 기억하므로 다른 탭의 것도 같은 바이트로
      setScrollPositions((prev) => ({
        ...Object.fromEntries(
          Object.entries(prev).map(([key, row]) => [
            key,
            Math.floor((row * oldBytesPerRow) / bytesPerRow),
          ])
        ),
        [activeKey]: clampedRow,
      }));

      rowBytes.current = bytesPerRow;
      handleDragRepaint();

      if (file && chunkWorker) {
        requestChunks(clampedRow, file, fileSize, visibleRows + 20);
      }
    }
  }, [
    windowWidth,
    rowBytes,
    bytesPerRow,
    activeKey,
    maxFirstRow,
    setScrollPositions,
    file,
    fileSize,
    visibleRows,
    chunkWorker,
    handleDragRepaint,
    requestChunks,
  ]);

  // Selection Handling
  const {
    contextMenu,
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
  } = useHexViewerSelection({
    firstRowRef,
    fileSize,
    rowCount,
    pageRows: visibleRows,
    selectionPreviewRef,
    onPreviewChange: handleDragRepaint,
    layoutConfig,
  });

  // Vertical Scroll
  const {
    shouldShowScrollbar: shouldShowYScrollbar,
    scrollbarHeight,
    scrollbarTop,
    scrollbarDragging,
    updateScrollPosition,
    handleWheel,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleScrollbarMouseDown,
    handleScrollbarTouchStart,
    scrollbarDragEffect,
  } = useHexViewerYScroll({
    rowCount,
    visibleRows,
    maxFirstRow,
    canvasHeight: canvasSize.height,
    requestChunks,
    cancelAllRequests,
    firstRowRef,
    rowHeight,
  });

  // Horizontal Scroll
  const {
    shouldShowScrollbar: shouldShowXScrollbar,
    scrollbarWidth: horizontalScrollbarWidth,
    scrollbarLeft: horizontalScrollbarLeft,
    scrollbarDragging: horizontalScrollbarDragging,
    handleScrollbarMouseDown: handleHorizontalScrollbarMouseDown,
    handleScrollbarTouchStart: handleHorizontalScrollbarTouchStart,
    scrollbarDragEffect: horizontalScrollbarDragEffect,
  } = useHexViewerXScroll({ containerRef, minHexWidth: MIN_HEX_WIDTH });

  // ==================================================================================
  // 6. Effects (Lifecycle & Updates)
  // ==================================================================================

  // Update Stable Refs
  useEffect(() => {
    fileRef.current = file;

    // 파일 변경시 캐시 초기화 (탭 전환으로 인한 데이터 혼용 방지)
    if (file) {
      chunkCacheRef.current.clear();
      requestedChunksRef.current.clear();
    }
  }, [file, chunkCacheRef, requestedChunksRef]);
  useEffect(() => {
    chunkWorkerRef.current = chunkWorker;
  }, [chunkWorker]);
  useEffect(() => {
    isDraggingRef.current = activeSelectionState?.isDragging ?? false;
  }, [activeSelectionState?.isDragging]);

  useEffect(() => {
    if (!activeSelectionState?.isDragging) return;
    const onGlobalMouseMove = (e: MouseEvent) => {
      if (!canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      handleMouseMoveAt(e.clientX - rect.left, e.clientY - rect.top);
    };

    const onGlobalMouseUp = () => {
      handleMouseUp();
    };

    window.addEventListener('mousemove', onGlobalMouseMove);
    window.addEventListener('mouseup', onGlobalMouseUp);

    return () => {
      window.removeEventListener('mousemove', onGlobalMouseMove);
      window.removeEventListener('mouseup', onGlobalMouseUp);
    };
  }, [activeSelectionState?.isDragging, handleMouseMoveAt, handleMouseUp]);

  // Theme/Colors Update
  useEffect(() => {
    const updateColors = () => {
      const style = getComputedStyle(document.documentElement);
      colorsRef.current = {
        HEX_EVEN: style.getPropertyValue(COLOR_KEYS.HEX_EVEN).trim(),
        HEX_ODD: style.getPropertyValue(COLOR_KEYS.HEX_ODD).trim(),
        ASCII: style.getPropertyValue(COLOR_KEYS.ASCII).trim(),
        ASCII_DISABLED: style
          .getPropertyValue(COLOR_KEYS.ASCII_DISABLED)
          .trim(),
        SELECTED_BG: style.getPropertyValue(COLOR_KEYS.SELECTED_BG).trim(),
        SELECTED_TEXT: style.getPropertyValue(COLOR_KEYS.SELECTED_TEXT).trim(),
        OFFSET: style.getPropertyValue(COLOR_KEYS.OFFSET).trim(),
        BG: style.getPropertyValue(COLOR_KEYS.BG).trim(),
      };
      handleDragRepaint();
      renderHeader();
    };
    updateColors();
    const observer = new MutationObserver(updateColors);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });
    return () => observer.disconnect();
  }, [handleDragRepaint, renderHeader]);

  // Resize Observer (with forced repaint)
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new window.ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = Math.floor(entry.contentRect.width);
        const height = Math.floor(entry.contentRect.height);
        setCanvasSize((prev) =>
          prev.width !== width || prev.height !== height
            ? { width, height }
            : prev
        );
        if (!isMeasured) setIsMeasured(true);
        handleDragRepaint();
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [handleDragRepaint, isMeasured]);

  useEffect(() => scrollbarDragEffect(), [scrollbarDragEffect]);
  useEffect(
    () => horizontalScrollbarDragEffect(),
    [horizontalScrollbarDragEffect]
  );

  // --- Initialization & Restore Logic ---
  useEffect(() => {
    if (!file || !activeKey || !chunkWorker) return;

    const isCacheEmpty =
      !chunkCacheRef.current || chunkCacheRef.current.size === 0;

    // [Case 1] Simple Re-render (Data exists, just repaint)
    if (initializedTabKeyRef.current === activeKey && !isCacheEmpty) {
      handleDragRepaint();
      return;
    }

    initializedTabKeyRef.current = activeKey;

    // [Case 2] New Initialization
    isInitialLoadingRef.current = true;
    hasValidDataRef.current = false;

    chunkCacheRef.current = new Map();
    requestedChunksRef.current.clear();

    // 저장된 스크롤 위치 복원, 없으면 0
    const savedPosition = scrollPositions[activeKey] ?? 0;
    firstRowRef.current = savedPosition;

    initializeWorker(savedPosition)
      .then(() => {
        isInitialLoadingRef.current = false;
        hasValidDataRef.current = true;
        handleChunkLoaded();
      })
      .catch((error) => {
        eventBus.emit('toast', {
          code: 'FILE_PROCESSING_FAILED',
          message: `Worker Init Failed: ${error.message}`,
        });
      });
    // 일부러 탭·파일·워커가 바뀔 때만 초기화 (scrollPositions는 스크롤할 때마다 바뀌어 넣으면 다시 초기화됨,
    // ref와 initializeWorker·handleDragRepaint는 그때의 것을 쓰면 됨)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey, file, chunkWorker, activeData, handleChunkLoaded]);

  // 가려진 동안 파일 끝 가까이로 갔거나 칸이 커졌으면 아래에 빈 줄이 남지 않게
  useEffect(() => {
    if (
      visibleRows === 0 ||
      initializedTabKeyRef.current !== activeKey ||
      firstRowRef.current <= maxFirstRow
    )
      return;
    updateScrollPosition(maxFirstRow);
    if (file) requestChunks(maxFirstRow, file, fileSize, visibleRows + 20);
  }, [
    visibleRows,
    maxFirstRow,
    activeKey,
    updateScrollPosition,
    requestChunks,
    file,
    fileSize,
  ]);

  // Sync Header & Canvas Size
  useEffect(() => {
    const dpr = getDevicePixelRatio();
    const logicalWidth = Math.max(canvasSize.width, MIN_HEX_WIDTH);
    canvasSizeRef.current = {
      width: logicalWidth * dpr,
      height: canvasSize.height * dpr,
    };
    renderHeader();
  }, [canvasSize, MIN_HEX_WIDTH, renderHeader]);

  // Main Render Trigger (React State Updates)
  useEffect(() => {
    if (!isInitialLoadingRef.current && hasValidDataRef.current) {
      handleDragRepaint();
    }
  }, [
    activeSelectionState,
    encoding,
    canvasSize,
    scrollPositions,
    activeKey,
    activeData,
    handleDragRepaint,
  ]);

  // Data Fetching Logic (Guarded)
  useEffect(() => {
    if (!file || !chunkWorker || isDraggingRef.current) return;

    const currentMeta = {
      name: file.name,
      size: file.size,
      lastModified: file.lastModified,
    };
    const prevMeta = prevFileMetaRef.current;
    const isSameFile =
      prevMeta &&
      prevMeta.name === currentMeta.name &&
      prevMeta.size === currentMeta.size &&
      prevMeta.lastModified === currentMeta.lastModified;
    const isSameSize = Math.abs(prevVisibleRowsRef.current - visibleRows) <= 2;

    if (isSameFile && isSameSize) return;

    prevFileMetaRef.current = currentMeta;
    prevVisibleRowsRef.current = visibleRows;

    const timer = setTimeout(() => {
      requestChunks(firstRowRef.current, file, fileSize, visibleRows + 30);
    }, CHUNK_REQUEST_DEBOUNCE);

    return () => clearTimeout(timer);
  }, [file, visibleRows, fileSize, requestChunks, chunkWorker]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (renderRequestRef.current)
        cancelAnimationFrame(renderRequestRef.current);
      if (manualScrollTimeoutRef.current)
        clearTimeout(manualScrollTimeoutRef.current);
      isManualScrollRef.current = false;
    };
  }, []);

  /**
   * 가로로 넘치는 폭에서 그 바이트의 열이 보이게
   * 키보드로 옮길 때는 마지막에 누른 쪽(헥스, 글자)의 열을 (헥스의 첫 열이면 오프셋 칸까지)
   * jump: 위치로 바로 간 것(검색 결과 등)은 헥스 쪽에, 그 줄에 든 범위(length)가 다 보이게 앞쪽에 둠
   */
  const showColumn = useCallback(
    (index: number, jump: boolean, length = 1) => {
      const box = containerRef.current;
      // 가려져 있으면 (목록만 보던 중 등) 보일 때 맞춤
      pendingColumnRef.current = box?.clientWidth
        ? null
        : { index, jump, length };
      if (!box || box.scrollWidth <= box.clientWidth) return;
      const column = index % bytesPerRow;
      const text = !jump && areaRef.current === 'text';
      const [from, cell] = text
        ? [ASCII_START_X, asciiCharWidth]
        : [HEX_START_X, hexByteWidth];
      const left = from + column * cell;
      const last = Math.min(bytesPerRow, column + length) - 1;
      // 오른쪽 끝의 세로 스크롤 막대에 가리지 않을 만큼
      const right = box.scrollLeft + box.clientWidth - 16;
      const end = from + (last + 1) * cell;
      if (!column && !text) box.scrollLeft = 0;
      else if (left < box.scrollLeft || (jump && end > right))
        box.scrollLeft = jump ? Math.max(0, left - cell * 2) : left;
      else if (end > right) box.scrollLeft += end - right;
    },
    [bytesPerRow, HEX_START_X, hexByteWidth, ASCII_START_X, asciiCharWidth]
  );

  // 가려진 동안 간 자리는 다시 보일 때 가로로도 맞춤
  useEffect(() => {
    const pending = pendingColumnRef.current;
    if (visibleRows && pending)
      showColumn(pending.index, pending.jump, pending.length);
  }, [visibleRows, showColumn]);

  // --- Auto-Scroll Logic ---
  const cursorIndex = activeSelectionState?.cursor ?? null;
  useEffect(() => {
    // 탭 전환으로 커서가 바뀐 경우는 따라가지 않음 (저장된 스크롤 위치 유지)
    if (lastAutoScrollTabKeyRef.current !== activeKey) {
      lastAutoScrollTabKeyRef.current = activeKey;
      lastAutoScrollCursorRef.current = cursorIndex;
      return;
    }
    // 가려진 동안에는 다시 보일 때 따라감
    if (cursorIndex === null || visibleRows === 0) return;
    if (lastAutoScrollCursorRef.current === cursorIndex) return;
    // 키보드로 옮겼으면 가로로도 따라감 (마우스로 누른 자리는 이미 보이고, 옮기면 누른 곳이 달라짐)
    // 위치로 바로 간 것은 그쪽에서 이미 맞춤
    if (movedByKeyRef.current && !isManualScrollRef.current)
      showColumn(cursorIndex, false);
    movedByKeyRef.current = false;
    // 위치로 바로 간 것은 이미 보이는 자리
    if (isManualScrollRef.current) {
      lastAutoScrollCursorRef.current = cursorIndex;
      return;
    }

    const cursorRow = Math.floor(cursorIndex / bytesPerRow);
    const start = firstRowRef.current;
    const end = start + visibleRows;
    let newRow = -1;

    if (cursorRow < start) newRow = cursorRow;
    else if (cursorRow >= end)
      newRow = Math.max(0, cursorRow - visibleRows + 1);

    if (newRow !== -1) {
      firstRowRef.current = newRow;
      if (fileRef.current && chunkWorkerRef.current) {
        requestChunksRef.current(
          newRow,
          fileRef.current,
          fileSize,
          visibleRows + 20
        );
      }
      setScrollPositions((prev) => ({ ...prev, [activeKey]: newRow }));
      handleDragRepaint();
    }

    lastAutoScrollCursorRef.current = cursorIndex;
  }, [
    cursorIndex,
    activeKey,
    bytesPerRow,
    visibleRows,
    setScrollPositions,
    fileSize,
    handleDragRepaint,
    showColumn,
  ]);

  // --- Exposed Methods ---
  useImperativeHandle(
    ref,
    () => ({
      scrollToIndex: (index: number, offset: number) => {
        // 파일 밖의 바이트는 고를 수 없음
        if (!(index >= 0 && index < fileSize)) return;
        isManualScrollRef.current = true;
        if (manualScrollTimeoutRef.current)
          clearTimeout(manualScrollTimeoutRef.current);

        const targetRow = Math.floor(index / bytesPerRow);
        firstRowRef.current = targetRow;

        if (file && chunkWorker && requestChunksRef.current) {
          requestChunksRef.current(targetRow, file, fileSize, visibleRows + 20);
        }

        updateScrollPosition(targetRow);
        showColumn(index, true, Math.max(1, offset));
        const endIndex =
          offset > 0 ? Math.min(index + offset - 1, fileSize - 1) : index;
        setSelection(index, endIndex);

        eventBus.emit('hexSelectionPreview', {
          start: index,
          end: endIndex,
          cursor: index,
        });
        eventBus.emit('hexSelectionEnd');

        handleDragRepaint();

        manualScrollTimeoutRef.current = window.setTimeout(() => {
          isManualScrollRef.current = false;
          manualScrollTimeoutRef.current = null;
        }, 100);
      },
    }),
    [
      updateScrollPosition,
      showColumn,
      bytesPerRow,
      fileSize,
      setSelection,
      file,
      chunkWorker,
      visibleRows,
      handleDragRepaint,
    ]
  );

  const dpr = getDevicePixelRatio();
  const canvasLogicalWidth = Math.max(canvasSize.width, MIN_HEX_WIDTH);
  const canvasPhysicalWidth = canvasLogicalWidth * dpr;
  const canvasDataHeight = canvasSize.height - headerHeight;
  const headerPhysicalHeight = headerHeight * dpr;
  const canvasPhysicalHeight = canvasDataHeight * dpr;

  return (
    <HexViewerContainer
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        opacity: isMeasured ? 1 : 0,
        transition: 'opacity 0.15s ease-in',
      }}
    >
      <CanvasContainer
        ref={containerRef}
        data-testid="hex-viewer"
        tabIndex={0}
        onMouseDown={(e) => {
          movedByKeyRef.current = false;
          // 헥스와 글자 가운데 어느 쪽을 눌렀는지 (키보드로 옮길 때 그쪽을 따라감)
          const box = e.currentTarget;
          const x =
            e.clientX - box.getBoundingClientRect().left + box.scrollLeft;
          areaRef.current = x >= ASCII_START_X ? 'text' : 'hex';
          box.focus();
        }}
        onContextMenu={(e) => {
          // 키보드(메뉴 키, Shift+F10)로 연 것: 커서가 보이면 그 칸 아래에, 아니면 가운데에
          if (e.target !== e.currentTarget) return;
          e.preventDefault();
          const box = e.currentTarget.getBoundingClientRect();
          const at = activeSelectionState?.cursor ?? null;
          const row =
            at === null
              ? -1
              : Math.floor(at / bytesPerRow) - firstRowRef.current;
          const seen = at !== null && row >= 0 && row < visibleRows;
          openContextMenuAt(
            seen
              ? // 가로로 밀려 보이지 않는 열이면 뷰어의 가장자리에
                Math.min(
                  box.right - 8,
                  Math.max(
                    box.left,
                    box.left +
                      HEX_START_X +
                      (at % bytesPerRow) * hexByteWidth -
                      e.currentTarget.scrollLeft
                  )
                )
              : box.left + box.width / 2,
            seen
              ? box.top + headerHeight + (row + 1) * rowHeight
              : box.top + box.height / 2
          );
        }}
        onKeyDown={(e) => {
          // 커서를 옮기는 키만 (Ctrl+F처럼 다른 키 뒤의 위치 이동이 글자 쪽으로 가지 않게)
          const moves = /^(Arrow|Home|End|Page)/.test(e.key);
          movedByKeyRef.current = moves;
          handleKeyDown(e);
          // 커서가 옮겨 가지 않는 누름(끝에서 End를 다시 등)에도 커서의 열은 보이게
          const at = activeSelectionState?.cursor ?? null;
          if (at !== null && moves) showColumn(at, false);
          // 헥스는 그림이라 브라우저의 찾기로는 찾을 수 없음 → 검색 칸으로
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f')
            if (focusSearch()) e.preventDefault();
        }}
      >
        <CanvasArea style={{ minWidth: `${MIN_HEX_WIDTH}px` }}>
          <HeaderCanvas
            ref={headerCanvasRef}
            width={canvasPhysicalWidth}
            height={headerPhysicalHeight}
            style={{
              width: `${canvasLogicalWidth}px`,
              height: `${headerHeight}px`,
            }}
          />
          <StyledCanvas
            ref={canvasRef}
            data-testid="hex-canvas"
            width={canvasPhysicalWidth}
            height={canvasPhysicalHeight}
            style={{
              width: `${canvasLogicalWidth}px`,
              height: `${canvasDataHeight}px`,
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onContextMenu={handleContextMenu}
            tabIndex={-1}
          />
        </CanvasArea>
      </CanvasContainer>

      {shouldShowYScrollbar && (
        <VirtualScrollbar data-testid="hex-scrollbar">
          <ScrollbarThumb
            data-testid="hex-scrollbar-thumb"
            $dragging={scrollbarDragging.toString()}
            $height={scrollbarHeight}
            $translateY={scrollbarTop}
            onMouseDown={handleScrollbarMouseDown}
            onTouchStart={handleScrollbarTouchStart}
          />
        </VirtualScrollbar>
      )}

      {shouldShowXScrollbar && (
        <HorizontalScrollbar data-testid="hex-scrollbar-x">
          <HorizontalScrollbarThumb
            $dragging={horizontalScrollbarDragging.toString()}
            $width={horizontalScrollbarWidth}
            $translateX={horizontalScrollbarLeft}
            onMouseDown={handleHorizontalScrollbarMouseDown}
            onTouchStart={handleHorizontalScrollbarTouchStart}
          />
        </HorizontalScrollbar>
      )}

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          label={t('hexViewer.contextMenu.title')}
          onClose={closeContextMenu}
          items={[
            {
              label: t('hexViewer.contextMenu.copyOffset', {
                base: t(`hexViewer.contextMenu.bases.${config.ui.numberBase}`),
              }),
              onSelect: handleCopyOffset,
            },
            {
              label: t('hexViewer.contextMenu.copyHexString'),
              onSelect: handleCopyHex,
            },
            {
              label: t('hexViewer.contextMenu.copyAsciiText'),
              onSelect: handleCopyText,
            },
          ]}
        />
      )}
    </HexViewerContainer>
  );
};

export default forwardRef<HexViewerRef>(HexViewer);
