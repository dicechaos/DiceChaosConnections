import { CrossMapPortalLink, DndNode, SubMapDocument, SubMapLensColor } from '../types'

export const MAX_INLINE_PORTAL_CHIPS = 1

export interface PortalLinkBadgeInfo {
  id: string
  targetSubMapId: string
  targetNodeId?: string
  label: string
  targetMapTitle: string
  targetNodeLabel?: string
  isOvermap: boolean
  playerVisible: boolean
  dmOnly: boolean
  lensTag?: string
  lensColor?: SubMapLensColor
}

const ROW_SEP = '\u001e'
const FIELD_SEP = '\u001f'

const publicReachabilityCache = new WeakMap<
  Record<string, SubMapDocument>,
  WeakMap<ReadonlyArray<DndNode>, ReadonlySet<string>>
>()

function readNodeSubMapIds(node: DndNode): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  const rawArr = node.data?.subMapIds
  if (Array.isArray(rawArr)) {
    for (const id of rawArr) {
      if (typeof id === 'string' && id.trim() && !seen.has(id.trim())) {
        seen.add(id.trim())
        out.push(id.trim())
      }
    }
  }
  const legacy = node.data?.subMapId
  if (typeof legacy === 'string' && legacy.trim() && !seen.has(legacy.trim())) {
    out.unshift(legacy.trim())
  }
  return out
}

function getPublicAccessibleSubMapIds(
  rootNodes: ReadonlyArray<DndNode> | undefined,
  subMaps: Record<string, SubMapDocument>
): ReadonlySet<string> | null {
  if (!rootNodes) return null
  let byRoot = publicReachabilityCache.get(subMaps)
  if (!byRoot) {
    byRoot = new WeakMap()
    publicReachabilityCache.set(subMaps, byRoot)
  }
  const cached = byRoot.get(rootNodes)
  if (cached) return cached

  const reachable = new Set<string>()
  const queue: ReadonlyArray<DndNode>[] = [rootNodes]
  while (queue.length > 0) {
    const mapNodes = queue.shift()!
    for (const n of mapNodes) {
      if (n.data?.isHidden) continue
      for (const smId of readNodeSubMapIds(n)) {
        if (reachable.has(smId)) continue
        const sm = subMaps[smId]
        if (!sm || sm.playerVisible !== true) continue
        reachable.add(smId)
        queue.push(sm.nodes || [])
      }
    }
  }

  byRoot.set(rootNodes, reachable)
  return reachable
}

function sanitizeField(value: string | undefined): string {
  if (!value) return ''
  return value.replace(/[\u001e\u001f]/g, ' ').trim()
}

function resolveArrivalNodeLabel(
  nodes: ReadonlyArray<DndNode> | undefined,
  targetNodeId: string | undefined,
  hideSecrets: boolean
): string {
  if (!targetNodeId || !nodes || nodes.length === 0) return ''
  const hit = nodes.find((n) => n.id === targetNodeId)
  if (!hit) return ''
  if (hideSecrets && hit.data?.isHidden) return ''
  return sanitizeField(hit.data?.label)
}

/**
 * Produces a single primitive string summarizing visible cross-map portal links
 * so Zustand selectors stay Object.is-stable during 60fps pan, zoom, and drags.
 */
