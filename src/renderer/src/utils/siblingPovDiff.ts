import { DiffStatus, DndEdge, DndNode, SubMapDocument, SubMapLensColor } from '../types'

export interface PovNodeDiff {
  nodeAId: string
  canonicalKey: string
  status: 'onlyInA' | 'diverged' | 'unchanged'
  nodeA: DndNode
  nodeB?: DndNode
  reasons: string[]
}

export interface PovEdgeDiff {
  edgeAId: string
  status: 'onlyInA' | 'diverged' | 'unchanged'
  edgeA: DndEdge
  edgeB?: DndEdge
  reasons: string[]
}

export interface SiblingPovComparisonResult {
  mapAId: string
  mapBId: string
  mapATitle: string
  mapBTitle: string
  mapALensTag?: string
  mapBLensTag?: string
  mapALensColor?: SubMapLensColor
  mapBLensColor?: SubMapLensColor
  nodeDiffByAId: Map<string, PovNodeDiff>
  edgeDiffByAId: Map<string, PovEdgeDiff>
  onlyInBNodes: DndNode[]
  onlyInBEdges: DndEdge[]
  stats: {
    divergedNodes: number
    onlyInANodes: number
    onlyInBNodes: number
    divergedEdges: number
    onlyInAEdges: number
    onlyInBEdges: number
  }
}

function norm(val?: string): string {
  return (val || '').trim().toLowerCase()
}

function resolveNodeCanonKey(n: DndNode): string {
  return n.data?.linkedEntityId || `label::${norm(n.data?.label)}::${norm(String(n.data?.entityType || ''))}`
}

function buildEdgeKey(
  e: DndEdge,
  canonByNodeId: Map<string, string>
): string {
  const srcKey = e.source.startsWith('proxy-')
    ? `proxy::${e.source.slice(6)}`
    : canonByNodeId.get(e.source) || e.source
  const tgtKey = e.target.startsWith('proxy-')
    ? `proxy::${e.target.slice(6)}`
    : canonByNodeId.get(e.target) || e.target
  return `${srcKey}->${tgtKey}`
}

