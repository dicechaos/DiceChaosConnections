import { RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, Compass, EyeOff, Plus } from 'lucide-react'
import {
  decodePortalLinks,
  dispatchRequestAddPortalLink,
  dispatchWarpPortal,
  formatPortalChipTitle,
  MAX_INLINE_PORTAL_CHIPS,
  PortalLinkBadgeInfo,
  selectEncodedPortalLinks
} from '../utils/portalLinkBadges'
import { getLensBadgeClasses } from '../utils/subMapLens'

export {
  decodePortalLinks,
  dispatchRequestAddPortalLink,
  dispatchWarpPortal,
  formatPortalChipTitle,
  MAX_INLINE_PORTAL_CHIPS,
  selectEncodedPortalLinks
}
export type { PortalLinkBadgeInfo }

export const PORTAL_OVERFLOW_BTN_CLASS =
  'nodrag nopan px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-indigo-200 border border-indigo-400/75 shadow-2xs inline-flex items-center text-[9px] font-extrabold leading-tight tracking-wide transition-colors cursor-pointer shrink-0'

export const EDGE_PORTAL_OVERFLOW_BTN_CLASS =
  'nodrag nopan px-1 py-0 rounded bg-slate-800 hover:bg-slate-700 text-indigo-200 border border-indigo-400/75 inline-flex items-center text-[9px] font-extrabold leading-tight transition-colors cursor-pointer shrink-0'

interface PortalLinksPopoverProps {
  open: boolean
  anchorRect: DOMRect | null
  triggerRef?: RefObject<HTMLButtonElement | null>
  ownerLabel: string
  items: ReadonlyArray<PortalLinkBadgeInfo>
  hideSecrets?: boolean
  canAdd?: boolean
  onWarp: (item: PortalLinkBadgeInfo) => void
  onAddPortal?: () => void
  onClose: () => void
}

