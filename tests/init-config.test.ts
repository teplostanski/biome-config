import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { confirm } from '@clack/prompts'
import { beforeEach, expect, onTestFinished, test, vi } from 'vitest'
import { initConfig } from '../src/init-config'
import { createTempDir } from './helpers/create-temp-dir'

vi.mock('@clack/prompts', async importOriginal => {
  const actual = await importOriginal<typeof import('@clack/prompts')>()

  return {
    ...actual,
    confirm: vi.fn(),
  }
})

beforeEach(() => {
  vi.mocked(confirm).mockReset()
})

test.each([
  { jsonc: false, filename: 'biome.json' },
  { jsonc: true, filename: 'biome.jsonc' },
])('creates $filename in the current working directory', async ({ jsonc, filename }) => {
  const cwd = await createTempDir()

  const cwdSpy = vi.spyOn(process, 'cwd').mockReturnValue(cwd)

  onTestFinished(() => {
    cwdSpy.mockRestore()
  })

  await initConfig(jsonc)

  const entries = await readdir(cwd)

  expect(entries).toEqual([filename])
})

test('offers to add the preset to an existing configuration instead of creating a new one', async () => {
  const cwd = await createTempDir()
  const filename = 'biome.jsonc'
  const content = '{}\n'

  const cwdSpy = vi.spyOn(process, 'cwd').mockReturnValue(cwd)

  onTestFinished(() => {
    cwdSpy.mockRestore()
  })

  await writeFile(join(cwd, filename), content, { encoding: 'utf8' })

  vi.mocked(confirm).mockResolvedValueOnce(false)

  await initConfig(false)

  expect(confirm).toHaveBeenCalledExactlyOnceWith({
    message: 'biome.jsonc already exists. Add the preset to it instead?',
    initialValue: true,
  })

  const entries = await readdir(cwd)
  const config = await readFile(join(cwd, filename), { encoding: 'utf8' })

  expect(entries).toEqual([filename])
  expect(config).toEqual(content)
})
