import {
  CustomPerimeterPort,
  CustomPortLabelPlacement,
  CustomPortShape,
  CustomPortSize,
  CustomPortVisibility,
  DndEdge,
  DndEdgeData,
  DndNode,
  EntityLoreCallouts,
  EntityNodeData,
  LoreBoxBuiltinPortId,
  LoreCalloutConfig,
  LoreSectionKey,
  LoreTetherLineStyle,
  LoreTetherPathStyle,
  LoreTetherWaypoint,
  PerimeterAnchor,
  PerimeterSide
} from '../types'
import { normalizeHexColor } from './colorUtils'

export const LORE_NODE_PREFIX = 'lore::'
export const LORE_TETHER_PREFIX = 'tether::'
export const EDGE_PROXY_PREFIX = 'proxy-'

export function makeEdgeProxyParentId(edgeId: string): string {
  return edgeId.startsWith(EDGE_PROXY_PREFIX) ? edgeId : `${EDGE_PROXY_PREFIX}${edgeId}`
}

export const PERIMETER_MIN_OFFSET = 0.05
export const PERIMETER_MAX_OFFSET = 0.95

export function clampPerimeterOffset(offset: number): number {
  if (!Number.isFinite(offset)) return 0.5
  const clamped = Math.max(PERIMETER_MIN_OFFSET, Math.min(PERIMETER_MAX_OFFSET, offset))
  return Math.round(clamped * 10000) / 10000
}

export function sanitizePerimeterSide(
  side: unknown,
  fallback: PerimeterSide = 'top'
): PerimeterSide {
  if (side === 'top' || side === 'right' || side === 'bottom' || side === 'left') {
    return side
  }
  return fallback
}

export function sanitizeCustomPortShape(
  val: unknown,
  fallback: CustomPortShape = 'diamond'
): CustomPortShape {
  if (
    val === 'diamond' ||
    val === 'circle' ||
    val === 'ring' ||
    val === 'square' ||
    val === 'pill' ||
    val === 'none'
  ) {
    return val
  }
  return fallback
}

export function sanitizeCustomPortSize(
  val: unknown,
  fallback: CustomPortSize = 'md'
): CustomPortSize {
  if (val === 'sm' || val === 'md' || val === 'lg') {
    return val
  }
  return fallback
}

export function sanitizeCustomPortVisibility(
  val: unknown,
  fallback: CustomPortVisibility = 'dm'
): CustomPortVisibility {
  if (val === 'dm' || val === 'hover' || val === 'public') {
    return val
  }
  return fallback
}

export function sanitizeCustomPortLabelPlacement(
  val: unknown
): CustomPortLabelPlacement | undefined {
  if (val === 'inside' || val === 'outside') return val
  return undefined
}

export interface LoreBoxBuiltinPortSpec {
  id: LoreBoxBuiltinPortId
  side: PerimeterSide
  offset: number
  defaultLabel: string
}

export const LORE_BOX_BUILTIN_PERIMETER_PORTS: readonly LoreBoxBuiltinPortSpec[] = [
  { id: 't', side: 'top', offset: 0.5, defaultLabel: 'Top' },
  { id: 'r', side: 'right', offset: 0.5, defaultLabel: 'Right' },
  { id: 'b', side: 'bottom', offset: 0.5, defaultLabel: 'Bottom' },
  { id: 'l', side: 'left', offset: 0.5, defaultLabel: 'Left' }
]

const LORE_BOX_BUILTIN_BY_ID: ReadonlyMap<string, LoreBoxBuiltinPortSpec> = new Map(
  LORE_BOX_BUILTIN_PERIMETER_PORTS.map((spec) => [spec.id, spec])
)

export function isLoreBoxBuiltinPortId(id: unknown): id is LoreBoxBuiltinPortId {
  return typeof id === 'string' && LORE_BOX_BUILTIN_BY_ID.has(id)
}

