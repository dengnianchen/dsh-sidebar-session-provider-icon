/**
 * Minimal view of the official model catalog that appearance rules need.
 *
 * A session only carries `provider` and `model` ids. The model picker shows
 * the catalog's human-readable provider/model names, so users naturally copy
 * those into a rule. Reading the catalog here lets a rule match either the id
 * or the displayed name, and feeds the settings page's suggestion lists.
 *
 * @module dsh-sidebar-session-provider-icon/client/catalog
 */
import type { MatchAliases } from './appearance.js'

/** One model as advertised by the catalog. */
export interface CatalogModel {
  readonly id: string
  readonly name: string
}

/** One provider group as advertised by the catalog. */
export interface CatalogProviderGroup {
  readonly id: string
  readonly name: string
  readonly models: readonly CatalogModel[]
}

/** The part of a directory store snapshot this module reads. */
export interface CatalogSnapshot {
  readonly groups?: readonly CatalogProviderGroup[]
  /** Directory lifecycle (`idle`/`loading`/`ready`/`selecting`/`error`). */
  readonly status?: string
}

/** Whether a provider/model pair is present in the current catalog. */
export function isCatalogRoute(
  provider: string,
  model: string,
  groups: readonly CatalogProviderGroup[],
): boolean {
  return groups.some((group) => group.id === provider
    && group.models.some((entry) => entry.id === model))
}

function findById<T extends { readonly id: string }>(items: readonly T[] | undefined, id: string): T | undefined {
  if (items === undefined) return undefined
  const exact = items.find((item) => item.id === id)
  if (exact !== undefined) return exact
  const lower = id.toLowerCase()
  return items.find((item) => item.id.toLowerCase() === lower)
}

/**
 * Display names for one provider/model pair. Either field is omitted when the
 * catalog does not know that pair, so the rule falls back to matching ids.
 */
export function aliasesFromCatalog(
  provider: string,
  model: string,
  groups: readonly CatalogProviderGroup[],
): MatchAliases | undefined {
  if (groups.length === 0) return undefined
  const group = findById(groups, provider)
  if (group === undefined) return undefined
  const entry = findById(group.models, model)
  const aliases: { providerName?: string; modelName?: string } = {}
  if (group.name !== '') aliases.providerName = group.name
  if (entry !== undefined && entry.name !== '') aliases.modelName = entry.name
  return aliases.providerName === undefined && aliases.modelName === undefined ? undefined : aliases
}

/** Flat provider/model suggestions for the settings datalists. */
export interface CatalogSuggestionSet {
  readonly providers: readonly { readonly value: string; readonly label: string }[]
  readonly models: readonly { readonly value: string; readonly label: string }[]
}

export function catalogSuggestions(groups: readonly CatalogProviderGroup[]): CatalogSuggestionSet {
  const providerOptions = new Map<string, string>()
  const modelOptions = new Map<string, string>()
  for (const group of groups) {
    providerOptions.set(group.id, group.name || group.id)
    if (group.name !== '' && group.name !== group.id) providerOptions.set(group.name, group.id)
    for (const model of group.models) {
      modelOptions.set(model.id, model.name || model.id)
      if (model.name !== '' && model.name !== model.id) modelOptions.set(model.name, model.id)
    }
  }
  const toList = (entries: Map<string, string>): { value: string; label: string }[] =>
    Array.from(entries, ([value, label]) => ({ value, label }))
  return { providers: toList(providerOptions), models: toList(modelOptions) }
}
