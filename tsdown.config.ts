import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: {
    cli: 'src/cli.ts',
  },
  format: 'esm',
  platform: 'node',
  outDir: 'dist',
  fixedExtension: true,
  dts: false,
  exports: false,
  clean: true,
  banner: '#!/usr/bin/env node',
})
