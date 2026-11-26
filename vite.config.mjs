import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { colorPickerAdapter } from './scripts/color-picker-adapter.mjs';

export default defineConfig({
  plugins: [colorPickerAdapter()],
  resolve: {
    alias: { 'trazo-color-control': fileURLToPath(new URL('./src/ColorControl.tsx', import.meta.url)) },
    dedupe: ['react', 'react-dom'],
  },
  // Adapt the SDK directly in development, while prebundling its nested
  // React entrypoints so the browser never receives CommonJS JSX runtimes.
  optimizeDeps: {
    exclude:['@excalidraw/excalidraw'],
    include:[
      'react','react-dom','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime','react-colorful',
      '@braintree/sanitize-url','@excalidraw/laser-pointer','@radix-ui/react-popover','@radix-ui/react-tabs',
      'browser-fs-access','clsx','es6-promise-pool','fractional-indexing','fuzzy','jotai','jotai-scope',
      'lodash.debounce','lodash.throttle','nanoid','pako','perfect-freehand','png-chunk-text',
      'png-chunks-encode','png-chunks-extract','points-on-curve','roughjs/bin/generator','roughjs/bin/math',
      'roughjs/bin/rough','tunnel-rat',
    ],
  },
});
