import {
  BuiltInMetaLinkVerb,
  CustomMetaLinkVerb,
  DndEdge,
  MetaLinkMarkerVariant,
  MetaLinkVerb
} from '../types'

export interface MetaLinkVerbSpec {
  verb: MetaLinkVerb
  label: string
  description: string
  color: string
  lineStyle: 'solid' | 'dashed' | 'dotted'
  markerVariant: MetaLinkMarkerVariant
  shortSymbol: string
  isCustom?: boolean
}

export const META_LINK_MARKER_VARIANTS: ReadonlyArray<{
  variant: MetaLinkMarkerVariant
  label: string
  glyph: string
}> = [
  { variant: 'arrow', label: 'Arrow', glyph: '▸' },
  { variant: 'corrupts', label: 'Barbed', glyph: 'Ψ' },
  { variant: 'severs', label: 'Slash', glyph: '⊘' },
  { variant: 'cloaks', label: 'Ring', glyph: '◌' },
  { variant: 'reveals', label: 'Diamond', glyph: '◇' },
  { variant: 'weaponizes', label: 'Lance', glyph: '➤' },
  { variant: 'amplifies', label: 'Chevron', glyph: '»' }
]

export const META_LINK_VERBS: ReadonlyArray<MetaLinkVerbSpec> = [
  {
    verb: 'corrupts',
    label: 'Corrupts',
    description: 'Poisons, twists, or erodes an existing bond from within',
    color: '#9333ea',
    lineStyle: 'dashed',
    markerVariant: 'corrupts',
    shortSymbol: 'Ψ'
  },
  {
    verb: 'severs',
    label: 'Severs',
    description: 'Breaks, terminates, or sabotages a relationship or pact',
    color: '#e11d48',
    lineStyle: 'dashed',
    markerVariant: 'severs',
    shortSymbol: '⊘'
  },
  {
    verb: 'cloaks',
    label: 'Cloaks',
    description: 'Hides, obscures, or masks a connection from observers',
    color: '#6366f1',
    lineStyle: 'dotted',
    markerVariant: 'cloaks',
    shortSymbol: '◌'
  },
  {
    verb: 'reveals',
    label: 'Reveals',
    description: 'Exposes, decodes, or brings a hidden tie into light',
    color: '#0ea5e9',
    lineStyle: 'solid',
    markerVariant: 'reveals',
    shortSymbol: '◇'
  },
  {
    verb: 'weaponizes',
    label: 'Weaponizes',
    description: 'Turns a bond or secret into leverage or an attack vector',
    color: '#ea580c',
    lineStyle: 'solid',
    markerVariant: 'weaponizes',
    shortSymbol: '➤'
  },
  {
    verb: 'amplifies',
    label: 'Amplifies',
    description: 'Strengthens, catalyzes, or accelerates an existing link',
    color: '#10b981',
    lineStyle: 'solid',
    markerVariant: 'amplifies',
    shortSymbol: '»'
  }
]

export const BUILT_IN_VERB_SET = new Set<BuiltInMetaLinkVerb>(
  META_LINK_VERBS.map((v) => v.verb as BuiltInMetaLinkVerb)
)

const VALID_LINE_STYLES = new Set<'solid' | 'dashed' | 'dotted'>(['solid', 'dashed', 'dotted'])
const VALID_MARKER_VARIANTS = new Set<MetaLinkMarkerVariant>(
  META_LINK_MARKER_VARIANTS.map((v) => v.variant)
)
const SAFE_CUSTOM_SLUG_RE = /^[a-z0-9][a-z0-9_-]{0,39}$/
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/

export function slugifyMetaVerb(label: string): string {
  const slug = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32)
  return slug || 'custom-verb'
}

