import { useEffect, useId, useState } from 'react'
import { CanvasTheme, SubMapDocument, SubMapLensColor } from '../types'
import { DuplicateSubMapOptions } from '../store/useStore'
import {
  getLensBadgeClasses,
  inferLensColorForTag,
  SUBMAP_LENS_PRESETS
} from '../utils/subMapLens'
import { NativeModal } from './NativeModal'
import { Copy, Globe, Lock, Sparkles } from 'lucide-react'

interface DuplicateSubMapModalProps {
  open: boolean
  onClose: () => void
  ownerLabel: string
  attachedSubMaps: SubMapDocument[]
  initialSourceSubMapId: string
  defaultCanvasTheme: CanvasTheme
  onConfirm: (sourceSubMapId: string, options: DuplicateSubMapOptions) => void
}

const THEME_OPTIONS: ReadonlyArray<{ id: CanvasTheme; label: string }> = [
  { id: 'modern', label: 'Modern' },
  { id: 'arcane', label: 'Arcane' },
  { id: 'parchment', label: 'Parchment' },
  { id: 'corkboard', label: 'Corkboard' }
]

function suggestDefaultTitle(
  sourceTitle: string,
  ownerLabel: string,
  targetPlayerVisible: boolean,
  lensTag: string
): string {
  const base = (sourceTitle || `${ownerLabel}'s Map`).trim().replace(/\s*\(Copy\)$/i, '')
  if (lensTag.trim()) return `${base} — ${lensTag.trim()}`
  return `${base} — ${targetPlayerVisible ? 'Public Mask' : 'DM Truth'}`
}

