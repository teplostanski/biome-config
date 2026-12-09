import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { CANCEL_SYMBOL, confirm, select } from '@clack/prompts'
import { beforeEach, expect, onTestFinished, test, vi } from 'vitest'
import { addConfig } from '../src/add-config'
import { createTempDir } from './helpers/create-temp-dir'

vi.mock('@clack/prompts', async importOriginal => {
  const actual = await importOriginal<typeof import('@clack/prompts')>()

  return {
    ...actual,
    confirm: vi.fn(),
    select: vi.fn(),
  }
})

beforeEach(() => {
  vi.mocked(confirm).mockReset()
  vi.mocked(select).mockReset()
})

test.each([
  { format: 'json', filename: 'biome.json' },
  { format: 'jsonc', filename: 'biome.jsonc' },
])(
  'creates $filename when no configuration exists and creation is confirmed',
  async ({ format, filename }) => {
    const cwd = await createTempDir()

    const cwdSpy = vi.spyOn(process, 'cwd').mockReturnValue(cwd)

    onTestFinished(() => {
      cwdSpy.mockRestore()
    })

    vi.mocked(confirm).mockResolvedValueOnce(true)
    vi.mocked(select).mockResolvedValueOnce(format)

    await addConfig()

    const entries = await readdir(cwd)

    expect(entries).toEqual([filename])
  },
)

test.each([
  { reason: 'creation is declined', answer: false, format: CANCEL_SYMBOL, selectCalls: 0 },
  { reason: 'creation is cancelled', answer: CANCEL_SYMBOL, format: CANCEL_SYMBOL, selectCalls: 0 },
  { reason: 'format selection is cancelled', answer: true, format: CANCEL_SYMBOL, selectCalls: 1 },
] as const)(
  'does not create a configuration when $reason',
  async ({ answer, format, selectCalls }) => {
    const cwd = await createTempDir()

    const cwdSpy = vi.spyOn(process, 'cwd').mockReturnValue(cwd)

    onTestFinished(() => {
      cwdSpy.mockRestore()
    })

    vi.mocked(confirm).mockResolvedValueOnce(answer)
    vi.mocked(select).mockResolvedValueOnce(format)

    await addConfig()

    const entries = await readdir(cwd)

    expect(entries).toEqual([])
    expect(select).toHaveBeenCalledTimes(selectCalls)
  },
)

test.each(['biome.json', 'biome.jsonc', '.biome.json', '.biome.jsonc'])(
  'adds the preset to an existing %s',
  async filename => {
    const cwd = await createTempDir()

    const cwdSpy = vi.spyOn(process, 'cwd').mockReturnValue(cwd)
    onTestFinished(() => {
      cwdSpy.mockRestore()
    })

    const path = join(cwd, filename)

    await writeFile(path, JSON.stringify({ formatter: { enabled: false } }))

    vi.mocked(confirm).mockResolvedValueOnce(true)

    await addConfig()

    expect(JSON.parse(await readFile(path, 'utf8'))).toEqual({
      formatter: { enabled: false },
      extends: ['@teplostanski/biome-config/configs/base'],
    })
    expect(await readdir(cwd)).toEqual([filename])
    expect(confirm).toHaveBeenCalledTimes(1)
    expect(select).not.toHaveBeenCalled()
  },
)
