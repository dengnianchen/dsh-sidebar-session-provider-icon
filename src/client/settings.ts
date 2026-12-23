/**
 * Settings → 会话图标: edit the ordered appearance rules that override the
 * automatic provider/model badge icon and color. Renders with plain React DOM
 * (owned by the module loader) and host theme tokens only.
 *
 * @module dsh-sidebar-session-provider-icon/client/settings
 */
import * as React from 'react'
import {
  MAX_CUSTOM_SVG_BYTES,
  loadAppearance,
  newRuleId,
  sanitizeColor,
  sanitizeSvg,
  saveAppearance,
  subscribeAppearance,
  type AppearanceConfig,
  type AppearanceRule,
  type IconChoice,
} from './appearance.js'
import { BRAND_KEYS, BRAND_LABELS, badgeInnerHTML, type BrandKey } from './logos.js'
import { catalogSuggestions, type CatalogProviderGroup } from './catalog.js'

/** Locale namespace used by the settings section. */
export const NS = 'sidebar-session-provider-icon'

export const zh: Record<string, string> = {
  nav: '会话图标',
  intro: '按提供方或模型匹配，为侧栏会话徽标指定图标与颜色。提供方和模型可填路由 ID 或模型选择器里显示的名称，支持 * 通配；规则自上而下匹配，先命中先用；都留空时匹配所有会话。',
  add: '新增规则',
  empty: '还没有自定义规则，所有会话继续使用自动识别的品牌图标。',
  provider: '提供方',
  providerPh: '如 deepseek、opencode*；留空匹配任意',
  model: '模型',
  modelPh: '如 deepseek-*、gpt-5；留空匹配任意',
  icon: '图标',
  iconAuto: '自动（跟随识别）',
  iconCustom: '自定义 SVG（已上传）',
  iconUpload: '上传 SVG 图标',
  iconReplace: '替换 SVG',
  iconRemove: '改用自动图标',
  svgHint: '仅支持 SVG，最大 32 KB；脚本、事件和外部引用会被移除。',
  color: '颜色',
  colorAuto: '跟随图标原色',
  colorClear: '清除颜色',
  preview: '预览',
  previewAuto: '自动识别示例',
  up: '上移',
  down: '下移',
  remove: '删除',
  reset: '清空全部规则',
  confirmReset: '确定清空全部自定义图标规则吗？',
  invalidSvg: '无法读取这个 SVG 文件（需为有效的 SVG，且不超过 32 KB）',
  storeHint: '修改会立即生效，并保存在当前浏览器中。',
  matchAll: '匹配全部',
  noColor: '原色',
  noModel: '未选择模型',
  invalidModel: '模型不可用：{provider} · {model}',
}

export const en: Record<string, string> = {
  nav: 'Session icons',
  intro: 'Override the sidebar badge icon and color by provider or model. Match either the route id or the name shown in the model picker; * is a wildcard. Rules match top to bottom, first hit wins; leaving both provider and model empty matches every session.',
  add: 'Add rule',
  empty: 'No custom rules yet. Every session keeps the automatically recognized brand icon.',
  provider: 'Provider',
  providerPh: 'e.g. deepseek, opencode*; empty matches any',
  model: 'Model',
  modelPh: 'e.g. deepseek-*, gpt-5; empty matches any',
  icon: 'Icon',
  iconAuto: 'Auto (recognized brand)',
  iconCustom: 'Custom SVG (uploaded)',
  iconUpload: 'Upload SVG icon',
  iconReplace: 'Replace SVG',
  iconRemove: 'Use auto icon',
  svgHint: 'SVG only, up to 32 KB. Scripts, event handlers and external references are removed.',
  color: 'Color',
  colorAuto: 'Keep icon colors',
  colorClear: 'Clear color',
  preview: 'Preview',
  previewAuto: 'Auto example',
  up: 'Move up',
  down: 'Move down',
  remove: 'Remove',
  reset: 'Clear all rules',
  confirmReset: 'Clear every custom icon rule?',
  invalidSvg: 'Could not read this SVG file (must be valid SVG no larger than 32 KB)',
  storeHint: 'Changes apply immediately and are stored in this browser.',
  matchAll: 'Matches all',
  noColor: 'Original',
  noModel: 'No model selected',
  invalidModel: 'Model unavailable: {provider} · {model}',
}

