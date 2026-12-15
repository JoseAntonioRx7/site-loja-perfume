import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { port: 5175, host: true },
  preview: { port: 4175 },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1200,
    rolldownOptions: {
      output: {
        // Bibliotecas em chunks próprios: a cena 3D só baixa three quando necessário.
        codeSplitting: {
          groups: [
            // React primeiro e com prioridade: evita que o núcleo do React vá parar no chunk do three.
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 30 },
            { name: 'motion', test: /node_modules[\\/](gsap|lenis)[\\/]/, priority: 20 },
            { name: 'three', test: /node_modules[\\/](three|@react-three|three-stdlib|troika|maath|meshline|camera-controls|zustand|its-fine|suspend-react|react-reconciler|react-use-measure|use-sync-external-store)/, priority: 10 },
          ],
        },
      },
    },
  },
})
