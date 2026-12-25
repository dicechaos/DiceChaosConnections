import { CameraBookmark, CampaignSnapshot, DndNode, MapStackFrame } from '../types'
import { resolveNodeSize } from './graphPipeline'
import {
  ALL_LORE_SECTIONS,
  getEdgeLoreSectionText,
  getLoreSectionText,
  LORE_EDGE_SECTIONS,
  resolveLoreCalloutDimensions
} from './loreCalloutUtils'
import { collectAccessibleMaps, getNodeSubMapIds, MaterializedCampaignGraphs } from './subMapPipeline'
import { parseWikiToken } from './wikiLinks'

export type HealthIssueSeverity = 'error' | 'warning' | 'info'
export type HealthIssueCategory =
  | 'spoiler'
  | 'wikilink'
  | 'dangling'
  | 'overlap'
  | 'crowding'
  | 'empty-lore'

export interface CampaignHealthIssue {
  id: string
  severity: HealthIssueSeverity
  category: HealthIssueCategory
  title: string
  detail: string
  mapId: string | null
  mapLabel: string
  mapPath: MapStackFrame[]
  nodeId?: string
  edgeId?: string
}

export interface CampaignHealthReport {
  mapsScanned: number
  errorCount: number
  warningCount: number
  infoCount: number
  issues: CampaignHealthIssue[]
}

const WIKI_LINK_REGEX = /\[\[([^\]]+)\]\]/g

function extractWikiTargets(text?: string): string[] {
  if (!text) return []
  const targets: string[] = []
  let match: RegExpExecArray | null
  WIKI_LINK_REGEX.lastIndex = 0
  while ((match = WIKI_LINK_REGEX.exec(text)) !== null) {
    const { targetQuery } = parseWikiToken(match[1])
    if (targetQuery.trim()) targets.push(targetQuery.trim())
  }
  return targets
}

function rectsOverlapArea(
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number }
): number {
  const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)
  const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)
  if (ox <= 0 || oy <= 0) return 0
  return ox * oy
}

function findMatchingTerms(text: string | undefined, terms: ReadonlyArray<string>): string[] {
  if (!text || terms.length === 0) return []
  const lower = text.toLowerCase()
  const matched: string[] = []
  for (const term of terms) {
    if (lower.includes(term.toLowerCase())) matched.push(term)
  }
  return matched
}

