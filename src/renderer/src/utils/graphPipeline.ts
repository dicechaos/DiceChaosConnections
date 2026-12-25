import { Position, getBezierPath } from '@xyflow/react'
import { line as d3Line, curveCatmullRom, curveLinear } from 'd3-shape'
import {
  BuiltinPortId,
  CanvasTheme,
  ConnectionPreset,
  CustomPerimeterPort,
  CustomPortShape,
  CustomPortSize,
  CustomPortVisibility,
  DndEdge,
  DndEdgeData,
  DndNode,
  DragSnapOption,
  DragSnapSize,
  EntityNodeData,
  GroupHeaderPosition,
  LabelBuiltinPortId,
  LoreCalloutConfig,
  LoreSectionKey,
  PerimeterAnchor,
  PerimeterSide
} from '../types'
import { computeEdgeMarkerMetrics } from '../components/edges/SharedEdgeMarkers'
import { normalizeHexColor } from './colorUtils'
import { resolveEdgeFilterKey } from './edgeFilters'
import {
  ALL_LORE_SECTIONS,
  clampPerimeterOffset,
  getDefaultLoreBoxPortStyleForId,
  getEdgeIdFromProxyParentId,
  getEdgeLoreSectionText,
  getLoreBoxBuiltinPortSpec,
  getLoreSectionText,
  hasModifiedLoreBoxBuiltinPorts,
  isEdgeLoreCalloutVisible,
  isEdgeProxyParentId,
  isLoreBoxBuiltinPortId,
  isLoreBoxBuiltinPortModified,
  isLoreCalloutVisible,
  LORE_EDGE_SECTIONS,
  makeLoreNodeId,
  makeLoreTetherId,
  parseLoreNodeId,
  PERIMETER_MAX_OFFSET,
  PERIMETER_MIN_OFFSET,
  resolveActiveLoreBoxPorts,
  resolveCanonicalEndpointId,
  resolveLoreBoxPerimeterPorts,
  resolveLoreCalloutDimensions,
  sanitizeCustomPortLabelPlacement,
  sanitizeCustomPortShape,
  sanitizeCustomPortSize,
  sanitizeCustomPortVisibility,
  sanitizeLoreBoxPorts,
  sanitizePerimeterSide
} from './loreCalloutUtils'

export {
  clampPerimeterOffset,
  getDefaultLoreBoxPortStyleForId,
  getLoreBoxBuiltinPortSpec,
  hasModifiedLoreBoxBuiltinPorts,
  isLoreBoxBuiltinPortId,
  isLoreBoxBuiltinPortModified,
  PERIMETER_MAX_OFFSET,
  PERIMETER_MIN_OFFSET,
  resolveActiveLoreBoxPorts,
  resolveLoreBoxPerimeterPorts,
  sanitizeCustomPortLabelPlacement,
  sanitizeCustomPortShape,
  sanitizeCustomPortSize,
  sanitizeCustomPortVisibility,
  sanitizeLoreBoxPorts,
  sanitizePerimeterSide
}

/**
 * Expands `proxy-<edgeId>` endpoints to their parent edge's endpoints so hop-distance traversal
 * treats edge-to-label relationships intuitively.
 */
export function getConnectedNodesWithinDegrees(
  startNodeId: string,
  edges: DndEdge[],
  maxDegree: number,
  seedNodeIds?: string[]
): Set<string> {
  const edgeById = new Map(edges.map((e) => [e.id, e]))
  const expandEndpoint = (id: string): string[] => {
    if (id.startsWith('proxy-')) {
      const parent = edgeById.get(id.slice(6))
      return parent ? [id, parent.source, parent.target] : [id]
    }
    return [id]
  }

  const initialIds = seedNodeIds && seedNodeIds.length > 0 ? [startNodeId, ...seedNodeIds] : [startNodeId]
  const visited = new Set<string>(initialIds)
  let currentLevel = new Set<string>(initialIds)

  for (let i = 0; i < maxDegree; i++) {
    const nextLevel = new Set<string>()
    edges.forEach((edge) => {
      const sources = expandEndpoint(edge.source)
      const targets = expandEndpoint(edge.target)
      const touchesSource = sources.some((s) => currentLevel.has(s))
      const touchesTarget = targets.some((t) => currentLevel.has(t))

      if (touchesSource) {
        targets.forEach((t) => {
          if (!visited.has(t)) {
            visited.add(t)
            nextLevel.add(t)
          }
        })
        visited.add(`proxy-${edge.id}`)
      }
      if (touchesTarget) {
        sources.forEach((s) => {
          if (!visited.has(s)) {
            visited.add(s)
            nextLevel.add(s)
          }
        })
        visited.add(`proxy-${edge.id}`)
      }
    })
    if (nextLevel.size === 0) break
    currentLevel = nextLevel
  }
  return visited
}

export type SearchMatchBadge =
  | 'Name'
  | 'Alias'
  | '#Tag'
  | 'Type'
  | 'Sheet'
  | 'Lore'
  | 'Rumor'
  | 'Party Note'
  | 'DM Secret'

export interface NodeSearchMatch {
  node: DndNode
  badges: SearchMatchBadge[]
  snippet?: string
}

export interface EdgeSearchMatch {
  edge: DndEdge
  badges: SearchMatchBadge[]
  snippet?: string
}

function extractMatchSnippet(text: string | undefined, queryLower: string): string | undefined {
  if (!text) return undefined
  const clean = text.replace(/\s+/g, ' ')
  const idx = clean.toLowerCase().indexOf(queryLower)
  if (idx === -1) return undefined
  const start = Math.max(0, idx - 28)
  const end = Math.min(clean.length, idx + queryLower.length + 42)
  return `${start > 0 ? '…' : ''}${clean.slice(start, end).trim()}${end < clean.length ? '…' : ''}`
}

/**
 * Evaluates whether a node matches a search query (including `#tag` queries, aliases, D&D sheet fields,
 * and lore notes while strictly hiding DM secrets when `hideSecrets` is true).
 */
