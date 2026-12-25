import {
  CameraBookmark,
  CampaignEdition,
  CampaignFileV2,
  CampaignSnapshot,
  CanvasTheme,
  ConnectionPreset,
  CrossMapPortalLink,
  CustomEntityType,
  CustomMetaLinkVerb,
  CustomPerimeterPort,
  DndEdge,
  DndNode,
  EntityNodeData,
  FieldDiffEntry,
  LoreSectionKey,
  PerimeterAnchor,
  SubMapDocument
} from '../types'
import { sanitizeLensColor, sanitizeLensTag } from './subMapLens'
import { sanitizeCustomMetaLinkVerbs, sanitizeMetaLinkVerb } from './metaLinkVerbs'
import {
  clampPerimeterOffset,
  getBuiltinPortSpec,
  getDefaultLabelPortStyleForId,
  getDefaultPortStyleForId,
  getLabelBuiltinPortSpec,
  isBuiltinPortModified,
  isLabelBuiltinPortModified,
  sanitizePerimeterSide
} from './graphPipeline'
import {
  ALL_LORE_SECTIONS,
  LORE_EDGE_SECTIONS,
  LORE_SECTION_META,
  sanitizeLoreCallouts,
  sanitizeLoreSectionKey,
  sanitizePortCollection
} from './loreCalloutUtils'
import { CAMPAIGN_FILE_FORMAT_ID } from '../../../shared/campaignFileUtils'

export function sanitizeCustomPorts(
  raw: unknown,
  isGroup = false,
  hideSecrets = false
): CustomPerimeterPort[] | undefined {
  return sanitizePortCollection(raw, {
    getBuiltinSpec: getBuiltinPortSpec,
    getDefaults: (id) => getDefaultPortStyleForId(id, isGroup),
    isBuiltinModified: (entry) => isBuiltinPortModified(entry, isGroup),
    hideSecrets
  })
}

export function sanitizeLabelPorts(
  raw: unknown,
  hideSecrets = false
): CustomPerimeterPort[] | undefined {
  return sanitizePortCollection(raw, {
    getBuiltinSpec: getLabelBuiltinPortSpec,
    getDefaults: getDefaultLabelPortStyleForId,
    isBuiltinModified: isLabelBuiltinPortModified,
    hideSecrets
  })
}

function sanitizePerimeterAnchor(
  raw: unknown,
  fallbackSide: 'top' | 'right' | 'bottom' | 'left'
): PerimeterAnchor | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  if (typeof (raw as any).side !== 'string' || typeof (raw as any).offset !== 'number') {
    return undefined
  }
  return {
    side: sanitizePerimeterSide((raw as any).side, fallbackSide),
    offset: clampPerimeterOffset((raw as any).offset)
  }
}

function sanitizeBannerPositionX(raw: unknown): number | undefined {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.min(100, Math.max(0, Math.round(raw)))
  }
  if (typeof raw === 'string') {
    const normalized = raw.trim().toLowerCase()
    if (normalized === 'left') return 0
    if (normalized === 'center') return 50
    if (normalized === 'right') return 100
  }
  return undefined
}

function formatBannerPositionX(raw: unknown): string {
  const normalized = sanitizeBannerPositionX(raw) ?? 50
  if (normalized === 0) return 'Left (0%)'
  if (normalized === 50) return 'Center (50%)'
  if (normalized === 100) return 'Right (100%)'
  return `${normalized}%`
}

export function sanitizePortalLinks(raw: unknown): CrossMapPortalLink[] | undefined {
  if (!Array.isArray(raw)) return undefined
  const seen = new Set<string>()
  const out: CrossMapPortalLink[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const targetSubMapId =
      typeof (item as any).targetSubMapId === 'string'
        ? (item as any).targetSubMapId.trim()
        : ''
    if (!targetSubMapId) continue
    const rawId = typeof (item as any).id === 'string' ? (item as any).id.trim() : ''
    const id = rawId || `portal-${crypto.randomUUID()}`
    if (seen.has(id)) continue
    seen.add(id)
    const targetNodeId =
      typeof (item as any).targetNodeId === 'string' && (item as any).targetNodeId.trim()
        ? (item as any).targetNodeId.trim()
        : undefined
    const label =
      typeof (item as any).label === 'string' && (item as any).label.trim()
        ? (item as any).label.trim().slice(0, 48)
        : undefined
    const dmOnly = Boolean((item as any).dmOnly)
    out.push({
      id,
      targetSubMapId,
      ...(targetNodeId ? { targetNodeId } : {}),
      ...(label ? { label } : {}),
      ...(dmOnly ? { dmOnly: true } : {})
    })
  }
  return out.length > 0 ? out : undefined
}

export function sanitizeSpoilerWatchlist(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined
  const seen = new Set<string>()
  const out: string[] = []
  for (const item of raw) {
    if (typeof item !== 'string') continue
    const trimmed = item.trim().replace(/\s+/g, ' ')
    if (!trimmed) continue
    const key = trimmed.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(trimmed.slice(0, 64))
    if (out.length >= 120) break
  }
  return out.length > 0 ? out : undefined
}

export function getNodeSubMapIds(
  data?: Pick<EntityNodeData, 'subMapId' | 'subMapIds'> | null
): string[] {
  if (!data) return []
  const seen = new Set<string>()
  const out: string[] = []
  const addId = (raw: unknown) => {
    if (typeof raw !== 'string') return
    const trimmed = raw.trim()
    if (!trimmed || seen.has(trimmed)) return
    seen.add(trimmed)
    out.push(trimmed)
  }
  if (Array.isArray(data.subMapIds)) {
    for (const id of data.subMapIds) addId(id)
  }
  if (typeof data.subMapId === 'string') {
    const trimmed = data.subMapId.trim()
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed)
      out.unshift(trimmed)
    }
  }
  return out
}

export function withNodeSubMapIds(
  data: EntityNodeData,
  nextIds: ReadonlyArray<string>
): EntityNodeData {
  const { subMapId: _dropId, subMapIds: _dropArr, ...rest } = data
  const seen = new Set<string>()
  const clean: string[] = []
  for (const raw of nextIds) {
    if (typeof raw !== 'string') continue
    const trimmed = raw.trim()
    if (!trimmed || seen.has(trimmed)) continue
    seen.add(trimmed)
    clean.push(trimmed)
  }
  if (clean.length === 0) return rest
  return {
    ...rest,
    subMapIds: clean,
    subMapId: clean[0]
  }
}

