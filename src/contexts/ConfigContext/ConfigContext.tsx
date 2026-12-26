'use client';

import {
  encodingOptions,
  type NumberBase,
  type EncodingType,
} from '@/components/HexViewer/hexViewerConstants';
import { DEFAULT_THEME } from '@/constants/theme';
import type { DateFormat, TimeZoneMode } from '@/utils/formatters';
import React, { createContext, useContext, useEffect, useState } from 'react';

// ==================================================================================
// 1. Types & Constants
// ==================================================================================

export interface IceConfig {
  theme: 'dark' | 'light' | 'system';
  notifications: {
    enabled: boolean;
  };
  analysis: {
    // 위치 정보가 있는 사진을 열면 지도를 바로 불러옴 (좌표가 OpenStreetMap으로 전송됨)
    // 끄면 '지도 보기'를 누른 사진만 전송. 예전 locationTracking은 기본이 켜짐이라
    // 저장된 값이 사용자가 고른 것인지 알 수 없어 이어받지 않음
    mapAutoLoad: boolean;
    // 디스크 이미지를 열면 탐색기에 자동으로 추가
    diskExplorer: boolean;
  };
  notes: {
    // 메모와 북마크를 이 브라우저에 저장 (끄면 저장한 것도 지움)
    autoSave: boolean;
  };
  // UI/UX 설정
  ui: {
    bytesPerLine: number;
    numberBase: NumberBase;
    encoding: EncodingType;
    dateFormat: DateFormat;
    timeZone: TimeZoneMode;
  };
}

export const DEFAULT_CONFIG: IceConfig = {
  theme: DEFAULT_THEME,
  notifications: {
    enabled: true,
  },
  analysis: {
    mapAutoLoad: false,
    diskExplorer: true,
  },
  notes: {
    autoSave: true,
  },
  ui: {
    bytesPerLine: 16,
    numberBase: 'hexadecimal',
    encoding: 'ansi',
    dateFormat: 'ISO',
    timeZone: 'local',
  },
};

const STORAGE_KEY = 'ice_user_config';

// NumberBase 검증용 객체
const NUMBER_BASES: Record<NumberBase, NumberBase> = {
  binary: 'binary',
  octal: 'octal',
  decimal: 'decimal',
  hexadecimal: 'hexadecimal',
};

// 타입 가드
const isValidNumberBase = (base: any): base is NumberBase => {
  return Object.prototype.hasOwnProperty.call(NUMBER_BASES, base);
};

// ==================================================================================
// 2. Helper Functions
// ==================================================================================

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export function deepMerge<T extends object>(
  base: T,
  override: DeepPartial<T>
): T {
  const result = { ...base };
  for (const key in override) {
    // 없어진 설정이 저장돼 있으면 건너뜀
    if (!(key in base)) continue;
    const val = override[key as keyof typeof override];
    if (val !== undefined && typeof val === 'object' && !Array.isArray(val)) {
      result[key as keyof T] = deepMerge(
        base[key as keyof T] as object,
        val as DeepPartial<object>
      ) as T[keyof T];
    } else if (val !== undefined) {
      result[key as keyof T] = val as T[keyof T];
    }
  }
  return result;
}

function validateConfig(config: IceConfig): IceConfig {
  const validated = { ...config };

  // theme 검증
  const validThemes = new Set(['dark', 'light', 'system']);
  if (!validThemes.has(config.theme)) {
    validated.theme = DEFAULT_CONFIG.theme;
  }

  // bytesPerLine 검증: 8, 16, 32, 64만 허용
  const validBytesPerLine = new Set([8, 16, 32, 64]);
  if (!validBytesPerLine.has(config.ui.bytesPerLine)) {
    validated.ui.bytesPerLine = DEFAULT_CONFIG.ui.bytesPerLine;
  }

  // numberBase 검증
  if (!isValidNumberBase(config.ui.numberBase)) {
    validated.ui.numberBase = DEFAULT_CONFIG.ui.numberBase;
  }

  // encoding 검증
  if (!encodingOptions.some((o) => o.value === config.ui.encoding)) {
    validated.ui.encoding = DEFAULT_CONFIG.ui.encoding;
  }

  // dateFormat 검증
  const validDateFormats = new Set(['ISO', 'US', 'KO']);
  if (!validDateFormats.has(config.ui.dateFormat)) {
    validated.ui.dateFormat = DEFAULT_CONFIG.ui.dateFormat;
  }

  // timeZone 검증
  if (!['local', 'utc'].includes(config.ui.timeZone)) {
    validated.ui.timeZone = DEFAULT_CONFIG.ui.timeZone;
  }

  // notifications.enabled 검증
  if (typeof config.notifications.enabled !== 'boolean') {
    validated.notifications.enabled = DEFAULT_CONFIG.notifications.enabled;
  }

  // analysis 검증
  if (typeof config.analysis.mapAutoLoad !== 'boolean') {
    validated.analysis.mapAutoLoad = DEFAULT_CONFIG.analysis.mapAutoLoad;
  }
  if (typeof config.analysis.diskExplorer !== 'boolean') {
    validated.analysis.diskExplorer = DEFAULT_CONFIG.analysis.diskExplorer;
  }

  // notes 검증
  if (typeof config.notes?.autoSave !== 'boolean') {
    validated.notes = { ...DEFAULT_CONFIG.notes };
  }

  return validated;
}

/**
 * localStorage에 저장된 설정 문자열을 기본값과 합쳐 검증된 설정으로 변환
 * (JSON이 깨졌으면 예외를 던짐)
 */
export function parseStoredConfig(saved: string): IceConfig {
  const parsed = JSON.parse(saved) as DeepPartial<IceConfig>;

  return validateConfig(deepMerge(DEFAULT_CONFIG, parsed));
}

// ==================================================================================
// 3. Provider & Hook
// ==================================================================================

interface ConfigContextValue {
  config: IceConfig;
  updateConfig: (partial: DeepPartial<IceConfig>) => void;
  resetConfig: () => void;
}

const ConfigContext = createContext<ConfigContextValue>({
  config: DEFAULT_CONFIG,
  updateConfig: () => {},
  resetConfig: () => {},
});

export function ConfigProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<IceConfig>(DEFAULT_CONFIG);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setConfig(parseStoredConfig(saved));
    } catch {
      // ignore malformed storage
    }
    // 다른 탭에서 바꾼 설정을 따라감 (이 탭의 옛 값으로 되돌리지 않게: 메모 저장을 끈 것 등)
    const follow = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        setConfig(parseStoredConfig(e.newValue));
      } catch {
        // ignore malformed storage
      }
    };
    window.addEventListener('storage', follow);
    return () => window.removeEventListener('storage', follow);
  }, []);

  const updateConfig = (partial: DeepPartial<IceConfig>) => {
    setConfig((prev) => {
      const updated = deepMerge(prev, partial);
      if (isClient) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // ignore storage errors
        }
      }
      return updated;
    });
  };

  const resetConfig = () => {
    setConfig(DEFAULT_CONFIG);
    if (isClient) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_CONFIG));
      } catch {
        // ignore storage errors
      }
    }
  };

  return (
    <ConfigContext.Provider value={{ config, updateConfig, resetConfig }}>
      {children}
    </ConfigContext.Provider>
  );
}

export const useConfig = () => useContext(ConfigContext);