export function matchNodeAgainstQuery(
  node: DndNode,
  rawQuery: string,
  hideSecrets: boolean
): NodeSearchMatch | null {
  const trimmed = rawQuery.trim()
  if (!trimmed) return null
  const q = trimmed.toLowerCase()
  const isTagQuery = q.startsWith('#') && q.length > 1
  const tagNeedle = isTagQuery ? q.slice(1) : q

  const d = node.data
  const f = d.dndFields || {}
  const badges: SearchMatchBadge[] = []
  let snippet: string | undefined

  if (isTagQuery) {
    const matchedTag = (d.tags || []).find((t) =>
      t.replace(/^#/, '').toLowerCase().includes(tagNeedle)
    )
    if (!matchedTag) return null
    return {
      node,
      badges: ['#Tag'],
      snippet: `#${matchedTag.replace(/^#/, '')}`
    }
  }

  if (d.label?.toLowerCase().includes(q) || d.groupSubtitle?.toLowerCase().includes(q)) {
    badges.push('Name')
  }

  const matchedAlias = (d.aliases || []).find((a) => a.toLowerCase().includes(q))
  if (matchedAlias) {
    badges.push('Alias')
    snippet = snippet || `Alias: ${matchedAlias}`
  }

  const matchedTag = (d.tags || []).find((t) => t.toLowerCase().includes(q))
  if (matchedTag) {
    badges.push('#Tag')
    snippet = snippet || `#${matchedTag.replace(/^#/, '')}`
  }

  if (String(d.entityType || '').toLowerCase().includes(q)) {
    badges.push('Type')
  }

  const sheetHit = Boolean(
    f.faction?.toLowerCase().includes(q) ||
      f.ancestry?.toLowerCase().includes(q) ||
      f.classOrRole?.toLowerCase().includes(q) ||
      f.region?.toLowerCase().includes(q) ||
      f.locationType?.toLowerCase().includes(q) ||
      f.holder?.toLowerCase().includes(q) ||
      f.rarity?.toLowerCase().includes(q) ||
      f.disposition?.toLowerCase().includes(q) ||
      f.influence?.toLowerCase().includes(q) ||
      f.headquarters?.toLowerCase().includes(q) ||
      f.goal?.toLowerCase().includes(q) ||
      f.questStatus?.toLowerCase().includes(q) ||
      (d.statusIcons || []).some((ic) => ic.toLowerCase().includes(q)) ||
      (!hideSecrets &&
        (d.stats?.toLowerCase().includes(q) ||
          f.voiceCue?.toLowerCase().includes(q) ||
          f.dangerTier?.toLowerCase().includes(q) ||
          f.alignment?.toLowerCase().includes(q)))
  )
  if (sheetHit) {
    badges.push('Sheet')
  }

  const pubLore = d.publicNotes ?? d.description
  if (pubLore?.toLowerCase().includes(q)) {
    badges.push('Lore')
    snippet = snippet || extractMatchSnippet(pubLore, q)
  }

  if (d.rumorsNotes?.toLowerCase().includes(q)) {
    badges.push('Rumor')
    snippet = snippet || extractMatchSnippet(d.rumorsNotes, q)
  }

  if (d.partyNotes?.toLowerCase().includes(q)) {
    badges.push('Party Note')
    snippet = snippet || extractMatchSnippet(d.partyNotes, q)
  }

  if (!hideSecrets && d.dmNotes?.toLowerCase().includes(q)) {
    badges.push('DM Secret')
    snippet = snippet || extractMatchSnippet(d.dmNotes, q)
  }

  if (badges.length === 0) return null
  return { node, badges, snippet }
}

export function matchEdgeAgainstQuery(
  edge: DndEdge,
  rawQuery: string,
  hideSecrets: boolean
): EdgeSearchMatch | null {
  const trimmed = rawQuery.trim()
  if (!trimmed || trimmed.startsWith('#')) return null
  const q = trimmed.toLowerCase()
  const d = edge.data || {}
  const badges: SearchMatchBadge[] = []
  let snippet: string | undefined

  if (d.label?.toLowerCase().includes(q) || d.preset?.toLowerCase().includes(q)) {
    badges.push('Name')
  }
  if (d.publicNotes?.toLowerCase().includes(q)) {
    badges.push('Lore')
    snippet = snippet || extractMatchSnippet(d.publicNotes, q)
  }
  if (d.rumorsNotes?.toLowerCase().includes(q)) {
    badges.push('Rumor')
    snippet = snippet || extractMatchSnippet(d.rumorsNotes, q)
  }
  if (d.partyNotes?.toLowerCase().includes(q)) {
    badges.push('Party Note')
    snippet = snippet || extractMatchSnippet(d.partyNotes, q)
  }
  if (!hideSecrets && d.dmNotes?.toLowerCase().includes(q)) {
    badges.push('DM Secret')
    snippet = snippet || extractMatchSnippet(d.dmNotes, q)
  }

  if (badges.length === 0) return null
  return { edge, badges, snippet }
}

/**
 * Shared Graph Computation Pipeline used by both the main Studio (`App.tsx`) and Player Screen (`PlayerScreenApp.tsx`).
 * Supports Universal Focus Web (Degrees of Separation in BOTH DM View and Player View!).
 */
export function computeVisibleGraph(params: {
  baseNodes: DndNode[]
  baseEdges: DndEdge[]
  hideSecrets: boolean
  visibleTypes: Record<string, boolean>
  visibleEdgeTypes: Record<string, boolean>
  visibleMetaVerbs?: Record<string, boolean>
  soloMetaVerb?: string | null
  connectionPresets: ConnectionPreset[]
  degrees: number | ''
  degreeMode: 'fade' | 'hide'
  searchQuery: string
  /** When true, only materialize EdgeProxyNodes for selected edges or edges that have proxy-attached child edges */
  lazyEdgeProxies?: boolean
  /** Optional lookup returning live DOM-measured edge label pill sizes */
  getLabelSize?: (edgeId: string) => { width: number; height: number } | undefined
  /** Currently selected pinned Lore Box ID (`lore::<parentId>::<section>`) */
  selectedLoreBoxId?: string | null
  /** Currently selected pinned Lore Box leader line ID (`tether::lore::<parentId>::<section>`) */
  selectedLoreTetherId?: string | null
  /** True when inside a nested Sub-Map (unlocks POV Notes callout visibility) */
  isSubMap?: boolean
  /** When true (Player Handout Edition), only Party Notes Lore Boxes can be dragged/resized/edited */
  isPlayerEdition?: boolean
  /** Accessible sub-map IDs for scrubbing private Portal Gateway nodes in Player View */
  accessibleSubMapIds?: ReadonlySet<string>
}): {
  displayNodes: DndNode[]
  displayEdges: DndEdge[]
  finalNodes: DndNode[]
  finalEdges: DndEdge[]
  renderedNodes: any[]
  renderedEdges: any[]
  selectedNode: DndNode | undefined
  selectedEdge: DndEdge | undefined
  selectedNodes: DndNode[]
  matchedNodeIds: string[]
} {
  const {
    baseNodes,
    baseEdges,
    hideSecrets,
    visibleTypes,
    visibleEdgeTypes,
    visibleMetaVerbs,
    soloMetaVerb = null,
    connectionPresets,
    degrees,
    degreeMode,
    searchQuery,
    lazyEdgeProxies = false,
    getLabelSize,
    selectedLoreBoxId = null,
    selectedLoreTetherId = null,
    isSubMap = false,
    isPlayerEdition = false,
    accessibleSubMapIds
  } = params

  // 1. Filter visible entity, portal & group region nodes
  //    Toggling `visibleTypes['Group'] === false` hides only the group boundary frames while keeping
  //    all member entities inside them visible on the canvas.
  const displayNodes = baseNodes.filter((n) => {
    if (hideSecrets && n.data?.isHidden) return false
    const isPortal = n.type === 'portal' || Boolean(n.data?.isPortal)
    if (isPortal) {
      if (hideSecrets && n.data?.portalDmOnly) return false
      if (hideSecrets && accessibleSubMapIds) {
        const target = n.data?.portalTargetSubMapId?.trim()
        if (!target || (target !== '__overmap__' && !accessibleSubMapIds.has(target))) {
          return false
        }
      }
      return true
    }
    const isGroup = n.type === 'groupRegion' || Boolean(n.data?.isGroup)
    if (isGroup && visibleTypes['Group'] === false) {
      return false
    }
    if (!isGroup && n.data?.entityType && visibleTypes[n.data.entityType] === false) {
      return false
    }
    return true
  })

  const visibleNodeIds = new Set(displayNodes.map((n) => n.id))
  const displayNodeById = new Map(displayNodes.map((n) => [n.id, n]))

  // 2. Iteratively resolve visible edges (preserving connections attached to `proxy-<edgeId>` labels)
  let soloMatchedIds: Set<string> | null = null
  let soloAncestorIds: Set<string> | null = null
  if (soloMetaVerb) {
    const edgeByIdMap = new Map(baseEdges.map((e) => [e.id, e]))
    soloMatchedIds = new Set<string>()
    for (const e of baseEdges) {
      if (hideSecrets && e.data?.isHidden) continue
      if (e.data?.metaVerb === soloMetaVerb) {
        soloMatchedIds.add(e.id)
      }
    }
    soloAncestorIds = new Set<string>()
    const queue = Array.from(soloMatchedIds)
    let guardSteps = 0
    while (queue.length > 0 && guardSteps < 2000) {
      guardSteps++
      const curId = queue.shift()!
      const cur = edgeByIdMap.get(curId)
      if (!cur) continue
      for (const ep of [cur.source, cur.target]) {
        if (ep.startsWith('proxy-')) {
          const parentId = ep.slice(6)
          if (!soloMatchedIds.has(parentId) && !soloAncestorIds.has(parentId)) {
            const pEdge = edgeByIdMap.get(parentId)
            if (pEdge && (!hideSecrets || !pEdge.data?.isHidden)) {
              soloAncestorIds.add(parentId)
              queue.push(parentId)
            }
          }
        }
      }
    }
  }

  const candidateEdges = baseEdges.filter((e) => {
    if (hideSecrets && e.data?.isHidden) return false
    if (soloMatchedIds && soloAncestorIds) {
      return soloMatchedIds.has(e.id) || soloAncestorIds.has(e.id)
    }
    if (e.data?.metaVerb && visibleMetaVerbs && visibleMetaVerbs[e.data.metaVerb] === false) {
      return false
    }
    const filterKey = resolveEdgeFilterKey(e, connectionPresets)
    if (visibleEdgeTypes[filterKey] === false) return false
    return true
  })

  const visibleEdgeIds = new Set<string>()
  let changed = true
  let guard = 0
  while (changed && guard < 6) {
    changed = false
    guard++
    for (const e of candidateEdges) {
      if (visibleEdgeIds.has(e.id)) continue
      const sourceOk =
        visibleNodeIds.has(e.source) ||
        (e.source.startsWith('proxy-') && visibleEdgeIds.has(e.source.slice(6)))
      const targetOk =
        visibleNodeIds.has(e.target) ||
        (e.target.startsWith('proxy-') && visibleEdgeIds.has(e.target.slice(6)))
      if (sourceOk && targetOk) {
        visibleEdgeIds.add(e.id)
        changed = true
      }
    }
  }

  const displayEdges = candidateEdges
    .filter((e) => visibleEdgeIds.has(e.id))
    .map((e) =>
      soloAncestorIds && soloAncestorIds.has(e.id) && !(soloMatchedIds && soloMatchedIds.has(e.id))
        ? { ...e, data: { ...(e.data || {}), isDegreeFaded: true } }
        : e
    )

  let finalNodes: DndNode[] = displayNodes
  let finalEdges: DndEdge[] = displayEdges

  const selectedNodes = displayNodes.filter((n) => n.selected)
  const selectedNode = selectedNodes.length === 1 ? selectedNodes[0] : selectedNodes[0]
  const selectedEdge = displayEdges.find((e) => e.selected)

  // 3. Universal Focus Web (Degrees of Separation — available in DM View, Player View, and Player Edition!)
  if (selectedNodes.length === 1 && degrees !== '') {
    const focusRoot = selectedNodes[0]
    const isRootGroup = focusRoot.type === 'groupRegion' || Boolean(focusRoot.data?.isGroup)
    const groupMemberIds = isRootGroup
      ? displayNodes.filter((n) => n.data?.groupId === focusRoot.id).map((n) => n.id)
      : focusRoot.data?.groupId
        ? []
        : []
    const allowedIds = getConnectedNodesWithinDegrees(
      focusRoot.id,
      displayEdges,
      degrees,
      groupMemberIds
    )
    // Also keep a member's parent group frame visible/unfaded if any member inside it is in focus
    for (const n of displayNodes) {
      if (n.data?.groupId && allowedIds.has(n.id)) {
        allowedIds.add(n.data.groupId)
      }
    }
    if (degreeMode === 'hide') {
      finalNodes = finalNodes.filter((n) => allowedIds.has(n.id))
      finalEdges = finalEdges.filter(
        (e) =>
          (allowedIds.has(e.source) || allowedIds.has(`proxy-${e.id}`)) &&
          (allowedIds.has(e.target) || allowedIds.has(`proxy-${e.id}`))
      )
    } else {
      finalNodes = finalNodes.map((n) => ({
        ...n,
        data: { ...n.data, isDegreeFaded: !allowedIds.has(n.id) }
      }))
      finalEdges = finalEdges.map((e) => ({
        ...e,
        data: {
          ...e.data,
          isDegreeFaded: !(allowedIds.has(e.source) && allowedIds.has(e.target))
        }
      }))
    }
  }

  // 4. Search & #Tag Filter
  const matchedNodeIds: string[] = []
  if (searchQuery.trim()) {
    finalNodes = finalNodes.map((n) => {
      const hit = matchNodeAgainstQuery(n, searchQuery, hideSecrets)
      if (hit) matchedNodeIds.push(n.id)
      return {
        ...n,
        data: { ...n.data, isSearchFaded: !hit }
      }
    })

    const fadedNodeIds = new Set(
      finalNodes.filter((n) => n.data.isSearchFaded).map((n) => n.id)
    )

    finalEdges = finalEdges.map((e) => {
      const edgeHit = matchEdgeAgainstQuery(e, searchQuery, hideSecrets)
      const isFaded =
        !edgeHit && (fadedNodeIds.has(e.source) || fadedNodeIds.has(e.target))
      return {
        ...e,
        data: { ...e.data, isSearchFaded: isFaded }
      }
    })
  }

  // 5. Enforce deterministic 5-band viewport stacking order so connection lines & entity cards ALWAYS
  //    render OVER group backgrounds while allowing free user stacking within the Entity and Group tiers:
  //    Band 1 (zIndex: 1..999)   -> Group Region containers (`groupRegion`) — ordered by `nodes[]` rank, never boosted on select
  //    Band 2 (zIndex: 1000/1001)-> Connection SVG paths (`dndEdge`)
  //    Band 3 (z-index: 1500)    -> `.react-flow__edgelabel-renderer` (edge labels)
  //    Band 4 (zIndex: 2000+)    -> Entity cards (`entity`) — ordered by `nodes[]` rank, never overridden on select
  //    Band 5 (zIndex: 9000)     -> Edge-to-edge midpoint proxy handles (`edgeProxy`)
  // Precompute per-node connection degree once in O(E) so autoScale entities & edges read scale in O(1)
  let degreeByNodeId: Map<string, number> | null = null
  const hasAnyAutoScale = finalNodes.some((n) => Boolean(n.data?.autoScale))
  if (hasAnyAutoScale) {
    degreeByNodeId = new Map<string, number>()
    for (const e of baseEdges) {
      degreeByNodeId.set(e.source, (degreeByNodeId.get(e.source) || 0) + 1)
      if (e.target !== e.source) {
        degreeByNodeId.set(e.target, (degreeByNodeId.get(e.target) || 0) + 1)
      }
    }
  }

  let groupRank = 0
  let entityRank = 0
  finalNodes = finalNodes.map((n) => {
    const isGroup = n.type === 'groupRegion' || Boolean(n.data?.isGroup)
    const locked = isNodeEffectivelyLocked(n, displayNodeById)
    if (isGroup) {
      const { w, h } = resolveNodeSize(n)
      const groupZ = Math.min(999, 1 + groupRank++)
      return {
        ...n,
        type: 'groupRegion',
        zIndex: groupZ,
        ...(locked ? { draggable: false } : {}),
        style: {
          ...(n.style || {}),
          width: w,
          height: h,
          zIndex: groupZ
        }
      }
    }
    const entityZ = Math.min(2999, 2000 + entityRank++)
    const { width: entityW, height: entityH } = resolveEntityExplicitSize(n.data)
    const nextStyle: Record<string, any> = {
      ...(n.style || {}),
      zIndex: entityZ
    }
    if (entityW !== undefined) nextStyle.width = entityW
    else delete nextStyle.width
    if (entityH !== undefined) nextStyle.height = entityH
    else delete nextStyle.height

    let nextData = n.data
    if (n.data?.autoScale && degreeByNodeId) {
      const connCount = degreeByNodeId.get(n.id) || 0
      let computed = (n.data.baseScale || 1) * Math.min(1 + connCount * 0.1, 2.5)
      if (n.data.isSearchFaded || n.data.isDegreeFaded) computed *= 0.98
      if (n.data._computedScale !== computed) {
        nextData = { ...n.data, _computedScale: computed }
      }
    }

    return {
      ...n,
      data: nextData,
      width: entityW,
      height: entityH,
      zIndex: entityZ,
      ...(locked ? { draggable: false } : {}),
      style: nextStyle
    }
  })

  finalEdges = finalEdges.map((e) => ({
    ...e,
    zIndex: e.selected ? 1001 : 1000
  }))

  // 6. Synthesize Pinned Lore Callout Boxes + selectable Tether lines from parent entities, groups,
  //    AND connection edges, while projecting relationship endpoints onto visible boxes.
  const loreNodes: any[] = []
  const tetherEdges: any[] = []
  const visibleLoreNodeIds = new Set<string>()
  const finalNodeById = new Map<string, DndNode>(finalNodes.map((n) => [n.id, n]))
  const edgesWithLoreSet = new Set<string>()
  for (const edge of finalEdges) {
    if (LORE_EDGE_SECTIONS.some((sec) => isEdgeLoreCalloutVisible(edge, sec, hideSecrets))) {
      edgesWithLoreSet.add(edge.id)
    }
  }

  const pushLoreCalloutAndTether = (params: {
    parentId: string
    parentLabel: string
    parentIsGroup?: boolean
    parentIsEdge?: boolean
    parentOriginX: number
    parentOriginY: number
    parentLocked: boolean
    isHiddenParent: boolean
    isSearchFaded: boolean
    isDegreeFaded: boolean
    section: LoreSectionKey
    cfg: LoreCalloutConfig
    text: string
  }) => {
    const {
      parentId,
      parentLabel,
      parentIsGroup = false,
      parentIsEdge = false,
      parentOriginX,
      parentOriginY,
      parentLocked,
      isHiddenParent,
      isSearchFaded,
      isDegreeFaded,
      section,
      cfg,
      text
    } = params
    const loreId = makeLoreNodeId(parentId, section)
    const tetherId = makeLoreTetherId(parentId, section)
    const { width: boxW, height: boxH } = resolveLoreCalloutDimensions(cfg)
    const isSelectedLore = selectedLoreBoxId === loreId
    const isSelectedTether = selectedLoreTetherId === tetherId
    const canDragLore =
      !parentLocked &&
      (!isPlayerEdition ||
        section === 'party' ||
        ((section === 'public' || section === 'rumors') &&
          Boolean(
            (parentIsEdge
              ? baseEdges.find((ed) => ed.id === getEdgeIdFromProxyParentId(parentId))?.data
                  ?.isPlayerCreated
              : displayNodeById.get(parentId)?.data?.isPlayerCreated)
          )))
    const showTether = cfg.showTether !== false

    visibleLoreNodeIds.add(loreId)
    loreNodes.push({
      id: loreId,
      type: 'loreCallout',
      position: {
        x: parentOriginX + cfg.offsetX,
        y: parentOriginY + cfg.offsetY
      },
      width: boxW,
      height: boxH,
      initialWidth: boxW,
      initialHeight: boxH,
      measured: { width: boxW, height: boxH },
      selected: isSelectedLore,
      draggable: canDragLore,
      selectable: true,
      zIndex: isSelectedLore ? 3200 : 3050,
      data: {
        parentId,
        parentLabel,
        parentIsGroup,
        parentIsEdge,
        section,
        text,
        ...(cfg.attribution ? { attribution: cfg.attribution } : {}),
        width: boxW,
        height: boxH,
        showTether,
        customPorts: cfg.customPorts,
        isParentLocked: parentLocked,
        isHiddenParent,
        isSearchFaded,
        isDegreeFaded
      },
      style: {
        width: boxW,
        height: boxH,
        zIndex: isSelectedLore ? 3200 : 3050
      }
    })

    if (showTether) {
      tetherEdges.push({
        id: tetherId,
        type: 'loreTether',
        source: parentId,
        target: loreId,
        selectable: true,
        focusable: true,
        deletable: false,
        selected: isSelectedTether,
        zIndex: isSelectedTether ? 1050 : 999,
        data: {
          parentId,
          parentIsEdge,
          section,
          isParentLocked: parentLocked,
          isFaded: isSearchFaded || isDegreeFaded,
          tetherParentAnchor: cfg.tetherParentAnchor,
          tetherParentPortId: cfg.tetherParentPortId,
          tetherBoxAnchor: cfg.tetherBoxAnchor,
          tetherBoxPortId: cfg.tetherBoxPortId,
          tetherPathStyle: cfg.tetherPathStyle,
          tetherLineStyle: cfg.tetherLineStyle,
          tetherWaypoints: cfg.tetherWaypoints
        }
      })
    }
  }

  for (const parent of finalNodes) {
    if (!parent.data?.loreCallouts) continue
    const parentLocked = isNodeEffectivelyLocked(parent, finalNodeById)
    const parentIsGroup = parent.type === 'groupRegion' || Boolean(parent.data?.isGroup)
    const parentLabel = parent.data?.label || (parentIsGroup ? 'Group' : 'Entity')

    for (const section of ALL_LORE_SECTIONS) {
      if (!isLoreCalloutVisible(parent, section, hideSecrets, isSubMap)) continue
      const cfg = parent.data.loreCallouts[section]
      if (!cfg) continue
      pushLoreCalloutAndTether({
        parentId: parent.id,
        parentLabel,
        parentIsGroup,
        parentOriginX: parent.position.x,
        parentOriginY: parent.position.y,
        parentLocked,
        isHiddenParent: Boolean(parent.data.isHidden),
        isSearchFaded: Boolean(parent.data.isSearchFaded),
        isDegreeFaded: Boolean(parent.data.isDegreeFaded),
        section,
        cfg,
        text: getLoreSectionText(parent.data, section)
      })
    }
  }

  // 7. Build Proxy Nodes for labeled edges & edges with pinned Connection Lore Boxes
  const proxyNodes: any[] = []
  const nodeAndProxyById = new Map<string, any>(finalNodes.map((n) => [n.id, n]))
  const finalEdgeById = new Map<string, DndEdge>(finalEdges.map((e) => [e.id, e]))
  const edgeLabelBoxById = new Map<
    string,
    { x: number; y: number; width: number; height: number; cx: number; cy: number }
  >()

  let requiredProxyEdgeIds: Set<string> | null = null
  if (lazyEdgeProxies) {
    requiredProxyEdgeIds = new Set<string>()
    const markProxyChain = (edgeId: string) => {
      if (requiredProxyEdgeIds!.has(edgeId)) return
      requiredProxyEdgeIds!.add(edgeId)
      const parent = finalEdgeById.get(edgeId)
      if (!parent) return
      if (parent.source.startsWith('proxy-')) markProxyChain(parent.source.slice(6))
      if (parent.target.startsWith('proxy-')) markProxyChain(parent.target.slice(6))
    }
    for (const edgeId of edgesWithLoreSet) {
      markProxyChain(edgeId)
    }
    for (const e of finalEdges) {
      const hasPill = Boolean(e.data?.label?.trim() || e.data?.metaVerb)
      if (e.selected && hasPill) {
        markProxyChain(e.id)
      } else if (hasPill && hasAlwaysVisibleLabelPort(e.data, hideSecrets)) {
        markProxyChain(e.id)
      }
      if (e.source.startsWith('proxy-')) markProxyChain(e.source.slice(6))
      if (e.target.startsWith('proxy-')) markProxyChain(e.target.slice(6))
    }
  }

  for (const e of finalEdges) {
    const hasLabelText = Boolean(e.data?.label?.trim() || e.data?.metaVerb)
    const hasEdgeLore = edgesWithLoreSet.has(e.id)
    if (!hasLabelText && !hasEdgeLore) continue
    if (requiredProxyEdgeIds && !requiredProxyEdgeIds.has(e.id)) continue

    const box = resolveEdgeLabelBox(e, finalNodes, finalEdges, {
      hideSecrets,
      getLabelSize,
      nodeById: finalNodeById,
      edgeById: finalEdgeById
    })
    edgeLabelBoxById.set(e.id, box)

    const isInvisibleAnchor = !hasLabelText
    const activeLabelPorts = isInvisibleAnchor ? [] : resolveActiveEdgeLabelPorts(e.data)
    const labelGeom: NodeBorderGeometryInput = {
      positionAbsolute: { x: 0, y: 0 },
      width: box.width,
      height: box.height,
      shape: isInvisibleAnchor ? 'box' : 'label-pill',
      scaleFactor: 1
    }
    const handles = activeLabelPorts.map((port) => {
      const pt = resolvePerimeterAnchorPoint(port, labelGeom, 0)
      return {
        id: port.id,
        type: port.id === 'target' ? 'target' : 'source',
        position: port.side,
        x: Math.round((pt.x - 5) * 100) / 100,
        y: Math.round((pt.y - 5) * 100) / 100,
        width: 10,
        height: 10
      }
    })
    const proxyNode = {
      id: `proxy-${e.id}`,
      type: 'edgeProxy',
      position: { x: box.x, y: box.y },
      width: box.width,
      height: box.height,
      initialWidth: box.width,
      initialHeight: box.height,
      measured: { width: box.width, height: box.height },
      handles,
      data: {
        edgeId: e.id,
        label: e.data?.label,
        color: e.data?.color,
        selected: e.selected,
        labelPorts: e.data?.labelPorts,
        isPlayerCreated: e.data?.isPlayerCreated,
        isHidden: e.data?.isHidden,
        isInvisibleAnchor
      },
      selectable: false,
      draggable: false,
      zIndex: isInvisibleAnchor ? 900 : 9000,
      style: {
        width: box.width,
        height: box.height,
        zIndex: isInvisibleAnchor ? 900 : 9000,
        pointerEvents: 'none'
      }
    }
    proxyNodes.push(proxyNode)
    nodeAndProxyById.set(proxyNode.id, proxyNode)
  }

  for (const edge of finalEdges) {
    if (!edgesWithLoreSet.has(edge.id) || !edge.data?.loreCallouts) continue
    const box =
      edgeLabelBoxById.get(edge.id) ||
      resolveEdgeLabelBox(edge, finalNodes, finalEdges, {
        hideSecrets,
        getLabelSize,
        nodeById: finalNodeById,
        edgeById: finalEdgeById
      })
    const srcLabel =
      finalNodeById.get(edge.source)?.data?.label ||
      (edge.source.startsWith('proxy-') ? 'Label' : 'Entity')
    const tgtLabel =
      finalNodeById.get(edge.target)?.data?.label ||
      (edge.target.startsWith('proxy-') ? 'Label' : 'Entity')
    const parentLabel = edge.data.label?.trim() || `${srcLabel} → ${tgtLabel}`
    const proxyParentId = `proxy-${edge.id}`

    for (const section of LORE_EDGE_SECTIONS) {
      if (!isEdgeLoreCalloutVisible(edge, section, hideSecrets)) continue
      const cfg = edge.data.loreCallouts[section]
      if (!cfg) continue
      pushLoreCalloutAndTether({
        parentId: proxyParentId,
        parentLabel,
        parentIsEdge: true,
        parentOriginX: box.x,
        parentOriginY: box.y,
        parentLocked: isPlayerEdition && section !== 'party' && !edge.data.isPlayerCreated,
        isHiddenParent: Boolean(edge.data.isHidden),
        isSearchFaded: Boolean(edge.data.isSearchFaded),
        isDegreeFaded: Boolean(edge.data.isDegreeFaded),
        section,
        cfg,
        text: getEdgeLoreSectionText(edge.data, section)
      })
    }
  }

  const projectedEdges = finalEdges.map((e) => {
    const srcLoreId = e.data?.sourceLoreSection
      ? makeLoreNodeId(e.source, e.data.sourceLoreSection)
      : null
    const tgtLoreId = e.data?.targetLoreSection
      ? makeLoreNodeId(e.target, e.data.targetLoreSection)
      : null
    const nextSource = srcLoreId && visibleLoreNodeIds.has(srcLoreId) ? srcLoreId : e.source
    const nextTarget = tgtLoreId && visibleLoreNodeIds.has(tgtLoreId) ? tgtLoreId : e.target
    if (nextSource === e.source && nextTarget === e.target) return e
    return {
      ...e,
      source: nextSource,
      target: nextTarget
    }
  })

  return {
    displayNodes,
    displayEdges,
    finalNodes,
    finalEdges,
    renderedNodes: [...finalNodes, ...loreNodes, ...proxyNodes],
    renderedEdges: [...tetherEdges, ...projectedEdges],
    selectedNode,
    selectedEdge,
    selectedNodes,
    matchedNodeIds
  }
}

// ============================================================================
// CONNECTION ROUTING ANCHOR (WAYPOINT) GEOMETRY HELPERS
// ============================================================================

export function computeEdgeCurveMidpoint(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  waypoints?: Array<{ x: number; y: number }>,
  labelPos?: { x: number; y: number }
): { x: number; y: number } {
  let labelX = 0
  let labelY = 0
  if (waypoints && waypoints.length > 0) {
    const points = [[sx, sy], ...waypoints.map((w) => [w.x, w.y]), [tx, ty]]
    const midIndex = Math.floor(points.length / 2)
    if (points.length % 2 === 0) {
      labelX = (points[midIndex - 1][0] + points[midIndex][0]) / 2
      labelY = (points[midIndex - 1][1] + points[midIndex][1]) / 2
    } else {
      labelX = points[midIndex][0]
      labelY = points[midIndex][1]
    }
  } else {
    labelX = (sx + tx) / 2
    labelY = (sy + ty) / 2
  }

  return {
    x: labelX + (labelPos?.x || 0),
    y: labelY + (labelPos?.y || 0)
  }
}

function calculateBezierControlOffset(distance: number, curvature: number): number {
  if (distance >= 0) return 0.5 * distance
  return curvature * 25 * Math.sqrt(-distance)
}

function getBezierControlWithCurvature(
  pos: PerimeterSide,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  c: number
): [number, number] {
  switch (pos) {
    case 'left':
      return [x1 - calculateBezierControlOffset(x1 - x2, c), y1]
    case 'right':
      return [x1 + calculateBezierControlOffset(x2 - x1, c), y1]
    case 'top':
      return [x1, y1 - calculateBezierControlOffset(y1 - y2, c)]
    case 'bottom':
      return [x1, y1 + calculateBezierControlOffset(y2 - y1, c)]
  }
}

/**
 * Evaluates a cubic Bezier curve matching `@xyflow/system`'s `getBezierPath` at any `t` in `[0, 1]`.
 * Used by both `CustomEdge` and `resolveEdgeLabelBox` so `.edge-label-pill`, proxy handles, and
 * Lore Box tethers share identical geometry even when a label shifts away from a facet port.
 */
export function computeBezierEdgePointAtT(
  sx: number,
  sy: number,
  sSide: PerimeterSide,
  tx: number,
  ty: number,
  tSide: PerimeterSide,
  t = 0.5,
  curvature = 0.25
): { x: number; y: number } {
  const [scx, scy] = getBezierControlWithCurvature(sSide, sx, sy, tx, ty, curvature)
  const [tcx, tcy] = getBezierControlWithCurvature(tSide, tx, ty, sx, sy, curvature)
  const u = Math.max(0, Math.min(1, t))
  const mt = 1 - u
  const w0 = mt * mt * mt
  const w1 = 3 * mt * mt * u
  const w2 = 3 * mt * u * u
  const w3 = u * u * u
  return {
    x: sx * w0 + scx * w1 + tcx * w2 + tx * w3,
    y: sy * w0 + scy * w1 + tcy * w2 + ty * w3
  }
}

/**
 * Matches `@xyflow/system`'s exact `getBezierPath` cubic midpoint (`t = 0.5`) so
 * unmeasured `EdgeLabelProxyNode` anchors align with `.edge-label-pill` on frame 0.
 */
export function computeBezierEdgeMidpoint(
  sx: number,
  sy: number,
  sSide: PerimeterSide,
  tx: number,
  ty: number,
  tSide: PerimeterSide,
  curvature = 0.25
): { x: number; y: number } {
  return computeBezierEdgePointAtT(sx, sy, sSide, tx, ty, tSide, 0.5, curvature)
}

/** Returns true when a perimeter port displays a visible protruding named facet badge. */
export function isPortVisibleNamedFacet(
  port: CustomPerimeterPort | undefined,
  hideSecrets: boolean
): boolean {
  if (!port || port.disabled || !port.showLabel || !port.label?.trim()) return false
  if (port.visibility === 'public') return true
  if (hideSecrets) return false
  return port.visibility !== 'hover'
}

/**
 * Biases an edge label slightly away from a protruding named facet port on tight spans
 * so edge labels and facet port badges never collide.
 */
export function resolveDefaultEdgeLabelT(params: {
  hasWaypoints: boolean
  hasManualLabelPos: boolean
  sourceFacetVisible: boolean
  targetFacetVisible: boolean
  sx: number
  sy: number
  tx: number
  ty: number
}): number {
  const {
    hasWaypoints,
    hasManualLabelPos,
    sourceFacetVisible,
    targetFacetVisible,
    sx,
    sy,
    tx,
    ty
  } = params
  if (hasWaypoints || hasManualLabelPos || sourceFacetVisible === targetFacetVisible) return 0.5
  const dx = Math.abs(tx - sx)
  const dy = Math.abs(ty - sy)
  const span = Math.hypot(dx, dy)
  const isTightSpan = (dy < 140 && span < 440) || (dx < 140 && span < 260) || span < 320
  if (!isTightSpan) return 0.5
  return sourceFacetVisible ? 0.6 : 0.4
}

/**
 * Estimates the rendered pixel dimensions of `.edge-label-pill` (`rounded-md`, `px-2 py-0.5`,
 * `text-xs font-bold`) for frame-0 proxy placement and headless geometric tests.
 */
export function estimateEdgeLabelPillSize(
  data?: Partial<DndEdgeData>,
  hideSecrets = false
): { width: number; height: number } {
  const labelText = (data?.label || '').trim()
  const metaVerbText = (data?.metaVerb || '').trim()
  let extraIcons = 0
  if (data?.diffStatus) extraIcons += 22
  if (!hideSecrets && data?.isHidden) extraIcons += 15
  if (data?.publicNotes?.trim()) extraIcons += 14
  if (data?.rumorsNotes?.trim()) extraIcons += 14
  if (data?.partyNotes?.trim()) extraIcons += 14
  if (!hideSecrets && data?.dmNotes?.trim()) extraIcons += 15
  const verbExtra = metaVerbText
    ? labelText
      ? Math.max(54, metaVerbText.length * 6.5 + 24)
      : Math.max(64, metaVerbText.length * 7 + 34)
    : 0
  const textWidth = labelText ? labelText.length * 6.9 + 30 : verbExtra ? 12 : 30
  const estimatedWidth = Math.round(Math.max(64, Math.min(340, textWidth + verbExtra + extraIcons)))
  return { width: estimatedWidth, height: 26 }
}

/**
 * Computes the exact flow-space bounding box `{ x, y, width, height, cx, cy }` of an edge's label pill.
 */
export function resolveEdgeLabelBox(
  edge: DndEdge,
  nodes: DndNode[],
  edges: DndEdge[],
  options?: {
    hideSecrets?: boolean
    getLabelSize?: (edgeId: string) => { width: number; height: number } | undefined
    depth?: number
    nodeById?: ReadonlyMap<string, DndNode>
    edgeById?: ReadonlyMap<string, DndEdge>
  }
): { x: number; y: number; width: number; height: number; cx: number; cy: number } {
  const depth = options?.depth ?? 0
  const hideSecrets = Boolean(options?.hideSecrets)
  const nodeById = options?.nodeById
  const edgeById = options?.edgeById
  const direction = edge.data?.direction || 'none'
  const showMarkerEnd =
    direction === 'forward' ||
    direction === 'bidirectional' ||
    (direction === 'none' && Boolean(edge.data?.metaVerb))
  const showMarkerStart = direction === 'reverse' || direction === 'bidirectional'
  const { arrowOutsetPx } = computeEdgeMarkerMetrics(edge.data?.thickness || 2, edge.selected)
  const sourceOutset = showMarkerStart ? arrowOutsetPx : -1.2
  const targetOutset = showMarkerEnd ? arrowOutsetPx : -1.2

  const src = resolveEdgeEndpointWithSide(
    edge,
    'source',
    nodes,
    edges,
    depth,
    options?.getLabelSize,
    sourceOutset,
    hideSecrets,
    nodeById,
    edgeById
  )
  const tgt = resolveEdgeEndpointWithSide(
    edge,
    'target',
    nodes,
    edges,
    depth,
    options?.getLabelSize,
    targetOutset,
    hideSecrets,
    nodeById,
    edgeById
  )

  const waypoints = edge.data?.waypoints || []
  let midX = 0
  let midY = 0
  if (waypoints.length > 0) {
    const mid = computeEdgeCurveMidpoint(src.x, src.y, tgt.x, tgt.y, waypoints)
    midX = mid.x
    midY = mid.y
  } else {
    const hasManualLabelPos =
      (edge.data?.labelPos?.x || 0) !== 0 || (edge.data?.labelPos?.y || 0) !== 0
    const srcNode =
      !edge.source.startsWith('proxy-') && !parseLoreNodeId(edge.source)
        ? nodeById
          ? nodeById.get(edge.source)
          : nodes.find((n) => n.id === edge.source)
        : undefined
    const tgtNode =
      !edge.target.startsWith('proxy-') && !parseLoreNodeId(edge.target)
        ? nodeById
          ? nodeById.get(edge.target)
          : nodes.find((n) => n.id === edge.target)
        : undefined
    const srcAnchorInfo = srcNode
      ? resolveEffectiveEdgePerimeterAnchor({
          handleId: edge.sourceHandle,
          explicitAnchor: edge.data?.sourceAnchor,
          nodeData: srcNode.data,
          fallbackSide: src.side
        })
      : undefined
    const tgtAnchorInfo = tgtNode
      ? resolveEffectiveEdgePerimeterAnchor({
          handleId: edge.targetHandle,
          explicitAnchor: edge.data?.targetAnchor,
          nodeData: tgtNode.data,
          fallbackSide: tgt.side
        })
      : undefined
    const labelT = resolveDefaultEdgeLabelT({
      hasWaypoints: false,
      hasManualLabelPos,
      sourceFacetVisible: isPortVisibleNamedFacet(srcAnchorInfo?.customPort, hideSecrets),
      targetFacetVisible: isPortVisibleNamedFacet(tgtAnchorInfo?.customPort, hideSecrets),
      sx: src.x,
      sy: src.y,
      tx: tgt.x,
      ty: tgt.y
    })
    if (edge.data?.pathStyle === 'straight') {
      midX = src.x + (tgt.x - src.x) * labelT
      midY = src.y + (tgt.y - src.y) * labelT
    } else {
      const mid = computeBezierEdgePointAtT(src.x, src.y, src.side, tgt.x, tgt.y, tgt.side, labelT)
      midX = mid.x
      midY = mid.y
    }
  }

  const cx = midX + (edge.data?.labelPos?.x || 0)
  const cy = midY + (edge.data?.labelPos?.y || 0)
  const hasLabelPill = Boolean(edge.data?.label?.trim() || edge.data?.metaVerb)
  const measured = hasLabelPill ? options?.getLabelSize?.(edge.id) : undefined
  const { width, height } = hasLabelPill
    ? measured || estimateEdgeLabelPillSize(edge.data, hideSecrets)
    : { width: 12, height: 12 }
  return {
    x: cx - width / 2,
    y: cy - height / 2,
    width,
    height,
    cx,
    cy
  }
}

export function resolveEdgeEndpointCenter(
  endpointId: string,
  nodes: DndNode[],
  edges: DndEdge[],
  depth = 0,
  hideSecrets = false
): { x: number; y: number } {
  if (endpointId.startsWith('proxy-') && depth < 5) {
    const parentEdge = edges.find((e) => e.id === endpointId.slice(6))
    if (parentEdge) {
      const box = resolveEdgeLabelBox(parentEdge, nodes, edges, { depth: depth + 1 })
      return { x: box.cx, y: box.cy }
    }
  }

  const parsedLore = parseLoreNodeId(endpointId)
  if (parsedLore) {
    if (isEdgeProxyParentId(parsedLore.parentId) && depth < 5) {
      const parentEdge = edges.find((e) => e.id === getEdgeIdFromProxyParentId(parsedLore.parentId))
      if (parentEdge && !(hideSecrets && parsedLore.section === 'dm')) {
        const geom = buildEdgeLoreCalloutBorderGeometry(parentEdge, parsedLore.section, nodes, edges, {
          hideSecrets,
          depth: depth + 1
        })
        if (geom) {
          return {
            x: geom.positionAbsolute.x + geom.width / 2,
            y: geom.positionAbsolute.y + geom.height / 2
          }
        }
      }
    } else {
      const parent = nodes.find((n) => n.id === parsedLore.parentId)
      if (parent) {
        const geom = buildLoreCalloutBorderGeometry(parent, parsedLore.section)
        if (geom) {
          return {
            x: geom.positionAbsolute.x + geom.width / 2,
            y: geom.positionAbsolute.y + geom.height / 2
          }
        }
      }
    }
  }

  const node = nodes.find((n) => n.id === endpointId)
  if (!node) return { x: 0, y: 0 }
  const { w, h } = getNodeSize(node)
  return { x: node.position.x + w / 2, y: node.position.y + h / 2 }
}

function pointToSegmentDistanceSq(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax
  const dy = by - ay
  const lenSq = dx * dx + dy * dy
  if (lenSq === 0) return (px - ax) * (px - ax) + (py - ay) * (py - ay)
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq))
  const projX = ax + t * dx
  const projY = ay + t * dy
  return (px - projX) * (px - projX) + (py - projY) * (py - projY)
}

