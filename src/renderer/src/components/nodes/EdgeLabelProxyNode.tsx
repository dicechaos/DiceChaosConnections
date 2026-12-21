import { Fragment, memo, useEffect, useRef, useState } from 'react'
import { Handle, NodeProps, useReactFlow, useUpdateNodeInternals } from '@xyflow/react'
import { useShallow } from 'zustand/react/shallow'
import { CustomPerimeterPort, DndEdgeData, PerimeterSide } from '../../types'
import { useStore } from '../../store/useStore'
import { normalizeHexColor } from '../../utils/colorUtils'
import { getMeasuredEdgeLabelSize } from '../../utils/edgeLabelMetrics'
import {
  buildEdgeProxyBorderGeometry,
  estimateEdgeLabelPillSize,
  formatPerimeterAnchorDescription,
  getDefaultLabelPortStyleForId,
  projectPointToNodePerimeter,
  resolveActiveEdgeLabelPorts,
  resolveEdgeLabelPerimeterPorts,
  resolveNodeLocalCustomPortStyle,
  resolvePortDisplayName,
  sanitizeCustomPortShape,
  sanitizeCustomPortSize,
  sanitizeCustomPortVisibility
} from '../../utils/graphPipeline'
import {
  resolvePortDimensions,
  resolvePortLabelTransform,
  sideToFlowPosition
} from './CustomPerimeterHandles'

interface EdgeLabelProxyNodeData extends Partial<DndEdgeData> {
  edgeId?: string
  selected?: boolean
  isInvisibleAnchor?: boolean
}

export interface EdgeLabelProxyNodeProps extends NodeProps {
  isReadOnlyOverride?: boolean
}

