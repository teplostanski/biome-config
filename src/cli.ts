import { defineCommand, runMain } from 'citty'
import { noColorArg, noColorPlugin } from 'citty-plugin-no-color'
import terminalLink from 'terminal-link'
import pkg from '../package.json' with { type: 'json' }
import { addConfig } from './add-config'
import { initConfig } from './init-config'

const packageUrl = 'https://npmx.dev/package/@teplostanski/biome-config'

const add = defineCommand({
  meta: {
    name: 'add',
    description: `Add ${pkg.name} to an existing Biome configuration`,
  },
  args: {
    'no-color': noColorArg(),
  },
  plugins: [noColorPlugin],
  run: addConfig,
})

const init = defineCommand({
  meta: {
    name: 'init',
    description: 'Create a Biome configuration',
  },
  args: {
    jsonc: {
      type: 'boolean',
      description: 'Use biome.jsonc instead of biome.json when creating a configuration',
      default: false,
    },
    'no-color': noColorArg(),
  },
  plugins: [noColorPlugin],
  run: async ({ args }) => {
    await initConfig(args.jsonc)
  },
})

const main = defineCommand({
  meta: {
    name: Object.keys(pkg.bin)[0],
    description: `Set up ${pkg.name}\nSee ${terminalLink(packageUrl, packageUrl, { fallback: false })}`,
    version: pkg.version,
  },
  subCommands: { init, add },
})

runMain(main)
