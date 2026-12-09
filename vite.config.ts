import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { createRequire } from 'module';

const src = path.resolve(__dirname, 'src');
const da = path.join(src, 'mock-da');
// react-pdf pins its own pdfjs-dist; a worker from any other version fails to open a PDF.
const fromReactPdf = createRequire(createRequire(import.meta.url).resolve('react-pdf'));
const pdfWorker = fromReactPdf.resolve('pdfjs-dist/build/pdf.worker.min.mjs');

// Changes on every dev-server start; the mock AI-token balance resets when it differs.
const serverSession = String(Date.now());

export default defineConfig({
  define: { __SERVER_SESSION__: JSON.stringify(serverSession) },
  base: './',
  plugins: [react(), tailwindcss()],
  // SuperDoc (the template editor) lazy-loads its own chunks; pre-bundling breaks them.
  optimizeDeps: { exclude: ['superdoc'] },
  resolve: {
    alias: [
      { find: 'pdfjs-dist/build/pdf.worker.min.mjs', replacement: pdfWorker },
      { find: '@da/features/templates/types', replacement: path.join(da, 'types.ts') },
      { find: '@da/features/templates/api/templates-api', replacement: path.join(da, 'templates-api.ts') },
      { find: '@da/features/drafting/api/doc-types-api', replacement: path.join(da, 'doc-types-api.ts') },
      { find: '@da/features/drafting/api/docx-api', replacement: path.join(da, 'docx-api.ts') },
      { find: '@da/lib/api-client', replacement: path.join(da, 'api-client.ts') },
      { find: '@da/lib/query-keys', replacement: path.join(da, 'query-keys.ts') },
      { find: /^@business-control-ui\/(ui|document-actions|word-editor)$/, replacement: path.join(src, 'packages/$1/index.ts') },
      { find: /^@business-control-ui\/word-editor\/style\.css$/, replacement: path.join(src, 'packages/word-editor/style.css') },
      { find: /^@business-control-ui\/(ui|document-actions|word-editor)\/(.*)$/, replacement: path.join(src, 'packages/$1/$2') },
      { find: /^@\//, replacement: `${src}/` },
    ],
  },
});
