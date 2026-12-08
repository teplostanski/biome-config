import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { createConfig } from '../src/create-config'
import { createTempDir } from './helpers/create-temp-dir'

test.each([
  { jsonc: false, filename: 'biome.json' },
  { jsonc: true, filename: 'biome.jsonc' },
])('creates $filename with the shared preset', async ({ jsonc, filename }) => {
  const cwd = await createTempDir()

  await createConfig(cwd, jsonc)

  const content = await readFile(join(cwd, filename), { encoding: 'utf8' })
  const config = JSON.parse(content)

  expect(config).toEqual({
    $schema: './node_modules/@biomejs/biome/configuration_schema.json',
    extends: ['@teplostanski/biome-config/configs/base'],
    vcs: {
      enabled: true,
      clientKind: 'git',
      useIgnoreFile: true,
    },
    files: {
      ignoreUnknown: true,
    },
  })
})

test.each([
  { jsonc: false, filename: 'biome.json' },
  { jsonc: true, filename: 'biome.jsonc' },
])('does not overwrite an existing $filename', async ({ jsonc, filename }) => {
  const cwd = await createTempDir()

  const originalContent = '{"formatter":{"enabled":false}}\n'

  await writeFile(join(cwd, filename), originalContent)

  await expect(createConfig(cwd, jsonc)).rejects.toMatchObject({ code: 'EEXIST' })

  const content = await readFile(join(cwd, filename), { encoding: 'utf8' })
  expect(content).toBe(originalContent)
})
