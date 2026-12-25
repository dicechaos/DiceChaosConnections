import {
  CameraBookmark,
  CampaignFileV2,
  CampaignSnapshot,
  CanvasTheme,
  ConnectionPreset,
  CustomEntityType,
  CustomMetaLinkVerb,
  DndEdge,
  DndFields,
  DndNode,
  PlayerWindowStatePayload,
  SubMapDocument
} from '../types'
import {
  cleanEdgeForPersistence,
  cleanNodeForPersistence,
  getNodeSubMapIds,
  sanitizeCustomPorts,
  sanitizeLabelPorts,
  sanitizePortalLinks,
  withNodeSubMapIds
} from './campaignSerializer'
import { sanitizeLensColor, sanitizeLensTag } from './subMapLens'
import { sanitizeCustomMetaLinkVerbs } from './metaLinkVerbs'
import { LORE_EDGE_SECTIONS, sanitizeLoreCallouts, sanitizeLoreSectionKey } from './loreCalloutUtils'
import { CAMPAIGN_FILE_FORMAT_ID } from '../../../shared/campaignFileUtils'

/**
 * Strips DM-only mechanical/secret subfields from DndFields while keeping public flavor.
 */
function sanitizeDndFieldsForPlayers(fields?: DndFields): DndFields | undefined {
  if (!fields) return undefined
  const {
    voiceCue: _vc,
    alignment: _al,
    dangerTier: _dt,
    ac: _ac,
    hp: _hp,
    ...publicFields
  } = fields

  const hasAnyValue = Object.values(publicFields).some(
    (v) => v !== undefined && v !== '' && v !== false
  )
  return hasAnyValue ? publicFields : undefined
}

/**
 * Scrubs a single visible node so zero DM-only properties remain in memory or on disk.
 */
export function sanitizeNodeForPlayers(
  node: DndNode,
  visibleGroupIds?: ReadonlySet<string>
): DndNode {
  const cleaned = cleanNodeForPersistence(node)
  const {
    dmNotes: _dm,
    stats: _stats,
    isHidden: _hidden,
    dndFields,
    groupId,
    customPorts,
    loreCallouts,
    ...publicData
  } = cleaned.data

  const isGroup = cleaned.type === 'groupRegion' || Boolean(publicData.isGroup)
  const safeFields = sanitizeDndFieldsForPlayers(dndFields)
  const safeGroupId =
    groupId && (!visibleGroupIds || visibleGroupIds.has(groupId)) ? groupId : undefined
  const safeCustomPorts = sanitizeCustomPorts(customPorts, isGroup, true)
  const safeLoreCallouts = sanitizeLoreCallouts(loreCallouts, true)

  return {
    ...cleaned,
    selected: false,
    data: {
      ...publicData,
      ...(safeGroupId ? { groupId: safeGroupId } : {}),
      ...(safeFields ? { dndFields: safeFields } : {}),
      ...(safeCustomPorts ? { customPorts: safeCustomPorts } : {}),
      ...(safeLoreCallouts ? { loreCallouts: safeLoreCallouts } : {})
    }
  }
}

/**
 * Scrubs a single visible edge so zero DM-only properties remain in memory or on disk.
 */
export function sanitizeEdgeForPlayers(edge: DndEdge): DndEdge {
  const cleaned = cleanEdgeForPersistence(edge)
  const {
    dmNotes: _dm,
    isHidden: _hidden,
    labelPorts,
    sourceLoreSection,
    targetLoreSection,
    loreCallouts,
    ...publicData
  } = cleaned.data || {}
  const safeLabelPorts = sanitizeLabelPorts(labelPorts, true)
  const safeSourceLoreSection = sanitizeLoreSectionKey(sourceLoreSection, true)
  const safeTargetLoreSection = sanitizeLoreSectionKey(targetLoreSection, true)
  const safeLoreCallouts = sanitizeLoreCallouts(loreCallouts, true, LORE_EDGE_SECTIONS)

  return {
    ...cleaned,
    selected: false,
    data: {
      ...publicData,
      ...(safeSourceLoreSection ? { sourceLoreSection: safeSourceLoreSection } : {}),
      ...(safeTargetLoreSection ? { targetLoreSection: safeTargetLoreSection } : {}),
      ...(safeLoreCallouts ? { loreCallouts: safeLoreCallouts } : {}),
      ...(safeLabelPorts ? { labelPorts: safeLabelPorts } : {})
    }
  }
}

