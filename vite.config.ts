import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(({ command }) => ({
  plugins: [vue()],
  // Vue's ESM browser build checks process.env.NODE_ENV. The literal must be
  // replaced at build time: a Tavern page is a plain browser context and has
  // no Node `process` global. Only inject this for production builds, not for
  // Vitest's node-based architecture tests.
  ...(command === 'build'
    ? { define: { 'process.env.NODE_ENV': JSON.stringify('production') } }
    : {}),
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: () => 'index.js',
    },
    rollupOptions: {
      output: {
        assetFileNames: assetInfo =>
          assetInfo.name?.endsWith('.css') ? 'index.css' : 'assets/[name][extname]',
      },
    },
  },
  test: {
    environment: 'happy-dom',
    include: ['tests/**/*.test.ts'],
  },
}));