export function getVisibleAttachedSubMaps(
  ownerData: Pick<EntityNodeData, 'subMapId' | 'subMapIds' | 'isHidden'> | undefined,
  subMaps: Record<string, SubMapDocument>,
  hideSecrets: boolean
): Array<{ subMap: SubMapDocument; visibleNodeCount: number }> {
  if (!ownerData) return []
  if (hideSecrets && ownerData.isHidden) return []
  const ids = getNodeSubMapIds(ownerData)
  const out: Array<{ subMap: SubMapDocument; visibleNodeCount: number }> = []
  for (const id of ids) {
    const sm = subMaps[id]
    if (!sm) continue
    if (hideSecrets && !sm.playerVisible) continue
    const visibleNodeCount = hideSecrets
      ? (sm.nodes || []).filter((n) => !n.data?.isHidden).length
      : (sm.nodes || []).length
    out.push({ subMap: sm, visibleNodeCount })
  }
  return out
}

export function resolveDefaultSubMapTitle(
  ownerLabel: string,
  existingSubMaps: ReadonlyArray<SubMapDocument>
): string {
  const base = `${ownerLabel}'s Map`
  const used = new Set(existingSubMaps.map((sm) => (sm.title || '').trim().toLowerCase()))
  if (!used.has(base.toLowerCase())) return base
  let idx = 2
  while (used.has(`${base} ${idx}`.toLowerCase())) idx++
  return `${base} ${idx}`
}

export function cleanNodeForPersistence(node: DndNode): DndNode {
  const {
    isSearchFaded: _sf,
    isDegreeFaded: _df,
    isSpotlighted: _sp,
    diffStatus: _ds,
    _computedScale: _cs,
    description,
    publicNotes,
    ...restData
  } = node.data || { label: 'Entity', entityType: 'NPC' }

  const resolvedPublic = publicNotes !== undefined ? publicNotes : description || ''
  const isPortalNode = node.type === 'portal' || Boolean(restData.isPortal)
  const isGroupNode = !isPortalNode && (node.type === 'groupRegion' || Boolean(restData.isGroup))
  const sanitizedEntityWidth =
    !isGroupNode && !isPortalNode && typeof restData.entityWidth === 'number' && Number.isFinite(restData.entityWidth) && restData.entityWidth > 0
      ? Math.round(restData.entityWidth)
      : undefined
  const sanitizedEntityHeight =
    !isGroupNode && !isPortalNode && typeof restData.entityHeight === 'number' && Number.isFinite(restData.entityHeight) && restData.entityHeight > 0
      ? Math.round(restData.entityHeight)
      : undefined
  const sanitizedCustomPorts = sanitizeCustomPorts(restData.customPorts, isGroupNode, false)
  const sanitizedLoreCallouts = sanitizeLoreCallouts(restData.loreCallouts, false)
  const sanitizedBannerPositionX = isGroupNode
    ? sanitizeBannerPositionX(restData.groupBannerPositionX)
    : undefined
  const sanitizedPortalLinks = sanitizePortalLinks(restData.portalLinks)
  const sanitizedPortalTargetSubMapId =
    isPortalNode && typeof restData.portalTargetSubMapId === 'string' && restData.portalTargetSubMapId.trim()
      ? restData.portalTargetSubMapId.trim()
      : undefined
  const sanitizedPortalTargetNodeId =
    isPortalNode && typeof restData.portalTargetNodeId === 'string' && restData.portalTargetNodeId.trim()
      ? restData.portalTargetNodeId.trim()
      : undefined
  const sanitizedPortalDmOnly = isPortalNode && Boolean(restData.portalDmOnly)
  const {
    entityWidth: _ew,
    entityHeight: _eh,
    customPorts: _cp,
    loreCallouts: _lc,
    groupBannerPositionX: _gbpx,
    portalLinks: _pl,
    portalTargetSubMapId: _ptsm,
    portalTargetNodeId: _ptn,
    portalDmOnly: _pdm,
    isPortal: _ip,
    subMapId: rawSubMapId,
    subMapIds: rawSubMapIds,
    ...cleanRestData
  } = restData
  const normalizedSubMapIds = isPortalNode
    ? []
    : getNodeSubMapIds({
        subMapId: rawSubMapId,
        subMapIds: rawSubMapIds
      })

  return {
    id: node.id,
    type: isPortalNode ? 'portal' : isGroupNode ? 'groupRegion' : 'entity',
    position: {
      x: Math.round(node.position.x * 100) / 100,
      y: Math.round(node.position.y * 100) / 100
    },
    data: {
      ...cleanRestData,
      ...(normalizedSubMapIds.length > 0
        ? { subMapIds: normalizedSubMapIds, subMapId: normalizedSubMapIds[0] }
        : {}),
      ...(sanitizedEntityWidth !== undefined ? { entityWidth: sanitizedEntityWidth } : {}),
      ...(sanitizedEntityHeight !== undefined ? { entityHeight: sanitizedEntityHeight } : {}),
      ...(sanitizedCustomPorts ? { customPorts: sanitizedCustomPorts } : {}),
      ...(sanitizedLoreCallouts ? { loreCallouts: sanitizedLoreCallouts } : {}),
      ...(sanitizedBannerPositionX !== undefined
        ? { groupBannerPositionX: sanitizedBannerPositionX }
        : {}),
      ...(sanitizedPortalLinks ? { portalLinks: sanitizedPortalLinks } : {}),
      ...(isPortalNode
        ? {
            isPortal: true,
            entityType: cleanRestData.entityType || 'Portal',
            ...(sanitizedPortalTargetSubMapId
              ? { portalTargetSubMapId: sanitizedPortalTargetSubMapId }
              : {}),
            ...(sanitizedPortalTargetNodeId
              ? { portalTargetNodeId: sanitizedPortalTargetNodeId }
              : {}),
            ...(sanitizedPortalDmOnly ? { portalDmOnly: true } : {})
          }
        : isGroupNode
          ? { isGroup: true, entityType: cleanRestData.entityType || 'Group' }
          : {}),
      publicNotes: resolvedPublic
    }
  }
}

