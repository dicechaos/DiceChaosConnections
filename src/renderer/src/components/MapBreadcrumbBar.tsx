import { useRef, useState } from 'react'
import { MapStackFrame, SubMapDocument } from '../types'
import { availableIcons } from '../utils/icons'
import SubMapPickerPopover, { SubMapPickerItem } from './SubMapPickerPopover'
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  EyeOff,
  FolderKanban,
  Layers,
  Lock,
  Globe,
  Upload,
  Download,
  MonitorPlay
} from 'lucide-react'

interface MapBreadcrumbBarProps {
  campaignTitle: string
  activeMapStack: MapStackFrame[]
  activeSubMap: SubMapDocument | null
  canEdit: boolean
  isPlayerScreenOpen?: boolean
  isMaskedByHiddenOwner?: boolean
  siblingSubMaps?: SubMapPickerItem[]
  onNavigateDepth: (depth: number) => void
  onSwitchSiblingSubMap?: (subMapId: string) => void
  onCreateSiblingSubMap?: () => void
  onToggleVisibility?: () => void
  onImportUpdate?: () => void
  onExportSubMap?: () => void
  onSyncMapToPlayerScreen?: () => void
}

export default function MapBreadcrumbBar({
  campaignTitle,
  activeMapStack,
  activeSubMap,
  canEdit,
  isPlayerScreenOpen = false,
  isMaskedByHiddenOwner = false,
  siblingSubMaps = [],
  onNavigateDepth,
  onSwitchSiblingSubMap,
  onCreateSiblingSubMap,
  onToggleVisibility,
  onImportUpdate,
  onExportSubMap,
  onSyncMapToPlayerScreen
}: MapBreadcrumbBarProps) {
  const [siblingPickerAnchor, setSiblingPickerAnchor] = useState<DOMRect | null>(null)
  const siblingBtnRef = useRef<HTMLButtonElement>(null)

  if (activeMapStack.length === 0 || !activeSubMap) return null

  const isPublic = Boolean(activeSubMap.playerVisible)
  const topFrame = activeMapStack[activeMapStack.length - 1]
  const hasMultipleSiblings = siblingSubMaps.length > 1 && Boolean(onSwitchSiblingSubMap)
  const activeSiblingIdx = siblingSubMaps.findIndex((s) => s.id === activeSubMap.id)

  return (
    <nav
      aria-label="Nested map hierarchy"
      className="no-export shrink-0 min-h-[34px] dcc-chrome-bar border-b px-2.5 py-1 flex items-center justify-between gap-2 z-25 select-none bg-sky-50/70 dark:bg-[#0d152b]"
    >
      {/* Left: Back Button + Clickable Breadcrumb Trail */}
      <div className="flex items-center gap-1.5 min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onNavigateDepth(activeMapStack.length - 1)}
          title="Return to parent map (Alt+←)"
          className="shrink-0 px-2 py-0.5 min-h-6 rounded-md bg-slate-200/80 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] text-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <ArrowLeft size={12} aria-hidden="true" />
          <span>Back</span>
        </button>

        <ol className="dcc-scroll-fade-x flex items-center gap-1 min-w-0 text-xs">
          <li className="shrink-0 flex items-center gap-1">
            <button
              type="button"
              onClick={() => onNavigateDepth(0)}
              className="px-1.5 py-0.5 rounded hover:bg-slate-200/70 dark:hover:bg-[#1f2e54] text-slate-600 dark:text-slate-300 font-semibold transition-colors cursor-pointer truncate max-w-44"
              title={`Return to Overmap: ${campaignTitle}`}
            >
              {campaignTitle || 'Overmap'}
            </button>
          </li>

          {activeMapStack.map((frame, idx) => {
            const isCurrent = idx === activeMapStack.length - 1
            const depth = idx + 1
            return (
              <li key={`${frame.subMapId}-${idx}`} className="shrink-0 flex items-center gap-1">
                <ChevronRight
                  size={12}
                  aria-hidden="true"
                  className="text-slate-400 dark:text-slate-500 shrink-0"
                />
                {isCurrent ? (
                  (() => {
                    const customTitle = activeSubMap.title?.trim()
                    const defaultTitle = `${frame.ownerLabel}'s Map`
                    const showCustomTitle =
                      Boolean(customTitle) &&
                      customTitle !== defaultTitle &&
                      customTitle !== frame.ownerLabel
                    const pillLabel = showCustomTitle
                      ? `${frame.ownerLabel} · ${customTitle}`
                      : frame.ownerLabel
                    const OwnerGroupIcon =
                      frame.ownerIsGroup
                        ? (frame.ownerGroupIcon && availableIcons[frame.ownerGroupIcon]) ||
                          FolderKanban
                        : null
                    if (hasMultipleSiblings) {
                      return (
                        <button
                          ref={siblingBtnRef}
                          type="button"
                          aria-current="page"
                          aria-haspopup="menu"
                          aria-expanded={Boolean(siblingPickerAnchor)}
                          onClick={(e) => {
                            e.stopPropagation()
                            const rect = (siblingBtnRef.current || e.currentTarget).getBoundingClientRect()
                            setSiblingPickerAnchor((prev) => (prev ? null : rect))
                          }}
                          title={`${customTitle || defaultTitle} — Click to switch between ${siblingSubMaps.length} nested maps on ${frame.ownerLabel}`}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-600/15 hover:bg-sky-600/25 dark:bg-sky-500/20 dark:hover:bg-sky-500/30 border border-sky-500/45 text-sky-800 dark:text-sky-200 font-bold truncate max-w-80 transition-colors cursor-pointer"
                        >
                          {OwnerGroupIcon ? (
                            <OwnerGroupIcon
                              size={11}
                              className="shrink-0 text-amber-600 dark:text-amber-400"
                              aria-hidden="true"
                            />
                          ) : (
                            <Layers
                              size={11}
                              className="shrink-0 text-sky-600 dark:text-sky-400"
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate">{pillLabel}</span>
                          <span className="text-[10px] font-semibold opacity-75 shrink-0">
                            ({activeSubMap.nodes.length})
                          </span>
                          <span className="px-1 rounded bg-sky-500/20 text-[9px] font-extrabold shrink-0">
                            {activeSiblingIdx >= 0 ? activeSiblingIdx + 1 : 1}/{siblingSubMaps.length}
                          </span>
                          <ChevronDown size={11} className="shrink-0 opacity-80" aria-hidden="true" />
                        </button>
                      )
                    }
                    return (
                      <span
                        aria-current="page"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-600/15 dark:bg-sky-500/20 border border-sky-500/35 text-sky-800 dark:text-sky-200 font-bold truncate max-w-72"
                        title={customTitle || defaultTitle}
                      >
                        {OwnerGroupIcon ? (
                          <OwnerGroupIcon
                            size={11}
                            className="shrink-0 text-amber-600 dark:text-amber-400"
                            aria-hidden="true"
                          />
                        ) : (
                          <Layers
                            size={11}
                            className="shrink-0 text-sky-600 dark:text-sky-400"
                            aria-hidden="true"
                          />
                        )}
                        <span className="truncate">{pillLabel}</span>
                        <span className="text-[10px] font-semibold opacity-75 shrink-0">
                          ({activeSubMap.nodes.length})
                        </span>
                      </span>
                    )
                  })()
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigateDepth(depth)}
                    className="px-1.5 py-0.5 rounded hover:bg-slate-200/70 dark:hover:bg-[#1f2e54] text-slate-600 dark:text-slate-300 font-semibold transition-colors cursor-pointer truncate max-w-40"
                  >
                    {frame.ownerLabel}
                  </button>
                )}
              </li>
            )
          })}
        </ol>
      </div>

      <SubMapPickerPopover
        open={Boolean(siblingPickerAnchor)}
        anchorRect={siblingPickerAnchor}
        ownerLabel={topFrame.ownerLabel}
        items={siblingSubMaps}
        activeSubMapId={activeSubMap.id}
        hideSecrets={!canEdit}
        canCreate={canEdit && Boolean(onCreateSiblingSubMap)}
        onSelect={(smId) => onSwitchSiblingSubMap?.(smId)}
        onCreateBlank={onCreateSiblingSubMap}
        onClose={() => setSiblingPickerAnchor(null)}
      />

      {/* Right: Privacy Toggle, Player TV Sync & Standalone Import/Export */}
      <div className="flex items-center gap-1.5 shrink-0">
        {canEdit && onToggleVisibility ? (
          <button
            type="button"
            aria-pressed={isPublic}
            onClick={onToggleVisibility}
            title={
              isPublic
                ? 'Player-Visible Sub-Map: players can browse this sub-map on Player TV & Player Handouts (hidden cards & DM secrets inside are still scrubbed). Click to make Private.'
                : 'Private Sub-Map (DM Only): completely hidden from Player View, Player TV & Player Handouts. Click to make Player-Visible.'
            }
            className={`px-2 py-0.5 min-h-6 rounded-md border text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
              isPublic
                ? 'bg-emerald-500/15 dark:bg-emerald-500/20 border-emerald-500/45 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-500/25'
                : 'bg-amber-500/15 dark:bg-amber-500/20 border-amber-500/45 text-amber-800 dark:text-amber-200 hover:bg-amber-500/25'
            }`}
          >
            {isPublic ? (
              <>
                <Globe size={11} aria-hidden="true" />
                <span>Player-Visible</span>
              </>
            ) : (
              <>
                <Lock size={11} aria-hidden="true" />
                <span>Private (DM Only)</span>
              </>
            )}
          </button>
        ) : (
          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold inline-flex items-center gap-1">
            <Globe size={10} aria-hidden="true" />
            <span>Nested Map</span>
          </span>
        )}

        {canEdit && isPublic && isMaskedByHiddenOwner && (
          <span
            title="A parent group or entity is hidden from players, so this Player-Visible nested map stays hidden on Player View & Player TV until revealed."
            className="px-2 py-0.5 min-h-6 rounded-md bg-amber-500/15 dark:bg-amber-500/20 border border-amber-500/45 text-amber-800 dark:text-amber-200 text-[10px] font-bold inline-flex items-center gap-1"
          >
            <EyeOff size={10} aria-hidden="true" />
            <span>Hidden Owner</span>
          </span>
        )}

        {canEdit && isPlayerScreenOpen && !isPublic && (
          <span
            title="Because this sub-map is Private, the 2nd-Screen Player TV stays safely on the Overmap"
            className="hidden xl:inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-300/90 px-1.5"
          >
            Player TV stays on Overmap
          </span>
        )}

        {canEdit && isPlayerScreenOpen && isPublic && onSyncMapToPlayerScreen && (
          <button
            type="button"
            disabled={isMaskedByHiddenOwner}
            onClick={onSyncMapToPlayerScreen}
            title={
              isMaskedByHiddenOwner
                ? 'Reveal the hidden parent group or entity before showing this nested map on Player TV'
                : 'Show this public sub-map on the 2nd-Screen Player TV'
            }
            className="px-2 py-0.5 min-h-6 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <MonitorPlay size={11} aria-hidden="true" />
            <span className="hidden lg:inline">Show on TV</span>
          </button>
        )}

        {canEdit && onImportUpdate && (
          <button
            type="button"
            onClick={onImportUpdate}
            title="Import or merge an updated .dcmind / .json file into this nested map"
            className="px-2 py-0.5 min-h-6 rounded-md bg-slate-200/80 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] text-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Upload size={11} aria-hidden="true" />
            <span className="hidden md:inline">Import / Merge</span>
          </button>
        )}

        {onExportSubMap && (
          <button
            type="button"
            onClick={onExportSubMap}
            title="Export this nested map as a standalone .dcmind file"
            className="px-2 py-0.5 min-h-6 rounded-md bg-slate-200/80 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] text-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Download size={11} aria-hidden="true" />
            <span className="hidden md:inline">Export .dcmind</span>
          </button>
        )}
      </div>
    </nav>
  )
}
