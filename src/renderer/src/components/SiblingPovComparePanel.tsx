import { useState } from 'react'
import { DndEdge, DndNode } from '../types'
import { SiblingPovComparisonResult } from '../utils/siblingPovDiff'
import { getLensBadgeClasses } from '../utils/subMapLens'
import { ArrowRightLeft, ChevronDown, ChevronRight, ChevronUp, GitCompareArrows } from 'lucide-react'

interface SiblingPovComparePanelProps {
  comparison: SiblingPovComparisonResult
  selectedNode?: DndNode
  selectedEdge?: DndEdge
  onOpenMapB: () => void
  onSelectNodeA?: (nodeId: string) => void
}

export default function SiblingPovComparePanel({
  comparison,
  selectedNode,
  selectedEdge,
  onOpenMapB,
  onSelectNodeA
}: SiblingPovComparePanelProps) {
  const [collapsed, setCollapsed] = useState(false)
  const nodeDiff = selectedNode ? comparison.nodeDiffByAId.get(selectedNode.id) : undefined
  const edgeDiff = selectedEdge ? comparison.edgeDiffByAId.get(selectedEdge.id) : undefined

  return (
    <div className="rounded-xl border border-violet-300/80 dark:border-violet-700/70 bg-violet-50/75 dark:bg-violet-950/35 p-2.5 flex flex-col gap-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10.5px] font-bold uppercase tracking-wider text-violet-900 dark:text-violet-200 inline-flex items-center gap-1.5 min-w-0">
          <GitCompareArrows size={13} className="text-violet-600 dark:text-violet-400 shrink-0" aria-hidden="true" />
          <span className="truncate">Rashomon POV Diff</span>
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onOpenMapB}
            className="px-2 py-0.5 rounded-md bg-violet-600 hover:bg-violet-700 text-white text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <ArrowRightLeft size={10} aria-hidden="true" />
            <span>Open Map B</span>
          </button>
          <button
            type="button"
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expand Rashomon POV Diff' : 'Collapse Rashomon POV Diff'}
            title={collapsed ? 'Expand Rashomon POV Diff' : 'Collapse Rashomon POV Diff'}
            onClick={() => setCollapsed((c) => !c)}
            className="p-0.5 rounded text-violet-700 dark:text-violet-300 hover:bg-violet-200/60 dark:hover:bg-violet-800/50 cursor-pointer"
          >
            {collapsed ? (
              <ChevronDown size={13} aria-hidden="true" />
            ) : (
              <ChevronUp size={13} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {!collapsed && (
      <>
      {/* Selected Node Comparison */}
      {nodeDiff && (
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-1">
            <span
              className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold uppercase ${
                nodeDiff.status === 'onlyInA'
                  ? 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-200'
                  : nodeDiff.status === 'diverged'
                    ? 'bg-amber-500/20 text-amber-800 dark:text-amber-200'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {nodeDiff.status === 'onlyInA'
                ? 'Only in Map A'
                : nodeDiff.status === 'diverged'
                  ? 'Diverged'
                  : 'Identical'}
            </span>
            {nodeDiff.reasons.map((r) => (
              <span key={r} className="text-[10px] text-violet-800 dark:text-violet-200">
                · {r}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-white/85 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 p-2 flex flex-col gap-1">
              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-[9.5px] font-bold uppercase text-sky-700 dark:text-sky-300 truncate">
                  A: {comparison.mapATitle}
                </span>
                {comparison.mapALensTag && (
                  <span
                    className={`px-1 rounded-full border text-[8.5px] font-bold ${getLensBadgeClasses(
                      comparison.mapALensColor
                    )}`}
                  >
                    {comparison.mapALensTag}
                  </span>
                )}
              </div>
              <p className="text-[10.5px] leading-snug text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
                {nodeDiff.nodeA.data?.povNotes?.trim() || 'No local POV notes'}
              </p>
              {nodeDiff.nodeA.data?.rumorsNotes?.trim() &&
                nodeDiff.nodeA.data?.rumorsNotes?.trim() !==
                  nodeDiff.nodeB?.data?.rumorsNotes?.trim() && (
                  <p className="text-[10px] leading-snug text-teal-800 dark:text-teal-300 border-t border-teal-200/70 dark:border-teal-800/50 pt-1 whitespace-pre-wrap">
                    <strong>Rumors:</strong> {nodeDiff.nodeA.data.rumorsNotes.trim()}
                  </p>
                )}
            </div>
            <div className="rounded-lg bg-white/85 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 p-2 flex flex-col gap-1">
              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-[9.5px] font-bold uppercase text-violet-700 dark:text-violet-300 truncate">
                  B: {comparison.mapBTitle}
                </span>
                {comparison.mapBLensTag && (
                  <span
                    className={`px-1 rounded-full border text-[8.5px] font-bold ${getLensBadgeClasses(
                      comparison.mapBLensColor
                    )}`}
                  >
                    {comparison.mapBLensTag}
                  </span>
                )}
              </div>
              <p className="text-[10.5px] leading-snug text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
                {nodeDiff.nodeB
                  ? nodeDiff.nodeB.data?.povNotes?.trim() || 'No local POV notes'
                  : 'Not present in Map B'}
              </p>
              {nodeDiff.nodeB?.data?.rumorsNotes?.trim() &&
                nodeDiff.nodeB?.data?.rumorsNotes?.trim() !==
                  nodeDiff.nodeA.data?.rumorsNotes?.trim() && (
                  <p className="text-[10px] leading-snug text-teal-800 dark:text-teal-300 border-t border-teal-200/70 dark:border-teal-800/50 pt-1 whitespace-pre-wrap">
                    <strong>Rumors:</strong> {nodeDiff.nodeB.data.rumorsNotes.trim()}
                  </p>
                )}
            </div>
          </div>
        </div>
      )}

      {/* Selected Edge Comparison */}
      {edgeDiff && (
        <div className="flex flex-col gap-1.5">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-white/85 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 p-2">
              <div className="text-[9.5px] font-bold uppercase text-sky-700 dark:text-sky-300 mb-0.5">
                A: Relationship
              </div>
              <div className="font-bold text-[11px] text-slate-800 dark:text-slate-100">
                {edgeDiff.edgeA.data?.label || 'Unlabeled'}
              </div>
              {edgeDiff.edgeA.data?.publicNotes && (
                <p className="text-[10px] text-slate-600 dark:text-slate-300 mt-1 line-clamp-3">
                  {edgeDiff.edgeA.data.publicNotes}
                </p>
              )}
            </div>
            <div className="rounded-lg bg-white/85 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 p-2">
              <div className="text-[9.5px] font-bold uppercase text-violet-700 dark:text-violet-300 mb-0.5">
                B: Relationship
              </div>
              {edgeDiff.edgeB ? (
                <>
                  <div className="font-bold text-[11px] text-slate-800 dark:text-slate-100">
                    {edgeDiff.edgeB.data?.label || 'Unlabeled'}
                  </div>
                  {edgeDiff.edgeB.data?.publicNotes && (
                    <p className="text-[10px] text-slate-600 dark:text-slate-300 mt-1 line-clamp-3">
                      {edgeDiff.edgeB.data.publicNotes}
                    </p>
                  )}
                </>
              ) : (
                <div className="text-[10.5px] italic text-slate-400">Absent in Map B</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Divergence Digest */}
      <details
        open={!nodeDiff && !edgeDiff}
        className="group rounded-lg border border-violet-200/80 dark:border-violet-800/60 bg-white/65 dark:bg-slate-950/40 overflow-hidden"
      >
        <summary className="list-none px-2.5 py-1.5 flex items-center gap-1.5 cursor-pointer select-none text-[11px] font-bold text-violet-900 dark:text-violet-200">
          <ChevronRight
            size={12}
            aria-hidden="true"
            className="shrink-0 transition-transform group-open:rotate-90"
          />
          <span>
            Divergence Digest ({comparison.stats.divergedNodes} mod · +{comparison.stats.onlyInANodes} A · +{comparison.stats.onlyInBNodes} B)
          </span>
        </summary>
        <div className="px-2.5 pb-2 pt-1 flex flex-col gap-1.5 border-t border-violet-200/60 dark:border-violet-800/50 text-[10.5px]">
          {onSelectNodeA &&
            Array.from(comparison.nodeDiffByAId.values())
              .filter((d) => d.status !== 'unchanged')
              .slice(0, 8)
              .map((d) => (
                <button
                  key={d.nodeAId}
                  type="button"
                  onClick={() => onSelectNodeA(d.nodeAId)}
                  className="w-full text-left px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-violet-400 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
                    {d.nodeA.data?.label}
                  </span>
                  <span
                    className={`shrink-0 text-[9px] font-bold uppercase ${
                      d.status === 'onlyInA'
                        ? 'text-emerald-600 dark:text-emerald-300'
                        : 'text-amber-600 dark:text-amber-300'
                    }`}
                  >
                    {d.status === 'onlyInA' ? 'Only A' : 'Diff'}
                  </span>
                </button>
              ))}
          {comparison.onlyInBNodes.length > 0 && (
            <div className="pt-1 border-t border-violet-200/50 dark:border-violet-800/40">
              <div className="text-[9.5px] font-bold uppercase text-rose-700 dark:text-rose-300 mb-1">
                Only in Map B ({comparison.onlyInBNodes.length})
              </div>
              <div className="flex flex-wrap gap-1">
                {comparison.onlyInBNodes.slice(0, 10).map((nb) => (
                  <button
                    key={nb.id}
                    type="button"
                    onClick={onOpenMapB}
                    className="px-1.5 py-0.5 rounded bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-[10px] font-semibold text-rose-800 dark:text-rose-200 hover:underline cursor-pointer"
                  >
                    {nb.data?.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </details>
      </>
      )}
    </div>
  )
}
