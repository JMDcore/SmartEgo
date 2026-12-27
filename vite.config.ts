import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Keep the portable demo self-contained, including both browser icons.
const portableHead: Plugin = {
  name: 'portable-head',
  transformIndexHtml: {
    order: 'pre',
    handler: html => html.replace(/^\s*<link rel="preload"[^>]*>\r?\n/gm, '')
      .replace(/href="(\/src\/icons\/[^"]+\.png)"/g, 'href="$1?inline"'),
  },
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), mode === 'demo' && [portableHead, viteSingleFile()]],
  build: {
    outDir: mode === 'demo' ? 'demo' : 'dist',
    // La demo comparte carpeta con las entregas anteriores del taller.
    emptyOutDir: mode !== 'demo',
  },
}))
