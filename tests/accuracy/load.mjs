/** ICE의 해석 코드를 화면 없이 부를 수 있게 묶어서 돌려줌 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const ENTRY = '\0ice';

/** 모듈들이 내놓는 것을 모두 (예: '@/workers/disk/image') */
export async function load(modules) {
  const { output } = await build({
    root,
    configFile: false,
    logLevel: 'error',
    resolve: { alias: { '@': join(root, 'src') } },
    plugins: [
      {
        name: 'ice-entry',
        resolveId: (id) => (id === ENTRY ? id : undefined),
        load: (id) =>
          id === ENTRY
            ? modules.map((m) => `export * from '${m}';`).join('\n')
            : undefined,
      },
    ],
    publicDir: false,
    build: {
      write: false,
      minify: false,
      target: 'node22',
      rollupOptions: {
        input: ENTRY,
        preserveEntrySignatures: 'strict',
        output: { format: 'es' },
      },
    },
  });
  return import(
    `data:text/javascript;base64,${Buffer.from(output[0].code).toString('base64')}`
  );
}
