/** 보고서 만들기: 번역과 날짜 형식은 부르는 쪽에서 문장으로 만들어 넘기고, 여기서는 모양만 */

export type ReportRow = [label: string, value: string];

export interface Report {
  lang: string;
  title: string;
  summary: ReportRow[];
  /** 요약 바로 아래에 보여 줄 메모 */
  memo?: { title: string; text: string } | '';
  sections: {
    title: string;
    items: {
      title: string;
      note?: string;
      rows: ReportRow[];
      /** 고정폭으로 보여 줄 헥스 덤프 */
      dump?: string;
    }[];
  }[];
}

const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
// 글자 방향을 바꾸는 문자·제어 문자는 이름을 다르게 보이게 하므로 드러냄 ("photo\u202egpj.exe" → photoexe.jpg로 보임)
// (U+200C, U+200D는 힌디어·이모지에 정상으로 쓰이므로 그대로)
const HIDDEN =
  /[\u0000-\u0008\u000b-\u001f\u007f\u061c\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;
const reveal = (s: string) =>
  s.replace(
    HIDDEN,
    (c) => `[U+${c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}]`
  );
const escapeHtml = (s: string) =>
  reveal(s).replace(/[&<>"']/g, (c) => ENTITIES[c]);

const STYLE = `
body{font:14px/1.5 system-ui,sans-serif;color:#1a1a1a;max-width:900px;margin:32px auto;padding:0 16px}
h1{font-size:22px;border-bottom:2px solid #1a1a1a;padding-bottom:8px}
h2{font-size:17px;margin-top:32px}
h3{font-size:14px;margin:0 0 6px;overflow-wrap:anywhere}
article{border:1px solid #ccc;border-radius:4px;padding:12px;margin:12px 0;break-inside:avoid}
table{border-collapse:collapse;width:100%}
th{width:150px;text-align:left;font-weight:500;color:#555}
th,td{padding:2px 8px 2px 0;vertical-align:top;overflow-wrap:anywhere}
pre{background:#f5f5f5;padding:8px;overflow-x:auto;font-size:11px;line-height:1.4}
.note{white-space:pre-wrap;background:#fffbe6;padding:6px 8px;margin:0 0 8px;overflow-wrap:anywhere}
@media print{body{margin:0;max-width:none}pre{white-space:pre-wrap}}
`;

const table = (rows: ReportRow[]) =>
  `<table>${rows
    .map(
      ([label, value]) =>
        `<tr><th scope="row">${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`
    )
    .join('')}</table>`;

/**
 * 인쇄하거나 PDF로 저장할 수 있는 HTML 문서 (바깥 자원 없음)
 * 이름·메모는 증거에서 온 믿을 수 없는 값이므로 모두 이스케이프하고, 스크립트는 CSP로도 막음
 */
export function reportHtml({ lang, title, summary, memo, sections }: Report) {
  const body = sections
    .filter((s) => s.items.length)
    .map(
      (s) =>
        `<h2>${escapeHtml(s.title)}</h2>${s.items
          .map(
            (item) =>
              `<article><h3>${escapeHtml(item.title)}</h3>` +
              (item.note
                ? `<p class="note">${escapeHtml(item.note)}</p>`
                : '') +
              table(item.rows) +
              (item.dump ? `<pre>${escapeHtml(item.dump)}</pre>` : '') +
              '</article>'
          )
          .join('')}`
    )
    .join('');
  const memoHtml = memo
    ? `<h2>${escapeHtml(memo.title)}</h2><p class="note">${escapeHtml(memo.text)}</p>`
    : '';
  return `<!doctype html>
<html lang="${escapeHtml(lang)}"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<meta name="viewport" content="width=device-width">
<title>${escapeHtml(title)}</title><style>${STYLE}</style></head>
<body><h1>${escapeHtml(title)}</h1>${table(summary)}${memoHtml}${body}</body></html>
`;
}

/**
 * CSV (엑셀이 UTF-8로 읽도록 BOM을 붙임)
 * =, +, -, @로 시작하는 값은 엑셀이 수식으로 실행하므로 앞에 '를 붙임 (파일 이름은 공격자가 정할 수 있음)
 */
export const toCsv = (rows: CsvRow[]) => CSV_BOM + csvLines(rows);

export type CsvRow = (string | number | undefined)[];
export const CSV_BOM = '\ufeff';

/** CSV의 줄들 (많은 줄을 나눠 만들 때는 맨 앞에 CSV_BOM) */
export function csvLines(rows: CsvRow[]) {
  const cell = (value: string | number | undefined) => {
    if (typeof value !== 'string') return String(value ?? '');
    // 쉼표 대신 ;으로 칸을 나누는 언어의 엑셀에서는 ; 다음도 칸의 처음이 됨
    const safe = reveal(value).replace(/^[=+\-@\t\r]|(?<=;)[=+\-@]/g, "'$&");
    return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return rows.map((r) => r.map(cell).join(',') + '\r\n').join('');
}