function EdgeLabelProxyNodeComponent({
  id,
  data,
  width,
  height,
  isReadOnlyOverride = false
}: EdgeLabelProxyNodeProps) {
  const proxyData = (data || {}) as unknown as EdgeLabelProxyNodeData
  const edgeId = proxyData.edgeId || (id.startsWith('proxy-') ? id.slice(6) : id)
  const { screenToFlowPosition } = useReactFlow()
  const updateNodeInternals = useUpdateNodeInternals()
  const [draggingPortId, setDraggingPortId] = useState<string | null>(null)
  const isDraggingRef = useRef(false)
  const hasMountedRef = useRef(false)

  const { campaignEdition, isPlayerView, activeSnapshotId, canvasTheme, isDarkMode } = useStore(
    useShallow((s) => ({
      campaignEdition: s.campaignEdition,
      isPlayerView: s.isPlayerView,
      activeSnapshotId: s.activeSnapshotId,
      canvasTheme: s.canvasTheme,
      isDarkMode: s.isDarkMode
    }))
  )

  const isReadOnly = Boolean(
    isReadOnlyOverride ||
      isPlayerView ||
      activeSnapshotId !== null ||
      (campaignEdition === 'player' && !proxyData.isPlayerCreated)
  )
  const isDarkSurface = canvasTheme === 'arcane' || (canvasTheme === 'modern' && isDarkMode)
  const ports = resolveEdgeLabelPerimeterPorts(proxyData)
  const fallbackSize = estimateEdgeLabelPillSize(proxyData, isReadOnly)
  const localWidth = typeof width === 'number' && width > 0 ? width : fallbackSize.width
  const localHeight = typeof height === 'number' && height > 0 ? height : fallbackSize.height
  const defaultAccentColor = normalizeHexColor(proxyData.color) || '#3b82f6'

  const portsSignature = ports
    .map(
      (p) =>
        `${p.id}:${p.side}:${p.offset}:${p.shape || ''}:${p.size || ''}:${p.disabled ? 1 : 0}`
    )
    .join('|')

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      return
    }
    if (isDraggingRef.current) return
    updateNodeInternals(id)
  }, [id, portsSignature, localWidth, localHeight, updateNodeInternals])

  const handleAltPointerDownCapture = (
    e: React.PointerEvent<HTMLElement>,
    port: CustomPerimeterPort
  ) => {
    if (!e.altKey || e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()

    if (isReadOnly) return

    const isQuickDeleteChord = e.ctrlKey || e.metaKey
    const startClientX = e.clientX
    const startClientY = e.clientY
    let hasMoved = false
    let latestSide: PerimeterSide = port.side
    let latestOffset = port.offset
    isDraggingRef.current = true
    setDraggingPortId(port.id)

    const onPointerMove = (moveEvent: PointerEvent) => {
      const distPx = Math.hypot(
        moveEvent.clientX - startClientX,
        moveEvent.clientY - startClientY
      )
      if (!hasMoved && distPx < 3) return

      const st = useStore.getState()
      const parentEdge = st.edges.find((ed) => ed.id === edgeId)
      if (!parentEdge) return

      if (!hasMoved) {
        hasMoved = true
        st.pushHistory(true)
      }

      const flowPos = screenToFlowPosition({
        x: moveEvent.clientX,
        y: moveEvent.clientY
      })
      const geom = buildEdgeProxyBorderGeometry(parentEdge, st.nodes, st.edges, {
        getLabelSize: getMeasuredEdgeLabelSize
      })
      const proj = projectPointToNodePerimeter(flowPos.x, flowPos.y, geom, {
        customPorts: resolveActiveEdgeLabelPorts(parentEdge.data),
        excludePortId: port.id,
        magneticSnap: !moveEvent.shiftKey
      })
      latestSide = proj.side
      latestOffset = proj.offset
      st.updateEdgeLabelPort(edgeId, port.id, { side: proj.side, offset: proj.offset }, false)
    }

    const finishInteraction = (cancelled: boolean) => {
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerup', onPointerUp)
      document.removeEventListener('pointercancel', onPointerCancel)
      isDraggingRef.current = false
      setDraggingPortId(null)

      if (cancelled) return

      const displayLabel = resolvePortDisplayName(port)
      if (!hasMoved) {
        if (!isQuickDeleteChord) return
        useStore.getState().removeEdgeLabelPort(edgeId, port.id)
        requestAnimationFrame(() => updateNodeInternals(id))
        window.dispatchEvent(
          new CustomEvent('dcc:announce', {
            detail: { message: `Removed label connection point ${displayLabel}` }
          })
        )
      } else {
        requestAnimationFrame(() => updateNodeInternals(id))
        const desc = formatPerimeterAnchorDescription(
          { side: latestSide, offset: latestOffset },
          displayLabel
        )
        window.dispatchEvent(
          new CustomEvent('dcc:announce', {
            detail: { message: `Label connection point moved to ${desc}` }
          })
        )
      }
    }

    const onPointerUp = () => finishInteraction(false)
    const onPointerCancel = () => finishInteraction(true)

    document.addEventListener('pointermove', onPointerMove)
    document.addEventListener('pointerup', onPointerUp)
    document.addEventListener('pointercancel', onPointerCancel)
  }

  let customIdxCounter = 0

  if (proxyData.isInvisibleAnchor) {
    return <div className="w-full h-full pointer-events-none" aria-hidden="true" />
  }

  return (
    <div className="w-full h-full pointer-events-none relative group">
      {ports.map((port) => {
        const handleType = port.id === 'target' ? 'target' : 'source'
        const posStyle = resolveNodeLocalCustomPortStyle(
          port,
          localWidth,
          localHeight,
          'label-pill'
        )

        if (port.disabled) {
          return (
            <Handle
              key={port.id}
              type={handleType}
              id={port.id}
              isConnectable={false}
              position={sideToFlowPosition(port.side)}
              style={{
                ...posStyle,
                width: '1px',
                height: '1px',
                minWidth: 0,
                minHeight: 0,
                border: 0,
                opacity: 0,
                pointerEvents: 'none'
              }}
              tabIndex={-1}
              aria-hidden="true"
              className="!opacity-0 !pointer-events-none no-export"
            />
          )
        }

        const portIdx = port.id.startsWith('cp-') ? customIdxCounter++ : undefined
        const displayName = resolvePortDisplayName(port, portIdx)
        const desc = formatPerimeterAnchorDescription(port, displayName)
        const isBeingDragged = draggingPortId === port.id
        const defaults = getDefaultLabelPortStyleForId(port.id)
        const shape = sanitizeCustomPortShape(port.shape, defaults.shape)
        const size = sanitizeCustomPortSize(port.size, defaults.size)
        const visibility = sanitizeCustomPortVisibility(port.visibility, defaults.visibility)
        const resolvedColor = normalizeHexColor(port.color) || defaultAccentColor
        const dims = resolvePortDimensions(shape, size, port.side)
        const isPublicMarker = visibility === 'public' && shape !== 'none'
        const isPublicLabel = visibility === 'public' && Boolean(port.showLabel && displayName)
        const selected = Boolean(proxyData.selected)

        const shapeStyle: React.CSSProperties =
          shape === 'none'
            ? {
                width: `${dims.width}px`,
                height: `${dims.height}px`,
                backgroundColor: 'transparent',
                borderColor: resolvedColor,
                borderWidth: '2px',
                borderStyle: 'dashed',
                borderRadius: '9999px',
                transform: 'translate(-50%, -50%)'
              }
            : shape === 'ring'
              ? {
                  width: `${dims.width}px`,
                  height: `${dims.height}px`,
                  backgroundColor: isDarkSurface ? '#0f172a' : '#ffffff',
                  borderColor: resolvedColor,
                  borderWidth: size === 'sm' ? '2.25px' : size === 'lg' ? '3.5px' : '3px',
                  borderStyle: 'solid',
                  borderRadius: '9999px',
                  transform: 'translate(-50%, -50%)'
                }
              : {
                  width: `${dims.width}px`,
                  height: `${dims.height}px`,
                  backgroundColor: resolvedColor,
                  borderColor: '#ffffff',
                  borderWidth: size === 'sm' ? '1.5px' : '2px',
                  borderStyle: 'solid',
                  borderRadius:
                    shape === 'circle' || shape === 'pill'
                      ? '9999px'
                      : size === 'sm'
                        ? '2px'
                        : '3px',
                  transform:
                    shape === 'diamond'
                      ? 'translate(-50%, -50%) rotate(45deg)'
                      : 'translate(-50%, -50%)'
                }

        const visibilityClasses = isReadOnly
          ? isPublicMarker
            ? '!opacity-100 pointer-events-none'
            : '!opacity-0 pointer-events-none no-export'
          : isBeingDragged
            ? '!opacity-100 cursor-grabbing ring-2 ring-amber-400/70'
            : shape === 'none'
              ? '!opacity-0 hover:!opacity-95'
              : visibility === 'hover'
                ? selected
                  ? '!opacity-95 hover:!opacity-100'
                  : '!opacity-0 group-hover:!opacity-100 hover:!opacity-100'
                : selected
                  ? '!opacity-100'
                  : '!opacity-85 group-hover:!opacity-100 hover:!opacity-100'

        const shouldRenderLabelBadge =
          Boolean(port.showLabel && displayName) && (!isReadOnly || visibility === 'public')

        return (
          <Fragment key={port.id}>
            <Handle
              type={handleType}
              id={port.id}
              position={sideToFlowPosition(port.side)}
              style={{
                ...posStyle,
                ...shapeStyle
              }}
              onPointerDownCapture={(e) => handleAltPointerDownCapture(e, port)}
              onMouseDownCapture={(e) => {
                if (e.altKey && e.button === 0) {
                  e.stopPropagation()
                  e.preventDefault()
                }
              }}
              onContextMenu={(e) => {
                if (isReadOnly) return
                e.preventDefault()
                e.stopPropagation()
                window.dispatchEvent(
                  new CustomEvent('dcc:edge-label-port-context-menu', {
                    detail: {
                      edgeId,
                      portId: port.id,
                      screenX: e.clientX,
                      screenY: e.clientY
                    }
                  })
                )
              }}
              title={
                isReadOnly
                  ? port.label || undefined
                  : `Label point: ${desc} — Drag to connect • Right-click to style • Alt+Drag to move around label • Ctrl+Alt+Click to remove`
              }
              className={[
                'dcc-custom-port pointer-events-auto transition-opacity z-35',
                shape === 'none'
                  ? 'dcc-custom-port-flush'
                  : isPublicMarker || (!isReadOnly && visibility !== 'hover')
                    ? 'dcc-custom-port-visible'
                    : '',
                !isPublicMarker ? 'no-export' : '',
                visibilityClasses
              ]
                .filter(Boolean)
                .join(' ')}
            />
            {shouldRenderLabelBadge &&
              (isReadOnly ? (
                <span
                  aria-hidden="true"
                  style={{
                    left: posStyle.left,
                    top: posStyle.top,
                    transform: resolvePortLabelTransform(port.side, size, port.labelPlacement || 'outside'),
                    borderColor: `color-mix(in oklab, ${resolvedColor} 65%, ${isDarkSurface ? '#475569' : '#cbd5e1'})`,
                    backgroundColor: isDarkSurface
                      ? `color-mix(in oklab, ${resolvedColor} 20%, #0f172a)`
                      : `color-mix(in oklab, ${resolvedColor} 12%, #ffffff)`,
                    color: isDarkSurface
                      ? `color-mix(in oklab, ${resolvedColor} 45%, #f8fafc)`
                      : `color-mix(in oklab, ${resolvedColor} 68%, #0f172a)`
                  }}
                  className={[
                    'absolute z-35 pointer-events-none select-none whitespace-nowrap px-1.5 py-0.5 rounded text-[9px] font-bold leading-none border shadow-2xs transition-opacity',
                    !isPublicLabel ? 'no-export' : '',
                    'opacity-95'
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {displayName}
                </span>
              ) : (
                <button
                  type="button"
                  aria-label={`Label connection point ${displayName}`}
                  title={`${displayName} — Click to edit & rename • Right-click to style • Alt+Drag to move • Ctrl+Alt+Click or Delete to remove`}
                  onKeyDown={(e) => {
                    if (e.key !== 'Delete' && e.key !== 'Backspace') return
                    e.preventDefault()
                    e.stopPropagation()
                    const st = useStore.getState()
                    const ownerEdge = st.edges.find((ed) => ed.id === edgeId)
                    if (st.campaignEdition === 'player' && !ownerEdge?.data?.isPlayerCreated) return
                    st.removeEdgeLabelPort(edgeId, port.id)
                    requestAnimationFrame(() => updateNodeInternals(id))
                    window.dispatchEvent(
                      new CustomEvent('dcc:announce', {
                        detail: { message: `Removed label connection point ${displayName}` }
                      })
                    )
                  }}
                  onPointerDownCapture={(e) => handleAltPointerDownCapture(e, port)}
                  onMouseDownCapture={(e) => {
                    e.stopPropagation()
                    if (e.altKey && e.button === 0) {
                      e.preventDefault()
                    }
                  }}
                  onClick={(e) => {
                    if (e.altKey) return
                    e.stopPropagation()
                    e.preventDefault()
                    const rect = e.currentTarget.getBoundingClientRect()
                    const screenX = e.clientX === 0 && e.clientY === 0 ? rect.left + rect.width / 2 : e.clientX
                    const screenY = e.clientX === 0 && e.clientY === 0 ? rect.bottom : e.clientY
                    window.dispatchEvent(
                      new CustomEvent('dcc:edge-label-port-context-menu', {
                        detail: {
                          edgeId,
                          portId: port.id,
                          screenX,
                          screenY,
                          focusName: true
                        }
                      })
                    )
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    window.dispatchEvent(
                      new CustomEvent('dcc:edge-label-port-context-menu', {
                        detail: {
                          edgeId,
                          portId: port.id,
                          screenX: e.clientX,
                          screenY: e.clientY,
                          focusName: false
                        }
                      })
                    )
                  }}
                  style={{
                    left: posStyle.left,
                    top: posStyle.top,
                    transform: resolvePortLabelTransform(port.side, size, port.labelPlacement || 'outside'),
                    borderColor: `color-mix(in oklab, ${resolvedColor} 65%, ${isDarkSurface ? '#475569' : '#cbd5e1'})`,
                    backgroundColor: isDarkSurface
                      ? `color-mix(in oklab, ${resolvedColor} 20%, #0f172a)`
                      : `color-mix(in oklab, ${resolvedColor} 12%, #ffffff)`,
                    color: isDarkSurface
                      ? `color-mix(in oklab, ${resolvedColor} 45%, #f8fafc)`
                      : `color-mix(in oklab, ${resolvedColor} 68%, #0f172a)`
                  }}
                  className={[
                    'absolute z-35 nodrag nopan pointer-events-auto select-none whitespace-nowrap px-1.5 py-0.5 rounded text-[9px] font-bold leading-none border shadow-2xs transition-opacity cursor-pointer hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                    isBeingDragged ? 'cursor-grabbing ring-2 ring-amber-400/70' : '',
                    !isPublicLabel ? 'no-export' : '',
                    visibility === 'hover' && !selected && !isBeingDragged
                      ? 'opacity-0 group-hover:opacity-100 hover:opacity-100'
                      : 'opacity-95 hover:opacity-100'
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {displayName}
                </button>
              ))}
          </Fragment>
        )
      })}
    </div>
  )
}

export const EdgeLabelProxyNode = memo(EdgeLabelProxyNodeComponent)
