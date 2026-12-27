import { writeFile } from 'node:fs/promises'
import { build } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import react from '@vitejs/plugin-react'

// Keep the simulated controller separate from both the website and its portable demo.
const { output } = await build({
  configFile: false,
  plugins: [react(), viteSingleFile()],
  build: { write: false, rolldownOptions: { input: 'tests/simulador-drift.html' } },
})
const html = output.find(asset => asset.fileName.endsWith('.html'))
await writeFile('docs/Simulador-drift.html', html.source)
