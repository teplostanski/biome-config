import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { onTestFinished } from 'vitest'

export const createTempDir = async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'biome-config-test-'))

  onTestFinished(async () => {
    await rm(cwd, { recursive: true, force: true })
  })

  return cwd
}
