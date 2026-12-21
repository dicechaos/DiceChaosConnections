import { useState } from 'react'
import {
  DndEdge,
  DndNode,
  FieldDiffEntry,
  GlobalNodeRef,
  MapStackFrame,
  SubMapDocument
} from '../types'
import { getVisibleAttachedSubMaps, MaterializedCampaignGraphs } from '../utils/subMapPipeline'
import { getLensBadgeClasses } from '../utils/subMapLens'
import { SiblingPovComparisonResult } from '../utils/siblingPovDiff'
import { RichLoreView, WikiLinkTextarea } from './RichLoreView'
import ConnectionsBacklinksSection from './ConnectionsBacklinksSection'
import EntityPovMatrixSection from './EntityPovMatrixSection'
import SiblingPovComparePanel from './SiblingPovComparePanel'
import {
  X,
  ArrowRight,
  ArrowUpRight,
  VenetianMask,
  Globe,
  MessageCircleQuestion,
  MessageSquareText,
  Eye,
  Edit3,
  GitCompareArrows,
  FolderKanban,
  Tag,
  Layers,
  MapPin,
  Link2,
  Unlink2,
  RotateCcw
} from 'lucide-react'
import { availableIcons, getIconColor } from '../utils/icons'

interface PlayerInspectorProps {
  selectedNode?: DndNode
  selectedEdge?: DndEdge
  allNodes: DndNode[]
  allEdges?: DndEdge[]
  isPlayerView: boolean
  isSnapshotPreview?: boolean
  diffEntries?: FieldDiffEntry[]
  diffCompareLabel?: string
  editablePartyNotes?: boolean
  onUpdateNodePartyNotes?: (nodeId: string, notes: string) => void
  onUpdateEdgePartyNotes?: (edgeId: string, notes: string) => void
  onTogglePartyLoreBox?: (nodeId: string) => void
  onTogglePartyLoreTether?: (nodeId: string, showTether: boolean) => void
  onResetPartyLoreBox?: (nodeId: string) => void
  onToggleEdgePartyLoreBox?: (edgeId: string) => void
  onToggleEdgePartyLoreTether?: (edgeId: string, showTether: boolean) => void
  onResetEdgePartyLoreBox?: (edgeId: string) => void
  onCommitPartyNotesStart?: () => void
  onFilterByTag?: (tag: string) => void
  onSelectEdge?: (edgeId: string) => void
  onClose: () => void
  onNavigateToNode: (nodeId: string) => void
  globalNodes?: GlobalNodeRef[]
  activeMapId?: string | null
  campaignGraphs?: MaterializedCampaignGraphs
  subMaps?: Record<string, SubMapDocument>
  onOpenSubMap?: (ownerNodeId: string, subMapId?: string) => void
  onNavigateGlobal?: (target: { nodeId?: string; edgeId?: string; mapPath: MapStackFrame[] }) => void
  onJumpCanonicalNode?: (canonicalNodeId: string) => void
  siblingComparison?: SiblingPovComparisonResult | null
  onOpenComparedMapB?: () => void
}

