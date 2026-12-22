/**
 * User-configurable appearance overrides for the sidebar provider badge.
 *
 * A rule matches a session's `provider` and/or `model` with a small glob
 * dialect (`*` = any run, `?` = one character; an empty field matches
 * anything). The first matching rule wins. A rule can replace the badge icon
 * with a bundled brand mark or a user-uploaded SVG, and tint the icon with a
 * hex color. Persistence is browser-local (`localStorage`), and cross-tab
 * changes are picked up through the `storage` event.
 *
 * @module dsh-sidebar-session-provider-icon/client/appearance
 */
import { BRAND_KEYS, normalizeIdentity, type BrandKey } from './logos.js'

/** One chosen icon. `auto` keeps the plugin's built-in provider/model mark. */
export type IconChoice =
  | { readonly kind: 'auto' }
  | { readonly kind: 'brand'; readonly brand: BrandKey }
  | { readonly kind: 'svg'; readonly svg: string }

/** One ordered appearance override. */
export interface AppearanceRule {
  readonly id: string
  /** Provider route glob; empty matches every provider. */
  readonly provider: string
  /** Model id glob; empty matches every model. */
  readonly model: string
  readonly icon: IconChoice
  /** Hex color used to tint the icon; `null` keeps the icon's own colors. */
  readonly color: string | null
}

/** Persisted appearance document. */
export interface AppearanceConfig {
  readonly version: 1
  readonly rules: readonly AppearanceRule[]
}

export const APPEARANCE_STORAGE_KEY = 'dsh-sidebar-provider-icon:appearance:v1'
/** Largest custom SVG accepted (bytes of markup). */
export const MAX_CUSTOM_SVG_BYTES = 32 * 1024

/** Human-readable names from the model catalog, matched in addition to the ids. */
export interface MatchAliases {
  readonly providerName?: string
  readonly modelName?: string
}

const HEX_COLOR = /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/
const BRAND_KEY_SET: ReadonlySet<string> = new Set(BRAND_KEYS)

/** Normalize a 3/4/6/8-digit hex color or return null for anything else. */
export function sanitizeColor(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!HEX_COLOR.test(trimmed)) return null
  const hex = trimmed.slice(1).toLowerCase()
  if (hex.length === 3 || hex.length === 4) {
    const expanded = hex.slice(0, 3).split('').map((part) => part + part).join('')
    return `#${expanded}${hex.length === 4 ? hex[3]! + hex[3]! : ''}`
  }
  return `#${hex}`
}

/** Convert a provider/model glob into an anchored, case-insensitive RegExp. */
function globToRegExp(pattern: string): RegExp {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.')
  return new RegExp(`^${escaped}$`, 'i')
}

/** Whether one pattern matches a value; empty pattern matches everything. */
export function patternMatches(pattern: string, value: string): boolean {
  const p = pattern.trim()
  if (p === '') return true
  const candidates = new Set<string>([
    value.trim().toLowerCase(),
    normalizeIdentity(value),
  ])
  const normalizedPattern = normalizeIdentity(p)
  const regexes = new Set<RegExp>([globToRegExp(p)])
  // Normalizing a glob such as `dsh-*` would turn it into `*` and widen the
  // match to everything. Only offer the normalized spelling for literal
  // patterns; wildcard patterns are matched as written against both the raw
  // value and its normalized identity.
  if (!/[*?]/.test(p)) regexes.add(globToRegExp(normalizedPattern))
  for (const candidate of candidates) {
    if (candidate === '') continue
    for (const regex of regexes) {
      if (regex.test(candidate)) return true
    }
  }
  return false
}

/** Whether a rule applies to a provider/model pair. */
export function ruleMatches(
  rule: AppearanceRule,
  provider: string,
  model: string,
  aliases?: MatchAliases,
): boolean {
  const providerMatches = rule.provider.trim() === ''
    || patternMatches(rule.provider, provider)
    || (aliases?.providerName !== undefined && patternMatches(rule.provider, aliases.providerName))
  if (!providerMatches) return false
  return rule.model.trim() === ''
    || patternMatches(rule.model, model)
    || (aliases?.modelName !== undefined && patternMatches(rule.model, aliases.modelName))
}

/** A rule that changes neither the icon nor the color has no visible effect. */
export function isActiveRule(rule: AppearanceRule): boolean {
  return rule.icon.kind !== 'auto' || rule.color !== null
}

/** First rule that applies, in list order. */
export function resolveAppearance(
  provider: string,
  model: string,
  config: AppearanceConfig,
  aliases?: MatchAliases,
): AppearanceRule | undefined {
  for (const rule of config.rules) {
    if (!isActiveRule(rule)) continue
    if (ruleMatches(rule, provider, model, aliases)) return rule
  }
  return undefined
}

/** A stable-enough signature used to decide whether an existing badge needs re-rendering. */
export function ruleSignature(rule: AppearanceRule | undefined): string {
  if (rule === undefined) return ''
  const icon = rule.icon.kind === 'brand'
    ? `brand:${rule.icon.brand}`
    : rule.icon.kind === 'svg'
      ? `svg:${hashString(rule.icon.svg)}`
      : 'auto'
  return `${rule.id}|${icon}|${rule.color ?? ''}`
}