/**
 * Filters out hidden nodes and resolves fixed-point visibility for edges (including `proxy-<edgeId>` chains),
 * returning scrubbed player-safe nodes and edges.
 */
export function sanitizeGraphForPlayers(
  nodes: DndNode[],
  edges: DndEdge[]
): { nodes: DndNode[]; edges: DndEdge[] } {
  const visibleNodes = nodes.filter((n) => !n.data?.isHidden)
  const validIds = new Set<string>(visibleNodes.map((n) => n.id))
  const visibleGroupIds = new Set<string>(
    visibleNodes
      .filter((n) => n.type === 'groupRegion' || n.data?.isGroup)
      .map((n) => n.id)
  )

  const candidateEdges = edges.filter((e) => !e.data?.isHidden)
  const survivingEdges: DndEdge[] = []

  let added = true
  while (added) {
    added = false
    for (const edge of candidateEdges) {
      if (validIds.has(`proxy-${edge.id}`)) continue
      if (validIds.has(edge.source) && validIds.has(edge.target)) {
        survivingEdges.push(edge)
        validIds.add(`proxy-${edge.id}`)
        added = true
      }
    }
  }

  return {
    nodes: visibleNodes.map((n) => sanitizeNodeForPlayers(n, visibleGroupIds)),
    edges: survivingEdges.map(sanitizeEdgeForPlayers)
  }
}

export interface SanitizeStats {
  publicNodes: number
  strippedNodes: number
  publicEdges: number
  strippedEdges: number
  strippedSecretNotes: number
  publicSnapshots: number
  strippedSnapshots: number
  publicSubMaps: number
  strippedSubMaps: number
}

function scrubPortalLinkList(
  rawLinks: DndNode['data']['portalLinks'],
  allowedTargets: ReadonlySet<string>,
  visibleNodeIdsByMap: ReadonlyMap<string, ReadonlySet<string>>
) {
  const sanitized = sanitizePortalLinks(rawLinks)
  if (!sanitized) return undefined
  const kept = sanitized
    .filter((p) => !p.dmOnly && allowedTargets.has(p.targetSubMapId))
    .map((p) => {
      if (!p.targetNodeId) return p
      const destVisible = visibleNodeIdsByMap.get(p.targetSubMapId)
      if (destVisible && destVisible.has(p.targetNodeId)) return p
      const { targetNodeId: _dropArrival, ...rest } = p
      return rest
    })
  return kept.length > 0 ? kept : undefined
}

/**
 * Pass-2 portal scrubbing: strips any Portal Gateway node (`type: 'portal'` / `isPortal`)
 * or `portalLinks` chip pointing to a sub-map outside `allowedTargets`, strips any
 * `portalTargetNodeId` / `targetNodeId` pointing to a hidden arrival node inside a public
 * destination map, then runs the fixed-point edge survival loop so edges attached to
 * scrubbed portal nodes are also dropped.
 */
