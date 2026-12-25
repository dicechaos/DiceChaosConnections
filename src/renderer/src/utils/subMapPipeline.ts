import {
  ConnectionPreset,
  CustomEntityType,
  DndEdge,
  DndNode,
  EntityNodeData,
  GlobalNodeRef,
  MapStackFrame,
  SubMapDocument,
  SubMapImportMatch,
  SubMapLensColor
} from '../types'
import { pickClosestPerimeterHandle, resolveNodeSize } from './graphPipeline'
import {
  cleanEdgeForPersistence,
  cleanNodeForPersistence,
  getNodeSubMapIds,
  getVisibleAttachedSubMaps,
  migrateLoadedCampaign,
  resolveDefaultSubMapTitle,
  withNodeSubMapIds
} from './campaignSerializer'

export {
  getNodeSubMapIds,
  getVisibleAttachedSubMaps,
  resolveDefaultSubMapTitle,
  withNodeSubMapIds
}

export function isGroupNode(node: Pick<DndNode, 'type' | 'data'>): boolean {
  return node.type === 'groupRegion' || Boolean(node.data?.isGroup)
}

/**
 * Identity keys synced even across Entity <-> Group canonical links (never overwriting shape/type/frame geometry).
 */
export const CANONICAL_SHARED_IDENTITY_KEYS: ReadonlyArray<keyof EntityNodeData> = [
  'label',
  'portrait',
  'statusIcons',
  'aliases',
  'tags',
  'stats',
  'dndFields',
  'publicNotes',
  'rumorsNotes',
  'dmNotes',
  'partyNotes'
]

/**
 * Visual card keys synced only between Entity <-> Entity canonical links.
 */
export const CANONICAL_ENTITY_ONLY_SYNC_KEYS: ReadonlyArray<keyof EntityNodeData> = [
  'entityType',
  'portraitMode',
  'shape',
  'bgColor'
]

/**
 * Group metadata keys synced only between Group <-> Group canonical links (frame size/shape/background stay local).
 */
export const CANONICAL_GROUP_ONLY_SYNC_KEYS: ReadonlyArray<keyof EntityNodeData> = [
  'groupSubtitle',
  'groupIcon'
]

/**
 * Core identity fields kept live-synced between a canonical Overmap/ancestor entity
 * and any linked sub-map card referencing it via `linkedEntityId`.
 * Local canvas position, customPorts, groupId, isLocked, isHidden, and `povNotes` stay local per map.
 */
export const CANONICAL_SYNCED_KEYS: ReadonlyArray<keyof EntityNodeData> = [
  ...CANONICAL_SHARED_IDENTITY_KEYS,
  ...CANONICAL_ENTITY_ONLY_SYNC_KEYS
]

function getSyncedKeysForPair(
  sourceIsGroup: boolean,
  targetIsGroup: boolean
): ReadonlyArray<keyof EntityNodeData> {
  if (sourceIsGroup && targetIsGroup) {
    return [...CANONICAL_SHARED_IDENTITY_KEYS, ...CANONICAL_GROUP_ONLY_SYNC_KEYS]
  }
  if (!sourceIsGroup && !targetIsGroup) {
    return CANONICAL_SYNCED_KEYS
  }
  return CANONICAL_SHARED_IDENTITY_KEYS
}

export interface MaterializedCampaignGraphs {
  rootNodes: DndNode[]
  rootEdges: DndEdge[]
  subMaps: Record<string, SubMapDocument>
}

export interface ActiveGraphBufferState {
  nodes: DndNode[]
  edges: DndEdge[]
  rootNodes: DndNode[]
  rootEdges: DndEdge[]
  subMaps: Record<string, SubMapDocument>
  activeMapStack: MapStackFrame[]
}

export interface AccessibleMapEntry {
  /** null for Overmap, otherwise SubMapDocument.id */
  mapId: string | null
  mapPath: MapStackFrame[]
  mapLabel: string
  nodes: DndNode[]
  edges: DndEdge[]
  playerVisible: boolean
}

function normalizeMatchKey(text?: string): string {
  return (text || '').trim().toLowerCase()
}

export function extractCanonicalPatch(
  patch: Partial<EntityNodeData>,
  options?: { sourceIsGroup?: boolean }
): Partial<EntityNodeData> | null {
  const allowedKeys =
    options?.sourceIsGroup === true
      ? [...CANONICAL_SHARED_IDENTITY_KEYS, ...CANONICAL_GROUP_ONLY_SYNC_KEYS]
      : options?.sourceIsGroup === false
        ? CANONICAL_SYNCED_KEYS
        : [...CANONICAL_SYNCED_KEYS, ...CANONICAL_GROUP_ONLY_SYNC_KEYS]

  const out: Partial<EntityNodeData> = {}
  let hasAny = false
  for (const key of allowedKeys) {
    if (key in patch) {
      ;(out as any)[key] = (patch as any)[key]
      hasAny = true
    }
  }
  return hasAny ? out : null
}

export function pickCanonicalFields(
  data: EntityNodeData,
  options?: { sourceIsGroup?: boolean; targetIsGroup?: boolean }
): Partial<EntityNodeData> {
  const keys = getSyncedKeysForPair(
    Boolean(options?.sourceIsGroup),
    Boolean(options?.targetIsGroup)
  )
  const out: Partial<EntityNodeData> = {}
  for (const key of keys) {
    if (data[key] !== undefined) {
      ;(out as any)[key] = data[key]
    }
  }
  return out
}

/**
 * Flushes the currently active working buffer (`nodes` / `edges`) back into
 * `{ rootNodes, rootEdges, subMaps }` so saving, auto-saving, snapshotting,
 * sanitizing, and global search always see a coherent complete graph tree.
 */
export function materializeCampaignGraphs(
  state: ActiveGraphBufferState
): MaterializedCampaignGraphs {
  if (state.activeMapStack.length === 0) {
    return {
      rootNodes: state.nodes,
      rootEdges: state.edges,
      subMaps: state.subMaps
    }
  }

  const currentFrame = state.activeMapStack[state.activeMapStack.length - 1]
  const existing = state.subMaps[currentFrame.subMapId]
  const updatedSubMap: SubMapDocument = existing
    ? {
        ...existing,
        nodes: state.nodes,
        edges: state.edges
      }
    : {
        id: currentFrame.subMapId,
        title: `${currentFrame.ownerLabel}'s Map`,
        playerVisible: false,
        nodes: state.nodes,
        edges: state.edges
      }

  return {
    rootNodes: state.rootNodes,
    rootEdges: state.rootEdges,
    subMaps: {
      ...state.subMaps,
      [currentFrame.subMapId]: updatedSubMap
    }
  }
}

/**
 * Builds a lookup index of canonical (non-linked) entities across the Overmap and all sub-maps.
 * Overmap entities always take precedence if an ID exists at root.
 */
export function buildCanonicalEntityIndex(
  graphs: MaterializedCampaignGraphs
): Map<string, DndNode> {
  const index = new Map<string, DndNode>()
  for (const sm of Object.values(graphs.subMaps)) {
    for (const n of sm.nodes) {
      if (!n.data?.linkedEntityId) {
        index.set(n.id, n)
      }
    }
  }
  for (const n of graphs.rootNodes) {
    index.set(n.id, n)
  }
  return index
}

/**
 * Hydrates any linked cards in `nodes` with the freshest core identity fields from
 * their canonical source while strictly preserving local layout, customPorts, groupId,
 * lock/hidden flags, and `povNotes`.
 */
export function hydrateMapNodesWithCanonical(
  nodes: DndNode[],
  canonicalIndex: Map<string, DndNode>
): DndNode[] {
  let changed = false
  const next = nodes.map((node) => {
    const targetId = node.data?.linkedEntityId
    if (!targetId) return node
    const canonical = canonicalIndex.get(targetId)
    if (!canonical) return node

    const sourceIsGroup = isGroupNode(canonical)
    const targetIsGroup = isGroupNode(node)
    const keys = getSyncedKeysForPair(sourceIsGroup, targetIsGroup)
    const synced = pickCanonicalFields(canonical.data, { sourceIsGroup, targetIsGroup })
    let diff = false
    for (const key of keys) {
      if ((node.data as any)[key] !== (synced as any)[key]) {
        diff = true
        break
      }
    }
    if (!diff) return node
    changed = true
    return {
      ...node,
      data: {
        ...node.data,
        ...synced,
        // Always keep link & local POV notes intact
        linkedEntityId: targetId,
        ...(node.data.povNotes !== undefined ? { povNotes: node.data.povNotes } : {})
      }
    }
  })
  return changed ? next : nodes
}

/**
 * Hydrates linked cards across every nested sub-map with their canonical entity's
 * core fields up-front (e.g. on campaign/showcase load) so entering a sub-map
 * never mutates persistent campaign state or falsely marks the file dirty.
 */
export function hydrateAllSubMapsWithCanonical(
  graphs: MaterializedCampaignGraphs
): Record<string, SubMapDocument> {
  const keys = Object.keys(graphs.subMaps)
  if (keys.length === 0) return graphs.subMaps
  const canonicalIndex = buildCanonicalEntityIndex(graphs)
  let anyChanged = false
  const nextSubMaps: Record<string, SubMapDocument> = {}
  for (const id of keys) {
    const sm = graphs.subMaps[id]
    const hydratedNodes = hydrateMapNodesWithCanonical(sm.nodes, canonicalIndex)
    if (hydratedNodes !== sm.nodes) {
      anyChanged = true
      nextSubMaps[id] = { ...sm, nodes: hydratedNodes }
    } else {
      nextSubMaps[id] = sm
    }
  }
  return anyChanged ? nextSubMaps : graphs.subMaps
}

/**
 * Propagates a canonical identity field patch across the canonical entity AND every linked card
 * referencing `canonicalNodeId` across the Overmap and all sub-maps.
 */
