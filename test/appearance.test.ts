import { describe, expect, it } from 'vitest'
import {
  isActiveRule,
  parseAppearance,
  patternMatches,
  resolveAppearance,
  ruleSignature,
  sanitizeColor,
  type AppearanceConfig,
  type AppearanceRule,
} from '../src/client/appearance.js'
import { badgeInnerHTML } from '../src/client/logos.js'

function rule(overrides: Partial<AppearanceRule> = {}): AppearanceRule {
  return {
    id: 'rule-1',
    provider: '',
    model: '',
    icon: { kind: 'auto' },
    color: null,
    ...overrides,
  }
}

function config(...rules: AppearanceRule[]): AppearanceConfig {
  return { version: 1, rules }
}

describe('pattern matching', () => {
  it('treats an empty pattern as match-all', () => {
    expect(patternMatches('', 'deepseek')).toBe(true)
    expect(patternMatches('  ', 'deepseek')).toBe(true)
  })

  it('matches exact and wildcard provider/model patterns case-insensitively', () => {
    expect(patternMatches('deepseek', 'DeepSeek')).toBe(true)
    expect(patternMatches('opencode*', 'opencode-go')).toBe(true)
    expect(patternMatches('gpt-?', 'gpt-5')).toBe(true)
    expect(patternMatches('claude*', 'gpt-5')).toBe(false)
  })

  it('matches the normalized identity when the route carries a scope or dsh- prefix', () => {
    expect(patternMatches('magpie-connect', 'dsh-magpie-connect')).toBe(true)
    expect(patternMatches('@acme/deepseek', 'deepseek')).toBe(true)
    expect(patternMatches('dsh-*', 'dsh-magpie-connect')).toBe(true)
    expect(patternMatches('dsh-*', 'openai')).toBe(false)
  })
})

describe('rule resolution', () => {
  it('uses the first active matching rule and skips incomplete ones', () => {
    const incomplete = rule({ id: 'incomplete', provider: 'deepseek', color: null })
    const first = rule({ id: 'first', provider: 'deepseek', color: '#ff0000' })
    const second = rule({ id: 'second', provider: '', color: '#00ff00' })
    const resolved = resolveAppearance('deepseek', 'deepseek-v4', config(incomplete, first, second))
    expect(resolved?.id).toBe('first')
    expect(isActiveRule(incomplete)).toBe(false)
  })

  it('falls back to a broader rule by model', () => {
    const modelOnly = rule({ id: 'model', model: 'gpt-*', color: '#123456' })
    const resolved = resolveAppearance('codex', 'gpt-5', config(modelOnly))
    expect(resolved?.id).toBe('model')
    expect(resolveAppearance('codex', 'other', config(modelOnly))).toBeUndefined()
  })

  it('matches a model id and a catalog display name', () => {
    const displayName = rule({ id: 'display', model: 'DS-4.1F-Official', color: '#ffa629' })
    const provider = 'deepseek-official'
    const model = 'deepseek-v4.1-flash-1214-official'
    expect(resolveAppearance(provider, model, config(displayName))).toBeUndefined()
    expect(resolveAppearance(provider, model, config(displayName), { modelName: 'DS-4.1F-Official' })?.id).toBe('display')
    expect(resolveAppearance(provider, model, config(displayName), { modelName: 'other' })).toBeUndefined()
  })

  it('matches a provider display name when given aliases', () => {
    const byProviderName = rule({ id: 'provider-name', provider: 'DeepSeek 官方', color: '#ffa629' })
    expect(resolveAppearance('deepseek-official', 'x', config(byProviderName))).toBeUndefined()
    expect(resolveAppearance('deepseek-official', 'x', config(byProviderName), { providerName: 'DeepSeek 官方' })?.id).toBe('provider-name')
  })

  it('signature changes when the icon or color changes', () => {
    const base = rule({ icon: { kind: 'brand', brand: 'deepseek' }, color: '#ff0000' })
    const otherColor = { ...base, color: '#00ff00' }
    const otherIcon = { ...base, icon: { kind: 'brand', brand: 'openai' } as const }
    expect(ruleSignature(base)).not.toBe(ruleSignature(otherColor))
    expect(ruleSignature(base)).not.toBe(ruleSignature(otherIcon))
    expect(ruleSignature(undefined)).toBe('')
  })
})

