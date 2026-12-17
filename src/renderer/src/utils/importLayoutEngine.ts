import { CustomEntityType, DndEdge, DndNode, GroupTintKey, PerimeterSide } from '../types'
import { ImportDraft, ImportLayoutMode } from './dataImporters'
import { normalizeHexColor } from './colorUtils'
import { compressImageDataUrl } from './imageCompressor'

const ENTITY_CARD_W = 245
const ENTITY_CARD_H = 104
const ENTITY_GAP_X = 52
const ENTITY_GAP_Y = 50
const GROUP_PAD_X = 36
const GROUP_PAD_TOP = 76
const GROUP_PAD_BOTTOM = 36
const GROUP_GAP_X = 88
const GROUP_GAP_Y = 80

const BUILTIN_ENTITY_TYPES = new Set(['PC', 'NPC', 'Location', 'Item', 'Organization', 'Event'])

const CUSTOM_CATEGORY_PALETTE = [
  '#0ea5e9',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#f97316',
  '#eab308'
]

const GROUP_TINT_CYCLE: GroupTintKey[] = ['blue', 'emerald', 'gold', 'purple', 'amber', 'rose', 'slate']

const SIDE_HANDLE_MAP: Record<PerimeterSide, 't' | 'r' | 'b' | 'l'> = {
  top: 't',
  right: 'r',
  bottom: 'b',
  left: 'l'
}

function appendDistinctNote(existing?: string, incoming?: string): string | undefined {
  const cur = (existing || '').trim()
  const inc = (incoming || '').trim()
  if (!inc) return existing
  if (!cur) return inc
  if (cur.includes(inc)) return existing
  return `${cur}\n\n${inc}`
}

export async function compressDraftPortraits(draft: ImportDraft): Promise<ImportDraft> {
  if (typeof document === 'undefined') return draft
  const nextEntities = await Promise.all(
    draft.entities.map(async (ent) => {
      if (!ent.portraitDataUrl || !ent.portraitDataUrl.startsWith('data:image/')) return ent
      try {
        const compressed = await compressImageDataUrl(ent.portraitDataUrl, 320, 0.82)
        return { ...ent, portraitDataUrl: compressed }
      } catch {
        return ent
      }
    })
  )
  return { ...draft, entities: nextEntities }
}