function scrubPortalsInGraph(
  nodes: DndNode[],
  edges: DndEdge[],
  allowedTargets: ReadonlySet<string>,
  visibleNodeIdsByMap: ReadonlyMap<string, ReadonlySet<string>>
): { nodes: DndNode[]; edges: DndEdge[] } {
  const survivingNodes: DndNode[] = []
  for (const n of nodes) {
    const isPortal = n.type === 'portal' || Boolean(n.data?.isPortal)
    if (isPortal) {
      if (n.data?.portalDmOnly) continue
      const target = n.data?.portalTargetSubMapId?.trim()
      if (!target || !allowedTargets.has(target)) continue
      const arrivalId = n.data?.portalTargetNodeId
      if (arrivalId && !visibleNodeIdsByMap.get(target)?.has(arrivalId)) {
        const { portalTargetNodeId: _dropArrival, ...restData } = n.data
        survivingNodes.push({ ...n, data: restData })
      } else {
        survivingNodes.push(n)
      }
      continue
    }
    const cleanLinks = scrubPortalLinkList(n.data?.portalLinks, allowedTargets, visibleNodeIdsByMap)
    if (n.data?.portalLinks) {
      const { portalLinks: _drop, ...restData } = n.data
      survivingNodes.push({
        ...n,
        data: cleanLinks ? { ...restData, portalLinks: cleanLinks } : restData
      })
    } else {
      survivingNodes.push(n)
    }
  }

  const validIds = new Set<string>(survivingNodes.map((n) => n.id))
  const survivingEdges: DndEdge[] = []
  let added = true
  while (added) {
    added = false
    for (const edge of edges) {
      if (validIds.has(`proxy-${edge.id}`)) continue
      if (validIds.has(edge.source) && validIds.has(edge.target)) {
        const cleanLinks = scrubPortalLinkList(
          edge.data?.portalLinks,
          allowedTargets,
          visibleNodeIdsByMap
        )
        const nextEdge = edge.data?.portalLinks
          ? (() => {
              const { portalLinks: _drop, ...restData } = edge.data || {}
              return {
                ...edge,
                data: cleanLinks ? { ...restData, portalLinks: cleanLinks } : restData
              }
            })()
          : edge
        survivingEdges.push(nextEdge)
        validIds.add(`proxy-${edge.id}`)
        added = true
      }
    }
  }

  return { nodes: survivingNodes, edges: survivingEdges }
}

/**
 * Recursively sanitizes `subMaps` reachable from visible owner nodes (2-pass portal safe).
 * Private sub-maps (`playerVisible !== true`) and sub-maps owned by hidden nodes are completely
 * stripped along with their `subMapId` references and any portals pointing to them.
 */