export function cleanEdgeWithVerbs(
  edge: DndEdge,
  customMetaVerbs?: CustomMetaLinkVerb[]
): DndEdge {
  const {
    isSearchFaded: _sf,
    isDegreeFaded: _df,
    isSpotlighted: _sp,
    diffStatus: _ds,
    sourceAnchor: rawSourceAnchor,
    targetAnchor: rawTargetAnchor,
    sourceLoreSection: rawSourceLoreSection,
    targetLoreSection: rawTargetLoreSection,
    loreCallouts: rawLoreCallouts,
    labelPorts: rawLabelPorts,
    metaVerb: rawMetaVerb,
    portalLinks: rawPortalLinks,
    ...restData
  } = edge.data || {}

  const sanitizedSourceAnchor = sanitizePerimeterAnchor(rawSourceAnchor, 'right')
  const sanitizedTargetAnchor = sanitizePerimeterAnchor(rawTargetAnchor, 'left')
  const sanitizedSourceLoreSection = sanitizeLoreSectionKey(rawSourceLoreSection, false)
  const sanitizedTargetLoreSection = sanitizeLoreSectionKey(rawTargetLoreSection, false)
  const sanitizedLoreCallouts = sanitizeLoreCallouts(rawLoreCallouts, false, LORE_EDGE_SECTIONS)
  const sanitizedLabelPorts = restData.label ? sanitizeLabelPorts(rawLabelPorts, false) : undefined
  const sanitizedMetaVerb = sanitizeMetaLinkVerb(rawMetaVerb, customMetaVerbs)
  const sanitizedPortalLinks = sanitizePortalLinks(rawPortalLinks)

  return {
    id: edge.id,
    type: 'dndEdge',
    source: edge.source,
    target: edge.target,
    sourceHandle: edge.sourceHandle ?? null,
    targetHandle: edge.targetHandle ?? null,
    data: {
      ...restData,
      ...(sanitizedSourceAnchor ? { sourceAnchor: sanitizedSourceAnchor } : {}),
      ...(sanitizedTargetAnchor ? { targetAnchor: sanitizedTargetAnchor } : {}),
      ...(sanitizedSourceLoreSection ? { sourceLoreSection: sanitizedSourceLoreSection } : {}),
      ...(sanitizedTargetLoreSection ? { targetLoreSection: sanitizedTargetLoreSection } : {}),
      ...(sanitizedLoreCallouts ? { loreCallouts: sanitizedLoreCallouts } : {}),
      ...(sanitizedLabelPorts ? { labelPorts: sanitizedLabelPorts } : {}),
      ...(sanitizedMetaVerb ? { metaVerb: sanitizedMetaVerb } : {}),
      ...(sanitizedPortalLinks ? { portalLinks: sanitizedPortalLinks } : {})
    }
  }
}

export function cleanEdgeForPersistence(edge: DndEdge): DndEdge {
  return cleanEdgeWithVerbs(edge)
}

export function cleanSubMapForPersistence(
  raw: SubMapDocument,
  customMetaVerbs?: CustomMetaLinkVerb[]
): SubMapDocument {
  const validThemes: CanvasTheme[] = ['modern', 'arcane', 'parchment', 'corkboard']
  const canvasTheme =
    raw.canvasTheme && validThemes.includes(raw.canvasTheme) ? raw.canvasTheme : undefined
  const cameraBookmarks = Array.isArray(raw.cameraBookmarks)
    ? raw.cameraBookmarks
        .filter(
          (b: any) =>
            b &&
            typeof b.label === 'string' &&
            typeof b.centerX === 'number' &&
            typeof b.centerY === 'number' &&
            typeof b.zoom === 'number'
        )
        .map((b: any) => ({
          id: b.id || crypto.randomUUID(),
          label: b.label,
          centerX: b.centerX,
          centerY: b.centerY,
          zoom: b.zoom,
          playerVisible: b.playerVisible !== false
        }))
    : undefined

  const lensTag = sanitizeLensTag(raw.lensTag)
  const lensColor = lensTag ? sanitizeLensColor(raw.lensColor) : undefined
  const narratorSubtitle =
    typeof raw.narratorSubtitle === 'string' && raw.narratorSubtitle.trim()
      ? raw.narratorSubtitle.trim().slice(0, 140)
      : undefined

  return {
    id: raw.id,
    ...(typeof raw.title === 'string' && raw.title.trim() ? { title: raw.title.trim() } : {}),
    ...(canvasTheme ? { canvasTheme } : {}),
    ...(lensTag ? { lensTag } : {}),
    ...(lensColor ? { lensColor } : {}),
    ...(narratorSubtitle ? { narratorSubtitle } : {}),
    playerVisible: Boolean(raw.playerVisible),
    nodes: Array.isArray(raw.nodes) ? raw.nodes.map(cleanNodeForPersistence) : [],
    edges: Array.isArray(raw.edges)
      ? raw.edges.map((e) => cleanEdgeWithVerbs(e, customMetaVerbs))
      : [],
    ...(cameraBookmarks && cameraBookmarks.length > 0 ? { cameraBookmarks } : {})
  }
}

export function cleanSubMapsRegistry(
  raw: unknown,
  customMetaVerbs?: CustomMetaLinkVerb[]
): Record<string, SubMapDocument> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const out: Record<string, SubMapDocument> = {}
  let count = 0
  for (const [key, val] of Object.entries(raw as Record<string, any>)) {
    if (!val || typeof val !== 'object') continue
    const id = typeof val.id === 'string' && val.id.trim() ? val.id.trim() : key
    if (!id) continue
    out[id] = cleanSubMapForPersistence({ ...val, id }, customMetaVerbs)
    count++
  }
  return count > 0 ? out : undefined
}

export function serializeCampaign(params: {
  edition?: CampaignEdition
  campaignTitle: string
  canvasTheme: CanvasTheme
  nodes: DndNode[]
  edges: DndEdge[]
  connectionPresets: ConnectionPreset[]
  customEntityTypes: CustomEntityType[]
  customMetaVerbs?: CustomMetaLinkVerb[]
  snapshots: CampaignSnapshot[]
  cameraBookmarks?: CameraBookmark[]
  subMaps?: Record<string, SubMapDocument>
  spoilerWatchlist?: string[]
}): string {
  const cleanedCustomVerbs = sanitizeCustomMetaLinkVerbs(params.customMetaVerbs)
  const verbFilter = cleanedCustomVerbs.length > 0 ? cleanedCustomVerbs : undefined
  const cleanedSubMaps = cleanSubMapsRegistry(params.subMaps, verbFilter)
  const cleanedWatchlist =
    params.edition === 'player' ? undefined : sanitizeSpoilerWatchlist(params.spoilerWatchlist)
  const payload: CampaignFileV2 = {
    version: 2,
    format: CAMPAIGN_FILE_FORMAT_ID,
    ...(params.edition === 'player' ? { edition: 'player' } : {}),
    campaignTitle: params.campaignTitle,
    canvasTheme: params.canvasTheme,
    nodes: params.nodes.map(cleanNodeForPersistence),
    edges: params.edges.map((e) => cleanEdgeWithVerbs(e, verbFilter)),
    connectionPresets: params.connectionPresets,
    customEntityTypes: params.customEntityTypes,
    ...(cleanedCustomVerbs.length > 0 ? { customMetaVerbs: cleanedCustomVerbs } : {}),
    snapshots: params.snapshots.map((s) => {
      const snapSubMaps = cleanSubMapsRegistry(s.subMaps, verbFilter)
      return {
        ...s,
        nodes: s.nodes.map(cleanNodeForPersistence),
        edges: s.edges.map((e) => cleanEdgeWithVerbs(e, verbFilter)),
        ...(snapSubMaps ? { subMaps: snapSubMaps } : {})
      }
    }),
    ...(params.cameraBookmarks && params.cameraBookmarks.length > 0
      ? { cameraBookmarks: params.cameraBookmarks }
      : {}),
    ...(cleanedSubMaps ? { subMaps: cleanedSubMaps } : {}),
    ...(cleanedWatchlist ? { spoilerWatchlist: cleanedWatchlist } : {})
  }
  return JSON.stringify(payload, null, 2)
}

