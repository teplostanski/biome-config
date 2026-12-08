import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { findConfig } from '../src/find-config'
import { createTempDir } from './helpers/create-temp-dir'

test('returns undefined when no configuration exists', async () => {
  const cwd = await createTempDir()
  const found = await findConfig(cwd)

  expect(found).toBeUndefined()
})

test.each(['biome.json', 'biome.jsonc', '.biome.json', '.biome.jsonc'])(
  'finds %s',
  async filename => {
    const cwd = await createTempDir()

    await writeFile(join(cwd, filename), '{}')

    const found = await findConfig(cwd)

    expect(found).toBe(filename)
  },
)

test.each([
  {
    files: ['.biome.jsonc', '.biome.json', 'biome.jsonc', 'biome.json'],
    expected: 'biome.json',
  },
  {
    files: ['.biome.jsonc', '.biome.json', 'biome.jsonc'],
    expected: 'biome.jsonc',
  },
  {
    files: ['.biome.jsonc', '.biome.json'],
    expected: '.biome.json',
  },
])('prefers $expected when multiple configurations exist', async ({ files, expected }) => {
  const cwd = await createTempDir()

  for (const filename of files) {
    await writeFile(join(cwd, filename), '{}')
  }

  const found = await findConfig(cwd)

  expect(found).toBe(expected)
})
