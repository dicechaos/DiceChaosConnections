import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  BaseEdge,
  EdgeLabelRenderer,
  EdgeProps,
  Position,
  ViewportPortal,
  getBezierPath,
  useInternalNode,
  useReactFlow,
  useStore as useReactFlowStore
} from '@xyflow/react'
import { useShallow } from 'zustand/react/shallow'
import { DndEdge, DndEdgeData, EntityNodeData, PerimeterAnchor, PerimeterSide } from '../../types'
import { useStore } from '../../store/useStore'
import { blendHexColors } from '../../utils/colorUtils'
import { getMeasuredEdgeLabelSize, reportEdgeLabelSize } from '../../utils/edgeLabelMetrics'
import PortalLinksPopover, {
  decodePortalLinks,
  dispatchRequestAddPortalLink,
  dispatchWarpPortal,
  EDGE_PORTAL_OVERFLOW_BTN_CLASS,
  formatPortalChipTitle,
  MAX_INLINE_PORTAL_CHIPS,
  selectEncodedPortalLinks
} from '../PortalLinksPopover'
import {
  buildEdgeLoreCalloutBorderGeometry,
  buildEdgeProxyBorderGeometry,
  buildLoreCalloutBorderGeometry,
  buildNodeBorderGeometry,
  computeBezierEdgePointAtT,
  computeHandleZoomScale,
  findConnectableTargetAtPoint,
  formatPerimeterAnchorDescription,
  isPortVisibleNamedFacet,
  projectPointToNodePerimeter,
  resolveActiveEdgeLabelPorts,
  resolveActiveLoreBoxPorts,
  resolveActivePerimeterPorts,
  resolveDefaultEdgeLabelT,
  resolveEffectiveEdgePerimeterAnchor,
  resolveEntityExplicitSize,
  resolveFastEntityScale,
  resolveNodeShapeKey,
  resolvePerimeterAnchorPoint,
  resolvePortDisplayName,
  snapCoordinateToStep,
  snapEndpointToNodeBorder,
  stepPerimeterAnchor
} from '../../utils/graphPipeline'
import {
  LORE_SECTION_META,
  getEdgeIdFromProxyParentId,
  isEdgeProxyParentId,
  parseLoreNodeId,
  resolveCanonicalEndpointId
} from '../../utils/loreCalloutUtils'
import { buildSharedEdgeMarkerId, computeEdgeMarkerMetrics } from './SharedEdgeMarkers'
import { getMetaLinkVerbSpec } from '../../utils/metaLinkVerbs'
import { line, curveCatmullRom, curveLinear } from 'd3-shape'
import { ArrowUpRight, EyeOff, FileText, MessageCircleQuestion, MessageSquareText, VenetianMask } from 'lucide-react'

function toBorderSide(pos: Position): PerimeterSide {
  if (pos === Position.Top) return 'top'
  if (pos === Position.Left) return 'left'
  if (pos === Position.Right) return 'right'
  return 'bottom'
}

function fromBorderSide(side: PerimeterSide): Position {
  if (side === 'top') return Position.Top
  if (side === 'left') return Position.Left
  if (side === 'right') return Position.Right
  return Position.Bottom
}

interface EndpointDragPreview {
  which: 'source' | 'target'
  nodeId: string
  nodeLabel: string
  side: PerimeterSide
  offset: number
  x: number
  y: number
  matchedPortId?: string
  matchedPortLabel?: string
  isCrossNodeReconnect: boolean
}

interface SelectedEdgeHandlesOverlayProps {
  edgeLabel?: string
  waypoints: Array<{ id: string; x: number; y: number }>
  sourceBorderDot: { x: number; y: number }
  targetBorderDot: { x: number; y: number }
  sourceLabel?: string
  targetLabel?: string
  sourceAnchor: PerimeterAnchor
  targetAnchor: PerimeterAnchor
  sourceCustomPortLabel?: string
  targetCustomPortLabel?: string
  sourceIsCustomPort: boolean
  targetIsCustomPort: boolean
  dragPreview: EndpointDragPreview | null
  onAnchorPointerDown: (
    e: React.PointerEvent<HTMLButtonElement>,
    waypoint: { id: string; x: number; y: number }
  ) => void
  onAnchorContextMenu: (
    e: React.MouseEvent<HTMLButtonElement>,
    waypoint: { id: string; x: number; y: number },
    waypointIndex: number
  ) => void
  onAnchorDoubleClick: (e: React.MouseEvent<HTMLButtonElement>, waypointId: string) => void
  onAnchorKeyDown: (
    e: React.KeyboardEvent<HTMLButtonElement>,
    waypoint: { id: string; x: number; y: number }
  ) => void
  onEndpointPointerDown: (e: React.PointerEvent<HTMLButtonElement>, which: 'source' | 'target') => void
  onEndpointContextMenu: (e: React.MouseEvent<HTMLButtonElement>, which: 'source' | 'target') => void
  onEndpointDoubleClick: (e: React.MouseEvent<HTMLButtonElement>, which: 'source' | 'target') => void
  onEndpointKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>, which: 'source' | 'target') => void
}

/**
 * Isolated selected-edge overlay so only selected edges subscribe to React Flow viewport zoom
 * without adding store overhead across hundreds of unselected edges during pan/zoom.
 */