export default function PortalLinksPopover({
  open,
  anchorRect,
  triggerRef,
  ownerLabel,
  items,
  hideSecrets = false,
  canAdd = false,
  onWarp,
  onAddPortal,
  onClose
}: PortalLinksPopoverProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ left: number; top: number }>({ left: 0, top: 0 })

  useLayoutEffect(() => {
    if (!open || !anchorRect) return
    const margin = 10
    const menuWidth = menuRef.current?.offsetWidth || 288
    const menuHeight = menuRef.current?.offsetHeight || 220

    let left = anchorRect.left
    if (left + menuWidth > window.innerWidth - margin) {
      left = Math.max(margin, window.innerWidth - menuWidth - margin)
    }
    if (left < margin) left = margin

    let top = anchorRect.bottom + 6
    if (top + menuHeight > window.innerHeight - margin) {
      const aboveTop = anchorRect.top - menuHeight - 6
      top =
        aboveTop >= margin ? aboveTop : Math.max(margin, window.innerHeight - menuHeight - margin)
    }
    setPos({ left, top })
  }, [open, anchorRect, items.length, canAdd])

  useEffect(() => {
    if (!open) return
    const raf = requestAnimationFrame(() => {
      menuRef.current?.focus({ preventScroll: true })
    })

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (menuRef.current?.contains(target)) return
      if (triggerRef?.current?.contains(target)) return
      onClose()
    }
    const handleWheel = (e: WheelEvent) => {
      if (menuRef.current?.contains(e.target as Node)) return
      onClose()
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        onClose()
        triggerRef?.current?.focus()
        return
      }
      if (!menuRef.current) return
      const focusable = Array.from(
        menuRef.current.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')
      )
      if (focusable.length === 0) return
      const activeIdx = focusable.indexOf(document.activeElement as HTMLButtonElement)
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        e.stopPropagation()
        const nextIdx = activeIdx < 0 ? 0 : (activeIdx + 1) % focusable.length
        focusable[nextIdx]?.focus()
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        e.stopPropagation()
        const prevIdx =
          activeIdx < 0
            ? focusable.length - 1
            : (activeIdx - 1 + focusable.length) % focusable.length
        focusable[prevIdx]?.focus()
      } else if (e.key === 'Home') {
        e.preventDefault()
        e.stopPropagation()
        focusable[0]?.focus()
      } else if (e.key === 'End') {
        e.preventDefault()
        e.stopPropagation()
        focusable[focusable.length - 1]?.focus()
      }
    }
    const handleWindowChange = () => onClose()

    document.addEventListener('pointerdown', handlePointerDown, true)
    window.addEventListener('wheel', handleWheel, { capture: true, passive: true })
    window.addEventListener('keydown', handleKeyDown, true)
    window.addEventListener('resize', handleWindowChange)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('pointerdown', handlePointerDown, true)
      window.removeEventListener('wheel', handleWheel, true)
      window.removeEventListener('keydown', handleKeyDown, true)
      window.removeEventListener('resize', handleWindowChange)
    }
  }, [open, onClose, triggerRef])

  if (!open || !anchorRect) return null

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      tabIndex={-1}
      aria-label={`${ownerLabel} portal links`}
      style={{ left: pos.left, top: pos.top }}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      className="nodrag nopan nowheel fixed z-[1500] w-72 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/98 dark:bg-slate-900/98 shadow-xl backdrop-blur-md text-xs text-slate-800 dark:text-slate-100 overflow-hidden outline-none"
    >
      <div className="px-3 py-2 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/80 dark:bg-slate-950/60">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
          {ownerLabel} · Portal Links
        </span>
        <span className="shrink-0 px-1.5 py-0.2 rounded-full bg-slate-200/80 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
          {items.length}
        </span>
      </div>

      <div className="max-h-64 overflow-y-auto dcc-scroll-y py-1">
        {items.map((item) => {
          const showMapSubtitle =
            !item.isOvermap &&
            item.label.trim().toLowerCase() !== item.targetMapTitle.trim().toLowerCase()
          const hasMetaRow = Boolean(
            item.isOvermap || item.lensTag || showMapSubtitle || item.targetNodeLabel
          )
          const isRestricted = !hideSecrets && (item.dmOnly || !item.playerVisible)
          return (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              title={formatPortalChipTitle(item)}
              onClick={(e) => {
                e.stopPropagation()
                onWarp(item)
                onClose()
              }}
              className="group/item w-full px-3 py-1.5 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/80 focus-visible:bg-indigo-50 dark:focus-visible:bg-indigo-950/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-indigo-400"
            >
              <span className="flex items-center gap-2 min-w-0 flex-1">
                <span
                  className={`shrink-0 w-5 h-5 rounded-md inline-flex items-center justify-center text-white ${
                    item.isOvermap
                      ? 'bg-sky-600'
                      : item.dmOnly
                        ? 'bg-indigo-700 ring-1 ring-amber-300/80'
                        : !item.playerVisible
                          ? 'bg-indigo-700'
                          : 'bg-indigo-600'
                  }`}
                >
                  {item.isOvermap ? (
                    <Compass size={11} aria-hidden="true" />
                  ) : (
                    <ArrowUpRight size={11} strokeWidth={2.5} aria-hidden="true" />
                  )}
                </span>
                <span className="flex flex-col min-w-0 flex-1">
                  <span className="truncate font-semibold">{item.label}</span>
                  {hasMetaRow && (
                    <span className="mt-0.5 flex flex-wrap items-center gap-1 min-w-0">
                      {item.isOvermap && (
                        <span className="px-1.5 py-0 rounded-full border border-sky-300/70 dark:border-sky-700/70 bg-sky-100 dark:bg-sky-900/50 text-sky-800 dark:text-sky-200 text-[9px] font-bold leading-tight">
                          Overmap
                        </span>
                      )}
                      {item.lensTag && (
                        <span
                          className={`px-1.5 py-0 rounded-full border text-[9px] font-bold leading-tight ${getLensBadgeClasses(
                            item.lensColor
                          )}`}
                        >
                          {item.lensTag}
                        </span>
                      )}
                      {showMapSubtitle && (
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-full">
                          → {item.targetMapTitle}
                        </span>
                      )}
                      {item.targetNodeLabel && (
                        <span className="text-[10px] text-indigo-600 dark:text-indigo-300 truncate max-w-full">
                          ⌖ {item.targetNodeLabel}
                        </span>
                      )}
                    </span>
                  )}
                </span>
              </span>
              <span className="shrink-0 flex items-center gap-1">
                {isRestricted && (
                  <EyeOff
                    size={11}
                    className="text-amber-500"
                    aria-label={
                      item.dmOnly ? 'DM-Only Portal Shortcut' : 'Private Sub-Map Destination'
                    }
                  />
                )}
                <ArrowUpRight
                  size={12}
                  aria-hidden="true"
                  className="text-slate-400 group-hover/item:text-indigo-500 dark:group-hover/item:text-indigo-300 transition-colors"
                />
              </span>
            </button>
          )
        })}
      </div>

      {canAdd && onAddPortal && (
        <div className="border-t border-slate-200/80 dark:border-slate-800 p-1.5 bg-slate-50/70 dark:bg-slate-950/50">
          <button
            type="button"
            role="menuitem"
            onClick={(e) => {
              e.stopPropagation()
              onAddPortal()
              onClose()
            }}
            className="w-full px-2.5 py-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/50 focus-visible:bg-indigo-50 dark:focus-visible:bg-indigo-950/50 focus-visible:outline-none text-indigo-700 dark:text-indigo-300 font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus size={12} aria-hidden="true" />
            <span>Add Portal Chip…</span>
          </button>
        </div>
      )}
    </div>,
    document.body
  )
}
