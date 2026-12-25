import { memo, useEffect, useRef, useState } from 'react'
import { NodeProps, NodeResizer } from '@xyflow/react'
import { useShallow } from 'zustand/react/shallow'
import {
  Check,
  Edit3,
  EyeOff,
  Globe,
  Layers,
  Link2,
  MessageCircleQuestion,
  MessageSquareText,
  Unlink2,
  VenetianMask
} from 'lucide-react'
import { CanvasTheme, CustomPerimeterPort, DndNode, LoreSectionKey } from '../../types'
import { setLoreBoxResizing, useStore } from '../../store/useStore'
import { getMeasuredEdgeLabelSize } from '../../utils/edgeLabelMetrics'
import { resolveEdgeLabelBox, resolveLoreBoxPerimeterPorts } from '../../utils/graphPipeline'
import {
  getEdgeIdFromProxyParentId,
  isEdgeProxyParentId,
  LORE_BOX_DEFAULT_HEIGHT,
  LORE_BOX_DEFAULT_WIDTH,
  LORE_BOX_MAX_HEIGHT,
  LORE_BOX_MAX_WIDTH,
  LORE_BOX_MIN_HEIGHT,
  LORE_BOX_MIN_WIDTH,
  LORE_SECTION_META
} from '../../utils/loreCalloutUtils'
import { RichLoreView } from '../RichLoreView'
import { CustomPerimeterHandles } from './CustomPerimeterHandles'

interface LoreThemeStyle {
  card: string
  header: string
  badge: string
  handleBorder: string
}

const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(' ')

function getLoreBoxThemeClasses(
  section: LoreSectionKey,
  canvasTheme: CanvasTheme
): LoreThemeStyle {
  const isPaperCanvas = canvasTheme === 'parchment' || canvasTheme === 'corkboard'

  if (section === 'dm') {
    return {
      card: isPaperCanvas
        ? 'bg-amber-50/96 border-amber-500/85 text-amber-950 shadow-md'
        : 'bg-amber-50/96 dark:bg-amber-950/90 border-amber-400 dark:border-amber-600/80 text-amber-950 dark:text-amber-50 shadow-lg',
      header: isPaperCanvas
        ? 'bg-amber-100/95 border-amber-300/90 text-amber-950'
        : 'bg-amber-100/90 dark:bg-amber-900/65 border-amber-300/80 dark:border-amber-700/70 text-amber-900 dark:text-amber-200',
      badge: 'bg-amber-600 text-white',
      handleBorder: '!border-amber-500'
    }
  }
  if (section === 'rumors') {
    return {
      card: isPaperCanvas
        ? 'bg-teal-50/96 border-teal-500/80 text-teal-950 shadow-md'
        : 'bg-teal-50/96 dark:bg-teal-950/90 border-teal-400 dark:border-teal-500/80 text-teal-950 dark:text-teal-50 shadow-lg',
      header: isPaperCanvas
        ? 'bg-teal-100/90 border-teal-300/90 text-teal-950'
        : 'bg-teal-100/85 dark:bg-teal-900/65 border-teal-300/80 dark:border-teal-700/70 text-teal-900 dark:text-teal-200',
      badge: 'bg-teal-600 text-white',
      handleBorder: '!border-teal-500'
    }
  }
  if (section === 'party') {
    return {
      card: isPaperCanvas
        ? 'bg-indigo-50/96 border-indigo-400/85 text-indigo-950 shadow-md'
        : 'bg-indigo-50/96 dark:bg-indigo-950/90 border-indigo-400 dark:border-indigo-600/80 text-indigo-950 dark:text-indigo-50 shadow-lg',
      header: isPaperCanvas
        ? 'bg-indigo-100/90 border-indigo-200/90 text-indigo-950'
        : 'bg-indigo-100/85 dark:bg-indigo-900/65 border-indigo-200/90 dark:border-indigo-700/70 text-indigo-900 dark:text-indigo-200',
      badge: 'bg-indigo-600 text-white',
      handleBorder: '!border-indigo-500'
    }
  }
  if (section === 'pov') {
    return {
      card: isPaperCanvas
        ? 'bg-violet-50/96 border-violet-400/85 text-violet-950 shadow-md'
        : 'bg-violet-50/96 dark:bg-violet-950/90 border-violet-400 dark:border-violet-600/80 text-violet-950 dark:text-violet-50 shadow-lg',
      header: isPaperCanvas
        ? 'bg-violet-100/90 border-violet-200/90 text-violet-950'
        : 'bg-violet-100/85 dark:bg-violet-900/65 border-violet-200/90 dark:border-violet-700/70 text-violet-900 dark:text-violet-200',
      badge: 'bg-violet-600 text-white',
      handleBorder: '!border-violet-500'
    }
  }
  return {
    card:
      canvasTheme === 'parchment'
        ? 'bg-[#fffdf6]/96 border-amber-700/50 text-stone-900 shadow-md'
        : canvasTheme === 'corkboard'
          ? 'bg-amber-50/96 border-amber-700/55 text-stone-900 shadow-md'
          : 'bg-white/96 dark:bg-slate-900/95 border-blue-400/80 dark:border-blue-500/70 text-slate-800 dark:text-slate-100 shadow-lg',
    header:
      canvasTheme === 'parchment'
        ? 'bg-sky-100/85 border-amber-700/25 text-sky-950'
        : canvasTheme === 'corkboard'
          ? 'bg-sky-100/85 border-amber-700/25 text-sky-950'
          : 'bg-sky-50/90 dark:bg-sky-950/65 border-blue-200/80 dark:border-blue-800/70 text-sky-900 dark:text-sky-200',
    badge: 'bg-blue-600 text-white',
    handleBorder: '!border-blue-500'
  }
}