function DiffBreakdownCard({
  diffStatus,
  diffEntries = [],
  compareLabel = 'Live Map'
}: {
  diffStatus?: 'added' | 'modified' | 'removed' | null
  diffEntries?: FieldDiffEntry[]
  compareLabel?: string
}) {
  if (!diffStatus) return null

  if (diffStatus === 'added') {
    return (
      <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700/70 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2 font-semibold">
        <GitCompareArrows size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span>New in {compareLabel} (did not exist in this checkpoint).</span>
      </div>
    )
  }

  if (diffStatus === 'removed') {
    return (
      <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-700/70 text-xs text-rose-900 dark:text-rose-200 flex items-center gap-2 font-semibold">
        <GitCompareArrows size={14} className="text-rose-600 dark:text-rose-400 shrink-0" />
        <span>Removed in {compareLabel} (present only in this earlier checkpoint).</span>
      </div>
    )
  }

  return (
    <div className="p-3 rounded-lg bg-amber-50/90 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-700/70 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
          <GitCompareArrows size={13} className="text-amber-600 dark:text-amber-400 shrink-0" />
          Changes vs. {compareLabel}
        </span>
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-200/70 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200">
          {diffEntries.length} {diffEntries.length === 1 ? 'field' : 'fields'}
        </span>
      </div>

      {diffEntries.length === 0 ? (
        <p className="text-xs text-amber-800 dark:text-amber-200/90">
          Updated since this checkpoint.
        </p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {diffEntries.map((entry, idx) => (
            <div
              key={`${entry.field}-${idx}`}
              className="p-2 rounded bg-white/85 dark:bg-slate-900/80 border border-amber-200/80 dark:border-amber-800/60 text-xs flex flex-col gap-0.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {entry.field}
                </span>
                {entry.isDmOnly && (
                  <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-amber-700 dark:text-amber-300">
                    <VenetianMask size={12} aria-hidden="true" /> DM
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="line-through text-rose-600 dark:text-rose-400 break-words">
                  {entry.before}
                </span>
                <ArrowRight size={11} className="text-slate-400 shrink-0" />
                <span className="font-semibold text-emerald-700 dark:text-emerald-300 break-words">
                  {entry.after}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function PlayerInspector({
  selectedNode,
  selectedEdge,
  allNodes,
  allEdges,
  isPlayerView,
  isSnapshotPreview = false,
  diffEntries,
  diffCompareLabel,
  editablePartyNotes = false,
  onUpdateNodePartyNotes,
  onUpdateEdgePartyNotes,
  onTogglePartyLoreBox,
  onTogglePartyLoreTether,
  onResetPartyLoreBox,
  onToggleEdgePartyLoreBox,
  onToggleEdgePartyLoreTether,
  onResetEdgePartyLoreBox,
  onCommitPartyNotesStart,
  onFilterByTag,
  onSelectEdge,
  onClose,
  onNavigateToNode,
  globalNodes,
  activeMapId = null,
  campaignGraphs,
  subMaps,
  onOpenSubMap,
  onNavigateGlobal,
  onJumpCanonicalNode,
  siblingComparison = null,
  onOpenComparedMapB
}: PlayerInspectorProps) {
  const [previewPartyLinks, setPreviewPartyLinks] = useState(false)
  const [expandedPlayerSubMaps, setExpandedPlayerSubMaps] = useState(false)

  if (!selectedNode && !selectedEdge) return null

  if (selectedEdge) {
    const data = selectedEdge.data || {}
    const sourceNode = allNodes.find((n) => n.id === selectedEdge.source)
    const targetNode = allNodes.find((n) => n.id === selectedEdge.target)
    const publicText = data.publicNotes || ''
    const rumorsText = data.rumorsNotes || ''
    const partyText = data.partyNotes || ''
    const dmText = !isPlayerView ? data.dmNotes || '' : ''

    return (
      <aside className="no-export h-full w-[336px] shrink-0 dcc-surface-panel dcc-panel-contain shadow-xl border-l z-20 flex flex-col pointer-events-auto">
        <div className="px-4 py-3 border-b border-slate-200/80 dark:border-slate-700/60 flex justify-between items-center dcc-chrome-bar shrink-0">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              {isSnapshotPreview ? 'Snapshot Connection' : 'Relationship'}
            </span>
            <h2 className="font-bold text-base text-slate-800 dark:text-slate-100">
              {data.label || 'Connection'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close inspector"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-[#1f2e54] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="dcc-scroll-y dcc-scroll-shadow p-4 flex flex-col gap-4 overflow-y-auto overscroll-contain [scrollbar-gutter:stable] min-h-0 flex-1 [&>*]:shrink-0">
          <DiffBreakdownCard
            diffStatus={data.diffStatus}
            diffEntries={diffEntries}
            compareLabel={diffCompareLabel}
          />
          {siblingComparison && onOpenComparedMapB && (
            <SiblingPovComparePanel
              comparison={siblingComparison}
              selectedEdge={selectedEdge}
              onOpenMapB={onOpenComparedMapB}
              onSelectNodeA={onNavigateToNode}
            />
          )}
          {(() => {
            const visiblePortals = (data.portalLinks || []).filter((pl) => {
              if (isPlayerView && pl.dmOnly) return false
              const tid = (pl.targetSubMapId || '').trim()
              if (!tid) return false
              if (tid === '__overmap__') return true
              const sm = subMaps?.[tid]
              return Boolean(sm && (!isPlayerView || sm.playerVisible))
            })
            if (visiblePortals.length === 0) return null
            return (
              <div className="flex flex-wrap items-center gap-1.5">
                {visiblePortals.map((pl) => {
                  const isOvermap = pl.targetSubMapId === '__overmap__'
                  const sm = !isOvermap ? subMaps?.[pl.targetSubMapId] : undefined
                  const labelText = pl.label || (isOvermap ? 'Overmap' : sm?.title || 'Sub-Map')
                  return (
                    <button
                      key={pl.id}
                      type="button"
                      onClick={() =>
                        window.dispatchEvent(
                          new CustomEvent('dcc:warp-portal', {
                            detail: {
                              targetSubMapId: pl.targetSubMapId,
                              targetNodeId: pl.targetNodeId
                            }
                          })
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1 shadow-sm transition-colors cursor-pointer"
                    >
                      <ArrowUpRight size={13} aria-hidden="true" />
                      <span className="truncate max-w-48">{labelText}</span>
                    </button>
                  )
                })}
              </div>
            )
          })()}

          <div className="text-xs text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2 bg-slate-100 dark:bg-slate-700/70 p-2.5 rounded-md border border-slate-200 dark:border-slate-600">
            {sourceNode ? (
              <button
                type="button"
                onClick={() => onNavigateToNode(sourceNode.id)}
                className="font-semibold text-blue-600 dark:text-blue-400 hover:underline truncate cursor-pointer"
              >
                {sourceNode.data.label}
              </button>
            ) : (
              <span className="font-semibold truncate">Entity</span>
            )}
            <ArrowRight size={14} className="shrink-0 text-slate-400" />
            {targetNode ? (
              <button
                type="button"
                onClick={() => onNavigateToNode(targetNode.id)}
                className="font-semibold text-blue-600 dark:text-blue-400 hover:underline truncate cursor-pointer"
              >
                {targetNode.data.label}
              </button>
            ) : (
              <span className="font-semibold truncate">Entity</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Globe size={12} /> Known Details
            </span>
              <RichLoreView
                text={publicText}
                nodes={allNodes}
                isPlayerView={isPlayerView}
                onNavigateToNode={onNavigateToNode}
                emptyText="No public details recorded for this relationship."
              />
            </div>

          {rumorsText.trim() && (
            <div className="flex flex-col gap-1.5 p-3 rounded-lg bg-teal-50/85 dark:bg-teal-950/35 border border-teal-200 dark:border-teal-800/60">
              <span className="text-xs font-bold text-teal-800 dark:text-teal-300 uppercase tracking-wider flex items-center gap-1.5">
                <MessageCircleQuestion size={12} /> Rumors &amp; Whispers
              </span>
              <RichLoreView
                text={rumorsText}
                nodes={allNodes}
                isPlayerView={isPlayerView}
                onNavigateToNode={onNavigateToNode}
              />
            </div>
          )}

          {/* Party Notes & Theories */}
          {(editablePartyNotes || partyText.trim()) && (
            <div className="flex flex-col gap-1.5 p-3 rounded-lg bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-indigo-800 dark:text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquareText size={12} /> Party Notes & Theories
                </span>
                {editablePartyNotes && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    {onToggleEdgePartyLoreBox &&
                      (() => {
                        const partyCallout = selectedEdge.data?.loreCallouts?.party
                        const isPinned = Boolean(partyCallout?.visible)
                        const showTether = partyCallout?.showTether !== false
                        return (
                          <>
                            {isPinned && onToggleEdgePartyLoreTether && (
                              <button
                                type="button"
                                onClick={() =>
                                  onToggleEdgePartyLoreTether(selectedEdge.id, !showTether)
                                }
                                aria-label={
                                  showTether
                                    ? 'Hide leader line for connection Party Notes box'
                                    : 'Show leader line for connection Party Notes box'
                                }
                                title={showTether ? 'Hide leader line' : 'Show leader line'}
                                className="p-1 rounded border border-indigo-300/80 dark:border-indigo-700/80 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100/80 dark:hover:bg-indigo-900/50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500"
                              >
                                {showTether ? (
                                  <Link2 size={11} aria-hidden="true" />
                                ) : (
                                  <Unlink2 size={11} className="opacity-65" aria-hidden="true" />
                                )}
                              </button>
                            )}
                            {isPinned && onResetEdgePartyLoreBox && (
                              <button
                                type="button"
                                onClick={() => onResetEdgePartyLoreBox(selectedEdge.id)}
                                aria-label="Reset connection Party Notes box size and position"
                                title="Reset box size & position"
                                className="p-1 rounded border border-indigo-300/80 dark:border-indigo-700/80 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100/80 dark:hover:bg-indigo-900/50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500"
                              >
                                <RotateCcw size={11} aria-hidden="true" />
                              </button>
                            )}
                            <button
                              type="button"
                              role="switch"
                              aria-checked={isPinned}
                              aria-label={
                                isPinned
                                  ? 'Hide connection Party Notes box from map'
                                  : 'Show connection Party Notes box on map'
                              }
                              title={
                                isPinned
                                  ? 'Pinned on canvas — click to hide'
                                  : 'Pin Party Notes on the canvas'
                              }
                              onClick={() => onToggleEdgePartyLoreBox(selectedEdge.id)}
                              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500 ${
                                isPinned
                                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                  : 'bg-white/80 dark:bg-slate-800/80 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700 hover:border-indigo-400'
                              }`}
                            >
                              <MapPin size={10} aria-hidden="true" />
                              <span>{isPinned ? 'On Map' : 'Map'}</span>
                            </button>
                          </>
                        )
                      })()}
                    <button
                      type="button"
                      onClick={() => setPreviewPartyLinks((v) => !v)}
                      className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      {previewPartyLinks ? <Edit3 size={11} /> : <Eye size={11} />}
                      <span>{previewPartyLinks ? 'Edit' : 'Preview [[Links]]'}</span>
                    </button>
                  </div>
                )}
              </div>
              {editablePartyNotes && !previewPartyLinks ? (
                <WikiLinkTextarea
                  rows={3}
                  placeholder="Add your party's clues, suspicions, or [[Entity]] links..."
                  value={partyText}
                  nodes={allNodes}
                  hideSecrets={isPlayerView}
                  onCommitStart={() => onCommitPartyNotesStart?.()}
                  onChange={(val) => onUpdateEdgePartyNotes?.(selectedEdge.id, val)}
                />
              ) : (
                <RichLoreView
                  text={partyText}
                  nodes={allNodes}
                  isPlayerView={isPlayerView}
                  onNavigateToNode={onNavigateToNode}
                  emptyText="No party notes recorded yet."
                />
              )}
            </div>
          )}

          {!isPlayerView && dmText && (
            <div className="flex flex-col gap-1.5 p-3 rounded-lg bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60">
              <span className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <VenetianMask size={15} aria-hidden="true" /> DM Secrets
              </span>
              <RichLoreView
                text={dmText}
                nodes={allNodes}
                isPlayerView={false}
                onNavigateToNode={onNavigateToNode}
              />
            </div>
          )}
        </div>
      </aside>
    )
  }

  const node = selectedNode!
  const data = node.data
  const f = data.dndFields || {}
  const publicText = data.publicNotes ?? data.description ?? ''
  const rumorsText = data.rumorsNotes || ''
  const partyText = data.partyNotes || ''
  const dmText = !isPlayerView ? data.dmNotes || '' : ''
  const isGroupNode = node.type === 'groupRegion' || Boolean(data.isGroup)
  const groupMembers = isGroupNode
    ? allNodes.filter(
        (m) =>
          m.data?.groupId === node.id &&
          m.type !== 'groupRegion' &&
          !m.data?.isGroup &&
          (!isPlayerView || !m.data?.isHidden)
      )
    : []
  const parentGroup =
    !isGroupNode && data.groupId
      ? allNodes.find(
          (g) =>
            g.id === data.groupId &&
            (g.type === 'groupRegion' || g.data?.isGroup) &&
            (!isPlayerView || !g.data?.isHidden)
        )
      : undefined
  const legacyStatusIconMap: Record<string, string> = {
    skull: 'Skull',
    flame: 'Flame',
    crown: 'Crown',
    shield: 'Shield'
  }

  // Gather public-safe D&D chips
  const detailChips: Array<{ label: string; value: string }> = []
  if (f.ancestry) detailChips.push({ label: 'Ancestry', value: f.ancestry })
  if (f.classOrRole) detailChips.push({ label: 'Role', value: f.classOrRole })
  if (f.faction) detailChips.push({ label: 'Faction', value: f.faction })
  if (f.disposition) detailChips.push({ label: 'Standing', value: f.disposition })
  if (!isPlayerView && f.alignment) detailChips.push({ label: 'Alignment', value: f.alignment })
  if (f.region) detailChips.push({ label: 'Region', value: f.region })
  if (f.locationType) detailChips.push({ label: 'Type', value: f.locationType })
  if (!isPlayerView && f.dangerTier) detailChips.push({ label: 'Danger', value: f.dangerTier })
  if (f.rarity) detailChips.push({ label: 'Rarity', value: f.rarity })
  if (f.attunement) detailChips.push({ label: 'Attunement', value: 'Required' })
  if (f.holder) detailChips.push({ label: 'Holder', value: f.holder })
  if (f.influence) detailChips.push({ label: 'Influence', value: f.influence })
  if (f.headquarters) detailChips.push({ label: 'HQ', value: f.headquarters })
  if (f.goal) detailChips.push({ label: 'Objective', value: f.goal })
  if (f.questStatus) detailChips.push({ label: 'Status', value: f.questStatus })
  if (f.sessionDate) detailChips.push({ label: 'Session', value: f.sessionDate })

  return (
    <aside className="no-export h-full w-[336px] shrink-0 dcc-surface-panel shadow-xl border-l z-20 flex flex-col pointer-events-auto">
      <div className="px-4 py-3 border-b border-slate-200/80 dark:border-slate-700/60 flex justify-between items-start dcc-chrome-bar shrink-0">
        <div className="min-w-0 pr-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            {node.type === 'groupRegion' || data.isGroup ? 'Group / Region' : data.entityType}
            {isSnapshotPreview ? ' • Snapshot View' : ''}
          </span>
          <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100 leading-tight break-words">
            {data.label || 'Unnamed Entity'}
          </h2>
          {data.groupSubtitle && (
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-0.5 break-words">
              {data.groupSubtitle}
            </p>
          )}
          {(data.aliases || []).length > 0 && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 break-words">
              Also known as: {(data.aliases || []).join(' · ')}
            </p>
          )}
        </div>
        <button
          type="button"
          aria-label="Close inspector"
          className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-[#1f2e54] shrink-0 cursor-pointer"
          onClick={onClose}
        >
          <X size={18} />
        </button>
      </div>

      <div className="dcc-scroll-y dcc-scroll-shadow p-4 flex flex-col gap-4 overflow-y-auto overscroll-contain [scrollbar-gutter:stable] min-h-0 flex-1 [&>*]:shrink-0">
        <DiffBreakdownCard
          diffStatus={data.diffStatus}
          diffEntries={diffEntries}
          compareLabel={diffCompareLabel}
        />
        {siblingComparison && onOpenComparedMapB && (
          <SiblingPovComparePanel
            comparison={siblingComparison}
            selectedNode={node}
            onOpenMapB={onOpenComparedMapB}
            onSelectNodeA={onNavigateToNode}
          />
        )}

        {/* Nested Sub-Map / Linked Overmap Quick Navigation */}
        {(() => {
          const visibleSubMaps =
            !isSnapshotPreview && onOpenSubMap && subMaps
              ? getVisibleAttachedSubMaps(data, subMaps, isPlayerView)
              : []
          const visiblePortals = !isSnapshotPreview
            ? (data.portalLinks || []).filter((pl) => {
                if (isPlayerView && pl.dmOnly) return false
                const tid = (pl.targetSubMapId || '').trim()
                if (!tid) return false
                if (tid === '__overmap__') return true
                const sm = subMaps?.[tid]
                return Boolean(sm && (!isPlayerView || sm.playerVisible))
              })
            : []
          if (visibleSubMaps.length === 0 && visiblePortals.length === 0 && !data.linkedEntityId) {
            return null
          }
          const maxInline = 3
          const shown = expandedPlayerSubMaps ? visibleSubMaps : visibleSubMaps.slice(0, maxInline)
          const remaining = Math.max(0, visibleSubMaps.length - shown.length)
          return (
            <div className="flex flex-wrap items-center gap-1.5">
              {shown.map(({ subMap, visibleNodeCount }) => (
                <button
                  key={subMap.id}
                  type="button"
                  onClick={() => onOpenSubMap!(node.id, subMap.id)}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                >
                  <Layers size={13} aria-hidden="true" />
                  <span>
                    Open {subMap.title || 'Nested Map'} ({visibleNodeCount})
                  </span>
                  {subMap.lensTag && (
                    <span
                      className={`px-1.5 py-0 rounded-full border text-[9px] font-bold leading-tight ${getLensBadgeClasses(
                        subMap.lensColor
                      )}`}
                    >
                      {subMap.lensTag}
                    </span>
                  )}
                </button>
              ))}
              {visibleSubMaps.length > maxInline && (
                <button
                  type="button"
                  onClick={() => setExpandedPlayerSubMaps((v) => !v)}
                  className="px-2 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  {expandedPlayerSubMaps ? 'Show fewer' : `+${remaining} more`}
                </button>
              )}
              {visiblePortals.map((pl) => {
                const isOvermap = pl.targetSubMapId === '__overmap__'
                const sm = !isOvermap ? subMaps?.[pl.targetSubMapId] : undefined
                const labelText = pl.label || (isOvermap ? 'Overmap' : sm?.title || 'Sub-Map')
                return (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent('dcc:warp-portal', {
                          detail: {
                            targetSubMapId: pl.targetSubMapId,
                            targetNodeId: pl.targetNodeId
                          }
                        })
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1 shadow-sm transition-colors cursor-pointer"
                  >
                    <ArrowUpRight size={13} aria-hidden="true" />
                    <span className="truncate max-w-48">{labelText}</span>
                  </button>
                )
              })}
              {data.linkedEntityId && (
                <button
                  type="button"
                  onClick={() => {
                    if (!data.linkedEntityId) return
                    if (onJumpCanonicalNode) {
                      onJumpCanonicalNode(data.linkedEntityId)
                    } else {
                      window.dispatchEvent(
                        new CustomEvent('dcc:jump-canonical-node', {
                          detail: { canonicalNodeId: data.linkedEntityId }
                        })
                      )
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1 shadow-sm transition-colors cursor-pointer"
                >
                  <ArrowUpRight size={13} aria-hidden="true" />
                  <span>View on Overmap</span>
                </button>
              )}
            </div>
          )
        })()}

        {parentGroup && (
          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs">
            <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5 font-medium">
              <FolderKanban size={12} className="text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Group:</span>
            </span>
            <button
              type="button"
              onClick={() => onNavigateToNode(parentGroup.id)}
              className="font-bold text-amber-800 dark:text-amber-200 hover:underline truncate cursor-pointer"
            >
              {parentGroup.data.label}
            </button>
          </div>
        )}

        {!isSnapshotPreview && campaignGraphs && !isGroupNode && (
          <EntityPovMatrixSection
            node={node}
            campaignGraphs={campaignGraphs}
            activeMapId={activeMapId}
            hideSecrets={isPlayerView}
            onNavigateGlobal={onNavigateGlobal}
          />
        )}

        {(data.statusIcons || []).length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {(data.statusIcons || []).map((s) => {
              const mapped = legacyStatusIconMap[s] || s
              const SIcon = availableIcons[mapped] || availableIcons.Component
              return (
                <span
                  key={s}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                >
                  <SIcon size={12} className={getIconColor(mapped)} />
                  <span>{mapped}</span>
                </span>
              )
            })}
          </div>
        )}

        {(data.tags || []).length > 0 && (
          <div className="flex flex-wrap items-center gap-1">
            {(data.tags || []).map((tg) =>
              onFilterByTag ? (
                <button
                  key={tg}
                  type="button"
                  onClick={() => onFilterByTag(tg)}
                  title={`Filter canvas by #${tg}`}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-50 dark:bg-violet-950/60 hover:bg-violet-100 dark:hover:bg-violet-900/70 border border-violet-200 dark:border-violet-800/60 text-violet-800 dark:text-violet-200 text-[11px] font-semibold cursor-pointer"
                >
                  <Tag size={10} /> #{tg}
                </button>
              ) : (
                <span
                  key={tg}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800/60 text-violet-800 dark:text-violet-200 text-[11px] font-semibold"
                >
                  <Tag size={10} /> #{tg}
                </span>
              )
            )}
          </div>
        )}

        {data.portrait && (
          <div className="w-full rounded-lg overflow-clip shrink-0 border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 max-h-52 flex items-center justify-center">
            <img
              src={data.portrait}
              alt={data.label || 'Entity portrait'}
              className="w-full max-h-52 object-contain"
            />
          </div>
        )}

        {data.stats && !isPlayerView && (
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Quick Stats
            </span>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700/70 px-2.5 py-2 rounded border border-slate-200 dark:border-slate-600">
              {data.stats}
            </p>
          </div>
        )}

        {detailChips.length > 0 && (
          <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
            {detailChips.map((chip) => (
              <div key={chip.label} className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  {chip.label}
                </span>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 break-words">
                  {chip.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {isGroupNode && groupMembers.length > 0 && (
          <div className="flex flex-col gap-1.5 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <FolderKanban size={12} className="text-amber-600 dark:text-amber-400" />
              <span>Entities in Group ({groupMembers.length})</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {groupMembers.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onNavigateToNode(m.id)}
                  title={`Inspect ${m.data.label}`}
                  className="px-2 py-1 rounded-md bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/35 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline transition-colors cursor-pointer"
                >
                  {m.data.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {data.povNotes?.trim() && (
          <div className="flex flex-col gap-1.5 p-3 rounded-lg bg-violet-50/80 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800/60">
            <span className="text-xs font-bold text-violet-800 dark:text-violet-300 uppercase tracking-wider flex items-center gap-1.5">
              <Layers size={12} /> POV Notes (This Sub-Map)
            </span>
            <RichLoreView
              text={data.povNotes}
              nodes={allNodes}
              globalNodes={globalNodes}
              activeMapId={activeMapId}
              onNavigateGlobal={onNavigateGlobal}
              isPlayerView={isPlayerView}
              onNavigateToNode={onNavigateToNode}
            />
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Globe size={12} /> Lore &amp; Notes
          </span>
          <RichLoreView
            text={publicText}
            nodes={allNodes}
            globalNodes={globalNodes}
            activeMapId={activeMapId}
            onNavigateGlobal={onNavigateGlobal}
            isPlayerView={isPlayerView}
            onNavigateToNode={onNavigateToNode}
            emptyText="No known lore available yet."
          />
        </div>

        {rumorsText.trim() && (
          <div className="flex flex-col gap-1.5 p-3 rounded-lg bg-teal-50/85 dark:bg-teal-950/35 border border-teal-200 dark:border-teal-800/60">
            <span className="text-xs font-bold text-teal-800 dark:text-teal-300 uppercase tracking-wider flex items-center gap-1.5">
              <MessageCircleQuestion size={12} /> Rumors &amp; Whispers
            </span>
            <RichLoreView
              text={rumorsText}
              nodes={allNodes}
              globalNodes={globalNodes}
              activeMapId={activeMapId}
              onNavigateGlobal={onNavigateGlobal}
              isPlayerView={isPlayerView}
              onNavigateToNode={onNavigateToNode}
            />
          </div>
        )}

        {/* Party Notes & Theories */}
        {(editablePartyNotes || partyText.trim()) && (
          <div className="flex flex-col gap-1.5 p-3 rounded-lg bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-indigo-800 dark:text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquareText size={12} /> Party Notes &amp; Theories
              </span>
              {editablePartyNotes && (
                <div className="flex items-center gap-1.5 shrink-0">
                  {onTogglePartyLoreBox && (() => {
                    const partyCallout = node.data?.loreCallouts?.party
                    const isPinned = Boolean(partyCallout?.visible)
                    const showTether = partyCallout?.showTether !== false
                    return (
                      <>
                        {isPinned && onTogglePartyLoreTether && (
                          <button
                            type="button"
                            onClick={() => onTogglePartyLoreTether(node.id, !showTether)}
                            aria-label={
                              showTether
                                ? 'Hide dashed leader line for Party Notes box'
                                : 'Show dashed leader line for Party Notes box'
                            }
                            title={showTether ? 'Hide leader line' : 'Show leader line'}
                            className="p-1 rounded border border-indigo-300/80 dark:border-indigo-700/80 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100/80 dark:hover:bg-indigo-900/50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500"
                          >
                            {showTether ? (
                              <Link2 size={11} aria-hidden="true" />
                            ) : (
                              <Unlink2 size={11} className="opacity-65" aria-hidden="true" />
                            )}
                          </button>
                        )}
                        {isPinned && onResetPartyLoreBox && (
                          <button
                            type="button"
                            onClick={() => onResetPartyLoreBox(node.id)}
                            aria-label="Reset Party Notes box size and position"
                            title="Reset box size & position"
                            className="p-1 rounded border border-indigo-300/80 dark:border-indigo-700/80 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100/80 dark:hover:bg-indigo-900/50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500"
                          >
                            <RotateCcw size={11} aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isPinned}
                          aria-label={
                            isPinned
                              ? 'Hide Party Notes box from map'
                              : 'Show Party Notes box on map'
                          }
                          title={
                            isPinned
                              ? 'Pinned on canvas — click to hide'
                              : 'Pin Party Notes on the canvas'
                          }
                          onClick={() => onTogglePartyLoreBox(node.id)}
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500 ${
                            isPinned
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white/80 dark:bg-slate-800/80 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700 hover:border-blue-400'
                          }`}
                        >
                          <MapPin size={10} aria-hidden="true" />
                          <span>{isPinned ? 'On Map' : 'Map'}</span>
                        </button>
                      </>
                    )
                  })()}
                  <button
                    type="button"
                    onClick={() => setPreviewPartyLinks((v) => !v)}
                    className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {previewPartyLinks ? <Edit3 size={11} /> : <Eye size={11} />}
                    <span>{previewPartyLinks ? 'Edit' : 'Preview [[Links]]'}</span>
                  </button>
                </div>
              )}
            </div>
            {editablePartyNotes && !previewPartyLinks ? (
              <WikiLinkTextarea
                rows={4}
                placeholder="Write your party's notes, clues, or theories here (type [[ to link entities)..."
                value={partyText}
                nodes={allNodes}
                hideSecrets={isPlayerView}
                onCommitStart={() => onCommitPartyNotesStart?.()}
                onChange={(val) => onUpdateNodePartyNotes?.(node.id, val)}
              />
            ) : (
              <RichLoreView
                text={partyText}
                nodes={allNodes}
                isPlayerView={isPlayerView}
                onNavigateToNode={onNavigateToNode}
                emptyText="No party notes recorded yet."
              />
            )}
          </div>
        )}

        {!isPlayerView && (dmText || f.voiceCue) && (
          <div className="flex flex-col gap-2 p-3 rounded-lg bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60">
            <span className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
              <VenetianMask size={15} aria-hidden="true" /> DM Secrets (Hidden in Player View)
            </span>
            {f.voiceCue && (
              <p className="text-xs text-amber-900 dark:text-amber-200 bg-amber-100/70 dark:bg-amber-900/40 px-2 py-1 rounded">
                <strong>Voice / Mannerism:</strong> {f.voiceCue}
              </p>
            )}
            {dmText && (
              <RichLoreView
                text={dmText}
                nodes={allNodes}
                isPlayerView={false}
                onNavigateToNode={onNavigateToNode}
              />
            )}
          </div>
        )}

        {allEdges && (
          <ConnectionsBacklinksSection
            nodeId={node.id}
            nodes={allNodes}
            edges={allEdges}
            hideSecrets={isPlayerView}
            campaignGraphs={campaignGraphs}
            activeMapId={activeMapId}
            onNavigateGlobal={onNavigateGlobal}
            onNavigateToNode={onNavigateToNode}
            onSelectEdge={onSelectEdge}
          />
        )}
      </div>
    </aside>
  )
}