function hashString(value: string): string {
  let hash = 5381
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(i)) | 0
  }
  return (hash >>> 0).toString(36)
}

// ---------------------------------------------------------------------------
// SVG sanitization
// ---------------------------------------------------------------------------

const ALLOWED_TAGS: ReadonlySet<string> = new Set([
  'svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon',
  'defs', 'lineargradient', 'radialgradient', 'stop', 'clippath', 'mask', 'use',
  'symbol', 'title', 'desc', 'filter', 'fegaussianblur', 'feoffset', 'femergenode',
  'femerge', 'fecolormatrix', 'fecomposite', 'feblend', 'feflood', 'fedropshadow',
  'pattern', 'marker', 'text', 'tspan', 'switch',
])
const FORBIDDEN_TAGS: ReadonlySet<string> = new Set([
  'script', 'foreignobject', 'iframe', 'object', 'embed', 'image', 'img', 'audio',
  'video', 'animate', 'animatemotion', 'animatetransform', 'set', 'a', 'link',
  'meta', 'base', 'style',
])
/** Inline CSS properties that are safe and useful for an icon; layout-changing ones are dropped. */
const SAFE_STYLE_PROPERTIES: ReadonlySet<string> = new Set([
  'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-linecap',
  'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset',
  'stroke-opacity', 'opacity', 'color', 'stop-color', 'stop-opacity', 'clip-rule',
  'clip-path', 'mask', 'filter', 'font-family', 'font-size', 'font-weight', 'font-style',
  'text-anchor', 'dominant-baseline', 'paint-order', 'vector-effect',
])
const DANGEROUS_URL = /(?:javascript|vbscript|data)\s*:/i
/** `url(...)` references are only allowed when they point inside the document. */
const URL_REFERENCE = /url\(\s*([^)]*)\)/gi