/**
 * Exports a single nested `SubMapDocument` (plus any deeper nested descendant sub-maps it owns)
 * as a clean standalone `CampaignFileV2` `.dcmind` file so players or DMs can open and edit it independently.
 */
export function serializeSubMapAsStandaloneCampaign(params: {
  subMap: SubMapDocument
  fallbackTitle: string
  fallbackTheme: CanvasTheme
  connectionPresets: ConnectionPreset[]
  customEntityTypes: CustomEntityType[]
  customMetaVerbs?: CustomMetaLinkVerb[]
  allSubMaps?: Record<string, SubMapDocument>
}): string {
  const nestedDescendants: Record<string, SubMapDocument> = {}
  const visited = new Set<string>([params.subMap.id])
  const queue: DndNode[] = [...(params.subMap.nodes || [])]
  const registry = params.allSubMaps || {}

  const cleanedCustomVerbs = sanitizeCustomMetaLinkVerbs(params.customMetaVerbs)
  const verbFilter = cleanedCustomVerbs.length > 0 ? cleanedCustomVerbs : undefined
  while (queue.length > 0) {
    const n = queue.shift()!
    for (const childId of getNodeSubMapIds(n.data)) {
      if (!visited.has(childId) && registry[childId]) {
        visited.add(childId)
        nestedDescendants[childId] = cleanSubMapForPersistence(registry[childId], verbFilter)
        queue.push(...(registry[childId].nodes || []))
      }
    }
  }

  // Strip `linkedEntityId` from top-level standalone nodes AND strip any descendant `linkedEntityId`
  // pointing outside the exported bundle (preventing dangling references to the removed parent Overmap).
  const standaloneNodes = (params.subMap.nodes || []).map((n) => {
    const cleaned = cleanNodeForPersistence(n)
    const { linkedEntityId: _l, ...rest } = cleaned.data
    return { ...cleaned, data: rest }
  })

  const exportedNodeIds = new Set<string>(standaloneNodes.map((n) => n.id))
  for (const desc of Object.values(nestedDescendants)) {
    for (const dn of desc.nodes || []) exportedNodeIds.add(dn.id)
  }
  for (const [descId, desc] of Object.entries(nestedDescendants)) {
    nestedDescendants[descId] = {
      ...desc,
      nodes: (desc.nodes || []).map((dn) => {
        if (!dn.data?.linkedEntityId || exportedNodeIds.has(dn.data.linkedEntityId)) return dn
        const { linkedEntityId: _drop, ...rest } = dn.data
        return { ...dn, data: rest }
      })
    }
  }

  return serializeCampaign({
    campaignTitle: params.subMap.title?.trim() || params.fallbackTitle,
    canvasTheme: params.subMap.canvasTheme || params.fallbackTheme,
    nodes: standaloneNodes,
    edges: params.subMap.edges || [],
    connectionPresets: params.connectionPresets,
    customEntityTypes: params.customEntityTypes,
    ...(params.customMetaVerbs && params.customMetaVerbs.length > 0
      ? { customMetaVerbs: params.customMetaVerbs }
      : {}),
    snapshots: [],
    cameraBookmarks: params.subMap.cameraBookmarks,
    subMaps: Object.keys(nestedDescendants).length > 0 ? nestedDescendants : undefined
  })
}

export function migrateLoadedCampaign(raw: any): {
  edition: CampaignEdition
  campaignTitle: string
  canvasTheme: CanvasTheme
  nodes: DndNode[]
  edges: DndEdge[]
  connectionPresets: ConnectionPreset[]
  customEntityTypes: CustomEntityType[]
  customMetaVerbs: CustomMetaLinkVerb[]
  snapshots: CampaignSnapshot[]
  cameraBookmarks: CameraBookmark[]
  subMaps: Record<string, SubMapDocument>
  spoilerWatchlist: string[]
} {
  const edition: CampaignEdition = raw?.edition === 'player' ? 'player' : 'dm'
  const validThemes: CanvasTheme[] = ['modern', 'arcane', 'parchment', 'corkboard']
  const canvasTheme: CanvasTheme = validThemes.includes(raw?.canvasTheme)
    ? raw.canvasTheme
    : 'modern'

  const customMetaVerbs = sanitizeCustomMetaLinkVerbs(raw?.customMetaVerbs)
  const verbFilter = customMetaVerbs.length > 0 ? customMetaVerbs : undefined

  const nodes: DndNode[] = Array.isArray(raw?.nodes)
    ? raw.nodes.map((n: any) => cleanNodeForPersistence(n as DndNode))
    : []

  const edges: DndEdge[] = Array.isArray(raw?.edges)
    ? raw.edges.map((e: any) => cleanEdgeWithVerbs(e as DndEdge, verbFilter))
    : []

  const defaultPresets: ConnectionPreset[] = [
    { label: 'Allied', color: '#10b981', lineStyle: 'solid', thickness: 2, direction: 'none' },
    { label: 'Commands', color: '#ef4444', lineStyle: 'solid', thickness: 3, direction: 'forward' },
    {
      label: 'Enemies',
      color: '#ef4444',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'bidirectional'
    },
    { label: 'Secret', color: '#8b5cf6', lineStyle: 'dashed', thickness: 2, direction: 'none' },
    { label: 'Seeking', color: '#3b82f6', lineStyle: 'solid', thickness: 2, direction: 'forward' },
    {
      label: 'Clue / Trail',
      color: '#eab308',
      lineStyle: 'dotted',
      thickness: 2,
      direction: 'forward'
    },
    { label: 'Neutral', color: '#94a3b8', lineStyle: 'solid', thickness: 2, direction: 'none' }
  ]

  const connectionPresets: ConnectionPreset[] = Array.isArray(raw?.connectionPresets)
    ? raw.connectionPresets
    : defaultPresets

  const customEntityTypes: CustomEntityType[] = Array.isArray(raw?.customEntityTypes)
    ? raw.customEntityTypes
    : []

  const snapshots: CampaignSnapshot[] = Array.isArray(raw?.snapshots)
    ? raw.snapshots.map((s: any) => {
        const snapSubMaps = cleanSubMapsRegistry(s.subMaps, verbFilter)
        return {
          id: s.id || crypto.randomUUID(),
          title: s.title || 'Snapshot',
          sessionNumber: typeof s.sessionNumber === 'number' ? s.sessionNumber : undefined,
          createdAt: s.createdAt || new Date().toISOString(),
          summary: s.summary || '',
          playerVisible: s.playerVisible !== false,
          nodes: Array.isArray(s.nodes) ? s.nodes.map((n: any) => cleanNodeForPersistence(n)) : [],
          edges: Array.isArray(s.edges) ? s.edges.map((e: any) => cleanEdgeWithVerbs(e, verbFilter)) : [],
          ...(snapSubMaps ? { subMaps: snapSubMaps } : {})
        }
      })
    : []

  const cameraBookmarks: CameraBookmark[] = Array.isArray(raw?.cameraBookmarks)
    ? raw.cameraBookmarks
        .filter(
          (b: any) =>
            b &&
            typeof b.label === 'string' &&
            typeof b.centerX === 'number' &&
            typeof b.centerY === 'number' &&
            typeof b.zoom === 'number'
        )
        .map((b: any) => ({
          id: b.id || crypto.randomUUID(),
          label: b.label,
          centerX: b.centerX,
          centerY: b.centerY,
          zoom: b.zoom,
          playerVisible: b.playerVisible !== false
        }))
    : []

  const subMaps = cleanSubMapsRegistry(raw?.subMaps, verbFilter) || {}
  const spoilerWatchlist =
    edition === 'player' ? [] : sanitizeSpoilerWatchlist(raw?.spoilerWatchlist) || []

  return {
    edition,
    campaignTitle:
      typeof raw?.campaignTitle === 'string' ? raw.campaignTitle : 'Imported Campaign',
    canvasTheme,
    nodes,
    edges,
    connectionPresets,
    customEntityTypes,
    customMetaVerbs,
    snapshots,
    cameraBookmarks,
    subMaps,
    spoilerWatchlist
  }
}

