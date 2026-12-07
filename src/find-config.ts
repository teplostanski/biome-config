import { readdir } from 'node:fs/promises'
import { configNames } from './constants'

export const findConfig = async (cwd: string) => {
  const entries = await readdir(cwd)
  const foundConfigs = configNames.filter(name => entries.includes(name))
  return foundConfigs[0]
}