export function getLoreBoxBuiltinPortSpec(
  id: string | null | undefined
): LoreBoxBuiltinPortSpec | undefined {
  if (!id) return undefined
  return LORE_BOX_BUILTIN_BY_ID.get(id)
}

export function getDefaultLoreBoxPortStyleForId(id: string): {
  shape: CustomPortShape
  size: CustomPortSize
  visibility: CustomPortVisibility
} {
  if (isLoreBoxBuiltinPortId(id)) {
    return {
      shape: 'circle',
      size: 'sm',
      visibility: 'hover'
    }
  }
  return {
    shape: 'diamond',
    size: 'md',
    visibility: 'dm'
  }
}

export function isLoreBoxBuiltinPortModified(port: CustomPerimeterPort): boolean {
  const spec = getLoreBoxBuiltinPortSpec(port.id)
  if (!spec) return false
  if (port.disabled) return true
  const defaults = getDefaultLoreBoxPortStyleForId(spec.id)
  if (sanitizePerimeterSide(port.side, spec.side) !== spec.side) return true
  if (Math.abs(clampPerimeterOffset(port.offset) - spec.offset) > 0.0005) return true
  if (port.label?.trim()) return true
  if (sanitizeCustomPortShape(port.shape, defaults.shape) !== defaults.shape) return true
  if (normalizeHexColor(port.color)) return true
  if (sanitizeCustomPortSize(port.size, defaults.size) !== defaults.size) return true
  if (sanitizeCustomPortVisibility(port.visibility, defaults.visibility) !== defaults.visibility) {
    return true
  }
  if (port.showLabel) return true
  if (sanitizeCustomPortLabelPlacement(port.labelPlacement)) return true
  return false
}

export function hasModifiedLoreBoxBuiltinPorts(cfg?: Partial<LoreCalloutConfig> | null): boolean {
  if (!cfg?.customPorts || cfg.customPorts.length === 0) return false
  return cfg.customPorts.some((p) => isLoreBoxBuiltinPortId(p.id) && isLoreBoxBuiltinPortModified(p))
}

export function resolveLoreBoxPerimeterPorts(
  cfg?: Partial<LoreCalloutConfig> | null
): CustomPerimeterPort[] {
  const stored = cfg?.customPorts || []
  const overrideById = new Map<string, CustomPerimeterPort>()
  const addedPorts: CustomPerimeterPort[] = []

  for (const raw of stored) {
    if (!raw || typeof raw.id !== 'string') continue
    if (isLoreBoxBuiltinPortId(raw.id)) {
      overrideById.set(raw.id, raw)
    } else if (!raw.disabled) {
      const defaults = getDefaultLoreBoxPortStyleForId(raw.id)
      addedPorts.push({
        id: raw.id,
        side: sanitizePerimeterSide(raw.side, 'right'),
        offset: clampPerimeterOffset(raw.offset),
        ...(raw.label?.trim() ? { label: raw.label.trim() } : {}),
        shape: sanitizeCustomPortShape(raw.shape, defaults.shape),
        ...(normalizeHexColor(raw.color) ? { color: normalizeHexColor(raw.color) } : {}),
        size: sanitizeCustomPortSize(raw.size, defaults.size),
        visibility: sanitizeCustomPortVisibility(raw.visibility, defaults.visibility),
        ...(raw.showLabel ? { showLabel: true } : {}),
        ...(sanitizeCustomPortLabelPlacement(raw.labelPlacement)
          ? { labelPlacement: sanitizeCustomPortLabelPlacement(raw.labelPlacement) }
          : {})
      })
    }
  }

  const resolvedBuiltins: CustomPerimeterPort[] = LORE_BOX_BUILTIN_PERIMETER_PORTS.map((spec) => {
    const ov = overrideById.get(spec.id)
    const defaults = getDefaultLoreBoxPortStyleForId(spec.id)
    if (!ov) {
      return {
        id: spec.id,
        side: spec.side,
        offset: spec.offset,
        shape: defaults.shape,
        size: defaults.size,
        visibility: defaults.visibility
      }
    }
    return {
      id: spec.id,
      side: sanitizePerimeterSide(ov.side, spec.side),
      offset: clampPerimeterOffset(ov.offset ?? spec.offset),
      ...(ov.label?.trim() ? { label: ov.label.trim() } : {}),
      shape: sanitizeCustomPortShape(ov.shape, defaults.shape),
      ...(normalizeHexColor(ov.color) ? { color: normalizeHexColor(ov.color) } : {}),
      size: sanitizeCustomPortSize(ov.size, defaults.size),
      visibility: sanitizeCustomPortVisibility(ov.visibility, defaults.visibility),
      ...(ov.showLabel ? { showLabel: true } : {}),
      ...(sanitizeCustomPortLabelPlacement(ov.labelPlacement)
        ? { labelPlacement: sanitizeCustomPortLabelPlacement(ov.labelPlacement) }
        : {}),
      ...(ov.disabled ? { disabled: true } : {})
    }
  })

  return [...resolvedBuiltins, ...addedPorts]
}