export function propagateCanonicalUpdate(
  graphs: MaterializedCampaignGraphs,
  canonicalNodeId: string,
  patch: Partial<EntityNodeData>
): MaterializedCampaignGraphs {
  const canonicalNode =
    graphs.rootNodes.find((n) => n.id === canonicalNodeId) ||
    Object.values(graphs.subMaps)
      .flatMap((sm) => sm.nodes)
      .find((n) => n.id === canonicalNodeId)
  const sourceIsGroup = canonicalNode ? isGroupNode(canonicalNode) : undefined
  const canonicalPatch = extractCanonicalPatch(patch, { sourceIsGroup })
  if (!canonicalPatch) return graphs

  const applyToList = (list: DndNode[]): { list: DndNode[]; changed: boolean } => {
    let changed = false
    const next = list.map((n) => {
      if (n.id === canonicalNodeId || n.data?.linkedEntityId === canonicalNodeId) {
        const targetIsGroup = isGroupNode(n)
        const allowedKeys = new Set(
          getSyncedKeysForPair(sourceIsGroup ?? targetIsGroup, targetIsGroup)
        )
        const filteredPatch: Partial<EntityNodeData> = {}
        let hasFiltered = false
        for (const [k, v] of Object.entries(canonicalPatch)) {
          if (allowedKeys.has(k as keyof EntityNodeData)) {
            ;(filteredPatch as any)[k] = v
            hasFiltered = true
          }
        }
        if (!hasFiltered) return n
        changed = true
        return {
          ...n,
          data: {
            ...n.data,
            ...filteredPatch
          }
        }
      }
      return n
    })
    return { list: changed ? next : list, changed }
  }

  const rootRes = applyToList(graphs.rootNodes)
  let anySubChanged = false
  const nextSubMaps: Record<string, SubMapDocument> = {}
  for (const [id, sm] of Object.entries(graphs.subMaps)) {
    const res = applyToList(sm.nodes)
    if (res.changed) {
      anySubChanged = true
      nextSubMaps[id] = { ...sm, nodes: res.list }
    } else {
      nextSubMaps[id] = sm
    }
  }

  if (!rootRes.changed && !anySubChanged) return graphs
  return {
    rootNodes: rootRes.list,
    rootEdges: graphs.rootEdges,
    subMaps: anySubChanged ? nextSubMaps : graphs.subMaps
  }
}

/**
 * When canonical entities are deleted, gracefully auto-unlinks any sub-map copies pointing to them
 * (preserving their last synced label, portrait, lore, and local POV notes) rather than leaving broken pointers.
 */
export function unlinkReferencesToDeletedNodes(
  graphs: MaterializedCampaignGraphs,
  deletedIds: ReadonlySet<string>
): MaterializedCampaignGraphs {
  if (deletedIds.size === 0) return graphs

  const unlinkList = (list: DndNode[]): { list: DndNode[]; changed: boolean } => {
    let changed = false
    const next = list.map((n) => {
      if (n.data?.linkedEntityId && deletedIds.has(n.data.linkedEntityId)) {
        changed = true
        const { linkedEntityId: _removed, ...restData } = n.data
        return { ...n, data: restData }
      }
      return n
    })
    return { list: changed ? next : list, changed }
  }

  const rootRes = unlinkList(graphs.rootNodes)
  let anySubChanged = false
  const nextSubMaps: Record<string, SubMapDocument> = {}
  for (const [id, sm] of Object.entries(graphs.subMaps)) {
    const res = unlinkList(sm.nodes)
    if (res.changed) {
      anySubChanged = true
      nextSubMaps[id] = { ...sm, nodes: res.list }
    } else {
      nextSubMaps[id] = sm
    }
  }

  if (!rootRes.changed && !anySubChanged) return graphs
  return {
    rootNodes: rootRes.list,
    rootEdges: graphs.rootEdges,
    subMaps: anySubChanged ? nextSubMaps : graphs.subMaps
  }
}

/**
 * Walks the Overmap and all reachable nested SubMaps (cycle-safe).
 * Strictly enforces `hideSecrets`: omits hidden owners and any sub-map where `playerVisible !== true`.
 */
export function collectAccessibleMaps(
  graphs: MaterializedCampaignGraphs,
  hideSecrets: boolean
): AccessibleMapEntry[] {
  const result: AccessibleMapEntry[] = []
  const visited = new Set<string>()
  const canonicalIndex = buildCanonicalEntityIndex(graphs)

  const walk = (
    mapId: string | null,
    mapPath: MapStackFrame[],
    mapLabel: string,
    rawNodes: DndNode[],
    rawEdges: DndEdge[],
    playerVisible: boolean
  ) => {
    const hydrated = hydrateMapNodesWithCanonical(rawNodes, canonicalIndex)
    const visibleNodes = hideSecrets ? hydrated.filter((n) => !n.data?.isHidden) : hydrated
    const visibleNodeIds = new Set(visibleNodes.map((n) => n.id))
    const visibleEdges = hideSecrets
      ? rawEdges.filter((e) => !e.data?.isHidden)
      : rawEdges

    result.push({
      mapId,
      mapPath,
      mapLabel,
      nodes: visibleNodes,
      edges: visibleEdges,
      playerVisible
    })

    for (const owner of visibleNodes) {
      if (hideSecrets && !visibleNodeIds.has(owner.id)) continue
      const ownerLabel = owner.data.label || (isGroupNode(owner) ? 'Unnamed Group' : 'Unnamed Entity')
      for (const childId of getNodeSubMapIds(owner.data)) {
        if (visited.has(childId)) continue
        const childMap = graphs.subMaps[childId]
        if (!childMap) continue
        const isPublic = Boolean(childMap.playerVisible)
        if (hideSecrets && !isPublic) continue

        visited.add(childId)
        const nextFrame: MapStackFrame = {
          subMapId: childId,
          ownerNodeId: owner.id,
          ownerLabel,
          ownerIsGroup: isGroupNode(owner),
          ...(owner.data.groupIcon ? { ownerGroupIcon: owner.data.groupIcon } : {})
        }
        walk(
          childId,
          [...mapPath, nextFrame],
          childMap.title?.trim() || ownerLabel,
          childMap.nodes || [],
          childMap.edges || [],
          isPublic
        )
      }
    }
  }

  walk(null, [], 'Overmap', graphs.rootNodes, graphs.rootEdges, true)
  return result
}

/**
 * Flattens all accessible nodes across Overmap + nested SubMaps into `GlobalNodeRef[]`,
 * prioritized with: (1) active map first, (2) Overmap second, (3) other sub-maps third.
 */
export function collectAllMapNodes(
  graphs: MaterializedCampaignGraphs,
  activeMapId: string | null,
  hideSecrets: boolean
): GlobalNodeRef[] {
  const maps = collectAccessibleMaps(graphs, hideSecrets)
  const sortedMaps = [...maps].sort((a, b) => {
    const rank = (m: AccessibleMapEntry) =>
      m.mapId === activeMapId ? 0 : m.mapId === null ? 1 : 2
    return rank(a) - rank(b)
  })

  const refs: GlobalNodeRef[] = []
  for (const m of sortedMaps) {
    for (const node of m.nodes) {
      refs.push({
        node,
        mapId: m.mapId,
        mapPath: m.mapPath,
        mapLabel: m.mapLabel
      })
    }
  }
  return refs
}

/**
 * Locates the map path + node for a canonical entity ID across accessible maps.
 */
export function findGlobalNodeById(
  graphs: MaterializedCampaignGraphs,
  targetNodeId: string,
  hideSecrets: boolean
): GlobalNodeRef | null {
  const maps = collectAccessibleMaps(graphs, hideSecrets)
  for (const m of maps) {
    const found = m.nodes.find((n) => n.id === targetNodeId)
    if (found) {
      return {
        node: found,
        mapId: m.mapId,
        mapPath: m.mapPath,
        mapLabel: m.mapLabel
      }
    }
  }
  return null
}

/**
 * Finds the best canonical Overmap (or ancestor) entity matching an unlinked sub-map card by
 * exact case-insensitive label or alias. Used for the live Inspector auto-match suggestion banner.
 */
export function findCanonicalMatchForNode(
  node: DndNode,
  graphs: MaterializedCampaignGraphs,
  activeMapStack: MapStackFrame[]
): { targetNode: DndNode; targetMapLabel: string; matchReason: 'name' | 'alias' } | null {
  if (activeMapStack.length === 0 || node.data?.linkedEntityId) return null
  const needle = normalizeMatchKey(node.data?.label)
  if (!needle) return null

  const candidatePools: Array<{ mapLabel: string; nodes: DndNode[] }> = [
    { mapLabel: 'Overmap', nodes: graphs.rootNodes }
  ]
  for (let i = 0; i < activeMapStack.length - 1; i++) {
    const frame = activeMapStack[i]
    const sm = graphs.subMaps[frame.subMapId]
    if (sm) {
      candidatePools.push({ mapLabel: frame.ownerLabel, nodes: sm.nodes })
    }
  }

  for (const pool of candidatePools) {
    const exactLabel = pool.nodes.find(
      (n) => !n.data?.linkedEntityId && n.id !== node.id && normalizeMatchKey(n.data?.label) === needle
    )
    if (exactLabel) {
      return { targetNode: exactLabel, targetMapLabel: pool.mapLabel, matchReason: 'name' }
    }
    const aliasHit = pool.nodes.find(
      (n) =>
        !n.data?.linkedEntityId &&
        n.id !== node.id &&
        (n.data?.aliases || []).some((a) => normalizeMatchKey(a) === needle)
    )
    if (aliasHit) {
      return { targetNode: aliasHit, targetMapLabel: pool.mapLabel, matchReason: 'alias' }
    }
  }
  return null
}

function summarizeImportedNotesForPreview(data: EntityNodeData): string | undefined {
  const combined = [
    data.povNotes,
    data.publicNotes ?? data.description,
    data.rumorsNotes,
    data.partyNotes,
    data.dmNotes
  ]
    .map((s) => (s || '').trim())
    .filter(Boolean)
    .join(' · ')
  if (!combined) return undefined
  return combined.length > 96 ? `${combined.slice(0, 93)}…` : combined
}

/**
 * Scans an imported `.json` file's nodes against Overmap + ancestor entities by exact case-insensitive
 * Name or Alias to populate the Import Sub-Map Review Modal.
 */
export function findSubMapImportMatches(
  importedNodes: DndNode[],
  graphs: MaterializedCampaignGraphs,
  ancestorStack: MapStackFrame[] = []
): SubMapImportMatch[] {
  const pools: Array<{ mapLabel: string; nodes: DndNode[] }> = [
    { mapLabel: 'Overmap', nodes: graphs.rootNodes }
  ]
  for (const frame of ancestorStack) {
    const sm = graphs.subMaps[frame.subMapId]
    if (sm) {
      pools.push({ mapLabel: frame.ownerLabel, nodes: sm.nodes })
    }
  }

  const matches: SubMapImportMatch[] = []
  for (const inc of importedNodes) {
    const incLabel = (inc.data?.label || '').trim()
    const incKey = normalizeMatchKey(incLabel)
    const incAliasKeys = (inc.data?.aliases || []).map(normalizeMatchKey).filter(Boolean)
    if (!incKey) continue

    let matchedTarget: { node: DndNode; mapLabel: string; reason: 'name' | 'alias' } | null = null

    for (const pool of pools) {
      const byName = pool.nodes.find(
        (n) => !n.data?.linkedEntityId && normalizeMatchKey(n.data?.label) === incKey
      )
      if (byName) {
        matchedTarget = { node: byName, mapLabel: pool.mapLabel, reason: 'name' }
        break
      }
      const byAlias = pool.nodes.find((n) => {
        if (n.data?.linkedEntityId) return false
        const targetAliases = (n.data?.aliases || []).map(normalizeMatchKey)
        if (targetAliases.includes(incKey)) return true
        const targetName = normalizeMatchKey(n.data?.label)
        return Boolean(targetName && incAliasKeys.includes(targetName))
      })
      if (byAlias) {
        matchedTarget = { node: byAlias, mapLabel: pool.mapLabel, reason: 'alias' }
        break
      }
    }

    if (matchedTarget) {
      matches.push({
        importedNodeId: inc.id,
        importedLabel: incLabel,
        importedType: String(inc.data?.entityType || 'Entity'),
        targetNodeId: matchedTarget.node.id,
        targetLabel: matchedTarget.node.data.label || 'Unnamed Entity',
        targetType: String(matchedTarget.node.data.entityType || 'Entity'),
        targetMapLabel: matchedTarget.mapLabel,
        matchReason: matchedTarget.reason,
        importedNotesPreview: summarizeImportedNotesForPreview(inc.data)
      })
    }
  }

  return matches
}

