import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  platform: 'neutral', 
  external: ['axios'],
  splitting: false,
  treeshake: true,
  esbuildOptions(options) {
    options.mainFields = ['module', 'main'];
  },
});