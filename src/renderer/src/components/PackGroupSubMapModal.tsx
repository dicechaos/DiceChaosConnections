import { useEffect, useState } from 'react'
import { NativeModal } from './NativeModal'
import {
  GroupPackExternalEdgeBehavior,
  GroupPackPreviewStats,
  GroupSubMapPackMode
} from '../utils/subMapPipeline'
import { Copy, Globe, Link2, Lock, Package, FolderInput } from 'lucide-react'

export interface PackGroupSubMapModalProps {
  open: boolean
  groupLabel: string
  stats: GroupPackPreviewStats
  onCancel: () => void
  onConfirm: (options: {
    mode: GroupSubMapPackMode
    externalEdgesBehavior: GroupPackExternalEdgeBehavior
    title: string
    playerVisible: boolean
  }) => void
}

export default function PackGroupSubMapModal({
  open,
  groupLabel,
  stats,
  onCancel,
  onConfirm
}: PackGroupSubMapModalProps) {
  const [mode, setMode] = useState<GroupSubMapPackMode>('pack-move')
  const [externalEdgesBehavior, setExternalEdgesBehavior] =
    useState<GroupPackExternalEdgeBehavior>('rewire-to-group')
  const [title, setTitle] = useState('')
  const [playerVisible, setPlayerVisible] = useState(false)

  useEffect(() => {
    if (!open) return
    setMode('pack-move')
    setExternalEdgesBehavior('rewire-to-group')
    setTitle(`${groupLabel}'s Map`)
    setPlayerVisible(false)
  }, [open, groupLabel])

  if (!open) return null

  const hasExternalEdges = stats.externalEdgeCount > 0
  const memberWord = stats.memberCount === 1 ? 'member' : 'members'
  const internalWord = stats.internalEdgeCount === 1 ? 'connection' : 'connections'
  const externalWord = stats.externalEdgeCount === 1 ? 'external connection' : 'external connections'

  const submitLabel =
    mode === 'pack-move'
      ? hasExternalEdges &&
        externalEdgesBehavior === 'keep-linked-on-parent' &&
        stats.externallyConnectedMemberCount > 0
        ? `Move & Keep ${stats.externallyConnectedMemberCount} Linked`
        : `Move ${stats.memberCount} ${stats.memberCount === 1 ? 'Member' : 'Members'} Into Map`
      : mode === 'seed-linked'
        ? `Create Linked Sub-Map (${stats.memberCount})`
        : `Create Copied Sub-Map (${stats.memberCount})`

  const handleSubmit = () => {
    onConfirm({
      mode,
      externalEdgesBehavior,
      title: title.trim() || `${groupLabel}'s Map`,
      playerVisible
    })
  }

  return (
    <NativeModal
      open={open}
      onClose={onCancel}
      title={`Pack "${groupLabel}" Into Nested Map`}
      maxWidthClass="max-w-lg"
    >
      <div className="flex flex-col gap-3 text-xs">
        {/* Summary Banner */}
        <div className="p-2.5 rounded-xl bg-sky-50/75 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60 flex items-start gap-2">
          <Package
            size={16}
            className="text-sky-600 dark:text-sky-400 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="text-slate-700 dark:text-slate-200 leading-snug">
            <strong>{stats.memberCount}</strong> {memberWord} and{' '}
            <strong>{stats.internalEdgeCount}</strong> internal {internalWord} inside{' '}
            <strong>{groupLabel}</strong>
            {hasExternalEdges && (
              <>
                {' '}
                · <strong className="text-amber-700 dark:text-amber-300">{stats.externalEdgeCount}</strong>{' '}
                {externalWord} outside the group
              </>
            )}
            .
          </div>
        </div>

        {/* Mode Selection */}
        <div className="flex flex-col gap-1.5" role="radiogroup" aria-label="How to place group members">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Placement Mode
          </span>

          {/* Option 1: Move Inside */}
          <label
            className={`p-2.5 rounded-xl border transition-colors cursor-pointer flex flex-col gap-1.5 ${
              mode === 'pack-move'
                ? 'bg-sky-50/85 dark:bg-sky-950/40 border-sky-400 dark:border-sky-600 ring-1 ring-sky-400/40'
                : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <input
                type="radio"
                name="dcc-pack-group-mode"
                value="pack-move"
                checked={mode === 'pack-move'}
                onChange={() => setMode('pack-move')}
                className="mt-0.5 accent-sky-600 cursor-pointer"
              />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <FolderInput size={13} className="text-amber-500 shrink-0" aria-hidden="true" />
                  <span>Move Inside (Declutter Overmap)</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                  Moves members and internal lines into the nested map and removes them from this
                  board so the group acts as a clean portal.
                </p>
              </div>
            </div>

            {mode === 'pack-move' && hasExternalEdges && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="ml-6 mt-0.5 p-2 rounded-lg bg-white/90 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-700 flex flex-col gap-1.5"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  External Connections ({stats.externalEdgeCount})
                </span>
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="dcc-pack-external-behavior"
                    value="rewire-to-group"
                    checked={externalEdgesBehavior === 'rewire-to-group'}
                    onChange={() => setExternalEdgesBehavior('rewire-to-group')}
                    className="mt-0.5 accent-sky-600 cursor-pointer"
                  />
                  <span className="text-[11px] text-slate-700 dark:text-slate-200 leading-snug">
                    <strong>Re-attach external lines onto &ldquo;{groupLabel}&rdquo; frame</strong> —
                    moves all {stats.memberCount} {memberWord} inside and connects outside lines to
                    the group border.
                  </span>
                </label>
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="dcc-pack-external-behavior"
                    value="keep-linked-on-parent"
                    checked={externalEdgesBehavior === 'keep-linked-on-parent'}
                    onChange={() => setExternalEdgesBehavior('keep-linked-on-parent')}
                    className="mt-0.5 accent-sky-600 cursor-pointer"
                  />
                  <span className="text-[11px] text-slate-700 dark:text-slate-200 leading-snug">
                    <strong>
                      Keep {stats.externallyConnectedMemberCount} externally-connected{' '}
                      {stats.externallyConnectedMemberCount === 1 ? 'member' : 'members'} on this
                      board (linked)
                    </strong>{' '}
                    — moves purely internal members inside while keeping outside-linked cards visible
                    and live-synced on both maps.
                  </span>
                </label>
              </div>
            )}
          </label>

          {/* Option 2: Keep Linked Copies on Both Maps */}
          <label
            className={`p-2.5 rounded-xl border transition-colors cursor-pointer flex items-start gap-2.5 ${
              mode === 'seed-linked'
                ? 'bg-sky-50/85 dark:bg-sky-950/40 border-sky-400 dark:border-sky-600 ring-1 ring-sky-400/40'
                : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
            }`}
          >
            <input
              type="radio"
              name="dcc-pack-group-mode"
              value="seed-linked"
              checked={mode === 'seed-linked'}
              onChange={() => setMode('seed-linked')}
              className="mt-0.5 accent-sky-600 cursor-pointer"
            />
            <div className="flex-1 min-w-0">
              <div className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Link2 size={13} className="text-sky-500 shrink-0" aria-hidden="true" />
                <span>Keep Linked Copies on Both Maps</span>
                <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-sky-100 dark:bg-sky-900/60 text-sky-700 dark:text-sky-300">
                  Live-Synced
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                Leaves all {stats.memberCount} {memberWord} untouched on this board and places
                live-linked copies inside the nested map so name, portrait, and lore stay synced.
              </p>
            </div>
          </label>

          {/* Option 3: Make Independent Copies */}
          <label
            className={`p-2.5 rounded-xl border transition-colors cursor-pointer flex items-start gap-2.5 ${
              mode === 'seed-copy'
                ? 'bg-sky-50/85 dark:bg-sky-950/40 border-sky-400 dark:border-sky-600 ring-1 ring-sky-400/40'
                : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
            }`}
          >
            <input
              type="radio"
              name="dcc-pack-group-mode"
              value="seed-copy"
              checked={mode === 'seed-copy'}
              onChange={() => setMode('seed-copy')}
              className="mt-0.5 accent-sky-600 cursor-pointer"
            />
            <div className="flex-1 min-w-0">
              <div className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Copy size={13} className="text-violet-500 shrink-0" aria-hidden="true" />
                <span>Make Independent Copies (Unlinked)</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                Leaves this board unchanged and creates standalone copies inside the nested map so
                you can edit or diverge them without altering Overmap cards.
              </p>
            </div>
          </label>
        </div>

        {/* Title & Privacy Setup */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-700/70">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="dcc-pack-group-title"
              className="text-[11px] font-bold text-slate-600 dark:text-slate-300"
            >
              Nested Map Title
            </label>
            <input
              id="dcc-pack-group-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`${groupLabel}'s Map`}
              className="border border-slate-300 dark:border-slate-700 rounded-md px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
              Player Visibility
            </span>
            <button
              type="button"
              aria-pressed={playerVisible}
              onClick={() => setPlayerVisible((v) => !v)}
              className={`px-2.5 py-1.5 rounded-md border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                playerVisible
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                  : 'bg-amber-50 dark:bg-amber-950/35 border-amber-400/80 dark:border-amber-700 text-amber-900 dark:text-amber-200'
              }`}
            >
              {playerVisible ? (
                <>
                  <Globe size={13} aria-hidden="true" />
                  <span>Player-Visible</span>
                </>
              ) : (
                <>
                  <Lock size={13} aria-hidden="true" />
                  <span>Private (DM Only)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-700/70">
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            Undoable with Ctrl+Z
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-3.5 py-1.5 rounded-md text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="px-3.5 py-1.5 rounded-md text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-sm transition-colors cursor-pointer"
            >
              {submitLabel}
            </button>
          </div>
        </div>
      </div>
    </NativeModal>
  )
}