function combineImportedPovNotes(inc: EntityNodeData): string | undefined {
  const chunks: string[] = []
  const pushUnique = (label: string | null, raw?: string) => {
    const t = (raw || '').trim()
    if (!t) return
    if (chunks.some((c) => c.includes(t))) return
    chunks.push(label ? `${label}: ${t}` : t)
  }
  pushUnique(null, inc.povNotes)
  pushUnique(null, inc.publicNotes ?? inc.description)
  pushUnique('Rumor', inc.rumorsNotes)
  pushUnique('Party Note', inc.partyNotes)
  pushUnique('Personal Secret', inc.dmNotes)
  return chunks.length > 0 ? chunks.join('\n\n') : undefined
}

function mergePovText(existing?: string, incoming?: string): string | undefined {
  const a = (existing || '').trim()
  const b = (incoming || '').trim()
  if (!b) return a || undefined
  if (!a) return b
  if (a === b || a.includes(b)) return a
  if (b.includes(a)) return b
  return `${a}\n\n---\n${b}`
}

export interface BuildImportedSubMapResult {
  subMap: SubMapDocument
  extraSubMaps: Record<string, SubMapDocument>
  addedCustomTypes: CustomEntityType[]
  addedPresets: ConnectionPreset[]
  importedNodeCount: number
  linkedCount: number
}

/**
 * Converts a parsed standalone `.json` campaign file into a clean `SubMapDocument`,
 * remapping IDs safely to avoid collisions, preserving any nested sub-maps inside the imported file,
 * applying approved `linkMap` canonical links (migrating imported text into `povNotes`),
 * and supporting both `replace` and `merge` modes against an existing sub-map.
 */
export function buildImportedSubMap(params: {
  rawCampaign: any
  targetSubMapId: string
  ownerLabel: string
  existingSubMap?: SubMapDocument
  mode: 'replace' | 'merge'
  playerVisible: boolean
  /** Map of importedNodeId -> canonical targetNodeId approved by the user */
  linkMap: Record<string, string>
  graphs: MaterializedCampaignGraphs
  existingCustomTypes: CustomEntityType[]
  existingPresets: ConnectionPreset[]
  title?: string
}): BuildImportedSubMapResult {
  const migrated = migrateLoadedCampaign(params.rawCampaign)
  const canonicalIndex = buildCanonicalEntityIndex(params.graphs)
  const suffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`

  // Remap any nested sub-maps that were already inside the imported `.json` file
  const subMapIdRemap = new Map<string, string>()
  const extraSubMaps: Record<string, SubMapDocument> = {}
  const incomingSubMaps = migrated.subMaps || {}
  for (const oldSmId of Object.keys(incomingSubMaps)) {
    subMapIdRemap.set(oldSmId, `submap-${suffix}-${subMapIdRemap.size + 1}`)
  }

  const remapGraph = (
    rawNodes: DndNode[],
    rawEdges: DndEdge[],
    applyLinkMap: boolean
  ): { nodes: DndNode[]; edges: DndEdge[]; linkedCount: number } => {
    const nodeIdRemap = new Map<string, string>()
    const edgeIdRemap = new Map<string, string>()
    let linkedCount = 0

    for (let i = 0; i < rawNodes.length; i++) {
      nodeIdRemap.set(rawNodes[i].id, `smn-${suffix}-${i + 1}-${Math.random().toString(36).slice(2, 5)}`)
    }
    for (let i = 0; i < rawEdges.length; i++) {
      edgeIdRemap.set(rawEdges[i].id, `sme-${suffix}-${i + 1}-${Math.random().toString(36).slice(2, 5)}`)
    }

    const mappedNodes: DndNode[] = rawNodes.map((orig) => {
      const cleaned = cleanNodeForPersistence(orig)
      const nextId = nodeIdRemap.get(orig.id) || cleaned.id
      const nextGroupId = cleaned.data.groupId ? nodeIdRemap.get(cleaned.data.groupId) : undefined
      const remappedChildSubMapIds = getNodeSubMapIds(cleaned.data)
        .map((id) => subMapIdRemap.get(id))
        .filter((id): id is string => Boolean(id))
      const linkedCanonicalId = applyLinkMap ? params.linkMap[orig.id] : undefined
      const canonicalNode = linkedCanonicalId ? canonicalIndex.get(linkedCanonicalId) : undefined

      if (canonicalNode) {
        linkedCount++
        const importedPov = combineImportedPovNotes(cleaned.data)
        const baseCanonicalData = withNodeSubMapIds(
          {
            ...cleaned.data,
            ...pickCanonicalFields(canonicalNode.data, {
              sourceIsGroup: isGroupNode(canonicalNode),
              targetIsGroup: isGroupNode(cleaned)
            }),
            linkedEntityId: canonicalNode.id,
            ...(importedPov ? { povNotes: importedPov } : {}),
            ...(nextGroupId ? { groupId: nextGroupId } : { groupId: undefined })
          },
          remappedChildSubMapIds
        )
        return {
          ...cleaned,
          id: nextId,
          selected: false,
          data: baseCanonicalData
        }
      }

      return {
        ...cleaned,
        id: nextId,
        selected: false,
        data: withNodeSubMapIds(
          {
            ...cleaned.data,
            ...(nextGroupId ? { groupId: nextGroupId } : { groupId: undefined })
          },
          remappedChildSubMapIds
        )
      }
    })

    const remapEndpoint = (ep: string): string => {
      if (ep.startsWith('proxy-')) {
        const oldEdgeId = ep.slice(6)
        const nextEdgeId = edgeIdRemap.get(oldEdgeId)
        return nextEdgeId ? `proxy-${nextEdgeId}` : ep
      }
      return nodeIdRemap.get(ep) || ep
    }

    const validIds = new Set<string>([
      ...mappedNodes.map((n) => n.id),
      ...Array.from(edgeIdRemap.values()).map((eid) => `proxy-${eid}`)
    ])

    const mappedEdges: DndEdge[] = rawEdges
      .map((orig) => {
        const cleaned = cleanEdgeForPersistence(orig)
        const nextId = edgeIdRemap.get(orig.id) || cleaned.id
        return {
          ...cleaned,
          id: nextId,
          selected: false,
          source: remapEndpoint(cleaned.source),
          target: remapEndpoint(cleaned.target)
        }
      })
      .filter((e) => validIds.has(e.source) && validIds.has(e.target))

    return { nodes: mappedNodes, edges: mappedEdges, linkedCount }
  }

  for (const [oldSmId, sm] of Object.entries(incomingSubMaps)) {
    const nextSmId = subMapIdRemap.get(oldSmId)!
    const remappedNested = remapGraph(sm.nodes || [], sm.edges || [], false)
    extraSubMaps[nextSmId] = {
      id: nextSmId,
      title: sm.title,
      canvasTheme: sm.canvasTheme,
      playerVisible: Boolean(sm.playerVisible && params.playerVisible),
      nodes: remappedNested.nodes,
      edges: remappedNested.edges,
      ...(sm.cameraBookmarks?.length ? { cameraBookmarks: sm.cameraBookmarks } : {})
    }
  }

  const incomingMain = remapGraph(migrated.nodes, migrated.edges, true)
  const resolvedTitle =
    params.title?.trim() ||
    (params.mode === 'merge' && params.existingSubMap?.title?.trim()) ||
    (migrated.campaignTitle && migrated.campaignTitle !== 'Imported Campaign'
      ? migrated.campaignTitle
      : `${params.ownerLabel}'s Map`)

  let finalNodes = incomingMain.nodes
  let finalEdges = incomingMain.edges

  if (params.mode === 'merge' && params.existingSubMap) {
    const existingNodes = params.existingSubMap.nodes.map(cleanNodeForPersistence)
    const existingEdges = params.existingSubMap.edges.map(cleanEdgeForPersistence)

    const existingByLinkedId = new Map<string, number>()
    const existingByNameType = new Map<string, number>()
    existingNodes.forEach((n, idx) => {
      if (n.data.linkedEntityId) existingByLinkedId.set(n.data.linkedEntityId, idx)
      const k = `${normalizeMatchKey(n.data.label)}::${normalizeMatchKey(String(n.data.entityType))}`
      if (normalizeMatchKey(n.data.label)) existingByNameType.set(k, idx)
    })

    const mergedNodes = [...existingNodes]
    const mergedIdByIncomingId = new Map<string, string>()

    for (const incNode of incomingMain.nodes) {
      const linkedIdx = incNode.data.linkedEntityId
        ? existingByLinkedId.get(incNode.data.linkedEntityId)
        : undefined
      const key = `${normalizeMatchKey(incNode.data.label)}::${normalizeMatchKey(String(incNode.data.entityType))}`
      const nameIdx = linkedIdx === undefined ? existingByNameType.get(key) : undefined
      const matchIdx = linkedIdx !== undefined ? linkedIdx : nameIdx

      if (matchIdx !== undefined) {
        const cur = mergedNodes[matchIdx]
        mergedIdByIncomingId.set(incNode.id, cur.id)
        const nextPov = mergePovText(cur.data.povNotes, incNode.data.povNotes)
        const nextPublic =
          cur.data.linkedEntityId || incNode.data.linkedEntityId
            ? cur.data.publicNotes
            : mergePovText(cur.data.publicNotes, incNode.data.publicNotes)
        mergedNodes[matchIdx] = {
          ...cur,
          data: {
            ...cur.data,
            ...(incNode.data.linkedEntityId && !cur.data.linkedEntityId
              ? (() => {
                  const canonicalTarget =
                    canonicalIndex.get(incNode.data.linkedEntityId!) || incNode
                  return {
                    ...pickCanonicalFields(canonicalTarget.data, {
                      sourceIsGroup: isGroupNode(canonicalTarget),
                      targetIsGroup: isGroupNode(cur)
                    }),
                    linkedEntityId: incNode.data.linkedEntityId
                  }
                })()
              : {}),
            ...(nextPov ? { povNotes: nextPov } : {}),
            ...(nextPublic !== undefined ? { publicNotes: nextPublic } : {})
          }
        }
      } else {
        mergedNodes.push(incNode)
        mergedIdByIncomingId.set(incNode.id, incNode.id)
      }
    }

    const existingEdgeKeys = new Set(
      existingEdges.map((e) => `${e.source}->${e.target}::${normalizeMatchKey(e.data?.label)}`)
    )
    const mergedEdges = [...existingEdges]
    const remapMergedEp = (ep: string): string => {
      if (ep.startsWith('proxy-')) return ep
      return mergedIdByIncomingId.get(ep) || ep
    }

    for (const incEdge of incomingMain.edges) {
      const s = remapMergedEp(incEdge.source)
      const t = remapMergedEp(incEdge.target)
      const ek = `${s}->${t}::${normalizeMatchKey(incEdge.data?.label)}`
      if (existingEdgeKeys.has(ek)) continue
      existingEdgeKeys.add(ek)
      mergedEdges.push({ ...incEdge, source: s, target: t })
    }

    finalNodes = mergedNodes
    finalEdges = mergedEdges
  }

  // Merge new custom entity types & connection presets cleanly without duplicating existing ones
  const existingTypeSet = new Set(
    params.existingCustomTypes.map((t) => normalizeMatchKey(t.label))
  )
  const addedCustomTypes = migrated.customEntityTypes.filter(
    (t) => t.label && !existingTypeSet.has(normalizeMatchKey(t.label))
  )

  const existingPresetSet = new Set(params.existingPresets.map((p) => normalizeMatchKey(p.label)))
  const addedPresets = migrated.connectionPresets.filter(
    (p) => p.label && !existingPresetSet.has(normalizeMatchKey(p.label))
  )

  const subMap: SubMapDocument = {
    id: params.targetSubMapId,
    title: resolvedTitle,
    canvasTheme: params.existingSubMap?.canvasTheme || migrated.canvasTheme,
    playerVisible: params.playerVisible,
    nodes: finalNodes,
    edges: finalEdges,
    ...(migrated.cameraBookmarks?.length ? { cameraBookmarks: migrated.cameraBookmarks } : {})
  }

  return {
    subMap,
    extraSubMaps,
    addedCustomTypes,
    addedPresets,
    importedNodeCount: incomingMain.nodes.length,
    linkedCount: incomingMain.linkedCount
  }
}

