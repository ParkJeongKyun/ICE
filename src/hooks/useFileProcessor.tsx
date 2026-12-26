import { useCallback } from 'react';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';
import { useWorker } from '@/contexts/WorkerContext/WorkerContext';
import { useRefs } from '@/contexts/RefContext/RefContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import eventBus from '@/types/eventBus';
import HexViewer from '@/components/HexViewer/HexViewer';
import type { DiskSource, TabKey } from '@/types';

/** 이보다 오래 걸린 분석만 완료 알림을 띄움 */
const SLOW_ANALYSIS_MS = 1000;

/**
 * 파일 분석 및 탭 생성을 담당하는 재사용 가능한 훅
 * 파일을 받아서 EXIF 분석하고 새로운 탭을 생성합니다.
 */
export const useFileProcessor = () => {
  const { setTabData, setActiveKey, getNewKey } = useTab();
  const { analysisManager } = useWorker();
  const { hexViewerRef } = useRefs();
  const { config } = useConfig();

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

        // 워커 매니저를 통한 파일 분석 요청 (타입 감지 포함 + 설정 전달)
        const engineOptions = {
          enabled: config.analysis.enabled,
          image: {
            enabled: config.engines.image.enabled,
            exif: config.engines.image.exif,
            textChunk: config.engines.image.textChunk,
          },
          pe: config.engines.pe,
        };

        const result = await analysisManager.execute('PROCESS_ANALYSIS', {
          file,
          options: engineOptions,
        });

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
            fileInfo: {
              name: file.name,
              lastModified: source ? source.entry.modified : file.lastModified,
              size: file.size,
              mimeType: result.data.mimeType,
              extension: result.data.extension,
            },
            exifInfo: result.data.exifInfo,
            textChunkData: result.data.textChunkData,
            peData: result.data.peData,
            engines: result.data.engines,
            analysis: result.data.analysis,
            diskSource: source,
          },
        }));

        // 새 탭을 활성화 (탭이 열리는 것 자체가 결과라 따로 알리지 않음)
        // 분석 상태(완료, 찾은 정보 없음, 분석 대상 아님, 꺼짐)는 파일 정보 패널에 보임
        if (activate) setActiveKey(newActiveKey);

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
    [analysisManager, getNewKey, setTabData, setActiveKey, hexViewerRef, config]
  );

  return { processFile };
};