export interface LoreCalloutNodeData {
  parentId: string
  parentLabel: string
  parentIsGroup?: boolean
  parentIsEdge?: boolean
  section: LoreSectionKey
  text: string
  attribution?: string
  width: number
  height: number
  showTether: boolean
  customPorts?: CustomPerimeterPort[]
  isParentLocked?: boolean
  isHiddenParent?: boolean
  isSearchFaded?: boolean
  isDegreeFaded?: boolean
}

const EMPTY_WIKI_NODES: DndNode[] = []

export const LoreCalloutNode = memo(function LoreCalloutNode({
  id,
  data,
  selected,
  isReadOnlyOverride = false
}: NodeProps & { data: LoreCalloutNodeData; isReadOnlyOverride?: boolean }) {
  const isEdgeParent = Boolean(data.parentIsEdge || isEdgeProxyParentId(data.parentId))
  const edgeParentId = isEdgeParent ? getEdgeIdFromProxyParentId(data.parentId) : ''

  const {
    isPlayerView,
    campaignEdition,
    canvasTheme,
    isDarkMode,
    activeSnapshotId,
    updateNodeData,
    updateEdgeData,
    updateLoreCalloutConfig,
    toggleLoreCallout
  } = useStore(
    useShallow((s) => ({
      isPlayerView: s.isPlayerView,
      campaignEdition: s.campaignEdition,
      canvasTheme: s.canvasTheme,
      isDarkMode: s.isDarkMode,
      activeSnapshotId: s.activeSnapshotId,
      updateNodeData: s.updateNodeData,
      updateEdgeData: s.updateEdgeData,
      updateLoreCalloutConfig: s.updateLoreCalloutConfig,
      toggleLoreCallout: s.toggleLoreCallout
    }))
  )

  const hasWikiLinkToken = Boolean(data.text && data.text.includes('[['))
  const wikiNodes = useStore((s) => (hasWikiLinkToken ? s.nodes : EMPTY_WIKI_NODES))

  const parentIsPlayerCreated = useStore((s) =>
    isEdgeParent
      ? Boolean(s.edges.find((e) => e.id === edgeParentId)?.data?.isPlayerCreated)
      : Boolean(s.nodes.find((n) => n.id === data.parentId)?.data?.isPlayerCreated)
  )

  const liveCalloutCfg = useStore((s) =>
    isEdgeParent
      ? s.edges.find((e) => e.id === edgeParentId)?.data?.loreCallouts?.[data.section]
      : s.nodes.find((n) => n.id === data.parentId)?.data?.loreCallouts?.[data.section]
  )

  const [isEditing, setIsEditing] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const attributionInputRef = useRef<HTMLInputElement>(null)
  const pendingFocusFieldRef = useRef<'body' | 'attribution'>('body')

  const hideSecrets = isPlayerView || campaignEdition === 'player'
  const isReadOnly =
    isReadOnlyOverride ||
    isPlayerView ||
    activeSnapshotId !== null ||
    Boolean(data.isParentLocked) ||
    (campaignEdition === 'player' &&
      data.section !== 'party' &&
      !((data.section === 'public' || data.section === 'rumors') && parentIsPlayerCreated))
  const canEdit = !isReadOnly

  useEffect(() => {
    if (!canEdit && isEditing) setIsEditing(false)
  }, [canEdit, isEditing])

  const sectionMeta = LORE_SECTION_META[data.section]
  const isPaperCanvas = canvasTheme === 'parchment' || canvasTheme === 'corkboard'
  const isDarkSurface = canvasTheme === 'arcane' || (canvasTheme === 'modern' && isDarkMode)
  const themeStyle = getLoreBoxThemeClasses(data.section, canvasTheme)
  const isFaded = Boolean(data.isSearchFaded || data.isDegreeFaded)
  const width = data.width || LORE_BOX_DEFAULT_WIDTH
  const height = data.height || LORE_BOX_DEFAULT_HEIGHT
  const boxPorts = resolveLoreBoxPerimeterPorts(
    liveCalloutCfg || (data.customPorts ? { customPorts: data.customPorts } : undefined)
  )

  const SectionIcon =
    data.section === 'dm'
      ? VenetianMask
      : data.section === 'rumors'
        ? MessageCircleQuestion
        : data.section === 'party'
          ? MessageSquareText
          : data.section === 'pov'
            ? Layers
            : Globe

  const handleTextChange = (nextText: string) => {
    if (isEdgeParent) {
      const edgeId = getEdgeIdFromProxyParentId(data.parentId)
      if (data.section === 'public') {
        updateEdgeData(edgeId, { publicNotes: nextText }, false)
      } else if (data.section === 'rumors') {
        updateEdgeData(edgeId, { rumorsNotes: nextText }, false)
      } else if (data.section === 'party') {
        updateEdgeData(edgeId, { partyNotes: nextText }, false)
      } else if (data.section === 'dm') {
        updateEdgeData(edgeId, { dmNotes: nextText }, false)
      }
      return
    }
    if (data.section === 'public') {
      updateNodeData(data.parentId, { publicNotes: nextText, description: undefined }, false)
    } else if (data.section === 'rumors') {
      updateNodeData(data.parentId, { rumorsNotes: nextText }, false)
    } else if (data.section === 'party') {
      updateNodeData(data.parentId, { partyNotes: nextText }, false)
    } else if (data.section === 'dm') {
      updateNodeData(data.parentId, { dmNotes: nextText }, false)
    } else {
      updateNodeData(data.parentId, { povNotes: nextText }, false)
    }
  }

  const getParentOrigin = () => {
    const st = useStore.getState()
    if (isEdgeParent) {
      const parentEdge = st.edges.find((ed) => ed.id === getEdgeIdFromProxyParentId(data.parentId))
      if (!parentEdge) return null
      const box = resolveEdgeLabelBox(parentEdge, st.nodes, st.edges, {
        hideSecrets,
        getLabelSize: getMeasuredEdgeLabelSize
      })
      return { x: box.x, y: box.y }
    }
    const parent = st.nodes.find((n) => n.id === data.parentId)
    return parent ? parent.position : null
  }

  const startInlineEdit = (focusField: 'body' | 'attribution' = 'body') => {
    if (!canEdit) return
    pendingFocusFieldRef.current = focusField
    if (!isEditing) {
      useStore.getState().pushHistory(true)
      setIsEditing(true)
    } else {
      requestAnimationFrame(() => {
        if (focusField === 'attribution') {
          attributionInputRef.current?.focus({ preventScroll: true })
          attributionInputRef.current?.select()
        } else {
          const el = textareaRef.current
          if (!el) return
          el.focus({ preventScroll: true })
          const len = el.value.length
          el.setSelectionRange(len, len)
        }
      })
    }
  }

  useEffect(() => {
    if (!isEditing) return
    const frame = requestAnimationFrame(() => {
      if (pendingFocusFieldRef.current === 'attribution') {
        attributionInputRef.current?.focus({ preventScroll: true })
        attributionInputRef.current?.select()
      } else {
        const el = textareaRef.current
        if (!el) return
        el.focus({ preventScroll: true })
        const len = el.value.length
        el.setSelectionRange(len, len)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [isEditing])

  const startInlineEditRef = useRef(startInlineEdit)
  startInlineEditRef.current = startInlineEdit

  useEffect(() => {
    const handleEditEvent = (event: Event) => {
      const detail = (
        event as CustomEvent<{
          parentId?: string
          section?: LoreSectionKey
          focusField?: 'body' | 'attribution'
        }>
      ).detail
      if (!detail || detail.parentId !== data.parentId || detail.section !== data.section) return
      if (!canEdit) return
      startInlineEditRef.current(detail.focusField === 'attribution' ? 'attribution' : 'body')
    }
    window.addEventListener('dcc:edit-lore-box', handleEditEvent)
    return () => window.removeEventListener('dcc:edit-lore-box', handleEditEvent)
  }, [data.parentId, data.section, canEdit])

  return (
    <div
      style={{
        width,
        height,
        opacity: isFaded ? 0.18 : data.isHiddenParent ? 0.85 : 1
      }}
      className={cn(
        'group relative rounded-xl border-2 select-none transition-shadow',
        themeStyle.card,
        selected && 'ring-2 ring-blue-500/80 ring-offset-1 ring-offset-transparent',
        data.section === 'dm' && 'border-dashed'
      )}
    >
      <NodeResizer
        isVisible={Boolean(selected && canEdit && !isEditing)}
        minWidth={LORE_BOX_MIN_WIDTH}
        minHeight={LORE_BOX_MIN_HEIGHT}
        maxWidth={LORE_BOX_MAX_WIDTH}
        maxHeight={LORE_BOX_MAX_HEIGHT}
        lineClassName="!border-blue-500/75"
        handleClassName="!w-2.5 !h-2.5 !rounded-sm !bg-blue-500 !border-2 !border-white shadow"
        onResizeStart={() => {
          setLoreBoxResizing(id, true)
          useStore.getState().pushHistory(true)
        }}
        onResize={(_evt, params) => {
          const origin = getParentOrigin()
          if (!origin) return
          updateLoreCalloutConfig(
            data.parentId,
            data.section,
            {
              width: Math.round(params.width),
              height: Math.round(params.height),
              offsetX: Math.round(params.x - origin.x),
              offsetY: Math.round(params.y - origin.y)
            },
            false
          )
        }}
        onResizeEnd={(_evt, params) => {
          setLoreBoxResizing(id, false)
          const origin = getParentOrigin()
          if (!origin) return
          updateLoreCalloutConfig(
            data.parentId,
            data.section,
            {
              width: Math.round(params.width),
              height: Math.round(params.height),
              offsetX: Math.round(params.x - origin.x),
              offsetY: Math.round(params.y - origin.y)
            },
            false
          )
        }}
      />

      {/* Entity-Parity Cardinal & Custom Perimeter Connection Points */}
      <CustomPerimeterHandles
        nodeId={id}
        ports={boxPorts}
        localWidth={width}
        localHeight={height}
        shapeKey="box"
        defaultAccentColor={sectionMeta.accentColor}
        isDarkSurface={isDarkSurface}
        selected={selected}
        isReadOnly={isReadOnly}
        isLocked={Boolean(data.isParentLocked)}
        isGroup={false}
        loreTarget={{ parentId: data.parentId, section: data.section }}
      />

      <div className="w-full h-full flex flex-col overflow-hidden rounded-[10px]">
      {/* Header Strip */}
      <div
        className={cn(
          'px-2.5 py-1 border-b flex items-start justify-between gap-1.5 shrink-0',
          themeStyle.header,
          !isReadOnly ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
        )}
      >
        <div className="min-w-0 flex items-start gap-1.5">
          <SectionIcon
            size={12}
            strokeWidth={2.3}
            className="shrink-0 mt-[2px]"
            aria-hidden="true"
          />
          <span
            className="text-[11px] font-bold leading-snug line-clamp-2 break-words [text-wrap:balance]"
            title={data.parentLabel}
          >
            {data.parentLabel}
          </span>
          <span
            className={cn(
              'text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded shrink-0 mt-[1px]',
              themeStyle.badge
            )}
          >
            {sectionMeta.shortLabel}
          </span>
        </div>

        {canEdit && (
          <div
            className={cn(
              'nodrag nopan flex items-center gap-0.5 shrink-0 transition-opacity',
              selected || isEditing ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            )}
          >
            <button
              type="button"
              onMouseDown={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation()
                if (isEditing) setIsEditing(false)
                else startInlineEdit()
              }}
              aria-label={isEditing ? 'Finish editing lore text' : 'Edit lore text inline'}
              title={isEditing ? 'Done editing (Esc)' : 'Edit text inline (Double-click)'}
              className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/15 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500"
            >
              {isEditing ? (
                <Check size={11} strokeWidth={2.5} aria-hidden="true" />
              ) : (
                <Edit3 size={11} strokeWidth={2.2} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation()
                updateLoreCalloutConfig(
                  data.parentId,
                  data.section,
                  { showTether: !data.showTether },
                  true
                )
              }}
              aria-label={
                data.showTether
                  ? `Hide dashed leader line to ${data.parentLabel}`
                  : `Show dashed leader line to ${data.parentLabel}`
              }
              title={data.showTether ? 'Hide dashed leader line' : 'Show dashed leader line'}
              className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/15 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500"
            >
              {data.showTether ? (
                <Link2 size={11} strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Unlink2 size={11} strokeWidth={2.2} className="opacity-60" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation()
                toggleLoreCallout(data.parentId, data.section, false)
              }}
              aria-label={`Hide ${sectionMeta.shortLabel} box from canvas`}
              title="Hide from map (keeps text & entity links intact)"
              className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/15 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500"
            >
              <EyeOff size={11} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Body: View mode (`RichLoreView` with clickable [[Wiki-Links]]) or Inline `<textarea>` */}
      <div
        onDoubleClick={(e) => {
          if (!canEdit) return
          e.stopPropagation()
          startInlineEdit()
        }}
        className={cn(
          'flex-1 min-h-0 px-2.5 py-2 text-xs leading-relaxed overflow-y-auto dcc-scroll-y',
          isPaperCanvas && '[color-scheme:light] lore-box-paper-scroll',
          isEditing ? 'nodrag nopan nowheel select-text' : ''
        )}
      >
        {isEditing ? (
          <div
            className="nodrag nopan nowheel flex flex-col h-full gap-1.5"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                setIsEditing(false)
              }
            }}
          >
            <textarea
              ref={textareaRef}
              value={data.text}
              onMouseDown={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onChange={(e) => handleTextChange(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation()
                if (e.key === 'Escape') {
                  e.preventDefault()
                  setIsEditing(false)
                }
              }}
              aria-label={`Edit ${sectionMeta.label} text for ${data.parentLabel}`}
              placeholder={`Write ${sectionMeta.label.toLowerCase()}... Use [[Entity]] to link.`}
              className="nodrag nopan nowheel w-full flex-1 min-h-0 resize-none bg-transparent border-0 outline-none text-xs leading-relaxed font-normal text-inherit"
            />
            <input
              ref={attributionInputRef}
              type="text"
              maxLength={140}
              value={liveCalloutCfg?.attribution ?? data.attribution ?? ''}
              onMouseDown={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onChange={(e) =>
                updateLoreCalloutConfig(
                  data.parentId,
                  data.section,
                  { attribution: e.target.value },
                  false
                )
              }
              onKeyDown={(e) => {
                e.stopPropagation()
                if (e.key === 'Escape' || e.key === 'Enter') {
                  e.preventDefault()
                  setIsEditing(false)
                }
              }}
              aria-label={`Epigraph source or attribution for ${data.parentLabel}`}
              placeholder="— Source / Attribution (optional)"
              className="nodrag nopan w-full shrink-0 border-t border-current/20 pt-1 bg-transparent outline-none font-serif italic text-[10.5px] text-right text-inherit placeholder:opacity-55"
            />
          </div>
        ) : (
          <div
            onClick={(e) => {
              if ((e.target as HTMLElement)?.closest('button')) e.stopPropagation()
            }}
          >
            <RichLoreView
              text={data.text}
              attribution={liveCalloutCfg?.attribution ?? data.attribution}
              nodes={wikiNodes}
              isPlayerView={hideSecrets}
              paperLightSurface={isPaperCanvas}
              compact
              onNavigateToNode={(targetId) =>
                window.dispatchEvent(
                  new CustomEvent('dcc:navigate-wiki-node', { detail: { nodeId: targetId } })
                )
              }
              emptyText={`Double-click to add ${sectionMeta.shortLabel.toLowerCase()}...`}
            />
          </div>
        )}
      </div>
      </div>
    </div>
  )
})

export default LoreCalloutNode
