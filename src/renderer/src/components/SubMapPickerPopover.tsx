import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, EyeOff, FolderPlus, Layers } from 'lucide-react'
import { SubMapDocument, SubMapLensColor } from '../types'
import { getNodeSubMapIds } from '../utils/subMapPipeline'
import { getLensBadgeClasses } from '../utils/subMapLens'

export interface SubMapPickerItem {
  id: string
  title: string
  count: number
  playerVisible: boolean
  lensTag?: string
  lensColor?: SubMapLensColor
}

export interface AttachedSubMapBadgeInfo {
  subMapId: string
  title: string
  visibleSubCount: number
  playerVisible: boolean
  hideLocal: boolean
  lensTag?: string
  lensColor?: SubMapLensColor
}

export const MAX_INLINE_SUBMAP_PILLS = 3

/**
 * Produces an array of primitive-encoded badge summaries so `useShallow` in React Flow
 * nodes skips re-renders completely during 60fps pan/zoom/unrelated edits.
 */
export function selectEncodedAttachedSubMapBadges(params: {
  data: { subMapId?: string; subMapIds?: string[]; isHidden?: boolean }
  subMaps: Record<string, SubMapDocument>
  activeSnapshotId: string | null
  isPlayerView: boolean
  campaignEdition: 'dm' | 'player'
}): string[] {
  if (params.activeSnapshotId !== null) return []
  const ids = getNodeSubMapIds(params.data)
  if (ids.length === 0) return []
  const hideLocal = params.isPlayerView || params.campaignEdition === 'player'
  if (hideLocal && params.data.isHidden) return []

  const out: string[] = []
  for (const smId of ids) {
    const sm = params.subMaps[smId]
    if (!sm || (hideLocal && !sm.playerVisible)) continue
    const cnt = hideLocal
      ? (sm.nodes || []).filter((n) => !n.data?.isHidden).length
      : (sm.nodes || []).length
    out.push(
      `${smId}\u001f${sm.title || ''}\u001f${sm.playerVisible ? '1' : '0'}\u001f${cnt}\u001f${hideLocal ? '1' : '0'}\u001f${sm.lensTag || ''}\u001f${sm.lensColor || ''}`
    )
  }
  return out
}

export function decodeAttachedSubMapBadges(encoded: ReadonlyArray<string>): AttachedSubMapBadgeInfo[] {
  return encoded.map((row) => {
    const sep = row.includes('\u001f') ? '\u001f' : '\u0000'
    const [subMapId, title, vis, cnt, hide, lensTag, lensColor] = row.split(sep)
    return {
      subMapId,
      title: title || '',
      playerVisible: vis === '1',
      visibleSubCount: Number(cnt) || 0,
      hideLocal: hide === '1',
      ...(lensTag ? { lensTag } : {}),
      ...(lensColor ? { lensColor: lensColor as SubMapLensColor } : {})
    }
  })
}

interface SubMapPickerPopoverProps {
  open: boolean
  anchorRect: DOMRect | null
  ownerLabel: string
  items: ReadonlyArray<SubMapPickerItem>
  activeSubMapId?: string
  hideSecrets?: boolean
  canCreate?: boolean
  onSelect: (subMapId: string) => void
  onCreateBlank?: () => void
  onClose: () => void
}

export default function SubMapPickerPopover({
  open,
  anchorRect,
  ownerLabel,
  items,
  activeSubMapId,
  hideSecrets = false,
  canCreate = false,
  onSelect,
  onCreateBlank,
  onClose
}: SubMapPickerPopoverProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ left: number; top: number }>({ left: 0, top: 0 })

  useLayoutEffect(() => {
    if (!open || !anchorRect) return
    const margin = 10
    const menuWidth = menuRef.current?.offsetWidth || 260
    const menuHeight = menuRef.current?.offsetHeight || 220

    let left = anchorRect.left
    if (left + menuWidth > window.innerWidth - margin) {
      left = Math.max(margin, window.innerWidth - menuWidth - margin)
    }
    if (left < margin) left = margin

    let top = anchorRect.bottom + 6
    if (top + menuHeight > window.innerHeight - margin) {
      const aboveTop = anchorRect.top - menuHeight - 6
      top = aboveTop >= margin ? aboveTop : Math.max(margin, window.innerHeight - menuHeight - margin)
    }
    setPos({ left, top })
  }, [open, anchorRect, items.length, canCreate])

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    const handleWindowChange = () => onClose()

    document.addEventListener('pointerdown', handlePointerDown, true)
    window.addEventListener('keydown', handleKeyDown, true)
    window.addEventListener('resize', handleWindowChange)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true)
      window.removeEventListener('keydown', handleKeyDown, true)
      window.removeEventListener('resize', handleWindowChange)
    }
  }, [open, onClose])

  if (!open || !anchorRect) return null

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      aria-label={`${ownerLabel} nested maps`}
      style={{ left: pos.left, top: pos.top }}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      className="nodrag nopan nowheel fixed z-[1200] w-68 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/98 dark:bg-slate-900/98 shadow-xl backdrop-blur-md text-xs text-slate-800 dark:text-slate-100 overflow-hidden"
    >
      <div className="px-3 py-2 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/80 dark:bg-slate-950/60">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
          {ownerLabel} · Nested Maps
        </span>
        <span className="shrink-0 px-1.5 py-0.2 rounded-full bg-slate-200/80 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
          {items.length}
        </span>
      </div>

      <div className="max-h-64 overflow-y-auto dcc-scroll-y py-1">
        {items.map((item) => {
          const isActive = Boolean(activeSubMapId && activeSubMapId === item.id)
          return (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              onClick={(e) => {
                e.stopPropagation()
                onSelect(item.id)
                onClose()
              }}
              className={`w-full px-3 py-1.5 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-200 font-bold'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800/80 font-medium'
              }`}
            >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className={`shrink-0 w-5 h-5 rounded-md inline-flex items-center justify-center ${
                      item.playerVisible
                        ? 'bg-emerald-600 text-white'
                        : 'bg-indigo-700 text-white'
                    }`}
                  >
                    <Layers size={11} aria-hidden="true" />
                  </span>
                  <span className="flex flex-col min-w-0">
                    <span className="truncate">{item.title}</span>
                    {item.lensTag && (
                      <span
                        className={`mt-0.5 self-start px-1.5 py-0 rounded-full border text-[9px] font-bold leading-tight ${getLensBadgeClasses(
                          item.lensColor
                        )}`}
                      >
                        {item.lensTag}
                      </span>
                    )}
                  </span>
                </span>
              <span className="shrink-0 flex items-center gap-1.5">
                {!hideSecrets && !item.playerVisible && (
                  <EyeOff
                    size={11}
                    className="text-amber-500"
                    aria-label="Private DM Only"
                  />
                )}
                <span className="px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                  {item.count}
                </span>
                {isActive && <Check size={12} className="text-sky-500 shrink-0" aria-hidden="true" />}
              </span>
            </button>
          )
        })}
      </div>

      {canCreate && onCreateBlank && (
        <div className="border-t border-slate-200/80 dark:border-slate-800 p-1.5 bg-slate-50/70 dark:bg-slate-950/50">
          <button
            type="button"
            role="menuitem"
            onClick={(e) => {
              e.stopPropagation()
              onCreateBlank()
              onClose()
            }}
            className="w-full px-2.5 py-1.5 rounded-lg hover:bg-sky-50 dark:hover:bg-sky-950/50 text-sky-700 dark:text-sky-300 font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FolderPlus size={12} aria-hidden="true" />
            <span>Create New Blank Map</span>
          </button>
        </div>
      )}
    </div>,
    document.body
  )
}