function sanitizeSubMapsTreeForPlayers(
  visibleRootNodes: DndNode[],
  visibleRootEdges: DndEdge[],
  rawSubMaps?: Record<string, SubMapDocument>
): { nodes: DndNode[]; edges: DndEdge[]; subMaps: Record<string, SubMapDocument> } {
  const safeSubMaps: Record<string, SubMapDocument> = {}
  let scrubbedRootNodes: DndNode[]

  if (!rawSubMaps || Object.keys(rawSubMaps).length === 0) {
    scrubbedRootNodes = visibleRootNodes.map((n) => {
      if (getNodeSubMapIds(n.data).length === 0) return n
      return { ...n, data: withNodeSubMapIds(n.data, []) }
    })
  } else {
    const visited = new Set<string>()
    const rootCanonicalIds = new Set<string>(visibleRootNodes.map((n) => n.id))

    const scrubOwnerList = (
      ownerNodes: DndNode[],
      visibleCanonicalIds: ReadonlySet<string>
    ): DndNode[] =>
      ownerNodes.map((node) => {
        let nextData = node.data
        if (node.data.linkedEntityId && !visibleCanonicalIds.has(node.data.linkedEntityId)) {
          const { linkedEntityId: _dropLink, ...rest } = nextData
          nextData = rest
        }

        const rawIds = getNodeSubMapIds(node.data)
        if (rawIds.length === 0) {
          return nextData === node.data ? node : { ...node, data: nextData }
        }

        const publicIds: string[] = []
        for (const smId of rawIds) {
          const targetSub = rawSubMaps[smId]
          if (!targetSub || targetSub.playerVisible !== true) continue
          publicIds.push(smId)

          if (!visited.has(smId)) {
            visited.add(smId)
            const safeChild = sanitizeGraphForPlayers(targetSub.nodes || [], targetSub.edges || [])
            const childCanonicalIds = new Set<string>(visibleCanonicalIds)
            for (const cn of safeChild.nodes) {
              if (!cn.data.linkedEntityId) childCanonicalIds.add(cn.id)
            }
            const scrubbedChildNodes = scrubOwnerList(safeChild.nodes, childCanonicalIds)
            const cleanLensTag = sanitizeLensTag(targetSub.lensTag)
            const cleanLensColor = cleanLensTag ? sanitizeLensColor(targetSub.lensColor) : undefined
            const cleanNarratorSubtitle =
              typeof targetSub.narratorSubtitle === 'string' && targetSub.narratorSubtitle.trim()
                ? targetSub.narratorSubtitle.trim().slice(0, 140)
                : undefined
            safeSubMaps[smId] = {
              id: smId,
              ...(targetSub.title ? { title: targetSub.title } : {}),
              ...(targetSub.canvasTheme ? { canvasTheme: targetSub.canvasTheme } : {}),
              ...(cleanLensTag ? { lensTag: cleanLensTag } : {}),
              ...(cleanLensColor ? { lensColor: cleanLensColor } : {}),
              ...(cleanNarratorSubtitle ? { narratorSubtitle: cleanNarratorSubtitle } : {}),
              playerVisible: true,
              nodes: scrubbedChildNodes,
              edges: safeChild.edges,
              ...(targetSub.cameraBookmarks
                ? {
                    cameraBookmarks: targetSub.cameraBookmarks.filter((b) => b.playerVisible !== false)
                  }
                : {})
            }
          }
        }

        return { ...node, data: withNodeSubMapIds(nextData, publicIds) }
      })

    scrubbedRootNodes = scrubOwnerList(visibleRootNodes, rootCanonicalIds)
  }

  // Pass 2: scrub portals (both chips and Portal Gateway nodes + attached edges + hidden arrival IDs)
  const allowedTargets = new Set<string>(['__overmap__', ...Object.keys(safeSubMaps)])
  const visibleNodeIdsByMap = new Map<string, Set<string>>()
  const collectSurvivingNonDroppedPortalIds = (mapNodes: DndNode[]): Set<string> => {
    const ids = new Set<string>()
    for (const n of mapNodes) {
      const isPortal = n.type === 'portal' || Boolean(n.data?.isPortal)
      if (isPortal) {
        if (n.data?.portalDmOnly) continue
        const target = n.data?.portalTargetSubMapId?.trim()
        if (!target || !allowedTargets.has(target)) continue
      }
      ids.add(n.id)
    }
    return ids
  }
  visibleNodeIdsByMap.set('__overmap__', collectSurvivingNonDroppedPortalIds(scrubbedRootNodes))
  for (const [smId, sm] of Object.entries(safeSubMaps)) {
    visibleNodeIdsByMap.set(smId, collectSurvivingNonDroppedPortalIds(sm.nodes))
  }

  const scrubbedRoot = scrubPortalsInGraph(
    scrubbedRootNodes,
    visibleRootEdges,
    allowedTargets,
    visibleNodeIdsByMap
  )
  const finalSubMaps: Record<string, SubMapDocument> = {}
  for (const [smId, sm] of Object.entries(safeSubMaps)) {
    const scrubbedChild = scrubPortalsInGraph(
      sm.nodes,
      sm.edges,
      allowedTargets,
      visibleNodeIdsByMap
    )
    finalSubMaps[smId] = {
      ...sm,
      nodes: scrubbedChild.nodes,
      edges: scrubbedChild.edges
    }
  }

  return { nodes: scrubbedRoot.nodes, edges: scrubbedRoot.edges, subMaps: finalSubMaps }
}

function countSecretFieldsInGraph(nodes: DndNode[], edges: DndEdge[]): number {
  let count = 0
  for (const n of nodes) {
    const d = n.data
    const f = d?.dndFields
    if (
      d?.dmNotes?.trim() ||
      d?.stats?.trim() ||
      f?.voiceCue?.trim() ||
      f?.alignment?.trim() ||
      f?.dangerTier?.trim() ||
      f?.ac?.trim() ||
      f?.hp?.trim() ||
      d?.loreCallouts?.dm?.visible
    ) {
      count++
    }
  }
  for (const e of edges) {
    if (e.data?.dmNotes?.trim() || e.data?.loreCallouts?.dm?.visible) {
      count++
    }
  }
  return count
}

