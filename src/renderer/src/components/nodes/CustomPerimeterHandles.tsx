import { Fragment, memo, useEffect, useRef, useState } from 'react'
import { Handle, Position, useReactFlow, useUpdateNodeInternals, ViewportPortal } from '@xyflow/react'
import {
  CustomPerimeterPort,
  CustomPortLabelPlacement,
  CustomPortShape,
  CustomPortSize,
  GroupHeaderPosition,
  LoreCalloutConfig,
  LoreSectionKey,
  PerimeterSide
} from '../../types'
import { useStore } from '../../store/useStore'
import { normalizeHexColor } from '../../utils/colorUtils'
import { getMeasuredEdgeLabelSize } from '../../utils/edgeLabelMetrics'
import {
  buildEdgeLoreCalloutBorderGeometry,
  buildLoreCalloutBorderGeometry,
  buildNodeBorderGeometry,
  formatPerimeterAnchorDescription,
  getDefaultLoreBoxPortStyleForId,
  getDefaultPortStyleForId,
  projectPointToNodePerimeter,
  resolveActiveLoreBoxPorts,
  resolveActivePerimeterPorts,
  resolveNodeLocalCustomPortStyle,
  resolvePerimeterAnchorPoint,
  resolvePortDisplayName,
  sanitizeCustomPortShape,
  sanitizeCustomPortSize,
  sanitizeCustomPortVisibility
} from '../../utils/graphPipeline'
import { getEdgeIdFromProxyParentId, isEdgeProxyParentId } from '../../utils/loreCalloutUtils'

export function sideToFlowPosition(side: PerimeterSide): Position {
  switch (side) {
    case 'top':
      return Position.Top
    case 'right':
      return Position.Right
    case 'bottom':
      return Position.Bottom
    case 'left':
      return Position.Left
  }
}

export function resolvePortDimensions(
  shape: CustomPortShape,
  size: CustomPortSize,
  side: PerimeterSide
): { width: number; height: number } {
  if (shape === 'pill') {
    const length = size === 'sm' ? 13 : size === 'lg' ? 23 : 18
    const thickness = size === 'sm' ? 5.5 : size === 'lg' ? 8.5 : 7
    const isHorizontalEdge = side === 'top' || side === 'bottom'
    return isHorizontalEdge
      ? { width: length, height: thickness }
      : { width: thickness, height: length }
  }
  const px = size === 'sm' ? 10 : size === 'lg' ? 15.5 : 12
  return { width: px, height: px }
}

export function resolvePortLabelTransform(
  side: PerimeterSide,
  size: CustomPortSize,
  placement: CustomPortLabelPlacement = 'outside'
): string {
  const gap = size === 'lg' ? 11 : size === 'sm' ? 7 : 9
  const effectiveSide: PerimeterSide =
    placement === 'inside'
      ? side === 'top'
        ? 'bottom'
        : side === 'bottom'
          ? 'top'
          : side === 'left'
            ? 'right'
            : 'left'
      : side
  switch (effectiveSide) {
    case 'top':
      return `translate(-50%, calc(-100% - ${gap}px))`
    case 'bottom':
      return `translate(-50%, ${gap}px)`
    case 'left':
      return `translate(calc(-100% - ${gap}px), -50%)`
    case 'right':
      return `translate(${gap}px, -50%)`
  }
}

/**
 * Resolves the effective side ('inside' | 'outside') for a connection point label badge:
 * explicit `port.labelPlacement` always wins; otherwise Groups auto-tuck inside except on their
 * active header edge (to avoid colliding with the Group title pill), and Entities/Labels/Lore Boxes default outside.
 */
export function resolveEffectivePortLabelPlacement(
  port: Pick<CustomPerimeterPort, 'side' | 'labelPlacement'>,
  options?: { isGroup?: boolean; headerPosition?: GroupHeaderPosition }
): CustomPortLabelPlacement {
  if (port.labelPlacement === 'inside' || port.labelPlacement === 'outside') {
    return port.labelPlacement
  }
  if (options?.isGroup) {
    const headerPos = options.headerPosition || 'top'
    if (
      (port.side === 'top' && headerPos === 'top') ||
      (port.side === 'bottom' && headerPos === 'bottom')
    ) {
      return 'outside'
    }
    return 'inside'
  }
  return 'outside'
}

/**
 * Shared miniature preview glyph for Sidebar and Context Menu custom port pickers.
 */