const CSS = `
.dspi-page{display:flex;flex-direction:column;gap:12px;width:100%;min-width:0;color:var(--dsw-alias-label-primary)}
.dspi-intro{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.dspi-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.dspi-button{display:inline-flex;align-items:center;justify-content:center;height:30px;padding:0 12px;border:0.5px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:18px;cursor:pointer}
.dspi-button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}
.dspi-button:disabled{opacity:.45;cursor:default}
.dspi-button[data-variant="primary"]{border-color:transparent;background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground)}
.dspi-button[data-variant="primary"]:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}
.dspi-button[data-tone="danger"]{color:var(--dsw-alias-state-error-primary)}
.dspi-empty{padding:16px;border:0.5px dashed var(--dsw-alias-border-l3);border-radius:10px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.dspi-card{display:flex;flex-direction:column;gap:10px;padding:12px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-layer-1);min-width:0}
.dspi-card-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.dspi-card-title{display:flex;align-items:center;gap:8px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.dspi-preview{display:flex;align-items:center;justify-content:center;width:34px;height:34px;flex:none;border:0.5px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-2)}
.dspi-preview-mark{display:flex;transform:scale(1.75);transform-origin:center}
.dspi-tools{display:flex;align-items:center;flex-wrap:wrap;gap:6px}
.dspi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;min-width:0}
.dspi-field{display:flex;flex-direction:column;gap:4px;min-width:0}
.dspi-label{font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary)}
.dspi-input,.dspi-select{box-sizing:border-box;width:100%;height:32px;padding:0 10px;border:0.5px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:18px}
.dspi-input::placeholder{color:var(--dsw-alias-label-secondary)}
.dspi-input:focus-visible,.dspi-select:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-1px}
.dspi-color-row{display:flex;align-items:center;flex-wrap:wrap;gap:8px;min-width:0}
.dspi-color{width:34px;height:30px;padding:2px;border:0.5px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);cursor:pointer}
.dspi-color-value{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.dspi-file{max-width:100%;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.dspi-hint{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary)}
.dspi-error{font-size:12px;line-height:18px;color:var(--dsw-alias-state-error-primary);min-width:0;overflow-wrap:anywhere}
.dspi-store{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary)}
`

export interface SettingsPageProps {
  /** Locale-bound translator supplied by the settings slot. */
  t?: (key: string) => string
  /** Loads the shared model catalog for provider/model suggestions. */
  catalog?: () => Promise<readonly CatalogProviderGroup[]>
}

const h = React.createElement

function fallbackT(key: string): string {
  return zh[key] ?? key
}

function iconValueOf(icon: IconChoice): string {
  if (icon.kind === 'brand') return `brand:${icon.brand}`
  if (icon.kind === 'svg') return 'custom'
  return 'auto'
}