/**
 * Promotes a sub-map-only entity onto the Overmap, placing it cleanly near its ancestor owner card,
 * and converts the sub-map card into a live-linked `linkedEntityId` reference to the new Overmap entity.
 */
export function promoteSubMapNodeToOvermap(
  graphs: MaterializedCampaignGraphs,
  subMapId: string,
  rootOwnerNodeId: string | undefined,
  subMapNodeId: string
): { graphs: MaterializedCampaignGraphs; promotedOvermapNodeId: string } | null {
  const sm = graphs.subMaps[subMapId]
  if (!sm) return null
  const sourceNode = sm.nodes.find((n) => n.id === subMapNodeId)
  if (!sourceNode || sourceNode.data?.linkedEntityId) return null

  const rootOwner = rootOwnerNodeId
    ? graphs.rootNodes.find((n) => n.id === rootOwnerNodeId)
    : undefined
  const promotingGroup = isGroupNode(sourceNode)
  const promoW = promotingGroup
    ? Math.max(220, sourceNode.data.groupWidth || 360)
    : Math.max(160, sourceNode.data.entityWidth || 200)
  const promoH = promotingGroup
    ? Math.max(150, sourceNode.data.groupHeight || 240)
    : Math.max(72, sourceNode.data.entityHeight || 96)
  const rootOwnerRight = rootOwner
    ? rootOwner.position.x +
      (isGroupNode(rootOwner)
        ? Math.max(220, rootOwner.data.groupWidth || 360)
        : Math.max(160, rootOwner.data.entityWidth || 200))
    : 80

  // Choose an open position near the root owner card/group on the Overmap
  const baseX = rootOwner ? rootOwnerRight + 80 : 120
  const baseY = rootOwner ? rootOwner.position.y + 20 : 120
  let x = baseX
  let y = baseY
  const colStep = promoW + 64
  const rowStep = promoH + 40
  for (let attempt = 0; attempt < 24; attempt++) {
    const collides = graphs.rootNodes.some((n) => {
      const nw = isGroupNode(n)
        ? Math.max(220, n.data.groupWidth || 360)
        : Math.max(160, n.data.entityWidth || 200)
      const nh = isGroupNode(n)
        ? Math.max(150, n.data.groupHeight || 240)
        : Math.max(72, n.data.entityHeight || 96)
      return !(
        x + promoW + 24 <= n.position.x ||
        x >= n.position.x + nw + 24 ||
        y + promoH + 24 <= n.position.y ||
        y >= n.position.y + nh + 24
      )
    })
    if (!collides) break
    y += rowStep
    if (attempt % 4 === 3) {
      x += colStep
      y = baseY
    }
  }

  const promotedId = `node-promoted-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
  const cleanedSource = cleanNodeForPersistence(sourceNode)
  const {
    povNotes,
    groupId: _g,
    linkedEntityId: _l,
    ...promotedData
  } = cleanedSource.data

  const newOvermapNode: DndNode = {
    ...cleanedSource,
    id: promotedId,
    selected: false,
    position: { x: Math.round(x), y: Math.round(y) },
    data: {
      ...promotedData
    }
  }

  const updatedSubNodes = sm.nodes.map((n) =>
    n.id === subMapNodeId
      ? {
          ...n,
          data: {
            ...n.data,
            linkedEntityId: promotedId,
            ...(povNotes ? { povNotes } : {})
          }
        }
      : n
  )

  return {
    promotedOvermapNodeId: promotedId,
    graphs: {
      rootNodes: [...graphs.rootNodes, newOvermapNode],
      rootEdges: graphs.rootEdges,
      subMaps: {
        ...graphs.subMaps,
        [subMapId]: {
          ...sm,
          nodes: updatedSubNodes
        }
      }
    }
  }
}

/**
 * Removes unreferenced sub-map entries that are no longer pointed to by any reachable node.
 */
export function pruneOrphanedSubMaps(
  rootNodes: DndNode[],
  subMaps: Record<string, SubMapDocument>
): Record<string, SubMapDocument> {
  const reachable = new Set<string>()
  const queue: DndNode[] = [...rootNodes]
  while (queue.length > 0) {
    const cur = queue.shift()!
    for (const smId of getNodeSubMapIds(cur.data)) {
      if (!reachable.has(smId) && subMaps[smId]) {
        reachable.add(smId)
        queue.push(...(subMaps[smId].nodes || []))
      }
    }
  }

  const next: Record<string, SubMapDocument> = {}
  for (const id of reachable) {
    next[id] = subMaps[id]
  }
  return next
}

export interface CrossMapLinkedSummary {
  /** Number of linked or canonical copies on OTHER maps (excluding activeMapId) */
  otherInstanceCount: number
  /** Human-readable names of the other maps where copies exist */
  otherMapLabels: string[]
  /** True when the canonical Overmap copy is among the other-map instances */
  includesOvermap: boolean
}

function getNodesForMapId(
  graphs: MaterializedCampaignGraphs,
  mapId: string | null
): DndNode[] {
  if (mapId === null) return graphs.rootNodes
  return graphs.subMaps[mapId]?.nodes || []
}

function collectCanonicalIdsForDeletion(
  nodeIds: ReadonlyArray<string>,
  graphs: MaterializedCampaignGraphs,
  activeMapId: string | null
): Set<string> {
  const activeNodes = getNodesForMapId(graphs, activeMapId)
  const activeById = new Map(activeNodes.map((n) => [n.id, n]))
  const canonicalIds = new Set<string>()
  for (const id of nodeIds) {
    const node = activeById.get(id)
    if (!node) continue
    canonicalIds.add(node.id)
    if (node.data?.linkedEntityId) {
      canonicalIds.add(node.data.linkedEntityId)
    }
  }
  return canonicalIds
}

/**
 * Finds all linked or canonical occurrences of `nodeIds` on OTHER maps (excluding `activeMapId`),
 * so deletion UIs can ask whether to remove only from this map or from all maps.
 */
export function findLinkedOccurrencesInOtherMaps(
  nodeIds: ReadonlyArray<string>,
  graphs: MaterializedCampaignGraphs,
  activeMapId: string | null,
  options?: { onlyPlayerCreated?: boolean; hideSecrets?: boolean }
): CrossMapLinkedSummary {
  if (nodeIds.length === 0 || Object.keys(graphs.subMaps).length === 0) {
    return { otherInstanceCount: 0, otherMapLabels: [], includesOvermap: false }
  }

  const canonicalIds = collectCanonicalIdsForDeletion(nodeIds, graphs, activeMapId)
  if (canonicalIds.size === 0) {
    return { otherInstanceCount: 0, otherMapLabels: [], includesOvermap: false }
  }

  const maps = collectAccessibleMaps(graphs, Boolean(options?.hideSecrets))
  let otherInstanceCount = 0
  const otherMapLabels: string[] = []
  let includesOvermap = false

  for (const m of maps) {
    if (m.mapId === activeMapId) continue
    let hitsInThisMap = 0
    for (const n of m.nodes) {
      if (options?.onlyPlayerCreated && !n.data?.isPlayerCreated) continue
      if (
        canonicalIds.has(n.id) ||
        (n.data?.linkedEntityId && canonicalIds.has(n.data.linkedEntityId))
      ) {
        hitsInThisMap++
      }
    }
    if (hitsInThisMap > 0) {
      otherInstanceCount += hitsInThisMap
      if (m.mapId === null) {
        includesOvermap = true
      }
      if (!otherMapLabels.includes(m.mapLabel)) {
        otherMapLabels.push(m.mapLabel)
      }
    }
  }

  return { otherInstanceCount, otherMapLabels, includesOvermap }
}

/**
 * Formats a concise, clear delete confirmation message when an entity (or selection)
 * also appears linked on one or more other maps.
 */
export function formatCrossMapDeleteMessage(params: {
  subjectLabel: string
  isPlural?: boolean
  summary: CrossMapLinkedSummary
  isInsideSubMap: boolean
}): string {
  const { subjectLabel, isPlural, summary, isInsideSubMap } = params
  const shownMaps = summary.otherMapLabels.slice(0, 3)
  const extraCount = summary.otherMapLabels.length - shownMaps.length
  const mapList =
    extraCount > 0 ? `${shownMaps.join(', ')}, and ${extraCount} more` : shownMaps.join(', ')

  if (isInsideSubMap) {
    return `${subjectLabel} ${isPlural ? 'are' : 'is'} also linked on ${mapList}. Remove ${
      isPlural ? 'them' : 'it'
    } from this sub-map only, or delete ${isPlural ? 'them' : 'it'} from all maps?`
  }

  const subWord = summary.otherMapLabels.length === 1 ? 'nested map' : 'nested maps'
  return `${subjectLabel} also ${isPlural ? 'appear' : 'appears'} on ${summary.otherMapLabels.length} ${subWord} (${mapList}). Delete from this map only (keeping unlinked copies on sub-maps), or delete from all maps?`
}

function purgeNodesFromSingleGraph(
  nodes: DndNode[],
  edges: DndEdge[],
  idsToRemove: ReadonlySet<string>
): { nodes: DndNode[]; edges: DndEdge[]; removedIds: Set<string> } {
  const actualRemoved = new Set<string>()
  for (const n of nodes) {
    if (idsToRemove.has(n.id)) actualRemoved.add(n.id)
  }
  if (actualRemoved.size === 0) {
    return { nodes, edges, removedIds: actualRemoved }
  }

  const removedTargets = new Set<string>(actualRemoved)
  let remainingEdges = edges
  let changed = true
  while (changed) {
    changed = false
    remainingEdges = remainingEdges.filter((e) => {
      if (removedTargets.has(e.source) || removedTargets.has(e.target)) {
        removedTargets.add(`proxy-${e.id}`)
        changed = true
        return false
      }
      return true
    })
  }

  const remainingNodes = nodes
    .filter((n) => !actualRemoved.has(n.id))
    .map((n) =>
      n.data?.groupId && actualRemoved.has(n.data.groupId)
        ? { ...n, data: { ...n.data, groupId: undefined } }
        : n
    )

  return { nodes: remainingNodes, edges: remainingEdges, removedIds: actualRemoved }
}

/**
 * Deletes `activeDeletableIds` on `activeMapId` AND deletes every linked or canonical instance
 * sharing their identity across the Overmap and all nested sub-maps, cascading attached edges,
 * proxy chains, group memberships, unlinking any remaining pointers, and pruning orphaned sub-maps.
 */
export function removeNodesAcrossAllMaps(
  graphs: MaterializedCampaignGraphs,
  activeDeletableIds: ReadonlySet<string>,
  activeMapId: string | null,
  options?: { onlyPlayerCreated?: boolean }
): MaterializedCampaignGraphs {
  if (activeDeletableIds.size === 0) return graphs

  const canonicalIds = collectCanonicalIdsForDeletion(
    Array.from(activeDeletableIds),
    graphs,
    activeMapId
  )

  const selectRemovalIdsForMap = (list: DndNode[], isActiveMap: boolean): Set<string> => {
    const ids = new Set<string>()
    for (const n of list) {
      if (options?.onlyPlayerCreated && !n.data?.isPlayerCreated) continue
      if (isActiveMap && activeDeletableIds.has(n.id)) {
        ids.add(n.id)
      } else if (
        canonicalIds.has(n.id) ||
        (n.data?.linkedEntityId && canonicalIds.has(n.data.linkedEntityId))
      ) {
        ids.add(n.id)
      }
    }
    return ids
  }

  const allRemovedIds = new Set<string>()

  const rootRes = purgeNodesFromSingleGraph(
    graphs.rootNodes,
    graphs.rootEdges,
    selectRemovalIdsForMap(graphs.rootNodes, activeMapId === null)
  )
  rootRes.removedIds.forEach((id) => allRemovedIds.add(id))

  const nextSubMaps: Record<string, SubMapDocument> = {}
  for (const [smId, sm] of Object.entries(graphs.subMaps)) {
    const smRes = purgeNodesFromSingleGraph(
      sm.nodes || [],
      sm.edges || [],
      selectRemovalIdsForMap(sm.nodes || [], activeMapId === smId)
    )
    smRes.removedIds.forEach((id) => allRemovedIds.add(id))
    nextSubMaps[smId] = {
      ...sm,
      nodes: smRes.nodes,
      edges: smRes.edges
    }
  }

  const unlinked = unlinkReferencesToDeletedNodes(
    {
      rootNodes: rootRes.nodes,
      rootEdges: rootRes.edges,
      subMaps: nextSubMaps
    },
    allRemovedIds
  )
  const pruned = pruneOrphanedSubMaps(unlinked.rootNodes, unlinked.subMaps)

  return {
    rootNodes: unlinked.rootNodes,
    rootEdges: unlinked.rootEdges,
    subMaps: pruned
  }
}

export interface OwnedSubMapsSummary {
  subMapCount: number
  totalEntityCount: number
  titles: string[]
}

/**
 * Recursively summarizes all nested sub-maps owned by `nodeIds` on `activeMapId`
 * so delete & ungroup confirmations can warn accurately before removing them.
 */
export function collectOwnedSubMapsSummary(
  nodeIds: ReadonlyArray<string>,
  graphs: MaterializedCampaignGraphs,
  activeMapId: string | null,
  options?: { hideSecrets?: boolean }
): OwnedSubMapsSummary {
  if (nodeIds.length === 0 || Object.keys(graphs.subMaps).length === 0) {
    return { subMapCount: 0, totalEntityCount: 0, titles: [] }
  }
  const activeNodes = getNodesForMapId(graphs, activeMapId)
  const idSet = new Set(nodeIds)
  const queue: DndNode[] = activeNodes.filter((n) => idSet.has(n.id))
  const visited = new Set<string>()
  const titles: string[] = []
  let totalEntityCount = 0

  while (queue.length > 0) {
    const cur = queue.shift()!
    for (const smId of getNodeSubMapIds(cur.data)) {
      if (visited.has(smId)) continue
      const sm = graphs.subMaps[smId]
      if (!sm) continue
      if (options?.hideSecrets && !sm.playerVisible) continue
      visited.add(smId)
      titles.push(sm.title?.trim() || `${cur.data.label || 'Unnamed'}'s Map`)
      const subNodes = options?.hideSecrets
        ? (sm.nodes || []).filter((n) => !n.data?.isHidden)
        : sm.nodes || []
      totalEntityCount += subNodes.length
      for (const sn of subNodes) {
        if (getNodeSubMapIds(sn.data).length > 0) queue.push(sn)
      }
    }
  }

  return {
    subMapCount: visited.size,
    totalEntityCount,
    titles
  }
}

