import { defineConfig } from 'localbadge'

export default defineConfig({
  outputDir: 'badges',
  coverage: {
    fileName: 'coverage',
    badge: {
      label: 'coverage',
      color: 'brightgreen',
      labelColor: 'black',
      style: 'flat',
    },
  },
})