export function resolveActiveLoreBoxPorts(
  cfg?: Partial<LoreCalloutConfig> | null
): CustomPerimeterPort[] {
  return resolveLoreBoxPerimeterPorts(cfg).filter((p) => !p.disabled)
}

/** Shared perimeter port array sanitizer parameterized across Entities, Groups, Labels, and Lore Boxes. */
export function sanitizePortCollection(
  raw: unknown,
  options: {
    getBuiltinSpec: (id: string) => { id: string; side: PerimeterSide; offset: number } | undefined
    getDefaults: (id: string) => {
      shape: CustomPortShape
      size: CustomPortSize
      visibility: CustomPortVisibility
    }
    isBuiltinModified: (port: CustomPerimeterPort) => boolean
    hideSecrets?: boolean
  }
): CustomPerimeterPort[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined
  const hideSecrets = Boolean(options.hideSecrets)
  const seenIds = new Set<string>()
  const cleaned: CustomPerimeterPort[] = []

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const id = typeof (item as any).id === 'string' ? (item as any).id.trim() : ''
    if (!id || seenIds.has(id)) continue
    seenIds.add(id)

    const builtinSpec = options.getBuiltinSpec(id)
    const defaults = options.getDefaults(id)
    const side = sanitizePerimeterSide((item as any).side, builtinSpec?.side ?? 'right')
    const rawOffset = Number((item as any).offset)
    const offset = clampPerimeterOffset(
      Number.isFinite(rawOffset) ? rawOffset : (builtinSpec?.offset ?? 0.5)
    )
    const disabled = Boolean(builtinSpec && (item as any).disabled)

    if (!builtinSpec && Boolean((item as any).disabled)) {
      continue
    }

    const visibility = sanitizeCustomPortVisibility((item as any).visibility, defaults.visibility)
    const isPublic = visibility === 'public' && !disabled
    const label =
      (!hideSecrets || isPublic) &&
      typeof (item as any).label === 'string' &&
      (item as any).label.trim()
        ? (item as any).label.trim()
        : undefined
    const shape =
      !hideSecrets || isPublic
        ? sanitizeCustomPortShape((item as any).shape, defaults.shape)
        : defaults.shape
    const color =
      !hideSecrets || isPublic ? normalizeHexColor((item as any).color) : undefined
    const size =
      !hideSecrets || isPublic
        ? sanitizeCustomPortSize((item as any).size, defaults.size)
        : defaults.size
    const effectiveVisibility = !hideSecrets || isPublic ? visibility : defaults.visibility
    const showLabel = Boolean((!hideSecrets || isPublic) && (item as any).showLabel)
    const labelPlacement =
      !hideSecrets || isPublic
        ? sanitizeCustomPortLabelPlacement((item as any).labelPlacement)
        : undefined

    const entry: CustomPerimeterPort = {
      id,
      side,
      offset,
      ...(label ? { label } : {}),
      ...(shape !== defaults.shape ? { shape } : {}),
      ...(color ? { color } : {}),
      ...(size !== defaults.size ? { size } : {}),
      ...(effectiveVisibility !== defaults.visibility ? { visibility: effectiveVisibility } : {}),
      ...(showLabel ? { showLabel: true } : {}),
      ...(labelPlacement ? { labelPlacement } : {}),
      ...(disabled ? { disabled: true } : {})
    }

    if (builtinSpec && !options.isBuiltinModified(entry)) {
      continue
    }

    cleaned.push(entry)
  }

  return cleaned.length > 0 ? cleaned : undefined
}

