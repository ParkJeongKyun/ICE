import { DEFAULT_THEME } from './theme';

/** 그리기 전에 저장한 테마를 적용 (깜빡이지 않게 HTML 머리에 그대로 넣음) */
const THEME = `
  var config = JSON.parse(localStorage.getItem('ice_user_config'));
  var theme = config ? config.theme : '${DEFAULT_THEME}';
  var isDark =
    theme === 'dark' ||
    (theme !== 'light' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', isDark);
`;

const guarded = (code: string) =>
  `(function () { try {${code}} catch (e) {} })();`;

/** 첫 주소(/)면 전에 고른 언어의 페이지로 */
export const THEME_AND_LOCALE_SCRIPT = guarded(`${THEME}
  var locale = localStorage.getItem('user-locale');
  if (
    (locale === 'ko' || locale === 'en') &&
    (window.location.pathname === '/' || window.location.pathname === '')
  ) {
    window.location.replace('/' + locale);
  }
`);

/**
 * 404: 페이지는 /ko/about.html 로 배포되어 /ko/about/ 요청은 404
 * 끝의 슬래시를 잘라 원래 페이지로 이동 (없는 페이지면 슬래시 없는 404로 끝남)
 */
export const NOT_FOUND_SCRIPT = guarded(`${THEME}
  var path = window.location.pathname;
  if (path.endsWith('/') && path.length > 1) {
    window.location.replace(
      path.slice(0, -1) + window.location.search + window.location.hash
    );
  }
`);
