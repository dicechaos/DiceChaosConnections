import { useEffect, useState } from 'react'
import { NativeModal } from './NativeModal'
import { SubMapImportMatch } from '../types'
import { Layers, Link2, Lock, Globe, FileJson, ArrowUpRight, FolderPlus, Check } from 'lucide-react'

export interface ExistingSubMapTargetOption {
  id: string
  title: string
  nodeCount: number
  playerVisible: boolean
}

export interface PendingSubMapImport {
  ownerNodeId: string
  ownerLabel: string
  existingSubMaps: ExistingSubMapTargetOption[]
  preselectedTargetSubMapId?: string
  fileName?: string
  rawCampaign: any
  importedTitle: string
  importedNodeCount: number
  importedEdgeCount: number
  importedNestedSubMapCount: number
  matches: SubMapImportMatch[]
}

interface SubMapImportModalProps {
  pending: PendingSubMapImport | null
  onCancel: () => void
  onConfirm: (options: {
    mode: 'attach-new' | 'replace' | 'merge'
    targetSubMapId?: string
    playerVisible: boolean
    linkMap: Record<string, string>
    title: string
  }) => void
}

export default function SubMapImportModal({
  pending,
  onCancel,
  onConfirm
}: SubMapImportModalProps) {
  const [mode, setMode] = useState<'attach-new' | 'merge' | 'replace'>('attach-new')
  const [selectedTargetId, setSelectedTargetId] = useState<string>('')
  const [playerVisible, setPlayerVisible] = useState(false)
  const [title, setTitle] = useState('')
  const [checkedMatchIds, setCheckedMatchIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!pending) return
    const hasExisting = pending.existingSubMaps.length > 0
    const defaultTarget =
      pending.preselectedTargetSubMapId &&
      pending.existingSubMaps.some((s) => s.id === pending.preselectedTargetSubMapId)
        ? pending.preselectedTargetSubMapId
        : pending.existingSubMaps[0]?.id || ''
    setSelectedTargetId(defaultTarget)
    const initialMode: 'attach-new' | 'merge' | 'replace' =
      hasExisting && pending.preselectedTargetSubMapId ? 'merge' : 'attach-new'
    setMode(initialMode)

    const targetMapObj = pending.existingSubMaps.find((s) => s.id === defaultTarget)
    // Safe default: Private (DM Only) for new maps; preserve existing privacy when merging/updating
    setPlayerVisible(
      initialMode === 'merge' && targetMapObj ? Boolean(targetMapObj.playerVisible) : false
    )
    setTitle(
      pending.importedTitle && pending.importedTitle !== 'Imported Campaign'
        ? pending.importedTitle
        : `${pending.ownerLabel}'s Map`
    )
    setCheckedMatchIds(new Set(pending.matches.map((m) => m.importedNodeId)))
  }, [pending])

  if (!pending) return null

  const hasExistingSubMaps = pending.existingSubMaps.length > 0
  const selectedTarget = pending.existingSubMaps.find((s) => s.id === selectedTargetId)

  const toggleMatch = (importedNodeId: string) => {
    setCheckedMatchIds((prev) => {
      const next = new Set(prev)
      if (next.has(importedNodeId)) next.delete(importedNodeId)
      else next.add(importedNodeId)
      return next
    })
  }

  const handleSubmit = () => {
    const linkMap: Record<string, string> = {}
    for (const m of pending.matches) {
      if (checkedMatchIds.has(m.importedNodeId)) {
        linkMap[m.importedNodeId] = m.targetNodeId
      }
    }
    const effectiveMode = hasExistingSubMaps ? mode : 'attach-new'
    onConfirm({
      mode: effectiveMode,
      ...(effectiveMode !== 'attach-new' && selectedTargetId ? { targetSubMapId: selectedTargetId } : {}),
      playerVisible,
      linkMap,
      title: title.trim() || `${pending.ownerLabel}'s Map`
    })
  }

  return (
    <NativeModal
      open={Boolean(pending)}
      onClose={onCancel}
      title={`Attach Nested Map to "${pending.ownerLabel}"`}
      maxWidthClass="max-w-xl"
    >
      <div className="flex flex-col gap-4 text-xs">
        {/* Source Summary Banner */}
        <div className="p-3 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60 flex items-start gap-2.5">
          <FileJson size={18} className="text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0 flex-1 flex flex-col gap-0.5">
            <div className="font-bold text-slate-800 dark:text-slate-100 truncate">
              {pending.fileName || pending.importedTitle}
            </div>
            <div className="text-slate-600 dark:text-slate-300">
              <strong>{pending.importedNodeCount}</strong>{' '}
              {pending.importedNodeCount === 1 ? 'entity' : 'entities'} ·{' '}
              <strong>{pending.importedEdgeCount}</strong>{' '}
              {pending.importedEdgeCount === 1 ? 'connection' : 'connections'}
              {pending.importedNestedSubMapCount > 0 && (
                <>
                  {' '}
                  · <strong>{pending.importedNestedSubMapCount}</strong> deeper nested{' '}
                  {pending.importedNestedSubMapCount === 1 ? 'sub-map' : 'sub-maps'}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Sub-Map Title */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="dcc-submap-import-title"
            className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Nested Map Title
          </label>
          <input
            id="dcc-submap-import-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`${pending.ownerLabel}'s Map`}
            className="dcc-surface-input border rounded-md px-2.5 py-1.5 text-xs font-semibold"
          />
        </div>

        {/* Attach as New vs Merge vs Replace when Owner already has >= 1 Sub-Map */}
        {hasExistingSubMaps && (
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Placement ({pending.existingSubMaps.length} existing{' '}
              {pending.existingSubMaps.length === 1 ? 'map' : 'maps'})
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                aria-pressed={mode === 'attach-new'}
                onClick={() => setMode('attach-new')}
                className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                  mode === 'attach-new'
                    ? 'bg-emerald-50 dark:bg-emerald-950/45 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                    : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="font-bold flex items-center gap-1">
                  <FolderPlus size={12} aria-hidden="true" />
                  <span>Attach as New</span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  Add alongside existing maps without changing them.
                </p>
              </button>
              <button
                type="button"
                aria-pressed={mode === 'merge'}
                onClick={() => setMode('merge')}
                className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                  mode === 'merge'
                    ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-500 text-sky-900 dark:text-sky-100'
                    : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="font-bold flex items-center gap-1">
                  <Layers size={12} aria-hidden="true" />
                  <span>Merge Updates</span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  Keep existing layout; append new entities &amp; notes.
                </p>
              </button>
              <button
                type="button"
                aria-pressed={mode === 'replace'}
                onClick={() => setMode('replace')}
                className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                  mode === 'replace'
                    ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-900 dark:text-amber-100'
                    : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="font-bold">Replace Existing</div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  Swap out a chosen nested map cleanly.
                </p>
              </button>
            </div>

            {mode !== 'attach-new' && pending.existingSubMaps.length > 1 && (
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="dcc-submap-import-target"
                  className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Target Existing Map
                </label>
                <select
                  id="dcc-submap-import-target"
                  value={selectedTargetId}
                  onChange={(e) => setSelectedTargetId(e.target.value)}
                  className="dcc-surface-input border rounded-md px-2.5 py-1.5 text-xs font-semibold"
                >
                  {pending.existingSubMaps.map((sm) => (
                    <option key={sm.id} value={sm.id}>
                      {sm.title} ({sm.nodeCount} items · {sm.playerVisible ? 'Public' : 'Private DM'})
                    </option>
                  ))}
                </select>
              </div>
            )}
            {mode !== 'attach-new' && pending.existingSubMaps.length === 1 && selectedTarget && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Updating: <strong>{selectedTarget.title}</strong> ({selectedTarget.nodeCount} entities)
              </p>
            )}
          </div>
        )}

        {/* Privacy Gate */}
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Table Privacy
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={!playerVisible}
              onClick={() => setPlayerVisible(false)}
              className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                !playerVisible
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-900 dark:text-amber-100'
                  : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="font-bold flex items-center gap-1.5">
                <Lock size={12} aria-hidden="true" />
                <span>Private (DM Only)</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Hidden from Player View, Player TV &amp; Handouts. Best for character secrets.
              </p>
            </button>
            <button
              type="button"
              aria-pressed={playerVisible}
              onClick={() => setPlayerVisible(true)}
              className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                playerVisible
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                  : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="font-bold flex items-center gap-1.5">
                <Globe size={12} aria-hidden="true" />
                <span>Player-Visible</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Browsable on Player TV &amp; Player Handouts (hidden cards inside stay scrubbed).
              </p>
            </button>
          </div>
        </div>

        {/* Auto-Matched Shared Entities Review */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Link2 size={12} className="text-sky-500" aria-hidden="true" />
              <span>
                Shared Entities Matching Overmap ({checkedMatchIds.size}/{pending.matches.length})
              </span>
            </span>
            {pending.matches.length > 1 && (
              <div className="flex items-center gap-2 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() =>
                    setCheckedMatchIds(new Set(pending.matches.map((m) => m.importedNodeId)))
                  }
                  className="text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  Link All
                </button>
                <button
                  type="button"
                  onClick={() => setCheckedMatchIds(new Set())}
                  className="text-slate-500 hover:underline cursor-pointer"
                >
                  None
                </button>
              </div>
            )}
          </div>

          {pending.matches.length === 0 ? (
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 italic">
              No entity names matched existing Overmap cards — all {pending.importedNodeCount}{' '}
              entities will be imported cleanly as local to this sub-map (you can link or promote
              any card anytime).
            </div>
          ) : (
            <>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Checked entities stay synced with their Overmap identity (showing an{' '}
                <strong>↗ Overmap</strong> jump badge) while preserving all imported text safely as{' '}
                <strong>POV Notes</strong> on this sub-map.
              </p>
              <div className="max-h-48 overflow-y-auto dcc-scroll-y dcc-scroll-shadow rounded-lg border border-slate-200 dark:border-slate-700 divide-y divide-slate-200/80 dark:divide-slate-700/70">
                {pending.matches.map((m) => {
                  const checked = checkedMatchIds.has(m.importedNodeId)
                  return (
                    <label
                      key={m.importedNodeId}
                      className={`px-3 py-2 flex items-start gap-2.5 cursor-pointer transition-colors ${
                        checked
                          ? 'bg-sky-50/50 dark:bg-sky-950/25'
                          : 'bg-white dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleMatch(m.importedNodeId)}
                        className="mt-0.5 rounded accent-sky-600 cursor-pointer shrink-0"
                      />
                      <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-slate-800 dark:text-slate-100">
                            {m.importedLabel}
                          </span>
                          <ArrowUpRight size={11} className="text-sky-500 shrink-0" aria-hidden="true" />
                          <span className="font-semibold text-sky-700 dark:text-sky-300">
                            {m.targetLabel}
                          </span>
                          <span className="px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                            {m.targetMapLabel} · {m.matchReason === 'alias' ? 'Alias match' : 'Same name'}
                          </span>
                        </div>
                        {m.importedNotesPreview && (
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            Saved as POV Notes: &ldquo;{m.importedNotesPreview}&rdquo;
                          </span>
                        )}
                      </div>
                    </label>
                  )
                })}
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-1.5 rounded-md text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-4 py-1.5 rounded-md text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <Check size={13} aria-hidden="true" />
            <span>
              {hasExistingSubMaps && mode === 'merge'
                ? 'Merge & Open Sub-Map'
                : hasExistingSubMaps && mode === 'replace'
                  ? 'Replace & Open Sub-Map'
                  : 'Attach & Open Sub-Map'}
            </span>
          </button>
        </div>
      </div>
    </NativeModal>
  )
}
