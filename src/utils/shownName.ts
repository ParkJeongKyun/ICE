// 글자 방향을 바꾸는 문자·제어 문자·보이지 않는 문자는 이름을 다르게 보이게 하므로 드러냄
// ("photo\u202egpj.exe" → photoexe.jpg로 보임, "invoice\u00ad.pdf"는 invoice.pdf와 똑같이 보임)
// 한글 채움 문자(U+115F, U+1160, U+3164, U+FFA0)는 빈 이름처럼 보임
// (U+200C, U+200D는 힌디어·이모지에 정상으로 쓰이므로 그대로)
/** 정규식의 [] 안에 넣는 글 */
export const HIDDEN_CHARS =
  '\\u0000-\\u0008\\u000b-\\u001f\\u007f-\\u009f\\u00ad\\u061c\\u115f\\u1160\\u180e\\u200b\\u200e\\u200f\\u202a-\\u202e\\u2060-\\u2064\\u2066-\\u206f\\u3164\\uffa0\\ufeff';
const IN_TEXT = new RegExp(`[${HIDDEN_CHARS}]`, 'g');
// 이름은 한 줄이므로 줄 바꿈과 탭도 (뒤의 확장자가 다음 줄로 밀려 가려지지 않게)
const IN_NAME = new RegExp(`[${HIDDEN_CHARS}\\t\\n\\u2028\\u2029]`, 'g');

const code = (c: string) =>
  `[U+${c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}]`;

/** 화면과 보고서에 보이는 이름·경로: 숨은 문자를 [U+202E]처럼 적음 */
export const shownName = (s: string) => s.replace(IN_NAME, code);

/**
 * 여러 줄일 수 있는 글 (메모, 보고서의 칸, 파일에 적힌 값): 줄 바꿈(윈도우의 CR LF도)과 탭은 그대로
 * 끝에 붙은 0은 칸을 채운 것이라 뺌
 */
export const shownText = (s: string) =>
  s.replace(/\0+$/, '').replace(/\r\n/g, '\n').replace(IN_TEXT, code);