export function runCampaignHealthAudit(input: {
  graphs: MaterializedCampaignGraphs
  campaignTitle: string
  snapshots: CampaignSnapshot[]
  cameraBookmarks: CameraBookmark[]
  spoilerWatchlist: string[]
}): CampaignHealthReport {
  const { graphs, campaignTitle, snapshots, cameraBookmarks, spoilerWatchlist } = input
  const issues: CampaignHealthIssue[] = []
  let nextIdx = 1
  const push = (issue: Omit<CampaignHealthIssue, 'id'>) => {
    issues.push({ ...issue, id: `health-${nextIdx++}` })
  }

  const allMaps = collectAccessibleMaps(graphs, false)
  const publicMaps = collectAccessibleMaps(graphs, true)
  const reachableSubMapIds = new Set<string>()
  for (const m of allMaps) {
    if (m.mapId) reachableSubMapIds.add(m.mapId)
  }
  const publicMapIds = new Set<string>(['__overmap__'])
  for (const pm of publicMaps) {
    if (pm.mapId) publicMapIds.add(pm.mapId)
  }

  // Flag orphaned / unreachable sub-map documents left in `graphs.subMaps`
  for (const [smId, smDoc] of Object.entries(graphs.subMaps || {})) {
    if (reachableSubMapIds.has(smId)) continue
    push({
      severity: 'warning',
      category: 'dangling',
      title: `Orphaned sub-map: "${smDoc?.title?.trim() || smId}"`,
      detail: `Sub-map "${smId}" has no reachable owner card from the Overmap and cannot be opened normally.`,
      mapId: null,
      mapLabel: 'Overmap',
      mapPath: []
    })
  }

  const cleanTerms = spoilerWatchlist.map((t) => t.trim()).filter(Boolean)

  // Global entity lookup for [[Wiki-Links]] and canonical IDs
  const validWikiKeys = new Set<string>()
  const allCanonicalNodeIds = new Set<string>()
  for (const m of allMaps) {
    for (const n of m.nodes) {
      allCanonicalNodeIds.add(n.id)
      const labelKey = (n.data?.label || '').trim().toLowerCase()
      if (labelKey) validWikiKeys.add(labelKey)
      for (const alias of n.data?.aliases || []) {
        const ak = alias.trim().toLowerCase()
        if (ak) validWikiKeys.add(ak)
      }
    }
  }

  // 1. DM Spoiler Watchlist Leaks across Player-Visible surfaces
  if (cleanTerms.length > 0) {
    for (const pm of publicMaps) {
      const mapTitle = pm.mapId ? graphs.subMaps[pm.mapId]?.title?.trim() || pm.mapLabel : 'Overmap'
      if (pm.mapId) {
        const smDoc = graphs.subMaps[pm.mapId]
        const metaMatches = [
          ...findMatchingTerms(smDoc?.title, cleanTerms),
          ...findMatchingTerms(smDoc?.lensTag, cleanTerms),
          ...findMatchingTerms(smDoc?.narratorSubtitle, cleanTerms)
        ]
        for (const term of new Set(metaMatches)) {
          push({
            severity: 'error',
            category: 'spoiler',
            title: `Spoiler term "${term}" in public sub-map title/lens/subtitle`,
            detail: `Visible to players on "${mapTitle}".`,
            mapId: pm.mapId,
            mapLabel: mapTitle,
            mapPath: pm.mapPath
          })
        }
      }

      for (const n of pm.nodes) {
        if (n.data?.isHidden) continue
        const publicTextBlob = [
          n.data?.label,
          ...(n.data?.aliases || []),
          ...(n.data?.tags || []),
          n.data?.publicNotes,
          n.data?.rumorsNotes,
          n.data?.partyNotes,
          n.data?.povNotes,
          n.data?.groupSubtitle,
          n.data?.dndFields?.classOrRole,
          n.data?.dndFields?.faction,
          n.data?.dndFields?.goal
        ]
          .filter(Boolean)
          .join(' \n ')
        for (const term of findMatchingTerms(publicTextBlob, cleanTerms)) {
          push({
            severity: 'error',
            category: 'spoiler',
            title: `Spoiler term "${term}" on public entity "${n.data?.label || n.id}"`,
            detail: `Found in player-visible text on "${mapTitle}".`,
            mapId: pm.mapId,
            mapLabel: mapTitle,
            mapPath: pm.mapPath,
            nodeId: n.id
          })
        }
      }

      for (const e of pm.edges) {
        if (e.data?.isHidden) continue
        const edgeBlob = [e.data?.label, e.data?.publicNotes, e.data?.rumorsNotes, e.data?.partyNotes]
          .filter(Boolean)
          .join(' \n ')
        for (const term of findMatchingTerms(edgeBlob, cleanTerms)) {
          push({
            severity: 'error',
            category: 'spoiler',
            title: `Spoiler term "${term}" on public connection "${e.data?.label || e.id}"`,
            detail: `Found in player-visible edge text on "${mapTitle}".`,
            mapId: pm.mapId,
            mapLabel: mapTitle,
            mapPath: pm.mapPath,
            edgeId: e.id
          })
        }
      }
    }

    for (const bm of cameraBookmarks) {
      if (bm.playerVisible === false) continue
      for (const term of findMatchingTerms(bm.label, cleanTerms)) {
        push({
          severity: 'error',
          category: 'spoiler',
          title: `Spoiler term "${term}" in public camera bookmark`,
          detail: `Bookmark "${bm.label}" is visible in Player View.`,
          mapId: null,
          mapLabel: campaignTitle || 'Overmap',
          mapPath: []
        })
      }
    }

    for (const snap of snapshots) {
      if (snap.playerVisible === false) continue
      const snapBlob = [snap.title, snap.summary].filter(Boolean).join(' \n ')
      for (const term of findMatchingTerms(snapBlob, cleanTerms)) {
        push({
          severity: 'error',
          category: 'spoiler',
          title: `Spoiler term "${term}" in public snapshot "${snap.title}"`,
          detail: `Snapshot metadata is visible to players.`,
          mapId: null,
          mapLabel: campaignTitle || 'Overmap',
          mapPath: []
        })
      }
      for (const sn of snap.nodes || []) {
        if (sn.data?.isHidden) continue
        const snBlob = [sn.data?.label, sn.data?.publicNotes, sn.data?.rumorsNotes, sn.data?.partyNotes]
          .filter(Boolean)
          .join(' \n ')
        for (const term of findMatchingTerms(snBlob, cleanTerms)) {
          push({
            severity: 'error',
            category: 'spoiler',
            title: `Spoiler term "${term}" in public snapshot node "${sn.data?.label || sn.id}"`,
            detail: `Visible inside snapshot "${snap.title}".`,
            mapId: null,
            mapLabel: campaignTitle || 'Overmap',
            mapPath: []
          })
        }
      }
    }
  }

  // Per-map structural, link, overlap, crowding & lore checks
  for (const mapEntry of allMaps) {
    const mapTitle = mapEntry.mapId
      ? graphs.subMaps[mapEntry.mapId]?.title?.trim() || mapEntry.mapLabel
      : 'Overmap'
    const isMapPublic = mapEntry.playerVisible
    const localNodeById = new Map<string, DndNode>(mapEntry.nodes.map((n) => [n.id, n]))
    const localGroupIds = new Set(
      mapEntry.nodes
        .filter((n) => n.type === 'groupRegion' || n.data?.isGroup)
        .map((n) => n.id)
    )

    // 2. Broken [[Wiki-Links]], Dangling References, Empty Lore Boxes, Portals
    for (const n of mapEntry.nodes) {
      const noteSections: Array<['public' | 'rumors' | 'party' | 'dm' | 'pov', string | undefined]> = [
        ['public', n.data?.publicNotes ?? n.data?.description],
        ['rumors', n.data?.rumorsNotes],
        ['party', n.data?.partyNotes],
        ['dm', n.data?.dmNotes],
        ['pov', n.data?.povNotes]
      ]
      for (const [sec, text] of noteSections) {
        for (const target of extractWikiTargets(text)) {
          if (!validWikiKeys.has(target.toLowerCase())) {
            push({
              severity: 'warning',
              category: 'wikilink',
              title: `Broken [[${target}]] link`,
              detail: `In "${n.data?.label || n.id}" (${sec} notes) on ${mapTitle}.`,
              mapId: mapEntry.mapId,
              mapLabel: mapTitle,
              mapPath: mapEntry.mapPath,
              nodeId: n.id
            })
          }
        }
      }

      if (n.data?.linkedEntityId && !allCanonicalNodeIds.has(n.data.linkedEntityId)) {
        push({
          severity: 'error',
          category: 'dangling',
          title: `Dangling linked entity on "${n.data?.label || n.id}"`,
          detail: `Canonical ID "${n.data.linkedEntityId}" no longer exists.`,
          mapId: mapEntry.mapId,
          mapLabel: mapTitle,
          mapPath: mapEntry.mapPath,
          nodeId: n.id
        })
      }

      for (const smId of getNodeSubMapIds(n.data)) {
        if (!graphs.subMaps[smId]) {
          push({
            severity: 'error',
            category: 'dangling',
            title: `Missing nested map reference on "${n.data?.label || n.id}"`,
            detail: `Referenced sub-map "${smId}" is absent from campaign registry.`,
            mapId: mapEntry.mapId,
            mapLabel: mapTitle,
            mapPath: mapEntry.mapPath,
            nodeId: n.id
          })
        }
      }

      if (n.data?.groupId && !localGroupIds.has(n.data.groupId)) {
        push({
          severity: 'warning',
          category: 'dangling',
          title: `Missing parent group on "${n.data?.label || n.id}"`,
          detail: `Group "${n.data.groupId}" is missing on ${mapTitle}.`,
          mapId: mapEntry.mapId,
          mapLabel: mapTitle,
          mapPath: mapEntry.mapPath,
          nodeId: n.id
        })
      }

      // Portal checks
      if (n.type === 'portal' || n.data?.isPortal) {
        const targetSm = n.data?.portalTargetSubMapId?.trim()
        if (!targetSm || (targetSm !== '__overmap__' && !graphs.subMaps[targetSm])) {
          push({
            severity: 'error',
            category: 'dangling',
            title: `Portal node "${n.data?.label || n.id}" has invalid destination`,
            detail: `Target "${targetSm || '(empty)'}" does not exist.`,
            mapId: mapEntry.mapId,
            mapLabel: mapTitle,
            mapPath: mapEntry.mapPath,
            nodeId: n.id
          })
        } else if (
          isMapPublic &&
          !n.data?.isHidden &&
          !n.data?.portalDmOnly &&
          !publicMapIds.has(targetSm)
        ) {
          push({
            severity: 'warning',
            category: 'spoiler',
            title: `Public portal node targets a Private map`,
            detail: `"${n.data?.label || n.id}" will be hidden automatically in Player View.`,
            mapId: mapEntry.mapId,
            mapLabel: mapTitle,
            mapPath: mapEntry.mapPath,
            nodeId: n.id
          })
        }
      }

      for (const pl of n.data?.portalLinks || []) {
        if (pl.targetSubMapId !== '__overmap__' && !graphs.subMaps[pl.targetSubMapId]) {
          push({
            severity: 'error',
            category: 'dangling',
            title: `Broken portal chip on "${n.data?.label || n.id}"`,
            detail: `Target sub-map "${pl.targetSubMapId}" does not exist.`,
            mapId: mapEntry.mapId,
            mapLabel: mapTitle,
            mapPath: mapEntry.mapPath,
            nodeId: n.id
          })
        } else if (
          isMapPublic &&
          !n.data?.isHidden &&
          !pl.dmOnly &&
          !publicMapIds.has(pl.targetSubMapId)
        ) {
          push({
            severity: 'warning',
            category: 'spoiler',
            title: `Portal chip on public entity targets a Private map`,
            detail: `Chip "${pl.label || pl.targetSubMapId}" on "${n.data?.label || n.id}" is scrubbed for players.`,
            mapId: mapEntry.mapId,
            mapLabel: mapTitle,
            mapPath: mapEntry.mapPath,
            nodeId: n.id
          })
        }
      }

      // Empty pinned Lore Boxes
      if (n.data?.loreCallouts) {
        for (const sec of ALL_LORE_SECTIONS) {
          const cfg = n.data.loreCallouts[sec]
          if (!cfg?.visible) continue
          const txt = getLoreSectionText(n.data, sec)
          if (!txt.trim()) {
            push({
              severity: 'info',
              category: 'empty-lore',
              title: `Empty pinned ${sec.toUpperCase()} Lore Box`,
              detail: `On "${n.data?.label || n.id}" in ${mapTitle}.`,
              mapId: mapEntry.mapId,
              mapLabel: mapTitle,
              mapPath: mapEntry.mapPath,
              nodeId: n.id
            })
          }
        }
      }
    }

    for (const e of mapEntry.edges) {
      for (const [sec, text] of [
        ['public', e.data?.publicNotes],
        ['rumors', e.data?.rumorsNotes],
        ['party', e.data?.partyNotes],
        ['dm', e.data?.dmNotes]
      ] as const) {
        for (const target of extractWikiTargets(text)) {
          if (!validWikiKeys.has(target.toLowerCase())) {
            push({
              severity: 'warning',
              category: 'wikilink',
              title: `Broken [[${target}]] link`,
              detail: `In connection "${e.data?.label || e.id}" (${sec} notes) on ${mapTitle}.`,
              mapId: mapEntry.mapId,
              mapLabel: mapTitle,
              mapPath: mapEntry.mapPath,
              edgeId: e.id
            })
          }
        }
      }

      for (const pl of e.data?.portalLinks || []) {
        if (pl.targetSubMapId !== '__overmap__' && !graphs.subMaps[pl.targetSubMapId]) {
          push({
            severity: 'error',
            category: 'dangling',
            title: `Broken portal chip on connection "${e.data?.label || e.id}"`,
            detail: `Target sub-map "${pl.targetSubMapId}" does not exist.`,
            mapId: mapEntry.mapId,
            mapLabel: mapTitle,
            mapPath: mapEntry.mapPath,
            edgeId: e.id
          })
        } else if (
          isMapPublic &&
          !e.data?.isHidden &&
          !pl.dmOnly &&
          !publicMapIds.has(pl.targetSubMapId)
        ) {
          push({
            severity: 'warning',
            category: 'spoiler',
            title: `Portal chip on public connection targets a Private map`,
            detail: `Chip "${pl.label || pl.targetSubMapId}" is scrubbed automatically for players.`,
            mapId: mapEntry.mapId,
            mapLabel: mapTitle,
            mapPath: mapEntry.mapPath,
            edgeId: e.id
          })
        }
      }

      if (e.data?.loreCallouts) {
        for (const sec of LORE_EDGE_SECTIONS) {
          const cfg = e.data.loreCallouts[sec]
          if (!cfg?.visible) continue
          if (!getEdgeLoreSectionText(e.data, sec).trim()) {
            push({
              severity: 'info',
              category: 'empty-lore',
              title: `Empty pinned ${sec.toUpperCase()} Lore Box on connection`,
              detail: `On "${e.data?.label || e.id}" in ${mapTitle}.`,
              mapId: mapEntry.mapId,
              mapLabel: mapTitle,
              mapPath: mapEntry.mapPath,
              edgeId: e.id
            })
          }
        }
      }
    }

    // 3. Card-to-Card Overlaps, Lore Box Collisions & Group Member Bounds
    const solidNodes = mapEntry.nodes.filter(
      (n) => n.type !== 'groupRegion' && !n.data?.isGroup
    )
    const solidRects = solidNodes.map((n) => {
      const sz = resolveNodeSize(n)
      return { node: n, rect: { x: n.position.x, y: n.position.y, w: sz.w, h: sz.h } }
    })

    for (let i = 0; i < solidRects.length; i++) {
      for (let j = i + 1; j < solidRects.length; j++) {
        const a = solidRects[i]
        const b = solidRects[j]
        const area = rectsOverlapArea(a.rect, b.rect)
        if (area > 120) {
          push({
            severity: 'warning',
            category: 'overlap',
            title: `Card overlap: "${a.node.data?.label || a.node.id}" & "${b.node.data?.label || b.node.id}"`,
            detail: `Overlaps by ~${Math.round(area)} px² on ${mapTitle}.`,
            mapId: mapEntry.mapId,
            mapLabel: mapTitle,
            mapPath: mapEntry.mapPath,
            nodeId: a.node.id
          })
        }
      }
    }

    // Lore Box overlaps & group headers
    const groups = mapEntry.nodes.filter((n) => n.type === 'groupRegion' || n.data?.isGroup)
    const groupHeaderBands = groups.map((g) => {
      const sz = resolveNodeSize(g)
      const isBottom = g.data?.groupHeaderPosition === 'bottom'
      return {
        group: g,
        rect: {
          x: g.position.x,
          y: isBottom ? g.position.y + sz.h - 44 : g.position.y,
          w: sz.w,
          h: 44
        }
      }
    })

    for (const sr of solidRects) {
      const callouts = sr.node.data?.loreCallouts
      if (!callouts) continue
      for (const sec of ALL_LORE_SECTIONS) {
        const cfg = callouts[sec]
        if (!cfg?.visible) continue
        const dims = resolveLoreCalloutDimensions(cfg)
        const boxRect = {
          x: sr.node.position.x + cfg.offsetX,
          y: sr.node.position.y + cfg.offsetY,
          w: dims.width,
          h: dims.height
        }
        for (const other of solidRects) {
          if (other.node.id === sr.node.id) continue
          const area = rectsOverlapArea(boxRect, other.rect)
          if (area > 160) {
            push({
              severity: 'warning',
              category: 'overlap',
              title: `Lore Box overlaps "${other.node.data?.label || other.node.id}"`,
              detail: `${sec.toUpperCase()} box on "${sr.node.data?.label || sr.node.id}" (${mapTitle}).`,
              mapId: mapEntry.mapId,
              mapLabel: mapTitle,
              mapPath: mapEntry.mapPath,
              nodeId: sr.node.id
            })
            break
          }
        }
        for (const gh of groupHeaderBands) {
          if (rectsOverlapArea(boxRect, gh.rect) > 120) {
            push({
              severity: 'warning',
              category: 'overlap',
              title: `Lore Box overlaps group header "${gh.group.data?.label || gh.group.id}"`,
              detail: `${sec.toUpperCase()} box on "${sr.node.data?.label || sr.node.id}" (${mapTitle}).`,
              mapId: mapEntry.mapId,
              mapLabel: mapTitle,
              mapPath: mapEntry.mapPath,
              nodeId: sr.node.id
            })
            break
          }
        }
      }

      if (sr.node.data?.groupId) {
        const parentGroup = localNodeById.get(sr.node.data.groupId)
        if (parentGroup) {
          const gsz = resolveNodeSize(parentGroup)
          const outside =
            sr.rect.x < parentGroup.position.x - 20 ||
            sr.rect.y < parentGroup.position.y - 20 ||
            sr.rect.x + sr.rect.w > parentGroup.position.x + gsz.w + 20 ||
            sr.rect.y + sr.rect.h > parentGroup.position.y + gsz.h + 20
          if (outside) {
            push({
              severity: 'warning',
              category: 'overlap',
              title: `"${sr.node.data?.label || sr.node.id}" sits outside group "${parentGroup.data?.label || parentGroup.id}"`,
              detail: `Use Fit Group to Members on ${mapTitle}.`,
              mapId: mapEntry.mapId,
              mapLabel: mapTitle,
              mapPath: mapEntry.mapPath,
              nodeId: sr.node.id
            })
          }
        }
      }
    }

    // 4. Tight Edge Spans & Port Stacking Crowding
    const portHits = new Map<string, number>()
    for (const e of mapEntry.edges) {
      const src = localNodeById.get(e.source)
      const tgt = localNodeById.get(e.target)
      if (src && tgt && e.data?.label?.trim()) {
        const dist = Math.hypot(tgt.position.x - src.position.x, tgt.position.y - src.position.y)
        const srcPort = e.sourceHandle
          ? (src.data?.customPorts || []).find((p) => p.id === e.sourceHandle && p.showLabel)
          : undefined
        const tgtPort = e.targetHandle
          ? (tgt.data?.customPorts || []).find((p) => p.id === e.targetHandle && p.showLabel)
          : undefined
        if (dist < 180 && (srcPort || tgtPort)) {
          push({
            severity: 'info',
            category: 'crowding',
            title: `Tight edge span with named facet port`,
            detail: `"${e.data.label}" (${Math.round(dist)}px span) on ${mapTitle}.`,
            mapId: mapEntry.mapId,
            mapLabel: mapTitle,
            mapPath: mapEntry.mapPath,
            edgeId: e.id
          })
        }
      }

      if (e.data?.sourceAnchor) {
        const bucket = `${e.source}::${e.data.sourceAnchor.side}::${Math.round(e.data.sourceAnchor.offset * 25)}`
        portHits.set(bucket, (portHits.get(bucket) || 0) + 1)
      }
      if (e.data?.targetAnchor) {
        const bucket = `${e.target}::${e.data.targetAnchor.side}::${Math.round(e.data.targetAnchor.offset * 25)}`
        portHits.set(bucket, (portHits.get(bucket) || 0) + 1)
      }
    }

    for (const [bucket, count] of portHits.entries()) {
      if (count >= 3) {
        const [nid, side] = bucket.split('::')
        const nd = localNodeById.get(nid)
        push({
          severity: 'info',
          category: 'crowding',
          title: `${count} edges stacked near ${side} edge of "${nd?.data?.label || nid}"`,
          detail: `Spread perimeter offsets for cleaner readability on ${mapTitle}.`,
          mapId: mapEntry.mapId,
          mapLabel: mapTitle,
          mapPath: mapEntry.mapPath,
          nodeId: nid
        })
      }
    }
  }

  let errorCount = 0
  let warningCount = 0
  let infoCount = 0
  for (const item of issues) {
    if (item.severity === 'error') errorCount++
    else if (item.severity === 'warning') warningCount++
    else infoCount++
  }

  return {
    mapsScanned: allMaps.length,
    errorCount,
    warningCount,
    infoCount,
    issues
  }
}
