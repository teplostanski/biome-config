import { confirm, isCancel, log, select } from '@clack/prompts'
import { addPreset } from './add-preset'
import { createConfig } from './create-config'
import { findConfig } from './find-config'

export const addConfig = async () => {
  const cwd = process.cwd()
  const configName = await findConfig(cwd)

  if (configName) {
    await addPreset(cwd, configName)
    return
  }

  const shouldCreate = await confirm({
    message: 'No Biome configuration found. Create one?',
    initialValue: true,
  })

  if (isCancel(shouldCreate) || !shouldCreate) {
    log.info('Cancelled')
    return
  }

  const format = await select({
    message: 'Choose a configuration format',
    options: [
      { value: 'json', label: 'JSON (biome.json)' },
      { value: 'jsonc', label: 'JSONC (biome.jsonc)' },
    ],
  })

  if (isCancel(format)) {
    log.info('Cancelled')
    return
  }

  await createConfig(cwd, format === 'jsonc')
}
