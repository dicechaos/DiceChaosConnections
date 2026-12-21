import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MapStackFrame, SubMapLensColor } from '../types'
import {
  AtlasTreeOwnerNode,
  AtlasTreeSubMapNode,
  buildAtlasTree,
  MaterializedCampaignGraphs
} from '../utils/subMapPipeline'
import { getLensBadgeClasses, SUBMAP_LENS_PRESETS } from '../utils/subMapLens'
import { availableIcons } from '../utils/icons'
import {
  ChevronDown,
  ChevronRight,
  Compass,
  Copy,
  Download,
  EyeOff,
  FolderKanban,
  GitCompareArrows,
  Globe,
  Home,
  Layers,
  LocateFixed,
  Lock,
  Map as MapIcon,
  Maximize2,
  MonitorPlay,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Unlink2,
  Upload,
  X
} from 'lucide-react'

interface AtlasNavigatorDrawerProps {
  open: boolean
  onClose: () => void
  graphs: MaterializedCampaignGraphs
  campaignTitle: string
  activeMapId: string | null
  hideSecrets: boolean
  canEdit: boolean
  isPlayerScreenOpen?: boolean
  onNavigateMapPath: (mapPath: MapStackFrame[]) => void
  onJumpToOwner?: (parentMapPath: MapStackFrame[], ownerNodeId: string) => void
  onCompareWithActive?: (targetSubMapId: string) => void
  onDuplicateSubMap?: (ownerNodeId: string, subMapId: string) => void
  onToggleSubMapVisibility?: (subMapId: string, nextVisible: boolean) => void
  onRenameSubMap?: (subMapId: string, nextTitle: string) => void
  onSetLensTag?: (subMapId: string, lensTag: string, lensColor?: SubMapLensColor) => void
  onBatchSetVisibility?: (subMapIds: string[], playerVisible: boolean) => void
  onCreateBlankSubMapForOwner?: (ownerNodeId: string) => void
  onImportSubMapForOwner?: (ownerNodeId: string) => void
  onExportSubMapById?: (subMapId: string) => void
  onDetachSubMap?: (
    ownerNodeId: string,
    subMapId: string,
    title: string,
    ownerLabel: string
  ) => void
  onCreatePortalToSubMap?: (sm: AtlasTreeSubMapNode) => void
  onSyncSubMapToPlayerScreen?: (mapPath: MapStackFrame[]) => void
  onFitView?: () => void
  onOpenHealthCheck?: () => void
  onCopyMapPath?: (pathText: string) => void
  onCompareSibling?: (
    ownerNodeId: string,
    mapAId: string,
    mapBId: string,
    mapPathA: MapStackFrame[]
  ) => void
}

type VisibilityFilter = 'all' | 'public' | 'private'

type AtlasContextMenuState =
  | { kind: 'submap'; x: number; y: number; subMap: AtlasTreeSubMapNode }
  | {
      kind: 'owner'
      x: number
      y: number
      owner: AtlasTreeOwnerNode
      ownerKey: string
      isCollapsed: boolean
    }
  | { kind: 'root'; x: number; y: number }

function collectAllOwnerKeys(owners: ReadonlyArray<AtlasTreeOwnerNode>, out: Set<string>): void {
  for (const owner of owners) {
    out.add(`${owner.parentMapId || '__root__'}::${owner.ownerNodeId}`)
    for (const sm of owner.subMaps) {
      collectAllOwnerKeys(sm.childOwners, out)
    }
  }
}

function collectFirstOtherSubMapId(
  owners: ReadonlyArray<AtlasTreeOwnerNode>,
  excludeId: string
): string | null {
  for (const owner of owners) {
    for (const sm of owner.subMaps) {
      if (sm.subMapId !== excludeId) return sm.subMapId
      const nested = collectFirstOtherSubMapId(sm.childOwners, excludeId)
      if (nested) return nested
    }
  }
  return null
}

function buildMapPathString(campaignTitle: string, sm: AtlasTreeSubMapNode): string {
  return [
    campaignTitle || 'Overmap',
    ...sm.mapPath.map((frame, idx) =>
      idx === sm.mapPath.length - 1 ? `${frame.ownerLabel} · ${sm.title}` : frame.ownerLabel
    )
  ].join(' > ')
}

function isMapPathUnmaskedByHiddenOwner(
  mapPath: MapStackFrame[],
  graphs: MaterializedCampaignGraphs
): boolean {
  let parentList = graphs.rootNodes
  for (const frame of mapPath) {
    const owner = parentList.find((n) => n.id === frame.ownerNodeId)
    if (!owner || owner.data?.isHidden) return false
    parentList = graphs.subMaps[frame.subMapId]?.nodes || []
  }
  return mapPath.length > 0
}