export function computeSanitizeStats(input: {
  nodes: DndNode[]
  edges: DndEdge[]
  snapshots: CampaignSnapshot[]
  subMaps?: Record<string, SubMapDocument>
}): SanitizeStats {
  const safeGraph = sanitizeGraphForPlayers(input.nodes, input.edges)
  const subSanitized = sanitizeSubMapsTreeForPlayers(
    safeGraph.nodes,
    safeGraph.edges,
    input.subMaps
  )
  let strippedSecretNotes = countSecretFieldsInGraph(input.nodes, input.edges)
  if (input.subMaps) {
    for (const sm of Object.values(input.subMaps)) {
      strippedSecretNotes += countSecretFieldsInGraph(sm.nodes || [], sm.edges || [])
    }
  }

  const publicSnapshots = input.snapshots.filter((s) => s.playerVisible !== false).length
  const totalSubMaps = Object.keys(input.subMaps || {}).length
  const publicSubMaps = Object.keys(subSanitized.subMaps).length

  return {
    publicNodes: subSanitized.nodes.length,
    strippedNodes: Math.max(0, input.nodes.length - subSanitized.nodes.length),
    publicEdges: subSanitized.edges.length,
    strippedEdges: Math.max(0, input.edges.length - subSanitized.edges.length),
    strippedSecretNotes,
    publicSnapshots,
    strippedSnapshots: Math.max(0, input.snapshots.length - publicSnapshots),
    publicSubMaps,
    strippedSubMaps: Math.max(0, totalSubMaps - publicSubMaps)
  }
}

/**
 * Produces a complete zero-leakage campaign payload safe for IPC to the 2nd-screen Player Window,
 * Spoiler-Free Player .dcmind export, or Player Handout Dossier generation.
 */
export function sanitizeCampaignForPlayers(input: {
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
}): PlayerWindowStatePayload {
  const safeCustomMetaVerbs = sanitizeCustomMetaLinkVerbs(input.customMetaVerbs)
  const safeLive = sanitizeGraphForPlayers(input.nodes, input.edges)
  const safeLiveTree = sanitizeSubMapsTreeForPlayers(
    safeLive.nodes,
    safeLive.edges,
    input.subMaps
  )

  const safeSnapshots: CampaignSnapshot[] = input.snapshots
    .filter((s) => s.playerVisible !== false)
    .map((s) => {
      const safeSnapGraph = sanitizeGraphForPlayers(s.nodes || [], s.edges || [])
      const safeSnapTree = sanitizeSubMapsTreeForPlayers(
        safeSnapGraph.nodes,
        safeSnapGraph.edges,
        s.subMaps
      )
      return {
        id: s.id,
        title: s.title,
        sessionNumber: s.sessionNumber,
        createdAt: s.createdAt,
        summary: s.summary || '',
        playerVisible: true,
        nodes: safeSnapTree.nodes,
        edges: safeSnapTree.edges,
        ...(Object.keys(safeSnapTree.subMaps).length > 0 ? { subMaps: safeSnapTree.subMaps } : {})
      }
    })

  const safeBookmarks = (input.cameraBookmarks || []).filter((b) => b.playerVisible !== false)

  return {
    campaignTitle: input.campaignTitle,
    canvasTheme: input.canvasTheme,
    nodes: safeLiveTree.nodes,
    edges: safeLiveTree.edges,
    connectionPresets: input.connectionPresets,
    customEntityTypes: input.customEntityTypes,
    ...(safeCustomMetaVerbs.length > 0 ? { customMetaVerbs: safeCustomMetaVerbs } : {}),
    snapshots: safeSnapshots,
    cameraBookmarks: safeBookmarks,
    ...(Object.keys(safeLiveTree.subMaps).length > 0 ? { subMaps: safeLiveTree.subMaps } : {})
  }
}

export function serializePlayerHandoutCampaign(input: {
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
}): string {
  const safe = sanitizeCampaignForPlayers(input)
  const payload: CampaignFileV2 = {
    version: 2,
    format: CAMPAIGN_FILE_FORMAT_ID,
    edition: 'player',
    campaignTitle: safe.campaignTitle,
    canvasTheme: safe.canvasTheme,
    nodes: safe.nodes,
    edges: safe.edges,
    connectionPresets: safe.connectionPresets,
    customEntityTypes: safe.customEntityTypes,
    ...(safe.customMetaVerbs && safe.customMetaVerbs.length > 0
      ? { customMetaVerbs: safe.customMetaVerbs }
      : {}),
    snapshots: safe.snapshots,
    ...(safe.cameraBookmarks && safe.cameraBookmarks.length > 0
      ? { cameraBookmarks: safe.cameraBookmarks }
      : {}),
    ...(safe.subMaps && Object.keys(safe.subMaps).length > 0 ? { subMaps: safe.subMaps } : {})
  }
  return JSON.stringify(payload, null, 2)
}

