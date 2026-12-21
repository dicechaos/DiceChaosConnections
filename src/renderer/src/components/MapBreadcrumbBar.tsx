import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MapStackFrame, SubMapDocument, SubMapLensColor } from '../types'
import { availableIcons } from '../utils/icons'
import { getLensBadgeClasses, SUBMAP_LENS_PRESETS } from '../utils/subMapLens'
import { IncomingPortalRef } from '../utils/subMapPipeline'
import SubMapPickerPopover, { SubMapPickerItem } from './SubMapPickerPopover'
import {
  ArrowDownLeft,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  CornerUpLeft,
  EyeOff,
  Feather,
  FolderKanban,
  GitCompareArrows,
  Home,
  Layers,
  LocateFixed,
  Lock,
  Globe,
  Map as MapIcon,
  Maximize2,
  MonitorPlay,
  Pencil,
  Plus,
  Sparkles,
  Unlink2,
  Upload,
  Download,
  X
} from 'lucide-react'

interface MapBreadcrumbBarProps {
  campaignTitle: string
  activeMapStack: MapStackFrame[]
  activeSubMap: SubMapDocument | null
  canEdit: boolean
  isPlayerScreenOpen?: boolean
  isMaskedByHiddenOwner?: boolean
  siblingSubMaps?: SubMapPickerItem[]
  canCompareMaps?: boolean
  incomingPortals?: IncomingPortalRef[]
  onJumpToIncomingPortal?: (ref: IncomingPortalRef) => void
  onSetNarratorSubtitle?: (subtitle: string) => void
  isAtlasOpen?: boolean
  isComparingSiblings?: boolean
  portalReturnTarget?: { label: string } | null
  onToggleAtlas?: () => void
  onToggleCompareSiblings?: () => void
  onReturnFromPortal?: () => void
  onNavigateDepth: (depth: number) => void
  onSwitchSiblingSubMap?: (subMapId: string) => void
  onCreateSiblingSubMap?: () => void
  onRenameSubMap?: (nextTitle: string) => void
  onSetLensTag?: (lensTag: string, lensColor?: SubMapLensColor) => void
  onToggleVisibility?: () => void
  onImportUpdate?: () => void
  onExportSubMap?: () => void
  onExportSubMapById?: (subMapId: string) => void
  onSyncMapToPlayerScreen?: () => void
  onJumpToFrameOwner?: (depth: number, ownerNodeId: string) => void
  onFitView?: () => void
  onDuplicateActiveSubMap?: () => void
  onDetachActiveSubMap?: () => void
  onCopyBreadcrumbPath?: (pathText: string) => void
}

interface BreadcrumbContextMenuState {
  kind: 'root' | 'ancestor' | 'current'
  x: number
  y: number
  depth?: number
  frame?: MapStackFrame
}