function SelectedEdgeHandlesOverlay({
  edgeLabel,
  waypoints,
  sourceBorderDot,
  targetBorderDot,
  sourceLabel,
  targetLabel,
  sourceAnchor,
  targetAnchor,
  sourceCustomPortLabel,
  targetCustomPortLabel,
  sourceIsCustomPort,
  targetIsCustomPort,
  dragPreview,
  onAnchorPointerDown,
  onAnchorContextMenu,
  onAnchorDoubleClick,
  onAnchorKeyDown,
  onEndpointPointerDown,
  onEndpointContextMenu,
  onEndpointDoubleClick,
  onEndpointKeyDown
}: SelectedEdgeHandlesOverlayProps) {
  const zoom = useReactFlowStore((s) => s.transform[2])
  const handleScale = computeHandleZoomScale(zoom)

  return (
    <ViewportPortal>
      {waypoints.map((w, idx) => (
        <button
          key={w.id}
          type="button"
          aria-label={`Curve anchor ${idx + 1} of ${waypoints.length} on ${
            edgeLabel || 'connection'
          }. Drag or use arrow keys to move, right-click for anchor options, Delete or double-click to remove.`}
          title={`Anchor ${idx + 1} — Drag to reshape curve • Hold Alt while dragging to toggle grid snap • Right-click for options • Alt+click, Delete, or double-click to remove`}
          className="edge-anchor-handle nodrag nopan no-export"
          style={{
            left: 0,
            top: 0,
            transform: `translate(${w.x}px, ${w.y}px) translate(-50%, -50%) scale(${handleScale})`,
            zIndex: 3600
          }}
          onPointerDown={(e) => onAnchorPointerDown(e, w)}
          onContextMenu={(e) => onAnchorContextMenu(e, w, idx)}
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => onAnchorDoubleClick(e, w.id)}
          onKeyDown={(e) => onAnchorKeyDown(e, w)}
        />
      ))}
      <button
        type="button"
        aria-label={`Source attachment point on ${
          sourceLabel || 'connection start'
        } (${formatPerimeterAnchorDescription(
          sourceAnchor,
          sourceCustomPortLabel
        )}). Drag along border or onto another entity, right-click for endpoint options, or use arrow keys to move.`}
        title={`Source endpoint (${formatPerimeterAnchorDescription(
          sourceAnchor,
          sourceCustomPortLabel
        )}) — Drag around edge or onto another entity • Hold Alt for smooth free slide • Right-click for options • Arrow keys to nudge • Double-click to reset`}
        className={`edge-endpoint-handle nodrag nopan no-export ${
          sourceIsCustomPort ? 'is-custom-port' : ''
        }`}
        style={{
          left: 0,
          top: 0,
          transform: `translate(${sourceBorderDot.x}px, ${sourceBorderDot.y}px) translate(-50%, -50%) scale(${handleScale})`,
          zIndex: 3500
        }}
        onPointerDown={(e) => onEndpointPointerDown(e, 'source')}
        onContextMenu={(e) => onEndpointContextMenu(e, 'source')}
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => onEndpointDoubleClick(e, 'source')}
        onKeyDown={(e) => onEndpointKeyDown(e, 'source')}
      />
      <button
        type="button"
        aria-label={`Target attachment point on ${
          targetLabel || 'connection end'
        } (${formatPerimeterAnchorDescription(
          targetAnchor,
          targetCustomPortLabel
        )}). Drag along border or onto another entity, right-click for endpoint options, or use arrow keys to move.`}
        title={`Target endpoint (${formatPerimeterAnchorDescription(
          targetAnchor,
          targetCustomPortLabel
        )}) — Drag around edge or onto another entity • Hold Alt for smooth free slide • Right-click for options • Arrow keys to nudge • Double-click to reset`}
        className={`edge-endpoint-handle nodrag nopan no-export ${
          targetIsCustomPort ? 'is-custom-port' : ''
        }`}
        style={{
          left: 0,
          top: 0,
          transform: `translate(${targetBorderDot.x}px, ${targetBorderDot.y}px) translate(-50%, -50%) scale(${handleScale})`,
          zIndex: 3500
        }}
        onPointerDown={(e) => onEndpointPointerDown(e, 'target')}
        onContextMenu={(e) => onEndpointContextMenu(e, 'target')}
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => onEndpointDoubleClick(e, 'target')}
        onKeyDown={(e) => onEndpointKeyDown(e, 'target')}
      />
      {dragPreview && (dragPreview.isCrossNodeReconnect || dragPreview.matchedPortId) && (
        <div
          aria-hidden="true"
          className={`pointer-events-none no-export absolute rounded-full border-2 ${
            dragPreview.matchedPortId
              ? 'w-6 h-6 border-amber-500 bg-amber-400/20'
              : 'w-7 h-7 border-emerald-500 bg-emerald-400/15'
          }`}
          style={{
            left: 0,
            top: 0,
            transform: `translate(${dragPreview.x}px, ${dragPreview.y}px) translate(-50%, -50%) scale(${handleScale})`,
            zIndex: 3499
          }}
        />
      )}
    </ViewportPortal>
  )
}

function resolveLoreCalloutConfigForEndpoint(
  endpointId: string,
  nodes: Array<{ id: string; data?: EntityNodeData }>,
  edges: DndEdge[]
) {
  const parsed = parseLoreNodeId(endpointId)
  if (!parsed) return undefined
  if (isEdgeProxyParentId(parsed.parentId)) {
    const parentEdge = edges.find((ed) => ed.id === getEdgeIdFromProxyParentId(parsed.parentId))
    return parentEdge?.data?.loreCallouts?.[parsed.section]
  }
  const parentNode = nodes.find((n) => n.id === parsed.parentId)
  return parentNode?.data?.loreCallouts?.[parsed.section]
}

function resolveDragPreviewBorderGeometry(
  nodeId: string,
  st: ReturnType<typeof useStore.getState>,
  hideSecrets: boolean
) {
  if (nodeId.startsWith('proxy-')) {
    const previewEdge = st.edges.find((ed) => ed.id === nodeId.slice(6))
    return previewEdge
      ? buildEdgeProxyBorderGeometry(previewEdge, st.nodes, st.edges, {
          hideSecrets,
          getLabelSize: getMeasuredEdgeLabelSize
        })
      : null
  }
  if (nodeId.startsWith('lore::')) {
    const parsed = parseLoreNodeId(nodeId)
    if (!parsed) return null
    if (isEdgeProxyParentId(parsed.parentId)) {
      const previewEdge = st.edges.find((ed) => ed.id === getEdgeIdFromProxyParentId(parsed.parentId))
      return previewEdge
        ? buildEdgeLoreCalloutBorderGeometry(previewEdge, parsed.section, st.nodes, st.edges, {
            hideSecrets,
            getLabelSize: getMeasuredEdgeLabelSize
          })
        : null
    }
    const previewParent = st.nodes.find((n) => n.id === parsed.parentId)
    return previewParent ? buildLoreCalloutBorderGeometry(previewParent, parsed.section) : null
  }
  const previewNode = st.nodes.find((n) => n.id === nodeId)
  return previewNode ? buildNodeBorderGeometry(previewNode, st.edges) : null
}