/**
 * Inserts a new curve anchor into the closest segment along `sourceCenter -> ...waypoints -> targetCenter`
 * so adding an anchor mid-curve preserves smooth topological order instead of looping back from the end.
 */
export function insertWaypointInNearestSegment(
  waypoints: Array<{ id: string; x: number; y: number }>,
  sourceCenter: { x: number; y: number },
  targetCenter: { x: number; y: number },
  x: number,
  y: number,
  id: string = crypto.randomUUID()
): Array<{ id: string; x: number; y: number }> {
  const nextPoint = { id, x: Math.round(x), y: Math.round(y) }
  if (waypoints.length === 0) return [nextPoint]

  const pts = [sourceCenter, ...waypoints, targetCenter]
  let bestSegIdx = waypoints.length
  let bestDistSq = Number.POSITIVE_INFINITY

  for (let i = 0; i < pts.length - 1; i++) {
    const distSq = pointToSegmentDistanceSq(x, y, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y)
    if (distSq < bestDistSq) {
      bestDistSq = distSq
      bestSegIdx = i
    }
  }

  const copy = [...waypoints]
  copy.splice(bestSegIdx, 0, nextPoint)
  return copy
}

/**
 * Computes a clean default coordinate for the Sidebar `+ Add Anchor` button by subdividing the
 * longest current polyline segment (with a gentle 22px perpendicular bow on the first anchor so
 * the curve bends visibly and clears any centered label pill, and never stacks two anchors on one pixel).
 */
export function computeNextDefaultWaypointPosition(
  waypoints: Array<{ id: string; x: number; y: number }>,
  sourceCenter: { x: number; y: number },
  targetCenter: { x: number; y: number }
): { x: number; y: number } {
  const pts = [sourceCenter, ...waypoints, targetCenter]
  let longestIdx = 0
  let longestLen = -1

  for (let i = 0; i < pts.length - 1; i++) {
    const dx = pts[i + 1].x - pts[i].x
    const dy = pts[i + 1].y - pts[i].y
    const len = Math.hypot(dx, dy)
    if (len > longestLen) {
      longestLen = len
      longestIdx = i
    }
  }

  const a = pts[longestIdx]
  const b = pts[longestIdx + 1]
  const midX = (a.x + b.x) / 2
  const midY = (a.y + b.y) / 2

  if (waypoints.length === 0 && longestLen > 1) {
    const nx = -(b.y - a.y) / longestLen
    const ny = (b.x - a.x) / longestLen
    return {
      x: Math.round(midX + nx * 22),
      y: Math.round(midY + ny * 22)
    }
  }

  return {
    x: Math.round(midX),
    y: Math.round(midY)
  }
}

/**
 * Keeps edge anchor/endpoint handles comfortably clickable when the user zooms out
 * without shrinking them into sub-10px dots or over-inflating them when zoomed in.
 */
export function computeHandleZoomScale(zoom: number, minScale = 1, maxScale = 2.6): number {
  if (!Number.isFinite(zoom) || zoom <= 0) return minScale
  const inverse = 1 / Math.max(0.25, zoom)
  const clamped = Math.min(maxScale, Math.max(minScale, inverse))
  return Math.round(clamped * 1000) / 1000
}

/**
 * Computes the coordinates for inserting a new curve anchor directly before or after
 * an existing waypoint along the edge polyline.
 */
export function computeAdjacentWaypointPosition(
  waypoints: Array<{ id: string; x: number; y: number }>,
  waypointIndex: number,
  direction: 'before' | 'after',
  sourcePoint: { x: number; y: number },
  targetPoint: { x: number; y: number }
): { x: number; y: number } {
  const anchor = waypoints[waypointIndex]
  if (!anchor) {
    return {
      x: Math.round((sourcePoint.x + targetPoint.x) / 2),
      y: Math.round((sourcePoint.y + targetPoint.y) / 2)
    }
  }
  const neighbor =
    direction === 'before'
      ? waypointIndex > 0
        ? waypoints[waypointIndex - 1]
        : sourcePoint
      : waypointIndex < waypoints.length - 1
        ? waypoints[waypointIndex + 1]
        : targetPoint

  const dist = Math.hypot(anchor.x - neighbor.x, anchor.y - neighbor.y)
  if (dist < 4) {
    return {
      x: Math.round(anchor.x + (direction === 'before' ? -28 : 28)),
      y: Math.round(anchor.y)
    }
  }

  return {
    x: Math.round((anchor.x + neighbor.x) / 2),
    y: Math.round((anchor.y + neighbor.y) / 2)
  }
}

export type WaypointAlignMode = 'horizontal' | 'vertical' | 'line'

/**
 * Aligns a curve anchor relative to its adjacent polyline neighbors (or endpoints),
 * either horizontally (matching neighbor midpoint Y), vertically (matching midpoint X),
 * or projecting orthogonally onto the straight segment connecting its neighbors.
 */
export function computeAlignedWaypointPosition(
  waypoints: Array<{ id: string; x: number; y: number }>,
  waypointIndex: number,
  mode: WaypointAlignMode,
  sourcePoint: { x: number; y: number },
  targetPoint: { x: number; y: number }
): { x: number; y: number } | null {
  const anchor = waypoints[waypointIndex]
  if (!anchor) return null

  const prev = waypointIndex > 0 ? waypoints[waypointIndex - 1] : sourcePoint
  const next = waypointIndex < waypoints.length - 1 ? waypoints[waypointIndex + 1] : targetPoint

  if (mode === 'horizontal') {
    return {
      x: anchor.x,
      y: Math.round((prev.y + next.y) / 2)
    }
  }
  if (mode === 'vertical') {
    return {
      x: Math.round((prev.x + next.x) / 2),
      y: anchor.y
    }
  }

  const dx = next.x - prev.x
  const dy = next.y - prev.y
  const lenSq = dx * dx + dy * dy
  if (lenSq < 1e-6) {
    return {
      x: Math.round(prev.x),
      y: Math.round(prev.y)
    }
  }

  const rawT = ((anchor.x - prev.x) * dx + (anchor.y - prev.y) * dy) / lenSq
  const clampedT = Math.max(0.08, Math.min(0.92, rawT))
  return {
    x: Math.round(prev.x + clampedT * dx),
    y: Math.round(prev.y + clampedT * dy)
  }
}

// ============================================================================
// SHAPE-AWARE NODE BORDER PROJECTION (FLUSH EDGE ENDPOINTS ON ROUNDED SHAPES)
// ============================================================================

export const ENTITY_MIN_WIDTH = 150
export const ENTITY_MAX_WIDTH = 960
export const ENTITY_MIN_HEIGHT = 60
export const ENTITY_CARD_PORTRAIT_MIN_HEIGHT = 148
export const ENTITY_MAX_HEIGHT = 960

export function resolveEntityExplicitSize(data?: Partial<EntityNodeData>): {
  width?: number
  height?: number
  minWidth: number
  minHeight: number
  maxWidth: number
  maxHeight: number
} {
  const isCardPortrait = Boolean(data?.portrait) && data?.portraitMode === 'card'
  const minWidth = ENTITY_MIN_WIDTH
  const minHeight = isCardPortrait ? ENTITY_CARD_PORTRAIT_MIN_HEIGHT : ENTITY_MIN_HEIGHT
  const maxWidth = ENTITY_MAX_WIDTH
  const maxHeight = ENTITY_MAX_HEIGHT

  const width =
    typeof data?.entityWidth === 'number' && Number.isFinite(data.entityWidth) && data.entityWidth > 0
      ? Math.min(maxWidth, Math.max(minWidth, Math.round(data.entityWidth)))
      : undefined
  const height =
    typeof data?.entityHeight === 'number' &&
    Number.isFinite(data.entityHeight) &&
    data.entityHeight > 0
      ? Math.min(maxHeight, Math.max(minHeight, Math.round(data.entityHeight)))
      : undefined

  return { width, height, minWidth, minHeight, maxWidth, maxHeight }
}

export function computeEntityVisualScale(
  nodeId: string,
  data: EntityNodeData | undefined,
  _selected: boolean | undefined,
  edges: DndEdge[]
): number {
  let scaleFactor = data?.baseScale || 1
  if (data?.autoScale) {
    const connectionCount = edges.filter((e) => e.source === nodeId || e.target === nodeId).length
    scaleFactor *= Math.min(1 + connectionCount * 0.1, 2.5)
  }
  if (data?.isSearchFaded || data?.isDegreeFaded) scaleFactor *= 0.98
  return scaleFactor
}

/**
 * O(1) entity visual scale reader using `_computedScale` stamped by `computeVisibleGraph`
 * so `EntityNode` and `CustomEdge` never need to subscribe to or scan the full `edges[]` array.
 */
export function resolveFastEntityScale(data: EntityNodeData | undefined): number {
  if (data?.autoScale && typeof data._computedScale === 'number') {
    return data._computedScale
  }
  let scaleFactor = data?.baseScale || 1
  if (data?.isSearchFaded || data?.isDegreeFaded) scaleFactor *= 0.98
  return scaleFactor
}

export interface NodeBorderGeometryInput {
  positionAbsolute: { x: number; y: number }
  width: number
  height: number
  shape?: string
  scaleFactor?: number
}

export function computeOctagonCut(w: number, h: number): number {
  return Math.min(w * 0.36, h * 0.36, Math.min(w, h) * 0.2928932)
}

/**
 * Computes exact SVG/CSS polygon vertices for angular Group Region frames (`hexagon`, `octagon`)
 * matching `snapEndpointToNodeBorder` so borders, backdrop clips, and perimeter connection ports align flush.
 */