export function selectEncodedPortalLinks(params: {
  portalLinks?: ReadonlyArray<CrossMapPortalLink>
  subMaps: Record<string, SubMapDocument>
  rootNodes?: ReadonlyArray<DndNode>
  activeNodes?: ReadonlyArray<DndNode>
  isAtOvermap?: boolean
  isPlayerView: boolean
  campaignEdition: 'dm' | 'player'
}): string {
  const {
    portalLinks,
    subMaps,
    rootNodes,
    activeNodes,
    isAtOvermap = true,
    isPlayerView,
    campaignEdition
  } = params
  if (!portalLinks || portalLinks.length === 0) return ''

  const hide = isPlayerView || campaignEdition === 'player'
  const effectiveRootNodes = isAtOvermap ? activeNodes || rootNodes : rootNodes
  const publicAccessibleIds = hide ? getPublicAccessibleSubMapIds(effectiveRootNodes, subMaps) : null
  const out: string[] = []

  for (const p of portalLinks) {
    const tid = (p.targetSubMapId || '').trim()
    if (!tid) continue
    if (hide && p.dmOnly) continue

    const dmBit = p.dmOnly ? '1' : '0'
    const cleanId = sanitizeField(p.id)
    const cleanTargetNodeId = sanitizeField(p.targetNodeId)

    if (tid === '__overmap__') {
      const targetMapTitle = 'Overmap'
      const displayLabel = sanitizeField(p.label) || targetMapTitle
      const arrivalLabel = cleanTargetNodeId
        ? resolveArrivalNodeLabel(isAtOvermap ? activeNodes : rootNodes, cleanTargetNodeId, hide)
        : ''
      out.push(
        [
          cleanId,
          tid,
          cleanTargetNodeId,
          displayLabel,
          targetMapTitle,
          arrivalLabel,
          '1',
          '1',
          dmBit,
          '',
          ''
        ].join(FIELD_SEP)
      )
      continue
    }

    const sm = subMaps[tid]
    if (!sm || (hide && (!sm.playerVisible || (publicAccessibleIds && !publicAccessibleIds.has(tid))))) {
      continue
    }

    const targetMapTitle = sanitizeField(sm.title) || 'Sub-Map'
    const displayLabel = sanitizeField(p.label) || targetMapTitle
    const arrivalLabel = cleanTargetNodeId
      ? resolveArrivalNodeLabel(sm.nodes, cleanTargetNodeId, hide)
      : ''

    out.push(
      [
        cleanId,
        sanitizeField(tid),
        cleanTargetNodeId,
        displayLabel,
        targetMapTitle,
        arrivalLabel,
        '0',
        sm.playerVisible ? '1' : '0',
        dmBit,
        sanitizeField(sm.lensTag),
        sanitizeField(sm.lensColor)
      ].join(FIELD_SEP)
    )
  }

  return out.join(ROW_SEP)
}

export function decodePortalLinks(encoded: string): PortalLinkBadgeInfo[] {
  if (!encoded) return []
  return encoded.split(ROW_SEP).map((row) => {
    const [
      id = '',
      targetSubMapId = '',
      targetNodeId = '',
      label = '',
      targetMapTitle = '',
      targetNodeLabel = '',
      isOvermapBit = '0',
      playerVisibleBit = '1',
      dmOnlyBit = '0',
      lensTag = '',
      lensColor = ''
    ] = row.split(FIELD_SEP)
    const isOvermap = isOvermapBit === '1'
    const resolvedMapTitle = targetMapTitle || (isOvermap ? 'Overmap' : 'Sub-Map')
    return {
      id,
      targetSubMapId,
      ...(targetNodeId ? { targetNodeId } : {}),
      label: label || resolvedMapTitle,
      targetMapTitle: resolvedMapTitle,
      ...(targetNodeLabel ? { targetNodeLabel } : {}),
      isOvermap,
      playerVisible: playerVisibleBit === '1',
      dmOnly: dmOnlyBit === '1',
      ...(lensTag ? { lensTag } : {}),
      ...(lensColor ? { lensColor: lensColor as SubMapLensColor } : {})
    }
  })
}

export function dispatchWarpPortal(targetSubMapId: string, targetNodeId?: string): void {
  window.dispatchEvent(
    new CustomEvent('dcc:warp-portal', {
      detail: { targetSubMapId, targetNodeId }
    })
  )
}

export function dispatchRequestAddPortalLink(kind: 'node' | 'edge', id: string): void {
  window.dispatchEvent(
    new CustomEvent('dcc:request-add-portal-link', {
      detail: { kind, id }
    })
  )
}

export function formatPortalChipTitle(pl: PortalLinkBadgeInfo): string {
  const parts: string[] = []
  if (pl.dmOnly) {
    parts.push(`DM-Only Portal Shortcut to "${pl.label}"`)
  } else {
    parts.push(`Cross-map portal to "${pl.label}"`)
  }
  const meta: string[] = []
  if (!pl.isOvermap && pl.label.trim().toLowerCase() !== pl.targetMapTitle.trim().toLowerCase()) {
    meta.push(`→ ${pl.targetMapTitle}`)
  }
  if (pl.lensTag) {
    meta.push(`[${pl.lensTag}]`)
  }
  if (pl.targetNodeLabel) {
    meta.push(`arrives at ${pl.targetNodeLabel}`)
  }
  if (pl.dmOnly) {
    meta.push('hidden from players')
  } else if (!pl.playerVisible) {
    meta.push('Private DM Only')
  } else if (!pl.isOvermap) {
    meta.push('click to warp')
  } else {
    meta.push('Overmap · click to warp')
  }
  return meta.length > 0 ? `${parts[0]} (${meta.join(' · ')})` : parts[0]
}