export default function AtlasNavigatorDrawer({
  open,
  onClose,
  graphs,
  campaignTitle,
  activeMapId,
  hideSecrets,
  canEdit,
  isPlayerScreenOpen = false,
  onNavigateMapPath,
  onJumpToOwner,
  onCompareWithActive,
  onDuplicateSubMap,
  onToggleSubMapVisibility,
  onRenameSubMap,
  onSetLensTag,
  onBatchSetVisibility,
  onCreateBlankSubMapForOwner,
  onImportSubMapForOwner,
  onExportSubMapById,
  onDetachSubMap,
  onCreatePortalToSubMap,
  onSyncSubMapToPlayerScreen,
  onFitView,
  onOpenHealthCheck,
  onCopyMapPath,
  onCompareSibling
}: AtlasNavigatorDrawerProps) {
  const [query, setQuery] = useState('')
  const [visFilter, setVisFilter] = useState<VisibilityFilter>('all')
  const [collapsedOwners, setCollapsedOwners] = useState<Set<string>>(() => new Set())
  const [contextMenu, setContextMenu] = useState<AtlasContextMenuState | null>(null)
  const [menuPos, setMenuPos] = useState<{ left: number; top: number }>({ left: 0, top: 0 })
  const [renamingSubMapId, setRenamingSubMapId] = useState<string | null>(null)
  const [draftTitle, setDraftTitle] = useState('')
  const menuRef = useRef<HTMLDivElement>(null)
  const renameInputRef = useRef<HTMLInputElement>(null)
  const lastCompositionEndAtRef = useRef<number | null>(null)

  const tree = useMemo(
    () =>
      buildAtlasTree(graphs, {
        hideSecrets,
        campaignTitle,
        activeMapId
      }),
    [graphs, hideSecrets, campaignTitle, activeMapId]
  )

  const trimmedQuery = query.trim().toLowerCase()

  const filterSubMap = (sm: AtlasTreeSubMapNode): AtlasTreeSubMapNode | null => {
    const filteredChildren: AtlasTreeOwnerNode[] = []
    for (const childOwner of sm.childOwners) {
      const filteredChild = filterOwner(childOwner)
      if (filteredChild) filteredChildren.push(filteredChild)
    }

    const visOk =
      visFilter === 'all' ||
      (visFilter === 'public' && sm.playerVisible) ||
      (visFilter === 'private' && !sm.playerVisible)

    let queryOk = true
    if (trimmedQuery) {
      const doc = graphs.subMaps[sm.subMapId]
      const matchesMeta =
        sm.title.toLowerCase().includes(trimmedQuery) ||
        sm.ownerLabel.toLowerCase().includes(trimmedQuery) ||
        (sm.lensTag || '').toLowerCase().includes(trimmedQuery)
      const matchesMember = Boolean(
        doc?.nodes?.some(
          (n) =>
            (!hideSecrets || !n.data?.isHidden) &&
            (n.data?.label || '').toLowerCase().includes(trimmedQuery)
        )
      )
      queryOk = matchesMeta || matchesMember
    }

    if ((visOk && queryOk) || filteredChildren.length > 0) {
      return { ...sm, childOwners: filteredChildren }
    }
    return null
  }

  const filterOwner = (owner: AtlasTreeOwnerNode): AtlasTreeOwnerNode | null => {
    const nextSubs: AtlasTreeSubMapNode[] = []
    for (const sm of owner.subMaps) {
      const kept = filterSubMap(sm)
      if (kept) nextSubs.push(kept)
    }
    if (nextSubs.length === 0) return null
    return { ...owner, subMaps: nextSubs }
  }

  const visibleOwners = useMemo(() => {
    if (!trimmedQuery && visFilter === 'all') return tree.owners
    const out: AtlasTreeOwnerNode[] = []
    for (const owner of tree.owners) {
      const kept = filterOwner(owner)
      if (kept) out.push(kept)
    }
    return out
  }, [tree.owners, trimmedQuery, visFilter, graphs.subMaps, hideSecrets])

  const allOwnerKeys = useMemo(() => {
    const s = new Set<string>()
    collectAllOwnerKeys(tree.owners, s)
    return s
  }, [tree.owners])

  useEffect(() => {
    if (!open) {
      setContextMenu(null)
      setRenamingSubMapId(null)
    }
  }, [open])

  useEffect(() => {
    if (!renamingSubMapId) return
    const frame = requestAnimationFrame(() => {
      renameInputRef.current?.focus()
      renameInputRef.current?.select()
    })
    return () => cancelAnimationFrame(frame)
  }, [renamingSubMapId])

  useLayoutEffect(() => {
    if (!contextMenu) return
    const margin = 10
    const menuWidth = menuRef.current?.offsetWidth || 256
    const menuHeight = menuRef.current?.offsetHeight || 260
    let left = contextMenu.x
    let top = contextMenu.y
    if (left + menuWidth > window.innerWidth - margin) {
      left = Math.max(margin, window.innerWidth - menuWidth - margin)
    }
    if (left < margin) left = margin
    if (top + menuHeight > window.innerHeight - margin) {
      top = Math.max(margin, window.innerHeight - menuHeight - margin)
    }
    if (top < margin) top = margin
    setMenuPos({ left, top })
    const frame = requestAnimationFrame(() => {
      const firstBtn = menuRef.current?.querySelector<HTMLButtonElement>(
        'button[role="menuitem"]:not(:disabled)'
      )
      firstBtn?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [contextMenu])

  useEffect(() => {
    if (!contextMenu) return
    const close = () => setContextMenu(null)
    const handlePointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        close()
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close()
      }
    }
    document.addEventListener('pointerdown', handlePointerDown, true)
    window.addEventListener('keydown', handleKeyDown, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true)
      window.removeEventListener('keydown', handleKeyDown, true)
      window.removeEventListener('resize', close)
    }
  }, [contextMenu])

  if (!open) return null

  const toggleOwnerCollapsed = (key: string) => {
    setCollapsedOwners((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const allExpanded = collapsedOwners.size === 0
  const hasActiveFilter = Boolean(trimmedQuery) || visFilter !== 'all'

  const openAtlasMenu = (e: React.MouseEvent, state: AtlasContextMenuState) => {
    e.preventDefault()
    e.stopPropagation()
    setContextMenu(state)
  }

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]:not(:disabled)')
    )
    if (items.length === 0) return
    e.preventDefault()
    const currentIdx = items.indexOf(document.activeElement as HTMLButtonElement)
    let nextIdx = 0
    if (e.key === 'ArrowDown') nextIdx = currentIdx < 0 ? 0 : (currentIdx + 1) % items.length
    else if (e.key === 'ArrowUp')
      nextIdx = currentIdx <= 0 ? items.length - 1 : currentIdx - 1
    else if (e.key === 'Home') nextIdx = 0
    else if (e.key === 'End') nextIdx = items.length - 1
    items[nextIdx]?.focus()
  }

  const startInlineRename = (sm: AtlasTreeSubMapNode) => {
    if (!canEdit || !onRenameSubMap) return
    setContextMenu(null)
    setDraftTitle(sm.title)
    setRenamingSubMapId(sm.subMapId)
  }

  const commitInlineRename = (sm: AtlasTreeSubMapNode) => {
    const clean = draftTitle.trim()
    setRenamingSubMapId(null)
    if (clean && clean !== sm.title && onRenameSubMap) {
      onRenameSubMap(sm.subMapId, clean)
    }
  }

  const copyPath = (pathText: string) => {
    try {
      void navigator.clipboard?.writeText(pathText).catch(() => {})
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
    onCopyMapPath?.(pathText)
    setContextMenu(null)
  }

  const menuItemClass =
    'w-full px-3 py-1.5 text-left flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/90 focus-visible:bg-slate-100 dark:focus-visible:bg-slate-800/90 focus-visible:outline-none transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed'

  const renderSubMapRow = (sm: AtlasTreeSubMapNode) => {
    const canCompare = sm.siblingIds.length >= 2 && Boolean(onCompareSibling)
    const compareTargetId = sm.siblingIds.find((id) => id !== sm.subMapId)
    const isRenaming = renamingSubMapId === sm.subMapId

    return (
      <div key={sm.subMapId} className="flex flex-col">
        <div
          onContextMenu={(e) => {
            if ((e.target as HTMLElement).closest('input, textarea')) return
            openAtlasMenu(e, { kind: 'submap', x: e.clientX, y: e.clientY, subMap: sm })
          }}
          className={`group flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] transition-colors ${
            sm.isActive
              ? 'bg-sky-600/15 dark:bg-sky-500/20 text-sky-900 dark:text-sky-100 ring-1 ring-sky-500/45 font-bold'
              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 font-medium'
          }`}
        >
          {isRenaming ? (
            <div className="flex-1 min-w-0 flex items-center gap-1.5">
              <span
                className={`w-4 h-4 rounded shrink-0 inline-flex items-center justify-center ${
                  sm.playerVisible ? 'bg-emerald-600 text-white' : 'bg-indigo-700 text-white'
                }`}
              >
                <Layers size={10} aria-hidden="true" />
              </span>
              <input
                ref={renameInputRef}
                type="text"
                value={draftTitle}
                maxLength={80}
                aria-label={`Rename ${sm.title}`}
                onChange={(e) => setDraftTitle(e.target.value)}
                onCompositionEnd={() => {
                  lastCompositionEndAtRef.current = performance.now()
                }}
                onKeyDown={(e) => {
                  e.stopPropagation()
                  if (e.nativeEvent.isComposing || e.keyCode === 229) return
                  if (
                    e.key === 'Enter' &&
                    lastCompositionEndAtRef.current !== null &&
                    performance.now() - lastCompositionEndAtRef.current < 80
                  ) {
                    return
                  }
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    commitInlineRename(sm)
                  } else if (e.key === 'Escape') {
                    e.preventDefault()
                    setRenamingSubMapId(null)
                  }
                }}
                onBlur={() => commitInlineRename(sm)}
                className="flex-1 min-w-0 dcc-surface-input border border-sky-500 rounded px-1.5 py-0.5 text-[11px] font-semibold outline-none"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onNavigateMapPath(sm.mapPath)}
              className="flex-1 min-w-0 flex items-center gap-1.5 text-left cursor-pointer"
              title={`${sm.title} (${sm.nodeCount} items · ${sm.edgeCount} links) — Right-click for options`}
            >
              <span
                className={`w-4 h-4 rounded shrink-0 inline-flex items-center justify-center ${
                  sm.playerVisible
                    ? 'bg-emerald-600 text-white'
                    : 'bg-indigo-700 text-white'
                }`}
              >
                <Layers size={10} aria-hidden="true" />
              </span>
              <span className="flex-1 min-w-0 flex flex-col">
                <span className="truncate leading-tight">{sm.title}</span>
                <span className="flex items-center gap-1 mt-0.5 flex-wrap">
                  {!hideSecrets && !sm.playerVisible && (
                    <EyeOff
                      size={9}
                      className="text-amber-500 shrink-0"
                      aria-label="Private DM Only"
                    />
                  )}
                  {sm.lensTag && (
                    <span
                      className={`px-1 py-0 rounded-full border text-[8.5px] font-bold leading-tight ${getLensBadgeClasses(
                        sm.lensColor
                      )}`}
                    >
                      {sm.lensTag}
                    </span>
                  )}
                  <span className="text-[9px] text-slate-400 dark:text-slate-500 tabular-nums">
                    {sm.nodeCount}n · {sm.edgeCount}e
                  </span>
                </span>
              </span>
            </button>
          )}

          {!isRenaming && (canEdit || canCompare) && (
            <div className="shrink-0 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
              {canCompare && compareTargetId && (
                <button
                  type="button"
                  title="Compare with sibling POV"
                  aria-label={`Compare ${sm.title} with sibling POV`}
                  onClick={(e) => {
                    e.stopPropagation()
                    onCompareSibling!(sm.ownerNodeId, sm.subMapId, compareTargetId, sm.mapPath)
                  }}
                  className="p-0.5 rounded hover:bg-violet-500/20 text-violet-600 dark:text-violet-300 cursor-pointer"
                >
                  <GitCompareArrows size={11} />
                </button>
              )}
              {canEdit && onToggleSubMapVisibility && (
                <button
                  type="button"
                  title={sm.playerVisible ? 'Make Private' : 'Make Public'}
                  aria-label={
                    sm.playerVisible ? `Make ${sm.title} private` : `Make ${sm.title} public`
                  }
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleSubMapVisibility(sm.subMapId, !sm.playerVisible)
                  }}
                  className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 cursor-pointer"
                >
                  {sm.playerVisible ? (
                    <Globe size={11} className="text-emerald-500" />
                  ) : (
                    <Lock size={11} className="text-amber-500" />
                  )}
                </button>
              )}
              {canEdit && onDuplicateSubMap && (
                <button
                  type="button"
                  title="Duplicate as Alternate POV…"
                  aria-label={`Duplicate ${sm.title} as alternate POV`}
                  onClick={(e) => {
                    e.stopPropagation()
                    onDuplicateSubMap(sm.ownerNodeId, sm.subMapId)
                  }}
                  className="p-0.5 rounded hover:bg-sky-500/20 text-sky-600 dark:text-sky-300 cursor-pointer"
                >
                  <Copy size={11} />
                </button>
              )}
            </div>
          )}
        </div>

        {sm.childOwners.length > 0 && (
          <div className="ml-3 pl-2 border-l border-slate-200/80 dark:border-slate-700/70 flex flex-col gap-0.5 mt-0.5">
            {sm.childOwners.map(renderOwnerNode)}
          </div>
        )}
      </div>
    )
  }

  const renderOwnerNode = (owner: AtlasTreeOwnerNode) => {
    const key = `${owner.parentMapId || '__root__'}::${owner.ownerNodeId}`
    const isCollapsed = !trimmedQuery && collapsedOwners.has(key)
    const OwnerIcon = owner.isGroup
      ? (owner.groupIcon && availableIcons[owner.groupIcon]) || FolderKanban
      : Layers

    return (
      <div key={key} className="flex flex-col gap-0.5">
        <button
          type="button"
          aria-expanded={!isCollapsed}
          onClick={() => toggleOwnerCollapsed(key)}
          onContextMenu={(e) =>
            openAtlasMenu(e, {
              kind: 'owner',
              x: e.clientX,
              y: e.clientY,
              owner,
              ownerKey: key,
              isCollapsed
            })
          }
          className="w-full flex items-center gap-1 px-1 py-1 rounded-md text-left hover:bg-slate-100/80 dark:hover:bg-slate-800/70 text-[11px] font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          {isCollapsed ? (
            <ChevronRight size={12} className="shrink-0 text-slate-400" aria-hidden="true" />
          ) : (
            <ChevronDown size={12} className="shrink-0 text-slate-400" aria-hidden="true" />
          )}
          <OwnerIcon
            size={11}
            className={`shrink-0 ${
              owner.isGroup
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-sky-600 dark:text-sky-400'
            }`}
            aria-hidden="true"
          />
          <span className="truncate flex-1">{owner.ownerLabel}</span>
          {!hideSecrets && owner.isHidden && (
            <EyeOff size={9} className="text-amber-500 shrink-0" aria-label="Hidden owner" />
          )}
          <span className="text-[9.5px] font-bold px-1 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0 tabular-nums">
            {owner.subMaps.length}
          </span>
        </button>

        {!isCollapsed && (
          <div className="ml-3 pl-2 border-l border-slate-200/80 dark:border-slate-700/70 flex flex-col gap-0.5">
            {owner.subMaps.map(renderSubMapRow)}
          </div>
        )}
      </div>
    )
  }

  return (
    <aside
      aria-label="Atlas Navigator"
      data-testid="atlas-navigator-drawer"
      onContextMenu={(e) => {
        if ((e.target as HTMLElement).closest('input, textarea')) return
        e.preventDefault()
        setContextMenu({ kind: 'root', x: e.clientX, y: e.clientY })
      }}
      className="no-export h-full w-[272px] shrink-0 dcc-surface-panel dcc-panel-contain shadow-xl border-r z-20 flex flex-col pointer-events-auto"
    >
      <div className="px-3 py-2.5 border-b border-slate-200/80 dark:border-slate-700/60 dcc-chrome-bar flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <MapIcon size={14} className="text-sky-500 shrink-0" aria-hidden="true" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-100 whitespace-nowrap">
            Atlas
          </span>
          <span className="px-1.5 py-0.2 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300 text-[10px] font-bold tabular-nums shrink-0">
            {tree.totalAccessibleSubMaps}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {allOwnerKeys.size > 0 && (
            <button
              type="button"
              onClick={() =>
                setCollapsedOwners(allExpanded ? new Set(allOwnerKeys) : new Set())
              }
              className="text-[10px] font-semibold text-sky-600 dark:text-sky-400 hover:underline px-1 cursor-pointer"
            >
              {allExpanded ? 'Collapse' : 'Expand'}
            </button>
          )}
          <button
            type="button"
            aria-label="Close Atlas Navigator"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-[#1f2e54] cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="px-2.5 py-2 border-b border-slate-200/70 dark:border-slate-700/60 flex flex-col gap-1.5 shrink-0">
        <div className="relative">
          <Search
            size={12}
            aria-hidden="true"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search maps, lenses, or entities…"
            aria-label="Search Atlas maps"
            className="w-full dcc-surface-input border rounded-md pl-7 pr-2 py-1 text-[11px] outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
        {!hideSecrets && (
          <div
            role="group"
            aria-label="Filter Atlas maps by visibility"
            className="grid grid-cols-3 rounded-md border border-slate-300/80 dark:border-slate-700 overflow-hidden text-[10px] font-bold"
          >
            {(['all', 'public', 'private'] as VisibilityFilter[]).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={visFilter === mode}
                onClick={() => setVisFilter(mode)}
                className={`py-1 capitalize cursor-pointer transition-colors ${
                  mode !== 'all' ? 'border-l border-slate-300/80 dark:border-slate-700' : ''
                } ${
                  visFilter === mode
                    ? 'bg-sky-600 text-white'
                    : 'bg-white dark:bg-[#172342] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1f2e54]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="dcc-scroll-y dcc-scroll-shadow p-2 flex flex-col gap-1 overflow-y-auto overscroll-contain [scrollbar-gutter:stable] min-h-0 flex-1">
        <button
          type="button"
          onClick={() => onNavigateMapPath([])}
          onContextMenu={(e) =>
            openAtlasMenu(e, { kind: 'root', x: e.clientX, y: e.clientY })
          }
          className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-left text-[11.5px] transition-colors cursor-pointer ${
            activeMapId === null
              ? 'bg-sky-600/15 dark:bg-sky-500/20 text-sky-900 dark:text-sky-100 ring-1 ring-sky-500/45 font-bold'
              : 'text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/80 font-semibold'
          }`}
        >
          <span className="flex items-center gap-1.5 min-w-0">
            <Home size={12} className="text-sky-500 shrink-0" aria-hidden="true" />
            <span className="truncate">{campaignTitle || 'Overmap'}</span>
          </span>
          <span className="text-[9.5px] text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
            {tree.rootNodeCount}n · {tree.rootEdgeCount}e
          </span>
        </button>

        {visibleOwners.length > 0 ? (
          <div className="flex flex-col gap-1 mt-1">
            {visibleOwners.map(renderOwnerNode)}
          </div>
        ) : (
          <p className="text-[11px] text-slate-500 dark:text-slate-400 italic px-2 py-4 text-center">
            {tree.totalAccessibleSubMaps === 0
              ? 'No nested maps yet.'
              : 'No maps match this filter.'}
          </p>
        )}
      </div>

      {contextMenu &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            data-testid="atlas-context-menu"
            aria-label={
              contextMenu.kind === 'submap'
                ? `Atlas actions for ${contextMenu.subMap.title}`
                : contextMenu.kind === 'owner'
                  ? `Atlas actions for ${contextMenu.owner.ownerLabel}`
                  : 'Atlas Overmap actions'
            }
            style={{ left: menuPos.left, top: menuPos.top }}
            onKeyDown={handleMenuKeyDown}
            onContextMenu={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            className="nodrag nopan nowheel fixed z-[1250] w-64 max-h-[78dvh] overflow-y-auto dcc-scroll-y rounded-xl border border-slate-200 dark:border-slate-700 bg-white/98 dark:bg-slate-900/98 shadow-xl backdrop-blur-md text-xs text-slate-800 dark:text-slate-100"
          >
            {contextMenu.kind === 'submap' && (() => {
              const sm = contextMenu.subMap
              const siblingTargetId = sm.siblingIds.find((id) => id !== sm.subMapId) || null
              const otherCompareTargetId =
                siblingTargetId || collectFirstOtherSubMapId(tree.owners, sm.subMapId)
              const canCompareWithActive = Boolean(
                activeMapId && activeMapId !== sm.subMapId && onCompareWithActive
              )
              const canShowPlayerTv =
                canEdit &&
                isPlayerScreenOpen &&
                sm.playerVisible &&
                isMapPathUnmaskedByHiddenOwner(sm.mapPath, graphs) &&
                Boolean(onSyncSubMapToPlayerScreen)

              return (
                <>
                  <div className="px-3 py-2 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60">
                    <div className="font-bold text-slate-900 dark:text-slate-100 break-words leading-snug">
                      {sm.title}
                    </div>
                    <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 flex items-center justify-between gap-2">
                      <span className="truncate">{sm.ownerLabel}</span>
                      <span className="shrink-0 tabular-nums">
                        {sm.nodeCount}n · {sm.edgeCount}e
                      </span>
                    </div>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      role="menuitem"
                      disabled={sm.isActive}
                      onClick={() => {
                        onNavigateMapPath(sm.mapPath)
                        setContextMenu(null)
                      }}
                      className={menuItemClass}
                    >
                      <Layers size={13} className="text-sky-500 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {sm.isActive ? 'Current Active Map' : 'Open Map'}
                      </span>
                      {sm.isActive && (
                        <span className="ml-auto text-[9.5px] font-bold px-1.5 rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-300 shrink-0">
                          Active
                        </span>
                      )}
                    </button>

                    {onJumpToOwner && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onJumpToOwner(sm.mapPath.slice(0, -1), sm.ownerNodeId)
                          setContextMenu(null)
                        }}
                        className={menuItemClass}
                      >
                        <LocateFixed
                          size={13}
                          className="text-sky-500 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          Jump to {sm.ownerLabel} on Parent Map
                        </span>
                      </button>
                    )}

                    {canCompareWithActive ? (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onCompareWithActive!(sm.subMapId)
                          setContextMenu(null)
                        }}
                        className={menuItemClass}
                      >
                        <GitCompareArrows
                          size={13}
                          className="text-violet-500 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">Compare with Active Map</span>
                      </button>
                    ) : (
                      onCompareSibling &&
                      otherCompareTargetId && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onCompareSibling(
                              sm.ownerNodeId,
                              sm.subMapId,
                              otherCompareTargetId,
                              sm.mapPath
                            )
                            setContextMenu(null)
                          }}
                          className={menuItemClass}
                        >
                          <GitCompareArrows
                            size={13}
                            className="text-violet-500 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">
                            {siblingTargetId
                              ? 'Compare with Sibling POV…'
                              : 'Compare with Another Sub-Map…'}
                          </span>
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => copyPath(buildMapPathString(campaignTitle, sm))}
                      className={menuItemClass}
                    >
                      <Copy size={13} className="text-slate-500 shrink-0" aria-hidden="true" />
                      <span>Copy Map Path</span>
                    </button>
                  </div>

                  {canEdit && (
                    <div className="border-t border-slate-200/80 dark:border-slate-800 py-1">
                      {onRenameSubMap && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => startInlineRename(sm)}
                          className={menuItemClass}
                        >
                          <Pencil size={13} className="text-sky-500 shrink-0" aria-hidden="true" />
                          <span>Rename Map…</span>
                        </button>
                      )}
                      {onToggleSubMapVisibility && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onToggleSubMapVisibility(sm.subMapId, !sm.playerVisible)
                            setContextMenu(null)
                          }}
                          className={menuItemClass}
                        >
                          {sm.playerVisible ? (
                            <Lock
                              size={13}
                              className="text-amber-500 shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <Globe
                              size={13}
                              className="text-emerald-500 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            {sm.playerVisible
                              ? 'Make Private (DM Only)'
                              : 'Make Player-Visible'}
                          </span>
                        </button>
                      )}
                      {onSetLensTag && (
                        <div className="px-3 py-1.5 border-y border-slate-200/70 dark:border-slate-800/80 flex flex-col gap-1 my-0.5">
                          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <Sparkles size={10} aria-hidden="true" /> Set Lens Tag
                            </span>
                            {sm.lensTag && (
                              <button
                                type="button"
                                onClick={() => {
                                  onSetLensTag(sm.subMapId, '', undefined)
                                  setContextMenu(null)
                                }}
                                className="text-[10px] font-semibold text-rose-500 hover:underline normal-case tracking-normal cursor-pointer"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {SUBMAP_LENS_PRESETS.slice(0, 6).map((preset) => (
                              <button
                                key={preset.label}
                                type="button"
                                onClick={() => {
                                  onSetLensTag(sm.subMapId, preset.label, preset.color)
                                  setContextMenu(null)
                                }}
                                className={`px-1.5 py-0 rounded-full border text-[9px] font-bold cursor-pointer hover:opacity-100 ${getLensBadgeClasses(
                                  preset.color
                                )} ${
                                  sm.lensTag === preset.label
                                    ? 'ring-1 ring-sky-500'
                                    : 'opacity-80'
                                }`}
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      {onDuplicateSubMap && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onDuplicateSubMap(sm.ownerNodeId, sm.subMapId)
                            setContextMenu(null)
                          }}
                          className={menuItemClass}
                        >
                          <Copy size={13} className="text-sky-500 shrink-0" aria-hidden="true" />
                          <span>Duplicate as Alternate POV…</span>
                        </button>
                      )}
                      {onCreatePortalToSubMap && (
                        <button
                          type="button"
                          role="menuitem"
                          disabled={sm.subMapId === activeMapId}
                          title={
                            sm.subMapId === activeMapId
                              ? 'Already viewing this map'
                              : !sm.playerVisible
                                ? 'Drops a DM-Only portal node on the current canvas'
                                : 'Drops a cross-map portal node on the current canvas'
                          }
                          onClick={() => {
                            onCreatePortalToSubMap(sm)
                            setContextMenu(null)
                          }}
                          className={menuItemClass}
                        >
                          <Compass
                            size={13}
                            className="text-indigo-500 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">Drop Portal to This Map on Canvas</span>
                        </button>
                      )}
                      {canShowPlayerTv && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onSyncSubMapToPlayerScreen!(sm.mapPath)
                            setContextMenu(null)
                          }}
                          className={menuItemClass}
                        >
                          <MonitorPlay
                            size={13}
                            className="text-emerald-500 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Show on Player TV</span>
                        </button>
                      )}
                    </div>
                  )}

                  {onExportSubMapById && (
                    <div className="border-t border-slate-200/80 dark:border-slate-800 py-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onExportSubMapById(sm.subMapId)
                          setContextMenu(null)
                        }}
                        className={menuItemClass}
                      >
                        <Download
                          size={13}
                          className="text-slate-500 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Export Sub-Map (.dcmind)…</span>
                      </button>
                    </div>
                  )}

                  {canEdit && onDetachSubMap && (
                    <div className="border-t border-slate-200/80 dark:border-slate-800 py-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onDetachSubMap(sm.ownerNodeId, sm.subMapId, sm.title, sm.ownerLabel)
                          setContextMenu(null)
                        }}
                        className="w-full px-3 py-1.5 text-left flex items-center gap-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 focus-visible:bg-rose-50 dark:focus-visible:bg-rose-950/60 focus-visible:outline-none transition-colors cursor-pointer"
                      >
                        <Unlink2 size={13} className="shrink-0" aria-hidden="true" />
                        <span>Detach Sub-Map…</span>
                      </button>
                    </div>
                  )}
                </>
              )
            })()}

            {contextMenu.kind === 'owner' && (() => {
              const { owner, ownerKey, isCollapsed } = contextMenu
              const hasPrivate = owner.subMaps.some((s) => !s.playerVisible)
              const hasPublic = owner.subMaps.some((s) => s.playerVisible)
              const allIds = owner.subMaps.map((s) => s.subMapId)

              return (
                <>
                  <div className="px-3 py-2 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60">
                    <div className="font-bold text-slate-900 dark:text-slate-100 truncate">
                      {owner.ownerLabel}
                    </div>
                    <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 flex items-center justify-between gap-2">
                      <span>{owner.isGroup ? 'Group' : owner.entityType}</span>
                      <span className="tabular-nums">
                        {owner.subMaps.length} {owner.subMaps.length === 1 ? 'map' : 'maps'}
                      </span>
                    </div>
                  </div>
                  <div className="py-1">
                    {onJumpToOwner && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onJumpToOwner(owner.parentMapPath, owner.ownerNodeId)
                          setContextMenu(null)
                        }}
                        className={menuItemClass}
                      >
                        <LocateFixed
                          size={13}
                          className="text-sky-500 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          Jump to {owner.ownerLabel} on Parent Map
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        toggleOwnerCollapsed(ownerKey)
                        setContextMenu(null)
                      }}
                      className={menuItemClass}
                    >
                      {isCollapsed ? (
                        <ChevronDown
                          size={13}
                          className="text-slate-500 shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <ChevronRight
                          size={13}
                          className="text-slate-500 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>{isCollapsed ? 'Expand Branch' : 'Collapse Branch'}</span>
                    </button>
                  </div>

                  {canEdit && (
                    <div className="border-t border-slate-200/80 dark:border-slate-800 py-1">
                      {onCreateBlankSubMapForOwner && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onCreateBlankSubMapForOwner(owner.ownerNodeId)
                            setContextMenu(null)
                          }}
                          className={menuItemClass}
                        >
                          <Plus
                            size={13}
                            className="text-emerald-500 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Add Blank Sub-Map</span>
                        </button>
                      )}
                      {onImportSubMapForOwner && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onImportSubMapForOwner(owner.ownerNodeId)
                            setContextMenu(null)
                          }}
                          className={menuItemClass}
                        >
                          <Upload
                            size={13}
                            className="text-indigo-500 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Import Sub-Map (.dcmind)…</span>
                        </button>
                      )}
                      {owner.subMaps.length >= 2 && onBatchSetVisibility && (
                        <>
                          {hasPrivate && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                onBatchSetVisibility(allIds, true)
                                setContextMenu(null)
                              }}
                              className={menuItemClass}
                            >
                              <Globe
                                size={13}
                                className="text-emerald-500 shrink-0"
                                aria-hidden="true"
                              />
                              <span>Make All Maps Public ({owner.subMaps.length})</span>
                            </button>
                          )}
                          {hasPublic && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                onBatchSetVisibility(allIds, false)
                                setContextMenu(null)
                              }}
                              className={menuItemClass}
                            >
                              <Lock
                                size={13}
                                className="text-amber-500 shrink-0"
                                aria-hidden="true"
                              />
                              <span>Make All Maps Private ({owner.subMaps.length})</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </>
              )
            })()}

            {contextMenu.kind === 'root' && (
              <>
                <div className="px-3 py-2 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60">
                  <div className="font-bold text-slate-900 dark:text-slate-100 truncate">
                    {campaignTitle || 'Overmap'}
                  </div>
                  <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {tree.rootNodeCount}n · {tree.rootEdgeCount}e · {tree.totalAccessibleSubMaps}{' '}
                    {tree.totalAccessibleSubMaps === 1 ? 'sub-map' : 'sub-maps'}
                  </div>
                </div>
                <div className="py-1">
                  {activeMapId !== null && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onNavigateMapPath([])
                        setContextMenu(null)
                      }}
                      className={menuItemClass}
                    >
                      <Home size={13} className="text-sky-500 shrink-0" aria-hidden="true" />
                      <span>Open Overmap</span>
                    </button>
                  )}
                  {allOwnerKeys.size > 0 && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setCollapsedOwners(allExpanded ? new Set(allOwnerKeys) : new Set())
                        setContextMenu(null)
                      }}
                      className={menuItemClass}
                    >
                      <Layers size={13} className="text-indigo-500 shrink-0" aria-hidden="true" />
                      <span>
                        {allExpanded ? 'Collapse All Branches' : 'Expand All Branches'}
                      </span>
                    </button>
                  )}
                  {hasActiveFilter && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setQuery('')
                        setVisFilter('all')
                        setContextMenu(null)
                      }}
                      className={menuItemClass}
                    >
                      <RotateCcw
                        size={13}
                        className="text-amber-500 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Reset Search &amp; Filters</span>
                    </button>
                  )}
                  {onFitView && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onFitView()
                        setContextMenu(null)
                      }}
                      className={menuItemClass}
                    >
                      <Maximize2
                        size={13}
                        className="text-slate-500 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Fit Current Map in View</span>
                    </button>
                  )}
                  {canEdit && onOpenHealthCheck && (
                    <>
                      <div className="border-t border-slate-200/80 dark:border-slate-800 my-1" />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onOpenHealthCheck()
                          setContextMenu(null)
                        }}
                        className={menuItemClass}
                      >
                        <ShieldCheck
                          size={13}
                          className="text-emerald-500 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Run Campaign Health Check</span>
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>,
          document.body
        )}
    </aside>
  )
}