export function sanitizeLoreBoxPorts(
  raw: unknown,
  hideSecrets = false
): CustomPerimeterPort[] | undefined {
  return sanitizePortCollection(raw, {
    getBuiltinSpec: getLoreBoxBuiltinPortSpec,
    getDefaults: getDefaultLoreBoxPortStyleForId,
    isBuiltinModified: isLoreBoxBuiltinPortModified,
    hideSecrets
  })
}

export const LORE_BOX_MIN_WIDTH = 190
export const LORE_BOX_MAX_WIDTH = 520
export const LORE_BOX_MIN_HEIGHT = 86
export const LORE_BOX_MAX_HEIGHT = 460
export const LORE_BOX_DEFAULT_WIDTH = 248
export const LORE_BOX_DEFAULT_HEIGHT = 136

export const ALL_LORE_SECTIONS: LoreSectionKey[] = ['public', 'rumors', 'party', 'dm', 'pov']
export const LORE_EDGE_SECTIONS: LoreSectionKey[] = ['public', 'rumors', 'party', 'dm']

export interface LoreSectionMeta {
  key: LoreSectionKey
  label: string
  shortLabel: string
  fieldKey: 'publicNotes' | 'rumorsNotes' | 'partyNotes' | 'dmNotes' | 'povNotes'
  accentColor: string
  staggerIndex: number
}

export const LORE_SECTION_META: Record<LoreSectionKey, LoreSectionMeta> = {
  public: {
    key: 'public',
    label: 'Public Lore',
    shortLabel: 'Public Lore',
    fieldKey: 'publicNotes',
    accentColor: '#3b82f6',
    staggerIndex: 0
  },
  rumors: {
    key: 'rumors',
    label: 'Rumors & Whispers',
    shortLabel: 'Rumors',
    fieldKey: 'rumorsNotes',
    accentColor: '#0d9488',
    staggerIndex: 1
  },
  party: {
    key: 'party',
    label: 'Party Notes & Theories',
    shortLabel: 'Party Notes',
    fieldKey: 'partyNotes',
    accentColor: '#6366f1',
    staggerIndex: 2
  },
  dm: {
    key: 'dm',
    label: 'DM Secrets',
    shortLabel: 'DM Secret',
    fieldKey: 'dmNotes',
    accentColor: '#f59e0b',
    staggerIndex: 3
  },
  pov: {
    key: 'pov',
    label: 'POV Notes (Sub-Map)',
    shortLabel: 'POV Notes',
    fieldKey: 'povNotes',
    accentColor: '#8b5cf6',
    staggerIndex: 4
  }
}

export function isValidLoreSectionKey(val: unknown): val is LoreSectionKey {
  return (
    val === 'public' ||
    val === 'rumors' ||
    val === 'party' ||
    val === 'dm' ||
    val === 'pov'
  )
}

/** Formats the synthetic canvas node ID for a parent entity/group/connection's pinned Lore Box. */
export function makeLoreNodeId(parentId: string, section: LoreSectionKey): string {
  return `${LORE_NODE_PREFIX}${parentId}::${section}`
}

