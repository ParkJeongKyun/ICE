import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  hexPattern,
  MAX_PATTERN,
  textPatterns,
  type BytePattern,
} from '@/utils/byteSearch';

export type PatternKind = 'text' | 'hex';

export type PatternInput = ReturnType<typeof usePatternInput>;

/** 검색어 칸의 상태: 텍스트·Hex, 찾을 패턴이나 찾을 수 없는 이유 (파일 검색과 디스크 내용 찾기가 함께 씀) */
export function usePatternInput() {
  const t = useTranslations('searcher');
  const [kind, setKind] = useState<PatternKind>('text');
  // 종류마다 적던 검색어를 따로 (바꿨다 돌아와도 그대로)
  const [inputs, setInputs] = useState({ text: '', hex: '' });
  const [matchCase, setMatchCase] = useState(false);
  const input = inputs[kind];
  const empty = kind === 'text' ? !input : !input.trim();

  const { patterns, problem } = useMemo((): {
    patterns: BytePattern[] | null;
    problem: string | null;
  } => {
    if (empty) return { patterns: null, problem: null };
    const found =
      kind === 'text' ? textPatterns(input, !matchCase) : hexPattern(input);
    if (typeof found === 'string') return { patterns: null, problem: t(found) };
    const list = Array.isArray(found) ? found : [found];
    return list.some((p) => p.cells.length > MAX_PATTERN)
      ? { patterns: null, problem: t('tooLong', { max: MAX_PATTERN }) }
      : { patterns: list, problem: null };
  }, [empty, kind, input, matchCase, t]);

  return {
    kind,
    setKind,
    input,
    setInput: (value: string) => setInputs({ ...inputs, [kind]: value }),
    matchCase,
    setMatchCase,
    /** 찾을 패턴 (비었거나 잘못 썼으면 null) */
    patterns,
    problem,
    /** 칸 아래의 안내 (잘못 썼으면 그 이유) */
    hint:
      problem ??
      (kind === 'hex'
        ? t('hexHint')
        : patterns &&
          t('textHint', {
            list: [...new Set(patterns.map((p) => p.encoding))].join(', '),
          })),
    placeholder: t(kind === 'text' ? 'textPlaceholder' : 'hexPlaceholder'),
    /** 검색어와 조건을 나타내는 값 (같은 검색인지) */
    id: `${kind}:${matchCase}:${input}`,
  };
}
