/**
 * Provider/model → downloaded brand logo asset.
 *
 * No path in this file is hand-drawn. SVG sources are pinned and vendored in
 * `assets/` so the sidebar never fetches a CDN at runtime:
 * - DeepSeek/OpenAI/Anthropic/Grok/Kimi/GLM/MiniMax/Pi/OpenClaw/Hermes/Trae/
 *   Qwen/Hunyuan/LongCat/MiMo/Gemini/Nvidia/Meta/AntGroup/OpenRouter/ByteDance:
 *   @lobehub/icons-static-svg 1.94.0 (MIT)
 * - OpenCode: anomalyco/opencode commit 5e75e5e… (MIT)
 * - Magpie: yetone/magpie commit ba1dc7f… internal/provider/magpie.svg (MIT)
 *
 * @module dsh-sidebar-session-provider-icon/client/logos
 */
import anthropicSvg from './assets/anthropic.svg'
import deepseekSvg from './assets/deepseek.svg'
import glmSvg from './assets/glm.svg'
import grokSvg from './assets/grok.svg'
import hermesSvg from './assets/hermes.svg'
import kimiSvg from './assets/kimi.svg'
import minimaxSvg from './assets/minimax.svg'
import openaiSvg from './assets/openai.svg'
import openclawSvg from './assets/openclaw.svg'
import opencodeSvg from './assets/opencode.svg'
import piSvg from './assets/pi.svg'
import traeSvg from './assets/trae.svg'
import qwenSvg from './assets/qwen.svg'
import hunyuanSvg from './assets/hunyuan.svg'
import longcatSvg from './assets/longcat.svg'
import mimoSvg from './assets/mimo.svg'
import geminiSvg from './assets/gemini.svg'
import nvidiaSvg from './assets/nvidia.svg'
import metaSvg from './assets/meta.svg'
import antgroupSvg from './assets/antgroup.svg'
import openrouterSvg from './assets/openrouter.svg'
import bytedanceSvg from './assets/bytedance.svg'
import magpieSvg from './assets/magpie.svg'
import type { AppearanceRule } from './appearance.js'

/** Badge side length for the injected SVG (also the composite footprint). */
export const BADGE_SIZE = 14
/** Composite sub-icon glyph size (bare glyph: no plate, ring, or padding). */
export const SUB_ICON_SIZE = 10
/** How far the sub-icon overhangs the primary logo's bottom-right corner. */
const SUB_ICON_OFFSET = -4
const UNKNOWN_FILL = '#8a9199'

export type BrandKey = 'deepseek' | 'openai' | 'opencode' | 'anthropic' | 'grok' | 'kimi' | 'glm' | 'minimax' | 'pi' | 'openclaw' | 'hermes' | 'trae'
  | 'qwen' | 'hunyuan' | 'longcat' | 'mimo' | 'gemini' | 'nvidia' | 'meta' | 'antgroup' | 'openrouter' | 'bytedance' | 'magpie'

/** Every bundled brand key, in the order shown by the settings icon picker. */
export const BRAND_KEYS: readonly BrandKey[] = [
  'deepseek', 'openai', 'opencode', 'anthropic', 'grok', 'kimi', 'glm', 'minimax',
  'pi', 'openclaw', 'hermes', 'trae', 'qwen', 'hunyuan', 'longcat', 'mimo',
  'gemini', 'nvidia', 'meta', 'antgroup', 'openrouter', 'bytedance', 'magpie',
]

/** Human-readable names for the bundled brand marks. */
export const BRAND_LABELS: Readonly<Record<BrandKey, string>> = {
  deepseek: 'DeepSeek',
  openai: 'OpenAI',
  opencode: 'OpenCode',
  anthropic: 'Anthropic',
  grok: 'Grok',
  kimi: 'Kimi',
  glm: 'GLM',
  minimax: 'MiniMax',
  pi: 'Pi',
  openclaw: 'OpenClaw',
  hermes: 'Hermes',
  trae: 'Trae',
  qwen: 'Qwen',
  hunyuan: 'Hunyuan',
  longcat: 'LongCat',
  mimo: 'MiMo',
  gemini: 'Gemini',
  nvidia: 'NVIDIA',
  meta: 'Meta',
  antgroup: 'Ant Group',
  openrouter: 'OpenRouter',
  bytedance: 'ByteDance',
  magpie: 'Magpie',
}