export type GroupSubMapPackMode = 'pack-move' | 'seed-linked' | 'seed-copy'
export type GroupPackExternalEdgeBehavior = 'rewire-to-group' | 'keep-linked-on-parent'

export interface GroupPackPreviewStats {
  memberCount: number
  internalEdgeCount: number
  externalEdgeCount: number
  externallyConnectedMemberCount: number
}

export interface BuildGroupSubMapResult {
  subMap: SubMapDocument
  nextActiveNodes: DndNode[]
  nextActiveEdges: DndEdge[]
  memberCount: number
  rewiredEdgeCount: number
  keptLinkedCount: number
}

function analyzeGroupMembersAndEdges(params: {
  groupNode: DndNode
  activeNodes: DndNode[]
  activeEdges: DndEdge[]
  hideSecrets?: boolean
}) {
  const { groupNode, activeNodes, activeEdges, hideSecrets } = params
  const members = activeNodes.filter(
    (n) =>
      n.data?.groupId === groupNode.id &&
      !isGroupNode(n) &&
      (!hideSecrets || !n.data?.isHidden)
  )
  const memberIds = new Set(members.map((m) => m.id))

  // Fixed-point discovery of edges internal to the member set (including proxy chains)
  const movedEndpoints = new Set<string>(memberIds)
  const internalEdgeIds = new Set<string>()
  let foundNew = true
  while (foundNew) {
    foundNew = false
    for (const e of activeEdges) {
      if (internalEdgeIds.has(e.id)) continue
      if (movedEndpoints.has(e.source) && movedEndpoints.has(e.target)) {
        internalEdgeIds.add(e.id)
        movedEndpoints.add(`proxy-${e.id}`)
        foundNew = true
      }
    }
  }

  let externalEdgeCount = 0
  const externallyConnectedMemberIds = new Set<string>()
  for (const e of activeEdges) {
    if (internalEdgeIds.has(e.id)) continue
    const srcInside = movedEndpoints.has(e.source)
    const tgtInside = movedEndpoints.has(e.target)
    if (srcInside === tgtInside) continue
    const outsideEp = srcInside ? e.target : e.source
    if (outsideEp === groupNode.id) continue
    externalEdgeCount++
    if (srcInside && memberIds.has(e.source)) externallyConnectedMemberIds.add(e.source)
    if (tgtInside && memberIds.has(e.target)) externallyConnectedMemberIds.add(e.target)
  }

  return {
    members,
    memberIds,
    movedEndpoints,
    internalEdgeIds,
    externalEdgeCount,
    externallyConnectedMemberIds
  }
}

/**
 * Inspects a group's current members, internal connections, and external connections
 * before opening the Pack Group Members modal.
 */
export function inspectGroupPackPreview(params: {
  groupNode: DndNode
  activeNodes: DndNode[]
  activeEdges: DndEdge[]
  hideSecrets?: boolean
}): GroupPackPreviewStats {
  const info = analyzeGroupMembersAndEdges(params)
  return {
    memberCount: info.members.length,
    internalEdgeCount: info.internalEdgeIds.size,
    externalEdgeCount: info.externalEdgeCount,
    externallyConnectedMemberCount: info.externallyConnectedMemberIds.size
  }
}

/**
 * Creates a nested `SubMapDocument` directly from a Group's current member entities & internal edges:
 * - `'seed-linked'`: keeps members on the parent canvas and populates the sub-map with live-linked cards.
 * - `'seed-copy'`: keeps members on the parent canvas and populates the sub-map with independent unlinked copies.
 * - `'pack-move'`: moves members & internal edges into the nested map, either re-wiring external Overmap
 *   edges onto the Group frame (`'rewire-to-group'`) or keeping externally-connected members on the parent
 *   canvas with live-linked copies inside (`'keep-linked-on-parent'`).
 */