describe('appearance document validation', () => {
  it('normalizes short hex colors and rejects non-hex values', () => {
    expect(sanitizeColor(' #AbC ')).toBe('#aabbcc')
    expect(sanitizeColor('#11223344')).toBe('#11223344')
    expect(sanitizeColor('red')).toBeNull()
    expect(sanitizeColor('url(javascript:alert(1))')).toBeNull()
  })

  it('drops unknown brands and invalid colors while keeping incomplete rules', () => {
    const parsed = parseAppearance({
      version: 1,
      rules: [
        { id: 'a', provider: 'deepseek', icon: { kind: 'auto' }, color: '#fff' },
        { id: 'b', provider: 'deepseek', icon: { kind: 'brand', brand: 'not-a-brand' }, color: '#fff' },
        { id: 'c', provider: 'deepseek', icon: { kind: 'auto' }, color: 'red' },
        { id: 'd', provider: 'deepseek', icon: { kind: 'svg', svg: '<svg viewBox="0 0 1 1"></svg>' }, color: null },
      ],
    }, (svg) => svg)
    expect(parsed.rules.map((entry) => entry.id)).toEqual(['a', 'c', 'd'])
    expect(parsed.rules[0]?.color).toBe('#ffffff')
    // The invalid color on rule `c` is ignored, leaving an inactive rule.
    expect(parsed.rules[1]?.color).toBeNull()
  })

  it('keeps a freshly added incomplete rule and deduplicates ids', () => {
    const parsed = parseAppearance({
      rules: [
        { id: 'same', provider: '', icon: { kind: 'auto' }, color: null },
        { id: 'same', provider: 'x', icon: { kind: 'auto' }, color: '#000' },
      ],
    })
    expect(parsed.rules).toHaveLength(2)
    expect(parsed.rules[0]?.id).not.toBe(parsed.rules[1]?.id)
  })

  it('returns an empty document for malformed input', () => {
    expect(parseAppearance(null).rules).toEqual([])
    expect(parseAppearance({ rules: 'nope' }).rules).toEqual([])
  })
})

describe('custom badge rendering', () => {
  it('replaces the automatic brand with a chosen brand icon', () => {
    const html = badgeInnerHTML('unknown-route', 'unknown-model', rule({
      icon: { kind: 'brand', brand: 'openai' },
    }))
    expect(html).toContain('<title>OpenAI</title>')
  })

  it('tints the chosen brand when a color is set', () => {
    const html = badgeInnerHTML('', '', rule({
      icon: { kind: 'brand', brand: 'openai' },
      color: '#ff0000',
    }))
    expect(html).toContain('data-tinted="true"')
    expect(html).toContain('background-color:#ff0000')
    expect(html).toContain('mask-image:url(')
  })

  it('renders an uploaded SVG and tints it only when a color is set', () => {
    const svg = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>'
    const plain = badgeInnerHTML('', '', rule({ icon: { kind: 'svg', svg } }))
    expect(plain).toContain('<circle cx="12" cy="12" r="10"/>')
    expect(plain).not.toContain('data-tinted')
    const tinted = badgeInnerHTML('', '', rule({ icon: { kind: 'svg', svg }, color: '#00ff00' }))
    expect(tinted).toContain('data-tinted="true"')
    expect(tinted).toContain('background-color:#00ff00')
  })

  it('tints every layer of an automatic composite badge', () => {
    const html = badgeInnerHTML('magpie', 'opencode-go/deepseek-v4', rule({ color: '#ff0000' }))
    expect(html).toContain('data-composite')
    expect((html.match(/data-tinted="true"/g) ?? []).length).toBe(3)
  })

  it('keeps the original behavior when there is no rule', () => {
    expect(badgeInnerHTML('deepseek-official', 'deepseek-v4')).toBe(
      badgeInnerHTML('deepseek-official', 'deepseek-v4', null),
    )
  })

  it('colors the fallback letter badge instead of leaving it neutral', () => {
    const html = badgeInnerHTML('unknown-route', 'mystery-model', rule({ color: '#000000' }))
    expect(html).toContain('background:#000000')
    expect(html).toContain('color:#ffffff')
  })
})