/** Formats the synthetic canvas edge ID for a Lore Box's leader line. */
export function makeLoreTetherId(parentId: string, section: LoreSectionKey): string {
  return `${LORE_TETHER_PREFIX}${makeLoreNodeId(parentId, section)}`
}

export function isEdgeProxyParentId(id: string | null | undefined): boolean {
  return Boolean(id && id.startsWith(EDGE_PROXY_PREFIX))
}

export function getEdgeIdFromProxyParentId(id: string): string {
  return id.startsWith(EDGE_PROXY_PREFIX) ? id.slice(EDGE_PROXY_PREFIX.length) : id
}

/** Parses `lore::<parentId>::<section>` back into its canonical parent ID (`nodeId` or `proxy-<edgeId>`) and section key. */
export function parseLoreNodeId(
  id: string | null | undefined
): { parentId: string; section: LoreSectionKey } | null {
  if (!id || typeof id !== 'string' || !id.startsWith(LORE_NODE_PREFIX)) return null
  const lastSep = id.lastIndexOf('::')
  if (lastSep <= LORE_NODE_PREFIX.length) return null
  const parentId = id.slice(LORE_NODE_PREFIX.length, lastSep)
  const section = id.slice(lastSep + 2)
  if (!parentId || !isValidLoreSectionKey(section)) return null
  return { parentId, section }
}

/** Parses `tether::lore::<parentId>::<section>` back into its parent ID and section key. */
export function parseLoreTetherId(
  id: string | null | undefined
): { parentId: string; section: LoreSectionKey } | null {
  if (!id || typeof id !== 'string' || !id.startsWith(LORE_TETHER_PREFIX)) return null
  return parseLoreNodeId(id.slice(LORE_TETHER_PREFIX.length))
}

/** Resolves any endpoint ID (`lore::parent::section` or direct node/proxy ID) to its canonical store ID. */
export function resolveCanonicalEndpointId(id: string): string {
  const parsed = parseLoreNodeId(id)
  return parsed ? parsed.parentId : id
}

/** Returns the live markdown/wiki-link text backing a specific lore section on an entity or group. */
export function getLoreSectionText(
  data: Partial<EntityNodeData> | undefined,
  section: LoreSectionKey
): string {
  if (!data) return ''
  switch (section) {
    case 'public':
      return data.publicNotes ?? data.description ?? ''
    case 'rumors':
      return data.rumorsNotes || ''
    case 'party':
      return data.partyNotes || ''
    case 'dm':
      return data.dmNotes || ''
    case 'pov':
      return data.povNotes || ''
  }
}

/** Computes a staggered default relative offset beside a parent entity or group frame. */
export function getDefaultLoreCalloutOffset(
  parentNode: DndNode,
  section: LoreSectionKey
): { offsetX: number; offsetY: number } {
  const d = parentNode.data || ({} as EntityNodeData)
  const isGroup = parentNode.type === 'groupRegion' || Boolean(d.isGroup)
  const parentWidth = isGroup
    ? Math.max(220, Math.round(d.groupWidth || 360))
    : Math.max(
        140,
        Math.round((d.entityWidth || 245) * (typeof d.baseScale === 'number' ? d.baseScale : 1))
      )
  const staggerIndex = LORE_SECTION_META[section].staggerIndex
  return {
    offsetX: parentWidth + 28,
    offsetY: staggerIndex * (LORE_BOX_DEFAULT_HEIGHT + 20)
  }
}

/**
 * Computes a comfortable initial Lore Callout Box width tailored to the parent label length
 * so brand-new boxes avoid instant header truncation without affecting saved legacy boxes.
 */
export function computeSmartInitialLoreBoxWidth(parentLabel: string): number {
  const len = (parentLabel || '').trim().length
  return Math.min(420, Math.max(272, Math.round(165 + len * 6.2)))
}

export interface LoreObstacleRect {
  x: number
  y: number
  w: number
  h: number
}