export function buildGroupSubMapFromMembers(params: {
  groupNode: DndNode
  activeNodes: DndNode[]
  activeEdges: DndEdge[]
  subMapId: string
  mode: GroupSubMapPackMode
  externalEdgesBehavior?: GroupPackExternalEdgeBehavior
  title?: string
  playerVisible?: boolean
  hideSecrets?: boolean
}): BuildGroupSubMapResult {
  const { groupNode, activeNodes, activeEdges, subMapId, mode } = params
  const hideSecrets = Boolean(params.hideSecrets)
  const externalBehavior: GroupPackExternalEdgeBehavior =
    params.externalEdgesBehavior || 'rewire-to-group'
  const groupLabel = groupNode.data.label || 'Group'
  const resolvedTitle = params.title?.trim() || `${groupLabel}'s Map`

  const {
    members,
    memberIds,
    movedEndpoints,
    internalEdgeIds,
    externallyConnectedMemberIds
  } = analyzeGroupMembersAndEdges({ groupNode, activeNodes, activeEdges, hideSecrets })

  let dx = 80
  let dy = 80
  if (members.length > 0) {
    const minX = Math.min(...members.map((m) => m.position.x))
    const minY = Math.min(...members.map((m) => m.position.y))
    dx = Math.round(80 - minX)
    dy = Math.round(80 - minY)
  }

  const internalEdges = activeEdges.filter((e) => internalEdgeIds.has(e.id))

  if (mode === 'seed-linked' || mode === 'seed-copy') {
    const isLinked = mode === 'seed-linked'
    const suffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
    const memberIdRemap = new Map<string, string>()
    const subNodes: DndNode[] = members.map((m, idx) => {
      const cleaned = cleanNodeForPersistence(m)
      const subNodeId = `smn-${suffix}-${idx + 1}-${Math.random().toString(36).slice(2, 5)}`
      memberIdRemap.set(m.id, subNodeId)
      const canonicalId = cleaned.data.linkedEntityId || m.id
      const {
        groupId: _g,
        subMapId: _s,
        subMapIds: _sIds,
        customPorts: _cp,
        linkedEntityId: _l,
        ...restData
      } = cleaned.data
      return {
        ...cleaned,
        id: subNodeId,
        selected: false,
        position: {
          x: Math.round(m.position.x + dx),
          y: Math.round(m.position.y + dy)
        },
        data: isLinked
          ? {
              ...restData,
              ...pickCanonicalFields(cleaned.data, { sourceIsGroup: false, targetIsGroup: false }),
              linkedEntityId: canonicalId
            }
          : {
              ...restData
            }
      }
    })

    const edgeIdRemap = new Map<string, string>()
    internalEdges.forEach((e, idx) => {
      edgeIdRemap.set(e.id, `sme-${suffix}-${idx + 1}-${Math.random().toString(36).slice(2, 5)}`)
    })
    const remapSeedEndpoint = (ep: string): string => {
      if (ep.startsWith('proxy-')) {
        const nextEid = edgeIdRemap.get(ep.slice(6))
        return nextEid ? `proxy-${nextEid}` : ep
      }
      return memberIdRemap.get(ep) || ep
    }

    const subNodeById = new Map(subNodes.map((n) => [n.id, n]))
    const subEdges: DndEdge[] = internalEdges.map((e) => {
      const cleaned = cleanEdgeForPersistence(e)
      const { sourceAnchor: _sa, targetAnchor: _ta, ...restEdgeData } = cleaned.data || {}
      const nextSrc = remapSeedEndpoint(cleaned.source)
      const nextTgt = remapSeedEndpoint(cleaned.target)
      const srcNode = !nextSrc.startsWith('proxy-') ? subNodeById.get(nextSrc) : undefined
      const tgtNode = !nextTgt.startsWith('proxy-') ? subNodeById.get(nextTgt) : undefined
      let sourceHandle: string | null = null
      let targetHandle: string | null = null
      if (srcNode && tgtNode) {
        const sSz = resolveNodeSize(srcNode)
        const tSz = resolveNodeSize(tgtNode)
        const sCenter = { x: srcNode.position.x + sSz.w / 2, y: srcNode.position.y + sSz.h / 2 }
        const tCenter = { x: tgtNode.position.x + tSz.w / 2, y: tgtNode.position.y + tSz.h / 2 }
        sourceHandle = pickClosestPerimeterHandle(srcNode, tCenter)
        targetHandle = pickClosestPerimeterHandle(tgtNode, sCenter)
      }
      return {
        ...cleaned,
        id: edgeIdRemap.get(e.id)!,
        selected: false,
        source: nextSrc,
        target: nextTgt,
        sourceHandle,
        targetHandle,
        data: {
          ...restEdgeData,
          ...(cleaned.data?.waypoints
            ? {
                waypoints: cleaned.data.waypoints.map((w) => ({
                  ...w,
                  x: Math.round(w.x + dx),
                  y: Math.round(w.y + dy)
                }))
              }
            : {})
        }
      }
    })

    const nextActiveNodes = activeNodes.map((n) =>
      n.id === groupNode.id
        ? { ...n, data: withNodeSubMapIds(n.data, [...getNodeSubMapIds(n.data), subMapId]) }
        : n
    )
    return {
      subMap: {
        id: subMapId,
        title: resolvedTitle,
        playerVisible: Boolean(params.playerVisible),
        nodes: subNodes,
        edges: subEdges
      },
      nextActiveNodes,
      nextActiveEdges: activeEdges,
      memberCount: members.length,
      rewiredEdgeCount: 0,
      keptLinkedCount: 0
    }
  }

  // mode === 'pack-move'
  const keepOnParentIds =
    externalBehavior === 'keep-linked-on-parent'
      ? externallyConnectedMemberIds
      : new Set<string>()
  const movedOutIds = new Set(Array.from(memberIds).filter((id) => !keepOnParentIds.has(id)))

  const suffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
  const keptLinkedIdMap = new Map<string, string>()
  const subNodes: DndNode[] = members.map((m, idx) => {
    if (keepOnParentIds.has(m.id)) {
      const cleaned = cleanNodeForPersistence(m)
      const subNodeId = `smn-${suffix}-${idx + 1}-${Math.random().toString(36).slice(2, 5)}`
      keptLinkedIdMap.set(m.id, subNodeId)
      const canonicalId = cleaned.data.linkedEntityId || m.id
      const {
        groupId: _g,
        subMapId: _s,
        subMapIds: _sIds,
        customPorts: _cp,
        linkedEntityId: _l,
        ...restData
      } = cleaned.data
      return {
        ...cleaned,
        id: subNodeId,
        selected: false,
        position: {
          x: Math.round(m.position.x + dx),
          y: Math.round(m.position.y + dy)
        },
        data: {
          ...restData,
          ...pickCanonicalFields(cleaned.data, { sourceIsGroup: false, targetIsGroup: false }),
          linkedEntityId: canonicalId
        }
      }
    }

    const { groupId: _g, ...restData } = m.data
    return {
      ...m,
      selected: false,
      position: {
        x: Math.round(m.position.x + dx),
        y: Math.round(m.position.y + dy)
      },
      data: restData
    }
  })

  const subEdgeIdRemap = new Map<string, string>()
  if (keepOnParentIds.size > 0) {
    internalEdges.forEach((e, idx) => {
      subEdgeIdRemap.set(
        e.id,
        `sme-${suffix}-${idx + 1}-${Math.random().toString(36).slice(2, 5)}`
      )
    })
  }
  const remapPackedSubEndpoint = (ep: string): string => {
    if (ep.startsWith('proxy-')) {
      const remapped = subEdgeIdRemap.get(ep.slice(6))
      return remapped ? `proxy-${remapped}` : ep
    }
    return keptLinkedIdMap.get(ep) || ep
  }

  const subEdges: DndEdge[] = internalEdges.map((e) => {
    const srcRemapped = keptLinkedIdMap.has(e.source)
    const tgtRemapped = keptLinkedIdMap.has(e.target)
    const nextData = e.data ? { ...e.data } : undefined
    if (nextData && srcRemapped) delete nextData.sourceAnchor
    if (nextData && tgtRemapped) delete nextData.targetAnchor
    if (nextData?.waypoints) {
      nextData.waypoints = nextData.waypoints.map((w) => ({
        ...w,
        x: Math.round(w.x + dx),
        y: Math.round(w.y + dy)
      }))
    }
    return {
      ...e,
      id: subEdgeIdRemap.get(e.id) || e.id,
      selected: false,
      source: remapPackedSubEndpoint(e.source),
      target: remapPackedSubEndpoint(e.target),
      sourceHandle: srcRemapped ? null : e.sourceHandle ?? null,
      targetHandle: tgtRemapped ? null : e.targetHandle ?? null,
      ...(nextData ? { data: nextData } : {})
    }
  })

  let rewiredEdgeCount = 0
  const remainingEdges: DndEdge[] = []
  const droppedParentEndpoints = new Set<string>()
  const edgeSignature = (e: DndEdge): string =>
    `${e.source}->${e.target}::${normalizeMatchKey(e.data?.label)}::${e.data?.direction || 'none'}::${e.data?.preset || ''}`
  const hasUniqueEdgeLore = (e: DndEdge): boolean =>
    Boolean(
      e.data?.publicNotes?.trim() ||
        e.data?.rumorsNotes?.trim() ||
        e.data?.dmNotes?.trim() ||
        e.data?.partyNotes?.trim()
    )

  const candidateEdges: DndEdge[] = []
  for (const e of activeEdges) {
    if (internalEdgeIds.has(e.id)) {
      // Keep parent edges connecting two externally-kept members intact on the parent canvas
      if (keepOnParentIds.has(e.source) && keepOnParentIds.has(e.target)) {
        candidateEdges.push(e)
      } else {
        droppedParentEndpoints.add(`proxy-${e.id}`)
      }
      continue
    }

    const srcIsMovedMember = movedOutIds.has(e.source) || droppedParentEndpoints.has(e.source)
    const tgtIsMovedMember = movedOutIds.has(e.target) || droppedParentEndpoints.has(e.target)
    const srcIsKeptMember = keepOnParentIds.has(e.source)
    const tgtIsKeptMember = keepOnParentIds.has(e.target)
    const srcInside = movedEndpoints.has(e.source)
    const tgtInside = movedEndpoints.has(e.target)

    if (!srcInside && !tgtInside) {
      candidateEdges.push(e)
      continue
    }

    // In keep-linked-on-parent mode, edges anchored to kept members stay directly attached to them
    if (keepOnParentIds.size > 0 && (srcIsKeptMember || tgtIsKeptMember)) {
      if (!srcIsMovedMember && !tgtIsMovedMember) {
        // Drop member <-> group frame self-reference edge? Wait: only if moving; kept member <-> group frame can stay if already valid
        candidateEdges.push(e)
        continue
      }
    }

    const srcRewire = srcInside && !srcIsKeptMember
    const tgtRewire = tgtInside && !tgtIsKeptMember
    const nextSource = srcRewire ? groupNode.id : e.source
    const nextTarget = tgtRewire ? groupNode.id : e.target
    if (nextSource === nextTarget) {
      droppedParentEndpoints.add(`proxy-${e.id}`)
      continue
    }
    if (srcRewire || tgtRewire) rewiredEdgeCount++
    const nextData = e.data ? { ...e.data } : undefined
    if (nextData && srcRewire) delete nextData.sourceAnchor
    if (nextData && tgtRewire) delete nextData.targetAnchor
    candidateEdges.push({
      ...e,
      source: nextSource,
      target: nextTarget,
      sourceHandle: srcRewire ? null : e.sourceHandle ?? null,
      targetHandle: tgtRewire ? null : e.targetHandle ?? null,
      ...(nextData ? { data: nextData } : {})
    })
  }

  // Cascade drop/rewire any leftover parent edges pointing to removed internal proxies
  const movedOrDroppedSet = new Set<string>([...droppedParentEndpoints])
  let filteredCandidates = candidateEdges
  let cascadeChanged = true
  while (cascadeChanged) {
    cascadeChanged = false
    filteredCandidates = filteredCandidates.flatMap((e) => {
      if (movedOrDroppedSet.has(e.source) && movedOrDroppedSet.has(e.target)) {
        movedOrDroppedSet.add(`proxy-${e.id}`)
        cascadeChanged = true
        return []
      }
      if (movedOrDroppedSet.has(e.source) || movedOrDroppedSet.has(e.target)) {
        const srcRewire = movedOrDroppedSet.has(e.source)
        const tgtRewire = movedOrDroppedSet.has(e.target)
        const nextSource = srcRewire ? groupNode.id : e.source
        const nextTarget = tgtRewire ? groupNode.id : e.target
        if (nextSource === nextTarget) {
          movedOrDroppedSet.add(`proxy-${e.id}`)
          cascadeChanged = true
          return []
        }
        rewiredEdgeCount++
        const nextData = e.data ? { ...e.data } : undefined
        if (nextData && srcRewire) delete nextData.sourceAnchor
        if (nextData && tgtRewire) delete nextData.targetAnchor
        cascadeChanged = true
        return [
          {
            ...e,
            source: nextSource,
            target: nextTarget,
            sourceHandle: srcRewire ? null : e.sourceHandle ?? null,
            targetHandle: tgtRewire ? null : e.targetHandle ?? null,
            ...(nextData ? { data: nextData } : {})
          }
        ]
      }
      return [e]
    })
  }

  const seenExactNoLore = new Set<string>()
  for (const e of filteredCandidates) {
    const sig = edgeSignature(e)
    const wasRewired = e.source === groupNode.id || e.target === groupNode.id
    if (wasRewired && !hasUniqueEdgeLore(e) && seenExactNoLore.has(sig)) {
      continue
    }
    if (!hasUniqueEdgeLore(e)) {
      seenExactNoLore.add(sig)
    }
    remainingEdges.push(e)
  }

  const nextActiveNodes = activeNodes
    .filter((n) => !movedOutIds.has(n.id))
    .map((n) =>
      n.id === groupNode.id
        ? { ...n, data: withNodeSubMapIds(n.data, [...getNodeSubMapIds(n.data), subMapId]) }
        : n
    )

  return {
    subMap: {
      id: subMapId,
      title: resolvedTitle,
      playerVisible: Boolean(params.playerVisible),
      nodes: subNodes,
      edges: subEdges
    },
    nextActiveNodes,
    nextActiveEdges: remainingEdges,
    memberCount: members.length,
    rewiredEdgeCount,
    keptLinkedCount: keepOnParentIds.size
  }
}

