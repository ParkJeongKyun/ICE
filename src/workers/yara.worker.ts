/// <reference lib="webworker" />
import init, { Compiler, type Scanner } from '@virustotal/yara-x';
import type { YaraMatch, YaraSource } from '@/types/yara';

declare const self: DedicatedWorkerGlobalScope;

/**
 * 문자열 하나에서 돌려주는 최대 개수
 * 엔진에 두면 '#a > 1500' 같은 조건이 틀리므로 결과에서만 줄임 (엔진은 공식 프로그램과 같은 기본값인 100만 곳까지)
 */
const MAX_PLACES = 1000;

interface EngineRule {
  identifier: string;
  namespace: string;
  isPrivate: boolean;
  tags: string[];
  metadata: { identifier: string; value: unknown }[];
  patterns: {
    identifier: string;
    isPrivate: boolean;
    matches: { offset: number; length: number }[];
  }[];
}

type Request = { id: string } & (
  | { type: 'YARA_COMPILE'; sources: YaraSource[] }
  | { type: 'YARA_SCAN'; file: File }
);

let engine: Promise<unknown> | null = null;
let scanner: Scanner | null = null;
let names: string[] = [];

/** 규칙 파일마다 따로 확인해, 잘못된 파일은 이유와 함께 빼고 나머지로 준비함 */
function compile(sources: YaraSource[]) {
  scanner?.free();
  scanner = null;
  const errors = sources.map(({ text }) => {
    // 오류가 난 컴파일러는 이어서 쓸 수 없으므로 파일마다 새로
    const compiler = new Compiler();
    try {
      compiler.addSource(text);
      compiler.build().free();
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : String(error);
    } finally {
      compiler.free();
    }
  });
  names = sources.map((s) => s.name);
  if (errors.some((e) => e === null)) {
    const compiler = new Compiler();
    try {
      sources.forEach(({ text }, i) => {
        if (errors[i] !== null) return;
        // 파일끼리 규칙 이름이 겹쳐도 되게 이름 공간을 나눔
        compiler.newNamespace(`f${i}`);
        compiler.addSource(text);
      });
      scanner = compiler.build().scanner();
    } finally {
      compiler.free();
    }
  }
  return { errors };
}

async function scan(file: File) {
  if (!scanner) throw new Error('YARA_NO_RULES');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const result = scanner.scan(bytes) as {
    valid: boolean;
    matches?: EngineRule[];
  };
  if (!result.valid) throw new Error('YARA_SCAN_FAILED');
  const matches = (result.matches ?? [])
    .filter((r) => !r.isPrivate)
    .map(
      (r): YaraMatch => ({
        rule: r.identifier,
        source: names[Number(r.namespace.slice(1))] ?? '',
        tags: r.tags,
        meta: r.metadata.map((m) => [m.identifier, String(m.value)]),
        strings: r.patterns
          .filter((p) => !p.isPrivate && p.matches.length)
          .map((p) => ({
            id: p.identifier,
            places: p.matches
              .slice(0, MAX_PLACES)
              .map(({ offset, length }) => ({
                offset: Number(offset),
                length: Number(length),
              })),
            capped: p.matches.length > MAX_PLACES,
          })),
      })
    );
  return { matches };
}

self.onmessage = async ({ data }: MessageEvent<Request>) => {
  const { id, type } = data;
  try {
    // 엔진은 YARA를 처음 쓸 때 받음
    engine ??= init();
    await engine;
  } catch (error) {
    console.error('[Worker] yara engine failed:', error);
    engine = null;
    self.postMessage({ id, status: 'ERROR', errorCode: 'ENGINE_LOAD_FAILED' });
    return;
  }
  try {
    self.postMessage({
      id,
      status: 'SUCCESS',
      taskType: type,
      data:
        data.type === 'YARA_COMPILE'
          ? compile(data.sources)
          : await scan(data.file),
    });
  } catch (error) {
    console.error('[Worker] yara failed:', error);
    const noRules = error instanceof Error && error.message === 'YARA_NO_RULES';
    self.postMessage({
      id,
      status: 'ERROR',
      taskType: type,
      errorCode: noRules ? 'YARA_NO_RULES' : 'YARA_SCAN_FAILED',
    });
  }
};