export function computeSiblingPovDiff(
  mapA: SubMapDocument,
  mapB: SubMapDocument,
  options: { hideSecrets: boolean }
): SiblingPovComparisonResult {
  const { hideSecrets } = options
  const nodesA = (mapA.nodes || []).filter((n) => !hideSecrets || !n.data?.isHidden)
  const nodesB = (mapB.nodes || []).filter((n) => !hideSecrets || !n.data?.isHidden)
  const edgesA = (mapA.edges || []).filter((e) => !hideSecrets || !e.data?.isHidden)
  const edgesB = (mapB.edges || []).filter((e) => !hideSecrets || !e.data?.isHidden)

  const canonByAId = new Map<string, string>()
  const canonByBId = new Map<string, string>()
  const nodeBByKey = new Map<string, DndNode>()
  const nodeBById = new Map<string, DndNode>()

  for (const nb of nodesB) {
    const ck = resolveNodeCanonKey(nb)
    canonByBId.set(nb.id, ck)
    nodeBByKey.set(ck, nb)
    nodeBById.set(nb.id, nb)
  }

  // Match edges across A and B by canonical endpoint pair
  for (const na of nodesA) {
    canonByAId.set(na.id, resolveNodeCanonKey(na))
  }

  const edgeBByPair = new Map<string, DndEdge[]>()
  for (const eb of edgesB) {
    const k = buildEdgeKey(eb, canonByBId)
    const revK = `${k.split('->')[1]}->${k.split('->')[0]}`
    const bucket = edgeBByPair.get(k) || []
    bucket.push(eb)
    edgeBByPair.set(k, bucket)
    if (eb.data?.direction === 'bidirectional' || eb.data?.direction === 'none') {
      const rb = edgeBByPair.get(revK) || []
      rb.push(eb)
      edgeBByPair.set(revK, rb)
    }
  }

  const matchedEdgeBIds = new Set<string>()
  const edgeDiffByAId = new Map<string, PovEdgeDiff>()
  const incidentSummaryA = new Map<string, string[]>()
  const incidentSummaryB = new Map<string, string[]>()

  for (const ea of edgesA) {
    const keyA = buildEdgeKey(ea, canonByAId)
    const sA = canonByAId.get(ea.source)
    const tA = canonByAId.get(ea.target)
    if (sA) incidentSummaryA.set(sA, [...(incidentSummaryA.get(sA) || []), ea.data?.label || ''])
    if (tA) incidentSummaryA.set(tA, [...(incidentSummaryA.get(tA) || []), ea.data?.label || ''])

    const candidates = (edgeBByPair.get(keyA) || []).filter((c) => !matchedEdgeBIds.has(c.id))
    const matchB = candidates[0]
    if (!matchB) {
      edgeDiffByAId.set(ea.id, {
        edgeAId: ea.id,
        status: 'onlyInA',
        edgeA: ea,
        reasons: ['Only present in this POV']
      })
      continue
    }

    matchedEdgeBIds.add(matchB.id)
    const reasons: string[] = []
    if (norm(ea.data?.label) !== norm(matchB.data?.label)) {
      reasons.push(`Label: "${ea.data?.label || 'Unlabeled'}" vs "${matchB.data?.label || 'Unlabeled'}"`)
    }
    if (norm(ea.data?.metaVerb) !== norm(matchB.data?.metaVerb)) {
      reasons.push(`Meta-verb: ${ea.data?.metaVerb || 'none'} vs ${matchB.data?.metaVerb || 'none'}`)
    }
    if (norm(ea.data?.preset) !== norm(matchB.data?.preset) || norm(ea.data?.color) !== norm(matchB.data?.color)) {
      reasons.push('Relationship styling changed')
    }
    if (norm(ea.data?.publicNotes) !== norm(matchB.data?.publicNotes)) {
      reasons.push('Public details differ')
    }
    if (norm(ea.data?.rumorsNotes) !== norm(matchB.data?.rumorsNotes)) {
      reasons.push('Rumors differ')
    }
    if (norm(ea.data?.partyNotes) !== norm(matchB.data?.partyNotes)) {
      reasons.push('Party notes differ')
    }
    if (!hideSecrets && norm(ea.data?.dmNotes) !== norm(matchB.data?.dmNotes)) {
      reasons.push('DM secrets differ')
    }
    if (!hideSecrets && Boolean(ea.data?.isHidden) !== Boolean(matchB.data?.isHidden)) {
      reasons.push('Visibility differs')
    }

    edgeDiffByAId.set(ea.id, {
      edgeAId: ea.id,
      status: reasons.length > 0 ? 'diverged' : 'unchanged',
      edgeA: ea,
      edgeB: matchB,
      reasons
    })
  }

  for (const eb of edgesB) {
    const sB = canonByBId.get(eb.source)
    const tB = canonByBId.get(eb.target)
    if (sB) incidentSummaryB.set(sB, [...(incidentSummaryB.get(sB) || []), eb.data?.label || ''])
    if (tB) incidentSummaryB.set(tB, [...(incidentSummaryB.get(tB) || []), eb.data?.label || ''])
  }

  const matchedNodeBIds = new Set<string>()
  const nodeDiffByAId = new Map<string, PovNodeDiff>()

  for (const na of nodesA) {
    const ck = canonByAId.get(na.id) || resolveNodeCanonKey(na)
    const matchB = nodeBByKey.get(ck) || (na.data?.linkedEntityId ? undefined : nodeBById.get(na.id))
    if (!matchB) {
      nodeDiffByAId.set(na.id, {
        nodeAId: na.id,
        canonicalKey: ck,
        status: 'onlyInA',
        nodeA: na,
        reasons: ['Only present in this POV']
      })
      continue
    }

    matchedNodeBIds.add(matchB.id)
    const reasons: string[] = []
    if (norm(na.data?.povNotes) !== norm(matchB.data?.povNotes)) {
      reasons.push('POV notes differ')
    }
    if (norm(na.data?.rumorsNotes) !== norm(matchB.data?.rumorsNotes)) {
      reasons.push('Rumors differ')
    }
    if (!hideSecrets && Boolean(na.data?.isHidden) !== Boolean(matchB.data?.isHidden)) {
      reasons.push('Visibility differs')
    }
    const iconsA = [...(na.data?.statusIcons || [])].sort().join(',')
    const iconsB = [...(matchB.data?.statusIcons || [])].sort().join(',')
    if (iconsA !== iconsB) {
      reasons.push('Status icons differ')
    }
    const incA = [...(incidentSummaryA.get(ck) || [])].sort().join('|')
    const incB = [...(incidentSummaryB.get(ck) || [])].sort().join('|')
    if (incA !== incB) {
      reasons.push('Connected relationships differ')
    }

    nodeDiffByAId.set(na.id, {
      nodeAId: na.id,
      canonicalKey: ck,
      status: reasons.length > 0 ? 'diverged' : 'unchanged',
      nodeA: na,
      nodeB: matchB,
      reasons
    })
  }

  const onlyInBNodes = nodesB.filter((nb) => !matchedNodeBIds.has(nb.id))
  const onlyInBEdges = edgesB.filter((eb) => !matchedEdgeBIds.has(eb.id))

  let divergedNodes = 0
  let onlyInANodes = 0
  for (const d of nodeDiffByAId.values()) {
    if (d.status === 'diverged') divergedNodes++
    else if (d.status === 'onlyInA') onlyInANodes++
  }

  let divergedEdges = 0
  let onlyInAEdges = 0
  for (const d of edgeDiffByAId.values()) {
    if (d.status === 'diverged') divergedEdges++
    else if (d.status === 'onlyInA') onlyInAEdges++
  }

  return {
    mapAId: mapA.id,
    mapBId: mapB.id,
    mapATitle: mapA.title?.trim() || 'POV A',
    mapBTitle: mapB.title?.trim() || 'POV B',
    mapALensTag: mapA.lensTag,
    mapBLensTag: mapB.lensTag,
    mapALensColor: mapA.lensColor,
    mapBLensColor: mapB.lensColor,
    nodeDiffByAId,
    edgeDiffByAId,
    onlyInBNodes,
    onlyInBEdges,
    stats: {
      divergedNodes,
      onlyInANodes,
      onlyInBNodes: onlyInBNodes.length,
      divergedEdges,
      onlyInAEdges,
      onlyInBEdges: onlyInBEdges.length
    }
  }
}

export function diffStatusForPovNode(status?: PovNodeDiff['status']): DiffStatus {
  if (status === 'onlyInA') return 'added'
  if (status === 'diverged') return 'modified'
  return null
}

export function diffStatusForPovEdge(status?: PovEdgeDiff['status']): DiffStatus {
  if (status === 'onlyInA') return 'added'
  if (status === 'diverged') return 'modified'
  return null
}