function normalizeKey(text?: string): string {
  return (text || '').trim().toLowerCase()
}

function mergeNoteStrings(existing?: string, incoming?: string): { text: string; changed: boolean } {
  const cur = (existing || '').trim()
  const inc = (incoming || '').trim()
  if (!inc) return { text: existing || '', changed: false }
  if (!cur) return { text: inc, changed: true }
  if (cur === inc || cur.includes(inc)) return { text: existing || cur, changed: false }
  if (inc.includes(cur)) return { text: inc, changed: true }
  return {
    text: `${cur}\n\n---\n${inc}`,
    changed: true
  }
}

export interface PartyNotesMergeResult {
  nodes: DndNode[]
  edges: DndEdge[]
  subMaps?: Record<string, SubMapDocument>
  stats: {
    updatedEntityNotes: number
    updatedEdgeNotes: number
    addedTheoryNodes: number
    addedTheoryEdges: number
    updatedSubMaps: number
  }
}

function mergeIncomingPartyCallout(
  currentCallouts: Record<string, any> | undefined,
  incomingCallouts: Record<string, any> | undefined
): { changed: boolean; loreCallouts?: Record<string, any> } {
  const sanitizedIncomingPartyCallout = incomingCallouts?.party
    ? sanitizeLoreCallouts({ party: incomingCallouts.party }, true)?.party
    : undefined
  if (!sanitizedIncomingPartyCallout) return { changed: false }
  const merged = { ...(currentCallouts || {}) }
  const currentNormalizedPartyCallout = merged.party
    ? sanitizeLoreCallouts({ party: merged.party }, true)?.party
    : undefined
  if (
    JSON.stringify(currentNormalizedPartyCallout || null) ===
    JSON.stringify(sanitizedIncomingPartyCallout)
  ) {
    return { changed: false }
  }
  merged.party = sanitizedIncomingPartyCallout
  return { changed: true, loreCallouts: merged }
}