export function computeGroupPolygonPoints(
  shape: 'hexagon' | 'octagon',
  width: number,
  height: number,
  insetPx = 0
): Array<[number, number]> {
  const left = insetPx
  const right = Math.max(insetPx + 2, width - insetPx)
  const top = insetPx
  const bottom = Math.max(insetPx + 2, height - insetPx)
  const w0 = right - left
  const h0 = bottom - top
  const cy = (top + bottom) / 2

  if (shape === 'hexagon') {
    return [
      [left + w0 * 0.25, top],
      [left + w0 * 0.75, top],
      [right, cy],
      [left + w0 * 0.75, bottom],
      [left + w0 * 0.25, bottom],
      [left, cy]
    ]
  }

  const cut = computeOctagonCut(w0, h0)
  return [
    [left + cut, top],
    [right - cut, top],
    [right, top + cut],
    [right, bottom - cut],
    [right - cut, bottom],
    [left + cut, bottom],
    [left, bottom - cut],
    [left, top + cut]
  ]
}

export function formatSvgPolygonPoints(pts: Array<[number, number]>): string {
  return pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')
}

export function formatCssClipPolygon(
  pts: Array<[number, number]>,
  width: number,
  height: number
): string {
  const safeW = Math.max(1, width)
  const safeH = Math.max(1, height)
  const coords = pts
    .map(
      ([x, y]) =>
        `${((x / safeW) * 100).toFixed(3)}% ${((y / safeH) * 100).toFixed(3)}%`
    )
    .join(', ')
  return `polygon(${coords})`
}

/**
 * Projects a React Flow handle endpoint `(rawX, rawY)` directly onto the painted outer border
 * of an `EntityNode` across all 7 card shapes (`default`, `box`, `pill`, `leaf`, `arch`, `oval`, `sticky`)
 * or `GroupNode` across all 7 group shapes (`rounded`, `sharp`, `beveled`, `arch`, `circle`, `hexagon`, `octagon`),
 * eliminating both the 5px invisible-handle overhang and floating gaps outside curved corners/semicircles/ellipses.
 *
 * @param borderOutsetPx Radial offset relative to the outer card border:
 *   - `0` = exact outer perimeter of the card border
 *   - negative (e.g. `-1.2`) = tucked inside the `2px` card border for plain strokes
 *   - positive (e.g. `+1.6`) = pulled back slightly outside so an SVG `<marker>` tip lands at `0px` on the outer border
 */
export function snapEndpointToNodeBorder(
  rawX: number,
  rawY: number,
  side: 'top' | 'bottom' | 'left' | 'right',
  node: NodeBorderGeometryInput,
  borderOutsetPx = 0
): { x: number; y: number } {
  if (!node.width || !node.height || node.width <= 0 || node.height <= 0) {
    return { x: rawX, y: rawY }
  }

  const s = node.scaleFactor && node.scaleFactor > 0 ? node.scaleFactor : 1
  const cx = node.positionAbsolute.x + node.width / 2
  const cy = node.positionAbsolute.y + node.height / 2
  const w = node.width * s
  const h = node.height * s

  const inset = -borderOutsetPx
  const left = cx - w / 2 + inset
  const right = cx + w / 2 - inset
  const top = cy - h / 2 + inset
  const bottom = cy + h / 2 - inset
  const w0 = Math.max(2, right - left)
  const h0 = Math.max(2, bottom - top)

  const shape = node.shape || 'default'

  // True ellipse (`rounded-[50%]`)
  if (shape === 'oval' || shape === 'group:circle') {
    const a = w0 / 2
    const b = h0 / 2
    if (side === 'top' || side === 'bottom') {
      const clampedX = Math.max(cx - a * 0.94, Math.min(cx + a * 0.94, rawX))
      const u = (clampedX - cx) / a
      const dy = b * Math.sqrt(Math.max(0, 1 - u * u))
      return { x: clampedX, y: side === 'top' ? cy - dy : cy + dy }
    } else {
      const clampedY = Math.max(cy - b * 0.94, Math.min(cy + b * 0.94, rawY))
      const v = (clampedY - cy) / b
      const dx = a * Math.sqrt(Math.max(0, 1 - v * v))
      return { x: side === 'left' ? cx - dx : cx + dx, y: clampedY }
    }
  }

  // Flat-top hexagon group region
  if (shape === 'group:hexagon') {
    const xGuard = Math.min(4 * s, w0 * 0.04)
    const yGuard = Math.min(4 * s, h0 * 0.04)
    if (side === 'top') {
      const x = Math.max(left + xGuard, Math.min(right - xGuard, rawX))
      const u = (x - left) / w0
      if (u < 0.25) return { x, y: cy - (u / 0.25) * (h0 / 2) }
      if (u > 0.75) return { x, y: top + ((u - 0.75) / 0.25) * (h0 / 2) }
      return { x, y: top }
    }
    if (side === 'bottom') {
      const x = Math.max(left + xGuard, Math.min(right - xGuard, rawX))
      const u = (x - left) / w0
      if (u < 0.25) return { x, y: cy + (u / 0.25) * (h0 / 2) }
      if (u > 0.75) return { x, y: bottom - ((u - 0.75) / 0.25) * (h0 / 2) }
      return { x, y: bottom }
    }
    if (side === 'left') {
      const y = Math.max(top + yGuard, Math.min(bottom - yGuard, rawY))
      const v = (y - top) / h0
      return { x: left + (Math.abs(v - 0.5) / 0.5) * (w0 * 0.25), y }
    }
    const y = Math.max(top + yGuard, Math.min(bottom - yGuard, rawY))
    const v = (y - top) / h0
    return { x: right - (Math.abs(v - 0.5) / 0.5) * (w0 * 0.25), y }
  }

  // Chamfered 8-sided octagon group region
  if (shape === 'group:octagon') {
    const xGuard = Math.min(4 * s, w0 * 0.04)
    const yGuard = Math.min(4 * s, h0 * 0.04)
    const cut = computeOctagonCut(w0, h0)
    if (side === 'top') {
      const x = Math.max(left + xGuard, Math.min(right - xGuard, rawX))
      if (x < left + cut) return { x, y: top + (left + cut - x) }
      if (x > right - cut) return { x, y: top + (x - (right - cut)) }
      return { x, y: top }
    }
    if (side === 'bottom') {
      const x = Math.max(left + xGuard, Math.min(right - xGuard, rawX))
      if (x < left + cut) return { x, y: bottom - (left + cut - x) }
      if (x > right - cut) return { x, y: bottom - (x - (right - cut)) }
      return { x, y: bottom }
    }
    if (side === 'left') {
      const y = Math.max(top + yGuard, Math.min(bottom - yGuard, rawY))
      if (y < top + cut) return { x: left + (top + cut - y), y }
      if (y > bottom - cut) return { x: left + (y - (bottom - cut)), y }
      return { x: left, y }
    }
    const y = Math.max(top + yGuard, Math.min(bottom - yGuard, rawY))
    if (y < top + cut) return { x: right - (top + cut - y), y }
    if (y > bottom - cut) return { x: right - (y - (bottom - cut)), y }
    return { x: right, y }
  }

  // Generalized 4-corner rounded rectangle (CSS Backgrounds & Borders L3 corner-radius normalization)
  let rTL = 0
  let rTR = 0
  let rBR = 0
  let rBL = 0

  if (shape === 'pill') {
    rTL = rTR = rBR = rBL = 9999
  } else if (shape === 'arch') {
    rTL = rTR = Math.max(0, 24 * s - inset)
    rBR = rBL = Math.max(0, 6 * s - inset)
  } else if (shape === 'leaf') {
    rTL = rBR = Math.max(0, 24 * s - inset)
    rTR = rBL = Math.max(0, 6 * s - inset)
  } else if (shape === 'box' || shape === 'sticky') {
    rTL = rTR = rBR = rBL = 0
  } else if (shape === 'group') {
    // 'group' -> rounded-xl (12px)
    rTL = rTR = rBR = rBL = Math.max(0, 12 * s - inset)
  } else if (shape === 'group:rounded') {
    rTL = rTR = rBR = rBL = Math.max(0, 16 * s - inset)
  } else if (shape === 'group:sharp') {
    rTL = rTR = rBR = rBL = Math.max(0, 6 * s - inset)
  } else if (shape === 'group:beveled') {
    rTL = rBR = Math.max(0, 16 * s - inset)
    rTR = rBL = Math.max(0, 2 * s - inset)
  } else if (shape === 'group:arch') {
    rTL = rTR = Math.max(0, 40 * s - inset)
    rBR = rBL = Math.max(0, 12 * s - inset)
  } else if (shape === 'label-pill') {
    // Tailwind rounded-md (6px)
    rTL = rTR = rBR = rBL = Math.max(0, 6 * s - inset)
  } else {
    // 'default' -> rounded-lg (8px)
    rTL = rTR = rBR = rBL = Math.max(0, 8 * s - inset)
  }

  const f = Math.min(
    1,
    rTL + rTR > 0 ? w0 / (rTL + rTR) : 1,
    rBL + rBR > 0 ? w0 / (rBL + rBR) : 1,
    rTL + rBL > 0 ? h0 / (rTL + rBL) : 1,
    rTR + rBR > 0 ? h0 / (rTR + rBR) : 1
  )
  rTL = Math.max(0, rTL * f)
  rTR = Math.max(0, rTR * f)
  rBR = Math.max(0, rBR * f)
  rBL = Math.max(0, rBL * f)

  const xGuard = Math.min(4 * s, w0 * 0.1)
  const yGuard = Math.min(4 * s, h0 * 0.1)

  if (side === 'top') {
    const x = Math.max(left + xGuard, Math.min(right - xGuard, rawX))
    if (x < left + rTL) {
      const dx = left + rTL - x
      return { x, y: top + rTL - Math.sqrt(Math.max(0, rTL * rTL - dx * dx)) }
    }
    if (x > right - rTR) {
      const dx = x - (right - rTR)
      return { x, y: top + rTR - Math.sqrt(Math.max(0, rTR * rTR - dx * dx)) }
    }
    return { x, y: top }
  }

  if (side === 'bottom') {
    const x = Math.max(left + xGuard, Math.min(right - xGuard, rawX))
    if (x < left + rBL) {
      const dx = left + rBL - x
      return { x, y: bottom - rBL + Math.sqrt(Math.max(0, rBL * rBL - dx * dx)) }
    }
    if (x > right - rBR) {
      const dx = x - (right - rBR)
      return { x, y: bottom - rBR + Math.sqrt(Math.max(0, rBR * rBR - dx * dx)) }
    }
    return { x, y: bottom }
  }

  if (side === 'left') {
    const y = Math.max(top + yGuard, Math.min(bottom - yGuard, rawY))
    if (y < top + rTL) {
      const dy = top + rTL - y
      return { x: left + rTL - Math.sqrt(Math.max(0, rTL * rTL - dy * dy)), y }
    }
    if (y > bottom - rBL) {
      const dy = y - (bottom - rBL)
      return { x: left + rBL - Math.sqrt(Math.max(0, rBL * rBL - dy * dy)), y }
    }
    return { x: left, y }
  }

  // side === 'right'
  const y = Math.max(top + yGuard, Math.min(bottom - yGuard, rawY))
  if (y < top + rTR) {
    const dy = top + rTR - y
    return { x: right - rTR + Math.sqrt(Math.max(0, rTR * rTR - dy * dy)), y }
  }
  if (y > bottom - rBR) {
    const dy = y - (bottom - rBR)
    return { x: right - rBR + Math.sqrt(Math.max(0, rBR * rBR - dy * dy)), y }
  }
  return { x: right, y }
}

// ============================================================================
// CUSTOM PERIMETER PORTS & 360-DEGREE EDGE ENDPOINT PROJECTION ENGINE
// ============================================================================

export const PERIMETER_SIDES: readonly PerimeterSide[] = ['top', 'right', 'bottom', 'left']

export const PERIMETER_SIDE_LABELS: Record<PerimeterSide, string> = {
  top: 'Top',
  right: 'Right',
  bottom: 'Bottom',
  left: 'Left'
}

export const STANDARD_SIDE_HANDLE_ID: Record<PerimeterSide, 't' | 'r' | 'b' | 'l'> = {
  top: 't',
  right: 'r',
  bottom: 'b',
  left: 'l'
}

export interface BuiltinPortSpec {
  id: BuiltinPortId
  side: PerimeterSide
  offset: number
  defaultLabel: string
}

export const BUILTIN_PERIMETER_PORTS: readonly BuiltinPortSpec[] = [
  { id: 't', side: 'top', offset: 0.5, defaultLabel: 'Top' },
  { id: 'r', side: 'right', offset: 0.5, defaultLabel: 'Right' },
  { id: 'b', side: 'bottom', offset: 0.5, defaultLabel: 'Bottom' },
  { id: 'l', side: 'left', offset: 0.5, defaultLabel: 'Left' },
  { id: 'tl', side: 'top', offset: 0.25, defaultLabel: 'Top-Left' },
  { id: 'tr', side: 'top', offset: 0.75, defaultLabel: 'Top-Right' },
  { id: 'bl', side: 'bottom', offset: 0.25, defaultLabel: 'Bottom-Left' },
  { id: 'br', side: 'bottom', offset: 0.75, defaultLabel: 'Bottom-Right' }
]

export const BUILTIN_PORT_BY_ID: ReadonlyMap<string, BuiltinPortSpec> = new Map(
  BUILTIN_PERIMETER_PORTS.map((spec) => [spec.id, spec])
)

export interface LabelBuiltinPortSpec {
  id: LabelBuiltinPortId
  side: PerimeterSide
  offset: number
  defaultLabel: string
}

export const LABEL_BUILTIN_PERIMETER_PORTS: readonly LabelBuiltinPortSpec[] = [
  { id: 'target', side: 'left', offset: 0.5, defaultLabel: 'Left' },
  { id: 'source', side: 'right', offset: 0.5, defaultLabel: 'Right' },
  { id: 'top', side: 'top', offset: 0.5, defaultLabel: 'Top' },
  { id: 'bottom', side: 'bottom', offset: 0.5, defaultLabel: 'Bottom' }
]

/** Normalizes shorthand directional IDs (`t`/`b`/`l`/`r`) onto built-in edge label handle IDs. */
export function normalizeEdgeLabelHandleId(handleId?: string | null): string | undefined {
  if (!handleId) return undefined
  switch (handleId) {
    case 't':
      return 'top'
    case 'b':
      return 'bottom'
    case 'l':
      return 'target'
    case 'r':
      return 'source'
    default:
      return handleId
  }
}

const LABEL_BUILTIN_PORT_BY_ID: ReadonlyMap<string, LabelBuiltinPortSpec> = new Map(
  LABEL_BUILTIN_PERIMETER_PORTS.map((spec) => [spec.id, spec])
)

export function isBuiltinPerimeterPortId(id: unknown): id is BuiltinPortId {
  return typeof id === 'string' && BUILTIN_PORT_BY_ID.has(id)
}

export function isLabelBuiltinPortId(id: unknown): id is LabelBuiltinPortId {
  return typeof id === 'string' && LABEL_BUILTIN_PORT_BY_ID.has(id)
}

export function getBuiltinPortSpec(id: string | null | undefined): BuiltinPortSpec | undefined {
  if (!id) return undefined
  return BUILTIN_PORT_BY_ID.get(id)
}

export function getLabelBuiltinPortSpec(
  id: string | null | undefined
): LabelBuiltinPortSpec | undefined {
  if (!id) return undefined
  return LABEL_BUILTIN_PORT_BY_ID.get(id)
}

export function getDefaultPortStyleForId(
  id: string,
  isGroup = false
): {
  shape: CustomPortShape
  size: CustomPortSize
  visibility: CustomPortVisibility
} {
  if (isBuiltinPerimeterPortId(id)) {
    return {
      shape: 'circle',
      size: isGroup ? 'md' : 'sm',
      visibility: 'hover'
    }
  }
  return {
    shape: 'diamond',
    size: 'md',
    visibility: 'dm'
  }
}

export function getDefaultLabelPortStyleForId(id: string): {
  shape: CustomPortShape
  size: CustomPortSize
  visibility: CustomPortVisibility
} {
  if (isLabelBuiltinPortId(id)) {
    return {
      shape: 'circle',
      size: 'sm',
      visibility: 'hover'
    }
  }
  return {
    shape: 'diamond',
    size: 'sm',
    visibility: 'dm'
  }
}

export function resolvePortDisplayName(port: CustomPerimeterPort, customIndex?: number): string {
  if (port.label?.trim()) return port.label.trim()
  const spec =
    getBuiltinPortSpec(port.id) ||
    getLabelBuiltinPortSpec(port.id) ||
    getLoreBoxBuiltinPortSpec(port.id)
  if (spec) return spec.defaultLabel
  return customIndex !== undefined ? `Point ${customIndex + 1}` : 'Custom Point'
}

export const CUSTOM_PORT_SHAPES: readonly CustomPortShape[] = [
  'diamond',
  'circle',
  'ring',
  'square',
  'pill',
  'none'
]

export const CUSTOM_PORT_SHAPE_LABELS: Record<CustomPortShape, string> = {
  diamond: 'Diamond',
  circle: 'Circle',
  ring: 'Ring',
  square: 'Square',
  pill: 'Bar',
  none: 'Flush'
}

export const CUSTOM_PORT_SIZES: readonly CustomPortSize[] = ['sm', 'md', 'lg']

export const CUSTOM_PORT_SIZE_LABELS: Record<CustomPortSize, string> = {
  sm: 'Small',
  md: 'Medium',
  lg: 'Large'
}

export const CUSTOM_PORT_VISIBILITIES: readonly CustomPortVisibility[] = ['dm', 'hover', 'public']

export const CUSTOM_PORT_VISIBILITY_LABELS: Record<CustomPortVisibility, string> = {
  dm: 'DM Studio',
  hover: 'Hover Only',
  public: 'Public Map'
}

