import { useMemo } from 'react'
import { DndNode, MapStackFrame } from '../types'
import {
  collectCanonicalEntityPovAppearances,
  MaterializedCampaignGraphs
} from '../utils/subMapPipeline'
import { getLensBadgeClasses } from '../utils/subMapLens'
import { ArrowUpRight, ChevronRight, Globe, Layers, Lock } from 'lucide-react'

interface EntityPovMatrixSectionProps {
  node: DndNode
  campaignGraphs: MaterializedCampaignGraphs
  activeMapId: string | null
  hideSecrets: boolean
  onNavigateGlobal?: (target: { nodeId?: string; mapPath: MapStackFrame[] }) => void
}

export default function EntityPovMatrixSection({
  node,
  campaignGraphs,
  activeMapId,
  hideSecrets,
  onNavigateGlobal
}: EntityPovMatrixSectionProps) {
  const appearances = useMemo(
    () =>
      collectCanonicalEntityPovAppearances(node, campaignGraphs, {
        hideSecrets,
        activeMapId
      }),
    [node, campaignGraphs, hideSecrets, activeMapId]
  )

  const otherViewsCount = appearances.filter((a) => !a.isCurrentMap).length
  if (appearances.length <= 1 || otherViewsCount === 0) return null

  return (
    <details
      open={appearances.length <= 4}
      className="group rounded-lg bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 overflow-hidden"
    >
      <summary className="list-none flex items-center gap-1.5 px-2.5 py-2 cursor-pointer select-none text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 transition-colors">
        <ChevronRight
          size={13}
          aria-hidden="true"
          className="shrink-0 text-slate-400 transition-transform duration-150 group-open:rotate-90"
        />
        <Layers size={13} className="shrink-0 text-violet-500" aria-hidden="true" />
        <span className="truncate">
          Seen Across Maps ({appearances.length} {appearances.length === 1 ? 'view' : 'views'})
        </span>
      </summary>

      <div className="px-2.5 pb-2.5 pt-1 flex flex-col gap-1.5 border-t border-slate-200/70 dark:border-slate-700/60">
        {appearances.map((item) => (
          <div
            key={`${item.mapId || '__overmap__'}::${item.localNodeId}`}
            className={`p-2 rounded-md border flex flex-col gap-1 ${
              item.isCurrentMap
                ? 'bg-sky-50/80 dark:bg-sky-950/40 border-sky-300/80 dark:border-sky-700/70'
                : 'bg-white/85 dark:bg-slate-950/50 border-slate-200/80 dark:border-slate-700/80'
            }`}
          >
            <div className="flex items-start justify-between gap-1.5">
              <div className="min-w-0 flex flex-col gap-0.5">
                <div className="flex items-center gap-1 min-w-0">
                  <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate">
                    {item.mapTitle}
                  </span>
                  {item.isCurrentMap && (
                    <span className="px-1 py-0.2 rounded bg-sky-600 text-white text-[9px] font-bold uppercase tracking-wide shrink-0">
                      Here
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  {item.mapId !== null && !hideSecrets && (
                    <span
                      className={`inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-bold ${
                        item.playerVisible
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {item.playerVisible ? (
                        <Globe size={8} aria-hidden="true" />
                      ) : (
                        <Lock size={8} aria-hidden="true" />
                      )}
                      <span>{item.playerVisible ? 'Public' : 'Private'}</span>
                    </span>
                  )}
                  {item.lensTag && (
                    <span
                      className={`inline-flex items-center px-1.5 py-0.2 rounded-full border text-[9px] font-bold ${getLensBadgeClasses(
                        item.lensColor
                      )}`}
                    >
                      {item.lensTag}
                    </span>
                  )}
                  <span className="text-[9.5px] text-slate-500 dark:text-slate-400">
                    {item.localEdgeCount} {item.localEdgeCount === 1 ? 'link' : 'links'}
                  </span>
                </div>
              </div>
              {!item.isCurrentMap && onNavigateGlobal && (
                <button
                  type="button"
                  onClick={() =>
                    onNavigateGlobal({ nodeId: item.localNodeId, mapPath: item.mapPath })
                  }
                  className="shrink-0 px-1.5 py-1 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-[10px] font-bold inline-flex items-center gap-0.5 cursor-pointer transition-colors"
                >
                  <span>Open</span>
                  <ArrowUpRight size={10} aria-hidden="true" />
                </button>
              )}
            </div>

            {item.povNotes ? (
              <p className="text-[10.5px] leading-snug text-slate-600 dark:text-slate-300 line-clamp-2 italic">
                “{item.povNotes}”
              </p>
            ) : (
              <p className="text-[10px] text-slate-400 dark:text-slate-500">
                {item.mapId === null ? 'Canonical Overmap entry' : 'No local POV notes yet'}
              </p>
            )}
          </div>
        ))}
      </div>
    </details>
  )
}