function mergePartyNotesForGraph(
  current: { nodes: DndNode[]; edges: DndEdge[] },
  incomingRaw: { nodes?: any[]; edges?: any[] } | undefined
): {
  nodes: DndNode[]
  edges: DndEdge[]
  changed: boolean
  stats: {
    updatedEntityNotes: number
    updatedEdgeNotes: number
    addedTheoryNodes: number
    addedTheoryEdges: number
  }
} {
  const incomingNodes: DndNode[] = Array.isArray(incomingRaw?.nodes)
    ? incomingRaw.nodes.map((n: any) => cleanNodeForPersistence(n as DndNode))
    : []
  const incomingEdges: DndEdge[] = Array.isArray(incomingRaw?.edges)
    ? incomingRaw.edges.map((e: any) => cleanEdgeForPersistence(e as DndEdge))
    : []

  let updatedEntityNotes = 0
  let updatedEdgeNotes = 0
  let addedTheoryNodes = 0
  let addedTheoryEdges = 0

  const incomingNodeById = new Map<string, DndNode>()
  const incomingNodeByNameType = new Map<string, DndNode>()
  for (const incNode of incomingNodes) {
    incomingNodeById.set(incNode.id, incNode)
    const key = `${normalizeKey(incNode.data?.label)}::${normalizeKey(String(incNode.data?.entityType))}`
    if (normalizeKey(incNode.data?.label)) {
      incomingNodeByNameType.set(key, incNode)
    }
  }

  // Map old incoming theory node IDs -> resolved node IDs in merged map
  const idRemap = new Map<string, string>()

  const mergedNodes: DndNode[] = current.nodes.map((node) => {
    const byId = incomingNodeById.get(node.id)
    const fallbackKey = `${normalizeKey(node.data?.label)}::${normalizeKey(String(node.data?.entityType))}`
    const match = byId || incomingNodeByNameType.get(fallbackKey)
    if (!match) return node

    idRemap.set(match.id, node.id)
    const mergedNote = mergeNoteStrings(node.data?.partyNotes, match.data?.partyNotes)
    const mergedPartyBox = mergeIncomingPartyCallout(node.data?.loreCallouts, match.data?.loreCallouts)

    if (!mergedNote.changed && !mergedPartyBox.changed) return node

    updatedEntityNotes++
    return {
      ...node,
      data: {
        ...node.data,
        partyNotes: mergedNote.text,
        ...(mergedPartyBox.changed ? { loreCallouts: mergedPartyBox.loreCallouts } : {})
      }
    }
  })

  const existingNodeIds = new Set(mergedNodes.map((n) => n.id))
  const existingNameTypes = new Set(
    mergedNodes.map(
      (n) => `${normalizeKey(n.data?.label)}::${normalizeKey(String(n.data?.entityType))}`
    )
  )

  // Import player-created theory pins that aren't already present
  for (const incNode of incomingNodes) {
    if (!incNode.data?.isPlayerCreated) continue
    const key = `${normalizeKey(incNode.data?.label)}::${normalizeKey(String(incNode.data?.entityType))}`
    if (existingNodeIds.has(incNode.id) || (normalizeKey(incNode.data?.label) && existingNameTypes.has(key))) {
      continue
    }

    const safeTheory = sanitizeNodeForPlayers({
      ...incNode,
      data: {
        ...incNode.data,
        isPlayerCreated: true,
        isHidden: false
      }
    })
    mergedNodes.push(safeTheory)
    existingNodeIds.add(safeTheory.id)
    idRemap.set(incNode.id, safeTheory.id)
    if (normalizeKey(safeTheory.data?.label)) {
      existingNameTypes.add(key)
    }
    addedTheoryNodes++
  }

  // Merge partyNotes onto existing edges
  const incomingEdgeById = new Map<string, DndEdge>()
  const incomingEdgeByEndpoints = new Map<string, DndEdge>()
  for (const incEdge of incomingEdges) {
    incomingEdgeById.set(incEdge.id, incEdge)
    const src = idRemap.get(incEdge.source) || incEdge.source
    const tgt = idRemap.get(incEdge.target) || incEdge.target
    incomingEdgeByEndpoints.set(`${src}->${tgt}::${normalizeKey(incEdge.data?.label)}`, incEdge)
  }

  const mergedEdges: DndEdge[] = current.edges.map((edge) => {
    const epKey = `${edge.source}->${edge.target}::${normalizeKey(edge.data?.label)}`
    const match = incomingEdgeById.get(edge.id) || incomingEdgeByEndpoints.get(epKey)
    if (!match) return edge

    const mergedNote = mergeNoteStrings(edge.data?.partyNotes, match.data?.partyNotes)
    const mergedPartyBox = mergeIncomingPartyCallout(edge.data?.loreCallouts, match.data?.loreCallouts)
    if (!mergedNote.changed && !mergedPartyBox.changed) return edge

    updatedEdgeNotes++
    return {
      ...edge,
      data: {
        ...edge.data,
        partyNotes: mergedNote.text,
        ...(mergedPartyBox.changed ? { loreCallouts: mergedPartyBox.loreCallouts } : {})
      }
    }
  })

  const existingEdgeIds = new Set(mergedEdges.map((e) => e.id))
  const existingEdgeKeys = new Set(
    mergedEdges.map((e) => `${e.source}->${e.target}::${normalizeKey(e.data?.label)}`)
  )

  const validEndpointIds = new Set<string>([
    ...mergedNodes.map((n) => n.id),
    ...mergedEdges.map((e) => `proxy-${e.id}`)
  ])

  // Fixed-point loop so chained `proxy-<theoryEdgeId>` meta-links survive regardless of array order
  let addedInPass = true
  let guard = 0
  while (addedInPass && guard < 8) {
    addedInPass = false
    guard++
    for (const incEdge of incomingEdges) {
      if (!incEdge.data?.isPlayerCreated) continue
      const resolvedSource = idRemap.get(incEdge.source) || incEdge.source
      const resolvedTarget = idRemap.get(incEdge.target) || incEdge.target
      const epKey = `${resolvedSource}->${resolvedTarget}::${normalizeKey(incEdge.data?.label)}`

      if (existingEdgeIds.has(incEdge.id) || existingEdgeKeys.has(epKey)) continue
      if (!validEndpointIds.has(resolvedSource) || !validEndpointIds.has(resolvedTarget)) continue

      const safeTheoryEdge = sanitizeEdgeForPlayers({
        ...incEdge,
        source: resolvedSource,
        target: resolvedTarget,
        data: {
          ...incEdge.data,
          isPlayerCreated: true,
          isHidden: false
        }
      })
      mergedEdges.push(safeTheoryEdge)
      existingEdgeIds.add(safeTheoryEdge.id)
      existingEdgeKeys.add(epKey)
      validEndpointIds.add(`proxy-${safeTheoryEdge.id}`)
      addedTheoryEdges++
      addedInPass = true
    }
  }

  const changed =
    updatedEntityNotes > 0 ||
    updatedEdgeNotes > 0 ||
    addedTheoryNodes > 0 ||
    addedTheoryEdges > 0

  return {
    nodes: mergedNodes,
    edges: mergedEdges,
    changed,
    stats: {
      updatedEntityNotes,
      updatedEdgeNotes,
      addedTheoryNodes,
      addedTheoryEdges
    }
  }
}