function summarizeNoteValue(val?: string): string {
  const clean = (val || '').trim()
  if (!clean) return 'Empty'
  return clean.length > 64 ? `${clean.slice(0, 61)}…` : clean
}

/**
 * Computes human-readable field-level differences between an earlier checkpoint node (`before`)
 * and a later/live node (`after`). Scrubs DM-only fields when `hideSecrets` is true.
 */
export function computeNodeDiffFields(
  before: DndNode | undefined,
  after: DndNode | undefined,
  hideSecrets = false
): FieldDiffEntry[] {
  if (!before || !after) return []
  const b = before.data || ({} as any)
  const a = after.data || ({} as any)
  const bf = b.dndFields || {}
  const af = a.dndFields || {}
  const entries: FieldDiffEntry[] = []

  const pushScalar = (field: string, v1?: string, v2?: string, isDmOnly = false) => {
    if (hideSecrets && isDmOnly) return
    const s1 = (v1 || '').trim()
    const s2 = (v2 || '').trim()
    if (s1 !== s2) {
      entries.push({
        field,
        before: s1 || 'None',
        after: s2 || 'None',
        isDmOnly
      })
    }
  }

  pushScalar('Name', b.label, a.label)
  if (b.isGroup || a.isGroup) {
    pushScalar('Subtitle', b.groupSubtitle, a.groupSubtitle)
    pushScalar(
      'Group Backdrop',
      b.hasBackground ? `Shown (${b.groupCustomColor || b.groupColor || 'gold'})` : 'Outline Only',
      a.hasBackground ? `Shown (${a.groupCustomColor || a.groupColor || 'gold'})` : 'Outline Only'
    )
    pushScalar('Group Icon', b.groupIcon || 'Default', a.groupIcon || 'Default')
    pushScalar('Group Shape', b.groupShape || 'rounded', a.groupShape || 'rounded')
    pushScalar('Header Align', b.groupHeaderAlign || 'left', a.groupHeaderAlign || 'left')
    pushScalar('Header Position', b.groupHeaderPosition || 'top', a.groupHeaderPosition || 'top')
    pushScalar(
      'Banner Size',
      b.groupBannerCoverage != null ? `${Math.round(b.groupBannerCoverage)}%` : 'Default',
      a.groupBannerCoverage != null ? `${Math.round(a.groupBannerCoverage)}%` : 'Default'
    )
    pushScalar('Banner Fit', b.groupBannerFit || 'cover', a.groupBannerFit || 'cover')
    pushScalar('Banner Position', b.groupBannerPosition || 'top', a.groupBannerPosition || 'top')
    pushScalar(
      'Banner Horizontal',
      formatBannerPositionX(b.groupBannerPositionX),
      formatBannerPositionX(a.groupBannerPositionX)
    )
  } else {
    pushScalar('Category', String(b.entityType || ''), String(a.entityType || ''))
    pushScalar('Card Color', b.bgColor || 'Default', a.bgColor || 'Default')
    const formatCardSize = (d: any): string => {
      const hasW = typeof d.entityWidth === 'number' && Number.isFinite(d.entityWidth)
      const hasH = typeof d.entityHeight === 'number' && Number.isFinite(d.entityHeight)
      if (!hasW && !hasH) return 'Auto'
      if (hasW && hasH) return `${Math.round(d.entityWidth)}×${Math.round(d.entityHeight)}px`
      if (hasW) return `${Math.round(d.entityWidth)}×Auto px`
      return `Auto×${Math.round(d.entityHeight)}px`
    }
    pushScalar('Card Size', formatCardSize(b), formatCardSize(a))
  }
  pushScalar('Standing', bf.disposition, af.disposition)
  pushScalar('Quest Status', bf.questStatus, af.questStatus)
  pushScalar('Rarity', bf.rarity, af.rarity)
  pushScalar('Holder', bf.holder, af.holder)
  pushScalar('Faction', bf.faction, af.faction)
  pushScalar('Region', bf.region, af.region)
  pushScalar('Influence', bf.influence, af.influence)
  pushScalar('HQ', bf.headquarters, af.headquarters)
  pushScalar('Objective', bf.goal, af.goal)

  const bAliases = [...(b.aliases || [])].join(', ')
  const aAliases = [...(a.aliases || [])].join(', ')
  if (bAliases !== aAliases) {
    entries.push({
      field: 'Aliases',
      before: bAliases || 'None',
      after: aAliases || 'None'
    })
  }

  const bTags = [...(b.tags || [])].join(', ')
  const aTags = [...(a.tags || [])].join(', ')
  if (bTags !== aTags) {
    entries.push({
      field: 'Tags',
      before: bTags || 'None',
      after: aTags || 'None'
    })
  }

  const bIcons = [...(b.statusIcons || [])].sort().join(', ')
  const aIcons = [...(a.statusIcons || [])].sort().join(', ')
  if (bIcons !== aIcons) {
    entries.push({
      field: 'Status Markers',
      before: bIcons || 'None',
      after: aIcons || 'None'
    })
  }

  const bPub = (b.publicNotes ?? b.description ?? '').trim()
  const aPub = (a.publicNotes ?? a.description ?? '').trim()
  if (bPub !== aPub) {
    entries.push({
      field: 'Public Lore',
      before: summarizeNoteValue(bPub),
      after: summarizeNoteValue(aPub)
    })
  }

  const bRumors = (b.rumorsNotes || '').trim()
  const aRumors = (a.rumorsNotes || '').trim()
  if (bRumors !== aRumors) {
    entries.push({
      field: 'Rumors',
      before: summarizeNoteValue(bRumors),
      after: summarizeNoteValue(aRumors)
    })
  }

  const bParty = (b.partyNotes || '').trim()
  const aParty = (a.partyNotes || '').trim()
  if (bParty !== aParty) {
    entries.push({
      field: 'Party Notes',
      before: summarizeNoteValue(bParty),
      after: summarizeNoteValue(aParty)
    })
  }

  if (!hideSecrets) {
    pushScalar('Quick Stats', b.stats, a.stats, true)
    pushScalar('Danger Tier', bf.dangerTier, af.dangerTier, true)
    pushScalar('Visibility', b.isHidden ? 'Hidden' : 'Public', a.isHidden ? 'Hidden' : 'Public', true)
    const bDm = (b.dmNotes || '').trim()
    const aDm = (a.dmNotes || '').trim()
    if (bDm !== aDm) {
      entries.push({
        field: 'DM Secrets',
        before: summarizeNoteValue(bDm),
        after: summarizeNoteValue(aDm),
        isDmOnly: true
      })
    }
  }

  const bPinned = formatPinnedBoxesSummary(b.loreCallouts, hideSecrets, ALL_LORE_SECTIONS)
  const aPinned = formatPinnedBoxesSummary(a.loreCallouts, hideSecrets, ALL_LORE_SECTIONS)
  if (bPinned !== aPinned) {
    entries.push({
      field: 'Pinned Lore Boxes',
      before: bPinned,
      after: aPinned
    })
  }

  return entries
}

