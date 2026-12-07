import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { confirm, isCancel, log } from '@clack/prompts'
import { applyEdits, modify, type ParseError, parse } from 'jsonc-parser'
import pc from 'picocolors'
import { presetName } from './constants'

export const addPreset = async (cwd: string, configName: string, confirmationMessage?: string) => {
  const configPath = join(cwd, configName)
  const content = await readFile(configPath, { encoding: 'utf8' })

  const errors: ParseError[] = []

  const config: unknown = parse(content, errors, {
    allowTrailingComma: true,
  })

  if (errors.length > 0) {
    throw new Error(`Invalid configuration syntax in ${pc.cyan(configName)}`)
  }

  if (typeof config !== 'object' || config === null || Array.isArray(config)) {
    throw new Error(`Expected a configuration object in ${pc.cyan(configName)}`)
  }

  const existingExtends = 'extends' in config ? config.extends : undefined

  if (existingExtends === '//') {
    log.warn(
      `${pc.cyan(configName)} inherits the project root via extends: "//".\nAdd ${pc.blue(presetName)} to the root configuration instead.`,
    )
    return
  }

  let presets: string[]

  if (existingExtends === undefined || existingExtends === null) {
    presets = []
  } else if (typeof existingExtends === 'string') {
    presets = [existingExtends]
  } else if (
    Array.isArray(existingExtends) &&
    existingExtends.every(value => typeof value === 'string')
  ) {
    presets = existingExtends
  } else {
    throw new Error(
      `Expected extends to be a string, an array of strings, or null in ${pc.cyan(configName)}`,
    )
  }

  if (presets.includes(presetName)) {
    log.info(`${pc.cyan(configName)} already extends ${pc.blue(presetName)}. Nothing to change.`)
    return
  }

  const shouldAdd = await confirm({
    message: confirmationMessage ?? `Add ${pc.blue(presetName)} to ${pc.cyan(configName)}?`,
    initialValue: true,
  })

  if (isCancel(shouldAdd) || !shouldAdd) {
    log.info('Cancelled')
    return
  }

  const updatedPresets = [...presets, presetName]
  const edits = modify(content, ['extends'], updatedPresets, {})
  const updatedContent = applyEdits(content, edits)

  await writeFile(configPath, updatedContent, 'utf8')

  log.success(`Updated ${pc.cyan(configName)}`)
}