/**
 * Merges `partyNotes`, `loreCallouts.party`, and `isPlayerCreated` theory nodes/edges
 * from a player's `.dcmind`/`.json` file across the root Overmap AND matching sub-maps
 * without touching DM secrets.
 */
export function mergePartyNotesIntoCampaign(
  current: { nodes: DndNode[]; edges: DndEdge[]; subMaps?: Record<string, SubMapDocument> },
  importedRaw: any
): PartyNotesMergeResult {
  const rootRes = mergePartyNotesForGraph(current, importedRaw)
  let updatedEntityNotes = rootRes.stats.updatedEntityNotes
  let updatedEdgeNotes = rootRes.stats.updatedEdgeNotes
  let addedTheoryNodes = rootRes.stats.addedTheoryNodes
  let addedTheoryEdges = rootRes.stats.addedTheoryEdges
  let updatedSubMaps = 0

  let nextSubMaps = current.subMaps
  const incomingSubMaps =
    importedRaw?.subMaps && typeof importedRaw.subMaps === 'object' && !Array.isArray(importedRaw.subMaps)
      ? (importedRaw.subMaps as Record<string, any>)
      : null

  if (current.subMaps && incomingSubMaps) {
    let subMapsCloned: Record<string, SubMapDocument> | null = null
    for (const [smId, curSub] of Object.entries(current.subMaps)) {
      const incSub = incomingSubMaps[smId]
      if (!curSub || !incSub || typeof incSub !== 'object') continue
      const subRes = mergePartyNotesForGraph(
        { nodes: curSub.nodes || [], edges: curSub.edges || [] },
        incSub
      )
      if (!subRes.changed) continue
      if (!subMapsCloned) subMapsCloned = { ...current.subMaps }
      subMapsCloned[smId] = {
        ...curSub,
        nodes: subRes.nodes,
        edges: subRes.edges
      }
      updatedEntityNotes += subRes.stats.updatedEntityNotes
      updatedEdgeNotes += subRes.stats.updatedEdgeNotes
      addedTheoryNodes += subRes.stats.addedTheoryNodes
      addedTheoryEdges += subRes.stats.addedTheoryEdges
      updatedSubMaps++
    }
    if (subMapsCloned) nextSubMaps = subMapsCloned
  }

  return {
    nodes: rootRes.nodes,
    edges: rootRes.edges,
    ...(nextSubMaps ? { subMaps: nextSubMaps } : {}),
    stats: {
      updatedEntityNotes,
      updatedEdgeNotes,
      addedTheoryNodes,
      addedTheoryEdges,
      updatedSubMaps
    }
  }
}