export interface EntityPovAppearance {
  mapId: string | null
  mapPath: MapStackFrame[]
  mapTitle: string
  ownerLabel: string
  lensTag?: string
  lensColor?: SubMapLensColor
  playerVisible: boolean
  localNodeId: string
  isCurrentMap: boolean
  povNotes: string
  localEdgeCount: number
  isHidden: boolean
}

export interface AtlasTreeSubMapNode {
  subMapId: string
  ownerNodeId: string
  ownerLabel: string
  title: string
  lensTag?: string
  lensColor?: SubMapLensColor
  playerVisible: boolean
  nodeCount: number
  edgeCount: number
  mapPath: MapStackFrame[]
  siblingIds: string[]
  isActive: boolean
  depth: number
  childOwners: AtlasTreeOwnerNode[]
}

export interface AtlasTreeOwnerNode {
  ownerNodeId: string
  ownerLabel: string
  isGroup: boolean
  groupIcon?: string
  entityType: string
  isHidden: boolean
  parentMapId: string | null
  parentMapPath: MapStackFrame[]
  subMaps: AtlasTreeSubMapNode[]
}

export interface AtlasTreeData {
  campaignTitle: string
  rootNodeCount: number
  rootEdgeCount: number
  totalAccessibleSubMaps: number
  owners: AtlasTreeOwnerNode[]
}

/**
 * Resolves the canonical `MapStackFrame[]` path from Overmap to `subMapId` (cycle-safe).
 * Returns `[]` for `'__overmap__'`, or `null` if missing / blocked by `hideSecrets`.
 */
export function findMapPathBySubMapId(
  subMapId: string,
  graphs: MaterializedCampaignGraphs,
  hideSecrets: boolean
): MapStackFrame[] | null {
  const target = (subMapId || '').trim()
  if (!target) return null
  if (target === '__overmap__') return []
  const accessible = collectAccessibleMaps(graphs, hideSecrets)
  const hit = accessible.find((entry) => entry.mapId === target)
  return hit ? hit.mapPath : null
}

/**
 * Finds the owning node and canonical parent map path for any attached `subMapId`.
 */
export function findSubMapOwnerLocation(
  ownerNodeId: string,
  graphs: MaterializedCampaignGraphs
): { parentMapId: string | null; parentMapPath: MapStackFrame[]; owner: DndNode } | null {
  const accessible = collectAccessibleMaps(graphs, false)
  for (const entry of accessible) {
    const owner = entry.nodes.find((n) => n.id === ownerNodeId)
    if (owner) {
      return {
        parentMapId: entry.mapId,
        parentMapPath: entry.mapPath,
        owner
      }
    }
  }
  return null
}

/**
 * Returns every accessible map view (Overmap + sub-maps) where the same canonical entity
 * (`linkedEntityId || id`) appears, including lens metadata, local `povNotes`, and incident link count.
 */
export function collectCanonicalEntityPovAppearances(
  node: DndNode,
  graphs: MaterializedCampaignGraphs,
  options: { hideSecrets: boolean; activeMapId: string | null }
): EntityPovAppearance[] {
  const canonicalId = node.data?.linkedEntityId || node.id
  const accessible = collectAccessibleMaps(graphs, options.hideSecrets)
  const appearances: EntityPovAppearance[] = []

  for (const entry of accessible) {
    const match = entry.nodes.find((candidate) => {
      if (candidate.type === 'portal' || candidate.data?.isPortal) return false
      if (options.hideSecrets && candidate.data?.isHidden) return false
      return candidate.id === canonicalId || candidate.data?.linkedEntityId === canonicalId
    })
    if (!match) continue

    const visibleNodeIds = new Set(entry.nodes.map((n) => n.id))
    let localEdgeCount = 0
    for (const e of entry.edges) {
      if (e.source === match.id || e.target === match.id) {
        const otherId = e.source === match.id ? e.target : e.source
        if (visibleNodeIds.has(otherId) || otherId.startsWith('proxy-')) {
          localEdgeCount++
        }
      }
    }

    const subMapDoc = entry.mapId ? graphs.subMaps[entry.mapId] : undefined
    const ownerLabel =
      entry.mapPath.length > 0
        ? entry.mapPath[entry.mapPath.length - 1].ownerLabel
        : 'Campaign Root'

    appearances.push({
      mapId: entry.mapId,
      mapPath: entry.mapPath,
      mapTitle: entry.mapId ? subMapDoc?.title?.trim() || entry.mapLabel : 'Overmap',
      ownerLabel,
      lensTag: subMapDoc?.lensTag,
      lensColor: subMapDoc?.lensColor,
      playerVisible: entry.playerVisible,
      localNodeId: match.id,
      isCurrentMap: entry.mapId === options.activeMapId,
      povNotes: (match.data?.povNotes || '').trim(),
      localEdgeCount,
      isHidden: Boolean(match.data?.isHidden)
    })
  }

  appearances.sort((a, b) => {
    if (a.mapId === null && b.mapId !== null) return -1
    if (b.mapId === null && a.mapId !== null) return 1
    const ownerCmp = a.ownerLabel.localeCompare(b.ownerLabel)
    if (ownerCmp !== 0) return ownerCmp
    return a.mapTitle.localeCompare(b.mapTitle)
  })
  return appearances
}

/**
 * Builds the cycle-safe hierarchical Atlas Navigator tree (`Overmap -> Owners -> Sub-Maps -> L2/L3/L4 Inception`).
 */
export function buildAtlasTree(
  graphs: MaterializedCampaignGraphs,
  options: { hideSecrets: boolean; campaignTitle: string; activeMapId: string | null }
): AtlasTreeData {
  const { hideSecrets, campaignTitle, activeMapId } = options
  const canonicalIndex = buildCanonicalEntityIndex(graphs)
  let totalAccessibleSubMaps = 0

  const buildOwners = (
    rawNodes: DndNode[],
    parentMapId: string | null,
    parentMapPath: MapStackFrame[],
    depth: number,
    branchVisited: ReadonlySet<string>
  ): AtlasTreeOwnerNode[] => {
    const hydrated = hydrateMapNodesWithCanonical(rawNodes, canonicalIndex)
    const visibleNodes = hideSecrets ? hydrated.filter((n) => !n.data?.isHidden) : hydrated
    const owners: AtlasTreeOwnerNode[] = []

    for (const node of visibleNodes) {
      if (node.type === 'portal' || node.data?.isPortal) continue
      const attachedIds = getNodeSubMapIds(node.data)
      if (attachedIds.length === 0) continue

      const ownerLabel =
        node.data?.label || (isGroupNode(node) ? 'Unnamed Group' : 'Unnamed Entity')
      const accessibleSiblingIds = attachedIds.filter((smId) => {
        const sm = graphs.subMaps[smId]
        if (!sm) return false
        if (hideSecrets && !sm.playerVisible) return false
        return true
      })
      if (accessibleSiblingIds.length === 0) continue

      const subMapNodes: AtlasTreeSubMapNode[] = []
      for (const smId of accessibleSiblingIds) {
        if (branchVisited.has(smId)) continue
        const sm = graphs.subMaps[smId]
        if (!sm) continue
        totalAccessibleSubMaps++

        const nextFrame: MapStackFrame = {
          subMapId: smId,
          ownerNodeId: node.id,
          ownerLabel,
          ownerIsGroup: isGroupNode(node),
          ...(node.data?.groupIcon ? { ownerGroupIcon: node.data.groupIcon } : {})
        }
        const nextPath = [...parentMapPath, nextFrame]
        const nextVisited = new Set(branchVisited)
        nextVisited.add(smId)

        const smVisibleNodes = hideSecrets
          ? (sm.nodes || []).filter((n) => !n.data?.isHidden)
          : sm.nodes || []
        const smVisibleEdges = hideSecrets
          ? (sm.edges || []).filter((e) => !e.data?.isHidden)
          : sm.edges || []

        subMapNodes.push({
          subMapId: smId,
          ownerNodeId: node.id,
          ownerLabel,
          title: sm.title?.trim() || `${ownerLabel}'s Map`,
          lensTag: sm.lensTag,
          lensColor: sm.lensColor,
          playerVisible: Boolean(sm.playerVisible),
          nodeCount: smVisibleNodes.filter((n) => n.type !== 'portal' && !n.data?.isPortal).length,
          edgeCount: smVisibleEdges.length,
          mapPath: nextPath,
          siblingIds: accessibleSiblingIds,
          isActive: smId === activeMapId,
          depth,
          childOwners: buildOwners(sm.nodes || [], smId, nextPath, depth + 1, nextVisited)
        })
      }

      if (subMapNodes.length > 0) {
        owners.push({
          ownerNodeId: node.id,
          ownerLabel,
          isGroup: isGroupNode(node),
          groupIcon: node.data?.groupIcon,
          entityType: String(node.data?.entityType || (isGroupNode(node) ? 'Group' : 'NPC')),
          isHidden: Boolean(node.data?.isHidden),
          parentMapId,
          parentMapPath,
          subMaps: subMapNodes
        })
      }
    }

    owners.sort((a, b) => {
      if (a.isGroup !== b.isGroup) return a.isGroup ? -1 : 1
      return a.ownerLabel.localeCompare(b.ownerLabel)
    })
    return owners
  }

  const rootVisibleNodes = hideSecrets
    ? graphs.rootNodes.filter((n) => !n.data?.isHidden)
    : graphs.rootNodes
  const rootVisibleEdges = hideSecrets
    ? graphs.rootEdges.filter((e) => !e.data?.isHidden)
    : graphs.rootEdges

  const owners = buildOwners(graphs.rootNodes, null, [], 1, new Set())

  return {
    campaignTitle,
    rootNodeCount: rootVisibleNodes.filter((n) => n.type !== 'portal' && !n.data?.isPortal).length,
    rootEdgeCount: rootVisibleEdges.length,
    totalAccessibleSubMaps,
    owners
  }
}