function formatPinnedBoxesSummary(
  rawCallouts: unknown,
  hideSecrets: boolean,
  allowedSections: readonly LoreSectionKey[]
): string {
  const clean = sanitizeLoreCallouts(rawCallouts, hideSecrets, allowedSections)
  if (!clean) return 'None'
  const labels = allowedSections
    .filter((k) => Boolean(clean[k]?.visible))
    .map((k) => LORE_SECTION_META[k].shortLabel)
  return labels.length > 0 ? labels.join(', ') : 'None'
}

export function computeEdgeDiffFields(
  before: DndEdge | undefined,
  after: DndEdge | undefined,
  hideSecrets = false
): FieldDiffEntry[] {
  if (!before || !after) return []
  const b = before.data || {}
  const a = after.data || {}
  const entries: FieldDiffEntry[] = []

  if ((b.label || '') !== (a.label || '')) {
    entries.push({
      field: 'Relationship',
      before: b.label || 'Unlabeled',
      after: a.label || 'Unlabeled'
    })
  }
  if ((b.direction || 'none') !== (a.direction || 'none')) {
    entries.push({
      field: 'Direction',
      before: b.direction || 'none',
      after: a.direction || 'none'
    })
  }
  if ((b.lineStyle || 'solid') !== (a.lineStyle || 'solid') || (b.color || '') !== (a.color || '')) {
    entries.push({
      field: 'Style',
      before: `${b.lineStyle || 'solid'}`,
      after: `${a.lineStyle || 'solid'}`
    })
  }
  if ((b.publicNotes || '').trim() !== (a.publicNotes || '').trim()) {
    entries.push({
      field: 'Known Details',
      before: summarizeNoteValue(b.publicNotes),
      after: summarizeNoteValue(a.publicNotes)
    })
  }
  if ((b.rumorsNotes || '').trim() !== (a.rumorsNotes || '').trim()) {
    entries.push({
      field: 'Rumors',
      before: summarizeNoteValue(b.rumorsNotes),
      after: summarizeNoteValue(a.rumorsNotes)
    })
  }
  if ((b.partyNotes || '').trim() !== (a.partyNotes || '').trim()) {
    entries.push({
      field: 'Party Notes',
      before: summarizeNoteValue(b.partyNotes),
      after: summarizeNoteValue(a.partyNotes)
    })
  }
  if (!hideSecrets) {
    if (Boolean(b.isHidden) !== Boolean(a.isHidden)) {
      entries.push({
        field: 'Visibility',
        before: b.isHidden ? 'Hidden' : 'Public',
        after: a.isHidden ? 'Hidden' : 'Public',
        isDmOnly: true
      })
    }
    if ((b.dmNotes || '').trim() !== (a.dmNotes || '').trim()) {
      entries.push({
        field: 'DM Secrets',
        before: summarizeNoteValue(b.dmNotes),
        after: summarizeNoteValue(a.dmNotes),
        isDmOnly: true
      })
    }
  }
  const bPinned = formatPinnedBoxesSummary(b.loreCallouts, hideSecrets, LORE_EDGE_SECTIONS)
  const aPinned = formatPinnedBoxesSummary(a.loreCallouts, hideSecrets, LORE_EDGE_SECTIONS)
  if (bPinned !== aPinned) {
    entries.push({
      field: 'Pinned Lore Boxes',
      before: bPinned,
      after: aPinned
    })
  }
  return entries
}