/** Appearance rule editor rendered in the host Settings shell. */
export function SettingsPage({ t, catalog }: SettingsPageProps): React.ReactElement {
  const tr = typeof t === 'function' ? t : fallbackT
  const [config, setConfig] = React.useState<AppearanceConfig>(() => loadAppearance())
  const [error, setError] = React.useState<string | null>(null)
  const [suggestions, setSuggestions] = React.useState<ReturnType<typeof catalogSuggestions>>({ providers: [], models: [] })

  React.useEffect(() => subscribeAppearance(setConfig), [])

  React.useEffect(() => {
    let alive = true
    if (typeof catalog === 'function') {
      Promise.resolve(catalog())
        .then((groups) => { if (alive) setSuggestions(catalogSuggestions(groups ?? [])) })
        .catch(() => undefined)
    }
    return () => { alive = false }
    // Load once when the page opens; the catalog is shared and rarely changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const mutate = (mutator: (rules: AppearanceRule[]) => AppearanceRule[]): void => {
    const current = loadAppearance()
    saveAppearance({ version: 1, rules: mutator([...current.rules]) })
  }

  const patchRule = (id: string, patch: Partial<AppearanceRule>): void => {
    mutate((rules) => rules.map((rule) => (rule.id === id ? { ...rule, ...patch } : rule)))
  }

  const moveRule = (index: number, delta: -1 | 1): void => {
    mutate((rules) => {
      const target = index + delta
      if (target < 0 || target >= rules.length) return rules
      const copy = [...rules]
      const [item] = copy.splice(index, 1)
      if (item === undefined) return rules
      copy.splice(target, 0, item)
      return copy
    })
  }

  const addRule = (): void => {
    mutate((rules) => [...rules, {
      id: newRuleId(),
      provider: '',
      model: '',
      icon: { kind: 'auto' },
      color: null,
    }])
  }

  const resetRules = (): void => {
    if (typeof window !== 'undefined' && typeof window.confirm === 'function' && !window.confirm(tr('confirmReset'))) return
    saveAppearance({ version: 1, rules: [] })
    setError(null)
  }

  const onUpload = (ruleId: string, event: React.ChangeEvent<HTMLInputElement>): void => {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ''
    if (file === undefined) return
    if (file.size > MAX_CUSTOM_SVG_BYTES) {
      setError(tr('invalidSvg'))
      return
    }
    const reader = typeof file.text === 'function'
      ? file.text()
      : new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result ?? ''))
          reader.onerror = () => reject(reader.error)
          reader.readAsText(file)
        })
    void reader.then((text) => {
      const svg = sanitizeSvg(text)
      if (svg === '') {
        setError(tr('invalidSvg'))
        return
      }
      setError(null)
      patchRule(ruleId, { icon: { kind: 'svg', svg } })
    }).catch(() => setError(tr('invalidSvg')))
  }

  const onIconChange = (rule: AppearanceRule, value: string): void => {
    if (value === 'auto') {
      patchRule(rule.id, { icon: { kind: 'auto' } })
      return
    }
    if (value.startsWith('brand:')) {
      const brand = value.slice('brand:'.length)
      if ((BRAND_KEYS as readonly string[]).includes(brand)) {
        patchRule(rule.id, { icon: { kind: 'brand', brand: brand as BrandKey } })
      }
    }
  }

  const previewHTML = (rule: AppearanceRule): string => {
    if (rule.icon.kind === 'auto') return badgeInnerHTML('deepseek', 'deepseek-v4', rule.color === null ? null : rule)
    return badgeInnerHTML('', '', rule)
  }

  const cards = config.rules.map((rule, index) => {
    const idPrefix = `dspi-${rule.id}`
    const iconValue = iconValueOf(rule.icon)
    const rules = [
      h('div', { className: 'dspi-card-head', key: 'head' }, [
        h('div', { className: 'dspi-card-title', key: 'title' }, [
          h('span', {
            className: 'dspi-preview',
            key: 'preview',
            title: tr('preview'),
            'aria-label': tr('preview'),
          }, h('span', {
            className: 'dspi-preview-mark',
            dangerouslySetInnerHTML: { __html: previewHTML(rule) },
          })),
          h('span', { key: 'index' }, `#${index + 1}`),
        ]),
        h('div', { className: 'dspi-tools', key: 'tools' }, [
          h('button', { key: 'up', type: 'button', className: 'dspi-button', disabled: index === 0, onClick: () => moveRule(index, -1) }, tr('up')),
          h('button', { key: 'down', type: 'button', className: 'dspi-button', disabled: index === config.rules.length - 1, onClick: () => moveRule(index, 1) }, tr('down')),
          h('button', { key: 'remove', type: 'button', className: 'dspi-button', 'data-tone': 'danger', onClick: () => mutate((all) => all.filter((item) => item.id !== rule.id)) }, tr('remove')),
        ]),
      ]),
      h('div', { className: 'dspi-grid', key: 'match' }, [
        h('label', { className: 'dspi-field', key: 'provider' }, [
          h('span', { className: 'dspi-label', key: 'label' }, tr('provider')),
          h('input', {
            key: 'input',
            id: `${idPrefix}-provider`,
            className: 'dspi-input',
            type: 'text',
            spellCheck: false,
            autoComplete: 'off',
            list: 'dspi-provider-list',
            placeholder: tr('providerPh'),
            value: rule.provider,
            onChange: (event: React.ChangeEvent<HTMLInputElement>) => patchRule(rule.id, { provider: event.target.value }),
          }),
        ]),
        h('label', { className: 'dspi-field', key: 'model' }, [
          h('span', { className: 'dspi-label', key: 'label' }, tr('model')),
          h('input', {
            key: 'input',
            id: `${idPrefix}-model`,
            className: 'dspi-input',
            type: 'text',
            spellCheck: false,
            autoComplete: 'off',
            list: 'dspi-model-list',
            placeholder: tr('modelPh'),
            value: rule.model,
            onChange: (event: React.ChangeEvent<HTMLInputElement>) => patchRule(rule.id, { model: event.target.value }),
          }),
        ]),
      ]),
      h('div', { className: 'dspi-grid', key: 'look' }, [
        h('label', { className: 'dspi-field', key: 'icon' }, [
          h('span', { className: 'dspi-label', key: 'label' }, tr('icon')),
          h('select', {
            key: 'select',
            id: `${idPrefix}-icon`,
            className: 'dspi-select',
            value: iconValue === 'custom' ? 'custom' : iconValue,
            onChange: (event: React.ChangeEvent<HTMLSelectElement>) => onIconChange(rule, event.target.value),
          }, [
            h('option', { key: 'auto', value: 'auto' }, tr('iconAuto')),
            ...BRAND_KEYS.map((brand) => h('option', { key: `brand:${brand}`, value: `brand:${brand}` }, BRAND_LABELS[brand])),
            ...(iconValue === 'custom' ? [h('option', { key: 'custom', value: 'custom' }, tr('iconCustom'))] : []),
          ]),
        ]),
        h('div', { className: 'dspi-field', key: 'color' }, [
          h('span', { className: 'dspi-label', key: 'label' }, tr('color')),
          h('div', { className: 'dspi-color-row', key: 'row' }, [
            h('input', {
              key: 'picker',
              type: 'color',
              className: 'dspi-color',
              'aria-label': tr('color'),
              value: rule.color === null ? '#4d6bfe' : (rule.color.length === 9 ? rule.color.slice(0, 7) : rule.color),
              onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
                const color = sanitizeColor(event.target.value)
                if (color !== null) patchRule(rule.id, { color })
              },
            }),
            h('span', { className: 'dspi-color-value', key: 'value' }, rule.color ?? tr('colorAuto')),
            ...(rule.color === null ? [] : [h('button', {
              key: 'clear',
              type: 'button',
              className: 'dspi-button',
              onClick: () => patchRule(rule.id, { color: null }),
            }, tr('colorClear'))]),
          ]),
        ]),
      ]),
      h('div', { className: 'dspi-field', key: 'upload' }, [
        h('span', { className: 'dspi-label', key: 'label' }, rule.icon.kind === 'svg' ? tr('iconReplace') : tr('iconUpload')),
        h('input', {
          key: 'file',
          id: `${idPrefix}-file`,
          className: 'dspi-file',
          type: 'file',
          accept: '.svg,image/svg+xml',
          onChange: (event: React.ChangeEvent<HTMLInputElement>) => onUpload(rule.id, event),
        }),
        h('span', { className: 'dspi-hint', key: 'hint' }, tr('svgHint')),
        ...(rule.icon.kind === 'svg' ? [h('div', { key: 'remove-svg', className: 'dspi-tools' }, [
          h('button', {
            type: 'button',
            className: 'dspi-button',
            onClick: () => patchRule(rule.id, { icon: { kind: 'auto' } }),
          }, tr('iconRemove')),
        ])] : []),
      ]),
    ]
    return h('section', { key: rule.id, className: 'dspi-card', id: `${idPrefix}-card` }, rules)
  })

  return h(React.Fragment, null,
    h('style', { key: 'style' }, CSS),
    h('datalist', { id: 'dspi-provider-list', key: 'provider-list' },
      suggestions.providers.map((item) => h('option', { key: item.value, value: item.value, label: item.label }))),
    h('datalist', { id: 'dspi-model-list', key: 'model-list' },
      suggestions.models.map((item) => h('option', { key: item.value, value: item.value, label: item.label }))),
    h('div', { className: 'dspi-page', key: 'page' }, [
      h('div', { className: 'dspi-intro', key: 'intro' }, tr('intro')),
      h('div', { className: 'dspi-actions', key: 'actions' }, [
        h('button', { key: 'add', type: 'button', className: 'dspi-button', 'data-variant': 'primary', onClick: addRule }, tr('add')),
        ...(config.rules.length === 0 ? [] : [h('button', { key: 'reset', type: 'button', className: 'dspi-button', 'data-tone': 'danger', onClick: resetRules }, tr('reset'))]),
        h('span', { className: 'dspi-store', key: 'store' }, tr('storeHint')),
      ]),
      ...(error === null ? [] : [h('div', { className: 'dspi-error', key: 'error', role: 'alert' }, error)]),
      ...(config.rules.length === 0
        ? [h('div', { className: 'dspi-empty', key: 'empty' }, tr('empty'))]
        : cards),
    ]))
}
