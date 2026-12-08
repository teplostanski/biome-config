import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { CANCEL_SYMBOL, confirm, log } from '@clack/prompts'
import { parse } from 'jsonc-parser'
import { beforeEach, expect, onTestFinished, test, vi } from 'vitest'
import { addPreset } from '../src/add-preset'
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
  { name: 'missing extends', initial: {}, expected: [] },
  { name: 'null extends', initial: { extends: null }, expected: [] },
  {
    name: 'string extends',
    initial: { extends: './shared.json' },
    expected: ['./shared.json'],
  },
  {
    name: 'array extends',
    initial: { extends: ['./shared.json'] },
    expected: ['./shared.json'],
  },
])('adds the preset with $name', async ({ initial, expected }) => {
  const cwd = await createTempDir()

  const originalConfig = {
    ...initial,
    formatter: { enabled: false },
  }

  const originalContent = `${JSON.stringify(originalConfig, null, 2)}\n`

  await writeFile(join(cwd, 'biome.json'), originalContent, { encoding: 'utf8' })

  vi.mocked(confirm).mockResolvedValueOnce(true)

  await addPreset(cwd, 'biome.json')

  const content = await readFile(join(cwd, 'biome.json'), { encoding: 'utf8' })
  const config = JSON.parse(content)

  expect(config).toEqual({
    extends: [...expected, '@teplostanski/biome-config/configs/base'],
    formatter: { enabled: false },
  })
})

test.each([
  { reason: 'declined', answer: false },
  { reason: 'cancelled', answer: CANCEL_SYMBOL },
] as const)(
  'does not modify the configuration when confirmation is $reason',
  async ({ answer }) => {
    const cwd = await createTempDir()

    const originalContent = '{"formatter":{"enabled":false}}\n'

    await writeFile(join(cwd, 'biome.json'), originalContent, { encoding: 'utf8' })

    vi.mocked(confirm).mockResolvedValueOnce(answer)

    await addPreset(cwd, 'biome.json')

    const content = await readFile(join(cwd, 'biome.json'), { encoding: 'utf8' })

    expect(content).toBe(originalContent)
  },
)

test('does not prompt or modify the configuration when the preset is already included', async () => {
  const cwd = await createTempDir()

  const originalContent = '{"extends": ["@teplostanski/biome-config/configs/base"]}\n'

  await writeFile(join(cwd, 'biome.json'), originalContent, { encoding: 'utf8' })

  await addPreset(cwd, 'biome.json')

  const content = await readFile(join(cwd, 'biome.json'), { encoding: 'utf8' })

  expect(content).toBe(originalContent)
  expect(confirm).not.toHaveBeenCalled()
})

test('does not prompt or modify the configuration when it extends the project root', async () => {
  const cwd = await createTempDir()
  const warnSpy = vi.spyOn(log, 'warn').mockImplementation(() => {})

  onTestFinished(() => {
    warnSpy.mockRestore()
  })

  const originalContent = '{"extends":"//"}\n'

  await writeFile(join(cwd, 'biome.json'), originalContent, { encoding: 'utf8' })

  await addPreset(cwd, 'biome.json')

  const content = await readFile(join(cwd, 'biome.json'), { encoding: 'utf8' })

  expect(content).toBe(originalContent)
  expect(confirm).not.toHaveBeenCalled()
  expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('inherits the project root'))
})

test.each([
  {
    name: 'invalid syntax',
    content: '{"extends": }',
    error: 'Invalid configuration syntax',
  },
  {
    name: 'null document',
    content: 'null',
    error: 'Expected a configuration object',
  },
  {
    name: 'array document',
    content: '[]',
    error: 'Expected a configuration object',
  },
  {
    name: 'primitive document',
    content: '42',
    error: 'Expected a configuration object',
  },
  {
    name: 'invalid extends type',
    content: '{"extends":42}',
    error: 'Expected extends to be',
  },
  {
    name: 'non-string array element',
    content: '{"extends":["./shared.json",42]}',
    error: 'Expected extends to be',
  },
])('rejects $name without modifying the file', async ({ content, error }) => {
  const cwd = await createTempDir()
  const path = join(cwd, 'biome.json')

  await writeFile(path, content)

  await expect(addPreset(cwd, 'biome.json')).rejects.toThrow(error)

  expect(await readFile(path, 'utf8')).toBe(content)
  expect(confirm).not.toHaveBeenCalled()
})

test('preserves JSONC comments and existing settings', async () => {
  const cwd = await createTempDir()
  const path = join(cwd, 'biome.jsonc')

  await writeFile(
    path,
    `{
    // Keep this comment
    "formatter": { "enabled": false },
    "extends": ["./shared.json",],
  }`,
  )

  vi.mocked(confirm).mockResolvedValueOnce(true)

  await addPreset(cwd, 'biome.jsonc')

  const content = await readFile(path, 'utf8')

  expect(content).toContain('// Keep this comment')
  expect(parse(content)).toEqual({
    formatter: { enabled: false },
    extends: ['./shared.json', '@teplostanski/biome-config/configs/base'],
  })
})

test('uses the supplied confirmation message', async () => {
  const cwd = await createTempDir()
  await writeFile(join(cwd, 'biome.json'), '{}')

  vi.mocked(confirm).mockResolvedValueOnce(false)

  await addPreset(cwd, 'biome.json', 'Custom confirmation')

  expect(confirm).toHaveBeenCalledExactlyOnceWith({
    message: 'Custom confirmation',
    initialValue: true,
  })
})
