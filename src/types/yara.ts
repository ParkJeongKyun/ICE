/** 불러온 규칙 파일 하나, 또는 화면에 직접 쓴 규칙 */
export interface YaraSource {
  name: string;
  text: string;
  /** 직접 쓴 것 (하나만 있고 고칠 수 있음, 불러온 파일은 고치지 않음: 결과에 그 파일의 이름이 나오므로) */
  typed?: boolean;
}

/** 규칙 하나와 일치한 결과 (엔진이 준 그대로, 비공개 규칙·문자열은 빼고) */
export interface YaraMatch {
  rule: string;
  /** 규칙이 든 파일의 이름 */
  source: string;
  tags: string[];
  meta: [key: string, value: string][];
  /** 규칙의 문자열마다 찾은 곳 (문자열 없이 조건만으로 일치할 수도 있음) */
  strings: {
    id: string;
    places: { offset: number; length: number }[];
    /** 최대 개수까지만 담음 (더 있을 수 있음) */
    capped: boolean;
  }[];
}
