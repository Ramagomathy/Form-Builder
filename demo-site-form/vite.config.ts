import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react()
  ],
  build: {
    commonjsOptions: {
      include: [/node_modules/],
      transformMixedEsModules: true
    },
    rollupOptions: {
      output: {
        format: 'es'
      }
      // form-builder-sdk is intentionally NOT external: it is a local
      // `file:` dependency and must be bundled, or the built output ends up
      // with a bare import specifier the browser cannot resolve.
    }
  },
})