function rectOverlapArea(a: LoreObstacleRect, b: LoreObstacleRect, margin = 10): number {
  const ix = Math.min(a.x + a.w + margin, b.x + b.w) - Math.max(a.x - margin, b.x)
  const iy = Math.min(a.y + a.h + margin, b.y + b.h) - Math.max(a.y - margin, b.y)
  if (ix <= 0 || iy <= 0) return 0
  return ix * iy
}

/**
 * Picks the first collision-free (or lowest-overlap) quadrant around a parent entity, group, or
 * edge label pill when spawning a new Lore Box: Right -> Above -> Below -> Left.
 */
export function findBestLoreCalloutSpawnOffset(params: {
  parentOriginX: number
  parentOriginY: number
  parentWidth: number
  parentHeight: number
  boxWidth: number
  boxHeight: number
  section: LoreSectionKey
  obstacleRects: LoreObstacleRect[]
}): { offsetX: number; offsetY: number } {
  const {
    parentOriginX,
    parentOriginY,
    parentWidth,
    parentHeight,
    boxWidth,
    boxHeight,
    section,
    obstacleRects
  } = params
  const staggerIndex = LORE_SECTION_META[section].staggerIndex
  const candidates: Array<{ offsetX: number; offsetY: number }> = [
    {
      offsetX: Math.round(parentWidth + 28),
      offsetY: Math.round(staggerIndex * (boxHeight + 18))
    },
    {
      offsetX: Math.round((parentWidth - boxWidth) / 2 + staggerIndex * 24),
      offsetY: Math.round(-boxHeight - 28)
    },
    {
      offsetX: Math.round((parentWidth - boxWidth) / 2 + staggerIndex * 24),
      offsetY: Math.round(parentHeight + 34)
    },
    {
      offsetX: Math.round(-boxWidth - 28),
      offsetY: Math.round(staggerIndex * (boxHeight + 18))
    }
  ]

  let best = candidates[0]
  let bestScore = Infinity
  for (const cand of candidates) {
    const rect: LoreObstacleRect = {
      x: parentOriginX + cand.offsetX,
      y: parentOriginY + cand.offsetY,
      w: boxWidth,
      h: boxHeight
    }
    let score = 0
    for (const obs of obstacleRects) {
      score += rectOverlapArea(rect, obs, 10)
    }
    if (score === 0) return cand
    if (score < bestScore) {
      bestScore = score
      best = cand
    }
  }
  return best
}

/** Resolves clamped Lore Box dimensions (falling back to default callout card dimensions). */
export function resolveLoreCalloutDimensions(cfg?: Partial<LoreCalloutConfig> | null): {
  width: number
  height: number
} {
  const rawW = cfg?.width
  const rawH = cfg?.height
  const width =
    typeof rawW === 'number' && Number.isFinite(rawW)
      ? Math.min(LORE_BOX_MAX_WIDTH, Math.max(LORE_BOX_MIN_WIDTH, Math.round(rawW)))
      : LORE_BOX_DEFAULT_WIDTH
  const height =
    typeof rawH === 'number' && Number.isFinite(rawH)
      ? Math.min(LORE_BOX_MAX_HEIGHT, Math.max(LORE_BOX_MIN_HEIGHT, Math.round(rawH)))
      : LORE_BOX_DEFAULT_HEIGHT
  return { width, height }
}

/** Determines whether a given lore box should be visible on the active canvas. */
export function isLoreCalloutVisible(
  node: DndNode | undefined,
  section: LoreSectionKey,
  hideSecrets: boolean,
  isSubMap = false
): boolean {
  if (!node) return false
  if (section === 'dm' && hideSecrets) return false
  if (section === 'pov' && !isSubMap && !node.data?.linkedEntityId && !node.data?.povNotes?.trim()) {
    return false
  }
  return Boolean(node.data?.loreCallouts?.[section]?.visible)
}

