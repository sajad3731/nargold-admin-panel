import path from 'path';
import checker from 'vite-plugin-checker';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';

// ----------------------------------------------------------------------

const PORT = 8080;

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    // Dev-only: the https cert and the type/lint checker are useless in `vite build`
    // (type checking runs in its own `typecheck` CI job) and the checker's extra
    // tsc + eslint pass is what pushes the build over the heap limit in CI.
    ...(command === 'serve'
      ? [
          basicSsl(),
          checker({
            typescript: true,
            eslint: {
              useFlatConfig: true,
              lintCommand: 'eslint "./src/**/*.{js,jsx,ts,tsx}"',
              dev: { logLevel: ['error'] },
            },
            overlay: {
              position: 'tl',
              initialIsOpen: false,
            },
          }),
        ]
      : []),
  ],
  resolve: {
    alias: [
      {
        find: /^@\/(.+)/,
        replacement: path.resolve(process.cwd(), 'src/$1'),
      },
    ],
  },
  server: {
    port: PORT,
    host: true,
  },
  preview: { port: PORT, host: true },
}));
