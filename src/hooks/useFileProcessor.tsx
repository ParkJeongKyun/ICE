import { useCallback } from 'react';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useWorker } from '@/contexts/WorkerContext/WorkerContext';
import { useRefs } from '@/contexts/RefContext/RefContext';
import eventBus from '@/types/eventBus';
import { detectText, SAMPLE_BYTES } from '@/utils/textDecode';
import HexViewer from '@/components/HexViewer/HexViewer';
import type { DiskSource, TabKey } from '@/types';
import type { AnalysisResult } from '@/types/worker/analysis.worker.types';

/** 직접 연 파일을 아직 읽을 수 있는지 (연 뒤에 디스크에서 지우거나 고치면 브라우저가 읽지 못함) */
const readable = (file: File) =>
  file
    .slice(0, 1)
    .arrayBuffer()
    .then(
      () => true,
      () => false
    );

/** 이보다 오래 걸린 분석만 완료 알림을 띄움 */
const SLOW_ANALYSIS_MS = 1000;

/** 글로 보이는 파일의 인코딩 (분석할 형식이 있으면 글이 아님) */
const textEncodingOf = async (file: File, data: AnalysisResult['data']) => {
  if (data.peData || data.exifInfo || data.mimeType.startsWith('image/'))
    return undefined;
  try {
    const sample = await file.slice(0, SAMPLE_BYTES).arrayBuffer();
    return (
      detectText(new Uint8Array(sample), file.size <= SAMPLE_BYTES) ?? undefined
    );
  } catch {
    // 읽지 못하면 헥스 뷰어가 알림
    return undefined;
  }
};

/** 분석한 결과를 탭에 담을 모양으로 */
const analyzed = (
  file: File,
  data: AnalysisResult['data'],
  source?: DiskSource
) => ({
  fileInfo: {
    name: file.name,
    lastModified: source ? source.entry.modified : file.lastModified,
    size: file.size,
    mimeType: data.mimeType,
    extension: data.extension,
  },
  exifInfo: data.exifInfo,
  textChunkData: data.textChunkData,
  peData: data.peData,
  engines: data.engines,
  analysis: data.analysis,
});

/** 분석이 끝나지 않는 파일(조작된 실행 파일 등)도 헥스로는 볼 수 있게, 분석하지 못한 것으로 엶 */
const unfinished = (error: Error): AnalysisResult => {
  if (error.message !== 'ANALYSIS_TIMEOUT') throw error;
  return {
    data: {
      mimeType: 'application/octet-stream',
      extension: '',
      engines: { core: true, image: false, pe: false },
      analysis: 'failed',
    },
  };
};

/**
 * 파일 분석 및 탭 생성을 담당하는 재사용 가능한 훅
 * 파일을 받아서 EXIF 분석하고 새로운 탭을 생성합니다.
 * 닫았던 파일이면 기억해 둔 분석 결과와 보던 자리를 그대로 씁니다.
 */
export const useFileProcessor = () => {
  const { setTabData, setActiveKey, getNewKey, closedTab, restorePlace } =
    useTab();
  const { analysisManager } = useWorker();
  const { hexViewerRef } = useRefs();

  const processFile = useCallback(
    // source: 디스크 이미지 탐색기에서 연 파일이면 그 출처
    // 성공하면 새 탭 키 (WebMCP 도구가 연 파일을 바로 가리킬 수 있게), 실패하면 null
    // activate: 연 탭으로 옮겨 갈지
    async (
      file: File,
      source?: DiskSource,
      activate = true
    ): Promise<TabKey | null> => {
      if (!file || !analysisManager) return null;

      try {
        const newActiveKey = getNewKey();

        const kept = closedTab(file, source);
        const known =
          kept?.analysis && (source || (await readable(file)))
            ? kept.analysis
            : undefined;

        // 분석 (형식 알아내기 포함)
        const result = known
          ? undefined
          : await analysisManager
              .execute('PROCESS_ANALYSIS', { file })
              .catch(unfinished);
        const textEncoding =
          result && (await textEncodingOf(file, result.data));

        if (process.env.NODE_ENV === 'development') {
          console.log('[FileProcessor] Analysis result:', result);
        }

        // 2️⃣ 분석 결과를 바탕으로 새로운 탭 데이터 생성
        setTabData((prevDatas) => ({
          ...prevDatas,
          [newActiveKey]: {
            window: {
              label: file.name,
              contents: <HexViewer ref={hexViewerRef} />,
            },
            file,
            ...(known ?? {
              ...analyzed(file, result!.data, source),
              textEncoding,
            }),
            diskSource: source,
          },
        }));

        if (kept) restorePlace(newActiveKey, kept);

        // 새 탭을 활성화 (탭이 열리는 것 자체가 결과라 따로 알리지 않음)
        // 분석 상태(완료, 찾은 정보 없음, 분석 대상 아님, 꺼짐)는 파일 정보 패널에 보임
        if (activate) setActiveKey(newActiveKey);
        if (!result) return newActiveKey;

        // 찾은 정보가 있고 오래 걸렸을 때만 완료 알림 (기다린 사람에게만)
        const found =
          !!result.data.exifInfo ||
          !!result.data.textChunkData ||
          !!result.data.peData;
        if (found && (result.stats?.durationMs ?? 0) >= SLOW_ANALYSIS_MS) {
          eventBus.emit('toast', {
            code: 'ANALYSIS_SUCCESS',
            stats: result.stats,
          });
        }

        // 엔진이 아직 로딩 중이라 분석이 생략된 경우 안내
        if (result.data.engineNotReady) {
          eventBus.emit('toast', { code: 'ENGINE_LOADING' });
        }
        return newActiveKey;
      } catch (error) {
        // 에러는 WorkerContext(WorkerManager.ERROR 이벤트)에서 처리됨
        console.error('[FileProcessor] File processing failed:', error);
        return null;
      }
    },
    [
      analysisManager,
      getNewKey,
      setTabData,
      setActiveKey,
      hexViewerRef,
      closedTab,
      restorePlace,
    ]
  );

  return { processFile };
};