function isSafeAttributeValue(name: string, value: string): boolean {
  if (DANGEROUS_URL.test(value)) return false
  if (name === 'href' || name === 'xlink:href') return value.trim().startsWith('#')
  if (/^on/i.test(name)) return false
  if (value.includes('@import') || /expression\s*\(/i.test(value)) return false
  URL_REFERENCE.lastIndex = 0
  for (let match = URL_REFERENCE.exec(value); match !== null; match = URL_REFERENCE.exec(value)) {
    const target = (match[1] ?? '').trim().replace(/^['"]|['"]$/g, '')
    if (!target.startsWith('#')) return false
  }
  return true
}

/** Keep only presentation-level CSS declarations from an SVG `style` attribute. */
function sanitizeStyleAttribute(value: string): string | null {
  const kept: string[] = []
  for (const declaration of value.split(';')) {
    const colon = declaration.indexOf(':')
    if (colon <= 0) continue
    const property = declaration.slice(0, colon).trim().toLowerCase()
    const propertyValue = declaration.slice(colon + 1).trim()
    if (!SAFE_STYLE_PROPERTIES.has(property)) continue
    if (!isSafeAttributeValue('style', propertyValue)) continue
    kept.push(`${property}:${propertyValue}`)
  }
  return kept.length === 0 ? null : kept.join(';')
}

function sanitizeElement(element: Element): void {
  for (const attr of Array.from(element.attributes)) {
    const name = attr.name.toLowerCase()
    const local = attr.localName.toLowerCase()
    if (name === 'xmlns' || name === 'xmlns:xlink') continue
    // A class token could hit host CSS; the icon never needs one.
    if (local === 'class') {
      element.removeAttribute(attr.name)
      continue
    }
    if (local === 'style') {
      const cleaned = sanitizeStyleAttribute(attr.value)
      if (cleaned === null) element.removeAttribute(attr.name)
      else element.setAttribute(attr.name, cleaned)
      continue
    }
    if (!isSafeAttributeValue(local, attr.value)) element.removeAttribute(attr.name)
  }
  for (const child of Array.from(element.children)) {
    const childTag = child.localName.toLowerCase()
    if (FORBIDDEN_TAGS.has(childTag) || !ALLOWED_TAGS.has(childTag)) {
      child.remove()
      continue
    }
    sanitizeElement(child)
  }
}

/**
 * Parse, filter and serialize an uploaded SVG. Returns an empty string when
 * the input is not a usable SVG document. Scripts, event handlers, external
 * references, embedded HTML and oversized input are all rejected.
 */
export function sanitizeSvg(input: string): string {
  if (typeof input !== 'string') return ''
  const text = input.trim()
  if (text === '' || text.length > MAX_CUSTOM_SVG_BYTES) return ''
  if (typeof DOMParser === 'undefined' || typeof XMLSerializer === 'undefined') return ''
  let document: Document
  try {
    document = new DOMParser().parseFromString(text, 'image/svg+xml')
  } catch {
    return ''
  }
  if (document.querySelector('parsererror') !== null) return ''
  const root = document.documentElement
  if (root === null || root.localName.toLowerCase() !== 'svg') return ''
  sanitizeElement(root)
  if (!root.hasAttribute('viewBox')) {
    const width = Number.parseFloat(root.getAttribute('width') ?? '') || 24
    const height = Number.parseFloat(root.getAttribute('height') ?? '') || 24
    root.setAttribute('viewBox', `0 0 ${width} ${height}`)
  }
  try {
    return new XMLSerializer().serializeToString(root)
  } catch {
    return ''
  }
}

// ---------------------------------------------------------------------------
// Validation and persistence
// ---------------------------------------------------------------------------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

let idCounter = 0
/** Fresh rule id. */
export function newRuleId(): string {
  const cryptoApi = typeof globalThis.crypto === 'object' ? globalThis.crypto : undefined
  if (cryptoApi !== undefined && typeof cryptoApi.randomUUID === 'function') {
    return cryptoApi.randomUUID()
  }
  idCounter += 1
  return `rule-${Date.now().toString(36)}-${idCounter}`
}

function parseIcon(value: unknown, sanitize: (svg: string) => string): IconChoice | undefined {
  if (!isRecord(value)) return undefined
  if (value.kind === 'auto') return { kind: 'auto' }
  if (value.kind === 'brand' && typeof value.brand === 'string' && BRAND_KEY_SET.has(value.brand)) {
    return { kind: 'brand', brand: value.brand as BrandKey }
  }
  if (value.kind === 'svg' && typeof value.svg === 'string') {
    const svg = sanitize(value.svg)
    return svg === '' ? undefined : { kind: 'svg', svg }
  }
  return undefined
}

/**
 * Validate an untrusted appearance document. Invalid rules are dropped, and
 * custom SVGs are sanitized again on the way in.
 */
export function parseAppearance(
  raw: unknown,
  sanitize: (svg: string) => string = sanitizeSvg,
): AppearanceConfig {
  if (!isRecord(raw) || !Array.isArray(raw.rules)) return { version: 1, rules: [] }
  const usedIds = new Set<string>()
  const rules: AppearanceRule[] = []
  for (const entry of raw.rules) {
    if (!isRecord(entry)) continue
    const icon = parseIcon(entry.icon, sanitize)
    if (icon === undefined) continue
    const provider = typeof entry.provider === 'string' ? entry.provider.trim().slice(0, 200) : ''
    const model = typeof entry.model === 'string' ? entry.model.trim().slice(0, 200) : ''
    const color = sanitizeColor(entry.color)
    // Incomplete rules stay in the document so the settings page can keep a
    // freshly added row around; `resolveAppearance` ignores them until they
    // gain an icon or a color.
    let id = typeof entry.id === 'string' && entry.id !== '' ? entry.id : newRuleId()
    while (usedIds.has(id)) id = newRuleId()
    usedIds.add(id)
    rules.push({ id, provider, model, icon, color })
  }
  return { version: 1, rules }
}

function storageAvailable(): Storage | undefined {
  try {
    if (typeof localStorage === 'undefined') return undefined
    return localStorage
  } catch {
    return undefined
  }
}

/** Same-tab cache; another tab's write clears it through the `storage` event. */
let memory: AppearanceConfig | undefined

/** Read the current browser-local appearance rules. */
export function loadAppearance(): AppearanceConfig {
  if (memory !== undefined) return memory
  const storage = storageAvailable()
  if (storage === undefined) {
    memory = { version: 1, rules: [] }
    return memory
  }
  try {
    const raw = storage.getItem(APPEARANCE_STORAGE_KEY)
    memory = raw === null ? { version: 1, rules: [] } : parseAppearance(JSON.parse(raw))
  } catch {
    memory = { version: 1, rules: [] }
  }
  return memory
}

type AppearanceListener = (config: AppearanceConfig) => void
const listeners = new Set<AppearanceListener>()
let storageListenerBound = false

function notify(config: AppearanceConfig): void {
  for (const listener of Array.from(listeners)) {
    try {
      listener(config)
    } catch {
      // A failing listener must never stop the others (or the badge update).
    }
  }
}

function onStorage(event: StorageEvent): void {
  if (event.key !== null && event.key !== APPEARANCE_STORAGE_KEY) return
  memory = undefined
  notify(loadAppearance())
}

/** Subscribe to appearance changes (local writes and other tabs). */
export function subscribeAppearance(listener: AppearanceListener): () => void {
  listeners.add(listener)
  if (!storageListenerBound && typeof window !== 'undefined') {
    window.addEventListener('storage', onStorage)
    storageListenerBound = true
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0 && storageListenerBound && typeof window !== 'undefined') {
      window.removeEventListener('storage', onStorage)
      storageListenerBound = false
    }
  }
}

/** Persist a validated appearance document and notify every subscriber. */
export function saveAppearance(config: AppearanceConfig): AppearanceConfig {
  const clean = parseAppearance(config)
  memory = clean
  const storage = storageAvailable()
  if (storage !== undefined) {
    try {
      storage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(clean))
    } catch {
      // Quota/privacy failures leave the in-memory update below effective.
    }
  }
  notify(clean)
  return clean
}