/** Sanitizes a single lore section pointer for edge persistence and spoiler scrubbing. */
export function sanitizeLoreSectionKey(
  raw: unknown,
  hideSecrets: boolean
): LoreSectionKey | undefined {
  if (!isValidLoreSectionKey(raw)) return undefined
  if (hideSecrets && raw === 'dm') return undefined
  return raw
}

/** Returns the live markdown/wiki-link text backing a specific lore section on a connection edge. */
export function getEdgeLoreSectionText(
  data: Partial<DndEdgeData> | undefined,
  section: LoreSectionKey
): string {
  if (!data) return ''
  switch (section) {
    case 'public':
      return data.publicNotes || ''
    case 'rumors':
      return data.rumorsNotes || ''
    case 'party':
      return data.partyNotes || ''
    case 'dm':
      return data.dmNotes || ''
    case 'pov':
      return ''
  }
}

/** Computes a staggered default relative offset beside an edge label pill or midpoint anchor. */
export function getDefaultEdgeLoreCalloutOffset(
  labelWidth: number,
  _labelHeight: number,
  section: LoreSectionKey
): { offsetX: number; offsetY: number } {
  const w = Math.max(24, Math.round(labelWidth || 0))
  const staggerIndex = LORE_SECTION_META[section].staggerIndex
  return {
    offsetX: Math.round(w + 28),
    offsetY: staggerIndex * (LORE_BOX_DEFAULT_HEIGHT + 20)
  }
}

/** Returns true if a Lore Box has any non-default leader line locks, anchors, or stroke/routing overrides. */
export function hasCustomLoreTetherRouting(cfg?: Partial<LoreCalloutConfig> | null): boolean {
  if (!cfg) return false
  return Boolean(
    cfg.tetherParentAnchor ||
      cfg.tetherParentPortId ||
      cfg.tetherBoxAnchor ||
      cfg.tetherBoxPortId ||
      (cfg.tetherPathStyle && cfg.tetherPathStyle !== 'curved') ||
      (cfg.tetherLineStyle && cfg.tetherLineStyle !== 'dashed') ||
      (cfg.tetherWaypoints && cfg.tetherWaypoints.length > 0)
  )
}

/** Determines whether a connection edge's pinned Lore Box should be visible on the active canvas. */
export function isEdgeLoreCalloutVisible(
  edge: DndEdge | undefined,
  section: LoreSectionKey,
  hideSecrets: boolean
): boolean {
  if (!edge || section === 'pov') return false
  if (section === 'dm' && hideSecrets) return false
  return Boolean(edge.data?.loreCallouts?.[section]?.visible)
}

function sanitizeTetherAnchor(raw: unknown): PerimeterAnchor | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  if (typeof (raw as any).side !== 'string' || typeof (raw as any).offset !== 'number') {
    return undefined
  }
  const s = (raw as any).side
  if (s !== 'top' && s !== 'right' && s !== 'bottom' && s !== 'left') return undefined
  return {
    side: s,
    offset: clampPerimeterOffset((raw as any).offset)
  }
}

function sanitizeTetherPathStyle(raw: unknown): LoreTetherPathStyle | undefined {
  return raw === 'straight' ? 'straight' : undefined
}

function sanitizeTetherLineStyle(raw: unknown): LoreTetherLineStyle | undefined {
  if (raw === 'solid' || raw === 'dotted') return raw
  return undefined
}

function sanitizeTetherWaypoints(raw: unknown): LoreTetherWaypoint[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined
  const out: LoreTetherWaypoint[] = []
  for (const w of raw) {
    if (!w || typeof w !== 'object') continue
    const id = typeof (w as any).id === 'string' ? (w as any).id.trim() : ''
    const dx = Number((w as any).dx)
    const dy = Number((w as any).dy)
    if (!id || !Number.isFinite(dx) || !Number.isFinite(dy)) continue
    out.push({
      id,
      dx: Math.round(dx * 10) / 10,
      dy: Math.round(dy * 10) / 10
    })
  }
  return out.length > 0 ? out : undefined
}

