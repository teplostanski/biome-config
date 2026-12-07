import { addPreset } from './add-preset'
import { createConfig } from './create-config'
import { findConfig } from './find-config'

export const initConfig = async (jsonc: boolean) => {
  const cwd = process.cwd()
  const configName = await findConfig(cwd)

  if (configName) {
    await addPreset(cwd, configName, `${configName} already exists. Add the preset to it instead?`)
    return
  }

  await createConfig(cwd, jsonc)
}
