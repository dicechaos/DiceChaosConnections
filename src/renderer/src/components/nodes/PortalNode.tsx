import { memo } from 'react'
import { Handle, NodeProps, Position } from '@xyflow/react'
import { useStore } from '../../store/useStore'
import { DndNode } from '../../types'
import { getLensBadgeClasses } from '../../utils/subMapLens'
import { ArrowRight, Compass, EyeOff, Globe, Lock } from 'lucide-react'

function PortalNodeComponent({ id, data, selected }: NodeProps<DndNode>) {
  const targetId = (data.portalTargetSubMapId || '').trim()
  const isOvermap = targetId === '__overmap__'

  // Narrow primitive selector so PortalNode never re-renders when unrelated sub-maps mutate
  const encodedTarget = useStore((s) => {
    const hide = s.isPlayerView || s.campaignEdition === 'player'
    if (isOvermap) {
      return `1\u001f${s.campaignTitle || 'Overmap'}\u001f1\u001f\u001f\u001f${hide ? '1' : '0'}`
    }
    const sm = targetId ? s.subMaps[targetId] : undefined
    if (!sm) return `0\u001f\u001f0\u001f\u001f\u001f${hide ? '1' : '0'}`
    return `1\u001f${sm.title || ''}\u001f${sm.playerVisible ? '1' : '0'}\u001f${sm.lensTag || ''}\u001f${sm.lensColor || ''}\u001f${hide ? '1' : '0'}`
  })

  const [existsBit, smTitle, visBit, lensTag, lensColor, hideBit] = encodedTarget.split('\u001f')
  const hideSecrets = hideBit === '1'
  const exists = existsBit === '1'
  const isBroken = !targetId || !exists
  const isPrivateTarget = !isOvermap && exists && visBit !== '1'
  const isDmOnlyPortal = Boolean(data.portalDmOnly)

  const displayTitle =
    data.label?.trim() ||
    (isOvermap ? smTitle || 'Overmap' : smTitle || 'Unlinked Portal')

  const triggerWarp = () => {
    if (isBroken) return
    window.dispatchEvent(
      new CustomEvent('dcc:warp-portal', {
        detail: {
          targetSubMapId: targetId,
          targetNodeId: data.portalTargetNodeId
        }
      })
    )
  }

  return (
    <div
      data-testid={`portal-node-${id}`}
      onDoubleClick={(e) => {
        e.stopPropagation()
        triggerWarp()
      }}
      className={`group relative min-w-[200px] max-w-[264px] rounded-2xl border-2 px-3 py-2.5 transition-shadow select-none ${
        isBroken
          ? 'border-dashed border-rose-500 bg-rose-50/95 dark:bg-rose-950/85 text-rose-900 dark:text-rose-100'
          : 'border-indigo-500/80 dark:border-indigo-400/80 bg-gradient-to-br from-indigo-50 via-white to-sky-50 dark:from-[#131d3c] dark:via-[#101833] dark:to-[#132544] text-slate-900 dark:text-slate-100'
      } ${selected ? 'ring-2 ring-sky-400 ring-offset-2 dark:ring-offset-slate-950 shadow-xl' : 'shadow-md'}`}
    >
      {/* Subtle inner double-ring border for instant visual distinction from Entity cards */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[3px] rounded-xl border border-dashed ${
          isBroken
            ? 'border-rose-400/60'
            : 'border-indigo-400/45 dark:border-indigo-400/35'
        }`}
      />

      {/* Standard 4-side handles so dashed/wormhole edges can connect straight into the Portal */}
      <Handle
        type="target"
        position={Position.Top}
        id="t"
        className="!w-2.5 !h-2.5 !bg-indigo-500 !border-2 !border-white dark:!border-slate-900"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="r"
        className="!w-2.5 !h-2.5 !bg-indigo-500 !border-2 !border-white dark:!border-slate-900"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="b"
        className="!w-2.5 !h-2.5 !bg-indigo-500 !border-2 !border-white dark:!border-slate-900"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="l"
        className="!w-2.5 !h-2.5 !bg-indigo-500 !border-2 !border-white dark:!border-slate-900"
      />

      <div className="relative flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              isBroken
                ? 'bg-rose-500/20 text-rose-600 dark:text-rose-300'
                : 'bg-indigo-600 text-white shadow-xs'
            }`}
          >
            <Compass size={15} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex flex-col">
            <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300 leading-none">
              Cross-Map Portal
            </span>
            <span className="text-xs font-extrabold truncate leading-tight mt-0.5">
              {displayTitle}
            </span>
            <div className="flex items-center gap-1 mt-0.5 flex-wrap">
              {!hideSecrets && isDmOnlyPortal && (
                <span
                  title="DM-Only Portal Shortcut (hidden from players)"
                  className="inline-flex items-center gap-0.5 px-1 py-0 rounded border border-amber-400/70 bg-amber-100/90 dark:bg-amber-950/70 text-[8.5px] font-bold text-amber-800 dark:text-amber-300"
                >
                  <EyeOff size={8} aria-hidden="true" /> DM
                </span>
              )}
              {!hideSecrets && isPrivateTarget && (
                <span className="inline-flex items-center gap-0.5 text-[8.5px] font-bold text-amber-700 dark:text-amber-300">
                  <Lock size={8} aria-hidden="true" /> Private
                </span>
              )}
              {!isBroken && !isPrivateTarget && (
                <span className="inline-flex items-center gap-0.5 text-[8.5px] font-bold text-emerald-700 dark:text-emerald-300">
                  <Globe size={8} aria-hidden="true" /> {isOvermap ? 'Overmap' : 'Public'}
                </span>
              )}
              {lensTag && (
                <span
                  className={`px-1 py-0 rounded-full border text-[8.5px] font-bold leading-tight ${getLensBadgeClasses(
                    (lensColor || undefined) as any
                  )}`}
                >
                  {lensTag}
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={isBroken}
          onClick={(e) => {
            e.stopPropagation()
            triggerWarp()
          }}
          title={isBroken ? 'Destination map is missing' : `Warp to ${displayTitle}`}
          aria-label={`Warp to ${displayTitle}`}
          className="nodrag nopan shrink-0 px-2 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-[10px] font-bold inline-flex items-center gap-0.5 shadow-xs transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          <span>Warp</span>
          <ArrowRight size={10} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export default memo(PortalNodeComponent)