export function resolveImportLayoutAndMerge(params: {
  draft: ImportDraft
  options: {
    mode: 'merge' | 'replace'
    layoutMode: ImportLayoutMode
    wrapGroups: boolean
    includeInlineWikiLinks: boolean
  }
  existingNodes: DndNode[]
  existingEdges: DndEdge[]
  existingCustomTypes: CustomEntityType[]
}): {
  nodes: DndNode[]
  edges: DndEdge[]
  customEntityTypes: CustomEntityType[]
  stats: {
    newEntities: number
    matchedEntities: number
    newGroups: number
    newEdges: number
    dmSecretCount: number
  }
  addedNodeIds: string[]
} {
  const { draft, options, existingNodes, existingEdges, existingCustomTypes } = params

  const workingExistingNodes: DndNode[] =
    options.mode === 'merge' ? existingNodes.map((n) => ({ ...n, data: { ...n.data } })) : []
  const workingExistingEdges: DndEdge[] = options.mode === 'merge' ? [...existingEdges] : []
  const nextCustomTypes: CustomEntityType[] = [...existingCustomTypes]

  const ensureCustomType = (typeName: string) => {
    const clean = typeName.trim()
    if (!clean || BUILTIN_ENTITY_TYPES.has(clean)) return
    if (nextCustomTypes.some((c) => c.label.toLowerCase() === clean.toLowerCase())) return
    nextCustomTypes.push({
      label: clean,
      color: CUSTOM_CATEGORY_PALETTE[nextCustomTypes.length % CUSTOM_CATEGORY_PALETTE.length],
      icon: 'Sparkles',
      archetype: 'character'
    })
  }

  // Index existing non-group entities for Name / Alias matching during Merge
  const existingByKey = new Map<string, DndNode>()
  if (options.mode === 'merge') {
    for (const n of workingExistingNodes) {
      if (n.type === 'groupRegion' || n.data?.isGroup) continue
      const lbl = (n.data?.label || '').trim().toLowerCase()
      if (lbl && !existingByKey.has(lbl)) existingByKey.set(lbl, n)
      for (const a of n.data?.aliases || []) {
        const ak = a.trim().toLowerCase()
        if (ak && !existingByKey.has(ak)) existingByKey.set(ak, n)
      }
    }
  }

  // Partition incoming entities into matched vs newly created
  const resolvedIdByTempId = new Map<string, string>()
  const newEntitiesDrafts = [] as typeof draft.entities
  let matchedCount = 0

  for (const ent of draft.entities) {
    ensureCustomType(ent.entityType)
    let matched: DndNode | undefined
    if (options.mode === 'merge') {
      matched =
        existingByKey.get(ent.label.trim().toLowerCase()) ||
        (ent.aliases || []).map((a) => existingByKey.get(a.trim().toLowerCase())).find(Boolean)
    }

    if (matched) {
      matchedCount++
      resolvedIdByTempId.set(ent.tempId, matched.id)

      const mergedAliases = Array.from(
        new Set([...(matched.data.aliases || []), ...(ent.aliases || [])])
      )
      const mergedTags = Array.from(new Set([...(matched.data.tags || []), ...(ent.tags || [])]))
      const mergedDndFields =
        matched.data.dndFields || ent.dndFields
          ? { ...(ent.dndFields || {}), ...(matched.data.dndFields || {}) }
          : undefined

      matched.data = {
        ...matched.data,
        aliases: mergedAliases.length > 0 ? mergedAliases : undefined,
        tags: mergedTags.length > 0 ? mergedTags : undefined,
        publicNotes: appendDistinctNote(matched.data.publicNotes ?? matched.data.description, ent.publicNotes),
        partyNotes: appendDistinctNote(matched.data.partyNotes, ent.partyNotes),
        dmNotes: appendDistinctNote(matched.data.dmNotes, ent.dmNotes),
        stats: matched.data.stats || ent.stats,
        dndFields: mergedDndFields,
        portrait: matched.data.portrait || ent.portraitDataUrl
      }
    } else {
      newEntitiesDrafts.push(ent)
    }
  }

  // Filter active edges (respecting inline Wiki-Link toggle) & drop self-loops
  const activeEdgeDrafts = draft.edges.filter((ed) => {
    if (ed.inferredFromWikiLink && !options.includeInlineWikiLinks) return false
    const srcId = resolvedIdByTempId.get(ed.sourceTempId) || ed.sourceTempId
    const tgtId = resolvedIdByTempId.get(ed.targetTempId) || ed.targetTempId
    return srcId !== tgtId
  })

  // Compute safe open-space offset when merging into an existing canvas
  let existingAnchorX = 80
  let existingAnchorY = 80
  if (options.mode === 'merge' && workingExistingNodes.length > 0) {
    let maxRight = -Infinity
    let minTop = Infinity
    for (const n of workingExistingNodes) {
      const w =
        n.type === 'groupRegion' || n.data?.isGroup
          ? n.data.groupWidth || 360
          : n.data.entityWidth || 245
      maxRight = Math.max(maxRight, n.position.x + w)
      minTop = Math.min(minTop, n.position.y)
    }
    if (Number.isFinite(maxRight)) existingAnchorX = Math.round(maxRight + 140)
    if (Number.isFinite(minTop)) existingAnchorY = Math.round(minTop)
  }

  const createdNodes: DndNode[] = []
  const createdGroups: DndNode[] = []
  const addedNodeIds: string[] = []

  const effectiveLayout: ImportLayoutMode =
    options.layoutMode === 'preserve' && draft.sourceKind !== 'canvas'
      ? 'clusters'
      : options.layoutMode

  const makeEntityNode = (
    ent: (typeof draft.entities)[number],
    x: number,
    y: number,
    w: number,
    h: number,
    groupId?: string
  ): DndNode => {
    const id = crypto.randomUUID()
    resolvedIdByTempId.set(ent.tempId, id)
    addedNodeIds.push(id)
    return {
      id,
      type: 'entity',
      position: { x: Math.round(x), y: Math.round(y) },
      data: {
        label: ent.label,
        entityType: ent.entityType || 'NPC',
        ...(ent.aliases?.length ? { aliases: ent.aliases } : {}),
        ...(ent.tags?.length ? { tags: ent.tags } : {}),
        ...(ent.statusIcons?.length ? { statusIcons: ent.statusIcons } : {}),
        ...(ent.publicNotes ? { publicNotes: ent.publicNotes } : {}),
        ...(ent.partyNotes ? { partyNotes: ent.partyNotes } : {}),
        ...(ent.dmNotes ? { dmNotes: ent.dmNotes } : {}),
        ...(ent.stats ? { stats: ent.stats } : {}),
        ...(ent.dndFields ? { dndFields: ent.dndFields } : {}),
        ...(ent.isHidden ? { isHidden: true } : {}),
        ...(ent.isPlayerCreated ? { isPlayerCreated: true } : {}),
        ...(ent.bgColor ? { bgColor: ent.bgColor } : {}),
        ...(ent.portraitDataUrl ? { portrait: ent.portraitDataUrl, portraitMode: 'token' } : {}),
        ...(w !== ENTITY_CARD_W ? { entityWidth: Math.round(w) } : {}),
        ...(h > ENTITY_CARD_H ? { entityHeight: Math.round(h) } : {}),
        ...(groupId ? { groupId } : {})
      }
    }
  }

  if (effectiveLayout === 'preserve') {
    let minX = Infinity
    let minY = Infinity
    for (const g of draft.groups) {
      if (typeof g.x === 'number') minX = Math.min(minX, g.x)
      if (typeof g.y === 'number') minY = Math.min(minY, g.y)
    }
    for (const e of newEntitiesDrafts) {
      if (typeof e.x === 'number') minX = Math.min(minX, e.x)
      if (typeof e.y === 'number') minY = Math.min(minY, e.y)
    }
    const shiftX = Number.isFinite(minX) ? existingAnchorX - minX : existingAnchorX
    const shiftY = Number.isFinite(minY) ? existingAnchorY - minY : existingAnchorY

    const groupByLabel = new Map<string, DndNode>()
    if (options.wrapGroups) {
      draft.groups.forEach((g, idx) => {
        const gid = crypto.randomUUID()
        addedNodeIds.push(gid)
        const grpNode: DndNode = {
          id: gid,
          type: 'groupRegion',
          position: { x: Math.round((g.x || 0) + shiftX), y: Math.round((g.y || 0) + shiftY) },
          zIndex: -10,
          data: {
            label: g.label,
            entityType: 'Organization',
            isGroup: true,
            groupShape: 'rounded',
            groupColor: g.groupColor || GROUP_TINT_CYCLE[idx % GROUP_TINT_CYCLE.length],
            ...(g.groupCustomColor ? { groupCustomColor: g.groupCustomColor } : {}),
            groupWidth: Math.max(220, Math.round(g.width || 360)),
            groupHeight: Math.max(150, Math.round(g.height || 240))
          }
        }
        groupByLabel.set(g.label.toLowerCase(), grpNode)
        createdGroups.push(grpNode)
      })
    }

    for (const ent of newEntitiesDrafts) {
      const grp = ent.groupName ? groupByLabel.get(ent.groupName.toLowerCase()) : undefined
      createdNodes.push(
        makeEntityNode(
          ent,
          (ent.x || 0) + shiftX,
          (ent.y || 0) + shiftY,
          ent.width || ENTITY_CARD_W,
          ent.height || ENTITY_CARD_H,
          grp?.id
        )
      )
    }
  } else if (effectiveLayout === 'layered') {
    // Cycle-safe topological layering left-to-right
    const inDegree = new Map<string, number>()
    const adj = new Map<string, string[]>()
    for (const ent of newEntitiesDrafts) {
      inDegree.set(ent.tempId, 0)
      adj.set(ent.tempId, [])
    }
    for (const ed of activeEdgeDrafts) {
      if (inDegree.has(ed.sourceTempId) && inDegree.has(ed.targetTempId)) {
        adj.get(ed.sourceTempId)!.push(ed.targetTempId)
        inDegree.set(ed.targetTempId, (inDegree.get(ed.targetTempId) || 0) + 1)
      }
    }

    const layerOf = new Map<string, number>()
    const remaining = new Set(newEntitiesDrafts.map((e) => e.tempId))
    let currentLayer = 0

    while (remaining.size > 0) {
      let roots = Array.from(remaining).filter((id) => (inDegree.get(id) || 0) <= 0)
      if (roots.length === 0) {
        // Break cycles cleanly by minimum remaining in-degree
        roots = [
          Array.from(remaining).sort((a, b) => (inDegree.get(a) || 0) - (inDegree.get(b) || 0))[0]
        ]
      }
      for (const r of roots) {
        remaining.delete(r)
        layerOf.set(r, currentLayer)
      }
      for (const r of roots) {
        for (const nxt of adj.get(r) || []) {
          inDegree.set(nxt, Math.max(0, (inDegree.get(nxt) || 0) - 1))
        }
      }
      currentLayer++
    }

    const columns = new Map<number, typeof newEntitiesDrafts>()
    for (const ent of newEntitiesDrafts) {
      const l = layerOf.get(ent.tempId) || 0
      if (!columns.has(l)) columns.set(l, [])
      columns.get(l)!.push(ent)
    }

    const colStrideX = ENTITY_CARD_W + 95
    const rowStrideY = ENTITY_CARD_H + 56
    for (const [colIdx, colItems] of Array.from(columns.entries()).sort((a, b) => a[0] - b[0])) {
      colItems.forEach((ent, rowIdx) => {
        createdNodes.push(
          makeEntityNode(
            ent,
            existingAnchorX + colIdx * colStrideX,
            existingAnchorY + rowIdx * rowStrideY,
            ENTITY_CARD_W,
            ENTITY_CARD_H
          )
        )
      })
    }
  } else if (effectiveLayout === 'grid' || (!options.wrapGroups && effectiveLayout === 'clusters')) {
    const sorted = [...newEntitiesDrafts].sort(
      (a, b) => a.entityType.localeCompare(b.entityType) || a.label.localeCompare(b.label)
    )
    const cols = Math.max(2, Math.min(5, Math.ceil(Math.sqrt(sorted.length || 1))))
    const strideX = ENTITY_CARD_W + ENTITY_GAP_X
    const strideY = ENTITY_CARD_H + ENTITY_GAP_Y
    sorted.forEach((ent, idx) => {
      const col = idx % cols
      const row = Math.floor(idx / cols)
      createdNodes.push(
        makeEntityNode(
          ent,
          existingAnchorX + col * strideX,
          existingAnchorY + row * strideY,
          ENTITY_CARD_W,
          ENTITY_CARD_H
        )
      )
    })
  } else {
    // 'clusters' with wrapGroups = true (default rich tabletop clustering)
    const buckets = new Map<string, typeof newEntitiesDrafts>()
    const ungrouped: typeof newEntitiesDrafts = []
    for (const ent of newEntitiesDrafts) {
      if (ent.groupName) {
        const key = ent.groupName.trim()
        if (!buckets.has(key)) buckets.set(key, [])
        buckets.get(key)!.push(ent)
      } else {
        ungrouped.push(ent)
      }
    }

    const bucketList = Array.from(buckets.entries())
    const wrapColLimit = bucketList.length >= 4 ? 2 : Math.max(1, bucketList.length)
    let cursorX = existingAnchorX
    let cursorY = existingAnchorY
    let rowMaxH = 0
    let colIdx = 0

    bucketList.forEach(([groupLabel, members], idx) => {
      const cols = members.length <= 1 ? 1 : members.length <= 4 ? 2 : 3
      const rows = Math.ceil(members.length / cols)
      const innerW = cols * ENTITY_CARD_W + Math.max(0, cols - 1) * ENTITY_GAP_X
      const innerH = rows * ENTITY_CARD_H + Math.max(0, rows - 1) * ENTITY_GAP_Y
      const groupW = GROUP_PAD_X * 2 + innerW
      const groupH = GROUP_PAD_TOP + innerH + GROUP_PAD_BOTTOM

      const matchedGroupDraft = draft.groups.find(
        (g) => g.label.toLowerCase() === groupLabel.toLowerCase()
      )
      const gid = crypto.randomUUID()
      addedNodeIds.push(gid)
      createdGroups.push({
        id: gid,
        type: 'groupRegion',
        position: { x: Math.round(cursorX), y: Math.round(cursorY) },
        zIndex: -10,
        data: {
          label: groupLabel,
          entityType: 'Organization',
          isGroup: true,
          groupShape: 'rounded',
          groupColor:
            matchedGroupDraft?.groupColor || GROUP_TINT_CYCLE[idx % GROUP_TINT_CYCLE.length],
          ...(matchedGroupDraft?.groupCustomColor
            ? { groupCustomColor: matchedGroupDraft.groupCustomColor }
            : {}),
          groupWidth: Math.round(groupW),
          groupHeight: Math.round(groupH)
        }
      })

      members.forEach((ent, mIdx) => {
        const mc = mIdx % cols
        const mr = Math.floor(mIdx / cols)
        const mx = cursorX + GROUP_PAD_X + mc * (ENTITY_CARD_W + ENTITY_GAP_X)
        const my = cursorY + GROUP_PAD_TOP + mr * (ENTITY_CARD_H + ENTITY_GAP_Y)
        createdNodes.push(makeEntityNode(ent, mx, my, ENTITY_CARD_W, ENTITY_CARD_H, gid))
      })

      rowMaxH = Math.max(rowMaxH, groupH)
      colIdx++
      if (colIdx >= wrapColLimit) {
        colIdx = 0
        cursorX = existingAnchorX
        cursorY += rowMaxH + GROUP_GAP_Y
        rowMaxH = 0
      } else {
        cursorX += groupW + GROUP_GAP_X
      }
    })

    if (ungrouped.length > 0) {
      const startY = rowMaxH > 0 ? cursorY + rowMaxH + GROUP_GAP_Y : cursorY
      const cols = Math.max(2, Math.min(4, Math.ceil(Math.sqrt(ungrouped.length))))
      const strideX = ENTITY_CARD_W + ENTITY_GAP_X
      const strideY = ENTITY_CARD_H + ENTITY_GAP_Y
      ungrouped.forEach((ent, idx) => {
        createdNodes.push(
          makeEntityNode(
            ent,
            existingAnchorX + (idx % cols) * strideX,
            startY + Math.floor(idx / cols) * strideY,
            ENTITY_CARD_W,
            ENTITY_CARD_H
          )
        )
      })
    }
  }

  // Build deduplicated edges
  const existingEdgeSignatures = new Set(
    workingExistingEdges.map(
      (e) => `${e.source}->${e.target}:${(e.data?.label || '').trim().toLowerCase()}`
    )
  )
  const createdEdges: DndEdge[] = []
  const hiddenIds = new Set(
    [...workingExistingNodes, ...createdNodes].filter((n) => n.data?.isHidden).map((n) => n.id)
  )

  for (const ed of activeEdgeDrafts) {
    const source = resolvedIdByTempId.get(ed.sourceTempId)
    const target = resolvedIdByTempId.get(ed.targetTempId)
    if (!source || !target || source === target) continue
    const sig = `${source}->${target}:${(ed.label || '').trim().toLowerCase()}`
    if (existingEdgeSignatures.has(sig)) continue
    existingEdgeSignatures.add(sig)

    const isHidden =
      Boolean(ed.isHidden) || hiddenIds.has(source) || hiddenIds.has(target)
    const defaultSourceHandle =
      ed.sourceSide ? SIDE_HANDLE_MAP[ed.sourceSide] : effectiveLayout === 'layered' ? 'r' : undefined
    const defaultTargetHandle =
      ed.targetSide ? SIDE_HANDLE_MAP[ed.targetSide] : effectiveLayout === 'layered' ? 'l' : undefined

    createdEdges.push({
      id: crypto.randomUUID(),
      source,
      target,
      type: 'dndEdge',
      ...(defaultSourceHandle ? { sourceHandle: defaultSourceHandle } : {}),
      ...(defaultTargetHandle ? { targetHandle: defaultTargetHandle } : {}),
      data: {
        ...(ed.label ? { label: ed.label } : {}),
        direction: ed.direction || 'forward',
        lineStyle: ed.lineStyle || (isHidden ? 'dashed' : 'solid'),
        color: normalizeHexColor(ed.color) || (isHidden ? '#f59e0b' : '#3b82f6'),
        thickness: 2,
        ...(ed.publicNotes ? { publicNotes: ed.publicNotes } : {}),
        ...(ed.partyNotes ? { partyNotes: ed.partyNotes } : {}),
        ...(ed.dmNotes ? { dmNotes: ed.dmNotes } : {}),
        ...(isHidden ? { isHidden: true } : {})
      }
    })
  }

  const dmSecretCount = draft.entities.filter((e) => e.isHidden || Boolean(e.dmNotes?.trim())).length

  return {
    nodes: [...workingExistingNodes, ...createdGroups, ...createdNodes],
    edges: [...workingExistingEdges, ...createdEdges],
    customEntityTypes: nextCustomTypes,
    stats: {
      newEntities: newEntitiesDrafts.length,
      matchedEntities: matchedCount,
      newGroups: createdGroups.length,
      newEdges: createdEdges.length,
      dmSecretCount
    },
    addedNodeIds
  }
}