/** Normalize opaque route/model ids without guessing display names. */
export function normalizeIdentity(value: string): string {
  return value.trim().toLowerCase().replace(/^@[^/]+\//, '').replace(/^dsh[-_]?/i, '')
}

/**
 * Brand of the provider route alone. Routes are matched before any model
 * hint: `opencode-go/deepseek-v4-flash` is served by OpenCode, not DeepSeek.
 * Trae is matched exactly/by prefix because `trae` is a common substring.
 */
export function providerBrandOf(provider: string): BrandKey | undefined {
  const route = normalizeIdentity(provider)
  // Gateways first, by exact name or prefix: `dsh-magpie-connect` normalizes
  // to `magpie-connect`; a `magpie` substring elsewhere is not Magpie.
  if (route === 'magpie' || route.startsWith('magpie-')) return 'magpie'
  if (route.includes('openclaw')) return 'openclaw'
  if (route.includes('hermes') || route.includes('hermas') || route.includes('nousresearch') || route === 'nous') return 'hermes'
  if (route.includes('opencode')) return 'opencode'
  if (route === 'trae' || route === 'trae-ai' || route.startsWith('traex')) return 'trae'
  if (route.includes('deepseek')) return 'deepseek'
  if (route.includes('anthropic') || route.includes('claude')) return 'anthropic'
  if (route.includes('grok') || route === 'xai') return 'grok'
  if (route.includes('openai') || route.includes('codex')) return 'openai'
  if (route.includes('kimi') || route.includes('moonshot')) return 'kimi'
  if (route.includes('z-ai') || route.includes('zai') || route.includes('zhipu') || route === 'glm') return 'glm'
  if (route.includes('minimax')) return 'minimax'
  if (route === 'pi' || route === 'pi-ai') return 'pi'
  if (route.includes('qwen') || route.includes('dashscope') || route.includes('bailian')) return 'qwen'
  if (route.includes('hunyuan') || route.includes('tencent')) return 'hunyuan'
  if (route.includes('longcat') || route.includes('meituan')) return 'longcat'
  if (route.includes('xiaomi') || route.includes('mimo')) return 'mimo'
  if (route.includes('gemini') || route === 'google' || route.startsWith('google-')) return 'gemini'
  if (route.includes('nvidia')) return 'nvidia'
  if (route === 'meta' || route === 'meta-ai' || route.startsWith('meta-llama')) return 'meta'
  if (route === 'ant-ling' || route.includes('inclusionai') || route.includes('antgroup')) return 'antgroup'
  return undefined
}

/** Brand of the model id alone (Trae is a provider, never a model vendor). */
export function modelBrandOf(model: string): BrandKey | undefined {
  const picked = normalizeIdentity(model)
  if (picked.includes('openclaw')) return 'openclaw'
  if (picked.includes('hermes') || picked.includes('hermas') || picked.includes('nousresearch')) return 'hermes'
  if (picked.includes('opencode')) return 'opencode'
  if (picked.includes('deepseek')) return 'deepseek'
  if (picked.includes('anthropic') || picked.includes('claude')) return 'anthropic'
  if (picked.includes('grok')) return 'grok'
  if (picked.includes('gpt') || picked.includes('codex')) return 'openai'
  if (picked.includes('kimi') || picked.includes('moonshot')) return 'kimi'
  if (picked.includes('glm')) return 'glm'
  if (picked.includes('minimax')) return 'minimax'
  if (picked === 'pi' || picked.startsWith('pi-')) return 'pi'
  if (picked.includes('qwen') || picked.startsWith('qwq')) return 'qwen'
  if (picked.includes('hunyuan') || /^hy\d/.test(picked)) return 'hunyuan'
  if (picked.includes('longcat')) return 'longcat'
  if (picked.includes('mimo')) return 'mimo'
  if (picked.includes('gemini') || picked.startsWith('gemma')) return 'gemini'
  if (picked.includes('nemotron')) return 'nvidia'
  if (picked.startsWith('openrouter-')) return 'openrouter'
  if (picked.startsWith('seed-')) return 'bytedance'
  if (picked.startsWith('muse-spark') || picked.includes('llama')) return 'meta'
  if (/^(?:ling|ring)-/.test(picked)) return 'antgroup'
  return undefined
}

/**
 * Primary brand of the selection: a recognized provider route wins; model
 * identity is only a fallback for generic or otherwise unknown routes.
 */
export function brandKeyOf(provider: string, model: string): BrandKey | undefined {
  return providerBrandOf(provider) ?? modelBrandOf(model)
}

/**
 * Routes that front other providers and name a model `<upstream>/<model>`
 * (Magpie: `claude/claude-haiku-5-5`, `opencode-go/deepseek-v4.1-flash`).
 *
 * A gateway model id can carry TWO identities after the route: the upstream
 * segment names the *transit platform* (`opencode-go`), and the model name
 * after it names the *vendor* (`deepseek`). A direct session collapses both
 * into the primary logo; behind a gateway the primary is the gateway, so both
 * remaining layers get their own corner (see `compositeHTML`).
 */
const GATEWAY_BRANDS: ReadonlySet<BrandKey> = new Set<BrandKey>(['magpie'])

/**
 * Model brand behind a gateway: the model name after the slash is read first
 * because it names the vendor; the upstream segment is only the fallback for a
 * model name that is no brand (`opencode-go/private-model` → OpenCode). A model
 * id without a slash is read whole, as for any other route.
 */
function gatewayModelBrandOf(model: string): BrandKey | undefined {
  const slash = model.indexOf('/')
  if (slash <= 0) return modelBrandOf(model)
  return modelBrandOf(model.slice(slash + 1)) ?? providerBrandOf(model.slice(0, slash))
}

/**
 * Transit platform behind a gateway: the segment before the slash, read as a
 * provider route (`opencode-go` → OpenCode). Segments that are no brand
 * (`auto`, `group`, `custom`) yield nothing — a neutral letter would claim an
 * identity the route does not have.
 */
function gatewayTransitBrandOf(model: string): BrandKey | undefined {
  const slash = model.indexOf('/')
  if (slash <= 0) return undefined
  return providerBrandOf(model.slice(0, slash))
}

/**
 * Three layers a badge can express: the primary provider route, the model
 * vendor in the bottom-right corner, and the gateway's transit platform in the
 * mirrored bottom-left corner.
 */
export interface BadgeBrands {
  readonly primary: BrandKey | undefined
  readonly secondary: BrandKey | undefined
  readonly transit: BrandKey | undefined
}

/**
 * Decide single vs composite. A sub-icon appears only when the route is a
 * known brand AND the model is a different known brand; an unknown route has
 * no second identity to show, so it stays a single model-brand logo.
 *
 * The transit corner is only filled when the gateway named a platform that is
 * a brand *and* that differs from the model vendor: `opencode-go/deepseek-*`
 * earns three layers, while `claude/*` and `codex/*` would otherwise draw the
 * same mark twice.
 */
export function badgeBrands(provider: string, model: string): BadgeBrands {
  const route = providerBrandOf(provider)
  const isGateway = route !== undefined && GATEWAY_BRANDS.has(route)
  const picked = isGateway ? gatewayModelBrandOf(model) : modelBrandOf(model)
  if (route === undefined) return { primary: picked, secondary: undefined, transit: undefined }
  const secondary = picked !== undefined && picked !== route ? picked : undefined
  const transitBrand = isGateway ? gatewayTransitBrandOf(model) : undefined
  const transit = transitBrand !== undefined && transitBrand !== route && transitBrand !== secondary ? transitBrand : undefined
  return { primary: route, secondary, transit }
}

const LOGOS: Record<BrandKey, string> = {
  deepseek: deepseekSvg,
  openai: openaiSvg,
  opencode: opencodeSvg,
  anthropic: anthropicSvg,
  grok: grokSvg,
  kimi: kimiSvg,
  glm: glmSvg,
  minimax: minimaxSvg,
  pi: piSvg,
  openclaw: openclawSvg,
  hermes: hermesSvg,
  trae: traeSvg,
  qwen: qwenSvg,
  hunyuan: hunyuanSvg,
  longcat: longcatSvg,
  mimo: mimoSvg,
  gemini: geminiSvg,
  nvidia: nvidiaSvg,
  meta: metaSvg,
  antgroup: antgroupSvg,
  openrouter: openrouterSvg,
  bytedance: bytedanceSvg,
  magpie: magpieSvg,
}

/**
 * Marks whose downloaded paths carry no fill and rely on the page's CSS
 * (`fill: currentColor`) to be visible; without it SVG paints them black.
 * The file stays byte-for-byte; only the injected root gains the fill.
 */
const ROOT_FILL_CURRENT: ReadonlySet<string> = new Set([magpieSvg])

/**
 * Normalize bundler text/data-url forms, then size without editing the
 * downloaded paths. `idSuffix` renames internal gradient/clip ids (and their
 * `url(#…)` references) so a nested copy never resolves another copy's defs.
 */
function rawSvgText(imported: string): string {
  return imported.startsWith('data:image/svg+xml,')
    ? decodeURIComponent(imported.slice('data:image/svg+xml,'.length))
    : imported
}

function resizeSvg(imported: string, size: number, idSuffix: string, forceCurrentColor: boolean): string {
  let raw = rawSvgText(imported)
  if (idSuffix !== '') {
    // Quote style varies: the bundler's text loader keeps `"`, while Vite's
    // inline data-url form (used under vitest) rewrites attributes to `'`.
    raw = raw
      .replace(/\sid=(["'])([^"']+)\1/g, (_m, q: string, id: string) => ` id=${q}${id}${idSuffix}${q}`)
      .replace(/url\(#([^)]+)\)/g, (_m, id: string) => `url(#${id}${idSuffix})`)
  }
  return raw.replace(/<svg\b[^>]*>/, (tag) => {
    const withoutSize = tag
      .replace(/\s(?:width|height)=(?:"[^"]*"|'[^']*')/g, '')
      .replace(/\sstyle=(?:"[^"]*"|'[^']*')/g, '')
    const rootFill = (forceCurrentColor || ROOT_FILL_CURRENT.has(imported)) && !/\sfill=/.test(withoutSize)
      ? ' fill="currentColor"'
      : ''
    return withoutSize.replace('<svg', `<svg width="${size}" height="${size}"${rootFill} aria-hidden="true" style="display:block;color:currentColor"`)
  })
}

function sizedSvg(imported: string, size: number = BADGE_SIZE, idSuffix: string = ''): string {
  return resizeSvg(imported, size, idSuffix, false)
}

/** Encode an SVG document for use inside a CSS `mask-image: url(...)` value. */
function cssSvgUrl(markup: string): string {
  const encoded = encodeURIComponent(markup).replace(/[()'"]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)
  return `url('data:image/svg+xml,${encoded}')`
}

/**
 * Render any SVG as a solid silhouette in the chosen color. A CSS mask keeps
 * the original alpha shape, so the color works for hard-coded, gradient and
 * `currentColor` brand marks alike.
 */
function tintedIconHtml(imported: string, size: number, idSuffix: string, color: string): string {
  const mask = cssSvgUrl(resizeSvg(imported, size, idSuffix, false))
  return `<span data-tinted="true" aria-hidden="true" style="display:block;width:${size}px;height:${size}px;background-color:${color};-webkit-mask-image:${mask};mask-image:${mask};-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:center;mask-position:center;-webkit-mask-size:contain;mask-size:contain"></span>`
}

function iconHtml(imported: string, size: number, idSuffix: string, color: string | null): string {
  return color === null ? sizedSvg(imported, size, idSuffix) : tintedIconHtml(imported, size, idSuffix, color)
}

/** Render a sanitized custom SVG, theme-colored unless an explicit color is set. */
function customIconHtml(svg: string, size: number, color: string | null): string {
  return color === null
    ? resizeSvg(svg, size, '', true)
    : tintedIconHtml(svg, size, '', color)
}

/** Pick a readable foreground for a solid hex background. */
function readableOn(color: string): string {
  const hex = color.slice(1)
  const full = hex.length === 3 || hex.length === 4
    ? hex.slice(0, 3).split('').map((part) => part + part).join('')
    : hex.slice(0, 6)
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return '#ffffff'
  const channel = (offset: number): number => {
    const value = Number.parseInt(full.slice(offset, offset + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }
  const luminance = 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4)
  return luminance > 0.42 ? '#111111' : '#ffffff'
}

/** Escape the one-character unknown-brand label before assigning innerHTML. */
function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char] ?? char))
}

/**
 * Primary logo with the model brand as a bare sub-icon overhanging the
 * bottom-right corner, plus the gateway's transit platform in the mirrored
 * bottom-left corner. No plate, ring, or padding: at sidebar scale any chrome
 * eats the few pixels the glyph has. The outer box stays BADGE_SIZE square so
 * the row layout is identical to a single logo; the overhang is visible
 * because neither the badge nor its row clip overflow.
 *
 * Why the left corner can be used: the official session row puts the badge
 * 4px after a 16px slot (the StateDot), so a 10px glyph at `left:-4px` spans
 * the row's gap without covering the dot (measured: dot right edge x=19,
 * glyph left edge x=24) and keeps 2px clear of the bottom-right glyph.
 */
function compositeHTML(primary: BrandKey, secondary: BrandKey | undefined, transit: BrandKey | undefined, color: string | null): string {
  const corner = (side: 'left' | 'right'): string =>
    `position:absolute;${side === 'right' ? 'right' : 'left'}:${SUB_ICON_OFFSET}px;bottom:${SUB_ICON_OFFSET}px;line-height:0`
  const model = secondary === undefined
    ? ''
    : `<span data-sub-brand="${secondary}" style="${corner('right')}">${iconHtml(LOGOS[secondary], SUB_ICON_SIZE, '-sub', color)}</span>`
  const via = transit === undefined
    ? ''
    : `<span data-transit-brand="${transit}" style="${corner('left')}">${iconHtml(LOGOS[transit], SUB_ICON_SIZE, '-via', color)}</span>`
  return `<span data-composite="" style="position:relative;display:block;width:${BADGE_SIZE}px;height:${BADGE_SIZE}px">${iconHtml(LOGOS[primary], BADGE_SIZE, '', color)}${via}${model}</span>`
}

/**
 * Render the badge for a provider/model pair. With a matching appearance rule
 * the rule's icon replaces the automatic mark; a rule that only sets a color
 * tints the automatic mark instead. Without a rule the original behavior is
 * unchanged.
 */
export function badgeInnerHTML(provider: string, model: string, rule?: AppearanceRule | null): string {
  const color = rule !== undefined && rule !== null ? rule.color : null
  if (rule !== undefined && rule !== null) {
    if (rule.icon.kind === 'brand') return iconHtml(LOGOS[rule.icon.brand], BADGE_SIZE, '', color)
    if (rule.icon.kind === 'svg' && rule.icon.svg !== '') return customIconHtml(rule.icon.svg, BADGE_SIZE, color)
    // `auto`: fall through to the built-in provider/model mark, optionally tinted.
  }
  const { primary, secondary, transit } = badgeBrands(provider, model)
  if (primary !== undefined && (secondary !== undefined || transit !== undefined)) return compositeHTML(primary, secondary, transit, color)
  if (primary !== undefined) return iconHtml(LOGOS[primary], BADGE_SIZE, '', color)
  const letter = normalizeIdentity(model || provider).slice(0, 1).toUpperCase() || '?'
  const background = color ?? UNKNOWN_FILL
  const foreground = color === null ? '#fff' : readableOn(color)
  return `<span style="display:inline-flex;align-items:center;justify-content:center;width:${BADGE_SIZE}px;height:${BADGE_SIZE}px;border-radius:4px;background:${background};color:${foreground};font-size:9px;line-height:1;font-weight:600">${escapeHtml(letter)}</span>`
}

/** Human tooltip for the exact selector state. */
export function badgeTitle(provider: string, model: string): string {
  return model !== '' ? `${provider} · ${model}` : provider
}

/**
 * Neutral gray question mark for a session without a usable model selection
 * (nothing selected, or the selected route is absent from the catalog). It
 * keeps the same 14×14 footprint as a brand mark so the row does not move.
 */
export function questionMarkHTML(): string {
  return `<span data-fallback="question" aria-hidden="true" style="display:inline-flex;align-items:center;justify-content:center;width:${BADGE_SIZE}px;height:${BADGE_SIZE}px;color:${UNKNOWN_FILL};font-size:12px;line-height:1;font-weight:600">?</span>`
}