export function PortShapePreviewGlyph({
  shape,
  color,
  isDark = false
}: {
  shape: CustomPortShape
  color: string
  isDark?: boolean
}) {
  if (shape === 'none') {
    return (
      <span
        aria-hidden="true"
        style={{ borderColor: color }}
        className="inline-block w-2.5 h-2.5 rounded-full border-[1.5px] border-dashed opacity-85 shrink-0"
      />
    )
  }
  if (shape === 'ring') {
    return (
      <span
        aria-hidden="true"
        style={{
          borderColor: color,
          backgroundColor: isDark ? '#0f172a' : '#ffffff'
        }}
        className="dcc-color-swatch inline-block w-2.5 h-2.5 rounded-full border-[2.5px] shrink-0"
      />
    )
  }
  if (shape === 'pill') {
    return (
      <span
        aria-hidden="true"
        style={{ backgroundColor: color }}
        className="dcc-color-swatch inline-block w-3.5 h-1.5 rounded-full border border-white/80 shadow-2xs shrink-0"
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      style={{
        backgroundColor: color,
        transform: shape === 'diamond' ? 'rotate(45deg)' : undefined,
        borderRadius: shape === 'circle' ? '9999px' : '2px'
      }}
      className="dcc-color-swatch inline-block w-2.5 h-2.5 border border-white/85 shadow-2xs shrink-0"
    />
  )
}

interface CustomPerimeterHandlesProps {
  nodeId: string
  ports?: CustomPerimeterPort[]
  localWidth: number
  localHeight: number
  shapeKey: string
  defaultAccentColor: string
  isDarkSurface?: boolean
  selected?: boolean
  isReadOnly: boolean
  isLocked: boolean
  isGroup?: boolean
  loreTarget?: { parentId: string; section: LoreSectionKey }
  worldOrigin?: { x: number; y: number }
  headerPosition?: GroupHeaderPosition
  containerOpacity?: number
  isHostHovered?: boolean
}

function CustomPerimeterHandlesComponent({
  nodeId,
  ports,
  localWidth,
  localHeight,
  shapeKey,
  defaultAccentColor,
  isDarkSurface = false,
  selected,
  isReadOnly,
  isLocked,
  isGroup = false,
  loreTarget,
  worldOrigin,
  headerPosition,
  containerOpacity = 1,
  isHostHovered = false
}: CustomPerimeterHandlesProps) {
  const { screenToFlowPosition } = useReactFlow()
  const updateNodeInternals = useUpdateNodeInternals()
  const [draggingPortId, setDraggingPortId] = useState<string | null>(null)
  const isDraggingRef = useRef(false)
  const hasMountedRef = useRef(false)

  const portsSignature =
    ports && ports.length > 0
      ? ports
          .map(
            (p) =>
              `${p.id}:${p.side}:${p.offset}:${p.shape || ''}:${p.size || ''}:${p.disabled ? 1 : 0}`
          )
          .join('|')
      : ''

  // Refresh React Flow handle bounds only when perimeter ports/geometry actually change after mount
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      return
    }
    if (isDraggingRef.current) return
    updateNodeInternals(nodeId)
  }, [nodeId, portsSignature, localWidth, localHeight, shapeKey, updateNodeInternals])

  if (!ports || ports.length === 0) return null

  const handleAltPointerDownCapture = (
    e: React.PointerEvent<HTMLElement>,
    port: CustomPerimeterPort
  ) => {
    if (!e.altKey || e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()

    if (isReadOnly || isLocked) return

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
      if (loreTarget) {
        const hideSecrets = st.isPlayerView || st.campaignEdition === 'player'
        let geom: ReturnType<typeof buildLoreCalloutBorderGeometry> = null
        let cfg: LoreCalloutConfig | null | undefined = null
        if (isEdgeProxyParentId(loreTarget.parentId)) {
          const parentEdge = st.edges.find(
            (ed) => ed.id === getEdgeIdFromProxyParentId(loreTarget.parentId)
          )
          cfg = parentEdge?.data?.loreCallouts?.[loreTarget.section] || null
          geom = parentEdge
            ? buildEdgeLoreCalloutBorderGeometry(
                parentEdge,
                loreTarget.section,
                st.nodes,
                st.edges,
                {
                  hideSecrets,
                  getLabelSize: getMeasuredEdgeLabelSize
                }
              )
            : null
        } else {
          const parentNode = st.nodes.find((n) => n.id === loreTarget.parentId)
          cfg = parentNode?.data?.loreCallouts?.[loreTarget.section] || null
          geom = parentNode ? buildLoreCalloutBorderGeometry(parentNode, loreTarget.section) : null
        }
        if (!geom || !cfg) return
        if (!hasMoved) {
          hasMoved = true
          st.pushHistory(true)
        }
        const flowPos = screenToFlowPosition({
          x: moveEvent.clientX,
          y: moveEvent.clientY
        })
        const proj = projectPointToNodePerimeter(flowPos.x, flowPos.y, geom, {
          customPorts: resolveActiveLoreBoxPorts(cfg),
          excludePortId: port.id,
          magneticSnap: !moveEvent.shiftKey
        })
        latestSide = proj.side
        latestOffset = proj.offset
        st.updateLoreBoxPort(
          loreTarget.parentId,
          loreTarget.section,
          port.id,
          { side: proj.side, offset: proj.offset },
          false
        )
        return
      }

      const currentNode = st.nodes.find((n) => n.id === nodeId)
      if (!currentNode) return

      if (!hasMoved) {
        hasMoved = true
        st.pushHistory(true)
      }

      const flowPos = screenToFlowPosition({
        x: moveEvent.clientX,
        y: moveEvent.clientY
      })
      const currentIsGroup =
        currentNode.type === 'groupRegion' || Boolean(currentNode.data?.isGroup)
      const geom = buildNodeBorderGeometry(currentNode, st.edges)
      const proj = projectPointToNodePerimeter(flowPos.x, flowPos.y, geom, {
        customPorts: resolveActivePerimeterPorts(currentNode.data, currentIsGroup),
        excludePortId: port.id,
        magneticSnap: !moveEvent.shiftKey
      })
      latestSide = proj.side
      latestOffset = proj.offset
      st.updateCustomPort(nodeId, port.id, { side: proj.side, offset: proj.offset }, false)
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
        if (loreTarget) {
          useStore.getState().removeLoreBoxPort(loreTarget.parentId, loreTarget.section, port.id)
        } else {
          useStore.getState().removeCustomPort(nodeId, port.id)
        }
        requestAnimationFrame(() => updateNodeInternals(nodeId))
        window.dispatchEvent(
          new CustomEvent('dcc:announce', {
            detail: { message: `Removed connection point ${displayLabel}` }
          })
        )
      } else {
        requestAnimationFrame(() => updateNodeInternals(nodeId))
        const desc = formatPerimeterAnchorDescription(
          { side: latestSide, offset: latestOffset },
          displayLabel
        )
        window.dispatchEvent(
          new CustomEvent('dcc:announce', {
            detail: { message: `Connection point moved to ${desc}` }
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
  const useViewportPortalOverlay = Boolean(isGroup && worldOrigin)
  const portalOverlays: React.ReactNode[] = []

  return (
    <>
      {ports.map((port) => {
        const posStyle = resolveNodeLocalCustomPortStyle(
          port,
          localWidth,
          localHeight,
          shapeKey
        )

        // Inert hidden carrier handle when a pre-populated built-in port has been removed by the user
        if (port.disabled) {
          return (
            <Handle
              key={port.id}
              type="source"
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
        const defaults = loreTarget
          ? getDefaultLoreBoxPortStyleForId(port.id)
          : getDefaultPortStyleForId(port.id, isGroup)
        const shape = sanitizeCustomPortShape(port.shape, defaults.shape)
        const size = sanitizeCustomPortSize(port.size, defaults.size)
        const visibility = sanitizeCustomPortVisibility(port.visibility, defaults.visibility)
        const resolvedColor = normalizeHexColor(port.color) || defaultAccentColor
        const dims = resolvePortDimensions(shape, size, port.side)
        const isPublicMarker = visibility === 'public' && shape !== 'none'
        const isPublicLabel = visibility === 'public' && Boolean(port.showLabel && displayName)
        const effectivePlacement = resolveEffectivePortLabelPlacement(port, {
          isGroup,
          headerPosition
        })
        const labelTransform = resolvePortLabelTransform(port.side, size, effectivePlacement)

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
            ? '!opacity-100 scale-120 cursor-grabbing ring-2 ring-amber-400/70'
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

        const labelColors: React.CSSProperties = {
          borderColor: `color-mix(in oklab, ${resolvedColor} 65%, ${isDarkSurface ? '#475569' : '#cbd5e1'})`,
          backgroundColor: isDarkSurface
            ? `color-mix(in oklab, ${resolvedColor} 20%, #0f172a)`
            : `color-mix(in oklab, ${resolvedColor} 12%, #ffffff)`,
          color: isDarkSurface
            ? `color-mix(in oklab, ${resolvedColor} 45%, #f8fafc)`
            : `color-mix(in oklab, ${resolvedColor} 68%, #0f172a)`
        }

        const renderLabelElement = (
          posOverride: React.CSSProperties,
          zClass: string,
          extraStyle?: React.CSSProperties,
          forceHidden?: boolean
        ) =>
          isReadOnly ? (
            <span
              key={`lbl-${port.id}`}
              aria-hidden="true"
              style={{
                ...posOverride,
                ...labelColors,
                ...extraStyle
              }}
              className={[
                `absolute ${zClass} pointer-events-none select-none whitespace-nowrap px-1.5 py-0.5 rounded text-[9px] font-bold leading-none border shadow-2xs transition-opacity`,
                !isPublicLabel ? 'no-export' : '',
                !extraStyle?.opacity ? 'opacity-95' : ''
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {displayName}
            </span>
          ) : (
            <button
              key={`lbl-${port.id}`}
              type="button"
              aria-label={`Connection point ${displayName}`}
              title={
                isLocked
                  ? `${displayName} (Locked)`
                  : `${displayName} — Click to edit & rename • Right-click to style • Alt+Drag to move • Ctrl+Alt+Click or Delete to remove`
              }
              onKeyDown={(e) => {
                if (isLocked) return
                if (e.key !== 'Delete' && e.key !== 'Backspace') return
                e.preventDefault()
                e.stopPropagation()
                const st = useStore.getState()
                if (loreTarget) {
                  const isCreator = isEdgeProxyParentId(loreTarget.parentId)
                    ? Boolean(
                        st.edges.find(
                          (ed) => ed.id === getEdgeIdFromProxyParentId(loreTarget.parentId)
                        )?.data?.isPlayerCreated
                      )
                    : Boolean(
                        st.nodes.find((n) => n.id === loreTarget.parentId)?.data?.isPlayerCreated
                      )
                  if (
                    st.campaignEdition === 'player' &&
                    loreTarget.section !== 'party' &&
                    !isCreator
                  ) {
                    return
                  }
                  st.removeLoreBoxPort(loreTarget.parentId, loreTarget.section, port.id)
                } else {
                  const owner = st.nodes.find((n) => n.id === nodeId)
                  if (st.campaignEdition === 'player' && !owner?.data?.isPlayerCreated) return
                  st.removeCustomPort(nodeId, port.id)
                }
                requestAnimationFrame(() => updateNodeInternals(nodeId))
                window.dispatchEvent(
                  new CustomEvent('dcc:announce', {
                    detail: { message: `Removed connection point ${displayName}` }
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
                const screenX =
                  e.clientX === 0 && e.clientY === 0 ? rect.left + rect.width / 2 : e.clientX
                const screenY = e.clientX === 0 && e.clientY === 0 ? rect.bottom : e.clientY
                window.dispatchEvent(
                  new CustomEvent('dcc:port-context-menu', {
                    detail: {
                      nodeId,
                      portId: port.id,
                      screenX,
                      screenY,
                      focusName: true,
                      ...(loreTarget
                        ? { loreParentId: loreTarget.parentId, loreSection: loreTarget.section }
                        : {})
                    }
                  })
                )
              }}
              onContextMenu={(e) => {
                e.preventDefault()
                e.stopPropagation()
                window.dispatchEvent(
                  new CustomEvent('dcc:port-context-menu', {
                    detail: {
                      nodeId,
                      portId: port.id,
                      screenX: e.clientX,
                      screenY: e.clientY,
                      focusName: false,
                      ...(loreTarget
                        ? { loreParentId: loreTarget.parentId, loreSection: loreTarget.section }
                        : {})
                    }
                  })
                )
              }}
              style={{
                ...posOverride,
                ...labelColors,
                ...extraStyle
              }}
              className={[
                `absolute ${zClass} nodrag nopan select-none whitespace-nowrap px-1.5 py-0.5 rounded text-[9px] font-bold leading-none border shadow-2xs transition-opacity cursor-pointer hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500`,
                forceHidden ? 'pointer-events-none' : 'pointer-events-auto',
                isGroup ? 'dcc-group-interactive' : '',
                isBeingDragged ? 'cursor-grabbing ring-2 ring-amber-400/70' : '',
                !isPublicLabel ? 'no-export' : '',
                extraStyle?.opacity !== undefined
                  ? 'hover:!opacity-100'
                  : visibility === 'hover' && !selected && !isBeingDragged
                    ? 'opacity-0 group-hover:opacity-100 hover:opacity-100'
                    : 'opacity-95 hover:opacity-100'
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {displayName}
            </button>
          )

        if (useViewportPortalOverlay && worldOrigin) {
          const worldPt = resolvePerimeterAnchorPoint(
            port,
            {
              positionAbsolute: worldOrigin,
              width: Math.max(2, localWidth),
              height: Math.max(2, localHeight),
              shape: shapeKey,
              scaleFactor: 1
            },
            0
          )
          const showVisualCap =
            shape !== 'none' &&
            (isPublicMarker ||
              (!isReadOnly && (visibility !== 'hover' || selected || isHostHovered || isBeingDragged)))
          if (showVisualCap) {
            const capOpacity =
              containerOpacity *
              (isReadOnly ? 1 : selected || isHostHovered || isBeingDragged ? 1 : 0.85)
            portalOverlays.push(
              <div
                key={`cap-${port.id}`}
                aria-hidden="true"
                className={[
                  'absolute pointer-events-none',
                  !isPublicMarker ? 'no-export' : '',
                  isBeingDragged ? 'ring-2 ring-amber-400/70' : ''
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{
                  left: 0,
                  top: 0,
                  width: shapeStyle.width,
                  height: shapeStyle.height,
                  backgroundColor: shapeStyle.backgroundColor,
                  borderColor: shapeStyle.borderColor,
                  borderWidth: shapeStyle.borderWidth,
                  borderStyle: shapeStyle.borderStyle,
                  borderRadius: shapeStyle.borderRadius,
                  transform: `translate(${worldPt.x}px, ${worldPt.y}px) ${
                    shapeStyle.transform || 'translate(-50%, -50%)'
                  }${isBeingDragged ? ' scale(1.2)' : ''}`,
                  opacity: capOpacity,
                  zIndex: 1445
                }}
              />
            )
          }
          if (shouldRenderLabelBadge) {
            const isHoverHidden =
              !isReadOnly &&
              visibility === 'hover' &&
              !selected &&
              !isHostHovered &&
              !isBeingDragged
            portalOverlays.push(
              renderLabelElement(
                {
                  left: 0,
                  top: 0,
                  transform: `translate(${worldPt.x}px, ${worldPt.y}px) ${labelTransform}`,
                  zIndex: 1450
                },
                '',
                { opacity: isHoverHidden ? 0 : containerOpacity * 0.96 },
                isHoverHidden
              )
            )
          }
        }

        return (
          <Fragment key={port.id}>
            <Handle
              type="source"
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
                  new CustomEvent('dcc:port-context-menu', {
                    detail: {
                      nodeId,
                      portId: port.id,
                      screenX: e.clientX,
                      screenY: e.clientY,
                      ...(loreTarget
                        ? { loreParentId: loreTarget.parentId, loreSection: loreTarget.section }
                        : {})
                    }
                  })
                )
              }}
              title={
                isReadOnly
                  ? port.label || undefined
                  : isLocked
                    ? `Connection point: ${desc} (Drag to connect)`
                    : `Connection point: ${desc} — Drag to connect • Right-click to style • Alt+Drag to move • Ctrl+Alt+Click to remove`
              }
              className={[
                'dcc-custom-port transition-opacity z-35',
                shape === 'none'
                  ? 'dcc-custom-port-flush'
                  : isPublicMarker || (!isReadOnly && visibility !== 'hover')
                    ? 'dcc-custom-port-visible'
                    : '',
                !isPublicMarker ? 'no-export' : '',
                isGroup ? 'dcc-group-interactive' : '',
                visibilityClasses
              ]
                .filter(Boolean)
                .join(' ')}
            />
            {!useViewportPortalOverlay &&
              shouldRenderLabelBadge &&
              renderLabelElement(
                {
                  left: posStyle.left,
                  top: posStyle.top,
                  transform: labelTransform
                },
                'z-35'
              )}
          </Fragment>
        )
      })}
      {useViewportPortalOverlay && portalOverlays.length > 0 && (
        <ViewportPortal>{portalOverlays}</ViewportPortal>
      )}
    </>
  )
}

export const CustomPerimeterHandles = memo(CustomPerimeterHandlesComponent)