export default function DuplicateSubMapModal({
  open,
  onClose,
  ownerLabel,
  attachedSubMaps,
  initialSourceSubMapId,
  defaultCanvasTheme,
  onConfirm
}: DuplicateSubMapModalProps) {
  const sourceId = useId()
  const titleId = useId()
  const lensInputId = useId()
  const themeId = useId()

  const [sourceSubMapId, setSourceSubMapId] = useState(initialSourceSubMapId)
  const [title, setTitle] = useState('')
  const [titleTouched, setTitleTouched] = useState(false)
  const [playerVisible, setPlayerVisible] = useState(false)
  const [lensTag, setLensTag] = useState('')
  const [lensColor, setLensColor] = useState<SubMapLensColor>('amber')
  const [canvasTheme, setCanvasTheme] = useState<CanvasTheme>(defaultCanvasTheme)
  const [keepEdges, setKeepEdges] = useState(true)
  const [clearPovNotes, setClearPovNotes] = useState(true)
  const [openImmediately, setOpenImmediately] = useState(true)

  useEffect(() => {
    if (!open) return
    const src =
      attachedSubMaps.find((s) => s.id === initialSourceSubMapId) || attachedSubMaps[0]
    if (!src) return
    const flippedVisibility = !Boolean(src.playerVisible)
    const suggestedLens = flippedVisibility ? 'Public Mask' : 'DM Truth'
    const suggestedColor: SubMapLensColor = flippedVisibility ? 'emerald' : 'amber'
    setSourceSubMapId(src.id)
    setPlayerVisible(flippedVisibility)
    setLensTag(suggestedLens)
    setLensColor(suggestedColor)
    setCanvasTheme(src.canvasTheme || defaultCanvasTheme)
    setKeepEdges(true)
    setClearPovNotes(true)
    setOpenImmediately(true)
    setTitleTouched(false)
    setTitle(suggestDefaultTitle(src.title || '', ownerLabel, flippedVisibility, suggestedLens))
  }, [open, initialSourceSubMapId, attachedSubMaps, ownerLabel, defaultCanvasTheme])

  const selectedSource =
    attachedSubMaps.find((s) => s.id === sourceSubMapId) || attachedSubMaps[0]

  const applyVisibilityChange = (nextPublic: boolean) => {
    setPlayerVisible(nextPublic)
    if (!titleTouched && selectedSource) {
      setTitle(suggestDefaultTitle(selectedSource.title || '', ownerLabel, nextPublic, lensTag))
    }
  }

  const applyLensPreset = (label: string, color: SubMapLensColor) => {
    setLensTag(label)
    setLensColor(color)
    if (!titleTouched && selectedSource) {
      setTitle(suggestDefaultTitle(selectedSource.title || '', ownerLabel, playerVisible, label))
    }
  }

  const handleSourceChange = (nextId: string) => {
    setSourceSubMapId(nextId)
    const src = attachedSubMaps.find((s) => s.id === nextId)
    if (src) {
      setCanvasTheme(src.canvasTheme || defaultCanvasTheme)
      if (!titleTouched) {
        setTitle(suggestDefaultTitle(src.title || '', ownerLabel, playerVisible, lensTag))
      }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSource) return
    onConfirm(selectedSource.id, {
      title: title.trim() || `${selectedSource.title || ownerLabel} (Alternate POV)`,
      lensTag: lensTag.trim() || '',
      lensColor: lensTag.trim() ? lensColor : undefined,
      playerVisible,
      canvasTheme,
      keepEdges,
      clearPovNotes,
      openImmediately
    })
    onClose()
  }

  return (
    <NativeModal
      open={open}
      onClose={onClose}
      title="Duplicate as Alternate POV Map"
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <p className="text-xs text-slate-500 dark:text-slate-400 -mt-1">
          Owner:{' '}
          <span className="font-semibold text-slate-700 dark:text-slate-200">{ownerLabel}</span>
        </p>
          {attachedSubMaps.length > 1 && (
            <div className="flex flex-col gap-1">
              <label
                htmlFor={sourceId}
                className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Source Nested Map
              </label>
              <select
                id={sourceId}
                value={sourceSubMapId}
                onChange={(e) => handleSourceChange(e.target.value)}
                className="dcc-surface-input border rounded-lg px-2.5 py-2 text-xs font-medium"
              >
                {attachedSubMaps.map((sm) => (
                  <option key={sm.id} value={sm.id}>
                    {sm.title?.trim() || `${ownerLabel}'s Map`} ({sm.playerVisible ? 'Public' : 'Private'} · {sm.nodes.length} nodes)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label
              htmlFor={titleId}
              className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              New Map Title
            </label>
            <input
              id={titleId}
              type="text"
              value={title}
              onChange={(e) => {
                setTitleTouched(true)
                setTitle(e.target.value)
              }}
              placeholder={`${ownerLabel}'s Alternate POV`}
              className="dcc-surface-input border rounded-lg px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-sky-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Visibility
              </span>
              <div
                role="group"
                aria-label="New sub-map visibility"
                className="grid grid-cols-2 rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden text-[11px] font-bold"
              >
                <button
                  type="button"
                  aria-pressed={playerVisible}
                  onClick={() => applyVisibilityChange(true)}
                  className={`py-1.5 px-2 inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                    playerVisible
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Globe size={12} aria-hidden="true" /> Public
                </button>
                <button
                  type="button"
                  aria-pressed={!playerVisible}
                  onClick={() => applyVisibilityChange(false)}
                  className={`py-1.5 px-2 inline-flex items-center justify-center gap-1 border-l border-slate-300 dark:border-slate-700 cursor-pointer transition-colors ${
                    !playerVisible
                      ? 'bg-amber-600 text-white'
                      : 'bg-white dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Lock size={12} aria-hidden="true" /> Private
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={themeId}
                className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Canvas Theme
              </label>
              <select
                id={themeId}
                value={canvasTheme}
                onChange={(e) => setCanvasTheme(e.target.value as CanvasTheme)}
                className="dcc-surface-input border rounded-lg px-2.5 py-1.5 text-xs font-semibold"
              >
                {THEME_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={lensInputId}
                className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 inline-flex items-center gap-1"
              >
                <Sparkles size={11} className="text-sky-500" aria-hidden="true" />
                Lens Tag (Optional)
              </label>
              {lensTag.trim() && (
                <button
                  type="button"
                  onClick={() => setLensTag('')}
                  className="text-[10px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SUBMAP_LENS_PRESETS.map((preset) => {
                const active = lensTag.trim().toLowerCase() === preset.label.toLowerCase()
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyLensPreset(preset.label, preset.color)}
                    className={`px-2 py-0.5 rounded-full border text-[10px] font-bold transition-all cursor-pointer ${getLensBadgeClasses(
                      preset.color
                    )} ${active ? 'ring-2 ring-sky-500 ring-offset-1 dark:ring-offset-slate-900' : 'opacity-80 hover:opacity-100'}`}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>
            <input
              id={lensInputId}
              type="text"
              maxLength={24}
              value={lensTag}
              onChange={(e) => {
                const val = e.target.value
                setLensTag(val)
                setLensColor(inferLensColorForTag(val))
              }}
              placeholder="Custom lens label (max 24 chars, e.g. Prescience)…"
              className="dcc-surface-input border rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="flex flex-col gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-700/60">
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={keepEdges}
                onChange={(e) => setKeepEdges(e.target.checked)}
                className="mt-0.5 rounded text-sky-600 cursor-pointer"
              />
              <span>
                <strong className="font-semibold">Keep connections &amp; meta-links</strong>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  Clones existing edges with fresh IDs and remaps edge-to-edge <code className="text-[10px]">proxy-*</code> links.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={clearPovNotes}
                onChange={(e) => setClearPovNotes(e.target.checked)}
                className="mt-0.5 rounded text-sky-600 cursor-pointer"
              />
              <span>
                <strong className="font-semibold">Clear local POV notes on cloned cards</strong>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  Starts fresh for the new perspective while keeping canonical entity links intact.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={openImmediately}
                onChange={(e) => setOpenImmediately(e.target.checked)}
                className="mt-0.5 rounded text-sky-600 cursor-pointer"
              />
              <span>
                <strong className="font-semibold">Open new alternate POV map immediately</strong>
              </span>
            </label>
          </div>
        <div className="pt-3 border-t border-slate-200/80 dark:border-slate-700/60 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!selectedSource}
            className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Copy size={13} aria-hidden="true" />
            <span>Create Alternate POV</span>
          </button>
        </div>
      </form>
    </NativeModal>
  )
}