function CustomEdge({
  id,
  source,
  target,
  sourceHandleId,
  targetHandleId,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected
}: EdgeProps<DndEdge>) {
  const {
    nodes,
    edges,
    campaignEdition,
    isPlayerView,
    updateWaypoint,
    removeWaypoint,
    updateEdgeData,
    updateEdgeEndpointAnchor,
    reconnectEdgeEndpoint,
    canvasTheme,
    isDarkMode,
    activeSnapshotId,
    dragSnapEnabled,
    dragSnapSize
  } = useStore(
    useShallow((s) => ({
      nodes: s.nodes,
      edges: s.edges,
      campaignEdition: s.campaignEdition,
      isPlayerView: s.isPlayerView,
      updateWaypoint: s.updateWaypoint,
      removeWaypoint: s.removeWaypoint,
      updateEdgeData: s.updateEdgeData,
      updateEdgeEndpointAnchor: s.updateEdgeEndpointAnchor,
      reconnectEdgeEndpoint: s.reconnectEdgeEndpoint,
      canvasTheme: s.canvasTheme,
      isDarkMode: s.isDarkMode,
      activeSnapshotId: s.activeSnapshotId,
      dragSnapEnabled: s.dragSnapEnabled,
      dragSnapSize: s.dragSnapSize
    }))
  )
  const { screenToFlowPosition } = useReactFlow()
  const [dragPreview, setDragPreview] = useState<EndpointDragPreview | null>(null)
  const labelPillRef = useRef<HTMLDivElement | null>(null)
  const sourceInternalNode = useInternalNode(source)
  const targetInternalNode = useInternalNode(target)
  const customMetaVerbs = useStore((s) => s.customMetaVerbs)
  const rawPortalLinks = data?.portalLinks
  const encodedEdgePortals = useStore((s) =>
    selectEncodedPortalLinks({
      portalLinks: rawPortalLinks,
      subMaps: s.subMaps,
      rootNodes: s.rootNodes,
      activeNodes: s.nodes,
      isAtOvermap: s.activeMapStack.length === 0,
      isPlayerView: s.isPlayerView,
      campaignEdition: s.campaignEdition
    })
  )
  const visibleEdgePortals = useMemo(
    () => decodePortalLinks(encodedEdgePortals),
    [encodedEdgePortals]
  )
  const [portalPickerAnchor, setPortalPickerAnchor] = useState<DOMRect | null>(null)
  const portalOverflowBtnRef = useRef<HTMLButtonElement>(null)

  const hideSecrets = isPlayerView || campaignEdition === 'player'
  const isSnapshotPreview = activeSnapshotId !== null
  const isReadOnly =
    isPlayerView || isSnapshotPreview || (campaignEdition === 'player' && !data?.isPlayerCreated)
  const isHidden = hideSecrets && data?.isHidden

  const hasPublicNotes = Boolean(data?.publicNotes?.trim())
  const hasRumorsNotes = Boolean(data?.rumorsNotes?.trim())
  const hasPartyNotes = Boolean(data?.partyNotes?.trim())
  const hasDmNotes = !hideSecrets && Boolean(data?.dmNotes?.trim())
  const showDmHiddenBadge = !hideSecrets && Boolean(data?.isHidden)

  useLayoutEffect(() => {
    if (isHidden || !(data?.label || data?.metaVerb || encodedEdgePortals) || !labelPillRef.current)
      return
    const el = labelPillRef.current
    reportEdgeLabelSize(id, el.offsetWidth, el.offsetHeight)
  }, [
    id,
    isHidden,
    data?.label,
    data?.metaVerb,
    encodedEdgePortals,
    data?.diffStatus,
    showDmHiddenBadge,
    hasPublicNotes,
    hasPartyNotes,
    hasDmNotes,
    selected
  ])

  if (isHidden) return null

  const direction = data?.direction || 'none'
  const showMarkerEnd =
    direction === 'forward' ||
    direction === 'bidirectional' ||
    (direction === 'none' && Boolean(data?.metaVerb))
  const showMarkerStart = direction === 'reverse' || direction === 'bidirectional'

  const baseThickness = data?.thickness || 2
  const { effectiveStrokeWidth, arrowOutsetPx } = computeEdgeMarkerMetrics(baseThickness, selected)

  const isSourceProxy = sourceInternalNode?.type === 'edgeProxy' || source.startsWith('proxy-')
  const isSourceLore = sourceInternalNode?.type === 'loreCallout' || source.startsWith('lore::')
  const sourceProxyData = isSourceProxy
    ? (sourceInternalNode?.data as Partial<DndEdgeData> | undefined)
    : undefined
  const sourceData =
    !isSourceProxy && !isSourceLore
      ? (sourceInternalNode?.data as EntityNodeData | undefined)
      : undefined
  const isSourceGroup =
    !isSourceProxy &&
    !isSourceLore &&
    (sourceInternalNode?.type === 'groupRegion' || Boolean(sourceData?.isGroup))
  const sourceExplicit =
    isSourceProxy || isSourceLore || isSourceGroup
      ? undefined
      : resolveEntityExplicitSize(sourceData)
  const sourceW = isSourceProxy || isSourceLore
    ? sourceInternalNode?.measured?.width ||
      (sourceInternalNode as any)?.width ||
      (sourceInternalNode?.data as any)?.width
    : isSourceGroup
      ? Math.max(220, sourceData?.groupWidth || sourceInternalNode?.measured?.width || 360)
      : sourceExplicit?.width || sourceInternalNode?.measured?.width
  const sourceH = isSourceProxy || isSourceLore
    ? sourceInternalNode?.measured?.height ||
      (sourceInternalNode as any)?.height ||
      (sourceInternalNode?.data as any)?.height
    : isSourceGroup
      ? Math.max(150, sourceData?.groupHeight || sourceInternalNode?.measured?.height || 240)
      : sourceExplicit?.height || sourceInternalNode?.measured?.height

  const sourceGeom =
    sourceInternalNode &&
    (isSourceProxy || isSourceLore || sourceInternalNode.type === 'entity' || isSourceGroup) &&
    sourceW &&
    sourceH
      ? {
          positionAbsolute: sourceInternalNode.internals.positionAbsolute,
          width: sourceW,
          height: sourceH,
          shape: isSourceProxy
            ? 'label-pill'
            : isSourceLore
              ? 'box'
              : isSourceGroup
                ? resolveNodeShapeKey(sourceData, true)
                : sourceData?.shape,
          scaleFactor: isSourceProxy || isSourceLore || isSourceGroup ? 1 : resolveFastEntityScale(sourceData)
        }
      : null

  const isTargetProxy = targetInternalNode?.type === 'edgeProxy' || target.startsWith('proxy-')
  const isTargetLore = targetInternalNode?.type === 'loreCallout' || target.startsWith('lore::')
  const targetProxyData = isTargetProxy
    ? (targetInternalNode?.data as Partial<DndEdgeData> | undefined)
    : undefined
  const targetData =
    !isTargetProxy && !isTargetLore
      ? (targetInternalNode?.data as EntityNodeData | undefined)
      : undefined
  const isTargetGroup =
    !isTargetProxy &&
    !isTargetLore &&
    (targetInternalNode?.type === 'groupRegion' || Boolean(targetData?.isGroup))
  const targetExplicit =
    isTargetProxy || isTargetLore || isTargetGroup
      ? undefined
      : resolveEntityExplicitSize(targetData)
  const targetW = isTargetProxy || isTargetLore
    ? targetInternalNode?.measured?.width ||
      (targetInternalNode as any)?.width ||
      (targetInternalNode?.data as any)?.width
    : isTargetGroup
      ? Math.max(220, targetData?.groupWidth || targetInternalNode?.measured?.width || 360)
      : targetExplicit?.width || targetInternalNode?.measured?.width
  const targetH = isTargetProxy || isTargetLore
    ? targetInternalNode?.measured?.height ||
      (targetInternalNode as any)?.height ||
      (targetInternalNode?.data as any)?.height
    : isTargetGroup
      ? Math.max(150, targetData?.groupHeight || targetInternalNode?.measured?.height || 240)
      : targetExplicit?.height || targetInternalNode?.measured?.height

  const targetGeom =
    targetInternalNode &&
    (isTargetProxy || isTargetLore || targetInternalNode.type === 'entity' || isTargetGroup) &&
    targetW &&
    targetH
      ? {
          positionAbsolute: targetInternalNode.internals.positionAbsolute,
          width: targetW,
          height: targetH,
          shape: isTargetProxy
            ? 'label-pill'
            : isTargetLore
              ? 'box'
              : isTargetGroup
                ? resolveNodeShapeKey(targetData, true)
                : targetData?.shape,
          scaleFactor: isTargetProxy || isTargetLore || isTargetGroup ? 1 : resolveFastEntityScale(targetData)
        }
      : null

  const sourceLoreConfig = isSourceLore
    ? resolveLoreCalloutConfigForEndpoint(source, nodes, edges)
    : undefined
  const targetLoreConfig = isTargetLore
    ? resolveLoreCalloutConfigForEndpoint(target, nodes, edges)
    : undefined

  const sourceResolved = resolveEffectiveEdgePerimeterAnchor({
    handleId: sourceHandleId,
    explicitAnchor: data?.sourceAnchor,
    nodeData: sourceData,
    edgeLabelData: sourceProxyData,
    loreCalloutConfig: sourceLoreConfig,
    fallbackSide: toBorderSide(sourcePosition)
  })

  const targetResolved = resolveEffectiveEdgePerimeterAnchor({
    handleId: targetHandleId,
    explicitAnchor: data?.targetAnchor,
    nodeData: targetData,
    edgeLabelData: targetProxyData,
    loreCalloutConfig: targetLoreConfig,
    fallbackSide: toBorderSide(targetPosition)
  })

  const sourceOutset = showMarkerStart ? arrowOutsetPx : -1.2
  const targetOutset = showMarkerEnd ? arrowOutsetPx : -1.2

  let effectiveSourcePosition = sourcePosition
  let snappedSource = { x: sourceX, y: sourceY }
  let sourceBorderDot = { x: sourceX, y: sourceY }

  if (dragPreview?.which === 'source') {
    const st = useStore.getState()
    const previewGeom = resolveDragPreviewBorderGeometry(dragPreview.nodeId, st, hideSecrets)
    effectiveSourcePosition = fromBorderSide(dragPreview.side)
    sourceBorderDot = { x: dragPreview.x, y: dragPreview.y }
    snappedSource = previewGeom
      ? resolvePerimeterAnchorPoint(
          { side: dragPreview.side, offset: dragPreview.offset },
          previewGeom,
          sourceOutset
        )
      : sourceBorderDot
  } else if (sourceGeom && sourceResolved.isExplicitOrCustom) {
    effectiveSourcePosition = fromBorderSide(sourceResolved.anchor.side)
    snappedSource = resolvePerimeterAnchorPoint(sourceResolved.anchor, sourceGeom, sourceOutset)
    sourceBorderDot = resolvePerimeterAnchorPoint(sourceResolved.anchor, sourceGeom, 0)
  } else if (sourceGeom) {
    snappedSource = snapEndpointToNodeBorder(
      sourceX,
      sourceY,
      toBorderSide(sourcePosition),
      sourceGeom,
      sourceOutset
    )
    sourceBorderDot = snapEndpointToNodeBorder(
      sourceX,
      sourceY,
      toBorderSide(sourcePosition),
      sourceGeom,
      0
    )
  }

  let effectiveTargetPosition = targetPosition
  let snappedTarget = { x: targetX, y: targetY }
  let targetBorderDot = { x: targetX, y: targetY }

  if (dragPreview?.which === 'target') {
    const st = useStore.getState()
    const previewGeom = resolveDragPreviewBorderGeometry(dragPreview.nodeId, st, hideSecrets)
    effectiveTargetPosition = fromBorderSide(dragPreview.side)
    targetBorderDot = { x: dragPreview.x, y: dragPreview.y }
    snappedTarget = previewGeom
      ? resolvePerimeterAnchorPoint(
          { side: dragPreview.side, offset: dragPreview.offset },
          previewGeom,
          targetOutset
        )
      : targetBorderDot
  } else if (targetGeom && targetResolved.isExplicitOrCustom) {
    effectiveTargetPosition = fromBorderSide(targetResolved.anchor.side)
    snappedTarget = resolvePerimeterAnchorPoint(targetResolved.anchor, targetGeom, targetOutset)
    targetBorderDot = resolvePerimeterAnchorPoint(targetResolved.anchor, targetGeom, 0)
  } else if (targetGeom) {
    snappedTarget = snapEndpointToNodeBorder(
      targetX,
      targetY,
      toBorderSide(targetPosition),
      targetGeom,
      targetOutset
    )
    targetBorderDot = snapEndpointToNodeBorder(
      targetX,
      targetY,
      toBorderSide(targetPosition),
      targetGeom,
      0
    )
  }

  const waypoints = data?.waypoints || []
  let edgePath = ''
  let labelX = 0
  let labelY = 0

  if (waypoints.length > 0) {
    const points = [
      [snappedSource.x, snappedSource.y],
      ...waypoints.map((w) => [w.x, w.y]),
      [snappedTarget.x, snappedTarget.y]
    ]

    const generator = line()
      .x((d) => d[0])
      .y((d) => d[1])
      .curve(data?.pathStyle === 'straight' ? curveLinear : curveCatmullRom.alpha(0.5))

    edgePath = generator(points as [number, number][]) || ''

    const midIndex = Math.floor(points.length / 2)
    if (points.length % 2 === 0) {
      labelX = (points[midIndex - 1][0] + points[midIndex][0]) / 2
      labelY = (points[midIndex - 1][1] + points[midIndex][1]) / 2
    } else {
      labelX = points[midIndex][0]
      labelY = points[midIndex][1]
    }
  } else {
    const hasManualLabelPos =
      (data?.labelPos?.x || 0) !== 0 || (data?.labelPos?.y || 0) !== 0
    const labelT = resolveDefaultEdgeLabelT({
      hasWaypoints: false,
      hasManualLabelPos,
      sourceFacetVisible:
        !isSourceProxy &&
        !isSourceLore &&
        isPortVisibleNamedFacet(sourceResolved.customPort, hideSecrets),
      targetFacetVisible:
        !isTargetProxy &&
        !isTargetLore &&
        isPortVisibleNamedFacet(targetResolved.customPort, hideSecrets),
      sx: snappedSource.x,
      sy: snappedSource.y,
      tx: snappedTarget.x,
      ty: snappedTarget.y
    })

    if (data?.pathStyle === 'straight') {
      edgePath = `M ${snappedSource.x} ${snappedSource.y} L ${snappedTarget.x} ${snappedTarget.y}`
      labelX = snappedSource.x + (snappedTarget.x - snappedSource.x) * labelT
      labelY = snappedSource.y + (snappedTarget.y - snappedSource.y) * labelT
    } else {
      const [path, lx, ly] = getBezierPath({
        sourceX: snappedSource.x,
        sourceY: snappedSource.y,
        sourcePosition: effectiveSourcePosition,
        targetX: snappedTarget.x,
        targetY: snappedTarget.y,
        targetPosition: effectiveTargetPosition
      })
      edgePath = path
      if (labelT === 0.5) {
        labelX = lx
        labelY = ly
      } else {
        const pt = computeBezierEdgePointAtT(
          snappedSource.x,
          snappedSource.y,
          toBorderSide(effectiveSourcePosition),
          snappedTarget.x,
          snappedTarget.y,
          toBorderSide(effectiveTargetPosition),
          labelT
        )
        labelX = pt.x
        labelY = pt.y
      }
    }
  }

  const finalLabelX = labelX + (data?.labelPos?.x || 0)
  const finalLabelY = labelY + (data?.labelPos?.y || 0)

  const color = data?.color || '#94a3b8'
  const strokeDasharray =
    data?.diffStatus === 'removed'
      ? '4,4'
      : data?.lineStyle === 'dashed'
        ? '6,5'
        : data?.lineStyle === 'dotted'
          ? '2,4'
          : 'none'

  const isFaded = Boolean(data?.isSearchFaded || data?.isDegreeFaded)
  const strokeBaseOpacity = data?.diffStatus === 'removed' ? 0.35 : data?.isHidden ? 0.58 : 1
  const finalStrokeOpacity = isFaded ? strokeBaseOpacity * 0.15 : strokeBaseOpacity

  // Keep DM-hidden connection labels crisp and readable in DM View instead of fading to 0.35
  const labelBaseOpacity = data?.diffStatus === 'removed' ? 0.45 : 0.96
  const finalLabelOpacity = isFaded ? labelBaseOpacity * 0.15 : labelBaseOpacity

  const metaVerbSpec = getMetaLinkVerbSpec(data?.metaVerb, customMetaVerbs)
  const sharedMarkerId = buildSharedEdgeMarkerId(
    color,
    effectiveStrokeWidth,
    metaVerbSpec?.markerVariant || 'arrow'
  )

  const handleAnchorPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    waypoint: { id: string; x: number; y: number }
  ) => {
    if (isReadOnly || e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()

    const el = e.currentTarget
    const startClientX = e.clientX
    const startClientY = e.clientY
    const startedWithAlt = e.altKey
    const startFlowPos = screenToFlowPosition({ x: e.clientX, y: e.clientY })
    const offsetX = startFlowPos.x - waypoint.x
    const offsetY = startFlowPos.y - waypoint.y
    let hasMoved = false

    el.setPointerCapture(e.pointerId)

    const onPointerMove = (moveEvent: PointerEvent) => {
      if (!el.hasPointerCapture(moveEvent.pointerId)) return
      const screenDist = Math.hypot(
        moveEvent.clientX - startClientX,
        moveEvent.clientY - startClientY
      )
      if (!hasMoved && screenDist < 3) return

      const flowPos = screenToFlowPosition({ x: moveEvent.clientX, y: moveEvent.clientY })
      const effectiveSnap = moveEvent.altKey ? !dragSnapEnabled : dragSnapEnabled
      const nextX = snapCoordinateToStep(flowPos.x - offsetX, effectiveSnap, dragSnapSize)
      const nextY = snapCoordinateToStep(flowPos.y - offsetY, effectiveSnap, dragSnapSize)

      if (!hasMoved) {
        hasMoved = true
        el.classList.add('dragging')
        useStore.getState().pushHistory(true)
      }

      updateWaypoint(id, waypoint.id, nextX, nextY)
    }

    const onPointerUp = (upEvent: PointerEvent) => {
      if (el.hasPointerCapture(upEvent.pointerId)) {
        el.releasePointerCapture(upEvent.pointerId)
      }
      if (!hasMoved && startedWithAlt) {
        removeWaypoint(id, waypoint.id)
      }
    }

    const onPointerCancel = (cancelEvent: PointerEvent) => {
      if (el.hasPointerCapture(cancelEvent.pointerId)) {
        el.releasePointerCapture(cancelEvent.pointerId)
      }
    }

    const cleanup = () => {
      el.classList.remove('dragging')
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerup', onPointerUp)
      el.removeEventListener('pointercancel', onPointerCancel)
      el.removeEventListener('lostpointercapture', cleanup)
    }

    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerup', onPointerUp)
    el.addEventListener('pointercancel', onPointerCancel)
    el.addEventListener('lostpointercapture', cleanup)
  }

  const handleAnchorContextMenu = (
    e: React.MouseEvent<HTMLButtonElement>,
    waypoint: { id: string; x: number; y: number },
    waypointIndex: number
  ) => {
    if (isReadOnly) return
    e.preventDefault()
    e.stopPropagation()
    window.dispatchEvent(
      new CustomEvent('dcc:edge-anchor-context-menu', {
        detail: {
          edgeId: id,
          waypointId: waypoint.id,
          waypointIndex,
          screenX: e.clientX,
          screenY: e.clientY
        }
      })
    )
  }

  const handleEndpointContextMenu = (
    e: React.MouseEvent<HTMLButtonElement>,
    which: 'source' | 'target'
  ) => {
    if (isReadOnly) return
    e.preventDefault()
    e.stopPropagation()
    window.dispatchEvent(
      new CustomEvent('dcc:edge-endpoint-context-menu', {
        detail: {
          edgeId: id,
          which,
          screenX: e.clientX,
          screenY: e.clientY
        }
      })
    )
  }

  const handleAnchorKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    waypoint: { id: string; x: number; y: number }
  ) => {
    if (isReadOnly) return

    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      e.stopPropagation()
      removeWaypoint(id, waypoint.id)
      return
    }

    const step = e.shiftKey ? 1 : dragSnapEnabled ? dragSnapSize : 8
    let dx = 0
    let dy = 0
    if (e.key === 'ArrowLeft') dx = -step
    else if (e.key === 'ArrowRight') dx = step
    else if (e.key === 'ArrowUp') dy = -step
    else if (e.key === 'ArrowDown') dy = step
    else return

    e.preventDefault()
    e.stopPropagation()
    useStore.getState().pushHistory(false)
    updateWaypoint(id, waypoint.id, waypoint.x + dx, waypoint.y + dy)
  }

  const handleEndpointPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    which: 'source' | 'target'
  ) => {
    if (isReadOnly || e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()

    const el = e.currentTarget
    const startClientX = e.clientX
    const startClientY = e.clientY
    const originalNodeId = which === 'source' ? source : target
    const otherNodeId = which === 'source' ? target : source
    const startedWithAlt = e.altKey

    let hasMoved = false
    let latestPreview: EndpointDragPreview | null = null

    const onPointerMove = (moveEvent: PointerEvent) => {
      const distPx = Math.hypot(
        moveEvent.clientX - startClientX,
        moveEvent.clientY - startClientY
      )
      if (!hasMoved && distPx < 3) return

      if (!hasMoved) {
        hasMoved = true
        el.classList.add('dragging')
      }

      const st = useStore.getState()
      const flowPos = screenToFlowPosition({
        x: moveEvent.clientX,
        y: moveEvent.clientY
      })
      const hitTarget = findConnectableTargetAtPoint(
        flowPos.x,
        flowPos.y,
        st.nodes,
        st.edges,
        {
          currentAttachmentId: originalNodeId,
          disallowId: resolveCanonicalEndpointId(otherNodeId),
          draggingEdgeId: id,
          hideSecrets,
          isSubMap: st.activeMapStack.length > 0,
          getLabelSize: getMeasuredEdgeLabelSize
        }
      )
      if (!hitTarget) return

      const isLabelTarget = hitTarget.kind === 'edge-label'
      const isLoreTarget = hitTarget.kind === 'lore-callout'
      const loreCfg = isLoreTarget
        ? hitTarget.parentEdge
          ? hitTarget.parentEdge.data?.loreCallouts?.[hitTarget.section]
          : hitTarget.parentNode?.data?.loreCallouts?.[hitTarget.section]
        : undefined
      const activePorts = isLabelTarget
        ? resolveActiveEdgeLabelPorts(hitTarget.edge.data)
        : isLoreTarget
          ? resolveActiveLoreBoxPorts(loreCfg)
          : resolveActivePerimeterPorts(
              hitTarget.node.data,
              hitTarget.node.type === 'groupRegion' || Boolean(hitTarget.node.data?.isGroup)
            )
      const candidateGeom = isLabelTarget
        ? buildEdgeProxyBorderGeometry(hitTarget.edge, st.nodes, st.edges, {
            hideSecrets,
            getLabelSize: getMeasuredEdgeLabelSize
          })
        : isLoreTarget
          ? hitTarget.parentEdge
            ? buildEdgeLoreCalloutBorderGeometry(
                hitTarget.parentEdge,
                hitTarget.section,
                st.nodes,
                st.edges,
                {
                  hideSecrets,
                  getLabelSize: getMeasuredEdgeLabelSize
                }
              )
            : hitTarget.parentNode
              ? buildLoreCalloutBorderGeometry(hitTarget.parentNode, hitTarget.section)
              : null
          : buildNodeBorderGeometry(hitTarget.node, st.edges)
      if (!candidateGeom) return
      const proj = projectPointToNodePerimeter(flowPos.x, flowPos.y, candidateGeom, {
        customPorts: activePorts,
        magneticSnap: !moveEvent.altKey
      })
      const matchedPort = proj.matchedPortId
        ? activePorts.find((p) => p.id === proj.matchedPortId)
        : undefined
      const targetId = isLabelTarget
        ? hitTarget.proxyId
        : isLoreTarget
          ? hitTarget.loreId
          : hitTarget.node.id
      const targetLabel = isLabelTarget
        ? hitTarget.edge.data?.label
          ? `Label "${hitTarget.edge.data.label}"`
          : 'Connection Label'
        : isLoreTarget
          ? `${
              hitTarget.parentEdge
                ? hitTarget.parentEdge.data?.label || 'Connection'
                : hitTarget.parentNode?.data?.label || 'Entity'
            } · ${LORE_SECTION_META[hitTarget.section].shortLabel}`
          : hitTarget.node.data?.label || 'Entity'

      const nextPreview: EndpointDragPreview = {
        which,
        nodeId: targetId,
        nodeLabel: targetLabel,
        side: proj.side,
        offset: proj.offset,
        x: proj.x,
        y: proj.y,
        matchedPortId: proj.matchedPortId,
        matchedPortLabel: matchedPort ? resolvePortDisplayName(matchedPort) : undefined,
        isCrossNodeReconnect: targetId !== originalNodeId
      }
      latestPreview = nextPreview
      setDragPreview(nextPreview)
    }

    const finishDrag = (cancelled: boolean) => {
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerup', onPointerUp)
      document.removeEventListener('pointercancel', onPointerCancel)
      el.classList.remove('dragging')
      setDragPreview(null)

      if (cancelled) return

      if (!hasMoved) {
        if (startedWithAlt) {
          updateEdgeEndpointAnchor(id, which, { anchor: null }, true)
          window.dispatchEvent(
            new CustomEvent('dcc:announce', {
              detail: {
                message: `Reset ${which} attachment point to default`
              }
            })
          )
        }
        return
      }

      if (!latestPreview) return

      const desc = formatPerimeterAnchorDescription(
        { side: latestPreview.side, offset: latestPreview.offset },
        latestPreview.matchedPortLabel
      )

      if (latestPreview.isCrossNodeReconnect) {
        reconnectEdgeEndpoint(
          id,
          which,
          latestPreview.nodeId,
          {
            anchor: { side: latestPreview.side, offset: latestPreview.offset },
            customPortId: latestPreview.matchedPortId
          },
          true
        )
        window.dispatchEvent(
          new CustomEvent('dcc:announce', {
            detail: {
              message: `Reconnected ${which} endpoint to ${latestPreview.nodeLabel} (${desc})`
            }
          })
        )
      } else {
        updateEdgeEndpointAnchor(
          id,
          which,
          {
            anchor: { side: latestPreview.side, offset: latestPreview.offset },
            customPortId: latestPreview.matchedPortId
          },
          true
        )
        window.dispatchEvent(
          new CustomEvent('dcc:announce', {
            detail: {
              message: `Moved ${which} endpoint to ${desc}`
            }
          })
        )
      }
    }

    const onPointerUp = () => finishDrag(false)
    const onPointerCancel = () => finishDrag(true)

    document.addEventListener('pointermove', onPointerMove)
    document.addEventListener('pointerup', onPointerUp)
    document.addEventListener('pointercancel', onPointerCancel)
  }

  const handleEndpointKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    which: 'source' | 'target'
  ) => {
    if (isReadOnly) return

    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      e.stopPropagation()
      updateEdgeEndpointAnchor(id, which, { anchor: null }, true)
      window.dispatchEvent(
        new CustomEvent('dcc:announce', {
          detail: { message: `Reset ${which} attachment point to default` }
        })
      )
      return
    }

    if (
      e.key !== 'ArrowLeft' &&
      e.key !== 'ArrowRight' &&
      e.key !== 'ArrowUp' &&
      e.key !== 'ArrowDown'
    ) {
      return
    }

    e.preventDefault()
    e.stopPropagation()

    const currentResolved = which === 'source' ? sourceResolved : targetResolved
    const curSide = currentResolved.anchor.side
    const stepMag = e.shiftKey ? 0.01 : 0.05

    // Map arrow keys to spatially natural screen direction on the active edge
    let clockwiseDelta = 0
    if (curSide === 'top') {
      clockwiseDelta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? stepMag : -stepMag
    } else if (curSide === 'bottom') {
      clockwiseDelta = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? -stepMag : stepMag
    } else if (curSide === 'right') {
      clockwiseDelta = e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? stepMag : -stepMag
    } else {
      clockwiseDelta = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? -stepMag : stepMag
    }

    const nextAnchor = stepPerimeterAnchor(currentResolved.anchor, clockwiseDelta)
    useStore.getState().pushHistory(false)
    updateEdgeEndpointAnchor(id, which, { anchor: nextAnchor }, false)
    const desc = formatPerimeterAnchorDescription(nextAnchor)
    window.dispatchEvent(
      new CustomEvent('dcc:announce', {
        detail: { message: `${which === 'source' ? 'Source' : 'Target'} endpoint at ${desc}` }
      })
    )
  }

  const handleLabelPointerDown = (e: React.PointerEvent) => {
    if (isReadOnly) return
    e.stopPropagation()
    const el = e.currentTarget as HTMLDivElement
    el.setPointerCapture(e.pointerId)

    const startFlowPos = screenToFlowPosition({ x: e.clientX, y: e.clientY })
    const startOffsetX = data?.labelPos?.x || 0
    const startOffsetY = data?.labelPos?.y || 0
    let hasMoved = false

    const onPointerMove = (moveEvent: PointerEvent) => {
      const currentFlowPos = screenToFlowPosition({ x: moveEvent.clientX, y: moveEvent.clientY })
      const dx = currentFlowPos.x - startFlowPos.x
      const dy = currentFlowPos.y - startFlowPos.y
      if (!hasMoved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
        hasMoved = true
        useStore.getState().pushHistory(true)
      }
      if (hasMoved) {
        updateEdgeData(id, { labelPos: { x: startOffsetX + dx, y: startOffsetY + dy } }, false)
      }
    }

    const onPointerUp = (upEvent: PointerEvent) => {
      el.releasePointerCapture(upEvent.pointerId)
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerup', onPointerUp)
      if (!hasMoved) {
        const st = useStore.getState()
        st.setNodes(st.nodes.map((n) => ({ ...n, selected: false })))
        st.setEdges(st.edges.map((ed) => ({ ...ed, selected: ed.id === id })))
      }
    }

    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerup', onPointerUp)
  }

  const activateReadOnlySelection = () => {
    if (isSnapshotPreview) {
      window.dispatchEvent(new CustomEvent('dcc:select-edge', { detail: { edgeId: id } }))
      return
    }
    const st = useStore.getState()
    st.setNodes(st.nodes.map((n) => ({ ...n, selected: false })))
    st.setEdges(st.edges.map((ed) => ({ ...ed, selected: ed.id === id })))
  }

  const selectEdgeReadOnly = (e: React.MouseEvent) => {
    if (!isReadOnly) return
    e.stopPropagation()
    activateReadOnlySelection()
  }

  const handleLabelKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isReadOnly) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      e.stopPropagation()
      activateReadOnlySelection()
    }
  }

  const isDarkPillSurface = canvasTheme === 'arcane' || (canvasTheme === 'modern' && isDarkMode)

  const labelSurfaceClass =
    canvasTheme === 'arcane'
      ? 'bg-[#0f172a]'
      : canvasTheme === 'parchment'
        ? 'bg-[#fdfaf2]'
        : canvasTheme === 'corkboard'
          ? 'bg-[#fffef9] shadow-md'
          : isDarkMode
            ? 'bg-slate-800'
            : 'bg-white'

  // Guarantee WCAG AA contrast for any stroke color (fast pure-JS blend avoids per-pill CSS color-mix overhead)
  const labelTextColor = isDarkPillSurface
    ? blendHexColors(color, '#ffffff', 0.55)
    : blendHexColors(color, '#0f172a', 0.46)

  const labelBorderColor = isDarkPillSurface
    ? blendHexColors(color, '#ffffff', 0.78)
    : blendHexColors(color, '#334155', 0.8)

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={showMarkerEnd ? `url(#${sharedMarkerId})` : undefined}
        markerStart={showMarkerStart ? `url(#${sharedMarkerId})` : undefined}
        style={{
          stroke: color,
          strokeWidth: effectiveStrokeWidth,
          strokeDasharray,
          strokeLinecap:
            showMarkerStart || showMarkerEnd || data?.lineStyle === 'dashed' ? 'butt' : 'round',
          opacity: finalStrokeOpacity,
          transition: 'opacity 250ms ease'
        }}
      />

      {/* Invisible wider interaction target */}
      <path
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={Math.max(20, baseThickness + 12)}
        className="react-flow__edge-interaction"
      />

      {(data?.label || metaVerbSpec || visibleEdgePortals.length > 0) && (
        <EdgeLabelRenderer>
          <div
            ref={labelPillRef}
            role={isReadOnly ? 'button' : undefined}
            tabIndex={isReadOnly ? 0 : undefined}
            aria-label={
              isReadOnly
                ? `Inspect relationship: ${data?.label || metaVerbSpec?.label || 'Connection'}`
                : undefined
            }
            onPointerDown={handleLabelPointerDown}
            onClick={selectEdgeReadOnly}
            onDoubleClick={(e) => {
              if (!isReadOnly) e.stopPropagation()
            }}
            onContextMenu={(e) => {
              if (isReadOnly) return
              e.preventDefault()
              e.stopPropagation()
              const flowPos = screenToFlowPosition({ x: e.clientX, y: e.clientY })
              const pillW = labelPillRef.current?.offsetWidth || 90
              const pillH = labelPillRef.current?.offsetHeight || 26
              const proj = projectPointToNodePerimeter(
                flowPos.x,
                flowPos.y,
                {
                  positionAbsolute: { x: finalLabelX - pillW / 2, y: finalLabelY - pillH / 2 },
                  width: pillW,
                  height: pillH,
                  shape: 'label-pill',
                  scaleFactor: 1
                },
                { magneticSnap: !e.altKey }
              )
              window.dispatchEvent(
                new CustomEvent('dcc:edge-label-context-menu', {
                  detail: {
                    edgeId: id,
                    screenX: e.clientX,
                    screenY: e.clientY,
                    flowX: flowPos.x,
                    flowY: flowPos.y,
                    labelAnchor: { side: proj.side, offset: proj.offset }
                  }
                })
              )
            }}
            onKeyDown={handleLabelKeyDown}
            className={`edge-label-pill nodrag nopan absolute px-2 py-0.5 border rounded-md text-xs font-bold whitespace-nowrap shadow-sm flex items-center gap-1.5 pointer-events-auto ${labelSurfaceClass} ${
              showDmHiddenBadge ? 'border-dashed' : 'border-solid'
            } ${
              isReadOnly
                ? 'edge-label-pill-readonly cursor-pointer'
                : 'cursor-grab active:cursor-grabbing'
            } ${selected ? 'ring-2 ring-blue-500' : ''}`}
            style={
              {
                translate: `calc(${finalLabelX}px - 50%) calc(${finalLabelY}px - 50%)`,
                '--label-x': `${finalLabelX}px`,
                '--label-y': `${finalLabelY}px`,
                color: labelTextColor,
                borderColor: labelBorderColor,
                opacity: finalLabelOpacity
              } as React.CSSProperties
            }
          >
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full shrink-0 border border-black/15"
              style={{ backgroundColor: color }}
            />
            {metaVerbSpec && (
              <span
                title={`${metaVerbSpec.label}: ${metaVerbSpec.description}`}
                className="px-1 rounded text-[9px] font-extrabold uppercase tracking-wide shrink-0 border"
                style={{
                  color: metaVerbSpec.color,
                  borderColor: `${metaVerbSpec.color}66`,
                  backgroundColor: `${metaVerbSpec.color}1a`
                }}
              >
                {metaVerbSpec.shortSymbol} {metaVerbSpec.label}
              </span>
            )}
            {data?.label &&
              (!metaVerbSpec ||
                data.label.trim().toLowerCase() !== metaVerbSpec.label.toLowerCase()) && (
                <span>{data.label}</span>
              )}
            {visibleEdgePortals.slice(0, MAX_INLINE_PORTAL_CHIPS).map((pl) => (
              <button
                key={pl.id}
                type="button"
                onMouseDown={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation()
                  dispatchWarpPortal(pl.targetSubMapId, pl.targetNodeId)
                }}
                title={formatPortalChipTitle(pl)}
                aria-label={`Warp to cross-map portal ${pl.label}`}
                className={`nodrag nopan px-1 py-0 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-bold inline-flex items-center gap-0.5 leading-tight cursor-pointer shrink-0 ${
                  pl.dmOnly ? 'border border-dashed border-amber-300' : ''
                }`}
              >
                <ArrowUpRight size={8} strokeWidth={2.5} aria-hidden="true" />
                <span className="max-w-20 truncate">{pl.label}</span>
                {!hideSecrets && (!pl.playerVisible || pl.dmOnly) && (
                  <EyeOff size={7} strokeWidth={2.5} className="text-amber-300 shrink-0" aria-hidden="true" />
                )}
              </button>
            ))}
            {visibleEdgePortals.length > MAX_INLINE_PORTAL_CHIPS && (
              <button
                ref={portalOverflowBtnRef}
                type="button"
                aria-haspopup="menu"
                aria-expanded={Boolean(portalPickerAnchor)}
                onMouseDown={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation()
                  const rect = (portalOverflowBtnRef.current || e.currentTarget).getBoundingClientRect()
                  setPortalPickerAnchor((prev) => (prev ? null : rect))
                }}
                title={`Show ${visibleEdgePortals.length - MAX_INLINE_PORTAL_CHIPS} more portal links (${visibleEdgePortals.length} total)`}
                aria-label={`Show all ${visibleEdgePortals.length} portal links on ${data?.label || metaVerbSpec?.label || 'Connection'}`}
                className={EDGE_PORTAL_OVERFLOW_BTN_CLASS}
              >
                +{visibleEdgePortals.length - MAX_INLINE_PORTAL_CHIPS}
              </button>
            )}
            <PortalLinksPopover
              open={Boolean(portalPickerAnchor)}
              anchorRect={portalPickerAnchor}
              triggerRef={portalOverflowBtnRef}
              ownerLabel={data?.label || metaVerbSpec?.label || 'Connection'}
              items={visibleEdgePortals}
              hideSecrets={hideSecrets}
              canAdd={!hideSecrets && !isSnapshotPreview}
              onWarp={(pl) => dispatchWarpPortal(pl.targetSubMapId, pl.targetNodeId)}
              onAddPortal={() => dispatchRequestAddPortalLink('edge', id)}
              onClose={() => setPortalPickerAnchor(null)}
            />
            {data?.diffStatus && (
              <span
                title={`Snapshot Diff: ${data.diffStatus}`}
                className={`px-1 rounded text-[9px] font-extrabold uppercase tracking-wider ${
                  data.diffStatus === 'added'
                    ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                    : data.diffStatus === 'modified'
                      ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                      : 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                }`}
              >
                {data.diffStatus === 'added' ? '+' : data.diffStatus === 'modified' ? '~' : '−'}
              </span>
            )}
            {showDmHiddenBadge && (
              <span title="Hidden from Players" className="inline-flex items-center opacity-85">
                <EyeOff size={11} className="shrink-0" />
              </span>
            )}
            {hasPublicNotes && (
              <span title="Has Public Relationship Lore" className="inline-flex items-center">
                <FileText size={10} className="opacity-80 shrink-0" />
              </span>
            )}
            {hasRumorsNotes && (
              <span title="Has Rumors & Whispers" className="inline-flex items-center">
                <MessageCircleQuestion size={10} className="text-teal-500 dark:text-teal-300 shrink-0" />
              </span>
            )}
            {hasPartyNotes && (
              <span title="Has Party Notes" className="inline-flex items-center">
                <MessageSquareText
                  size={10}
                  className={
                    isDarkPillSurface ? 'text-indigo-300 shrink-0' : 'text-indigo-600 shrink-0'
                  }
                />
              </span>
            )}
            {hasDmNotes && (
              <span title="Has Private DM Secret Notes" className="inline-flex items-center">
                <VenetianMask
                  size={13}
                  strokeWidth={2.2}
                  className={
                    isDarkPillSurface ? 'text-amber-400 shrink-0' : 'text-amber-600 shrink-0'
                  }
                  aria-hidden="true"
                />
              </span>
            )}
          </div>
        </EdgeLabelRenderer>
      )}

      {selected && !isReadOnly && (
        <SelectedEdgeHandlesOverlay
          edgeLabel={data?.label}
          waypoints={waypoints}
          sourceBorderDot={sourceBorderDot}
          targetBorderDot={targetBorderDot}
          sourceLabel={sourceData?.label}
          targetLabel={targetData?.label}
          sourceAnchor={sourceResolved.anchor}
          targetAnchor={targetResolved.anchor}
          sourceCustomPortLabel={sourceResolved.customPort?.label}
          targetCustomPortLabel={targetResolved.customPort?.label}
          sourceIsCustomPort={Boolean(sourceResolved.customPort)}
          targetIsCustomPort={Boolean(targetResolved.customPort)}
          dragPreview={dragPreview}
          onAnchorPointerDown={handleAnchorPointerDown}
          onAnchorContextMenu={handleAnchorContextMenu}
          onAnchorDoubleClick={(e, waypointId) => {
            e.preventDefault()
            e.stopPropagation()
            removeWaypoint(id, waypointId)
          }}
          onAnchorKeyDown={handleAnchorKeyDown}
          onEndpointPointerDown={handleEndpointPointerDown}
          onEndpointContextMenu={handleEndpointContextMenu}
          onEndpointDoubleClick={(e, which) => {
            e.preventDefault()
            e.stopPropagation()
            updateEdgeEndpointAnchor(id, which, { anchor: null }, true)
          }}
          onEndpointKeyDown={handleEndpointKeyDown}
        />
      )}
    </>
  )
}

export default memo(CustomEdge)
