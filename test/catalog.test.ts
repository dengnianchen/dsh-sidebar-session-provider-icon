import { describe, expect, it } from 'vitest'
import { aliasesFromCatalog, catalogSuggestions, isCatalogRoute, type CatalogProviderGroup } from '../src/client/catalog.js'

const groups: CatalogProviderGroup[] = [
  {
    id: 'deepseek-official',
    name: 'DeepSeek 官方',
    models: [
      { id: 'deepseek-v4.1-flash-1214-official', name: 'DS-4.1F-Official' },
      { id: 'same-name', name: 'same-name' },
    ],
  },
  {
    id: 'agent-center',
    name: 'Agent Center',
    models: [{ id: 'DeepSeek-V4.1-Flash-1214', name: 'DS-4.1F-1214-AC' }],
  },
]

describe('catalog aliases', () => {
  it('returns provider and model display names for a known pair', () => {
    expect(aliasesFromCatalog('deepseek-official', 'deepseek-v4.1-flash-1214-official', groups)).toEqual({
      providerName: 'DeepSeek 官方',
      modelName: 'DS-4.1F-Official',
    })
  })

  it('matches ids case-insensitively and omits unknown dimensions', () => {
    expect(aliasesFromCatalog('DEEPSEEK-OFFICIAL', 'DEEPSEEK-V4.1-FLASH-1214-OFFICIAL', groups)).toEqual({
      providerName: 'DeepSeek 官方',
      modelName: 'DS-4.1F-Official',
    })
    expect(aliasesFromCatalog('deepseek-official', 'missing', groups)).toEqual({ providerName: 'DeepSeek 官方' })
    expect(aliasesFromCatalog('missing', 'x', groups)).toBeUndefined()
    expect(aliasesFromCatalog('deepseek-official', 'x', [])).toBeUndefined()
  })
})

describe('settings suggestions', () => {
  it('offers both ids and display names for providers and models', () => {
    const suggestions = catalogSuggestions(groups)
    expect(suggestions.providers).toContainEqual({ value: 'deepseek-official', label: 'DeepSeek 官方' })
    expect(suggestions.providers).toContainEqual({ value: 'DeepSeek 官方', label: 'deepseek-official' })
    expect(suggestions.models).toContainEqual({ value: 'deepseek-v4.1-flash-1214-official', label: 'DS-4.1F-Official' })
    expect(suggestions.models).toContainEqual({ value: 'DS-4.1F-1214-AC', label: 'DeepSeek-V4.1-Flash-1214' })
    // A display name identical to the id is not duplicated.
    expect(suggestions.models.filter((item) => item.value === 'same-name')).toHaveLength(1)
  })
})

describe('model route validity', () => {
  it('checks the exact provider/model pair in the catalog', () => {
    expect(isCatalogRoute('deepseek-official', 'deepseek-v4.1-flash-1214-official', groups)).toBe(true)
    expect(isCatalogRoute('deepseek-official', 'missing-model', groups)).toBe(false)
    expect(isCatalogRoute('agent-center', 'deepseek-v4.1-flash-1214-official', groups)).toBe(false)
    expect(isCatalogRoute('deepseek-official', 'x', [])).toBe(false)
  })
})