export function isBuiltinPortModified(
  port: CustomPerimeterPort,
  isGroup = false
): boolean {
  const spec = getBuiltinPortSpec(port.id)
  if (!spec) return false
  if (port.disabled) return true
  const defaults = getDefaultPortStyleForId(spec.id, isGroup)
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

/**
 * Resolves the unified list of ALL perimeter ports for a node:
 * - All 8 pre-populated built-in ports (`t`, `r`, `b`, `l`, `tl`, `tr`, `bl`, `br`), merged with any user overrides
 *   stored in `nodeData.customPorts` (preserving `disabled: true` for inert carrier handles).
 * - Followed by all user-added `cp-*` custom ports in creation order.
 */
export function resolveNodePerimeterPorts(
  nodeData?: Partial<EntityNodeData>,
  isGroup = false
): CustomPerimeterPort[] {
  const stored = nodeData?.customPorts || []
  const overrideById = new Map<string, CustomPerimeterPort>()
  const addedPorts: CustomPerimeterPort[] = []

  for (const raw of stored) {
    if (!raw || typeof raw.id !== 'string') continue
    if (isBuiltinPerimeterPortId(raw.id)) {
      overrideById.set(raw.id, raw)
    } else if (!raw.disabled) {
      const defaults = getDefaultPortStyleForId(raw.id, isGroup)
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

  const resolvedBuiltins: CustomPerimeterPort[] = BUILTIN_PERIMETER_PORTS.map((spec) => {
    const ov = overrideById.get(spec.id)
    const defaults = getDefaultPortStyleForId(spec.id, isGroup)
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

/**
 * Returns all active (non-disabled) perimeter connection points on a node — both pre-populated and user-added.
 */
export function resolveActivePerimeterPorts(
  nodeData?: Partial<EntityNodeData>,
  isGroup = false
): CustomPerimeterPort[] {
  return resolveNodePerimeterPorts(nodeData, isGroup).filter((p) => !p.disabled)
}

export function hasModifiedBuiltinPorts(
  nodeData?: Partial<EntityNodeData>,
  isGroup = false
): boolean {
  if (!nodeData?.customPorts || nodeData.customPorts.length === 0) return false
  return nodeData.customPorts.some(
    (p) => isBuiltinPerimeterPortId(p.id) && isBuiltinPortModified(p, isGroup)
  )
}

export function isLabelBuiltinPortModified(port: CustomPerimeterPort): boolean {
  const spec = getLabelBuiltinPortSpec(port.id)
  if (!spec) return false
  if (port.disabled) return true
  const defaults = getDefaultLabelPortStyleForId(spec.id)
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

/**
 * Resolves all perimeter connection points around an edge label pill:
 * - Pre-populated `target` (`Left 50%`) and `source` (`Right 50%`), merged with any edits in `edgeData.labelPorts`.
 * - Followed by user-added `cp-*` custom label ports in creation order.
 */
export function resolveEdgeLabelPerimeterPorts(
  edgeData?: Partial<DndEdgeData>
): CustomPerimeterPort[] {
  const stored = edgeData?.labelPorts || []
  const overrideById = new Map<string, CustomPerimeterPort>()
  const addedPorts: CustomPerimeterPort[] = []

  for (const raw of stored) {
    if (!raw || typeof raw.id !== 'string') continue
    if (isLabelBuiltinPortId(raw.id)) {
      overrideById.set(raw.id, raw)
    } else if (!raw.disabled) {
      const defaults = getDefaultLabelPortStyleForId(raw.id)
      addedPorts.push({
        id: raw.id,
        side: sanitizePerimeterSide(raw.side, 'top'),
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

  const resolvedBuiltins: CustomPerimeterPort[] = LABEL_BUILTIN_PERIMETER_PORTS.map((spec) => {
    const ov = overrideById.get(spec.id)
    const defaults = getDefaultLabelPortStyleForId(spec.id)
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

export function resolveActiveEdgeLabelPorts(
  edgeData?: Partial<DndEdgeData>
): CustomPerimeterPort[] {
  return resolveEdgeLabelPerimeterPorts(edgeData).filter((p) => !p.disabled)
}

export function hasModifiedLabelBuiltinPorts(edgeData?: Partial<DndEdgeData>): boolean {
  if (!edgeData?.labelPorts || edgeData.labelPorts.length === 0) return false
  return edgeData.labelPorts.some(
    (p) => isLabelBuiltinPortId(p.id) && isLabelBuiltinPortModified(p)
  )
}

/**
 * Returns true if the edge has any active label port that must remain mounted even when unselected
 * (e.g. a `'public'` port or a `'dm'` studio port when not hiding secrets).
 */
export function hasAlwaysVisibleLabelPort(
  edgeData?: Partial<DndEdgeData>,
  hideSecrets = false
): boolean {
  if (!edgeData?.labelPorts || edgeData.labelPorts.length === 0) return false
  return resolveActiveEdgeLabelPorts(edgeData).some((p) => {
    const vis = sanitizeCustomPortVisibility(p.visibility, getDefaultLabelPortStyleForId(p.id).visibility)
    if (vis === 'public') return p.shape !== 'none' || Boolean(p.showLabel)
    return !hideSecrets && vis === 'dm'
  })
}

export function resolveNodeShapeKey(
  nodeData?: Partial<EntityNodeData>,
  isGroup = false
): string {
  if (isGroup) {
    return nodeData?.groupShape ? `group:${nodeData.groupShape}` : 'group:rounded'
  }
  return nodeData?.shape || 'default'
}

export function standardHandleToPerimeterAnchor(
  handleId: string | null | undefined,
  fallbackSide: PerimeterSide = 'right'
): PerimeterAnchor {
  switch (handleId) {
    case 't':
      return { side: 'top', offset: 0.5 }
    case 'tl':
      return { side: 'top', offset: 0.25 }
    case 'tr':
      return { side: 'top', offset: 0.75 }
    case 'b':
      return { side: 'bottom', offset: 0.5 }
    case 'bl':
      return { side: 'bottom', offset: 0.25 }
    case 'br':
      return { side: 'bottom', offset: 0.75 }
    case 'l':
      return { side: 'left', offset: 0.5 }
    case 'r':
      return { side: 'right', offset: 0.5 }
    default:
      return { side: fallbackSide, offset: 0.5 }
  }
}

export function resolveEffectiveEdgePerimeterAnchor(params: {
  handleId?: string | null
  explicitAnchor?: PerimeterAnchor | null
  nodeData?: Partial<EntityNodeData>
  edgeLabelData?: Partial<DndEdgeData>
  loreCalloutConfig?: Partial<LoreCalloutConfig> | null
  fallbackSide?: PerimeterSide
}): {
  anchor: PerimeterAnchor
  customPort?: CustomPerimeterPort
  isExplicitOrCustom: boolean
} {
  const {
    handleId,
    explicitAnchor,
    nodeData,
    edgeLabelData,
    loreCalloutConfig,
    fallbackSide = 'right'
  } = params

  // 1. Explicit per-edge freeform anchors take priority over carrier handles ('t' | 'r' | 'b' | 'l')
  if (
    explicitAnchor &&
    typeof explicitAnchor.offset === 'number' &&
    Number.isFinite(explicitAnchor.offset)
  ) {
    return {
      anchor: {
        side: sanitizePerimeterSide(explicitAnchor.side, fallbackSide),
        offset: clampPerimeterOffset(explicitAnchor.offset)
      },
      isExplicitOrCustom: true
    }
  }

  // 2a. Match against Lore Callout Box perimeter ports when attached to a visible Lore Box
  if (loreCalloutConfig) {
    const boxPorts = resolveLoreBoxPerimeterPorts(loreCalloutConfig)
    const matchedPort = handleId
      ? boxPorts.find((p) => p.id === handleId && !p.disabled)
      : undefined
    if (matchedPort) {
      const spec = getLoreBoxBuiltinPortSpec(matchedPort.id)
      const isMovedBuiltin = Boolean(
        spec &&
          (matchedPort.side !== spec.side ||
            Math.abs(matchedPort.offset - spec.offset) > 0.0005)
      )
      return {
        anchor: {
          side: sanitizePerimeterSide(matchedPort.side, fallbackSide),
          offset: clampPerimeterOffset(matchedPort.offset)
        },
        customPort: matchedPort,
        isExplicitOrCustom: !spec || isMovedBuiltin
      }
    }
  }

  // 2b. Match against edge label perimeter ports when targeting a `proxy-<edgeId>` label pill
  if (edgeLabelData) {
    const labelPorts = resolveEdgeLabelPerimeterPorts(edgeLabelData)
    const normalizedHandleId = normalizeEdgeLabelHandleId(handleId)
    const fallbackPortId =
      fallbackSide === 'top'
        ? 'top'
        : fallbackSide === 'bottom'
          ? 'bottom'
          : fallbackSide === 'right'
            ? 'source'
            : 'target'
    const matchedPort =
      (handleId ? labelPorts.find((p) => p.id === handleId && !p.disabled) : undefined) ||
      (normalizedHandleId
        ? labelPorts.find((p) => p.id === normalizedHandleId && !p.disabled)
        : undefined) ||
      labelPorts.find((p) => p.id === fallbackPortId && !p.disabled)
    if (matchedPort) {
      const spec = getLabelBuiltinPortSpec(matchedPort.id)
      const isMovedBuiltin = Boolean(
        spec &&
          (matchedPort.side !== spec.side ||
            Math.abs(matchedPort.offset - spec.offset) > 0.0005)
      )
      return {
        anchor: {
          side: sanitizePerimeterSide(matchedPort.side, fallbackSide),
          offset: clampPerimeterOffset(matchedPort.offset)
        },
        customPort: matchedPort,
        isExplicitOrCustom: !spec || isMovedBuiltin
      }
    }
  }

  // 2b. Match against unified entity/group perimeter ports (built-in and cp-* ports)
  if (handleId && !edgeLabelData) {
    const isGroup = Boolean(nodeData?.isGroup)
    const allPorts = resolveNodePerimeterPorts(nodeData, isGroup)
    const matchedPort = allPorts.find((p) => p.id === handleId && !p.disabled)
    if (matchedPort) {
      const spec = getBuiltinPortSpec(matchedPort.id)
      const isMovedBuiltin = Boolean(
        spec &&
          (matchedPort.side !== spec.side ||
            Math.abs(matchedPort.offset - spec.offset) > 0.0005)
      )
      return {
        anchor: {
          side: sanitizePerimeterSide(matchedPort.side, fallbackSide),
          offset: clampPerimeterOffset(matchedPort.offset)
        },
        customPort: matchedPort,
        isExplicitOrCustom: !spec || isMovedBuiltin
      }
    }
  }

  return {
    anchor: standardHandleToPerimeterAnchor(handleId, fallbackSide),
    isExplicitOrCustom: false
  }
}

/**
 * Resolves a normalized `{ side, offset }` perimeter anchor into exact flow coordinates `(x, y)`
 * along the painted border of any entity shape (`default`, `box`, `sticky`, `pill`, `leaf`, `arch`, `oval`)
 * or group shape (`group:rounded`, `group:sharp`, `group:beveled`, `group:arch`, `group:circle`, `group:hexagon`, `group:octagon`).
 */
export function resolvePerimeterAnchorPoint(
  anchor: PerimeterAnchor,
  node: NodeBorderGeometryInput,
  borderOutsetPx = 0
): { x: number; y: number; side: PerimeterSide } {
  const side = sanitizePerimeterSide(anchor.side, 'top')
  const t = clampPerimeterOffset(anchor.offset)
  const s = node.scaleFactor && node.scaleFactor > 0 ? node.scaleFactor : 1
  const cx = node.positionAbsolute.x + node.width / 2
  const cy = node.positionAbsolute.y + node.height / 2
  const w = Math.max(2, node.width * s)
  const h = Math.max(2, node.height * s)
  const left = cx - w / 2
  const top = cy - h / 2

  let rawX = cx
  let rawY = cy
  if (side === 'top') {
    rawX = left + w * t
    rawY = top
  } else if (side === 'bottom') {
    rawX = left + w * t
    rawY = top + h
  } else if (side === 'left') {
    rawX = left
    rawY = top + h * t
  } else {
    rawX = left + w
    rawY = top + h * t
  }

  const pt = snapEndpointToNodeBorder(rawX, rawY, side, node, borderOutsetPx)
  return { x: pt.x, y: pt.y, side }
}

/**
 * Computes inline CSS positioning for a custom `<Handle>` inside `EntityNode` or `GroupNode`
 * using unscaled local node coordinates so ports sit directly on curved borders (`oval`, `pill`, `arch`, `leaf`)
 * without bottom/right half-handle offset drift.
 */
export function resolveNodeLocalCustomPortStyle(
  port: PerimeterAnchor,
  width: number,
  height: number,
  shape?: string
): {
  left: string
  top: string
  right: 'auto'
  bottom: 'auto'
  transform: string
} {
  const safeW = Math.max(2, width)
  const safeH = Math.max(2, height)
  const pt = resolvePerimeterAnchorPoint(
    port,
    {
      positionAbsolute: { x: 0, y: 0 },
      width: safeW,
      height: safeH,
      shape,
      scaleFactor: 1
    },
    0
  )
  const leftPct = Math.round((pt.x / safeW) * 10000) / 100
  const topPct = Math.round((pt.y / safeH) * 10000) / 100
  return {
    left: `${leftPct}%`,
    top: `${topPct}%`,
    right: 'auto',
    bottom: 'auto',
    transform: 'translate(-50%, -50%)'
  }
}

/**
 * Projects any flow-space coordinate `(flowX, flowY)` onto the nearest perimeter point across all 4 sides
 * of `node`, with optional magnetic snapping (`25%`, `50%`, `75%` and custom ports on that side).
 * Pass `magneticSnap: false` (e.g. when holding `Alt`) for smooth continuous `0.05..0.95` sliding.
 */
export function projectPointToNodePerimeter(
  flowX: number,
  flowY: number,
  node: NodeBorderGeometryInput,
  options?: {
    customPorts?: CustomPerimeterPort[]
    magneticSnap?: boolean
    excludePortId?: string
  }
): {
  side: PerimeterSide
  offset: number
  x: number
  y: number
  matchedPortId?: string
} {
  const s = node.scaleFactor && node.scaleFactor > 0 ? node.scaleFactor : 1
  const cx = node.positionAbsolute.x + node.width / 2
  const cy = node.positionAbsolute.y + node.height / 2
  const w = Math.max(2, node.width * s)
  const h = Math.max(2, node.height * s)
  const left = cx - w / 2
  const top = cy - h / 2

  const normDx = Math.abs((flowX - cx) / (w / 2))
  const normDy = Math.abs((flowY - cy) / (h / 2))
  const prefersHorizontalNormal = normDx >= normDy

  let bestSide: PerimeterSide = 'top'
  let bestOffset = 0.5
  let bestScore = Number.POSITIVE_INFINITY

  for (const side of PERIMETER_SIDES) {
    const rawOffset =
      side === 'top' || side === 'bottom'
        ? clampPerimeterOffset((flowX - left) / w)
        : clampPerimeterOffset((flowY - top) / h)
    const candidatePt = resolvePerimeterAnchorPoint({ side, offset: rawOffset }, node, 0)
    const dist = Math.hypot(flowX - candidatePt.x, flowY - candidatePt.y)
    const isHorizNormal = side === 'left' || side === 'right'
    const quadrantTiePenalty = isHorizNormal === prefersHorizontalNormal ? 0 : 0.35
    const score = dist + quadrantTiePenalty
    if (score < bestScore) {
      bestScore = score
      bestSide = side
      bestOffset = rawOffset
    }
  }

  let finalOffset = bestOffset
  let matchedPortId: string | undefined
  const magnetic = options?.magneticSnap !== false

  if (magnetic) {
    const candidatePorts = (options?.customPorts || []).filter(
      (p) => !p.disabled && p.side === bestSide && p.id !== options?.excludePortId
    )
    let closestPort: CustomPerimeterPort | undefined
    let closestPortDiff = Number.POSITIVE_INFINITY
    for (const p of candidatePorts) {
      const diff = Math.abs(bestOffset - clampPerimeterOffset(p.offset))
      if (diff <= 0.045 && diff < closestPortDiff) {
        closestPortDiff = diff
        closestPort = p
      }
    }

    if (closestPort) {
      finalOffset = clampPerimeterOffset(closestPort.offset)
      matchedPortId = closestPort.id
    } else if (options?.customPorts === undefined || Boolean(options?.excludePortId)) {
      for (const detent of [0.25, 0.5, 0.75]) {
        if (Math.abs(bestOffset - detent) <= 0.03) {
          finalOffset = detent
          break
        }
      }
    }
  }

  const finalPt = resolvePerimeterAnchorPoint({ side: bestSide, offset: finalOffset }, node, 0)
  return {
    side: bestSide,
    offset: finalOffset,
    x: finalPt.x,
    y: finalPt.y,
    ...(matchedPortId ? { matchedPortId } : {})
  }
}

/**
 * Steps a `PerimeterAnchor` clockwise (`clockwiseDelta > 0`) or counter-clockwise (`clockwiseDelta < 0`)
 * seamlessly around all 4 corners (`top -> right -> bottom -> left -> top`) with zero dead stops at corners.
 */
export function stepPerimeterAnchor(
  anchor: PerimeterAnchor,
  clockwiseDelta: number
): PerimeterAnchor {
  const span = PERIMETER_MAX_OFFSET - PERIMETER_MIN_OFFSET // 0.90 per side
  const totalRing = span * 4 // 3.60 around all 4 sides
  const side = sanitizePerimeterSide(anchor.side, 'top')
  const clamped = clampPerimeterOffset(anchor.offset)

  // Convert local side offset into clockwise progress [0, span] along that side
  const sideProgress =
    side === 'top' || side === 'right'
      ? clamped - PERIMETER_MIN_OFFSET
      : PERIMETER_MAX_OFFSET - clamped

  const sideIndex = side === 'top' ? 0 : side === 'right' ? 1 : side === 'bottom' ? 2 : 3
  const currentPos = sideIndex * span + sideProgress
  const wrappedPos = (((currentPos + clockwiseDelta) % totalRing) + totalRing) % totalRing

  const nextSideIndex = Math.min(3, Math.floor(wrappedPos / span))
  const nextProgress = wrappedPos - nextSideIndex * span
  const nextSide = PERIMETER_SIDES[nextSideIndex]
  const rawNextOffset =
    nextSide === 'top' || nextSide === 'right'
      ? PERIMETER_MIN_OFFSET + nextProgress
      : PERIMETER_MAX_OFFSET - nextProgress

  return {
    side: nextSide,
    offset: clampPerimeterOffset(rawNextOffset)
  }
}

export function formatPerimeterAnchorDescription(
  anchor: PerimeterAnchor,
  customPortLabel?: string
): string {
  const sideLabel = PERIMETER_SIDE_LABELS[sanitizePerimeterSide(anchor.side, 'top')]
  const pct = Math.round(clampPerimeterOffset(anchor.offset) * 100)
  if (customPortLabel?.trim()) {
    return `${customPortLabel.trim()} (${sideLabel} edge, ${pct}%)`
  }
  return `${sideLabel} edge, ${pct}%`
}

// ============================================================================
// MULTI-SELECT ALIGNMENT, DISTRIBUTION & GRID LAYOUT UTILITIES
// ============================================================================

export type AlignMode = 'left' | 'centerX' | 'right' | 'top' | 'middleY' | 'bottom'
export type DistributeMode = 'horizontal' | 'vertical'

export function resolveNodeSize(n: {
  type?: string
  measured?: { width?: number; height?: number }
  data?: Partial<EntityNodeData>
}): { w: number; h: number } {
  if (n.type === 'edgeProxy') {
    return {
      w: n.measured?.width || 60,
      h: n.measured?.height || 20
    }
  }
  if (n.type === 'portal' || n.data?.isPortal) {
    return {
      w: n.measured?.width || 216,
      h: n.measured?.height || 64
    }
  }
  if (n.type === 'groupRegion' || n.data?.isGroup) {
    return {
      w: Math.max(220, n.data?.groupWidth || n.measured?.width || 360),
      h: Math.max(150, n.data?.groupHeight || n.measured?.height || 240)
    }
  }
  const scale = n.data?.baseScale || 1
  const { width: customW, height: customH } = resolveEntityExplicitSize(n.data)
  const explicitW =
    customW ??
    (typeof (n as any).width === 'number'
      ? (n as any).width
      : typeof (n as any).style?.width === 'number'
        ? (n as any).style.width
        : undefined)
  const explicitH =
    customH ??
    (typeof (n as any).height === 'number'
      ? (n as any).height
      : typeof (n as any).style?.height === 'number'
        ? (n as any).style.height
        : undefined)
  const baseW = customW ?? n.measured?.width ?? explicitW ?? 225
  const baseH =
    customH ??
    n.measured?.height ??
    explicitH ??
    (n.data?.portraitMode === 'card' && n.data?.portrait ? 195 : 88)
  return { w: baseW * scale, h: baseH * scale }
}

/**
 * Resolves the exact world-space `{ x, y }` coordinates of the handle a wire was dragged from
 * (`entity`, `groupRegion`, `portal`, `loreCallout`, or `edgeProxy`).
 */
export function resolveOriginHandleWorldPoint(
  originId: string,
  originHandleId: string | null | undefined,
  nodes: DndNode[],
  edges: DndEdge[],
  options?: { hideSecrets?: boolean }
): { x: number; y: number } | null {
  const parsedLore = parseLoreNodeId(originId)
  if (parsedLore) {
    const isEdgeParent = isEdgeProxyParentId(parsedLore.parentId)
    let parentOrigin: { x: number; y: number } | null = null
    let cfg: LoreCalloutConfig | undefined
    if (isEdgeParent) {
      const parentEdge = edges.find((e) => e.id === getEdgeIdFromProxyParentId(parsedLore.parentId))
      if (parentEdge) {
        const box = resolveEdgeLabelBox(parentEdge, nodes, edges, {
          hideSecrets: options?.hideSecrets
        })
        parentOrigin = { x: box.x, y: box.y }
        cfg = parentEdge.data?.loreCallouts?.[parsedLore.section]
      }
    } else {
      const parentNode = nodes.find((n) => n.id === parsedLore.parentId)
      if (parentNode) {
        parentOrigin = parentNode.position
        cfg = parentNode.data?.loreCallouts?.[parsedLore.section]
      }
    }
    if (!parentOrigin || !cfg) return null
    const dims = resolveLoreCalloutDimensions(cfg)
    const boxGeom: NodeBorderGeometryInput = {
      positionAbsolute: { x: parentOrigin.x + cfg.offsetX, y: parentOrigin.y + cfg.offsetY },
      width: dims.width,
      height: dims.height,
      shape: 'box',
      scaleFactor: 1
    }
    const ports = resolveActiveLoreBoxPorts(cfg)
    const matched = originHandleId ? ports.find((p) => p.id === originHandleId) : undefined
    if (matched) {
      const pt = resolvePerimeterAnchorPoint(matched, boxGeom, 0)
      return { x: pt.x, y: pt.y }
    }
    return {
      x: boxGeom.positionAbsolute.x + dims.width / 2,
      y: boxGeom.positionAbsolute.y + dims.height / 2
    }
  }

  if (isEdgeProxyParentId(originId)) {
    const parentEdge = edges.find((e) => e.id === getEdgeIdFromProxyParentId(originId))
    if (!parentEdge) return null
    const box = resolveEdgeLabelBox(parentEdge, nodes, edges, {
      hideSecrets: options?.hideSecrets
    })
    const normHandle = normalizeEdgeLabelHandleId(originHandleId)
    const ports = resolveActiveEdgeLabelPorts(parentEdge.data)
    const matched = normHandle ? ports.find((p) => p.id === normHandle) : undefined
    if (matched) {
      const labelGeom: NodeBorderGeometryInput = {
        positionAbsolute: { x: box.x, y: box.y },
        width: box.width,
        height: box.height,
        shape: 'label-pill',
        scaleFactor: 1
      }
      const pt = resolvePerimeterAnchorPoint(matched, labelGeom, 0)
      return { x: pt.x, y: pt.y }
    }
    return { x: box.cx, y: box.cy }
  }

  const originNode = nodes.find((n) => n.id === originId)
  if (!originNode) return null
  const sz = resolveNodeSize(originNode)
  if (originNode.type === 'portal' || originNode.data?.isPortal) {
    switch (originHandleId) {
      case 't':
        return { x: originNode.position.x + sz.w / 2, y: originNode.position.y }
      case 'r':
        return { x: originNode.position.x + sz.w, y: originNode.position.y + sz.h / 2 }
      case 'b':
        return { x: originNode.position.x + sz.w / 2, y: originNode.position.y + sz.h }
      case 'l':
        return { x: originNode.position.x, y: originNode.position.y + sz.h / 2 }
      default:
        return { x: originNode.position.x + sz.w / 2, y: originNode.position.y + sz.h / 2 }
    }
  }

  const isGroup = originNode.type === 'groupRegion' || Boolean(originNode.data?.isGroup)
  const geom = buildNodeBorderGeometry(originNode, edges)
  const ports = resolveActivePerimeterPorts(originNode.data, isGroup)
  const matched = originHandleId ? ports.find((p) => p.id === originHandleId) : undefined
  if (matched) {
    const pt = resolvePerimeterAnchorPoint(matched, geom, 0)
    return { x: pt.x, y: pt.y }
  }
  return { x: originNode.position.x + sz.w / 2, y: originNode.position.y + sz.h / 2 }
}

/**
 * Picks the active perimeter handle ID on `targetNode` closest in Euclidean distance to `towardsPoint`.
 * Evaluates all 4 cardinal handles (`t`, `r`, `b`, `l`) on Portal nodes, and all active perimeter
 * ports (`t`, `r`, `b`, `l`, `tl`, `tr`, `bl`, `br`, + custom ports) on Entities and Groups.
 */
export function pickClosestPerimeterHandle(
  targetNode: DndNode,
  towardsPoint: { x: number; y: number } | null | undefined,
  edges: DndEdge[] = []
): string {
  if (!towardsPoint) return 't'
  const sz = resolveNodeSize(targetNode)

  if (targetNode.type === 'portal' || targetNode.data?.isPortal) {
    const candidates: Array<{ id: string; x: number; y: number }> = [
      { id: 't', x: targetNode.position.x + sz.w / 2, y: targetNode.position.y },
      { id: 'r', x: targetNode.position.x + sz.w, y: targetNode.position.y + sz.h / 2 },
      { id: 'b', x: targetNode.position.x + sz.w / 2, y: targetNode.position.y + sz.h },
      { id: 'l', x: targetNode.position.x, y: targetNode.position.y + sz.h / 2 }
    ]
    let bestId = 't'
    let bestDist = Infinity
    for (const c of candidates) {
      const d = Math.hypot(c.x - towardsPoint.x, c.y - towardsPoint.y)
      if (d < bestDist) {
        bestDist = d
        bestId = c.id
      }
    }
    return bestId
  }

  const isGroup = targetNode.type === 'groupRegion' || Boolean(targetNode.data?.isGroup)
  const geom = buildNodeBorderGeometry(targetNode, edges)
  const ports = resolveActivePerimeterPorts(targetNode.data, isGroup)
  if (ports.length === 0) return 't'
  let bestId = ports[0].id
  let bestDist = Infinity
  for (const port of ports) {
    const pt = resolvePerimeterAnchorPoint(port, geom, 0)
    const d = Math.hypot(pt.x - towardsPoint.x, pt.y - towardsPoint.y)
    if (d < bestDist) {
      bestDist = d
      bestId = port.id
    }
  }
  return bestId
}

/**
 * Builds an exact `NodeBorderGeometryInput` from a store `DndNode` using unscaled layout dimensions
 * `(baseW, baseH)` plus `computeEntityVisualScale`, matching React Flow's `measured` + CSS `scale()` center.
 */
export function buildNodeBorderGeometry(
  node: DndNode,
  edges: DndEdge[] = []
): NodeBorderGeometryInput {
  const isGroup = node.type === 'groupRegion' || Boolean(node.data?.isGroup)
  if (isGroup) {
    const w = Math.max(220, node.data?.groupWidth || node.measured?.width || 360)
    const h = Math.max(150, node.data?.groupHeight || node.measured?.height || 240)
    return {
      positionAbsolute: node.position,
      width: w,
      height: h,
      shape: resolveNodeShapeKey(node.data, true),
      scaleFactor: 1
    }
  }

  const { width: customW, height: customH } = resolveEntityExplicitSize(node.data)
  const explicitW =
    customW ??
    (typeof (node as any).width === 'number'
      ? (node as any).width
      : typeof (node as any).style?.width === 'number'
        ? (node as any).style.width
        : undefined)
  const explicitH =
    customH ??
    (typeof (node as any).height === 'number'
      ? (node as any).height
      : typeof (node as any).style?.height === 'number'
        ? (node as any).style.height
        : undefined)
  const baseW = customW ?? node.measured?.width ?? explicitW ?? 225
  const baseH =
    customH ??
    node.measured?.height ??
    explicitH ??
    (node.data?.portraitMode === 'card' && node.data?.portrait ? 195 : 88)

  return {
    positionAbsolute: node.position,
    width: baseW,
    height: baseH,
    shape: resolveNodeShapeKey(node.data, false),
    scaleFactor:
      node.data?.autoScale && typeof node.data._computedScale === 'number'
        ? resolveFastEntityScale(node.data)
        : computeEntityVisualScale(node.id, node.data, node.selected, edges)
  }
}

export function buildEdgeProxyBorderGeometry(
  parentEdge: DndEdge,
  nodes: DndNode[],
  edges: DndEdge[],
  options?: {
    hideSecrets?: boolean
    getLabelSize?: (edgeId: string) => { width: number; height: number } | undefined
    depth?: number
    nodeById?: ReadonlyMap<string, DndNode>
    edgeById?: ReadonlyMap<string, DndEdge>
  }
): NodeBorderGeometryInput {
  const box = resolveEdgeLabelBox(parentEdge, nodes, edges, options)
  return {
    positionAbsolute: { x: box.x, y: box.y },
    width: box.width,
    height: box.height,
    shape: 'label-pill',
    scaleFactor: 1
  }
}

export function buildLoreCalloutBorderGeometry(
  parentNode: DndNode,
  section: LoreSectionKey
): NodeBorderGeometryInput | null {
  const cfg = parentNode.data?.loreCallouts?.[section]
  if (!cfg) return null
  const { width, height } = resolveLoreCalloutDimensions(cfg)
  return {
    positionAbsolute: {
      x: parentNode.position.x + cfg.offsetX,
      y: parentNode.position.y + cfg.offsetY
    },
    width,
    height,
    shape: 'box',
    scaleFactor: 1
  }
}

export function buildEdgeLoreCalloutBorderGeometry(
  parentEdge: DndEdge,
  section: LoreSectionKey,
  nodes: DndNode[],
  edges: DndEdge[],
  options?: {
    hideSecrets?: boolean
    getLabelSize?: (edgeId: string) => { width: number; height: number } | undefined
    depth?: number
    nodeById?: ReadonlyMap<string, DndNode>
    edgeById?: ReadonlyMap<string, DndEdge>
  }
): NodeBorderGeometryInput | null {
  const cfg = parentEdge.data?.loreCallouts?.[section]
  if (!cfg) return null
  const box = resolveEdgeLabelBox(parentEdge, nodes, edges, options)
  const { width, height } = resolveLoreCalloutDimensions(cfg)
  return {
    positionAbsolute: {
      x: box.x + cfg.offsetX,
      y: box.y + cfg.offsetY
    },
    width,
    height,
    shape: 'box',
    scaleFactor: 1
  }
}

function toFlowPositionSide(side: PerimeterSide): Position {
  if (side === 'top') return Position.Top
  if (side === 'right') return Position.Right
  if (side === 'left') return Position.Left
  return Position.Bottom
}

/**
 * Resolves full render & interaction geometry for any Lore Box leader line (`LoreTetherEdge`),
 * supporting Auto vs. Locked vs. Port-Snapped endpoints on Entities, Groups, and Connections,
 * parent-relative bend anchors (`dx, dy`), and Smooth Curve vs. Straight Line routing.
 */
export function resolveLoreTetherGeometry(params: {
  parentNode?: DndNode
  parentEdge?: DndEdge
  section: LoreSectionKey
  nodes: DndNode[]
  edges: DndEdge[]
  hideSecrets?: boolean
  getLabelSize?: (edgeId: string) => { width: number; height: number } | undefined
  liveParentPos?: { x: number; y: number }
  liveBoxPos?: { x: number; y: number }
}): {
  cfg: LoreCalloutConfig
  originX: number
  originY: number
  parentGeom: NodeBorderGeometryInput
  boxGeom: NodeBorderGeometryInput
  parentAnchor: PerimeterAnchor
  boxAnchor: PerimeterAnchor
  startPt: { x: number; y: number; side: PerimeterSide }
  endPt: { x: number; y: number; side: PerimeterSide }
  isParentLocked: boolean
  isBoxLocked: boolean
  canMoveParentEndpoint: boolean
  parentPort?: CustomPerimeterPort
  boxPort?: CustomPerimeterPort
  absWaypoints: Array<{ id: string; x: number; y: number }>
  pathD: string
} | null {
  const {
    parentNode,
    parentEdge,
    section,
    nodes,
    edges,
    hideSecrets = false,
    getLabelSize,
    liveParentPos,
    liveBoxPos
  } = params

  const cfg = parentNode?.data?.loreCallouts?.[section] || parentEdge?.data?.loreCallouts?.[section]
  if (!cfg) return null

  let originX = 0
  let originY = 0
  let parentGeom: NodeBorderGeometryInput
  let canMoveParentEndpoint = true
  let parentPorts: CustomPerimeterPort[] = []

  if (parentNode) {
    const baseGeom = buildNodeBorderGeometry(parentNode, edges)
    originX = liveParentPos ? liveParentPos.x : baseGeom.positionAbsolute.x
    originY = liveParentPos ? liveParentPos.y : baseGeom.positionAbsolute.y
    parentGeom = {
      ...baseGeom,
      positionAbsolute: { x: originX, y: originY }
    }
    const isGroup = parentNode.type === 'groupRegion' || Boolean(parentNode.data?.isGroup)
    parentPorts = resolveActivePerimeterPorts(parentNode.data, isGroup)
  } else if (parentEdge) {
    const labelBox = resolveEdgeLabelBox(parentEdge, nodes, edges, { hideSecrets, getLabelSize })
    originX = liveParentPos ? liveParentPos.x : labelBox.x
    originY = liveParentPos ? liveParentPos.y : labelBox.y
    const hasLabel = Boolean(parentEdge.data?.label?.trim())
    canMoveParentEndpoint = hasLabel
    parentGeom = {
      positionAbsolute: { x: originX, y: originY },
      width: labelBox.width,
      height: labelBox.height,
      shape: hasLabel ? 'label-pill' : 'box',
      scaleFactor: 1
    }
    parentPorts = hasLabel ? resolveActiveEdgeLabelPorts(parentEdge.data) : []
  } else {
    return null
  }

  const { width: boxW, height: boxH } = resolveLoreCalloutDimensions(cfg)
  const boxX = liveBoxPos ? liveBoxPos.x : originX + cfg.offsetX
  const boxY = liveBoxPos ? liveBoxPos.y : originY + cfg.offsetY
  const boxGeom: NodeBorderGeometryInput = {
    positionAbsolute: { x: boxX, y: boxY },
    width: boxW,
    height: boxH,
    shape: 'box',
    scaleFactor: 1
  }
  const boxPorts = resolveActiveLoreBoxPorts(cfg)

  const absWaypoints = (cfg.tetherWaypoints || []).map((w) => ({
    id: w.id,
    x: originX + w.dx,
    y: originY + w.dy
  }))

  const parentCenter = {
    x: parentGeom.positionAbsolute.x + parentGeom.width / 2,
    y: parentGeom.positionAbsolute.y + parentGeom.height / 2
  }
  const boxCenter = {
    x: boxGeom.positionAbsolute.x + boxGeom.width / 2,
    y: boxGeom.positionAbsolute.y + boxGeom.height / 2
  }

  // Resolve Parent Endpoint
  let startPt: { x: number; y: number; side: PerimeterSide }
  let parentAnchor: PerimeterAnchor
  let isParentLocked = false
  let parentPort: CustomPerimeterPort | undefined

  const matchedParentPort =
    canMoveParentEndpoint && cfg.tetherParentPortId
      ? parentPorts.find((p) => p.id === cfg.tetherParentPortId)
      : undefined
  if (!canMoveParentEndpoint) {
    startPt = { x: parentCenter.x, y: parentCenter.y, side: 'right' }
    parentAnchor = { side: 'right', offset: 0.5 }
  } else if (matchedParentPort) {
    isParentLocked = true
    parentPort = matchedParentPort
    parentAnchor = {
      side: sanitizePerimeterSide(matchedParentPort.side, 'right'),
      offset: clampPerimeterOffset(matchedParentPort.offset)
    }
    startPt = resolvePerimeterAnchorPoint(parentAnchor, parentGeom, 0)
  } else if (cfg.tetherParentAnchor) {
    isParentLocked = true
    parentAnchor = {
      side: sanitizePerimeterSide(cfg.tetherParentAnchor.side, 'right'),
      offset: clampPerimeterOffset(cfg.tetherParentAnchor.offset)
    }
    startPt = resolvePerimeterAnchorPoint(parentAnchor, parentGeom, 0)
  } else {
    const refTarget = absWaypoints.length > 0 ? absWaypoints[0] : boxCenter
    const proj = projectPointToNodePerimeter(refTarget.x, refTarget.y, parentGeom, {
      magneticSnap: false
    })
    parentAnchor = { side: proj.side, offset: proj.offset }
    startPt = { x: proj.x, y: proj.y, side: proj.side }
  }

  // Resolve Lore Box Endpoint
  let endPt: { x: number; y: number; side: PerimeterSide }
  let boxAnchor: PerimeterAnchor
  let isBoxLocked = false
  let boxPort: CustomPerimeterPort | undefined

  const matchedBoxPort = cfg.tetherBoxPortId
    ? boxPorts.find((p) => p.id === cfg.tetherBoxPortId)
    : undefined
  if (matchedBoxPort) {
    isBoxLocked = true
    boxPort = matchedBoxPort
    boxAnchor = {
      side: sanitizePerimeterSide(matchedBoxPort.side, 'left'),
      offset: clampPerimeterOffset(matchedBoxPort.offset)
    }
    endPt = resolvePerimeterAnchorPoint(boxAnchor, boxGeom, 0)
  } else if (cfg.tetherBoxAnchor) {
    isBoxLocked = true
    boxAnchor = {
      side: sanitizePerimeterSide(cfg.tetherBoxAnchor.side, 'left'),
      offset: clampPerimeterOffset(cfg.tetherBoxAnchor.offset)
    }
    endPt = resolvePerimeterAnchorPoint(boxAnchor, boxGeom, 0)
  } else {
    const refTarget =
      absWaypoints.length > 0 ? absWaypoints[absWaypoints.length - 1] : parentCenter
    const proj = projectPointToNodePerimeter(refTarget.x, refTarget.y, boxGeom, {
      magneticSnap: false
    })
    boxAnchor = { side: proj.side, offset: proj.offset }
    endPt = { x: proj.x, y: proj.y, side: proj.side }
  }

  const isStraight = cfg.tetherPathStyle === 'straight'
  let pathD = ''
  if (absWaypoints.length > 0) {
    const pts: Array<[number, number]> = [
      [startPt.x, startPt.y],
      ...absWaypoints.map((w): [number, number] => [w.x, w.y]),
      [endPt.x, endPt.y]
    ]
    pathD =
      d3Line()
        .x((d) => d[0])
        .y((d) => d[1])
        .curve(isStraight ? curveLinear : curveCatmullRom.alpha(0.5))(pts) || ''
  } else if (isStraight) {
    pathD = `M ${startPt.x} ${startPt.y} L ${endPt.x} ${endPt.y}`
  } else if (isParentLocked || isBoxLocked) {
    const [bPath] = getBezierPath({
      sourceX: startPt.x,
      sourceY: startPt.y,
      sourcePosition: toFlowPositionSide(startPt.side),
      targetX: endPt.x,
      targetY: endPt.y,
      targetPosition: toFlowPositionSide(endPt.side)
    })
    pathD = bPath
  } else {
    const dx = endPt.x - startPt.x
    const dy = endPt.y - startPt.y
    const isHorizontal = Math.abs(dx) >= Math.abs(dy)
    const cx1 = isHorizontal ? startPt.x + dx * 0.42 : startPt.x
    const cy1 = isHorizontal ? startPt.y : startPt.y + dy * 0.42
    const cx2 = isHorizontal ? endPt.x - dx * 0.42 : endPt.x
    const cy2 = isHorizontal ? endPt.y : endPt.y - dy * 0.42
    pathD = `M ${startPt.x} ${startPt.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${endPt.x} ${endPt.y}`
  }

  return {
    cfg,
    originX,
    originY,
    parentGeom,
    boxGeom,
    parentAnchor,
    boxAnchor,
    startPt,
    endPt,
    isParentLocked,
    isBoxLocked,
    canMoveParentEndpoint,
    parentPort,
    boxPort,
    absWaypoints,
    pathD
  }
}

function resolveEdgeEndpointWithSide(
  edge: DndEdge,
  which: 'source' | 'target',
  nodes: DndNode[],
  edges: DndEdge[],
  depth = 0,
  getLabelSize?: (edgeId: string) => { width: number; height: number } | undefined,
  borderOutsetPx = 0,
  hideSecrets = false,
  nodeById?: ReadonlyMap<string, DndNode>,
  edgeById?: ReadonlyMap<string, DndEdge>
): { x: number; y: number; side: PerimeterSide } {
  const endpointId = which === 'source' ? edge.source : edge.target
  const handleId = which === 'source' ? edge.sourceHandle : edge.targetHandle
  const explicitAnchor = which === 'source' ? edge.data?.sourceAnchor : edge.data?.targetAnchor
  const fallbackSide: PerimeterSide = which === 'source' ? 'right' : 'left'
  const loreSection = which === 'source' ? edge.data?.sourceLoreSection : edge.data?.targetLoreSection
  const findNode = (id: string) => (nodeById ? nodeById.get(id) : nodes.find((n) => n.id === id))
  const findEdge = (id: string) => (edgeById ? edgeById.get(id) : edges.find((e) => e.id === id))

  if (endpointId.startsWith('proxy-') && depth < 5) {
    const parentEdge = findEdge(endpointId.slice(6))
    if (!parentEdge) return { x: 0, y: 0, side: fallbackSide }
    const boxCfg = loreSection ? parentEdge.data?.loreCallouts?.[loreSection] : undefined
    if (
      loreSection &&
      boxCfg?.visible &&
      !(hideSecrets && (loreSection === 'dm' || parentEdge.data?.isHidden))
    ) {
      const loreGeom = buildEdgeLoreCalloutBorderGeometry(parentEdge, loreSection, nodes, edges, {
        hideSecrets,
        getLabelSize,
        depth: depth + 1,
        nodeById,
        edgeById
      })
      if (loreGeom) {
        const { anchor } = resolveEffectiveEdgePerimeterAnchor({
          handleId,
          explicitAnchor,
          loreCalloutConfig: boxCfg,
          fallbackSide
        })
        return resolvePerimeterAnchorPoint(anchor, loreGeom, borderOutsetPx)
      }
    }
    const geom = buildEdgeProxyBorderGeometry(parentEdge, nodes, edges, {
      hideSecrets,
      getLabelSize,
      depth: depth + 1,
      nodeById,
      edgeById
    })
    const { anchor } = resolveEffectiveEdgePerimeterAnchor({
      handleId,
      explicitAnchor,
      edgeLabelData: parentEdge.data,
      fallbackSide
    })
    return resolvePerimeterAnchorPoint(anchor, geom, borderOutsetPx)
  }

  const parsedLore = parseLoreNodeId(endpointId)
  if (parsedLore) {
    if (isEdgeProxyParentId(parsedLore.parentId) && depth < 5) {
      const parentEdge = findEdge(getEdgeIdFromProxyParentId(parsedLore.parentId))
      const boxCfg = parentEdge?.data?.loreCallouts?.[parsedLore.section]
      if (parentEdge && boxCfg && !(hideSecrets && parsedLore.section === 'dm')) {
        const loreGeom = buildEdgeLoreCalloutBorderGeometry(
          parentEdge,
          parsedLore.section,
          nodes,
          edges,
          { hideSecrets, getLabelSize, depth: depth + 1, nodeById, edgeById }
        )
        if (loreGeom) {
          const { anchor } = resolveEffectiveEdgePerimeterAnchor({
            handleId,
            explicitAnchor,
            loreCalloutConfig: boxCfg,
            fallbackSide
          })
          return resolvePerimeterAnchorPoint(anchor, loreGeom, borderOutsetPx)
        }
      }
      return { x: 0, y: 0, side: fallbackSide }
    }
    const parent = findNode(parsedLore.parentId)
    if (parent && !(hideSecrets && parsedLore.section === 'dm')) {
      const loreGeom = buildLoreCalloutBorderGeometry(parent, parsedLore.section)
      if (loreGeom) {
        const { anchor } = resolveEffectiveEdgePerimeterAnchor({
          handleId,
          explicitAnchor,
          loreCalloutConfig: parent.data?.loreCallouts?.[parsedLore.section],
          fallbackSide
        })
        return resolvePerimeterAnchorPoint(anchor, loreGeom, borderOutsetPx)
      }
    }
    return { x: 0, y: 0, side: fallbackSide }
  }

  const node = findNode(endpointId)
  if (!node) return { x: 0, y: 0, side: fallbackSide }

  const boxCfg = loreSection ? node.data?.loreCallouts?.[loreSection] : undefined
  if (loreSection && boxCfg?.visible && !(hideSecrets && loreSection === 'dm')) {
    const loreGeom = buildLoreCalloutBorderGeometry(node, loreSection)
    if (loreGeom) {
      const { anchor } = resolveEffectiveEdgePerimeterAnchor({
        handleId,
        explicitAnchor,
        loreCalloutConfig: boxCfg,
        fallbackSide
      })
      return resolvePerimeterAnchorPoint(anchor, loreGeom, borderOutsetPx)
    }
  }

  const geom = buildNodeBorderGeometry(node, edges)
  const { anchor } = resolveEffectiveEdgePerimeterAnchor({
    handleId,
    explicitAnchor,
    nodeData: node.data,
    fallbackSide
  })
  return resolvePerimeterAnchorPoint(anchor, geom, borderOutsetPx)
}

/**
 * Resolves the exact border endpoint coordinate `(x, y)` for either end (`source` or `target`) of an edge
 * so curve waypoint insertion and Sidebar default waypoint placement respect custom ports, label ports, and anchors.
 */
export function resolveEdgeEndpointPoint(
  edge: DndEdge,
  which: 'source' | 'target',
  nodes: DndNode[],
  edges: DndEdge[]
): { x: number; y: number } {
  const pt = resolveEdgeEndpointWithSide(edge, which, nodes, edges, 0, undefined, 0)
  return { x: pt.x, y: pt.y }
}

/**
 * Hit-tests `(flowX, flowY)` during an interactive edge-endpoint drag to determine whether the user is
 * sliding along the `currentAttachmentNodeId` or dragging onto a different connectable entity/group.
 * - Keeps attachment on `currentAttachmentNodeId` while near its border unless hovering directly inside another entity.
 * - Group regions match along their border/header band (`<= 28px`) so hollow group interiors never hijack member drags.
 */
export function findConnectableNodeAtPoint(
  flowX: number,
  flowY: number,
  nodes: DndNode[],
  edges: DndEdge[],
  options?: {
    currentAttachmentNodeId?: string
    disallowNodeId?: string
    hideSecrets?: boolean
  }
): DndNode | null {
  const hideSecrets = Boolean(options?.hideSecrets)
  const candidates = nodes.filter((n) => {
    if ((n.type as string) === 'edgeProxy') return false
    if (options?.disallowNodeId && n.id === options.disallowNodeId) return false
    if (hideSecrets && n.data?.isHidden) return false
    return true
  })

  // 1. Check non-group entity cards from frontmost (end of array) to backmost
  for (let i = candidates.length - 1; i >= 0; i--) {
    const n = candidates[i]
    if (n.type === 'groupRegion' || n.data?.isGroup) continue
    if (n.id === options?.currentAttachmentNodeId) continue
    const geom = buildNodeBorderGeometry(n, edges)
    const s = geom.scaleFactor || 1
    const cx = geom.positionAbsolute.x + geom.width / 2
    const cy = geom.positionAbsolute.y + geom.height / 2
    const halfW = (geom.width * s) / 2 + 12
    const halfH = (geom.height * s) / 2 + 12
    if (Math.abs(flowX - cx) <= halfW && Math.abs(flowY - cy) <= halfH) {
      return n
    }
  }

  // 2. If cursor is still reasonably near the current node's perimeter (<= 48px), stay on current node
  if (options?.currentAttachmentNodeId) {
    const current = candidates.find((n) => n.id === options.currentAttachmentNodeId)
    if (current) {
      const geom = buildNodeBorderGeometry(current, edges)
      const proj = projectPointToNodePerimeter(flowX, flowY, geom, { magneticSnap: false })
      if (Math.hypot(flowX - proj.x, flowY - proj.y) <= 48) {
        return current
      }
    }
  }

  // 3. Check Group Region containers along their perimeter band (<= 28px from group border)
  for (let i = candidates.length - 1; i >= 0; i--) {
    const n = candidates[i]
    if (n.type !== 'groupRegion' && !n.data?.isGroup) continue
    const geom = buildNodeBorderGeometry(n, edges)
    const proj = projectPointToNodePerimeter(flowX, flowY, geom, { magneticSnap: false })
    if (Math.hypot(flowX - proj.x, flowY - proj.y) <= 28) {
      return n
    }
  }

  // 4. Fallback to currentAttachmentNodeId so dragging into empty space still orbits the attached card smoothly
  if (options?.currentAttachmentNodeId) {
    const current = candidates.find((n) => n.id === options.currentAttachmentNodeId)
    if (current) return current
  }

  return null
}

/**
 * Collects `edgeId` and any descendant edge IDs whose endpoints transitively attach to `proxy-<edgeId>`
 * so reconnecting an endpoint can never create a cyclic edge-to-label loop.
 */
export function collectDescendantProxyEdgeIds(edgeId: string, edges: DndEdge[]): Set<string> {
  const blocked = new Set<string>([edgeId])
  let changed = true
  while (changed) {
    changed = false
    for (const e of edges) {
      if (blocked.has(e.id)) continue
      const srcBlocked = e.source.startsWith('proxy-') && blocked.has(e.source.slice(6))
      const tgtBlocked = e.target.startsWith('proxy-') && blocked.has(e.target.slice(6))
      if (srcBlocked || tgtBlocked) {
        blocked.add(e.id)
        changed = true
      }
    }
  }
  return blocked
}

export type ConnectableEndpointTarget =
  | { kind: 'node'; node: DndNode }
  | { kind: 'edge-label'; edge: DndEdge; proxyId: string }
  | {
      kind: 'lore-callout'
      loreId: string
      parentNode?: DndNode
      parentEdge?: DndEdge
      section: LoreSectionKey
    }

/**
 * Hit-tests `(flowX, flowY)` across Entity cards, Pinned Lore Callout Boxes (entities, groups, and edges),
 * Labeled Edge pills (`proxy-<edgeId>`), and Group borders while preventing cyclic self/descendant loops.
 */
export function findConnectableTargetAtPoint(
  flowX: number,
  flowY: number,
  nodes: DndNode[],
  edges: DndEdge[],
  options?: {
    currentAttachmentId?: string
    disallowId?: string
    draggingEdgeId?: string
    hideSecrets?: boolean
    isSubMap?: boolean
    getLabelSize?: (edgeId: string) => { width: number; height: number } | undefined
  }
): ConnectableEndpointTarget | null {
  const hideSecrets = Boolean(options?.hideSecrets)
  const isSubMap = Boolean(options?.isSubMap)
  const blockedEdgeIds = options?.draggingEdgeId
    ? collectDescendantProxyEdgeIds(options.draggingEdgeId, edges)
    : new Set<string>()
  const canonicalDisallowId = options?.disallowId
    ? resolveCanonicalEndpointId(options.disallowId)
    : undefined
  const candidates = nodes.filter((n) => {
    if ((n.type as string) === 'edgeProxy' || (n.type as string) === 'loreCallout') return false
    if (canonicalDisallowId && n.id === canonicalDisallowId) return false
    if (hideSecrets && n.data?.isHidden) return false
    return true
  })

  // 0a. Check visible Connection Lore Callout Boxes (`lore::proxy-<edgeId>::<section>`)
  for (let i = edges.length - 1; i >= 0; i--) {
    const edge = edges[i]
    if (!edge.data?.loreCallouts) continue
    if (hideSecrets && edge.data?.isHidden) continue
    if (blockedEdgeIds.has(edge.id)) continue
    const proxyId = `proxy-${edge.id}`
    if (canonicalDisallowId === proxyId) continue
    for (let sIdx = LORE_EDGE_SECTIONS.length - 1; sIdx >= 0; sIdx--) {
      const section = LORE_EDGE_SECTIONS[sIdx]
      if (!isEdgeLoreCalloutVisible(edge, section, hideSecrets)) continue
      const loreId = makeLoreNodeId(proxyId, section)
      if (loreId === options?.currentAttachmentId) continue
      const geom = buildEdgeLoreCalloutBorderGeometry(edge, section, nodes, edges, {
        hideSecrets,
        getLabelSize: options?.getLabelSize
      })
      if (!geom) continue
      const cx = geom.positionAbsolute.x + geom.width / 2
      const cy = geom.positionAbsolute.y + geom.height / 2
      if (
        Math.abs(flowX - cx) <= geom.width / 2 + 12 &&
        Math.abs(flowY - cy) <= geom.height / 2 + 12
      ) {
        return { kind: 'lore-callout', loreId, parentEdge: edge, section }
      }
    }
  }

  // 0b. Check visible Node/Group Pinned Lore Callout Boxes (excluding current lore host first so sliding works cleanly)
  for (let i = candidates.length - 1; i >= 0; i--) {
    const parent = candidates[i]
    if (!parent.data?.loreCallouts) continue
    for (let sIdx = ALL_LORE_SECTIONS.length - 1; sIdx >= 0; sIdx--) {
      const section = ALL_LORE_SECTIONS[sIdx]
      if (!isLoreCalloutVisible(parent, section, hideSecrets, isSubMap)) continue
      const loreId = makeLoreNodeId(parent.id, section)
      if (loreId === options?.currentAttachmentId) continue
      const geom = buildLoreCalloutBorderGeometry(parent, section)
      if (!geom) continue
      const cx = geom.positionAbsolute.x + geom.width / 2
      const cy = geom.positionAbsolute.y + geom.height / 2
      if (
        Math.abs(flowX - cx) <= geom.width / 2 + 12 &&
        Math.abs(flowY - cy) <= geom.height / 2 + 12
      ) {
        return { kind: 'lore-callout', loreId, parentNode: parent, section }
      }
    }
  }

  // 1. Check non-group entity cards (excluding current host first so sliding onto another card works cleanly)
  for (let i = candidates.length - 1; i >= 0; i--) {
    const n = candidates[i]
    if (n.type === 'groupRegion' || n.data?.isGroup) continue
    if (n.id === options?.currentAttachmentId) continue
    const geom = buildNodeBorderGeometry(n, edges)
    const s = geom.scaleFactor || 1
    const cx = geom.positionAbsolute.x + geom.width / 2
    const cy = geom.positionAbsolute.y + geom.height / 2
    const halfW = (geom.width * s) / 2 + 12
    const halfH = (geom.height * s) / 2 + 12
    if (Math.abs(flowX - cx) <= halfW && Math.abs(flowY - cy) <= halfH) {
      return { kind: 'node', node: n }
    }
  }

  // 2. Check visible edge label pills (`proxy-<edgeId>`)
  for (let i = edges.length - 1; i >= 0; i--) {
    const edge = edges[i]
    if (!edge.data?.label) continue
    if (hideSecrets && edge.data?.isHidden) continue
    if (blockedEdgeIds.has(edge.id)) continue
    const proxyId = `proxy-${edge.id}`
    if (options?.disallowId === proxyId || proxyId === options?.currentAttachmentId) continue
    const box = resolveEdgeLabelBox(edge, nodes, edges, {
      hideSecrets,
      getLabelSize: options?.getLabelSize
    })
    if (
      Math.abs(flowX - box.cx) <= box.width / 2 + 10 &&
      Math.abs(flowY - box.cy) <= box.height / 2 + 10
    ) {
      return { kind: 'edge-label', edge, proxyId }
    }
  }

  // 3. Check if still reasonably close to current attachment host (lore callout, entity, group, or label proxy)
  if (options?.currentAttachmentId) {
    const currentLore = parseLoreNodeId(options.currentAttachmentId)
    if (currentLore) {
      if (isEdgeProxyParentId(currentLore.parentId)) {
        const parentEdge = edges.find(
          (e) => e.id === getEdgeIdFromProxyParentId(currentLore.parentId)
        )
        if (
          parentEdge &&
          !blockedEdgeIds.has(parentEdge.id) &&
          !(hideSecrets && parentEdge.data?.isHidden) &&
          isEdgeLoreCalloutVisible(parentEdge, currentLore.section, hideSecrets)
        ) {
          const geom = buildEdgeLoreCalloutBorderGeometry(
            parentEdge,
            currentLore.section,
            nodes,
            edges,
            { hideSecrets, getLabelSize: options?.getLabelSize }
          )
          if (geom) {
            const proj = projectPointToNodePerimeter(flowX, flowY, geom, { magneticSnap: false })
            if (Math.hypot(flowX - proj.x, flowY - proj.y) <= 48) {
              return {
                kind: 'lore-callout',
                loreId: options.currentAttachmentId,
                parentEdge,
                section: currentLore.section
              }
            }
          }
        }
      } else {
        const parent = candidates.find((n) => n.id === currentLore.parentId)
        if (parent && isLoreCalloutVisible(parent, currentLore.section, hideSecrets, isSubMap)) {
          const geom = buildLoreCalloutBorderGeometry(parent, currentLore.section)
          if (geom) {
            const proj = projectPointToNodePerimeter(flowX, flowY, geom, { magneticSnap: false })
            if (Math.hypot(flowX - proj.x, flowY - proj.y) <= 48) {
              return {
                kind: 'lore-callout',
                loreId: options.currentAttachmentId,
                parentNode: parent,
                section: currentLore.section
              }
            }
          }
        }
      }
    } else if (options.currentAttachmentId.startsWith('proxy-')) {
      const parentEdge = edges.find((e) => e.id === options.currentAttachmentId!.slice(6))
      if (parentEdge && parentEdge.data?.label && !blockedEdgeIds.has(parentEdge.id)) {
        const geom = buildEdgeProxyBorderGeometry(parentEdge, nodes, edges, {
          hideSecrets,
          getLabelSize: options?.getLabelSize
        })
        const proj = projectPointToNodePerimeter(flowX, flowY, geom, { magneticSnap: false })
        if (Math.hypot(flowX - proj.x, flowY - proj.y) <= 44) {
          return { kind: 'edge-label', edge: parentEdge, proxyId: options.currentAttachmentId }
        }
      }
    } else {
      const current = candidates.find((n) => n.id === options.currentAttachmentId)
      if (current) {
        const geom = buildNodeBorderGeometry(current, edges)
        const proj = projectPointToNodePerimeter(flowX, flowY, geom, { magneticSnap: false })
        if (Math.hypot(flowX - proj.x, flowY - proj.y) <= 48) {
          return { kind: 'node', node: current }
        }
      }
    }
  }

  // 4. Check Group Region borders (hollow interior safe)
  for (let i = candidates.length - 1; i >= 0; i--) {
    const n = candidates[i]
    if (n.type !== 'groupRegion' && !n.data?.isGroup) continue
    const geom = buildNodeBorderGeometry(n, edges)
    const proj = projectPointToNodePerimeter(flowX, flowY, geom, { magneticSnap: false })
    if (Math.hypot(flowX - proj.x, flowY - proj.y) <= 28) {
      return { kind: 'node', node: n }
    }
  }

  // 5. Fallback to currentAttachmentId so dragging into open space smoothly orbits the current host
  if (options?.currentAttachmentId) {
    const currentLore = parseLoreNodeId(options.currentAttachmentId)
    if (currentLore) {
      if (isEdgeProxyParentId(currentLore.parentId)) {
        const parentEdge = edges.find(
          (e) => e.id === getEdgeIdFromProxyParentId(currentLore.parentId)
        )
        if (
          parentEdge &&
          !blockedEdgeIds.has(parentEdge.id) &&
          !(hideSecrets && parentEdge.data?.isHidden) &&
          isEdgeLoreCalloutVisible(parentEdge, currentLore.section, hideSecrets)
        ) {
          return {
            kind: 'lore-callout',
            loreId: options.currentAttachmentId,
            parentEdge,
            section: currentLore.section
          }
        }
      } else {
        const parent = candidates.find((n) => n.id === currentLore.parentId)
        if (parent && isLoreCalloutVisible(parent, currentLore.section, hideSecrets, isSubMap)) {
          return {
            kind: 'lore-callout',
            loreId: options.currentAttachmentId,
            parentNode: parent,
            section: currentLore.section
          }
        }
      }
    } else if (options.currentAttachmentId.startsWith('proxy-')) {
      const parentEdge = edges.find((e) => e.id === options.currentAttachmentId!.slice(6))
      if (parentEdge && parentEdge.data?.label && !blockedEdgeIds.has(parentEdge.id)) {
        return { kind: 'edge-label', edge: parentEdge, proxyId: options.currentAttachmentId }
      }
    } else {
      const current = candidates.find((n) => n.id === options.currentAttachmentId)
      if (current) return { kind: 'node', node: current }
    }
  }

  return null
}

export function isNodeEffectivelyLocked(
  node: DndNode,
  nodesOrMap: ReadonlyMap<string, DndNode> | readonly DndNode[]
): boolean {
  if (node.data?.isLocked) return true
  if (node.data?.groupId) {
    const parent = Array.isArray(nodesOrMap)
      ? nodesOrMap.find((n) => n.id === node.data.groupId)
      : (nodesOrMap as ReadonlyMap<string, DndNode>).get(node.data.groupId)
    if (parent?.data?.isLocked) return true
  }
  return false
}

export function computeGroupBoundsForMembers(
  members: DndNode[],
  options?: { headerPosition?: GroupHeaderPosition; hasSubBadges?: boolean }
): { x: number; y: number; width: number; height: number } | null {
  const validMembers = members.filter((m) => m.type !== 'groupRegion' && !m.data?.isGroup)
  if (validMembers.length === 0) return null

  const isBottomHeader = options?.headerPosition === 'bottom'
  const hasSubBadges = Boolean(options?.hasSubBadges)
  const padTop = isBottomHeader ? 32 : hasSubBadges ? 72 : 52
  const padX = 32
  const padBottom = isBottomHeader ? (hasSubBadges ? 76 : 56) : 32

  let minX = Number.POSITIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxRight = Number.NEGATIVE_INFINITY
  let maxBottom = Number.NEGATIVE_INFINITY

  for (const m of validMembers) {
    const { w, h } = resolveNodeSize(m)
    minX = Math.min(minX, m.position.x)
    minY = Math.min(minY, m.position.y)
    maxRight = Math.max(maxRight, m.position.x + w)
    maxBottom = Math.max(maxBottom, m.position.y + h)
  }

  return {
    x: Math.round(minX - padX),
    y: Math.round(minY - padTop),
    width: Math.max(240, Math.round(maxRight - minX + padX * 2)),
    height: Math.max(170, Math.round(maxBottom - minY + padTop + padBottom))
  }
}

function getNodeSize(n: DndNode): { w: number; h: number } {
  return resolveNodeSize(n)
}

export function alignSelectedNodes(
  nodes: DndNode[],
  mode: AlignMode
): Map<string, { x: number; y: number }> {
  const updates = new Map<string, { x: number; y: number }>()
  if (nodes.length < 2) return updates

  const rects = nodes.map((n) => {
    const { w, h } = getNodeSize(n)
    return {
      id: n.id,
      x: n.position.x,
      y: n.position.y,
      w,
      h,
      cx: n.position.x + w / 2,
      cy: n.position.y + h / 2,
      right: n.position.x + w,
      bottom: n.position.y + h
    }
  })

  if (mode === 'left') {
    const minLeft = Math.min(...rects.map((r) => r.x))
    rects.forEach((r) => updates.set(r.id, { x: Math.round(minLeft), y: r.y }))
  } else if (mode === 'right') {
    const maxRight = Math.max(...rects.map((r) => r.right))
    rects.forEach((r) => updates.set(r.id, { x: Math.round(maxRight - r.w), y: r.y }))
  } else if (mode === 'centerX') {
    const avgCx = rects.reduce((acc, r) => acc + r.cx, 0) / rects.length
    rects.forEach((r) => updates.set(r.id, { x: Math.round(avgCx - r.w / 2), y: r.y }))
  } else if (mode === 'top') {
    const minTop = Math.min(...rects.map((r) => r.y))
    rects.forEach((r) => updates.set(r.id, { x: r.x, y: Math.round(minTop) }))
  } else if (mode === 'bottom') {
    const maxBottom = Math.max(...rects.map((r) => r.bottom))
    rects.forEach((r) => updates.set(r.id, { x: r.x, y: Math.round(maxBottom - r.h) }))
  } else if (mode === 'middleY') {
    const avgCy = rects.reduce((acc, r) => acc + r.cy, 0) / rects.length
    rects.forEach((r) => updates.set(r.id, { x: r.x, y: Math.round(avgCy - r.h / 2) }))
  }

  return updates
}

export function distributeSelectedNodes(
  nodes: DndNode[],
  mode: DistributeMode
): Map<string, { x: number; y: number }> {
  const updates = new Map<string, { x: number; y: number }>()
  if (nodes.length < 3) return updates

  const rects = nodes.map((n) => {
    const { w, h } = getNodeSize(n)
    return {
      id: n.id,
      x: n.position.x,
      y: n.position.y,
      w,
      h,
      cx: n.position.x + w / 2,
      cy: n.position.y + h / 2
    }
  })

  if (mode === 'horizontal') {
    const sorted = [...rects].sort((a, b) => a.cx - b.cx)
    const firstCx = sorted[0].cx
    const lastCx = sorted[sorted.length - 1].cx
    const step = (lastCx - firstCx) / (sorted.length - 1)
    sorted.forEach((r, idx) => {
      const targetCx = firstCx + step * idx
      updates.set(r.id, { x: Math.round(targetCx - r.w / 2), y: r.y })
    })
  } else {
    const sorted = [...rects].sort((a, b) => a.cy - b.cy)
    const firstCy = sorted[0].cy
    const lastCy = sorted[sorted.length - 1].cy
    const step = (lastCy - firstCy) / (sorted.length - 1)
    sorted.forEach((r, idx) => {
      const targetCy = firstCy + step * idx
      updates.set(r.id, { x: r.x, y: Math.round(targetCy - r.h / 2) })
    })
  }

  return updates
}

export function tidySelectedNodesGrid(nodes: DndNode[]): Map<string, { x: number; y: number }> {
  const updates = new Map<string, { x: number; y: number }>()
  if (nodes.length < 2) return updates

  const sorted = [...nodes].sort((a, b) =>
    Math.abs(a.position.y - b.position.y) > 90
      ? a.position.y - b.position.y
      : a.position.x - b.position.x
  )

  const cols = Math.max(2, Math.ceil(Math.sqrt(sorted.length)))
  const startX = Math.min(...sorted.map((n) => n.position.x))
  const startY = Math.min(...sorted.map((n) => n.position.y))
  const colPitch = 288
  const rowPitch = 216

  sorted.forEach((n, idx) => {
    const col = idx % cols
    const row = Math.floor(idx / cols)
    updates.set(n.id, {
      x: Math.round((startX + col * colPitch) / 16) * 16,
      y: Math.round((startY + row * rowPitch) / 16) * 16
    })
  })

  return updates
}

export type LayerReorderDirection = 'front' | 'forward' | 'backward' | 'back'

export interface NodeStackBounds {
  canBringFront: boolean
  canSendBack: boolean
  tierCount: number
}

function isGroupTierNode(n: DndNode): boolean {
  return n.type === 'groupRegion' || Boolean(n.data?.isGroup)
}

export function doNodesOverlapOnCanvas(a: DndNode, b: DndNode): boolean {
  const { w: aw, h: ah } = resolveNodeSize(a)
  const { w: bw, h: bh } = resolveNodeSize(b)
  const margin = 1
  return (
    a.position.x + margin < b.position.x + bw &&
    a.position.x + aw - margin > b.position.x &&
    a.position.y + margin < b.position.y + bh &&
    a.position.y + ah - margin > b.position.y
  )
}

function computeTierStackBounds(tierList: DndNode[], targetIdSet: Set<string>): NodeStackBounds {
  let seenNonTarget = false
  let canSendBack = false
  for (let i = 0; i < tierList.length; i++) {
    if (targetIdSet.has(tierList[i].id)) {
      if (seenNonTarget) canSendBack = true
    } else {
      seenNonTarget = true
    }
  }

  let seenNonTargetFromTop = false
  let canBringFront = false
  for (let i = tierList.length - 1; i >= 0; i--) {
    if (targetIdSet.has(tierList[i].id)) {
      if (seenNonTargetFromTop) canBringFront = true
    } else {
      seenNonTargetFromTop = true
    }
  }

  return {
    canBringFront,
    canSendBack,
    tierCount: tierList.length
  }
}

/**
 * Evaluates whether the specified node(s) can move further forward/to-front or backward/to-back
 * within their respective z-index tier (`entity` vs `groupRegion`).
 */
export function getNodeStackBounds(nodes: DndNode[], nodeIds: string[]): NodeStackBounds {
  if (nodeIds.length === 0) {
    return { canBringFront: false, canSendBack: false, tierCount: 0 }
  }
  const idSet = new Set(nodeIds)
  const targets = nodes.filter((n) => idSet.has(n.id))
  if (targets.length === 0) {
    return { canBringFront: false, canSendBack: false, tierCount: 0 }
  }

  const hasGroupTarget = targets.some(isGroupTierNode)
  const hasEntityTarget = targets.some((n) => !isGroupTierNode(n))

  let canBringFront = false
  let canSendBack = false
  let tierCount = 0

  if (hasEntityTarget) {
    const entityTier = nodes.filter((n) => !isGroupTierNode(n))
    const b = computeTierStackBounds(entityTier, idSet)
    canBringFront = canBringFront || b.canBringFront
    canSendBack = canSendBack || b.canSendBack
    tierCount += b.tierCount
  }

  if (hasGroupTarget) {
    const groupTier = nodes.filter(isGroupTierNode)
    const b = computeTierStackBounds(groupTier, idSet)
    canBringFront = canBringFront || b.canBringFront
    canSendBack = canSendBack || b.canSendBack
    tierCount += b.tierCount
  }

  return { canBringFront, canSendBack, tierCount }
}

function reorderSingleTier(
  tierList: DndNode[],
  targetIdSet: Set<string>,
  direction: LayerReorderDirection
): DndNode[] {
  const selectedInTier = tierList.filter((n) => targetIdSet.has(n.id))
  const othersInTier = tierList.filter((n) => !targetIdSet.has(n.id))
  if (selectedInTier.length === 0 || othersInTier.length === 0) {
    return tierList
  }

  if (direction === 'front') {
    return [...othersInTier, ...selectedInTier]
  }

  if (direction === 'back') {
    return [...selectedInTier, ...othersInTier]
  }

  if (direction === 'backward') {
    // Overlap-smart step: if any lower-ranked peer overlaps any target card, move targets immediately
    // behind the topmost overlapping peer below them so 1 click visibly swaps stacked cards.
    let pivotNodeId: string | null = null
    for (let i = tierList.length - 1; i >= 0; i--) {
      const candidate = tierList[i]
      if (targetIdSet.has(candidate.id)) continue
      const overlapsHigherTarget = tierList
        .slice(i + 1)
        .some((above) => targetIdSet.has(above.id) && doNodesOverlapOnCanvas(candidate, above))
      if (overlapsHigherTarget) {
        pivotNodeId = candidate.id
        break
      }
    }

    if (pivotNodeId) {
      const pivotIdxInOthers = othersInTier.findIndex((n) => n.id === pivotNodeId)
      if (pivotIdxInOthers !== -1) {
        return [
          ...othersInTier.slice(0, pivotIdxInOthers),
          ...selectedInTier,
          ...othersInTier.slice(pivotIdxInOthers)
        ]
      }
    }

    // Fallback when no lower peer overlaps: step backward by 1 slot in tier order
    const next = [...tierList]
    for (let i = 1; i < next.length; i++) {
      if (targetIdSet.has(next[i].id) && !targetIdSet.has(next[i - 1].id)) {
        const tmp = next[i - 1]
        next[i - 1] = next[i]
        next[i] = tmp
      }
    }
    return next
  }

  // direction === 'forward'
  // Overlap-smart step: if any higher-ranked peer overlaps any target card, move targets immediately
  // in front of the lowest overlapping peer above them so 1 click visibly steps above the covering card.
  let pivotNodeId: string | null = null
  for (let i = 0; i < tierList.length; i++) {
    const candidate = tierList[i]
    if (targetIdSet.has(candidate.id)) continue
    const overlapsLowerTarget = tierList
      .slice(0, i)
      .some((below) => targetIdSet.has(below.id) && doNodesOverlapOnCanvas(candidate, below))
    if (overlapsLowerTarget) {
      pivotNodeId = candidate.id
      break
    }
  }

  if (pivotNodeId) {
    const pivotIdxInOthers = othersInTier.findIndex((n) => n.id === pivotNodeId)
    if (pivotIdxInOthers !== -1) {
      return [
        ...othersInTier.slice(0, pivotIdxInOthers + 1),
        ...selectedInTier,
        ...othersInTier.slice(pivotIdxInOthers + 1)
      ]
    }
  }

  // Fallback when no higher peer overlaps: step forward by 1 slot in tier order
  const next = [...tierList]
  for (let i = next.length - 2; i >= 0; i--) {
    if (targetIdSet.has(next[i].id) && !targetIdSet.has(next[i + 1].id)) {
      const tmp = next[i + 1]
      next[i + 1] = next[i]
      next[i] = tmp
    }
  }
  return next
}

/**
 * Reorders target nodes within their strict canvas tier (`entity` vs `groupRegion`) so entities
 * never cross into the group band and groups never cross into the entity or connection bands.
 */
export function reorderNodesByTier(
  nodes: DndNode[],
  nodeIds: string[],
  direction: LayerReorderDirection
): DndNode[] {
  if (nodeIds.length === 0 || nodes.length < 2) return nodes
  const targetIdSet = new Set(nodeIds)

  const groupIndices: number[] = []
  const entityIndices: number[] = []
  for (let i = 0; i < nodes.length; i++) {
    if (isGroupTierNode(nodes[i])) groupIndices.push(i)
    else entityIndices.push(i)
  }

  const nextNodes = [...nodes]

  if (groupIndices.some((idx) => targetIdSet.has(nodes[idx].id))) {
    const reorderedGroups = reorderSingleTier(
      groupIndices.map((idx) => nodes[idx]),
      targetIdSet,
      direction
    )
    groupIndices.forEach((slotIdx, k) => {
      nextNodes[slotIdx] = reorderedGroups[k]
    })
  }

  if (entityIndices.some((idx) => targetIdSet.has(nodes[idx].id))) {
    const reorderedEntities = reorderSingleTier(
      entityIndices.map((idx) => nodes[idx]),
      targetIdSet,
      direction
    )
    entityIndices.forEach((slotIdx, k) => {
      nextNodes[slotIdx] = reorderedEntities[k]
    })
  }

  return nextNodes
}

// ============================================================================
// DRAG SNAP / GRID STEP HELPERS & BACKGROUND HARMONIZATION
// ============================================================================

export const DRAG_SNAP_SIZES: readonly DragSnapSize[] = [4, 8, 16, 24, 32, 48]
export const DRAG_SNAP_OPTIONS: readonly DragSnapOption[] = [0, 4, 8, 16, 24, 32, 48]
export const DEFAULT_DRAG_SNAP_SIZE: DragSnapSize = 16
export const DRAG_SNAP_ENABLED_STORAGE_KEY = 'dcc:drag-snap-enabled'
export const DRAG_SNAP_SIZE_STORAGE_KEY = 'dcc:drag-snap-size'

export const DRAG_SNAP_LABELS: Record<DragSnapOption, { short: string; full: string }> = {
  0: { short: 'Free', full: 'Free (Smooth 1px)' },
  4: { short: '4px', full: '4px (Micro)' },
  8: { short: '8px', full: '8px (Fine)' },
  16: { short: '16px', full: '16px (Standard)' },
  24: { short: '24px', full: '24px (Medium)' },
  32: { short: '32px', full: '32px (Large)' },
  48: { short: '48px', full: '48px (Coarse)' }
}

export function sanitizeDragSnapSize(raw: unknown): DragSnapSize {
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number(raw) : NaN
  if ((DRAG_SNAP_SIZES as readonly number[]).includes(n)) {
    return n as DragSnapSize
  }
  return DEFAULT_DRAG_SNAP_SIZE
}

export function snapCoordinateToStep(
  value: number,
  enabled: boolean,
  stepSize: DragSnapSize
): number {
  if (!enabled || !Number.isFinite(stepSize) || stepSize <= 1) {
    return Math.round(value)
  }
  return Math.round(value / stepSize) * stepSize
}

/**
 * Computes the visual `<Background gap={...}>` for the active canvas theme so that:
 * - When grid snap is OFF (`Free`), each theme keeps its signature aesthetic spacing.
 * - When grid snap is ON, visible dots/lines use a clean integer multiple of `stepSize`
 *   (avoiding dense Moiré dot clutter at 4px/8px while ensuring snapped positions align with the grid).
 */
export function computeHarmonizedBackgroundGap(
  theme: CanvasTheme,
  snapEnabled: boolean,
  stepSize: DragSnapSize
): number {
  const themeDefaultGap =
    theme === 'arcane' ? 22 : theme === 'parchment' ? 32 : theme === 'corkboard' ? 24 : 16
  if (!snapEnabled) return themeDefaultGap

  if (stepSize === 4) {
    return theme === 'parchment' ? 32 : theme === 'corkboard' ? 24 : 16
  }
  if (stepSize === 8) {
    return theme === 'parchment' ? 32 : theme === 'corkboard' || theme === 'arcane' ? 24 : 16
  }
  if (stepSize === 16) {
    return theme === 'parchment' ? 32 : 16
  }
  return stepSize
}
