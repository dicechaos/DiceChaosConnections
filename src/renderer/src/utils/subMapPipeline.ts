import {
  ConnectionPreset,
  CustomEntityType,
  DndEdge,
  DndNode,
  EntityNodeData,
  GlobalNodeRef,
  MapStackFrame,
  SubMapDocument,
  SubMapImportMatch
} from '../types'
import {
  cleanEdgeForPersistence,
  cleanNodeForPersistence,
  migrateLoadedCampaign
} from './campaignSerializer'

/**
 * Core identity fields kept live-synced between a canonical Overmap/ancestor entity
 * and any linked sub-map card referencing it via `linkedEntityId`.
 * Local canvas position, customPorts, groupId, isLocked, isHidden, and `povNotes` stay local per map.
 */
export const CANONICAL_SYNCED_KEYS: ReadonlyArray<keyof EntityNodeData> = [
  'label',
  'entityType',
  'portrait',
  'portraitMode',
  'statusIcons',
  'aliases',
  'tags',
  'stats',
  'dndFields',
  'publicNotes',
  'dmNotes',
  'partyNotes',
  'shape',
  'bgColor'
]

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
  patch: Partial<EntityNodeData>
): Partial<EntityNodeData> | null {
  const out: Partial<EntityNodeData> = {}
  let hasAny = false
  for (const key of CANONICAL_SYNCED_KEYS) {
    if (key in patch) {
      ;(out as any)[key] = (patch as any)[key]
      hasAny = true
    }
  }
  return hasAny ? out : null
}

export function pickCanonicalFields(data: EntityNodeData): Partial<EntityNodeData> {
  const out: Partial<EntityNodeData> = {}
  for (const key of CANONICAL_SYNCED_KEYS) {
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

    const synced = pickCanonicalFields(canonical.data)
    let diff = false
    for (const key of CANONICAL_SYNCED_KEYS) {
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
 * Propagates a canonical identity field patch across the canonical entity AND every linked card
 * referencing `canonicalNodeId` across the Overmap and all sub-maps.
 */
export function propagateCanonicalUpdate(
  graphs: MaterializedCampaignGraphs,
  canonicalNodeId: string,
  patch: Partial<EntityNodeData>
): MaterializedCampaignGraphs {
  const canonicalPatch = extractCanonicalPatch(patch)
  if (!canonicalPatch) return graphs

  const applyToList = (list: DndNode[]): { list: DndNode[]; changed: boolean } => {
    let changed = false
    const next = list.map((n) => {
      if (n.id === canonicalNodeId || n.data?.linkedEntityId === canonicalNodeId) {
        changed = true
        return {
          ...n,
          data: {
            ...n.data,
            ...canonicalPatch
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
      const childId = owner.data?.subMapId
      if (!childId || visited.has(childId)) continue
      if (hideSecrets && !visibleNodeIds.has(owner.id)) continue
      const childMap = graphs.subMaps[childId]
      if (!childMap) continue
      const isPublic = Boolean(childMap.playerVisible)
      if (hideSecrets && !isPublic) continue

      visited.add(childId)
      const ownerLabel = owner.data.label || 'Unnamed Entity'
      const nextFrame: MapStackFrame = {
        subMapId: childId,
        ownerNodeId: owner.id,
        ownerLabel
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
  const combined = [data.povNotes, data.publicNotes ?? data.description, data.partyNotes, data.dmNotes]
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
      const nextChildSubMapId = cleaned.data.subMapId
        ? subMapIdRemap.get(cleaned.data.subMapId)
        : undefined
      const linkedCanonicalId = applyLinkMap ? params.linkMap[orig.id] : undefined
      const canonicalNode = linkedCanonicalId ? canonicalIndex.get(linkedCanonicalId) : undefined

      if (canonicalNode) {
        linkedCount++
        const importedPov = combineImportedPovNotes(cleaned.data)
        return {
          ...cleaned,
          id: nextId,
          selected: false,
          data: {
            ...cleaned.data,
            ...pickCanonicalFields(canonicalNode.data),
            linkedEntityId: canonicalNode.id,
            ...(importedPov ? { povNotes: importedPov } : {}),
            ...(nextGroupId ? { groupId: nextGroupId } : { groupId: undefined }),
            ...(nextChildSubMapId ? { subMapId: nextChildSubMapId } : { subMapId: undefined })
          }
        }
      }

      return {
        ...cleaned,
        id: nextId,
        selected: false,
        data: {
          ...cleaned.data,
          ...(nextGroupId ? { groupId: nextGroupId } : { groupId: undefined }),
          ...(nextChildSubMapId ? { subMapId: nextChildSubMapId } : { subMapId: undefined })
        }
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
              ? {
                  ...pickCanonicalFields(
                    canonicalIndex.get(incNode.data.linkedEntityId)?.data || incNode.data
                  ),
                  linkedEntityId: incNode.data.linkedEntityId
                }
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

  // Choose an open position near the root owner card on the Overmap
  const baseX = rootOwner ? rootOwner.position.x + 280 : 120
  const baseY = rootOwner ? rootOwner.position.y + 40 : 120
  let x = baseX
  let y = baseY
  for (let attempt = 0; attempt < 24; attempt++) {
    const collides = graphs.rootNodes.some(
      (n) => Math.abs(n.position.x - x) < 160 && Math.abs(n.position.y - y) < 84
    )
    if (!collides) break
    y += 108
    if (attempt % 6 === 5) {
      x += 240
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
    const smId = cur.data?.subMapId
    if (smId && !reachable.has(smId) && subMaps[smId]) {
      reachable.add(smId)
      queue.push(...(subMaps[smId].nodes || []))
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
