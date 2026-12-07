import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { log } from '@clack/prompts'
import pc from 'picocolors'
import { presetName } from './constants'

export const createConfig = async (cwd: string, jsonc: boolean) => {
  const newConfigName = jsonc ? 'biome.jsonc' : 'biome.json'
  const newConfigPath = join(cwd, newConfigName)

  const newConfig = {
    $schema: './node_modules/@biomejs/biome/configuration_schema.json',
    extends: [presetName],
    vcs: {
      enabled: true,
      clientKind: 'git',
      useIgnoreFile: true,
    },
    files: {
      ignoreUnknown: true,
    },
  } as const

  const newContent = `${JSON.stringify(newConfig, null, 2)}\n`

  await writeFile(newConfigPath, newContent, {
    encoding: 'utf8',
    flag: 'wx',
  })

  log.success(`Created ${pc.cyan(newConfigName)}`)
}