function nodeSignature(n: DndNode, hideSecrets: boolean): string {
  const d = n.data || ({} as any)
  return JSON.stringify({
    label: d.label || '',
    entityType: d.entityType || '',
    bgColor: d.bgColor || '',
    entityWidth: typeof d.entityWidth === 'number' ? Math.round(d.entityWidth) : null,
    entityHeight: typeof d.entityHeight === 'number' ? Math.round(d.entityHeight) : null,
    hasBackground: !!d.hasBackground,
    groupColor: d.groupColor || '',
    groupCustomColor: d.groupCustomColor || '',
    groupSubtitle: d.groupSubtitle || '',
    groupIcon: d.groupIcon || '',
    groupShape: d.groupShape || '',
    groupHeaderAlign: d.groupHeaderAlign || '',
    groupHeaderPosition: d.groupHeaderPosition || '',
    groupPortraitMode: d.groupPortraitMode || '',
    groupBannerCoverage:
      typeof d.groupBannerCoverage === 'number' ? Math.round(d.groupBannerCoverage) : null,
    groupBannerFit: d.groupBannerFit || '',
    groupBannerPosition: d.groupBannerPosition || '',
    groupBannerPositionX: sanitizeBannerPositionX(d.groupBannerPositionX) ?? null,
    portrait: d.portrait ? 'has-portrait' : '',
    publicNotes: d.publicNotes ?? d.description ?? '',
    rumorsNotes: d.rumorsNotes || '',
    partyNotes: d.partyNotes || '',
    statusIcons: [...(d.statusIcons || [])].sort(),
    disposition: d.dndFields?.disposition || '',
    questStatus: d.dndFields?.questStatus || '',
    rarity: d.dndFields?.rarity || '',
    holder: d.dndFields?.holder || '',
    faction: d.dndFields?.faction || '',
    region: d.dndFields?.region || '',
    influence: d.dndFields?.influence || '',
    headquarters: d.dndFields?.headquarters || '',
    goal: d.dndFields?.goal || '',
    aliases: [...(d.aliases || [])],
    tags: [...(d.tags || [])],
    customPorts: sanitizeCustomPorts(d.customPorts, Boolean(d.isGroup), hideSecrets) || [],
    loreCallouts: sanitizeLoreCallouts(d.loreCallouts, hideSecrets) || null,
    ...(hideSecrets
      ? {}
      : {
          stats: d.stats || '',
          dangerTier: d.dndFields?.dangerTier || '',
          dmNotes: d.dmNotes || '',
          isHidden: !!d.isHidden
        })
  })
}

function edgeSignature(e: DndEdge, hideSecrets: boolean): string {
  const d = e.data || {}
  return JSON.stringify({
    source: e.source,
    target: e.target,
    sourceCustomPort: e.sourceHandle?.startsWith('cp-') ? e.sourceHandle : null,
    targetCustomPort: e.targetHandle?.startsWith('cp-') ? e.targetHandle : null,
    sourceAnchor: sanitizePerimeterAnchor(d.sourceAnchor, 'right') || null,
    targetAnchor: sanitizePerimeterAnchor(d.targetAnchor, 'left') || null,
    sourceLoreSection: sanitizeLoreSectionKey(d.sourceLoreSection, hideSecrets) || null,
    targetLoreSection: sanitizeLoreSectionKey(d.targetLoreSection, hideSecrets) || null,
    loreCallouts: sanitizeLoreCallouts(d.loreCallouts, hideSecrets, LORE_EDGE_SECTIONS) || null,
    labelPorts: sanitizeLabelPorts(d.labelPorts, hideSecrets) || null,
    label: d.label || '',
    color: d.color || '',
    lineStyle: d.lineStyle || 'solid',
    direction: d.direction || 'none',
    publicNotes: d.publicNotes || '',
    rumorsNotes: d.rumorsNotes || '',
    partyNotes: d.partyNotes || '',
    ...(hideSecrets ? {} : { isHidden: !!d.isHidden, dmNotes: d.dmNotes || '' })
  })
}

/**
 * Computes a visual diff showing how `targetNodes`/`targetEdges` (Live Map or another checkpoint)
 * evolved since `snapshot`. When `hideSecrets` is true, ignores DM-only fields & hidden items!
 */
export function computeSnapshotDiff(
  snapshot: CampaignSnapshot,
  liveNodes: DndNode[],
  liveEdges: DndEdge[],
  hideSecrets = false
): {
  nodes: DndNode[]
  edges: DndEdge[]
  stats: { added: number; modified: number; removed: number }
} {
  const baseSnapNodes = hideSecrets
    ? snapshot.nodes.filter((n) => !n.data?.isHidden)
    : snapshot.nodes
  const baseLiveNodes = hideSecrets ? liveNodes.filter((n) => !n.data?.isHidden) : liveNodes

  const snapNodeMap = new Map(baseSnapNodes.map((n) => [n.id, n]))
  const liveNodeMap = new Map(baseLiveNodes.map((n) => [n.id, n]))

  let added = 0
  let modified = 0
  let removed = 0

  const resultNodes: DndNode[] = baseLiveNodes.map((liveNode) => {
    const snapNode = snapNodeMap.get(liveNode.id)
    if (!snapNode) {
      added++
      return { ...liveNode, data: { ...liveNode.data, diffStatus: 'added' } }
    }
    if (nodeSignature(snapNode, hideSecrets) !== nodeSignature(liveNode, hideSecrets)) {
      modified++
      return { ...liveNode, data: { ...liveNode.data, diffStatus: 'modified' } }
    }
    return { ...liveNode, data: { ...liveNode.data, diffStatus: null } }
  })

  baseSnapNodes.forEach((snapNode) => {
    if (!liveNodeMap.has(snapNode.id)) {
      removed++
      resultNodes.push({
        ...snapNode,
        selected: false,
        data: { ...snapNode.data, diffStatus: 'removed' }
      })
    }
  })

  const baseSnapEdges = hideSecrets
    ? snapshot.edges.filter((e) => !e.data?.isHidden)
    : snapshot.edges
  const baseLiveEdges = hideSecrets ? liveEdges.filter((e) => !e.data?.isHidden) : liveEdges

  const snapEdgeMap = new Map(baseSnapEdges.map((e) => [e.id, e]))
  const liveEdgeMap = new Map(baseLiveEdges.map((e) => [e.id, e]))

  const resultEdges: DndEdge[] = baseLiveEdges.map((liveEdge) => {
    const snapEdge = snapEdgeMap.get(liveEdge.id)
    if (!snapEdge) {
      return { ...liveEdge, data: { ...liveEdge.data, diffStatus: 'added' } }
    }
    if (edgeSignature(snapEdge, hideSecrets) !== edgeSignature(liveEdge, hideSecrets)) {
      return { ...liveEdge, data: { ...liveEdge.data, diffStatus: 'modified' } }
    }
    return { ...liveEdge, data: { ...liveEdge.data, diffStatus: null } }
  })

  baseSnapEdges.forEach((snapEdge) => {
    if (!liveEdgeMap.has(snapEdge.id)) {
      resultEdges.push({
        ...snapEdge,
        selected: false,
        data: { ...snapEdge.data, diffStatus: 'removed' }
      })
    }
  })

  return { nodes: resultNodes, edges: resultEdges, stats: { added, modified, removed } }
}

