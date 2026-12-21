import { useEffect, useId, useMemo, useState } from 'react'
import { collectAccessibleMaps, MaterializedCampaignGraphs } from '../utils/subMapPipeline'
import { getLensBadgeClasses } from '../utils/subMapLens'
import { NativeModal } from './NativeModal'
import { Compass, EyeOff, Globe, Home, Lock, Search } from 'lucide-react'

interface PortalTargetPickerModalProps {
  open: boolean
  onClose: () => void
  title: string
  graphs: MaterializedCampaignGraphs
  campaignTitle: string
  hideSecrets: boolean
  initialValues?: {
    targetSubMapId?: string
    targetNodeId?: string
    label?: string
    dmOnly?: boolean
  }
  submitLabel?: string
  onSelect: (choice: {
    targetSubMapId: string
    targetNodeId?: string
    label?: string
    dmOnly?: boolean
  }) => void
}

export default function PortalTargetPickerModal({
  open,
  onClose,
  title,
  graphs,
  campaignTitle,
  hideSecrets,
  initialValues,
  submitLabel,
  onSelect
}: PortalTargetPickerModalProps) {
  const searchId = useId()
  const labelId = useId()
  const nodeSelectId = useId()
  const [query, setQuery] = useState('')
  const [selectedMapId, setSelectedMapId] = useState<string>('__overmap__')
  const [targetNodeId, setTargetNodeId] = useState<string>('')
  const [customLabel, setCustomLabel] = useState('')
  const [dmOnly, setDmOnly] = useState(false)

  const accessibleMaps = useMemo(
    () => collectAccessibleMaps(graphs, hideSecrets),
    [graphs, hideSecrets]
  )

  useEffect(() => {
    if (!open) return
    setQuery('')
    if (initialValues) {
      const requestedId = initialValues.targetSubMapId?.trim()
      const hasRequested =
        requestedId &&
        accessibleMaps.some((m) => (m.mapId || '__overmap__') === requestedId)
      const firstSub = accessibleMaps.find((m) => m.mapId !== null)
      const resolvedId = hasRequested ? requestedId! : firstSub?.mapId || '__overmap__'
      setSelectedMapId(resolvedId)
      setTargetNodeId(hasRequested ? initialValues.targetNodeId || '' : '')
      setCustomLabel(initialValues.label || '')
      setDmOnly(Boolean(initialValues.dmOnly))
      return
    }
    setCustomLabel('')
    setTargetNodeId('')
    const firstSub = accessibleMaps.find((m) => m.mapId !== null)
    const initialId = firstSub?.mapId || '__overmap__'
    setSelectedMapId(initialId)
    setDmOnly(Boolean(firstSub && !firstSub.playerVisible))
  }, [open, accessibleMaps, initialValues])

  const filteredMaps = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return accessibleMaps
    return accessibleMaps.filter((m) => {
      const subDoc = m.mapId ? graphs.subMaps[m.mapId] : undefined
      const titleStr = m.mapId ? subDoc?.title || m.mapLabel : `overmap ${campaignTitle}`
      const ownerStr = m.mapPath.length > 0 ? m.mapPath[m.mapPath.length - 1].ownerLabel : ''
      const lensStr = subDoc?.lensTag || ''
      return `${titleStr} ${ownerStr} ${lensStr}`.toLowerCase().includes(q)
    })
  }, [accessibleMaps, query, graphs.subMaps, campaignTitle])

  const selectedEntry = useMemo(
    () =>
      accessibleMaps.find((m) => (m.mapId || '__overmap__') === selectedMapId) ||
      accessibleMaps[0],
    [accessibleMaps, selectedMapId]
  )

  const selectableNodes = useMemo(() => {
    if (!selectedEntry) return []
    return selectedEntry.nodes
      .filter((n) => n.type !== 'portal' && !n.data?.isPortal)
      .slice()
      .sort((a, b) => (a.data?.label || '').localeCompare(b.data?.label || ''))
  }, [selectedEntry])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedMapId) return
    onSelect({
      targetSubMapId: selectedMapId,
      ...(targetNodeId ? { targetNodeId } : {}),
      ...(customLabel.trim() ? { label: customLabel.trim().slice(0, 48) } : {}),
      ...(!hideSecrets && dmOnly ? { dmOnly: true } : {})
    })
    onClose()
  }

  return (
    <NativeModal open={open} onClose={onClose} title={title} maxWidthClass="max-w-lg">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <div className="relative">
          <Search
            size={13}
            aria-hidden="true"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter destination maps by title, owner, or lens…"
            className="w-full dcc-surface-input border rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="max-h-56 overflow-y-auto dcc-scroll-y rounded-lg border border-slate-200 dark:border-slate-700 divide-y divide-slate-200/70 dark:divide-slate-800/70">
          {filteredMaps.map((entry) => {
            const idKey = entry.mapId || '__overmap__'
            const isSelected = selectedMapId === idKey
            const subDoc = entry.mapId ? graphs.subMaps[entry.mapId] : undefined
            const displayTitle = entry.mapId
              ? subDoc?.title?.trim() || entry.mapLabel
              : `${campaignTitle || 'Overmap'} (Overmap)`
            const ownerName =
              entry.mapPath.length > 0 ? entry.mapPath[entry.mapPath.length - 1].ownerLabel : ''
            return (
              <button
                key={idKey}
                type="button"
                onClick={() => {
                  setSelectedMapId(idKey)
                  setTargetNodeId('')
                  if (!hideSecrets) {
                    setDmOnly(entry.mapId !== null && !entry.playerVisible)
                  }
                }}
                className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-100'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="min-w-0 flex items-center gap-2">
                  {entry.mapId === null ? (
                    <Home size={13} className="text-sky-500 shrink-0" aria-hidden="true" />
                  ) : (
                    <Compass size={13} className="text-indigo-500 shrink-0" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{displayTitle}</div>
                    <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                      {ownerName && (
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {ownerName}
                        </span>
                      )}
                      {subDoc?.lensTag && (
                        <span
                          className={`px-1 py-0 rounded-full border text-[8.5px] font-bold ${getLensBadgeClasses(
                            subDoc.lensColor
                          )}`}
                        >
                          {subDoc.lensTag}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {entry.mapId !== null && !hideSecrets && (
                  <span
                    className={`shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                      entry.playerVisible
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {entry.playerVisible ? <Globe size={9} /> : <Lock size={9} />}
                    {entry.playerVisible ? 'Public' : 'Private'}
                  </span>
                )}
              </button>
            )
          })}
          {filteredMaps.length === 0 && (
            <p className="text-xs text-slate-500 dark:text-slate-400 italic text-center py-4">
              No matching maps.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor={labelId}
              className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Custom Label (Optional)
            </label>
            <input
              id={labelId}
              type="text"
              maxLength={48}
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              placeholder="Defaults to target map title…"
              className="dcc-surface-input border rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor={nodeSelectId}
              className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Arrival Entity (Optional)
            </label>
            <select
              id={nodeSelectId}
              value={targetNodeId}
              onChange={(e) => setTargetNodeId(e.target.value)}
              className="dcc-surface-input border rounded-lg px-2.5 py-1.5 text-xs"
            >
              <option value="">Fit whole destination map</option>
              {selectableNodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.data?.label || n.id}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!hideSecrets && (
          <label className="flex items-center gap-2 px-2.5 py-2 rounded-lg border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/30 text-xs cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dmOnly}
              onChange={(e) => setDmOnly(e.target.checked)}
              className="rounded text-amber-600 cursor-pointer"
            />
            <EyeOff size={13} className="text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
            <span className="text-slate-800 dark:text-slate-100">
              <strong className="font-bold">DM-Only Shortcut</strong>{' '}
              <span className="text-[11px] text-slate-600 dark:text-slate-300">
                — hidden from players &amp; silences public-to-private audit warning
              </span>
            </span>
          </label>
        )}

        <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/60 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!selectedMapId}
            className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Compass size={13} aria-hidden="true" />
            <span>{submitLabel || 'Add Portal'}</span>
          </button>
        </div>
      </form>
    </NativeModal>
  )
}
