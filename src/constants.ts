import pkg from '../package.json' with { type: 'json' }

export const configNames = ['biome.json', 'biome.jsonc', '.biome.json', '.biome.jsonc'] as const

export const presetName = `${pkg.name}/configs/base`