/**
 * Appends any newly added Group members on the parent canvas into an existing Group Sub-Map
 * as linked cards (without duplicating members already represented in the sub-map).
 */
export function syncMissingGroupMembersIntoSubMap(params: {
  groupNode: DndNode
  activeNodes: DndNode[]
  activeEdges: DndEdge[]
  existingSubMap: SubMapDocument
  hideSecrets?: boolean
}): { subMap: SubMapDocument; addedCount: number } {
  const { groupNode, activeNodes, activeEdges, existingSubMap } = params
  const hideSecrets = Boolean(params.hideSecrets)

  const members = activeNodes.filter(
    (n) =>
      n.data?.groupId === groupNode.id &&
      !isGroupNode(n) &&
      (!hideSecrets || !n.data?.isHidden)
  )
  if (members.length === 0) {
    return { subMap: existingSubMap, addedCount: 0 }
  }

  const existingByCanonicalId = new Map<string, DndNode>()
  for (const sn of existingSubMap.nodes || []) {
    existingByCanonicalId.set(sn.id, sn)
    if (sn.data?.linkedEntityId) {
      existingByCanonicalId.set(sn.data.linkedEntityId, sn)
    }
  }

  const missingMembers = members.filter((m) => {
    const cid = m.data?.linkedEntityId || m.id
    return !existingByCanonicalId.has(m.id) && !existingByCanonicalId.has(cid)
  })
  if (missingMembers.length === 0) {
    return { subMap: existingSubMap, addedCount: 0 }
  }

  const existingNodes = existingSubMap.nodes || []
  const startX =
    existingNodes.length > 0
      ? Math.round(Math.max(...existingNodes.map((n) => n.position.x)) + 260)
      : 80
  const startY =
    existingNodes.length > 0
      ? Math.round(Math.min(...existingNodes.map((n) => n.position.y)))
      : 80

  const suffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
  const addedNodes: DndNode[] = missingMembers.map((m, idx) => {
    const cleaned = cleanNodeForPersistence(m)
    const canonicalId = cleaned.data.linkedEntityId || m.id
    const newId = `smn-${suffix}-${idx + 1}-${Math.random().toString(36).slice(2, 5)}`
    const col = Math.floor(idx / 4)
    const row = idx % 4
    const { groupId: _g, subMapId: _s, subMapIds: _sIds, customPorts: _cp, ...restData } =
      cleaned.data
    const newNode: DndNode = {
      ...cleaned,
      id: newId,
      selected: false,
      position: {
        x: startX + col * 240,
        y: startY + row * 124
      },
      data: {
        ...restData,
        ...pickCanonicalFields(cleaned.data, { sourceIsGroup: false, targetIsGroup: false }),
        linkedEntityId: canonicalId
      }
    }
    existingByCanonicalId.set(m.id, newNode)
    existingByCanonicalId.set(canonicalId, newNode)
    return newNode
  })

  const missingMemberIdSet = new Set(missingMembers.map((m) => m.id))
  const existingEdgeKeys = new Set(
    (existingSubMap.edges || []).map(
      (e) => `${e.source}->${e.target}::${normalizeMatchKey(e.data?.label)}`
    )
  )
  const addedEdges: DndEdge[] = []
  let edgeIdx = 0
  for (const e of activeEdges) {
    if (!missingMemberIdSet.has(e.source) && !missingMemberIdSet.has(e.target)) continue
    const mappedSource = existingByCanonicalId.get(e.source)
    const mappedTarget = existingByCanonicalId.get(e.target)
    if (!mappedSource || !mappedTarget || mappedSource.id === mappedTarget.id) continue
    const ek = `${mappedSource.id}->${mappedTarget.id}::${normalizeMatchKey(e.data?.label)}`
    if (existingEdgeKeys.has(ek)) continue
    existingEdgeKeys.add(ek)
    edgeIdx++
    const cleaned = cleanEdgeForPersistence(e)
    const { sourceAnchor: _sa, targetAnchor: _ta, waypoints: _wp, ...restEdgeData } =
      cleaned.data || {}
    const sSz = resolveNodeSize(mappedSource)
    const tSz = resolveNodeSize(mappedTarget)
    const sCenter = { x: mappedSource.position.x + sSz.w / 2, y: mappedSource.position.y + sSz.h / 2 }
    const tCenter = { x: mappedTarget.position.x + tSz.w / 2, y: mappedTarget.position.y + tSz.h / 2 }
    addedEdges.push({
      ...cleaned,
      id: `sme-${suffix}-${edgeIdx}-${Math.random().toString(36).slice(2, 5)}`,
      selected: false,
      source: mappedSource.id,
      target: mappedTarget.id,
      sourceHandle: pickClosestPerimeterHandle(mappedSource, tCenter),
      targetHandle: pickClosestPerimeterHandle(mappedTarget, sCenter),
      data: restEdgeData
    })
  }

  return {
    subMap: {
      ...existingSubMap,
      nodes: [...existingNodes, ...addedNodes],
      edges: [...(existingSubMap.edges || []), ...addedEdges]
    },
    addedCount: addedNodes.length
  }
}

export interface IncomingPortalRef {
  id: string
  /** null for Overmap, or source SubMapDocument.id */
  sourceMapId: string | null
  sourceMapLabel: string
  sourceMapPath: MapStackFrame[]
  sourceKind: 'portal-node' | 'entity-chip' | 'group-chip' | 'edge-chip'
  sourceId: string
  sourceLabel: string
  chipLabel?: string
  dmOnly?: boolean
}

/**
 * Discovers every Portal Gateway node and portal chip across the Overmap and all accessible
 * sub-maps that points into `targetSubMapId`, strictly respecting `hideSecrets`.
 */
export function findIncomingPortals(
  graphs: MaterializedCampaignGraphs,
  targetSubMapId: string,
  hideSecrets: boolean
): IncomingPortalRef[] {
  if (!targetSubMapId) return []
  const accessibleMaps = collectAccessibleMaps(graphs, hideSecrets)
  const out: IncomingPortalRef[] = []

  for (const mapEntry of accessibleMaps) {
    if (mapEntry.mapId === targetSubMapId) continue
    const mapTitle = mapEntry.mapId
      ? graphs.subMaps[mapEntry.mapId]?.title?.trim() || mapEntry.mapLabel
      : 'Overmap'
    const nodeById = new Map(mapEntry.nodes.map((n) => [n.id, n]))

    for (const n of mapEntry.nodes) {
      if (hideSecrets && n.data?.isHidden) continue
      const isPortal = n.type === 'portal' || Boolean(n.data?.isPortal)
      if (isPortal) {
        if (hideSecrets && n.data?.portalDmOnly) continue
        if ((n.data?.portalTargetSubMapId || '').trim() === targetSubMapId) {
          out.push({
            id: `in-pn-${mapEntry.mapId || 'root'}-${n.id}`,
            sourceMapId: mapEntry.mapId,
            sourceMapLabel: mapTitle,
            sourceMapPath: mapEntry.mapPath,
            sourceKind: 'portal-node',
            sourceId: n.id,
            sourceLabel: n.data?.label?.trim() || 'Portal Gateway',
            ...(n.data?.portalDmOnly ? { dmOnly: true } : {})
          })
        }
        continue
      }
      const isGroup = n.type === 'groupRegion' || Boolean(n.data?.isGroup)
      for (const pl of n.data?.portalLinks || []) {
        if (hideSecrets && pl.dmOnly) continue
        if ((pl.targetSubMapId || '').trim() === targetSubMapId) {
          out.push({
            id: `in-np-${mapEntry.mapId || 'root'}-${n.id}-${pl.id}`,
            sourceMapId: mapEntry.mapId,
            sourceMapLabel: mapTitle,
            sourceMapPath: mapEntry.mapPath,
            sourceKind: isGroup ? 'group-chip' : 'entity-chip',
            sourceId: n.id,
            sourceLabel: n.data?.label?.trim() || (isGroup ? 'Group' : 'Entity'),
            ...(pl.label?.trim() ? { chipLabel: pl.label.trim() } : {}),
            ...(pl.dmOnly ? { dmOnly: true } : {})
          })
        }
      }
    }

    for (const e of mapEntry.edges) {
      if (hideSecrets && e.data?.isHidden) continue
      for (const pl of e.data?.portalLinks || []) {
        if (hideSecrets && pl.dmOnly) continue
        if ((pl.targetSubMapId || '').trim() === targetSubMapId) {
          const sLbl = nodeById.get(e.source)?.data?.label?.trim() || 'Entity'
          const tLbl = nodeById.get(e.target)?.data?.label?.trim() || 'Entity'
          out.push({
            id: `in-ep-${mapEntry.mapId || 'root'}-${e.id}-${pl.id}`,
            sourceMapId: mapEntry.mapId,
            sourceMapLabel: mapTitle,
            sourceMapPath: mapEntry.mapPath,
            sourceKind: 'edge-chip',
            sourceId: e.id,
            sourceLabel: e.data?.label?.trim() || `${sLbl} → ${tLbl}`,
            ...(pl.label?.trim() ? { chipLabel: pl.label.trim() } : {}),
            ...(pl.dmOnly ? { dmOnly: true } : {})
          })
        }
      }
    }
  }

  return out
}