export function sanitizeCustomMetaLinkVerbs(raw?: unknown): CustomMetaLinkVerb[] {
  if (!Array.isArray(raw)) return []
  const seen = new Set<string>(BUILT_IN_VERB_SET)
  const out: CustomMetaLinkVerb[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const rec = item as Partial<CustomMetaLinkVerb>
    const label = typeof rec.label === 'string' ? rec.label.trim().slice(0, 28) : ''
    if (!label) continue
    const rawSlug =
      typeof rec.verb === 'string' && rec.verb.trim()
        ? slugifyMetaVerb(rec.verb)
        : slugifyMetaVerb(label)
    if (seen.has(rawSlug) || !SAFE_CUSTOM_SLUG_RE.test(rawSlug)) continue
    seen.add(rawSlug)
    const color =
      typeof rec.color === 'string' && HEX_COLOR_RE.test(rec.color.trim())
        ? rec.color.trim().toLowerCase()
        : '#8b5cf6'
    const lineStyle =
      typeof rec.lineStyle === 'string' && VALID_LINE_STYLES.has(rec.lineStyle as any)
        ? (rec.lineStyle as 'solid' | 'dashed' | 'dotted')
        : 'solid'
    const markerVariant =
      typeof rec.markerVariant === 'string' &&
      VALID_MARKER_VARIANTS.has(rec.markerVariant as MetaLinkMarkerVariant)
        ? (rec.markerVariant as MetaLinkMarkerVariant)
        : 'arrow'
    const shortSymbol =
      typeof rec.shortSymbol === 'string' && rec.shortSymbol.trim()
        ? rec.shortSymbol.trim().slice(0, 4)
        : '✦'
    const description =
      typeof rec.description === 'string' && rec.description.trim()
        ? rec.description.trim().slice(0, 140)
        : undefined
    out.push({
      verb: rawSlug,
      label,
      ...(description ? { description } : {}),
      color,
      lineStyle,
      markerVariant,
      shortSymbol
    })
  }
  return out
}

export function getAllMetaLinkVerbs(customVerbs?: CustomMetaLinkVerb[]): MetaLinkVerbSpec[] {
  const sanitized = sanitizeCustomMetaLinkVerbs(customVerbs)
  if (sanitized.length === 0) return [...META_LINK_VERBS]
  return [
    ...META_LINK_VERBS,
    ...sanitized.map((v) => ({
      ...v,
      description: v.description || 'Custom campaign semantic verb',
      isCustom: true
    }))
  ]
}

export function sanitizeMetaLinkVerb(
  raw?: unknown,
  customVerbs?: CustomMetaLinkVerb[]
): MetaLinkVerb | undefined {
  if (typeof raw !== 'string') return undefined
  const lowered = raw.trim().toLowerCase()
  if (!lowered) return undefined
  if (BUILT_IN_VERB_SET.has(lowered as BuiltInMetaLinkVerb)) return lowered
  if (customVerbs !== undefined) {
    const valid = sanitizeCustomMetaLinkVerbs(customVerbs).some((v) => v.verb === lowered)
    return valid ? lowered : undefined
  }
  return SAFE_CUSTOM_SLUG_RE.test(lowered) ? lowered : undefined
}

export function getMetaLinkVerbSpec(
  verb?: string,
  customVerbs?: CustomMetaLinkVerb[]
): MetaLinkVerbSpec | undefined {
  if (!verb) return undefined
  const lowered = verb.trim().toLowerCase()
  if (!lowered) return undefined
  const builtIn = META_LINK_VERBS.find((v) => v.verb === lowered)
  if (builtIn) return builtIn
  const custom = sanitizeCustomMetaLinkVerbs(customVerbs)
  const bySlug = custom.find((v) => v.verb === lowered)
  if (bySlug) {
    return {
      ...bySlug,
      description: bySlug.description || 'Custom campaign semantic verb',
      isCustom: true
    }
  }
  const byLabel = custom.find((v) => v.label.toLowerCase() === lowered)
  if (byLabel) {
    return {
      ...byLabel,
      description: byLabel.description || 'Custom campaign semantic verb',
      isCustom: true
    }
  }
  return undefined
}

export function isProxyMetaLink(edge: Pick<DndEdge, 'source' | 'target'>): boolean {
  return edge.source.startsWith('proxy-') || edge.target.startsWith('proxy-')
}

export function isMetaLinkEdge(
  edge: Pick<DndEdge, 'source' | 'target'> & { data?: { metaVerb?: MetaLinkVerb } }
): boolean {
  return isProxyMetaLink(edge) || Boolean(edge.data?.metaVerb)
}