/** Sanitizes per-node or per-edge `loreCallouts` configuration for disk persistence and Player scrubbing. */
export function sanitizeLoreCallouts(
  raw: unknown,
  hideSecrets: boolean,
  allowedSections: readonly LoreSectionKey[] = ALL_LORE_SECTIONS
): EntityLoreCallouts | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const out: EntityLoreCallouts = {}
  let count = 0
  for (const key of allowedSections) {
    if (hideSecrets && key === 'dm') continue
    const cfg = (raw as Record<string, any>)[key]
    if (!cfg || typeof cfg !== 'object') continue
    const offsetX =
      typeof cfg.offsetX === 'number' && Number.isFinite(cfg.offsetX)
        ? Math.round(cfg.offsetX)
        : 273
    const offsetY =
      typeof cfg.offsetY === 'number' && Number.isFinite(cfg.offsetY) ? Math.round(cfg.offsetY) : 0
    const entry: LoreCalloutConfig = {
      visible: Boolean(cfg.visible),
      offsetX,
      offsetY
    }
    if (typeof cfg.width === 'number' && Number.isFinite(cfg.width)) {
      entry.width = Math.min(LORE_BOX_MAX_WIDTH, Math.max(LORE_BOX_MIN_WIDTH, Math.round(cfg.width)))
    }
    if (typeof cfg.height === 'number' && Number.isFinite(cfg.height)) {
      entry.height = Math.min(
        LORE_BOX_MAX_HEIGHT,
        Math.max(LORE_BOX_MIN_HEIGHT, Math.round(cfg.height))
      )
    }
    if (cfg.showTether === false) {
      entry.showTether = false
    }
    const cleanPorts = sanitizeLoreBoxPorts(cfg.customPorts, hideSecrets)
    if (cleanPorts) {
      entry.customPorts = cleanPorts
    }
    const cleanParentAnchor = sanitizeTetherAnchor(cfg.tetherParentAnchor)
    if (cleanParentAnchor) {
      entry.tetherParentAnchor = cleanParentAnchor
    }
    const cleanParentPortId =
      typeof cfg.tetherParentPortId === 'string' && cfg.tetherParentPortId.trim()
        ? cfg.tetherParentPortId.trim()
        : undefined
    if (cleanParentPortId) {
      entry.tetherParentPortId = cleanParentPortId
    }
    const cleanBoxAnchor = sanitizeTetherAnchor(cfg.tetherBoxAnchor)
    if (cleanBoxAnchor) {
      entry.tetherBoxAnchor = cleanBoxAnchor
    }
    const cleanBoxPortId =
      typeof cfg.tetherBoxPortId === 'string' && cfg.tetherBoxPortId.trim()
        ? cfg.tetherBoxPortId.trim()
        : undefined
    if (cleanBoxPortId) {
      entry.tetherBoxPortId = cleanBoxPortId
    }
    const cleanPathStyle = sanitizeTetherPathStyle(cfg.tetherPathStyle)
    if (cleanPathStyle) {
      entry.tetherPathStyle = cleanPathStyle
    }
    const cleanLineStyle = sanitizeTetherLineStyle(cfg.tetherLineStyle)
    if (cleanLineStyle) {
      entry.tetherLineStyle = cleanLineStyle
    }
    const cleanWaypoints = sanitizeTetherWaypoints(cfg.tetherWaypoints)
    if (cleanWaypoints) {
      entry.tetherWaypoints = cleanWaypoints
    }
    const cleanAttribution =
      typeof cfg.attribution === 'string' && cfg.attribution.trim()
        ? cfg.attribution.trim().slice(0, 140)
        : undefined
    if (cleanAttribution) {
      entry.attribution = cleanAttribution
    }
    out[key] = entry
    count++
  }
  return count > 0 ? out : undefined
}