export interface PersistentCampaignSlice {
  campaignEdition: CampaignEdition
  campaignTitle: string
  canvasTheme: CanvasTheme
  nodes: DndNode[]
  edges: DndEdge[]
  connectionPresets: ConnectionPreset[]
  customEntityTypes: CustomEntityType[]
  customMetaVerbs?: CustomMetaLinkVerb[]
  snapshots: CampaignSnapshot[]
  cameraBookmarks: CameraBookmark[]
  subMaps?: Record<string, SubMapDocument>
  spoilerWatchlist?: string[]
}

export function capturePersistentCampaignSlice(state: PersistentCampaignSlice): PersistentCampaignSlice {
  return {
    campaignEdition: state.campaignEdition,
    campaignTitle: state.campaignTitle,
    canvasTheme: state.canvasTheme,
    nodes: state.nodes,
    edges: state.edges,
    connectionPresets: state.connectionPresets,
    customEntityTypes: state.customEntityTypes,
    customMetaVerbs: state.customMetaVerbs,
    snapshots: state.snapshots,
    cameraBookmarks: state.cameraBookmarks,
    subMaps: state.subMaps,
    spoilerWatchlist: state.spoilerWatchlist
  }
}

function isSameNodePersistence(a: DndNode, b: DndNode): boolean {
  if (a === b) return true
  if (a.id !== b.id) return false
  if (a.type !== b.type) return false
  const isGroupA = a.type === 'groupRegion' || Boolean(a.data?.isGroup)
  const isGroupB = b.type === 'groupRegion' || Boolean(b.data?.isGroup)
  if (isGroupA !== isGroupB) return false
  if (
    Math.round(a.position.x * 100) !== Math.round(b.position.x * 100) ||
    Math.round(a.position.y * 100) !== Math.round(b.position.y * 100)
  ) {
    return false
  }
  if (a.data === b.data) return true
  return JSON.stringify(cleanNodeForPersistence(a)) === JSON.stringify(cleanNodeForPersistence(b))
}

function isSameEdgePersistence(a: DndEdge, b: DndEdge): boolean {
  if (a === b) return true
  if (
    a.id !== b.id ||
    a.source !== b.source ||
    a.target !== b.target ||
    (a.sourceHandle ?? null) !== (b.sourceHandle ?? null) ||
    (a.targetHandle ?? null) !== (b.targetHandle ?? null)
  ) {
    return false
  }
  if (a.data === b.data) return true
  return JSON.stringify(cleanEdgeForPersistence(a)) === JSON.stringify(cleanEdgeForPersistence(b))
}

/**
 * Fast persistent-data comparator that ignores transient React Flow UI mutations
 * (`selected`, `measured`, `dragging`, `resizing`, `zIndex`, search/degree/spotlight/diff flags)
 * while catching every persisted campaign modification (including layer order and Undo reverts).
 */
export function hasPersistentCampaignDiff(
  prev: PersistentCampaignSlice | null | undefined,
  next: PersistentCampaignSlice
): boolean {
  if (!prev) return false
  if (
    prev.campaignEdition !== next.campaignEdition ||
    prev.campaignTitle !== next.campaignTitle ||
    prev.canvasTheme !== next.canvasTheme
  ) {
    return true
  }

  if (prev.nodes !== next.nodes) {
    if (prev.nodes.length !== next.nodes.length) return true
    for (let i = 0; i < prev.nodes.length; i++) {
      if (!isSameNodePersistence(prev.nodes[i], next.nodes[i])) return true
    }
  }

  if (prev.edges !== next.edges) {
    if (prev.edges.length !== next.edges.length) return true
    for (let i = 0; i < prev.edges.length; i++) {
      if (!isSameEdgePersistence(prev.edges[i], next.edges[i])) return true
    }
  }

  if (
    prev.connectionPresets !== next.connectionPresets &&
    JSON.stringify(prev.connectionPresets) !== JSON.stringify(next.connectionPresets)
  ) {
    return true
  }

  if (
    prev.customEntityTypes !== next.customEntityTypes &&
    JSON.stringify(prev.customEntityTypes) !== JSON.stringify(next.customEntityTypes)
  ) {
    return true
  }

  if (
    prev.customMetaVerbs !== next.customMetaVerbs &&
    JSON.stringify(prev.customMetaVerbs || []) !== JSON.stringify(next.customMetaVerbs || [])
  ) {
    return true
  }

  if (
    prev.cameraBookmarks !== next.cameraBookmarks &&
    JSON.stringify(prev.cameraBookmarks) !== JSON.stringify(next.cameraBookmarks)
  ) {
    return true
  }

  if (
    prev.spoilerWatchlist !== next.spoilerWatchlist &&
    JSON.stringify(prev.spoilerWatchlist || []) !== JSON.stringify(next.spoilerWatchlist || [])
  ) {
    return true
  }

  if (prev.snapshots !== next.snapshots) {
    if (prev.snapshots.length !== next.snapshots.length) return true
    const cleanPrevSnaps = prev.snapshots.map((s) => ({
      ...s,
      nodes: s.nodes.map(cleanNodeForPersistence),
      edges: s.edges.map((e) => cleanEdgeForPersistence(e))
    }))
    const cleanNextSnaps = next.snapshots.map((s) => ({
      ...s,
      nodes: s.nodes.map(cleanNodeForPersistence),
      edges: s.edges.map((e) => cleanEdgeForPersistence(e))
    }))
    if (JSON.stringify(cleanPrevSnaps) !== JSON.stringify(cleanNextSnaps)) return true
  }

  const prevSubs = prev.subMaps || {}
  const nextSubs = next.subMaps || {}
  if (prevSubs !== nextSubs) {
    const prevKeys = Object.keys(prevSubs)
    const nextKeys = Object.keys(nextSubs)
    if (prevKeys.length !== nextKeys.length) return true
    for (const key of nextKeys) {
      const a = prevSubs[key]
      const b = nextSubs[key]
      if (!a || !b) return true
      if (a === b) continue
      if (
        a.title !== b.title ||
        a.canvasTheme !== b.canvasTheme ||
        a.lensTag !== b.lensTag ||
        a.lensColor !== b.lensColor ||
        a.narratorSubtitle !== b.narratorSubtitle ||
        Boolean(a.playerVisible) !== Boolean(b.playerVisible) ||
        JSON.stringify(a.cameraBookmarks || []) !== JSON.stringify(b.cameraBookmarks || []) ||
        a.nodes.length !== b.nodes.length ||
        a.edges.length !== b.edges.length
      ) {
        return true
      }
      for (let i = 0; i < b.nodes.length; i++) {
        if (!isSameNodePersistence(a.nodes[i], b.nodes[i])) return true
      }
      for (let i = 0; i < b.edges.length; i++) {
        if (!isSameEdgePersistence(a.edges[i], b.edges[i])) return true
      }
    }
  }

  return false
}
