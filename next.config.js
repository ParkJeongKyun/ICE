const createNextIntlPlugin = require('next-intl/plugin');
const withNextIntl = createNextIntlPlugin('./src/locales/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export', // 정적 배포 모드 유지

  // E2E 테스트 빌드가 실행 중인 dev 서버의 .next와 겹치지 않도록 분리 가능
  distDir: process.env.NEXT_DIST_DIR || '.next',

  images: {
    unoptimized: true, // GitHub Pages는 이미지 최적화 서버가 없으므로 필수
  },

  // 저작권 표시의 연도: 브라우저에서 계산하면 해가 바뀐 뒤 만들어 둔 페이지와 달라져 오류가 남
  env: { BUILD_YEAR: String(new Date().getFullYear()) },

  basePath: '',

  compiler: {
    styledComponents: true,
    removeConsole: process.env.NODE_ENV === 'production',
  },

  webpack: (config) => {
    config.module.rules.push({
      test: /\.wasm$/,
      // new URL('….wasm', import.meta.url)은 파일 주소로 (YARA 엔진)
      dependency: { not: ['url'] },
      type: 'webassembly/async',
    });

    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };

    return config;
  },
};

module.exports = withNextIntl(nextConfig);
