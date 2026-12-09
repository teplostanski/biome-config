import { runCommand, runMain } from 'citty'
import { beforeEach, expect, test, vi } from 'vitest'
import pkg from '../package.json' with { type: 'json' }
import { addConfig } from '../src/add-config'
import { initConfig } from '../src/init-config'

vi.mock('citty', async importOriginal => ({
  ...(await importOriginal<typeof import('citty')>()),
  runMain: vi.fn(),
}))

vi.mock('../src/add-config', () => ({ addConfig: vi.fn() }))
vi.mock('../src/init-config', () => ({ initConfig: vi.fn() }))

await import('../src/cli')

const main = vi.mocked(runMain).mock.calls[0][0]

beforeEach(() => {
  vi.mocked(addConfig).mockReset()
  vi.mocked(initConfig).mockReset()
})

test('registers the package name and version with the CLI entry point', () => {
  expect(main.meta).toMatchObject({
    name: 'biome-config',
    version: pkg.version,
  })
})

test.each([
  { rawArgs: ['init'], jsonc: false },
  { rawArgs: ['init', '--jsonc'], jsonc: true },
  { rawArgs: ['init', '--no-jsonc'], jsonc: false },
])('passes jsonc=$jsonc to initConfig for $rawArgs', async ({ rawArgs, jsonc }) => {
  await runCommand(main, { rawArgs })

  expect(initConfig).toHaveBeenCalledExactlyOnceWith(jsonc)
  expect(addConfig).not.toHaveBeenCalled()
})

test('routes the add command to addConfig', async () => {
  await runCommand(main, { rawArgs: ['add'] })

  expect(addConfig).toHaveBeenCalledTimes(1)
  expect(initConfig).not.toHaveBeenCalled()
})