export default function MapBreadcrumbBar({
  campaignTitle,
  activeMapStack,
  activeSubMap,
  canEdit,
  isPlayerScreenOpen = false,
  isMaskedByHiddenOwner = false,
  siblingSubMaps = [],
  canCompareMaps,
  incomingPortals = [],
  onJumpToIncomingPortal,
  onSetNarratorSubtitle,
  isAtlasOpen = false,
  isComparingSiblings = false,
  portalReturnTarget = null,
  onToggleAtlas,
  onToggleCompareSiblings,
  onReturnFromPortal,
  onNavigateDepth,
  onSwitchSiblingSubMap,
  onCreateSiblingSubMap,
  onRenameSubMap,
  onSetLensTag,
  onToggleVisibility,
  onImportUpdate,
  onExportSubMap,
  onExportSubMapById,
  onSyncMapToPlayerScreen,
  onJumpToFrameOwner,
  onFitView,
  onDuplicateActiveSubMap,
  onDetachActiveSubMap,
  onCopyBreadcrumbPath
}: MapBreadcrumbBarProps) {
  const [siblingPickerAnchor, setSiblingPickerAnchor] = useState<DOMRect | null>(null)
  const [contextMenu, setContextMenu] = useState<BreadcrumbContextMenuState | null>(null)
  const [menuPos, setMenuPos] = useState<{ left: number; top: number }>({ left: 0, top: 0 })
  const [isRenaming, setIsRenaming] = useState(false)
  const [draftTitle, setDraftTitle] = useState('')
  const [isEditingSubtitle, setIsEditingSubtitle] = useState(false)
  const [draftSubtitle, setDraftSubtitle] = useState('')
  const [incomingOpen, setIncomingOpen] = useState(false)
  const siblingBtnRef = useRef<HTMLButtonElement>(null)
  const incomingBtnRef = useRef<HTMLButtonElement>(null)
  const incomingPopoverRef = useRef<HTMLDivElement>(null)
  const subtitleInputRef = useRef<HTMLInputElement>(null)
  const renameTriggerRef = useRef<HTMLButtonElement>(null)
  const renameInputRef = useRef<HTMLInputElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const lastCompositionEndAtRef = useRef<number | null>(null)
  const lastRenameClosedAtRef = useRef<number>(0)
  const renameInputId = useId()

  useEffect(() => {
    setIsRenaming(false)
    setIsEditingSubtitle(false)
    setIncomingOpen(false)
    setContextMenu(null)
  }, [activeSubMap?.id])

  useEffect(() => {
    if (!isEditingSubtitle) return
    const frame = requestAnimationFrame(() => {
      subtitleInputRef.current?.focus()
      subtitleInputRef.current?.select()
    })
    return () => cancelAnimationFrame(frame)
  }, [isEditingSubtitle])

  useEffect(() => {
    if (!incomingOpen) return
    const handleDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (
        incomingPopoverRef.current &&
        !incomingPopoverRef.current.contains(target) &&
        incomingBtnRef.current &&
        !incomingBtnRef.current.contains(target)
      ) {
        setIncomingOpen(false)
      }
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIncomingOpen(false)
    }
    document.addEventListener('pointerdown', handleDown, true)
    window.addEventListener('keydown', handleKey, true)
    return () => {
      document.removeEventListener('pointerdown', handleDown, true)
      window.removeEventListener('keydown', handleKey, true)
    }
  }, [incomingOpen])

  useEffect(() => {
    if (!isRenaming) return
    const frame = requestAnimationFrame(() => {
      renameInputRef.current?.focus()
      renameInputRef.current?.select()
    })
    return () => cancelAnimationFrame(frame)
  }, [isRenaming])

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
    window.addEventListener('scroll', close, true)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true)
      window.removeEventListener('keydown', handleKeyDown, true)
      window.removeEventListener('resize', close)
      window.removeEventListener('scroll', close, true)
    }
  }, [contextMenu])

  if (activeMapStack.length === 0 || !activeSubMap) return null

  const isPublic = Boolean(activeSubMap.playerVisible)
  const topFrame = activeMapStack[activeMapStack.length - 1]
  const hasMultipleSiblings = siblingSubMaps.length > 1 && Boolean(onSwitchSiblingSubMap)
  const showCompareButton =
    Boolean(onToggleCompareSiblings) && (canCompareMaps ?? hasMultipleSiblings)
  const canEditSubtitle = canEdit && Boolean(onSetNarratorSubtitle)
  const activeSubtitle = activeSubMap.narratorSubtitle?.trim() || ''
  const activeSiblingIdx = siblingSubMaps.findIndex((s) => s.id === activeSubMap.id)
  const canRename = canEdit && Boolean(onRenameSubMap)
  const activeTitleText = activeSubMap.title?.trim() || `${topFrame.ownerLabel}'s Map`
  const fullPathText = [
    campaignTitle || 'Overmap',
    ...activeMapStack.map((frame, idx) =>
      idx === activeMapStack.length - 1 ? `${frame.ownerLabel} · ${activeTitleText}` : frame.ownerLabel
    )
  ].join(' > ')

  const openContextMenu = (
    e: React.MouseEvent,
    state: BreadcrumbContextMenuState
  ) => {
    e.preventDefault()
    e.stopPropagation()
    setSiblingPickerAnchor(null)
    setContextMenu(state)
  }

  const copyPath = () => {
    try {
      void navigator.clipboard?.writeText(fullPathText).catch(() => {})
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
    onCopyBreadcrumbPath?.(fullPathText)
    setContextMenu(null)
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
      nextIdx = currentIdx < 0 ? items.length - 1 : (currentIdx - 1 + items.length) % items.length
    else if (e.key === 'Home') nextIdx = 0
    else if (e.key === 'End') nextIdx = items.length - 1
    items[nextIdx]?.focus()
  }

  const menuItemClass =
    'w-full px-3 py-1.5 text-left flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/90 focus-visible:bg-slate-100 dark:focus-visible:bg-slate-800/90 focus-visible:outline-none transition-colors cursor-pointer'

  const startRename = () => {
    if (!canRename) return
    if (performance.now() - lastRenameClosedAtRef.current < 160) return
    setSiblingPickerAnchor(null)
    setDraftTitle(activeSubMap.title?.trim() || `${topFrame.ownerLabel}'s Map`)
    setIsRenaming(true)
  }

  const cancelRename = () => {
    lastRenameClosedAtRef.current = performance.now()
    setIsRenaming(false)
    requestAnimationFrame(() => renameTriggerRef.current?.focus())
  }

  const commitRename = () => {
    lastRenameClosedAtRef.current = performance.now()
    const trimmed = draftTitle.trim()
    const current = (activeSubMap.title || '').trim()
    if (trimmed && trimmed !== current) {
      onRenameSubMap?.(trimmed)
    }
    setIsRenaming(false)
    requestAnimationFrame(() => renameTriggerRef.current?.focus())
  }

  const startSubtitleEdit = () => {
    if (!canEditSubtitle) return
    setContextMenu(null)
    setDraftSubtitle(activeSubtitle)
    setIsEditingSubtitle(true)
  }

  const commitSubtitle = () => {
    const trimmed = draftSubtitle.trim().slice(0, 140)
    if (trimmed !== activeSubtitle) {
      onSetNarratorSubtitle?.(trimmed)
    }
    setIsEditingSubtitle(false)
  }

  return (
    <div className="no-export shrink-0 flex flex-col z-25 select-none">
    <nav
      aria-label="Nested map hierarchy"
      onContextMenu={(e) => openContextMenu(e, { kind: 'current', x: e.clientX, y: e.clientY })}
      className="shrink-0 min-h-[34px] dcc-chrome-bar border-b px-2.5 py-1 flex items-center justify-between gap-2 bg-sky-50/70 dark:bg-[#0d152b]"
    >
      {/* Left: Atlas Toggle + Portal Return + Back Button + Clickable Breadcrumb Trail */}
      <div className="flex items-center gap-1.5 min-w-0 flex-1">
        {onToggleAtlas && (
          <button
            type="button"
            aria-pressed={isAtlasOpen}
            onClick={onToggleAtlas}
            title="Toggle Atlas Navigator tree (Ctrl+Shift+M)"
            className={`shrink-0 px-2 py-0.5 min-h-6 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 border transition-colors cursor-pointer ${
              isAtlasOpen
                ? 'bg-sky-600 border-sky-600 text-white'
                : 'bg-slate-200/80 dark:bg-[#172342] border-transparent hover:bg-slate-200 dark:hover:bg-[#1f2e54] text-slate-700 dark:text-slate-200'
            }`}
          >
            <MapIcon size={11} aria-hidden="true" />
            <span className="hidden sm:inline">Atlas</span>
          </button>
        )}
        {portalReturnTarget && onReturnFromPortal && (
          <button
            type="button"
            onClick={onReturnFromPortal}
            title={`Return through portal to ${portalReturnTarget.label}`}
            className="shrink-0 px-2 py-0.5 min-h-6 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer max-w-44"
          >
            <CornerUpLeft size={11} className="shrink-0" aria-hidden="true" />
            <span className="truncate">Return: {portalReturnTarget.label}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => onNavigateDepth(activeMapStack.length - 1)}
          onContextMenu={(e) => openContextMenu(e, { kind: 'root', x: e.clientX, y: e.clientY })}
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
              onContextMenu={(e) => openContextMenu(e, { kind: 'root', x: e.clientX, y: e.clientY })}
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
                    if (canRename && isRenaming) {
                      return (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault()
                            commitRename()
                          }}
                          className="inline-flex items-center gap-1"
                        >
                          <label htmlFor={renameInputId} className="sr-only">
                            Rename nested map
                          </label>
                          <input
                            id={renameInputId}
                            ref={renameInputRef}
                            type="text"
                            value={draftTitle}
                            onChange={(e) => setDraftTitle(e.target.value)}
                            onCompositionEnd={(e) => {
                              lastCompositionEndAtRef.current = e.nativeEvent.timeStamp
                            }}
                            onKeyDown={(e) => {
                              e.stopPropagation()
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                if (e.nativeEvent.isComposing) return
                                if (
                                  lastCompositionEndAtRef.current !== null &&
                                  Math.abs(e.nativeEvent.timeStamp - lastCompositionEndAtRef.current) <
                                    50
                                ) {
                                  return
                                }
                                e.currentTarget.form?.requestSubmit()
                              } else if (e.key === 'Escape') {
                                e.preventDefault()
                                cancelRename()
                              }
                            }}
                            placeholder="Nested map title…"
                            className="h-6 w-52 max-w-[38vw] px-2 rounded-md border border-sky-500 bg-white dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                          />
                          <button
                            type="submit"
                            aria-label="Save nested map name"
                            title="Save name (Enter)"
                            className="p-1 rounded-md bg-sky-600 hover:bg-sky-500 text-white cursor-pointer transition-colors"
                          >
                            <Check size={12} strokeWidth={2.5} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={cancelRename}
                            aria-label="Cancel renaming nested map"
                            title="Cancel (Esc)"
                            className="p-1 rounded-md bg-slate-200/90 hover:bg-slate-300 dark:bg-[#172342] dark:hover:bg-[#23325b] text-slate-700 dark:text-slate-200 cursor-pointer transition-colors"
                          >
                            <X size={12} strokeWidth={2.5} aria-hidden="true" />
                          </button>
                        </form>
                      )
                    }
                    const renameButton = canRename ? (
                      <button
                        ref={renameTriggerRef}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          startRename()
                        }}
                        aria-label="Rename nested map"
                        title="Rename nested map"
                        className="p-1 rounded-md hover:bg-slate-200/80 dark:hover:bg-[#1f2e54] text-slate-500 hover:text-sky-700 dark:text-slate-400 dark:hover:text-sky-300 transition-colors cursor-pointer shrink-0"
                      >
                        <Pencil size={11} aria-hidden="true" />
                      </button>
                    ) : null
                    if (hasMultipleSiblings) {
                      return (
                        <div
                          className="inline-flex items-center gap-0.5 min-w-0"
                          onContextMenu={(e) =>
                            openContextMenu(e, { kind: 'current', x: e.clientX, y: e.clientY })
                          }
                        >
                          <button
                            ref={siblingBtnRef}
                            type="button"
                            aria-current="page"
                            aria-haspopup="menu"
                            aria-expanded={Boolean(siblingPickerAnchor)}
                            onClick={(e) => {
                              e.stopPropagation()
                              const rect = (
                                siblingBtnRef.current || e.currentTarget
                              ).getBoundingClientRect()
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
                            {activeSubMap.lensTag && (
                              <span
                                className={`hidden sm:inline-flex items-center px-1.5 py-0 rounded-full border text-[9px] font-bold leading-tight shrink-0 ${getLensBadgeClasses(
                                  activeSubMap.lensColor
                                )}`}
                              >
                                {activeSubMap.lensTag}
                              </span>
                            )}
                            <span className="text-[10px] font-semibold opacity-75 shrink-0">
                              ({activeSubMap.nodes.length})
                            </span>
                            <span className="px-1 rounded bg-sky-500/20 text-[9px] font-extrabold shrink-0">
                              {activeSiblingIdx >= 0 ? activeSiblingIdx + 1 : 1}/
                              {siblingSubMaps.length}
                            </span>
                            <ChevronDown
                              size={11}
                              className="shrink-0 opacity-80"
                              aria-hidden="true"
                            />
                          </button>
                          {renameButton}
                        </div>
                      )
                    }
                    return (
                      <div
                        className="inline-flex items-center gap-0.5 min-w-0"
                        onContextMenu={(e) =>
                          openContextMenu(e, { kind: 'current', x: e.clientX, y: e.clientY })
                        }
                      >
                        <span
                          aria-current="page"
                          onDoubleClick={canRename ? startRename : undefined}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-600/15 dark:bg-sky-500/20 border border-sky-500/35 text-sky-800 dark:text-sky-200 font-bold truncate max-w-72 ${canRename ? 'cursor-text' : ''}`}
                          title={
                            canRename
                              ? `${customTitle || defaultTitle} — Double-click or click pencil to rename`
                              : customTitle || defaultTitle
                          }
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
                          {activeSubMap.lensTag && (
                            <span
                              className={`hidden sm:inline-flex items-center px-1.5 py-0 rounded-full border text-[9px] font-bold leading-tight shrink-0 ${getLensBadgeClasses(
                                activeSubMap.lensColor
                              )}`}
                            >
                              {activeSubMap.lensTag}
                            </span>
                          )}
                          <span className="text-[10px] font-semibold opacity-75 shrink-0">
                            ({activeSubMap.nodes.length})
                          </span>
                        </span>
                        {renameButton}
                      </div>
                    )
                  })()
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigateDepth(depth)}
                    onContextMenu={(e) =>
                      openContextMenu(e, {
                        kind: 'ancestor',
                        depth,
                        frame,
                        x: e.clientX,
                        y: e.clientY
                      })
                    }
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

      {/* Right: Incoming Portals, Compare POVs, Privacy Toggle, Player TV Sync & Standalone Import/Export */}
      <div className="flex items-center gap-1.5 shrink-0">
        {incomingPortals.length > 0 && onJumpToIncomingPortal && (
          <div className="relative">
            <button
              ref={incomingBtnRef}
              type="button"
              aria-haspopup="menu"
              aria-expanded={incomingOpen}
              data-testid="incoming-portals-btn"
              onClick={() => setIncomingOpen((v) => !v)}
              title={`${incomingPortals.length} incoming portal ${incomingPortals.length === 1 ? 'link points' : 'links point'} to this sub-map`}
              className="px-2 py-0.5 min-h-6 rounded-md border border-indigo-400/45 bg-indigo-500/12 dark:bg-indigo-500/20 hover:bg-indigo-500/25 text-indigo-800 dark:text-indigo-200 text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <ArrowDownLeft size={11} aria-hidden="true" />
              <span className="hidden lg:inline">Incoming</span>
              <span className="tabular-nums">({incomingPortals.length})</span>
            </button>
            {incomingOpen && (
              <div
                ref={incomingPopoverRef}
                role="menu"
                data-testid="incoming-portals-popover"
                aria-label="Incoming portal backlinks"
                className="absolute right-0 mt-1.5 w-72 max-h-64 overflow-y-auto dcc-scroll-y rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-white/98 dark:bg-slate-900/98 shadow-xl backdrop-blur-md z-50 divide-y divide-slate-200/70 dark:divide-slate-800/70"
              >
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-50/70 dark:bg-indigo-950/50">
                  Incoming Portals ({incomingPortals.length})
                </div>
                {incomingPortals.map((ref) => (
                  <button
                    key={ref.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIncomingOpen(false)
                      onJumpToIncomingPortal(ref)
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex flex-col">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                        {ref.sourceLabel}
                        {ref.chipLabel ? ` · “${ref.chipLabel}”` : ''}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {ref.sourceMapLabel} ·{' '}
                        {ref.sourceKind === 'portal-node'
                          ? 'Portal Node'
                          : ref.sourceKind === 'group-chip'
                            ? 'Group Chip'
                            : ref.sourceKind === 'edge-chip'
                              ? 'Connection Chip'
                              : 'Entity Chip'}
                      </span>
                    </div>
                    {ref.dmOnly && canEdit && (
                      <span className="shrink-0 inline-flex items-center gap-0.5 px-1 py-0 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 text-[9px] font-bold">
                        <EyeOff size={9} aria-hidden="true" /> DM
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {showCompareButton && onToggleCompareSiblings && (
          <button
            type="button"
            aria-pressed={isComparingSiblings}
            onClick={onToggleCompareSiblings}
            title="Compare POV maps side-by-side with diff highlights"
            className={`px-2 py-0.5 min-h-6 rounded-md border text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
              isComparingSiblings
                ? 'bg-violet-600 border-violet-600 text-white'
                : 'bg-violet-500/12 dark:bg-violet-500/20 border-violet-500/40 text-violet-800 dark:text-violet-200 hover:bg-violet-500/25'
            }`}
          >
            <GitCompareArrows size={11} aria-hidden="true" />
            <span className="hidden md:inline">Compare</span>
          </button>
        )}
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

      {contextMenu &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={
              contextMenu.kind === 'root'
                ? 'Overmap breadcrumb actions'
                : contextMenu.kind === 'ancestor' && contextMenu.frame
                  ? `${contextMenu.frame.ownerLabel} breadcrumb actions`
                  : `${activeTitleText} breadcrumb actions`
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
            {contextMenu.kind === 'current' && (
              <>
                <div className="px-3 py-2 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60">
                  <div className="font-bold text-slate-900 dark:text-slate-100 break-words leading-snug">
                    {activeTitleText}
                  </div>
                  <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 flex items-center justify-between gap-2">
                    <span className="truncate">{topFrame.ownerLabel}</span>
                    <span className="shrink-0">
                      {activeSubMap.nodes.length}{' '}
                      {activeSubMap.nodes.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                </div>
                <div className="py-1">
                  {onJumpToFrameOwner && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onJumpToFrameOwner(activeMapStack.length, topFrame.ownerNodeId)
                        setContextMenu(null)
                      }}
                      className={menuItemClass}
                    >
                      <LocateFixed size={13} className="text-sky-500 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        Jump to {topFrame.ownerLabel} on Parent Map
                      </span>
                    </button>
                  )}
                  {hasMultipleSiblings && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        const rect = siblingBtnRef.current?.getBoundingClientRect()
                        setContextMenu(null)
                        if (rect) setSiblingPickerAnchor(rect)
                      }}
                      className={menuItemClass}
                    >
                      <Layers size={13} className="text-indigo-500 shrink-0" aria-hidden="true" />
                      <span>Switch Sibling Map… ({siblingSubMaps.length})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onNavigateDepth(activeMapStack.length - 1)
                      setContextMenu(null)
                    }}
                    className={menuItemClass}
                  >
                    <ArrowLeft size={13} className="text-slate-500 shrink-0" aria-hidden="true" />
                    <span>Go Back One Level</span>
                    <span className="ml-auto text-[10px] text-slate-400 shrink-0" aria-hidden="true">
                      Alt+←
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onNavigateDepth(0)
                      setContextMenu(null)
                    }}
                    className={menuItemClass}
                  >
                    <Home size={13} className="text-slate-500 shrink-0" aria-hidden="true" />
                    <span>Return to Overmap</span>
                  </button>
                  {showCompareButton && onToggleCompareSiblings && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onToggleCompareSiblings()
                        setContextMenu(null)
                      }}
                      className={menuItemClass}
                    >
                      <GitCompareArrows
                        size={13}
                        className="text-violet-500 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {isComparingSiblings
                          ? 'Exit Sub-Map Compare'
                          : 'Compare with Another Sub-Map…'}
                      </span>
                      {isComparingSiblings && (
                        <span
                          className="ml-auto text-[10px] text-slate-400 shrink-0"
                          aria-hidden="true"
                        >
                          Esc
                        </span>
                      )}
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
                      <Maximize2 size={13} className="text-slate-500 shrink-0" aria-hidden="true" />
                      <span>Fit Map in View</span>
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={copyPath}
                    className={menuItemClass}
                  >
                    <Copy size={13} className="text-slate-500 shrink-0" aria-hidden="true" />
                    <span>Copy Map Path</span>
                  </button>
                </div>

                {canEdit && (
                  <>
                    <div className="border-t border-slate-200/80 dark:border-slate-800 py-1">
                      {canRename && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setContextMenu(null)
                            startRename()
                          }}
                          className={menuItemClass}
                        >
                          <Pencil size={13} className="text-sky-500 shrink-0" aria-hidden="true" />
                          <span>Rename Nested Map</span>
                        </button>
                      )}
                      {onToggleVisibility && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onToggleVisibility()
                            setContextMenu(null)
                          }}
                          className={menuItemClass}
                        >
                          {isPublic ? (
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
                            {isPublic ? 'Make Private (DM Only)' : 'Make Player-Visible'}
                          </span>
                        </button>
                      )}
                      {onCreateSiblingSubMap && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onCreateSiblingSubMap()
                            setContextMenu(null)
                          }}
                          className={menuItemClass}
                        >
                          <Plus size={13} className="text-emerald-500 shrink-0" aria-hidden="true" />
                          <span className="truncate">
                            New Sibling Map on {topFrame.ownerLabel}
                          </span>
                        </button>
                      )}
                      {onDuplicateActiveSubMap && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onDuplicateActiveSubMap()
                            setContextMenu(null)
                          }}
                          className={menuItemClass}
                        >
                          <Copy size={13} className="text-sky-500 shrink-0" aria-hidden="true" />
                          <span>Duplicate as Alternate POV…</span>
                        </button>
                      )}
                      {onSetNarratorSubtitle && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={startSubtitleEdit}
                          className={menuItemClass}
                        >
                          <Feather size={13} className="text-teal-500 shrink-0" aria-hidden="true" />
                          <span>
                            {activeSubtitle
                              ? 'Edit Narrator Subtitle…'
                              : 'Add Narrator Subtitle…'}
                          </span>
                        </button>
                      )}
                      {onSetLensTag && (
                        <div className="px-3 py-1.5 border-t border-slate-200/70 dark:border-slate-800/80 flex flex-col gap-1">
                          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <Sparkles size={10} aria-hidden="true" /> Set Lens Tag
                            </span>
                            {activeSubMap.lensTag && (
                              <button
                                type="button"
                                onClick={() => {
                                  onSetLensTag('', undefined)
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
                                  onSetLensTag(preset.label, preset.color)
                                  setContextMenu(null)
                                }}
                                className={`px-1.5 py-0 rounded-full border text-[9px] font-bold cursor-pointer hover:opacity-100 ${getLensBadgeClasses(
                                  preset.color
                                )} ${
                                  activeSubMap.lensTag === preset.label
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
                      {isPlayerScreenOpen &&
                        isPublic &&
                        !isMaskedByHiddenOwner &&
                        onSyncMapToPlayerScreen && (
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              onSyncMapToPlayerScreen()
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
                  </>
                )}

                {((canEdit && onImportUpdate) || onExportSubMap) && (
                  <div className="border-t border-slate-200/80 dark:border-slate-800 py-1">
                    {canEdit && onImportUpdate && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onImportUpdate()
                          setContextMenu(null)
                        }}
                        className={menuItemClass}
                      >
                        <Upload size={13} className="text-slate-500 shrink-0" aria-hidden="true" />
                        <span>Import / Merge (.dcmind)…</span>
                      </button>
                    )}
                    {onExportSubMap && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onExportSubMap()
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
                    )}
                  </div>
                )}

                {canEdit && onDetachActiveSubMap && (
                  <div className="border-t border-slate-200/80 dark:border-slate-800 py-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setContextMenu(null)
                        onDetachActiveSubMap()
                      }}
                      className="w-full px-3 py-1.5 text-left flex items-center gap-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 focus-visible:bg-rose-50 dark:focus-visible:bg-rose-950/60 focus-visible:outline-none transition-colors cursor-pointer"
                    >
                      <Unlink2 size={13} className="shrink-0" aria-hidden="true" />
                      <span>Detach This Sub-Map…</span>
                    </button>
                  </div>
                )}
              </>
            )}

            {contextMenu.kind === 'ancestor' && contextMenu.frame && contextMenu.depth !== undefined && (
              <>
                <div className="px-3 py-2 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60">
                  <div className="font-bold text-slate-900 dark:text-slate-100 truncate">
                    Level {contextMenu.depth} · {contextMenu.frame.ownerLabel}
                  </div>
                </div>
                <div className="py-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onNavigateDepth(contextMenu.depth!)
                      setContextMenu(null)
                    }}
                    className={menuItemClass}
                  >
                    <Layers size={13} className="text-sky-500 shrink-0" aria-hidden="true" />
                    <span className="truncate">Open {contextMenu.frame.ownerLabel}&apos;s Map</span>
                  </button>
                  {onJumpToFrameOwner && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onJumpToFrameOwner(contextMenu.depth!, contextMenu.frame!.ownerNodeId)
                        setContextMenu(null)
                      }}
                      className={menuItemClass}
                    >
                      <LocateFixed size={13} className="text-sky-500 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        Jump to {contextMenu.frame.ownerLabel} on Parent Map
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onNavigateDepth(activeMapStack.length - 1)
                      setContextMenu(null)
                    }}
                    className={menuItemClass}
                  >
                    <ArrowLeft size={13} className="text-slate-500 shrink-0" aria-hidden="true" />
                    <span>Go Back One Level</span>
                    <span className="ml-auto text-[10px] text-slate-400 shrink-0" aria-hidden="true">
                      Alt+←
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onNavigateDepth(0)
                      setContextMenu(null)
                    }}
                    className={menuItemClass}
                  >
                    <Home size={13} className="text-slate-500 shrink-0" aria-hidden="true" />
                    <span>Return to Overmap</span>
                  </button>
                  {showCompareButton && onToggleCompareSiblings && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onToggleCompareSiblings()
                        setContextMenu(null)
                      }}
                      className={menuItemClass}
                    >
                      <GitCompareArrows
                        size={13}
                        className="text-violet-500 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {isComparingSiblings
                          ? 'Exit Sub-Map Compare'
                          : 'Compare with Another Sub-Map…'}
                      </span>
                      {isComparingSiblings && (
                        <span
                          className="ml-auto text-[10px] text-slate-400 shrink-0"
                          aria-hidden="true"
                        >
                          Esc
                        </span>
                      )}
                    </button>
                  )}
                  {onExportSubMapById && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onExportSubMapById(contextMenu.frame!.subMapId)
                        setContextMenu(null)
                      }}
                      className={menuItemClass}
                    >
                      <Download
                        size={13}
                        className="text-slate-500 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Export Ancestor Map (.dcmind)…</span>
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={copyPath}
                    className={menuItemClass}
                  >
                    <Copy size={13} className="text-slate-500 shrink-0" aria-hidden="true" />
                    <span>Copy Map Path</span>
                  </button>
                </div>
              </>
            )}

            {contextMenu.kind === 'root' && (
              <>
                <div className="px-3 py-2 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60">
                  <div className="font-bold text-slate-900 dark:text-slate-100 break-words leading-snug">
                    {campaignTitle || 'Overmap'}
                  </div>
                </div>
                <div className="py-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onNavigateDepth(0)
                      setContextMenu(null)
                    }}
                    className={menuItemClass}
                  >
                    <Home size={13} className="text-sky-500 shrink-0" aria-hidden="true" />
                    <span>Return to Overmap</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onNavigateDepth(activeMapStack.length - 1)
                      setContextMenu(null)
                    }}
                    className={menuItemClass}
                  >
                    <ArrowLeft size={13} className="text-slate-500 shrink-0" aria-hidden="true" />
                    <span>Go Back One Level</span>
                    <span className="ml-auto text-[10px] text-slate-400 shrink-0" aria-hidden="true">
                      Alt+←
                    </span>
                  </button>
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
                      <Maximize2 size={13} className="text-slate-500 shrink-0" aria-hidden="true" />
                      <span>Fit Current Map in View</span>
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={copyPath}
                    className={menuItemClass}
                  >
                    <Copy size={13} className="text-slate-500 shrink-0" aria-hidden="true" />
                    <span>Copy Map Path</span>
                  </button>
                </div>
              </>
            )}
      </div>,
          document.body
        )}
    </nav>
    {(activeSubtitle || isEditingSubtitle) && (
      <div
        data-testid="submap-narrator-subtitle-bar"
        className="shrink-0 min-h-[24px] px-3 py-0.5 border-b border-teal-500/20 bg-teal-50/75 dark:bg-[#0b1b29]/95 flex items-center justify-between gap-2 text-[11px]"
      >
        {isEditingSubtitle && canEditSubtitle ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              commitSubtitle()
            }}
            className="flex items-center gap-1.5 w-full max-w-2xl"
          >
            <Feather size={11} className="text-teal-600 dark:text-teal-400 shrink-0" aria-hidden="true" />
            <input
              ref={subtitleInputRef}
              type="text"
              maxLength={140}
              value={draftSubtitle}
              onChange={(e) => setDraftSubtitle(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation()
                if (e.key === 'Escape') {
                  e.preventDefault()
                  setIsEditingSubtitle(false)
                }
              }}
              placeholder="e.g. Recorded by Princess Irulan · Imperial Archive"
              className="flex-1 min-w-0 h-5 px-2 rounded border border-teal-500/70 bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 font-serif italic text-[11px] outline-none focus:ring-1 focus:ring-teal-500"
            />
            <button
              type="submit"
              aria-label="Save narrator subtitle"
              className="p-0.5 rounded bg-teal-600 hover:bg-teal-700 text-white cursor-pointer"
            >
              <Check size={11} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Cancel editing narrator subtitle"
              onClick={() => setIsEditingSubtitle(false)}
              className="p-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <X size={11} aria-hidden="true" />
            </button>
          </form>
        ) : (
          <div className="flex items-center gap-1.5 min-w-0">
            <Feather size={11} className="text-teal-600 dark:text-teal-400 shrink-0" aria-hidden="true" />
            {canEditSubtitle ? (
              <button
                type="button"
                onClick={startSubtitleEdit}
                title="Click to edit narrator / chronicle subtitle"
                className="font-serif italic text-teal-900 dark:text-teal-200/95 truncate hover:underline cursor-pointer text-left"
              >
                {activeSubtitle}
              </button>
            ) : (
              <span className="font-serif italic text-teal-900 dark:text-teal-200/95 truncate">
                {activeSubtitle}
              </span>
            )}
          </div>
        )}
      </div>
    )}
    </div>
  )
}
